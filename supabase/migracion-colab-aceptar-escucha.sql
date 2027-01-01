begin;

create or replace function public.pc_respond(p_id uuid, p_accept boolean)
returns text
language plpgsql
security definer
set search_path to ''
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
    if not public.pc_is_artist(c.owner_id) then raise exception 'pc_listener'; end if;
    if coalesce((select auth.role()), '') in ('anon','authenticated') and not public.mi_perfil_publico() then raise exception 'pc_need_public'; end if;
    if public.pc_bloqueo(p_id, me) then raise exception 'pc_blocked'; end if;
    update public.private_collab_miembros
       set estado = 'active',
           escucha_mezcla = case when c.mezcla_path is not null then true else escucha_mezcla end
     where id = m.id;
    if public.pc_autor(p_id, m.letra) then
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

revoke execute on function public.pc_respond(uuid, boolean) from public, anon;
grant execute on function public.pc_respond(uuid, boolean) to authenticated;

notify pgrst, 'reload schema';
commit;
