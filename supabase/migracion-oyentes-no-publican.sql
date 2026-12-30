do $$
declare t text;
begin
  foreach t in array array[
    'public_songs','chains','chain_verses','collabs','collab_joins','beats',
    'duels','duel_bars','challenge_entries','word_bars','opinion_requests'
  ] loop
    execute format('drop policy if exists no_listener_insert on public.%I', t);
    execute format(
      'create policy no_listener_insert on public.%I as restrictive for insert to authenticated
         with check (not exists (select 1 from public.profiles p
                                 where p.user_id = (select auth.uid()) and p.account_type = ''listener''))', t);
  end loop;
end $$;
