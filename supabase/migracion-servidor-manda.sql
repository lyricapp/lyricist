-- El servidor manda: fechas, firmas y metal de la chapa. Aplicar DESPUÉS de migracion-fecha-canciones.sql.
-- 1) Sello: created_at/updated_at los pone el reloj del servidor y el nombre y el @ salen del perfil, no de la app.
-- 2) Chapa del rol: el metal se calcula aquí con días reales de calendario; lo que mande la app en trophies.mt se ignora.
-- 3) Votos de duelo: solo cuentas con un día de vida.
-- Panel de Supabase, service_role y las funciones propias (security definer) no quedan limitados.
begin;
set local lock_timeout='5s';

create function public.sello() returns trigger language plpgsql set search_path = '' as $$
declare j jsonb := to_jsonb(new); o jsonb; p jsonb := '{}'; q record; id_ boolean := 'identidad' = any(tg_argv);
begin
  if current_user not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' then
    if j ? 'created_at' then p := p || jsonb_build_object('created_at', now()); end if;
    if id_ then
      select r.name, r.handle into q from public.profiles r where r.user_id = (j->>'user_id')::uuid;
      p := p || jsonb_build_object('name', q.name, 'handle', q.handle);
    end if;
    if tg_table_name = 'opinion_requests' then p := p || jsonb_build_object('expires_at', now() + interval '14 days'); end if;
  else
    o := to_jsonb(old);
    if j ? 'created_at' then p := p || jsonb_build_object('created_at', o->'created_at'); end if;
    if id_ then p := p || jsonb_build_object('name', o->'name', 'handle', o->'handle'); end if;
    if tg_table_name = 'opinion_requests' then p := p || jsonb_build_object('expires_at', o->'expires_at'); end if;
    if tg_table_name = 'word_bars' then p := p || jsonb_build_object('day', o->'day', 'word', o->'word'); end if;
  end if;
  if j ? 'updated_at' then p := p || jsonb_build_object('updated_at', now()); end if;
  return jsonb_populate_record(new, p);
end $$;
revoke all on function public.sello() from public, anon, authenticated;
do $$ declare t text; begin
  -- «a_» para que vaya antes que los disparadores que ya había en cada tabla
  foreach t in array array['beats','chains','chain_verses','opinion_notes','word_bars'] loop
    execute format('create trigger a_sello before insert or update on public.%I for each row execute function public.sello(''identidad'')', t);
  end loop;
  foreach t in array array['beat_favs','beat_uses','duel_votes','duel_bars','collections','collabs','opinion_requests','reports','feedback','client_errors','user_blocks','songs','public_songs'] loop
    execute format('create trigger a_sello before insert or update on public.%I for each row execute function public.sello()', t);
  end loop;
end $$;

-- Días de escritura. marca: día que la app da por escrito; solo entra si es de ahora (tres días atrás por si se escribió sin
-- conexión), así que nadie puede fabricar meses de golpe. texto: palabras nuevas que el servidor vio llegar ese día.
create table public.escritura_marcas (
  user_id uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  previa boolean not null default false,
  vista_at timestamptz not null default now(),
  primary key (user_id, dia)
);
create table public.escritura_texto (
  user_id uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  palabras integer not null default 0,
  primary key (user_id, dia)
);
create table public.chapas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  puntos integer not null default 0,
  metal smallint not null default 0 check (metal between 0 and 5),
  at timestamptz not null default now()
);
alter table public.escritura_marcas enable row level security;
alter table public.escritura_texto enable row level security;
alter table public.chapas enable row level security;
revoke all on public.escritura_marcas, public.escritura_texto, public.chapas from public, anon, authenticated;

create function public.letra_texto(s jsonb) returns text language sql immutable set search_path = '' as $$
  select coalesce(string_agg(h->>'text', E'\n'), '') from jsonb_array_elements(case when jsonb_typeof(s->'sheets') = 'array' then s->'sheets' else '[]'::jsonb end) h
  where jsonb_typeof(h) = 'object' and coalesce(h->>'type','lyric') <> 'score' $$;
