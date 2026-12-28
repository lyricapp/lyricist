-- Lyricist · Quién puede enviar anuncios, y revisión antes de publicar.
-- Ajustes > Anuncios solo existe para la cuenta fundadora y para quien ella designe. Quien está designado ve
-- únicamente lo suyo, y nada de lo que envía sale en Explorar hasta que la cuenta fundadora lo aprueba.
begin;

create table public.anuncio_gestores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.anuncio_gestores enable row level security;
revoke all on public.anuncio_gestores from public, anon, authenticated, service_role;
grant select on public.anuncio_gestores to authenticated;
create policy anuncio_gestores_propio on public.anuncio_gestores for select to authenticated
  using (user_id = (select auth.uid()));

create function public.gestiona_anuncios() returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.anuncio_gestores g where g.user_id = (select auth.uid()));
$$;

-- lo que ya está publicado queda aprobado
alter table public.anuncios
  add column estado text not null default 'aprobado' check (estado in ('pendiente', 'aprobado', 'rechazado')),
  add column motivo text not null default '' check (char_length(motivo) <= 200),
  add constraint anuncios_created_by_fkey foreign key (created_by) references auth.users (id) on delete cascade;
create index anuncios_created_by on public.anuncios (created_by);
alter table public.banners_video
  add column estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobado', 'rechazado')),
  add column motivo text not null default '' check (char_length(motivo) <= 200);
update public.banners_video set estado = 'aprobado';

alter policy anuncios_read_pub on public.anuncios
  using (activo and estado = 'aprobado' and empieza_at <= now() and (termina_at is null or termina_at > now()));
create policy anuncios_gestor_ve on public.anuncios for select to authenticated
  using (created_by = (select auth.uid()) and (select public.gestiona_anuncios()));
create policy anuncios_gestor_envia on public.anuncios for insert to authenticated
  with check (created_by = (select auth.uid()) and (select public.gestiona_anuncios()));
create policy anuncios_gestor_cambia on public.anuncios for update to authenticated
  using (created_by = (select auth.uid()) and (select public.gestiona_anuncios()))
  with check (created_by = (select auth.uid()) and (select public.gestiona_anuncios()));
create policy anuncios_gestor_borra on public.anuncios for delete to authenticated
  using (created_by = (select auth.uid()) and (select public.gestiona_anuncios()));

-- El estado no lo decide quien envía: cualquier cambio de contenido vuelve a revisión. Pausar no.
create function public.anuncio_guarda() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  new.updated_at := clock_timestamp();
  if auth.uid() is null or public.es_fundador() then return new; end if;
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtextextended('anuncios:' || auth.uid()::text, 0));
    if (select count(*) from public.anuncios where created_by = auth.uid()) >= 20 then raise exception 'demasiados_anuncios'; end if;
    new.created_by := auth.uid(); new.created_at := now(); new.empieza_at := now();
    new.estado := 'pendiente'; new.motivo := '';
    return new;
  end if;
  new.id := old.id; new.created_by := old.created_by; new.created_at := old.created_at; new.empieza_at := old.empieza_at;
  if (new.titulo, new.texto, new.boton, new.destino, new.icono, new.termina_at)
     is distinct from (old.titulo, old.texto, old.boton, old.destino, old.icono, old.termina_at) then
    new.estado := 'pendiente'; new.motivo := '';
  else
    new.estado := old.estado; new.motivo := old.motivo;
  end if;
  return new;
end $$;
create trigger anuncio_guarda before insert or update on public.anuncios for each row execute function public.anuncio_guarda();

-- avisos en la campana
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in (
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r',
  'ad_invite','ad_rev','ad_ok','ad_no'));

create function public.anuncio_avisa() returns trigger language plpgsql security definer set search_path to '' as $$
declare p record;
begin
  if new.created_by is null then return null; end if;
  if new.estado = 'pendiente' and (tg_op = 'INSERT' or old.estado <> 'pendiente') then
    select name, handle into p from public.profiles where user_id = new.created_by;
    delete from public.notices where kind = 'ad_rev' and ref_id = new.id;
    insert into public.notices (user_id, kind, from_user, from_name, from_handle, ref, ref_id)
      select a.user_id, 'ad_rev', new.created_by, left(coalesce(p.name, ''), 60), left(coalesce(p.handle, ''), 30), left(new.titulo, 120), new.id
      from public.app_admins a where a.user_id <> new.created_by;
  elsif tg_op = 'UPDATE' and old.estado = 'pendiente' and new.estado <> 'pendiente' then
    delete from public.notices where user_id = new.created_by and kind in ('ad_ok', 'ad_no') and ref_id = new.id;
    insert into public.notices (user_id, kind, from_name, ref, ref_id)
      values (new.created_by, case when new.estado = 'aprobado' then 'ad_ok' else 'ad_no' end, 'Lyricist', left(new.titulo, 120), new.id);
  end if;
  return null;
