-- Fecha de creación protegida de cada canción.
-- La pone el servidor con su reloj la primera vez que recibe la canción. Desde la app (ni con la clave pública ni con la
-- sesión de una persona) no se puede crear, cambiar ni borrar: solo leer las propias. Solo el panel del proyecto puede.
-- No toca user_data ni frena el guardado: si la anotación fallara, la canción se guarda igual.
begin;
set local lock_timeout='5s';
create table public.song_births (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null check (char_length(song_id) between 1 and 40),
  born_at timestamptz not null default now(),
  -- ya existía cuando se activó esto: se creó antes de born_at, no en ese momento
  previa boolean not null default false,
  primary key (user_id, song_id)
);
alter table public.song_births enable row level security;
revoke all on public.song_births from public, anon, authenticated;
grant select on public.song_births to authenticated;
create policy song_births_own on public.song_births for select to authenticated using ((select auth.uid()) = user_id);

create function public.anotar_canciones() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    if jsonb_typeof(new.data->'songs') = 'array' then
      insert into public.song_births (user_id, song_id)
      select new.user_id, x.id from (
        select distinct s->>'id' as id from jsonb_array_elements(new.data->'songs') s
        where jsonb_typeof(s) = 'object' and char_length(s->>'id') between 1 and 40) x
      where not exists (select 1 from public.song_births b where b.user_id = new.user_id and b.song_id = x.id)
      limit greatest(0, 5000 - (select count(*) from public.song_births b where b.user_id = new.user_id))
      on conflict do nothing;
    end if;
  exception when others then
    raise warning 'anotar_canciones: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.anotar_canciones() from public, anon, authenticated;
create trigger anotar_canciones after insert or update of data on public.user_data
  for each row execute function public.anotar_canciones();

insert into public.song_births (user_id, song_id, previa)
select distinct u.user_id, s->>'id', true from public.user_data u,
  jsonb_array_elements(case when jsonb_typeof(u.data->'songs') = 'array' then u.data->'songs' else '[]'::jsonb end) s
where jsonb_typeof(s) = 'object' and char_length(s->>'id') between 1 and 40
on conflict do nothing;
commit;
notify pgrst,'reload schema';
