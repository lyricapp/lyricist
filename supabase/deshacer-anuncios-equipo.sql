-- Deshace migracion-anuncios-equipo.sql. Lo que no estuviera aprobado se pausa para que no salga publicado sin revisar.
begin;
drop trigger anuncio_guarda on public.anuncios;
drop trigger anuncio_avisa on public.anuncios; drop trigger anuncio_avisa on public.banners_video;
drop trigger anuncio_olvida on public.anuncios; drop trigger anuncio_olvida on public.banners_video;
update public.anuncios set activo = false where estado <> 'aprobado';
update public.banners_video set activo = false where estado <> 'aprobado';
drop policy anuncios_gestor_ve on public.anuncios; drop policy anuncios_gestor_envia on public.anuncios;
drop policy anuncios_gestor_cambia on public.anuncios; drop policy anuncios_gestor_borra on public.anuncios;
alter policy anuncios_read_pub on public.anuncios using (activo and empieza_at <= now() and (termina_at is null or termina_at > now()));
drop function public.anuncio_guarda(), public.anuncio_avisa(), public.anuncio_olvida(), public.anuncio_gestor_poner(text), public.anuncio_gestor_quitar(uuid),
  public.anuncio_equipo(), public.anuncio_revisar(uuid, boolean, timestamptz, boolean, text), public.gestiona_anuncios();
drop index public.anuncios_created_by;
alter table public.anuncios drop constraint anuncios_created_by_fkey, drop column estado, drop column motivo;
alter table public.banners_video drop column estado, drop column motivo;
drop table public.anuncio_gestores;
delete from public.notices where kind in ('ad_invite', 'ad_rev', 'ad_ok', 'ad_no');
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in (
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r'));
commit;
