create or replace function public.pc_puede_escuchar_mezcla_uid(p_uid uuid, p_path text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select p_uid is not null
    and (public.es_premium(p_uid) or public.es_elite(p_uid))
    and exists (
      select 1
      from public.private_collabs c
      join public.private_collab_miembros m
        on m.collab_id = c.id and m.user_id = p_uid
      where (c.mezcla_path = p_path or p_path = regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3'))
        and c.status in ('pending', 'active')
        and m.estado = 'active'
        and (
          (c.status = 'active' and m.escucha_mezcla and m.acuerdo_at is not null)
          or c.owner_id = p_uid
          or exists (
            select 1 from public.private_collab_miembros g
            where g.collab_id = c.id and g.invitado_por = p_uid
              and g.estado in ('pending', 'active') and g.user_id <> c.owner_id
          )
        )
        and (c.owner_id = p_uid or not public.is_blocked_pair(c.owner_id, p_uid))
        and (c.mezcla_by = p_uid or not public.is_blocked_pair(c.mezcla_by, p_uid))
    )
$function$;

create or replace function public.pc_mezcla_estado(p_id uuid)
 returns jsonb
 language plpgsql
 stable security definer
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
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active');
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  select * into yo from public.private_collab_miembros
   where collab_id = p_id and user_id = auth.uid() and estado = 'active';
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  puedo := c.mezcla_path is not null and public.pc_puede_escuchar_mezcla(c.mezcla_path);
  invitante := (c.owner_id = auth.uid() or exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.invitado_por = auth.uid()
      and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
  )) and (
    c.mezcla_path is null
    or c.mezcla_by = auth.uid()
    or (c.mezcla_by is null and c.owner_id = auth.uid())
  );
  return jsonb_build_object(
    'invitante', invitante,
    'status', c.status,
    'dueno', c.owner_id = auth.uid(),
    'hay', c.mezcla_path is not null,
    'at', c.mezcla_at,
    'mia', c.mezcla_by = auth.uid(),
    'puedo', puedo,
    'path', case when puedo then c.mezcla_path else null end,
    'pathBeat', case when puedo and (
      exists (
        select 1 from public.r2_uploads u
         where u.key = 'library/' || regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3')
      ) or exists (
        select 1 from storage.objects o
         where o.bucket_id = 'audios' and o.archived_at is null
           and o.name = regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3')
      )
    ) then regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3') else null end,
    'miembros', coalesce((
      select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'escucha', m.escucha_mezcla, 'estado', m.estado) order by m.created_at)
      from public.private_collab_miembros m
      where invitante
        and m.collab_id = p_id
        and m.estado in ('pending', 'active')
        and m.user_id is not null
        and m.user_id <> c.owner_id
        and (c.owner_id = auth.uid() or c.mezcla_by = auth.uid() or m.invitado_por = auth.uid())
    ), '[]'::jsonb)
  );
end
$function$;

create or replace function public.pc_mezcla_poner(p_id uuid, p_path text, p_size bigint)
 returns timestamp with time zone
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
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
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
  if c.mezcla_path is not null and not (
    c.mezcla_by = auth.uid()
    or (c.mezcla_by is null and c.owner_id = auth.uid())
  ) then
    raise exception 'pc_mezcla_no';
  end if;
  if p_path is null
     or p_path !~ ('^' || auth.uid()::text || '/pc-mezcla-' || p_id::text || '-[0-9]+\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800 then
    raise exception 'pc_mezcla_mal';
  end if;
  if not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path
       and u.user_id = auth.uid()
       and u.bytes = p_size
  ) then
    select name, metadata into objeto
      from storage.objects
     where bucket_id = 'audios' and name = p_path and archived_at is null;
    if not found
       or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
       or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
      raise exception 'pc_mezcla_mal';
    end if;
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

revoke all on function public.pc_puede_escuchar_mezcla_uid(uuid, text) from public, anon, authenticated;
grant execute on function public.pc_puede_escuchar_mezcla_uid(uuid, text) to service_role;
revoke all on function public.pc_mezcla_estado(uuid) from public, anon;
grant execute on function public.pc_mezcla_estado(uuid) to authenticated;
revoke all on function public.pc_mezcla_poner(uuid, text, bigint) from public, anon;
grant execute on function public.pc_mezcla_poner(uuid, text, bigint) to authenticated;
