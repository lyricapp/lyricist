create or replace function public.pc_puede_voz(p_uid uuid)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$ select public.es_premium(p_uid); $function$;
revoke execute on function public.pc_puede_voz(uuid) from public, anon, authenticated;
