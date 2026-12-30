-- Deshace migracion-detectores.sql. Las denuncias ya creadas se conservan.
drop trigger if exists f_letra_vigila on public.public_songs;
drop trigger if exists f_audio_vigila on public.beats;
drop function if exists public.ver_parecido(uuid), public.beat_parecido(text, integer[], smallint[]), public.letra_parecida(text, text),
  public.audio_vigila(), public.letra_vigila(), public.parecido_anota(text, uuid, text, uuid, text, smallint, integer, integer),
  public.audio_busca(uuid, integer[], smallint[]), public.letra_busca(uuid, text, integer[]), public.letra_trozos(text);
drop table if exists public.parecidos, public.audio_huellas, public.letra_huellas;
drop function if exists public.audio_claves(integer[]);
