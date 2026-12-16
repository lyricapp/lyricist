-- Corrección del estado de ánimo en el perfil público (2026-12-16)
--
-- Causa: la columna profiles.account_type (añadida con los tipos de cuenta
-- oyente/artista) quedó sin permiso SELECT por columna para anon/authenticated,
-- a diferencia de todas las demás columnas públicas de profiles.
-- El upsert de publicación (INSERT ... ON CONFLICT DO UPDATE) necesita ese
-- permiso para las columnas que actualiza, así que Supabase rechazaba la
-- publicación entera con 42501 «permission denied for table profiles» y el
-- perfil público nunca se actualizaba (el ánimo quedaba congelado).
--
-- Esta migración ya está aplicada en Supabase (profiles_account_type_select_grant).
-- account_type es público por diseño: se muestra en el perfil público
-- (insignia de oyente). Las políticas RLS de fila no cambian.
--
-- Reversión (no recomendada: volvería el fallo):
-- revoke select (account_type) on public.profiles from anon, authenticated;

grant select (account_type) on public.profiles to anon, authenticated;
