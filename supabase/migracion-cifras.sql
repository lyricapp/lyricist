begin;
create table if not exists public.cifras_ajustes (id boolean primary key default true check (id), cuenta boolean not null default false);
insert into public.cifras_ajustes (id) values (true) on conflict do nothing;
alter table public.cifras_ajustes enable row level security;
revoke all on public.cifras_ajustes from public, anon, authenticated;

create table if not exists public.obra_cifras (
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('c','b')),
  obra text not null check (char_length(obra) between 1 and 80),
  que text not null check (que in ('abre','oye','pais','verso')),
  clave text not null default '' check (char_length(clave) <= 4),
  dia date not null,
  n integer not null default 0 check (n >= 0),
  primary key (user_id, tipo, obra, que, clave, dia)
);
alter table public.obra_cifras enable row level security;
revoke all on public.obra_cifras from public, anon, authenticated;

create or replace function public.es_elite(p_uid uuid) returns boolean
language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.app_admins a where a.user_id = p_uid);
$f$;
revoke execute on function public.es_elite(uuid) from public, anon, authenticated;

create or replace function public.obra_apunta(p_tipo text, p_dueno uuid, p_obra text, p_que text, p_verso integer default null) returns void
language plpgsql security definer set search_path to '' as $f$
declare h date := (now() at time zone 'Europe/Madrid')::date; m date; pa text := ''; yo uuid := (select auth.uid()); l integer;
begin
  if not coalesce((select a.cuenta from public.cifras_ajustes a), false) then return; end if;
  if p_tipo is null or p_tipo not in ('c','b') or p_que is null or p_que not in ('abre','oye') or p_dueno is null or p_obra is null then return; end if;
  if yo = p_dueno or exists (select 1 from public.app_admins a where a.user_id = yo) or not public.es_elite(p_dueno) then return; end if;
  if not exists (select 1 from public.profiles p where p.user_id = p_dueno and p.is_public) then return; end if;
  if p_tipo = 'c' then
    select cardinality(string_to_array(s.lyrics, E'\n')) into l from public.public_songs s where s.user_id = p_dueno and s.song_id = p_obra;
    if l is null then return; end if;
  else
    if p_que <> 'oye' or not exists (select 1 from public.beats b where b.user_id = p_dueno and b.id::text = p_obra and b.status = 'published') then return; end if;
  end if;
  m := date_trunc('month', h)::date;
  begin pa := upper(coalesce(current_setting('request.headers', true)::json ->> 'cf-ipcountry', '')); exception when others then pa := ''; end;
  if pa !~ '^[A-Z]{2}$' or pa = 'XX' then pa := ''; end if;
  insert into public.obra_cifras as o (user_id, tipo, obra, que, clave, dia, n)
  select p_dueno, p_tipo, p_obra, v.q, v.k, v.d, 1 from (values
    (p_que, '', h),
    (case when p_que = 'abre' or p_tipo = 'b' then 'pais' end, pa, m),
    (case when p_que = 'abre' and p_verso >= 0 and p_verso < l and p_verso < 2000 then 'verso' end, p_verso::text, m)
  ) v(q, k, d) where v.q is not null order by v.q
  on conflict (user_id, tipo, obra, que, clave, dia) do update set n = o.n + 1 where o.n < 1000000;
end $f$;
revoke execute on function public.obra_apunta(text, uuid, text, text, integer) from public;
grant execute on function public.obra_apunta(text, uuid, text, text, integer) to anon, authenticated;

create or replace function public.obra_cifras_limpia() returns trigger
language plpgsql security definer set search_path to '' as $f$
begin
  if tg_op = 'DELETE' then
    delete from public.obra_cifras o where o.user_id = old.user_id and o.tipo = tg_argv[0]
      and o.obra = case when tg_argv[0] = 'c' then to_jsonb(old) ->> 'song_id' else to_jsonb(old) ->> 'id' end;
  elsif (to_jsonb(new) ->> 'lyrics') is distinct from (to_jsonb(old) ->> 'lyrics') then
    delete from public.obra_cifras o where o.user_id = old.user_id and o.tipo = 'c' and o.obra = to_jsonb(old) ->> 'song_id' and o.que = 'verso';
  end if;
  return null;
end $f$;
revoke execute on function public.obra_cifras_limpia() from public, anon, authenticated;
drop trigger if exists g_cifras on public.public_songs;
create trigger g_cifras after delete or update of lyrics on public.public_songs for each row execute function public.obra_cifras_limpia('c');
drop trigger if exists g_cifras on public.beats;
create trigger g_cifras after delete on public.beats for each row execute function public.obra_cifras_limpia('b');

