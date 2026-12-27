-- Regla de perfil privado y público. Aplicar DESPUÉS de migracion-servidor-manda.sql.
-- 1) Pasar a privado (u ocultar borrando el perfil público) es inmediato, siempre. Volver a público exige 7 días.
-- 2) Quien es artista y tiene el perfil en privado no puede seguir, reaccionar ni empezar o aceptar una colaboración privada nueva.
--    Los oyentes sí siguen y reaccionan sin perfil público (cambiar de tipo de cuenta ya exige 30 días).
--    Apuntarse a colaboraciones, opinar, retar y participar en cadenas o retos ya lo exigía. Lo empezado se conserva.
-- No cambia el estado de nadie: quien es público sigue público y quien es privado puede publicarse hoy por primera vez.
begin;
set local lock_timeout='5s';
create table public.perfil_visibilidad (
  user_id uuid primary key references auth.users(id) on delete cascade,
  privado_at timestamptz not null default now()
);
alter table public.perfil_visibilidad enable row level security;
revoke all on public.perfil_visibilidad from public, anon, authenticated;
grant select on public.perfil_visibilidad to authenticated;
create policy perfil_visibilidad_own on public.perfil_visibilidad for select to authenticated using ((select auth.uid()) = user_id);

create function public.perfil_visibilidad_regla() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Panel de Supabase y service_role (borrado de cuenta): sin regla
  if coalesce((select auth.role()), '') not in ('anon','authenticated') then
    if tg_op = 'DELETE' then return old; end if; return new; end if;
  if tg_op = 'DELETE' then
    if old.is_public then
      insert into public.perfil_visibilidad (user_id) values (old.user_id) on conflict (user_id) do update set privado_at = now();
    end if;
    return old;
  end if;
  if tg_op = 'UPDATE' then
    if old.is_public and not new.is_public then
      insert into public.perfil_visibilidad (user_id) values (old.user_id) on conflict (user_id) do update set privado_at = now();
    end if;
    if old.is_public or not new.is_public then return new; end if;
  else
    -- un «guardar» sobre un perfil que ya existe pasa primero por aquí: lo decide la parte de UPDATE
    if not new.is_public or exists (select 1 from public.profiles p where p.user_id = new.user_id) then return new; end if;
  end if;
  if exists (select 1 from public.perfil_visibilidad v where v.user_id = new.user_id and v.privado_at > now() - interval '7 days') then
    raise exception 'espera_perfil' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger b_visibilidad before insert or update or delete on public.profiles for each row execute function public.perfil_visibilidad_regla();

create function public.mi_perfil_publico() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.is_public) $$;
create function public.puede_relacionarse() returns boolean language sql stable security definer set search_path = '' as $$
  select public.mi_perfil_publico() or exists (select 1 from public.account_roles r where r.user_id = (select auth.uid()) and r.account_type = 'listener') $$;
create policy follows_perfil_publico on public.follows as restrictive for insert to authenticated with check (public.puede_relacionarse());
create policy reactions_perfil_publico on public.reactions as restrictive for insert to authenticated with check (public.puede_relacionarse());

create function public.pc_perfil_publico() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((select auth.role()), '') not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' or (old.status = 'pending' and new.status = 'active') then
    if not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
  end if;
  return new;
end $$;
create trigger pc_perfil_publico before insert or update of status on public.private_collabs for each row execute function public.pc_perfil_publico();

revoke all on function public.perfil_visibilidad_regla(), public.mi_perfil_publico(), public.puede_relacionarse(), public.pc_perfil_publico() from public, anon, authenticated;
grant execute on function public.puede_relacionarse() to authenticated;
commit;
notify pgrst,'reload schema';
