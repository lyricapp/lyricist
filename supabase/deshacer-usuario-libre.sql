-- Deshace migracion-usuario-libre.sql. No borra datos.
drop function if exists public.usuario_libre(text);
notify pgrst,'reload schema';
