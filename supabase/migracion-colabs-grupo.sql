-- Colaboraciones privadas de varios artistas en la misma letra, hojas que cada cual enseña u oculta, y publicar solo si aceptan todos.
-- private_collabs sigue siendo la canción compartida. Quién participa pasa a private_collab_miembros (guest_id queda como dato histórico).
-- Una hoja oculta sale de la fila compartida y vive en private_collab_ocultas, que solo lee quien la escribió: no viaja a nadie más.

-- ============ 1) Tablas ============
create table public.private_collab_miembros (
  id uuid primary key default gen_random_uuid(),
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  letra text not null check (letra ~ '^[a-zA-Z]$'),          -- firma sus versos; no se reutiliza aunque se vaya
  estado text not null default 'pending' check (estado in ('pending','active','declined','left','removed')),
  invitado_por uuid references auth.users(id) on delete set null,
  acuerdo_at timestamptz,
  acuerdo_version integer check (acuerdo_version is null or acuerdo_version >= 1),
  si text,                                                     -- huella de la letra que aceptó publicar
  versos integer,                                              -- si se le retiró: cuántos versos había aportado (la marca que queda)
  created_at timestamptz not null default now(),
  unique (collab_id, user_id),
  unique (collab_id, letra)
);
create index private_collab_miembros_user_idx on public.private_collab_miembros (user_id, estado);
create index private_collab_miembros_invita_idx on public.private_collab_miembros (invitado_por);

create table public.private_collab_ocultas (
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  hoja text not null check (char_length(hoja) between 1 and 60),
  autor uuid not null references auth.users(id) on delete cascade,
  titulo text not null default '' check (char_length(titulo) <= 120),
  pos integer not null default 0,
  datos jsonb not null check (jsonb_typeof(datos) = 'object' and octet_length(datos::text) <= 262144),
  updated_at timestamptz not null default now(),
  primary key (collab_id, hoja)
);
create index private_collab_ocultas_autor_idx on public.private_collab_ocultas (autor);

-- hoja de reparto: el porcentaje propuesto a cada artista. Hasta que lo acepta, el servidor solo se lo enseña a esa persona y a quien lo propone
create table public.private_collab_partes (
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  letra text not null,
  parte integer not null check (parte between 0 and 10000),     -- centésimas de %
  si boolean,                                                  -- null sin contestar, false no
  at timestamptz,
  primary key (collab_id, letra)
);

alter table public.private_collabs
  add column ocultas jsonb not null default '[]'::jsonb check (jsonb_typeof(ocultas) = 'array'),
  add column reparto_at timestamptz,                                                       -- cuándo lo aceptaron todos
  add column huella text generated always as (md5(title || lyrics::text)) stored;
alter table public.private_collabs drop constraint private_collabs_check1;

alter table public.private_collab_miembros enable row level security;
alter table public.private_collab_ocultas enable row level security;
alter table public.private_collab_partes enable row level security;
revoke all on public.private_collab_partes from anon, authenticated;
grant select on public.private_collab_partes to authenticated;
grant select on public.private_collab_partes to service_role;
revoke all on public.private_collab_miembros, public.private_collab_ocultas from anon, authenticated;
grant select on public.private_collab_miembros to authenticated;
grant select on public.private_collab_ocultas to authenticated;
grant update (datos, pos) on public.private_collab_ocultas to authenticated;
grant select, update on public.private_collab_miembros to service_role;
grant select, delete on public.private_collab_ocultas to service_role;

-- lo que ya existía
insert into public.private_collab_miembros (collab_id, user_id, letra, estado)
  select id, owner_id, 'o', 'active' from public.private_collabs;
insert into public.private_collab_miembros (collab_id, user_id, letra, estado, invitado_por, acuerdo_at, acuerdo_version)
  select id, guest_id, 'g',
         case status when 'active' then 'active' when 'pending' then 'pending' when 'declined' then 'declined' else 'left' end,
         owner_id, agreement_at, agreement_version
    from public.private_collabs where guest_id is not null;

-- ============ 2) Quién puede qué ============
-- participa ahora mismo (quien la creó, siempre)
create or replace function public.pc_soy(p_id uuid)
returns boolean language sql stable security definer set search_path to ''
as $function$
  select exists (select 1 from public.private_collabs c where c.id = p_id and (c.owner_id = auth.uid()
    or (c.status = 'active' and not public.is_blocked_pair(c.owner_id, auth.uid())
        and exists (select 1 from public.private_collab_miembros m where m.collab_id = c.id and m.user_id = auth.uid() and m.estado = 'active'))));
$function$;
-- la hoja está a la vista de quien pregunta
create or replace function public.pc_ve_hoja(p_id uuid, p_hoja text)
returns boolean language sql stable security definer set search_path to ''
as $function$
  select not exists (select 1 from public.private_collabs c, jsonb_array_elements(c.ocultas) o
    where c.id = p_id and o->>'id' = p_hoja
      and not exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.user_id = auth.uid() and m.letra = o->>'de'));
$function$;
-- hay un bloqueo entre p_uid y alguien del grupo (o invitado)
create or replace function public.pc_bloqueo(p_id uuid, p_uid uuid)
returns boolean language sql stable security definer set search_path to ''
as $function$
  select exists (select 1 from public.private_collab_miembros m join public.user_blocks b
      on (b.blocker = m.user_id and b.blocked = p_uid) or (b.blocker = p_uid and b.blocked = m.user_id)
    where m.collab_id = p_id and m.estado in ('active','pending') and m.user_id <> p_uid);
$function$;
revoke execute on function public.pc_soy(uuid) from public, anon;
revoke execute on function public.pc_ve_hoja(uuid, text) from public, anon;
revoke execute on function public.pc_bloqueo(uuid, uuid) from public, anon, authenticated;
grant execute on function public.pc_soy(uuid) to authenticated;
grant execute on function public.pc_ve_hoja(uuid, text) to authenticated;

