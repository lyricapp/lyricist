begin;

alter table public.private_collab_miembros
  add column if not exists descarga boolean not null default false;

alter table public.private_collabs
  add column if not exists mezcla_secciones jsonb not null default '[]'::jsonb;

create table if not exists public.private_collab_borrados (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  collab_id uuid,
  intentos integer not null default 0,
  ultimo_error text,
  ultimo_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  constraint private_collab_borrados_path_valida check (path ~ '^[0-9a-f-]{36}/pc-[A-Za-z0-9._-]+$'),
  constraint private_collab_borrados_intentos_validos check (intentos >= 0)
);

create index if not exists private_collab_borrados_cola_idx
  on public.private_collab_borrados (intentos, created_at);

alter table public.private_collab_borrados enable row level security;

revoke all on table public.private_collab_borrados from public;
revoke all on table public.private_collab_borrados from anon;
revoke all on table public.private_collab_borrados from authenticated;

create or replace function public.pc_encolar_borrado(p_path text, p_collab uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare v text;
begin
  if p_path is null or p_path !~ '^[0-9a-f-]{36}/pc-[A-Za-z0-9._-]+$' then return; end if;
  foreach v in array array_remove(array[
    p_path,
    case when p_path ~ '/pc-(mezcla|prop)-[0-9a-f-]{36}-[0-9]+\.mp3$'
      then regexp_replace(p_path, '\.mp3$', '-beat.mp3') end,
    case when p_path ~ '/pc-[0-9a-f-]{36}-[0-9]+$' then p_path || '.play.mp3' end
  ], null) loop
    insert into public.private_collab_borrados (path, collab_id)
    values (v, p_collab)
    on conflict (path) do nothing;
  end loop;
end;
$function$;

create or replace function public.pc_puede_escuchar_mezcla_uid(p_uid uuid, p_path text)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select p_uid is not null
    and (public.es_premium(p_uid) or public.es_elite(p_uid))
    and exists (
      select 1
      from public.private_collabs c
      join public.private_collab_miembros m
        on m.collab_id = c.id and m.user_id = p_uid
      where (c.mezcla_path = p_path or p_path = regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3'))
        and c.status in ('pending', 'active')
        and m.estado = 'active'
        and (
          c.owner_id = p_uid
          or (c.status = 'active' and m.escucha_mezcla is true and m.acuerdo_at is not null)
        )
        and (c.owner_id = p_uid or not public.pc_bloqueo_activo(c.id, p_uid))
    )
$function$;

create or replace function public.pc_can_read_track(p_path text)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select exists (
    select 1 from public.private_collabs c
    where c.track_path = p_path
      and (
        c.owner_id = auth.uid()
        or (
          c.status in ('pending','active')
          and not public.pc_bloqueo_activo(c.id, auth.uid())
          and not public.pc_bloqueado_entre(c.owner_id, auth.uid())
          and not public.pc_bloqueado_entre(c.track_by, auth.uid())
          and exists (
            select 1 from public.private_collab_miembros m
            where m.collab_id = c.id
              and m.user_id = auth.uid()
              and m.estado in ('pending','active')
              and m.acuerdo_at is not null
          )
        )
      )
  )
$function$;

create or replace function public.pc_puede_propuesta_uid(p_uid uuid, p_path text)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select p_uid is not null
    and exists (
      select 1
        from public.private_collab_propuestas q
        join public.private_collabs c on c.id = q.collab_id
        join public.private_collab_miembros m
          on m.collab_id = c.id and m.user_id = p_uid
       where (q.path = p_path or q.path_beat = p_path)
         and c.status in ('pending', 'active')
         and m.estado = 'active'
         and (c.owner_id = p_uid or q.autor = p_uid or m.acuerdo_at is not null)
         and (q.origen <> 'mezcla' or public.es_premium(p_uid) or public.es_elite(p_uid))
         and (c.owner_id = p_uid or q.autor = p_uid or not public.pc_bloqueo_activo(c.id, p_uid))
         and (c.owner_id = p_uid or not public.pc_bloqueado_entre(c.owner_id, p_uid))
         and (q.autor = p_uid or not public.pc_bloqueado_entre(q.autor, p_uid))
    )
$function$;

create or replace function public.pc_puede_descargar_uid(p_uid uuid, p_path text)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select p_uid is not null and p_path is not null and (
    exists (
      select 1 from public.private_collabs c
      where c.track_path = p_path and c.status in ('pending', 'active')
        and (
          c.owner_id = p_uid or c.track_by = p_uid
          or exists (
            select 1 from public.private_collab_miembros m
            where m.collab_id = c.id and m.user_id = p_uid and m.estado = 'active'
              and m.acuerdo_at is not null and m.descarga is true
              and not public.pc_bloqueo_activo(c.id, p_uid)
          )
        )
    )
    or exists (
      select 1 from public.private_collabs c
      where (c.mezcla_path = p_path or p_path = regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3'))
        and c.status in ('pending', 'active')
        and (public.es_premium(p_uid) or public.es_elite(p_uid))
        and (
          c.owner_id = p_uid or c.mezcla_by = p_uid
          or exists (
            select 1 from public.private_collab_miembros m
            where m.collab_id = c.id and m.user_id = p_uid and m.estado = 'active'
              and m.acuerdo_at is not null and m.escucha_mezcla is true and m.descarga is true
              and not public.pc_bloqueo_activo(c.id, p_uid)
          )
        )
    )
    or exists (
      select 1 from public.private_collab_propuestas q
      join public.private_collabs c on c.id = q.collab_id
      where (q.path = p_path or q.path_beat = p_path)
        and c.status in ('pending', 'active')
        and (q.origen <> 'mezcla' or public.es_premium(p_uid) or public.es_elite(p_uid))
        and (
          c.owner_id = p_uid or q.autor = p_uid
          or exists (
            select 1 from public.private_collab_miembros m
            where m.collab_id = c.id and m.user_id = p_uid and m.estado = 'active'
              and m.acuerdo_at is not null and m.descarga is true
              and not public.pc_bloqueo_activo(c.id, p_uid)
          )
        )
    )
  )
$function$;

create or replace function public.pc_descarga_permiso(p_id uuid, p_user uuid, p_si boolean)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.private_collabs%rowtype;
begin
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active');
  if not found or auth.uid() is null then raise exception 'pc_mezcla_no'; end if;
  if not exists (
    select 1 from public.private_collab_miembros yo
    where yo.collab_id = p_id and yo.user_id = auth.uid() and yo.estado = 'active'
  ) or not exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.user_id = p_user
      and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
      and (c.owner_id = auth.uid() or m.invitado_por = auth.uid())
  ) then raise exception 'pc_mezcla_no'; end if;
  update public.private_collab_miembros
     set descarga = coalesce(p_si, false)
   where collab_id = p_id and user_id = p_user and estado in ('pending', 'active');
  return coalesce(p_si, false);
end;
$function$;

create or replace function public.pc_mezcla_secciones_poner(p_id uuid, p_secciones jsonb)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.private_collabs%rowtype; v jsonb;
begin
  if auth.uid() is null or p_secciones is null or jsonb_typeof(p_secciones) <> 'array'
     or jsonb_array_length(p_secciones) > 12 then raise exception 'pc_secciones_mal'; end if;
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
  if not found then raise exception 'pc_mezcla_no'; end if;
  if not exists (
    select 1 from public.private_collab_miembros yo
    where yo.collab_id = p_id and yo.user_id = auth.uid() and yo.estado = 'active'
  ) or not (c.owner_id = auth.uid() or c.mezcla_by = auth.uid()) then
    raise exception 'pc_mezcla_no';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_secciones) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e->>'k', '') not in ('intro', 'verso', 'estribillo', 'puente')
       or coalesce(e->>'t', '') !~ '^[0-9]+(\.[0-9]+)?$'
       or (e->>'t')::numeric > 86400
  ) then raise exception 'pc_secciones_mal'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('k', k, 't', t) order by t, k), '[]'::jsonb) into v
    from (
      select distinct on (e->>'k') e->>'k' as k, round((e->>'t')::numeric, 1) as t
        from jsonb_array_elements(p_secciones) e
       order by e->>'k', (e->>'t')::numeric desc
    ) z;
  update public.private_collabs set mezcla_secciones = v where id = p_id;
  return v;
