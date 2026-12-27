-- Deshace migracion-perfil-privado.sql. Solo se pierden las fechas de la espera; ningún perfil cambia.
begin;
drop trigger if exists b_visibilidad on public.profiles;
drop trigger if exists pc_perfil_publico on public.private_collabs;
drop policy if exists follows_perfil_publico on public.follows;
drop policy if exists reactions_perfil_publico on public.reactions;
drop function if exists public.perfil_visibilidad_regla(), public.pc_perfil_publico(), public.puede_relacionarse(), public.mi_perfil_publico();
drop table if exists public.perfil_visibilidad;
commit;
notify pgrst,'reload schema';
