-- Deshace migracion-colabs-grupo.sql: vuelve a colaboraciones de dos. ATENCIÓN: las canciones con tres o más artistas se quedan
-- solo con quien las creó y la primera persona invitada, y las hojas que estuvieran ocultas vuelven a la letra solo si son de quien la creó.
-- Las funciones son las que había en producción el 28 de diciembre de 2026.
update public.private_collabs c set lyrics=c.lyrics||(select jsonb_agg(o.datos) from public.private_collab_ocultas o where o.collab_id=c.id and o.autor=c.owner_id)
 where exists (select 1 from public.private_collab_ocultas o where o.collab_id=c.id and o.autor=c.owner_id);
drop trigger pc_hojas on public.private_collabs;
drop trigger pc_pista_nueva on public.private_collabs;
drop policy pc_select_miembro on public.private_collabs;
drop policy pc_update_miembro on public.private_collabs;
drop policy pcc_leer on public.private_collab_comentarios;
update public.private_collabs c set agreement_at=m.acuerdo_at,agreement_version=m.acuerdo_version from public.private_collab_miembros m where m.collab_id=c.id and m.user_id=c.guest_id;
-- si la primera persona invitada ya no está, entra la siguiente que siga activa
update public.private_collabs c set guest_id=(select m.user_id from public.private_collab_miembros m where m.collab_id=c.id and m.letra<>'o' and m.estado='active' and m.user_id is not null order by m.created_at limit 1)
 where c.status='active' and not exists (select 1 from public.private_collab_miembros m where m.collab_id=c.id and m.user_id=c.guest_id and m.estado='active');
