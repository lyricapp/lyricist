-- Deshace migracion-servidor-manda.sql. Se pierden los días anotados y los metales calculados; nada más.
begin;
do $$ declare t text; begin
  foreach t in array array['beats','chains','chain_verses','opinion_notes','word_bars','beat_favs','beat_uses','duel_votes','duel_bars','collections','collabs','opinion_requests','reports','feedback','client_errors','user_blocks','songs','public_songs','profiles'] loop
    execute format('drop trigger if exists a_sello on public.%I', t);
  end loop;
end $$;
drop trigger if exists anotar_escritura on public.user_data;
drop policy if exists duel_votes_cuenta_madura on public.duel_votes;
drop function if exists public.sello(), public.perfil_sello(), public.anotar_escritura(), public.mi_chapa(), public.calcular_chapa(uuid), public.cuenta_madura(), public.letra_palabras(text), public.letra_texto(jsonb);
drop table if exists public.escritura_marcas, public.escritura_texto, public.chapas;
commit;
notify pgrst,'reload schema';
