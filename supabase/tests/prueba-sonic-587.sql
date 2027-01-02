begin;
insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
 ('f5871111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-587-a@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f5872222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-587-b@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.app_admins (user_id)
values ('f5871111-1111-4111-8111-111111111111') on conflict do nothing;
insert into public.r2_uploads
  (key, user_id, bytes, estado, logica, tipo, rol, content_type)
values ('library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
  'f5871111-1111-4111-8111-111111111111', 1000, 'activa', 'prueba',
  'biblioteca', 'principal', 'audio/mpeg');
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if r ->> 'error' <> 'apagado' then raise exception 'debe nacer apagado: %', r; end if;
end $$;
update public.sonic_config set activo = true where id;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if r ->> 'error' <> 'apagado' then raise exception 'sin host debe seguir apagado: %', r; end if;
end $$;
update public.sonic_config set host_listo = true where id;
set local role authenticated;
select set_config('request.jwt.claims',
  json_build_object('sub','f5872222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if (r ->> 'permitido')::boolean then raise exception 'no admin permitido: %', r; end if;
end $$;
select set_config('request.jwt.claims',
  json_build_object('sub','f5871111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if not (r ->> 'permitido')::boolean then raise exception 'admin no permitido: %', r; end if;
end $$;
reset role;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5872222-2222-4222-8222-222222222222',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if r ->> 'error' <> 'interno' then raise exception 'no admin paso: %', r; end if;
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 60, false, 'prueba');
  if r ->> 'error' <> 'consentimiento' then
    raise exception 'sin consentimiento paso: %', r;
  end if;
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 180, true, 'prueba');
  if not (r ->> 'ok')::boolean then raise exception 'reserva: %', r; end if;
  if (r ->> 'minutos_reservados')::integer <> 3 then
    raise exception 'minutos: %', r;
  end if;
  perform set_config('test.trabajo', r ->> 'trabajo', true);
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'otra', 60, true, 'prueba');
  if r ->> 'error' <> 'ocupado' then raise exception 'segundo trabajo: %', r; end if;
end $$;
do $$ declare r jsonb; begin
  perform public.sonic_avanzar(
    current_setting('test.trabajo')::uuid, 'procesando', 'job-prueba');
  r := public.sonic_reserva_resultado(
    current_setting('test.trabajo')::uuid,
    'f5871111-1111-4111-8111-111111111111', 2000, 'audio/wav');
  if not (r ->> 'ok')::boolean then raise exception 'reserva resultado: %', r; end if;
  if r ->> 'clave' not like 'library/f5871111-1111-4111-8111-111111111111/sonic-%.wav' then
    raise exception 'clave resultado: %', r;
  end if;
  perform set_config('test.clave', r ->> 'clave', true);
  r := public.sonic_reserva_resultado(
    current_setting('test.trabajo')::uuid,
    'f5871111-1111-4111-8111-111111111111', 2000, 'audio/wav');
  if r ->> 'clave' <> current_setting('test.clave') then
    raise exception 'reserva no idempotente: %', r;
  end if;
  r := public.sonic_activa_resultado(
    current_setting('test.trabajo')::uuid,
    'f5871111-1111-4111-8111-111111111111');
  if not (r ->> 'ok')::boolean then raise exception 'activa resultado: %', r; end if;
  if not exists (select 1 from public.r2_uploads
                 where key = current_setting('test.clave') and estado = 'activa') then
    raise exception 'resultado no activo';
  end if;
  if public.sonic_gastado() <> 3 then
    raise exception 'gastado: %', public.sonic_gastado();
  end if;
end $$;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 120, true, 'prueba');
  if not (r ->> 'ok')::boolean then raise exception 'segunda reserva: %', r; end if;
  perform set_config('test.trabajo2', r ->> 'trabajo', true);
  perform public.sonic_avanzar(
    current_setting('test.trabajo2')::uuid, 'fallo', null, 'prueba');
  if public.sonic_gastado() <> 3 then
    raise exception 'fallo sin proveedor debe liberar: %', public.sonic_gastado();
  end if;
end $$;
update public.sonic_config set presupuesto_minutos = 9 where id;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 360, true, 'prueba');
  if r ->> 'error' <> 'suelo' then raise exception 'suelo no corto: %', r; end if;
end $$;
update public.sonic_config set presupuesto_minutos = 60,
  presupuesto_trabajos = 1 where id;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5871111-1111-4111-8111-111111111111',
    'library/f5871111-1111-4111-8111-111111111111/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if r ->> 'error' <> 'suelo' then raise exception 'tope trabajos no corto: %', r; end if;
end $$;
select 'prueba-sonic-587 superada' as resultado;
rollback;
