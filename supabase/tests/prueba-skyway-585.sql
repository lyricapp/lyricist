begin;
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
 ('f5851111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-585-a@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f5852222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-585-b@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('f5853333-3333-4333-8333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-585-c@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.app_admins (user_id) values
 ('f5851111-1111-4111-8111-111111111111'),('f5852222-2222-4222-8222-222222222222')
on conflict do nothing;
do $$ declare a jsonb; b jsonb; c jsonb; d jsonb; begin
  a := public.red_reservar_skyway('prueba-585','f5851111-1111-4111-8111-111111111111','sid-a',900,36000,100,'sala-585','fallo');
  if not (a->>'ok')::boolean then raise exception 'A no reserva: %',a; end if;
  b := public.red_reservar_skyway('prueba-585','f5852222-2222-4222-8222-222222222222','sid-b',900,36000,100,'otra','entra');
  if not (b->>'ok')::boolean or b->>'canal' <> 'sala-585' then raise exception 'B no entra misma sala: %',b; end if;
  c := public.red_reservar_skyway('prueba-585','f5853333-3333-4333-8333-333333333333','sid-c',900,36000,100,'sala-585','entra');
  if c->>'motivo' <> 'prueba' then raise exception 'C no admin paso: %',c; end if;
  d := public.red_reservar_skyway('prueba-585-tope','f5851111-1111-4111-8111-111111111111','sid-a',900,1800,100,'sala-tope','fallo');
  if d->>'motivo' <> 'presupuesto' then raise exception 'tope no corto: %',d; end if;
  perform set_config('test.reserva_a',a->>'reserva',true);
end $$;
do $$ declare r jsonb; e jsonb; begin
  r := public.red_cerrar_reserva(current_setting('test.reserva_a')::uuid,'f5851111-1111-4111-8111-111111111111');
  if not (r->>'ok')::boolean or (r->>'devuelveSeg')::integer <> 840 then raise exception 'cierre: %',r; end if;
  e := public.red_estado();
  if (e->>'skywaySeg')::bigint <> 960 or (e->>'skywayConexiones')::integer <> 2 then raise exception 'estado: %',e; end if;
end $$;
select 'prueba-skyway-585 superada' as resultado;
rollback;