end;
$function$;

create or replace function public.pc_mezcla_estado(p_id uuid)
returns jsonb
language plpgsql
stable security definer
set search_path to ''
as $function$
declare
  c public.private_collabs%rowtype;
  yo public.private_collab_miembros%rowtype;
  puedo boolean := false;
  invitante boolean := false;
begin
  if auth.uid() is null then raise exception 'pc_mezcla_no'; end if;
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active');
  if not found then raise exception 'pc_mezcla_no'; end if;
  select * into yo from public.private_collab_miembros
   where collab_id = p_id and user_id = auth.uid() and estado in ('pending', 'active');
  if not found then raise exception 'pc_mezcla_no'; end if;
  if auth.uid() <> c.owner_id and public.pc_bloqueo_activo(p_id, auth.uid()) then
    raise exception 'pc_mezcla_no';
  end if;
  puedo := c.mezcla_path is not null and public.pc_puede_escuchar_mezcla(c.mezcla_path);
  invitante := yo.estado = 'active' and (
    c.owner_id = auth.uid()
    or c.mezcla_by = auth.uid()
    or (c.mezcla_path is null and exists (
      select 1 from public.private_collab_miembros m
      where m.collab_id = p_id and m.invitado_por = auth.uid()
        and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
    ))
  );
  return jsonb_build_object(
    'invitante', invitante,
    'status', c.status,
    'dueno', c.owner_id = auth.uid(),
    'hay', c.mezcla_path is not null,
    'at', c.mezcla_at,
    'mia', c.mezcla_by = auth.uid(),
    'puedo', puedo,
    'puedoPista', c.track_path is not null and public.pc_can_read_track(c.track_path),
    'acuerdo', c.owner_id = auth.uid() or yo.acuerdo_at is not null,
    'descarga', coalesce(yo.descarga, false),
    'descargaCap', true,
    'seccionesCap', true,
    'secciones', coalesce(c.mezcla_secciones, '[]'::jsonb),
    'path', case when puedo then c.mezcla_path else null end,
    'pathBeat', case when puedo and (
      exists (
        select 1 from public.r2_uploads u
         where u.key = 'library/' || regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3')
      ) or exists (
        select 1 from storage.objects o
         where o.bucket_id = 'audios' and o.archived_at is null
           and o.name = regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3')
      )
    ) then regexp_replace(c.mezcla_path, '\.mp3$', '-beat.mp3') else null end,
    'miembros', coalesce((
      select jsonb_agg(jsonb_build_object(
        'user_id', m.user_id, 'escucha', m.escucha_mezcla, 'estado', m.estado,
        'descarga', coalesce(m.descarga, false), 'permiso', m.permiso
      ) order by m.created_at)
      from public.private_collab_miembros m
      where invitante
        and m.collab_id = p_id
        and m.estado in ('pending', 'active')
        and m.user_id is not null
        and m.user_id <> c.owner_id
        and (c.owner_id = auth.uid() or c.mezcla_by = auth.uid() or m.invitado_por = auth.uid())
    ), '[]'::jsonb)
  );
