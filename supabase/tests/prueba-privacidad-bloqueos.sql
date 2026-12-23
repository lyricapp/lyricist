-- SOLO PRUEBAS. No ejecutar en producción.
-- Prueba de la migración privacidad_bloqueos_is_blocked_pair (2026-12-20)
-- Se ejecuta entera dentro de BEGIN…ROLLBACK: no deja la migración aplicada
-- ni cuentas de prueba. Cuentas desechables e111/e222/e333 (nunca Ricardo).
-- Fase "antes": reproduce la fuga y el fallo de collab_joins.
-- Fase "después": aplica la migración y comprueba corrección y regresiones.

begin;
create temp table _res(n serial, fase text, paso text, esperado text, resultado text, detalle text);
grant all on _res to authenticated, anon;
grant usage, select on sequence _res_n_seq to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
 ('e1111111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-priv-a@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('e2222222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-priv-b@example.invalid','x',now(),now(),now(),'{}','{}'),
 ('e3333333-3333-4333-8333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-priv-c@example.invalid','x',now(),now(),now(),'{}','{}');
insert into public.profiles (user_id, handle, is_public, account_type) values
 ('e1111111-1111-4111-8111-111111111111','test-priv-a',true,'artist'),
 ('e2222222-2222-4222-8222-222222222222','test-priv-b',true,'artist'),
 ('e3333333-3333-4333-8333-333333333333','test-priv-c',true,'artist');
insert into public.public_songs (user_id, song_id, title) values
 ('e1111111-1111-4111-8111-111111111111','song-a','De A'),
 ('e2222222-2222-4222-8222-222222222222','song-b','De B');
insert into public.follows (follower, followee) values
 ('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222'),
 ('e2222222-2222-4222-8222-222222222222','e1111111-1111-4111-8111-111111111111');
insert into public.opinion_requests (id, user_id, excerpt) values
 ('e4444444-4444-4444-8444-444444444444','e1111111-1111-4111-8111-111111111111','fragmento');
insert into public.collabs (id, user_id, title, audio_path, expires_at) values
 ('e5555555-5555-4555-8555-555555555555','e1111111-1111-4111-8111-111111111111','Collab de A','x', now() + interval '7 days'),
 ('e6666666-6666-4666-8666-666666666666','e3333333-3333-4333-8333-333333333333','Collab de C','x', now() + interval '7 days');

-- ============ FASE ANTES (estado actual en producción) ============
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub','e1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ begin
  begin
    insert into public.user_blocks (blocker, blocked, blocked_name, blocked_handle)
    values ((select auth.uid()),'e2222222-2222-4222-8222-222222222222','B','test-priv-b');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','A bloquea a B','permitido','permitido','');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','A bloquea a B','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
end $$;
select set_config('request.jwt.claims', json_build_object('sub','e3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare v boolean; begin
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','C (tercero) sondea el par A-B','true = fuga', v::text, case when v then 'fuga reproducida' else 'sin fuga' end);
end $$;
set local role anon;
select set_config('request.jwt.claims', json_build_object('role','anon')::text, true);
do $$ declare v boolean; begin
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','anon sondea el par A-B','true = fuga', v::text, case when v then 'fuga reproducida' else 'sin fuga' end);
exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','anon sondea el par A-B','true = fuga','rechazado', sqlstate);
end $$;
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub','e2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare v boolean; begin
  -- La expresión de la restrictiva actual, tal cual quedó en producción:
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e1111111-1111-4111-8111-111111111111') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','La restrictiva actual evalúa is_blocked_pair(c.user_id, c.user_id)','false siempre = no protege', v::text, case when v=false then 'fallo reproducido' else 'protege' end);
  begin
    insert into public.collab_joins (collab_id, user_id) values ('e5555555-5555-4555-8555-555555555555',(select auth.uid()));
    insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','B (bloqueado) se une a la collab de A','permitido', 'permitido','la unión pasa');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('antes','B (bloqueado) se une a la collab de A','rechazado por la capa de lectura','rechazado', sqlstate||' (la collab queda oculta a B; la restrictiva no es la barrera)');
  end;
end $$;
reset role;
delete from public.collab_joins where user_id='e2222222-2222-4222-8222-222222222222';

-- ============ MIGRACIÓN (misma que el archivo del repo) ============
-- 1) is_blocked_pair: solo responde a las partes; sin EXECUTE público.
create or replace function public.is_blocked_pair(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select a is not null and b is not null and a <> b
     and auth.uid() is not null and (auth.uid() = a or auth.uid() = b)
     and exists (
       select 1 from public.user_blocks
       where (blocker = a and blocked = b) or (blocker = b and blocked = a)
     );
$$;

revoke all on function public.is_blocked_pair(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_pair(uuid, uuid) to authenticated;

-- 2) collab_joins: quien se une vs dueño de la collab (con el user_id
--    de quien se une bien calificado).
drop policy if exists "no_blocked_insert" on public.collab_joins;
create policy "no_blocked_insert" on public.collab_joins as restrictive
  for insert to authenticated
  with check (not exists (
    select 1 from public.collabs c
    where c.id = collab_id and public.is_blocked_pair(collab_joins.user_id, c.user_id)
  ));

-- 3) La función del trigger no necesita EXECUTE para nadie.
revoke all on function public.blocks_cleanup_follows() from public, anon, authenticated;

-- 4) auth.uid() como initplan en las políticas de bloqueo (mismo significado).
drop policy if exists "no_blocked_select" on public.profiles;
create policy "no_blocked_select" on public.profiles as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.public_songs;
create policy "no_blocked_select" on public.public_songs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.beats;
create policy "no_blocked_select" on public.beats as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.collabs;
create policy "no_blocked_select" on public.collabs as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.collections;
create policy "no_blocked_select" on public.collections as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.opinion_notes;
create policy "no_blocked_select" on public.opinion_notes as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.opinion_requests;
create policy "no_blocked_select" on public.opinion_requests as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.reactions;
create policy "no_blocked_select" on public.reactions as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.chain_verses;
create policy "no_blocked_select" on public.chain_verses as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "no_blocked_select" on public.challenge_entries;
create policy "no_blocked_select" on public.challenge_entries as restrictive
  for select to authenticated
  using (not public.is_blocked_pair(user_id, (select auth.uid())));

