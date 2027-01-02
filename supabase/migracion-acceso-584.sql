create table if not exists public.acceso_naver (
  naver_id text primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  creado_en timestamptz not null default now()
);
alter table public.acceso_naver enable row level security;
revoke all on table public.acceso_naver from anon, authenticated;
