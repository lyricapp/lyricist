begin;
set local lock_timeout = '5s';

create table public.comunidad_mensajes (
  id uuid primary key default gen_random_uuid(),
  artista uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  nivel_minimo text not null default 'seguidor' check (nivel_minimo in ('seguidor', 'especial')),
  borrado boolean not null default false,
  created_at timestamptz not null default now()
);
create index comunidad_mensajes_artista_idx on public.comunidad_mensajes (artista, created_at desc);

create table public.comunidad_respuestas (
  id uuid primary key default gen_random_uuid(),
  mensaje_id uuid not null references public.comunidad_mensajes(id) on delete cascade,
  autor uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 500),
  borrado boolean not null default false,
  created_at timestamptz not null default now()
);
create index comunidad_respuestas_mensaje_idx on public.comunidad_respuestas (mensaje_id, created_at);
create index comunidad_respuestas_autor_idx on public.comunidad_respuestas (autor, created_at desc);

create table public.comunidad_reacciones (
  mensaje_id uuid not null references public.comunidad_mensajes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (mensaje_id, user_id)
);

create table public.comunidad_lecturas (
  user_id uuid not null references auth.users(id) on delete cascade,
  artista uuid not null references auth.users(id) on delete cascade,
  leido_at timestamptz not null default now(),
  primary key (user_id, artista)
);

create table public.comunidad_membresias (
  artista uuid not null references auth.users(id) on delete cascade,
  miembro uuid not null references auth.users(id) on delete cascade,
  nivel text not null check (nivel in ('especial')),
  estado text not null default 'activa' check (estado in ('activa', 'pausada', 'terminada')),
  desde timestamptz not null default now(),
  hasta timestamptz,
  primary key (artista, miembro, nivel),
  check (artista <> miembro)
);

alter table public.comunidad_mensajes enable row level security;
alter table public.comunidad_respuestas enable row level security;
alter table public.comunidad_reacciones enable row level security;
alter table public.comunidad_lecturas enable row level security;
alter table public.comunidad_membresias enable row level security;
revoke all on public.comunidad_mensajes, public.comunidad_respuestas,
  public.comunidad_reacciones, public.comunidad_lecturas,
  public.comunidad_membresias from public, anon, authenticated;
grant select, insert, update, delete on public.comunidad_mensajes,
  public.comunidad_respuestas, public.comunidad_reacciones,
  public.comunidad_lecturas, public.comunidad_membresias to service_role;

do $c$ declare d text := (select pg_get_constraintdef(oid) from pg_constraint
  where conrelid = 'public.notices'::regclass and conname = 'notices_kind_check'); begin
  if d is null then raise exception 'falta notices_kind_check'; end if;
  if position('''comunidad''' in d) = 0 then
    execute 'alter table public.notices drop constraint notices_kind_check';
    execute 'alter table public.notices add constraint notices_kind_check '
      || regexp_replace(d, '\]\)\)\)$', ', ''comunidad''::text])))');
  end if;
end $c$;

create function public.comunidad_puede_ver(p_artista uuid, p_nivel text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select (select auth.uid()) is not null
    and exists (select 1 from public.profiles p
                where p.user_id = p_artista and p.is_public)
    and not public.is_blocked_pair(p_artista, (select auth.uid()))
    and ((select auth.uid()) = p_artista
      or (exists (select 1 from public.follows f
                  where f.follower = (select auth.uid()) and f.followee = p_artista)
          and (p_nivel = 'seguidor'
            or exists (select 1 from public.comunidad_membresias m
                       where m.artista = p_artista and m.miembro = (select auth.uid())
                         and m.nivel = 'especial' and m.estado = 'activa'
                         and (m.hasta is null or m.hasta > now())))))
$f$;

create function public.comunidad_publicar(p_texto text)
returns uuid language plpgsql security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); nuevo uuid; mi_nombre text;
begin
  if me is null then raise exception 'no_session' using errcode = '42501'; end if;
  if p_texto is null or char_length(btrim(p_texto)) not between 1 and 1000 then
    raise exception 'comunidad_texto' using errcode = '22023';
  end if;
  select p.name into mi_nombre from public.profiles p where p.user_id = me and p.is_public;
  if not found then raise exception 'comunidad_perfil' using errcode = '42501'; end if;
  if exists (select 1 from public.account_roles r
             where r.user_id = me and r.account_type = 'listener') then
    raise exception 'comunidad_oyente' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('comunidad' || me::text, 0));
  if (select count(*) from public.comunidad_mensajes m
      where m.artista = me and m.created_at > now() - interval '1 day') >= 20 then
    raise exception 'comunidad_muchos' using errcode = 'P0001';
  end if;
  insert into public.comunidad_mensajes (artista, texto)
  values (me, btrim(p_texto)) returning id into nuevo;
  insert into public.notices (user_id, kind, from_user, from_name, ref, ref_id)
  select f.follower, 'comunidad', me, mi_nombre, left(btrim(p_texto), 120), nuevo
  from public.follows f
  where f.followee = me and f.follower <> me
    and not public.is_blocked_pair(me, f.follower)
  order by f.follower limit 2000;
  return nuevo;
