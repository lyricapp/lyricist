
create policy "no_listener_update" on public.public_songs as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.beats as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.chain_verses as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.chains as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.challenge_entries as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.collabs as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.duel_bars as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.duels as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.opinion_requests as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.word_bars as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_insert" on public.beat_uses as restrictive for insert to authenticated
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

