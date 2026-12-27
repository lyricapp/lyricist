-- Canciones propias: un audio por canción publicada, que suena entero en Lyricist.
-- Orden: 1) esta migración, 2) desplegar beats-r2, 3) publicar la app.
-- No toca filas existentes. El cliente nunca escribe en la tabla: solo por RPC.
begin;
create table public.song_audio (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null check (char_length(song_id) between 1 and 80),
  path text not null unique
    check (path ~ '^[0-9a-f-]{36}/song-[a-z0-9-]{8,60}\.(mp3|m4a)$' and split_part(path,'/',1)=user_id::text),
  dur integer not null check (dur between 1 and 600),
  rights_at timestamptz not null default now(),  -- cuándo declaró tener los derechos
  hidden boolean not null default false,         -- retirada tras una denuncia
  primary key (user_id, song_id)
);
alter table public.song_audio enable row level security;
revoke all on public.song_audio from public, anon, authenticated;
grant select (user_id, song_id, path, dur, hidden) on public.song_audio to anon, authenticated;
grant all on public.song_audio to service_role;
-- La subconsulta pasa por los permisos de public_songs: perfil público,
-- cuenta de artista y sin bloqueo entre las dos personas.
create policy song_audio_read on public.song_audio for select to anon, authenticated
  using ((select auth.uid()) = user_id or (not hidden and exists (
    select 1 from public.public_songs s
    where s.user_id = song_audio.user_id and s.song_id = song_audio.song_id)));

-- Quién puede subir. De momento, solo la cuenta fundadora. Para abrirlo a
-- todos basta con cambiar el cuerpo por: select (select auth.uid()) is not null
create function public.puede_subir_cancion()
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce((select auth.uid()) = '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid, false);
$$;

-- Asocia un audio ya subido. Devuelve la ruta anterior, para borrarla.
create function public.publicar_audio_cancion(p_song text, p_path text, p_dur integer, p_derechos boolean)
returns text language plpgsql security definer set search_path='' as $$
declare v uuid := (select auth.uid()); prev record;
begin
  if v is null then raise exception 'no_sesion'; end if;
  if not public.puede_subir_cancion() then raise exception 'cerrado'; end if;
  if p_derechos is not true then raise exception 'faltan_derechos'; end if;
  if exists (select 1 from public.profiles p where p.user_id = v and p.account_type = 'listener')
    then raise exception 'solo_artistas'; end if;
  if not exists (select 1 from public.r2_uploads u where u.key = 'published/'||p_path and u.user_id = v)
    then raise exception 'sin_archivo'; end if;
  perform pg_advisory_xact_lock(hashtextextended('song_audio'||v::text, 0));
  select path, hidden into prev from public.song_audio where user_id = v and song_id = p_song;
  if prev.hidden then raise exception 'retirada'; end if;
  if prev.path is null and (select count(*) from public.song_audio where user_id = v) >= 10
    then raise exception 'limite'; end if;
  insert into public.song_audio (user_id, song_id, path, dur) values (v, p_song, p_path, p_dur)
    on conflict (user_id, song_id) do update set path = excluded.path, dur = excluded.dur, rights_at = now();
  return prev.path;
end $$;

-- Una canción retirada no se puede quitar para volver a subirla.
create function public.quitar_audio_cancion(p_song text)
returns text language sql security definer set search_path='' as $$
  delete from public.song_audio where user_id = (select auth.uid()) and song_id = p_song and not hidden returning path;
$$;

-- Moderación: solo la cuenta fundadora.
create function public.moderar_audio_cancion(p_user uuid, p_song text, p_ocultar boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if (select auth.uid()) is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido'; end if;
  update public.song_audio set hidden = p_ocultar where user_id = p_user and song_id = p_song;
  return found;
end $$;
revoke all on function public.puede_subir_cancion(), public.publicar_audio_cancion(text,text,integer,boolean), public.quitar_audio_cancion(text), public.moderar_audio_cancion(uuid,text,boolean) from public, anon;
grant execute on function public.puede_subir_cancion(), public.publicar_audio_cancion(text,text,integer,boolean), public.quitar_audio_cancion(text), public.moderar_audio_cancion(uuid,text,boolean) to authenticated;
commit;
notify pgrst,'reload schema';