drop policy if exists "own_blocks_select" on public.user_blocks;
create policy "own_blocks_select" on public.user_blocks
  for select to authenticated using (blocker = (select auth.uid()));

drop policy if exists "own_blocks_insert" on public.user_blocks;
create policy "own_blocks_insert" on public.user_blocks
  for insert to authenticated with check (blocker = (select auth.uid()));

drop policy if exists "own_blocks_delete" on public.user_blocks;
create policy "own_blocks_delete" on public.user_blocks
  for delete to authenticated using (blocker = (select auth.uid()));


-- ============ FASE DESPUÉS ============
set local role authenticated;
-- C, tercero: no puede averiguar nada
select set_config('request.jwt.claims', json_build_object('sub','e3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare v boolean; v2 boolean; n int; begin
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C sondea el par A-B (bloqueado)','false', v::text, case when v=false then 'ok' else 'FALLO' end);
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e3333333-3333-4333-8333-333333333333') into v2;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C sondea el par A-C (sin bloqueo)','false (indistinguible)', v2::text, case when v2=false then 'ok' else 'FALLO' end);
  select count(*) into n from public.profiles where user_id in ('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222');
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C sigue viendo los perfiles de A y B','2', n::text, case when n=2 then 'ok' else 'FALLO' end);
  select count(*) into n from public.public_songs where user_id in ('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222');
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C sigue viendo las canciones de A y B','2', n::text, case when n=2 then 'ok' else 'FALLO' end);
  select count(*) into n from public.my_blocked_ids();
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','my_blocked_ids de C','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
end $$;
-- Las partes sí obtienen la verdad
select set_config('request.jwt.claims', json_build_object('sub','e1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare v boolean; n int; begin
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A pregunta por su par A-B','true', v::text, case when v then 'ok' else 'FALLO' end);
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e3333333-3333-4333-8333-333333333333') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A pregunta por su par A-C','false', v::text, case when v=false then 'ok' else 'FALLO' end);
  select count(*) into n from public.profiles where user_id='e2222222-2222-4222-8222-222222222222';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A no ve el perfil de B','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
  select count(*) into n from public.public_songs where user_id='e2222222-2222-4222-8222-222222222222';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A no ve canciones de B','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
  select count(*) into n from public.my_blocked_ids();
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','my_blocked_ids de A','1', n::text, case when n=1 then 'ok' else 'FALLO' end);
  select count(*) into n from public.user_blocks;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A ve su bloqueo en user_blocks','1', n::text, case when n=1 then 'ok' else 'FALLO' end);
end $$;
select set_config('request.jwt.claims', json_build_object('sub','e2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ declare v boolean; n int; begin
  select public.is_blocked_pair('e2222222-2222-4222-8222-222222222222','e1111111-1111-4111-8111-111111111111') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B pregunta por su par B-A','true', v::text, case when v then 'ok' else 'FALLO' end);
  select count(*) into n from public.profiles where user_id='e1111111-1111-4111-8111-111111111111';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B no ve el perfil de A','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
  select count(*) into n from public.my_blocked_ids();
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','my_blocked_ids de B','1', n::text, case when n=1 then 'ok' else 'FALLO' end);
  select count(*) into n from public.user_blocks;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B no ve la tabla de bloqueos','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
  begin
    insert into public.follows (follower, followee) values ((select auth.uid()),'e1111111-1111-4111-8111-111111111111');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B sigue a A','rechazo','PERMITIDO','FALLO');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B sigue a A','rechazo','rechazado', sqlstate);
  end;
  begin
    insert into public.reactions (user_id, target_user, song_id, line_idx, kind) values ((select auth.uid()),'e1111111-1111-4111-8111-111111111111','song-a',0,'like');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B reacciona a A','rechazo','PERMITIDO','FALLO');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B reacciona a A','rechazo','rechazado', sqlstate);
  end;
  begin
    insert into public.opinion_notes (request_id, req_owner, user_id, note) values ('e4444444-4444-4444-8444-444444444444','e1111111-1111-4111-8111-111111111111',(select auth.uid()),'hola');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B comenta a A','rechazo','PERMITIDO','FALLO');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B comenta a A','rechazo','rechazado', sqlstate);
  end;
  begin
    insert into public.duels (challenger, opponent, title) values ((select auth.uid()),'e1111111-1111-4111-8111-111111111111','duelo');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B reta a A a un duelo','rechazo','PERMITIDO','FALLO');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B reta a A a un duelo','rechazo','rechazado', sqlstate);
  end;
  begin
    insert into public.collab_joins (collab_id, user_id) values ('e5555555-5555-4555-8555-555555555555',(select auth.uid()));
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B se une a la collab de A','rechazo','PERMITIDO','FALLO');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B se une a la collab de A','rechazo','rechazado', sqlstate);
  end;
  begin
    insert into public.collab_joins (collab_id, user_id) values ('e6666666-6666-4666-8666-666666666666',(select auth.uid()));
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B se une a la collab de C','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B se une a la collab de C','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
end $$;
-- C interactúa con A sin bloqueo: todo sigue funcionando (incl. aviso por trigger)
select set_config('request.jwt.claims', json_build_object('sub','e3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ begin
  begin
    insert into public.collab_joins (collab_id, user_id) values ('e5555555-5555-4555-8555-555555555555',(select auth.uid()));
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C se une a la collab de A','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C se une a la collab de A','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
  begin
    insert into public.opinion_notes (request_id, req_owner, user_id, note) values ('e4444444-4444-4444-8444-444444444444','e1111111-1111-4111-8111-111111111111',(select auth.uid()),'buena letra');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C comenta a A','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C comenta a A','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
  begin
    insert into public.duels (challenger, opponent, title) values ((select auth.uid()),'e1111111-1111-4111-8111-111111111111','duelo amistoso');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C reta a A a un duelo','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C reta a A a un duelo','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
end $$;
select set_config('request.jwt.claims', json_build_object('sub','e1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare n int; begin
  select count(*) into n from public.notices where user_id=(select auth.uid()) and from_user='e3333333-3333-4333-8333-333333333333';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A recibió avisos de C (comentario+duelo)','>=2', n::text, case when n>=2 then 'ok' else 'FALLO' end);
  select count(*) into n from public.notices where user_id=(select auth.uid()) and from_user='e2222222-2222-4222-8222-222222222222';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A no recibió avisos de B (bloqueado)','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
end $$;
-- anon ya no puede ni llamarla
set local role anon;
select set_config('request.jwt.claims', json_build_object('role','anon')::text, true);
do $$ declare v boolean; begin
  select public.is_blocked_pair('e1111111-1111-4111-8111-111111111111','e2222222-2222-4222-8222-222222222222') into v;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','anon llama a is_blocked_pair','rechazo 42501', v::text, 'FALLO');
exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','anon llama a is_blocked_pair','rechazo 42501','rechazado', sqlstate);
end $$;
-- permisos y trigger tras la revocación
reset role;
do $$ declare a1 boolean; a2 boolean; a3 boolean; begin
  select has_function_privilege('anon','public.is_blocked_pair(uuid,uuid)','execute') into a1;
  select has_function_privilege('authenticated','public.is_blocked_pair(uuid,uuid)','execute') into a2;
  select has_function_privilege('authenticated','public.blocks_cleanup_follows()','execute') into a3;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','EXECUTE is_blocked_pair: anon no, authenticated sí','false/true', a1::text||'/'||a2::text, case when a1=false and a2=true then 'ok' else 'FALLO' end);
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','EXECUTE blocks_cleanup_follows para authenticated','false', a3::text, case when a3=false then 'ok' else 'FALLO' end);
end $$;
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub','e2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ begin
  begin
    insert into public.follows (follower, followee) values ((select auth.uid()),'e3333333-3333-4333-8333-333333333333');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B sigue a C','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','B sigue a C','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
end $$;
select set_config('request.jwt.claims', json_build_object('sub','e3333333-3333-4333-8333-333333333333','role','authenticated')::text, true);
do $$ declare n int; begin
  begin
    insert into public.follows (follower, followee) values ((select auth.uid()),'e2222222-2222-4222-8222-222222222222');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C sigue a B','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C sigue a B','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
  begin
    insert into public.user_blocks (blocker, blocked) values ((select auth.uid()),'e2222222-2222-4222-8222-222222222222');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C bloquea a B','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C bloquea a B','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
  select count(*) into n from public.follows where (follower=(select auth.uid()) and followee='e2222222-2222-4222-8222-222222222222') or (follower='e2222222-2222-4222-8222-222222222222' and followee=(select auth.uid()));
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Trigger limpia follows C-B tras revocar EXECUTE','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
  begin
    delete from public.user_blocks where blocker=(select auth.uid()) and blocked='e2222222-2222-4222-8222-222222222222';
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C desbloquea a B','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','C desbloquea a B','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
end $$;
-- Desbloqueo de A: todo vuelve
select set_config('request.jwt.claims', json_build_object('sub','e1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare n int; begin
  delete from public.user_blocks where blocker=(select auth.uid()) and blocked='e2222222-2222-4222-8222-222222222222';
  get diagnostics n = row_count;
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A desbloquea a B','1 fila', n::text, case when n=1 then 'ok' else 'FALLO' end);
  select count(*) into n from public.profiles where user_id='e2222222-2222-4222-8222-222222222222';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Tras desbloquear, A ve a B','1', n::text, case when n=1 then 'ok' else 'FALLO' end);
end $$;
select set_config('request.jwt.claims', json_build_object('sub','e2222222-2222-4222-8222-222222222222','role','authenticated')::text, true);
do $$ begin
  begin
    insert into public.follows (follower, followee) values ((select auth.uid()),'e1111111-1111-4111-8111-111111111111');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Tras desbloquear, B sigue a A','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Tras desbloquear, B sigue a A','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
  begin
    insert into public.collab_joins (collab_id, user_id) values ('e5555555-5555-4555-8555-555555555555',(select auth.uid()));
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Tras desbloquear, B se une a la collab de A','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Tras desbloquear, B se une a la collab de A','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
end $$;
-- Re-bloqueo: el camino del cliente sigue intacto
select set_config('request.jwt.claims', json_build_object('sub','e1111111-1111-4111-8111-111111111111','role','authenticated')::text, true);
do $$ declare n int; begin
  begin
    insert into public.user_blocks (blocker, blocked, blocked_name, blocked_handle) values ((select auth.uid()),'e2222222-2222-4222-8222-222222222222','B','test-priv-b');
    insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A vuelve a bloquear a B','permitido','permitido','ok');
  exception when others then insert into _res(fase,paso,esperado,resultado,detalle) values ('después','A vuelve a bloquear a B','permitido','RECHAZADO', sqlstate||' '||sqlerrm);
  end;
  select count(*) into n from public.profiles where user_id='e2222222-2222-4222-8222-222222222222';
  insert into _res(fase,paso,esperado,resultado,detalle) values ('después','Tras re-bloquear, A no ve a B','0', n::text, case when n=0 then 'ok' else 'FALLO' end);
end $$;

select fase, paso, esperado, resultado, detalle from _res order by n;
rollback;
