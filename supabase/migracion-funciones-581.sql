create or replace function public.puede_leer_r2(p_uid uuid, p_area text, p_path text)
returns boolean
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  base text := case when p_path like '%.play.mp3' then left(p_path, -9) else p_path end;
  archivo text := split_part(base, '/', 2);
  dueno uuid;
  n_prof integer;
  n_song integer;
  prof_user uuid;
  prof_ok boolean;
  song_user uuid;
begin
  if p_area = 'foto' then
    if base !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$' then return false; end if;
    if p_uid is not null and p_uid::text = split_part(base, '/', 1) then return true; end if;
    select count(*), min(user_id::text)::uuid,
      bool_or(is_public and account_type <> 'listener')
      into n_prof, prof_user, prof_ok
      from public.profiles where photo_path = 'foto/' || base;
    select count(*), min(user_id::text)::uuid into n_song, song_user
      from public.public_songs where cover_path = 'foto/' || base;
    if n_prof > 1 or n_song > 1 then return false; end if;
    if n_prof = 1 and prof_ok then
      dueno := prof_user;
    elsif n_song = 1 and exists (
      select 1 from public.profiles p
      where p.user_id = song_user and p.is_public and p.account_type <> 'listener'
    ) then
      dueno := song_user;
    end if;
    if dueno is null then return false; end if;
    return p_uid is null or not exists (
      select 1 from public.user_blocks b
      where (b.blocker = dueno and b.blocked = p_uid)
         or (b.blocker = p_uid and b.blocked = dueno)
    );
  end if;

  if p_area = 'library' then
    if p_uid is null then return false; end if;
    if archivo like 'pc-mezcla-%' then
      return public.pc_puede_escuchar_mezcla_uid(p_uid, base);
    end if;
    if archivo like 'pc-prop-%' then
      return public.pc_puede_propuesta_uid(p_uid, base);
    end if;
    if exists (select 1 from public.private_collabs c where c.track_path = base) then
      return exists (
        select 1 from public.private_collabs c
        where c.track_path = base
          and c.status in ('pending', 'active')
          and (
            p_uid = c.owner_id
            or (
              not public.pc_bloqueo_activo(c.id, p_uid)
              and exists (
                select 1 from public.private_collab_miembros m
                where m.collab_id = c.id and m.user_id = p_uid
                  and m.estado in ('pending', 'active')
                  and m.acuerdo_at is not null
              )
              and not exists (
                select 1 from public.user_blocks b
                where (b.blocker = c.owner_id and b.blocked = p_uid)
                   or (b.blocker = p_uid and b.blocked = c.owner_id)
              )
              and (
                c.track_by is null
                or not exists (
                  select 1 from public.user_blocks b
                  where (b.blocker = c.track_by and b.blocked = p_uid)
                     or (b.blocker = p_uid and b.blocked = c.track_by)
                )
              )
            )
          )
      );
    end if;
    return base like p_uid::text || '/%';
  end if;

  if p_uid is not null and base like p_uid::text || '/%' then return true; end if;

  if p_area = 'venta' then
    return p_uid is not null and exists (
      select 1 from public.beat_compras c
      where c.archivo = p_path and c.comprador = p_uid and c.estado = 'entregada'
    );
  end if;

  if p_area = 'prueba' then
    if p_uid is null then return false; end if;
    if exists (
      select 1 from public.beat_compra_pasos s
      join public.beat_compras c on c.id = s.compra_id
      where s.prueba = p_path and c.productor = p_uid
    ) then return true; end if;
    return exists (
      select 1 from public.beat_compra_pasos s
      join public.beat_compras c on c.id = s.compra_id
      where s.prueba = p_path and c.estado = 'disputa'
    ) and exists (select 1 from public.app_admins a where a.user_id = p_uid);
  end if;

  if p_area = 'published' then
    if archivo like 'song-%' then
      return exists (
        select 1 from public.song_audio a
        join public.public_songs s
          on s.user_id = a.user_id and s.song_id = a.song_id
        join public.profiles p on p.user_id = a.user_id
        where a.path = base and a.hidden = false
          and p.is_public and p.account_type <> 'listener'
          and (
            p_uid is null
            or not exists (
              select 1 from public.user_blocks b
              where (b.blocker = a.user_id and b.blocked = p_uid)
                 or (b.blocker = p_uid and b.blocked = a.user_id)
            )
          )
      );
    end if;
    return exists (
      select 1 from public.beats t
      where t.path = base
        and (
          (p_uid is not null and t.user_id = p_uid)
          or (
            t.status = 'published'
            and exists (
              select 1 from public.profiles p
              where p.user_id = t.user_id and p.is_public
            )
            and (
              p_uid is null
              or not exists (
                select 1 from public.user_blocks b
                where (b.blocker = t.user_id and b.blocked = p_uid)
                   or (b.blocker = p_uid and b.blocked = t.user_id)
              )
            )
          )
        )
    );
  end if;

  if exists (
    select 1 from public.collabs c
    where (c.audio_path = base or c.voice_path = base)
      and c.expires_at > now()
      and (
        (p_uid is not null and c.user_id = p_uid)
        or (
          (
            p_uid is null
            or not exists (
              select 1 from public.user_blocks b
              where (b.blocker = c.user_id and b.blocked = p_uid)
                 or (b.blocker = p_uid and b.blocked = c.user_id)
            )
          )
          and (
            exists (
              select 1 from public.profiles p
              where p.user_id = c.user_id and p.is_public
            )
            or (
              p_uid is not null
              and exists (
                select 1 from public.collab_joins j
                where j.collab_id = c.id and j.user_id = p_uid
              )
            )
          )
        )
      )
  ) then return true; end if;

  return exists (
    select 1 from public.challenges r
    where r.beat_path = base and r.ends_at > now()
      and (
        p_uid is null
        or r.created_by is null
        or r.created_by = p_uid
        or not exists (
          select 1 from public.user_blocks b
          where (b.blocker = r.created_by and b.blocked = p_uid)
             or (b.blocker = p_uid and b.blocked = r.created_by)
        )
      )
  );
