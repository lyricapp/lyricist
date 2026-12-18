-- Bloqueo de usuarios (requisito de Google Play para apps con contenido de usuarios)
-- Migración: bloqueo_usuarios
-- Reversión: DROP de las políticas no_blocked_* y de la tabla user_blocks (ver final).

create table if not exists public.user_blocks (
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  blocked_name text,
  blocked_handle text,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);

alter table public.user_blocks enable row level security;

drop policy if exists "own_blocks_select" on public.user_blocks;
create policy "own_blocks_select" on public.user_blocks
  for select to authenticated using (blocker = auth.uid());

drop policy if exists "own_blocks_insert" on public.user_blocks;
create policy "own_blocks_insert" on public.user_blocks
  for insert to authenticated with check (blocker = auth.uid());

drop policy if exists "own_blocks_delete" on public.user_blocks;
create policy "own_blocks_delete" on public.user_blocks
  for delete to authenticated using (blocker = auth.uid());

revoke all on public.user_blocks from anon;
grant select, insert, delete on public.user_blocks to authenticated;

-- ¿Existe bloqueo en cualquier dirección entre a y b?
create or replace function public.is_blocked_pair(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select a is not null and b is not null and a <> b and exists (
    select 1 from public.user_blocks
    where (blocker = a and blocked = b) or (blocker = b and blocked = a)
  );
$$;

-- IDs con los que el usuario actual tiene un bloqueo (en cualquier dirección),
-- para que el cliente oculte su contenido sin revelar la dirección.
create or replace function public.my_blocked_ids()
returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select case when blocker = auth.uid() then blocked else blocker end
  from public.user_blocks
  where blocker = auth.uid() or blocked = auth.uid();
$$;

revoke all on function public.my_blocked_ids() from public, anon;
grant execute on function public.my_blocked_ids() to authenticated;

-- Al bloquear, se eliminan los seguimientos en ambas direcciones.
create or replace function public.blocks_cleanup_follows()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.follows
   where (follower = new.blocker and followee = new.blocked)
      or (follower = new.blocked and followee = new.blocker);
  return new;
end;
$$;

drop trigger if exists user_blocks_cleanup on public.user_blocks;
create trigger user_blocks_cleanup
  after insert on public.user_blocks
  for each row execute function public.blocks_cleanup_follows();

-- Políticas restrictivas de interacción: un bloqueo impide interactuar en ambas direcciones.
drop policy if exists "no_blocked_insert" on public.follows;
create policy "no_blocked_insert" on public.follows as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(follower, followee));

drop policy if exists "no_blocked_insert" on public.reactions;
create policy "no_blocked_insert" on public.reactions as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(user_id, target_user));

drop policy if exists "no_blocked_update" on public.reactions;
create policy "no_blocked_update" on public.reactions as restrictive
  for update to authenticated
  with check (not public.is_blocked_pair(user_id, target_user));

drop policy if exists "no_blocked_insert" on public.opinion_notes;
create policy "no_blocked_insert" on public.opinion_notes as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(user_id, req_owner));

drop policy if exists "no_blocked_insert" on public.chain_verses;
create policy "no_blocked_insert" on public.chain_verses as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(user_id, chain_owner));

drop policy if exists "no_blocked_insert" on public.duels;
create policy "no_blocked_insert" on public.duels as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(challenger, opponent));

drop policy if exists "no_blocked_insert" on public.duel_votes;
create policy "no_blocked_insert" on public.duel_votes as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(voter, pick));

drop policy if exists "no_blocked_insert" on public.collab_joins;
create policy "no_blocked_insert" on public.collab_joins as restrictive
  for insert to authenticated
  with check (not exists (
    select 1 from public.collabs c
    where c.id = collab_id and public.is_blocked_pair(user_id, c.user_id)
  ));

drop policy if exists "no_blocked_insert" on public.challenge_entries;
create policy "no_blocked_insert" on public.challenge_entries as restrictive
  for insert to authenticated
  with check (not exists (
    select 1 from public.challenges ch
    where ch.id = challenge_id and public.is_blocked_pair(user_id, ch.created_by)
  ));

drop policy if exists "no_blocked_insert" on public.notices;
create policy "no_blocked_insert" on public.notices as restrictive
  for insert to authenticated
  with check (not public.is_blocked_pair(from_user, user_id));

-- Políticas restrictivas de lectura: el contenido de una persona bloqueada
-- deja de verse (y viceversa) para usuarios con sesión. Sin sesión no cambia nada.
drop policy if exists "no_blocked_select" on public.profiles;
create policy "no_blocked_select" on public.profiles as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.public_songs;
create policy "no_blocked_select" on public.public_songs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.beats;
create policy "no_blocked_select" on public.beats as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.collabs;
create policy "no_blocked_select" on public.collabs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.collections;
create policy "no_blocked_select" on public.collections as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.opinion_notes;
create policy "no_blocked_select" on public.opinion_notes as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.opinion_requests;
create policy "no_blocked_select" on public.opinion_requests as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.reactions;
create policy "no_blocked_select" on public.reactions as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.chain_verses;
create policy "no_blocked_select" on public.chain_verses as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

drop policy if exists "no_blocked_select" on public.challenge_entries;
create policy "no_blocked_select" on public.challenge_entries as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, auth.uid()));

-- Reversión (si hiciera falta):
-- drop policy "no_blocked_insert" on public.follows; ... (todas las no_blocked_*)
-- drop trigger user_blocks_cleanup on public.user_blocks;
-- drop function public.blocks_cleanup_follows();
-- drop function public.my_blocked_ids();
-- drop function public.is_blocked_pair(uuid, uuid);
-- drop table public.user_blocks;
