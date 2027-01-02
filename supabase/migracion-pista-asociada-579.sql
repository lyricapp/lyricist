alter table public.r2_lotes add column if not exists collab_id uuid
  references public.private_collabs(id) on delete set null;
alter table public.r2_lotes add column if not exists pista_por uuid
  references auth.users(id) on delete set null;
alter table public.r2_lotes add column if not exists pista_nombre text;
alter table public.r2_lotes add column if not exists pista_mime text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.r2_lotes'::regclass
      and conname = 'r2_lotes_pista_nombre_check'
  ) then
    alter table public.r2_lotes add constraint r2_lotes_pista_nombre_check
      check (pista_nombre is null or char_length(pista_nombre) <= 160);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.r2_lotes'::regclass
      and conname = 'r2_lotes_pista_mime_check'
  ) then
    alter table public.r2_lotes add constraint r2_lotes_pista_mime_check
      check (pista_mime is null or char_length(pista_mime) <= 80);
  end if;
end $$;

create unique index if not exists r2_lotes_pista_pendiente_idx
  on public.r2_lotes (collab_id)
  where estado = 'reservado' and collab_id is not null;
create index if not exists r2_uploads_collab_tipo_idx
  on public.r2_uploads (collab_id, tipo, estado)
  where collab_id is not null;

grant select (collab_id, pista_por, pista_nombre, pista_mime)
  on public.r2_lotes to service_role;

create or replace function public.pc_pista_contexto(p_uid uuid, p_collab uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  dueno uuid;
  c record;
  m record;
begin
  if p_uid is null or p_collab is null then
    return jsonb_build_object('ok', false, 'error', 'forbidden');
  end if;
  select owner_id into dueno from public.private_collabs where id = p_collab;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'forbidden');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(dueno::text, 0));
  select * into c from public.private_collabs where id = p_collab for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'forbidden');
  end if;
  if p_uid = c.owner_id then
    if c.status not in ('pending', 'active') then
      return jsonb_build_object('ok', false, 'error', 'not_active',
        'owner_id', c.owner_id);
    end if;
  else
    select * into m from public.private_collab_miembros
    where collab_id = p_collab and user_id = p_uid;
    if not found or m.estado <> 'active' or m.permiso <> 'escribe' then
      return jsonb_build_object('ok', false, 'error', 'forbidden',
        'owner_id', c.owner_id);
    end if;
    if c.status <> 'active' then
      return jsonb_build_object('ok', false, 'error', 'not_active',
        'owner_id', c.owner_id);
    end if;
    if public.pc_bloqueo_activo(p_collab, p_uid) then
      return jsonb_build_object('ok', false, 'error', 'blocked',
        'owner_id', c.owner_id);
    end if;
  end if;
  return jsonb_build_object('ok', true, 'owner_id', c.owner_id,
    'status', c.status, 'track_path', c.track_path, 'track_by', c.track_by);
end $function$;
revoke all on function public.pc_pista_contexto(uuid, uuid)
  from public, anon, authenticated;

create or replace function public.pc_pista_reservar(
  p_uid uuid, p_collab uuid, p_lote uuid,
  p_nombre text, p_mime text, p_bytes bigint, p_bytes_play bigint default 0)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  ctx jsonb;
  dueno uuid;
  firma text;
  previo record;
  expiradas jsonb := '[]'::jsonb;
  expira timestamptz := now() + interval '30 minutes';
  ruta text;
  tope bigint;
  cambia bigint := 0;
  total bigint;
