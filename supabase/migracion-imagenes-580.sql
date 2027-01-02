alter table public.profiles add column if not exists photo_path text;
alter table public.public_songs add column if not exists cover_path text;
alter table public.r2_uploads add column if not exists destino text;
do $$ begin
  alter table public.profiles add constraint profiles_photo_path_check
    check (photo_path is null or photo_path ~ '^foto/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.public_songs add constraint public_songs_cover_path_check
    check (cover_path is null or cover_path ~ '^foto/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$');
exception when duplicate_object then null; end $$;
revoke insert (photo_path), update (photo_path) on public.profiles from anon, authenticated;
revoke insert (cover_path), update (cover_path) on public.public_songs from anon, authenticated;
grant select (photo_path) on public.profiles to anon, authenticated;
grant select (cover_path) on public.public_songs to anon, authenticated;
grant select, insert, update on public.profiles to service_role;
grant select, insert, update on public.public_songs to service_role;
create index if not exists r2_uploads_foto_destino_idx
  on public.r2_uploads (user_id, destino) where tipo = 'foto' and estado = 'activa';
create table if not exists public.img_borrados (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('portadas', 'eventos')),
  path text not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'reclamado', 'hecho')),
  intentos integer not null default 0,
  claim_token uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket, path)
);
alter table public.img_borrados enable row level security;
revoke all on table public.img_borrados from public, anon, authenticated;
grant select, insert, update, delete on table public.img_borrados to service_role;

create or replace function public.r2_lote_items(p_lote uuid)
returns jsonb
language sql
stable security definer
set search_path to ''
as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
           'i', u.orden, 'tipo', u.tipo, 'rol', u.rol,
           'area', split_part(u.key, '/', 1),
           'path', substr(u.key, length(split_part(u.key, '/', 1)) + 2),
           'key', u.key, 'logica', u.logica, 'bytes', u.bytes,
           'content_type', u.content_type, 'estado', u.estado, 'destino', u.destino)
         order by u.orden), '[]'::jsonb)
  from public.r2_uploads u
  where u.lote = p_lote and u.estado in ('reservada', 'activa');
$function$;
revoke all on function public.r2_lote_items(uuid) from public, anon, authenticated;
grant execute on function public.r2_lote_items(uuid) to service_role;

