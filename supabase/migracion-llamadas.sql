-- Llamadas de voz y vídeo: dentro de una colaboración privada (arriba) y de persona a persona (abajo).
-- Empezar una llamada es de cuentas Pro (public.es_premium); entrar en una que ya está en marcha, de cualquiera que comente o escriba en esa canción (los oyentes, solo si se les invita).
-- La voz va de móvil a móvil: aquí solo se apunta quién está dentro, y se borra al salir. No se guarda ni voz ni duración.
create table if not exists public.private_collab_llamadas (
  collab_id uuid primary key references public.private_collabs(id) on delete cascade,
  de uuid not null references auth.users(id) on delete cascade,
  inicio timestamptz not null default now()
);
create table if not exists public.private_collab_llamada_gente (
  collab_id uuid not null references public.private_collab_llamadas(collab_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  sid text not null check (sid ~ '^[a-z0-9]{12,32}$'),
  visto_at timestamptz not null default now(),
  primary key (collab_id, user_id)
);
-- una cuenta de oyente solo entra en una llamada ajena si alguien que está dentro la invita
create table if not exists public.private_collab_llamada_invita (
  collab_id uuid not null references public.private_collab_llamadas(collab_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (collab_id, user_id)
);
create index if not exists pcl_invita_user_idx on public.private_collab_llamada_invita (user_id);
create index if not exists pcl_gente_user_idx on public.private_collab_llamada_gente (user_id);
create index if not exists pcl_de_idx on public.private_collab_llamadas (de);
alter table public.private_collab_llamadas enable row level security;
alter table public.private_collab_llamada_gente enable row level security;
alter table public.private_collab_llamada_invita enable row level security;
revoke all on public.private_collab_llamadas, public.private_collab_llamada_gente, public.private_collab_llamada_invita from public, anon, authenticated;

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array['dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev','ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no','venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin','eco_new','pc_idea','pc_idea_ok','pc_idea_no','pc_voto','pc_voto_si','pc_voto_no','pc_task','pc_task_ok','pc_perm','pc_call','ll_call']));

-- quien está dentro ahora mismo y sigue teniendo derecho a estarlo (75 s sin señales = fuera; 4 h como mucho)
create or replace function public.pc_llamada_dentro_de(p_id uuid) returns table (u uuid, s text)
language sql stable security definer set search_path to '' as $f$
  select g.user_id, g.sid from public.private_collab_llamada_gente g
    join public.private_collab_llamadas l on l.collab_id = g.collab_id and l.inicio > now() - interval '4 hours'
    join public.private_collabs c on c.id = g.collab_id and c.status = 'active'
   where g.collab_id = p_id and g.visto_at > now() - interval '75 seconds'
     and public.pc_permiso(p_id, g.user_id) in ('comenta','escribe')
     and not public.is_blocked_pair(c.owner_id, g.user_id)
$f$;

-- ¿puede usar el canal en directo «llamada:<colaboración>»? Solo quien está dentro.
create or replace function public.pc_llamada_canal(p_tema text) returns boolean
language plpgsql stable security definer set search_path to '' as $f$
begin
  if p_tema is null or p_tema !~ '^llamada:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then return false; end if;
  return exists (select 1 from public.pc_llamada_dentro_de(substr(p_tema, 9)::uuid) d where d.u = auth.uid());
end $f$;

-- ¿puede entrar en la llamada en marcha? Los oyentes, solo con invitación
create or replace function public.pc_llamada_puede(p_id uuid, p_uid uuid) returns boolean
language sql stable security definer set search_path to '' as $f$
  select coalesce(public.pc_permiso(p_id, p_uid) in ('comenta','escribe'), false)
     and (not public.pc_oyente(p_uid) or exists (select 1 from public.private_collab_llamada_invita i where i.collab_id = p_id and i.user_id = p_uid))
$f$;

-- estado para quien mira la canción
create or replace function public.pc_llamada(p_id uuid) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select case when public.pc_soy(p_id) and public.pc_llamada_puede(p_id, auth.uid()) then
    (select jsonb_build_object('de', l.de, 'inicio', l.inicio, 'gente', d.g)
       from public.private_collab_llamadas l, lateral (select jsonb_agg(x.u) g from public.pc_llamada_dentro_de(p_id) x) d
      where l.collab_id = p_id and d.g is not null) end
$f$;

