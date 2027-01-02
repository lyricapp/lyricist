CREATE OR REPLACE FUNCTION public.reservar_lote(p_uid uuid, p_lote uuid, p_items jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 64 then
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
                    'cancion', 'collab', 'reto', 'escucha', 'pc-temp', 'foto',
                    'banner', 'adjunto')
       or rol not in ('principal', 'play', 'full', 'preview', 'prueba',
                      'voz', 'beat', 'biblioteca', 'video', 'poster')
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
    elsif tipo = 'banner' then
      if rol not in ('video', 'poster')
         or destino is null
         or destino !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         or exists (select 1 from jsonb_array_elements(p_items) with ordinality as e(v, n)
                    where n - 1 < i and v ->> 'tipo' = 'banner'
                      and v ->> 'destino' = destino and v ->> 'rol' = rol) then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      if (rol = 'video' and ctype <> 'video/mp4')
         or (rol = 'poster' and ctype <> 'image/jpeg') then
        return jsonb_build_object('ok', false, 'error', 'bad_type');
      end if;
      if (rol = 'video' and (bytes < 1000 or bytes > 10485760))
         or (rol = 'poster' and (bytes < 100 or bytes > 524288)) then
        return jsonb_build_object('ok', false, 'error', 'too_big');
      end if;
    elsif tipo = 'adjunto' then
      if rol <> 'principal'
         or destino is null
         or destino !~ '^(nota|mentoria|evento|verificacion):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
        return jsonb_build_object('ok', false, 'error', 'bad_path');
      end if;
      if ctype not like 'audio/%' and ctype not like 'video/%'
         and ctype not in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf') then
        return jsonb_build_object('ok', false, 'error', 'bad_type');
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
      when 'banner' then 'banners'
      when 'adjunto' then 'library'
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
    elsif tipo = 'banner' then
      ruta := destino || case when rol = 'video' then '.mp4' else '.jpg' end;
    elsif tipo = 'adjunto' then
      ruta := p_uid::text || '/adj-' || gen_random_uuid()::text || '.' || ext;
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
       case when tipo = 'biblioteca' then logica
            when tipo = 'banner' then 'banner-' || destino || '-' || rol
            when tipo = 'adjunto' then regexp_replace(split_part(ruta, '/', 2), '\.[^.]+$', '')
            else area end,
       tipo, rol, i, ctype, compra, collab, expira, p_lote,
       case when tipo in ('foto', 'banner', 'adjunto') then destino else null end);
  end loop;

  return jsonb_build_object('ok', true, 'lote', p_lote, 'expira_at', expira,
    'items', public.r2_lote_items(p_lote), 'expiradas', expiradas);
end $function$;


create or replace function public.activar_lotes(p_uid uuid, p_lotes uuid[])
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  salen_json jsonb := '[]'::jsonb;
  n integer;
