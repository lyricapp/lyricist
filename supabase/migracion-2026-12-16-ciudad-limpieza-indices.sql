
create index if not exists push_sends_recipient_idx on public.push_sends (recipient);
create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'limpiar-client-errors';
select cron.schedule('limpiar-client-errors','17 3 * * *',$job$
  delete from public.client_errors where created_at < now() - interval '30 days';
  delete from public.client_errors where id in (select id from public.client_errors order by created_at desc offset 5000);
$job$);

create table if not exists public.profile_private (
  user_id uuid primary key references auth.users(id) on delete cascade,
  city text not null,
  updated_at timestamptz not null default now()
);
alter table public.profile_private enable row level security;
revoke all on public.profile_private from anon, authenticated;
grant all on public.profile_private to service_role;

insert into public.profile_private (user_id, city)
select user_id, btrim(city) from public.profiles where city is not null and btrim(city) <> ''
on conflict (user_id) do update set city = excluded.city, updated_at = now();

create or replace function public.profiles_city_sink()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.city is not distinct from old.city then return new; end if;
  if new.city = '' then return new; end if;
  if new.city is null or btrim(new.city) = '' then
    delete from public.profile_private where user_id = new.user_id;
  else
    insert into public.profile_private (user_id, city) values (new.user_id, left(btrim(new.city), 60))
    on conflict (user_id) do update set city = excluded.city, updated_at = now();
  end if;
  new.city := '';
  return new;
end $$;
revoke all on function public.profiles_city_sink() from public, anon, authenticated;

create or replace function public.profiles_city_cleanup()
returns trigger language plpgsql security definer set search_path = '' as $$
begin delete from public.profile_private where user_id = old.user_id; return old; end $$;
revoke all on function public.profiles_city_cleanup() from public, anon, authenticated;

drop trigger if exists profiles_city_sink_trg on public.profiles;
create trigger profiles_city_sink_trg before insert or update on public.profiles for each row execute function public.profiles_city_sink();
drop trigger if exists profiles_city_cleanup_trg on public.profiles;
create trigger profiles_city_cleanup_trg after delete on public.profiles for each row execute function public.profiles_city_cleanup();

update public.profiles set city = '' where city is distinct from '';
grant select (city) on public.profiles to authenticated;

create or replace function public.profile_city(p_user uuid)
returns text language sql stable security definer set search_path = '' as $$
  select pp.city from public.profiles p join public.profile_private pp on pp.user_id = p.user_id
  where p.user_id = p_user and (p.user_id = (select auth.uid()) or (p.is_public and p.near_ok));
$$;
create or replace function public.profile_cities(p_users uuid[])
returns table(user_id uuid, city text) language sql stable security definer set search_path = '' as $$
  select p.user_id, pp.city from public.profiles p join public.profile_private pp on pp.user_id = p.user_id
  where p.user_id = any(p_users) and (p.user_id = (select auth.uid()) or (p.is_public and p.near_ok));
$$;