end $f$;

create function public.comunidad_responder(p_mensaje uuid, p_texto text)
returns uuid language plpgsql security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); m record; nuevo uuid;
begin
  if me is null then raise exception 'no_session' using errcode = '42501'; end if;
  if p_texto is null or char_length(btrim(p_texto)) not between 1 and 500 then
    raise exception 'comunidad_texto' using errcode = '22023';
  end if;
  select * into m from public.comunidad_mensajes where id = p_mensaje and not borrado;
  if not found or not public.comunidad_puede_ver(m.artista, m.nivel_minimo) then
    raise exception 'comunidad_no' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('comunidad-r' || me::text, 0));
  if (select count(*) from public.comunidad_respuestas r
      where r.autor = me and r.created_at > now() - interval '1 day') >= 60 then
    raise exception 'comunidad_muchos' using errcode = 'P0001';
  end if;
  insert into public.comunidad_respuestas (mensaje_id, autor, texto)
  values (p_mensaje, me, btrim(p_texto)) returning id into nuevo;
  return nuevo;
end $f$;

create function public.comunidad_reaccionar(p_mensaje uuid, p_si boolean)
returns integer language plpgsql security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); m record; n integer;
begin
  if me is null then raise exception 'no_session' using errcode = '42501'; end if;
  select * into m from public.comunidad_mensajes where id = p_mensaje and not borrado;
  if not found or not public.comunidad_puede_ver(m.artista, m.nivel_minimo) then
    raise exception 'comunidad_no' using errcode = '42501';
  end if;
  if p_si then
    insert into public.comunidad_reacciones (mensaje_id, user_id)
    values (p_mensaje, me) on conflict do nothing;
  else
    delete from public.comunidad_reacciones where mensaje_id = p_mensaje and user_id = me;
  end if;
  select count(*) into n from public.comunidad_reacciones where mensaje_id = p_mensaje;
  return n;
end $f$;

create function public.comunidad_borrar(p_tipo text, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $f$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'no_session' using errcode = '42501'; end if;
  if p_tipo = 'mensaje' then
    update public.comunidad_mensajes set borrado = true, texto = ''
    where id = p_id and artista = me;
  elsif p_tipo = 'respuesta' then
    update public.comunidad_respuestas r set borrado = true, texto = ''
    from public.comunidad_mensajes m
    where r.id = p_id and r.mensaje_id = m.id
      and (r.autor = me or m.artista = me);
  else
    raise exception 'comunidad_texto' using errcode = '22023';
  end if;
  if not found then raise exception 'comunidad_no' using errcode = '42501'; end if;
end $f$;

create function public.comunidad_leer(p_artista uuid, p_antes timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); salida jsonb;
begin
  if me is null then raise exception 'no_session' using errcode = '42501'; end if;
  if not public.comunidad_puede_ver(p_artista, 'seguidor')
     and not public.comunidad_puede_ver(p_artista, 'especial') then
    raise exception 'comunidad_no' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(x order by x ->> 'created_at' desc), '[]'::jsonb) into salida
  from (
    select jsonb_build_object(
      'id', m.id, 'artista', m.artista, 'texto', m.texto,
      'created_at', m.created_at,
      'reacciones', (select count(*) from public.comunidad_reacciones r
                     where r.mensaje_id = m.id),
      'reaccione', exists (select 1 from public.comunidad_reacciones r
                           where r.mensaje_id = m.id and r.user_id = me),
      'respuestas', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', q.id, 'autor', q.autor, 'texto', q.texto,
          'created_at', q.created_at,
          'nombre', p.name, 'handle', p.handle) order by q.created_at)
        from public.comunidad_respuestas q
        left join public.profiles p on p.user_id = q.autor
        where q.mensaje_id = m.id and not q.borrado
          and not public.is_blocked_pair(q.autor, me)
      ), '[]'::jsonb)
    ) x
    from public.comunidad_mensajes m
    where m.artista = p_artista and not m.borrado
      and public.comunidad_puede_ver(p_artista, m.nivel_minimo)
      and (p_antes is null or m.created_at < p_antes)
    order by m.created_at desc limit 50
  ) s;
  return jsonb_build_object('mensajes', salida, 'soy_artista', me = p_artista);
