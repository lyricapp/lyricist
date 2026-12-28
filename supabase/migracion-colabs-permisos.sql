-- Colaboraciones con tres permisos: leer, leer y comentar, escribir. Se puede ejecutar una vez; marcha atrás: deshacer-colabs-permisos.sql
--
--   lee      ve la letra, las hojas visibles y los comentarios; escucha la pista
--   comenta  además comenta, responde y cierra los comentarios que abrió
--   escribe  además escribe versos, propone versiones, vota, encarga, pone pista, invita, y decide publicar y repartir
--
-- Una cuenta de oyente puede leer o comentar, nunca escribir. Si alguien que escribía pasa a oyente, comenta
-- mientras lo sea y recupera la escritura al volver a artista. Quien ya puso versos sigue contando para
-- publicar y para el reparto aunque se le baje el permiso.
begin;
alter table public.private_collab_miembros add column permiso text not null default 'escribe' check (permiso in ('lee','comenta','escribe'));

create function public.pc_oyente(p_uid uuid) returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.profiles p where p.user_id = p_uid and p.account_type = 'listener')
      or exists (select 1 from public.account_roles r where r.user_id = p_uid and r.account_type = 'listener') $$;
-- lo que esa persona puede hacer ahora; nulo si no está dentro
create function public.pc_permiso(p_id uuid, p_uid uuid) returns text language sql stable security definer set search_path to '' as $$
  select case when m.permiso = 'escribe' and public.pc_oyente(p_uid) then 'comenta' else m.permiso end
    from public.private_collab_miembros m where m.collab_id = p_id and m.user_id = p_uid and m.estado = 'active' $$;
create function public.pc_escribe(p_id uuid) returns boolean language sql stable security definer set search_path to '' as $$
  select public.pc_soy(p_id) and coalesce(public.pc_permiso(p_id, auth.uid()) = 'escribe', false) $$;
create function public.pc_mi_letra(p_id uuid) returns text language sql stable security definer set search_path to '' as $$
  select m.letra from public.private_collab_miembros m where m.collab_id = p_id and m.user_id = auth.uid() and m.estado = 'active' $$;
-- quien creó la canción, quien puede escribir y quien ya tiene versos en ella
create function public.pc_autor(p_id uuid, p_letra text) returns boolean language sql stable security definer set search_path to '' as $$
  select p_letra is not null and (p_letra = 'o'
    or exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.letra = p_letra and public.pc_permiso(p_id, m.user_id) = 'escribe')
    or exists (select 1 from public.private_collabs c, jsonb_array_elements(c.lyrics) h where c.id = p_id
         and (strpos(coalesce(h->>'au', ''), p_letra) > 0 or (h->>'au' is null and h->>'de' = p_letra and btrim(coalesce(h->>'text', '')) <> '')))) $$;
revoke all on function public.pc_oyente(uuid), public.pc_permiso(uuid, uuid), public.pc_mi_letra(uuid), public.pc_autor(uuid, text), public.pc_escribe(uuid) from public, anon, authenticated;
grant execute on function public.pc_escribe(uuid) to authenticated;

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array['dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev','ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no','venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin','eco_new','pc_idea','pc_idea_ok','pc_idea_no','pc_voto','pc_voto_si','pc_voto_no','pc_task','pc_task_ok','pc_perm']));

drop function public.pc_sumar(uuid, uuid);
drop function public.pc_invitar(uuid[], text, jsonb, jsonb, text);
drop function public.pc_my_invites();
CREATE OR REPLACE FUNCTION public.pc_hoja_poner(p_id uuid, p_hoja text, p_datos jsonb, p_pos integer)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; yo text; r timestamptz;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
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

CREATE OR REPLACE FUNCTION public.pc_hoja_ver(p_id uuid, p_hoja text, p_ver boolean)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; yo text; h jsonb; pz int; o record; r timestamptz;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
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

