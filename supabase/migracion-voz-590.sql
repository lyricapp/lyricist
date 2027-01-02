begin;
set local lock_timeout = '5s';

create table public.voz_config (
  id boolean primary key default true check (id),
  activo boolean not null default false,
  solo_admin boolean not null default true,
  host_listo boolean not null default false,
  licencia_comercial boolean not null default false,
  presupuesto_caracteres integer not null default 20000 check (presupuesto_caracteres >= 0),
  suelo_caracteres integer not null default 2000 check (suelo_caracteres >= 0),
  tope_usuario_caracteres integer not null default 5000 check (tope_usuario_caracteres > 0),
  presupuesto_trabajos integer not null default 50 check (presupuesto_trabajos >= 0),
  max_texto integer not null default 1000 check (max_texto between 10 and 2000),
  updated_at timestamptz not null default now()
);
insert into public.voz_config (id) values (true) on conflict do nothing;

create table public.voz_trabajos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 2000),
  idioma text not null check (idioma in ('fak','lin','swh','yor','hau','twi','zul','amh','eng')),
  caracteres_reservados integer not null check (caracteres_reservados > 0),
  estado text not null default 'reservado' check (estado in
    ('reservado', 'enviado', 'procesando', 'guardando', 'listo', 'fallo', 'cancelado')),
  proveedor_job text check (proveedor_job is null or char_length(proveedor_job) <= 120),
  resultado_clave text check (resultado_clave is null or char_length(resultado_clave) <= 400),
  resultado_bytes bigint check (resultado_bytes is null or resultado_bytes > 0),
  error text check (error is null or char_length(error) <= 80),
  consentimiento_at timestamptz not null,
  consentimiento_version text not null check (char_length(consentimiento_version) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expira_at timestamptz not null default now() + interval '30 minutes'
);
create index voz_trabajos_usuario_idx on public.voz_trabajos (user_id, created_at desc);
create index voz_trabajos_estado_idx on public.voz_trabajos (estado, expira_at);

alter table public.voz_config enable row level security;
alter table public.voz_trabajos enable row level security;
revoke all on public.voz_config, public.voz_trabajos
  from public, anon, authenticated, service_role;
grant select (id, estado, proveedor_job, texto, idioma,
              resultado_clave, resultado_bytes, user_id)
  on public.voz_trabajos to service_role;

create function public.voz_gastado()
returns integer language sql stable security definer set search_path = '' as $f$
  select coalesce(sum(caracteres_reservados), 0)::integer
  from public.voz_trabajos
  where estado in ('reservado', 'enviado', 'procesando', 'guardando', 'listo')
     or (estado = 'fallo' and proveedor_job is not null)
$f$;

create function public.voz_hechos()
returns integer language sql stable security definer set search_path = '' as $f$
  select count(*)::integer
  from public.voz_trabajos
  where estado in ('reservado', 'enviado', 'procesando', 'guardando', 'listo')
     or (estado = 'fallo' and proveedor_job is not null)
$f$;

create function public.voz_puede()
returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); c record; es_admin boolean; queda integer;
begin
  if me is null then return jsonb_build_object('permitido', false, 'motivo', 'sesion'); end if;
  select * into c from public.voz_config where id;
  es_admin := exists (select 1 from public.app_admins a where a.user_id = me);
  queda := c.presupuesto_caracteres - public.voz_gastado();
  if not c.activo or not c.host_listo or not c.licencia_comercial then
    return jsonb_build_object('permitido', false, 'motivo', 'apagado');
  end if;
  if c.solo_admin and not es_admin then
    return jsonb_build_object('permitido', false, 'motivo', 'interno');
  end if;
  if queda <= c.suelo_caracteres
     or public.voz_hechos() >= c.presupuesto_trabajos then
    return jsonb_build_object('permitido', false, 'motivo', 'suelo');
  end if;
  return jsonb_build_object('permitido', true,
    'max_texto', c.max_texto,
    'restante_caracteres', case when es_admin then queda else null end);
end $f$;

create function public.voz_reservar(
  p_uid uuid, p_texto text, p_idioma text,
  p_consentimiento boolean, p_version text)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare c record; caracteres integer; queda integer; mio integer; nuevo uuid;
