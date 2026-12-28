-- Comentarios por verso en las colaboraciones privadas, escritos o de voz.
-- Solo los ven las dos personas de la colaboración. Se escribe únicamente por estas funciones: quién lo dice y cuándo lo pone
-- el servidor. Las notas de voz van en su propia tabla: se piden solo al escucharlas y desaparecen con el comentario.
begin;

alter table public.private_collabs add column if not exists comentarios_at timestamptz;

-- un comentario avisa a la otra persona sin contar como cambio de la letra
create or replace function public.pc_touch()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if new.comentarios_at is distinct from old.comentarios_at
     and to_jsonb(new) - 'comentarios_at' - 'updated_at' = to_jsonb(old) - 'comentarios_at' - 'updated_at' then
    new.updated_at = old.updated_at;
  else
    new.updated_at = now();
  end if;
  return new;
end;
$function$;

create table public.private_collab_comentarios (
  id uuid primary key default gen_random_uuid(),
  collab_id uuid not null references public.private_collabs(id) on delete cascade,
  padre uuid references public.private_collab_comentarios(id) on delete cascade,
  autor uuid not null references auth.users(id) on delete cascade,
  hoja text not null check (char_length(hoja) between 1 and 60),
  linea integer not null check (linea between 0 and 20000),
  verso text not null check (char_length(verso) between 1 and 300),
  texto text not null default '' check (char_length(texto) <= 600),
  voz_seg numeric(4,1) check (voz_seg > 0 and voz_seg <= 61),
  onda text check (onda ~ '^[0-9]{8,64}$'),
  borrado boolean not null default false,
  resuelto_at timestamptz,
  resuelto_por uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (borrado or voz_seg is not null or btrim(texto) <> '')
);
create index private_collab_comentarios_collab_idx on public.private_collab_comentarios (collab_id, created_at);
create index private_collab_comentarios_padre_idx on public.private_collab_comentarios (padre);
create index private_collab_comentarios_autor_idx on public.private_collab_comentarios (autor);
create index private_collab_comentarios_resuelto_idx on public.private_collab_comentarios (resuelto_por);

create table public.private_collab_voces (
  comentario_id uuid primary key references public.private_collab_comentarios(id) on delete cascade,
  datos text not null check (char_length(datos) between 200 and 560000 and datos ~ '^[A-Za-z0-9+/]+={0,2}$')
);
alter table public.private_collab_voces alter column datos set storage external;

alter table public.private_collab_comentarios enable row level security;
alter table public.private_collab_voces enable row level security;
revoke all on public.private_collab_comentarios, public.private_collab_voces from anon, authenticated;
grant select on public.private_collab_comentarios, public.private_collab_voces to authenticated;

-- quien puede leer la colaboración lee sus comentarios: se apoya en las reglas de private_collabs
create policy pcc_leer on public.private_collab_comentarios for select to authenticated
  using (exists (select 1 from public.private_collabs c where c.id = collab_id));
create policy pcv_leer on public.private_collab_voces for select to authenticated
  using (exists (select 1 from public.private_collab_comentarios m where m.id = comentario_id));

-- NOTAS DE VOZ: reservadas para Pro y, por ahora, apagadas para todo el mundo. Para abrirlas a Pro, cambiar «false» por
-- «public.es_premium(p_uid)» y VOZ en comenta.js. Escuchar una nota ya enviada no depende del plan.
create or replace function public.pc_puede_voz(p_uid uuid)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$ select false; $function$;
revoke execute on function public.pc_puede_voz(uuid) from public, anon, authenticated;

create or replace function public.pc_comentar(p_id uuid, p_hoja text, p_linea integer, p_verso text, p_texto text,
                                              p_padre uuid default null, p_voz text default null,
                                              p_seg numeric default null, p_onda text default null)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); c record; r record; otro uuid; nuevo uuid;
