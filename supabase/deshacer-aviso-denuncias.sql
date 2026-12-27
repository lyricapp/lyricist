-- Deshace migracion-aviso-denuncias.sql. Borra los avisos de denuncia, no las denuncias.
begin;
drop trigger if exists reports_aviso on public.reports;
drop function if exists public.avisar_denuncia(), public.leer_denuncia(uuid);
delete from public.notices where kind = 'report';
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline',
  'pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats']));
commit;
notify pgrst,'reload schema';
