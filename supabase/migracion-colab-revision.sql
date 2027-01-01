CREATE OR REPLACE FUNCTION public.pc_respond(p_id uuid, p_accept boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; m record; k text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me;
  if m.id is null then raise exception 'pc_not_guest'; end if;
  if m.estado <> 'pending' or c.status not in ('pending','active') then raise exception 'pc_not_pending'; end if;
  if p_accept then
    if c.track_path is not null and m.acuerdo_at is null then raise exception 'pc_agree_required'; end if;
    if not public.pc_is_artist(c.owner_id) then raise exception 'pc_listener'; end if;
    if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
    if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collab_miembros set estado = 'active' where id = m.id;
    if public.pc_autor(p_id, m.letra) then
      perform public.pc_sin_propuesta(p_id);
      update public.private_collabs set status = 'active', reparto_at = null where id = p_id;
    else update public.private_collabs set status = 'active', updated_at = now() where id = p_id; end if;
    k := 'pc_accept';
  else
    update public.private_collab_miembros set estado = 'declined', acuerdo_at = null, acuerdo_version = null, escucha_mezcla = false, created_at = now() where id = m.id;
    if c.status = 'pending' and not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active')) then
      update public.private_collabs set status = 'declined' where id = p_id;
    else update public.private_collabs set updated_at = now() where id = p_id; end if;
    k := 'pc_decline';
  end if;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = me;
  perform public.pc_notify(u, k, me, p_id, c.title) from (select distinct u from unnest(array[c.owner_id, m.invitado_por]) u) z where u is not null;
  return case when p_accept then 'active' else 'declined' end;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_fuera(p_id uuid, p_uid uuid, p_estado text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a boolean := exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.user_id = p_uid and m.estado = 'active' and public.pc_autor(p_id, m.letra));
begin
  update public.private_collab_miembros set estado = p_estado, acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = false
   where collab_id = p_id and user_id = p_uid;
  delete from public.private_collab_comentarios m using public.private_collab_ocultas o
   where m.collab_id = p_id and o.collab_id = p_id and o.hoja = m.hoja and o.autor = p_uid;
  update public.private_collabs c set ocultas = coalesce((select jsonb_agg(x) from jsonb_array_elements(c.ocultas) x
     where not exists (select 1 from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = p_uid and o.hoja = x->>'id')), '[]'::jsonb)
   where c.id = p_id;
  update public.private_collabs set mezcla_by = owner_id where id = p_id and mezcla_by = p_uid and owner_id <> p_uid;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_uid;
  delete from public.private_collab_partes r using public.private_collab_miembros m
   where r.collab_id = p_id and m.collab_id = p_id and m.user_id = p_uid and r.letra = m.letra and (p_estado = 'removed' or r.si is not true);
  if found then update public.private_collabs set reparto_at = null where id = p_id; end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_quitar(p_id uuid, p_user uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; m record; hj record; v record; nv int := 0; nueva jsonb := '[]'::jsonb;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_user and letra <> 'o' and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_party'; end if;
  if me <> c.owner_id and not (m.estado = 'pending' and m.invitado_por = me) then raise exception 'pc_not_owner'; end if;
  if m.estado = 'pending' then
    update public.private_collab_miembros set estado = 'left', acuerdo_at = null, acuerdo_version = null, escucha_mezcla = false where id = m.id;
    delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_user;
    update public.private_collabs set updated_at = now() where id = p_id;
  else
    for hj in select e.h, e.i from jsonb_array_elements(c.lyrics) with ordinality e(h, i) order by e.i loop
      select * into v from public.pc_sin_letra(hj.h, m.letra);
      nv := nv + v.n;
      if v.n > 0 then
        insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
          values (p_id, gen_random_uuid()::text, p_user, c.title, hj.i::int, (hj.h - 'au' - 'fmt' - 'de') || jsonb_build_object('text', v.quitado, 'fmt', null));
      end if;
      if not (coalesce(hj.h->>'de', 'o') = m.letra and btrim(coalesce(v.hoja->>'text', ''), E' \n') = '') then nueva := nueva || jsonb_build_array(v.hoja); end if;
    end loop;
    if jsonb_array_length(nueva) = 0 then nueva := jsonb_build_array((c.lyrics->0 - 'fmt') || '{"text":"","au":"-"}'::jsonb); end if;
    for hj in select * from public.private_collab_ocultas where collab_id = p_id and autor <> p_user loop
      select * into v from public.pc_sin_letra(hj.datos, m.letra);
      if v.n > 0 then
        nv := nv + v.n;
        update public.private_collab_ocultas set datos = v.hoja where collab_id = p_id and hoja = hj.hoja;
        insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
          values (p_id, gen_random_uuid()::text, p_user, c.title, 1000 + hj.pos, (hj.datos - 'au' - 'fmt' - 'de') || jsonb_build_object('text', v.quitado, 'fmt', null));
      end if;
    end loop;
    delete from public.private_collab_voces z using public.private_collab_comentarios k where z.comentario_id = k.id and k.collab_id = p_id and k.autor = p_user;
    update public.private_collab_comentarios k set borrado = true, texto = '', voz_seg = null, onda = null where k.collab_id = p_id and k.autor = p_user and not k.borrado
       and exists (select 1 from public.private_collab_comentarios h where h.padre = k.id and h.autor is distinct from p_user);
    delete from public.private_collab_comentarios k where k.collab_id = p_id and k.autor = p_user and not k.borrado;
    if c.published_song_id is not null then
      delete from public.public_songs where id = c.published_song_id and (coauthor_id is not null or coautores is not null);
    end if;
    update public.private_collabs set lyrics = nueva, comentarios_at = clock_timestamp(),
           published_song_id = null, published_at = null,
           track_path = case when track_by = p_user then null else track_path end, track_name = case when track_by = p_user then null else track_name end,
           track_mime = case when track_by = p_user then null else track_mime end, track_size = case when track_by = p_user then null else track_size end,
           track_by = case when track_by = p_user then null else track_by end where id = p_id;
    perform public.pc_fuera(p_id, p_user, 'removed');
    update public.private_collab_miembros set versos = nv where id = m.id;
    perform public.pc_notify(p_user, 'pc_removed', me, p_id, c.title);
  end if;
  if not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active')) then
    if me = c.owner_id then perform public.pc_end(p_id);
    else update public.private_collabs set status = 'ended' where id = p_id; end if;
  end if;
  return 'removed';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_end(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  update public.private_collab_miembros set estado = case estado when 'active' then 'left' else 'removed' end, acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = false
   where collab_id = p_id and letra <> 'o' and estado in ('pending','active');
  update public.private_collabs x set ocultas = '[]'::jsonb,
         lyrics = x.lyrics || coalesce((select jsonb_agg(o.datos || jsonb_build_object('id', o.hoja, 'de', 'o') order by o.pos)
           from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = c.owner_id), '[]'::jsonb),
         status = 'ended', publish_requested_by = null, track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null, agreement_at = null,
         mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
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
      update public.private_collab_miembros set estado = 'removed', acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = false
       where collab_id = dup and letra <> 'o' and estado in ('pending','active');
      update public.private_collabs set status = 'ended', publish_requested_by = null, track_path = null, track_name = null,
             track_mime = null, track_size = null, track_by = null, agreement_at = null,
             mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
       where id = dup;
      delete from public.notices where ref_id = dup and kind = 'pc_invite';
    end loop;
  end if;
  return 'ended';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_sumar(p_id uuid, p_guest uuid, p_permiso text DEFAULT 'escribe'::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; g record; m record; l text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  if p_permiso is null or p_permiso not in ('lee','comenta','escribe') then raise exception 'pc_permiso_mal'; end if;
  if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
  if p_guest is null or p_guest = me or p_guest = c.owner_id then raise exception 'pc_bad_guest'; end if;
  select user_id, is_public, account_type into g from public.profiles where user_id = p_guest;
  if not found or not g.is_public then raise exception 'pc_bad_guest'; end if;
  if g.account_type = 'listener' and p_permiso = 'escribe' then raise exception 'pc_listener'; end if;
  if public.pc_bloqueo(p_id, p_guest) then raise exception 'pc_blocked'; end if;
  perform pg_advisory_xact_lock(hashtextextended('pc-invita:' || c.owner_id::text || ':' || p_guest::text, 0));
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_guest;
  if found and m.estado = 'pending' and (me = c.owner_id or m.invitado_por = me) then
    perform public.pc_notify(p_guest, 'pc_invite', me, p_id, c.title);
    return 'invited';
  end if;
  if found and m.estado in ('pending','active') then raise exception 'pc_dup'; end if;
  if exists (
    select 1 from public.private_collabs c2
    join public.private_collab_miembros m2 on m2.collab_id = c2.id
    where c2.id <> p_id and c2.status in ('pending','active') and m2.user_id = p_guest and m2.estado in ('pending','active')
      and (c2.owner_id = c.owner_id or m2.invitado_por = me)
      and case
        when nullif(c.info->>'origen','') is not null and nullif(c2.info->>'origen','') is not null
          then c2.info->>'origen' = c.info->>'origen'
        else lower(regexp_replace(btrim(c2.title), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(c.title), '\s+', ' ', 'g'))
      end
  ) then raise exception 'pc_dup'; end if;
  if found and m.estado = 'removed' and me <> c.owner_id then raise exception 'pc_bad_guest'; end if;
  if (select count(*) from public.private_collab_miembros x where x.collab_id = p_id and x.estado in ('pending','active')) >= 20 then raise exception 'pc_lleno'; end if;
  if (select count(*) from public.private_collab_miembros x where x.invitado_por = me and x.estado = 'pending') >= 40 then raise exception 'pc_too_many'; end if;
  if m.id is not null and exists (select 1 from public.private_collab_miembros x where x.id = m.id and x.estado = 'declined' and x.created_at > now() - interval '1 day') then
    raise exception 'pc_dijo_no';
  end if;
  if m.id is not null then
    update public.private_collab_miembros set estado = 'pending', permiso = p_permiso, invitado_por = me, acuerdo_at = null, acuerdo_version = null, si = null, versos = null, escucha_mezcla = false, created_at = now() where id = m.id;
  else
    select x.l into l from regexp_split_to_table('ogabcdefhijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', '') with ordinality x(l, n)
     where not exists (select 1 from public.private_collab_miembros y where y.collab_id = p_id and y.letra = x.l) order by x.n limit 1;
    if l is null then raise exception 'pc_lleno'; end if;
    insert into public.private_collab_miembros (collab_id, user_id, letra, invitado_por, permiso) values (p_id, p_guest, l, me, p_permiso);
  end if;
  update public.private_collabs set guest_id = coalesce(guest_id, p_guest) where id = p_id;
  delete from public.notices where user_id = p_guest and kind = 'pc_invite' and ref_id = p_id;
  perform public.pc_notify(p_guest, 'pc_invite', me, p_id, c.title);
  return 'invited';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_notify(p_to uuid, p_kind text, p_from uuid, p_collab uuid, p_title text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me record;
begin
  if p_to is null or p_from is null or p_to = p_from then return; end if;
  if public.pc_bloqueado_entre(p_to, p_from) then return; end if;
  select name, handle into me from public.profiles where user_id = p_from;
  if p_kind in ('pc_invite','pc_call','ll_call','ev_invite','ev_stats','duel','mentor') and p_collab is not null then
    insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
    values (p_to, p_kind, p_from, left(me.name, 60), left(me.handle, 30),
            left(coalesce(p_title, ''), 120), p_collab)
    on conflict (user_id, kind, from_user, ref_id)
      where kind in ('pc_invite','pc_call','ll_call','ev_invite','ev_stats','duel','mentor')
        and from_user is not null and ref_id is not null
    do update set read = false, archived = false, created_at = now(), ref = excluded.ref,
                  from_name = excluded.from_name, from_handle = excluded.from_handle;
    return;
  end if;
  insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
  values (p_to, p_kind, p_from, left(me.name, 60), left(me.handle, 30),
          left(coalesce(p_title, ''), 120), p_collab);
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_mezcla_quitar(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  c public.private_collabs%rowtype;
  vieja text;
begin
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
  if not found or c.mezcla_path is null then
    return null;
  end if;
  if auth.uid() is null or not (
    c.mezcla_by = auth.uid()
    or (c.mezcla_by is null and c.owner_id = auth.uid())
  ) then
    raise exception 'pc_mezcla_no';
  end if;
  vieja := c.mezcla_path;
  update public.private_collabs
     set mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
   where id = p_id;
  update public.private_collab_miembros set escucha_mezcla = false where collab_id = p_id;
  return vieja;
end
$function$;

delete from public.notices n where n.kind = 'pc_invite'
  and not exists (select 1 from public.private_collab_miembros m
                   where m.collab_id = n.ref_id and m.user_id = n.user_id and m.estado = 'pending');
update public.notices n set read = false, archived = false
 where n.kind = 'pc_invite'
   and exists (select 1 from public.private_collab_miembros m
                where m.collab_id = n.ref_id and m.user_id = n.user_id and m.estado = 'pending')
   and (coalesce(n.read, false) or coalesce(n.archived, false));
revoke update on public.notices from authenticated;
grant update (read, archived) on public.notices to authenticated;
