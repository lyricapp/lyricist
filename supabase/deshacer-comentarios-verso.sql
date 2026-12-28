-- Vuelve a dejarlo como antes de migracion-comentarios-verso.sql. BORRA los comentarios y las notas de voz.
begin;
drop function if exists public.pc_comentar(uuid, text, integer, text, text, uuid, text, numeric, text);
drop function if exists public.pc_com_resolver(uuid, boolean);
drop function if exists public.pc_com_borrar(uuid);
drop function if exists public.pc_puede_voz(uuid);
drop table if exists public.private_collab_voces;
drop table if exists public.private_collab_comentarios;
create or replace function public.pc_touch() returns trigger language plpgsql security definer set search_path to '' as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;
alter table public.private_collabs drop column if exists comentarios_at;
delete from public.notices where kind = 'pc_comment';
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev',
  'ad_ok','ad_no']));
commit;
