-- Lyricist · Trofeos por canciones distribuidas. NO APLICAR hasta que Ricardo diga «publica».
-- Usa public.es_fundador(), public.is_blocked_pair() y public.account_roles, que ya existen.

create table public.verif_codigos (
  user_id uuid primary key references auth.users(id) on delete cascade,
  codigo text not null unique check (codigo ~ '^LYR-[2-9A-HJKMNP-Z]{8}$'),
  created_at timestamptz not null default now()
);
create table public.verif_intentos (
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index verif_intentos_idx on public.verif_intentos (user_id, at);

create table public.lanzamientos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null check (char_length(song_id) between 1 and 80),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120),
  created_at timestamptz not null default now(),
  unique (user_id, song_id)
);
create table public.lanzamiento_enlaces (
  id uuid primary key default gen_random_uuid(),
  lanzamiento_id uuid not null references public.lanzamientos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  plataforma text not null,
  clave text not null,                      -- identificador de la canción en la plataforma
  url text not null,                        -- dirección limpia, construida aquí
  estado text not null default 'pendiente' check (estado in ('pendiente','revision','verificado','rechazado')),
  metodo text check (metodo in ('codigo','manual')),
  prueba text check (char_length(prueba) <= 300),
  motivo text check (char_length(motivo) <= 200),
  verificado_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, plataforma, clave)
);
-- Un enlace verificado solo puede pertenecer a una cuenta.
create unique index lanz_enlace_unico on public.lanzamiento_enlaces (plataforma, clave) where estado = 'verificado';
create index lanz_enlaces_lanz_idx on public.lanzamiento_enlaces (lanzamiento_id);
create index lanz_enlaces_revision_idx on public.lanzamiento_enlaces (created_at) where estado = 'revision';

create table public.trofeos_lanzamiento (
  user_id uuid not null references auth.users(id) on delete cascade,
  trofeo text not null check (trofeo in ('rel1','rel3','rel5','plat2','rel10','rel25')),
  estado text not null check (estado in ('ganado','revision','rechazado')),
  at timestamptz not null default now(),
  primary key (user_id, trofeo)
);

-- Reconoce la plataforma y limpia la dirección. Sin resultado = no admitida.
create function public.leer_enlace(p_url text) returns table (plataforma text, clave text, url text)
language plpgsql immutable set search_path to '' as $$
declare u text := btrim(p_url); h text; p text; q text; m text[];
begin
  if u is null or char_length(u) > 400 or u !~ '^https://[!-~]+$' then return; end if;
  m := regexp_match(u, '^https://([A-Za-z0-9.-]+)(/[^?#]*)?(?:\?([^#]*))?(?:#.*)?$');
  if m is null then return; end if;
  h := regexp_replace(lower(m[1]), '^(www|m)\.', ''); p := regexp_replace(coalesce(m[2],'/'), '/+$', ''); q := coalesce(m[3],'');
  if h in ('youtube.com','music.youtube.com','youtu.be') then
    if h = 'youtu.be' then m := regexp_match(p, '^/([A-Za-z0-9_-]{11})$');
    elsif p = '/watch' then m := regexp_match('&'||q, '&v=([A-Za-z0-9_-]{11})(?:&|$)');
    else m := regexp_match(p, '^/shorts/([A-Za-z0-9_-]{11})$'); end if;
    if m is not null then return query select 'youtube', m[1], 'https://www.youtube.com/watch?v='||m[1]; end if;
  elsif h = 'soundcloud.com' then
    m := regexp_match(lower(p), '^/([a-z0-9_-]{1,80})/([a-z0-9_-]{1,160})$');
    if m is not null and m[2] not in ('sets','tracks','albums','likes','reposts','popular-tracks')
       and m[1] not in ('discover','search','you','stream','charts','pages') then
      return query select 'soundcloud', m[1]||'/'||m[2], 'https://soundcloud.com/'||m[1]||'/'||m[2]; end if;
  elsif h = 'open.spotify.com' then
    m := regexp_match(p, '^/(?:intl-[a-z-]+/)?(track|album)/([A-Za-z0-9]{22})$');
    if m is not null then return query select 'spotify', m[1]||'/'||m[2], 'https://open.spotify.com/'||m[1]||'/'||m[2]; end if;
  elsif h = 'music.apple.com' then
    m := regexp_match(p, '^/[a-z]{2}/(?:album|song)/(?:[^/]+/)?([0-9]{5,15})$');
    if m is not null then
      if ('&'||q) ~ '&i=[0-9]{5,15}(&|$)' then m[1] := (regexp_match('&'||q, '&i=([0-9]{5,15})'))[1];
        return query select 'apple', m[1], 'https://music.apple.com'||p||'?i='||m[1];
      else return query select 'apple', m[1], 'https://music.apple.com'||p; end if;
    end if;
  elsif h ~ '^music\.amazon\.(com|es|fr|de|it|co\.uk|com\.br|com\.mx)$' and p ~ '^/(albums|tracks)/[A-Z0-9]{8,14}$' then
    return query select 'amazon', substr(p,2), 'https://'||h||p;
  elsif h = 'deezer.com' then
    m := regexp_match(p, '^/(?:[a-z]{2}/)?(track|album)/([0-9]{3,15})$');
    if m is not null then return query select 'deezer', m[1]||'/'||m[2], 'https://www.deezer.com/'||m[1]||'/'||m[2]; end if;
  elsif h in ('tidal.com','listen.tidal.com') then
    m := regexp_match(p, '^/(?:browse/)?(track|album)/([0-9]{3,15})(?:/u)?$');
    if m is not null then return query select 'tidal', m[1]||'/'||m[2], 'https://tidal.com/browse/'||m[1]||'/'||m[2]; end if;
  elsif h = 'audiomack.com' then
    m := regexp_match(lower(p), '^/([a-z0-9_-]{1,80})/(song|album)/([a-z0-9_-]{1,160})$');
    if m is not null then return query select 'audiomack', m[1]||'/'||m[2]||'/'||m[3], 'https://audiomack.com/'||m[1]||'/'||m[2]||'/'||m[3]; end if;
  elsif h = 'boomplay.com' then
    m := regexp_match(p, '^/(songs|albums)/([0-9]{3,15})$');
    if m is not null then return query select 'boomplay', m[1]||'/'||m[2], 'https://www.boomplay.com/'||m[1]||'/'||m[2]; end if;
  elsif h ~ '^[a-z0-9-]{1,63}\.bandcamp\.com$' then
    m := regexp_match(lower(p), '^/(track|album)/([a-z0-9-]{1,160})$');
    if m is not null then return query select 'bandcamp', h||'/'||m[1]||'/'||m[2], 'https://'||h||'/'||m[1]||'/'||m[2]; end if;
  elsif h = 'tiktok.com' then
    m := regexp_match(p, '^/(@[A-Za-z0-9._]{2,40})/video/([0-9]{8,25})$');
    if m is not null then return query select 'tiktok', m[2], 'https://www.tiktok.com/'||m[1]||'/video/'||m[2]; end if;
  elsif h = 'instagram.com' then
    m := regexp_match(p, '^/(?:[A-Za-z0-9._]{1,40}/)?(?:p|reel)/([A-Za-z0-9_-]{5,20})$');
    if m is not null then return query select 'instagram', m[1], 'https://www.instagram.com/p/'||m[1]||'/'; end if;
  end if;
