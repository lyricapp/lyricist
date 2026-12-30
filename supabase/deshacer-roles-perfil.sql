begin;
alter table public.profiles drop constraint if exists profiles_roles_check;
alter table public.profiles drop column if exists roles;
commit;
notify pgrst,'reload schema';
