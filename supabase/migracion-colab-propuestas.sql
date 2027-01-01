begin;

alter table public.private_collab_miembros
  add column if not exists escucha_guiada_at timestamp with time zone;

alter table public.private_collab_comentarios
  add column if not exists seg numeric,
  add column if not exists seccion text,
  add column if not exists fuente_tipo text,
  add column if not exists fuente_id uuid;

do $do$
begin
  if not exists (select 1 from pg_constraint where conname = 'private_collab_comentarios_seg_valido' and conrelid = 'public.private_collab_comentarios'::regclass) then
    alter table public.private_collab_comentarios add constraint private_collab_comentarios_seg_valido check (seg is null or (seg >= 0 and seg <= 86400));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'private_collab_comentarios_seccion_larga' and conrelid = 'public.private_collab_comentarios'::regclass) then
    alter table public.private_collab_comentarios add constraint private_collab_comentarios_seccion_larga check (seccion is null or length(seccion) <= 80);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'private_collab_comentarios_fuente_valida' and conrelid = 'public.private_collab_comentarios'::regclass) then
    alter table public.private_collab_comentarios add constraint private_collab_comentarios_fuente_valida check (
      (fuente_tipo is null and fuente_id is null)
      or (fuente_tipo in ('pista', 'mezcla') and fuente_id is null)
      or (fuente_tipo = 'propuesta' and fuente_id is not null)
    );
  end if;
end
$do$;

create table if not exists public.private_collab_propuestas (
  id uuid primary key default gen_random_uuid(),
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  autor uuid not null,
  path text not null,
  path_beat text,
  nombre text,
  nota text,
  size bigint not null,
  duracion numeric,
  origen text not null,
  created_at timestamp with time zone not null default now(),
  constraint private_collab_propuestas_origen_valido check (origen in ('pista', 'mezcla')),
  constraint private_collab_propuestas_size_valido check (size > 0 and size <= 52428800),
  constraint private_collab_propuestas_nombre_largo check (nombre is null or length(nombre) <= 160),
  constraint private_collab_propuestas_nota_larga check (nota is null or length(nota) <= 280),
  constraint private_collab_propuestas_duracion_valida check (duracion is null or (duracion >= 0 and duracion <= 86400))
);

create index if not exists private_collab_propuestas_collab_idx
  on public.private_collab_propuestas (collab_id, created_at desc);
create index if not exists private_collab_propuestas_autor_idx
  on public.private_collab_propuestas (autor, created_at desc);
create unique index if not exists private_collab_propuestas_path_idx
  on public.private_collab_propuestas (path);
create unique index if not exists private_collab_propuestas_path_beat_idx
  on public.private_collab_propuestas (path_beat) where path_beat is not null;

alter table public.private_collab_propuestas enable row level security;

drop policy if exists pcp_leer on public.private_collab_propuestas;
create policy pcp_leer on public.private_collab_propuestas
  for select to authenticated
  using (
    public.pc_soy(collab_id)
    and exists (
      select 1 from public.private_collabs c
       where c.id = collab_id and c.status in ('pending', 'active')
    )
  );

revoke all on table public.private_collab_propuestas from public;
revoke all on table public.private_collab_propuestas from anon;
revoke insert, update, delete on table public.private_collab_propuestas from authenticated;
grant select on table public.private_collab_propuestas to authenticated;

alter table public.notices drop constraint if exists notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic', 'idioma', 'idioma_si', 'pro_si', 'chain', 'opin', 'beat', 'saved', 'duel', 'mentor',
  'pc_invite', 'pc_accept', 'pc_decline', 'pc_publish', 'pc_published', 'pc_preject', 'pc_unpub',
  'pc_ended', 'ev_invite', 'ev_stats', 'report', 'strike', 'strike_no', 'strike_r', 'ad_invite',
  'ad_rev', 'ad_ok', 'ad_no', 'pc_comment', 'pc_left', 'pc_removed', 'pc_split', 'pc_split_ok',
  'pc_split_no', 'venta_pide', 'venta_pago', 'venta_ok', 'venta_no', 'venta_msg', 'venta_fin',
  'eco_new', 'pc_idea', 'pc_idea_ok', 'pc_idea_no', 'pc_voto', 'pc_voto_si', 'pc_voto_no',
  'pc_task', 'pc_task_ok', 'pc_perm', 'pc_call', 'll_call', 'reto_resp', 'reto_jur', 'reto_juzga',
  'reto_final', 'reto_fin', 'pc_propuesta'
]));

