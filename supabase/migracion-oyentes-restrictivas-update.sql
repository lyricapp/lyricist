-- Lyricist · Sección B del tipo de cuenta, complemento UPDATE
-- (YA APLICADA en Supabase el 2026-12-17 como "oyentes_restrictivas_update").
-- Archivo solo como registro para el repositorio (carpeta supabase/).
--
-- Contexto: las políticas RESTRICTIVE de INSERT (no_listener_insert) ya
-- existían en 11 tablas (migracion-oyentes-no-publican.sql, aplicada el
-- 2026-12-16). El cliente publica con upsert
-- (INSERT ... ON CONFLICT DO UPDATE), así que sin restrictiva UPDATE un
-- oyente con filas previas (creadas siendo artista) podría seguir
-- publicando por la vía de actualización. beat_uses (usar un beat al
-- componer) tampoco tenía restrictiva INSERT.
--
-- Qué hace: crea políticas RESTRICTIVE nuevas; no borra datos ni altera
-- las políticas existentes. Un oyente sigue pudiendo leer, seguir,
-- reaccionar/comentar, guardar colecciones, borrar lo suyo (despublicar)
-- y cambiar su tipo a artista en Ajustes (profiles no se toca).
-- Sin fila de perfil cuenta como artista.
-- Reversión: DROP POLICY de las 11 políticas creadas aquí.
--
-- Verificado el 2026-12-17 con cuentas temporales (rol authenticated):
-- oyente rechazado al insertar/editar canción pública, beat, uso de beat
-- y duelo; oyente puede seguir, reaccionar y guardar colecciones; el
-- cambio a artista funciona y después puede publicar; el artista publica
-- y edita con normalidad. Sin residuos de prueba.

create policy "no_listener_update" on public.public_songs as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.beats as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.chain_verses as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.chains as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.challenge_entries as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.collabs as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.duel_bars as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.duels as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.opinion_requests as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_update" on public.word_bars as restrictive for update to authenticated
  using (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'))
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

create policy "no_listener_insert" on public.beat_uses as restrictive for insert to authenticated
  with check (not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));

-- Deshacer:
-- drop policy if exists no_listener_update on public.public_songs;
-- drop policy if exists no_listener_update on public.beats;
-- drop policy if exists no_listener_update on public.chain_verses;
-- drop policy if exists no_listener_update on public.chains;
-- drop policy if exists no_listener_update on public.challenge_entries;
-- drop policy if exists no_listener_update on public.collabs;
-- drop policy if exists no_listener_update on public.duel_bars;
-- drop policy if exists no_listener_update on public.duels;
-- drop policy if exists no_listener_update on public.opinion_requests;
-- drop policy if exists no_listener_update on public.word_bars;
-- drop policy if exists no_listener_insert on public.beat_uses;