end;
$function$;

create or replace function public.pc_mezcla_permiso(p_id uuid, p_user uuid, p_si boolean)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.private_collabs%rowtype;
begin
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active');
  if not found then raise exception 'pc_mezcla_no'; end if;
  if c.mezcla_path is not null then
    if not (c.owner_id = auth.uid() or c.mezcla_by = auth.uid())
       or not exists (
         select 1 from public.private_collab_miembros yo
         where yo.collab_id = p_id and yo.user_id = auth.uid() and yo.estado = 'active'
       )
       or not exists (
         select 1 from public.private_collab_miembros m
         where m.collab_id = p_id and m.user_id = p_user
           and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
       ) then raise exception 'pc_mezcla_no'; end if;
  elsif not public.pc_mezcla_invitante(p_id, p_user) then
    raise exception 'pc_mezcla_no';
  end if;
  update public.private_collab_miembros
     set escucha_mezcla = coalesce(p_si, false)
   where collab_id = p_id and user_id = p_user and estado in ('pending', 'active');
  return coalesce(p_si, false);
end;
$function$;

create or replace function public.pc_mezcla_poner(p_id uuid, p_path text, p_size bigint)
returns timestamp with time zone
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.private_collabs%rowtype; objeto record; vieja text;
begin
  if auth.uid() is null or not (public.es_premium(auth.uid()) or public.es_elite(auth.uid())) then
    raise exception 'pc_mezcla_no';
  end if;
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
  if not found then raise exception 'pc_mezcla_no'; end if;
  if not exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.user_id = auth.uid() and m.estado = 'active'
      and (c.owner_id = auth.uid() or exists (
        select 1 from public.private_collab_miembros g
        where g.collab_id = p_id and g.invitado_por = auth.uid()
          and g.estado in ('pending', 'active') and g.user_id <> c.owner_id
      ))
  ) then raise exception 'pc_mezcla_no'; end if;
  if c.mezcla_path is not null and not (c.owner_id = auth.uid() or c.mezcla_by = auth.uid()) then
    raise exception 'pc_mezcla_no';
  end if;
  if p_path is null
     or p_path !~ ('^' || auth.uid()::text || '/pc-mezcla-' || p_id::text || '-[0-9]+\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800 then
    raise exception 'pc_mezcla_mal';
  end if;
  if not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path and u.user_id = auth.uid() and u.bytes = p_size
  ) then
    select name, metadata into objeto from storage.objects
     where bucket_id = 'audios' and name = p_path and archived_at is null;
    if not found
       or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
       or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
      raise exception 'pc_mezcla_mal';
    end if;
  end if;
  vieja := c.mezcla_path;
  update public.private_collabs
     set mezcla_path = p_path, mezcla_by = auth.uid(), mezcla_at = now(), mezcla_size = p_size
   where id = p_id;
  if vieja is not null and vieja <> p_path then
    perform public.pc_encolar_borrado(vieja, p_id);
  end if;
  return (select mezcla_at from public.private_collabs where id = p_id);
