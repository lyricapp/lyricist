-- Lyricist · Vídeos anunciados en Explorar. Solo los toca la función banner-video;
-- la app no puede leer ni escribir esta tabla directamente.
begin;
create table public.banners_video (
  id uuid primary key,
  created_by uuid references auth.users (id) on delete set null,
  titulo text not null check (char_length(titulo) between 1 and 120),
  boton text not null default '' check (char_length(boton) <= 40),
  destino text not null default '' check (char_length(destino) <= 500 and (destino in ('', 'reto', 'perfil', 'componer', 'instalar') or destino ~ '^https://')),
  segundos numeric(4,1) not null check (segundos > 0 and segundos <= 31),
  bytes integer not null check (bytes between 1 and 10485760),
  sonido boolean not null default false,
  activo boolean not null default true,
  termina_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index banners_video_created_by on public.banners_video (created_by);
alter table public.banners_video enable row level security;
revoke all on public.banners_video from public, anon, authenticated;
grant select, insert, update, delete on public.banners_video to service_role;
comment on table public.banners_video is 'Vídeos 2:1 que Lyricist anuncia en Explorar. Archivos en R2, carpeta banners/.';
commit;
