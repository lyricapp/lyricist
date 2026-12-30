create or replace function public.es_premium(p_uid uuid) returns boolean
 language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.entitlements e where e.user_id = p_uid
    and e.plan = 'premium' and (e.plan_until is null or e.plan_until > now()));
$f$;
create or replace function public.my_plan() returns text
 language sql stable security invoker set search_path to '' as $f$
  select coalesce((select e.plan from public.entitlements e where e.user_id = (select auth.uid())
    and e.plan = 'premium' and (e.plan_until is null or e.plan_until > now())), 'free');
$f$;
drop function if exists public.equipo_mio(), public.equipo_pon(uuid, boolean), public.equipo_de(), public.equipo_sal();
drop table if exists public.equipo_elite;
