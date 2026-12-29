-- Vuelve a cerrar las notas de voz para todo el mundo.
create or replace function public.pc_puede_voz(p_uid uuid)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$ select false; $function$;
revoke execute on function public.pc_puede_voz(uuid) from public, anon, authenticated;
