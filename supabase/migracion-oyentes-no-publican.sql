-- Lyricist · Seccion B del tipo de cuenta (YA APLICADA en Supabase el 2026-12-16 como "oyentes_no_publican_restrictivas").
-- Archivo solo como registro para el repositorio (carpeta supabase/).
-- Una cuenta de oyente (profiles.account_type = 'listener') no puede CREAR publicaciones en el servidor.
-- Politicas RESTRICTIVE solo de INSERT: se suman a las existentes; no afectan a leer, editar ni borrar.
-- Sin fila de perfil cuenta como artista.
do $$
declare t text;
begin
  foreach t in array array[
    'public_songs','chains','chain_verses','collabs','collab_joins','beats',
    'duels','duel_bars','challenge_entries','word_bars','opinion_requests'
  ] loop
    execute format('drop policy if exists no_listener_insert on public.%I', t);
    execute format(
      'create policy no_listener_insert on public.%I as restrictive for insert to authenticated
         with check (not exists (select 1 from public.profiles p
                                 where p.user_id = (select auth.uid()) and p.account_type = ''listener''))', t);
  end loop;
end $$;
-- Deshacer: drop policy no_listener_insert on public.<tabla>;  (en cada una de las 11 tablas)
