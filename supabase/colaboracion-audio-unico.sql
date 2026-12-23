-- Audio único en la colaboración privada: el audio nuevo sustituye al
-- anterior. Puede subirlo el dueño (pendiente o activa) o el invitado
-- (solo activa). Devuelve la ruta anterior para borrarla de R2 solo
-- después de que la nueva haya quedado registrada.
create or replace function public.pc_set_track(p_id uuid, p_path text, p_name text, p_mime text, p_size bigint)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; prev text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if me = c.guest_id and c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if public.is_blocked_pair(c.owner_id, c.guest_id) then raise exception 'pc_blocked'; end if;
  if p_path is null or p_path !~ ('^' || me::text || '/pc-[A-Za-z0-9._-]+$') then
    raise exception 'pc_bad_track';
  end if;
  if p_size is not null and (p_size <= 0 or p_size > 52428800) then
    raise exception 'pc_too_big';
  end if;
  prev := c.track_path;
  update public.private_collabs
     set track_path = p_path,
         track_name = left(coalesce(p_name, ''), 160),
         track_mime = left(coalesce(p_mime, ''), 80),
         track_size = p_size,
         track_by = me,
         agreement_at = case when me = c.owner_id and prev is distinct from p_path then null else agreement_at end,
         agreement_version = case when me = c.owner_id and prev is distinct from p_path then null else agreement_version end
   where id = p_id;
  return prev;
end;
$function$;
revoke execute on function public.pc_set_track(uuid, text, text, text, bigint) from public, anon;
grant execute on function public.pc_set_track(uuid, text, text, text, bigint) to authenticated;

-- Retirar el audio: cualquiera de los dos, con la colaboración abierta.
create or replace function public.pc_clear_track(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; prev text;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  prev := c.track_path;
  update public.private_collabs
     set track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null
   where id = p_id;
  return prev;
end;
$function$;
revoke execute on function public.pc_clear_track(uuid) from public, anon;
grant execute on function public.pc_clear_track(uuid) to authenticated;
