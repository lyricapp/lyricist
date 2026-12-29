-- Aplicada el 29-12-2026 (contadores_reacciones_y_usos).
-- Una reacción va siempre a una canción pública que existe; el uso de un beat cuenta si es ajeno y está publicado.
drop policy if exists beat_uses_ajeno on public.beat_uses;
create policy beat_uses_ajeno on public.beat_uses as restrictive for insert to authenticated
  with check (exists (select 1 from public.beats b where b.id = beat_uses.beat_id and b.user_id <> (select auth.uid()) and b.status = 'published'));

-- Aplicada el 29-12-2026 (retos_fecha_fija_trofeo_y_reacciones). Sustituye la primera regla de reacciones.
drop policy if exists reactions_cancion_publica on public.reactions;
create policy reactions_cancion_publica on public.reactions as restrictive for insert to authenticated with check (
  exists (select 1 from public.public_songs z where z.user_id = reactions.target_user and z.song_id = reactions.song_id)
  or exists (select 1 from public.challenge_entries e where e.user_id = reactions.target_user and 'ch:' || e.id::text = reactions.song_id));

create or replace function public.entries_fill() returns trigger language plpgsql set search_path to '' as $f$
declare p record;
begin
  select pr.name, pr.handle, pr.is_public into p from public.profiles pr where pr.user_id = new.user_id;
  if p is null or not p.is_public then raise exception 'need_public_profile' using errcode = 'P0001'; end if;
  new.name := p.name; new.handle := p.handle; new.updated_at := now();
  if tg_op = 'INSERT' then new.created_at := now();
  else new.id := old.id; new.created_at := old.created_at; new.challenge_id := old.challenge_id; end if;
  return new;
end $f$;

create or replace function public.quitar_trofeo_reto() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  delete from public.challenge_trophies z using public.challenges c
    where c.id = old.challenge_id and now() <= c.ends_at and z.challenge_id = old.challenge_id and z.user_id = old.user_id;
  return old;
end $f$;
revoke all on function public.quitar_trofeo_reto() from public, anon, authenticated;
drop trigger if exists challenge_entries_sin_trofeo on public.challenge_entries;
create trigger challenge_entries_sin_trofeo after delete on public.challenge_entries for each row execute function public.quitar_trofeo_reto();
