create table if not exists public.red_mes (
  mes date primary key,
  agora_seg bigint not null default 0 check (agora_seg >= 0),
  turn_bytes bigint not null default 0 check (turn_bytes >= 0),
  turn_cred integer not null default 0 check (turn_cred >= 0)
);
create table if not exists public.red_salas (
  llamada text primary key check (char_length(llamada) between 1 and 200),
  ruta text not null check (ruta in ('agora', 'malla')),
  canal text not null check (char_length(canal) between 1 and 64),
  creada timestamptz not null default now(),
  latido timestamptz not null default now(),
  expira timestamptz not null
);
create table if not exists public.red_reservas (
  id uuid primary key default gen_random_uuid(),
  mes date not null,
  ruta text not null check (ruta in ('agora', 'turn')),
  llamada text not null default '',
  usuario uuid not null,
  sid text not null default '',
  seg integer not null default 0 check (seg >= 0),
  bytes bigint not null default 0 check (bytes >= 0),
  estado text not null default 'activa' check (estado in ('activa', 'cerrada')),
  creada timestamptz not null default now(),
  expira timestamptz not null,
  cerrada timestamptz
);
create index if not exists red_reservas_usuario_creada on public.red_reservas (usuario, creada desc);
create index if not exists red_reservas_llamada on public.red_reservas (llamada, creada desc);
create index if not exists red_salas_expira on public.red_salas (expira);
alter table public.red_mes enable row level security;
alter table public.red_salas enable row level security;
alter table public.red_reservas enable row level security;
revoke all on public.red_mes, public.red_salas, public.red_reservas from public, anon, authenticated;

create or replace function public.red_mes_actual()
returns date
language sql
stable
security definer
set search_path to ''
as $function$
  select date_trunc('month', now() at time zone 'utc')::date;
$function$;

create or replace function public.red_estado()
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_mes date := public.red_mes_actual();
  v record;
begin
  select * into v from public.red_mes where mes = v_mes;
  return jsonb_build_object(
    'mes', v_mes,
    'agoraSeg', coalesce(v.agora_seg, 0),
    'turnBytes', coalesce(v.turn_bytes, 0),
    'turnCred', coalesce(v.turn_cred, 0)
  );
end;
$function$;