create or replace function public.pc_llamada_entrar(p_id uuid, p_sid text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare me uuid := auth.uid(); c record; otros int; nueva boolean := false;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if p_sid is null or p_sid !~ '^[a-z0-9]{12,32}$' then raise exception 'pc_llamada_mal'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not public.pc_soy(p_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if coalesce(public.pc_permiso(p_id, me), '') not in ('comenta','escribe') then raise exception 'pc_permiso'; end if;
  if not exists (select 1 from public.private_collab_miembros m where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me) then raise exception 'pc_llamada_solo'; end if;
  select count(*) into otros from public.pc_llamada_dentro_de(p_id) d where d.u <> me;
  -- dos personas que se han bloqueado no comparten llamada
  if exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u <> me and public.is_blocked_pair(d.u, me)) then raise exception 'pc_blocked'; end if;
  if otros > 0 and not public.pc_llamada_puede(p_id, me) then raise exception 'pc_llamada_invita'; end if;
  if otros >= 6 then raise exception 'pc_llamada_llena'; end if;
  if otros = 0 and not exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u = me) then
    if not public.es_premium(me) then raise exception 'pc_llamada_pro'; end if;
    -- una cuenta de oyente entra en la llamada, pero no hace sonar el móvil de los artistas
    if public.pc_oyente(me) then raise exception 'pc_listener'; end if;
    delete from public.private_collab_llamadas where collab_id = p_id;
    insert into public.private_collab_llamadas (collab_id, de) values (p_id, me);
    nueva := true;
  end if;
  insert into public.private_collab_llamada_gente as g (collab_id, user_id, sid) values (p_id, me, p_sid)
    on conflict (collab_id, user_id) do update set sid = excluded.sid, visto_at = now();
  if nueva then
    -- un aviso por llamada; colgar y volver a llamar no lo repite hasta pasados dos minutos
    delete from public.notices n where n.kind = 'pc_call' and n.ref_id = p_id and n.created_at < now() - interval '2 minutes';
    perform public.pc_notify(m.user_id, 'pc_call', me, p_id, c.title) from public.private_collab_miembros m
      where m.collab_id = p_id and m.estado = 'active' and m.user_id <> me and public.pc_llamada_puede(p_id, m.user_id)
        and not public.is_blocked_pair(m.user_id, me)
        and not exists (select 1 from public.notices n where n.user_id = m.user_id and n.kind = 'pc_call' and n.ref_id = p_id);
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  return jsonb_build_object('nueva', nueva, 'inicio', (select l.inicio from public.private_collab_llamadas l where l.collab_id = p_id),
    'gente', (select coalesce(jsonb_agg(jsonb_build_object('u', d.u, 's', d.s)), '[]'::jsonb) from public.pc_llamada_dentro_de(p_id) d));
end $f$;

-- alguien que está dentro invita a una cuenta de oyente de la misma canción
create or replace function public.pc_llamada_invitar(p_id uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $f$
declare me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or not exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u = me) then raise exception 'pc_not_found'; end if;
  if coalesce(public.pc_permiso(p_id, p_user), '') not in ('comenta','escribe') or public.is_blocked_pair(p_user, me) then raise exception 'pc_llamada_mal'; end if;
  insert into public.private_collab_llamada_invita values (p_id, p_user) on conflict do nothing;
  if not found then return; end if;
  delete from public.notices n where n.kind = 'pc_call' and n.ref_id = p_id and n.user_id = p_user and n.created_at < now() - interval '2 minutes';
  if not exists (select 1 from public.notices n where n.kind = 'pc_call' and n.ref_id = p_id and n.user_id = p_user) then
    perform public.pc_notify(p_user, 'pc_call', me, p_id, c.title);
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
end $f$;

-- cada 25 s: «sigo aquí». Devuelve quién está dentro de verdad; vacío significa que yo ya no.
create or replace function public.pc_llamada_sigue(p_id uuid, p_sid text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
begin
  update public.private_collab_llamada_gente g set visto_at = now()
   where g.collab_id = p_id and g.user_id = auth.uid() and g.sid = p_sid
     and exists (select 1 from public.pc_llamada_dentro_de(p_id) d where d.u = g.user_id);
  if not found then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('u', d.u, 's', d.s)), '[]'::jsonb) from public.pc_llamada_dentro_de(p_id) d);
end $f$;