create function public.letra_palabras(t text) returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(distinct m[1] order by m[1]), '{}') from regexp_matches(regexp_replace(lower(t), '([㐀-鿿])', ' \1 ', 'g'), '([[:alnum:]''’]+)', 'g') m $$;

create function public.anotar_escritura() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_old jsonb := '[]'; n integer; hoy date := (now() at time zone 'utc')::date;
begin
  begin
    insert into public.escritura_marcas (user_id, dia)
    select distinct new.user_id, x.k::date from (
      select key k, value v from jsonb_each_text(case when jsonb_typeof(new.data#>'{st,h}') = 'object' then new.data#>'{st,h}' else '{}'::jsonb end) where key >= '2026-12-28'
      union all
      select key, value from jsonb_each_text(case when jsonb_typeof(new.data#>'{st,d}') = 'object' then new.data#>'{st,d}' else '{}'::jsonb end) where key < '2026-12-28') x
    where x.k in (select to_char(hoy + g, 'YYYY-MM-DD') from generate_series(-3, 1) g) and x.v ~ '^[0-9]{1,6}(\.[0-9]+)?$' and x.v::numeric >= 10
    on conflict do nothing;
    if jsonb_typeof(new.data->'songs') = 'array' then
      if tg_op = 'UPDATE' and jsonb_typeof(old.data->'songs') = 'array' then v_old := old.data->'songs'; end if;
      if v_old is distinct from new.data->'songs' then
        select coalesce(sum(cardinality(array(select unnest(public.letra_palabras(public.letra_texto(s))) except
                 select unnest(public.letra_palabras(public.letra_texto(o)))))), 0) into n
        from jsonb_array_elements(new.data->'songs') s
        left join jsonb_array_elements(v_old) o on o->>'id' = s->>'id'
        where jsonb_typeof(s) = 'object' and s is distinct from o;
        if n > 0 then
          insert into public.escritura_texto as e (user_id, dia, palabras) values (new.user_id, hoy, least(n, 100000))
          on conflict (user_id, dia) do update set palabras = least(e.palabras + excluded.palabras, 100000);
        end if;
      end if;
    end if;
  exception when others then
    raise warning 'anotar_escritura: %', sqlerrm;
  end;
  return null;
end $$;
create trigger anotar_escritura after insert or update of data on public.user_data
  for each row execute function public.anotar_escritura();

-- Mismas reglas que explica la app: 1 por día escrito, 3 por canción terminada y 5 más si se publica; las canciones
-- no pasan del doble de los días. Un día de texto respalda como mucho cuatro marcas (lo escrito sin conexión).
create function public.calcular_chapa(p_user uuid) returns table (puntos integer, metal smallint)
language plpgsql security definer set search_path = '' as $$
declare d integer; n integer; pt integer; m smallint;
begin
  select (count(*) filter (where e.previa)) + least(count(*) filter (where not e.previa),
      (select coalesce(sum(least(t.palabras / 10, 4)), 0) from public.escritura_texto t where t.user_id = p_user))
    into d from public.escritura_marcas e where e.user_id = p_user;
  select coalesce(sum(z.v), 0) into n from (
    select max(case when y.pub then 8 else 3 end) v from (
      select public.letra_palabras(public.letra_texto(s)) w,
        coalesce(s->>'pub','') not in ('','false','0') or s#>>'{info,status}' = '3' pub,
        (select coalesce(sum(case when h ? 'hc' and h->>'hc' ~ '^[0-9]{1,9}$' then (h->>'hc')::numeric else 0 end), 0) from jsonb_array_elements(s->'sheets') h where coalesce(h->>'text','') <> '' and coalesce(h->>'type','lyric') <> 'score') c,
        (select coalesce(sum(char_length(regexp_replace(h->>'text', '[^[:alnum:]]', '', 'g'))), 0) from jsonb_array_elements(s->'sheets') h where coalesce(h->>'text','') <> '' and coalesce(h->>'type','lyric') <> 'score') l,
        (select coalesce(sum(case when h->>'hc' is null then char_length(regexp_replace(h->>'text', '[^[:alnum:]]', '', 'g')) when h->>'pc' ~ '^[0-9]{1,9}$' then (h->>'pc')::numeric else 0 end), 0) from jsonb_array_elements(s->'sheets') h where coalesce(h->>'text','') <> '' and coalesce(h->>'type','lyric') <> 'score') p
      from public.user_data u cross join lateral jsonb_array_elements(case when jsonb_typeof(u.data->'songs') = 'array' then u.data->'songs' else '[]'::jsonb end) s
      join public.song_births b on b.user_id = p_user and b.song_id = s->>'id' and (b.previa or b.born_at < now() - interval '20 hours')
      where u.user_id = p_user and jsonb_typeof(s->'sheets') = 'array'
        and (s#>>'{info,status}' in ('2','3') or coalesce(s->>'pub','') not in ('','false','0'))) y
    where cardinality(y.w) >= 20 and y.l > 0 and y.p <= y.l * 0.4 and y.c >= y.l * 0.6
    group by y.w) z;
  pt := d + least(n, 2 * d);
  m := case when pt >= 400 then 5 when pt >= 180 then 4 when pt >= 70 then 3 when pt >= 25 then 2 when pt >= 8 then 1 else 0 end;
  insert into public.chapas as c (user_id, puntos, metal) values (p_user, pt, m)
    on conflict (user_id) do update set puntos = excluded.puntos, metal = greatest(c.metal, excluded.metal), at = now()
    returning c.puntos, c.metal into pt, m;
  update public.profiles r set trophies = r.trophies || jsonb_build_object('mt', m)
    where r.user_id = p_user and r.trophies->'mt' is distinct from to_jsonb(m);
  return query select pt, m;
end $$;
-- La app pide la suya y no puede decir de quién.
create function public.mi_chapa() returns table (puntos integer, metal smallint)
language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid());
begin
  if u is null then raise exception 'no_sesion' using errcode = '42501'; end if;
  return query select c.puntos, c.metal from public.chapas c where c.user_id = u and c.at > now() - interval '20 seconds';
  if not found then return query select x.puntos, x.metal from public.calcular_chapa(u) x; end if;
end $$;

-- Perfil: fechas del servidor y metal del servidor, mande lo que mande la app.
create function public.perfil_sello() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((select auth.role()), '') not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' then new.created_at := now(); else new.created_at := old.created_at; end if;
  new.updated_at := now();
  new.trophies := (new.trophies - 'mt') || coalesce((select jsonb_build_object('mt', c.metal) from public.chapas c where c.user_id = new.user_id), '{}'::jsonb);
  return new;
end $$;
create trigger a_sello before insert or update on public.profiles for each row execute function public.perfil_sello();

-- Un voto por cuenta ya estaba; ahora además la cuenta debe tener un día, para que no valga crear cuentas al momento.
create function public.cuenta_madura() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u where u.id = (select auth.uid()) and u.created_at < now() - interval '1 day') $$;
create policy duel_votes_cuenta_madura on public.duel_votes as restrictive for insert to authenticated with check (public.cuenta_madura());

revoke all on function public.letra_texto(jsonb), public.letra_palabras(text), public.anotar_escritura(), public.calcular_chapa(uuid),
  public.mi_chapa(), public.perfil_sello(), public.cuenta_madura() from public, anon, authenticated;
grant execute on function public.mi_chapa(), public.cuenta_madura() to authenticated;

-- Lo escrito antes de activar esto se da por bueno (hasta hoy).
insert into public.escritura_marcas (user_id, dia, previa)
select distinct u.user_id, x.key::date, true from public.user_data u, lateral (
  select key, value from jsonb_each_text(case when jsonb_typeof(u.data#>'{st,d}') = 'object' then u.data#>'{st,d}' else '{}'::jsonb end) where key < '2026-12-28'
  union all
  select key, value from jsonb_each_text(case when jsonb_typeof(u.data#>'{st,h}') = 'object' then u.data#>'{st,h}' else '{}'::jsonb end) where key >= '2026-12-28') x
where x.key ~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|30)$' and x.key not like '____-02-30' and x.key not like '____-02-29' and x.key <= to_char(now(), 'YYYY-MM-DD')
  and x.value ~ '^[0-9]{1,6}(\.[0-9]+)?$' and x.value::numeric >= 10
on conflict do nothing;
commit;
notify pgrst,'reload schema';
