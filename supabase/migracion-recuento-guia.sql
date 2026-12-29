-- Recuento de «Tu primera canción»: cuántos móviles llegan a cada paso y qué beat eligen.
-- Solo totales por día: no se guarda quién, ni desde dónde, ni a qué hora. Se borra a los seis meses.
create table if not exists public.guia_recuento (
  dia date not null default (now() at time zone 'Europe/Madrid')::date,
  paso text not null check (paso in ('1','2','3','4','5','b-reggaeton','b-hiphop','b-trap','b-afrobeat','b-propio')),
  n integer not null default 0 check (n >= 0),
  primary key (dia, paso)
);
alter table public.guia_recuento enable row level security;
revoke all on public.guia_recuento from public, anon, authenticated;

-- Suma uno a cada paso. Las cuentas de app_admins no cuentan. Tope diario por paso, para que nadie pueda inflarlo sin fin.
create or replace function public.guia_contar(p_pasos text[]) returns void
language plpgsql security definer set search_path to '' as $f$
declare h date := (now() at time zone 'Europe/Madrid')::date;
begin
  if p_pasos is null or cardinality(p_pasos) > 12 then return; end if;
  if exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) then return; end if;
  delete from public.guia_recuento where dia < h - 183;
  insert into public.guia_recuento as g (dia, paso, n)
  select h, v.p, 1 from (select distinct u.p from unnest(p_pasos) as u(p)
    where u.p in ('1','2','3','4','5','b-reggaeton','b-hiphop','b-trap','b-afrobeat','b-propio')) v order by v.p
  on conflict (dia, paso) do update set n = g.n + 1 where g.n < 5000;
end $f$;
revoke execute on function public.guia_contar(text[]) from public;
grant execute on function public.guia_contar(text[]) to anon, authenticated;

-- Totales de los últimos días, solo para las cuentas de app_admins.
create or replace function public.guia_resumen(p_dias integer default 30) returns table (paso text, n bigint)
language plpgsql stable security definer set search_path to '' as $f$
begin
  if not exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) then raise exception 'no_permitido'; end if;
  return query select g.paso, sum(g.n)::bigint from public.guia_recuento g
    where g.dia > (now() at time zone 'Europe/Madrid')::date - least(greatest(coalesce(p_dias,30),1),183) group by g.paso;
end $f$;
revoke execute on function public.guia_resumen(integer) from public, anon;
grant execute on function public.guia_resumen(integer) to authenticated;
