-- Lyricist · Seguridad de tipo de cuenta, distintivo y cuota de 500 MB
-- NO aplicar hasta que Ricardo diga «publica». Orden de publicación en
-- una misma sesión: copia de seguridad, esta migración, relleno de
-- r2_uploads con lo que ya hay en R2 (supabase/rellenar-r2-uploads.mjs),
-- despliegue de beats-r2 y delete-account, y fusión de la app. La
-- función beats-r2 nueva depende de reservar_subida y r2_uploads.
-- Reversible con supabase/deshacer-seguridad-tipo-cuotas.sql.
-- Se puede ejecutar dos veces: no borra canciones, audios ni perfiles.
--
-- Qué hace:
-- 1. El tipo de cuenta (artista/oyente) vive en el servidor
--    (account_roles) y solo cambia con cambiar_tipo_cuenta, con 30 días
--    entre cambios. La primera elección no activa la espera. Borrar el
--    perfil no reinicia el tipo ni la espera.
-- 2. Un disparador impide que un usuario se dé el distintivo (fx_tier),
--    active photo_fx sin distintivo o cambie su tipo escribiendo en
--    profiles directamente.
-- 3. Al pasar a oyente, las canciones publicadas se ocultan (no se
--    borran); las que tienen coautor siguen visibles y el dueño sigue
--    viendo las suyas. Al volver a artista reaparecen sin republicar.
-- 4. El plan (entitlements) queda de solo lectura para el usuario.
-- 5. Tope de 500 MB por usuario gratuito sumando R2 (r2_uploads,
--    reservado por beats-r2 antes de firmar cada subida) y el
--    almacenamiento de Supabase (política restrictiva al insertar).
--    Premium queda exento por ahora. Lo ya guardado nunca se borra por
--    superar el tope: solo se detienen las subidas nuevas.

begin;

-- Comprobación previa: si el esquema real no tiene alguna columna que
-- esta migración necesita, se detiene entera aquí en vez de dejar un
-- disparador que falle luego al guardar perfiles.
do $$
declare faltan text;
begin
  select string_agg(t.tabla || '.' || t.columna, ', ') into faltan
  from (values
    ('profiles','user_id'), ('profiles','account_type'),
    ('profiles','fx_tier'), ('profiles','photo_fx'),
    ('profiles','created_at'),
    ('public_songs','user_id'), ('public_songs','coauthor_id'),
    ('entitlements','user_id'), ('entitlements','plan'),
    ('entitlements','plan_until')
  ) as t(tabla, columna)
  where not exists (
    select 1 from information_schema.columns c
    where c.table_schema = 'public' and c.table_name = t.tabla
      and c.column_name = t.columna
  );
  if faltan is not null then
    raise exception 'migracion_seguridad: faltan columnas %', faltan;
  end if;
  if to_regclass('storage.objects') is null then
    raise exception 'migracion_seguridad: falta storage.objects';
  end if;
  if to_regclass('auth.users') is null then
    raise exception 'migracion_seguridad: falta auth.users';
  end if;
end $$;

-- 1) TIPO DE CUENTA: valor vigente en el servidor. Sobrevive a borrar el perfil.
create table if not exists public.account_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_type text not null check (account_type in ('artist','listener')),
  changed_at timestamptz
);
alter table public.account_roles enable row level security;
revoke all on public.account_roles from public, anon, authenticated;
grant all on public.account_roles to service_role;
insert into public.account_roles (user_id, account_type)
  select user_id, coalesce(account_type,'artist') from public.profiles
  on conflict (user_id) do nothing;

create or replace function public.profiles_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare tipo text;
begin
  -- Panel de Supabase y service_role: sin restricción
  if coalesce((select auth.role()),'') not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' then
    new.fx_tier := null;
    insert into public.account_roles (user_id, account_type)
      values (new.user_id, coalesce(new.account_type,'artist'))
      on conflict (user_id) do nothing;
    select r.account_type into tipo from public.account_roles r where r.user_id = new.user_id;
    new.account_type := tipo;
  else
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    new.fx_tier := old.fx_tier;
    if coalesce(current_setting('lyricist.cambio_tipo', true),'') <> 'si' then
      new.account_type := old.account_type;
    end if;
  end if;
  if new.fx_tier is null then new.photo_fx := false; end if;
  return new;
end $$;
revoke all on function public.profiles_guard() from public, anon, authenticated;
drop trigger if exists profiles_guard_trg on public.profiles;
create trigger profiles_guard_trg before insert or update on public.profiles
  for each row execute function public.profiles_guard();

-- Única vía para elegir o cambiar de tipo. La primera elección no activa la espera.
create or replace function public.cambiar_tipo_cuenta(nuevo text)
returns text language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); r public.account_roles%rowtype;
begin
  if uid is null then raise exception 'sesion_requerida' using errcode='42501'; end if;
  if nuevo is null or nuevo not in ('artist','listener') then
    raise exception 'tipo_invalido' using errcode='22023'; end if;
  insert into public.account_roles (user_id, account_type) values (uid, nuevo)
    on conflict (user_id) do nothing;
  select * into r from public.account_roles where user_id = uid for update;
  if r.account_type = nuevo then return nuevo; end if;
  if r.changed_at > now() - interval '30 days' then
    raise exception 'espera_activa' using errcode='P0001'; end if;
  update public.account_roles set account_type = nuevo, changed_at = now() where user_id = uid;
  perform set_config('lyricist.cambio_tipo','si',true);
  update public.profiles set account_type = nuevo where user_id = uid;
  perform set_config('lyricist.cambio_tipo','',true);
  return nuevo;
