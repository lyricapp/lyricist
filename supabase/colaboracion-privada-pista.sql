-- Colaboración privada: pista asociada + acuerdo verificable (2026-12-23)
-- Aditiva. La pista vive en el bucket privado «audios», en la carpeta del
-- dueño. Solo el dueño y el artista invitado (pendiente o activo, sin
-- bloqueo y con el acuerdo marcado y registrado) pueden leerla. Un
-- tercero no puede: ni la fila ni el objeto le son visibles. Sin URL
-- firmada compartible: el cliente descarga el blob con su sesión.
begin;

alter table public.private_collabs
  add column if not exists track_path text,
  add column if not exists track_name text check (track_name is null or char_length(track_name) <= 160),
  add column if not exists track_mime text check (track_mime is null or char_length(track_mime) <= 80),
  add column if not exists track_size bigint check (track_size is null or (track_size > 0 and track_size <= 52428800)),
  add column if not exists track_by uuid references auth.users(id) on delete set null,
  add column if not exists agreement_at timestamptz,
  add column if not exists agreement_version int check (agreement_version is null or agreement_version >= 1);

-- El invitado pendiente ve la invitación con su pista y su acuerdo
drop function if exists public.pc_my_invites();
create function public.pc_my_invites()
returns table (id uuid, owner_id uuid, owner_name text, owner_handle text, owner_photo text, title text, created_at timestamptz, track_path text, track_name text, track_mime text, agreement_at timestamptz)
language sql
stable security definer
set search_path to ''
as $function$
  select c.id, c.owner_id, p.name, p.handle, p.photo, c.title, c.created_at,
         c.track_path, c.track_name, c.track_mime, c.agreement_at
  from public.private_collabs c
  join public.profiles p on p.user_id = c.owner_id
  where c.guest_id = auth.uid() and c.status = 'pending'
    and not public.is_blocked_pair(c.owner_id, c.guest_id)
  order by c.created_at desc;
$function$;
revoke execute on function public.pc_my_invites() from public, anon;
grant execute on function public.pc_my_invites() to authenticated;

-- Marcar el acuerdo: solo el invitado, pendiente o activo. Queda registrado.
create or replace function public.pc_agree(p_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.guest_id is distinct from me then raise exception 'pc_not_guest'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if public.is_blocked_pair(c.owner_id, me) then raise exception 'pc_blocked'; end if;
  if c.agreement_at is null then
    update public.private_collabs
       set agreement_at = now(), agreement_version = 1
     where id = p_id
     returning agreement_at into c.agreement_at;
  end if;
  return c.agreement_at;
end;
$function$;
revoke execute on function public.pc_agree(uuid) from public, anon;
grant execute on function public.pc_agree(uuid) to authenticated;

-- Compartir la pista asociada: solo el dueño, y solo un objeto de su
-- propia carpeta en «audios». Cambiarla exige un acuerdo nuevo.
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
  if not found then raise exception 'pc_not_found'; end if;
  if c.owner_id <> me then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if p_path is null or p_path !~ ('^' || me::text || '/[A-Za-z0-9._-]+$') then
    raise exception 'pc_bad_track';
  end if;
  if p_size is not null and (p_size <= 0 or p_size > 52428800) then
    raise exception 'pc_too_big';
  end if;
  update public.private_collabs
     set track_path = p_path,
         track_name = left(coalesce(p_name, ''), 160),
         track_mime = left(coalesce(p_mime, ''), 80),
         track_size = p_size,
         track_by = me,
         agreement_at = case when track_path is distinct from p_path then null else agreement_at end,
         agreement_version = case when track_path is distinct from p_path then null else agreement_version end
   where id = p_id;
  return 'ok';
end;
$function$;
revoke execute on function public.pc_set_track(uuid, text, text, text, bigint) from public, anon;
grant execute on function public.pc_set_track(uuid, text, text, text, bigint) to authenticated;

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
  if not found then raise exception 'pc_not_found'; end if;
  if c.owner_id <> me then raise exception 'pc_not_party'; end if;
  update public.private_collabs
     set track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null
   where id = p_id;
  return 'ok';
end;
$function$;
revoke execute on function public.pc_clear_track(uuid) from public, anon;
grant execute on function public.pc_clear_track(uuid) to authenticated;

-- Aceptar con pista exige el acuerdo marcado y registrado. Sin pista se
-- mantiene el comportamiento anterior para no romper clientes antiguos.
create or replace function public.pc_respond(p_id uuid, p_accept boolean)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if c.guest_id is distinct from me then raise exception 'pc_not_guest'; end if;
  if c.status <> 'pending' then raise exception 'pc_not_pending'; end if;
  if p_accept then
    if c.track_path is not null and c.agreement_at is null then
      raise exception 'pc_agree_required';
    end if;
    if not public.pc_is_artist(me) or not public.pc_is_artist(c.owner_id) then
      raise exception 'pc_listener';
    end if;
    if public.is_blocked_pair(c.owner_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collabs set status = 'active' where id = p_id;
    perform public.pc_notify(c.owner_id, 'pc_accept', me, p_id, c.title);
    return 'active';
  else
    update public.private_collabs set status = 'declined' where id = p_id;
    perform public.pc_notify(c.owner_id, 'pc_decline', me, p_id, c.title);
    return 'declined';
  end if;
end;
$function$;

-- Lectura de la pista: dueño siempre; invitado solo pendiente/activo,
-- sin bloqueo y con el acuerdo registrado. Nadie más.
drop policy if exists audios_pc_track_select on storage.objects;
create policy audios_pc_track_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'audios'
    and archived_at is null
    and exists (
      select 1 from public.private_collabs c
      where c.track_path = storage.objects.name
        and (
          c.owner_id = (select auth.uid())
          or (
            c.guest_id = (select auth.uid())
            and c.status in ('pending','active')
            and c.agreement_at is not null
            and not public.is_blocked_pair(c.owner_id, c.guest_id)
          )
        )
    )
  );

commit;

-- Corrección de lectura: la subconsulta de la política quedaba sujeta a
-- la RLS de private_collabs (el invitado pendiente no ve su fila), así
-- que ni con acuerdo podía escuchar. La comprobación va en una función
-- security definer que solo responde sí/no para la sesión actual.
begin;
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
          c.guest_id = auth.uid()
          and c.status in ('pending','active')
          and c.agreement_at is not null
          and not public.is_blocked_pair(c.owner_id, c.guest_id)
        )
      )
  );
$function$;
revoke execute on function public.pc_can_read_track(text) from public, anon;
grant execute on function public.pc_can_read_track(text) to authenticated;
drop policy if exists audios_pc_track_select on storage.objects;
create policy audios_pc_track_select on storage.objects
  for select to authenticated
  using (bucket_id = 'audios' and archived_at is null and public.pc_can_read_track(name));
commit;
