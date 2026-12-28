-- Colaboraciones: proponer otra versión de un verso, votarla entre todos y repartirse encargos.
-- Una propuesta la decide quien firma ese verso, o el grupo votando. Al aceptarse, el verso lo cambia el servidor (una sola vez
-- aunque dos personas pulsen a la vez) y sigue firmado por quien lo escribió. Lo ya decidido se borra: solo se guarda lo que está abierto.
begin;

-- ============ 1) Tablas ============
create table public.private_collab_ideas (
  id uuid primary key default gen_random_uuid(),
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  autor uuid not null references auth.users(id) on delete cascade,
  hoja text not null check (char_length(hoja) between 1 and 60),
  linea integer not null check (linea between 0 and 20000),
  verso text not null check (char_length(verso) between 1 and 300),     -- lo que decía al proponerlo
  texto text not null check (char_length(texto) between 1 and 300),     -- la otra versión
  firma text not null check (firma ~ '^[a-zA-Z]$'),                     -- de quién es el verso
  voto boolean not null default false,                                  -- true: decide el grupo
  created_at timestamptz not null default now()
);
create index private_collab_ideas_collab_idx on public.private_collab_ideas (collab_id, created_at);
create index private_collab_ideas_autor_idx on public.private_collab_ideas (autor);

create table public.private_collab_votos (
  idea_id uuid not null references public.private_collab_ideas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  si boolean not null,                                                  -- true: la otra versión; false: como está
  primary key (idea_id, user_id)
);
create index private_collab_votos_user_idx on public.private_collab_votos (user_id);

create table public.private_collab_encargos (
  id uuid primary key default gen_random_uuid(),
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  de uuid not null references auth.users(id) on delete cascade,
  para text not null check (para ~ '^[a-zA-Z]$'),
  texto text not null check (char_length(texto) between 1 and 120),
  hecho_at timestamptz,
  created_at timestamptz not null default now()
);
create index private_collab_encargos_collab_idx on public.private_collab_encargos (collab_id, created_at);
create index private_collab_encargos_de_idx on public.private_collab_encargos (de);

alter table public.private_collab_ideas enable row level security;
alter table public.private_collab_votos enable row level security;
alter table public.private_collab_encargos enable row level security;
revoke all on public.private_collab_ideas, public.private_collab_votos, public.private_collab_encargos from anon, authenticated;
grant select on public.private_collab_ideas, public.private_collab_votos, public.private_collab_encargos to authenticated;
create policy pci_leer on public.private_collab_ideas for select to authenticated
  using (public.pc_soy(collab_id) and public.pc_ve_hoja(collab_id, hoja));
create policy pcv_leer on public.private_collab_votos for select to authenticated
  using (exists (select 1 from public.private_collab_ideas i where i.id = idea_id));
create policy pce_leer on public.private_collab_encargos for select to authenticated using (public.pc_soy(collab_id));

-- ============ 2) Ayudantes internos ============
create function public.pc_limpio(t text)
returns text language sql immutable set search_path to ''
as $function$ select regexp_replace(coalesce(t, ''), '^\s+|\s+$', '', 'g'); $function$;
-- largo en unidades de JavaScript, que son las que usa el formato
create function public.pc_largo(t text)
returns integer language sql immutable set search_path to ''
as $function$ select length(t) + length(regexp_replace(t, '[^\U00010000-\U0010FFFF]', '', 'g')); $function$;
-- en qué línea está ahora ese verso, tal cual: la más cercana a donde estaba. 0 si ya no está
create function public.pc_donde(p_texto text, p_verso text, p_linea integer)
returns integer language sql immutable set search_path to ''
as $function$
  select coalesce((select n::int from unnest(string_to_array(p_texto, E'\n')) with ordinality z(l, n)
    where public.pc_limpio(l) = public.pc_limpio(p_verso) order by abs(n - 1 - p_linea), n limit 1), 0);
$function$;
-- quién decide una propuesta: quien firma el verso y, si ya no está, quien creó la canción
create function public.pc_decide(p_id uuid, p_firma text)
returns uuid language sql stable security definer set search_path to ''
as $function$
  select coalesce((select m.user_id from public.private_collab_miembros m where m.collab_id = p_id and m.letra = p_firma and m.estado = 'active'),
                  (select c.owner_id from public.private_collabs c where c.id = p_id));
