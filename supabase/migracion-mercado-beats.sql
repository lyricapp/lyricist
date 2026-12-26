-- Lyricist · Mercado de beats: estado, ánimo, etiquetas y favoritos.
-- NO APLICAR hasta que Ricardo diga «publica».
-- Orden: 1) esta migración, 2) desplegar beats-r2 (consulta beats.status).
-- La app funciona antes y después: detecta si las columnas existen.
-- No borra datos; los beats existentes quedan publicados.

begin;

alter table public.beats
  add column status text not null default 'published'
    check (status in ('draft','published','paused')),
  add column mood text check (char_length(mood) <= 30),
  add column tags text[] not null default '{}'
    check (cardinality(tags) <= 5);

create index beats_explorar_idx on public.beats (created_at desc)
  where status = 'published';

-- Borradores y pausados: solo los ve su dueño.
alter policy beats_read on public.beats using (
  (select auth.uid()) = user_id
  or (status = 'published' and exists (
    select 1 from public.profiles p
    where p.user_id = beats.user_id and p.is_public)));

create table public.beat_favs (
  beat_id uuid not null references public.beats(id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (beat_id, user_id)
);
create index beat_favs_user_idx on public.beat_favs (user_id);
alter table public.beat_favs enable row level security;
revoke all on public.beat_favs from anon, authenticated;
grant select, insert, delete on public.beat_favs to authenticated;

create policy beat_favs_read on public.beat_favs for select to authenticated
  using ((select auth.uid()) = user_id);
create policy beat_favs_insert on public.beat_favs for insert to authenticated
  with check ((select auth.uid()) = user_id
    and exists (select 1 from public.beats b where b.id = beat_id));
create policy beat_favs_delete on public.beat_favs for delete to authenticated
  using ((select auth.uid()) = user_id);

commit;
