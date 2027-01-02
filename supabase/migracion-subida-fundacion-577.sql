alter table public.r2_uploads add column if not exists estado text not null default 'activa';
alter table public.r2_uploads add column if not exists logica text;
alter table public.r2_uploads add column if not exists expira_at timestamptz;
alter table public.r2_uploads add column if not exists lote uuid;

update public.r2_uploads
set estado = 'activa',
    logica = split_part(key, '/', 1)
where estado is distinct from 'activa'
   or logica is null
   or logica = '';

alter table public.r2_uploads alter column logica set default 'library';
update public.r2_uploads set logica = 'library' where logica is null or logica = '';
alter table public.r2_uploads alter column logica set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.r2_uploads'::regclass
      and conname = 'r2_uploads_estado_check'
  ) then
    alter table public.r2_uploads add constraint r2_uploads_estado_check
      check (estado in ('reservada', 'activa', 'borrando', 'borrada', 'huerfana'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.r2_uploads'::regclass
      and conname = 'r2_uploads_logica_check'
  ) then
    alter table public.r2_uploads add constraint r2_uploads_logica_check
      check (logica ~ '^[a-z][a-z0-9_-]{0,31}$');
  end if;
end $$;

create or replace function public.r2_uploads_logica()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if new.logica is null or new.logica = '' then
    new.logica := split_part(new.key, '/', 1);
  end if;
  if new.estado is null or new.estado = '' then
    new.estado := 'activa';
  end if;
  return new;
end $function$;

revoke all on function public.r2_uploads_logica() from public, anon, authenticated;

drop trigger if exists r2_uploads_logica_trg on public.r2_uploads;
create trigger r2_uploads_logica_trg
before insert or update of key, logica, estado on public.r2_uploads
for each row execute function public.r2_uploads_logica();

create table if not exists public.uso_r2 (
  user_id uuid primary key references auth.users(id) on delete cascade,
  bytes bigint not null default 0 check (bytes >= 0),
  updated_at timestamptz not null default now()
);

alter table public.uso_r2 enable row level security;
revoke all on table public.uso_r2 from public, anon, authenticated;
grant select on table public.uso_r2 to service_role;

insert into public.uso_r2 (user_id, bytes, updated_at)
select user_id, coalesce(sum(bytes), 0)::bigint, now()
from public.r2_uploads
where estado in ('reservada', 'activa')
group by user_id
on conflict (user_id) do update
  set bytes = excluded.bytes, updated_at = now();

create or replace function public.uso_r2_sync()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  viejo_usuario uuid;
  nuevo_usuario uuid;
  viejo_bytes bigint := 0;
  nuevo_bytes bigint := 0;
begin
  if tg_op in ('UPDATE', 'DELETE') and old.estado in ('reservada', 'activa') then
    viejo_usuario := old.user_id;
    viejo_bytes := old.bytes;
  end if;
  if tg_op in ('INSERT', 'UPDATE') and new.estado in ('reservada', 'activa') then
    nuevo_usuario := new.user_id;
    nuevo_bytes := new.bytes;
  end if;
  if viejo_usuario is null and nuevo_usuario is null then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if viejo_usuario is not null and viejo_usuario is not distinct from nuevo_usuario
     and viejo_bytes = nuevo_bytes then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  insert into public.uso_r2 (user_id, bytes)
  select distinct u, 0 from unnest(array[viejo_usuario, nuevo_usuario]) as u
  where u is not null
  on conflict (user_id) do nothing;
  perform 1 from public.uso_r2
  where user_id in (viejo_usuario, nuevo_usuario)
  order by user_id
  for update;
  if viejo_usuario is not null then
    update public.uso_r2
    set bytes = greatest(0, bytes - viejo_bytes), updated_at = now()
    where user_id = viejo_usuario;
  end if;
  if nuevo_usuario is not null then
    update public.uso_r2
    set bytes = bytes + nuevo_bytes, updated_at = now()
    where user_id = nuevo_usuario;
  end if;
  if tg_op = 'DELETE' then return old; end if;
    return new;
end $function$;

revoke all on function public.uso_r2_sync() from public, anon, authenticated;

drop trigger if exists uso_r2_sync_trg on public.r2_uploads;
create trigger uso_r2_sync_trg
after insert or update or delete on public.r2_uploads
for each row execute function public.uso_r2_sync();

create or replace function public.uso_r2_reconciliar(p_uid uuid default null)
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare
  tocados integer := 0;
begin
  with sumas as (
    select u.user_id, coalesce(sum(u.bytes), 0)::bigint as bytes
    from public.r2_uploads u
    where u.estado in ('reservada', 'activa')
      and (p_uid is null or u.user_id = p_uid)
    group by u.user_id
  ), altas as (
    insert into public.uso_r2 (user_id, bytes, updated_at)
    select user_id, bytes, now() from sumas
    on conflict (user_id) do update
      set bytes = excluded.bytes, updated_at = now()
      where public.uso_r2.bytes is distinct from excluded.bytes
    returning user_id
  ), bajas as (
    update public.uso_r2 c
    set bytes = 0, updated_at = now()
    where (p_uid is null or c.user_id = p_uid)
      and c.bytes <> 0
      and not exists (select 1 from sumas s where s.user_id = c.user_id)
    returning c.user_id
  )
  select (select count(*) from altas) + (select count(*) from bajas) into tocados;
  return tocados;
end $function$;

revoke all on function public.uso_r2_reconciliar(uuid) from public, anon, authenticated;
grant execute on function public.uso_r2_reconciliar(uuid) to service_role;

create or replace function public.uso_almacen(p_uid uuid)
returns bigint
language sql
stable security definer
set search_path to ''
as $function$
  select coalesce(
           (select c.bytes from public.uso_r2 c where c.user_id = p_uid),
           (select coalesce(sum(u.bytes), 0)::bigint from public.r2_uploads u
            where u.user_id = p_uid and u.estado in ('reservada', 'activa')),
           0
         )::bigint
       + coalesce((select sum(case when o.metadata->>'size' ~ '^[0-9]+$' then (o.metadata->>'size')::bigint else 0 end)
                   from storage.objects o
                   where o.name like p_uid::text || '/%'
                     and not (o.bucket_id = 'audios'
                       and exists (select 1 from public.r2_uploads r
                                   where r.key = 'library/' || o.name
                                     and r.estado in ('reservada', 'activa')))), 0)::bigint;
$function$;

revoke all on function public.uso_almacen(uuid) from public, anon, authenticated;
grant execute on function public.uso_almacen(uuid) to service_role;

create or replace function public.reservar_subida(p_uid uuid, p_key text, p_bytes bigint)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare previo bigint; tope bigint;
begin
  if p_bytes is null or p_bytes <= 0 or p_bytes > 52428800 then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  select u.bytes into previo from public.r2_uploads u
  where u.key = p_key and u.user_id = p_uid and u.estado in ('reservada', 'activa');
  tope := public.tope_almacen(p_uid);
  if tope is not null and p_bytes > coalesce(previo, 0)
     and public.uso_almacen(p_uid) - coalesce(previo, 0) + p_bytes > tope then
    return false;
  end if;
  insert into public.r2_uploads (key, user_id, bytes, estado, logica, expira_at, lote)
  values (p_key, p_uid, p_bytes, 'activa', split_part(p_key, '/', 1), null, null)
    on conflict (key) do update
      set user_id = excluded.user_id, bytes = excluded.bytes, created_at = now(),
          estado = 'activa', logica = excluded.logica, expira_at = null, lote = null;
  return true;
end $function$;

revoke all on function public.reservar_subida(uuid, text, bigint) from public, anon, authenticated;
grant execute on function public.reservar_subida(uuid, text, bigint) to service_role;

create or replace function public.mi_espacio()
returns jsonb
language plpgsql
stable security definer
set search_path to ''
as $function$
declare yo uuid := (select auth.uid()); el boolean;
begin
  if yo is null then return null; end if;
  el := public.es_premium(yo) and public.es_elite(yo);
  return jsonb_build_object('usado', public.uso_almacen(yo), 'tope', case when el then 10737418240 else public.tope_almacen(yo) end, 'elite', el,
    'lista', coalesce((select jsonb_agg(jsonb_build_object('k', q.k, 'b', q.b) order by q.b desc) from (
      select z.k, sum(z.b)::bigint b from (
        select regexp_replace(replace(u.key, yo::text || '/', ''), '\.play\.mp3$', '') k, u.bytes b
          from public.r2_uploads u where u.user_id = yo and split_part(u.key, '/', 2) = yo::text
            and u.estado in ('reservada', 'activa')
        union all
        select 'library/' || split_part(o.name, '/', 2), (o.metadata->>'size')::bigint
          from storage.objects o where o.bucket_id = 'audios' and o.name like yo::text || '/%'
            and o.archived_at is null and o.metadata->>'size' ~ '^[0-9]+$'
            and not exists (select 1 from public.r2_uploads r where r.key = 'library/' || o.name
                            and r.estado in ('reservada', 'activa'))
      ) z group by z.k order by 2 desc limit 1000) q), '[]'::jsonb));
end $function$;

revoke all on function public.mi_espacio() from public, anon;
grant execute on function public.mi_espacio() to authenticated;

grant execute on function public.pc_bloqueo_activo(uuid, uuid) to service_role;
grant execute on function public.pc_puede_propuesta_uid(uuid, text) to service_role;
grant execute on function public.pc_puede_descargar_uid(uuid, text) to service_role;

grant select (id, titulo) on public.eventos to service_role;
grant select (evento_id, user_id) on public.evento_gestores to service_role;
grant select (evento_id, user_id) on public.evento_stats_acceso to service_role;
grant select (llamada_id, user_id, por, estado) on public.llamada_gente to service_role;

alter table public.private_collab_borrados add column if not exists claim_token uuid;
alter table public.private_collab_borrados add column if not exists claimed_at timestamptz;
alter table public.private_collab_borrados add column if not exists next_at timestamptz not null default now();

update public.private_collab_borrados set next_at = now() where next_at is null;

create or replace function public.pc_borrados_reclamar(p_limite integer default 50)
returns table (id uuid, path text, intentos integer, claim_token uuid)
language plpgsql
security definer
set search_path to ''
as $function$
declare token uuid := gen_random_uuid();
begin
  return query
  with elegidas as (
    select b.id
    from public.private_collab_borrados b
    where b.intentos < 10
      and b.next_at <= now()
      and (b.claim_token is null or b.claimed_at is null
           or b.claimed_at < now() - interval '15 minutes')
    order by b.next_at, b.created_at
    limit least(greatest(coalesce(p_limite, 50), 1), 200)
    for update skip locked
  )
  update public.private_collab_borrados b
  set claim_token = token, claimed_at = now()
  from elegidas e
  where b.id = e.id
  returning b.id, b.path, b.intentos, b.claim_token;
end $function$;

revoke all on function public.pc_borrados_reclamar(integer) from public, anon, authenticated;
grant execute on function public.pc_borrados_reclamar(integer) to service_role;

create or replace function public.pc_borrados_hecho(p_token uuid, p_ids uuid[])
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare n integer;
begin
  if p_token is null or p_ids is null or cardinality(p_ids) = 0 then return 0; end if;
  delete from public.private_collab_borrados
  where claim_token = p_token and id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $function$;

revoke all on function public.pc_borrados_hecho(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.pc_borrados_hecho(uuid, uuid[]) to service_role;

create or replace function public.pc_borrados_fallo(p_token uuid, p_ids uuid[], p_error text)
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare n integer;
begin
  if p_token is null or p_ids is null or cardinality(p_ids) = 0 then return 0; end if;
  update public.private_collab_borrados
  set intentos = intentos + 1,
      ultimo_at = now(),
      ultimo_error = left(coalesce(p_error, 'db'), 300),
      claim_token = null,
      claimed_at = null,
      next_at = now() + make_interval(secs => least(3600, 60 * power(2, least(intentos, 6)))::integer)
  where claim_token = p_token and id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $function$;

revoke all on function public.pc_borrados_fallo(uuid, uuid[], text) from public, anon, authenticated;
grant execute on function public.pc_borrados_fallo(uuid, uuid[], text) to service_role;

create or replace function public.pc_encolar_borrado(p_path text, p_collab uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare v text;
begin
  if p_path is null or p_path !~ '^[0-9a-f-]{36}/pc-[A-Za-z0-9._-]+$' then return; end if;
  foreach v in array array_remove(array[
    p_path,
    case when p_path ~ '/pc-(mezcla|prop)-[0-9a-f-]{36}-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.mp3$'
      then regexp_replace(p_path, '\.mp3$', '-beat.mp3') end,
    case when p_path ~ '/pc-[0-9a-f-]{36}-[0-9]+$' then p_path || '.play.mp3' end
  ], null) loop
    insert into public.private_collab_borrados (path, collab_id, next_at)
    values (v, p_collab, now())
    on conflict (path) do update
      set collab_id = coalesce(excluded.collab_id, public.private_collab_borrados.collab_id),
          intentos = case when public.private_collab_borrados.intentos >= 10
                          then 0 else public.private_collab_borrados.intentos end,
          ultimo_error = case when public.private_collab_borrados.intentos >= 10
                              then null else public.private_collab_borrados.ultimo_error end,
          next_at = least(public.private_collab_borrados.next_at, now())
      where public.private_collab_borrados.claim_token is null
         or public.private_collab_borrados.claimed_at is null
         or public.private_collab_borrados.claimed_at < now() - interval '15 minutes';
  end loop;
end;
$function$;

revoke all on function public.pc_encolar_borrado(text, uuid) from public, anon, authenticated;

create index if not exists r2_uploads_usuario_estado_idx
  on public.r2_uploads (user_id, estado);
create index if not exists r2_uploads_logica_estado_idx
  on public.r2_uploads (logica, estado, created_at desc);
create index if not exists r2_uploads_expira_idx
  on public.r2_uploads (estado, expira_at) where expira_at is not null;
create index if not exists r2_uploads_lote_idx
  on public.r2_uploads (lote) where lote is not null;
create unique index if not exists r2_uploads_activa_key_idx
  on public.r2_uploads (key) where estado in ('reservada', 'activa');

create index if not exists private_collabs_track_path_idx
  on public.private_collabs (track_path) where track_path is not null;
create index if not exists private_collabs_mezcla_path_idx
  on public.private_collabs (mezcla_path) where mezcla_path is not null;
create index if not exists beats_path_idx
  on public.beats (path);
create index if not exists collabs_audio_path_idx
  on public.collabs (audio_path);
create index if not exists collabs_voice_path_idx
  on public.collabs (voice_path) where voice_path is not null;
create index if not exists challenges_beat_path_idx
  on public.challenges (beat_path);
create index if not exists notices_desde_idx
  on public.notices (from_user, created_at desc) where from_user is not null;
create index if not exists notices_tipo_idx
  on public.notices (kind, created_at desc);
create index if not exists push_sends_recibe_idx
  on public.push_sends (recipient, created_at desc);
create index if not exists verif_intentos_at_idx
  on public.verif_intentos (at);
create index if not exists private_collab_borrados_reclamo_idx
  on public.private_collab_borrados (next_at, created_at) where intentos < 10;
create index if not exists private_collab_borrados_token_idx
  on public.private_collab_borrados (claim_token) where claim_token is not null;
