-- Roles en el perfil público y en Explorar (hasta tres: «Guitarra», «Mezcla»…).
-- Solo añade una columna, vacía para todos: no toca ninguna fila ni las reglas de acceso.
-- La lectura de profiles va columna a columna, así que hay que darla también aquí. Siguen mandando
-- las reglas de siempre: solo perfiles públicos, nunca entre personas bloqueadas, y cada cual edita el suyo.
begin;
set local lock_timeout='5s';
alter table public.profiles add column if not exists roles jsonb not null default '[]'::jsonb;
alter table public.profiles drop constraint if exists profiles_roles_check;
alter table public.profiles add constraint profiles_roles_check
  check (jsonb_typeof(roles)='array' and jsonb_array_length(roles)<=3 and char_length(roles::text)<=160);
grant select (roles) on public.profiles to anon, authenticated;
commit;
notify pgrst,'reload schema';
