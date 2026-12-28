-- Deshace migracion-venta-beats.sql. Borra las compras y los datos de cobro guardados.
begin;
drop trigger if exists e_venta on public.beats;
drop table if exists public.beat_compra_pasos, public.beat_compras, public.beat_cobros, public.beat_tienda, public.ventas_ajuste cascade;
drop function if exists public.venta_admin(), public.puede_vender(uuid), public.ventas_estado(), public.guardar_cobros(jsonb), public.beat_a_la_venta(uuid, text, numeric, text, text, boolean),
  public.beat_cambiar_venta(uuid, numeric, text, text), public.compra_paso(uuid, text, text, text), public.comprar_beat(uuid), public.compra_pagada(uuid, text, text, text),
  public.compra_recibido(uuid), public.compra_desacuerdo(uuid, text), public.compra_nota(uuid, text), public.compra_cancelar(uuid, text), public.compra_ver(uuid),
  public.beat_venta_guardia(), public.compra_huerfana();
delete from public.notices where kind like 'venta\_%';
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in ('dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev','ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no'));
commit;
notify pgrst,'reload schema';
