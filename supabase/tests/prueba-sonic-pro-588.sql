begin;
insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
 ('f5881111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-588-admin@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f5882222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-588-pro@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f5883333-3333-4333-8333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-588-libre@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.app_admins (user_id)
values ('f5881111-1111-4111-8111-111111111111') on conflict do nothing;
insert into public.entitlements (user_id, plan, plan_until)
values ('f5882222-2222-4222-8222-222222222222', 'premium', now() + interval '30 days')
on conflict (user_id) do update set plan = 'premium',
  plan_until = now() + interval '30 days';
insert into public.r2_uploads
  (key, user_id, bytes, estado, logica, tipo, rol, content_type)
values
 ('library/f5882222-2222-4222-8222-222222222222/prueba.mp3',
  'f5882222-2222-4222-8222-222222222222', 1000, 'activa', 'prueba',
  'biblioteca', 'principal', 'audio/mpeg'),
 ('library/f5883333-3333-4333-8333-333333333333/prueba.mp3',
  'f5883333-3333-4333-8333-333333333333', 1000, 'activa', 'prueba',
  'biblioteca', 'principal', 'audio/mpeg');
set local role authenticated;
select set_config('request.jwt.claims',
  json_build_object('sub','f5883333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if (r ->> 'permitido')::boolean or r ->> 'motivo' <> 'pro' then
    raise exception 'no-pro no rechazado por pro: %', r;
  end if;
end $$;
select set_config('request.jwt.claims',
  json_build_object('sub','f5882222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if (r ->> 'permitido')::boolean or r ->> 'motivo' <> 'apagado' then
    raise exception 'pro apagado: %', r;
  end if;
end $$;
select set_config('request.jwt.claims',
  json_build_object('sub','f5881111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if (r ->> 'permitido')::boolean or r ->> 'motivo' <> 'apagado' then
    raise exception 'admin apagado: %', r;
  end if;
end $$;
reset role;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5883333-3333-4333-8333-333333333333',
    'library/f5883333-3333-4333-8333-333333333333/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if r ->> 'error' <> 'pro' then raise exception 'no-pro reservo: %', r; end if;
  r := public.sonic_reservar(
    'f5882222-2222-4222-8222-222222222222',
    'library/f5882222-2222-4222-8222-222222222222/prueba.mp3',
    'voz clara', 60, false, 'prueba');
  if r ->> 'error' <> 'consentimiento' then
    raise exception 'pro sin consentimiento paso: %', r;
  end if;
  r := public.sonic_reservar(
    'f5882222-2222-4222-8222-222222222222',
    'library/f5882222-2222-4222-8222-222222222222/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if r ->> 'error' <> 'apagado' then raise exception 'pro apagado reservo: %', r; end if;
end $$;
update public.sonic_config set activo = true, host_listo = true where id;
set local role authenticated;
select set_config('request.jwt.claims',
  json_build_object('sub','f5882222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if not (r ->> 'permitido')::boolean then
    raise exception 'pro encendido no permitido: %', r;
  end if;
end $$;
select set_config('request.jwt.claims',
  json_build_object('sub','f5883333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare r jsonb; begin
  r := public.sonic_puede();
  if (r ->> 'permitido')::boolean or r ->> 'motivo' <> 'pro' then
    raise exception 'no-pro encendido no rechazado: %', r;
  end if;
end $$;
reset role;
do $$ declare r jsonb; begin
  r := public.sonic_reservar(
    'f5882222-2222-4222-8222-222222222222',
    'library/f5882222-2222-4222-8222-222222222222/prueba.mp3',
    'voz clara', 60, true, 'prueba');
  if not (r ->> 'ok')::boolean then raise exception 'pro encendido no reservo: %', r; end if;
end $$;
select 'prueba-sonic-pro-588 superada' as resultado;
rollback;