end
$function$;
revoke all on function public.puede_leer_r2(uuid, text, text) from public, anon, authenticated;
grant execute on function public.puede_leer_r2(uuid, text, text) to service_role;

create or replace function public.verif_preparar_mio(p_enlace uuid)
returns table (plataforma text, clave text, url text, codigo text)
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  return query select * from public.verif_preparar(auth.uid(), p_enlace);
end
$function$;
revoke all on function public.verif_preparar_mio(uuid) from public, anon, service_role;
grant execute on function public.verif_preparar_mio(uuid) to authenticated;

create or replace function public.verif_confirmar_mio(p_enlace uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  perform public.verif_confirmar(auth.uid(), p_enlace);
end
$function$;
revoke all on function public.verif_confirmar_mio(uuid) from public, anon, service_role;
grant execute on function public.verif_confirmar_mio(uuid) to authenticated;

create or replace function public.fechas_preparar_mio(p_song text, p_urls text[])
returns table (plataforma text, clave text)
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  return query select * from public.fechas_preparar(auth.uid(), p_song, p_urls);
end
$function$;
revoke all on function public.fechas_preparar_mio(text, text[]) from public, anon, service_role;
grant execute on function public.fechas_preparar_mio(text, text[]) to authenticated;

create or replace function public.fechas_guardar_mio(
  p_song text, p_plataforma text, p_clave text,
  p_publicada timestamptz, p_solo_dia boolean
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  perform public.fechas_guardar(
    auth.uid(), p_song, p_plataforma, p_clave, p_publicada, p_solo_dia);
end
$function$;
revoke all on function public.fechas_guardar_mio(text, text, text, timestamptz, boolean)
  from public, anon, service_role;
grant execute on function public.fechas_guardar_mio(text, text, text, timestamptz, boolean)
  to authenticated;

select vault.create_secret(
  encode(extensions.gen_random_bytes(32), 'hex'),
  'r2_mantenimiento_clave',
  'cola de borrados y cors de r2'
)
where not exists (
  select 1 from vault.secrets where name = 'r2_mantenimiento_clave'
);

create or replace function public.r2_mantenimiento_ok(p_clave text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select p_clave is not null
    and p_clave ~ '^[0-9a-f]{64}$'
    and exists (
      select 1 from vault.decrypted_secrets v
      where v.name = 'r2_mantenimiento_clave'
        and v.decrypted_secret = p_clave
    );
$function$;
revoke all on function public.r2_mantenimiento_ok(text) from public, anon, authenticated;
grant execute on function public.r2_mantenimiento_ok(text) to service_role;

create or replace function public.cola_borrados_lanzar()
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare
  k text;
  n integer := 0;
begin
  select v.decrypted_secret into k
    from vault.decrypted_secrets v where v.name = 'r2_mantenimiento_clave';
  if k is null then return 0; end if;
  if exists (
    select 1 from public.private_collab_borrados b
    where b.intentos < 10 and b.next_at <= now()
      and (b.claim_token is null or b.claimed_at is null
           or b.claimed_at < now() - interval '15 minutes')
  ) then
    perform net.http_post(
      url := 'https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/beats-r2',
      body := '{"action":"pc-borrar-cola"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'x-mantenimiento', k),
      timeout_milliseconds := 55000);
    n := n + 1;
  end if;
  if exists (
    select 1 from public.img_borrados b
    where b.estado = 'pendiente'
       or (b.estado = 'reclamado' and b.updated_at < now() - interval '30 minutes')
  ) then
    perform net.http_post(
      url := 'https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/beats-r2',
      body := '{"action":"img-borrar-cola"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'x-mantenimiento', k),
      timeout_milliseconds := 55000);
    n := n + 1;
  end if;
  return n;
end
$function$;
revoke all on function public.cola_borrados_lanzar() from public, anon, authenticated, service_role;

select cron.unschedule(jobid) from cron.job where jobname = 'cola-borrados-r2';
select cron.schedule(
  'cola-borrados-r2', '*/30 * * * *',
  'select public.cola_borrados_lanzar()'
);

do $do$
declare r record;
begin
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm', 'f')
  loop
    execute format(
      'revoke truncate, references, trigger, maintain on table public.%I from service_role',
      r.relname);
  end loop;
end
$do$;

alter default privileges for role postgres in schema public
  revoke truncate, references, trigger, maintain on tables from service_role;

grant select (user_id) on public.app_admins to service_role;
grant select (id, created_by, titulo) on public.eventos to service_role;
grant select (evento_id, user_id) on public.evento_gestores to service_role;
grant select (evento_id, user_id) on public.evento_stats_acceso to service_role;
grant select (llamada_id, user_id, por, estado) on public.llamada_gente to service_role;
grant select (id, path, path_beat) on public.private_collab_propuestas to service_role;
grant delete on public.eventos to service_role;
grant delete on public.evento_gestores to service_role;
grant delete on public.evento_stats_acceso to service_role;
grant delete on public.private_collab_miembros to service_role;
grant delete on public.dosier to service_role;
grant select (user_id) on public.dosier to service_role;
grant delete on public.dosier_numeros to service_role;
grant select (user_id) on public.dosier_numeros to service_role;
grant delete on public.challenges to service_role;
grant delete on public.private_collabs to service_role;
grant delete on public.user_blocks to service_role;
grant delete on public.img_borrados to service_role;
grant select (path) on public.img_borrados to service_role;
grant delete on public.private_collab_borrados to service_role;
grant select (path) on public.private_collab_borrados to service_role;

revoke select, insert, update on public.banners_video from service_role;
grant select (id, created_by, titulo, boton, destino, segundos, sonido, activo,
  termina_at, created_at, updated_at, estado, motivo)
  on public.banners_video to service_role;
grant insert (id, created_by, titulo, boton, destino, segundos, bytes, sonido,
  activo, termina_at, updated_at, estado)
  on public.banners_video to service_role;
grant update (titulo, boton, destino, activo, termina_at, updated_at, estado, motivo)
  on public.banners_video to service_role;

revoke select, insert, update on public.eco_cache from service_role;
grant select (clave, datos, at) on public.eco_cache to service_role;
grant insert (clave, datos, at) on public.eco_cache to service_role;
grant update (clave, datos, at) on public.eco_cache to service_role;

revoke select, insert, update on public.push_sends from service_role;
grant select (id, sender, recipient, kind, ref_id, created_at)
  on public.push_sends to service_role;
grant insert (sender, recipient, kind, ref_id) on public.push_sends to service_role;

revoke select, insert, update on public.push_subscriptions from service_role;
grant select (id, user_id, endpoint, p256dh, auth)
  on public.push_subscriptions to service_role;

revoke select, insert, update on public.r2_uploads from service_role;
grant select (key, user_id, bytes, created_at, estado, logica, expira_at, lote,
  tipo, rol, orden, content_type, collab_id)
  on public.r2_uploads to service_role;
grant insert (key, user_id, bytes, estado, logica, tipo, expira_at, lote)
  on public.r2_uploads to service_role;
grant update (key, user_id, bytes, estado, logica, tipo, expira_at, lote)
  on public.r2_uploads to service_role;

revoke select, insert, update on public.private_collabs from service_role;
grant select (id, owner_id, guest_id, status, track_path, track_by,
  mezcla_path, mezcla_by)
  on public.private_collabs to service_role;
grant update (track_path, track_name, track_mime, track_size, track_by)
  on public.private_collabs to service_role;

revoke select, insert, update on public.private_collab_miembros from service_role;
grant select (collab_id, user_id, estado, invitado_por, acuerdo_at, permiso)
  on public.private_collab_miembros to service_role;

revoke select, insert, update on public.profiles from service_role;
grant select (user_id, handle, name, links, trophies, is_public, account_type, photo_path)
  on public.profiles to service_role;

revoke select, insert, update on public.public_songs from service_role;
grant select (user_id, song_id, title, dedicated_to, cover_path)
  on public.public_songs to service_role;

revoke select, insert, update on public.beats from service_role;
grant select (id, user_id, title, path, status) on public.beats to service_role;

revoke select, insert, update on public.notices from service_role;
grant select (id, user_id, kind, from_user, from_handle, ref, ref_id, created_at)
  on public.notices to service_role;

revoke select, insert, update on public.user_data from service_role;
grant select (user_id, data) on public.user_data to service_role;

revoke select, insert, update on public.follows from service_role;
grant select (follower, followee) on public.follows to service_role;

revoke select, insert, update, delete on public.user_blocks from service_role;
grant select (blocker, blocked) on public.user_blocks to service_role;
grant delete on public.user_blocks to service_role;

revoke select, insert, update, delete on public.song_audio from service_role;
grant select (user_id, song_id, path, hidden) on public.song_audio to service_role;

revoke select, insert, update on public.collabs from service_role;
grant select (id, user_id, audio_path, voice_path, expires_at)
  on public.collabs to service_role;

revoke select, insert, update on public.challenges from service_role;
grant select (id, created_by, title, beat_path, ends_at)
  on public.challenges to service_role;

revoke select, insert, update on public.collab_joins from service_role;
grant select (collab_id, user_id) on public.collab_joins to service_role;

revoke select, insert, update, delete on public.beat_compras from service_role;
grant select (id, archivo, comprador, productor, estado, titulo)
  on public.beat_compras to service_role;

revoke select, insert, update, delete on public.beat_compra_pasos from service_role;
grant select (id, prueba, compra_id) on public.beat_compra_pasos to service_role;

revoke select, insert, update, delete on public.beat_tienda from service_role;
grant select (beat_id, archivo) on public.beat_tienda to service_role;

revoke select, insert, update, delete on public.beat_huellas from service_role;
grant select (path, etag, play) on public.beat_huellas to service_role;

revoke select, insert, update, delete on public.r2_lotes from service_role;
grant select (lote, user_id, estado, collab_id, pista_por)
  on public.r2_lotes to service_role;

revoke select, insert, update, delete on public.img_borrados from service_role;
grant select (path) on public.img_borrados to service_role;
grant delete on public.img_borrados to service_role;

revoke select, insert, update, delete on public.private_collab_borrados from service_role;
grant select (path) on public.private_collab_borrados to service_role;
grant delete on public.private_collab_borrados to service_role;

revoke select, insert, update, delete on public.account_roles from service_role;
revoke select, insert, update, delete on public.profile_private from service_role;
revoke select, insert, update, delete on public.song_karaoke from service_role;
revoke select, insert, update, delete on public.private_collab_ocultas from service_role;
revoke select, insert, update, delete on public.private_collab_partes from service_role;
revoke insert, update on public.beat_uses from service_role;

revoke select, insert, update on public.duels from service_role;
grant select (id, title, challenger, opponent, status) on public.duels to service_role;
revoke select, insert, update on public.chains from service_role;
grant select (id, title, user_id) on public.chains to service_role;
revoke select, insert, update on public.chain_verses from service_role;
grant select (chain_id, user_id) on public.chain_verses to service_role;
revoke select, insert, update on public.opinion_requests from service_role;
grant select (id, section, song_title, user_id, mentor_id)
  on public.opinion_requests to service_role;
revoke select, insert, update on public.opinion_notes from service_role;
grant select (request_id, user_id) on public.opinion_notes to service_role;
revoke select, insert, update on public.collection_items from service_role;
grant select (song_user, song_id, coll_owner) on public.collection_items to service_role;
revoke select, insert, update on public.reactions from service_role;
grant select (user_id, target_user, song_id) on public.reactions to service_role;
revoke select, insert, update, delete on public.eco_avisos from service_role;
grant select (id, titulo, user_id) on public.eco_avisos to service_role;
revoke select, insert, update on public.reports from service_role;
grant select (id, reporter, target_user) on public.reports to service_role;
revoke select on public.beat_uses from service_role;
grant select (beat_id, user_id) on public.beat_uses to service_role;
revoke select, insert, update on public.collections from service_role;
grant select (user_id) on public.collections to service_role;
revoke select, insert, update on public.songs from service_role;
grant select (user_id) on public.songs to service_role;
revoke select, insert, update on public.entitlements from service_role;
grant select (user_id) on public.entitlements to service_role;
revoke select, insert, update on public.word_bars from service_role;
grant select (user_id) on public.word_bars to service_role;
revoke select, insert, update on public.feedback from service_role;
grant select (user_id) on public.feedback to service_role;
revoke select, insert, update on public.challenge_entries from service_role;
grant select (user_id) on public.challenge_entries to service_role;
revoke select, insert, update on public.challenge_trophies from service_role;
grant select (user_id) on public.challenge_trophies to service_role;
revoke select, insert, update on public.duel_bars from service_role;
grant select (duel_id, user_id) on public.duel_bars to service_role;
revoke select, insert, update on public.duel_votes from service_role;
grant select (duel_id, voter) on public.duel_votes to service_role;
revoke select, insert, update, delete on public.eco_toques from service_role;
revoke select, insert, update, delete on public.llegadas from service_role;
revoke select, insert, update, delete on public.uso_r2 from service_role;
