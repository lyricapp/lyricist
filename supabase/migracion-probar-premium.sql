-- Lyricist · Probar Premium (solo fundador). NO APLICAR hasta que Ricardo diga «publica».

create function public.probar_premium(p_on boolean) returns text
language plpgsql security definer set search_path to '' as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null or v_uid <> '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then
    raise exception 'no_permitido' using errcode = '42501';
  end if;
  if exists (select 1 from public.entitlements where user_id = v_uid and source <> 'manual') then
    raise exception 'plan_real';
  end if;
  if p_on then
    insert into public.entitlements (user_id, plan, plan_until, source, updated_at)
    values (v_uid, 'premium', null, 'manual', now())
    on conflict (user_id) do update set plan = 'premium', plan_until = null, updated_at = now();
  else
    delete from public.entitlements where user_id = v_uid and source = 'manual';
  end if;
  return public.my_plan();
end $$;
revoke all on function public.probar_premium(boolean) from public, anon, authenticated;
grant execute on function public.probar_premium(boolean) to authenticated;
