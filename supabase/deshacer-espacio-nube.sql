-- Vuelve al tope anterior: 500 MB para cuentas gratuitas y sin tope para las demás. No toca ningún archivo.
create or replace function public.tope_almacen(p_uid uuid) returns bigint
 language sql stable security definer set search_path to '' as $f$
  select case when public.es_premium(p_uid) then null else 524288000 end::bigint;
$f$;
