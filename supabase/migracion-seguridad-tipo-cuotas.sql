
begin;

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

create or replace function public.mi_tipo_cuenta()
returns table (tipo text, cambio_desde timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.account_type, r.changed_at + interval '30 days'
  from public.account_roles r where r.user_id = (select auth.uid());
$$;
revoke all on function public.mi_tipo_cuenta() from public, anon;
grant execute on function public.mi_tipo_cuenta() to authenticated;

drop policy if exists songs_ocultas_oyente on public.public_songs;
create policy songs_ocultas_oyente on public.public_songs
  as restrictive for select to anon, authenticated
  using (
    user_id = (select auth.uid())
    or coauthor_id is not null
    or not exists (select 1 from public.profiles p
                   where p.user_id = public_songs.user_id and p.account_type = 'listener')
  );

drop policy if exists entitlements_delete_own on public.entitlements;
revoke delete on public.entitlements from authenticated;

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

do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'pc_set_track') then
    revoke execute on function public.pc_set_track(uuid, text, text, text, bigint)
      from public, anon, authenticated;
  end if;
end $$;

commit;
