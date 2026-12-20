-- Lyricist · Privacidad de bloqueos: is_blocked_pair deja de ser sondeable
-- Migración preparada el 2026-12-20: "privacidad_bloqueos_is_blocked_pair"
-- (NO APLICADA TODAVÍA: preparada y probada en transacción con ROLLBACK;
--  se aplicará cuando Ricardo diga «aplica».)
--
-- Hallazgo de la revisión semanal del 2026-12-20: public.is_blocked_pair(a, b)
-- es SECURITY DEFINER con EXECUTE por defecto (PUBLIC, acl nulo), así que
-- cualquiera que conozca dos UUID (los user_id son visibles en los perfiles
-- públicos) puede preguntar por RPC si esas dos personas se bloquean entre
-- sí. La dirección del bloqueo no se revela (la función es simétrica), pero
-- la relación sí, y debe ser privada.
--
-- Qué hace esta migración (sin borrar datos):
-- 1. is_blocked_pair solo responde la verdad cuando quien pregunta es una
--    de las dos partes (auth.uid() = a o = b). Para un tercero devuelve
--    false, indistinguible de «no hay bloqueo». Sin sesión también false.
--    Se revoca EXECUTE a PUBLIC y anon; queda solo para authenticated.
--    El cliente nunca llama a esta RPC (usa my_blocked_ids() y la tabla
--    user_blocks), y las 20 políticas no_blocked_* siempre la llaman con
--    quien actúa como una de las partes (las permisivas exigen
--    auth.uid() = follower/user_id/challenger/voter/from_user), así que
--    el bloqueo publicado (PR #41) no cambia de comportamiento.
-- 2. Corrige la política no_blocked_insert de collab_joins: en producción
--    quedó is_blocked_pair(c.user_id, c.user_id) —el user_id sin calificar
--    dentro del EXISTS se resolvió al de collabs, no al de quien se une—,
--    siempre falso: la restrictiva no protege la unión. Hoy la unión de
--    una persona bloqueada ya se rechaza porque la collab le queda oculta
--    por la política de lectura (el EXISTS de la permisiva no la ve),
--    pero la barrera explícita debe ser esta restrictiva, no un efecto
--    lateral. Pasa a is_blocked_pair(collab_joins.user_id, c.user_id).
-- 3. Revoca EXECUTE a PUBLIC/anon/authenticated en blocks_cleanup_follows()
--    (función del trigger user_blocks_cleanup): higiene, nadie debe
--    invocarla por RPC; el trigger sigue limpiando follows al bloquear
--    (verificado en la prueba).
-- 4. Rendimiento (avisos auth_rls_initplan de la revisión): envuelve
--    auth.uid() en (select auth.uid()) en las 10 políticas
--    no_blocked_select y las 3 own_blocks_*, para que se evalúe una vez
--    por consulta y no por fila. Sin cambio de significado.
--
-- Reversión: bloque comentado al final (restaura función, permisos y
-- políticas anteriores; ojo: restaurar collab_joins reintroduce el fallo).
--
-- Probado el 2026-12-20 en transacción BEGIN…ROLLBACK con cuentas
-- desechables (nunca la cuenta de Ricardo, verificada intacta antes y
-- después; 0 residuos): 45/45 comprobaciones. Antes: la fuga se
-- reproduce (tercero y anon obtienen true) y la restrictiva de
-- collab_joins evalúa siempre false. Después: el tercero obtiene false
-- indistinguible, anon recibe 42501, las partes obtienen la verdad,
-- las 20 políticas siguen ocultando y rechazando en ambos sentidos,
-- collab_joins rechaza bloqueados y acepta no bloqueados, el trigger
-- limpia follows tras la revocación, y bloquear/desbloquear/re-bloquear
-- funciona como en producción. Ver supabase/prueba-privacidad-bloqueos.sql.

-- == INICIO MIGRACIÓN ==
-- 1) is_blocked_pair: solo responde a las partes; sin EXECUTE público.
create or replace function public.is_blocked_pair(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select a is not null and b is not null and a <> b
     and auth.uid() is not null and (auth.uid() = a or auth.uid() = b)
     and exists (
       select 1 from public.user_blocks
       where (blocker = a and blocked = b) or (blocker = b and blocked = a)
     );
$$;

revoke all on function public.is_blocked_pair(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_pair(uuid, uuid) to authenticated;

-- 2) collab_joins: quien se une vs dueño de la collab (con el user_id
--    de quien se une bien calificado).
drop policy if exists "no_blocked_insert" on public.collab_joins;
create policy "no_blocked_insert" on public.collab_joins as restrictive
  for insert to authenticated
  with check (not exists (
    select 1 from public.collabs c
    where c.id = collab_id and public.is_blocked_pair(collab_joins.user_id, c.user_id)
  ));

-- 3) La función del trigger no necesita EXECUTE para nadie.
revoke all on function public.blocks_cleanup_follows() from public, anon, authenticated;