$function$;
-- pone la otra versión en la letra compartida. false si el verso ya no dice lo mismo
create function public.pc_idea_pone(p_idea uuid)
returns boolean language plpgsql security definer set search_path to ''
as $function$
declare i record; c record; h jsonb; k int; n int; ln text[]; ini int := 0; va int; vn int; nueva text;
begin
  select * into i from public.private_collab_ideas where id = p_idea;
  select * into c from public.private_collabs where id = i.collab_id for update;
  select z.e, z.o::int - 1 into h, k from jsonb_array_elements(c.lyrics) with ordinality z(e, o) where z.e->>'id' = i.hoja limit 1;
  if h is null then return false; end if;
  n := public.pc_donde(h->>'text', i.verso, i.linea);
  if n = 0 then return false; end if;
  ln := string_to_array(h->>'text', E'\n');
  for j in 1..n - 1 loop ini := ini + public.pc_largo(ln[j]) + 1; end loop;
  nueva := substring(ln[n] from '^\s*') || i.texto;
  va := public.pc_largo(ln[n]); vn := public.pc_largo(nueva);
  ln[n] := nueva;
  h := h || jsonb_build_object('text', array_to_string(ln, E'\n'));
  if jsonb_typeof(h->'fmt') = 'array' then
    h := h || jsonb_build_object('fmt', (select coalesce(jsonb_agg(z.f || jsonb_build_object('a', z.a, 'b', z.b) order by z.a), '[]'::jsonb) from (
      select f, case when (f->>'a')::int <= ini then (f->>'a')::int when (f->>'a')::int >= ini + va then (f->>'a')::int + vn - va else least((f->>'a')::int, ini + vn) end a,
                case when (f->>'b')::int <= ini then (f->>'b')::int when (f->>'b')::int >= ini + va then (f->>'b')::int + vn - va else least((f->>'b')::int, ini + vn) end b
        from jsonb_array_elements(h->'fmt') f where f->>'a' ~ '^\d{1,7}$' and f->>'b' ~ '^\d{1,7}$') z where z.b > z.a));
  end if;
  update public.private_collabs set lyrics = jsonb_set(lyrics, array[k::text], h), comentarios_at = clock_timestamp() where id = c.id;
  return true;
