-- SOLO PRUEBAS. No ejecutar en producción.
-- Prueba de la migración de colaboración privada (2026-12-21)
-- Se ejecuta entera dentro de BEGIN…ROLLBACK: aplica la migración, prueba
-- con cuentas desechables y no deja rastro. Nunca usa la cuenta de Ricardo.
-- Cuentas: a111 (dueño artista), b222 (invitado artista), c333 (tercero),
-- d444 (oyente), e555 (artista bloqueado por a111).

begin;
create temp table _res(n serial, paso text, esperado text, resultado text, detalle text);
grant all on _res to authenticated, anon;
grant usage, select on sequence _res_n_seq to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
 ('a1111111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-pc-a@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('b2222222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-pc-b@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('c3333333-3333-4333-8333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-pc-c@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('d4444444-4444-4444-8444-444444444444','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-pc-d@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('e5555555-5555-4555-8555-555555555555','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-pc-e@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.profiles (user_id, handle, name, is_public, account_type) values
 ('a1111111-1111-4111-8111-111111111111','test-pc-a','Artista A',true,'artist'),
 ('b2222222-2222-4222-8222-222222222222','test-pc-b','Artista B',true,'artist'),
 ('c3333333-3333-4333-8333-333333333333','test-pc-c','Artista C',true,'artist'),
 ('d4444444-4444-4444-8444-444444444444','test-pc-d','Oyente D',true,'listener'),
 ('e5555555-5555-4555-8555-555555555555','test-pc-e','Artista E',true,'artist');
insert into public.user_blocks (blocker, blocked, blocked_name, blocked_handle)
values ('a1111111-1111-4111-8111-111111111111','e5555555-5555-4555-8555-555555555555','Artista E','test-pc-e');

-- ============ MIGRACIÓN (misma que el archivo de migración) ============
-- (se incluye por \i en el ejecutor; aquí va el marcador)
-- __MIGRACION__

-- ============ PRUEBAS ============
set local role authenticated;

-- A invita a B
select set_config('request.jwt.claims', json_build_object('sub','a1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare cid uuid; begin
  cid := public.pc_invite('b2222222-2222-4222-8222-222222222222','Tema secreto',
    '[{"id":"s1","type":"lyric","text":"LETRA SECRETA UNO","style":{"font":"Sans","size":20}}]'::jsonb,
    '{"genre":"rap","key":"Am"}'::jsonb, '#f0b46a');
  insert into _res(paso,esperado,resultado,detalle) values ('A invita a B','permitido','permitido', cid::text);
  perform set_config('pc.cid', cid::text, false);
exception when others then
  insert into _res(paso,esperado,resultado,detalle) values ('A invita a B','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
end $$;

-- B en pending: pc_my_invites ve metadatos sin letra; SELECT directo 0 filas
select set_config('request.jwt.claims', json_build_object('sub','b2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare n int; t text; begin
  select count(*), max(title) into n, t from public.pc_my_invites();
  insert into _res(paso,esperado,resultado,detalle) values ('B ve invitación (metadatos)','1 fila con título', case when n=1 and t='Tema secreto' then 'ok' else 'MAL' end, n||' / '||coalesce(t,'-'));
  select count(*) into n from public.private_collabs;
  insert into _res(paso,esperado,resultado,detalle) values ('B SELECT directo en pending','0 filas', case when n=0 then 'ok' else 'MAL' end, n::text);
end $$;

-- C (tercero): nada
select set_config('request.jwt.claims', json_build_object('sub','c3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare n int; begin
  select count(*) into n from public.private_collabs;
  insert into _res(paso,esperado,resultado,detalle) values ('C SELECT','0 filas', case when n=0 then 'ok' else 'MAL' end, n::text);
  select count(*) into n from public.pc_my_invites();
  insert into _res(paso,esperado,resultado,detalle) values ('C invitaciones','0', case when n=0 then 'ok' else 'MAL' end, n::text);
  begin
    perform public.pc_respond(current_setting('pc.cid')::uuid, true);
    insert into _res(paso,esperado,resultado,detalle) values ('C acepta invitación ajena','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('C acepta invitación ajena','rechazado','rechazado', sqlerrm);
  end;
end $$;

-- B propone publicar antes de aceptar -> rechazado; B acepta -> active
select set_config('request.jwt.claims', json_build_object('sub','b2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare n int; lyr text; begin
  begin
    perform public.pc_propose_publish(current_setting('pc.cid')::uuid);
    insert into _res(paso,esperado,resultado,detalle) values ('B propone publicar en pending','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('B propone publicar en pending','rechazado','rechazado', sqlerrm);
  end;
  perform public.pc_respond(current_setting('pc.cid')::uuid, true);
  select count(*) into n from public.private_collabs;
  insert into _res(paso,esperado,resultado,detalle) values ('B SELECT tras aceptar','1 fila', case when n=1 then 'ok' else 'MAL' end, n::text);
  select lyrics->0->>'text' into lyr from public.private_collabs limit 1;
  insert into _res(paso,esperado,resultado,detalle) values ('B lee la letra tras aceptar','LETRA SECRETA UNO', case when lyr='LETRA SECRETA UNO' then 'ok' else 'MAL' end, coalesce(lyr,'-'));
  update public.private_collabs set lyrics='[{"id":"s1","type":"lyric","text":"LETRA EDITADA POR B","style":{"font":"Sans","size":20}}]'::jsonb;
  insert into _res(paso,esperado,resultado,detalle) values ('B edita la letra','permitido','permitido','');
  begin
    update public.private_collabs set status='ended';
    insert into _res(paso,esperado,resultado,detalle) values ('B cambia status directo','rechazado (sin grant)','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('B cambia status directo','rechazado (sin grant)','rechazado', sqlstate);
  end;
end $$;

-- A lee la edición de B; A propone publicar; A no puede aprobarse a sí mismo; B aprueba
select set_config('request.jwt.claims', json_build_object('sub','a1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare lyr text; begin
  select lyrics->0->>'text' into lyr from public.private_collabs limit 1;
  insert into _res(paso,esperado,resultado,detalle) values ('A lee edición de B','LETRA EDITADA POR B', case when lyr='LETRA EDITADA POR B' then 'ok' else 'MAL' end, coalesce(lyr,'-'));
  perform public.pc_propose_publish(current_setting('pc.cid')::uuid);
  insert into _res(paso,esperado,resultado,detalle) values ('A propone publicar','permitido','permitido','');
  begin
    perform public.pc_approve_publish(current_setting('pc.cid')::uuid);
    insert into _res(paso,esperado,resultado,detalle) values ('A se aprueba a sí mismo','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('A se aprueba a sí mismo','rechazado','rechazado', sqlerrm);
  end;
end $$;

select set_config('request.jwt.claims', json_build_object('sub','b2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare sid uuid; begin
  sid := public.pc_approve_publish(current_setting('pc.cid')::uuid);
  insert into _res(paso,esperado,resultado,detalle) values ('B aprueba publicar','permitido','permitido', sid::text);
end $$;

-- C y anon ven la canción pública con coautor; A no puede borrarla ni editarla directo
select set_config('request.jwt.claims', json_build_object('sub','c3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare n int; h text; begin
  select count(*), max(coauthor_handle) into n, h from public.public_songs where song_id like 'pc:%';
  insert into _res(paso,esperado,resultado,detalle) values ('C ve canción pública con coautor','1 fila test-pc-b', case when n=1 and h='test-pc-b' then 'ok' else 'MAL' end, n||' / '||coalesce(h,'-'));
end $$;

select set_config('request.jwt.claims', json_build_object('sub','a1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare n int; begin
  delete from public.public_songs where song_id like 'pc:%';
  get diagnostics n = row_count;
  insert into _res(paso,esperado,resultado,detalle) values ('A borra fila coautor directo','0 filas', case when n=0 then 'ok' else 'MAL' end, n::text);
  update public.public_songs set lyrics='hack' where song_id like 'pc:%';
  get diagnostics n = row_count;
  insert into _res(paso,esperado,resultado,detalle) values ('A edita fila coautor directo','0 filas', case when n=0 then 'ok' else 'MAL' end, n::text);
  begin
    insert into public.public_songs (user_id, song_id, title, coauthor_id) values (auth.uid(),'fake1','Falsa','c3333333-3333-4333-8333-333333333333');
    insert into _res(paso,esperado,resultado,detalle) values ('A inserta coautor falso','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('A inserta coautor falso','rechazado','rechazado', sqlstate);
  end;
  -- regresión: publicar normal sigue funcionando
  insert into public.public_songs (user_id, song_id, title, lyrics) values (auth.uid(),'normal1','Normal','letra normal');
  update public.public_songs set title='Normal 2' where song_id='normal1';
  delete from public.public_songs where song_id='normal1';
  insert into _res(paso,esperado,resultado,detalle) values ('Regresión public_songs normal','permitido','permitido','');
end $$;

-- B retira de público; B termina la colaboración; B ya no ve; A conserva
select set_config('request.jwt.claims', json_build_object('sub','b2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare n int; begin
  perform public.pc_unpublish(current_setting('pc.cid')::uuid);
  select count(*) into n from public.public_songs where song_id like 'pc:%';
  insert into _res(paso,esperado,resultado,detalle) values ('B retira de público','0 filas públicas', case when n=0 then 'ok' else 'MAL' end, n::text);
  perform public.pc_end(current_setting('pc.cid')::uuid);
  select count(*) into n from public.private_collabs;
  insert into _res(paso,esperado,resultado,detalle) values ('B tras salir no ve la collab','0 filas', case when n=0 then 'ok' else 'MAL' end, n::text);
end $$;

select set_config('request.jwt.claims', json_build_object('sub','a1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare n int; lyr text; begin
  select count(*) into n from public.private_collabs;
  select lyrics->0->>'text' into lyr from public.private_collabs limit 1;
  insert into _res(paso,esperado,resultado,detalle) values ('A conserva el texto tras la salida de B','1 fila con la letra', case when n=1 and lyr='LETRA EDITADA POR B' then 'ok' else 'MAL' end, n||' / '||coalesce(lyr,'-'));
  update public.private_collabs set title='Tema secreto (solo A)';
  insert into _res(paso,esperado,resultado,detalle) values ('A sigue editando su copia','permitido','permitido','');
end $$;

-- Oyente y bloqueados
select set_config('request.jwt.claims', json_build_object('sub','d4444444-4444-4444-8444-444444444444','role','authenticated')::text, true);
do $$ begin
  begin
    perform public.pc_invite('a1111111-1111-4111-8111-111111111111','X','[]'::jsonb,'{}'::jsonb,null);
    insert into _res(paso,esperado,resultado,detalle) values ('Oyente invita','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('Oyente invita','rechazado','rechazado', sqlerrm);
  end;
end $$;

select set_config('request.jwt.claims', json_build_object('sub','a1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ begin
  begin
    perform public.pc_invite('d4444444-4444-4444-8444-444444444444','X','[]'::jsonb,'{}'::jsonb,null);
    insert into _res(paso,esperado,resultado,detalle) values ('A invita a oyente','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('A invita a oyente','rechazado','rechazado', sqlerrm);
  end;
  begin
    perform public.pc_invite('e5555555-5555-4555-8555-555555555555','X','[]'::jsonb,'{}'::jsonb,null);
    insert into _res(paso,esperado,resultado,detalle) values ('A invita a bloqueado','rechazado','PERMITIDO','');
  exception when others then
    insert into _res(paso,esperado,resultado,detalle) values ('A invita a bloqueado','rechazado','rechazado', sqlerrm);
  end;
end $$;

-- Avisos: kinds pc_* creados y sin letra en ref
reset role;
do $$ declare n int; bad int; begin
  select count(*) into n from public.notices where kind like 'pc\_%';
  select count(*) into bad from public.notices where kind like 'pc\_%' and (ref ilike '%LETRA%');
  insert into _res(paso,esperado,resultado,detalle) values ('Avisos pc_* sin letra','>=5 avisos, 0 con letra', case when n>=5 and bad=0 then 'ok' else 'MAL' end, n||' avisos, '||bad||' con letra');
end $$;

select n, paso, esperado, resultado, detalle from _res order by n;
rollback;