end;
$function$;

create or replace function public.pc_mezcla_quitar(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare c public.private_collabs%rowtype; vieja text;
begin
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active') for update;
  if not found or c.mezcla_path is null then return null; end if;
  if auth.uid() is null or not (c.owner_id = auth.uid() or c.mezcla_by = auth.uid()) then
    raise exception 'pc_mezcla_no';
  end if;
  vieja := c.mezcla_path;
  update public.private_collabs
     set mezcla_path = null, mezcla_by = null, mezcla_at = null, mezcla_size = null,
         mezcla_secciones = '[]'::jsonb
   where id = p_id;
  update public.private_collab_miembros set escucha_mezcla = null
   where collab_id = p_id and estado in ('pending', 'active');
  perform public.pc_encolar_borrado(vieja, p_id);
  return vieja;
end;
$function$;

create or replace function public.pc_clear_track(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me <> c.owner_id and me is distinct from c.track_by then raise exception 'pc_not_owner'; end if;
  update public.private_collabs
     set track_path = null, track_name = null, track_mime = null, track_size = null, track_by = null
   where id = p_id;
  perform public.pc_encolar_borrado(c.track_path, p_id);
  return c.track_path;
end;
$function$;

create or replace function public.pc_set_track(p_id uuid, p_path text, p_name text, p_mime text, p_size bigint)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_party'; end if;
  if not public.pc_escribe(p_id) then raise exception 'pc_permiso'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if p_path is null or p_path !~ ('^' || me::text || '/pc-[A-Za-z0-9._-]+$') then raise exception 'pc_bad_track'; end if;
  if p_size is not null and (p_size <= 0 or p_size > 52428800) then raise exception 'pc_too_big'; end if;
  update public.private_collabs
     set track_path = p_path, track_name = left(coalesce(p_name, ''), 160),
         track_mime = left(coalesce(p_mime, ''), 80), track_size = p_size, track_by = me
   where id = p_id;
  if c.track_path is not null and c.track_path <> p_path then
    perform public.pc_encolar_borrado(c.track_path, p_id);
  end if;
  return c.track_path;
end;
$function$;

create or replace function public.pc_sumar(p_id uuid, p_guest uuid, p_permiso text DEFAULT 'escribe'::text, p_nota text DEFAULT NULL::text, p_intencion text DEFAULT NULL::text)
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
    update public.private_collab_miembros set estado = 'pending', permiso = p_permiso, invitado_por = me, acuerdo_at = null, acuerdo_version = null, si = null, versos = null, escucha_mezcla = null, descarga = false, aviso_at = now(), nota = v_nota, intencion = v_intencion, created_at = now() where id = m.id;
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
    update public.private_collab_miembros set estado = 'declined', acuerdo_at = null, acuerdo_version = null, escucha_mezcla = null, descarga = false, aviso_at = null, nota = null, intencion = null, created_at = now() where id = m.id;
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
  perform public.pc_encolar_borrado(c.track_path, p_id);
  perform public.pc_encolar_borrado(c.mezcla_path, p_id);
  perform public.pc_encolar_borrado(q.path, p_id) from public.private_collab_propuestas q where q.collab_id = p_id;
  update public.private_collab_miembros set estado = case estado when 'active' then 'left' else 'removed' end, acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = null, descarga = false, aviso_at = null, nota = null, intencion = null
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
      perform public.pc_encolar_borrado(d.track_path, dup) from public.private_collabs d where d.id = dup;
      perform public.pc_encolar_borrado(d.mezcla_path, dup) from public.private_collabs d where d.id = dup;
      perform public.pc_encolar_borrado(q.path, dup) from public.private_collab_propuestas q where q.collab_id = dup;
      update public.private_collab_miembros set estado = 'removed', acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = null, descarga = false, aviso_at = null, nota = null, intencion = null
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
    update public.private_collab_miembros set estado = 'left', acuerdo_at = null, acuerdo_version = null, escucha_mezcla = null, descarga = false, aviso_at = null, nota = null, intencion = null where id = m.id;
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
    if c.track_by = p_user then perform public.pc_encolar_borrado(c.track_path, p_id); end if;
    perform public.pc_encolar_borrado(q.path, p_id) from public.private_collab_propuestas q
     where q.collab_id = p_id and q.autor = p_user;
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
  perform public.pc_encolar_borrado(q.path, p_id) from public.private_collab_propuestas q
   where q.collab_id = p_id and q.autor = p_uid;
  update public.private_collab_miembros set estado = p_estado, acuerdo_at = null, acuerdo_version = null, si = null, escucha_mezcla = null, descarga = false, aviso_at = null, nota = null, intencion = null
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

create or replace function public.pc_propuesta_poner(
  p_id uuid, p_path text, p_path_beat text, p_nombre text, p_nota text,
  p_size bigint, p_duracion numeric, p_origen text
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; objeto record; nuevo uuid; salen text[];
  v_nombre text := nullif(btrim(coalesce(p_nombre, '')), '');
  v_nota text := nullif(btrim(coalesce(p_nota, '')), '');
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros
   where collab_id = p_id and user_id = me and estado = 'active';
  if m.id is null then raise exception 'pc_not_party'; end if;
  if coalesce(public.pc_permiso(p_id, me), '') <> 'escribe' then raise exception 'pc_permiso'; end if;
  if c.owner_id <> me and m.acuerdo_at is null then raise exception 'pc_agree_required'; end if;
  if c.owner_id <> me and public.pc_bloqueado_entre(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if p_origen is null or p_origen not in ('pista', 'mezcla') then raise exception 'pc_propuesta_mal'; end if;
  if p_origen = 'mezcla' and not (public.es_premium(me) or public.es_elite(me)) then raise exception 'pc_propuesta_pro'; end if;
  if p_path is null
     or p_path !~ ('^' || me::text || '/pc-prop-' || p_id::text || '-[0-9]+\.mp3$')
     or p_size is null or p_size <= 0 or p_size > 52428800
     or (v_nombre is not null and length(v_nombre) > 160)
     or (v_nota is not null and length(v_nota) > 280)
     or (p_duracion is not null and (p_duracion < 0 or p_duracion > 86400)) then
    raise exception 'pc_propuesta_mal';
  end if;
  if p_path_beat is not null and (
    p_origen <> 'mezcla'
    or p_path_beat <> regexp_replace(p_path, '\.mp3$', '-beat.mp3')
  ) then raise exception 'pc_propuesta_mal'; end if;
  if not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path and u.user_id = me and u.bytes = p_size
  ) then
    select name, metadata into objeto from storage.objects
     where bucket_id = 'audios' and name = p_path and archived_at is null;
    if not found
       or coalesce((objeto.metadata ->> 'size')::bigint, 0) <> p_size
       or coalesce(objeto.metadata ->> 'mimetype', '') not in ('audio/mpeg', 'audio/mp3') then
      raise exception 'pc_propuesta_mal';
    end if;
  end if;
  if p_path_beat is not null and not exists (
    select 1 from public.r2_uploads u
     where u.key = 'library/' || p_path_beat and u.user_id = me and u.bytes > 0 and u.bytes <= 52428800
  ) and not exists (
    select 1 from storage.objects o
     where o.bucket_id = 'audios' and o.name = p_path_beat and o.archived_at is null
       and coalesce((o.metadata ->> 'size')::bigint, 0) > 0
       and coalesce((o.metadata ->> 'size')::bigint, 0) <= 52428800
       and coalesce(o.metadata ->> 'mimetype', '') in ('audio/mpeg', 'audio/mp3')
  ) then raise exception 'pc_propuesta_mal'; end if;
  insert into public.private_collab_propuestas
    (collab_id, autor, path, path_beat, nombre, nota, size, duracion, origen)
  values (p_id, me, p_path, p_path_beat, v_nombre, v_nota, p_size, p_duracion, p_origen)
  returning id into nuevo;
  with viejas as (
    select id from public.private_collab_propuestas
     where collab_id = p_id
     order by created_at desc, id desc
     offset 3
  ), borradas as (
    delete from public.private_collab_propuestas q
     using viejas v where q.id = v.id
     returning q.path, q.path_beat
  )
  select coalesce(array_agg(x), '{}'::text[]) into salen
    from (select path as x from borradas union all select path_beat from borradas where path_beat is not null) z;
  perform public.pc_encolar_borrado(x, p_id) from unnest(coalesce(salen, '{}'::text[])) x;
  perform public.pc_notify(x.user_id, 'pc_propuesta', me, p_id, c.title)
    from public.private_collab_miembros x
   where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me
     and not exists (select 1 from public.notices n where n.user_id = x.user_id and n.kind = 'pc_propuesta' and n.ref_id = p_id and not coalesce(n.read, false));
  return jsonb_build_object('id', nuevo, 'salen', to_jsonb(coalesce(salen, '{}'::text[])));
end;
$function$;

create or replace function public.pc_propuesta_quitar(p_prop uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); q record; salen text[];
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select p.*, c.owner_id into q
    from public.private_collab_propuestas p
    join public.private_collabs c on c.id = p.collab_id
   where p.id = p_prop for update of p;
  if not found then return jsonb_build_object('salen', '[]'::jsonb); end if;
  if q.autor <> me and q.owner_id <> me then raise exception 'pc_permiso'; end if;
  perform public.pc_encolar_borrado(q.path, q.collab_id);
  delete from public.private_collab_propuestas where id = p_prop;
  salen := array_remove(array[q.path, q.path_beat], null);
  return jsonb_build_object('salen', to_jsonb(salen));
end;
$function$;

create or replace function public.pc_propuestas_fuera()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if tg_table_name = 'private_collab_miembros' then
    if new.estado in ('left', 'removed', 'declined') and old.estado is distinct from new.estado then
      perform public.pc_encolar_borrado(q.path, new.collab_id)
        from public.private_collab_propuestas q
       where q.collab_id = new.collab_id and q.autor = new.user_id;
      delete from public.private_collab_propuestas
       where collab_id = new.collab_id and autor = new.user_id;
    end if;
  elsif tg_table_name = 'private_collabs' then
    if new.status in ('ended', 'declined') and old.status is distinct from new.status then
      perform public.pc_encolar_borrado(q.path, new.id)
        from public.private_collab_propuestas q where q.collab_id = new.id;
      delete from public.private_collab_propuestas where collab_id = new.id;
    end if;
  end if;
  return new;
end;
$function$;

create or replace function public.pc_llamada_puede(p_id uuid, p_uid uuid)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.user_id = p_uid and m.estado = 'active'
      and (
        (public.pc_permiso(p_id, p_uid) in ('comenta', 'escribe')
          and (not public.pc_oyente(p_uid) or exists (
            select 1 from public.private_collab_llamada_invita i
            where i.collab_id = p_id and i.user_id = p_uid)))
        or (m.permiso = 'lee' and m.acuerdo_at is not null and m.escucha_mezcla is true)
      )
  )
$function$;

create or replace function public.pc_llamada_dentro_de(p_id uuid)
returns table(u uuid, s text)
language sql
stable security definer
set search_path to ''
as $function$
  select g.user_id, g.sid
  from public.private_collab_llamada_gente g
  join public.private_collab_llamadas l
    on l.collab_id = g.collab_id and l.inicio > now() - interval '4 hours'
  join public.private_collabs c
    on c.id = g.collab_id and c.status = 'active'
  where g.collab_id = p_id
    and g.visto_at > now() - interval '75 seconds'
    and public.pc_llamada_puede(p_id, g.user_id)
    and not public.pc_bloqueado_entre(c.owner_id, g.user_id)
$function$;

create or replace function public.pc_llamada_entrar(p_id uuid, p_sid text)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; m record; otros int; nueva boolean := false; solo_lee boolean;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if p_sid is null or p_sid !~ '^[a-z0-9]{12,32}$' then raise exception 'pc_llamada_mal'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  select * into m from public.private_collab_miembros
   where collab_id = p_id and user_id = me and estado = 'active';
  if m.id is null then raise exception 'pc_permiso'; end if;
  solo_lee := m.permiso = 'lee';
  if solo_lee then
    if m.acuerdo_at is null or m.escucha_mezcla is not true then raise exception 'pc_permiso'; end if;
  elsif coalesce(public.pc_permiso(p_id, me), '') not in ('comenta', 'escribe') then
    raise exception 'pc_permiso';
  end if;
  if not exists (select 1 from public.private_collab_miembros x where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me) then raise exception 'pc_llamada_solo'; end if;
  select count(*) into otros from public.pc_llamada_dentro_de(p_id) d where d.u <> me;
  if exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u <> me and public.is_blocked_pair(d.u, me)) then raise exception 'pc_blocked'; end if;
  if otros > 0 and not public.pc_llamada_puede(p_id, me) then raise exception 'pc_llamada_invita'; end if;
  if otros >= 6 then raise exception 'pc_llamada_llena'; end if;
  if otros = 0 and not exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u = me) then
    if solo_lee then raise exception 'pc_llamada_invita'; end if;
    if not public.es_premium(me) then raise exception 'pc_llamada_pro'; end if;
    if public.pc_oyente(me) then raise exception 'pc_listener'; end if;
    delete from public.private_collab_llamadas where collab_id = p_id;
    insert into public.private_collab_llamadas (collab_id, de) values (p_id, me);
    nueva := true;
  end if;
  insert into public.private_collab_llamada_gente as g (collab_id, user_id, sid) values (p_id, me, p_sid)
    on conflict (collab_id, user_id) do update set sid = excluded.sid, visto_at = now();
  if nueva then
    delete from public.notices n where n.kind = 'pc_call' and n.ref_id = p_id and n.created_at < now() - interval '2 minutes';
    perform public.pc_notify(x.user_id, 'pc_call', me, p_id, c.title) from public.private_collab_miembros x
      where x.collab_id = p_id and x.estado = 'active' and x.user_id <> me and public.pc_llamada_puede(p_id, x.user_id)
        and not public.is_blocked_pair(x.user_id, me)
        and not exists (select 1 from public.notices n where n.user_id = x.user_id and n.kind = 'pc_call' and n.ref_id = p_id);
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  return jsonb_build_object('nueva', nueva,
    'de', (select l.de from public.private_collab_llamadas l where l.collab_id = p_id),
    'inicio', (select l.inicio from public.private_collab_llamadas l where l.collab_id = p_id),
    'gente', (select coalesce(jsonb_agg(jsonb_build_object('u', d.u, 's', d.s)), '[]'::jsonb) from public.pc_llamada_dentro_de(p_id) d));