end;
$function$;
-- recuento: cambia si lo elige más de la mitad; si ya no puede llegar, se queda como está
create function public.pc_idea_mira(p_idea uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare i record; n int; b int; a int;
begin
  select * into i from public.private_collab_ideas where id = p_idea;
  select count(*) into n from public.private_collab_miembros m where m.collab_id = i.collab_id and m.estado = 'active' and m.user_id is not null;
  select count(*) filter (where v.si), count(*) filter (where not v.si) into b, a from public.private_collab_votos v
    join public.private_collab_miembros m on m.collab_id = i.collab_id and m.user_id = v.user_id and m.estado = 'active' where v.idea_id = p_idea;
  if 2 * b > n then
    if not public.pc_idea_pone(p_idea) then return 'cambio'; end if;
    delete from public.private_collab_ideas where id = p_idea;
    return 'si';
  elsif 2 * a >= n then
    delete from public.private_collab_ideas where id = p_idea;
    return 'no';
  end if;
  return 'abierta';
end;
$function$;
-- un solo aviso sin leer de cada tipo por canción
create function public.pc_avisa1(p_id uuid, p_to uuid, p_kind text, p_from uuid, p_title text)
returns void language sql security definer set search_path to ''
as $function$
  select public.pc_notify(p_to, p_kind, p_from, p_id, p_title) where p_to is not null and p_to <> p_from
    and not exists (select 1 from public.notices n where n.user_id = p_to and n.kind = p_kind and n.ref_id = p_id and not coalesce(n.read, false));
$function$;
revoke execute on function public.pc_limpio(text), public.pc_largo(text), public.pc_donde(text, text, integer), public.pc_decide(uuid, text),
  public.pc_idea_pone(uuid), public.pc_idea_mira(uuid), public.pc_avisa1(uuid, uuid, text, uuid, text) from public, anon, authenticated;

-- ============ 3) Proponer, votar, decidir ============
create function public.pc_proponer(p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text, p_voto boolean default false)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; h jsonb; n int; f text; nueva uuid; v text := public.pc_limpio(p_verso); t text := public.pc_limpio(p_texto); decide uuid; m uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if (select count(*) from public.private_collab_miembros x where x.collab_id = p_id and x.estado = 'active' and x.user_id is not null) < 2 then raise exception 'pc_solo'; end if;
  if t = '' or t = v or t ~ E'[\n\r]' or t ~ '^\[.*\]$' or char_length(t) > 300 or char_length(v) > 300 then raise exception 'pc_idea_mal'; end if;
  select e into h from jsonb_array_elements(c.lyrics) e where e->>'id' = p_hoja and coalesce(e->>'type', 'lyric') <> 'score' limit 1;
  n := case when h is null or v = '' then 0 else public.pc_donde(h->>'text', v, p_linea) end;
  if n = 0 then raise exception 'pc_idea_cambio'; end if;
  -- quién lo escribió, según la firma de la línea; sin firma, quien añadió la hoja
  f := substr(coalesce(h->>'au', ''), n, 1);
  if f !~ '^[a-zA-Z]$' or length(h->>'au') <> cardinality(string_to_array(h->>'text', E'\n')) then f := coalesce(h->>'de', 'o'); end if;
  decide := public.pc_decide(p_id, f);
  if decide = me then p_voto := true; end if;          -- en un verso propio no hay a quién pedir permiso: se vota
  -- otra versión mía del mismo verso: se queda la última
  delete from public.private_collab_ideas i where i.collab_id = p_id and i.autor = me and i.hoja = p_hoja and i.verso = v;
  if (select count(*) from public.private_collab_ideas i where i.collab_id = p_id) >= 100
     or (select count(*) from public.private_collab_ideas i where i.collab_id = p_id and i.autor = me) >= 30 then raise exception 'pc_idea_many'; end if;
  insert into public.private_collab_ideas (collab_id, autor, hoja, linea, verso, texto, firma, voto) values (p_id, me, p_hoja, n - 1, v, t, f, coalesce(p_voto, false)) returning id into nueva;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  if coalesce(p_voto, false) then
    for m in select x.user_id from public.private_collab_miembros x where x.collab_id = p_id and x.estado = 'active' and x.user_id is not null loop
      perform public.pc_avisa1(p_id, m, 'pc_voto', me, c.title);
    end loop;
  else perform public.pc_avisa1(p_id, decide, 'pc_idea', me, c.title); end if;
  return nueva;
end;
$function$;

create function public.pc_idea_votar(p_idea uuid, p_si boolean)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); i record; c record; r text; m uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select x.* into c from public.private_collabs x join public.private_collab_ideas y on y.collab_id = x.id where y.id = p_idea for update of x;
  select * into i from public.private_collab_ideas where id = p_idea;      -- después de esperar el turno: puede haberse decidido
  if c.id is null or i.id is null or not public.pc_soy(c.id) or not public.pc_ve_hoja(c.id, i.hoja) then raise exception 'pc_idea_no'; end if;
  if c.status <> 'active' or not i.voto then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  insert into public.private_collab_votos as v (idea_id, user_id, si) values (p_idea, me, coalesce(p_si, false)) on conflict (idea_id, user_id) do update set si = excluded.si;
  r := public.pc_idea_mira(p_idea);
  if r = 'cambio' then raise exception 'pc_idea_cambio'; end if;
  if r in ('si', 'no') then
    for m in select x.user_id from public.private_collab_miembros x where x.collab_id = c.id and x.estado = 'active' and x.user_id is not null loop
      perform public.pc_avisa1(c.id, m, 'pc_voto_' || r, me, c.title);
    end loop;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = c.id;
  return r;
end;
$function$;

