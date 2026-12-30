create table if not exists public.equipo_elite (
  id bigint generated always as identity primary key,
  dueno uuid not null references auth.users(id) on delete cascade,
  miembro uuid not null references auth.users(id) on delete cascade,
  creado timestamptz not null default now(),
  fin timestamptz,
  check (dueno <> miembro)
);
create unique index if not exists equipo_elite_miembro on public.equipo_elite (miembro) where fin is null;
create index if not exists equipo_elite_dueno on public.equipo_elite (dueno, creado);
create index if not exists equipo_elite_miembro_todo on public.equipo_elite (miembro);
alter table public.equipo_elite enable row level security;
revoke all on public.equipo_elite from public, anon, authenticated;

create or replace function public.es_premium(p_uid uuid) returns boolean
 language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.entitlements e where e.user_id = p_uid
    and e.plan = 'premium' and (e.plan_until is null or e.plan_until > now()))
  or exists (select 1 from public.equipo_elite q
    where q.miembro = p_uid and q.fin is null and public.es_elite(q.dueno));
$f$;

create or replace function public.my_plan() returns text
 language sql stable security definer set search_path to '' as $f$
  select case when public.es_premium((select auth.uid())) then 'premium' else 'free' end;
$f$;

create or replace function public.equipo_mio() returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid());
begin
  if yo is null or not public.es_elite(yo) or not public.es_premium(yo) then raise exception 'no_elite' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', q.miembro, 'nombre', p.name, 'usuario', p.handle, 'desde', q.creado) order by q.creado)
    from public.equipo_elite q left join public.profiles p on p.user_id = q.miembro where q.dueno = yo and q.fin is null), '[]'::jsonb);
end $f$;

create or replace function public.equipo_pon(p_id uuid, p_si boolean) returns jsonb
 language plpgsql security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid());
begin
  if yo is null or not public.es_elite(yo) or not public.es_premium(yo) then raise exception 'no_elite' using errcode = '42501'; end if;
  if p_id is null or p_si is null or p_id = yo then raise exception 'bad_data' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('equipo:' || yo::text, 0));
  if p_si then
    if exists (select 1 from public.equipo_elite q where q.dueno = yo and q.miembro = p_id and q.fin is null) then return public.equipo_mio(); end if;
    if not exists (select 1 from public.profiles p where p.user_id = p_id and p.is_public)
       or exists (select 1 from public.user_blocks b where b.blocker = p_id and b.blocked = yo or b.blocker = yo and b.blocked = p_id)
      then raise exception 'no_existe'; end if;
    if public.es_premium(p_id) then raise exception 'ya_pro'; end if;
    if (select count(*) from public.equipo_elite q where q.dueno = yo and q.fin is null) >= 2 then raise exception 'lleno'; end if;
    if (select count(*) from public.equipo_elite q where q.dueno = yo and q.creado > now() - interval '30 days') >= 6 then raise exception 'cambios'; end if;
    begin
      insert into public.equipo_elite (dueno, miembro) values (yo, p_id);
    exception when unique_violation then raise exception 'ya_pro';
    end;
    delete from public.notices n where n.user_id = p_id and n.kind = 'pro_si';
    insert into public.notices (user_id, kind, from_user, from_name, from_handle)
      select p_id, 'pro_si', yo, left(coalesce(nullif(btrim(p.name), ''), p.handle, 'Lyricist'), 60), left(p.handle, 30)
      from (select yo as u) z left join public.profiles p on p.user_id = z.u;
  else
    update public.equipo_elite q set fin = now() where q.dueno = yo and q.miembro = p_id and q.fin is null;
    if found then delete from public.notices n where n.user_id = p_id and n.kind = 'pro_si' and n.from_user = yo; end if;
  end if;
  return public.equipo_mio();
end $f$;

create or replace function public.equipo_de() returns jsonb
 language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('nombre', p.name, 'usuario', p.handle)
    from public.equipo_elite q left join public.profiles p on p.user_id = q.dueno
    where q.miembro = (select auth.uid()) and q.fin is null and public.es_elite(q.dueno) limit 1;
$f$;

create or replace function public.equipo_sal() returns boolean
 language plpgsql security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid());
begin
  if yo is null then return false; end if;
  update public.equipo_elite q set fin = now() where q.miembro = yo and q.fin is null;
  if not found then return false; end if;
  delete from public.notices n where n.user_id = yo and n.kind = 'pro_si';
  return true;
end $f$;

revoke all on function public.es_premium(uuid), public.my_plan(), public.equipo_mio(), public.equipo_pon(uuid, boolean), public.equipo_de(), public.equipo_sal() from public, anon, authenticated;
grant execute on function public.es_premium(uuid) to service_role;
grant execute on function public.my_plan(), public.equipo_mio(), public.equipo_pon(uuid, boolean), public.equipo_de(), public.equipo_sal() to authenticated;