end $$;
revoke all on function public.cambiar_tipo_cuenta(text) from public, anon;
grant execute on function public.cambiar_tipo_cuenta(text) to authenticated;

-- Para que la app sepa el tipo real y desde cuándo se puede volver a cambiar.
create or replace function public.mi_tipo_cuenta()
returns table (tipo text, cambio_desde timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.account_type, r.changed_at + interval '30 days'
  from public.account_roles r where r.user_id = (select auth.uid());
$$;
revoke all on function public.mi_tipo_cuenta() from public, anon;
grant execute on function public.mi_tipo_cuenta() to authenticated;

-- 2) OCULTAR (NO BORRAR) las canciones de quien pasa a oyente.
--    Las sigue viendo su dueño. Las que tienen coautor siguen visibles,
--    porque también son de la otra persona.
drop policy if exists songs_ocultas_oyente on public.public_songs;
create policy songs_ocultas_oyente on public.public_songs
  as restrictive for select to anon, authenticated
  using (
    user_id = (select auth.uid())
    or coauthor_id is not null
    or not exists (select 1 from public.profiles p
                   where p.user_id = public_songs.user_id and p.account_type = 'listener')
  );

-- 3) PLAN: solo lectura para el usuario.
drop policy if exists entitlements_delete_own on public.entitlements;
revoke delete on public.entitlements from authenticated;

-- 4) TOPE DE 500 MB POR USUARIO GRATUITO (R2 + almacenamiento de Supabase)
create table if not exists public.r2_uploads (
  key text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  bytes bigint not null check (bytes > 0),
  created_at timestamptz not null default now()
);
create index if not exists r2_uploads_user_idx on public.r2_uploads(user_id);
alter table public.r2_uploads enable row level security;
revoke all on public.r2_uploads from public, anon, authenticated;
grant all on public.r2_uploads to service_role;

create or replace function public.uso_almacen(p_uid uuid)
returns bigint language sql stable security definer set search_path = '' as $$
  select coalesce((select sum(u.bytes) from public.r2_uploads u where u.user_id = p_uid),0)::bigint
       + coalesce((select sum(case when o.metadata->>'size' ~ '^[0-9]+$'
                                    then (o.metadata->>'size')::bigint else 0 end)
                   from storage.objects o
                   where o.name like p_uid::text || '/%'),0)::bigint;
$$;
revoke all on function public.uso_almacen(uuid) from public, anon, authenticated;
grant execute on function public.uso_almacen(uuid) to service_role;

create or replace function public.es_premium(p_uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.entitlements e where e.user_id = p_uid
    and e.plan = 'premium' and (e.plan_until is null or e.plan_until > now()));
$$;
revoke all on function public.es_premium(uuid) from public, anon, authenticated;
grant execute on function public.es_premium(uuid) to service_role;

-- La llama beats-r2 (service_role) ANTES de firmar cada subida.
create or replace function public.reservar_subida(p_uid uuid, p_key text, p_bytes bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare previo bigint;
begin
  if p_bytes is null or p_bytes <= 0 or p_bytes > 52428800 then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  select u.bytes into previo from public.r2_uploads u where u.key = p_key;
  if not public.es_premium(p_uid)
     and public.uso_almacen(p_uid) - coalesce(previo,0) + p_bytes > 524288000 then
    return false;
  end if;
  insert into public.r2_uploads (key, user_id, bytes) values (p_key, p_uid, p_bytes)
    on conflict (key) do update
      set user_id = excluded.user_id, bytes = excluded.bytes, created_at = now();
  return true;
end $$;
revoke all on function public.reservar_subida(uuid,text,bigint) from public, anon, authenticated;
grant execute on function public.reservar_subida(uuid,text,bigint) to service_role;

-- Subidas directas a Supabase (tomas de voz, portada): se cortan al llegar al tope.
create or replace function public.hay_espacio()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.es_premium((select auth.uid()))
      or public.uso_almacen((select auth.uid())) < 524288000;
$$;
revoke all on function public.hay_espacio() from public, anon;
grant execute on function public.hay_espacio() to authenticated;
drop policy if exists tope_almacen_insert on storage.objects;
create policy tope_almacen_insert on storage.objects
  as restrictive for insert to authenticated with check (public.hay_espacio());

-- La pista de colaboración solo se fija vía beats-r2 (pc-commit-track),
-- que sincroniza la cuota; la vía directa queda cerrada.
do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'pc_set_track') then
    revoke execute on function public.pc_set_track(uuid, text, text, text, bigint)
      from public, anon, authenticated;
  end if;
end $$;

commit;
