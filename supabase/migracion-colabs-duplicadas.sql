create or replace function public.pc_end(p_id uuid)
 returns text
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; solo boolean; gente uuid[]; dup uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me <> c.owner_id and m.estado = 'pending' then perform public.pc_respond(p_id, false); return 'declined'; end if;
  select coalesce(array_agg(user_id order by user_id), '{}'::uuid[]) into gente
    from public.private_collab_miembros
   where collab_id = p_id and letra <> 'o' and estado in ('pending','active');
  if me <> c.owner_id then
    perform public.pc_fuera(p_id, me, 'left');
    perform public.pc_avisa(p_id, 'pc_left', me, c.title);
    solo := not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active'));
    if not solo then return 'left'; end if;
  else
    perform public.pc_avisa(p_id, 'pc_ended', me, c.title);
  end if;
  update public.private_collab_miembros set estado = case estado when 'active' then 'left' else 'removed' end, acuerdo_at = null, acuerdo_version = null, si = null
   where collab_id = p_id and letra <> 'o' and estado in ('pending','active');
  update public.private_collabs x set ocultas = '[]'::jsonb,
         lyrics = x.lyrics || coalesce((select jsonb_agg(o.datos || jsonb_build_object('id', o.hoja, 'de', 'o') order by o.pos)
           from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = c.owner_id), '[]'::jsonb),
         status = 'ended', publish_requested_by = null, track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null, agreement_at = null
   where x.id = p_id;
  delete from public.private_collab_ocultas where collab_id = p_id and autor = c.owner_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite';
  if cardinality(gente) > 0 then
    for dup in
      select d.id from public.private_collabs d
       where d.id <> p_id and d.owner_id = c.owner_id and d.status = 'pending'
         and lower(regexp_replace(btrim(d.title), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(c.title), '\s+', ' ', 'g'))
         and (nullif(d.info->>'origen','') is null or nullif(c.info->>'origen','') is null or d.info->>'origen' = c.info->>'origen')
         and gente = coalesce((select array_agg(user_id order by user_id) from public.private_collab_miembros
                                where collab_id = d.id and letra <> 'o' and estado in ('pending','active')), '{}'::uuid[])
       for update
    loop
      update public.private_collab_miembros set estado = 'removed', acuerdo_at = null, acuerdo_version = null, si = null
       where collab_id = dup and letra <> 'o' and estado in ('pending','active');
      update public.private_collabs set status = 'ended', publish_requested_by = null, track_path = null, track_name = null,
             track_mime = null, track_size = null, track_by = null, agreement_at = null
       where id = dup;
      delete from public.notices where ref_id = dup and kind = 'pc_invite';
    end loop;
  end if;
  return 'ended';
end;
$function$;

do $do$
declare dup uuid;
begin
  for dup in
    select d.id from public.private_collabs d
     where d.status = 'pending'
       and exists (
         select 1 from public.private_collabs e
          where e.id <> d.id and e.owner_id = d.owner_id and e.status = 'ended'
            and d.created_at < e.updated_at
            and lower(regexp_replace(btrim(d.title), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(e.title), '\s+', ' ', 'g'))
            and (nullif(d.info->>'origen','') is null or nullif(e.info->>'origen','') is null or d.info->>'origen' = e.info->>'origen')
            and coalesce((select array_agg(user_id order by user_id) from public.private_collab_miembros
                           where collab_id = d.id and letra <> 'o' and estado in ('pending','active')), '{}'::uuid[])
              = coalesce((select array_agg(user_id order by user_id) from public.private_collab_miembros
                           where collab_id = e.id and letra <> 'o' and estado in ('left','removed','pending','active')), '{}'::uuid[])
            and exists (select 1 from public.private_collab_miembros where collab_id = d.id and letra <> 'o' and estado in ('pending','active'))
       )
     for update
  loop
    update public.private_collab_miembros set estado = 'removed', acuerdo_at = null, acuerdo_version = null, si = null
     where collab_id = dup and letra <> 'o' and estado in ('pending','active');
    update public.private_collabs set status = 'ended', publish_requested_by = null, track_path = null, track_name = null,
           track_mime = null, track_size = null, track_by = null, agreement_at = null
     where id = dup;
    delete from public.notices where ref_id = dup and kind = 'pc_invite';
  end loop;
end;
$do$;