end $f$;

create function public.comunidad_marcar_leido(p_artista uuid)
returns void language plpgsql security definer set search_path = '' as $f$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'no_session' using errcode = '42501'; end if;
  insert into public.comunidad_lecturas (user_id, artista, leido_at)
  values (me, p_artista, now())
  on conflict (user_id, artista) do update set leido_at = now();
  update public.notices set read = true
  where user_id = me and kind = 'comunidad' and from_user = p_artista
    and not coalesce(read, false);
end $f$;

create function public.comunidad_sin_leer()
returns jsonb language sql stable security definer set search_path = '' as $f$
  select coalesce(jsonb_agg(jsonb_build_object(
    'artista', f.followee, 'n', (
      select count(*) from public.comunidad_mensajes m
      where m.artista = f.followee and not m.borrado
        and public.comunidad_puede_ver(f.followee, m.nivel_minimo)
        and m.created_at > coalesce(
          (select l.leido_at from public.comunidad_lecturas l
           where l.user_id = (select auth.uid()) and l.artista = f.followee),
          '-infinity'::timestamptz))
  )), '[]'::jsonb)
  from public.follows f where f.follower = (select auth.uid())
$f$;

revoke all on function public.comunidad_puede_ver(uuid, text) from public, anon, authenticated;
revoke all on function public.comunidad_publicar(text),
  public.comunidad_responder(uuid, text),
  public.comunidad_reaccionar(uuid, boolean),
  public.comunidad_borrar(text, uuid),
  public.comunidad_leer(uuid, timestamptz),
  public.comunidad_marcar_leido(uuid),
  public.comunidad_sin_leer() from public, anon;
grant execute on function public.comunidad_publicar(text),
  public.comunidad_responder(uuid, text),
  public.comunidad_reaccionar(uuid, boolean),
  public.comunidad_borrar(text, uuid),
  public.comunidad_leer(uuid, timestamptz),
  public.comunidad_marcar_leido(uuid),
  public.comunidad_sin_leer() to authenticated;

create table public.separa_config (
  id boolean primary key default true check (id),
  activo boolean not null default false,
  solo_admin boolean not null default true,
  presupuesto_usd numeric(10,4) not null default 20 check (presupuesto_usd >= 0),
  suelo_usd numeric(10,4) not null default 2 check (suelo_usd >= 0),
  tope_usuario_usd numeric(10,4) not null default 2 check (tope_usuario_usd > 0),
  max_segundos integer not null default 360 check (max_segundos between 10 and 1200),
  max_partes integer not null default 5 check (max_partes between 1 and 5),
  precio_minuto_parte_usd numeric(10,6) not null default 0.065
    check (precio_minuto_parte_usd > 0),
  updated_at timestamptz not null default now()
);
insert into public.separa_config (id) values (true) on conflict do nothing;

create table public.separa_trabajos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  clave_origen text not null check (char_length(clave_origen) between 10 and 400),
  partes text[] not null check (cardinality(partes) between 1 and 5),
  segundos integer not null check (segundos between 1 and 1200),
  coste_reservado_usd numeric(10,4) not null check (coste_reservado_usd > 0),
  coste_final_usd numeric(10,4),
  estado text not null default 'reservado' check (estado in
    ('reservado', 'enviado', 'procesando', 'guardando', 'listo', 'fallo', 'cancelado')),
  proveedor_job text check (proveedor_job is null or char_length(proveedor_job) <= 120),
  proveedor_upload text check (proveedor_upload is null or char_length(proveedor_upload) <= 120),
  resultados jsonb not null default '[]'::jsonb check (jsonb_typeof(resultados) = 'array'),
  error text check (error is null or char_length(error) <= 80),
  consentimiento_at timestamptz not null,
  consentimiento_version text not null check (char_length(consentimiento_version) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expira_at timestamptz not null default now() + interval '30 minutes'
);
create index separa_trabajos_usuario_idx on public.separa_trabajos (user_id, created_at desc);
create index separa_trabajos_estado_idx on public.separa_trabajos (estado, expira_at);

