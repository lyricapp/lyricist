begin;
create function public.pro_solo_yo() returns void
language plpgsql stable security definer set search_path to '' as $f$
begin
  if auth.uid() is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido' using errcode = '42501'; end if;
end $f$;
revoke execute on function public.pro_solo_yo() from public, anon, authenticated;

create function public.pro_ficha(p_ids uuid[]) returns table (id uuid, nombre text, usuario text, correo text, pro boolean, hasta timestamptz, pago boolean)
language sql stable security definer set search_path to '' as $f$
  select u.id, p.name, p.handle,
    case when p.user_id is null then left(u.email, 2) || '•••@' || split_part(u.email, '@', 2) end,
    coalesce(e.plan = 'premium' and (e.plan_until is null or e.plan_until > now()), false),
    e.plan_until, coalesce(e.source <> 'manual', false)
  from auth.users u left join public.profiles p on p.user_id = u.id left join public.entitlements e on e.user_id = u.id
  where u.id = any(p_ids) order by coalesce(p.name, p.handle, u.email)
$f$;
revoke execute on function public.pro_ficha(uuid[]) from public, anon, authenticated;

create function public.pro_busca(p_q text) returns table (id uuid, nombre text, usuario text, correo text, pro boolean, hasta timestamptz, pago boolean)
language plpgsql stable security definer set search_path to '' as $f$
declare q text := lower(btrim(coalesce(p_q, ''), ' @')); m text; ids uuid[];
begin
  perform public.pro_solo_yo();
  if length(q) < 2 or length(q) > 120 then return; end if;
  if position('@' in q) > 0 then
    select array_agg(u.id) into ids from auth.users u where lower(u.email) = q;
  else
    m := '%' || replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_') || '%';
    select array_agg(s.user_id) into ids from (select p.user_id from public.profiles p
      where lower(p.handle) like m or lower(p.name) like m order by (lower(p.handle) = q) desc, p.handle limit 12) s;
  end if;
  return query select * from public.pro_ficha(ids) f where f.id <> auth.uid();
end $f$;
revoke execute on function public.pro_busca(text) from public, anon;
grant execute on function public.pro_busca(text) to authenticated;

create function public.pro_lista() returns table (id uuid, nombre text, usuario text, correo text, pro boolean, hasta timestamptz, pago boolean)
language plpgsql stable security definer set search_path to '' as $f$
begin
  perform public.pro_solo_yo();
  return query select * from public.pro_ficha(array(select e.user_id from public.entitlements e
    where e.plan = 'premium' and e.source = 'manual' and e.user_id <> auth.uid() and (e.plan_until is null or e.plan_until > now()) limit 200));
end $f$;
revoke execute on function public.pro_lista() from public, anon;
grant execute on function public.pro_lista() to authenticated;

create function public.pro_pon(p_id uuid, p_si boolean, p_dias integer) returns table (id uuid, nombre text, usuario text, correo text, pro boolean, hasta timestamptz, pago boolean)
language plpgsql security definer set search_path to '' as $f$
declare h timestamptz;
begin
  perform public.pro_solo_yo();
  if p_id is null or p_si is null or p_id = auth.uid() or p_dias is not null and p_dias not between 1 and 366 then raise exception 'bad_data' using errcode = '22023'; end if;
  if not exists (select 1 from auth.users u where u.id = p_id) then raise exception 'no_existe' using errcode = 'P0002'; end if;
  perform 1 from public.entitlements e where e.user_id = p_id for update;
  if exists (select 1 from public.entitlements e where e.user_id = p_id and e.source <> 'manual') then raise exception 'plan_real'; end if;
  if p_si then
    h := case when p_dias is not null then now() + make_interval(days => p_dias) end;
    insert into public.entitlements as e (user_id, plan, plan_until, source, updated_at) values (p_id, 'premium', h, 'manual', now())
      on conflict (user_id) do update set plan = 'premium', plan_until = excluded.plan_until, updated_at = now() where e.source = 'manual';
  else
    delete from public.entitlements e where e.user_id = p_id and e.source = 'manual';
  end if;
  return query select * from public.pro_ficha(array[p_id]);
end $f$;
revoke execute on function public.pro_pon(uuid, boolean, integer) from public, anon;
grant execute on function public.pro_pon(uuid, boolean, integer) to authenticated;
commit;