begin
  if p_lote is null or p_bytes is null or p_bytes <= 0 or p_bytes > 52428800
     or coalesce(p_bytes_play, 0) < 0 or coalesce(p_bytes_play, 0) > p_bytes then
    return jsonb_build_object('ok', false, 'error',
      case when coalesce(p_bytes, 0) > 52428800 then 'too_big' else 'bad_path' end);
  end if;
  if coalesce(p_mime, '') not in (
       'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac',
       'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm',
       'video/mp4', 'video/webm') then
    return jsonb_build_object('ok', false, 'error', 'bad_type');
  end if;
  ctx := public.pc_pista_contexto(p_uid, p_collab);
  if not (ctx ->> 'ok')::boolean then
    return ctx || jsonb_build_object('expiradas', expiradas);
  end if;
  dueno := (ctx ->> 'owner_id')::uuid;
  firma := md5(jsonb_build_object(
    'collab', p_collab, 'por', p_uid,
    'nombre', left(coalesce(p_nombre, ''), 160),
    'mime', p_mime, 'bytes', p_bytes,
    'play', coalesce(p_bytes_play, 0))::text);

  with caducados as (
    update public.r2_lotes
    set estado = 'cancelado', expira_at = null, updated_at = now()
    where collab_id = p_collab and estado = 'reservado'
      and lote <> p_lote and expira_at is not null and expira_at < now()
    returning lote
  ), sueltas as (
    update public.r2_uploads u
    set estado = 'borrando', expira_at = null
    from caducados d
    where u.lote = d.lote and u.estado = 'reservada'
    returning u.key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into expiradas from sueltas;

  select * into previo from public.r2_lotes where lote = p_lote for update;
  if found then
    if previo.collab_id is distinct from p_collab
       or previo.pista_por is distinct from p_uid
       or previo.user_id <> dueno or previo.firma <> firma then
      return jsonb_build_object('ok', false, 'error', 'lote_conflict',
        'owner_id', dueno, 'expiradas', expiradas);
    end if;
    if previo.estado = 'activado' then
      return jsonb_build_object('ok', true, 'lote', p_lote, 'activado', true,
        'owner_id', dueno, 'items', public.r2_lote_items(p_lote),
        'expiradas', expiradas);
    end if;
    if previo.estado = 'reservado' and previo.expira_at > now()
       and exists (select 1 from public.r2_uploads
                   where lote = p_lote and estado = 'reservada'
                     and tipo = 'pc-track' and rol = 'principal') then
      return jsonb_build_object('ok', true, 'lote', p_lote,
        'owner_id', dueno, 'expira_at', previo.expira_at,
        'items', public.r2_lote_items(p_lote), 'expiradas', expiradas);
    end if;
    with sueltas as (
      update public.r2_uploads
      set estado = 'borrando', expira_at = null
      where lote = p_lote and estado = 'reservada'
      returning key
    )
    select expiradas || coalesce(jsonb_agg(key), '[]'::jsonb)
      into expiradas from sueltas;
    delete from public.r2_lotes where lote = p_lote;
  end if;

  if exists (select 1 from public.r2_lotes
             where collab_id = p_collab and estado = 'reservado') then
    return jsonb_build_object('ok', false, 'error', 'ocupada',
      'owner_id', dueno, 'expiradas', expiradas);
  end if;

  tope := public.tope_almacen(dueno);
  if p_bytes > 26214400 and tope is not null and tope < 1073741824 then
    return jsonb_build_object('ok', false, 'error', 'too_big',
      'owner_id', dueno, 'expiradas', expiradas);
  end if;
  if ctx ->> 'track_path' is not null then
    select coalesce(sum(u.bytes), 0) into cambia
    from public.r2_uploads u
    where u.user_id = dueno and u.estado = 'activa'
      and u.key in ('library/' || (ctx ->> 'track_path'),
                    'library/' || (ctx ->> 'track_path') || '.play.mp3');
  end if;
  total := p_bytes + coalesce(p_bytes_play, 0);
  if tope is not null and public.uso_almacen(dueno) - cambia + total > tope then
    return jsonb_build_object('ok', false, 'error', 'quota',
      'owner_id', dueno, 'expiradas', expiradas);
  end if;

  ruta := dueno::text || '/pc-' || p_collab::text || '-'
          || gen_random_uuid()::text;
  insert into public.r2_lotes
    (lote, user_id, firma, estado, expira_at,
     collab_id, pista_por, pista_nombre, pista_mime)
  values
    (p_lote, dueno, firma, 'reservado', expira,
     p_collab, p_uid, left(coalesce(p_nombre, ''), 160), p_mime);
  insert into public.r2_uploads
    (key, user_id, bytes, estado, logica, tipo, rol, orden,
     content_type, collab_id, expira_at, lote)
  values
    ('library/' || ruta, dueno, p_bytes, 'reservada', 'library',
     'pc-track', 'principal', 0, p_mime, p_collab, expira, p_lote);
  if coalesce(p_bytes_play, 0) > 0 then
    insert into public.r2_uploads
      (key, user_id, bytes, estado, logica, tipo, rol, orden,
       content_type, collab_id, expira_at, lote)
    values
      ('library/' || ruta || '.play.mp3', dueno, p_bytes_play,
       'reservada', 'library', 'pc-track', 'play', 1,
       'audio/mpeg', p_collab, expira, p_lote);
  end if;

  return jsonb_build_object('ok', true, 'lote', p_lote,
    'owner_id', dueno, 'expira_at', expira, 'path', ruta,
    'items', public.r2_lote_items(p_lote), 'expiradas', expiradas);
end $function$;
revoke all on function public.pc_pista_reservar(uuid, uuid, uuid, text, text, bigint, bigint)
  from public, anon, authenticated;
grant execute on function public.pc_pista_reservar(uuid, uuid, uuid, text, text, bigint, bigint)
  to service_role;

create or replace function public.pc_pista_activar(
  p_uid uuid, p_collab uuid, p_lote uuid,
  p_fallidas integer[] default '{}')
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  ctx jsonb;
  dueno uuid;
  lote_row record;
  principal record;
  play_row record;
  prev text;
  sal_viejas jsonb := '[]'::jsonb;
  liberar jsonb := '[]'::jsonb;
  claves jsonb := '[]'::jsonb;
  referenciada boolean := false;
  prev_owner bigint := 0;
  tope bigint;
  con_play boolean := false;
begin
  if p_lote is null or exists (
       select 1 from unnest(coalesce(p_fallidas, '{}')) as f
       where f <> 1) then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  ctx := public.pc_pista_contexto(p_uid, p_collab);
  if not (ctx ->> 'ok')::boolean then
    return ctx;
  end if;
  dueno := (ctx ->> 'owner_id')::uuid;
  prev := ctx ->> 'track_path';

  select * into lote_row from public.r2_lotes where lote = p_lote for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found',
      'owner_id', dueno);
  end if;
  if lote_row.collab_id is distinct from p_collab
     or lote_row.pista_por is distinct from p_uid
     or lote_row.user_id <> dueno then
    return jsonb_build_object('ok', false, 'error', 'forbidden',
      'owner_id', dueno);
  end if;

  select u.*, substr(u.key, 9) as path into principal
  from public.r2_uploads u
  where u.lote = p_lote and u.tipo = 'pc-track' and u.rol = 'principal';
  if lote_row.estado = 'activado' then
    return jsonb_build_object('ok', true, 'lote', p_lote, 'ya', true,
      'owner_id', dueno, 'path', principal.path,
      'items', public.r2_lote_items(p_lote), 'viejas', '[]'::jsonb);
  end if;
  if lote_row.estado <> 'reservado' or principal.key is null
     or principal.estado <> 'reservada' then
    return jsonb_build_object('ok', false, 'error', 'not_found',
      'owner_id', dueno);
  end if;
  if lote_row.expira_at is null or lote_row.expira_at < now() then
    with sueltas as (
      update public.r2_uploads
      set estado = 'borrando', expira_at = null
      where lote = p_lote and estado = 'reservada'
      returning key
    )
    select coalesce(jsonb_agg(key), '[]'::jsonb) into claves from sueltas;
    update public.r2_lotes
    set estado = 'cancelado', expira_at = null, updated_at = now()
    where lote = p_lote;
    return jsonb_build_object('ok', false, 'error', 'expirada',
      'owner_id', dueno, 'claves', claves);
  end if;

  select u.*, substr(u.key, 9) as path into play_row
  from public.r2_uploads u
  where u.lote = p_lote and u.tipo = 'pc-track' and u.rol = 'play';
  if play_row.key is not null and play_row.estado = 'reservada'
     and 1 = any(coalesce(p_fallidas, '{}')) then
    update public.r2_uploads u
    set estado = 'borrando', expira_at = null
    where u.key = play_row.key and u.estado = 'reservada';
    if not found then
      return jsonb_build_object('ok', false, 'error', 'db',
        'owner_id', dueno);
    end if;
    liberar := jsonb_build_array(play_row.key);
    play_row.estado := 'borrando';
  end if;
  con_play := play_row.key is not null and play_row.estado = 'reservada';

  tope := public.tope_almacen(dueno);
  if prev is not null then
    select coalesce(sum(u.bytes), 0) into prev_owner
    from public.r2_uploads u
    where u.user_id = dueno and u.estado = 'activa'
      and u.key in ('library/' || prev, 'library/' || prev || '.play.mp3');
  end if;
  if tope is not null and public.uso_almacen(dueno) - prev_owner > tope then
    return jsonb_build_object('ok', false, 'error', 'quota',
      'owner_id', dueno, 'claves', liberar);
  end if;

  if prev is not null and prev <> principal.path then
    referenciada := exists (
      select 1 from public.private_collabs c
      where c.id <> p_collab and c.track_path = prev)
      or exists (
      select 1 from public.private_collabs c
      where c.mezcla_path = prev)
      or exists (
      select 1 from public.private_collab_propuestas q
      where q.path = prev or q.path_beat = prev);
    if not referenciada then
      update public.r2_uploads
      set estado = 'borrando', expira_at = null
      where key in ('library/' || prev, 'library/' || prev || '.play.mp3')
        and estado in ('reservada', 'activa');
      perform public.pc_encolar_borrado(prev, p_collab);
      sal_viejas := jsonb_build_array(
        'library/' || prev, 'library/' || prev || '.play.mp3');
    end if;
  end if;

  update public.private_collabs
  set track_path = principal.path,
      track_name = lote_row.pista_nombre,
      track_mime = lote_row.pista_mime,
      track_size = principal.bytes,
      track_by = p_uid
  where id = p_collab;

  update public.r2_uploads
  set estado = 'activa', expira_at = null
  where lote = p_lote and estado = 'reservada'
    and tipo = 'pc-track' and rol in ('principal', 'play');

  sal_viejas := sal_viejas || liberar;
  update public.r2_lotes
  set estado = 'activado', viejas = sal_viejas, expira_at = null,
      updated_at = now()
  where lote = p_lote;

  return jsonb_build_object('ok', true, 'lote', p_lote,
    'owner_id', dueno, 'path', principal.path, 'prev', prev,
    'play', con_play, 'items', public.r2_lote_items(p_lote),
    'viejas', sal_viejas);
