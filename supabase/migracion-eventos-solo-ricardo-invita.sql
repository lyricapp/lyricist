-- Lyricist · Eventos: solo Ricardo invita.
-- NO APLICAR hasta que Ricardo diga «publica» para esta rama.
-- El invitado/gestor no puede invitar a nadie ni autorizar
-- estadísticas, y no cambia el organizador. Si Ricardo cancela la
-- invitación, se elimina al invitado: acceso de gestor y de
-- estadísticas y sus avisos de campana, vistos o no. El evento
-- no se borra. El push de cancelación reemplaza al de invitación.

create or replace function public.es_ricardo() returns boolean
language sql stable security definer set search_path to '' as $$
  select (select auth.uid()) = '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid;
$$;

create or replace function public.eventos_guardia() returns trigger
language plpgsql security definer set search_path to '' as $$
declare v jsonb; cliente boolean := coalesce((select auth.role()),'') in ('anon','authenticated');
begin
  if new.dia is null or new.hora is null or new.tz is null then
    new.empieza_at := null; new.termina_at := null;  -- borrador aún sin fecha
  else
    new.empieza_at := (new.dia + new.hora) at time zone new.tz;   -- una zona inexistente da error
    new.termina_at := new.empieza_at + make_interval(hours => new.duracion_h);
  end if;
  new.updated_at := now();
  new.pago_url := nullif(btrim(new.pago_url),'');

  if jsonb_typeof(new.artistas) <> 'array' then raise exception 'artistas_mal'; end if;
  if jsonb_array_length(new.artistas) > 12 then raise exception 'artistas_mal'; end if;
  for v in select * from jsonb_array_elements(new.artistas) loop
    if jsonb_typeof(v) <> 'object' or (v - 'n' - 'u') <> '{}'::jsonb
       or jsonb_typeof(v->'n') is distinct from 'string'
       or char_length(btrim(v->>'n')) not between 1 and 60
       or (v ? 'u' and coalesce(v->>'u','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') then
      raise exception 'artistas_mal';
    end if;
  end loop;

  if new.estado = 'publicado' and new.termina_at is not null and new.termina_at <= now()
     and (tg_op = 'INSERT' or old.estado <> 'publicado') then
    raise exception 'evento_pasado';
  end if;
  if not cliente then return new; end if;

  new.updated_by := (select auth.uid());
  if tg_op = 'INSERT' then new.created_by := (select auth.uid()); return new; end if;
  new.id := old.id; new.created_by := old.created_by; new.created_at := old.created_at;
  if not public.es_ricardo() and new.organizador is distinct from old.organizador then
    raise exception 'campo_bloqueado'; end if;
  if public.es_fundador() then return new; end if;

  -- Gestor: prepara el borrador y lo envía a revisión. Solo el fundador publica.
  if old.estado = 'cancelado' then raise exception 'evento_cerrado'; end if;
  if new.estado <> old.estado and (old.estado, new.estado) not in
     (('borrador','revision'),('revision','borrador'),('publicado','cancelado')) then
    raise exception 'estado_no_permitido';
  end if;
  -- Lo que se revisa es lo que se publica: en revisión no se cambia nada más.
  if old.estado = 'revision' and
     (to_jsonb(new) - 'estado' - 'updated_at' - 'updated_by')
     is distinct from (to_jsonb(old) - 'estado' - 'updated_at' - 'updated_by') then
    raise exception 'en_revision';
  end if;
  -- Publicado: el gestor solo puede corregir texto y horario, nunca el cobro ni el cartel.
  if old.estado = 'publicado' and
     (to_jsonb(new) - array['estado','descripcion','direccion','sala','dia','hora','apertura','duracion_h','empieza_at','termina_at','updated_at','updated_by'])
     is distinct from
     (to_jsonb(old) - array['estado','descripcion','direccion','sala','dia','hora','apertura','duracion_h','empieza_at','termina_at','updated_at','updated_by']) then
    raise exception 'campo_bloqueado';
  end if;
  return new;
end $$;

create or replace function public.asignar_gestor_evento(p_evento uuid, p_handle text) returns boolean
language plpgsql security definer set search_path to '' as $$
declare v_user uuid; v_titulo text; v_me record; v_new boolean;
begin
  if not public.es_ricardo() then raise exception 'no_permitido' using errcode = '42501'; end if;
  select titulo into v_titulo from public.eventos where id = p_evento;
  if not found then raise exception 'evento_no_existe'; end if;
  select user_id into v_user from public.profiles where handle = lower(ltrim(btrim(p_handle),'@'));
  if v_user is null then raise exception 'usuario_no_existe'; end if;
  if (select count(*) from public.evento_gestores where evento_id = p_evento and user_id <> v_user) >= 5 then
    raise exception 'demasiados_gestores'; end if;
  insert into public.evento_gestores (evento_id, user_id) values (p_evento, v_user)
    on conflict do nothing returning true into v_new;
  if coalesce(v_new,false) and v_user <> (select auth.uid())
     and not public.is_blocked_pair(v_user,(select auth.uid())) then
    select name, handle into v_me from public.profiles where user_id = (select auth.uid());
    insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
    values (v_user, 'ev_invite', (select auth.uid()), left(v_me.name,60), left(v_me.handle,30),
            left(coalesce(v_titulo,''),120), p_evento);
  end if;
  return coalesce(v_new,false);
end $$;

create or replace function public.quitar_gestor_evento(p_evento uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.es_ricardo() then raise exception 'no_permitido' using errcode = '42501'; end if;
  -- Cancelar la invitación elimina al invitado: acceso de gestor y de
  -- estadísticas y sus avisos, vistos o no. El evento no se borra.
  delete from public.evento_gestores where evento_id = p_evento and user_id = p_user;
  delete from public.evento_stats_acceso where evento_id = p_evento and user_id = p_user;
  delete from public.notices where user_id = p_user and kind in ('ev_invite','ev_stats') and ref_id = p_evento;
end $$;

create or replace function public.gestores_evento(p_evento uuid) returns table (user_id uuid, handle text, name text)
language sql stable security definer set search_path to '' as $$
  select g.user_id, p.handle, p.name from public.evento_gestores g
  left join public.profiles p on p.user_id = g.user_id
  where g.evento_id = p_evento and public.es_ricardo()
  order by g.created_at;
$$;

create or replace function public.asignar_stats_evento(p_evento uuid, p_handle text) returns boolean
language plpgsql security definer set search_path to '' as $$
declare v_user uuid; v_titulo text; v_me record; v_new boolean;
begin
  if not public.es_ricardo() then raise exception 'no_permitido' using errcode = '42501'; end if;
  select titulo into v_titulo from public.eventos where id = p_evento;
  if not found then raise exception 'evento_no_existe'; end if;
  select user_id into v_user from public.profiles where handle = lower(ltrim(btrim(p_handle),'@'));
  if v_user is null then raise exception 'usuario_no_existe'; end if;
  insert into public.evento_stats_acceso (evento_id, user_id) values (p_evento, v_user)
    on conflict do nothing returning true into v_new;
  if coalesce(v_new,false) and v_user <> (select auth.uid())
     and not public.is_blocked_pair(v_user,(select auth.uid())) then
    select name, handle into v_me from public.profiles where user_id = (select auth.uid());
    insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
    values (v_user, 'ev_stats', (select auth.uid()), left(v_me.name,60), left(v_me.handle,30),
            left(coalesce(v_titulo,''),120), p_evento);
  end if;
  return coalesce(v_new,false);
end $$;

create or replace function public.quitar_stats_evento(p_evento uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.es_ricardo() then raise exception 'no_permitido' using errcode = '42501'; end if;
  delete from public.evento_stats_acceso where evento_id = p_evento and user_id = p_user;
  delete from public.notices where user_id = p_user and kind = 'ev_stats' and ref_id = p_evento;
end $$;

create or replace function public.stats_acceso_evento(p_evento uuid)
returns table (user_id uuid, handle text, name text)
language sql stable security definer set search_path to '' as $$
  select a.user_id, p.handle, p.name from public.evento_stats_acceso a
  left join public.profiles p on p.user_id = a.user_id
  where a.evento_id = p_evento and public.es_ricardo()
  order by a.created_at;
$$;


-- Sin escritura directa en accesos: solo las funciones de Ricardo.
revoke insert, update, delete on public.evento_gestores, public.evento_stats_acceso
  from public, anon, authenticated;
revoke all on function public.es_ricardo() from public, anon, authenticated;
grant execute on function public.es_ricardo() to authenticated;