create or replace function public.pc_llamada_salir(p_id uuid, p_sid text) returns void
language plpgsql security definer set search_path to '' as $f$
begin
  -- el mismo turno que al entrar: quien entra mientras la última persona sale no se queda sin llamada
  perform 1 from public.private_collabs where id = p_id for update;
  delete from public.private_collab_llamada_gente g where g.collab_id = p_id and g.user_id = auth.uid() and g.sid = p_sid;
  if not found then return; end if;
  if not exists (select 1 from public.pc_llamada_dentro_de(p_id)) then delete from public.private_collab_llamadas where collab_id = p_id; end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
end $f$;

revoke execute on function public.pc_llamada_dentro_de(uuid), public.pc_llamada_puede(uuid,uuid) from public, anon, authenticated;
revoke execute on function public.pc_llamada_canal(text), public.pc_llamada(uuid), public.pc_llamada_entrar(uuid,text), public.pc_llamada_invitar(uuid,uuid), public.pc_llamada_sigue(uuid,text), public.pc_llamada_salir(uuid,text) from public, anon;
grant execute on function public.pc_llamada_canal(text), public.pc_llamada(uuid), public.pc_llamada_entrar(uuid,text), public.pc_llamada_invitar(uuid,uuid), public.pc_llamada_sigue(uuid,text), public.pc_llamada_salir(uuid,text) to authenticated;

-- ------------------------------------------------------------------ llamadas directas, de persona a persona
-- Cada cuenta decide quién puede llamarla. Sin fila o con la lista vacía: nadie.
create table if not exists public.llamada_permisos (
  user_id uuid primary key references auth.users(id) on delete cascade,
  quien text[] not null default '{}' check (quien <@ array['sigo','colabora','artistas','oyentes'])
);
create table if not exists public.llamadas (
  id uuid primary key default gen_random_uuid(),
  de uuid not null references auth.users(id) on delete cascade,
  inicio timestamptz not null default now()
);
create table if not exists public.llamada_gente (
  llamada_id uuid not null references public.llamadas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  por uuid not null references auth.users(id) on delete cascade,
  estado text not null default 'suena' check (estado in ('suena','dentro','fuera')),
  sid text check (sid ~ '^[a-z0-9]{12,32}$'),
  visto_at timestamptz not null default now(),
  primary key (llamada_id, user_id)
);
-- cuántas veces se ha llamado en la última hora, para que nadie insista sin parar; lo anterior se borra
create table if not exists public.llamada_cuenta (
  de uuid not null references auth.users(id) on delete cascade,
  a uuid not null references auth.users(id) on delete cascade,
  cuando timestamptz not null default clock_timestamp()
);
create index if not exists ll_gente_user_idx on public.llamada_gente (user_id);
create index if not exists ll_gente_por_idx on public.llamada_gente (por);
create index if not exists ll_de_idx on public.llamadas (de);
create index if not exists ll_cuenta_idx on public.llamada_cuenta (de, cuando);
create index if not exists ll_cuenta_a_idx on public.llamada_cuenta (a);
alter table public.llamada_permisos enable row level security;
alter table public.llamadas enable row level security;
alter table public.llamada_gente enable row level security;
alter table public.llamada_cuenta enable row level security;
revoke all on public.llamada_permisos, public.llamadas, public.llamada_gente, public.llamada_cuenta from public, anon, authenticated;

-- ¿deja p_a que le llame p_b?
create or replace function public.ll_permite(p_a uuid, p_b uuid) returns boolean
language sql stable security definer set search_path to '' as $f$
  select p_a is not null and p_b is not null and p_a <> p_b and not public.is_blocked_pair(p_a, p_b) and exists (
    select 1 from public.llamada_permisos q where q.user_id = p_a and (
      ('sigo' = any(q.quien) and exists (select 1 from public.follows f where f.follower = p_a and f.followee = p_b))
      or ('colabora' = any(q.quien) and exists (select 1 from public.private_collab_miembros x
            join public.private_collab_miembros y on y.collab_id = x.collab_id and y.user_id = p_b and y.estado = 'active'
            join public.private_collabs c on c.id = x.collab_id and c.status = 'active'
            where x.user_id = p_a and x.estado = 'active'))
      or ('artistas' = any(q.quien) and not public.pc_oyente(p_b))
      or ('oyentes' = any(q.quien) and public.pc_oyente(p_b))))
$f$;

create or replace function public.ll_dentro_de(p_id uuid) returns table (u uuid, s text)
language sql stable security definer set search_path to '' as $f$
  select g.user_id, g.sid from public.llamada_gente g join public.llamadas l on l.id = g.llamada_id and l.inicio > now() - interval '4 hours'
   where g.llamada_id = p_id and g.estado = 'dentro' and g.visto_at > now() - interval '75 seconds'