end $function$;
revoke all on function public.pc_pista_activar(uuid, uuid, uuid, integer[])
  from public, anon, authenticated;
grant execute on function public.pc_pista_activar(uuid, uuid, uuid, integer[])
  to service_role;

create or replace function public.pc_pista_cancelar(
  p_uid uuid, p_collab uuid, p_lote uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  dueno uuid;
  lote_row record;
  claves jsonb := '[]'::jsonb;
begin
  if p_uid is null or p_collab is null or p_lote is null then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  select user_id into dueno from public.r2_lotes where lote = p_lote;
  if not found then
    return jsonb_build_object('ok', true, 'lote', p_lote,
      'claves', claves);
  end if;
  perform pg_advisory_xact_lock(hashtextextended(dueno::text, 0));
  select * into lote_row from public.r2_lotes where lote = p_lote for update;
  if not found then
    return jsonb_build_object('ok', true, 'lote', p_lote,
      'claves', claves);
  end if;
  if lote_row.collab_id is distinct from p_collab
     or lote_row.pista_por is distinct from p_uid then
    return jsonb_build_object('ok', false, 'error', 'forbidden',
      'owner_id', dueno);
  end if;
  if lote_row.estado = 'activado' then
    return jsonb_build_object('ok', true, 'lote', p_lote, 'ya', true,
      'owner_id', dueno, 'claves', claves);
  end if;
  if lote_row.estado = 'reservado' then
    with sueltas as (
      update public.r2_uploads
      set estado = 'borrando', expira_at = null
      where lote = p_lote and estado = 'reservada'
      returning key
    )
    select coalesce(jsonb_agg(key), '[]'::jsonb) into claves from sueltas;
    update public.r2_lotes
    set estado = 'cancelado', expira_at = null, updated_at = now()
    where lote = p_lote;
  end if;
  return jsonb_build_object('ok', true, 'lote', p_lote,
    'owner_id', dueno, 'claves', claves);
end $function$;
revoke all on function public.pc_pista_cancelar(uuid, uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.pc_pista_cancelar(uuid, uuid, uuid)
  to service_role;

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
    case when p_path ~ '/pc-[0-9a-f-]{36}-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'
      then p_path || '.play.mp3' end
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
revoke all on function public.pc_encolar_borrado(text, uuid)
  from public, anon, authenticated;
grant execute on function public.pc_encolar_borrado(text, uuid)
  to service_role;

revoke all on function public.pc_set_track(uuid, text, text, text, bigint)
  from public, anon, authenticated;
grant execute on function public.pc_set_track(uuid, text, text, text, bigint)
  to service_role;
