begin;

alter table public.private_collab_miembros
  add column if not exists aviso_at timestamp with time zone,
  add column if not exists nota text,
  add column if not exists intencion text;

do $do$
begin
  if not exists (select 1 from pg_constraint where conname = 'private_collab_miembros_nota_larga' and conrelid = 'public.private_collab_miembros'::regclass) then
    alter table public.private_collab_miembros add constraint private_collab_miembros_nota_larga check (nota is null or length(nota) <= 280);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'private_collab_miembros_intencion_valida' and conrelid = 'public.private_collab_miembros'::regclass) then
    alter table public.private_collab_miembros add constraint private_collab_miembros_intencion_valida check (intencion is null or intencion in ('escucha', 'opinion', 'parte', 'estribillo'));
  end if;
end
$do$;

alter table public.private_collab_miembros alter column escucha_mezcla drop not null;

alter table public.private_collab_miembros alter column escucha_mezcla set default null;

update public.private_collab_miembros m set escucha_mezcla = null
  from public.private_collabs c
 where c.id = m.collab_id and m.estado = 'pending' and c.mezcla_path is not null and m.escucha_mezcla is false;

update public.private_collab_miembros set aviso_at = created_at where estado = 'pending' and aviso_at is null;

drop function if exists public.pc_invite(uuid, text, jsonb, jsonb, text);

drop function if exists public.pc_invitar(uuid[], text, jsonb, jsonb, text, jsonb);

drop function if exists public.pc_sumar(uuid, uuid, text);

drop function if exists public.pc_my_invites();

drop function if exists public.pc_invitar(uuid[], text, jsonb, jsonb, text, jsonb, text, text);

drop function if exists public.pc_sumar(uuid, uuid, text, text, text);

drop function if exists public.pc_reavisar(uuid, uuid);

