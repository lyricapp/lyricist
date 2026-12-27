-- Deshace migracion-karaoke.sql. Se pierden los karaokes guardados; canciones y audios no.
begin;
drop function if exists public.guardar_karaoke(text,boolean,jsonb,text,integer,jsonb,jsonb);
drop table if exists public.song_karaoke;
drop function if exists public.karaoke_valido(jsonb,integer,jsonb,jsonb);
commit;
notify pgrst,'reload schema';