-- un porcentaje se ve: el propio, el que ya está aceptado, o todos si la canción es de quien pregunta o el reparto está acordado
create or replace function public.pc_ve_parte(p_id uuid, p_letra text, p_si boolean)
returns boolean language sql stable security definer set search_path to ''
as $function$
  select public.pc_soy(p_id) and (p_si is true
    or exists (select 1 from public.private_collabs c where c.id = p_id and (c.owner_id = auth.uid() or c.reparto_at is not null))
    or exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.letra = p_letra and m.user_id = auth.uid()));
$function$;
revoke execute on function public.pc_ve_parte(uuid, text, boolean) from public, anon;
grant execute on function public.pc_ve_parte(uuid, text, boolean) to authenticated;
create policy pcr_leer on public.private_collab_partes for select to authenticated using (public.pc_ve_parte(collab_id, letra, si));

drop policy pc_select_guest on public.private_collabs;
drop policy pc_update_guest on public.private_collabs;
create policy pc_select_miembro on public.private_collabs for select to authenticated using (status = 'active' and public.pc_soy(id));
create policy pc_update_miembro on public.private_collabs for update to authenticated
  using (status = 'active' and public.pc_soy(id)) with check (status = 'active');

create policy pcm_leer on public.private_collab_miembros for select to authenticated using (public.pc_soy(collab_id));
-- lo oculto es solo de quien lo escribió, también si ya no está en el grupo: así puede recuperarlo
create policy pco_leer on public.private_collab_ocultas for select to authenticated using (autor = (select auth.uid()));
create policy pco_cambiar on public.private_collab_ocultas for update to authenticated
  using (autor = (select auth.uid()) and public.pc_soy(collab_id)) with check (autor = (select auth.uid()));

drop policy pcc_leer on public.private_collab_comentarios;
create policy pcc_leer on public.private_collab_comentarios for select to authenticated
  using (public.pc_soy(collab_id) and public.pc_ve_hoja(collab_id, hoja));

-- ============ 3) Disparadores ============
create or replace function public.pc_touch()
returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if new.comentarios_at is distinct from old.comentarios_at
     and to_jsonb(new) - 'comentarios_at' - 'updated_at' - 'huella' = to_jsonb(old) - 'comentarios_at' - 'updated_at' - 'huella' then
    new.updated_at = old.updated_at;
  else
    new.updated_at = clock_timestamp();
  end if;
  return new;
end;
$function$;

create or replace function public.pc_hora()
returns trigger language plpgsql set search_path to ''
as $function$ begin new.updated_at = clock_timestamp(); return new; end; $function$;
create trigger pco_hora before update on public.private_collab_ocultas for each row execute function public.pc_hora();

-- de quién es cada hoja lo pone el servidor, y una hoja oculta no puede volver a la letra compartida desde un móvil atrasado
create or replace function public.pc_hojas()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare yo text;
begin
  if (new.lyrics, new.title, new.info, new.color) is distinct from (old.lyrics, old.title, old.info, old.color) and auth.uid() is not null then
    new.last_editor = auth.uid();
  end if;
  if new.lyrics is distinct from old.lyrics and jsonb_typeof(new.lyrics) = 'array' then
    select letra into yo from public.private_collab_miembros where collab_id = new.id and user_id = auth.uid();
    select coalesce(jsonb_agg(h || jsonb_build_object('de', coalesce(
             (select coalesce(a->>'de', 'o') from jsonb_array_elements(old.lyrics) a where a->>'id' = h->>'id' limit 1),
             (select a->>'de' from jsonb_array_elements(old.ocultas) a where a->>'id' = h->>'id' limit 1), yo, 'o')) order by n), '[]'::jsonb)
      into new.lyrics
      from jsonb_array_elements(new.lyrics) with ordinality as e(h, n)
     where jsonb_typeof(h) = 'object' and not exists (select 1 from jsonb_array_elements(new.ocultas) o where o->>'id' = h->>'id');
  end if;
  return new;
end;
$function$;
create trigger pc_hojas before update on public.private_collabs for each row execute function public.pc_hojas();
revoke execute on function public.pc_hojas() from public, anon, authenticated;
revoke execute on function public.pc_hora() from public, anon, authenticated;

-- ============ 4) Ayudantes internos ============
create or replace function public.pc_avisa(p_id uuid, p_kind text, p_from uuid, p_title text)
returns void language sql security definer set search_path to ''
as $function$
  select public.pc_notify(m.user_id, p_kind, p_from, p_id, p_title)
    from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id <> p_from;
$function$;
-- la propuesta de publicar se cae al entrar o salir alguien
create or replace function public.pc_sin_propuesta(p_id uuid)
returns void language sql security definer set search_path to ''
as $function$
  update public.private_collab_miembros set si = null where collab_id = p_id and si is not null;
  update public.private_collabs set publish_requested_by = null where id = p_id;
$function$;
-- ¿están todos los síes y suman 100? Entonces el reparto queda acordado, con su fecha
create or replace function public.pc_reparto_mira(p_id uuid)
returns boolean language plpgsql security definer set search_path to ''
as $function$
declare todo boolean;
begin
  select coalesce(sum(r.parte), 0) = 10000 and count(*) > 1 and not exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null
      and not exists (select 1 from public.private_collab_partes x where x.collab_id = p_id and x.letra = m.letra and x.si))
    into todo from public.private_collab_partes r where r.collab_id = p_id;
  update public.private_collabs set reparto_at = case when todo then now() end, updated_at = now() where id = p_id;
  return todo;
end;
$function$;
revoke execute on function public.pc_reparto_mira(uuid) from public, anon, authenticated;

