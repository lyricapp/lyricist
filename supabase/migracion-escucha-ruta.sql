grant select (id, path, path_beat) on public.private_collab_propuestas to service_role;

grant select (user_id) on public.app_admins to service_role;

grant select (id, path, intentos, created_at) on public.private_collab_borrados to service_role;

grant update (intentos, ultimo_at, ultimo_error) on public.private_collab_borrados to service_role;

grant delete on public.private_collab_borrados to service_role;

alter table public.private_collabs drop constraint private_collabs_mezcla_path_check;

alter table public.private_collabs add constraint private_collabs_mezcla_path_check check ((mezcla_path is null) or (mezcla_path ~ '^[0-9a-f-]{36}/pc-mezcla-[0-9a-f-]{36}-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.mp3$'));

CREATE OR REPLACE FUNCTION public.pc_mezcla_poner(p_id uuid, p_path text, p_size bigint)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.private_collabs%rowtype; objeto record; vieja text;
begin
  if auth.uid() is null or not (public.es_premium(auth.uid()) or public.es_elite(auth.uid())) then
    raise exception 'pc_mezcla_no';
  end if;
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
  if not found then raise exception 'pc_mezcla_no'; end if;
  if not exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.user_id = auth.uid() and m.estado = 'active'
      and (c.owner_id = auth.uid() or exists (
        select 1 from public.private_collab_miembros g
        where g.collab_id = p_id and g.invitado_por = auth.uid()
          and g.estado in ('pending', 'active') and g.user_id <> c.owner_id
      ))
  ) then raise exception 'pc_mezcla_no'; end if;
  if c.mezcla_path is not null and not (c.owner_id = auth.uid() or c.mezcla_by = auth.uid()) then
    raise exception 'pc_mezcla_no';
  end if;
  if p_path is null
     or p_path !~ ('^' || auth.uid()::text || '/pc-mezcla-' || p_id::text || '-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800 then
    raise exception 'pc_mezcla_mal';
  end if;
  if not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path and u.user_id = auth.uid() and u.bytes = p_size
  ) then
    select name, metadata into objeto from storage.objects
     where bucket_id = 'audios' and name = p_path and archived_at is null;
    if not found
       or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
       or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
      raise exception 'pc_mezcla_mal';
    end if;
  end if;
  vieja := c.mezcla_path;
  update public.private_collabs
     set mezcla_path = p_path, mezcla_by = auth.uid(), mezcla_at = now(), mezcla_size = p_size
   where id = p_id;
  if vieja is not null and vieja <> p_path then
    perform public.pc_encolar_borrado(vieja, p_id);
  end if;
  return (select mezcla_at from public.private_collabs where id = p_id);
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_propuesta_poner(p_id uuid, p_path text, p_path_beat text, p_nombre text, p_nota text, p_size bigint, p_duracion numeric, p_origen text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; m record; objeto record; nuevo uuid; salen text[];
  v_nombre text := nullif(btrim(coalesce(p_nombre, '')), '');
  v_nota text := nullif(btrim(coalesce(p_nota, '')), '');
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros
   where collab_id = p_id and user_id = me and estado = 'active';
  if m.id is null then raise exception 'pc_not_party'; end if;
  if coalesce(public.pc_permiso(p_id, me), '') <> 'escribe' then raise exception 'pc_permiso'; end if;
  if c.owner_id <> me and m.acuerdo_at is null then raise exception 'pc_agree_required'; end if;
  if c.owner_id <> me and public.pc_bloqueado_entre(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if p_origen is null or p_origen not in ('pista', 'mezcla') then raise exception 'pc_propuesta_mal'; end if;
  if p_origen = 'mezcla' and not (public.es_premium(me) or public.es_elite(me)) then raise exception 'pc_propuesta_pro'; end if;
  if p_path is null
     or p_path !~ ('^' || me::text || '/pc-prop-' || p_id::text || '-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800
     or (v_nombre is not null and length(v_nombre) > 160)
     or (v_nota is not null and length(v_nota) > 280)
     or (p_duracion is not null and (p_duracion < 0 or p_duracion > 86400)) then
    raise exception 'pc_propuesta_mal';
  end if;
  if p_path_beat is not null and (
    p_origen <> 'mezcla'
    or p_path_beat <> regexp_replace(p_path, '\.mp3$', '-beat.mp3')
  ) then raise exception 'pc_propuesta_mal'; end if;
  if not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path and u.user_id = me and u.bytes = p_size
  ) then
    select name, metadata into objeto from storage.objects
     where bucket_id = 'audios' and name = p_path and archived_at is null;
    if not found
       or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
       or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
      raise exception 'pc_propuesta_mal';
    end if;
  end if;
  if p_path_beat is not null and not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path_beat and u.user_id = me and u.bytes > 0 and u.bytes <= 52428800
  ) and not exists (
    select 1 from storage.objects o
     where o.bucket_id = 'audios' and o.name = p_path_beat and o.archived_at is null
       and coalesce((o.metadata ->> 'size')::bigint, 0) > 0
       and coalesce((o.metadata ->> 'size')::bigint, 0) <= 52428800
       and coalesce(o.metadata ->> 'mimetype', '') in ('audio/mpeg', 'audio/mp3')
  ) then raise exception 'pc_propuesta_mal'; end if;
  insert into public.private_collab_propuestas
    (collab_id, autor, path, path_beat, nombre, nota, size, duracion, origen)
  values (p_id, me, p_path, p_path_beat, v_nombre, v_nota, p_size, p_duracion, p_origen)
  returning id into nuevo;
  with viejas as (
    select id from public.private_collab_propuestas
     where collab_id = p_id
     order by created_at desc, id desc
     offset 3
  ), borradas as (
    delete from public.private_collab_propuestas q
     using viejas v where q.id = v.id
     returning q.path, q.path_beat
  )
  select coalesce(array_agg(x), '{}'::text[]) into salen
    from (select path as x from borradas union all select path_beat from borradas where path_beat is not null) z;
  perform public.pc_encolar_borrado(x, p_id) from unnest(coalesce(salen, '{}'::text[])) x;
  perform public.pc_notify(x.user_id, 'pc_propuesta', me, p_id, c.title)
    from public.private_collab_miembros x
   where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me
     and not exists (select 1 from public.notices n where n.user_id = x.user_id and n.kind = 'pc_propuesta' and n.ref_id = p_id and not coalesce(n.read, false));
  return jsonb_build_object('id', nuevo, 'salen', to_jsonb(coalesce(salen, '{}'::text[])));
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_encolar_borrado(p_path text, p_collab uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v text;
begin
  if p_path is null or p_path !~ '^[0-9a-f-]{36}/pc-[A-Za-z0-9._-]+$' then return; end if;
  foreach v in array array_remove(array[
    p_path,
    case when p_path ~ '/pc-(mezcla|prop)-[0-9a-f-]{36}-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.mp3$'
      then regexp_replace(p_path, '\.mp3$', '-beat.mp3') end,
    case when p_path ~ '/pc-[0-9a-f-]{36}-[0-9]+$' then p_path || '.play.mp3' end
  ], null) loop
    insert into public.private_collab_borrados (path, collab_id)
    values (v, p_collab)
    on conflict (path) do nothing;
  end loop;
end;
$function$;