end;
$function$;

create or replace function public.pc_llamada_sigue(p_id uuid, p_sid text)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
begin
  update public.private_collab_llamada_gente g set visto_at = now()
   where g.collab_id = p_id and g.user_id = auth.uid() and g.sid = p_sid
     and exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u = g.user_id);
  if not found then return jsonb_build_object('de', null, 'gente', '[]'::jsonb); end if;
  return jsonb_build_object(
    'de', (select l.de from public.private_collab_llamadas l where l.collab_id = p_id),
    'gente', (select coalesce(jsonb_agg(jsonb_build_object('u', d.u, 's', d.s)), '[]'::jsonb)
                from public.pc_llamada_dentro_de(p_id) d));
end;
$function$;

create or replace function public.pc_llamada_invitar(p_id uuid, p_user uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u = me) then raise exception 'pc_not_found'; end if;
  if not public.pc_llamada_puede(p_id, p_user) or public.is_blocked_pair(p_user, me) then raise exception 'pc_llamada_mal'; end if;
  insert into public.private_collab_llamada_invita values (p_id, p_user) on conflict do nothing;
  if not found then return; end if;
  delete from public.notices n where n.kind = 'pc_call' and n.ref_id = p_id and n.user_id = p_user and n.created_at < now() - interval '2 minutes';
  if not exists (select 1 from public.notices n where n.kind = 'pc_call' and n.ref_id = p_id and n.user_id = p_user) then
    perform public.pc_notify(p_user, 'pc_call', me, p_id, c.title);
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
end;
$function$;

