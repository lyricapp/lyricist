alter table public.r2_uploads add column if not exists tipo text;
alter table public.r2_uploads add column if not exists rol text;
alter table public.r2_uploads add column if not exists orden integer;
alter table public.r2_uploads add column if not exists content_type text;
alter table public.r2_uploads add column if not exists compra_id uuid;
alter table public.r2_uploads add column if not exists collab_id uuid;

alter table public.r2_uploads drop constraint if exists r2_uploads_logica_check;
alter table public.r2_uploads add constraint r2_uploads_logica_check
  check (logica ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,179}$');
alter table public.r2_uploads alter column logica drop default;

update public.r2_uploads
set tipo = case
      when split_part(key, '/', 1) = 'library'
       and split_part(key, '/', 3) not like 'pc-%'
       and key not like '%.play.mp3' then 'biblioteca'
      when split_part(key, '/', 1) = 'library' then 'pc'
      else split_part(key, '/', 1)
    end,
    logica = case
      when split_part(key, '/', 1) = 'library'
       and split_part(key, '/', 3) not like 'pc-%'
       and key not like '%.play.mp3' then split_part(key, '/', 3)
      else split_part(key, '/', 1)
    end
where tipo is null or logica = split_part(key, '/', 1);

with repetidas as (
  select key, row_number() over (
           partition by user_id, logica order by created_at desc, key desc
         ) as n
  from public.r2_uploads
  where estado = 'activa' and tipo = 'biblioteca'
)
update public.r2_uploads u
set estado = 'borrando', expira_at = null
from repetidas r
where r.key = u.key and r.n > 1;

create unique index if not exists r2_uploads_logica_activa_idx
  on public.r2_uploads (user_id, logica)
  where estado = 'activa' and tipo = 'biblioteca';
create index if not exists r2_uploads_borrando_idx
  on public.r2_uploads (user_id, estado) where estado = 'borrando';
create index if not exists r2_uploads_lote_orden_idx
  on public.r2_uploads (lote, orden) where lote is not null;

create table if not exists public.r2_lotes (
  lote uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  firma text not null,
  estado text not null default 'reservado'
    check (estado in ('reservado', 'activado', 'cancelado')),
  viejas jsonb not null default '[]'::jsonb,
  expira_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.r2_lotes enable row level security;
revoke all on table public.r2_lotes from public, anon, authenticated;
grant select on table public.r2_lotes to service_role;
create index if not exists r2_lotes_usuario_idx
  on public.r2_lotes (user_id, estado, expira_at);

create or replace function public.r2_uploads_logica()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if new.logica is null or new.logica = '' then
    if split_part(new.key, '/', 1) = 'library'
       and split_part(new.key, '/', 3) not like 'pc-%'
       and new.key not like '%.play.mp3' then
      new.logica := split_part(new.key, '/', 3);
    else
      new.logica := split_part(new.key, '/', 1);
    end if;
  end if;
  if new.tipo is null or new.tipo = '' then
    if split_part(new.key, '/', 1) = 'library'
       and split_part(new.key, '/', 3) not like 'pc-%'
       and new.key not like '%.play.mp3' then
      new.tipo := 'biblioteca';
    elsif split_part(new.key, '/', 1) = 'library' then
      new.tipo := 'pc';
    else
      new.tipo := split_part(new.key, '/', 1);
    end if;
  end if;
  if new.estado is null or new.estado = '' then
    new.estado := 'activa';
  end if;
  return new;
end $function$;
revoke all on function public.r2_uploads_logica() from public, anon, authenticated;

create or replace function public.reservar_subida(p_uid uuid, p_key text, p_bytes bigint)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare tope bigint; previo text;
begin
  if p_bytes is null or p_bytes <= 0 or p_bytes > 52428800 then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  select u.estado into previo from public.r2_uploads u where u.key = p_key;
  if previo in ('reservada', 'activa') then return false; end if;
  if split_part(p_key, '/', 1) = 'library'
     and split_part(p_key, '/', 3) not like 'pc-%'
     and p_key not like '%.play.mp3'
     and exists (select 1 from public.r2_uploads u
                 where u.user_id = p_uid and u.tipo = 'biblioteca'
                   and u.logica = split_part(p_key, '/', 3)
                   and u.estado in ('reservada', 'activa')) then
    return false;
  end if;
  tope := public.tope_almacen(p_uid);
  if tope is not null and public.uso_almacen(p_uid) + p_bytes > tope then
    return false;
  end if;
  insert into public.r2_uploads (key, user_id, bytes, estado, logica, tipo, expira_at, lote)
  values (p_key, p_uid, p_bytes, 'activa',
          case when split_part(p_key, '/', 1) = 'library'
                and split_part(p_key, '/', 3) not like 'pc-%'
                and p_key not like '%.play.mp3'
               then split_part(p_key, '/', 3) else split_part(p_key, '/', 1) end,
          case when split_part(p_key, '/', 1) = 'library'
                and split_part(p_key, '/', 3) not like 'pc-%'
                and p_key not like '%.play.mp3' then 'biblioteca'
               when split_part(p_key, '/', 1) = 'library' then 'pc'
               else split_part(p_key, '/', 1) end,
          null, null)
    on conflict (key) do update
      set user_id = excluded.user_id, bytes = excluded.bytes, created_at = now(),
          estado = 'activa', logica = excluded.logica, tipo = excluded.tipo,
          expira_at = null, lote = null
      where public.r2_uploads.estado not in ('reservada', 'activa');
  return found;
end $function$;
revoke all on function public.reservar_subida(uuid, text, bigint) from public, anon, authenticated;
grant execute on function public.reservar_subida(uuid, text, bigint) to service_role;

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
           'content_type', u.content_type, 'estado', u.estado)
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
    if tipo not in ('biblioteca', 'beat', 'venta', 'preview', 'prueba',
                    'cancion', 'collab', 'reto', 'escucha', 'pc-temp')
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
  where u.user_id = p_uid and u.estado = 'activa' and u.tipo = 'biblioteca'
    and u.logica in (select e ->> 'logica'
                     from jsonb_array_elements(p_items) e
                     where e ->> 'tipo' = 'biblioteca');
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
       content_type, compra_id, collab_id, expira_at, lote)
    values
      (area || '/' || ruta, p_uid, bytes, 'reservada',
       case when tipo = 'biblioteca' then logica else area end,
       tipo, rol, i, ctype, compra, collab, expira, p_lote);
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
      and nueva.tipo = 'biblioteca'
      and vieja.user_id = p_uid and vieja.estado = 'activa'
      and vieja.tipo = 'biblioteca' and vieja.logica = nueva.logica
      and vieja.key <> nueva.key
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

