-- Onda y golpes de cada beat del mercado, calculados al subirlo (huella.js): el reproductor dibuja la onda y la tarjeta late con el beat
-- sin descargar el audio otra vez. 240 caracteres de onda, un punto y 20 valores por segundo de graves. Se deshace con deshacer-ondas-beats.sql.
create table if not exists public.beat_ondas (
  path text primary key references public.beat_huellas(path) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  onda text not null check (char_length(onda) between 261 and 24241 and onda ~ '^[A-Za-z0-9_-]{240}\.[A-Za-z0-9_-]+$'));
create index if not exists beat_ondas_u on public.beat_ondas (user_id);
alter table public.beat_ondas enable row level security;
revoke all on public.beat_ondas from anon, authenticated;
grant select on public.beat_ondas to anon, authenticated;
grant insert on public.beat_ondas to authenticated;
-- se ve la de los beats que cada cual puede ver, y solo se guarda la de un archivo propio ya sellado
drop policy if exists beat_ondas_ver on public.beat_ondas;
create policy beat_ondas_ver on public.beat_ondas for select to anon, authenticated using (exists (select 1 from public.beats b where b.path = beat_ondas.path));
create or replace function public.beat_onda_mia(p_path text) returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.beat_huellas h where h.path = p_path and h.user_id = (select auth.uid())) $$;
revoke all on function public.beat_onda_mia(text) from public, anon;
grant execute on function public.beat_onda_mia(text) to authenticated;
drop policy if exists beat_ondas_guardar on public.beat_ondas;
create policy beat_ondas_guardar on public.beat_ondas for insert to authenticated with check (user_id = (select auth.uid()) and public.beat_onda_mia(path));
