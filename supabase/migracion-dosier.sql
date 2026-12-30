begin;
create table if not exists public.dosier_numeros (
  numero integer primary key check (numero between 1 and 999999),
  user_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.dosier_numeros enable row level security;
revoke all on public.dosier_numeros from public, anon, authenticated;

create table if not exists public.dosier (
  user_id uuid primary key references auth.users(id) on delete cascade,
  numero integer not null unique references public.dosier_numeros(numero),
  activo boolean not null default false,
  bio text not null default '' check (char_length(bio) <= 800),
  foto text not null default '' check (char_length(foto) <= 120),
  foto_w integer not null default 0 check (foto_w between 0 and 6000),
  foto_h integer not null default 0 check (foto_h between 0 and 6000),
  hitos text[] not null default '{}' check (cardinality(hitos) <= 4),
  canciones text[] not null default '{}' check (cardinality(canciones) <= 5),
  contacto text not null default '' check (char_length(contacto) <= 80),
  correo text not null default '' check (char_length(correo) <= 120),
  tel text not null default '' check (char_length(tel) <= 24),
  wa boolean not null default false,
  idioma smallint not null default 0 check (idioma between 0 and 6),
  updated_at timestamptz not null default now()
);
alter table public.dosier enable row level security;
revoke all on public.dosier from public, anon, authenticated;
grant select on public.dosier to authenticated;
drop policy if exists dosier_mio on public.dosier;
create policy dosier_mio on public.dosier for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.dosier_pon(p jsonb) returns integer
language plpgsql security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid()); h text[]; c text[]; f text; m text; t text; a timestamptz := now(); nu integer;
begin
  if yo is null or not public.es_elite(yo) then raise exception 'dosier' using errcode = '42501'; end if;
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 20000 then raise exception 'dosier' using errcode = '22023'; end if;
  select coalesce(array_agg(left(v.x, 110) order by v.o), '{}') into h from (
    select btrim(e.value) x, e.ordinality o from jsonb_array_elements_text(case when jsonb_typeof(p -> 'hitos') = 'array' then p -> 'hitos' else '[]' end) with ordinality e
    where btrim(e.value) <> '' order by 2 limit 4) v;
  select coalesce(array_agg(v.x order by v.o), '{}') into c from (
    select e.value x, min(e.ordinality) o from jsonb_array_elements_text(case when jsonb_typeof(p -> 'canciones') = 'array' then p -> 'canciones' else '[]' end) with ordinality e
    where exists (select 1 from public.public_songs s where s.user_id = yo and s.song_id = e.value) group by 1 order by 2 limit 5) v;
  f := coalesce(p ->> 'foto', ''); m := btrim(coalesce(p ->> 'correo', '')); t := btrim(coalesce(p ->> 'tel', ''));
  if f <> '' and f !~ ('^' || yo::text || '/[A-Za-z0-9-]{8,60}\.jpg$') then raise exception 'foto' using errcode = '22023'; end if;
  if m <> '' and m !~ '^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$' then raise exception 'correo' using errcode = '22023'; end if;
  if t <> '' and t !~ '^\+?[0-9 ().-]{6,23}$' then raise exception 'tel' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('dosier_numeros'));
  select n.numero into nu from public.dosier_numeros n where n.user_id = yo;
  if nu is null and not exists (select 1 from public.dosier_numeros n where n.numero = 1) and exists (select 1 from public.app_admins x where x.user_id = yo) then
    insert into public.dosier_numeros (numero, user_id) values (1, yo); nu := 1;
  end if;
  while nu is null loop
    insert into public.dosier_numeros (numero, user_id) values (100000 + floor(random() * 900000)::integer, yo) on conflict (numero) do nothing returning numero into nu;
  end loop;
  insert into public.dosier as d (user_id, numero, activo, bio, foto, foto_w, foto_h, hitos, canciones, contacto, correo, tel, wa, idioma, updated_at)
  values (yo, nu, coalesce((p ->> 'activo')::boolean, false), left(btrim(coalesce(p ->> 'bio', '')), 800), f,
    case when f = '' then 0 else coalesce((p ->> 'foto_w')::integer, 0) end, case when f = '' then 0 else coalesce((p ->> 'foto_h')::integer, 0) end,
    h, c, left(btrim(coalesce(p ->> 'contacto', '')), 80), m, t, coalesce((p ->> 'wa')::boolean, false), coalesce((p ->> 'idioma')::smallint, 0), a)
  on conflict (user_id) do update set activo = excluded.activo, bio = excluded.bio, foto = excluded.foto, foto_w = excluded.foto_w, foto_h = excluded.foto_h, hitos = excluded.hitos,
    canciones = excluded.canciones, contacto = excluded.contacto, correo = excluded.correo, tel = excluded.tel, wa = excluded.wa, idioma = excluded.idioma, updated_at = excluded.updated_at;
  return nu;
end $f$;
revoke execute on function public.dosier_pon(jsonb) from public, anon;
grant execute on function public.dosier_pon(jsonb) to authenticated;

create or replace function public.dosier_de(p_handle text default null, p_numero integer default null) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('handle', p.handle, 'numero', d.numero, 'nombre', p.name, 'lema', p.tagline, 'genero', p.genre, 'ciudad', p.city,
    'bio', d.bio, 'foto', d.foto, 'foto_w', d.foto_w, 'foto_h', d.foto_h, 'hitos', to_jsonb(d.hitos), 'contacto', d.contacto, 'correo', d.correo, 'tel', d.tel, 'wa', d.wa, 'idioma', d.idioma, 'al', d.updated_at,
    'canciones', coalesce((select jsonb_agg(jsonb_build_object('id', s.song_id, 't', s.title) order by o.n)
      from unnest(d.canciones) with ordinality o(id, n) join public.public_songs s on s.user_id = d.user_id and s.song_id = o.id), '[]'))
  from public.dosier d join public.profiles p on p.user_id = d.user_id
  where (p.handle = lower(p_handle) or p_handle is null and d.numero = p_numero) and p.is_public and d.activo and public.es_elite(d.user_id);
$f$;
revoke execute on function public.dosier_de(text, integer) from public;
grant execute on function public.dosier_de(text, integer) to anon, authenticated;
commit;