create or replace function public.reservar_lote(p_uid uuid, p_lote uuid, p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  firma text;
  previo record;
  expiradas jsonb := '[]'::jsonb;
  item jsonb;
  i integer;
  tipo text;
  rol text;
  logica text;
  bytes bigint;
  ctype text;
  ext text;
  area text;
  ruta text;
  rutas text[] := '{}';
  total bigint := 0;
  cambia bigint := 0;
  tope bigint;
  expira timestamptz := now() + interval '30 minutes';
  compra uuid;
  collab uuid;
  destino text;
  de integer;
begin
  if p_uid is null or p_lote is null or p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 8 then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  firma := md5(p_items::text);

  with caducadas as (
    update public.r2_uploads u
    set estado = 'borrando', expira_at = null
    where u.user_id = p_uid and u.estado = 'reservada'
      and u.expira_at is not null and u.expira_at < now()
      and u.key not like 'library/%/pc-%'
    returning u.key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into expiradas from caducadas;
  update public.r2_lotes
  set estado = 'cancelado', updated_at = now()
  where user_id = p_uid and estado = 'reservado'
    and expira_at is not null and expira_at < now() and lote <> p_lote;

  select * into previo from public.r2_lotes where lote = p_lote for update;
  if found then
    if previo.user_id <> p_uid or previo.firma <> firma then
      return jsonb_build_object('ok', false, 'error', 'lote_conflict');
    end if;
    if previo.estado = 'activado' then
      return jsonb_build_object('ok', true, 'lote', p_lote, 'activado', true,
        'items', public.r2_lote_items(p_lote), 'expiradas', expiradas);
    end if;
    if previo.estado = 'reservado' and previo.expira_at > now()
       and exists (select 1 from public.r2_uploads
                   where lote = p_lote and estado = 'reservada') then
      return jsonb_build_object('ok', true, 'lote', p_lote,
        'expira_at', previo.expira_at,
        'items', public.r2_lote_items(p_lote), 'expiradas', expiradas);
    end if;
    with caducadas as (
      update public.r2_uploads u
      set estado = 'borrando', expira_at = null
      where u.lote = p_lote and u.estado = 'reservada'
      returning u.key
    )
    select expiradas || coalesce(jsonb_agg(key), '[]'::jsonb)
      into expiradas from caducadas;
    delete from public.r2_lotes where lote = p_lote;
  end if;

  for i in 0 .. jsonb_array_length(p_items) - 1 loop
    item := p_items -> i;
    tipo := item ->> 'tipo';
    rol := coalesce(item ->> 'rol', 'principal');
    logica := item ->> 'logica';
    bytes := (item ->> 'bytes')::bigint;
    ctype := split_part(coalesce(item ->> 'content_type', ''), ';', 1);
    compra := nullif(item ->> 'compra_id', '')::uuid;
    collab := nullif(item ->> 'collab_id', '')::uuid;
    de := nullif(item ->> 'de', '')::integer;
    destino := item ->> 'destino';
    if tipo not in ('biblioteca', 'beat', 'venta', 'preview', 'prueba',
                    'cancion', 'collab', 'reto', 'escucha', 'pc-temp', 'foto')
       or rol not in ('principal', 'play', 'full', 'preview', 'prueba',
                      'voz', 'beat', 'biblioteca')
       or bytes is null or bytes <= 0 or bytes > 52428800 then
      return jsonb_build_object('ok', false, 'error',
        case when bytes is not null and bytes > 52428800 then 'too_big' else 'bad_path' end);
    end if;
    ext := case ctype
      when 'audio/mpeg' then 'mp3'
      when 'audio/mp4' then 'm4a'
      when 'audio/x-m4a' then 'm4a'
      when 'audio/aac' then 'aac'
      when 'audio/wav' then 'wav'
      when 'audio/x-wav' then 'wav'
      when 'audio/ogg' then 'ogg'
      when 'audio/webm' then 'webm'
      when 'video/mp4' then 'mp4'
      when 'video/webm' then 'webm'
      when 'image/jpeg' then 'jpg'
      when 'image/png' then 'png'
      when 'image/webp' then 'webp'
      when 'application/pdf' then 'pdf'
      else null end;
    if ext is null then
      return jsonb_build_object('ok', false, 'error', 'bad_type');
    end if;
    if rol = 'play' and ctype <> 'audio/mpeg' then
      return jsonb_build_object('ok', false, 'error', 'bad_type');
    end if;
    if tipo = 'biblioteca' then
      if logica is null or logica !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,179}$'
         or logica like 'pc-%' or logica like '%.play.mp3' then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      if logica = 'cover-img' or logica like 'cov-%' or logica like 'covgal-%' then
        if ctype not in ('image/jpeg', 'image/png', 'image/webp') then
          return jsonb_build_object('ok', false, 'error', 'bad_type');
        end if;
        if bytes > 10485760 then
          return jsonb_build_object('ok', false, 'error', 'too_big');
        end if;
      elsif ctype not like 'audio/%' and ctype not like 'video/%' then
        return jsonb_build_object('ok', false, 'error', 'bad_type');
      end if;
      if exists (select 1 from jsonb_array_elements(p_items) with ordinality as e(v, n)
                 where n - 1 < i and v ->> 'tipo' = 'biblioteca'
                   and v ->> 'logica' = logica) then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
    elsif tipo = 'prueba' then
      if bytes > 6291456 then
        return jsonb_build_object('ok', false, 'error', 'too_big');
      end if;
      if ctype not in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf') then
        return jsonb_build_object('ok', false, 'error', 'bad_type');
      end if;
      if compra is null or not exists (
        select 1 from public.beat_compras c
        where c.id = compra and c.comprador = p_uid
          and c.estado in ('abierta', 'disputa')) then
        return jsonb_build_object('ok', false, 'error', 'forbidden');
      end if;
    elsif tipo in ('venta', 'preview') then
      if ctype not like 'audio/%' and ctype not like 'video/%' then
        return jsonb_build_object('ok', false, 'error', 'bad_type');
      end if;
      if not public.puede_vender(p_uid) then
        return jsonb_build_object('ok', false, 'error', 'forbidden');
      end if;
    elsif tipo = 'escucha' then
      if ctype <> 'audio/mpeg' or collab is null
         or coalesce(item ->> 'sub', '') not in ('mezcla', 'prop') then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
    elsif tipo = 'pc-temp' then
      if collab is null or (ctype not like 'audio/%' and ctype not like 'video/%') then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
    elsif tipo = 'foto' then
      if rol <> 'principal'
         or destino is null
         or (destino <> 'perfil'
             and destino !~ '^portada:[A-Za-z0-9_-]{1,64}$')
         or exists (select 1 from jsonb_array_elements(p_items) with ordinality as e(v, n)
                    where n - 1 < i and v ->> 'tipo' = 'foto'
                      and v ->> 'destino' = destino) then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      if ctype not in ('image/jpeg', 'image/png', 'image/webp') then
        return jsonb_build_object('ok', false, 'error', 'bad_type');
      end if;
      if bytes > 1048576 then
        return jsonb_build_object('ok', false, 'error', 'too_big');
      end if;
    elsif ctype not like 'audio/%' and ctype not like 'video/%' then
      return jsonb_build_object('ok', false, 'error', 'bad_type');
    end if;
    if rol in ('play', 'voz', 'beat') and (de is null or de < 0 or de >= i) then
      return jsonb_build_object('ok', false, 'error', 'bad_path');
    end if;
    total := total + bytes;
  end loop;

  tope := public.tope_almacen(p_uid);
  if exists (select 1 from jsonb_array_elements(p_items) e
             where e ->> 'tipo' in ('biblioteca', 'escucha', 'pc-temp')
               and (e ->> 'bytes')::bigint > 26214400)
     and tope is not null and tope < 1073741824 then
    return jsonb_build_object('ok', false, 'error', 'too_big');
  end if;
  select coalesce(sum(u.bytes), 0) into cambia
  from public.r2_uploads u
  where u.user_id = p_uid and u.estado = 'activa'
    and ((u.tipo = 'biblioteca'
          and u.logica in (select e ->> 'logica'
                           from jsonb_array_elements(p_items) e
                           where e ->> 'tipo' = 'biblioteca'))
         or (u.tipo = 'foto'
             and u.destino in (select e ->> 'destino'
                               from jsonb_array_elements(p_items) e
                               where e ->> 'tipo' = 'foto')));
  if tope is not null and public.uso_almacen(p_uid) - cambia + total > tope then
    return jsonb_build_object('ok', false, 'error', 'quota');
  end if;

  insert into public.r2_lotes (lote, user_id, firma, estado, expira_at)
  values (p_lote, p_uid, firma, 'reservado', expira);

  for i in 0 .. jsonb_array_length(p_items) - 1 loop
    item := p_items -> i;
    tipo := item ->> 'tipo';
    rol := coalesce(item ->> 'rol', 'principal');
    logica := item ->> 'logica';
    bytes := (item ->> 'bytes')::bigint;
    ctype := split_part(coalesce(item ->> 'content_type', ''), ';', 1);
    compra := nullif(item ->> 'compra_id', '')::uuid;
    collab := nullif(item ->> 'collab_id', '')::uuid;
    de := nullif(item ->> 'de', '')::integer;
    destino := item ->> 'destino';
    ext := case ctype
      when 'audio/mpeg' then 'mp3' when 'audio/mp4' then 'm4a'
      when 'audio/x-m4a' then 'm4a' when 'audio/aac' then 'aac'
      when 'audio/wav' then 'wav' when 'audio/x-wav' then 'wav'
      when 'audio/ogg' then 'ogg' when 'audio/webm' then 'webm'
      when 'video/mp4' then 'mp4' when 'video/webm' then 'webm'
      when 'image/jpeg' then 'jpg' when 'image/png' then 'png'
      when 'image/webp' then 'webp' when 'application/pdf' then 'pdf'
    end;
    area := case tipo
      when 'biblioteca' then 'library'
      when 'escucha' then 'library'
      when 'pc-temp' then 'library'
      when 'foto' then 'foto'
      when 'beat' then 'published'
      when 'preview' then 'published'
      when 'cancion' then 'published'
      when 'venta' then 'venta'
      when 'prueba' then 'prueba'
      else 'collab' end;
    if rol = 'play' then
      ruta := rutas[de + 1] || '.play.mp3';
    elsif rol = 'beat' and tipo = 'escucha' then
      ruta := regexp_replace(rutas[de + 1], '\.mp3$', '-beat.mp3');
    elsif rol = 'voz' then
      ruta := regexp_replace(rutas[de + 1], '-b\.[^.]+$', '-v.' || ext);
    elsif tipo = 'biblioteca' then
      ruta := p_uid::text || '/' || gen_random_uuid()::text || '.' || ext;
    elsif tipo = 'foto' then
      ruta := p_uid::text || '/' || gen_random_uuid()::text || '.' || ext;
    elsif tipo = 'venta' then
      ruta := p_uid::text || '/v-' || gen_random_uuid()::text || '.' || ext;
    elsif tipo = 'prueba' then
      ruta := p_uid::text || '/p-' || gen_random_uuid()::text || '.' || ext;
    elsif tipo = 'cancion' then
      ruta := p_uid::text || '/song-' || gen_random_uuid()::text || '.' || ext;
    elsif tipo in ('collab', 'reto') then
      ruta := p_uid::text || '/' || gen_random_uuid()::text || '-b.' || ext;
    elsif tipo = 'escucha' then
      ruta := p_uid::text || '/pc-' || (item ->> 'sub') || '-' || collab::text
              || '-' || gen_random_uuid()::text || '.mp3';
    elsif tipo = 'pc-temp' then
      ruta := p_uid::text || '/pc-tmp-' || collab::text
              || '-' || gen_random_uuid()::text;
    else
      ruta := p_uid::text || '/' || gen_random_uuid()::text || '.' || ext;
    end if;
    rutas := rutas || ruta;
    insert into public.r2_uploads
      (key, user_id, bytes, estado, logica, tipo, rol, orden,
       content_type, compra_id, collab_id, expira_at, lote, destino)
    values
      (area || '/' || ruta, p_uid, bytes, 'reservada',
       case when tipo = 'biblioteca' then logica else area end,
       tipo, rol, i, ctype, compra, collab, expira, p_lote,
       case when tipo = 'foto' then destino else null end);
  end loop;

  return jsonb_build_object('ok', true, 'lote', p_lote, 'expira_at', expira,
    'items', public.r2_lote_items(p_lote), 'expiradas', expiradas);
end $function$;
revoke all on function public.reservar_lote(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.reservar_lote(uuid, uuid, jsonb) to service_role;

create or replace function public.activar_lote(
  p_uid uuid, p_lote uuid, p_fallidas integer[] default '{}')
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  lote_row record;
  salen_json jsonb := '[]'::jsonb;
  liberar jsonb := '[]'::jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  select * into lote_row from public.r2_lotes
  where lote = p_lote and user_id = p_uid for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if lote_row.estado = 'activado' then
    return jsonb_build_object('ok', true, 'lote', p_lote, 'activado', true,
      'items', public.r2_lote_items(p_lote), 'viejas', lote_row.viejas);
  end if;
  if lote_row.estado <> 'reservado' then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if exists (select 1 from public.r2_uploads
             where lote = p_lote and estado = 'reservada'
               and rol in ('play', 'voz')
               and orden = any(coalesce(p_fallidas, '{}'))) then
    with sueltas as (
      update public.r2_uploads
      set estado = 'borrando', expira_at = null
      where lote = p_lote and estado = 'reservada'
        and rol in ('play', 'voz')
        and orden = any(coalesce(p_fallidas, '{}'))
      returning key
    )
    select coalesce(jsonb_agg(key), '[]'::jsonb) into liberar from sueltas;
  end if;
  if not exists (select 1 from public.r2_uploads
                 where lote = p_lote and estado = 'reservada') then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  with salen as (
    update public.r2_uploads vieja
    set estado = 'borrando', expira_at = null
    from public.r2_uploads nueva
    where nueva.lote = p_lote and nueva.estado = 'reservada'
      and vieja.user_id = p_uid and vieja.estado = 'activa'
      and vieja.key <> nueva.key
      and ((nueva.tipo = 'biblioteca' and vieja.tipo = 'biblioteca'
            and vieja.logica = nueva.logica)
           or (nueva.tipo = 'foto' and vieja.tipo = 'foto'
               and vieja.destino = nueva.destino))
    returning vieja.key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into salen_json from salen;
  update public.r2_uploads
  set estado = 'activa', expira_at = null
  where lote = p_lote and estado = 'reservada';
  salen_json := salen_json || liberar;
  update public.r2_lotes
  set estado = 'activado', viejas = salen_json, expira_at = null, updated_at = now()
  where lote = p_lote;
  return jsonb_build_object('ok', true, 'lote', p_lote,
    'items', public.r2_lote_items(p_lote), 'viejas', salen_json);
end $function$;
revoke all on function public.activar_lote(uuid, uuid, integer[]) from public, anon, authenticated;
grant execute on function public.activar_lote(uuid, uuid, integer[]) to service_role;

create or replace function public.activar_foto(p_uid uuid, p_lote uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  item record;
  act jsonb;
  n integer;
begin
  if p_uid is null or p_lote is null then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  if not exists (select 1 from public.r2_uploads
                 where lote = p_lote and user_id = p_uid and tipo = 'foto'
                   and estado in ('reservada', 'activa')) then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  act := public.activar_lote(p_uid, p_lote, '{}'::integer[]);
  if act ->> 'ok' <> 'true' then return act; end if;
  for item in
    select destino, 'foto/' || substr(key, 6) as path
    from public.r2_uploads
    where lote = p_lote and user_id = p_uid and tipo = 'foto' and estado = 'activa'
    order by orden
  loop
    if item.destino = 'perfil' then
      update public.profiles set photo_path = item.path, photo = null,
        updated_at = now() where user_id = p_uid;
      get diagnostics n = row_count;
    else
      update public.public_songs set cover_path = item.path, cover = null,
        updated_at = now()
      where user_id = p_uid and song_id = substr(item.destino, 9);
      get diagnostics n = row_count;
    end if;
    if n = 0 then
      return jsonb_build_object('ok', false, 'error', 'not_found',
        'viejas', act -> 'viejas');
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'lote', p_lote,
    'items', act -> 'items', 'viejas', act -> 'viejas');
end $function$;
revoke all on function public.activar_foto(uuid, uuid) from public, anon, authenticated;
grant execute on function public.activar_foto(uuid, uuid) to service_role;

create or replace function public.limpiar_foto(p_uid uuid, p_destino text)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare claves jsonb;
begin
  if p_uid is null or (p_destino <> 'perfil'
      and coalesce(p_destino, '') !~ '^portada:[A-Za-z0-9_-]{1,64}$') then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  if p_destino = 'perfil' then
    update public.profiles set photo_path = null, photo = null, updated_at = now()
    where user_id = p_uid;
  else
    update public.public_songs set cover_path = null, cover = null, updated_at = now()
    where user_id = p_uid and song_id = substr(p_destino, 9);
  end if;
  with salen as (
    update public.r2_uploads set estado = 'borrando', expira_at = null
    where user_id = p_uid and tipo = 'foto' and destino = p_destino
      and estado = 'activa'
    returning key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into claves from salen;
  return jsonb_build_object('ok', true, 'claves', claves);
end $function$;
revoke all on function public.limpiar_foto(uuid, text) from public, anon, authenticated;
grant execute on function public.limpiar_foto(uuid, text) to service_role;

create or replace function public.activar_img(p_uid uuid, p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  item jsonb;
  destino text;
  ruta text;
  ref text;
  vieja text;
  bucket text;
  n integer;
  viejas jsonb := '[]'::jsonb;
begin
  if p_uid is null or p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 3 then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  for item in select * from jsonb_array_elements(p_items) loop
    destino := item ->> 'destino';
    ruta := item ->> 'path';
    ref := item ->> 'ref';
    vieja := null;
    if destino = 'beat' then
      bucket := 'portadas';
      if ruta !~ ('^' || p_uid::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$')
         or ref !~ '^[0-9a-f-]{36}$' then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      select cover_path into vieja from public.beats
      where id = ref::uuid and user_id = p_uid for update;
      if not found then
        return jsonb_build_object('ok', false, 'error', 'forbidden');
      end if;
      update public.beats set cover_path = ruta where id = ref::uuid;
    elsif destino = 'dosier' then
      bucket := 'portadas';
      if ruta !~ ('^' || p_uid::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$') then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      select foto into vieja from public.dosier
      where user_id = p_uid for update;
      if not found then
        return jsonb_build_object('ok', false, 'error', 'not_found');
      end if;
      update public.dosier set foto = ruta, updated_at = now()
      where user_id = p_uid;
    elsif destino in ('evento-cartel', 'evento-fondo', 'evento-qr') then
      bucket := 'eventos';
      if ref !~ '^[0-9a-f-]{36}$'
         or ruta !~ ('^' || ref || '/[0-9a-f-]{36}\.(jpg|png|webp)$') then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      if not exists (select 1 from public.eventos e where e.id = ref::uuid
                     and (e.created_by = p_uid
                          or exists (select 1 from public.app_admins a
                                     where a.user_id = p_uid)
                          or exists (select 1 from public.evento_gestores g
                                     where g.evento_id = e.id
                                       and g.user_id = p_uid))) then
        return jsonb_build_object('ok', false, 'error', 'forbidden');
      end if;
      select case destino when 'evento-cartel' then cartel_path
                          when 'evento-fondo' then fondo_path
                          else pago_qr_path end
      into vieja from public.eventos where id = ref::uuid for update;
      update public.eventos set
        cartel_path = case when destino = 'evento-cartel' then ruta else cartel_path end,
        fondo_path = case when destino = 'evento-fondo' then ruta else fondo_path end,
        pago_qr_path = case when destino = 'evento-qr' then ruta else pago_qr_path end,
        updated_at = now()
      where id = ref::uuid;
      get diagnostics n = row_count;
      if n = 0 then
        return jsonb_build_object('ok', false, 'error', 'not_found');
      end if;
    else
      return jsonb_build_object('ok', false, 'error', 'bad_path');
    end if;
    if vieja is not null and vieja <> '' and vieja <> ruta then
      insert into public.img_borrados (bucket, path)
      values (bucket, vieja)
      on conflict (bucket, path) do update
        set estado = 'pendiente', claim_token = null, updated_at = now()
        where public.img_borrados.estado = 'hecho';
      viejas := viejas || jsonb_build_object('bucket', bucket, 'path', vieja);
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'viejas', viejas);
end $function$;
revoke all on function public.activar_img(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.activar_img(uuid, jsonb) to service_role;

create or replace function public.img_borrados_reclamar(p_limite integer default 50)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare token uuid := gen_random_uuid(); filas jsonb;
begin
  with elegidas as (
    select id from public.img_borrados
    where estado = 'pendiente'
       or (estado = 'reclamado' and updated_at < now() - interval '30 minutes')
    order by created_at limit greatest(1, least(coalesce(p_limite, 50), 200))
    for update skip locked
  ), marcadas as (
    update public.img_borrados b
    set estado = 'reclamado', claim_token = token, updated_at = now()
    from elegidas e where b.id = e.id
    returning b.id, b.bucket, b.path
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'bucket', bucket, 'path', path, 'claim_token', token)),
         '[]'::jsonb) into filas from marcadas;
  return filas;
end $function$;
revoke all on function public.img_borrados_reclamar(integer) from public, anon, authenticated;
grant execute on function public.img_borrados_reclamar(integer) to service_role;

create or replace function public.img_borrados_hecho(p_token uuid, p_ids uuid[])
returns integer
language sql
security definer
set search_path to ''
as $function$
  with hechas as (
    update public.img_borrados set estado = 'hecho', updated_at = now()
    where claim_token = p_token and id = any(coalesce(p_ids, '{}'))
    returning id
  )
  select count(*)::integer from hechas;
$function$;
revoke all on function public.img_borrados_hecho(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.img_borrados_hecho(uuid, uuid[]) to service_role;

create or replace function public.img_borrados_fallo(p_token uuid, p_ids uuid[])
returns integer
language sql
security definer
set search_path to ''
as $function$
  with falladas as (
    update public.img_borrados
    set estado = 'pendiente', claim_token = null,
        intentos = intentos + 1, updated_at = now()
    where claim_token = p_token and id = any(coalesce(p_ids, '{}'))
    returning id
  )
  select count(*)::integer from falladas;
$function$;
revoke all on function public.img_borrados_fallo(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.img_borrados_fallo(uuid, uuid[]) to service_role;

CREATE OR REPLACE FUNCTION public.ll_lista()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object('u', p.user_id, 'name', p.name, 'handle', p.handle, 'photo', coalesce(p.photo_path, p.photo), 'account_type', p.account_type) order by lower(coalesce(p.name, p.handle))), '[]'::jsonb)
    from (select x.u from (
        select f.followee u from public.follows f where f.follower = auth.uid()
        union select f.follower from public.follows f where f.followee = auth.uid()
        union select y.user_id from public.private_collab_miembros x join public.private_collab_miembros y on y.collab_id = x.collab_id and y.estado = 'active'
              where x.user_id = auth.uid() and x.estado = 'active') x
      where public.ll_permite(x.u, auth.uid()) limit 60) k join public.profiles p on p.user_id = k.u
$function$;

CREATE OR REPLACE FUNCTION public.ll_personas(p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when exists (select 1 from public.llamada_gente g where g.llamada_id = p_id and g.user_id = auth.uid()) then
    (select coalesce(jsonb_agg(jsonb_build_object('u', g.user_id, 'e', g.estado, 'name', p.name, 'handle', p.handle, 'photo', coalesce(p.photo_path, p.photo), 'account_type', p.account_type)), '[]'::jsonb)
       from public.llamada_gente g left join public.profiles p on p.user_id = g.user_id where g.llamada_id = p_id) end
$function$;

CREATE OR REPLACE FUNCTION public.ll_suena()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.llamada_id, 'u', g.por, 'name', p.name, 'handle', p.handle, 'photo', coalesce(p.photo_path, p.photo), 'account_type', p.account_type,
      'n', (select count(*) from public.ll_dentro_de(g.llamada_id)), 'queda', ceil(extract(epoch from g.visto_at + interval '45 seconds' - now()))) order by g.visto_at desc), '[]'::jsonb)
    from public.llamada_gente g left join public.profiles p on p.user_id = g.por
   where g.user_id = auth.uid() and g.estado = 'suena' and g.visto_at > now() - interval '45 seconds'
     and not public.is_blocked_pair(g.por, g.user_id) and exists (select 1 from public.ll_dentro_de(g.llamada_id))
$function$;

CREATE OR REPLACE FUNCTION public.pc_my_invites()
 RETURNS TABLE(id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamp with time zone, track_path text, track_name text, track_mime text, agreement_at timestamp with time zone, gente text[], permiso text, hay_mezcla boolean, nota text, intencion text, escucha_mezcla boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select c.id, p.user_id, p.name, p.handle, coalesce(p.photo_path, p.photo), c.title, m.created_at, c.track_path, c.track_name, c.track_mime, m.acuerdo_at,
         array(select q.handle from public.private_collab_miembros x join public.profiles q on q.user_id = x.user_id
                where x.collab_id = c.id and x.estado = 'active' and x.user_id <> p.user_id order by x.created_at),
         case when m.permiso = 'escribe' and public.pc_oyente(m.user_id) then 'comenta' else m.permiso end,
         c.mezcla_path is not null, m.nota, m.intencion, m.escucha_mezcla
    from public.private_collab_miembros m join public.private_collabs c on c.id = m.collab_id
    join public.profiles p on p.user_id = coalesce(m.invitado_por, c.owner_id)
   where m.user_id = auth.uid() and m.estado = 'pending' and c.status in ('pending','active')
     and not public.pc_bloqueo(c.id, auth.uid())
   order by m.created_at desc;
$function$;
