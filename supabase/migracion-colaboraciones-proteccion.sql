create or replace function public.pc_bloqueado_entre(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select p_a is not null and p_b is not null and p_a <> p_b and exists (
    select 1 from public.user_blocks b
    where (b.blocker = p_a and b.blocked = p_b)
       or (b.blocker = p_b and b.blocked = p_a)
  )
$function$;

revoke all on function public.pc_bloqueado_entre(uuid, uuid) from public, anon, authenticated;

create or replace function public.pc_bloqueo_activo(p_id uuid, p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1
    from public.private_collab_miembros m
    join public.user_blocks b
      on (b.blocker = m.user_id and b.blocked = p_uid)
      or (b.blocker = p_uid and b.blocked = m.user_id)
    where m.collab_id = p_id
      and m.estado = 'active'
      and m.user_id <> p_uid
  )
$function$;

revoke all on function public.pc_bloqueo_activo(uuid, uuid) from public, anon, authenticated;

create or replace function public.pc_soy(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1 from public.private_collabs c
    where c.id = p_id
      and (
        c.owner_id = auth.uid()
        or (
          c.status = 'active'
          and not public.pc_bloqueo_activo(p_id, auth.uid())
          and exists (
            select 1 from public.private_collab_miembros m
            where m.collab_id = c.id
              and m.user_id = auth.uid()
              and m.estado = 'active'
          )
        )
      )
  )
$function$;

create or replace function public.pc_notify(p_to uuid, p_kind text, p_from uuid, p_collab uuid, p_title text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare me record;
begin
  if p_to is null or p_from is null or p_to = p_from then return; end if;
  if public.pc_bloqueado_entre(p_to, p_from) then return; end if;
  if p_kind in ('pc_invite','pc_call','ll_call') and p_collab is not null and exists (
    select 1 from public.notices where user_id = p_to and kind = p_kind and from_user = p_from and ref_id = p_collab
  ) then return; end if;
  select name, handle into me from public.profiles where user_id = p_from;
  insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
  values (p_to, p_kind, p_from, left(me.name, 60), left(me.handle, 30),
          left(coalesce(p_title, ''), 120), p_collab);
end;
$function$;

create or replace function public.pc_agree(p_id uuid)
returns timestamp with time zone
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); m record; c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  select * into m from public.private_collab_miembros where collab_id = p_id and user_id = me and letra <> 'o' and estado in ('pending','active');
  if m.id is null then raise exception 'pc_not_guest'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
  if m.acuerdo_at is null then
    update public.private_collab_miembros set acuerdo_at = now(), acuerdo_version = 3 where id = m.id returning acuerdo_at into m.acuerdo_at;
  end if;
  return m.acuerdo_at;
end;
$function$;

create or replace function public.pc_can_read_track(p_path text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1 from public.private_collabs c
    where c.track_path = p_path
      and (
        c.owner_id = auth.uid()
        or (
          c.status in ('pending','active')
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

create or replace function public.pc_puede_escuchar_mezcla_uid(p_uid uuid, p_path text)
returns boolean
language sql
stable
security definer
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
          (c.status = 'active' and m.escucha_mezcla and m.acuerdo_at is not null)
          or c.owner_id = p_uid
          or exists (
            select 1 from public.private_collab_miembros g
            where g.collab_id = c.id and g.invitado_por = p_uid
              and g.estado in ('pending', 'active') and g.user_id <> c.owner_id
          )
        )
        and not public.pc_bloqueado_entre(c.owner_id, p_uid)
        and not public.pc_bloqueado_entre(c.mezcla_by, p_uid)
    )
$function$;

revoke all on function public.pc_puede_escuchar_mezcla_uid(uuid, text) from public, anon, authenticated;
grant execute on function public.pc_puede_escuchar_mezcla_uid(uuid, text) to service_role;

create or replace function public.pc_puede_escuchar_mezcla(p_path text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select auth.uid() is not null
    and public.pc_puede_escuchar_mezcla_uid(auth.uid(), p_path)
$function$;

create or replace function public.pc_llamada_dentro_de(p_id uuid)
returns table(u uuid, s text)
language sql
stable
security definer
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
    and public.pc_permiso(p_id, g.user_id) in ('comenta','escribe')
    and not public.pc_bloqueado_entre(c.owner_id, g.user_id)
$function$;

create or replace function public.pc_mezcla_estado(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  c public.private_collabs%rowtype;
  yo public.private_collab_miembros%rowtype;
  puedo boolean := false;
  invitante boolean := false;
begin
  if auth.uid() is null then
    raise exception 'pc_mezcla_no';
  end if;
  select * into c from public.private_collabs where id = p_id and status in ('pending', 'active');
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  select * into yo from public.private_collab_miembros
   where collab_id = p_id and user_id = auth.uid() and estado = 'active';
  if not found then
    raise exception 'pc_mezcla_no';
  end if;
  if auth.uid() <> c.owner_id
     and (public.pc_bloqueado_entre(c.owner_id, auth.uid())
          or public.pc_bloqueado_entre(c.mezcla_by, auth.uid())) then
    raise exception 'pc_mezcla_no';
  end if;
  puedo := c.mezcla_path is not null and public.pc_puede_escuchar_mezcla(c.mezcla_path);
  invitante := (c.owner_id = auth.uid() or exists (
    select 1 from public.private_collab_miembros m
    where m.collab_id = p_id and m.invitado_por = auth.uid()
      and m.estado in ('pending', 'active') and m.user_id <> c.owner_id
  )) and (
    c.mezcla_path is null
    or c.mezcla_by = auth.uid()
    or (c.mezcla_by is null and c.owner_id = auth.uid())
  );
  return jsonb_build_object(
    'invitante', invitante,
    'status', c.status,
    'dueno', c.owner_id = auth.uid(),
    'hay', c.mezcla_path is not null,
    'at', c.mezcla_at,
    'mia', c.mezcla_by = auth.uid(),
    'puedo', puedo,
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
      select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'escucha', m.escucha_mezcla, 'estado', m.estado) order by m.created_at)
      from public.private_collab_miembros m
      where invitante
        and m.collab_id = p_id
        and m.estado in ('pending', 'active')
        and m.user_id is not null
        and m.user_id <> c.owner_id
        and (c.owner_id = auth.uid() or c.mezcla_by = auth.uid() or m.invitado_por = auth.uid())
    ), '[]'::jsonb)
  );