alter table public.separa_config enable row level security;
alter table public.separa_trabajos enable row level security;
revoke all on public.separa_config, public.separa_trabajos
  from public, anon, authenticated;
grant select, insert, update, delete on public.separa_config,
  public.separa_trabajos to service_role;

create function public.separa_gastado()
returns numeric language sql stable security definer set search_path = '' as $f$
  select coalesce(sum(case
    when estado in ('reservado', 'enviado', 'procesando', 'guardando')
      then coste_reservado_usd
    when estado = 'listo' then coalesce(coste_final_usd, coste_reservado_usd)
    when estado = 'fallo' and proveedor_job is not null
      then coalesce(coste_final_usd, coste_reservado_usd)
    else 0 end), 0)
  from public.separa_trabajos
$f$;

create function public.separa_puede()
returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare me uuid := (select auth.uid()); c record; es_admin boolean; queda numeric;
begin
  if me is null then return jsonb_build_object('permitido', false, 'motivo', 'sesion'); end if;
  select * into c from public.separa_config where id;
  es_admin := exists (select 1 from public.app_admins a where a.user_id = me);
  queda := c.presupuesto_usd - public.separa_gastado();
  if not c.activo then
    return jsonb_build_object('permitido', false, 'motivo', 'apagado');
  end if;
  if c.solo_admin and not es_admin then
    return jsonb_build_object('permitido', false, 'motivo', 'interno');
  end if;
  if queda <= c.suelo_usd then
    return jsonb_build_object('permitido', false, 'motivo', 'suelo');
  end if;
  return jsonb_build_object('permitido', true,
    'max_segundos', c.max_segundos, 'max_partes', c.max_partes,
    'restante_usd', case when es_admin then queda else null end);
end $f$;

create function public.separa_reservar(
  p_uid uuid, p_clave text, p_partes text[], p_segundos integer,
  p_consentimiento boolean, p_version text)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare c record; coste numeric; queda numeric; mio numeric; nuevo uuid;
  validas text[] := array['vocal', 'drum', 'bass', 'electric_guitar', 'acoustic_piano'];
begin
  if p_consentimiento is not true then
    return jsonb_build_object('ok', false, 'error', 'consentimiento');
  end if;
  if p_uid is null or p_clave is null or p_partes is null
     or cardinality(p_partes) < 1 or cardinality(p_partes) > 5
     or exists (select 1 from unnest(p_partes) x where x <> all (validas))
     or cardinality(p_partes) <> (select count(distinct x) from unnest(p_partes) x)
     or p_segundos is null or p_segundos < 1
     or p_version is null or char_length(p_version) > 40 then
    return jsonb_build_object('ok', false, 'error', 'datos');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('separa-creditos', 0));
  select * into c from public.separa_config where id for update;
  if not c.activo then return jsonb_build_object('ok', false, 'error', 'apagado'); end if;
  if c.solo_admin and not exists (
    select 1 from public.app_admins a where a.user_id = p_uid) then
    return jsonb_build_object('ok', false, 'error', 'interno');
  end if;
  if p_segundos > c.max_segundos or cardinality(p_partes) > c.max_partes then
    return jsonb_build_object('ok', false, 'error', 'limite');
  end if;
  if not exists (select 1 from public.r2_uploads u
                 where u.key = p_clave and u.user_id = p_uid
                   and u.estado = 'activa'
                   and u.content_type in ('audio/mpeg', 'audio/mp4', 'audio/x-m4a',
                     'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/ogg')) then
    return jsonb_build_object('ok', false, 'error', 'origen');
  end if;
  if exists (select 1 from public.separa_trabajos t
             where t.user_id = p_uid
               and t.estado in ('reservado', 'enviado', 'procesando', 'guardando')
               and t.expira_at > now()) then
    return jsonb_build_object('ok', false, 'error', 'ocupado');
  end if;
  coste := ceil(p_segundos / 60.0) * cardinality(p_partes)
    * c.precio_minuto_parte_usd;
  coste := round(coste + 0.00005, 4);
  queda := c.presupuesto_usd - public.separa_gastado();
  if coste > queda - c.suelo_usd then
    return jsonb_build_object('ok', false, 'error', 'suelo');
  end if;
  select coalesce(sum(case
      when estado in ('reservado', 'enviado', 'procesando', 'guardando')
        then coste_reservado_usd
      when estado = 'listo' then coalesce(coste_final_usd, coste_reservado_usd)
      when estado = 'fallo' and proveedor_job is not null
        then coalesce(coste_final_usd, coste_reservado_usd)
      else 0 end), 0) into mio
  from public.separa_trabajos where user_id = p_uid;
  if coste > c.tope_usuario_usd - mio then
    return jsonb_build_object('ok', false, 'error', 'tope_usuario');
  end if;
  insert into public.separa_trabajos
    (user_id, clave_origen, partes, segundos, coste_reservado_usd,
     consentimiento_at, consentimiento_version)
  values (p_uid, p_clave, p_partes, p_segundos, coste, now(), p_version)
  returning id into nuevo;
  return jsonb_build_object('ok', true, 'trabajo', nuevo,
    'coste_reservado_usd', coste, 'restante_usd', queda - coste);
