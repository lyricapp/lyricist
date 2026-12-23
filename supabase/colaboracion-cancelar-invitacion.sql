-- Cancelar una invitación la cierra también para el invitado:
-- retira su aviso de invitación y deja la pista y el acuerdo sin acceso.
create or replace function public.pc_end(p_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; other uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found then raise exception 'pc_not_found'; end if;
  if me <> c.owner_id and me is distinct from c.guest_id then raise exception 'pc_not_party'; end if;
  if c.status not in ('pending','active') then raise exception 'pc_not_active'; end if;
  if c.status = 'pending' and me = c.guest_id then
    update public.private_collabs
       set status = 'declined', track_path = null, track_name = null,
           track_mime = null, track_size = null, track_by = null,
           agreement_at = null
     where id = p_id;
    delete from public.notices where ref_id = p_id and kind = 'pc_invite';
    perform public.pc_notify(c.owner_id, 'pc_decline', me, p_id, c.title);
    return 'declined';
  end if;
  update public.private_collabs
     set status = 'ended', publish_requested_by = null,
         track_path = null, track_name = null, track_mime = null,
         track_size = null, track_by = null, agreement_at = null
   where id = p_id;
  delete from public.notices where ref_id = p_id and kind = 'pc_invite';
  other := case when me = c.owner_id then c.guest_id else c.owner_id end;
  perform public.pc_notify(other, 'pc_ended', me, p_id, c.title);
  return 'ended';
end;
$function$;
revoke execute on function public.pc_end(uuid) from public, anon;
grant execute on function public.pc_end(uuid) to authenticated;