-- una hoja sin los versos de una persona: devuelve la hoja, lo retirado y cuántos versos eran. Las etiquetas ([Estribillo]) se quedan
create or replace function public.pc_sin_letra(h jsonb, l text)
returns table (hoja jsonb, quitado text, n integer) language plpgsql immutable set search_path to ''
as $function$
declare t text := coalesce(h->>'text', ''); au text := coalesce(h->>'au', ''); ln text[] := string_to_array(t, E'\n'); o text[] := '{}'; q text[] := '{}';
  i int; k int := 0; pos int := 0; largo int; ini int[] := '{}'; fin int[] := '{}'; corte boolean := false; va boolean;
begin
  n := 0; hoja := h; quitado := '';
  if t = '' or length(au) <> cardinality(ln) then return next; return; end if;
  for i in 1..cardinality(ln) loop
    largo := length(ln[i]) + length(regexp_replace(ln[i], '[^\U00010000-\U0010FFFF]', '', 'g')) + 1;   -- en unidades de JavaScript
    va := substr(au, i, 1) = l and btrim(ln[i]) <> '' and ln[i] !~ '^\s*\[.*\]\s*$';
    if va then n := n + 1; q := q || ln[i]; corte := true;
    elsif btrim(ln[i]) = '' and corte and (cardinality(o) = 0 or btrim(o[cardinality(o)]) = '') then va := true;
    else o := o || ln[i]; k := k + 1; if btrim(ln[i]) <> '' then corte := false; end if; end if;
    if va then ini := ini || pos; fin := fin || (pos + largo); au := overlay(au placing '#' from i for 1); end if;
    pos := pos + largo;
  end loop;
  if n = 0 then return next; return; end if;
  while cardinality(o) > 0 and btrim(o[cardinality(o)]) = '' loop o := o[1:cardinality(o) - 1]; end loop;
  quitado := array_to_string(q, E'\n');
  hoja := h || jsonb_build_object('text', array_to_string(o, E'\n'), 'au', case when cardinality(o) = 0 then '-' else left(replace(au, '#', ''), cardinality(o)) end);
  if jsonb_typeof(h->'fmt') = 'array' then
    hoja := hoja || jsonb_build_object('fmt', (select coalesce(jsonb_agg(z.f || jsonb_build_object('a', z.a, 'b', z.b) order by z.a), '[]'::jsonb) from (
      select f, (f->>'a')::int - (select coalesce(sum(greatest(0, least((f->>'a')::int, fin[j]) - ini[j])), 0) from generate_subscripts(ini, 1) j)::int a,
                (f->>'b')::int - (select coalesce(sum(greatest(0, least((f->>'b')::int, fin[j]) - ini[j])), 0) from generate_subscripts(ini, 1) j)::int b
        from jsonb_array_elements(h->'fmt') f where f->>'a' ~ '^\d{1,7}$' and f->>'b' ~ '^\d{1,7}$') z where z.b > z.a));
  end if;
  return next;
end;
$function$;
revoke execute on function public.pc_sin_letra(jsonb, text) from public, anon, authenticated;

-- alguien deja de estar: sus hojas ocultas siguen siendo suyas (las recupera), pero el grupo las olvida con sus comentarios
create or replace function public.pc_fuera(p_id uuid, p_uid uuid, p_estado text)
returns void language plpgsql security definer set search_path to ''
as $function$
begin
  update public.private_collab_miembros set estado = p_estado, acuerdo_at = null, acuerdo_version = null, si = null
   where collab_id = p_id and user_id = p_uid;
  delete from public.private_collab_comentarios m using public.private_collab_ocultas o
   where m.collab_id = p_id and o.collab_id = p_id and o.hoja = m.hoja and o.autor = p_uid;
  update public.private_collabs c set ocultas = coalesce((select jsonb_agg(x) from jsonb_array_elements(c.ocultas) x
     where not exists (select 1 from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = p_uid and o.hoja = x->>'id')), '[]'::jsonb)
   where c.id = p_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_uid;
  perform public.pc_sin_propuesta(p_id);
  -- quien sale por su cuenta conserva el porcentaje que ya había aceptado; si no, hay que proponerlo de nuevo
  delete from public.private_collab_partes r using public.private_collab_miembros m
   where r.collab_id = p_id and m.collab_id = p_id and m.user_id = p_uid and r.letra = m.letra and (p_estado = 'removed' or r.si is not true);
  if found then update public.private_collabs set reparto_at = null where id = p_id; end if;
end;
$function$;
revoke execute on function public.pc_avisa(uuid, text, uuid, text) from public, anon, authenticated;
revoke execute on function public.pc_sin_propuesta(uuid) from public, anon, authenticated;
revoke execute on function public.pc_fuera(uuid, uuid, text) from public, anon, authenticated;

