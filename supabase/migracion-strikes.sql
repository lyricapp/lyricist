-- Strikes: tres avisos por publicar o vender obras ajenas, o por trampas. Aplicar DESPUÉS de migracion-meritos-productor.sql.
-- Nunca se ponen solos: los pone la cuenta fundadora desde una denuncia, con motivo escrito. La persona lo ve y puede responder.
-- 1.º: se retira la obra. 2.º: además, 30 días sin publicar. 3.º: sin publicar, y a los 14 días la cuenta se puede eliminar.
begin;
set local lock_timeout='5s';

create table public.strikes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  numero smallint not null check (numero between 1 and 3),
  motivo text not null check (motivo in ('ajena','venta','trampa')),
  obra text not null default '' check (char_length(obra) <= 120),
  nota text not null check (char_length(nota) between 10 and 600),
  report_id uuid references public.reports(id) on delete set null,
  beat_id uuid, song_id text,
  at timestamptz not null default now(),
  retirado_at timestamptz,
  respuesta text check (char_length(respuesta) between 1 and 1000),
  respuesta_at timestamptz
);
create index strikes_user_idx on public.strikes (user_id);
create index strikes_report_idx on public.strikes (report_id);
-- La misma cuenta no puede volver a publicar el archivo retirado; quien sea su autor, sí.
create table public.beat_vetos (
  user_id uuid not null references auth.users(id) on delete cascade,
  etag text not null,
  strike_id uuid not null references public.strikes(id) on delete cascade,
  primary key (user_id, etag)
);
create index beat_vetos_strike_idx on public.beat_vetos (strike_id);
alter table public.strikes enable row level security;
alter table public.beat_vetos enable row level security;
revoke all on public.strikes, public.beat_vetos from public, anon, authenticated;
-- La persona lee los suyos, sin saber de qué denuncia vienen.
grant select (id, user_id, numero, motivo, obra, nota, at, retirado_at, respuesta, respuesta_at) on public.strikes to authenticated;
create policy strikes_lee on public.strikes for select to authenticated
  using ((select auth.uid()) = user_id or (select auth.uid()) = '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid);

-- Hasta cuándo no puede publicar. null = puede.
create function public.sancion_hasta(p_user uuid) returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when count(*) >= 3 then 'infinity'::timestamptz when count(*) = 2 and max(s.at) > now() - interval '30 days' then max(s.at) + interval '30 days' end
  from public.strikes s where s.user_id = p_user and s.retirado_at is null $$;

create function public.sin_sancion() returns trigger language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) end; n jsonb := to_jsonb(new);
begin
  if coalesce((select auth.role()), '') not in ('anon','authenticated') then return new; end if;
  if tg_table_name = 'beats' then
    if n->>'status' is distinct from 'published' or (o is not null and o->>'status' = 'published') then return new; end if;
    if exists (select 1 from public.beat_huellas h join public.beat_vetos v on v.user_id = new.user_id and v.etag in (h.etag, h.play) where h.path = n->>'path')
      then raise exception 'retirada' using errcode = 'P0001'; end if;
  elsif tg_table_name = 'public_songs' then
    -- Guardar lo que ya estaba publicado no se corta.
    if exists (select 1 from public.public_songs s where s.user_id = new.user_id and s.song_id = n->>'song_id') then return new; end if;
  end if;
  if public.sancion_hasta(new.user_id) > now() then raise exception 'sancion' using errcode = 'P0001'; end if;
  return new;
end $$;
-- «c_» para que vaya después de beats_bu: así mira el dueño y la ruta de verdad, no los que mande la petición.
create trigger c_sancion before insert or update on public.beats for each row execute function public.sin_sancion();
create trigger c_sancion before insert on public.public_songs for each row execute function public.sin_sancion();
create trigger c_sancion before insert on public.song_audio for each row execute function public.sin_sancion();

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline',
  'pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r']));

-- Los beats se denuncian con song_id «beat:<id>»: su título sale en el aviso.
create function public.denuncia_beat(p_song text) returns uuid language sql immutable set search_path = '' as $$
  select case when p_song ~ '^beat:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then substr(p_song, 6)::uuid end $$;
create function public.titulo_denuncia() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind = 'report' and new.ref = '' then
    new.ref := left(coalesce((select b.title from public.reports r join public.beats b on b.id = public.denuncia_beat(r.song_id) and b.user_id = r.target_user where r.id = new.ref_id), ''), 120);
  end if;
  return new;
end $$;
create trigger titulo_denuncia before insert on public.notices for each row execute function public.titulo_denuncia();

-- Lo que la cuenta fundadora ve al abrir una denuncia.
create function public.ver_strikes(p_report uuid) returns table (activos integer, obra text, de_denuncia uuid, retirado boolean, cerrable boolean)
language plpgsql stable security definer set search_path = '' as $$
declare r public.reports;
begin
  if (select auth.uid()) is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido'; end if;
  select * into r from public.reports x where x.id = p_report;
  if not found then return; end if;
  return query select (select count(*)::integer from public.strikes s where s.user_id = r.target_user and s.retirado_at is null),
    coalesce((select b.title from public.beats b where b.id = public.denuncia_beat(r.song_id) and b.user_id = r.target_user),
             (select p.title from public.public_songs p where p.user_id = r.target_user and p.song_id = r.song_id), ''),
    k.id, k.retirado_at is not null, public.puede_cerrar_cuenta(r.target_user)
    from (select 1) u left join lateral (select s.id, s.retirado_at from public.strikes s where s.report_id = p_report order by s.at desc limit 1) k on true;
