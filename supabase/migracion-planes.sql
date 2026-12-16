-- Lyricist · base del plan premium (aplicada en Supabase el 2026-12-16 como "planes_base_premium")
-- Sin fila = plan gratuito. Solo el servidor (service_role) puede dar o quitar premium.
create table if not exists public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','premium')),
  plan_until timestamptz,
  source text check (source in ('stripe','google_play','apple','manual')),
  updated_at timestamptz not null default now()
);
alter table public.entitlements enable row level security;
revoke all on public.entitlements from anon, authenticated;
grant select, delete on public.entitlements to authenticated;
grant all on public.entitlements to service_role;
create policy entitlements_read_own on public.entitlements
  for select to authenticated using ((select auth.uid()) = user_id);
create policy entitlements_delete_own on public.entitlements
  for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.my_plan()
returns text language sql stable security invoker set search_path = '' as $$
  select coalesce(
    (select e.plan from public.entitlements e
      where e.user_id = (select auth.uid())
        and e.plan = 'premium'
        and (e.plan_until is null or e.plan_until > now())),
    'free');
$$;
revoke all on function public.my_plan() from public, anon;
grant execute on function public.my_plan() to authenticated;