$f$;

-- mensaje del servidor por el canal en directo; si falla, la llamada sigue y el aviso normal llega igual
create or replace function public.ll_di(p_tema text, p_ev text, p_msg jsonb) returns void
language plpgsql security definer set search_path to '' as $f$
begin perform realtime.send(p_msg, p_ev, p_tema, true); exception when others then null; end $f$;

create or replace function public.ll_ver() returns text[]
language sql stable security definer set search_path to '' as $f$
  select coalesce((select q.quien from public.llamada_permisos q where q.user_id = auth.uid()), '{}'::text[])
$f$;

create or replace function public.ll_poner(p_quien text[]) returns text[]
language plpgsql security definer set search_path to '' as $f$
declare v text[];
begin
  if auth.uid() is null then raise exception 'pc_no_session'; end if;
  select coalesce(array_agg(distinct x order by x), '{}') into v from unnest(coalesce(p_quien, '{}')) x;
  insert into public.llamada_permisos values (auth.uid(), v) on conflict (user_id) do update set quien = excluded.quien;
  return v;
end $f$;

create or replace function public.ll_puedo(p_user uuid) returns boolean
language sql stable security definer set search_path to '' as $f$
  select coalesce(public.es_premium(auth.uid()) and public.ll_permite(p_user, auth.uid()), false)
$f$;

-- a quién se puede llamar o invitar: gente que se conoce (se siguen o colaboran) y lo permite
create or replace function public.ll_lista() returns jsonb
language sql stable security definer set search_path to '' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('u', p.user_id, 'name', p.name, 'handle', p.handle, 'photo', p.photo, 'account_type', p.account_type) order by lower(coalesce(p.name, p.handle))), '[]'::jsonb)
    from (select x.u from (
        select f.followee u from public.follows f where f.follower = auth.uid()
        union select f.follower from public.follows f where f.followee = auth.uid()
        union select y.user_id from public.private_collab_miembros x join public.private_collab_miembros y on y.collab_id = x.collab_id and y.estado = 'active'
              where x.user_id = auth.uid() and x.estado = 'active') x
      where public.ll_permite(x.u, auth.uid()) limit 60) k join public.profiles p on p.user_id = k.u
$f$;

create or replace function public.ll_personas(p_id uuid) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select case when exists (select 1 from public.llamada_gente g where g.llamada_id = p_id and g.user_id = auth.uid()) then
    (select coalesce(jsonb_agg(jsonb_build_object('u', g.user_id, 'e', g.estado, 'name', p.name, 'handle', p.handle, 'photo', p.photo, 'account_type', p.account_type)), '[]'::jsonb)
       from public.llamada_gente g left join public.profiles p on p.user_id = g.user_id where g.llamada_id = p_id) end
$f$;