end $$;

create function public.puede_cerrar_cuenta(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) = '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid and p_user <> (select auth.uid())
    and (select count(*) >= 3 and max(s.at) < now() - interval '14 days' from public.strikes s where s.user_id = p_user and s.retirado_at is null) $$;

create function public.poner_strike(p_report uuid, p_motivo text, p_nota text) returns smallint
language plpgsql security definer set search_path = '' as $$
declare r public.reports; n integer; k uuid; b public.beats; t text;
begin
  if (select auth.uid()) is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido'; end if;
  select * into r from public.reports x where x.id = p_report;
  if not found or r.target_user = (select auth.uid()) then raise exception 'no_hay_denuncia'; end if;
  perform pg_advisory_xact_lock(hashtextextended('strike' || r.target_user::text, 0));
  if exists (select 1 from public.strikes s where s.report_id = p_report and s.retirado_at is null) then raise exception 'ya_puesto'; end if;
  -- Varias obras descubiertas a la vez son un solo strike: la persona tiene que haber podido leer el anterior.
  if exists (select 1 from public.strikes s where s.user_id = r.target_user and s.retirado_at is null and s.at > now() - interval '24 hours') then raise exception 'muy_seguido'; end if;
  select count(*) into n from public.strikes s where s.user_id = r.target_user and s.retirado_at is null;
  if n >= 3 then raise exception 'ya_tres'; end if;
  select * into b from public.beats x where x.id = public.denuncia_beat(r.song_id) and x.user_id = r.target_user;
  select coalesce(b.title, (select p.title from public.public_songs p where p.user_id = r.target_user and p.song_id = r.song_id), '') into t;
  insert into public.strikes (user_id, numero, motivo, obra, nota, report_id, beat_id, song_id)
    values (r.target_user, n + 1, p_motivo, left(t, 120), btrim(p_nota), p_report, b.id, case when b.id is null then r.song_id end) returning id into k;
  if b.id is not null then
    insert into public.beat_vetos (user_id, etag, strike_id) select b.user_id, e, k from (select distinct unnest(array[h.etag, h.play]) e from public.beat_huellas h where h.path = b.path) z where e is not null on conflict do nothing;
    delete from public.beat_dueno d using public.beat_huellas h where h.path = b.path and d.etag in (h.etag, h.play) and d.user_id = b.user_id;
    update public.beats set status = 'paused' where id = b.id;
  elsif r.song_id is not null then
    update public.song_audio set hidden = true where user_id = r.target_user and song_id = r.song_id;
  end if;
  insert into public.notices (user_id, kind, from_name, ref, ref_id) values (r.target_user, 'strike', 'Lyricist', left(t, 120), k);
  return (n + 1)::smallint;
end $$;

-- Si la persona tenía razón: el strike deja de contar y la obra puede volver.
create function public.quitar_strike(p_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare s public.strikes;
begin
  if (select auth.uid()) is distinct from '3bc4c63b-08a4-4867-b89d-1e4f5282556e'::uuid then raise exception 'no_permitido'; end if;
  update public.strikes set retirado_at = now() where id = p_id and retirado_at is null returning * into s;
  if not found then return false; end if;
  delete from public.beat_vetos where strike_id = p_id;
  if s.song_id is not null then update public.song_audio set hidden = false where user_id = s.user_id and song_id = s.song_id; end if;
  insert into public.notices (user_id, kind, from_name, ref, ref_id) values (s.user_id, 'strike_no', 'Lyricist', s.obra, s.id);
  return true;
end $$;

create function public.responder_strike(p_id uuid, p_texto text) returns boolean language plpgsql security definer set search_path = '' as $$
declare s public.strikes; q record;
begin
  update public.strikes set respuesta = btrim(p_texto), respuesta_at = now()
    where id = p_id and user_id = (select auth.uid()) and retirado_at is null and respuesta is null and at > now() - interval '14 days' returning * into s;
  if not found then return false; end if;
  select name, handle into q from public.profiles where user_id = s.user_id;
  insert into public.notices (user_id, kind, from_name, from_handle, ref, ref_id)
    values ('3bc4c63b-08a4-4867-b89d-1e4f5282556e', 'strike_r', left(q.name, 60), left(q.handle, 30), s.obra, s.id);
  return true;
end $$;

revoke all on function public.sancion_hasta(uuid), public.sin_sancion(), public.denuncia_beat(text), public.titulo_denuncia(), public.ver_strikes(uuid), public.puede_cerrar_cuenta(uuid),
  public.poner_strike(uuid, text, text), public.quitar_strike(uuid), public.responder_strike(uuid, text) from public, anon, authenticated;
grant execute on function public.ver_strikes(uuid), public.puede_cerrar_cuenta(uuid), public.poner_strike(uuid, text, text), public.quitar_strike(uuid), public.responder_strike(uuid, text) to authenticated;
commit;
notify pgrst,'reload schema';