create or replace function public.ll_poner(p_quien text[])
returns text[]
language plpgsql
security definer
set search_path to ''
as $function$
declare v text[];
begin
  if auth.uid() is null then raise exception 'pc_no_session'; end if;
  if coalesce(cardinality(p_quien), 0) > 4
     or exists (select 1 from unnest(coalesce(p_quien, '{}'::text[])) x
                 where x is null or x not in ('sigo', 'colabora', 'artistas', 'oyentes')) then
    raise exception 'll_quien_mal';
  end if;
  select coalesce(array_agg(distinct x order by x), '{}') into v from unnest(coalesce(p_quien, '{}')) x;
  insert into public.llamada_permisos values (auth.uid(), v)
    on conflict (user_id) do update set quien = excluded.quien;
  return v;
end;
$function$;

revoke all on function public.pc_encolar_borrado(text, uuid) from public;
revoke all on function public.pc_encolar_borrado(text, uuid) from anon, authenticated;

revoke all on function public.pc_puede_escuchar_mezcla_uid(uuid, text) from public;
revoke all on function public.pc_puede_escuchar_mezcla_uid(uuid, text) from anon, authenticated;

revoke all on function public.pc_can_read_track(text) from public;
grant execute on function public.pc_can_read_track(text) to authenticated;