-- ============ 5) Invitar ============
-- cualquiera que participe puede añadir artistas; tope de seguridad: 20 personas por canción
create or replace function public.pc_sumar(p_id uuid, p_guest uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; g record; m record; l text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
  if p_guest is null or p_guest = me or p_guest = c.owner_id then raise exception 'pc_bad_guest'; end if;
  select user_id, is_public, account_type into g from public.profiles where user_id = p_guest;
  if not found or not g.is_public then raise exception 'pc_bad_guest'; end if;
  if g.account_type = 'listener' then raise exception 'pc_listener'; end if;
  if public.pc_bloqueo(p_id, p_guest) then raise exception 'pc_blocked'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_guest;
  if found and m.estado in ('pending','active') then raise exception 'pc_dup'; end if;
  if found and m.estado = 'removed' and me <> c.owner_id then raise exception 'pc_bad_guest'; end if;
  if (select count(*) from public.private_collab_miembros x where x.collab_id = p_id and x.estado in ('pending','active')) >= 20 then raise exception 'pc_lleno'; end if;
  if (select count(*) from public.private_collab_miembros x where x.invitado_por = me and x.estado = 'pending') >= 40 then raise exception 'pc_too_many'; end if;
  -- insistir a quien ya dijo que no: como mucho una vez al día
  if m.id is not null and exists (select 1 from public.private_collab_miembros x where x.id = m.id and x.estado = 'declined' and x.created_at > now() - interval '1 day') then
    raise exception 'pc_dijo_no';
  end if;
  if m.id is not null then
    update public.private_collab_miembros set estado = 'pending', invitado_por = me, acuerdo_at = null, acuerdo_version = null, si = null, versos = null, created_at = now() where id = m.id;
  else
    select x.l into l from regexp_split_to_table('ogabcdefhijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', '') with ordinality x(l, n)
     where not exists (select 1 from public.private_collab_miembros y where y.collab_id = p_id and y.letra = x.l) order by x.n limit 1;
    if l is null then raise exception 'pc_lleno'; end if;
    insert into public.private_collab_miembros (collab_id, user_id, letra, invitado_por) values (p_id, p_guest, l, me);
  end if;
  update public.private_collabs set guest_id = coalesce(guest_id, p_guest) where id = p_id;
  perform public.pc_notify(p_guest, 'pc_invite', me, p_id, c.title);
  return 'invited';
end;
$function$;

create or replace function public.pc_invitar(p_guests uuid[], p_title text, p_lyrics jsonb, p_info jsonb, p_color text)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); nid uuid; g uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if coalesce(cardinality(p_guests), 0) = 0 then raise exception 'pc_bad_guest'; end if;
  if cardinality(p_guests) > 19 then raise exception 'pc_lleno'; end if;
  if octet_length(coalesce(p_lyrics, '[]'::jsonb)::text) > 200000 or octet_length(coalesce(p_info, '{}'::jsonb)::text) > 20000 then raise exception 'pc_too_big'; end if;
  if (select count(*) from public.private_collabs where owner_id = me and status = 'pending') >= 20 then raise exception 'pc_too_many'; end if;
  insert into public.private_collabs (owner_id, title, lyrics, info, color, last_editor)
  values (me, left(coalesce(p_title, ''), 120),
          (select coalesce(jsonb_agg(h || '{"de":"o"}'::jsonb order by n), '[]'::jsonb) from jsonb_array_elements(coalesce(p_lyrics, '[]'::jsonb)) with ordinality e(h, n) where jsonb_typeof(h) = 'object'),
          coalesce(p_info, '{}'::jsonb), case when p_color ~ '^#[0-9a-fA-F]{6}$' then p_color end, me)
  returning id into nid;
  insert into public.private_collab_miembros (collab_id, user_id, letra, estado) values (nid, me, 'o', 'active');
  foreach g in array array(select distinct unnest(p_guests)) loop perform public.pc_sumar(nid, g); end loop;
  return nid;
end;
$function$;
create or replace function public.pc_invite(p_guest uuid, p_title text, p_lyrics jsonb, p_info jsonb, p_color text)
returns uuid language sql security definer set search_path to ''
as $function$ select public.pc_invitar(array[p_guest], p_title, p_lyrics, p_info, p_color); $function$;

drop function public.pc_my_invites();
create function public.pc_my_invites()
returns table (id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamptz,
               track_path text, track_name text, track_mime text, agreement_at timestamptz, gente text[])
language sql stable security definer set search_path to ''
as $function$
  select c.id, p.user_id, p.name, p.handle, p.photo, c.title, m.created_at, c.track_path, c.track_name, c.track_mime, m.acuerdo_at,
         array(select q.handle from public.private_collab_miembros x join public.profiles q on q.user_id = x.user_id
                where x.collab_id = c.id and x.estado = 'active' and x.user_id <> p.user_id order by x.created_at)
    from public.private_collab_miembros m join public.private_collabs c on c.id = m.collab_id
    join public.profiles p on p.user_id = coalesce(m.invitado_por, c.owner_id)
   where m.user_id = auth.uid() and m.estado = 'pending' and c.status in ('pending','active')
     and not public.pc_bloqueo(c.id, auth.uid())
   order by m.created_at desc;
$function$;

create or replace function public.pc_agree(p_id uuid)
returns timestamptz language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); m record; c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me and letra <> 'o' and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_guest'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if public.pc_bloqueo(p_id, me) and m.estado = 'pending' or public.is_blocked_pair(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if m.acuerdo_at is null then
    update public.private_collab_miembros set acuerdo_at = now(), acuerdo_version = 2 where id = m.id returning acuerdo_at into m.acuerdo_at;
  end if;
  return m.acuerdo_at;
end;
$function$;

create or replace function public.pc_respond(p_id uuid, p_accept boolean)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; k text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me;
  if m.id is null then raise exception 'pc_not_guest'; end if;
  if m.estado <> 'pending' or c.status not in ('pending','active') then raise exception 'pc_not_pending'; end if;
  if p_accept then
    if c.track_path is not null and m.acuerdo_at is null then raise exception 'pc_agree_required'; end if;
    if not public.pc_is_artist(me) or not public.pc_is_artist(c.owner_id) then raise exception 'pc_listener'; end if;
    if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
    if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collab_miembros set estado = 'active' where id = m.id;
    perform public.pc_sin_propuesta(p_id);
    update public.private_collabs set status = 'active', reparto_at = null where id = p_id;   -- hay alguien más: el reparto se completa con su parte
    k := 'pc_accept';
  else
    update public.private_collab_miembros set estado = 'declined', acuerdo_at = null, acuerdo_version = null where id = m.id;
    if c.status = 'pending' and not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active')) then
      update public.private_collabs set status = 'declined' where id = p_id;
    else update public.private_collabs set updated_at = now() where id = p_id; end if;
    k := 'pc_decline';
  end if;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = me;
  perform public.pc_notify(u, k, me, p_id, c.title) from (select distinct u from unnest(array[c.owner_id, m.invitado_por]) u) z where u is not null;
  return case when p_accept then 'active' else 'declined' end;
end;
$function$;

