-- Detectores de obras parecidas: letras copiadas y beats repetidos (recortados, convertidos o con otro volumen).
-- Nunca bloquean ni ponen strikes: avisan a quien publica y, si publica igualmente, dejan una denuncia automática para que decida una
-- persona. Lo guardado son huellas (números sin vuelta atrás) y se borran con la obra o con la cuenta.
-- Se deshace con deshacer-detectores.sql.

-- ---------- letras ----------
-- Trozos de tres palabras seguidas (cinco caracteres en chino y japonés), sin mayúsculas, acentos, signos ni etiquetas [Estribillo].
create or replace function public.letra_trozos(p text) returns integer[]
language sql immutable parallel safe set search_path to '' as $$
  with a as (select regexp_replace(lower(normalize(regexp_replace(left(coalesce(p, ''), 20000), '\[[^\]\n]{0,40}\]', ' ', 'g'), nfkd)), '[\u0300-\u036f\u064b-\u065f\u0670\u0640]', '', 'g') t),
  b as (select regexp_replace(translate(t, 'ىةøłß', 'يهols'), '([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff])', ' \1 ', 'g') t from a),
  c as materialized (select x.v, x.o from b, unnest(regexp_split_to_array(regexp_replace(b.t, '[^\w]+', ' ', 'g'), ' ')) with ordinality x(v, o) where x.v <> ''),
  k as materialized (select coalesce(avg((v ~ '^[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]$')::integer), 0) > .5 han from c),
  d as (select v, lead(v) over w v2, lead(v, 2) over w v3, lead(v, 3) over w v4, lead(v, 4) over w v5 from c window w as (order by o))
  select coalesce(array_agg(distinct ('x' || substr(md5(case when han then concat_ws(' ', v, v2, v3, v4, v5) else concat_ws(' ', v, v2, v3) end), 1, 8))::bit(32)::integer), '{}')
    from d, k where case when han then v5 else v3 end is not null $$;

create table if not exists public.letra_huellas (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null, h integer[] not null, at timestamptz not null default now(),
  primary key (user_id, song_id));
create index if not exists letra_huellas_h on public.letra_huellas using gin (h);

-- ---------- audio ----------
-- La huella la calcula el dispositivo (huella.js): pares de picos del espectro y el momento en que suenan. Solo de archivos ya sellados.
-- Una de cada ocho parejas, siempre las mismas para el mismo sonido: con ellas se eligen los candidatos y solo esos se comparan enteros.
create or replace function public.audio_claves(p_h integer[]) returns integer[]
language sql immutable parallel safe set search_path to '' as $$
  select coalesce(array_agg(distinct x), '{}') from unnest(p_h) x where ((x::bigint * 2654435761) >> 15) & 7 = 0 $$;

create table if not exists public.audio_huellas (
  path text primary key references public.beat_huellas(path) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  h integer[] not null, t smallint[] not null, k integer[] not null, at timestamptz not null default now(),
  check (cardinality(h) = cardinality(t) and cardinality(h) between 1 and 4000));
create index if not exists audio_huellas_k on public.audio_huellas using gin (k);
create index if not exists audio_huellas_u on public.audio_huellas (user_id);

-- ---------- lo encontrado ----------
create table if not exists public.parecidos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('letra', 'audio')),
  de_user uuid not null references auth.users(id) on delete cascade, de_ref text not null,
  con_user uuid not null references auth.users(id) on delete cascade, con_ref text not null,
  grado smallint not null check (grado between 0 and 100), desde integer, desde_con integer,
  report_id uuid references public.reports(id) on delete set null, at timestamptz not null default now(),
  unique (tipo, de_user, de_ref, con_user, con_ref));
create index if not exists parecidos_con on public.parecidos (con_user);
create index if not exists parecidos_report on public.parecidos (report_id);

alter table public.letra_huellas enable row level security;
alter table public.audio_huellas enable row level security;
alter table public.parecidos enable row level security;
revoke all on public.letra_huellas, public.audio_huellas, public.parecidos from anon, authenticated;