end $$;

-- Código personal: siempre el mismo para la misma cuenta.
create function public.mi_codigo_verificacion() returns text
language plpgsql security definer set search_path to '' as $$
declare v_uid uuid := (select auth.uid()); c text; b bytea; abc constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
begin
  if v_uid is null then raise exception 'no_sesion' using errcode = '42501'; end if;
  select codigo into c from public.verif_codigos where user_id = v_uid;
  if c is not null then return c; end if;
  for intento in 1..5 loop
    b := decode(replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'hex'); c := 'LYR-';
    for i in 0..5 loop c := c || substr(abc, 1 + get_byte(b,i) % 31, 1); end loop;
    for i in 16..17 loop c := c || substr(abc, 1 + get_byte(b,i) % 31, 1); end loop;
    insert into public.verif_codigos (user_id, codigo) values (v_uid, c) on conflict do nothing;
    select codigo into c from public.verif_codigos where user_id = v_uid;
    if c is not null then return c; end if;
  end loop;
  raise exception 'reintenta';
end $$;

-- Recalcula los trofeos de una cuenta. Los grandes esperan la revisión del fundador.
create function public.recalcular_trofeos(p_user uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare n int; pl int; r record;
begin
  perform pg_advisory_xact_lock(hashtextextended('trofeos:'||p_user::text, 0));
  select count(*), coalesce(max(k),0) into n, pl from (
    select e.lanzamiento_id, count(distinct e.plataforma) k from public.lanzamiento_enlaces e
    where e.user_id = p_user and e.estado = 'verificado' group by e.lanzamiento_id) x;
  for r in select * from (values ('rel1',n>=1,false),('rel3',n>=3,false),('rel5',n>=5,false),('plat2',pl>=2,false),
                                 ('rel10',n>=10,true),('rel25',n>=25,true)) v(id,cumple,grande) loop
    if not r.cumple then delete from public.trofeos_lanzamiento where user_id = p_user and trofeo = r.id;
    else insert into public.trofeos_lanzamiento (user_id, trofeo, estado)
      values (p_user, r.id, case when r.grande then 'revision' else 'ganado' end) on conflict do nothing;
    end if;
  end loop;
end $$;

create function public.anadir_enlace_lanzamiento(p_song text, p_titulo text, p_url text) returns uuid
language plpgsql security definer set search_path to '' as $$
declare v_uid uuid := (select auth.uid()); l record; v_l uuid; v_e uuid;
begin
  if v_uid is null then raise exception 'no_sesion' using errcode = '42501'; end if;
  if exists (select 1 from public.account_roles r where r.user_id = v_uid and r.account_type = 'listener') then raise exception 'solo_artistas'; end if;
  select * into l from public.leer_enlace(p_url);
  if l.plataforma is null then raise exception 'enlace_no_admitido'; end if;
  if (select count(*) from public.lanzamiento_enlaces where user_id = v_uid) >= 200 then raise exception 'demasiados'; end if;
  if exists (select 1 from public.lanzamiento_enlaces where plataforma = l.plataforma and clave = l.clave and estado = 'verificado') then
    raise exception 'enlace_ya_verificado'; end if;
  insert into public.lanzamientos (user_id, song_id, titulo) values (v_uid, p_song, left(btrim(p_titulo),120))
    on conflict (user_id, song_id) do update set titulo = excluded.titulo returning id into v_l;
  begin
    insert into public.lanzamiento_enlaces (lanzamiento_id, user_id, plataforma, clave, url)
      values (v_l, v_uid, l.plataforma, l.clave, l.url) returning id into v_e;
  exception when unique_violation then raise exception 'enlace_repetido'; end;
  return v_e;
end $$;

create function public.pedir_revision_enlace(p_enlace uuid, p_prueba text) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if (select count(*) from public.lanzamiento_enlaces where user_id = (select auth.uid()) and estado = 'revision') >= 20 then
    raise exception 'demasiadas_revisiones'; end if;
  update public.lanzamiento_enlaces set estado = 'revision', prueba = nullif(btrim(p_prueba),''), motivo = null
    where id = p_enlace and user_id = (select auth.uid()) and estado in ('pendiente','rechazado');
  if not found then raise exception 'no_permitido' using errcode = '42501'; end if;
end $$;

create function public.quitar_enlace_lanzamiento(p_enlace uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare v_uid uuid := (select auth.uid()); v_l uuid;
begin
  delete from public.lanzamiento_enlaces where id = p_enlace and user_id = v_uid returning lanzamiento_id into v_l;
  if v_l is null then raise exception 'no_permitido' using errcode = '42501'; end if;
  delete from public.lanzamientos l where l.id = v_l and not exists
    (select 1 from public.lanzamiento_enlaces e where e.lanzamiento_id = l.id);
  perform public.recalcular_trofeos(v_uid);
end $$;

-- Solo para la Edge Function verify-release (service_role).
create function public.verif_preparar(p_user uuid, p_enlace uuid) returns table (plataforma text, clave text, url text, codigo text)
language plpgsql security definer set search_path to '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('verif:'||p_user::text, 0));
  delete from public.verif_intentos i where i.at < now() - interval '1 day';
  if (select count(*) from public.verif_intentos i where i.user_id = p_user and i.at > now() - interval '1 hour') >= 10 then
    raise exception 'demasiados_intentos'; end if;
  insert into public.verif_intentos (user_id) values (p_user);
  return query select e.plataforma, e.clave, e.url, c.codigo
    from public.lanzamiento_enlaces e join public.verif_codigos c on c.user_id = e.user_id
    where e.id = p_enlace and e.user_id = p_user and e.estado <> 'verificado' and e.plataforma in ('youtube','soundcloud');
end $$;
create function public.verif_confirmar(p_user uuid, p_enlace uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  begin
    update public.lanzamiento_enlaces set estado = 'verificado', metodo = 'codigo', motivo = null, verificado_at = now()
      where id = p_enlace and user_id = p_user and estado <> 'verificado' and plataforma in ('youtube','soundcloud');
  exception when unique_violation then raise exception 'enlace_ya_verificado'; end;
  perform public.recalcular_trofeos(p_user);
end $$;

-- Panel del fundador.
create function public.revisiones_pendientes() returns table
  (tipo text, id uuid, user_id uuid, handle text, name text, titulo text, plataforma text, url text, prueba text, codigo text, trofeo text, at timestamptz)
language sql stable security definer set search_path to '' as $$
  select * from (
    select 'enlace', e.id, e.user_id, p.handle, p.name, l.titulo, e.plataforma, e.url, e.prueba, c.codigo, null::text, e.created_at
      from public.lanzamiento_enlaces e join public.lanzamientos l on l.id = e.lanzamiento_id
      left join public.profiles p on p.user_id = e.user_id left join public.verif_codigos c on c.user_id = e.user_id
      where e.estado = 'revision'
    union all
    select 'trofeo', null, t.user_id, p.handle, p.name, null, null, null, null, null, t.trofeo, t.at
      from public.trofeos_lanzamiento t left join public.profiles p on p.user_id = t.user_id where t.estado = 'revision') x
  where public.es_fundador() order by 12 limit 200;
$$;
create function public.enlaces_de_cuenta(p_user uuid) returns table (id uuid, titulo text, plataforma text, url text, metodo text, verificado_at timestamptz)
language sql stable security definer set search_path to '' as $$
  select e.id, l.titulo, e.plataforma, e.url, e.metodo, e.verificado_at from public.lanzamiento_enlaces e
  join public.lanzamientos l on l.id = e.lanzamiento_id
  where public.es_fundador() and e.user_id = p_user and e.estado = 'verificado' order by e.verificado_at;
$$;
create function public.resolver_enlace(p_enlace uuid, p_ok boolean, p_motivo text default null) returns void
language plpgsql security definer set search_path to '' as $$
declare v_user uuid;
begin
  if not public.es_fundador() then raise exception 'no_permitido' using errcode = '42501'; end if;
  begin
    update public.lanzamiento_enlaces set estado = case when p_ok then 'verificado' else 'rechazado' end,
      metodo = case when p_ok then 'manual' end, motivo = case when p_ok then null else left(p_motivo,200) end,
      verificado_at = case when p_ok then now() end
      where id = p_enlace and estado in ('revision','verificado') returning user_id into v_user;
  exception when unique_violation then raise exception 'enlace_ya_verificado'; end;
  if v_user is null then raise exception 'no_existe'; end if;
  perform public.recalcular_trofeos(v_user);
end $$;
create function public.resolver_trofeo(p_user uuid, p_trofeo text, p_ok boolean) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.es_fundador() then raise exception 'no_permitido' using errcode = '42501'; end if;
  update public.trofeos_lanzamiento set estado = case when p_ok then 'ganado' else 'rechazado' end, at = now()
    where user_id = p_user and trofeo = p_trofeo and trofeo in ('rel10','rel25');
  if not found then raise exception 'no_existe'; end if;
end $$;

-- Lo que ven los demás: solo los trofeos ganados de un perfil público y no bloqueado.
create function public.trofeos_de(p_user uuid) returns table (trofeo text, at timestamptz)
language sql stable security definer set search_path to '' as $$
  select t.trofeo, t.at from public.trofeos_lanzamiento t
  where t.user_id = p_user and t.estado = 'ganado' and (p_user = (select auth.uid()) or (
    exists (select 1 from public.profiles p where p.user_id = p_user and p.is_public)
    and not coalesce(public.is_blocked_pair(p_user, (select auth.uid())), false)))
  order by t.at;
$$;

alter table public.verif_codigos enable row level security;
alter table public.verif_intentos enable row level security;
alter table public.lanzamientos enable row level security;
alter table public.lanzamiento_enlaces enable row level security;
alter table public.trofeos_lanzamiento enable row level security;
create policy lanz_propios on public.lanzamientos for select to authenticated using (user_id = (select auth.uid()));
create policy lanz_enlaces_propios on public.lanzamiento_enlaces for select to authenticated using (user_id = (select auth.uid()));
create policy trofeos_propios on public.trofeos_lanzamiento for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.verif_codigos, public.verif_intentos, public.lanzamientos, public.lanzamiento_enlaces, public.trofeos_lanzamiento
  from public, anon, authenticated;
grant select on public.lanzamientos, public.lanzamiento_enlaces, public.trofeos_lanzamiento to authenticated;

revoke all on function public.leer_enlace(text), public.mi_codigo_verificacion(), public.recalcular_trofeos(uuid),
  public.anadir_enlace_lanzamiento(text,text,text), public.pedir_revision_enlace(uuid,text), public.quitar_enlace_lanzamiento(uuid),
  public.verif_preparar(uuid,uuid), public.verif_confirmar(uuid,uuid), public.revisiones_pendientes(), public.enlaces_de_cuenta(uuid),
  public.resolver_enlace(uuid,boolean,text), public.resolver_trofeo(uuid,text,boolean), public.trofeos_de(uuid)
  from public, anon, authenticated;
grant execute on function public.mi_codigo_verificacion(), public.anadir_enlace_lanzamiento(text,text,text),
  public.pedir_revision_enlace(uuid,text), public.quitar_enlace_lanzamiento(uuid), public.revisiones_pendientes(),
  public.enlaces_de_cuenta(uuid), public.resolver_enlace(uuid,boolean,text), public.resolver_trofeo(uuid,text,boolean) to authenticated;
grant execute on function public.trofeos_de(uuid) to anon, authenticated;
grant execute on function public.verif_preparar(uuid,uuid), public.verif_confirmar(uuid,uuid) to service_role;
