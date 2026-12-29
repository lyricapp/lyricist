-- Final de los retos: público → finalistas, jurado → resultado. Aplicada el 29-12-2026.
-- Nadie lee ni escribe estas tablas directamente: todo pasa por las funciones rf_*.
-- Mientras reto_ajustes.abierto sea false, solo la ve y la usa la cuenta administradora.
create table if not exists public.reto_ajustes (id boolean primary key default true check (id), abierto boolean not null default false);
insert into public.reto_ajustes default values on conflict do nothing;

create table if not exists public.reto_finales (
  challenge_id uuid primary key references public.challenges(id) on delete cascade,
  responsable uuid references auth.users(id) on delete set null,
  resp_ok boolean,                 -- null: invitada · true: acepta · false: no quiere
  votar_fin timestamptz,           -- se fija al cerrar la escritura
  finalistas_at timestamptz,
  jurado_fin timestamptz,
  resultado_at timestamptz,
  premio_desde timestamptz,        -- 48 h de revisión
  premiado boolean not null default false);
create table if not exists public.reto_jurado (
  challenge_id uuid not null references public.reto_finales(challenge_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  acepta boolean, at timestamptz not null default now(),
  primary key (challenge_id, user_id));
create table if not exists public.reto_votos (
  entry_id uuid not null references public.challenge_entries(id) on delete cascade,
  voter uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.reto_finales(challenge_id) on delete cascade,
  at timestamptz not null default now(),
  primary key (entry_id, voter));
create index if not exists reto_votos_quien on public.reto_votos (challenge_id, voter);
create table if not exists public.reto_finalistas (
  entry_id uuid primary key references public.challenge_entries(id) on delete cascade,
  challenge_id uuid not null references public.reto_finales(challenge_id) on delete cascade,
  votos integer not null, orden double precision not null default random(),
  media numeric(4,1), letra numeric(4,1), originalidad numeric(4,1), beat numeric(4,1),
  puesto integer, fuera text check (char_length(fuera) <= 200));
create index if not exists reto_finalistas_reto on public.reto_finalistas (challenge_id);
create table if not exists public.reto_notas (
  entry_id uuid not null references public.reto_finalistas(entry_id) on delete cascade,
  juez uuid not null references auth.users(id) on delete cascade,
  letra smallint not null check (letra between 1 and 10),
  originalidad smallint not null check (originalidad between 1 and 10),
  beat smallint not null check (beat between 1 and 10),
  at timestamptz not null default now(),
  primary key (entry_id, juez));
-- Cómo se escribió cada versión: solo cantidades, nunca el texto. Es una pista para revisar, no una prueba.
create table if not exists public.reto_proceso (
  entry_id uuid primary key references public.challenge_entries(id) on delete cascade,
  a_mano integer not null default 0, de_golpe integer not null default 0, segundos integer not null default 0,
  cancion_dias integer, at timestamptz not null default now());
do $d$ declare t text; begin
  foreach t in array array['reto_proceso','reto_ajustes','reto_finales','reto_jurado','reto_votos','reto_finalistas','reto_notas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop; end $d$;
alter table public.challenge_trophies add column if not exists puesto smallint;

-- Avisos nuevos: se añaden a la lista que haya, sin quitar ninguno.
do $d$ declare d text; k text; begin
  select pg_get_constraintdef(oid) into d from pg_constraint where conname = 'notices_kind_check' and conrelid = 'public.notices'::regclass;
  if d is null then raise exception 'falta notices_kind_check'; end if;
  if position('reto_resp' in d) = 0 then
    foreach k in array array['reto_resp','reto_jur','reto_juzga','reto_final','reto_fin'] loop
      d := regexp_replace(d, '\]\)', format(', %L::text])', k)); end loop;
    alter table public.notices drop constraint notices_kind_check;
    execute 'alter table public.notices add constraint notices_kind_check ' || d;
  end if; end $d$;

create or replace function public.rf_admin() returns boolean language sql stable security definer set search_path to '' as
$f$ select exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) $f$;
create or replace function public.rf_visible() returns boolean language sql stable security definer set search_path to '' as
$f$ select coalesce((select abierto from public.reto_ajustes), false) or public.rf_admin() $f$;

create or replace function public.rf_avisa(p_user uuid, p_kind text, p_de uuid, p_reto uuid) returns void language plpgsql security definer set search_path to '' as $f$
begin
  if p_user is null or p_user = p_de or not coalesce((select abierto from public.reto_ajustes), false) then return; end if;
  insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
  select p_user, p_kind, p_de, p.name, p.handle, left(c.title, 120), c.id
    from public.challenges c left join public.profiles p on p.user_id = p_de where c.id = p_reto;
end $f$;

-- Puestos: nota media; si empatan, letra, originalidad, votos y quién la envió antes.
create or replace function public.rf_puestos(p_reto uuid) returns void language sql security definer set search_path to '' as $f$
  update public.reto_finalistas f set puesto = x.n from (
    select z.entry_id, case when z.fuera is null and z.media is not null then row_number() over (partition by z.fuera is null and z.media is not null
      order by z.media desc, z.letra desc, z.originalidad desc, z.votos desc, e.created_at, e.id) end n
    from public.reto_finalistas z join public.challenge_entries e on e.id = z.entry_id where z.challenge_id = p_reto) x
  where x.entry_id = f.entry_id $f$;

-- Pasa de fase lo que toque. Todo depende de la hora del servidor; llamarla de más no cambia nada.
create or replace function public.rf_avanza(p_reto uuid) returns void language plpgsql security definer set search_path to '' as $f$
declare c record; f public.reto_finales; n int; tot int; r record;
begin
  perform pg_advisory_xact_lock(hashtextextended('rf:' || p_reto::text, 0));
  select * into f from public.reto_finales where challenge_id = p_reto;
  if not found then return; end if;
  select * into c from public.challenges where id = p_reto;
  if f.votar_fin is null then
    if c.ends_at > now() then return; end if;
    select count(*) into n from public.challenge_entries where challenge_id = p_reto;
    f.votar_fin := case when n <= 5 then c.ends_at else c.ends_at + interval '3 days' end;
    update public.reto_finales set votar_fin = f.votar_fin where challenge_id = p_reto;
  end if;
  if f.votar_fin > now() then return; end if;
  if f.finalistas_at is null then
    select count(*) into n from public.challenge_entries where challenge_id = p_reto;
    if n = 0 then
      update public.reto_finales set finalistas_at = now(), jurado_fin = now(), resultado_at = now(), premio_desde = now(), premiado = true where challenge_id = p_reto;
      return; end if;
    select count(*) into tot from public.reto_votos where challenge_id = p_reto;
    -- más de 5 y ni un voto: la votación sigue de día en día
    if n > 5 and tot = 0 then
      update public.reto_finales set votar_fin = f.votar_fin + (floor(extract(epoch from now() - f.votar_fin) / 86400) + 1) * interval '1 day' where challenge_id = p_reto;
      return; end if;
    -- sin 3 personas de jurado no se empieza: se espera a que acepten
    if (select count(*) from public.reto_jurado where challenge_id = p_reto and acepta) < 3 then return; end if;
    insert into public.reto_finalistas (entry_id, challenge_id, votos)
      select x.id, p_reto, x.v from (
        select e.id, count(v.voter)::int v, rank() over (order by count(v.voter) desc) k
        from public.challenge_entries e left join public.reto_votos v on v.entry_id = e.id
        where e.challenge_id = p_reto group by e.id) x
      where n <= 5 or (x.k <= 5 and x.v > 0);
    update public.reto_finales set finalistas_at = now(), jurado_fin = now() + interval '2 days' where challenge_id = p_reto;
    for r in select user_id from public.reto_jurado where challenge_id = p_reto and acepta loop perform public.rf_avisa(r.user_id, 'reto_juzga', c.created_by, p_reto); end loop;
    for r in select e.user_id from public.reto_finalistas z join public.challenge_entries e on e.id = z.entry_id where z.challenge_id = p_reto loop
      perform public.rf_avisa(r.user_id, 'reto_final', c.created_by, p_reto); end loop;
    return;
  end if;
  if f.resultado_at is null then
    if f.jurado_fin > now() then return; end if;
    select count(*) into tot from public.reto_finalistas where challenge_id = p_reto;
    if tot > 0 then
      -- solo cuenta quien puntuó a todas las finalistas; hacen falta 2 personas
      select count(*) into n from (select t.juez from public.reto_notas t join public.reto_finalistas z on z.entry_id = t.entry_id
        join public.reto_jurado j on j.challenge_id = p_reto and j.user_id = t.juez and j.acepta
        where z.challenge_id = p_reto group by t.juez having count(*) = tot) q;
      if n < 2 then
        update public.reto_finales set jurado_fin = f.jurado_fin + (floor(extract(epoch from now() - f.jurado_fin) / 86400) + 1) * interval '1 day' where challenge_id = p_reto;
        return; end if;
      with ok as (select t.juez from public.reto_notas t join public.reto_finalistas z on z.entry_id = t.entry_id
          join public.reto_jurado j on j.challenge_id = p_reto and j.user_id = t.juez and j.acepta
          where z.challenge_id = p_reto group by t.juez having count(*) = tot),
        m as (select t.entry_id, avg((t.letra + t.originalidad + t.beat) / 3.0) a, avg(t.letra) l, avg(t.originalidad) o, avg(t.beat) b
          from public.reto_notas t join ok on ok.juez = t.juez join public.reto_finalistas z on z.entry_id = t.entry_id where z.challenge_id = p_reto group by t.entry_id)
      update public.reto_finalistas z set media = m.a, letra = m.l, originalidad = m.o, beat = m.b from m where m.entry_id = z.entry_id;
      perform public.rf_puestos(p_reto);
    end if;
    update public.reto_finales set resultado_at = now(), premio_desde = now() + interval '48 hours' where challenge_id = p_reto;
    for r in select e.user_id from public.reto_finalistas z join public.challenge_entries e on e.id = z.entry_id where z.challenge_id = p_reto loop
      perform public.rf_avisa(r.user_id, 'reto_fin', c.created_by, p_reto); end loop;
    return;
  end if;
  if not f.premiado and f.premio_desde <= now() then
    perform public.rf_puestos(p_reto);
    insert into public.challenge_trophies (user_id, challenge_id, title, puesto)
      select e.user_id, p_reto, left(c.title, 120), z.puesto from public.reto_finalistas z join public.challenge_entries e on e.id = z.entry_id
      where z.challenge_id = p_reto and z.puesto is not null
      on conflict (user_id, challenge_id) do update set puesto = excluded.puesto;
    update public.reto_finales set premiado = true where challenge_id = p_reto;
  end if;
end $f$;
create or replace function public.rf_avanza_todos() returns void language plpgsql security definer set search_path to '' as $f$
declare r record; begin for r in select challenge_id from public.reto_finales where not premiado loop perform public.rf_avanza(r.challenge_id); end loop; end $f$;

create or replace function public.rf_persona(p uuid) returns jsonb language sql stable security definer set search_path to '' as
$f$ select jsonb_build_object('n', p1.name, 'h', p1.handle) from public.profiles p1 where p1.user_id = p $f$;

create or replace function public.rf_estado(p_reto uuid) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare u uuid := (select auth.uid()); f public.reto_finales; c record; fase text; adm boolean := public.rf_admin(); resp boolean; ju boolean; hay boolean; cerr boolean; o jsonb;
begin
  if u is null or not public.rf_visible() then return null; end if;
  select id, ends_at into c from public.challenges where id = p_reto; if not found then return null; end if;
  perform public.rf_avanza(p_reto);
  select * into f from public.reto_finales where challenge_id = p_reto; hay := found;
  if not hay then return case when adm and c.ends_at > now() then jsonb_build_object('fase', 'escribir', 'admin', true, 'escribir', c.ends_at) end; end if;
  fase := case when f.resultado_at is not null then 'fin' when f.finalistas_at is not null then 'jurado'
    when f.votar_fin is null then 'escribir' when f.votar_fin > now() then 'votar' else 'espera' end;
  resp := f.responsable = u and f.resp_ok is not false; cerr := f.votar_fin is not null;
  select j.acepta into ju from public.reto_jurado j where j.challenge_id = p_reto and j.user_id = u;
  o := jsonb_build_object('fase', fase, 'admin', adm, 'escribir', c.ends_at, 'votar', f.votar_fin, 'jurado', f.jurado_fin, 'premio', f.premio_desde, 'premiado', f.premiado,
    'resp', case when resp then coalesce(f.resp_ok, false) end,
    'juez', case when exists (select 1 from public.reto_jurado j where j.challenge_id = p_reto and j.user_id = u and j.acepta is not false) then coalesce(ju, false) end,
    'lista_abierta', f.finalistas_at is null and (not cerr or (select count(*) from public.reto_jurado where challenge_id = p_reto and acepta) < 3),
    'puede_votar', exists (select 1 from auth.users a where a.id = u and a.created_at < now() - interval '7 days') and coalesce(ju, false) = false,
    'mis_votos', (select coalesce(jsonb_agg(v.entry_id), '[]') from public.reto_votos v where v.challenge_id = p_reto and v.voter = u));
  if adm or resp then o := o || jsonb_build_object('responsable', public.rf_persona(f.responsable) || jsonb_build_object('ok', f.resp_ok)); end if;
  o := o || jsonb_build_object('jueces', (select coalesce(jsonb_agg(public.rf_persona(j.user_id) || jsonb_build_object('ok', j.acepta) order by j.at), '[]')
    from public.reto_jurado j where j.challenge_id = p_reto and (adm or resp or (cerr and j.acepta))));
  if fase = 'jurado' then
    o := o || jsonb_build_object('finalistas', (select jsonb_agg(jsonb_build_object('id', e.id, 't', e.title) || case when coalesce(ju, false) then
        jsonb_build_object('l', e.lyrics, 'mi', (select jsonb_build_array(t.letra, t.originalidad, t.beat) from public.reto_notas t where t.entry_id = e.id and t.juez = u)) else '{}' end order by z.orden)
      from public.reto_finalistas z join public.challenge_entries e on e.id = z.entry_id where z.challenge_id = p_reto));
  elsif fase = 'fin' then
    o := o || jsonb_build_object('finalistas', (select jsonb_agg(jsonb_build_object('id', e.id, 't', e.title, 'n', e.name, 'h', e.handle, 'p', z.puesto, 'm', z.media, 'le', z.letra, 'o', z.originalidad, 'b', z.beat, 'v', z.votos, 'fuera', z.fuera)
        || case when adm then jsonb_build_object('nuevos', (select count(*) from public.reto_votos v join auth.users a on a.id = v.voter where v.entry_id = e.id and a.created_at > v.at - interval '30 days'),
          'pr', (select jsonb_build_array(q.a_mano, q.de_golpe, q.segundos, q.cancion_dias) from public.reto_proceso q where q.entry_id = e.id)) else '{}' end order by z.puesto nulls last)
      from public.reto_finalistas z join public.challenge_entries e on e.id = z.entry_id where z.challenge_id = p_reto));
  end if;
  return o;
end $f$;

-- Versiones para votar, en un orden distinto para cada persona y sin la propia.
create or replace function public.rf_votables(p_reto uuid, p_desde integer default 0) returns table (id uuid, title text, lyrics text) language sql stable security definer set search_path to '' as $f$
  select e.id, e.title, e.lyrics from public.challenge_entries e join public.profiles p on p.user_id = e.user_id and p.is_public
  where public.rf_visible() and e.challenge_id = p_reto and e.user_id <> (select auth.uid()) and not public.is_blocked_pair(e.user_id, (select auth.uid()))
  order by md5(e.id::text || (select auth.uid())::text) offset greatest(p_desde, 0) limit 30 $f$;

create or replace function public.rf_votar(p_entry uuid, p_si boolean) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare u uuid := (select auth.uid()); e record; f public.reto_finales;
begin
  if u is null or not public.rf_visible() then raise exception 'rf_cerrado'; end if;
  select id, challenge_id, user_id into e from public.challenge_entries where id = p_entry; if not found then raise exception 'rf_no_esta'; end if;
  perform public.rf_avanza(e.challenge_id);
  select * into f from public.reto_finales where challenge_id = e.challenge_id;
  if f.votar_fin is null or f.votar_fin <= now() or f.finalistas_at is not null then raise exception 'rf_fuera_de_plazo'; end if;
  if not p_si then delete from public.reto_votos where entry_id = p_entry and voter = u;
  else
    if e.user_id = u then raise exception 'rf_propia'; end if;
    if public.is_blocked_pair(e.user_id, u) then raise exception 'rf_no_esta'; end if;
    if not exists (select 1 from auth.users a where a.id = u and a.created_at < now() - interval '7 days') then raise exception 'rf_cuenta_nueva'; end if;
    if exists (select 1 from public.reto_jurado j where j.challenge_id = e.challenge_id and j.user_id = u and j.acepta) then raise exception 'rf_jurado'; end if;
    if not exists (select 1 from public.reto_votos where entry_id = p_entry and voter = u) then
      if (select count(*) from public.reto_votos where challenge_id = e.challenge_id and voter = u) >= 3 then raise exception 'rf_tope'; end if;
      insert into public.reto_votos (entry_id, voter, challenge_id) values (p_entry, u, e.challenge_id);
    end if;
  end if;
  return (select coalesce(jsonb_agg(v.entry_id), '[]') from public.reto_votos v where v.challenge_id = e.challenge_id and v.voter = u);
end $f$;

create or replace function public.rf_quien(p_reto uuid, p_handle text) returns uuid language plpgsql stable security definer set search_path to '' as $f$
declare x uuid; begin
  select user_id into x from public.profiles where handle = lower(regexp_replace(trim(p_handle), '^@', '')) and is_public;
  if x is null or public.is_blocked_pair(x, (select auth.uid())) then raise exception 'rf_no_esta'; end if;
  if exists (select 1 from public.challenge_entries where challenge_id = p_reto and user_id = x) then raise exception 'rf_participa'; end if;
  return x; end $f$;

-- Solo la cuenta administradora designa a la persona responsable.
create or replace function public.rf_designar(p_reto uuid, p_handle text) returns void language plpgsql security definer set search_path to '' as $f$
declare x uuid; begin
  if not public.rf_admin() then raise exception 'rf_cerrado'; end if;
  perform public.rf_avanza(p_reto);
  if exists (select 1 from public.reto_finales where challenge_id = p_reto and finalistas_at is not null) then raise exception 'rf_fuera_de_plazo'; end if;
  if not exists (select 1 from public.reto_finales where challenge_id = p_reto) and not exists (select 1 from public.challenges where id = p_reto and ends_at > now()) then raise exception 'rf_fuera_de_plazo'; end if;
  x := public.rf_quien(p_reto, p_handle);
  insert into public.reto_finales (challenge_id, responsable, resp_ok) values (p_reto, x, case when x = (select auth.uid()) then true end)
    on conflict (challenge_id) do update set responsable = excluded.responsable, resp_ok = case when public.reto_finales.responsable = excluded.responsable and public.reto_finales.resp_ok then true else excluded.resp_ok end;
  perform public.rf_avisa(x, 'reto_resp', (select auth.uid()), p_reto);
end $f$;

-- La persona responsable, y solo ella, elige al jurado.
create or replace function public.rf_jurado(p_reto uuid, p_handle text, p_si boolean) returns void language plpgsql security definer set search_path to '' as $f$
declare u uuid := (select auth.uid()); f public.reto_finales; x uuid; begin
  perform public.rf_avanza(p_reto);
  select * into f from public.reto_finales where challenge_id = p_reto;
  if not found or not public.rf_visible() or f.responsable is distinct from u or f.resp_ok is not true then raise exception 'rf_cerrado'; end if;
  if f.finalistas_at is not null or (f.votar_fin is not null and (select count(*) from public.reto_jurado where challenge_id = p_reto and acepta) >= 3) then raise exception 'rf_fuera_de_plazo'; end if;
  if not p_si then
    delete from public.reto_jurado j using public.profiles p where j.challenge_id = p_reto and p.user_id = j.user_id and p.handle = p_handle; return; end if;
  x := public.rf_quien(p_reto, p_handle);
  if (select count(*) from public.reto_jurado where challenge_id = p_reto and acepta is not false and user_id <> x) >= 5 then raise exception 'rf_tope'; end if;
  insert into public.reto_jurado (challenge_id, user_id, acepta) values (p_reto, x, case when x = u then true end)
    on conflict (challenge_id, user_id) do update set acepta = case when public.reto_jurado.acepta then true else excluded.acepta end, at = now();
  if x = u then delete from public.reto_votos where challenge_id = p_reto and voter = u; end if;
  perform public.rf_avisa(x, 'reto_jur', u, p_reto);
end $f$;

create or replace function public.rf_responder(p_reto uuid, p_papel text, p_si boolean) returns void language plpgsql security definer set search_path to '' as $f$
declare u uuid := (select auth.uid()); f public.reto_finales; n int := 0; begin
  if u is null or not public.rf_visible() then raise exception 'rf_cerrado'; end if;
  perform public.rf_avanza(p_reto);
  select * into f from public.reto_finales where challenge_id = p_reto;
  if p_si and exists (select 1 from public.challenge_entries where challenge_id = p_reto and user_id = u) then raise exception 'rf_participa'; end if;
  if p_papel = 'resp' then
    update public.reto_finales set resp_ok = p_si where challenge_id = p_reto and responsable = u and finalistas_at is null;
    get diagnostics n = row_count;
  elsif p_papel = 'juez' then
    if f.finalistas_at is not null or (f.votar_fin is not null and (select count(*) from public.reto_jurado where challenge_id = p_reto and acepta) >= 3) then raise exception 'rf_fuera_de_plazo'; end if;
    update public.reto_jurado set acepta = p_si, at = now() where challenge_id = p_reto and user_id = u;
    get diagnostics n = row_count;
    if n > 0 and p_si then delete from public.reto_votos where challenge_id = p_reto and voter = u; end if;
  end if;
  if n = 0 then raise exception 'rf_no_esta'; end if;
end $f$;

create or replace function public.rf_puntuar(p_entry uuid, p_letra integer, p_orig integer, p_beat integer) returns void language plpgsql security definer set search_path to '' as $f$
declare u uuid := (select auth.uid()); r uuid; f public.reto_finales; begin
  select challenge_id into r from public.reto_finalistas where entry_id = p_entry;
  if r is null or not public.rf_visible() then raise exception 'rf_no_esta'; end if;
  perform public.rf_avanza(r);
  select * into f from public.reto_finales where challenge_id = r;
  if f.resultado_at is not null or f.jurado_fin <= now() then raise exception 'rf_fuera_de_plazo'; end if;
  if not exists (select 1 from public.reto_jurado where challenge_id = r and user_id = u and acepta) then raise exception 'rf_cerrado'; end if;
  insert into public.reto_notas (entry_id, juez, letra, originalidad, beat) values (p_entry, u, p_letra, p_orig, p_beat)
    on conflict (entry_id, juez) do update set letra = excluded.letra, originalidad = excluded.originalidad, beat = excluded.beat, at = now();
end $f$;

create or replace function public.rf_proceso(p_reto uuid, p_mano integer, p_golpe integer, p_seg integer, p_dias integer) returns void language plpgsql security definer set search_path to '' as $f$
begin
  if not public.rf_visible() then raise exception 'rf_cerrado'; end if;
  insert into public.reto_proceso as q (entry_id, a_mano, de_golpe, segundos, cancion_dias)
    select e.id, least(greatest(coalesce(p_mano, 0), 0), 100000), least(greatest(coalesce(p_golpe, 0), 0), 100000), least(greatest(coalesce(p_seg, 0), 0), 600000), least(greatest(p_dias, 0), 100000)
    from public.challenge_entries e join public.challenges c on c.id = e.challenge_id
    where e.challenge_id = p_reto and e.user_id = (select auth.uid()) and c.ends_at > now() - interval '5 minutes'
    on conflict (entry_id) do update set a_mano = least(q.a_mano + excluded.a_mano, 1000000), de_golpe = least(q.de_golpe + excluded.de_golpe, 1000000), segundos = least(q.segundos + excluded.segundos, 6000000),
      cancion_dias = coalesce(excluded.cancion_dias, q.cancion_dias), at = now();
end $f$;

-- En las 48 h de revisión la cuenta administradora puede dejar fuera una versión con votos sospechosos, siempre con motivo; vacío la devuelve.
create or replace function public.rf_fuera(p_entry uuid, p_motivo text) returns void language plpgsql security definer set search_path to '' as $f$
declare r uuid; begin
  if not public.rf_admin() then raise exception 'rf_cerrado'; end if;
  select z.challenge_id into r from public.reto_finalistas z join public.reto_finales f on f.challenge_id = z.challenge_id
    where z.entry_id = p_entry and f.resultado_at is not null and not f.premiado and f.premio_desde > now();
  if r is null then raise exception 'rf_fuera_de_plazo'; end if;
  update public.reto_finalistas set fuera = nullif(left(trim(p_motivo), 200), '') where entry_id = p_entry;
  perform public.rf_puestos(r);
end $f$;

-- Quien juzga o elige al jurado no participa.
create or replace function public.rf_no_participa() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if exists (select 1 from public.reto_finales where challenge_id = new.challenge_id and responsable = new.user_id and resp_ok)
    or exists (select 1 from public.reto_jurado where challenge_id = new.challenge_id and user_id = new.user_id and acepta) then raise exception 'rf_jurado'; end if;
  return new; end $f$;
-- el nombre va detrás de entries_fill_trg a propósito: antes tiene que estar puesto quién envía
drop trigger if exists final_no_participa on public.challenge_entries;
create trigger final_no_participa before insert on public.challenge_entries for each row execute function public.rf_no_participa();

do $d$ declare p record; begin
  for p in select oid::regprocedure s, proname from pg_proc where pronamespace = 'public'::regnamespace and proname like 'rf\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', p.s);
    if p.proname in ('rf_estado','rf_votables','rf_votar','rf_designar','rf_jurado','rf_responder','rf_puntuar','rf_fuera','rf_proceso') then execute format('grant execute on function %s to authenticated', p.s); end if;
  end loop; end $d$;
-- cada 10 minutos, aunque nadie abra la app
select cron.schedule('final-retos', '*/10 * * * *', 'select public.rf_avanza_todos()');