-- ============ 6) Salir, quitar, terminar ============
create or replace function public.pc_end(p_id uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; solo boolean;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me <> c.owner_id and m.estado = 'pending' then perform public.pc_respond(p_id, false); return 'declined'; end if;
  if me <> c.owner_id then
    perform public.pc_fuera(p_id, me, 'left');
    perform public.pc_avisa(p_id, 'pc_left', me, c.title);
    solo := not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active'));
    if not solo then return 'left'; end if;
  else
    perform public.pc_avisa(p_id, 'pc_ended', me, c.title);
  end if;
  -- termina para todos: quien la creó se queda con la letra y recupera lo que tuviera oculto
  update public.private_collab_miembros set estado = case estado when 'active' then 'left' else 'removed' end, acuerdo_at = null, acuerdo_version = null, si = null
   where collab_id = p_id and letra <> 'o' and estado in ('pending','active');
  update public.private_collabs x set ocultas = '[]'::jsonb,
         lyrics = x.lyrics || coalesce((select jsonb_agg(o.datos || jsonb_build_object('id', o.hoja, 'de', 'o') order by o.pos)
           from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = c.owner_id), '[]'::jsonb),
         status = 'ended', publish_requested_by = null, track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null, agreement_at = null
   where x.id = p_id;
  delete from public.private_collab_ocultas where collab_id = p_id and autor = c.owner_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite';
  return 'ended';
end;
$function$;

-- quitar a alguien (solo quien creó la canción): sus versos, comentarios y pista salen de la canción y pasan a ser solo suyos;
-- aquí queda la marca de que participó. Cancelar una invitación puede hacerlo también quien la envió.
create or replace function public.pc_quitar(p_id uuid, p_user uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; hj record; v record; nv int := 0; nueva jsonb := '[]'::jsonb;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_user and letra <> 'o' and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_party'; end if;
  if me <> c.owner_id and not (m.estado = 'pending' and m.invitado_por = me) then raise exception 'pc_not_owner'; end if;
  if m.estado = 'pending' then
    -- invitación cancelada: se puede volver a invitar
    update public.private_collab_miembros set estado = 'left', acuerdo_at = null, acuerdo_version = null where id = m.id;
    delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_user;
    update public.private_collabs set updated_at = now() where id = p_id;
  else
    -- 1) de la letra compartida
    for hj in select e.h, e.i from jsonb_array_elements(c.lyrics) with ordinality e(h, i) order by e.i loop
      select * into v from public.pc_sin_letra(hj.h, m.letra);
      nv := nv + v.n;
      if v.n > 0 then
        insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
          values (p_id, gen_random_uuid()::text, p_user, c.title, hj.i::int, (hj.h - 'au' - 'fmt' - 'de') || jsonb_build_object('text', v.quitado, 'fmt', null));
      end if;
      -- su hoja, si no queda nada de nadie, se va entera
      if not (coalesce(hj.h->>'de', 'o') = m.letra and btrim(coalesce(v.hoja->>'text', ''), E' \n') = '') then nueva := nueva || jsonb_build_array(v.hoja); end if;
    end loop;
    if jsonb_array_length(nueva) = 0 then nueva := jsonb_build_array((c.lyrics->0 - 'fmt') || '{"text":"","au":"-"}'::jsonb); end if;
    -- 2) de las hojas ocultas de otras personas, donde también pudo escribir
    for hj in select * from public.private_collab_ocultas where collab_id = p_id and autor <> p_user loop
      select * into v from public.pc_sin_letra(hj.datos, m.letra);
      if v.n > 0 then
        nv := nv + v.n;
        update public.private_collab_ocultas set datos = v.hoja where collab_id = p_id and hoja = hj.hoja;
        insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
          values (p_id, gen_random_uuid()::text, p_user, c.title, 1000 + hj.pos, (hj.datos - 'au' - 'fmt' - 'de') || jsonb_build_object('text', v.quitado, 'fmt', null));
      end if;
    end loop;
    -- 3) sus comentarios (si alguien respondió, queda «Comentario borrado»)
    delete from public.private_collab_voces z using public.private_collab_comentarios k where z.comentario_id = k.id and k.collab_id = p_id and k.autor = p_user;
    update public.private_collab_comentarios k set borrado = true, texto = '', voz_seg = null, onda = null where k.collab_id = p_id and k.autor = p_user and not k.borrado
       and exists (select 1 from public.private_collab_comentarios h where h.padre = k.id and h.autor is distinct from p_user);
    delete from public.private_collab_comentarios k where k.collab_id = p_id and k.autor = p_user and not k.borrado;
    -- 4) la versión pública llevaba sus versos: se retira, y se puede volver a publicar sin ellos
    if c.published_song_id is not null then
      delete from public.public_songs where id = c.published_song_id and (coauthor_id is not null or coautores is not null);
    end if;
    update public.private_collabs set lyrics = nueva, comentarios_at = clock_timestamp(),
           published_song_id = null, published_at = null,
           track_path = case when track_by = p_user then null else track_path end, track_name = case when track_by = p_user then null else track_name end,
           track_mime = case when track_by = p_user then null else track_mime end, track_size = case when track_by = p_user then null else track_size end,
           track_by = case when track_by = p_user then null else track_by end where id = p_id;
    perform public.pc_fuera(p_id, p_user, 'removed');
    update public.private_collab_miembros set versos = nv where id = m.id;
    perform public.pc_notify(p_user, 'pc_removed', me, p_id, c.title);
  end if;
  if not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active')) then
    if me = c.owner_id then perform public.pc_end(p_id);
    else update public.private_collabs set status = 'ended' where id = p_id; end if;
  end if;
  return 'removed';
end;
$function$;

