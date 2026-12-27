-- Varios enlaces por canción publicada (desplegable «Escuchar en…»).
-- Solo añade una columna: no toca filas ni permisos. link sigue siendo el primero,
-- para quien aún tenga abierta la versión anterior de la app.
begin;
set local lock_timeout='5s';
alter table public.public_songs add column if not exists links jsonb not null default '[]'::jsonb;
alter table public.public_songs drop constraint if exists public_songs_links_check;
alter table public.public_songs add constraint public_songs_links_check
  check (jsonb_typeof(links)='array' and jsonb_array_length(links)<=12 and octet_length(links::text)<=4200);
commit;
notify pgrst,'reload schema';