create or replace function public.cifras_resumen(p_dias integer default 30) returns jsonb
language plpgsql stable security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid()); d integer := least(greatest(coalesce(p_dias, 30), 7), 90); h date := (now() at time zone 'Europe/Madrid')::date; i date; a date;
begin
  if yo is null or not public.es_elite(yo) then raise exception 'no_permitido' using errcode = '42501'; end if;
  i := h - d + 1; a := i - d;
  return jsonb_build_object(
    'cuenta', (select c.cuenta from public.cifras_ajustes c),
    'hoy', h, 'dias', d,
    'serie', coalesce((select jsonb_agg(jsonb_build_array(q.que, q.dia, q.n)) from (
      select o.que, o.dia, sum(o.n) n from public.obra_cifras o where o.user_id = yo and o.que in ('abre','oye') and o.dia >= i group by 1, 2
      union all select 'sigue', (f.created_at at time zone 'Europe/Madrid')::date, count(*) from public.follows f where f.followee = yo and (f.created_at at time zone 'Europe/Madrid')::date >= i group by 2
      union all select 'siente', (r.created_at at time zone 'Europe/Madrid')::date, count(*) from public.reactions r where r.target_user = yo and (r.created_at at time zone 'Europe/Madrid')::date >= i group by 2) q), '[]'),
    'antes', jsonb_build_object(
      'abre', (select coalesce(sum(o.n), 0) from public.obra_cifras o where o.user_id = yo and o.que = 'abre' and o.dia >= a and o.dia < i),
      'oye', (select coalesce(sum(o.n), 0) from public.obra_cifras o where o.user_id = yo and o.que = 'oye' and o.dia >= a and o.dia < i),
      'sigue', (select count(*) from public.follows f where f.followee = yo and (f.created_at at time zone 'Europe/Madrid')::date >= a and (f.created_at at time zone 'Europe/Madrid')::date < i),
      'siente', (select count(*) from public.reactions r where r.target_user = yo and (r.created_at at time zone 'Europe/Madrid')::date >= a and (r.created_at at time zone 'Europe/Madrid')::date < i)),
    'siguen', (select count(*) from public.follows f where f.followee = yo),
    'canciones', coalesce((select jsonb_agg(jsonb_build_object('id', s.song_id, 't', s.title, 'letra', s.lyrics,
        'abre', (select coalesce(sum(o.n), 0) from public.obra_cifras o where o.user_id = yo and o.tipo = 'c' and o.obra = s.song_id and o.que = 'abre' and o.dia >= i),
        'oye', (select coalesce(sum(o.n), 0) from public.obra_cifras o where o.user_id = yo and o.tipo = 'c' and o.obra = s.song_id and o.que = 'oye' and o.dia >= i),
        'versos', (select jsonb_object_agg(v.clave, v.n) from (select o.clave, sum(o.n) n, sum(sum(o.n)) over () t from public.obra_cifras o where o.user_id = yo and o.tipo = 'c' and o.obra = s.song_id and o.que = 'verso' and o.dia >= h - 365 group by 1) v where v.t >= 3),
        'gusta', (select jsonb_object_agg(g.line_idx, g.n) from (select r.line_idx, count(*) n from public.reactions r where r.target_user = yo and r.song_id = s.song_id and r.line_idx is not null group by 1) g)) order by s.updated_at desc)
      from (select * from public.public_songs p where p.user_id = yo order by p.updated_at desc limit 60) s), '[]'),
    'beats', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 't', b.title, 'usos', b.uses,
        'favs', (select count(*) from public.beat_favs f where f.beat_id = b.id),
        'oye', (select coalesce(sum(o.n), 0) from public.obra_cifras o where o.user_id = yo and o.tipo = 'b' and o.obra = b.id::text and o.que = 'oye' and o.dia >= i)))
      from (select * from public.beats x where x.user_id = yo and x.status = 'published' order by x.created_at desc limit 60) b), '[]'),
    'paises', coalesce((select jsonb_object_agg(z.c, z.n) from (select case when y.n < 3 then '' else y.clave end c, sum(y.n) n from (select o.clave, sum(o.n) n from public.obra_cifras o where o.user_id = yo and o.que = 'pais' and o.dia >= h - 365 group by 1) y group by 1) z), '{}'),
    'llegan', coalesce((select jsonb_object_agg(l.de, l.n) from (select g.de, sum(g.n) n from public.llegadas g where g.user_id = yo and g.dia >= i group by 1) l), '{}'));
end $f$;
revoke execute on function public.cifras_resumen(integer) from public, anon;
grant execute on function public.cifras_resumen(integer) to authenticated;
do $c$ begin perform cron.schedule('cifras-limpia', '29 3 * * *', 'delete from public.obra_cifras where dia < current_date - 400'); end $c$;
commit;