update public.private_collabs set publish_requested_by=null where publish_requested_by is not null and publish_requested_by<>owner_id and publish_requested_by is distinct from guest_id;
drop policy pco_cambiar on public.private_collab_ocultas;
drop policy pcm_leer on public.private_collab_miembros;
drop table public.private_collab_ocultas;
drop table public.private_collab_miembros;
drop function public.pc_approve_publish(uuid,text);
drop function public.pc_my_invites();
drop function public.pc_soy(uuid);
drop function public.pc_ve_hoja(uuid,text);
drop function public.pc_bloqueo(uuid,uuid);
drop function public.pc_hora();
drop function public.pc_hojas();
drop function public.pc_avisa(uuid,text,uuid,text);
drop function public.pc_sin_propuesta(uuid);
drop function public.pc_fuera(uuid,uuid,text);
drop function public.pc_sumar(uuid,uuid);
drop function public.pc_invitar(uuid[],text,jsonb,jsonb,text);
drop function public.pc_quitar(uuid,uuid);
drop function public.pc_hoja_ver(uuid,text,boolean);
drop function public.pc_hoja_quitar(uuid,text);
drop function public.pc_pista_nueva();
drop table public.private_collab_partes;
drop function public.pc_ve_parte(uuid,text,boolean);
drop function public.pc_reparto_mira(uuid);
drop function public.pc_sin_letra(jsonb,text);
drop function public.pc_reparto(uuid,jsonb);
drop function public.pc_reparto_si(uuid,integer,boolean);
drop function public.pc_hoja_poner(uuid,text,jsonb,integer);
alter table public.private_collabs drop column ocultas, drop column huella, drop column reparto_at;
alter table public.private_collabs add constraint private_collabs_check1 check (publish_requested_by is null or publish_requested_by=owner_id or publish_requested_by=guest_id);
create policy pc_select_guest on public.private_collabs for select to authenticated using (guest_id=(select auth.uid()) and status='active' and not public.is_blocked_pair(owner_id,guest_id));
create policy pc_update_guest on public.private_collabs for update to authenticated using (guest_id=(select auth.uid()) and status='active' and not public.is_blocked_pair(owner_id,guest_id)) with check (guest_id=(select auth.uid()));
create policy pcc_leer on public.private_collab_comentarios for select to authenticated using (exists (select 1 from public.private_collabs c where c.id=collab_id));
drop policy pc_coautores_insert_guard on public.public_songs;
drop policy pc_coautores_update_guard on public.public_songs;
drop policy pc_coautores_delete_guard on public.public_songs;
drop policy pc_coautores_read on public.public_songs;
alter table public.public_songs drop column coautores;
CREATE OR REPLACE FUNCTION public.pc_agree(p_id uuid)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.guest_id is distinct from me then raise exception 'pc_not_guest'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if public.is_blocked_pair(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if c.agreement_at is null then
    update public.private_collabs
       set agreement_at = now(), agreement_version = 1
     where id = p_id
     returning agreement_at into c.agreement_at;
  end if;
  return c.agreement_at;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_approve_publish(p_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; g record; lyr text; sid uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if c.publish_requested_by is null or c.publish_requested_by = me then
    raise exception 'pc_no_request';
  end if;
  if not public.pc_is_artist(c.owner_id) or not public.pc_is_artist(c.guest_id) then
    raise exception 'pc_listener';
  end if;
  if public.is_blocked_pair(c.owner_id, c.guest_id) then raise exception 'pc_blocked'; end if;
  select string_agg(btrim(s->>'text'), E'\n\n' order by ord) into lyr
    from jsonb_array_elements(c.lyrics) with ordinality as e(s, ord)
   where coalesce(s->>'type', 'lyric') <> 'score' and btrim(coalesce(s->>'text', '')) <> '';
  if lyr is null then raise exception 'pc_no_lyrics'; end if;
  select name, handle into g from public.profiles where user_id = c.guest_id;
  insert into public.public_songs
    (user_id, song_id, title, lyrics, genre, bpm, music_key, coauthor_id, coauthor_handle, coauthor_name, updated_at)
  values
    (c.owner_id, 'pc:' || c.id::text, left(coalesce(c.title, ''), 120), left(lyr, 20000),
     left(coalesce(c.info->>'genre', ''), 40), null,
     nullif(left(coalesce(c.info->>'key', ''), 12), ''),
     c.guest_id, left(g.handle, 30), left(g.name, 60), now())
  on conflict (user_id, song_id) do update
    set title = excluded.title, lyrics = excluded.lyrics, genre = excluded.genre,
        music_key = excluded.music_key, coauthor_id = excluded.coauthor_id,
        coauthor_handle = excluded.coauthor_handle, coauthor_name = excluded.coauthor_name,
        updated_at = now()
  returning id into sid;
  update public.private_collabs
     set published_song_id = sid, published_at = now(), publish_requested_by = null
   where id = p_id;
  perform public.pc_notify(c.publish_requested_by, 'pc_published', me, p_id, c.title);
  return sid;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_can_read_track(p_path text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.private_collabs c
    where c.track_path = p_path
      and (
        c.owner_id = auth.uid()
        or (
          c.guest_id = auth.uid()
          and c.status in ('pending','active')
          and c.agreement_at is not null
          and not public.is_blocked_pair(c.owner_id, c.guest_id)
        )
      )
  );
$function$;
CREATE OR REPLACE FUNCTION public.pc_clear_track(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; prev text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  prev := c.track_path;
  update public.private_collabs
     set track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null
   where id = p_id;
  return prev;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_com_resolver(p_com uuid, p_si boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); v uuid;
begin
  select c.id into v from public.private_collab_comentarios m join public.private_collabs c on c.id = m.collab_id
   where m.id = p_com and m.padre is null and c.status = 'active' and me in (c.owner_id, c.guest_id)
     and not public.is_blocked_pair(c.owner_id, c.guest_id);
  if me is null or v is null then raise exception 'pc_com_gone'; end if;
  update public.private_collab_comentarios
     set resuelto_at = case when p_si then now() end, resuelto_por = case when p_si then me end where id = p_com;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = v;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_comentar(p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text, p_padre uuid DEFAULT NULL::uuid, p_voz text DEFAULT NULL::text, p_seg numeric DEFAULT NULL::numeric, p_onda text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; r record; otro uuid; nuevo uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or (me <> c.owner_id and me is distinct from c.guest_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if public.is_blocked_pair(c.owner_id, c.guest_id) then raise exception 'pc_blocked'; end if;
  if p_voz is not null and not public.pc_puede_voz(me) then raise exception 'pc_voz_pro'; end if;
  if p_padre is not null then
    select * into r from public.private_collab_comentarios where id = p_padre and collab_id = p_id and padre is null;
    if not found then raise exception 'pc_com_gone'; end if;
    p_hoja := r.hoja; p_linea := r.linea; p_verso := r.verso;
  end if;
  if (select count(*) from public.private_collab_comentarios m where m.autor = me and m.created_at > now() - interval '10 minutes') >= 40
     or (select count(*) from public.private_collab_comentarios m where m.collab_id = p_id) >= 600 then
    raise exception 'pc_com_many';
  end if;
  if p_voz is not null and (select count(*) from public.private_collab_comentarios m
                            where m.collab_id = p_id and m.voz_seg is not null and not m.borrado) >= 40 then
    raise exception 'pc_voz_many';
  end if;
  insert into public.private_collab_comentarios (collab_id, padre, autor, hoja, linea, verso, texto, voz_seg, onda)
  values (p_id, p_padre, me, p_hoja, p_linea, left(p_verso, 300), btrim(coalesce(p_texto, '')),
          case when p_voz is not null then coalesce(p_seg, 1) end, case when p_voz is not null then p_onda end)
  returning id into nuevo;
  if p_voz is not null then insert into public.private_collab_voces values (nuevo, p_voz); end if;
  if p_padre is not null then
    update public.private_collab_comentarios set resuelto_at = null, resuelto_por = null where id = p_padre and resuelto_at is not null;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  otro := case when me = c.owner_id then c.guest_id else c.owner_id end;
  if not exists (select 1 from public.notices n where n.user_id = otro and n.kind = 'pc_comment' and n.ref_id = p_id and not coalesce(n.read, false)) then
    perform public.pc_notify(otro, 'pc_comment', me, p_id, c.title);
  end if;
  return nuevo;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_end(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; other uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if c.status = 'pending' and me = c.guest_id then
    update public.private_collabs
       set status = 'declined', track_path = null, track_name = null,
           track_mime = null, track_size = null, track_by = null,
           agreement_at = null
     where id = p_id;
    delete from public.notices where ref_id = p_id and kind = 'pc_invite';
    perform public.pc_notify(c.owner_id, 'pc_decline', me, p_id, c.title);
    return 'declined';
  end if;
  update public.private_collabs
     set status = 'ended', publish_requested_by = null,
         track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null, agreement_at = null
   where id = p_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite';
  other := case when me = c.owner_id then c.guest_id else c.owner_id end;
  perform public.pc_notify(other, 'pc_ended', me, p_id, c.title);
  return 'ended';
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_invite(p_guest uuid, p_title text, p_lyrics jsonb, p_info jsonb, p_color text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); g record; nid uuid; npend int; ndup int;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if p_guest is null or p_guest = me then raise exception 'pc_bad_guest'; end if;
  if octet_length(coalesce(p_lyrics, '[]'::jsonb)::text) > 200000
     or octet_length(coalesce(p_info, '{}'::jsonb)::text) > 20000 then
    raise exception 'pc_too_big';
  end if;
  select user_id, is_public, account_type into g from public.profiles where user_id = p_guest;
  if not found or not g.is_public then raise exception 'pc_bad_guest'; end if;
  if g.account_type = 'listener' then raise exception 'pc_listener'; end if;
  if public.is_blocked_pair(me, p_guest) then raise exception 'pc_blocked'; end if;
  select count(*) into ndup from public.private_collabs
   where owner_id = me and guest_id = p_guest and status in ('pending', 'active');
  if ndup > 0 then raise exception 'pc_dup'; end if;
  select count(*) into npend from public.private_collabs
   where owner_id = me and status = 'pending';
  if npend >= 20 then raise exception 'pc_too_many'; end if;
  insert into public.private_collabs (owner_id, guest_id, title, lyrics, info, color, last_editor)
  values (me, p_guest, left(coalesce(p_title, ''), 120),
          coalesce(p_lyrics, '[]'::jsonb), coalesce(p_info, '{}'::jsonb),
          case when p_color ~ '^#[0-9a-fA-F]{6}$' then p_color else null end, me)
  returning id into nid;
  perform public.pc_notify(p_guest, 'pc_invite', me, nid, p_title);
  return nid;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_my_invites()
 RETURNS TABLE(id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamp with time zone, track_path text, track_name text, track_mime text, agreement_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select c.id, c.owner_id, p.name, p.handle, p.photo, c.title, c.created_at,
         c.track_path, c.track_name, c.track_mime, c.agreement_at
  from public.private_collabs c
  join public.profiles p on p.user_id = c.owner_id
  where c.guest_id = auth.uid() and c.status = 'pending'
    and not public.is_blocked_pair(c.owner_id, c.guest_id)
  order by c.created_at desc;
$function$;
CREATE OR REPLACE FUNCTION public.pc_propose_publish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; other uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(c.owner_id) or not public.pc_is_artist(c.guest_id) then
    raise exception 'pc_listener';
  end if;
  if public.is_blocked_pair(c.owner_id, c.guest_id) then raise exception 'pc_blocked'; end if;
  if c.publish_requested_by = me then return 'already'; end if;
  if c.publish_requested_by is not null then raise exception 'pc_already_requested'; end if;
  update public.private_collabs set publish_requested_by = me where id = p_id;
  other := case when me = c.owner_id then c.guest_id else c.owner_id end;
  perform public.pc_notify(other, 'pc_publish', me, p_id, c.title);
  return 'requested';
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_reject_publish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.publish_requested_by is null or c.publish_requested_by = me then
    raise exception 'pc_no_request';
  end if;
  update public.private_collabs set publish_requested_by = null where id = p_id;
  perform public.pc_notify(c.publish_requested_by, 'pc_preject', me, p_id, c.title);
  return 'rejected';
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_respond(p_id uuid, p_accept boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.guest_id is distinct from me then raise exception 'pc_not_guest'; end if;
  if c.status <> 'pending' then raise exception 'pc_not_pending'; end if;
  if p_accept then
    if c.track_path is not null and c.agreement_at is null then
      raise exception 'pc_agree_required';
    end if;
    if not public.pc_is_artist(me) or not public.pc_is_artist(c.owner_id) then
      raise exception 'pc_listener';
    end if;
    if public.is_blocked_pair(c.owner_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collabs set status = 'active' where id = p_id;
    perform public.pc_notify(c.owner_id, 'pc_accept', me, p_id, c.title);
    return 'active';
  else
    update public.private_collabs set status = 'declined' where id = p_id;
    perform public.pc_notify(c.owner_id, 'pc_decline', me, p_id, c.title);
    return 'declined';
  end if;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_set_track(p_id uuid, p_path text, p_name text, p_mime text, p_size bigint)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; prev text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me = c.guest_id and c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if public.is_blocked_pair(c.owner_id, c.guest_id) then raise exception 'pc_blocked'; end if;
  if p_path is null or p_path !~ ('^' || me::text || '/pc-[A-Za-z0-9._-]+$') then
    raise exception 'pc_bad_track';
  end if;
  if p_size is not null and (p_size <= 0 or p_size > 52428800) then
    raise exception 'pc_too_big';
  end if;
  prev := c.track_path;
  update public.private_collabs
     set track_path = p_path,
         track_name = left(coalesce(p_name, ''), 160),
         track_mime = left(coalesce(p_mime, ''), 80),
         track_size = p_size,
         track_by = me,
         agreement_at = case when me = c.owner_id and prev is distinct from p_path then null else agreement_at end,
         agreement_version = case when me = c.owner_id and prev is distinct from p_path then null else agreement_version end
   where id = p_id;
  return prev;
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_unpublish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; other uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.published_song_id is null then raise exception 'pc_not_published'; end if;
  delete from public.public_songs where id = c.published_song_id and coauthor_id is not null;
  update public.private_collabs
     set published_song_id = null, published_at = null, publish_requested_by = null
   where id = p_id;
  other := case when me = c.owner_id then c.guest_id else c.owner_id end;
  perform public.pc_notify(other, 'pc_unpub', me, p_id, c.title);
  return 'unpublished';
end;
$function$;
CREATE OR REPLACE FUNCTION public.pc_withdraw_publish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.publish_requested_by is distinct from me then raise exception 'pc_no_request'; end if;
  update public.private_collabs set publish_requested_by = null where id = p_id;
  return 'withdrawn';
end;
$function$;
revoke execute on function public.pc_approve_publish(uuid), public.pc_my_invites() from public, anon;
grant execute on function public.pc_approve_publish(uuid), public.pc_my_invites() to authenticated;
delete from public.notices where kind in ('pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no');
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev',
  'ad_ok','ad_no','pc_comment']));
