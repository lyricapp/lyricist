-- Migración: publicar la letra completa + higiene (2026-12-21)
-- 1) pc_approve_publish une TODAS las hojas de letra (antes solo la primera).
-- 2) pc_invite: tope de tamaño (200 kB letra / 20 kB info) y sin duplicados
--    pendientes o activos con el mismo invitado.
-- 3) Índices FK: private_collabs.publish_requested_by, public_songs.coauthor_id.
-- 4) push_subscribe: search_path='' (el cuerpo ya usa referencias cualificadas).

create or replace function public.pc_approve_publish(p_id uuid)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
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

create or replace function public.pc_invite(p_guest uuid, p_title text, p_lyrics jsonb, p_info jsonb, p_color text)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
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

create index if not exists private_collabs_publish_requested_by_idx
  on public.private_collabs (publish_requested_by);
create index if not exists public_songs_coauthor_id_idx
  on public.public_songs (coauthor_id);

alter function public.push_subscribe(text, text, text) set search_path to '';
