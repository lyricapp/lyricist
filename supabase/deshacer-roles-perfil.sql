-- Deshace migracion-roles-perfil.sql. Cada persona conserva su rol en su propia app; solo deja de verse en público.
begin;
alter table public.profiles drop constraint if exists profiles_roles_check;
alter table public.profiles drop column if exists roles;
commit;
notify pgrst,'reload schema';
