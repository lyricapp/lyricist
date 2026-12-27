-- Deshace migracion-fecha-canciones.sql. Se pierden las fechas protegidas; las canciones no se tocan.
begin;
drop trigger if exists anotar_canciones on public.user_data;
drop function if exists public.anotar_canciones();
drop table if exists public.song_births;
commit;
notify pgrst,'reload schema';