-- ---------- buscar ----------
-- La letra publicada por otra persona que más se parece. Quien firma la canción con otra persona no se copia.
create or replace function public.letra_busca(p_user uuid, p_song text, p_h integer[])
returns table(con_user uuid, con_song text, comunes integer, grado smallint)
language sql stable security definer set search_path to '' as $$
  with yo as (select s.coauthor_id, s.coautores from public.public_songs s where s.user_id = p_user and s.song_id = p_song),
  c as (select l.user_id, l.song_id, cardinality(l.h) n, (select count(*)::integer from unnest(l.h) x where x = any(p_h)) k
    from public.letra_huellas l where cardinality(p_h) >= 12 and l.h && p_h and l.user_id <> p_user)
  select c.user_id, c.song_id, c.k, least(100, round(100.0 * c.k / least(c.n, cardinality(p_h))))::smallint
    from c join public.public_songs s on s.user_id = c.user_id and s.song_id = c.song_id
    where c.k >= 12 and (c.k >= 20 or c.k >= .2 * least(c.n, cardinality(p_h)))
      and s.coauthor_id is distinct from p_user
      and not coalesce(s.coautores @> jsonb_build_array(jsonb_build_object('u', p_user)), false)
      and not exists (select 1 from yo where yo.coauthor_id = c.user_id or yo.coautores @> jsonb_build_array(jsonb_build_object('u', c.user_id)))
    order by c.k desc, c.song_id limit 1 $$;

-- El beat publicado por otra persona que suena igual: las mismas parejas de picos, con el mismo desfase de principio a fin.
create or replace function public.audio_busca(p_user uuid, p_h integer[], p_t smallint[])
returns table(con_user uuid, con_beat uuid, comunes integer, grado smallint, desde integer, desde_con integer)
language sql stable security definer set search_path to '' as $$
  with q as materialized (select x.h, x.t from unnest(p_h, p_t) x(h, t)),
  lista as materialized (select a.path, (select count(*) from unnest(a.k) z where z in (select unnest(public.audio_claves(p_h)))) c
    from public.audio_huellas a where a.k && public.audio_claves(p_h) and a.user_id <> p_user),
  cand as materialized (select a.path, a.user_id, a.h, a.t from public.audio_huellas a join (select l.path from lista l where l.c >= 5
      and exists (select 1 from public.beats b where b.path = l.path and b.status = 'published') order by l.c desc limit 12) l on l.path = a.path),
  par as (select c.path, (a.t - q.t) dif, q.t qt, a.t at from cand c cross join lateral unnest(c.h, c.t) a(h, t) join q on q.h = a.h),
  -- desfases vecinos cuentan juntos: un recorte no cae justo en la misma rejilla
  g as (select path, dif, count(*) n, min(qt) qi, min(at) ai from par group by 1, 2),
  s as (select path, dif, sum(n) over w k, min(qi) over w qi, min(ai) over w ai from g window w as (partition by path order by dif range between 1 preceding and 1 following)),
  m as (select distinct on (path) path, k, qi, ai from s order by path, k desc)
  select c.user_id, b.id, m.k::integer, least(100, round(100.0 * m.k / least(cardinality(c.h), cardinality(p_h))))::smallint, (m.qi * .032)::integer, (m.ai * .032)::integer
    from m join cand c on c.path = m.path join lateral (select x.id from public.beats x where x.path = c.path and x.status = 'published' limit 1) b on true
    where m.k >= 50 and m.k >= .09 * least(cardinality(c.h), cardinality(p_h)) order by m.k desc limit 1 $$;

-- ---------- anotar y avisar a la cuenta fundadora ----------
create or replace function public.parecido_anota(p_tipo text, p_de uuid, p_ref text, p_con uuid, p_con_ref text, p_grado smallint, p_desde integer, p_desde_con integer)
returns void language plpgsql security definer set search_path to '' as $$
declare k uuid; r uuid;
begin
  if exists (select 1 from public.parecidos p where p.tipo = p_tipo and p.de_user = p_con and p.de_ref = p_con_ref and p.con_user = p_de and p.con_ref = p_ref) then return; end if;
  insert into public.parecidos (tipo, de_user, de_ref, con_user, con_ref, grado, desde, desde_con) values (p_tipo, p_de, p_ref, p_con, p_con_ref, p_grado, p_desde, p_desde_con)
    on conflict (tipo, de_user, de_ref, con_user, con_ref) do update set grado = greatest(public.parecidos.grado, excluded.grado) returning id, report_id into k, r;
  -- una denuncia por pareja, y como mucho diez al día por persona; el resto queda anotado
  if r is not null or (select count(*) from public.parecidos p where p.de_user = p_de and p.report_id is not null and p.at > now() - interval '1 day') >= 10 then return; end if;
  insert into public.reports (reporter, target_user, song_id, reason)
    values (null, p_de, case when p_tipo = 'audio' then 'beat:' || p_ref else p_ref end,
      case when p_tipo = 'audio' then 'Aviso automático: este beat comparte sonido con otro ya publicado (puede ser el mismo o usar el mismo loop). Compáralos antes de decidir.'
        else 'Aviso automático: esta letra coincide con otra ya publicada. Compáralas antes de decidir.' end) returning id into r;
  update public.parecidos set report_id = r where id = k;
