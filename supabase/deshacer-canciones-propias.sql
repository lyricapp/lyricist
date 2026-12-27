-- Deshace migracion-canciones-propias.sql. Se pierde qué audio es de cada canción;
-- los archivos siguen en R2 (published/<usuario>/song-*) hasta que se borren.
begin;
drop function if exists public.publicar_audio_cancion(text,text,integer,boolean), public.quitar_audio_cancion(text), public.puede_subir_cancion(), public.moderar_audio_cancion(uuid,text,boolean);
drop table if exists public.song_audio;
commit;
notify pgrst,'reload schema';
