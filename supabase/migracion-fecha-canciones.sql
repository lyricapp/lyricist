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
-- Fecha de publicación según los enlaces pegados. La lee el servidor de la plataforma (función release-date): la app
-- manda enlaces, nunca fechas. Con varios enlaces vale la más antigua. No sustituye a song_births: se conservan las dos.
create table public.song_release_dates (
  user_id uuid not null,
  song_id text not null,
  plataforma text not null,
  clave text not null,
  publicada timestamptz not null,
  solo_dia boolean not null default false,   -- la plataforma da el día, sin hora
  leida_at timestamptz not null default now(),
  primary key (user_id, song_id, plataforma, clave),
  foreign key (user_id, song_id) references public.song_births(user_id, song_id) on delete cascade
);
alter table public.song_release_dates enable row level security;
revoke all on public.song_release_dates from public, anon, authenticated;
grant select on public.song_release_dates to authenticated;
create policy song_release_dates_own on public.song_release_dates for select to authenticated using ((select auth.uid()) = user_id);

create table public.fecha_consultas (
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index fecha_consultas_idx on public.fecha_consultas (user_id, at);
alter table public.fecha_consultas enable row level security;
revoke all on public.fecha_consultas from public, anon, authenticated;

-- Solo para la función release-date (service_role). Quita las fechas de enlaces que ya no están y devuelve los que faltan.
create function public.fechas_preparar(p_user uuid, p_song text, p_urls text[]) returns table (plataforma text, clave text)
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('fechas:'||p_user::text, 0));
  if not exists (select 1 from public.song_births b where b.user_id = p_user and b.song_id = p_song) then
    raise exception 'sin_cancion'; end if;
  delete from public.fecha_consultas c where c.user_id = p_user and c.at < now() - interval '1 hour';
  if (select count(*) from public.fecha_consultas c where c.user_id = p_user) >= 40 then
    raise exception 'demasiados_intentos'; end if;
  insert into public.fecha_consultas (user_id) values (p_user);
  create temp table if not exists fechas_tmp (plataforma text, clave text) on commit drop;
  truncate pg_temp.fechas_tmp;
  insert into pg_temp.fechas_tmp
    select l.plataforma, l.clave from unnest(p_urls[1:12]) u cross join lateral public.leer_enlace(u) l
    union
    select e.plataforma, e.clave from public.lanzamiento_enlaces e join public.lanzamientos z on z.id = e.lanzamiento_id
      where z.user_id = p_user and z.song_id = p_song and e.estado <> 'rechazado';
  delete from public.song_release_dates d where d.user_id = p_user and d.song_id = p_song
    and not exists (select 1 from pg_temp.fechas_tmp x where x.plataforma = d.plataforma and x.clave = d.clave);
  return query select x.plataforma, x.clave from pg_temp.fechas_tmp x
    where x.plataforma in ('youtube','deezer','apple') and not exists (select 1 from public.song_release_dates d
      where d.user_id = p_user and d.song_id = p_song and d.plataforma = x.plataforma and d.clave = x.clave);
end $$;
create function public.fechas_guardar(p_user uuid, p_song text, p_plataforma text, p_clave text, p_publicada timestamptz, p_solo_dia boolean)
returns void language sql security definer set search_path = '' as $$
  insert into public.song_release_dates (user_id, song_id, plataforma, clave, publicada, solo_dia)
  select p_user, p_song, p_plataforma, p_clave, p_publicada, p_solo_dia
  where p_publicada between '1900-01-01' and now() + interval '14 hours'
  on conflict do nothing;
$$;
revoke all on function public.fechas_preparar(uuid,text,text[]) from public, anon, authenticated;
revoke all on function public.fechas_guardar(uuid,text,text,text,timestamptz,boolean) from public, anon, authenticated;
grant execute on function public.fechas_preparar(uuid,text,text[]) to service_role;
grant execute on function public.fechas_guardar(uuid,text,text,text,timestamptz,boolean) to service_role;
commit;
notify pgrst,'reload schema';