revoke all on function public.pc_puede_propuesta_uid(uuid, text) from public;
revoke all on function public.pc_puede_propuesta_uid(uuid, text) from anon, authenticated;

revoke all on function public.pc_puede_descargar_uid(uuid, text) from public;
revoke all on function public.pc_puede_descargar_uid(uuid, text) from anon, authenticated;

revoke all on function public.pc_descarga_permiso(uuid, uuid, boolean) from public;
grant execute on function public.pc_descarga_permiso(uuid, uuid, boolean) to authenticated;

revoke all on function public.pc_mezcla_secciones_poner(uuid, jsonb) from public;
grant execute on function public.pc_mezcla_secciones_poner(uuid, jsonb) to authenticated;

revoke all on function public.pc_mezcla_estado(uuid) from public;
grant execute on function public.pc_mezcla_estado(uuid) to authenticated;

revoke all on function public.pc_mezcla_permiso(uuid, uuid, boolean) from public;
grant execute on function public.pc_mezcla_permiso(uuid, uuid, boolean) to authenticated;

revoke all on function public.pc_mezcla_poner(uuid, text, bigint) from public;
grant execute on function public.pc_mezcla_poner(uuid, text, bigint) to authenticated;

revoke all on function public.pc_mezcla_quitar(uuid) from public;
grant execute on function public.pc_mezcla_quitar(uuid) to authenticated;