begin
  if p_consentimiento is not true then
    return jsonb_build_object('ok', false, 'error', 'consentimiento');
  end if;
  if p_uid is null or p_texto is null
     or char_length(btrim(p_texto)) < 1
     or p_idioma is null
     or p_idioma not in ('fak','lin','swh','yor','hau','twi','zul','amh','eng')
     or p_version is null or char_length(p_version) > 40 then
    return jsonb_build_object('ok', false, 'error', 'datos');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('voz-creditos', 0));
  select * into c from public.voz_config where id for update;
  if not c.activo or not c.host_listo or not c.licencia_comercial then return jsonb_build_object('ok', false, 'error', 'apagado'); end if;
  if c.solo_admin and not exists (
    select 1 from public.app_admins a where a.user_id = p_uid) then
    return jsonb_build_object('ok', false, 'error', 'interno');
  end if;
  if char_length(btrim(p_texto)) > c.max_texto then
    return jsonb_build_object('ok', false, 'error', 'limite');
  end if;
  if exists (select 1 from public.voz_trabajos t
             where t.estado in ('reservado', 'enviado', 'procesando', 'guardando')
               and t.expira_at > now()) then
    return jsonb_build_object('ok', false, 'error', 'ocupado');
  end if;
  caracteres := char_length(btrim(p_texto));
  queda := c.presupuesto_caracteres - public.voz_gastado();
  if caracteres > queda - c.suelo_caracteres
     or public.voz_hechos() >= c.presupuesto_trabajos then
    return jsonb_build_object('ok', false, 'error', 'suelo');
  end if;
  select coalesce(sum(caracteres_reservados), 0)::integer into mio
  from public.voz_trabajos
  where user_id = p_uid
    and (estado in ('reservado', 'enviado', 'procesando', 'guardando', 'listo')
      or (estado = 'fallo' and proveedor_job is not null));
  if caracteres > c.tope_usuario_caracteres - mio then
    return jsonb_build_object('ok', false, 'error', 'tope_usuario');
  end if;
  insert into public.voz_trabajos
    (user_id, texto, idioma, caracteres_reservados,
     consentimiento_at, consentimiento_version)
  values (p_uid, btrim(p_texto), p_idioma, caracteres, now(), p_version)
  returning id into nuevo;
  return jsonb_build_object('ok', true, 'trabajo', nuevo,
    'caracteres_reservados', caracteres, 'restante_caracteres', queda - caracteres);
end $f$;

create function public.voz_avanzar(
  p_trabajo uuid, p_estado text, p_job text default null,
  p_error text default null, p_resultado_clave text default null,
  p_resultado_bytes bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare t record;
begin
  if p_estado not in ('enviado', 'procesando', 'guardando', 'listo', 'fallo', 'cancelado') then
    return jsonb_build_object('ok', false, 'error', 'estado');
  end if;
  select * into t from public.voz_trabajos where id = p_trabajo for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'no'); end if;
  if t.estado in ('listo', 'fallo', 'cancelado') then
    return jsonb_build_object('ok', true, 'estado', t.estado, 'ya', true);
  end if;
  if p_estado = 'guardando' and t.estado = 'guardando'
     and t.updated_at > now() - interval '10 minutes' then
    return jsonb_build_object('ok', false, 'error', 'ocupado');
  end if;
  update public.voz_trabajos set
    estado = p_estado,
    proveedor_job = coalesce(p_job, proveedor_job),
    error = case when p_estado = 'fallo' then left(coalesce(p_error, 'fallo'), 80)
                 else error end,
    resultado_clave = coalesce(p_resultado_clave, resultado_clave),
    resultado_bytes = coalesce(p_resultado_bytes, resultado_bytes),
    expira_at = case when p_estado in ('listo', 'fallo', 'cancelado')
                     then now() else now() + interval '30 minutes' end,
    updated_at = now()
  where id = p_trabajo;
  return jsonb_build_object('ok', true, 'estado', p_estado);
end $f$;

create function public.voz_reserva_resultado(
  p_trabajo uuid, p_uid uuid, p_bytes bigint, p_content_type text)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare t record; clave text; uso bigint; tope bigint;
begin
  if p_bytes is null or p_bytes <= 0 or p_bytes > 52428800
     or p_content_type not in ('audio/mpeg', 'audio/wav', 'audio/x-wav') then
    return jsonb_build_object('ok', false, 'error', 'datos');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('voz-resultado-' || p_trabajo::text, 0));
  select * into t from public.voz_trabajos
  where id = p_trabajo and user_id = p_uid for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'no'); end if;
  if t.resultado_clave is not null then
    return jsonb_build_object('ok', true, 'clave', t.resultado_clave, 'ya', true);
  end if;
  if t.estado not in ('procesando', 'guardando') then
    return jsonb_build_object('ok', false, 'error', 'estado');
  end if;
  uso := public.uso_almacen(p_uid);
  tope := public.tope_almacen(p_uid);
  if tope is not null and uso + p_bytes > tope then
    return jsonb_build_object('ok', false, 'error', 'quota');
  end if;
  clave := 'library/' || p_uid::text || '/voz-' || gen_random_uuid()::text
    || case when p_content_type = 'audio/mpeg' then '.mp3' else '.wav' end;
  insert into public.r2_uploads
    (key, user_id, bytes, estado, logica, tipo, rol, content_type, expira_at)
  values (clave, p_uid, p_bytes, 'reservada', 'voz-' || p_trabajo::text,
          'biblioteca', 'principal', p_content_type, now() + interval '30 minutes');
  update public.voz_trabajos
  set resultado_clave = clave, resultado_bytes = p_bytes, updated_at = now()
  where id = p_trabajo;
  return jsonb_build_object('ok', true, 'clave', clave);