create function public.pc_idea_decidir(p_idea uuid, p_si boolean)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); i record; c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select x.* into c from public.private_collabs x join public.private_collab_ideas y on y.collab_id = x.id where y.id = p_idea for update of x;
  select * into i from public.private_collab_ideas where id = p_idea;
  if c.id is null or i.id is null or not public.pc_soy(c.id) or not public.pc_ve_hoja(c.id, i.hoja) then raise exception 'pc_idea_no'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if i.voto or public.pc_decide(c.id, i.firma) <> me then raise exception 'pc_idea_ajena'; end if;
  if p_si and not public.pc_idea_pone(p_idea) then raise exception 'pc_idea_cambio'; end if;
  delete from public.private_collab_ideas where id = p_idea;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = c.id;
  perform public.pc_avisa1(c.id, i.autor, case when p_si then 'pc_idea_ok' else 'pc_idea_no' end, me, c.title);
  return case when p_si then 'si' else 'no' end;
end;
$function$;

-- retirarla: quien la hizo, quien decide o quien creó la canción
create function public.pc_idea_quitar(p_idea uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); i record;
begin
  select * into i from public.private_collab_ideas where id = p_idea;
  if me is null or i.id is null or not public.pc_soy(i.collab_id)
     or not (i.autor = me or (not i.voto and public.pc_decide(i.collab_id, i.firma) = me) or exists (select 1 from public.private_collabs c where c.id = i.collab_id and c.owner_id = me)) then raise exception 'pc_idea_no'; end if;
  delete from public.private_collab_ideas where id = p_idea;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = i.collab_id;
  return 'quitada';
end;
$function$;

-- ============ 4) Encargos ============
create function public.pc_encargar(p_id uuid, p_para text, p_texto text)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; t text := public.pc_limpio(p_texto); nuevo uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and letra = p_para and estado = 'active' and user_id is not null;
  if m.id is null then raise exception 'pc_not_party'; end if;
  if t = '' or char_length(t) > 120 then raise exception 'pc_idea_mal'; end if;
  if (select count(*) from public.private_collab_encargos e where e.collab_id = p_id and e.hecho_at is null) >= 60 then raise exception 'pc_idea_many'; end if;
  insert into public.private_collab_encargos (collab_id, de, para, texto) values (p_id, me, p_para, t) returning id into nuevo;
  -- de lo ya hecho quedan los últimos 60
  delete from public.private_collab_encargos e where e.id in (select x.id from public.private_collab_encargos x where x.collab_id = p_id and x.hecho_at is not null order by x.hecho_at desc offset 60);
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  perform public.pc_avisa1(p_id, m.user_id, 'pc_task', me, c.title);
  return nuevo;
end;
$function$;

-- hecho (o no todavía): a quien le toca o quien lo pidió
create function public.pc_encargo_hecho(p_enc uuid, p_si boolean)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); e record; c record;
begin
  select * into e from public.private_collab_encargos where id = p_enc for update;
  if me is null or e.id is null or not public.pc_soy(e.collab_id) or not (e.de = me or exists (select 1 from public.private_collab_miembros m
       where m.collab_id = e.collab_id and m.letra = e.para and m.user_id = me and m.estado = 'active')) then raise exception 'pc_enc_no'; end if;
  select * into c from public.private_collabs where id = e.collab_id;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if p_si is not distinct from (e.hecho_at is not null) then return 'igual'; end if;
  update public.private_collab_encargos set hecho_at = case when p_si then now() end where id = p_enc;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = c.id;
  if p_si then perform public.pc_avisa1(c.id, e.de, 'pc_task_ok', me, c.title); end if;
  return case when p_si then 'hecho' else 'pendiente' end;
end;
$function$;

create function public.pc_encargo_quitar(p_enc uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); v uuid;
begin
  delete from public.private_collab_encargos e using public.private_collabs c
   where e.id = p_enc and c.id = e.collab_id and me in (e.de, c.owner_id) and public.pc_soy(c.id) returning c.id into v;
  if me is null or v is null then raise exception 'pc_enc_no'; end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = v;
  return 'quitado';
end;
$function$;