CREATE FUNCTION public.pc_sumar(p_id uuid, p_guest uuid, p_permiso text DEFAULT 'escribe'::text, p_nota text DEFAULT NULL::text, p_intencion text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; g record; m record; l text; v_nota text := nullif(btrim(coalesce(p_nota, '')), ''); v_intencion text := nullif(btrim(coalesce(p_intencion, '')), '');
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  if p_permiso is null or p_permiso not in ('lee','comenta','escribe') then raise exception 'pc_permiso_mal'; end if;
  if v_nota is not null and length(v_nota) > 280 then raise exception 'pc_nota_mal'; end if;
  if v_intencion is not null and v_intencion not in ('escucha','opinion','parte','estribillo') then raise exception 'pc_intencion_mal'; end if;
  if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
  if p_guest is null or p_guest = me or p_guest = c.owner_id then raise exception 'pc_bad_guest'; end if;
  select user_id, is_public, account_type into g from public.profiles where user_id = p_guest;
  if not found or not g.is_public then raise exception 'pc_bad_guest'; end if;
  if g.account_type = 'listener' and p_permiso = 'escribe' then raise exception 'pc_listener'; end if;
  if public.pc_bloqueo(p_id, p_guest) then raise exception 'pc_blocked'; end if;
  perform pg_advisory_xact_lock(hashtextextended('pc-invita:' || c.owner_id::text || ':' || p_guest::text, 0));
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_guest;
  if found and m.estado = 'pending' and (me = c.owner_id or m.invitado_por = me) then
    update public.private_collab_miembros set nota = coalesce(v_nota, nota), intencion = coalesce(v_intencion, intencion), aviso_at = now() where id = m.id;
    perform public.pc_notify(p_guest, 'pc_invite', me, p_id, c.title);
    return 'invited';
  end if;
  if found and m.estado in ('pending','active') then raise exception 'pc_dup'; end if;
  if exists (
    select 1 from public.private_collabs c2
    join public.private_collab_miembros m2 on m2.collab_id = c2.id
    where c2.id <> p_id and c2.status in ('pending','active') and m2.user_id = p_guest and m2.estado in ('pending','active')
      and (c2.owner_id = c.owner_id or m2.invitado_por = me)
      and case
        when nullif(c.info->>'origen','') is not null and nullif(c2.info->>'origen','') is not null
          then c2.info->>'origen' = c.info->>'origen'
        else lower(regexp_replace(btrim(c2.title), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(c.title), '\s+', ' ', 'g'))
      end
  ) then raise exception 'pc_dup'; end if;
  if found and m.estado = 'removed' and me <> c.owner_id then raise exception 'pc_bad_guest'; end if;
  if (select count(*) from public.private_collab_miembros x where x.collab_id = p_id and x.estado in ('pending','active')) >= 20 then raise exception 'pc_lleno'; end if;
  if (select count(*) from public.private_collab_miembros x where x.invitado_por = me and x.estado = 'pending') >= 40 then raise exception 'pc_too_many'; end if;
  if m.id is not null and exists (select 1 from public.private_collab_miembros x where x.id = m.id and x.estado = 'declined' and x.created_at > now() - interval '1 day') then
    raise exception 'pc_dijo_no';
  end if;
  if m.id is not null then
    update public.private_collab_miembros set estado = 'pending', permiso = p_permiso, invitado_por = me, acuerdo_at = null, acuerdo_version = null, si = null, versos = null, escucha_mezcla = null, aviso_at = now(), nota = v_nota, intencion = v_intencion, created_at = now() where id = m.id;
  else
    select x.l into l from regexp_split_to_table('ogabcdefhijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', '') with ordinality x(l, n)
     where not exists (select 1 from public.private_collab_miembros y where y.collab_id = p_id and y.letra = x.l) order by x.n limit 1;
    if l is null then raise exception 'pc_lleno'; end if;
    insert into public.private_collab_miembros (collab_id, user_id, letra, invitado_por, permiso, escucha_mezcla, aviso_at, nota, intencion) values (p_id, p_guest, l, me, p_permiso, null, now(), v_nota, v_intencion);
  end if;
  update public.private_collabs set guest_id = coalesce(guest_id, p_guest) where id = p_id;
  delete from public.notices where user_id = p_guest and kind = 'pc_invite' and ref_id = p_id;
  perform public.pc_notify(p_guest, 'pc_invite', me, p_id, c.title);
  return 'invited';
end;
$function$;

CREATE FUNCTION public.pc_invitar(p_guests uuid[], p_title text, p_lyrics jsonb, p_info jsonb, p_color text, p_permisos jsonb DEFAULT NULL::jsonb, p_nota text DEFAULT NULL::text, p_intencion text DEFAULT NULL::text)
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
  foreach g in array array(select distinct unnest(p_guests) order by 1) loop
    perform pg_advisory_xact_lock(hashtextextended('pc-invita:' || me::text || ':' || g::text, 0));
    if exists (
      select 1 from public.private_collabs c
      join public.private_collab_miembros m on m.collab_id = c.id
      where c.status in ('pending','active') and m.user_id = g and m.estado in ('pending','active')
        and (c.owner_id = me or m.invitado_por = me)
        and case
          when nullif(p_info->>'origen','') is not null and nullif(c.info->>'origen','') is not null
            then c.info->>'origen' = p_info->>'origen'
          else lower(regexp_replace(btrim(c.title), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(coalesce(p_title,'')), '\s+', ' ', 'g'))
        end
    ) then raise exception 'pc_dup'; end if;
  end loop;
  insert into public.private_collabs (owner_id, title, lyrics, info, color, last_editor)
  values (me, left(coalesce(p_title, ''), 120),
          (select coalesce(jsonb_agg(h || '{"de":"o"}'::jsonb order by n), '[]'::jsonb) from jsonb_array_elements(coalesce(p_lyrics, '[]'::jsonb)) with ordinality e(h, n) where jsonb_typeof(h) = 'object'),
          coalesce(p_info, '{}'::jsonb), case when p_color ~ '^#[0-9a-fA-F]{6}$' then p_color end, me)
  returning id into nid;
  insert into public.private_collab_miembros (collab_id, user_id, letra, estado) values (nid, me, 'o', 'active');
  foreach g in array array(select distinct unnest(p_guests)) loop perform public.pc_sumar(nid, g, coalesce(p_permisos->>g::text, 'escribe'), p_nota, p_intencion); end loop;
  return nid;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_invite(p_guest uuid, p_title text, p_lyrics jsonb, p_info jsonb, p_color text)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ select public.pc_invitar(array[p_guest], p_title, p_lyrics, p_info, p_color); $function$;

CREATE FUNCTION public.pc_my_invites()
 RETURNS TABLE(id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamp with time zone, track_path text, track_name text, track_mime text, agreement_at timestamp with time zone, gente text[], permiso text, hay_mezcla boolean, nota text, intencion text, escucha_mezcla boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select c.id, p.user_id, p.name, p.handle, p.photo, c.title, m.created_at, c.track_path, c.track_name, c.track_mime, m.acuerdo_at,
         array(select q.handle from public.private_collab_miembros x join public.profiles q on q.user_id = x.user_id
                where x.collab_id = c.id and x.estado = 'active' and x.user_id <> p.user_id order by x.created_at),
         case when m.permiso = 'escribe' and public.pc_oyente(m.user_id) then 'comenta' else m.permiso end,
         c.mezcla_path is not null, m.nota, m.intencion, m.escucha_mezcla
    from public.private_collab_miembros m join public.private_collabs c on c.id = m.collab_id
    join public.profiles p on p.user_id = coalesce(m.invitado_por, c.owner_id)
   where m.user_id = auth.uid() and m.estado = 'pending' and c.status in ('pending','active')
     and not public.pc_bloqueo(c.id, auth.uid())
   order by m.created_at desc;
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
    if (c.track_path is not null or c.mezcla_path is not null) and m.acuerdo_at is null then raise exception 'pc_agree_required'; end if;
    if not public.pc_is_artist(c.owner_id) then raise exception 'pc_listener'; end if;
    if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
    if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collab_miembros set estado = 'active', escucha_mezcla = case when c.mezcla_path is not null and m.escucha_mezcla is not false then true else m.escucha_mezcla end where id = m.id;
    if public.pc_autor(p_id, m.letra) then
      perform public.pc_sin_propuesta(p_id);
      update public.private_collabs set status = 'active', reparto_at = null where id = p_id;
    else update public.private_collabs set status = 'active', updated_at = now() where id = p_id; end if;
    k := 'pc_accept';
  else
    update public.private_collab_miembros set estado = 'declined', acuerdo_at = null, acuerdo_version = null, escucha_mezcla = null, aviso_at = null, nota = null, intencion = null, created_at = now() where id = m.id;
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
  if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
  if m.acuerdo_at is null then
    update public.private_collab_miembros set acuerdo_at = now(), acuerdo_version = 4 where id = m.id returning acuerdo_at into m.acuerdo_at;
  end if;
  return m.acuerdo_at;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_end(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; m record; solo boolean; gente uuid[]; dup uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me <> c.owner_id and m.estado = 'pending' then perform public.pc_respond(p_id, false); return 'declined'; end if;
  select coalesce(array_agg(user_id order by user_id), '{}'::uuid[]) into gente
    from public.private_collab_miembros
   where collab_id = p_id and letra <> 'o' and estado in ('pending','active');
  if me <> c.owner_id then
    perform public.pc_fuera(p_id, me, 'left');
    perform public.pc_avisa(p_id, 'pc_left', me, c.title);
    solo := not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.letra <> 'o' and x.estado in ('pending','active'));
    if not solo then return 'left'; end if;
  else
    perform public.pc_avisa(p_id, 'pc_ended', me, c.title);
  end if;
  update public.private_collab_miembros set estado = case estado when 'active' then 'left' else 'removed' end, acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = null, aviso_at = null, nota = null, intencion = null
   where collab_id = p_id and letra <> 'o' and estado in ('pending','active');
  update public.private_collabs x set ocultas = '[]'::jsonb,
         lyrics = x.lyrics || coalesce((select jsonb_agg(o.datos || jsonb_build_object('id', o.hoja, 'de', 'o') order by o.pos)
           from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = c.owner_id), '[]'::jsonb),
         status = 'ended', publish_requested_by = null, track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null, agreement_at = null,
         mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
   where x.id = p_id;
  delete from public.private_collab_ocultas where collab_id = p_id and autor = c.owner_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite';
  if cardinality(gente) > 0 then
    for dup in
      select d.id from public.private_collabs d
       where d.id <> p_id and d.owner_id = c.owner_id and d.status = 'pending'
         and lower(regexp_replace(btrim(d.title), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(c.title), '\s+', ' ', 'g'))
         and (nullif(d.info->>'origen','') is null or nullif(c.info->>'origen','') is null or d.info->>'origen' = c.info->>'origen')
         and gente = coalesce((select array_agg(user_id order by user_id) from public.private_collab_miembros
                                where collab_id = d.id and letra <> 'o' and estado in ('pending','active')), '{}'::uuid[])
       for update
    loop
      update public.private_collab_miembros set estado = 'removed', acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = null, aviso_at = null, nota = null, intencion = null
       where collab_id = dup and letra <> 'o' and estado in ('pending','active');
      update public.private_collabs set status = 'ended', publish_requested_by = null, track_path = null, track_name = null,
             track_mime = null, track_size = null, track_by = null, agreement_at = null,
             mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
       where id = dup;
      delete from public.notices where ref_id = dup and kind = 'pc_invite';
    end loop;
  end if;
  return 'ended';
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_quitar(p_id uuid, p_user uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    update public.private_collab_miembros set estado = 'left', acuerdo_at = null, acuerdo_version = null, escucha_mezcla = null, aviso_at = null, nota = null, intencion = null where id = m.id;
    delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_user;
    update public.private_collabs set updated_at = now() where id = p_id;
  else
    for hj in select e.h, e.i from jsonb_array_elements(c.lyrics) with ordinality e(h, i) order by e.i loop
      select * into v from public.pc_sin_letra(hj.h, m.letra);
      nv := nv + v.n;
      if v.n > 0 then
        insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
          values (p_id, gen_random_uuid()::text, p_user, c.title, hj.i::int, (hj.h - 'au' - 'fmt' - 'de') || jsonb_build_object('text', v.quitado, 'fmt', null));
      end if;
      if not (coalesce(hj.h->>'de', 'o') = m.letra and btrim(coalesce(v.hoja->>'text', ''), E' \n') = '') then nueva := nueva || jsonb_build_array(v.hoja); end if;
    end loop;
    if jsonb_array_length(nueva) = 0 then nueva := jsonb_build_array((c.lyrics->0 - 'fmt') || '{"text":"","au":"-"}'::jsonb); end if;
    for hj in select * from public.private_collab_ocultas where collab_id = p_id and autor <> p_user loop
      select * into v from public.pc_sin_letra(hj.datos, m.letra);
      if v.n > 0 then
        nv := nv + v.n;
        update public.private_collab_ocultas set datos = v.hoja where collab_id = p_id and hoja = hj.hoja;
        insert into public.private_collab_ocultas (collab_id, hoja, autor, titulo, pos, datos)
          values (p_id, gen_random_uuid()::text, p_user, c.title, 1000 + hj.pos, (hj.datos - 'au' - 'fmt' - 'de') || jsonb_build_object('text', v.quitado, 'fmt', null));
      end if;
    end loop;
    delete from public.private_collab_voces z using public.private_collab_comentarios k where z.comentario_id = k.id and k.collab_id = p_id and k.autor = p_user;
    update public.private_collab_comentarios k set borrado = true, texto = '', voz_seg = null, onda = null where k.collab_id = p_id and k.autor = p_user and not k.borrado
       and exists (select 1 from public.private_collab_comentarios h where h.padre = k.id and h.autor is distinct from p_user);
    delete from public.private_collab_comentarios k where k.collab_id = p_id and k.autor = p_user and not k.borrado;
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

CREATE OR REPLACE FUNCTION public.pc_fuera(p_id uuid, p_uid uuid, p_estado text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a boolean := exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.user_id = p_uid and m.estado = 'active' and public.pc_autor(p_id, m.letra));
begin
  update public.private_collab_miembros set estado = p_estado, acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = null, aviso_at = null, nota = null, intencion = null
   where collab_id = p_id and user_id = p_uid;
  delete from public.private_collab_comentarios m using public.private_collab_ocultas o
   where m.collab_id = p_id and o.collab_id = p_id and o.hoja = m.hoja and o.autor = p_uid;
  update public.private_collabs c set ocultas = coalesce((select jsonb_agg(x) from jsonb_array_elements(c.ocultas) x
     where not exists (select 1 from public.private_collab_ocultas o where o.collab_id = p_id and o.autor = p_uid and o.hoja = x->>'id')), '[]'::jsonb)
   where c.id = p_id;
  update public.private_collabs set mezcla_by = owner_id where id = p_id and mezcla_by = p_uid and owner_id <> p_uid;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite' and user_id = p_uid;
  delete from public.private_collab_partes r using public.private_collab_miembros m
   where r.collab_id = p_id and m.collab_id = p_id and m.user_id = p_uid and r.letra = m.letra and (p_estado = 'removed' or r.si is not true);
  if found then update public.private_collabs set reparto_at = null where id = p_id; end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.pc_mezcla_quitar(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  c public.private_collabs%rowtype;
  vieja text;
begin
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
  if not found or c.mezcla_path is null then
    return null;
  end if;
  if auth.uid() is null or not (
    c.mezcla_by = auth.uid()
    or (c.mezcla_by is null and c.owner_id = auth.uid())
  ) then
    raise exception 'pc_mezcla_no';
  end if;
  vieja := c.mezcla_path;
  update public.private_collabs
     set mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null
   where id = p_id;
  update public.private_collab_miembros set escucha_mezcla = null where collab_id = p_id and estado in ('pending', 'active');
  return vieja;
end
$function$;

CREATE FUNCTION public.pc_reavisar(p_id uuid, p_guest uuid)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := auth.uid(); c record; m record; v_at timestamp with time zone;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.status not in ('pending', 'active') then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = p_guest and estado = 'pending';
  if m.id is null then raise exception 'pc_not_pending'; end if;
  if me <> c.owner_id and m.invitado_por is distinct from me then raise exception 'pc_permiso'; end if;
  if public.pc_bloqueo(p_id, p_guest) then raise exception 'pc_blocked'; end if;
  if m.aviso_at is not null and m.aviso_at > now() - interval '24 hours' then raise exception 'pc_reaviso_pronto'; end if;
  update public.private_collab_miembros set aviso_at = now() where id = m.id returning aviso_at into v_at;
  perform public.pc_notify(p_guest, 'pc_invite', coalesce(m.invitado_por, c.owner_id), p_id, c.title);
  return v_at;
end;
$function$;

revoke all on function public.pc_sumar(uuid, uuid, text, text, text) from public;
grant execute on function public.pc_sumar(uuid, uuid, text, text, text) to authenticated;

revoke all on function public.pc_invitar(uuid[], text, jsonb, jsonb, text, jsonb, text, text) from public;
grant execute on function public.pc_invitar(uuid[], text, jsonb, jsonb, text, jsonb, text, text) to authenticated;

revoke all on function public.pc_invite(uuid, text, jsonb, jsonb, text) from public;
grant execute on function public.pc_invite(uuid, text, jsonb, jsonb, text) to authenticated;

revoke all on function public.pc_my_invites() from public;
grant execute on function public.pc_my_invites() to authenticated;

revoke all on function public.pc_respond(uuid, boolean) from public;
grant execute on function public.pc_respond(uuid, boolean) to authenticated;

revoke all on function public.pc_agree(uuid) from public;
grant execute on function public.pc_agree(uuid) to authenticated;

revoke all on function public.pc_end(uuid) from public;
grant execute on function public.pc_end(uuid) to authenticated;

revoke all on function public.pc_quitar(uuid, uuid) from public;
grant execute on function public.pc_quitar(uuid, uuid) to authenticated;

revoke all on function public.pc_fuera(uuid, uuid, text) from public;

revoke all on function public.pc_fuera(uuid, uuid, text) from anon, authenticated;

revoke all on function public.pc_mezcla_quitar(uuid) from public;
grant execute on function public.pc_mezcla_quitar(uuid) to authenticated;

revoke all on function public.pc_reavisar(uuid, uuid) from public;
grant execute on function public.pc_reavisar(uuid, uuid) to authenticated;

commit;