-- ============ 7) Hojas visibles u ocultas ============
create or replace function public.pc_hoja_ver(p_id uuid, p_hoja text, p_ver boolean)
returns timestamptz language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; yo text; h jsonb; pz int; o record; r timestamptz;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  select letra into yo from public.private_collab_miembros where collab_id = p_id and user_id = me;
  if p_ver then
    select * into o from public.private_collab_ocultas where collab_id = p_id and hoja = p_hoja and autor = me;
    if not found then raise exception 'pc_hoja_no'; end if;
    h := o.datos || jsonb_build_object('id', p_hoja, 'de', yo);
    delete from public.private_collab_ocultas where collab_id = p_id and hoja = p_hoja;
    update public.private_collabs x set
      lyrics = (select jsonb_agg(y.e order by y.n) from (select e, (n - 1)::numeric n from jsonb_array_elements(x.lyrics) with ordinality z(e, n) union all select h, o.pos - 0.5) y),
      ocultas = (select coalesce(jsonb_agg(e), '[]'::jsonb) from jsonb_array_elements(x.ocultas) e where e->>'id' <> p_hoja)
     where x.id = p_id returning updated_at into r;
  else
    select e, (z.n - 1)::int into h, pz from jsonb_array_elements(c.lyrics) with ordinality z(e, n) where e->>'id' = p_hoja limit 1;
    if h is null then raise exception 'pc_hoja_no'; end if;
    if coalesce(h->>'de', 'o') <> yo then raise exception 'pc_hoja_ajena'; end if;
    if jsonb_array_length(c.lyrics) < 2 then raise exception 'pc_hoja_unica'; end if;
    if (select count(*) from public.private_collab_ocultas where collab_id = p_id and autor = me) >= 40 then raise exception 'pc_too_many'; end if;
    insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos) values (p_id, p_hoja, me, c.title, pz, h);
    update public.private_collabs x set
      lyrics = (select jsonb_agg(z.e order by z.n) from jsonb_array_elements(x.lyrics) with ordinality z(e, n) where z.e->>'id' <> p_hoja),
      ocultas = x.ocultas || jsonb_build_array(jsonb_build_object('id', p_hoja, 'de', yo))
     where x.id = p_id returning updated_at into r;
  end if;
  return r;
end;
$function$;

-- borrar una hoja que está oculta (o recoger las que quedaron al salir del grupo)
create or replace function public.pc_hoja_quitar(p_id uuid, p_hoja text)
returns void language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid();
begin
  perform 1 from public.private_collabs where id = p_id for update;
  delete from public.private_collab_ocultas where collab_id = p_id and hoja = p_hoja and autor = me;
  if me is null or not found then raise exception 'pc_hoja_no'; end if;
  delete from public.private_collab_comentarios where collab_id = p_id and hoja = p_hoja
     and exists (select 1 from public.private_collabs c, jsonb_array_elements(c.ocultas) e where c.id = p_id and e->>'id' = p_hoja);
  update public.private_collabs x set ocultas = (select coalesce(jsonb_agg(e), '[]'::jsonb) from jsonb_array_elements(x.ocultas) e where e->>'id' <> p_hoja)
   where x.id = p_id and exists (select 1 from jsonb_array_elements(x.ocultas) e where e->>'id' = p_hoja);
end;
$function$;

-- una hoja que nace oculta (al recuperarla de la papelera): no pasa ni un momento por la letra compartida
create or replace function public.pc_hoja_poner(p_id uuid, p_hoja text, p_datos jsonb, p_pos integer)
returns timestamptz language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; yo text; r timestamptz;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if exists (select 1 from jsonb_array_elements(c.lyrics || c.ocultas) e where e->>'id' = p_hoja) then raise exception 'pc_hoja_no'; end if;
  if (select count(*) from public.private_collab_ocultas where collab_id = p_id and autor = me) >= 40 then raise exception 'pc_too_many'; end if;
  select letra into yo from public.private_collab_miembros where collab_id = p_id and user_id = me;
  insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
    values (p_id, p_hoja, me, c.title, coalesce(p_pos, 0), p_datos || jsonb_build_object('id', p_hoja, 'de', yo));
  update public.private_collabs x set ocultas = x.ocultas || jsonb_build_array(jsonb_build_object('id', p_hoja, 'de', yo))
   where x.id = p_id returning updated_at into r;
  return r;
end;
$function$;

-- ============ 8) Publicar: aceptan todos, y todos aceptan la misma letra ============
alter table public.public_songs add column coautores jsonb check (coautores is null or (jsonb_typeof(coautores) = 'array' and octet_length(coautores::text) <= 6000));
grant select (coautores) on public.public_songs to anon, authenticated;
create policy pc_coautores_insert_guard on public.public_songs as restrictive for insert to authenticated with check (coautores is null);
create policy pc_coautores_update_guard on public.public_songs as restrictive for update to authenticated using (coautores is null) with check (coautores is null);
create policy pc_coautores_delete_guard on public.public_songs as restrictive for delete to authenticated using (coautores is null);
create policy pc_coautores_read on public.public_songs for select to authenticated
  using (coautores @> jsonb_build_array(jsonb_build_object('u', (select auth.uid()))));

create or replace function public.pc_propose_publish(p_id uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if (select count(*) from public.private_collab_miembros where collab_id = p_id and estado = 'active' and user_id is not null) < 2 then raise exception 'pc_solo'; end if;
  if exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and not public.pc_is_artist(m.user_id)) then raise exception 'pc_listener'; end if;
  if c.publish_requested_by = me then return 'already'; end if;
  if c.publish_requested_by is not null then raise exception 'pc_already_requested'; end if;
  update public.private_collab_miembros set si = case when user_id = me then c.huella end where collab_id = p_id;
  update public.private_collabs set publish_requested_by = me where id = p_id;
  perform public.pc_avisa(p_id, 'pc_publish', me, c.title);
  return 'requested';
end;
$function$;

