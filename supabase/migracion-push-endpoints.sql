-- Lyricist · Solo direcciones push oficiales (Google, Mozilla, Apple, Microsoft)
-- NO APLICAR hasta que Ricardo diga «publica» y Cloud audite la rama.
-- Mantiene push_subscribe tal cual y solo añade la comprobación de dirección.
-- El grant de user_blocks es para que send-push pueda respetar los bloqueos
-- (arreglo 1): sin él, la consulta de bloqueo fallaría y no se enviaría nada.

create or replace function public.push_subscribe(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path to '' as $function$
begin
  if (select auth.uid()) is null then
    raise exception 'not_authenticated';
  end if;
  if p_endpoint is null or char_length(p_endpoint) not between 10 and 2000
     or p_p256dh is null or char_length(p_p256dh) not between 10 and 500
     or p_auth is null or char_length(p_auth) not between 5 and 200
     or p_endpoint !~ '^https://(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)(:443)?/[!-~]+$' then
    raise exception 'bad_subscription';
  end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values ((select auth.uid()), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set user_id = excluded.user_id,
        p256dh = excluded.p256dh,
        auth = excluded.auth,
        created_at = now();
end;
$function$;
revoke all on function public.push_subscribe(text,text,text) from public, anon;
grant execute on function public.push_subscribe(text,text,text) to authenticated;
grant select on public.user_blocks to service_role;