end $f$;

create function public.voz_activa_resultado(p_trabajo uuid, p_uid uuid)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare t record; n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('voz-resultado-' || p_trabajo::text, 0));
  select * into t from public.voz_trabajos
  where id = p_trabajo and user_id = p_uid for update;
  if not found or t.resultado_clave is null then
    return jsonb_build_object('ok', false, 'error', 'no');
  end if;
  if t.estado = 'listo' then
    return jsonb_build_object('ok', true, 'clave', t.resultado_clave, 'ya', true);
  end if;
  update public.r2_uploads set estado = 'activa', expira_at = null
  where key = t.resultado_clave and user_id = p_uid and estado = 'reservada';
  get diagnostics n = row_count;
  if n <> 1 then return jsonb_build_object('ok', false, 'error', 'estado'); end if;
  update public.voz_trabajos
  set estado = 'listo', expira_at = now(), updated_at = now()
  where id = p_trabajo;
  return jsonb_build_object('ok', true, 'clave', t.resultado_clave);
end $f$;

create function public.voz_libera_resultado(p_trabajo uuid, p_uid uuid)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare t record;
begin
  perform pg_advisory_xact_lock(hashtextextended('voz-resultado-' || p_trabajo::text, 0));
  select * into t from public.voz_trabajos
  where id = p_trabajo and user_id = p_uid for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'no'); end if;
  if t.estado = 'listo' then
    return jsonb_build_object('ok', false, 'error', 'estado');
  end if;
  if t.resultado_clave is not null then
    delete from public.r2_uploads
    where key = t.resultado_clave and user_id = p_uid and estado = 'reservada';
    update public.voz_trabajos
    set resultado_clave = null, resultado_bytes = null, updated_at = now()
    where id = p_trabajo;
  end if;
  return jsonb_build_object('ok', true);
end $f$;

create function public.voz_mis_trabajos()
returns jsonb language sql stable security definer set search_path = '' as $f$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', t.id, 'estado', t.estado, 'idioma', t.idioma,
    'resultado_clave', t.resultado_clave, 'error', t.error,
    'created_at', t.created_at) order by t.created_at desc), '[]'::jsonb)
  from (select * from public.voz_trabajos
        where user_id = (select auth.uid())
        order by created_at desc limit 20) t
$f$;

create function public.voz_caducar()
returns integer language plpgsql security definer set search_path = '' as $f$
declare n integer;
begin
  delete from public.r2_uploads u
  using public.voz_trabajos t
  where t.resultado_clave = u.key and u.estado = 'reservada'
    and t.estado = 'reservado' and t.expira_at < now();
  update public.voz_trabajos
  set estado = 'cancelado', error = 'caducado',
      resultado_clave = null, resultado_bytes = null, updated_at = now()
  where estado = 'reservado' and expira_at < now();
  get diagnostics n = row_count;
  return n;
end $f$;

revoke all on function public.voz_gastado(), public.voz_hechos(),
  public.voz_reservar(uuid, text, text, boolean, text),
  public.voz_avanzar(uuid, text, text, text, text, bigint),
  public.voz_reserva_resultado(uuid, uuid, bigint, text),
  public.voz_activa_resultado(uuid, uuid),
  public.voz_libera_resultado(uuid, uuid),
  public.voz_caducar() from public, anon, authenticated;
grant execute on function public.voz_gastado(), public.voz_hechos(),
  public.voz_reservar(uuid, text, text, boolean, text),
  public.voz_avanzar(uuid, text, text, text, text, bigint),
  public.voz_reserva_resultado(uuid, uuid, bigint, text),
  public.voz_activa_resultado(uuid, uuid),
  public.voz_libera_resultado(uuid, uuid),
  public.voz_caducar() to service_role;
revoke all on function public.voz_puede(), public.voz_mis_trabajos()
  from public, anon;
grant execute on function public.voz_puede(), public.voz_mis_trabajos()
  to authenticated;

commit;
notify pgrst, 'reload schema';