end $$;

create or replace function public.letra_vigila() returns trigger
language plpgsql security definer set search_path to '' as $$
declare v integer[]; m record;
begin
  -- pase lo que pase aquí, publicar no falla
  begin
    if tg_op = 'DELETE' then
      delete from public.letra_huellas where user_id = old.user_id and song_id = old.song_id;
      delete from public.parecidos p where p.tipo = 'letra' and p.report_id is null and ((p.de_user = old.user_id and p.de_ref = old.song_id) or (p.con_user = old.user_id and p.con_ref = old.song_id));
      return null;
    end if;
    if tg_op = 'UPDATE' and new.lyrics is not distinct from old.lyrics then return null; end if;
    v := public.letra_trozos(new.lyrics);
    if cardinality(v) < 12 then delete from public.letra_huellas where user_id = new.user_id and song_id = new.song_id; return null; end if;
    insert into public.letra_huellas (user_id, song_id, h) values (new.user_id, new.song_id, v) on conflict (user_id, song_id) do update set h = excluded.h;
    select * into m from public.letra_busca(new.user_id, new.song_id, v);
    if found then perform public.parecido_anota('letra', new.user_id, new.song_id, m.con_user, m.con_song, m.grado, null, null); end if;
  exception when others then raise warning 'letra_vigila: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists f_letra_vigila on public.public_songs;
create trigger f_letra_vigila after insert or delete or update of lyrics on public.public_songs for each row execute function public.letra_vigila();

create or replace function public.audio_vigila() returns trigger
language plpgsql security definer set search_path to '' as $$
declare a public.audio_huellas; m record;
begin
  begin
    if new.status is distinct from 'published' or (tg_op = 'UPDATE' and old.status = 'published' and old.path = new.path) then return null; end if;
    select * into a from public.audio_huellas x where x.path = new.path and x.user_id = new.user_id;
    if not found then return null; end if;
    select * into m from public.audio_busca(new.user_id, a.h, a.t);
    if found then perform public.parecido_anota('audio', new.user_id, new.id::text, m.con_user, m.con_beat::text, m.grado, m.desde, m.desde_con); end if;
  exception when others then raise warning 'audio_vigila: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists f_audio_vigila on public.beats;
create trigger f_audio_vigila after insert or update of status, path on public.beats for each row execute function public.audio_vigila();

-- ---------- lo que llama la app ----------
-- Antes de publicar: ¿se parece a algo público? De un perfil privado o bloqueado solo se dice que existe, no de quién es.
create or replace function public.letra_parecida(p_song text, p_lyrics text)
returns table(grado smallint, titulo text, handle text)
language plpgsql stable security definer set search_path to '' as $$
declare u uuid := (select auth.uid()); m record;
begin
  if u is null then raise exception 'no_permitido' using errcode = '42501'; end if;
  select * into m from public.letra_busca(u, p_song, public.letra_trozos(p_lyrics));
  if not found then return; end if;
  return query select m.grado, case when v.ok then s.title end, case when v.ok then p.handle end
    from public.public_songs s left join public.profiles p on p.user_id = s.user_id
    cross join lateral (select coalesce(p.is_public, false) and not public.is_blocked_pair(s.user_id, u) ok) v
    where s.user_id = m.con_user and s.song_id = m.con_song;
end $$;

