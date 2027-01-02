alter table public.red_mes add column if not exists skyway_seg bigint not null default 0 check (skyway_seg >= 0);
alter table public.red_mes add column if not exists skyway_conexiones integer not null default 0 check (skyway_conexiones >= 0);
alter table public.red_salas drop constraint if exists red_salas_ruta_check;
alter table public.red_salas add constraint red_salas_ruta_check check (ruta in ('agora', 'skyway', 'malla'));
alter table public.red_reservas drop constraint if exists red_reservas_ruta_check;
alter table public.red_reservas add constraint red_reservas_ruta_check check (ruta in ('agora', 'skyway', 'turn'));

create or replace function public.red_estado()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare v_mes date := public.red_mes_actual(); v record;
begin
  select * into v from public.red_mes where mes = v_mes;
  return jsonb_build_object('mes', v_mes,
    'agoraSeg', coalesce(v.agora_seg, 0), 'turnBytes', coalesce(v.turn_bytes, 0),
    'turnCred', coalesce(v.turn_cred, 0), 'skywaySeg', coalesce(v.skyway_seg, 0),
    'skywayConexiones', coalesce(v.skyway_conexiones, 0));
end; $function$;

create or replace function public.red_reservar_skyway(
  p_llamada text, p_usuario uuid, p_sid text, p_seg integer,
  p_limite_seg bigint, p_limite_conexiones integer, p_canal text, p_motivo text)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare v_mes date := public.red_mes_actual(); v_mes_fila record; v_sala record; v_reserva uuid; v_activa boolean;
begin
  if p_llamada is null or char_length(p_llamada) not between 1 and 200
     or p_usuario is null or p_seg is null or p_seg not between 60 and 900
     or p_limite_seg is null or p_limite_seg <= 0
     or p_limite_conexiones is null or p_limite_conexiones <= 0
     or p_canal is null or char_length(p_canal) not between 1 and 64
     or p_motivo not in ('entra', 'fallo', 'grupo', 'renueva') then
    return jsonb_build_object('ok', false, 'motivo', 'datos');
  end if;
  if not exists (select 1 from public.app_admins a where a.user_id = p_usuario) then
    return jsonb_build_object('ok', false, 'motivo', 'prueba');
  end if;
  insert into public.red_mes (mes) values (v_mes) on conflict (mes) do nothing;
  select * into v_mes_fila from public.red_mes where mes = v_mes for update;
  delete from public.red_salas where expira < now() - interval '7 days';
  select * into v_sala from public.red_salas where llamada = p_llamada for update;
  v_activa := found and v_sala.ruta = 'skyway' and v_sala.expira > now();
  if p_motivo = 'entra' and not v_activa then
    return jsonb_build_object('ok', false, 'motivo', 'malla');
  end if;
  if v_mes_fila.skyway_seg + p_seg > p_limite_seg
     or v_mes_fila.skyway_conexiones + 1 > p_limite_conexiones then
    return jsonb_build_object('ok', false, 'motivo', 'presupuesto',
      'usadoSeg', v_mes_fila.skyway_seg, 'limiteSeg', p_limite_seg,
      'conexiones', v_mes_fila.skyway_conexiones, 'limiteConexiones', p_limite_conexiones);
  end if;
  if v_activa then
    update public.red_salas set latido = now(), expira = now() + interval '20 minutes' where llamada = p_llamada;
    p_canal := v_sala.canal;
  else
    insert into public.red_salas (llamada, ruta, canal, creada, latido, expira)
    values (p_llamada, 'skyway', p_canal, now(), now(), now() + interval '20 minutes')
    on conflict (llamada) do update set ruta = 'skyway', canal = excluded.canal,
      creada = now(), latido = now(), expira = now() + interval '20 minutes';
  end if;
  insert into public.red_reservas (mes, ruta, llamada, usuario, sid, seg, expira)
  values (v_mes, 'skyway', p_llamada, p_usuario, coalesce(p_sid, ''), p_seg,
          now() + make_interval(secs => p_seg + 120)) returning id into v_reserva;
  update public.red_mes set skyway_seg = skyway_seg + p_seg,
    skyway_conexiones = skyway_conexiones + 1 where mes = v_mes;
  return jsonb_build_object('ok', true, 'reserva', v_reserva, 'canal', p_canal,
    'usadoSeg', v_mes_fila.skyway_seg + p_seg, 'limiteSeg', p_limite_seg,
    'conexiones', v_mes_fila.skyway_conexiones + 1, 'limiteConexiones', p_limite_conexiones);
end; $function$;

create or replace function public.red_cerrar_reserva(p_reserva uuid, p_usuario uuid)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare v record; v_real integer; v_devuelve integer;
begin
  if p_reserva is null or p_usuario is null then return jsonb_build_object('ok', false, 'motivo', 'datos'); end if;
  select * into v from public.red_reservas where id = p_reserva for update;
  if not found or v.usuario <> p_usuario then return jsonb_build_object('ok', false, 'motivo', 'fuera'); end if;
  if v.estado <> 'activa' then return jsonb_build_object('ok', true, 'ya', true); end if;
  update public.red_reservas set estado = 'cerrada', cerrada = now() where id = p_reserva;
  if v.ruta in ('agora', 'skyway') then
    v_real := least(v.seg, greatest(60, ceil(extract(epoch from (now() - v.creada)) / 60)::integer * 60));
    v_devuelve := v.seg - v_real;
    if v_devuelve > 0 and v.ruta = 'agora' then
      update public.red_mes set agora_seg = greatest(0, agora_seg - v_devuelve) where mes = v.mes;
    elsif v_devuelve > 0 then
      update public.red_mes set skyway_seg = greatest(0, skyway_seg - v_devuelve) where mes = v.mes;
    end if;
    return jsonb_build_object('ok', true, 'seg', v_real, 'devuelveSeg', v_devuelve);
  end if;
  return jsonb_build_object('ok', true);
end; $function$;

revoke all on function public.red_reservar_skyway(text, uuid, text, integer, bigint, integer, text, text) from public, anon, authenticated;
grant execute on function public.red_reservar_skyway(text, uuid, text, integer, bigint, integer, text, text) to service_role;