CREATE OR REPLACE FUNCTION public.pc_comentar(p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text, p_padre uuid DEFAULT NULL::uuid, p_voz text DEFAULT NULL::text, p_seg numeric DEFAULT NULL::numeric, p_onda text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; r record; nuevo uuid; de text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if coalesce(public.pc_permiso(p_id, me), '') not in ('comenta','escribe') then raise exception 'pc_permiso'; end if;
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
     where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me and m.permiso <> 'lee'
       and not exists (select 1 from public.notices n where n.user_id = m.user_id and n.kind = 'pc_comment' and n.ref_id = p_id and not coalesce(n.read, false));
  end if;
  return nuevo;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_com_resolver(p_com uuid, p_si boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); v uuid;
begin
  select c.id into v from public.private_collab_comentarios m join public.private_collabs c on c.id = m.collab_id
   where m.id = p_com and m.padre is null and c.status = 'active' and public.pc_soy(c.id) and public.pc_ve_hoja(c.id, m.hoja)
     -- quien solo comenta cierra lo que abrió; quien escribe, cualquiera
     and (public.pc_escribe(c.id) or (m.autor = me and public.pc_permiso(c.id, me) = 'comenta'));
  if me is null or v is null then raise exception 'pc_com_gone'; end if;
  update public.private_collab_comentarios set resuelto_at = case when p_si then now() end, resuelto_por = case when p_si then me end where id = p_com;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = v;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_encargar(p_id uuid, p_para text, p_texto text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; m record; t text := public.pc_limpio(p_texto); nuevo uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and letra = p_para and estado = 'active' and user_id is not null;
  if m.id is null or m.permiso = 'lee' then raise exception 'pc_not_party'; end if;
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

CREATE OR REPLACE FUNCTION public.pc_proponer(p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text, p_voto boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; h jsonb; n int; f text; nueva uuid; v text := public.pc_limpio(p_verso); t text := public.pc_limpio(p_texto); decide uuid; m uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  if (select count(*) from public.private_collab_miembros x where x.collab_id = p_id and public.pc_permiso(p_id, x.user_id) = 'escribe') < 2 then raise exception 'pc_solo'; end if;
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
    for m in select x.user_id from public.private_collab_miembros x where x.collab_id = p_id and public.pc_permiso(p_id, x.user_id) = 'escribe' loop
      perform public.pc_avisa1(p_id, m, 'pc_voto', me, c.title);
    end loop;
  else perform public.pc_avisa1(p_id, decide, 'pc_idea', me, c.title); end if;
  return nueva;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_idea_votar(p_idea uuid, p_si boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); i record; c record; r text; m uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select x.* into c from public.private_collabs x join public.private_collab_ideas y on y.collab_id = x.id where y.id = p_idea for update of x;
  select * into i from public.private_collab_ideas where id = p_idea;      -- después de esperar el turno: puede haberse decidido
  if c.id is null or i.id is null or not public.pc_soy(c.id) or not public.pc_ve_hoja(c.id, i.hoja) then raise exception 'pc_idea_no'; end if;
  if c.status <> 'active' or not i.voto then raise exception 'pc_not_active'; end if;
  if not public.pc_escribe(c.id) then raise exception 'pc_permiso'; end if;
  insert into public.private_collab_votos as v (idea_id, user_id, si) values (p_idea, me, coalesce(p_si, false)) on conflict (idea_id, user_id) do update set si = excluded.si;
  r := public.pc_idea_mira(p_idea);
  if r = 'cambio' then raise exception 'pc_idea_cambio'; end if;
  if r in ('si', 'no') then
    for m in select x.user_id from public.private_collab_miembros x where x.collab_id = c.id and public.pc_permiso(c.id, x.user_id) = 'escribe' loop
      perform public.pc_avisa1(c.id, m, 'pc_voto_' || r, me, c.title);
    end loop;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = c.id;
  return r;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_decide(p_id uuid, p_firma text)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce((select m.user_id from public.private_collab_miembros m where m.collab_id = p_id and m.letra = p_firma and public.pc_permiso(p_id, m.user_id) = 'escribe'),
                  (select c.owner_id from public.private_collabs c where c.id = p_id));
$function$;

CREATE OR REPLACE FUNCTION public.pc_idea_mira(p_idea uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare i record; n int; b int; a int;
begin
  select * into i from public.private_collab_ideas where id = p_idea;
  select count(*) into n from public.private_collab_miembros m where m.collab_id = i.collab_id and public.pc_permiso(i.collab_id, m.user_id) = 'escribe';
  select count(*) filter (where v.si), count(*) filter (where not v.si) into b, a from public.private_collab_votos v
    join public.private_collab_miembros m on m.collab_id = i.collab_id and m.user_id = v.user_id and public.pc_permiso(i.collab_id, m.user_id) = 'escribe' where v.idea_id = p_idea;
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

CREATE OR REPLACE FUNCTION public.pc_propose_publish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if not public.pc_autor(p_id, public.pc_mi_letra(p_id)) then raise exception 'pc_permiso'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if (select count(*) from public.private_collab_miembros where collab_id = p_id and estado = 'active' and user_id is not null and public.pc_autor(p_id, letra)) < 2 then raise exception 'pc_solo'; end if;
  if exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and public.pc_autor(p_id, m.letra) and not public.pc_is_artist(m.user_id)) then raise exception 'pc_listener'; end if;
  if c.publish_requested_by = me then return 'already'; end if;
  if c.publish_requested_by is not null then raise exception 'pc_already_requested'; end if;
  update public.private_collab_miembros set si = case when user_id = me then c.huella end where collab_id = p_id;
  update public.private_collabs set publish_requested_by = me where id = p_id;
  perform public.pc_notify(m.user_id, 'pc_publish', me, p_id, c.title) from public.private_collab_miembros m
   where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me and public.pc_autor(p_id, m.letra);
  return 'requested';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_approve_publish(p_id uuid, p_huella text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; g record; lyr text; sid uuid; co jsonb;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if not public.pc_autor(p_id, public.pc_mi_letra(p_id)) then raise exception 'pc_permiso'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if c.publish_requested_by is null then raise exception 'pc_no_request'; end if;
  if p_huella is distinct from c.huella then raise exception 'pc_cambio'; end if;
  if exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and public.pc_autor(p_id, m.letra) and not public.pc_is_artist(m.user_id)) then raise exception 'pc_listener'; end if;
  update public.private_collab_miembros set si = c.huella where collab_id = p_id and user_id = me;
  if exists (select 1 from public.private_collab_miembros where collab_id = p_id and estado = 'active' and user_id is not null and public.pc_autor(p_id, letra) and si is distinct from c.huella)
     or (select count(*) from public.private_collab_miembros where collab_id = p_id and estado = 'active' and user_id is not null and public.pc_autor(p_id, letra)) < 2 then
    update public.private_collabs set updated_at = now() where id = p_id;
    return null;
  end if;
  select string_agg(btrim(s->>'text'), E'\n\n' order by ord) into lyr
    from jsonb_array_elements(c.lyrics) with ordinality as e(s, ord)
   where coalesce(s->>'type', 'lyric') <> 'score' and btrim(coalesce(s->>'text', '')) <> '';
  if lyr is null then raise exception 'pc_no_lyrics'; end if;
  select jsonb_agg(jsonb_build_object('u', p.user_id, 'h', left(p.handle, 30), 'n', left(p.name, 60)) order by m.created_at, m.letra) into co
    from public.private_collab_miembros m join public.profiles p on p.user_id = m.user_id
   where m.collab_id = p_id and m.estado = 'active' and m.user_id <> c.owner_id and public.pc_autor(p_id, m.letra);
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

CREATE OR REPLACE FUNCTION public.pc_reject_publish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if not public.pc_autor(p_id, public.pc_mi_letra(p_id)) then raise exception 'pc_permiso'; end if;
  if c.publish_requested_by is null or c.publish_requested_by = me then raise exception 'pc_no_request'; end if;
  perform public.pc_sin_propuesta(p_id);
  perform public.pc_avisa(p_id, 'pc_preject', me, c.title);
  return 'rejected';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_unpublish(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if not public.pc_autor(p_id, public.pc_mi_letra(p_id)) then raise exception 'pc_permiso'; end if;
  if c.published_song_id is null then raise exception 'pc_not_published'; end if;
  delete from public.public_songs where id = c.published_song_id and (coauthor_id is not null or coautores is not null);
  update public.private_collabs set published_song_id = null, published_at = null where id = p_id;
  perform public.pc_sin_propuesta(p_id);
  perform public.pc_avisa(p_id, 'pc_unpub', me, c.title);
  return 'unpublished';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_set_track(p_id uuid, p_path text, p_name text, p_mime text, p_size bigint)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if p_path is null or p_path !~ ('^' || me::text || '/pc-[A-Za-z0-9._-]+$') then raise exception 'pc_bad_track'; end if;
  if p_size is not null and (p_size <= 0 or p_size > 52428800) then raise exception 'pc_too_big'; end if;
  update public.private_collabs set track_path = p_path, track_name = left(coalesce(p_name, ''), 160), track_mime = left(coalesce(p_mime, ''), 80),
         track_size = p_size, track_by = me where id = p_id;
  return c.track_path;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_reparto(p_id uuid, p_partes jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; k text; v jsonb; total int := 0;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or c.owner_id <> me then raise exception 'pc_not_owner'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if jsonb_typeof(p_partes) is distinct from 'object' then raise exception 'pc_reparto_mal'; end if;
  for k, v in select * from jsonb_each(p_partes) loop
    if jsonb_typeof(v) <> 'number' or v::text !~ '^\d{1,5}$' or not exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.letra = k and (m.estado = 'left' or m.estado = 'active' and public.pc_autor(p_id, m.letra))) then
      raise exception 'pc_reparto_mal';
    end if;
    total := total + v::text::int;
  end loop;
  if total <> 10000 or exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and public.pc_autor(p_id, m.letra) and not p_partes ? m.letra) then raise exception 'pc_reparto_mal'; end if;
  if (select count(*) from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and public.pc_autor(p_id, m.letra)) < 2 then raise exception 'pc_solo'; end if;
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

CREATE OR REPLACE FUNCTION public.pc_reparto_mira(p_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare todo boolean;
begin
  select coalesce(sum(r.parte), 0) = 10000 and count(*) > 1 and not exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id is not null and public.pc_autor(p_id, m.letra)
      and not exists (select 1 from public.private_collab_partes x where x.collab_id = p_id and x.letra = m.letra and x.si))
    into todo from public.private_collab_partes r where r.collab_id = p_id;
  update public.private_collabs set reparto_at = case when todo then now() end, updated_at = now() where id = p_id;
  return todo;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_ve_parte(p_id uuid, p_letra text, p_si boolean)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select public.pc_soy(p_id) and public.pc_autor(p_id, public.pc_mi_letra(p_id)) and (p_si is true
    or exists (select 1 from public.private_collabs c where c.id = p_id and (c.owner_id = auth.uid() or c.reparto_at is not null))
    or exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.letra = p_letra and m.user_id = auth.uid()));
$function$;

CREATE OR REPLACE FUNCTION public.pc_fuera(p_id uuid, p_uid uuid, p_estado text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a boolean := exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.user_id = p_uid and m.estado = 'active' and public.pc_autor(p_id, m.letra));
begin
  update public.private_collab_miembros set estado = p_estado, acuerdo_at = null, acuerdo_version = null, si = null
   where collab_id = p_id and user_id = p_uid;
  delete from public.private_collab_comentarios m using public.private_collab_ocultas o
   where m.collab_id = p_id and o.collab_id = p_id and o.hoja = m.hoja and o.autor = p_uid;
  update public.private_collabs c set ocultas = coalesce((select jsonb_agg(x) from jsonb_array_elements(c.ocultas) x
     where not exists (select 1 from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = p_uid and o.hoja = x->>'id')), '[]'::jsonb)
   where c.id = p_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_uid;
  if a then perform public.pc_sin_propuesta(p_id); end if;   -- quien solo lee o comenta no decide sobre publicar
  -- quien sale por su cuenta conserva el porcentaje que ya había aceptado; si no, hay que proponerlo de nuevo
  delete from public.private_collab_partes r using public.private_collab_miembros m
   where r.collab_id = p_id and m.collab_id = p_id and m.user_id = p_uid and r.letra = m.letra and (p_estado = 'removed' or r.si is not true);
  if found then update public.private_collabs set reparto_at = null where id = p_id; end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_respond(p_id uuid, p_accept boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    if not public.pc_is_artist(c.owner_id) then raise exception 'pc_listener'; end if;
    if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
    if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collab_miembros set estado = 'active' where id = m.id;
    if public.pc_autor(p_id, m.letra) then   -- hay alguien más que escribe: se vuelve a preguntar, y el reparto se completa con su parte
      perform public.pc_sin_propuesta(p_id);
      update public.private_collabs set status = 'active', reparto_at = null where id = p_id;
    else update public.private_collabs set status = 'active', updated_at = now() where id = p_id; end if;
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

CREATE OR REPLACE FUNCTION public.pc_sumar(p_id uuid, p_guest uuid, p_permiso text DEFAULT 'escribe'::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; g record; m record; l text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  if p_permiso is null or p_permiso not in ('lee','comenta','escribe') then raise exception 'pc_permiso_mal'; end if;
  if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
  if p_guest is null or p_guest = me or p_guest = c.owner_id then raise exception 'pc_bad_guest'; end if;
  select user_id, is_public, account_type into g from public.profiles where user_id = p_guest;
  if not found or not g.is_public then raise exception 'pc_bad_guest'; end if;
  if g.account_type = 'listener' and p_permiso = 'escribe' then raise exception 'pc_listener'; end if;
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
    update public.private_collab_miembros set estado = 'pending', permiso = p_permiso, invitado_por = me, acuerdo_at = null, acuerdo_version = null, si = null, versos = null, created_at = now() where id = m.id;
  else
    select x.l into l from regexp_split_to_table('ogabcdefhijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', '') with ordinality x(l, n)
     where not exists (select 1 from public.private_collab_miembros y where y.collab_id = p_id and y.letra = x.l) order by x.n limit 1;
    if l is null then raise exception 'pc_lleno'; end if;
    insert into public.private_collab_miembros (collab_id, user_id, letra, invitado_por, permiso) values (p_id, p_guest, l, me, p_permiso);
  end if;
  update public.private_collabs set guest_id = coalesce(guest_id, p_guest) where id = p_id;
  perform public.pc_notify(p_guest, 'pc_invite', me, p_id, c.title);
  return 'invited';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_invitar(p_guests uuid[], p_title text, p_lyrics jsonb, p_info jsonb, p_color text, p_permisos jsonb DEFAULT NULL::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  foreach g in array array(select distinct unnest(p_guests)) loop perform public.pc_sumar(nid, g, coalesce(p_permisos->>g::text, 'escribe')); end loop;
  return nid;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_my_invites()
 RETURNS TABLE(id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamp with time zone, track_path text, track_name text, track_mime text, agreement_at timestamp with time zone, gente text[], permiso text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select c.id, p.user_id, p.name, p.handle, p.photo, c.title, m.created_at, c.track_path, c.track_name, c.track_mime, m.acuerdo_at,
         array(select q.handle from public.private_collab_miembros x join public.profiles q on q.user_id = x.user_id
                where x.collab_id = c.id and x.estado = 'active' and x.user_id <> p.user_id order by x.created_at),
         case when m.permiso = 'escribe' and public.pc_oyente(m.user_id) then 'comenta' else m.permiso end
    from public.private_collab_miembros m join public.private_collabs c on c.id = m.collab_id
    join public.profiles p on p.user_id = coalesce(m.invitado_por, c.owner_id)
   where m.user_id = auth.uid() and m.estado = 'pending' and c.status in ('pending','active')
     and not public.pc_bloqueo(c.id, auth.uid())
   order by m.created_at desc;
$function$;

CREATE OR REPLACE FUNCTION public.pc_agree(p_id uuid)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); m record; c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me and letra <> 'o' and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_guest'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if public.pc_bloqueo(p_id, me) and m.estado = 'pending' or public.is_blocked_pair(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if m.acuerdo_at is null then
    update public.private_collab_miembros set acuerdo_at = now(), acuerdo_version = 3 where id = m.id returning acuerdo_at into m.acuerdo_at;
  end if;
  return m.acuerdo_at;
end;
$function$;

CREATE OR REPLACE FUNCTION public.profiles_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare tipo text;
begin
  -- Panel de Supabase y service_role: sin restricción
  if coalesce((select auth.role()),'') not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' then
    new.fx_tier := null;
    insert into public.account_roles (user_id, account_type)
      values (new.user_id, coalesce(new.account_type,'artist'))
      on conflict (user_id) do nothing;
    select r.account_type into tipo from public.account_roles r where r.user_id = new.user_id;
    new.account_type := tipo;
  else
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    new.fx_tier := old.fx_tier;
    if coalesce(current_setting('lyricist.cambio_tipo', true),'') <> 'si' then
      new.account_type := old.account_type;
    end if;
  end if;
  if new.fx_tier is null then new.photo_fx := false; end if;
  -- una cuenta de oyente no se ofrece para colaborar ni para dar consejo
  if new.account_type = 'listener' then new.open_collab := false; new.mentor_ok := false; end if;
  return new;
end $function$;


-- cambiar el permiso de alguien: quien creó la canción; en una invitación sin responder, también quien la mandó
create function public.pc_permiso_poner(p_id uuid, p_user uuid, p_permiso text) returns text language plpgsql security definer set search_path to '' as $$
declare me uuid := auth.uid(); c record; m record; a0 boolean; a1 boolean; i uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if p_permiso is null or p_permiso not in ('lee','comenta','escribe') then raise exception 'pc_permiso_mal'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_user and letra <> 'o' and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_party'; end if;
  if me <> c.owner_id and not (m.estado = 'pending' and m.invitado_por = me and public.pc_escribe(p_id)) then raise exception 'pc_not_owner'; end if;
  if p_permiso = 'escribe' and public.pc_oyente(p_user) then raise exception 'pc_listener'; end if;
  if m.permiso = p_permiso then return p_permiso; end if;
  a0 := m.estado = 'active' and public.pc_autor(p_id, m.letra);
  update public.private_collab_miembros set permiso = p_permiso where id = m.id;
  if m.estado = 'active' then
    a1 := public.pc_autor(p_id, m.letra);
    if a0 is distinct from a1 then
      perform public.pc_sin_propuesta(p_id);
      if not a1 then delete from public.private_collab_partes where collab_id = p_id and letra = m.letra; end if;
      update public.private_collabs set reparto_at = null where id = p_id;
    end if;
    if p_permiso <> 'escribe' then
      delete from public.private_collab_ideas where collab_id = p_id and autor = p_user;
      delete from public.private_collab_votos v using public.private_collab_ideas x where x.id = v.idea_id and x.collab_id = p_id and v.user_id = p_user;
      if p_permiso = 'lee' then delete from public.private_collab_encargos where collab_id = p_id and para = m.letra and hecho_at is null; end if;
    end if;
    for i in select id from public.private_collab_ideas where collab_id = p_id and voto loop perform public.pc_idea_mira(i); end loop;
    perform public.pc_avisa1(p_id, p_user, 'pc_perm', me, c.title);
  end if;
  update public.private_collabs set updated_at = now(), comentarios_at = clock_timestamp() where id = p_id;
  return p_permiso;
end;
$$;
revoke all on function public.pc_permiso_poner(uuid, uuid, text), public.pc_sumar(uuid, uuid, text), public.pc_invitar(uuid[], text, jsonb, jsonb, text, jsonb), public.pc_my_invites() from public, anon, authenticated;
grant execute on function public.pc_permiso_poner(uuid, uuid, text), public.pc_sumar(uuid, uuid, text), public.pc_invitar(uuid[], text, jsonb, jsonb, text, jsonb), public.pc_my_invites() to authenticated;

-- la pista la pone la función del almacén en nombre de alguien: se comprueba aquí, que es por donde pasa siempre
create function public.pc_pista_permiso() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.track_path is not null and new.track_path is distinct from old.track_path and new.track_by is not null
     and public.pc_permiso(new.id, new.track_by) is distinct from 'escribe' then raise exception 'pc_permiso'; end if;
  return new;
end $$;
revoke all on function public.pc_pista_permiso() from public, anon, authenticated;
create trigger pc_pista_permiso before update of track_path on public.private_collabs for each row execute function public.pc_pista_permiso();

-- escribir directamente en la letra, solo con ese permiso
drop policy pc_update_miembro on public.private_collabs;
create policy pc_update_miembro on public.private_collabs for update to authenticated using (status = 'active' and public.pc_escribe(id)) with check (status = 'active');
drop policy pco_cambiar on public.private_collab_ocultas;
create policy pco_cambiar on public.private_collab_ocultas for update to authenticated using (autor = (select auth.uid()) and public.pc_escribe(collab_id)) with check (autor = (select auth.uid()));

-- el resto de la app: duelos y anuncios de colaboración son entre artistas
create policy duelo_entre_artistas on public.duels as restrictive for insert to authenticated
  with check (not exists (select 1 from public.profiles q where q.user_id = duels.opponent and q.account_type = 'listener'));
-- quien pasó a oyente no puede aceptar un duelo, pero sí decir que no
drop policy no_listener_update on public.duels;
create policy no_listener_update on public.duels as restrictive for update to authenticated using (true)
  with check (status = 'declined' or not exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.account_type = 'listener'));
create policy collabs_ocultos_oyente on public.collabs as restrictive for select to anon, authenticated
  using (user_id = (select auth.uid()) or not exists (select 1 from public.profiles p where p.user_id = collabs.user_id and p.account_type = 'listener'));
update public.profiles set open_collab = false, mentor_ok = false where account_type = 'listener' and (open_collab or mentor_ok);
notify pgrst, 'reload schema';
commit;