create or replace function public.beat_parecido(p_path text, p_h integer[], p_t smallint[])
returns table(grado smallint, titulo text, handle text, desde integer, desde_con integer)
language plpgsql security definer set search_path to '' as $$
declare u uuid := (select auth.uid()); m record;
begin
  if u is null or not exists (select 1 from public.beat_huellas b where b.path = p_path and b.user_id = u) then raise exception 'no_permitido' using errcode = '42501'; end if;
  if cardinality(p_h) not between 1 and 4000 or cardinality(p_t) <> cardinality(p_h) or array_position(p_h, null) is not null or array_position(p_t, null) is not null then raise exception 'huella_mala' using errcode = '22023'; end if;
  -- una huella con la misma pareja repetida sin fin haría lenta la búsqueda de los demás
  if exists (select 1 from unnest(p_h) x group by x having count(*) > 16) then raise exception 'huella_mala' using errcode = '22023'; end if;
  insert into public.audio_huellas (path, user_id, h, t, k) values (p_path, u, p_h, p_t, public.audio_claves(p_h)) on conflict (path) do nothing;
  select * into m from public.audio_busca(u, p_h, p_t);
  if not found then return; end if;
  return query select m.grado, case when v.ok then b.title end, case when v.ok then p.handle end, m.desde, m.desde_con
    from public.beats b left join public.profiles p on p.user_id = b.user_id
    cross join lateral (select coalesce(p.is_public, false) and not public.is_blocked_pair(b.user_id, u) ok) v where b.id = m.con_beat;
end $$;

-- Solo la cuenta fundadora: las dos obras lado a lado, desde la denuncia automática.
create or replace function public.ver_parecido(p_report uuid)
returns table(tipo text, grado smallint, titulo text, desde timestamptz, seg integer, con_titulo text, con_nombre text, con_handle text, con_desde timestamptz, con_seg integer, versos text[], sigue boolean, beats uuid[])
language plpgsql stable security definer set search_path to '' as $$
declare q public.parecidos; a text; b text;
begin
  if (select auth.uid()) is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido'; end if;
  select * into q from public.parecidos x where x.report_id = p_report;
  if not found then return; end if;
  if q.tipo = 'letra' then
    select s.lyrics into a from public.public_songs s where s.user_id = q.de_user and s.song_id = q.de_ref;
    select s.lyrics into b from public.public_songs s where s.user_id = q.con_user and s.song_id = q.con_ref;
    return query select q.tipo, q.grado, s.title, l.at, null::integer, z.title, p.name, p.handle, k.at, null::integer,
      (select array_agg(w.v order by w.o) from (select v.v, v.o from regexp_split_to_table(coalesce(a, ''), '\n') with ordinality v(v, o)
        cross join lateral (select public.letra_trozos(v.v) t) x
        where cardinality(x.t) > 0 and (select count(*) from unnest(x.t) y where y = any(public.letra_trozos(b))) * 2 >= cardinality(x.t) order by v.o limit 14) w), z.song_id is not null, null::uuid[]
      from (select 1) u left join public.public_songs s on s.user_id = q.de_user and s.song_id = q.de_ref
      left join public.public_songs z on z.user_id = q.con_user and z.song_id = q.con_ref
      left join public.letra_huellas l on l.user_id = q.de_user and l.song_id = q.de_ref
      left join public.letra_huellas k on k.user_id = q.con_user and k.song_id = q.con_ref
      left join public.profiles p on p.user_id = q.con_user;
  else
    return query select q.tipo, q.grado, s.title, s.created_at, q.desde, z.title, p.name, p.handle, z.created_at, q.desde_con, null::text[], z.id is not null, array_remove(array[s.id, z.id], null)
      from (select 1) u left join public.beats s on s.id::text = q.de_ref left join public.beats z on z.id::text = q.con_ref left join public.profiles p on p.user_id = q.con_user;
  end if;
end $$;

revoke all on function public.letra_trozos(text), public.audio_claves(integer[]), public.letra_busca(uuid, text, integer[]), public.audio_busca(uuid, integer[], smallint[]),
  public.parecido_anota(text, uuid, text, uuid, text, smallint, integer, integer), public.letra_vigila(), public.audio_vigila(),
  public.letra_parecida(text, text), public.beat_parecido(text, integer[], smallint[]), public.ver_parecido(uuid) from public, anon, authenticated;
grant execute on function public.letra_parecida(text, text), public.beat_parecido(text, integer[], smallint[]), public.ver_parecido(uuid) to authenticated;

-- Las letras que ya estaban publicadas, con su fecha. No genera avisos.
insert into public.letra_huellas (user_id, song_id, h, at)
  select s.user_id, s.song_id, z.h, s.updated_at from public.public_songs s cross join lateral (select public.letra_trozos(s.lyrics) h) z where cardinality(z.h) >= 12 on conflict do nothing;
