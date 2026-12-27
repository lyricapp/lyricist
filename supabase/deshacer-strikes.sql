-- Deshace migracion-strikes.sql. Se pierden los strikes y sus avisos; las obras retiradas siguen retiradas.
begin;
drop trigger if exists c_sancion on public.beats;
drop trigger if exists c_sancion on public.public_songs;
drop trigger if exists c_sancion on public.song_audio;
drop trigger if exists titulo_denuncia on public.notices;
drop function if exists public.ver_strikes(uuid), public.poner_strike(uuid, text, text), public.quitar_strike(uuid), public.responder_strike(uuid, text), public.puede_cerrar_cuenta(uuid), public.sin_sancion(), public.sancion_hasta(uuid), public.titulo_denuncia(), public.denuncia_beat(text);
drop table if exists public.beat_vetos, public.strikes;
delete from public.notices where kind in ('strike','strike_no','strike_r');
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline',
  'pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report']));
commit;
notify pgrst,'reload schema';
