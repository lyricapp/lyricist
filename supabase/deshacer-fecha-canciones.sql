-- Deshace migracion-fecha-canciones.sql. Se pierden las fechas protegidas; las canciones no se tocan.
begin;
drop trigger if exists anotar_canciones on public.user_data;
drop function if exists public.anotar_canciones();
drop function if exists public.fechas_preparar(uuid,text,text[]);
drop function if exists public.fechas_guardar(uuid,text,text,text,timestamptz,boolean);
drop table if exists public.song_release_dates;
drop table if exists public.fecha_consultas;
drop table if exists public.song_births;
commit;
notify pgrst,'reload schema';
