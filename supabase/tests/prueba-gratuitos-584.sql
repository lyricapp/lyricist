begin;
insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
 ('f1111111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-584-a@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f2222222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-584-b@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f3333333-3333-4333-8333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-584-c@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.profiles (user_id, handle, name, is_public, account_type) values
 ('f1111111-1111-4111-8111-111111111111','test-584-a','A',true,'artist'),
 ('f2222222-2222-4222-8222-222222222222','test-584-b','B',true,'artist'),
 ('f3333333-3333-4333-8333-333333333333','test-584-c','C',true,'artist');
insert into public.follows (follower, followee) values
 ('f2222222-2222-4222-8222-222222222222','f1111111-1111-4111-8111-111111111111');

set local role authenticated;
select set_config('request.jwt.claims',
  json_build_object('sub','f1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare m uuid; begin
  m := public.comunidad_publicar('hola comunidad');
  if m is null then raise exception 'publicar nulo'; end if;
  perform set_config('test.mensaje', m::text, true);
end $$;
select set_config('request.jwt.claims',
  json_build_object('sub','f2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare d jsonb; begin
  d := public.comunidad_leer('f1111111-1111-4111-8111-111111111111');
  if jsonb_array_length(d -> 'mensajes') <> 1 then
    raise exception 'seguidor no lee: %', d;
  end if;
  perform public.comunidad_responder(
    current_setting('test.mensaje')::uuid, 'respuesta visible');
  if public.comunidad_reaccionar(
      current_setting('test.mensaje')::uuid, true) <> 1 then
    raise exception 'reaccion';
  end if;
end $$;
select set_config('request.jwt.claims',
  json_build_object('sub','f3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ begin
  begin
    perform public.comunidad_leer('f1111111-1111-4111-8111-111111111111');
    raise exception 'no seguidor leyo';
  exception when sqlstate '42501' then null;
  end;
end $$;
reset role;
do $$ declare n integer; begin
  select count(*) into n from public.notices
  where kind = 'comunidad'
    and user_id = 'f2222222-2222-4222-8222-222222222222';
  if n <> 1 then raise exception 'avisos %', n; end if;
end $$;

insert into public.app_admins (user_id)
values ('f1111111-1111-4111-8111-111111111111')
on conflict do nothing;
insert into public.r2_uploads
  (key, user_id, bytes, estado, logica, tipo, rol, content_type)
values ('library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
  'f1111111-1111-4111-8111-111111111111', 1000, 'activa', 'prueba',
  'biblioteca', 'principal', 'audio/mpeg');
do $$ declare r jsonb; begin
  r := public.separa_reservar(
    'f1111111-1111-4111-8111-111111111111',
    'library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
    array['vocal'], 60, true, 'prueba');
  if r ->> 'error' <> 'apagado' then raise exception 'debe nacer apagado: %', r; end if;
end $$;
update public.separa_config set activo = true where id;
do $$ declare r jsonb; begin
  r := public.separa_reservar(
    'f2222222-2222-4222-8222-222222222222',
    'library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
    array['vocal'], 60, true, 'prueba');
  if r ->> 'error' <> 'interno' then raise exception 'no admin paso: %', r; end if;
  r := public.separa_reservar(
    'f1111111-1111-4111-8111-111111111111',
    'library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
    array['vocal'], 60, false, 'prueba');
  if r ->> 'error' <> 'consentimiento' then
    raise exception 'sin consentimiento paso: %', r;
  end if;
  r := public.separa_reservar(
    'f1111111-1111-4111-8111-111111111111',
    'library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
    array['vocal','drum'], 180, true, 'prueba');
  if not (r ->> 'ok')::boolean then raise exception 'reserva: %', r; end if;
  if (r ->> 'coste_reservado_usd')::numeric <> 0.3901 then
    raise exception 'coste: %', r;
  end if;
  perform set_config('test.trabajo', r ->> 'trabajo', true);
  r := public.separa_reservar(
    'f1111111-1111-4111-8111-111111111111',
    'library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
    array['vocal'], 60, true, 'prueba');
  if r ->> 'error' <> 'ocupado' then raise exception 'segundo trabajo: %', r; end if;
end $$;
do $$ declare r jsonb; begin
  perform public.separa_avanzar(
    current_setting('test.trabajo')::uuid, 'fallo', null, null, 'prueba');
  if public.separa_gastado() <> 0 then
    raise exception 'fallo sin proveedor debe liberar: %', public.separa_gastado();
  end if;
end $$;
update public.separa_config set presupuesto_usd = 2.10 where id;
do $$ declare r jsonb; begin
  r := public.separa_reservar(
    'f1111111-1111-4111-8111-111111111111',
    'library/f1111111-1111-4111-8111-111111111111/prueba.mp3',
    array['vocal'], 360, true, 'prueba');
  if r ->> 'error' <> 'suelo' then raise exception 'suelo no corto: %', r; end if;
end $$;
select 'prueba-gratuitos-584 superada' as resultado;
rollback;
