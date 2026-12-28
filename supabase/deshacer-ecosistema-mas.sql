-- Deshace migracion-ecosistema-mas.sql. Borra los avisos y los toques guardados.
begin;
drop function public.eco_avisar(text);
drop function public.eco_toque(text, text);
drop table public.eco_avisos;
drop table public.eco_toques;
delete from public.notices where kind = 'eco_new';
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in ('dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev','ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no','venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin'));
commit;
