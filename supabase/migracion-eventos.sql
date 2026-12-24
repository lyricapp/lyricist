-- Lyricist · Eventos. NO APLICAR hasta que Ricardo diga «publica».

create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  estado text not null default 'borrador' check (estado in ('borrador','revision','publicado','cancelado')),
  titulo text check (titulo is null or char_length(btrim(titulo)) between 1 and 80), -- borrador puede ir vacío
  descripcion text check (char_length(descripcion) <= 800),
  organizador text check (char_length(organizador) <= 80),
  cartel_path text check (cartel_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{8,64}\.(jpg|png|webp)$'),
  fondo_path text check (fondo_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{8,64}\.(jpg|png|webp)$'),
  pais text check (pais is null or pais ~ '^[A-Z]{2}$'),
  ciudad text check (ciudad is null or char_length(btrim(ciudad)) between 1 and 60),
  sala text check (char_length(sala) <= 80),
  direccion text check (char_length(direccion) <= 160),
  dia date,
  hora time,
  apertura time,
  duracion_h int not null default 6 check (duracion_h between 1 and 72),
  tz text,
  empieza_at timestamptz,
  termina_at timestamptz,
  precio numeric(12,2) check (precio >= 0),            -- null = sin indicar, 0 = gratis
  moneda text check (moneda ~ '^[A-Z]{3}$'),
  pago_tipo text not null default 'pendiente' check (pago_tipo in ('pendiente','gratis','enlace','qr','texto')),
  pago_url text check (char_length(pago_url) <= 500 and pago_url ~ '^https://[a-z0-9.-]+\.[a-z]{2,}(/[!-~]*)?$'),
  pago_qr_path text check (pago_qr_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{8,64}\.(png|jpg|webp)$'),
  pago_texto text check (char_length(pago_texto) <= 300),
  artistas jsonb not null default '[]'::jsonb,         -- [{"n":"Nombre","u":"uuid opcional"}]
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint eventos_precio_moneda check (precio is null or precio = 0 or moneda is not null),
  constraint eventos_listo check (
    estado in ('borrador','cancelado') or (
      titulo is not null and pais is not null and ciudad is not null
      and dia is not null and hora is not null and tz is not null
      and empieza_at is not null and termina_at is not null
      and (cartel_path is not null or fondo_path is not null) and sala is not null and case pago_tipo
        when 'gratis' then precio = 0
        when 'enlace' then pago_url is not null
        when 'qr'     then pago_qr_path is not null
        when 'texto'  then nullif(btrim(pago_texto),'') is not null
        else false end))
);
create index eventos_publico_idx on public.eventos (pais, empieza_at) where estado in ('publicado','cancelado');

create table public.evento_gestores (
  evento_id uuid not null references public.eventos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (evento_id, user_id)
);
create index evento_gestores_user_idx on public.evento_gestores (user_id);

create function public.es_fundador() returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.app_admins a where a.user_id = (select auth.uid()));
$$;

-- Solo Ricardo invita, retira invitados y autoriza estadísticas.
create function public.es_ricardo() returns boolean
language sql stable security definer set search_path to '' as $$
  select (select auth.uid()) = '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid;
$$;

create function public.gestiona_evento(p_evento uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.es_fundador() or exists (
    select 1 from public.evento_gestores g
    where g.evento_id = p_evento and g.user_id = (select auth.uid()));
$$;

create function public.eventos_guardia() returns trigger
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
create trigger eventos_guardia_trg before insert or update on public.eventos
  for each row execute function public.eventos_guardia();

-- Devuelve true solo si la asignación es nueva: entonces llega el
-- aviso de invitación a su campana (kind ev_invite). Al acceder,
-- su panel de Eventos en Ajustes se activa hasta que el evento
-- termina/se cancela o el fundador le retira (quitar_gestor_evento).
create function public.asignar_gestor_evento(p_evento uuid, p_handle text) returns boolean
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

create function public.quitar_gestor_evento(p_evento uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.es_ricardo() then raise exception 'no_permitido' using errcode = '42501'; end if;
  -- Cancelar la invitación elimina al invitado: acceso de gestor y de
  -- estadísticas y sus avisos, vistos o no. El evento no se borra.
  delete from public.evento_gestores where evento_id = p_evento and user_id = p_user;
  delete from public.evento_stats_acceso where evento_id = p_evento and user_id = p_user;
  delete from public.notices where user_id = p_user and kind in ('ev_invite','ev_stats') and ref_id = p_evento;
end $$;

create function public.gestores_evento(p_evento uuid) returns table (user_id uuid, handle text, name text)
language sql stable security definer set search_path to '' as $$
  select g.user_id, p.handle, p.name from public.evento_gestores g
  left join public.profiles p on p.user_id = g.user_id
  where g.evento_id = p_evento and public.es_ricardo()
  order by g.created_at;
$$;

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check
  check (kind = any (array['dedic','chain','opin','beat','saved','duel','mentor',
                            'pc_invite','pc_accept','pc_decline','pc_publish',
                            'pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats']));

alter table public.eventos enable row level security;
alter table public.evento_gestores enable row level security;

create policy eventos_lectura_publica on public.eventos for select to anon, authenticated
  using (estado in ('publicado','cancelado') and termina_at > now());
create policy eventos_lectura_gestion on public.eventos for select to authenticated
  using (public.gestiona_evento(id));
create policy eventos_alta_fundador on public.eventos for insert to authenticated
  with check (public.es_fundador());
create policy eventos_cambio_gestion on public.eventos for update to authenticated
  using (public.gestiona_evento(id)) with check (public.gestiona_evento(id));
create policy eventos_baja_fundador on public.eventos for delete to authenticated
  using (public.es_fundador());
create policy evento_gestores_propios on public.evento_gestores for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.eventos, public.evento_gestores from public, anon, authenticated;
grant select (id,estado,titulo,descripcion,organizador,cartel_path,fondo_path,pais,ciudad,sala,direccion,dia,hora,apertura,duracion_h,tz,
  empieza_at,termina_at,precio,moneda,pago_tipo,pago_url,pago_qr_path,pago_texto,artistas,updated_at)
  on public.eventos to anon, authenticated;
grant insert (estado,titulo,descripcion,organizador,cartel_path,fondo_path,pais,ciudad,sala,direccion,dia,hora,apertura,duracion_h,tz,
  precio,moneda,pago_tipo,pago_url,pago_qr_path,pago_texto,artistas) on public.eventos to authenticated;
grant update (estado,titulo,descripcion,organizador,cartel_path,fondo_path,pais,ciudad,sala,direccion,dia,hora,apertura,duracion_h,tz,
  precio,moneda,pago_tipo,pago_url,pago_qr_path,pago_texto,artistas) on public.eventos to authenticated;
grant delete on public.eventos to authenticated;
grant select on public.evento_gestores to authenticated;

revoke all on function public.es_fundador(), public.es_ricardo(), public.gestiona_evento(uuid), public.eventos_guardia(),
  public.asignar_gestor_evento(uuid,text), public.quitar_gestor_evento(uuid,uuid), public.gestores_evento(uuid)
  from public, anon, authenticated;
grant execute on function public.es_fundador(), public.es_ricardo(), public.gestiona_evento(uuid),
  public.asignar_gestor_evento(uuid,text), public.quitar_gestor_evento(uuid,uuid), public.gestores_evento(uuid)
  to authenticated;

-- Imágenes: cartel y QR. Lectura por dirección pública, escritura solo de quien gestiona el evento.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('eventos','eventos',true,1572864,array['image/jpeg','image/png','image/webp']);
create function public.gestiona_ruta_evento(p_name text) returns boolean
language plpgsql stable security definer set search_path to '' as $$
begin
  if p_name !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[A-Za-z0-9_-]{8,64}\.(jpg|png|webp)$' then return false; end if;
  return public.gestiona_evento(split_part(p_name,'/',1)::uuid);
end $$;
revoke all on function public.gestiona_ruta_evento(text) from public, anon, authenticated;
grant execute on function public.gestiona_ruta_evento(text) to authenticated;
create policy eventos_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'eventos' and public.gestiona_ruta_evento(name));
create policy eventos_files_select on storage.objects for select to authenticated
  using (bucket_id = 'eventos' and public.gestiona_ruta_evento(name));
create policy eventos_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'eventos' and public.gestiona_ruta_evento(name));

-- ============ Estadísticas por evento (solo fundador / autorizados) ============
-- Conteo anónimo y agregado: sin usuario, sin IP, sin GPS. El país es
-- el que la persona eligió en la app (o vacío). Sirve para optimizar
-- los siguientes eventos: tráfico, país y accesos frente a entradas.
create table public.evento_estadisticas (
  evento_id uuid not null references public.eventos(id) on delete cascade,
  dia date not null default current_date,
  tipo text not null check (tipo in ('vista','entradas')),
  pais text not null default '' check (pais = '' or pais ~ '^[A-Z]{2}$'),
  n int not null default 0 check (n >= 0),
  primary key (evento_id, dia, tipo, pais)
);
create table public.evento_stats_acceso (
  evento_id uuid not null references public.eventos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (evento_id, user_id)
);
create index evento_stats_acceso_user_idx on public.evento_stats_acceso (user_id);

create function public.ve_estadisticas_evento(p_evento uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.gestiona_evento(p_evento) or exists (
    select 1 from public.evento_stats_acceso a
    where a.evento_id = p_evento and a.user_id = (select auth.uid()));
$$;

create function public.registrar_evento_stat(p_evento uuid, p_tipo text, p_pais text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if p_tipo not in ('vista','entradas') then return; end if;
  if coalesce(p_pais,'') <> '' and p_pais !~ '^[A-Z]{2}$' then return; end if;
  if not exists (select 1 from public.eventos
      where id = p_evento and estado = 'publicado' and termina_at > now()) then return; end if;
  insert into public.evento_estadisticas (evento_id, dia, tipo, pais, n)
  values (p_evento, current_date, p_tipo, coalesce(p_pais,''), 1)
  on conflict (evento_id, dia, tipo, pais)
  do update set n = public.evento_estadisticas.n + 1;
end $$;

-- Autorizar a cualquier cuenta a ver TODAS las estadísticas de ese
-- evento (sin darle edición). Devuelve true si es nuevo y avisa.
create function public.asignar_stats_evento(p_evento uuid, p_handle text) returns boolean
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

create function public.quitar_stats_evento(p_evento uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.es_ricardo() then raise exception 'no_permitido' using errcode = '42501'; end if;
  delete from public.evento_stats_acceso where evento_id = p_evento and user_id = p_user;
  delete from public.notices where user_id = p_user and kind = 'ev_stats' and ref_id = p_evento;
end $$;

create function public.stats_acceso_evento(p_evento uuid)
returns table (user_id uuid, handle text, name text)
language sql stable security definer set search_path to '' as $$
  select a.user_id, p.handle, p.name from public.evento_stats_acceso a
  left join public.profiles p on p.user_id = a.user_id
  where a.evento_id = p_evento and public.es_ricardo()
  order by a.created_at;
$$;

alter table public.evento_estadisticas enable row level security;
alter table public.evento_stats_acceso enable row level security;
create policy evento_stats_lectura on public.evento_estadisticas for select to authenticated
  using (public.ve_estadisticas_evento(evento_id));
create policy evento_stats_acceso_propios on public.evento_stats_acceso for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.evento_estadisticas, public.evento_stats_acceso from public, anon, authenticated;
grant select on public.evento_estadisticas to authenticated;
grant select on public.evento_stats_acceso to authenticated;
revoke all on function public.ve_estadisticas_evento(uuid), public.registrar_evento_stat(uuid,text,text),
  public.asignar_stats_evento(uuid,text), public.quitar_stats_evento(uuid,uuid),
  public.stats_acceso_evento(uuid) from public, anon, authenticated;
grant execute on function public.registrar_evento_stat(uuid,text,text) to anon, authenticated;
grant execute on function public.ve_estadisticas_evento(uuid),
  public.asignar_stats_evento(uuid,text), public.quitar_stats_evento(uuid,uuid),
  public.stats_acceso_evento(uuid) to authenticated;