end
$function$;

create or replace function public.pc_info_origen()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if jsonb_typeof(new.info) <> 'object' then
    raise exception 'pc_info_mal';
  end if;
  if nullif(old.info->>'origen', '') is not null then
    new.info := jsonb_set(new.info, '{origen}', old.info->'origen', true);
  elsif auth.uid() is not null and auth.uid() <> old.owner_id then
    new.info := new.info - 'origen';
  end if;
  return new;
end;
$function$;

revoke all on function public.pc_info_origen() from public, anon, authenticated;

drop trigger if exists pc_info_origen on public.private_collabs;
create trigger pc_info_origen
before update of info on public.private_collabs
for each row execute function public.pc_info_origen();

alter table public.private_collabs
  add constraint private_collabs_lyrics_tipo_check
    check (jsonb_typeof(lyrics) = 'array'),
  add constraint private_collabs_info_tipo_check
    check (jsonb_typeof(info) = 'object'),
  add constraint private_collabs_track_path_check
    check (track_path is null or track_path ~ '^[0-9a-f-]{36}/pc-[A-Za-z0-9._-]+$'),
  add constraint private_collabs_mezcla_path_check
    check (mezcla_path is null or mezcla_path ~ '^[0-9a-f-]{36}/pc-mezcla-[0-9a-f-]{36}-[0-9]+\.mp3$'),
  add constraint private_collabs_mezcla_size_check
    check (mezcla_size is null or (mezcla_size > 0 and mezcla_size <= 52428800));

alter table public.private_collab_ocultas
  add constraint private_collab_ocultas_pos_check
    check (pos >= -10000 and pos <= 10000);

alter table public.collabs
  add constraint collabs_audio_propio_check
    check (audio_path is null or audio_path ~ ('^' || user_id::text || '/[A-Za-z0-9._-]+$')),
  add constraint collabs_voice_propio_check
    check (voice_path is null or voice_path ~ ('^' || user_id::text || '/[A-Za-z0-9._-]+$'));

drop policy if exists collab_files_sign on storage.objects;
create policy collab_files_sign on storage.objects
for select to anon, authenticated
using (
  bucket_id = 'collab'
  and (
    exists (
      select 1
      from public.collabs c
      join public.profiles p on p.user_id = c.user_id
      where (c.audio_path = objects.name or c.voice_path = objects.name)
        and c.expires_at > now()
        and p.is_public
        and not public.pc_bloqueado_entre(c.user_id, auth.uid())
    )
    or exists (
      select 1
      from public.collab_joins j
      join public.collabs c on c.id = j.collab_id
      where (c.audio_path = objects.name or c.voice_path = objects.name)
        and j.user_id = auth.uid()
        and c.expires_at > now()
        and not public.pc_bloqueado_entre(c.user_id, auth.uid())
    )
    or exists (
      select 1 from public.challenges ch
      where ch.beat_path = objects.name
        and ch.ends_at > now()
        and not public.pc_bloqueado_entre(ch.created_by, auth.uid())
    )
  )
);