revoke all on function public.pc_clear_track(uuid) from public;
grant execute on function public.pc_clear_track(uuid) to authenticated;

revoke all on function public.pc_set_track(uuid, text, text, text, bigint) from public;
grant execute on function public.pc_set_track(uuid, text, text, text, bigint) to authenticated;

revoke all on function public.pc_sumar(uuid, uuid, text, text, text) from public;
grant execute on function public.pc_sumar(uuid, uuid, text, text, text) to authenticated;

revoke all on function public.pc_respond(uuid, boolean) from public;
grant execute on function public.pc_respond(uuid, boolean) to authenticated;

revoke all on function public.pc_end(uuid) from public;
grant execute on function public.pc_end(uuid) to authenticated;

revoke all on function public.pc_quitar(uuid, uuid) from public;
grant execute on function public.pc_quitar(uuid, uuid) to authenticated;

revoke all on function public.pc_fuera(uuid, uuid, text) from public;
revoke all on function public.pc_fuera(uuid, uuid, text) from anon, authenticated;

revoke all on function public.pc_propuesta_poner(uuid, text, text, text, text, bigint, numeric, text) from public;
grant execute on function public.pc_propuesta_poner(uuid, text, text, text, text, bigint, numeric, text) to authenticated;

revoke all on function public.pc_propuesta_quitar(uuid) from public;
grant execute on function public.pc_propuesta_quitar(uuid) to authenticated;

revoke all on function public.pc_propuestas_fuera() from public;
revoke all on function public.pc_propuestas_fuera() from anon, authenticated;

revoke all on function public.pc_llamada_puede(uuid, uuid) from public;
revoke all on function public.pc_llamada_puede(uuid, uuid) from anon, authenticated;

revoke all on function public.pc_llamada_dentro_de(uuid) from public;
revoke all on function public.pc_llamada_dentro_de(uuid) from anon, authenticated;

revoke all on function public.pc_llamada_entrar(uuid, text) from public;
grant execute on function public.pc_llamada_entrar(uuid, text) to authenticated;

revoke all on function public.pc_llamada_sigue(uuid, text) from public;
grant execute on function public.pc_llamada_sigue(uuid, text) to authenticated;

revoke all on function public.pc_llamada_invitar(uuid, uuid) from public;
grant execute on function public.pc_llamada_invitar(uuid, uuid) to authenticated;

revoke all on function public.ll_poner(text[]) from public;
grant execute on function public.ll_poner(text[]) to authenticated;

commit;
