-- Vuelve a dejarlo como antes de migracion-colabs-ideas.sql. BORRA las propuestas, los votos y los encargos que haya.
begin;
drop trigger if exists pc_ideas_fuera on public.private_collab_miembros;
drop function if exists public.pc_ideas_fuera(), public.pc_proponer(uuid, text, integer, text, text, boolean), public.pc_idea_votar(uuid, boolean),
  public.pc_idea_decidir(uuid, boolean), public.pc_idea_quitar(uuid), public.pc_encargar(uuid, text, text), public.pc_encargo_hecho(uuid, boolean),
  public.pc_encargo_quitar(uuid), public.pc_idea_mira(uuid), public.pc_idea_pone(uuid), public.pc_avisa1(uuid, uuid, text, uuid, text),
  public.pc_decide(uuid, text), public.pc_donde(text, text, integer), public.pc_largo(text), public.pc_limpio(text);
drop table if exists public.private_collab_votos, public.private_collab_ideas, public.private_collab_encargos;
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
delete from public.notices where kind in ('pc_idea','pc_idea_ok','pc_idea_no','pc_voto','pc_voto_si','pc_voto_no','pc_task','pc_task_ok');
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev',
  'ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no',
  'venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin','eco_new']));
commit;
