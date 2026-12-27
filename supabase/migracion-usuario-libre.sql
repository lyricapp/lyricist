-- Aviso «Libre» / «Ya está en uso» mientras se escribe el usuario.
-- Solo añade una función de lectura: responde sí o no, nunca de quién es.
-- Hace falta porque los perfiles ocultos no se pueden leer, pero su usuario
-- sigue reservado. Solo con sesión iniciada. El propio cuenta como libre.
create or replace function public.usuario_libre(p_handle text)
returns boolean language sql stable security definer set search_path='' as $$
  select case when (select auth.uid()) is null or p_handle is null or p_handle !~ '^[a-z0-9._-]{3,30}$' then null
    else not exists(select 1 from public.profiles p where p.handle=p_handle and p.user_id<>(select auth.uid())) end
$$;
revoke all on function public.usuario_libre(text) from public,anon;
grant execute on function public.usuario_libre(text) to authenticated;
notify pgrst,'reload schema';