-- hace sonar a una persona: permiso, ritmo, aviso y timbre
create or replace function public.ll_timbra(p_id uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $f$
declare me uuid := auth.uid();
begin
  if not public.ll_permite(p_user, me) then raise exception 'll_no'; end if;
  if exists (select 1 from public.llamada_gente g, public.ll_dentro_de(g.llamada_id) d where g.user_id = p_user and g.estado = 'dentro' and g.llamada_id <> p_id and d.u = p_user) then raise exception 'll_ocupada'; end if;
  delete from public.llamada_cuenta where cuando < now() - interval '1 hour';
  if (select count(*) from public.llamada_cuenta k where k.de = me and k.a = p_user and k.cuando > now() - interval '10 minutes') >= 3
     or (select count(*) from public.llamada_cuenta k where k.de = me) >= 30 then raise exception 'll_espera'; end if;
  insert into public.llamada_cuenta (de, a) values (me, p_user);
  insert into public.llamada_gente (llamada_id, user_id, por) values (p_id, p_user, me)
    on conflict (llamada_id, user_id) do update set estado = 'suena', por = excluded.por, sid = null, visto_at = now();
  delete from public.notices n where n.user_id = p_user and n.kind = 'll_call' and n.from_user = me;
  perform public.pc_notify(p_user, 'll_call', me, p_id, '');
  perform public.ll_di('timbre:' || p_user, 'timbre', jsonb_build_object('k', 'suena', 'id', p_id));
end $f$;

create or replace function public.ll_datos(p_id uuid) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('id', p_id, 'gente', (select coalesce(jsonb_agg(jsonb_build_object('u', d.u, 's', d.s)), '[]'::jsonb) from public.ll_dentro_de(p_id) d), 'personas', public.ll_personas(p_id))
$f$;

create or replace function public.ll_entrar(p_id uuid, p_sid text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if p_sid is null or p_sid !~ '^[a-z0-9]{12,32}$' then raise exception 'pc_llamada_mal'; end if;
  perform 1 from public.llamadas where id = p_id for update;
  -- solo quien ha sido llamado o invitado, y mientras quede alguien dentro
  if not found or not exists (select 1 from public.llamada_gente g where g.llamada_id = p_id and g.user_id = me)
     or not exists (select 1 from public.ll_dentro_de(p_id) d where d.u <> me) then raise exception 'll_acabada'; end if;
  if exists (select 1 from public.ll_dentro_de(p_id) d where d.u <> me and public.is_blocked_pair(d.u, me)) then raise exception 'pc_blocked'; end if;
  if (select count(*) from public.ll_dentro_de(p_id) d where d.u <> me) >= 6 then raise exception 'pc_llamada_llena'; end if;
  update public.llamada_gente set estado = 'dentro', sid = p_sid, visto_at = now() where llamada_id = p_id and user_id = me;
  update public.notices set read = true where user_id = me and kind = 'll_call' and ref_id = p_id;
  -- si sonaba también en otro dispositivo, que calle
  perform public.ll_di('timbre:' || me, 'timbre', jsonb_build_object('k', 'fin', 'id', p_id));
  return public.ll_datos(p_id);
end $f$;

create or replace function public.ll_llama(p_user uuid, p_sid text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare me uuid := auth.uid(); v uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  if p_sid is null or p_sid !~ '^[a-z0-9]{12,32}$' then raise exception 'pc_llamada_mal'; end if;
  perform pg_advisory_xact_lock(hashtextextended(least(me, p_user)::text || greatest(me, p_user)::text, 7));
  -- si las dos personas se llaman a la vez, es la misma llamada
  select g.llamada_id into v from public.llamada_gente g, public.ll_dentro_de(g.llamada_id) d
   where g.user_id = me and g.estado = 'suena' and g.por = p_user and g.visto_at > now() - interval '45 seconds' and d.u = p_user limit 1;
  if v is not null then return public.ll_entrar(v, p_sid); end if;
  if not public.es_premium(me) then raise exception 'pc_llamada_pro'; end if;
  delete from public.llamadas l where l.de = me and not exists (select 1 from public.ll_dentro_de(l.id) d where d.u <> me);
  insert into public.llamadas (de) values (me) returning id into v;
  insert into public.llamada_gente (llamada_id, user_id, por, estado, sid) values (v, me, me, 'dentro', p_sid);
  perform public.ll_timbra(v, p_user);
  return public.ll_datos(v);
end $f$;

create or replace function public.ll_invitar(p_id uuid, p_user uuid) returns void
language plpgsql security definer set search_path to '' as $f$
begin
  perform 1 from public.llamadas where id = p_id for update;
  if not found or not exists (select 1 from public.ll_dentro_de(p_id) d where d.u = auth.uid()) then raise exception 'll_acabada'; end if;
  if exists (select 1 from public.ll_dentro_de(p_id) d where d.u = p_user) then return; end if;
  if exists (select 1 from public.ll_dentro_de(p_id) d where public.is_blocked_pair(d.u, p_user)) then raise exception 'll_no'; end if;
  if (select count(*) from public.ll_dentro_de(p_id)) >= 7 then raise exception 'pc_llamada_llena'; end if;
  perform public.ll_timbra(p_id, p_user);
end $f$;

-- ¿me está llamando alguien ahora?
create or replace function public.ll_suena() returns jsonb
language sql stable security definer set search_path to '' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.llamada_id, 'u', g.por, 'name', p.name, 'handle', p.handle, 'photo', p.photo, 'account_type', p.account_type,
      'n', (select count(*) from public.ll_dentro_de(g.llamada_id)), 'queda', ceil(extract(epoch from g.visto_at + interval '45 seconds' - now()))) order by g.visto_at desc), '[]'::jsonb)
    from public.llamada_gente g left join public.profiles p on p.user_id = g.por
   where g.user_id = auth.uid() and g.estado = 'suena' and g.visto_at > now() - interval '45 seconds'
     and not public.is_blocked_pair(g.por, g.user_id) and exists (select 1 from public.ll_dentro_de(g.llamada_id))