create or replace function public.pc_guia_escucha_hecha(p_id uuid)
returns timestamp with time zone
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); v_at timestamp with time zone;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if not exists (
    select 1 from public.private_collabs c
     where c.id = p_id and c.status = 'active'
  ) then raise exception 'pc_not_active'; end if;
  update public.private_collab_miembros
     set escucha_guiada_at = coalesce(escucha_guiada_at, now())
   where collab_id = p_id and user_id = me and estado = 'active'
   returning escucha_guiada_at into v_at;
  if v_at is null then raise exception 'pc_not_party'; end if;
  return v_at;
end;
$function$;

create or replace function public.pc_guia_respuesta(
  p_id uuid, p_texto text, p_hoja text, p_linea integer, p_verso text,
  p_seg numeric default null, p_seccion text default null,
  p_fuente_tipo text default null, p_fuente_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; nuevo uuid;
  v_texto text := btrim(coalesce(p_texto, ''));
  v_seccion text := nullif(btrim(coalesce(p_seccion, '')), '');
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros
   where collab_id = p_id and user_id = me and estado = 'active' for update;
  if m.id is null then raise exception 'pc_not_party'; end if;
  if m.escucha_guiada_at is not null then raise exception 'pc_guia_ya'; end if;
  if v_texto = '' or length(v_texto) > 600 then raise exception 'pc_com_mal'; end if;
  if p_seg is not null and (p_seg < 0 or p_seg > 86400) then raise exception 'pc_com_mal'; end if;
  if v_seccion is not null and length(v_seccion) > 80 then raise exception 'pc_com_mal'; end if;
  if p_fuente_tipo is not null and p_fuente_tipo not in ('pista', 'mezcla', 'propuesta') then raise exception 'pc_com_mal'; end if;
  if p_fuente_tipo = 'propuesta' and not exists (
    select 1 from public.private_collab_propuestas q where q.id = p_fuente_id and q.collab_id = p_id
  ) then raise exception 'pc_com_mal'; end if;
  if p_fuente_tipo is distinct from 'propuesta' then p_fuente_id := null; end if;
  if not public.pc_ve_hoja(p_id, p_hoja) then raise exception 'pc_com_gone'; end if;
  if (select count(*) from public.private_collab_comentarios x where x.autor = me and x.created_at > now() - interval '10 minutes') >= 40
     or (select count(*) from public.private_collab_comentarios x where x.collab_id = p_id) >= 600 then raise exception 'pc_com_many'; end if;
  insert into public.private_collab_comentarios
    (collab_id, padre, autor, hoja, linea, verso, texto, seg, seccion, fuente_tipo, fuente_id)
  values
    (p_id, null, me, p_hoja, greatest(coalesce(p_linea, 0), 0),
     left(coalesce(nullif(btrim(coalesce(p_verso, '')), ''), '·'), 300), v_texto,
     p_seg, v_seccion, p_fuente_tipo, p_fuente_id)
  returning id into nuevo;
  update public.private_collab_miembros set escucha_guiada_at = now() where id = m.id;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  if not exists (select 1 from jsonb_array_elements(c.ocultas) o where o->>'id' = p_hoja) then
    perform public.pc_notify(x.user_id, 'pc_comment', me, p_id, c.title)
      from public.private_collab_miembros x
     where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me and x.permiso <> 'lee'
       and not exists (select 1 from public.notices n where n.user_id = x.user_id and n.kind = 'pc_comment' and n.ref_id = p_id and not coalesce(n.read, false));
  end if;
  return nuevo;
end;
$function$;

create or replace function public.pc_comentar_en(
  p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text,
  p_padre uuid default null, p_seg numeric default null, p_seccion text default null,
  p_fuente_tipo text default null, p_fuente_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; r record; nuevo uuid;
  v_seccion text := nullif(btrim(coalesce(p_seccion, '')), '');
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if coalesce(public.pc_permiso(p_id, me), '') not in ('comenta', 'escribe') then raise exception 'pc_permiso'; end if;
  if p_padre is not null then
    select * into r from public.private_collab_comentarios
     where id = p_padre and collab_id = p_id and padre is null;
    if not found then raise exception 'pc_com_gone'; end if;
    p_hoja := r.hoja; p_linea := r.linea; p_verso := r.verso;
    p_seg := r.seg; v_seccion := r.seccion;
    p_fuente_tipo := r.fuente_tipo; p_fuente_id := r.fuente_id;
  end if;
  if p_seg is not null and (p_seg < 0 or p_seg > 86400) then raise exception 'pc_com_mal'; end if;
  if v_seccion is not null and length(v_seccion) > 80 then raise exception 'pc_com_mal'; end if;
  if p_fuente_tipo is not null and p_fuente_tipo not in ('pista', 'mezcla', 'propuesta') then raise exception 'pc_com_mal'; end if;
  if p_fuente_tipo = 'propuesta' and not exists (
    select 1 from public.private_collab_propuestas q where q.id = p_fuente_id and q.collab_id = p_id
  ) then raise exception 'pc_com_mal'; end if;
  if p_fuente_tipo is distinct from 'propuesta' then p_fuente_id := null; end if;
  if not public.pc_ve_hoja(p_id, p_hoja) then raise exception 'pc_com_gone'; end if;
  if (select count(*) from public.private_collab_comentarios x where x.autor = me and x.created_at > now() - interval '10 minutes') >= 40
     or (select count(*) from public.private_collab_comentarios x where x.collab_id = p_id) >= 600 then raise exception 'pc_com_many'; end if;
  insert into public.private_collab_comentarios
    (collab_id, padre, autor, hoja, linea, verso, texto, seg, seccion, fuente_tipo, fuente_id)
  values
    (p_id, p_padre, me, p_hoja, greatest(coalesce(p_linea, 0), 0),
     left(coalesce(nullif(btrim(coalesce(p_verso, '')), ''), '·'), 300),
     btrim(coalesce(p_texto, '')), p_seg, v_seccion, p_fuente_tipo, p_fuente_id)
  returning id into nuevo;
  if p_padre is not null then
    update public.private_collab_comentarios
       set resuelto_at = null, resuelto_por = null
     where id = p_padre and resuelto_at is not null;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  if not exists (select 1 from jsonb_array_elements(c.ocultas) o where o->>'id' = p_hoja) then
    perform public.pc_notify(x.user_id, 'pc_comment', me, p_id, c.title)
      from public.private_collab_miembros x
     where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me and x.permiso <> 'lee'
       and not exists (select 1 from public.notices n where n.user_id = x.user_id and n.kind = 'pc_comment' and n.ref_id = p_id and not coalesce(n.read, false));
  end if;
  return nuevo;
end;
$function$;

create or replace function public.pc_puede_propuesta_uid(p_uid uuid, p_path text)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select p_uid is not null
    and exists (
      select 1
        from public.private_collab_propuestas q
        join public.private_collabs c on c.id = q.collab_id
        join public.private_collab_miembros m
          on m.collab_id = c.id and m.user_id = p_uid
       where (q.path = p_path or q.path_beat = p_path)
         and c.status in ('pending', 'active')
         and m.estado = 'active'
         and (c.owner_id = p_uid or q.autor = p_uid or m.acuerdo_at is not null)
         and (q.origen <> 'mezcla' or public.es_premium(p_uid) or public.es_elite(p_uid))
         and (c.owner_id = p_uid or not public.pc_bloqueado_entre(c.owner_id, p_uid))
         and (q.autor = p_uid or not public.pc_bloqueado_entre(q.autor, p_uid))
    )
$function$;

create or replace function public.pc_puede_propuesta(p_path text)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select auth.uid() is not null
    and public.pc_puede_propuesta_uid(auth.uid(), p_path)
$function$;

create or replace function public.pc_propuesta_poner(
  p_id uuid, p_path text, p_path_beat text, p_nombre text, p_nota text,
  p_size bigint, p_duracion numeric, p_origen text
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; objeto record; nuevo uuid; salen text[];
  v_nombre text := nullif(btrim(coalesce(p_nombre, '')), '');
  v_nota text := nullif(btrim(coalesce(p_nota, '')), '');
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros
   where collab_id = p_id and user_id = me and estado = 'active';
  if m.id is null then raise exception 'pc_not_party'; end if;
  if coalesce(public.pc_permiso(p_id, me), '') <> 'escribe' then raise exception 'pc_permiso'; end if;
  if c.owner_id <> me and m.acuerdo_at is null then raise exception 'pc_agree_required'; end if;
  if c.owner_id <> me and public.pc_bloqueado_entre(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if p_origen is null or p_origen not in ('pista', 'mezcla') then raise exception 'pc_propuesta_mal'; end if;
  if p_origen = 'mezcla' and not (public.es_premium(me) or public.es_elite(me)) then raise exception 'pc_propuesta_pro'; end if;
  if p_path is null
     or p_path !~ ('^' || me::text || '/pc-prop-' || p_id::text || '-[0-9]+\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800
     or (v_nombre is not null and length(v_nombre) > 160)
     or (v_nota is not null and length(v_nota) > 280)
     or (p_duracion is not null and (p_duracion < 0 or p_duracion > 86400)) then
    raise exception 'pc_propuesta_mal';
  end if;
  if p_path_beat is not null and (
    p_origen <> 'mezcla'
    or p_path_beat <> regexp_replace(p_path, '\.mp3$', '-beat.mp3')
  ) then raise exception 'pc_propuesta_mal'; end if;
  if not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path and u.user_id = me and u.bytes = p_size
  ) then
    select name, metadata into objeto from storage.objects
     where bucket_id = 'audios' and name = p_path and archived_at is null;
    if not found
       or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
       or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
      raise exception 'pc_propuesta_mal';
    end if;
  end if;
  if p_path_beat is not null and not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path_beat and u.user_id = me and u.bytes > 0 and u.bytes <= 52428800
  ) and not exists (
    select 1 from storage.objects o
     where o.bucket_id = 'audios' and o.name = p_path_beat and o.archived_at is null
       and coalesce((o.metadata ->> 'size')::bigint, 0) > 0
       and coalesce((o.metadata ->> 'size')::bigint, 0) <= 52428800
       and coalesce(o.metadata ->> 'mimetype', '') in ('audio/mpeg', 'audio/mp3')
  ) then raise exception 'pc_propuesta_mal'; end if;
  insert into public.private_collab_propuestas
    (collab_id, autor, path, path_beat, nombre, nota, size, duracion, origen)
  values (p_id, me, p_path, p_path_beat, v_nombre, v_nota, p_size, p_duracion, p_origen)
  returning id into nuevo;
  with viejas as (
    select id from public.private_collab_propuestas
     where collab_id = p_id
     order by created_at desc, id desc
     offset 3
  ), borradas as (
    delete from public.private_collab_propuestas q
     using viejas v where q.id = v.id
     returning q.path, q.path_beat
  )
  select coalesce(array_agg(x), '{}'::text[]) into salen
    from (select path as x from borradas union all select path_beat from borradas where path_beat is not null) z;
  perform public.pc_notify(x.user_id, 'pc_propuesta', me, p_id, c.title)
    from public.private_collab_miembros x
   where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me
     and not exists (select 1 from public.notices n where n.user_id = x.user_id and n.kind = 'pc_propuesta' and n.ref_id = p_id and not coalesce(n.read, false));
  return jsonb_build_object('id', nuevo, 'salen', to_jsonb(coalesce(salen, '{}'::text[])));
end;
$function$;

create or replace function public.pc_propuesta_quitar(p_prop uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); q record; salen text[];
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select p.*, c.owner_id into q
    from public.private_collab_propuestas p
    join public.private_collabs c on c.id = p.collab_id
   where p.id = p_prop for update of p;
  if not found then return jsonb_build_object('salen', '[]'::jsonb); end if;
  if q.autor <> me and q.owner_id <> me then raise exception 'pc_permiso'; end if;
  delete from public.private_collab_propuestas where id = p_prop;
  salen := array_remove(array[q.path, q.path_beat], null);
  return jsonb_build_object('salen', to_jsonb(salen));
end;
$function$;

create or replace function public.pc_guia_reset()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if new.estado = 'pending' and old.estado is distinct from 'pending' then
    new.escucha_guiada_at := null;
  end if;
  return new;
end;
$function$;

drop trigger if exists pc_guia_reset on public.private_collab_miembros;
create trigger pc_guia_reset
  before update of estado on public.private_collab_miembros
  for each row execute function public.pc_guia_reset();

create or replace function public.pc_propuestas_fuera()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if tg_table_name = 'private_collab_miembros' then
    if new.estado in ('left', 'removed', 'declined') and old.estado is distinct from new.estado then
      delete from public.private_collab_propuestas
       where collab_id = new.collab_id and autor = new.user_id;
    end if;
  elsif tg_table_name = 'private_collabs' then
    if new.status in ('ended', 'declined') and old.status is distinct from new.status then
      delete from public.private_collab_propuestas where collab_id = new.id;
    end if;
  end if;
  return new;
end;
$function$;

drop trigger if exists pc_propuestas_fuera_miembro on public.private_collab_miembros;
create trigger pc_propuestas_fuera_miembro
  after update of estado on public.private_collab_miembros
  for each row execute function public.pc_propuestas_fuera();

drop trigger if exists pc_propuestas_fuera_collab on public.private_collabs;
create trigger pc_propuestas_fuera_collab
  after update of status on public.private_collabs
  for each row execute function public.pc_propuestas_fuera();

drop policy if exists audios_pc_propuesta_select on storage.objects;
create policy audios_pc_propuesta_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'audios'
    and archived_at is null
    and public.pc_puede_propuesta(name)
  );

revoke all on function public.pc_guia_escucha_hecha(uuid) from public;
grant execute on function public.pc_guia_escucha_hecha(uuid) to authenticated;

revoke all on function public.pc_guia_respuesta(uuid, text, text, integer, text, numeric, text, text, uuid) from public;
grant execute on function public.pc_guia_respuesta(uuid, text, text, integer, text, numeric, text, text, uuid) to authenticated;

revoke all on function public.pc_comentar_en(uuid, text, integer, text, text, uuid, numeric, text, text, uuid) from public;
grant execute on function public.pc_comentar_en(uuid, text, integer, text, text, uuid, numeric, text, text, uuid) to authenticated;

revoke all on function public.pc_puede_propuesta_uid(uuid, text) from public;
revoke all on function public.pc_puede_propuesta_uid(uuid, text) from anon, authenticated;

revoke all on function public.pc_puede_propuesta(text) from public;
grant execute on function public.pc_puede_propuesta(text) to authenticated;

revoke all on function public.pc_propuesta_poner(uuid, text, text, text, text, bigint, numeric, text) from public;
grant execute on function public.pc_propuesta_poner(uuid, text, text, text, text, bigint, numeric, text) to authenticated;

revoke all on function public.pc_propuesta_quitar(uuid) from public;
grant execute on function public.pc_propuesta_quitar(uuid) to authenticated;

revoke all on function public.pc_guia_reset() from public;
revoke all on function public.pc_guia_reset() from anon, authenticated;

revoke all on function public.pc_propuestas_fuera() from public;
revoke all on function public.pc_propuestas_fuera() from anon, authenticated;

commit;
