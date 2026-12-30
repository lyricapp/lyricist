begin;
do $c$ declare d text := (select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.notices'::regclass and conname='notices_kind_check'); begin
  if d is null or position('''idioma_si''::text' in d) = 0 then raise exception 'falta notices_kind_check'; end if;
  if position('''pro_si''' in d) = 0 then
    execute 'alter table public.notices drop constraint notices_kind_check';
    execute 'alter table public.notices add constraint notices_kind_check ' || replace(d, '''idioma_si''::text', '''idioma_si''::text, ''pro_si''::text');
  end if;
end $c$;

create or replace function public.pro_pon(p_id uuid, p_si boolean, p_dias integer) returns table (id uuid, nombre text, usuario text, correo text, pro boolean, hasta timestamptz, pago boolean)
language plpgsql security definer set search_path to '' as $f$
declare h timestamptz; ya boolean;
begin
  perform public.pro_solo_yo();
  if p_id is null or p_si is null or p_id = auth.uid() or p_dias is not null and p_dias not between 1 and 366 then raise exception 'bad_data' using errcode = '22023'; end if;
  if not exists (select 1 from auth.users u where u.id = p_id) then raise exception 'no_existe' using errcode = 'P0002'; end if;
  perform 1 from public.entitlements e where e.user_id = p_id for update;
  if exists (select 1 from public.entitlements e where e.user_id = p_id and e.source <> 'manual') then raise exception 'plan_real'; end if;
  if p_si then
    ya := exists (select 1 from public.entitlements e where e.user_id = p_id and e.plan = 'premium' and (e.plan_until is null or e.plan_until > now()));
    h := case when p_dias is not null then now() + make_interval(days => p_dias) end;
    insert into public.entitlements as e (user_id, plan, plan_until, source, updated_at) values (p_id, 'premium', h, 'manual', now())
      on conflict (user_id) do update set plan = 'premium', plan_until = excluded.plan_until, updated_at = now() where e.source = 'manual';
    if not ya then
      delete from public.notices n where n.user_id = p_id and n.kind = 'pro_si';
      insert into public.notices (user_id, kind, from_user, from_name) values (p_id, 'pro_si', auth.uid(), 'Lyricist');
    end if;
  else
    delete from public.entitlements e where e.user_id = p_id and e.source = 'manual';
    delete from public.notices n where n.user_id = p_id and n.kind = 'pro_si';
  end if;
  return query select * from public.pro_ficha(array[p_id]);
end $f$;
revoke execute on function public.pro_pon(uuid, boolean, integer) from public, anon;
grant execute on function public.pro_pon(uuid, boolean, integer) to authenticated;

insert into public.notices (user_id, kind, from_user, from_name)
  select e.user_id, 'pro_si', '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid, 'Lyricist' from public.entitlements e
  where e.plan = 'premium' and e.source = 'manual' and (e.plan_until is null or e.plan_until > now())
    and e.user_id <> '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid
    and not exists (select 1 from public.notices n where n.user_id = e.user_id and n.kind = 'pro_si');
commit;
