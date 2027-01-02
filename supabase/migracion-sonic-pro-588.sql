begin;
set local lock_timeout = '5s';

create or replace function public.sonic_es_pro(p_uid uuid)
returns boolean language sql stable security definer set search_path = '' as $f$
  select p_uid is not null and (
    exists (select 1 from public.app_admins a where a.user_id = p_uid)
    or public.es_premium(p_uid)
    or public.es_elite(p_uid))
$f$;
revoke all on function public.sonic_es_pro(uuid) from public, anon, authenticated;
grant execute on function public.sonic_es_pro(uuid) to service_role;

create or replace function public.sonic_puede()
returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); c record; es_admin boolean; queda integer;
begin
  if me is null then return jsonb_build_object('permitido', false, 'motivo', 'sesion'); end if;
  select * into c from public.sonic_config where id;
  es_admin := exists (select 1 from public.app_admins a where a.user_id = me);
  queda := c.presupuesto_minutos - public.sonic_gastado();
  if not public.sonic_es_pro(me) then
    return jsonb_build_object('permitido', false, 'motivo', 'pro');
  end if;
  if not c.activo or not c.host_listo then
    return jsonb_build_object('permitido', false, 'motivo', 'apagado');
  end if;
  if c.solo_admin and not es_admin then
    return jsonb_build_object('permitido', false, 'motivo', 'interno');
  end if;
  if queda <= c.suelo_minutos
     or public.sonic_hechos() >= c.presupuesto_trabajos then
    return jsonb_build_object('permitido', false, 'motivo', 'suelo');
  end if;
  return jsonb_build_object('permitido', true,
    'max_segundos', c.max_segundos, 'max_prompt', c.max_prompt,
    'restante_minutos', case when es_admin then queda else null end);
end $f$;

create or replace function public.sonic_reservar(
  p_uid uuid, p_clave text, p_prompt text, p_segundos integer,
  p_consentimiento boolean, p_version text)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare c record; minutos integer; queda integer; mio integer; nuevo uuid;
begin
  if p_consentimiento is not true then
    return jsonb_build_object('ok', false, 'error', 'consentimiento');
  end if;
  if p_uid is null or p_clave is null or p_prompt is null
     or char_length(btrim(p_prompt)) < 1
     or p_segundos is null or p_segundos < 1
     or p_version is null or char_length(p_version) > 40 then
    return jsonb_build_object('ok', false, 'error', 'datos');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('sonic-creditos', 0));
  select * into c from public.sonic_config where id for update;
  if not public.sonic_es_pro(p_uid) then
    return jsonb_build_object('ok', false, 'error', 'pro');
  end if;
  if not c.activo or not c.host_listo then return jsonb_build_object('ok', false, 'error', 'apagado'); end if;
  if c.solo_admin and not exists (
    select 1 from public.app_admins a where a.user_id = p_uid) then
    return jsonb_build_object('ok', false, 'error', 'interno');
  end if;
  if p_segundos > c.max_segundos
     or char_length(btrim(p_prompt)) > c.max_prompt then
    return jsonb_build_object('ok', false, 'error', 'limite');
  end if;
  if not exists (select 1 from public.r2_uploads u
                 where u.key = p_clave and u.user_id = p_uid
                   and u.estado = 'activa'
                   and u.content_type in ('audio/mpeg', 'audio/mp4', 'audio/x-m4a',
                     'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/ogg')) then
    return jsonb_build_object('ok', false, 'error', 'origen');
  end if;
  if exists (select 1 from public.sonic_trabajos t
             where t.estado in ('reservado', 'enviado', 'procesando', 'guardando')
               and t.expira_at > now()) then
    return jsonb_build_object('ok', false, 'error', 'ocupado');
  end if;
  minutos := ceil(p_segundos / 60.0)::integer;
  queda := c.presupuesto_minutos - public.sonic_gastado();
  if minutos > queda - c.suelo_minutos
     or public.sonic_hechos() >= c.presupuesto_trabajos then
    return jsonb_build_object('ok', false, 'error', 'suelo');
  end if;
  select coalesce(sum(minutos_reservados), 0)::integer into mio
  from public.sonic_trabajos
  where user_id = p_uid
    and (estado in ('reservado', 'enviado', 'procesando', 'guardando', 'listo')
      or (estado = 'fallo' and proveedor_job is not null));
  if minutos > c.tope_usuario_minutos - mio then
    return jsonb_build_object('ok', false, 'error', 'tope_usuario');
  end if;
  insert into public.sonic_trabajos
    (user_id, clave_origen, prompt, segundos, minutos_reservados,
     consentimiento_at, consentimiento_version)
  values (p_uid, p_clave, btrim(p_prompt), p_segundos, minutos, now(), p_version)
  returning id into nuevo;
  return jsonb_build_object('ok', true, 'trabajo', nuevo,
    'minutos_reservados', minutos, 'restante_minutos', queda - minutos);
end $f$;

update public.sonic_config set solo_admin = false, updated_at = now() where id;

commit;
notify pgrst, 'reload schema';
