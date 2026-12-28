-- Deshace migracion-resumenes.sql. pg_net se deja puesta: no hace nada si nadie la usa.
begin;
select cron.unschedule('resumenes-push');
drop trigger if exists anotar_estreno on public.public_songs;
drop function if exists public.resumen_push_lanzar(), public.resumen_push_tomar(text), public.resumen_push_datos(timestamptz), public.anotar_estreno();
drop table if exists public.push_resumenes, public.song_estrenos;
delete from vault.secrets where name='resumen_push_clave';
commit;