end $$;
create trigger anuncio_avisa after insert or update of estado on public.anuncios for each row execute function public.anuncio_avisa();
create trigger anuncio_avisa after insert or update of estado on public.banners_video for each row execute function public.anuncio_avisa();
-- un anuncio borrado no deja avisos que no llevan a nada
create function public.anuncio_olvida() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  delete from public.notices where kind in ('ad_rev', 'ad_ok', 'ad_no') and ref_id = old.id;
  return null;
end $$;
create trigger anuncio_olvida after delete on public.anuncios for each row execute function public.anuncio_olvida();
create trigger anuncio_olvida after delete on public.banners_video for each row execute function public.anuncio_olvida();

-- Designar y retirar: solo la cuenta fundadora.
create function public.anuncio_gestor_poner(p_handle text) returns boolean language plpgsql security definer set search_path to '' as $$
declare v uuid; p record; nuevo boolean;
begin
  if not coalesce(public.es_ricardo(), false) then raise exception 'no_permitido' using errcode = '42501'; end if;
  select user_id into v from public.profiles where handle = lower(ltrim(btrim(p_handle), '@'));
  if v is null then raise exception 'usuario_no_existe'; end if;
  if v = auth.uid() then return false; end if;
  if (select count(*) from public.anuncio_gestores where user_id <> v) >= 10 then raise exception 'demasiados_gestores'; end if;
  insert into public.anuncio_gestores (user_id) values (v) on conflict do nothing returning true into nuevo;
  if coalesce(nuevo, false) and not public.is_blocked_pair(v, auth.uid()) then
    select name, handle into p from public.profiles where user_id = auth.uid();
    insert into public.notices (user_id, kind, from_user, from_name, from_handle)
      values (v, 'ad_invite', auth.uid(), left(coalesce(p.name, ''), 60), left(coalesce(p.handle, ''), 30));
  end if;
  return coalesce(nuevo, false);
end $$;
-- Al retirar a alguien pierde la sección. Lo suyo que ya estaba publicado sigue hasta que la cuenta fundadora lo quite.
create function public.anuncio_gestor_quitar(p_user uuid) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not coalesce(public.es_ricardo(), false) then raise exception 'no_permitido' using errcode = '42501'; end if;
  delete from public.anuncio_gestores where user_id = p_user;
  delete from public.notices where user_id = p_user and kind = 'ad_invite';
end $$;
-- Lo que hace falta para decidir y nada más: nombre público, si sigue designado y cuánto tiene pendiente y publicado.
create function public.anuncio_equipo() returns table (user_id uuid, handle text, name text, gestor boolean, pendientes integer, publicados integer)
language sql stable security definer set search_path to '' as $$
  with t as (select a.created_by u, a.estado from public.anuncios a union all select b.created_by, b.estado from public.banners_video b),
  q as (select g.user_id u from public.anuncio_gestores g union select t.u from t where t.u is not null)
  select q.u, p.handle, p.name, exists (select 1 from public.anuncio_gestores g where g.user_id = q.u),
    (select count(*)::int from t where t.u = q.u and t.estado = 'pendiente'),
    (select count(*)::int from t where t.u = q.u and t.estado = 'aprobado')
  from q left join public.profiles p on p.user_id = q.u
  where public.es_fundador() and q.u <> auth.uid() order by p.name;
$$;
-- p_visto: la versión que se estaba mirando. Si cambió mientras tanto, no se aprueba a ciegas.
create function public.anuncio_revisar(p_id uuid, p_video boolean, p_visto timestamptz, p_ok boolean, p_motivo text default '') returns boolean
language plpgsql security definer set search_path to '' as $$
declare n integer; e text := case when p_ok then 'aprobado' else 'rechazado' end; m text := case when p_ok then '' else left(btrim(coalesce(p_motivo, '')), 200) end;
begin
  if not public.es_fundador() then raise exception 'no_permitido' using errcode = '42501'; end if;
  if p_ok is null then raise exception 'falta_decision'; end if;
  if p_video then
    update public.banners_video set estado = e, motivo = m, updated_at = clock_timestamp() where id = p_id and estado = 'pendiente' and updated_at = p_visto;
  else
    update public.anuncios set estado = e, motivo = m where id = p_id and estado = 'pendiente' and updated_at = p_visto;
  end if;
  get diagnostics n = row_count;
  if n > 0 then delete from public.notices where kind = 'ad_rev' and ref_id = p_id; end if;
  return n > 0;
end $$;

revoke all on function public.gestiona_anuncios(), public.anuncio_guarda(), public.anuncio_avisa(), public.anuncio_olvida(), public.anuncio_gestor_poner(text),
  public.anuncio_gestor_quitar(uuid), public.anuncio_equipo(), public.anuncio_revisar(uuid, boolean, timestamptz, boolean, text) from public, anon, authenticated, service_role;
grant execute on function public.gestiona_anuncios(), public.anuncio_gestor_poner(text), public.anuncio_gestor_quitar(uuid),
  public.anuncio_equipo(), public.anuncio_revisar(uuid, boolean, timestamptz, boolean, text) to authenticated;
commit;
