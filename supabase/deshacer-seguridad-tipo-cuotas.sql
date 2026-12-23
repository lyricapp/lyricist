-- Lyricist · Deshacer la migración de seguridad de tipo y cuotas
-- SOLO si hay que revertir supabase/migracion-seguridad-tipo-cuotas.sql.
-- Antes de ejecutarlo: volver a desplegar las versiones anteriores de
-- beats-r2 y delete-account, porque la beats-r2 nueva depende de
-- reservar_subida y r2_uploads y dejaría de firmar subidas.
-- Esto borra las tablas account_roles y r2_uploads (el tipo vigente en
-- servidor, las esperas de 30 días y la contabilidad de cuota). No borra
-- canciones, audios ni perfiles: profiles.account_type se queda como
-- esté en ese momento y vuelve a poder escribirse directamente.

begin;

drop trigger if exists profiles_guard_trg on public.profiles;
drop policy if exists songs_ocultas_oyente on public.public_songs;
drop policy if exists tope_almacen_insert on storage.objects;

drop function if exists public.hay_espacio();
drop function if exists public.reservar_subida(uuid, text, bigint);
drop function if exists public.uso_almacen(uuid);
drop function if exists public.es_premium(uuid);
drop function if exists public.mi_tipo_cuenta();
drop function if exists public.cambiar_tipo_cuenta(text);
drop function if exists public.profiles_guard();

drop table if exists public.r2_uploads;
drop table if exists public.account_roles;

-- El plan vuelve a como estaba: el usuario puede borrar su fila.
grant delete on public.entitlements to authenticated;
drop policy if exists entitlements_delete_own on public.entitlements;
create policy entitlements_delete_own on public.entitlements
  for delete to authenticated using ((select auth.uid()) = user_id);

commit;
