-- Lyricist · Notificaciones push web
-- Crea las suscripciones push, el RPC de guardado y el registro anti-spam de envíos.
-- No borra ni modifica datos existentes. Se aplica entera o no se aplica (transacción).

begin;

-- Suscripciones: una fila por navegador/dispositivo suscrito.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint) between 10 and 2000),
  p256dh text not null check (char_length(p256dh) between 10 and 500),
  auth text not null check (char_length(auth) between 5 and 200),
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

-- Cada usuario solo ve y borra sus propias suscripciones.
-- El alta/actualización va por el RPC push_subscribe (security definer), que
-- reasigna el endpoint a la sesión actual si el navegador cambió de cuenta.
-- La Edge Function send-push usa la service role key (salta RLS) para enviar.
drop policy if exists push_subs_select_own on public.push_subscriptions;
create policy push_subs_select_own on public.push_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists push_subs_delete_own on public.push_subscriptions;
create policy push_subs_delete_own on public.push_subscriptions
  for delete to authenticated using (user_id = (select auth.uid()));

-- Sin privilegios peligrosos heredados (mismo criterio que la migración de correcciones).
revoke truncate, references, trigger, maintain on public.push_subscriptions from anon, authenticated;
revoke insert, update on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;

-- Guardado de la suscripción del navegador actual para la sesión actual.
create or replace function public.push_subscribe(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not_authenticated';
  end if;
  if p_endpoint is null or char_length(p_endpoint) not between 10 and 2000
     or p_p256dh is null or char_length(p_p256dh) not between 10 and 500
     or p_auth is null or char_length(p_auth) not between 5 and 200 then
    raise exception 'bad_subscription';
  end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values ((select auth.uid()), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set user_id = excluded.user_id,
        p256dh = excluded.p256dh,
        auth = excluded.auth,
        created_at = now();
end;
$$;

revoke all on function public.push_subscribe(text, text, text) from public, anon;
grant execute on function public.push_subscribe(text, text, text) to authenticated;

-- Registro de envíos para deduplicar y limitar el ritmo (solo service role).
create table if not exists public.push_sends (
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users(id) on delete cascade,
  recipient uuid not null references auth.users(id) on delete cascade,
  kind text not null check (char_length(kind) <= 20),
  ref_id text check (ref_id is null or char_length(ref_id) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists push_sends_sender_time_idx
  on public.push_sends (sender, created_at desc);
create index if not exists push_sends_dedupe_idx
  on public.push_sends (sender, recipient, kind, ref_id, created_at desc);

alter table public.push_sends enable row level security;
-- Sin políticas: nadie con anon/authenticated puede leer ni escribir.
revoke all on public.push_sends from anon, authenticated;

-- La Edge Function send-push usa el cliente service_role para verificar cada
-- evento contra la base de datos, leer las suscripciones y registrar envíos.
-- service_role salta RLS pero necesita GRANTs DML; la migración de seguridad
-- de 2026-12-14 lo dejó solo con Dxtm (truncate/references/trigger/maintain)
-- en todas las tablas, así que sin estos GRANTs la función no puede leer nada.
-- Aplicado en producción el 2026-12-15 como migración push_service_role_grants.
grant select, insert, update, delete on table
  public.follows,
  public.profiles,
  public.user_data,
  public.push_subscriptions,
  public.push_sends,
  public.duels,
  public.duel_bars,
  public.chains,
  public.chain_verses,
  public.opinion_requests,
  public.opinion_notes,
  public.beats,
  public.beat_uses,
  public.collection_items,
  public.public_songs,
  public.reactions,
  public.challenges
to service_role;

commit;

-- Verificación (opcional): deben salir las 2 políticas, la función y las 2 tablas con RLS.
-- select policyname, cmd from pg_policies where tablename = 'push_subscriptions';
-- select proname from pg_proc where proname = 'push_subscribe';
-- select relname, relrowsecurity from pg_class where relname in ('push_subscriptions','push_sends');

-- Reversión (solo si hiciera falta):
-- drop function if exists public.push_subscribe(text, text, text);
-- drop table if exists public.push_sends;
-- drop table if exists public.push_subscriptions;