end $f$;

create function public.separa_avanzar(
  p_trabajo uuid, p_estado text, p_job text default null,
  p_upload text default null, p_error text default null,
  p_resultados jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare t record;
begin
  if p_estado not in ('enviado', 'procesando', 'guardando', 'listo', 'fallo', 'cancelado') then
    return jsonb_build_object('ok', false, 'error', 'estado');
  end if;
  select * into t from public.separa_trabajos where id = p_trabajo for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'no'); end if;
  if t.estado in ('listo', 'fallo', 'cancelado') then
    return jsonb_build_object('ok', true, 'estado', t.estado, 'ya', true);
  end if;
  if p_estado = 'guardando' and t.estado = 'guardando'
     and t.updated_at > now() - interval '10 minutes' then
    return jsonb_build_object('ok', false, 'error', 'ocupado');
  end if;
  update public.separa_trabajos set
    estado = p_estado,
    proveedor_job = coalesce(p_job, proveedor_job),
    proveedor_upload = coalesce(p_upload, proveedor_upload),
    error = case when p_estado = 'fallo' then left(coalesce(p_error, 'fallo'), 80)
                 else error end,
    resultados = coalesce(p_resultados, resultados),
    coste_final_usd = case when p_estado = 'listo' then coste_reservado_usd
                           else coste_final_usd end,
    expira_at = case when p_estado in ('listo', 'fallo', 'cancelado')
                     then now() else now() + interval '30 minutes' end,
    updated_at = now()
  where id = p_trabajo;
  return jsonb_build_object('ok', true, 'estado', p_estado);
end $f$;

create function public.separa_mis_trabajos()
returns jsonb language sql stable security definer set search_path = '' as $f$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', t.id, 'estado', t.estado, 'partes', to_jsonb(t.partes),
    'resultados', t.resultados, 'error', t.error,
    'created_at', t.created_at) order by t.created_at desc), '[]'::jsonb)
  from (select * from public.separa_trabajos
        where user_id = (select auth.uid())
        order by created_at desc limit 20) t
$f$;

create function public.separa_caducar()
returns integer language plpgsql security definer set search_path = '' as $f$
declare n integer;
begin
  update public.separa_trabajos
  set estado = 'cancelado', error = 'caducado', updated_at = now()
  where estado = 'reservado' and expira_at < now();
  get diagnostics n = row_count;
  return n;
end $f$;

revoke all on function public.separa_gastado(),
  public.separa_reservar(uuid, text, text[], integer, boolean, text),
  public.separa_avanzar(uuid, text, text, text, text, jsonb),
  public.separa_caducar() from public, anon, authenticated;
grant execute on function public.separa_gastado(),
  public.separa_reservar(uuid, text, text[], integer, boolean, text),
  public.separa_avanzar(uuid, text, text, text, text, jsonb),
  public.separa_caducar() to service_role;
revoke all on function public.separa_puede(), public.separa_mis_trabajos()
  from public, anon;
grant execute on function public.separa_puede(), public.separa_mis_trabajos()
  to authenticated;

commit;
notify pgrst, 'reload schema';
