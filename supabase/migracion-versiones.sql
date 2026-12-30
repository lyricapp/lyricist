begin;

create table if not exists public.versiones (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cancion text not null check (char_length(cancion) between 1 and 80),
  parte text not null check (parte ~ '^[lm]:' and char_length(parte) between 3 and 90),
  t bigint not null check (t between 1577836800000 and 4102444800000),
  marca boolean not null default false,
  nombre text not null default '' check (char_length(nombre) <= 40),
  dato text not null check (char_length(dato) between 1 and 120000),
  primary key (user_id, cancion, parte, t)
);
alter table public.versiones enable row level security;
revoke all on public.versiones from public, anon, authenticated;
grant select, delete on public.versiones to authenticated;
drop policy if exists versiones_lee on public.versiones;
create policy versiones_lee on public.versiones for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists versiones_borra on public.versiones;
create policy versiones_borra on public.versiones for delete to authenticated using (user_id = (select auth.uid()));

create or replace function public.versiones_sube(p jsonb) returns integer
language plpgsql security definer set search_path = '' as $f$
declare yo uuid := auth.uid(); n integer; peso bigint;
begin
  if yo is null or not public.es_elite(yo) then raise exception 'no' using errcode = '42501'; end if;
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) not between 1 and 40 or pg_column_size(p) > 2000000 then raise exception 'mal' using errcode = '22023'; end if;
  select coalesce(sum(pg_column_size(v.dato)), 0) into peso from public.versiones v where v.user_id = yo;
  if peso > 41943040 then raise exception 'lleno' using errcode = '53100'; end if;
  insert into public.versiones as v (user_id, cancion, parte, t, marca, nombre, dato)
  select distinct on (x ->> 'c', x ->> 'p', x ->> 't') yo, x ->> 'c', x ->> 'p', (x ->> 't')::bigint, coalesce((x ->> 'k')::boolean, false), left(btrim(coalesce(x ->> 'n', '')), 40), x ->> 'd'
  from jsonb_array_elements(p) with ordinality e(x, o)
  order by x ->> 'c', x ->> 'p', x ->> 't', o desc
  on conflict (user_id, cancion, parte, t) do nothing;
  get diagnostics n = row_count;
  return n;
end $f$;

create or replace function public.version_nombra(p_cancion text, p_parte text, p_t bigint, p_nombre text) returns boolean
language plpgsql security definer set search_path = '' as $f$
declare yo uuid := auth.uid();
begin
  if yo is null or not public.es_elite(yo) then raise exception 'no' using errcode = '42501'; end if;
  update public.versiones v set nombre = left(btrim(coalesce(p_nombre, '')), 40) where v.user_id = yo and v.cancion = p_cancion and v.parte = p_parte and v.t = p_t;
  return found;
end $f$;

revoke all on function public.versiones_sube(jsonb), public.version_nombra(text, text, bigint, text) from public, anon, authenticated;
grant execute on function public.versiones_sube(jsonb), public.version_nombra(text, text, bigint, text) to authenticated;

commit;