$f$;

create or replace function public.ll_rechazar(p_id uuid) returns void
language plpgsql security definer set search_path to '' as $f$
begin
  update public.llamada_gente set estado = 'fuera' where llamada_id = p_id and user_id = auth.uid() and estado = 'suena';
  if not found then return; end if;
  update public.notices set read = true where user_id = auth.uid() and kind = 'll_call' and ref_id = p_id;
  perform public.ll_di('llamada:' || p_id, 's', jsonb_build_object('k', 'no', 'u', auth.uid()));
  perform public.ll_di('timbre:' || auth.uid(), 'timbre', jsonb_build_object('k', 'fin', 'id', p_id));
end $f$;

create or replace function public.ll_sigue(p_id uuid, p_sid text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
begin
  update public.llamada_gente g set visto_at = now() where g.llamada_id = p_id and g.user_id = auth.uid() and g.sid = p_sid
     and exists (select 1 from public.ll_dentro_de(p_id) d where d.u = g.user_id);
  if not found then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('u', d.u, 's', d.s)), '[]'::jsonb) from public.ll_dentro_de(p_id) d);
end $f$;

create or replace function public.ll_salir(p_id uuid, p_sid text) returns void
language plpgsql security definer set search_path to '' as $f$
begin
  perform 1 from public.llamadas where id = p_id for update;
  update public.llamada_gente g set estado = 'fuera' where g.llamada_id = p_id and g.user_id = auth.uid() and g.sid = p_sid and g.estado = 'dentro';
  if not found then return; end if;
  if not exists (select 1 from public.ll_dentro_de(p_id)) then
    perform public.ll_di('timbre:' || g.user_id, 'timbre', jsonb_build_object('k', 'fin', 'id', p_id)) from public.llamada_gente g where g.llamada_id = p_id and g.estado = 'suena';
    delete from public.llamadas where id = p_id;
  end if;
end $f$;

-- para la función que reparte el enlace de red: ¿está esta persona en alguna llamada?
create or replace function public.llamada_estoy() returns boolean
language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.llamada_gente g, public.ll_dentro_de(g.llamada_id) d where g.user_id = auth.uid() and g.estado = 'dentro' and d.u = auth.uid())
      or exists (select 1 from public.private_collab_llamada_gente g, public.pc_llamada_dentro_de(g.collab_id) d where g.user_id = auth.uid() and d.u = auth.uid())
$f$;

create or replace function public.ll_canal(p_tema text, p_habla boolean) returns boolean
language plpgsql stable security definer set search_path to '' as $f$
begin
  if not p_habla and p_tema = 'timbre:' || auth.uid() then return true; end if;
  if public.pc_llamada_canal(p_tema) then return true; end if;
  if p_tema is null or p_tema !~ '^llamada:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then return false; end if;
  return exists (select 1 from public.ll_dentro_de(substr(p_tema, 9)::uuid) d where d.u = auth.uid());
end $f$;

revoke execute on function public.ll_permite(uuid,uuid), public.ll_dentro_de(uuid), public.ll_di(text,text,jsonb), public.ll_timbra(uuid,uuid), public.ll_datos(uuid) from public, anon, authenticated;
revoke execute on function public.ll_ver(), public.ll_poner(text[]), public.ll_puedo(uuid), public.ll_lista(), public.ll_personas(uuid), public.ll_entrar(uuid,text), public.ll_llama(uuid,text), public.ll_invitar(uuid,uuid), public.ll_suena(), public.ll_rechazar(uuid), public.ll_sigue(uuid,text), public.ll_salir(uuid,text), public.llamada_estoy(), public.ll_canal(text,boolean) from public, anon;
grant execute on function public.ll_ver(), public.ll_poner(text[]), public.ll_puedo(uuid), public.ll_lista(), public.ll_personas(uuid), public.ll_entrar(uuid,text), public.ll_llama(uuid,text), public.ll_invitar(uuid,uuid), public.ll_suena(), public.ll_rechazar(uuid), public.ll_sigue(uuid,text), public.ll_salir(uuid,text), public.llamada_estoy(), public.ll_canal(text,boolean) to authenticated;

create policy pc_llamada_oir on realtime.messages for select to authenticated
  using (extension = 'broadcast' and public.ll_canal((select realtime.topic()), false));
create policy pc_llamada_hablar on realtime.messages for insert to authenticated
  with check (extension = 'broadcast' and public.ll_canal((select realtime.topic()), true));