drop function public.pc_approve_publish(uuid);
create function public.pc_approve_publish(p_id uuid, p_huella text default null)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; g record; lyr text; sid uuid; co jsonb;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if c.publish_requested_by is null then raise exception 'pc_no_request'; end if;
  if p_huella is distinct from c.huella then raise exception 'pc_cambio'; end if;
  if exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and not public.pc_is_artist(m.user_id)) then raise exception 'pc_listener'; end if;
  update public.private_collab_miembros set si = c.huella where collab_id = p_id and user_id = me;
  if exists (select 1 from public.private_collab_miembros where collab_id = p_id and estado = 'active' and user_id is not null and si is distinct from c.huella)
     or (select count(*) from public.private_collab_miembros where collab_id = p_id and estado = 'active' and user_id is not null) < 2 then
    update public.private_collabs set updated_at = now() where id = p_id;
    return null;
  end if;
  select string_agg(btrim(s->>'text'), E'\n\n' order by ord) into lyr
    from jsonb_array_elements(c.lyrics) with ordinality as e(s, ord)
   where coalesce(s->>'type', 'lyric') <> 'score' and btrim(coalesce(s->>'text', '')) <> '';
  if lyr is null then raise exception 'pc_no_lyrics'; end if;
  select jsonb_agg(jsonb_build_object('u', p.user_id, 'h', left(p.handle, 30), 'n', left(p.name, 60)) order by m.created_at, m.letra) into co
    from public.private_collab_miembros m join public.profiles p on p.user_id = m.user_id
   where m.collab_id = p_id and m.estado = 'active' and m.user_id <> c.owner_id;
  insert into public.public_songs
    (user_id, song_id, title, lyrics, genre, bpm, music_key, coauthor_id, coauthor_handle, coauthor_name, coautores, updated_at)
  values
    (c.owner_id, 'pc:' || c.id::text, left(coalesce(c.title, ''), 120), left(lyr, 20000),
     left(coalesce(c.info->>'genre', ''), 40), null, nullif(left(coalesce(c.info->>'key', ''), 12), ''),
     (co->0->>'u')::uuid, co->0->>'h', co->0->>'n', co, now())
  on conflict (user_id, song_id) do update
    set title = excluded.title, lyrics = excluded.lyrics, genre = excluded.genre, music_key = excluded.music_key,
        coauthor_id = excluded.coauthor_id, coauthor_handle = excluded.coauthor_handle, coauthor_name = excluded.coauthor_name,
        coautores = excluded.coautores, updated_at = now()
  returning id into sid;
  update public.private_collab_miembros set si = null where collab_id = p_id;
  update public.private_collabs set published_song_id = sid, published_at = now(), publish_requested_by = null where id = p_id;
  perform public.pc_avisa(p_id, 'pc_published', me, c.title);
  return sid;
end;
$function$;

