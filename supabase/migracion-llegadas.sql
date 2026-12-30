-- De qué red llegan las visitas: un número por día y procedencia, sin guardar quién. Se borra al año.
-- user_id = el artista cuyo perfil se visita; null = la app en general. Se deshace con deshacer-llegadas.sql.
begin;
create table public.llegadas (
  user_id uuid references auth.users(id) on delete cascade,
  de text not null check (de in ('ig','tt','yt','wa','fb','x','sp','sc','am','tg','bu','ia','ot')),
  dia date not null default current_date,
  n integer not null default 0 check (n between 0 and 5000),
  unique nulls not distinct (user_id, de, dia)
);
alter table public.llegadas enable row level security;
revoke all on public.llegadas from public, anon, authenticated;
grant select on public.llegadas to authenticated;
grant select, delete on public.llegadas to service_role;
create policy llegadas_suyas on public.llegadas for select to authenticated using (user_id = (select auth.uid()));

create function public.llegada_apunta(p_de text, p_handle text default null) returns void
language plpgsql security definer set search_path to '' as $f$
declare d uuid; yo uuid := (select auth.uid());
begin
  if p_de is null or p_de not in ('ig','tt','yt','wa','fb','x','sp','sc','am','tg','bu','ia','ot') then return; end if;
  if exists (select 1 from public.app_admins a where a.user_id = yo) then return; end if;
  if p_handle is not null then
    select user_id into d from public.profiles where handle = p_handle and is_public;
    if d = yo then return; end if;
  end if;
  insert into public.llegadas as l (user_id, de, n) values (null, p_de, 1)
    on conflict (user_id, de, dia) do update set n = least(l.n + 1, 5000);
  if d is not null then
    insert into public.llegadas as l (user_id, de, n) values (d, p_de, 1)
      on conflict (user_id, de, dia) do update set n = least(l.n + 1, 5000);
    delete from public.llegadas where user_id = d and dia < current_date - 366;
  end if;
  delete from public.llegadas where user_id is null and dia < current_date - 366;
end $f$;
revoke execute on function public.llegada_apunta(text, text) from public;
grant execute on function public.llegada_apunta(text, text) to anon, authenticated;

create function public.llegada_resumen() returns table (de text, n bigint)
language plpgsql stable security definer set search_path to '' as $f$
begin
  if not exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) then raise exception 'no_permitido'; end if;
  return query select l.de, sum(l.n)::bigint from public.llegadas l where l.user_id is null and l.dia > current_date - 30 group by l.de;
end $f$;
revoke execute on function public.llegada_resumen() from public, anon;
grant execute on function public.llegada_resumen() to authenticated;
commit;
