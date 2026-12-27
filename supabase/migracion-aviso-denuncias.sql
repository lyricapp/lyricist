-- Cada denuncia avisa a la cuenta fundadora en su campana.
-- La denuncia se guarda siempre, aunque el aviso falle o se omita.
-- Quien denuncia no figura en el aviso: solo se ve al abrir la denuncia.
begin;
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline',
  'pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report']));

create function public.avisar_denuncia() returns trigger
language plpgsql security definer set search_path='' as $$
declare jefe constant uuid := '3bc4c63b-08a4-4867-b89d-1e4f5282556e'; quien record; tit text;
begin
  -- Sin avalanchas: una misma cuenta genera un aviso por persona y canción
  -- al día, y diez en total. Las demás denuncias quedan guardadas.
  if exists (select 1 from public.reports r where r.id <> new.id and r.reporter = new.reporter
      and r.target_user is not distinct from new.target_user and r.song_id is not distinct from new.song_id
      and r.created_at > now() - interval '1 day')
    or (select count(*) from public.reports r where r.reporter = new.reporter and r.created_at > now() - interval '1 day') > 10
  then return new; end if;
  select name, handle into quien from public.profiles where user_id = new.target_user;
  select title into tit from public.public_songs where user_id = new.target_user and song_id = new.song_id;
  insert into public.notices (user_id, kind, from_name, from_handle, ref, ref_id)
    values (jefe, 'report', left(quien.name,60), left(quien.handle,30), left(coalesce(tit,''),120), new.id);
  return new;
exception when others then
  raise warning 'avisar_denuncia: %', sqlerrm;
  return new;
end $$;
revoke all on function public.avisar_denuncia() from public, anon, authenticated;
create trigger reports_aviso after insert on public.reports for each row execute function public.avisar_denuncia();

-- Lee una denuncia entera. Solo la cuenta fundadora.
create function public.leer_denuncia(p_id uuid)
returns table (motivo text, cancion text, titulo text, persona uuid, denuncia_nombre text, denuncia_handle text, audio_retirado boolean)
language plpgsql stable security definer set search_path='' as $$
begin
  if (select auth.uid()) is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido'; end if;
  return query select r.reason, r.song_id, s.title, r.target_user, p.name, p.handle, a.hidden
    from public.reports r
    left join public.public_songs s on s.user_id = r.target_user and s.song_id = r.song_id
    left join public.profiles p on p.user_id = r.reporter
    left join public.song_audio a on a.user_id = r.target_user and a.song_id = r.song_id
    where r.id = p_id;
end $$;
revoke all on function public.leer_denuncia(uuid) from public, anon;
grant execute on function public.leer_denuncia(uuid) to authenticated;
commit;
notify pgrst,'reload schema';