begin
  if me is null then raise exception 'pc_no_session'; end if;
  select * into c from public.private_collabs where id = p_id for update;
  if not found or (me <> c.owner_id and me is distinct from c.guest_id) then raise exception 'pc_not_found'; end if;
  if c.status <> 'active' then raise exception 'pc_not_active'; end if;
  if not public.pc_is_artist(me) then raise exception 'pc_listener'; end if;
  if public.is_blocked_pair(c.owner_id, c.guest_id) then raise exception 'pc_blocked'; end if;
  if p_voz is not null and not public.pc_puede_voz(me) then raise exception 'pc_voz_pro'; end if;
  if p_padre is not null then
    select * into r from public.private_collab_comentarios where id = p_padre and collab_id = p_id and padre is null;
    if not found then raise exception 'pc_com_gone'; end if;
    p_hoja := r.hoja; p_linea := r.linea; p_verso := r.verso;
  end if;
  if (select count(*) from public.private_collab_comentarios m where m.autor = me and m.created_at > now() - interval '10 minutes') >= 40
     or (select count(*) from public.private_collab_comentarios m where m.collab_id = p_id) >= 600 then
    raise exception 'pc_com_many';
  end if;
  if p_voz is not null and (select count(*) from public.private_collab_comentarios m
                            where m.collab_id = p_id and m.voz_seg is not null and not m.borrado) >= 40 then
    raise exception 'pc_voz_many';
  end if;
  insert into public.private_collab_comentarios (collab_id, padre, autor, hoja, linea, verso, texto, voz_seg, onda)
  values (p_id, p_padre, me, p_hoja, p_linea, left(p_verso, 300), btrim(coalesce(p_texto, '')),
          case when p_voz is not null then coalesce(p_seg, 1) end, case when p_voz is not null then p_onda end)
  returning id into nuevo;
  if p_voz is not null then insert into public.private_collab_voces values (nuevo, p_voz); end if;
  -- una respuesta vuelve a abrir la conversación
  if p_padre is not null then
    update public.private_collab_comentarios set resuelto_at = null, resuelto_por = null where id = p_padre and resuelto_at is not null;
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = p_id;
  -- un solo aviso mientras no lo haya leído, para no llenarle la bandeja
  otro := case when me = c.owner_id then c.guest_id else c.owner_id end;
  if not exists (select 1 from public.notices n where n.user_id = otro and n.kind = 'pc_comment' and n.ref_id = p_id and not coalesce(n.read, false)) then
    perform public.pc_notify(otro, 'pc_comment', me, p_id, c.title);
  end if;
  return nuevo;
end;
$function$;

-- resolver o volver a abrir: cualquiera de las dos personas
create or replace function public.pc_com_resolver(p_com uuid, p_si boolean)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); v uuid;
begin
  select c.id into v from public.private_collab_comentarios m join public.private_collabs c on c.id = m.collab_id
   where m.id = p_com and m.padre is null and c.status = 'active' and me in (c.owner_id, c.guest_id)
     and not public.is_blocked_pair(c.owner_id, c.guest_id);
  if me is null or v is null then raise exception 'pc_com_gone'; end if;
  update public.private_collab_comentarios
     set resuelto_at = case when p_si then now() end, resuelto_por = case when p_si then me end where id = p_com;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = v;
end;
$function$;

-- cada persona borra solo lo suyo. Si la otra ya había respondido, se queda el hueco para no llevarse sus respuestas
create or replace function public.pc_com_borrar(p_com uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare me uuid := auth.uid(); m record;
begin
  select * into m from public.private_collab_comentarios where id = p_com and autor = me;
  if me is null or not found then raise exception 'pc_com_gone'; end if;
  if exists (select 1 from public.private_collab_comentarios h where h.padre = p_com) then
    delete from public.private_collab_voces where comentario_id = p_com;
    update public.private_collab_comentarios set borrado = true, texto = '', voz_seg = null, onda = null where id = p_com;
  else
    delete from public.private_collab_comentarios where id = p_com;
    delete from public.private_collab_comentarios p where p.id = m.padre and p.borrado
      and not exists (select 1 from public.private_collab_comentarios h where h.padre = p.id);
  end if;
  update public.private_collabs set comentarios_at = clock_timestamp() where id = m.collab_id;
end;
$function$;

revoke execute on function public.pc_comentar(uuid, text, integer, text, text, uuid, text, numeric, text) from public, anon;
revoke execute on function public.pc_com_resolver(uuid, boolean) from public, anon;
revoke execute on function public.pc_com_borrar(uuid) from public, anon;
grant execute on function public.pc_comentar(uuid, text, integer, text, text, uuid, text, numeric, text) to authenticated;
grant execute on function public.pc_com_resolver(uuid, boolean) to authenticated;
grant execute on function public.pc_com_borrar(uuid) to authenticated;

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind = any (array[
  'dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published',
  'pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev',
  'ad_ok','ad_no','pc_comment']));
commit;
