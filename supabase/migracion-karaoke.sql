-- Karaoke de una canción publicada: su aspecto y, si tiene audio propio en Lyricist,
-- el momento en que entra cada verso. Sirve para la miniatura de Explorar y para el
-- perfil público. Tabla nueva: no toca filas existentes ni borra nada.
--   style: {f fuente, s tamaño, c/r/g colores, b fondo, l alineación, m movimiento, u mayúsculas}
--   path: audio sobre el que se marcó (si se cambia el archivo, los tiempos dejan de valer)
--   a: segundo en que empieza la demo de 10 s · t: ms de cada verso · x: esos versos
begin;
create function public.karaoke_valido(st jsonb, a integer, t jsonb, x jsonb)
returns boolean language plpgsql immutable set search_path='' as $$
declare k text; v jsonb; i integer; n integer; ms numeric; prev numeric := -1;
begin
  if jsonb_typeof(st) is distinct from 'object' or jsonb_typeof(t) is distinct from 'array'
    or jsonb_typeof(x) is distinct from 'array' or a is null or a not between 0 and 600 then return false; end if;
  for k, v in select * from jsonb_each(st) loop
    if k = 'f' then if jsonb_typeof(v) <> 'string' or (v#>>'{}') !~ '^[A-Za-z]{1,24}$' then return false; end if;
    elsif k in ('c','r','g') then if jsonb_typeof(v) <> 'string' or (v#>>'{}') !~ '^#[0-9a-f]{6}$' then return false; end if;
    elsif k in ('s','b','l','m','u') then if jsonb_typeof(v) <> 'number' or (v#>>'{}') !~ '^[0-9]$' then return false; end if;
    else return false; end if;
  end loop;
  n := jsonb_array_length(t);
  if n > 400 or n <> jsonb_array_length(x) or pg_catalog.octet_length(x::text) > 60000 then return false; end if;
  for i in 0..n-1 loop
    if jsonb_typeof(t->i) <> 'number' or jsonb_typeof(x->i) <> 'string' then return false; end if;
    ms := (t->>i)::numeric;
    if ms <= prev or ms > 600000 or ms <> trunc(ms) then return false; end if;
    if char_length(x->>i) not between 1 and 200 then return false; end if;
    prev := ms;
  end loop;
  return true;
end $$;
create table public.song_karaoke (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null check (char_length(song_id) between 1 and 80),
  on_ boolean not null default true,
  style jsonb not null default '{}',
  path text check (char_length(path) <= 160),
  a integer not null default 0,
  t jsonb not null default '[]',
  x jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key (user_id, song_id),
  constraint song_karaoke_ok check (public.karaoke_valido(style, a, t, x))
);
alter table public.song_karaoke enable row level security;
revoke all on public.song_karaoke from public, anon, authenticated;
grant select on public.song_karaoke to anon, authenticated;
grant all on public.song_karaoke to service_role;
-- Se ve lo mismo que la canción: perfil público, publicada y sin bloqueo entre las dos personas.
create policy song_karaoke_read on public.song_karaoke for select to anon, authenticated
  using ((select auth.uid()) = user_id or (on_ and exists (
    select 1 from public.public_songs s
    where s.user_id = song_karaoke.user_id and s.song_id = song_karaoke.song_id)));

-- Solo sobre canciones propias ya publicadas. El audio, si lo hay, tiene que ser el suyo.
create function public.guardar_karaoke(p_song text, p_on boolean, p_style jsonb, p_path text, p_a integer, p_t jsonb, p_x jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare v uuid := (select auth.uid());
begin
  if v is null then raise exception 'no_sesion'; end if;
  if not exists (select 1 from public.public_songs s where s.user_id = v and s.song_id = p_song)
    then raise exception 'no_publicada'; end if;
  if p_path is not null and not exists (select 1 from public.song_audio s where s.user_id = v and s.song_id = p_song and s.path = p_path)
    then raise exception 'sin_audio'; end if;
  if p_path is null and jsonb_array_length(coalesce(p_t,'[]')) > 0 then raise exception 'sin_audio'; end if;
  insert into public.song_karaoke (user_id, song_id, on_, style, path, a, t, x)
    values (v, p_song, coalesce(p_on,true), coalesce(p_style,'{}'), p_path, coalesce(p_a,0), coalesce(p_t,'[]'), coalesce(p_x,'[]'))
    on conflict (user_id, song_id) do update set on_ = excluded.on_, style = excluded.style, path = excluded.path,
      a = excluded.a, t = excluded.t, x = excluded.x, updated_at = now();
  return true;
end $$;
revoke all on function public.guardar_karaoke(text,boolean,jsonb,text,integer,jsonb,jsonb), public.karaoke_valido(jsonb,integer,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.guardar_karaoke(text,boolean,jsonb,text,integer,jsonb,jsonb) to authenticated;
commit;
notify pgrst,'reload schema';