-- 4) auth.uid() como initplan en las políticas de bloqueo (mismo significado).
drop policy if exists "no_blocked_select" on public.profiles;
create policy "no_blocked_select" on public.profiles as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.public_songs;
create policy "no_blocked_select" on public.public_songs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.beats;
create policy "no_blocked_select" on public.beats as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.collabs;
create policy "no_blocked_select" on public.collabs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.collections;
create policy "no_blocked_select" on public.collections as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.opinion_notes;
create policy "no_blocked_select" on public.opinion_notes as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.opinion_requests;
create policy "no_blocked_select" on public.opinion_requests as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.reactions;
create policy "no_blocked_select" on public.reactions as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.chain_verses;
create policy "no_blocked_select" on public.chain_verses as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.challenge_entries;
create policy "no_blocked_select" on public.challenge_entries as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "own_blocks_select" on public.user_blocks;
create policy "own_blocks_select" on public.user_blocks
  for select to authenticated using (blocker = (select auth.uid()));

drop policy if exists "own_blocks_insert" on public.user_blocks;
create policy "own_blocks_insert" on public.user_blocks
  for insert to authenticated with check (blocker = (select auth.uid()));

drop policy if exists "own_blocks_delete" on public.user_blocks;
create policy "own_blocks_delete" on public.user_blocks
  for delete to authenticated using (blocker = (select auth.uid()));
-- == FIN MIGRACIÓN ==

-- Comprobación tras aplicar (solo lectura):
-- select pg_get_functiondef('public.is_blocked_pair(uuid,uuid)'::regprocedure);
-- select has_function_privilege('anon','public.is_blocked_pair(uuid,uuid)','execute') as anon_puede,
--        has_function_privilege('authenticated','public.is_blocked_pair(uuid,uuid)','execute') as auth_puede,
--        has_function_privilege('authenticated','public.blocks_cleanup_follows()','execute') as trigger_puede;
-- select with_check from pg_policies where tablename='collab_joins' and policyname='no_blocked_insert';

-- Reversión (restaura el estado anterior a esta migración):
-- create or replace function public.is_blocked_pair(a uuid, b uuid)
-- returns boolean language sql stable security definer set search_path = ''
-- as $$ select a is not null and b is not null and a <> b and exists (
--   select 1 from public.user_blocks
--   where (blocker = a and blocked = b) or (blocker = b and blocked = a) ); $$;
-- revoke all on function public.is_blocked_pair(uuid, uuid) from public, anon, authenticated;
-- grant execute on function public.is_blocked_pair(uuid, uuid) to public;
-- grant execute on function public.blocks_cleanup_follows() to public;
-- drop policy "no_blocked_insert" on public.collab_joins;
-- create policy "no_blocked_insert" on public.collab_joins as restrictive
--   for insert to authenticated
--   with check (not exists (select 1 from public.collabs c
--     where c.id = collab_id and public.is_blocked_pair(c.user_id, c.user_id)));
--   (ojo: esto reintroduce el fallo de collab_joins)
-- Y recrear las 13 políticas del punto 4 con auth.uid() sin envolver.
