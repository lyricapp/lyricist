-- Aplicada el 29-12-2026 (contadores_reacciones_y_usos).
-- Una reacción va siempre a una canción pública que existe; el uso de un beat cuenta si es ajeno y está publicado.
drop policy if exists reactions_cancion_publica on public.reactions;
create policy reactions_cancion_publica on public.reactions as restrictive for insert to authenticated
  with check (exists (select 1 from public.public_songs z where z.user_id = reactions.target_user and z.song_id = reactions.song_id));
drop policy if exists beat_uses_ajeno on public.beat_uses;
create policy beat_uses_ajeno on public.beat_uses as restrictive for insert to authenticated
  with check (exists (select 1 from public.beats b where b.id = beat_uses.beat_id and b.user_id <> (select auth.uid()) and b.status = 'published'));
