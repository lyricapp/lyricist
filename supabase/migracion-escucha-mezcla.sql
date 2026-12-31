alter table public.private_collab_miembros
  add column if not exists escucha_mezcla boolean not null default false;
alter table public.private_collabs
  add column if not exists mezcla_path text,
  add column if not exists mezcla_by uuid,
  add column if not exists mezcla_at timestamptz,
  add column if not exists mezcla_size bigint;

create or replace function public.pc_mezcla_invitante(p_id uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select auth.uid() is not null and exists (
    select 1
    from public.private_collabs c
    join public.private_collab_miembros m
      on m.collab_id = c.id and m.user_id = p_user
    where c.id = p_id
      and c.status = 'active'
      and m.estado in ('pending', 'active')
      and p_user <> c.owner_id
      and (c.owner_id = auth.uid() or m.invitado_por = auth.uid())
      and exists (
        select 1 from public.private_collab_miembros yo
        where yo.collab_id = c.id and yo.user_id = auth.uid() and yo.estado = 'active'
      )
  )
$function$;

create or replace function public.pc_puede_escuchar_mezcla(p_path text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select auth.uid() is not null
    and (public.es_premium(auth.uid()) or public.es_elite(auth.uid()))
    and exists (
      select 1
      from public.private_collabs c
      join public.private_collab_miembros m
        on m.collab_id = c.id and m.user_id = auth.uid()
      where c.mezcla_path = p_path
        and c.status = 'active'
        and m.estado = 'active'
        and m.escucha_mezcla
        and m.acuerdo_at is not null
        and not public.is_blocked_pair(c.owner_id, auth.uid())
        and not public.is_blocked_pair(c.mezcla_by, auth.uid())
    )
$function$;

create or replace function public.pc_mezcla_estado(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  c public.private_collabs%rowtype;
  yo public.private_collab_miembros%rowtype;
  puedo boolean := false;
  invitante boolean := false;
begin
  if auth.uid() is null then
    raise exception 'pc_mezcla_no';
  end if;
  select * into c from public.private_collabs where id = p_id and status = 'active';
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  select * into yo from public.private_collab_miembros
   where collab_id = p_id and user_id = auth.uid() and estado = 'active';
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  puedo := c.mezcla_path is not null and public.pc_puede_escuchar_mezcla(c.mezcla_path);
  invitante := c.owner_id = auth.uid() or exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.invitado_por = auth.uid()
      and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
  );
  return jsonb_build_object(
    'invitante', invitante,
    'dueno', c.owner_id = auth.uid(),
    'hay', c.mezcla_path is not null,
    'at', c.mezcla_at,
    'mia', c.mezcla_by = auth.uid(),
    'puedo', puedo,
    'path', case when puedo then c.mezcla_path else null end,
    'miembros', coalesce((
      select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'escucha', m.escucha_mezcla) order by m.created_at)
      from public.private_collab_miembros m
      where m.collab_id = p_id
        and m.estado in ('pending', 'active')
        and m.user_id is not null
        and m.user_id <> c.owner_id
        and (c.owner_id = auth.uid() or m.invitado_por = auth.uid())
    ), '[]'::jsonb)
  );
end
$function$;

create or replace function public.pc_mezcla_permiso(p_id uuid, p_user uuid, p_si boolean)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if not public.pc_mezcla_invitante(p_id, p_user) then
    raise exception 'pc_mezcla_no';
  end if;
  update public.private_collab_miembros
     set escucha_mezcla = coalesce(p_si, false)
   where collab_id = p_id and user_id = p_user;
  return coalesce(p_si, false);
end
$function$;

create or replace function public.pc_mezcla_poner(p_id uuid, p_path text, p_size bigint)
returns timestamptz
language plpgsql
security definer
set search_path to ''
as $function$
declare
  c public.private_collabs%rowtype;
  objeto record;
begin
  if auth.uid() is null or not (public.es_premium(auth.uid()) or public.es_elite(auth.uid())) then
    raise exception 'pc_mezcla_no';
  end if;
  select * into c from public.private_collabs where id = p_id and status = 'active' for update;
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  if not exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.user_id = auth.uid() and m.estado = 'active'
      and (c.owner_id = auth.uid() or exists (
        select 1 from public.private_collab_miembros g
        where g.collab_id = p_id and g.invitado_por = auth.uid()
          and g.estado in ('pending', 'active') and g.user_id <> c.owner_id
      ))
  ) then
    raise exception 'pc_mezcla_no';
  end if;
  if p_path is null
     or p_path !~ ('^' || auth.uid()::text || '/pc-mezcla-' || p_id::text || '-[0-9]+\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800 then
    raise exception 'pc_mezcla_mal';
  end if;
  select name, metadata into objeto
    from storage.objects
   where bucket_id = 'audios' and name = p_path and archived_at is null;
  if not found
     or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
     or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
    raise exception 'pc_mezcla_mal';
  end if;
  update public.private_collabs
     set mezcla_path = p_path,
         mezcla_by = auth.uid(),
         mezcla_at = now(),
         mezcla_size = p_size
   where id = p_id;
  return (select mezcla_at from public.private_collabs where id = p_id);
end
$function$;

create or replace function public.pc_mezcla_quitar(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare
  c public.private_collabs%rowtype;
  vieja text;
begin
  select * into c from public.private_collabs where id = p_id and status = 'active' for update;
  if not found or c.mezcla_path is null then
    return null;
  end if;
  if auth.uid() is null or not (
    c.owner_id = auth.uid()
    or c.mezcla_by = auth.uid()
    or exists (
      select 1 from public.private_collab_miembros m
      where m.collab_id = p_id and m.invitado_por = auth.uid()
        and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
    )
  ) then
    raise exception 'pc_mezcla_no';
  end if;
  vieja := c.mezcla_path;
  update public.private_collabs
     set mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
   where id = p_id;
  return vieja;
end
$function$;

revoke all on function public.pc_mezcla_invitante(uuid, uuid) from public, anon, authenticated;
revoke all on function public.pc_puede_escuchar_mezcla(text) from public, anon;
grant execute on function public.pc_puede_escuchar_mezcla(text) to authenticated;
revoke all on function public.pc_mezcla_estado(uuid) from public, anon;
grant execute on function public.pc_mezcla_estado(uuid) to authenticated;
revoke all on function public.pc_mezcla_permiso(uuid, uuid, boolean) from public, anon;
grant execute on function public.pc_mezcla_permiso(uuid, uuid, boolean) to authenticated;
revoke all on function public.pc_mezcla_poner(uuid, text, bigint) from public, anon;
grant execute on function public.pc_mezcla_poner(uuid, text, bigint) to authenticated;
revoke all on function public.pc_mezcla_quitar(uuid) from public, anon;
grant execute on function public.pc_mezcla_quitar(uuid) to authenticated;

drop policy if exists audios_pc_mezcla_select on storage.objects;
create policy audios_pc_mezcla_select
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'audios'
    and archived_at is null
    and public.pc_puede_escuchar_mezcla(name)
  );