create or replace function public.red_reservar_agora(
  p_llamada text,
  p_usuario uuid,
  p_sid text,
  p_seg integer,
  p_limite_seg bigint,
  p_canal text,
  p_motivo text
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_mes date := public.red_mes_actual();
  v_mes_fila record;
  v_sala record;
  v_reserva uuid;
  v_activa boolean;
begin
  if p_llamada is null or char_length(p_llamada) not between 1 and 200
     or p_usuario is null or p_seg is null or p_seg not between 60 and 3600
     or p_limite_seg is null or p_limite_seg <= 0
     or p_canal is null or char_length(p_canal) not between 1 and 64
     or p_motivo not in ('entra', 'fallo', 'grupo', 'renueva') then
    return jsonb_build_object('ok', false, 'motivo', 'datos');
  end if;
  insert into public.red_mes (mes) values (v_mes) on conflict (mes) do nothing;
  select * into v_mes_fila from public.red_mes where mes = v_mes for update;
  delete from public.red_salas where expira < now() - interval '7 days';
  select * into v_sala from public.red_salas where llamada = p_llamada for update;
  v_activa := found and v_sala.ruta = 'agora' and v_sala.expira > now();
  if p_motivo = 'entra' and not v_activa then
    return jsonb_build_object('ok', false, 'motivo', 'malla');
  end if;
  if v_mes_fila.agora_seg + p_seg > p_limite_seg then
    return jsonb_build_object('ok', false, 'motivo', 'presupuesto',
      'usadoSeg', v_mes_fila.agora_seg, 'limiteSeg', p_limite_seg);
  end if;
  if v_activa then
    update public.red_salas
       set latido = now(), expira = now() + interval '35 minutes'
     where llamada = p_llamada;
    p_canal := v_sala.canal;
  else
    insert into public.red_salas (llamada, ruta, canal, creada, latido, expira)
    values (p_llamada, 'agora', p_canal, now(), now(), now() + interval '35 minutes')
    on conflict (llamada) do update
      set ruta = 'agora', canal = excluded.canal, creada = now(),
          latido = now(), expira = now() + interval '35 minutes';
  end if;
  insert into public.red_reservas (mes, ruta, llamada, usuario, sid, seg, expira)
  values (v_mes, 'agora', p_llamada, p_usuario, coalesce(p_sid, ''), p_seg,
          now() + make_interval(secs => p_seg + 120))
  returning id into v_reserva;
  update public.red_mes set agora_seg = agora_seg + p_seg where mes = v_mes;
  return jsonb_build_object('ok', true, 'reserva', v_reserva, 'canal', p_canal,
    'usadoSeg', v_mes_fila.agora_seg + p_seg, 'limiteSeg', p_limite_seg);
end;
$function$;

create or replace function public.red_reservar_turn(
  p_usuario uuid,
  p_sid text,
  p_bytes bigint,
  p_limite_bytes bigint
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_mes date := public.red_mes_actual();
  v_mes_fila record;
  v_previa record;
  v_reserva uuid;
  v_hora integer;
  v_dia integer;
begin
  if p_usuario is null or p_bytes is null or p_bytes <= 0
     or p_limite_bytes is null or p_limite_bytes <= 0 then
    return jsonb_build_object('ok', false, 'motivo', 'datos');
  end if;
  insert into public.red_mes (mes) values (v_mes) on conflict (mes) do nothing;
  select * into v_mes_fila from public.red_mes where mes = v_mes for update;
  select * into v_previa
    from public.red_reservas
   where ruta = 'turn' and usuario = p_usuario and sid = coalesce(p_sid, '')
     and sid <> '' and creada > now() - interval '10 minutes'
   order by creada desc
   limit 1;
  if found then
    return jsonb_build_object('ok', true, 'reserva', v_previa.id, 'repetida', true,
      'usadoBytes', v_mes_fila.turn_bytes, 'limiteBytes', p_limite_bytes);
  end if;
  select count(*) filter (where creada > now() - interval '1 hour'),
         count(*) filter (where creada > now() - interval '1 day')
    into v_hora, v_dia
    from public.red_reservas
   where ruta = 'turn' and usuario = p_usuario;
  if v_hora >= 6 or v_dia >= 30 then
    return jsonb_build_object('ok', false, 'motivo', 'ritmo',
      'usadoBytes', v_mes_fila.turn_bytes, 'limiteBytes', p_limite_bytes);
  end if;
  if v_mes_fila.turn_bytes + p_bytes > p_limite_bytes then
    return jsonb_build_object('ok', false, 'motivo', 'presupuesto',
      'usadoBytes', v_mes_fila.turn_bytes, 'limiteBytes', p_limite_bytes);
  end if;
  insert into public.red_reservas (mes, ruta, llamada, usuario, sid, bytes, expira)
  values (v_mes, 'turn', '', p_usuario, coalesce(p_sid, ''), p_bytes,
          now() + interval '1 hour')
  returning id into v_reserva;
  update public.red_mes
     set turn_bytes = turn_bytes + p_bytes, turn_cred = turn_cred + 1
   where mes = v_mes;
  return jsonb_build_object('ok', true, 'reserva', v_reserva,
    'usadoBytes', v_mes_fila.turn_bytes + p_bytes, 'limiteBytes', p_limite_bytes);
end;
$function$;

create or replace function public.red_cerrar_reserva(p_reserva uuid, p_usuario uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v record;
  v_real integer;
  v_devuelve integer;
begin
  if p_reserva is null or p_usuario is null then
    return jsonb_build_object('ok', false, 'motivo', 'datos');
  end if;
  select * into v from public.red_reservas where id = p_reserva for update;
  if not found or v.usuario <> p_usuario then
    return jsonb_build_object('ok', false, 'motivo', 'fuera');
  end if;
  if v.estado <> 'activa' then
    return jsonb_build_object('ok', true, 'ya', true);
  end if;
  update public.red_reservas set estado = 'cerrada', cerrada = now() where id = p_reserva;
  if v.ruta = 'agora' then
    v_real := least(v.seg, greatest(60,
      ceil(extract(epoch from (now() - v.creada)) / 60)::integer * 60));
    v_devuelve := v.seg - v_real;
    if v_devuelve > 0 then
      update public.red_mes
         set agora_seg = greatest(0, agora_seg - v_devuelve)
       where mes = v.mes;
    end if;
    return jsonb_build_object('ok', true, 'seg', v_real, 'devuelveSeg', v_devuelve);
  end if;
  return jsonb_build_object('ok', true);
end;
$function$;

create or replace function public.red_limpiar()
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_reservas integer;
  v_salas integer;
begin
  delete from public.red_reservas where creada < now() - interval '90 days';
  get diagnostics v_reservas = row_count;
  delete from public.red_salas where expira < now() - interval '7 days';
  get diagnostics v_salas = row_count;
  return jsonb_build_object('ok', true, 'reservas', v_reservas, 'salas', v_salas);
end;
$function$;

revoke all on function public.red_mes_actual() from public, anon, authenticated;
revoke all on function public.red_estado() from public, anon, authenticated;
revoke all on function public.red_reservar_agora(text, uuid, text, integer, bigint, text, text) from public, anon, authenticated;
revoke all on function public.red_reservar_turn(uuid, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public.red_cerrar_reserva(uuid, uuid) from public, anon, authenticated;
revoke all on function public.red_limpiar() from public, anon, authenticated;
grant execute on function public.red_estado() to service_role;
grant execute on function public.red_reservar_agora(text, uuid, text, integer, bigint, text, text) to service_role;
grant execute on function public.red_reservar_turn(uuid, text, bigint, bigint) to service_role;
grant execute on function public.red_cerrar_reserva(uuid, uuid) to service_role;
grant execute on function public.red_limpiar() to service_role;
