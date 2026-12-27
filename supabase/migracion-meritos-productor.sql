-- Méritos de productor y dos arreglos. Aplicar DESPUÉS de migracion-servidor-manda.sql y ANTES de desplegar beats-r2 y la app.
-- 1) Huella: la función beats-r2 anota la huella que R2 calcula del archivo; la app no puede escribirla. Sin huella no se publica.
-- 2) Un audio, un dueño: quien publica primero un archivo se lo queda; una copia idéntica desde otra cuenta se rechaza.
--    Reclamación: borrar su fila de beat_dueno en el panel y retirar el beat que no toca.
-- 3) La chapa también sube produciendo (meritos_productor), y el metal solo viaja al perfil si hay rol a la vista.
begin;
set local lock_timeout='5s';

create table public.beat_huellas (
  path text primary key check (char_length(path) <= 200),
  user_id uuid not null references auth.users(id) on delete cascade,
  etag text not null check (char_length(etag) between 8 and 80),
  play text check (char_length(play) between 8 and 80),
  bytes bigint not null check (bytes > 0),
  at timestamptz not null default now()
);
create index beat_huellas_user_idx on public.beat_huellas (user_id);
create table public.beat_dueno (
  etag text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index beat_dueno_user_idx on public.beat_dueno (user_id);
alter table public.beat_huellas enable row level security;
alter table public.beat_dueno enable row level security;
revoke all on public.beat_huellas, public.beat_dueno from public, anon, authenticated;

-- Solo la llama beats-r2 (service_role). Lo ya anotado de una ruta no se cambia. Devuelve si el audio es de otra cuenta.
create function public.sellar_beat(p_user uuid, p_path text, p_etag text, p_play text, p_bytes bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if split_part(p_path, '/', 1) <> p_user::text then raise exception 'ruta_ajena' using errcode = '42501'; end if;
  insert into public.beat_huellas (path, user_id, etag, play, bytes) values (p_path, p_user, p_etag, p_play, p_bytes) on conflict (path) do nothing;
  return exists (select 1 from public.beat_huellas h join public.beat_dueno d on d.etag in (h.etag, h.play)
    where h.path = p_path and d.user_id <> p_user);
end $$;

-- «c_» para que vaya después del sello y de beats_bu, que ya fijan dueño y ruta.
create function public.beat_original() returns trigger language plpgsql security definer set search_path = '' as $$
declare h public.beat_huellas;
begin
  if coalesce((select auth.role()), '') not in ('anon','authenticated') or new.status is distinct from 'published' then return new; end if;
  if tg_op = 'UPDATE' and old.status = 'published' and old.path = new.path then return new; end if;
  select * into h from public.beat_huellas x where x.path = new.path and x.user_id = new.user_id;
  if not found then raise exception 'sin_huella' using errcode = 'P0001'; end if;
  -- La clave primaria decide si dos cuentas publican lo mismo a la vez. En orden, para que no se bloqueen entre sí.
  insert into public.beat_dueno (etag, user_id) select e, new.user_id from (select distinct unnest(array[h.etag, h.play]) e) z
    where e is not null order by e on conflict (etag) do nothing;
  if exists (select 1 from public.beat_dueno d where d.etag in (h.etag, h.play) and d.user_id <> new.user_id) then
    raise exception 'beat_ajeno' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger c_original before insert or update on public.beats for each row execute function public.beat_original();

create function public.beat_huella_fuera() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.beat_huellas h where h.path = old.path and not exists (select 1 from public.beats b where b.path = old.path);
  return null;
end $$;
create trigger d_huella_fuera after delete on public.beats for each row execute function public.beat_huella_fuera();

-- 3 por beat publicado y a la vista (uno por día y tres por semana; 400 KB o más, y tras 20 horas) y 1 por cada persona que lo
-- usa, hasta doblar lo de los beats. Una misma persona cuenta como mucho 3 veces; su cuenta debía tener 7 días y haber escrito
-- 3 días. Sin usos de otras personas, los beats no pasan de 70 (plata).
create function public.meritos_productor(p_user uuid) returns integer language sql stable security definer set search_path = '' as $$
  with mios as (
    select b.id, d.at from public.beats b
    join public.beat_huellas h on h.path = b.path and h.user_id = b.user_id and h.bytes >= 400000
    join public.beat_dueno d on d.etag = h.etag and d.user_id = b.user_id
    where b.user_id = p_user and b.status = 'published' and d.at < now() - interval '20 hours'),
  sem as (select least(count(distinct (at at time zone 'utc')::date), 3) * 3 v from mios group by date_trunc('week', at at time zone 'utc')),
  per as (
    select least(count(*), 3) v from public.beat_uses u join mios m on m.id = u.beat_id join auth.users a on a.id = u.user_id
    where u.user_id <> p_user and u.created_at < now() - interval '20 hours' and a.created_at <= u.created_at - interval '7 days'
      and (select count(*) from public.escritura_marcas e where e.user_id = u.user_id) >= 3
      and not exists (select 1 from public.user_blocks k where (k.blocker = p_user and k.blocked = u.user_id) or (k.blocker = u.user_id and k.blocked = p_user))
    group by u.user_id),
  t as (select coalesce((select sum(v) from sem), 0) b, coalesce((select sum(v) from per), 0) u)
  select (x + least(u, x))::integer from (select least(b, 70 + 4 * u) x, u from t) z $$;

create or replace function public.calcular_chapa(p_user uuid) returns table (puntos integer, metal smallint)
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
  pt := d + least(n, 2 * d) + public.meritos_productor(p_user);
  m := case when pt >= 400 then 5 when pt >= 180 then 4 when pt >= 70 then 3 when pt >= 25 then 2 when pt >= 8 then 1 else 0 end;
  insert into public.chapas as c (user_id, puntos, metal) values (p_user, pt, m)
    on conflict (user_id) do update set puntos = excluded.puntos, metal = greatest(c.metal, excluded.metal), at = now()
    returning c.puntos, c.metal into pt, m;
  update public.profiles r set trophies = r.trophies || jsonb_build_object('mt', m)
    where r.user_id = p_user and jsonb_array_length(r.roles) > 0 and r.trophies->'mt' is distinct from to_jsonb(m);
  return query select pt, m;
end $$;

create or replace function public.perfil_sello() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((select auth.role()), '') not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' then new.created_at := now(); else new.created_at := old.created_at; end if;
  new.updated_at := now();
  new.trophies := (new.trophies - 'mt') || coalesce((select jsonb_build_object('mt', c.metal) from public.chapas c where c.user_id = new.user_id and jsonb_array_length(new.roles) > 0), '{}'::jsonb);
  return new;
end $$;

revoke all on function public.sellar_beat(uuid, text, text, text, bigint), public.beat_original(), public.beat_huella_fuera(), public.meritos_productor(uuid) from public, anon, authenticated;
grant execute on function public.sellar_beat(uuid, text, text, text, bigint) to service_role;
grant select on public.beat_huellas to service_role;

-- Perfiles sin rol a la vista: fuera el metal que quedó escrito.
update public.profiles set trophies = trophies - 'mt' where jsonb_array_length(roles) = 0 and trophies ? 'mt';
commit;
notify pgrst,'reload schema';
