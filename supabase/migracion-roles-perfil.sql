begin;
set local lock_timeout='5s';
alter table public.profiles add column if not exists roles jsonb not null default '[]'::jsonb;
alter table public.profiles drop constraint if exists profiles_roles_check;
alter table public.profiles add constraint profiles_roles_check
  check (jsonb_typeof(roles)='array' and jsonb_array_length(roles)<=3 and char_length(roles::text)<=160);
grant select (roles) on public.profiles to anon, authenticated;
commit;
notify pgrst,'reload schema';
