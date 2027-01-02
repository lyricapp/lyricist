begin;
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
 ('f5901111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-590-a@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f5902222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-590-b@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.app_admins (user_id) values ('f5901111-1111-4111-8111-111111111111') on conflict do nothing;
do $$ declare r jsonb; begin
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111','ámbolan mene mvuá','fak',true,'prueba');
  if r ->> 'error' <> 'apagado' then raise exception 'debe nacer apagado: %', r; end if;
end $$;
update public.voz_config set activo=true, host_listo=true where id;
do $$ declare r jsonb; begin
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111','ámbolan','fak',true,'prueba');
  if r ->> 'error' <> 'apagado' then raise exception 'sin licencia debe seguir apagado: %', r; end if;
end $$;
update public.voz_config set licencia_comercial=true where id;
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub','f5902222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.voz_puede();
  if (r ->> 'permitido')::boolean then raise exception 'no admin permitido: %', r; end if;
end $$;
select set_config('request.jwt.claims', json_build_object('sub','f5901111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.voz_puede();
  if not (r ->> 'permitido')::boolean then raise exception 'admin no permitido: %', r; end if;
end $$;
reset role;
do $$ declare r jsonb; begin
  r := public.voz_reservar('f5902222-2222-4222-8222-222222222222','ámbolan','fak',true,'prueba');
  if r ->> 'error' <> 'interno' then raise exception 'no admin paso: %', r; end if;
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111','ámbolan','fak',false,'prueba');
  if r ->> 'error' <> 'consentimiento' then raise exception 'sin consentimiento paso: %', r; end if;
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111','ámbolan','xxx',true,'prueba');
  if r ->> 'error' <> 'datos' then raise exception 'idioma malo paso: %', r; end if;
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111','ámbolan mene mvuá','fak',true,'prueba');
  if not (r ->> 'ok')::boolean then raise exception 'reserva: %', r; end if;
  perform set_config('test.trabajo', r ->> 'trabajo', true);
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111','otra','fak',true,'prueba');
  if r ->> 'error' <> 'ocupado' then raise exception 'segundo trabajo: %', r; end if;
end $$;
do $$ declare r jsonb; begin
  perform public.voz_avanzar(current_setting('test.trabajo')::uuid,'procesando','job-prueba');
  r := public.voz_reserva_resultado(current_setting('test.trabajo')::uuid,'f5901111-1111-4111-8111-111111111111',2000,'audio/wav');
  if not (r ->> 'ok')::boolean then raise exception 'reserva resultado: %', r; end if;
  if r ->> 'clave' not like 'library/f5901111-1111-4111-8111-111111111111/voz-%.wav' then raise exception 'clave: %', r; end if;
  perform set_config('test.clave', r ->> 'clave', true);
  r := public.voz_reserva_resultado(current_setting('test.trabajo')::uuid,'f5901111-1111-4111-8111-111111111111',2000,'audio/wav');
  if r ->> 'clave' <> current_setting('test.clave') then raise exception 'no idempotente: %', r; end if;
  r := public.voz_activa_resultado(current_setting('test.trabajo')::uuid,'f5901111-1111-4111-8111-111111111111');
  if not (r ->> 'ok')::boolean then raise exception 'activa: %', r; end if;
end $$;
update public.voz_config set presupuesto_caracteres=2010 where id;
do $$ declare r jsonb; begin
  r := public.voz_reservar('f5901111-1111-4111-8111-111111111111',repeat('a',100),'fak',true,'prueba');
  if r ->> 'error' <> 'suelo' then raise exception 'suelo no corto: %', r; end if;
end $$;
select 'prueba-voz-590 superada' as resultado;
rollback;