begin
  if p_uid is null or p_lotes is null or cardinality(p_lotes) < 1
     or cardinality(p_lotes) > 64 then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  select count(*) into n from public.r2_lotes
  where lote = any(p_lotes) and user_id = p_uid
    and estado in ('reservado', 'activado');
  if n <> (select count(distinct x) from unnest(p_lotes) x) then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if exists (select 1 from public.r2_lotes
             where lote = any(p_lotes) and estado = 'reservado'
               and not exists (select 1 from public.r2_uploads u
                               where u.lote = r2_lotes.lote
                                 and u.estado = 'reservada')) then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  with salen as (
    update public.r2_uploads vieja
    set estado = 'borrando', expira_at = null
    from public.r2_uploads nueva
    where nueva.lote = any(p_lotes) and nueva.estado = 'reservada'
      and vieja.user_id = p_uid and vieja.estado = 'activa'
      and vieja.key <> nueva.key
      and ((nueva.tipo = 'biblioteca' and vieja.tipo = 'biblioteca'
            and vieja.logica = nueva.logica)
           or (nueva.tipo = 'foto' and vieja.tipo = 'foto'
               and vieja.destino = nueva.destino)
           or (nueva.tipo = 'banner' and vieja.tipo = 'banner'
               and vieja.logica = nueva.logica))
    returning vieja.key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into salen_json from salen;
  update public.r2_uploads
  set estado = 'activa', expira_at = null
  where lote = any(p_lotes) and estado = 'reservada';
  update public.r2_lotes
  set estado = 'activado', viejas = salen_json, expira_at = null, updated_at = now()
  where lote = any(p_lotes) and estado = 'reservado';
  return jsonb_build_object('ok', true, 'viejas', salen_json);
end
$function$;
revoke all on function public.activar_lotes(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.activar_lotes(uuid, uuid[]) to service_role;

create or replace function public.cancelar_lotes(p_uid uuid, p_lotes uuid[])
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare claves jsonb := '[]'::jsonb;
begin
  if p_uid is null or p_lotes is null or cardinality(p_lotes) < 1
     or cardinality(p_lotes) > 64 then
    return jsonb_build_object('ok', false, 'error', 'bad_path');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  with salen as (
    update public.r2_uploads u
    set estado = 'borrando', expira_at = null
    from public.r2_lotes l
    where l.lote = u.lote and l.lote = any(p_lotes)
      and l.user_id = p_uid and l.estado = 'reservado'
      and u.estado = 'reservada'
    returning u.key
  )
  select coalesce(jsonb_agg(key), '[]'::jsonb) into claves from salen;
  update public.r2_lotes
  set estado = 'cancelado', expira_at = null, updated_at = now()
  where lote = any(p_lotes) and user_id = p_uid and estado = 'reservado';
  return jsonb_build_object('ok', true, 'claves', claves);
end
$function$;
revoke all on function public.cancelar_lotes(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.cancelar_lotes(uuid, uuid[]) to service_role;

insert into public.r2_uploads
  (key, user_id, bytes, estado, logica, tipo, rol, content_type, destino)
select 'banners/' || b.id::text || '.mp4', b.created_by, b.bytes, 'activa',
       'banner-' || b.id::text || '-video', 'banner', 'video', 'video/mp4',
       b.id::text
from public.banners_video b
where b.created_by is not null
on conflict (key) do nothing;

CREATE OR REPLACE FUNCTION public.cola_borrados_lanzar()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  k text;
  n integer := 0;
begin
  select v.decrypted_secret into k
    from vault.decrypted_secrets v where v.name = 'r2_mantenimiento_clave';
  if k is null then return 0; end if;
  if exists (
    select 1 from public.private_collab_borrados b
    where b.intentos < 10 and b.next_at <= now()
      and (b.claim_token is null or b.claimed_at is null
           or b.claimed_at < now() - interval '15 minutes')
  ) then
    perform net.http_post(
      url := 'https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/beats-r2',
      body := '{"action":"pc-borrar-cola"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'x-mantenimiento', k),
      timeout_milliseconds := 55000);
    n := n + 1;
  end if;
  if exists (
    select 1 from public.img_borrados b
    where b.estado = 'pendiente'
       or (b.estado = 'reclamado' and b.updated_at < now() - interval '30 minutes')
  ) then
    perform net.http_post(
      url := 'https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/beats-r2',
      body := '{"action":"img-borrar-cola"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'x-mantenimiento', k),
      timeout_milliseconds := 55000);
    n := n + 1;
  end if;
  if exists (
    select 1 from public.r2_uploads u
    where (u.estado = 'borrando'
           or (u.estado = 'reservada' and u.expira_at is not null
               and u.expira_at < now()))
      and u.key not like 'library/%/pc-%'
  ) then
    perform net.http_post(
      url := 'https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/beats-r2',
      body := '{"action":"r2-borrar-cola"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'x-mantenimiento', k),
      timeout_milliseconds := 55000);
    n := n + 1;
  end if;
  if exists (
    select 1 from public.r2_uploads u
    where u.tipo = 'banner'
      and (u.estado = 'borrando'
           or (u.estado = 'reservada' and u.expira_at is not null
               and u.expira_at < now()))
  ) then
    perform net.http_post(
      url := 'https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/banner-video',
      body := '{"accion":"limpiar"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'x-mantenimiento', k),
      timeout_milliseconds := 55000);
    n := n + 1;
  end if;
  return n;
end
$function$;
