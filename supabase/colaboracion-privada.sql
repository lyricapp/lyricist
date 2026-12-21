-- Migración: colaboración privada 1 a 1 (2026-12-21)
-- Aditiva: tabla nueva private_collabs + RPCs + columnas coauthor_* en
-- public_songs + kinds nuevos en notices. No borra ni altera datos
-- existentes; las políticas restrictivas nuevas sobre public_songs solo
-- afectan a filas con coautor (hoy ninguna). Reversible con el bloque
-- de rollback al final (comentado).

begin;

-- ============ 1) Tabla private_collabs ============
create table if not exists public.private_collabs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  guest_id uuid references auth.users(id) on delete set null,
  title text not null default '' check (char_length(title) <= 120),
  lyrics jsonb not null default '[]'::jsonb check (octet_length(lyrics::text) <= 262144),
  info jsonb not null default '{}'::jsonb check (octet_length(info::text) <= 8192),
  color text check (color is null or color ~ '^#[0-9a-fA-F]{6}$'),
  status text not null default 'pending' check (status in ('pending','active','declined','ended')),
  publish_requested_by uuid references auth.users(id) on delete set null,
  published_song_id uuid references public.public_songs(id) on delete set null,
  last_editor uuid,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (guest_id is null or guest_id <> owner_id),
  check (publish_requested_by is null or publish_requested_by = owner_id or publish_requested_by = guest_id),
  check (status = 'active' or publish_requested_by is null)
);

create index if not exists private_collabs_guest_status_idx on public.private_collabs (guest_id, status);
create index if not exists private_collabs_owner_status_idx on public.private_collabs (owner_id, status);
create index if not exists private_collabs_published_idx on public.private_collabs (published_song_id);

alter table public.private_collabs enable row level security;

revoke all on public.private_collabs from anon, authenticated;
grant select on public.private_collabs to authenticated;
grant update (title, lyrics, info, color) on public.private_collabs to authenticated;
grant delete on public.private_collabs to authenticated;
grant select, delete on public.private_collabs to service_role;

-- ============ 2) RLS de private_collabs ============
create policy pc_select_owner on public.private_collabs
  for select to authenticated
  using (owner_id = (select auth.uid()));

create policy pc_select_guest on public.private_collabs
  for select to authenticated
  using (guest_id = (select auth.uid()) and status = 'active'
         and not public.is_blocked_pair(owner_id, guest_id));

create policy pc_update_owner on public.private_collabs
  for update to authenticated
  using (owner_id = (select auth.uid()) and status in ('active','ended'))
  with check (owner_id = (select auth.uid()));

create policy pc_update_guest on public.private_collabs
  for update to authenticated
  using (guest_id = (select auth.uid()) and status = 'active'
         and not public.is_blocked_pair(owner_id, guest_id))
  with check (guest_id = (select auth.uid()));

create policy pc_delete_owner on public.private_collabs
  for delete to authenticated
  using (owner_id = (select auth.uid()) and status in ('declined','ended'));

create policy pc_no_listener_update on public.private_collabs
  as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p
                     where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p
                          where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create or replace function public.pc_touch()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

drop trigger if exists private_collabs_touch on public.private_collabs;
create trigger private_collabs_touch
  before update on public.private_collabs
  for each row execute function public.pc_touch();

-- ============ 3) Ayudantes ============
create or replace function public.pc_is_artist(p_uid uuid)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select exists (select 1 from public.profiles p
                 where p.user_id = p_uid and p.account_type <> 'listener');
$function$;

create or replace function public.pc_notify(p_to uuid, p_kind text, p_from uuid, p_collab uuid, p_title text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare me record;
begin
  if p_to is null or p_from is null or p_to = p_from then return; end if;
  select name, handle into me from public.profiles where user_id = p_from;
  insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
  values (p_to, p_kind, p_from, left(me.name, 60), left(me.handle, 30),
          left(coalesce(p_title, ''), 120), p_collab);
end;
$function$;

revoke execute on function public.pc_is_artist(uuid) from public, anon, authenticated;
revoke execute on function public.pc_notify(uuid, text, uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.pc_touch() from public, anon, authenticated;

-- ============ 4) RPCs de la colaboración privada ============
create or replace function public.pc_invite(p_guest uuid, p_title text, p_lyrics jsonb, p_info jsonb, p_color text)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); g record; nid uuid; npend int;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if p_guest is null or p_guest = me then raise exception 'pc_bad_guest'; end if;
  select user_id, is_public, account_type into g from public.profiles where user_id = p_guest;
  if not found or not g.is_public then raise exception 'pc_bad_guest'; end if;
  if g.account_type = 'listener' then raise exception 'pc_listener'; end if;
  if public.is_blocked_pair(me, p_guest) then raise exception 'pc_blocked'; end if;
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

create or replace function public.pc_my_invites()
returns table (id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamptz)
language sql
stable security definer
set search_path to ''
as $function$
  select c.id, c.owner_id, p.name, p.handle, p.photo, c.title, c.created_at
  from public.private_collabs c
  join public.profiles p on p.user_id = c.owner_id
  where c.guest_id = auth.uid() and c.status = 'pending'
    and not public.is_blocked_pair(c.owner_id, c.guest_id)
  order by c.created_at desc;
$function$;

