create or replace function public.usuario_libre(p_handle text)
returns boolean language sql stable security definer set search_path='' as $$
  select case when (select auth.uid()) is null or p_handle is null or p_handle !~ '^[a-z0-9._-]{3,30}$' then null
    else not exists(select 1 from public.profiles p where p.handle=p_handle and p.user_id<>(select auth.uid())) end
$$;
revoke all on function public.usuario_libre(text) from public,anon;
grant execute on function public.usuario_libre(text) to authenticated;
notify pgrst,'reload schema';
