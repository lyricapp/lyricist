-- Lyricist · Ecosistema: avisar a los seguidores de un vídeo nuevo y contar los toques por red.
-- Va después de migracion-venta-beats.sql (parte de su lista de tipos de aviso).
begin;

-- ============ 1) Avisar a los seguidores ============
create table public.eco_avisos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pieza text not null check (pieza ~ '^(yt:[A-Za-z0-9_-]{6,20}|tt:[0-9]{8,25}|ig:(p|reel|tv)/[A-Za-z0-9_-]{5,40})$'),
  titulo text not null default '' check (char_length(titulo) <= 80),
  created_at timestamptz not null default now(),
  unique (user_id, pieza)                    -- cada vídeo se avisa una sola vez
);
create index eco_avisos_at on public.eco_avisos (user_id, created_at desc);
alter table public.eco_avisos enable row level security;
revoke all on public.eco_avisos from public, anon, authenticated;
grant select on public.eco_avisos to authenticated;
grant select, delete on public.eco_avisos to service_role;
create policy eco_avisos_suyos on public.eco_avisos for select to authenticated using (user_id = (select auth.uid()));

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in ('dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev','ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no','venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin','eco_new'));

-- La pieza tiene que estar en su ecosistema publicado; el título de YouTube sale de lo que leyó el servidor, nunca de la app.
create function public.eco_avisar(p_pieza text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare yo uuid := (select auth.uid()); p public.profiles; red text := left(p_pieza, 2); cod text := substr(p_pieza, 4); tit text; aviso uuid; n integer;
begin
  if yo is null then raise exception 'sesion' using errcode = 'P0001'; end if;
  select * into p from public.profiles where user_id = yo and is_public and account_type is distinct from 'listener';
  if not found then raise exception 'perfil' using errcode = 'P0001'; end if;
  if p_pieza is null or p_pieza !~ '^(yt:[A-Za-z0-9_-]{6,20}|tt:[0-9]{8,25}|ig:(p|reel|tv)/[A-Za-z0-9_-]{5,40})$' then raise exception 'pieza' using errcode = 'P0001'; end if;
  if red = 'yt' then
    -- vídeo leído de YouTube, y de un canal que esta persona enlaza en su perfil
    select left(v.value ->> 'titulo', 80) into tit
      from public.eco_cache c, jsonb_array_elements(case when jsonb_typeof(c.datos -> 'lista') = 'array' then c.datos -> 'lista' else '[]'::jsonb end) v
     where v.value ->> 'id' = cod and exists (select 1 from jsonb_array_elements_text(p.links) l
       where (c.clave like '@%' and lower(l) ~ '^https?://(www\.|m\.)?youtube\.com/@' and split_part(split_part(split_part(lower(l), 'youtube.com/', 2), '/', 1), '?', 1) = c.clave)
          or (c.clave like 'id:%' and split_part(split_part(split_part(l, '/channel/', 2), '/', 1), '?', 1) = substr(c.clave, 4))
          or (c.clave like 'u:%' and split_part(split_part(split_part(lower(l), '/user/', 2), '/', 1), '?', 1) = substr(c.clave, 3)))
     limit 1;
    if tit is null then raise exception 'pieza' using errcode = 'P0001'; end if;
  else
    if not coalesce((p.trophies -> 'eco' -> red) ? cod, false) then raise exception 'pieza' using errcode = 'P0001'; end if;
    tit := case red when 'tt' then 'TikTok' else 'Instagram' end;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('eco_avisar' || yo::text, 0));
  if exists (select 1 from public.eco_avisos a where a.user_id = yo and a.pieza = p_pieza) then raise exception 'ya' using errcode = 'P0001'; end if;
  if exists (select 1 from public.eco_avisos a where a.user_id = yo and a.created_at > now() - interval '24 hours') then raise exception 'espera' using errcode = 'P0001'; end if;
  insert into public.eco_avisos (user_id, pieza, titulo) values (yo, p_pieza, tit) returning id into aviso;
  insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
    select f.follower, 'eco_new', yo, p.name, p.handle, tit, aviso from public.follows f
     where f.followee = yo and f.follower <> yo
       and not exists (select 1 from public.user_blocks b where (b.blocker = yo and b.blocked = f.follower) or (b.blocker = f.follower and b.blocked = yo));
  get diagnostics n = row_count;
  return jsonb_build_object('id', aviso, 'n', n);
end $$;

-- ============ 2) Toques por red: un número por día, sin guardar quién ============
create table public.eco_toques (
  user_id uuid not null references auth.users(id) on delete cascade,
  red text not null check (red in ('yt','tt','ig','sp','am','sc','px')),   -- px: enlace del próximo concierto o lanzamiento
  dia date not null default current_date,
  n integer not null default 0 check (n >= 0),
  primary key (user_id, red, dia)
);
alter table public.eco_toques enable row level security;
revoke all on public.eco_toques from public, anon, authenticated;
grant select on public.eco_toques to authenticated;
grant select, delete on public.eco_toques to service_role;
create policy eco_toques_suyos on public.eco_toques for select to authenticated using (user_id = (select auth.uid()));

create function public.eco_toque(p_handle text, p_red text) returns void
language plpgsql security definer set search_path to '' as $$
declare d uuid;
begin
  if p_red is null or p_red not in ('yt','tt','ig','sp','am','sc','px') then return; end if;
  select user_id into d from public.profiles where handle = p_handle and is_public;
  if d is null or d = (select auth.uid()) then return; end if;
  insert into public.eco_toques as t (user_id, red, n) values (d, p_red, 1)
    on conflict (user_id, red, dia) do update set n = least(t.n + 1, 1000000);
end $$;

revoke all on function public.eco_avisar(text), public.eco_toque(text, text) from public, anon, authenticated;
grant execute on function public.eco_avisar(text) to authenticated;
grant execute on function public.eco_toque(text, text) to anon, authenticated;
commit;