create or replace function public.pc_respond(p_id uuid, p_accept boolean)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.guest_id is distinct from me then raise exception 'pc_not_guest'; end if;
  if c.status <> 'pending' then raise exception 'pc_not_pending'; end if;
  if p_accept then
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

create or replace function public.pc_propose_publish(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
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
  select s->>'text' into lyr
    from jsonb_array_elements(c.lyrics) s
   where coalesce(s->>'type', 'lyric') <> 'score' and btrim(coalesce(s->>'text', '')) <> ''
   limit 1;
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

create or replace function public.pc_reject_publish(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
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

create or replace function public.pc_withdraw_publish(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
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

create or replace function public.pc_unpublish(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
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

create or replace function public.pc_end(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; other uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if c.status = 'pending' and me = c.guest_id then
    update public.private_collabs set status = 'declined' where id = p_id;
    perform public.pc_notify(c.owner_id, 'pc_decline', me, p_id, c.title);
    return 'declined';
  end if;
  update public.private_collabs
     set status = 'ended', publish_requested_by = null
   where id = p_id;
  other := case when me = c.owner_id then c.guest_id else c.owner_id end;
  perform public.pc_notify(other, 'pc_ended', me, p_id, c.title);
  return 'ended';
end;
$function$;

revoke execute on function public.pc_invite(uuid, text, jsonb, jsonb, text) from public, anon;
revoke execute on function public.pc_my_invites() from public, anon;
revoke execute on function public.pc_respond(uuid, boolean) from public, anon;
revoke execute on function public.pc_propose_publish(uuid) from public, anon;
revoke execute on function public.pc_approve_publish(uuid) from public, anon;
revoke execute on function public.pc_reject_publish(uuid) from public, anon;
revoke execute on function public.pc_withdraw_publish(uuid) from public, anon;
revoke execute on function public.pc_unpublish(uuid) from public, anon;
revoke execute on function public.pc_end(uuid) from public, anon;
grant execute on function public.pc_invite(uuid, text, jsonb, jsonb, text) to authenticated;
grant execute on function public.pc_my_invites() to authenticated;
grant execute on function public.pc_respond(uuid, boolean) to authenticated;
grant execute on function public.pc_propose_publish(uuid) to authenticated;
grant execute on function public.pc_approve_publish(uuid) to authenticated;
grant execute on function public.pc_reject_publish(uuid) to authenticated;
grant execute on function public.pc_withdraw_publish(uuid) to authenticated;
grant execute on function public.pc_unpublish(uuid) to authenticated;
grant execute on function public.pc_end(uuid) to authenticated;

-- ============ 5) Coautoría en public_songs ============
alter table public.public_songs
  add column if not exists coauthor_id uuid references auth.users(id) on delete set null,
  add column if not exists coauthor_handle text check (char_length(coauthor_handle) <= 30),
  add column if not exists coauthor_name text check (char_length(coauthor_name) <= 60);

create policy pc_coauthor_insert_guard on public.public_songs
  as restrictive for insert to authenticated
  with check (coauthor_id is null and coauthor_handle is null and coauthor_name is null);

create policy pc_coauthor_update_guard on public.public_songs
  as restrictive for update to authenticated
  using (coauthor_id is null)
  with check (coauthor_id is null and coauthor_handle is null and coauthor_name is null);

create policy pc_coauthor_delete_guard on public.public_songs
  as restrictive for delete to authenticated
  using (coauthor_id is null);

create policy pc_coauthor_read on public.public_songs
  for select to authenticated
  using (coauthor_id = (select auth.uid()));

-- ============ 6) Kinds nuevos en notices ============
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check
  check (kind = any (array['dedic','chain','opin','beat','saved','duel','mentor',
                            'pc_invite','pc_accept','pc_decline','pc_publish',
                            'pc_published','pc_preject','pc_unpub','pc_ended']));

commit;

-- ============ ROLLBACK (no ejecutar; referencia) ============
-- begin;
-- drop function if exists public.pc_end(uuid);
-- drop function if exists public.pc_unpublish(uuid);
-- drop function if exists public.pc_withdraw_publish(uuid);
-- drop function if exists public.pc_reject_publish(uuid);
-- drop function if exists public.pc_approve_publish(uuid);
-- drop function if exists public.pc_propose_publish(uuid);
-- drop function if exists public.pc_respond(uuid, boolean);
-- drop function if exists public.pc_my_invites();
-- drop function if exists public.pc_invite(uuid, text, jsonb, jsonb, text);
-- drop function if exists public.pc_notify(uuid, text, uuid, uuid, text);
-- drop function if exists public.pc_is_artist(uuid);
-- drop table if exists public.private_collabs;
-- drop function if exists public.pc_touch();
-- drop policy if exists pc_coauthor_read on public.public_songs;
-- drop policy if exists pc_coauthor_delete_guard on public.public_songs;
-- drop policy if exists pc_coauthor_update_guard on public.public_songs;
-- drop policy if exists pc_coauthor_insert_guard on public.public_songs;
-- alter table public.public_songs drop column if exists coauthor_id,
--   drop column if exists coauthor_handle, drop column if exists coauthor_name;
-- alter table public.notices drop constraint notices_kind_check;
-- alter table public.notices add constraint notices_kind_check
--   check (kind = any (array['dedic','chain','opin','beat','saved','duel','mentor']));
-- commit;