create or replace function public.sellar_lote(p_uid uuid, p_lote uuid, p_huellas jsonb)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  h jsonb;
  fila record;
  salida jsonb := '[]'::jsonb;
  dup boolean;
begin
  if p_huellas is null or jsonb_typeof(p_huellas) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  for h in select value from jsonb_array_elements(p_huellas) loop
    select u.orden, u.tipo, u.rol, u.bytes,
           substr(u.key, length(split_part(u.key, '/', 1)) + 2) as path
      into fila
    from public.r2_uploads u
    where u.lote = p_lote and u.user_id = p_uid and u.estado = 'activa'
      and u.orden = (h ->> 'i')::integer
      and u.tipo in ('beat', 'venta', 'preview')
      and u.rol in ('principal', 'full', 'preview');
    if not found then
      return jsonb_build_object('ok', false, 'error', 'not_found');
    end if;
    dup := public.sellar_beat(p_uid, fila.path, h ->> 'etag',
                              nullif(h ->> 'play_etag', ''), fila.bytes);
    salida := salida || jsonb_build_object(
      'i', fila.orden, 'path', fila.path, 'dup', dup);
  end loop;
  return jsonb_build_object('ok', true, 'sellos', salida);
end $function$;
revoke all on function public.sellar_lote(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.sellar_lote(uuid, uuid, jsonb) to service_role;

create or replace function public.cancelar_lote(p_uid uuid, p_lote uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare claves jsonb := '[]'::jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  if not exists (select 1 from public.r2_lotes
                 where lote = p_lote and user_id = p_uid
                   and estado = 'reservado') then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  with salen as (
    update public.r2_uploads
    set estado = 'borrando', expira_at = null
    where lote = p_lote and estado = 'reservada'
    returning key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into claves from salen;
  update public.r2_lotes
  set estado = 'cancelado', expira_at = null, updated_at = now()
  where lote = p_lote;
  return jsonb_build_object('ok', true, 'claves', claves);
end $function$;
revoke all on function public.cancelar_lote(uuid, uuid) from public, anon, authenticated;
grant execute on function public.cancelar_lote(uuid, uuid) to service_role;

create or replace function public.confirmar_borradas(p_uid uuid, p_keys text[])
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare n integer;
begin
  if p_keys is null or cardinality(p_keys) = 0 then return 0; end if;
  delete from public.r2_uploads
  where user_id = p_uid and estado = 'borrando' and key = any(p_keys);
  get diagnostics n = row_count;
  return n;
end $function$;
revoke all on function public.confirmar_borradas(uuid, text[]) from public, anon, authenticated;
grant execute on function public.confirmar_borradas(uuid, text[]) to service_role;

create or replace function public.listar_logicas(p_uid uuid, p_prefijo text default '')
returns jsonb
language sql
stable security definer
set search_path to ''
as $function$
  select coalesce(jsonb_agg(logica order by logica), '[]'::jsonb)
  from public.r2_uploads
  where user_id = p_uid and estado = 'activa' and tipo = 'biblioteca'
    and logica like coalesce(p_prefijo, '') || '%';
$function$;
revoke all on function public.listar_logicas(uuid, text) from public, anon, authenticated;
grant execute on function public.listar_logicas(uuid, text) to service_role;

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
        select case when u.tipo = 'biblioteca' then 'library/' || u.logica
                    else regexp_replace(replace(u.key, yo::text || '/', ''), '\.play\.mp3$', '') end k,
               u.bytes b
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
