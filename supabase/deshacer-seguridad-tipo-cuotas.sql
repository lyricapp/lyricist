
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

grant delete on public.entitlements to authenticated;
drop policy if exists entitlements_delete_own on public.entitlements;
create policy entitlements_delete_own on public.entitlements
  for delete to authenticated using ((select auth.uid()) = user_id);

commit;
