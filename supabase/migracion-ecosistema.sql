-- Lyricist · Ecosistema: copia temporal de los datos públicos de YouTube (canal y últimos vídeos).
-- Evita preguntar a YouTube en cada visita. Solo la toca la función eco-youtube; la app no puede leerla ni escribirla.
begin;
create table public.eco_cache (
  clave text primary key check (char_length(clave) between 3 and 120),
  datos jsonb,
  at timestamptz not null default now()
);
create index eco_cache_at on public.eco_cache (at);
alter table public.eco_cache enable row level security;
revoke all on public.eco_cache from public, anon, authenticated;
grant select, insert, update, delete on public.eco_cache to service_role;
comment on table public.eco_cache is 'Copia de datos públicos de YouTube. Se renueva cada 12 h y se borra a los 29 días.';
commit;
