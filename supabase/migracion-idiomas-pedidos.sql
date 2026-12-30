-- Idiomas que faltan: cuántos móviles llegan con uno que no tenemos y cuántas personas lo piden.
-- Solo totales por día e idioma: no se guarda quién, ni desde dónde. Se borra al año. Se deshace con deshacer-idiomas-pedidos.sql.
begin;
create table public.idiomas_pedidos (
  dia date not null default (now() at time zone 'Europe/Madrid')::date,
  codigo text not null check (codigo ~ '^[a-z]{2,3}$'),
  vistos integer not null default 0 check (vistos >= 0),
  pedidos integer not null default 0 check (pedidos >= 0),
  primary key (dia, codigo)
);
alter table public.idiomas_pedidos enable row level security;
revoke all on public.idiomas_pedidos from public, anon, authenticated;

-- El aviso nuevo se añade a la lista que haya, sin quitar ninguno.
do $c$ declare d text := (select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.notices'::regclass and conname='notices_kind_check'); begin
  if d is null then raise exception 'falta notices_kind_check'; end if;
  if position('''idioma''' in d) = 0 then
    execute 'alter table public.notices drop constraint notices_kind_check';
    execute 'alter table public.notices add constraint notices_kind_check ' || replace(d, '''dedic''::text', '''dedic''::text, ''idioma''::text');
  end if;
end $c$;

-- Suma uno. Topes por día para que nadie pueda llenarlo: 60 idiomas distintos y 2000 por idioma.
-- Avisa a la administración la primera vez que aparece un idioma, y al llegar a 1, 10, 50 y 200 peticiones.
create function public.idioma_apunta(p_codigo text, p_pide boolean) returns void
language plpgsql security definer set search_path to '' as $f$
declare h date := (now() at time zone 'Europe/Madrid')::date; nuevo boolean; tot bigint; hecho boolean := false;
begin
  if p_codigo is null or p_codigo !~ '^[a-z]{2,3}$' then return; end if;
  if exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('idioma_apunta', 0));
  delete from public.idiomas_pedidos where dia < h - 366;
  if not exists (select 1 from public.idiomas_pedidos where dia = h and codigo = p_codigo)
     and (select count(*) from public.idiomas_pedidos where dia = h) >= 60 then return; end if;
  nuevo := not exists (select 1 from public.idiomas_pedidos where codigo = p_codigo);
  insert into public.idiomas_pedidos as i (dia, codigo, vistos, pedidos)
    values (h, p_codigo, case when p_pide then 0 else 1 end, case when p_pide then 1 else 0 end)
    on conflict (dia, codigo) do update set vistos = i.vistos + excluded.vistos, pedidos = i.pedidos + excluded.pedidos
      where i.vistos + i.pedidos < 2000
    returning true into hecho;
  if hecho is not true then return; end if;
  select sum(pedidos) into tot from public.idiomas_pedidos where codigo = p_codigo;
  if nuevo or (p_pide and tot in (1, 10, 50, 200)) then
    insert into public.notices (user_id, kind, from_name, ref)
      select a.user_id, 'idioma', 'Lyricist', upper(p_codigo) || case when tot > 0 then ' · ' || tot else '' end from public.app_admins a;
  end if;
end $f$;
revoke execute on function public.idioma_apunta(text, boolean) from public;
grant execute on function public.idioma_apunta(text, boolean) to anon, authenticated;

create function public.idioma_resumen() returns table (codigo text, vistos bigint, pedidos bigint)
language plpgsql stable security definer set search_path to '' as $f$
begin
  if not exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) then raise exception 'no_permitido'; end if;
  return query select i.codigo, sum(i.vistos)::bigint, sum(i.pedidos)::bigint from public.idiomas_pedidos i group by i.codigo order by 3 desc, 2 desc limit 60;
end $f$;
revoke execute on function public.idioma_resumen() from public, anon;
grant execute on function public.idioma_resumen() to authenticated;
commit;