-- ============ 5) Cuando alguien sale: se van sus propuestas, sus votos y lo que tenía pendiente, y se vuelve a contar ============
create function public.pc_ideas_fuera()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare i uuid;
begin
  delete from public.private_collab_ideas where collab_id = new.collab_id and autor = new.user_id;
  delete from public.private_collab_votos v using public.private_collab_ideas x where x.id = v.idea_id and x.collab_id = new.collab_id and v.user_id = new.user_id;
  delete from public.private_collab_encargos where collab_id = new.collab_id and para = new.letra and hecho_at is null;
  if exists (select 1 from public.private_collabs where id = new.collab_id and status = 'active')
     and (select count(*) from public.private_collab_miembros where collab_id = new.collab_id and estado = 'active' and user_id is not null) > 1 then
    for i in select id from public.private_collab_ideas where collab_id = new.collab_id and voto loop perform public.pc_idea_mira(i); end loop;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = new.collab_id;
  return null;
end;
$function$;
create trigger pc_ideas_fuera after update of estado on public.private_collab_miembros for each row
  when (old.estado = 'active' and new.estado <> 'active' and new.user_id is not null) execute function public.pc_ideas_fuera();
revoke execute on function public.pc_ideas_fuera() from public, anon, authenticated;

revoke execute on function public.pc_proponer(uuid, text, integer, text, text, boolean), public.pc_idea_votar(uuid, boolean), public.pc_idea_decidir(uuid, boolean),
  public.pc_idea_quitar(uuid), public.pc_encargar(uuid, text, text), public.pc_encargo_hecho(uuid, boolean), public.pc_encargo_quitar(uuid) from public, anon;
grant execute on function public.pc_proponer(uuid, text, integer, text, text, boolean), public.pc_idea_votar(uuid, boolean), public.pc_idea_decidir(uuid, boolean),
  public.pc_idea_quitar(uuid), public.pc_encargar(uuid, text, text), public.pc_encargo_hecho(uuid, boolean), public.pc_encargo_quitar(uuid) to authenticated;

-- ============ 6) Hoja de reparto con fechas: quien ya había aceptado la misma cifra conserva el día en que lo hizo ============
create or replace function public.pc_reparto(p_id uuid, p_partes jsonb)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; k text; v jsonb; total int := 0;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or c.owner_id <> me then raise exception 'pc_not_owner'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if jsonb_typeof(p_partes) is distinct from 'object' then raise exception 'pc_reparto_mal'; end if;
  for k, v in select * from jsonb_each(p_partes) loop
    if jsonb_typeof(v) <> 'number' or v::text !~ '^\d{1,5}$' or not exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.letra = k and m.estado in ('active','left')) then
      raise exception 'pc_reparto_mal';
    end if;
    total := total + v::text::int;
  end loop;
  if total <> 10000 or exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and not p_partes ? m.letra) then raise exception 'pc_reparto_mal'; end if;
  if (select count(*) from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null) < 2 then raise exception 'pc_solo'; end if;
  delete from public.private_collab_partes r where r.collab_id = p_id and not p_partes ? r.letra;
  insert into public.private_collab_partes as r (collab_id, letra, parte, si, at)
    select p_id, e.key, e.value::text::int, case when e.key = 'o' then true end, now() from jsonb_each(p_partes) e
    on conflict (collab_id, letra) do update set parte = excluded.parte, at = case when r.si and r.parte = excluded.parte then r.at else now() end,
      si = case when r.letra = 'o' or (r.si and r.parte = excluded.parte) then true end;
  delete from public.notices where ref_id = p_id and kind = 'pc_split' and not coalesce(read, false);
  perform public.pc_notify(m.user_id, 'pc_split', me, p_id, c.title) from public.private_collab_miembros m join public.private_collab_partes r on r.collab_id = p_id and r.letra = m.letra
    where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me and r.si is null;
  return case when public.pc_reparto_mira(p_id) then 'agreed' else 'proposed' end;
end;
$function$;

-- ============ 7) Avisos ============
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev',
  'ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no',
  'venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin','eco_new',
  'pc_idea','pc_idea_ok','pc_idea_no','pc_voto','pc_voto_si','pc_voto_no','pc_task','pc_task_ok']));
commit;