create or replace function public.pc_reject_publish(p_id uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.publish_requested_by is null or c.publish_requested_by = me then raise exception 'pc_no_request'; end if;
  perform public.pc_sin_propuesta(p_id);
  perform public.pc_avisa(p_id, 'pc_preject', me, c.title);
  return 'rejected';
end;
$function$;

create or replace function public.pc_withdraw_publish(p_id uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.publish_requested_by is distinct from me then raise exception 'pc_no_request'; end if;
  perform public.pc_sin_propuesta(p_id);
  return 'withdrawn';
end;
$function$;

create or replace function public.pc_unpublish(p_id uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.published_song_id is null then raise exception 'pc_not_published'; end if;
  delete from public.public_songs where id = c.published_song_id and (coauthor_id is not null or coautores is not null);
  update public.private_collabs set published_song_id = null, published_at = null where id = p_id;
  perform public.pc_sin_propuesta(p_id);
  perform public.pc_avisa(p_id, 'pc_unpub', me, c.title);
  return 'unpublished';
end;
$function$;

-- ============ 8b) Hoja de reparto: quien creó la canción propone un porcentaje a cada artista y cada artista acepta el suyo ============
-- p_partes: {letra: centésimas de %}. Quien ya había aceptado la misma cifra no tiene que volver a hacerlo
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
    on conflict (collab_id, letra) do update set parte = excluded.parte, at = now(),
      si = case when r.letra = 'o' or (r.si and r.parte = excluded.parte) then true end;
  delete from public.notices where ref_id = p_id and kind = 'pc_split' and not coalesce(read, false);
  perform public.pc_notify(m.user_id, 'pc_split', me, p_id, c.title) from public.private_collab_miembros m join public.private_collab_partes r on r.collab_id = p_id and r.letra = m.letra
    where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me and r.si is null;
  return case when public.pc_reparto_mira(p_id) then 'agreed' else 'proposed' end;
end;
$function$;

create or replace function public.pc_reparto_si(p_id uuid, p_parte integer, p_si boolean)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; l text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  select letra into l from public.private_collab_miembros where collab_id = p_id and user_id = me;
  -- se acepta lo que se ha visto: si la propuesta cambió, hay que mirarla otra vez
  update public.private_collab_partes set si = coalesce(p_si, false), at = now() where collab_id = p_id and letra = l and parte = p_parte and si is not true;
  if not found then raise exception 'pc_reparto_cambio'; end if;
  delete from public.notices where ref_id = p_id and kind = 'pc_split' and user_id = me;
  if p_si is not true then
    update public.private_collabs set updated_at = now() where id = p_id;
    perform public.pc_notify(c.owner_id, 'pc_split_no', me, p_id, c.title);
    return 'rejected';
  end if;
  if public.pc_reparto_mira(p_id) then
    perform public.pc_avisa(p_id, 'pc_split_ok', me, c.title);
    return 'agreed';
  end if;
  return 'accepted';
end;
$function$;

-- ============ 9) Pista ============
create or replace function public.pc_can_read_track(p_path text)
returns boolean language sql stable security definer set search_path to ''
as $function$
  select exists (select 1 from public.private_collabs c where c.track_path = p_path and (c.owner_id = auth.uid()
    or (c.status in ('pending','active') and not public.is_blocked_pair(c.owner_id, auth.uid())
        and exists (select 1 from public.private_collab_miembros m where m.collab_id = c.id and m.user_id = auth.uid()
                     and m.estado in ('pending','active') and m.acuerdo_at is not null))));
$function$;

-- pista nueva: el acuerdo se vuelve a aceptar (menos quien la pone)
create or replace function public.pc_pista_nueva()
returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if new.track_path is not null and new.track_path is distinct from old.track_path then
    update public.private_collab_miembros set acuerdo_at = null, acuerdo_version = null
     where collab_id = new.id and acuerdo_at is not null and user_id is distinct from new.track_by;
  end if;
  return null;
end;
$function$;
create trigger pc_pista_nueva after update of track_path on public.private_collabs for each row execute function public.pc_pista_nueva();
revoke execute on function public.pc_pista_nueva() from public, anon, authenticated;

create or replace function public.pc_clear_track(p_id uuid)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me <> c.owner_id and me is distinct from c.track_by then raise exception 'pc_not_owner'; end if;
  update public.private_collabs set track_path = null, track_name = null, track_mime = null, track_size = null, track_by = null where id = p_id;
  return c.track_path;
end;
$function$;

create or replace function public.pc_set_track(p_id uuid, p_path text, p_name text, p_mime text, p_size bigint)
returns text language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if p_path is null or p_path !~ ('^' || me::text || '/pc-[A-Za-z0-9._-]+$') then raise exception 'pc_bad_track'; end if;
  if p_size is not null and (p_size <= 0 or p_size > 52428800) then raise exception 'pc_too_big'; end if;
  update public.private_collabs set track_path = p_path, track_name = left(coalesce(p_name, ''), 160), track_mime = left(coalesce(p_mime, ''), 80),
         track_size = p_size, track_by = me where id = p_id;
  return c.track_path;
end;
$function$;

-- ============ 10) Comentarios: los de todo el grupo ============
create or replace function public.pc_comentar(p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text,
                                              p_padre uuid default null, p_voz text default null,
                                              p_seg numeric default null, p_onda text default null)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; r record; nuevo uuid; de text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if p_voz is not null and not public.pc_puede_voz(me) then raise exception 'pc_voz_pro'; end if;
  if p_padre is not null then
    select * into r from public.private_collab_comentarios where id = p_padre and collab_id = p_id and padre is null;
    if not found then raise exception 'pc_com_gone'; end if;
    p_hoja := r.hoja; p_linea := r.linea; p_verso := r.verso;
  end if;
  if not public.pc_ve_hoja(p_id, p_hoja) then raise exception 'pc_com_gone'; end if;
  if (select count(*) from public.private_collab_comentarios m where m.autor = me and m.created_at > now() - interval '10 minutes') >= 40
     or (select count(*) from public.private_collab_comentarios m where m.collab_id = p_id) >= 600 then raise exception 'pc_com_many'; end if;
  if p_voz is not null and (select count(*) from public.private_collab_comentarios m where m.collab_id = p_id and m.voz_seg is not null and not m.borrado) >= 40 then
    raise exception 'pc_voz_many';
  end if;
  insert into public.private_collab_comentarios (collab_id, padre, autor, hoja, linea, verso, texto, voz_seg, onda)
  values (p_id, p_padre, me, p_hoja, p_linea, left(p_verso, 300), btrim(coalesce(p_texto, '')),
          case when p_voz is not null then coalesce(p_seg, 1) end, case when p_voz is not null then p_onda end)
  returning id into nuevo;
  if p_voz is not null then insert into public.private_collab_voces values (nuevo, p_voz); end if;
  if p_padre is not null then
    update public.private_collab_comentarios set resuelto_at = null, resuelto_por = null where id = p_padre and resuelto_at is not null;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  -- un solo aviso por persona mientras no lo haya leído; en una hoja oculta no se avisa a nadie
  if not exists (select 1 from jsonb_array_elements(c.ocultas) o where o->>'id' = p_hoja) then
    perform public.pc_notify(m.user_id, 'pc_comment', me, p_id, c.title) from public.private_collab_miembros m
     where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me
       and not exists (select 1 from public.notices n where n.user_id = m.user_id and n.kind = 'pc_comment' and n.ref_id = p_id and not coalesce(n.read, false));
  end if;
  return nuevo;
end;
$function$;

create or replace function public.pc_com_resolver(p_com uuid, p_si boolean)
returns void language plpgsql security definer set search_path to ''
as $function$
declare me uuid := auth.uid(); v uuid;
begin
  select c.id into v from public.private_collab_comentarios m join public.private_collabs c on c.id = m.collab_id
   where m.id = p_com and m.padre is null and c.status = 'active' and public.pc_soy(c.id) and public.pc_ve_hoja(c.id, m.hoja);
  if me is null or v is null then raise exception 'pc_com_gone'; end if;
  update public.private_collab_comentarios set resuelto_at = case when p_si then now() end, resuelto_por = case when p_si then me end where id = p_com;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = v;
end;
$function$;

-- ============ 11) Permisos y avisos ============
revoke execute on function public.pc_sumar(uuid, uuid), public.pc_invitar(uuid[], text, jsonb, jsonb, text), public.pc_my_invites(),
  public.pc_quitar(uuid, uuid), public.pc_hoja_ver(uuid, text, boolean), public.pc_hoja_quitar(uuid, text), public.pc_hoja_poner(uuid, text, jsonb, integer), public.pc_reparto(uuid, jsonb), public.pc_reparto_si(uuid, integer, boolean), public.pc_approve_publish(uuid, text) from public, anon;
grant execute on function public.pc_sumar(uuid, uuid), public.pc_invitar(uuid[], text, jsonb, jsonb, text), public.pc_my_invites(),
  public.pc_quitar(uuid, uuid), public.pc_hoja_ver(uuid, text, boolean), public.pc_hoja_quitar(uuid, text), public.pc_hoja_poner(uuid, text, jsonb, integer), public.pc_reparto(uuid, jsonb), public.pc_reparto_si(uuid, integer, boolean), public.pc_approve_publish(uuid, text) to authenticated;

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev',
  'ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no']));
