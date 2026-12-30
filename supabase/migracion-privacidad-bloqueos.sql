
create or replace function public.is_blocked_pair(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select a is not null and b is not null and a <> b
     and auth.uid() is not null and (auth.uid() = a or auth.uid() = b)
     and exists (
       select 1 from public.user_blocks
       where (blocker = a and blocked = b) or (blocker = b and blocked = a)
     );
$$;

revoke all on function public.is_blocked_pair(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_pair(uuid, uuid) to authenticated;

drop policy if exists "no_blocked_insert" on public.collab_joins;
create policy "no_blocked_insert" on public.collab_joins as restrictive
  for insert to authenticated
  with check (not exists (
    select 1 from public.collabs c
    where c.id = collab_id and public.is_blocked_pair(collab_joins.user_id, c.user_id)
  ));

revoke all on function public.blocks_cleanup_follows() from public, anon, authenticated;

drop policy if exists "no_blocked_select" on public.profiles;
create policy "no_blocked_select" on public.profiles as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.public_songs;
create policy "no_blocked_select" on public.public_songs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.beats;
create policy "no_blocked_select" on public.beats as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.collabs;
create policy "no_blocked_select" on public.collabs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.collections;
create policy "no_blocked_select" on public.collections as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.opinion_notes;
create policy "no_blocked_select" on public.opinion_notes as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.opinion_requests;
create policy "no_blocked_select" on public.opinion_requests as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.reactions;
create policy "no_blocked_select" on public.reactions as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.chain_verses;
create policy "no_blocked_select" on public.chain_verses as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.challenge_entries;
create policy "no_blocked_select" on public.challenge_entries as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "own_blocks_select" on public.user_blocks;
create policy "own_blocks_select" on public.user_blocks
  for select to authenticated using (blocker = (select auth.uid()));

drop policy if exists "own_blocks_insert" on public.user_blocks;
create policy "own_blocks_insert" on public.user_blocks
  for insert to authenticated with check (blocker = (select auth.uid()));

drop policy if exists "own_blocks_delete" on public.user_blocks;
create policy "own_blocks_delete" on public.user_blocks
  for delete to authenticated using (blocker = (select auth.uid()));


