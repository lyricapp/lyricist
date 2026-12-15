-- Lyricist · Tipo de cuenta (artista / oyente)
-- Migración preparada el 2026-12-15. NO aplicada todavía: se aplica al publicar,
-- con permiso de Ricardo (el acceso de escritura a Supabase está desconectado).
--
-- Qué hace:
--   1. Añade profiles.account_type ('artist' | 'listener'), con 'artist' por
--      defecto: las cuentas existentes quedan como artistas, como hoy.
--   2. Índice por account_type (Explorar filtra oyentes fuera de las filas de
--      artistas cuando la columna existe).
--   3. (Opcional, sección B) Políticas RESTRICTIVE de inserción para que un
--      oyente no pueda publicar aunque manipule el cliente: canciones
--      públicas, duelos, retos, collabs, beats, versos de cadena y palabra
--      del día exigen cuenta de artista. La sección B no abre nada: solo
--      restringe más. Revisar nombres de políticas existentes antes de
--      aplicarla; si alguna tabla no tiene política INSERT permisiva previa,
--      la restrictiva no basta por sí sola (hacen falta ambas).
--
-- El cliente ya tolera que la columna no exista (reintenta sin ella), así que
-- la vista previa funciona antes de aplicar esto. Al aplicarla, el distintivo
-- «Oyente» y el filtro de Explorar se activan también para los demás clientes.
--
-- Es transaccional: o entra entera o no entra nada. No borra tablas ni datos.
-- Verificación al final; rollback comentado abajo del todo.

begin;

-- ============ A. Columna e índice ============
alter table public.profiles
  add column if not exists account_type text not null default 'artist';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_account_type_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_account_type_check
      check (account_type in ('artist', 'listener'));
  end if;
end $$;

create index if not exists profiles_account_type_idx
  on public.profiles (account_type);

comment on column public.profiles.account_type is
  'Tipo de cuenta: artist (compone y publica) o listener (oyente: escucha, sigue, favoritos, comenta).';

-- ============ B. (Opcional) Que el servidor también lo exija ============
-- Descomentar al publicar si se quiere la garantía en servidor además de la
-- del cliente. Cada política es RESTRICTIVE: se suma a las permisivas que ya
-- existan y solo deja insertar a cuentas de artista.

-- create policy "solo artistas publican canciones"
--   on public.public_songs as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));
--
-- create policy "solo artistas crean duelos"
--   on public.duels as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));
--
-- create policy "solo artistas participan en retos"
--   on public.challenge_entries as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));
--
-- create policy "solo artistas crean collabs"
--   on public.collabs as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));
--
-- create policy "solo artistas suben beats"
--   on public.beats as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));
--
-- create policy "solo artistas escriben versos de cadena"
--   on public.chain_verses as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));
--
-- create policy "solo artistas escriben la palabra del día"
--   on public.word_bars as restrictive for insert to authenticated
--   with check (exists (
--     select 1 from public.profiles p
--     where p.user_id = auth.uid() and p.account_type = 'artist'
--   ));

commit;

-- ============ Verificación (ejecutar tras aplicar) ============
-- select account_type, count(*) from public.profiles group by 1;
-- select column_name, data_type, column_default
--   from information_schema.columns
--   where table_schema = 'public' and table_name = 'profiles'
--     and column_name = 'account_type';

-- ============ Rollback (solo si hiciera falta) ============
-- begin;
-- drop policy if exists "solo artistas publican canciones" on public.public_songs;
-- drop policy if exists "solo artistas crean duelos" on public.duels;
-- drop policy if exists "solo artistas participan en retos" on public.challenge_entries;
-- drop policy if exists "solo artistas crean collabs" on public.collabs;
-- drop policy if exists "solo artistas suben beats" on public.beats;
-- drop policy if exists "solo artistas escriben versos de cadena" on public.chain_verses;
-- drop policy if exists "solo artistas escriben la palabra del día" on public.word_bars;
-- alter table public.profiles drop column if exists account_type;
-- commit;
