-- Lyricist · Venta de beats con confirmación manual.
-- NO APLICAR hasta que Ricardo diga «publica».
-- Lyricist no toca el dinero: quien compra paga directamente a quien produce. Lo que se retiene es el archivo:
-- el beat entero vive en R2 bajo venta/ y solo se entrega cuando quien produce marca «Recibido».
-- La venta nace CERRADA: hasta que ventas_ajuste.abierta sea true solo venden las cuentas de app_admins.
-- Orden: 1) esta migración, 2) beats-r2, delete-account y send-push, 3) la app. Se deshace con deshacer-venta-beats.sql.
begin;

create table public.ventas_ajuste (uno boolean primary key default true check (uno), abierta boolean not null default false);
insert into public.ventas_ajuste default values;
alter table public.ventas_ajuste enable row level security;
revoke all on public.ventas_ajuste from anon, authenticated;

create table public.beat_tienda (
  beat_id uuid primary key references public.beats(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  archivo text not null unique check (char_length(archivo) <= 200),
  precio numeric(12,2) not null check (precio > 0 and precio <= 10000000),
  moneda text not null check (moneda ~ '^[A-Z]{3}$'),
  licencia text not null check (licencia in ('uso','excl')),
  vendido boolean not null default false,
  entregas integer not null default 0,
  created_at timestamptz not null default now(),
  check (moneda not in ('XAF','XOF','UGX','RWF','CLP') or precio = trunc(precio))
);
create index beat_tienda_user_idx on public.beat_tienda (user_id);
alter table public.beat_tienda enable row level security;
revoke all on public.beat_tienda from anon, authenticated;
grant select on public.beat_tienda to anon, authenticated;
-- La subconsulta pasa por las reglas de beats: se ve el precio de los beats que se pueden ver.
create policy beat_tienda_read on public.beat_tienda for select to anon, authenticated
  using (exists (select 1 from public.beats b where b.id = beat_id));

-- Cómo cobra cada quien: solo lo ve su dueño, y quien tiene una compra en curso a través de compra_ver.
create table public.beat_cobros (
  user_id uuid primary key references auth.users(id) on delete cascade,
  metodos jsonb not null default '[]' check (jsonb_typeof(metodos) = 'array' and jsonb_array_length(metodos) <= 8),
  updated_at timestamptz not null default now()
);
alter table public.beat_cobros enable row level security;
revoke all on public.beat_cobros from anon, authenticated;
grant select on public.beat_cobros to authenticated;
create policy beat_cobros_read on public.beat_cobros for select to authenticated using ((select auth.uid()) = user_id);

-- Los nombres, el título, el precio y la licencia se copian: la compra vale aunque luego cambien o se borren.
create table public.beat_compras (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  beat_id uuid references public.beats(id) on delete set null,
  comprador uuid references auth.users(id) on delete set null,
  productor uuid references auth.users(id) on delete set null,
  comprador_nombre text not null default '',
  productor_nombre text not null default '',
  titulo text not null,
  archivo text not null,
  precio numeric(12,2) not null,
  moneda text not null,
  licencia text not null,
  metodo text,
  estado text not null default 'abierta' check (estado in ('abierta','pagada','disputa','entregada','cancelada')),
  created_at timestamptz not null default now(),
  caduca_at timestamptz not null default now() + interval '48 hours',
  pagada_at timestamptz,
  disputa_at timestamptz,
  entregada_at timestamptz,
  updated_at timestamptz not null default now()
);
create index beat_compras_comprador_idx on public.beat_compras (comprador, created_at desc);
create index beat_compras_productor_idx on public.beat_compras (productor, created_at desc);
create index beat_compras_beat_idx on public.beat_compras (beat_id);
create index beat_compras_archivo_idx on public.beat_compras (archivo);

create table public.beat_compra_pasos (
  id bigint generated always as identity primary key,
  compra_id uuid not null references public.beat_compras(id) on delete cascade,
  quien uuid references auth.users(id) on delete set null,
  que text not null,
  nota text not null default '' check (char_length(nota) <= 500),
  prueba text check (char_length(prueba) <= 200),
  at timestamptz not null default now()
);
create index beat_compra_pasos_idx on public.beat_compra_pasos (compra_id, id);
create index beat_compra_pasos_quien_idx on public.beat_compra_pasos (quien);
create index beat_compra_pasos_prueba_idx on public.beat_compra_pasos (prueba) where prueba is not null;

create function public.venta_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) $$;

alter table public.beat_compras enable row level security;
alter table public.beat_compra_pasos enable row level security;
revoke all on public.beat_compras, public.beat_compra_pasos from anon, authenticated;
grant select on public.beat_compras to authenticated;
create policy beat_compras_read on public.beat_compras for select to authenticated
  using ((select auth.uid()) in (comprador, productor) or (estado = 'disputa' and (select public.venta_admin())));

create function public.puede_vender(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select p_user is not null and ((select abierta from public.ventas_ajuste) or exists (select 1 from public.app_admins a where a.user_id = p_user)) $$;

-- Lo que la app necesita saber para enseñar o no la venta.
create function public.ventas_estado() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('vendo', public.puede_vender((select auth.uid())), 'admin', public.venta_admin()) $$;

create function public.guardar_cobros(p_metodos jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); m jsonb;
begin
  if u is null then raise exception 'sesion' using errcode = '42501'; end if;
  if jsonb_typeof(p_metodos) is distinct from 'array' or jsonb_array_length(p_metodos) > 8 then raise exception 'metodos' using errcode = '22023'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('t', t, 'd', d, 'n', n) order by o), '[]') into m from (
    select o, e->>'t' t, left(btrim(coalesce(e->>'d', '')), 120) d, left(btrim(coalesce(e->>'n', '')), 120) n
    from jsonb_array_elements(p_metodos) with ordinality x(e, o)) z
  where t in ('bizum','banco','muni','orange','momo','wave','mpesa','airtel','paypal','wise','revolut','efectivo','otro') and (d <> '' or t = 'efectivo');
  if m = '[]' and exists (select 1 from public.beat_tienda s join public.beats b on b.id = s.beat_id where s.user_id = u and b.status = 'published' and not s.vendido)
    then raise exception 'sin_cobro' using errcode = 'P0001'; end if;
  insert into public.beat_cobros (user_id, metodos) values (u, m) on conflict (user_id) do update set metodos = excluded.metodos, updated_at = now();
  return m;
end $$;

-- El beat se crea en borrador con el adelanto; aquí recibe precio y archivo, y se publica todo de una vez.
create function public.beat_a_la_venta(p_beat uuid, p_archivo text, p_precio numeric, p_moneda text, p_licencia text, p_publicar boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); b public.beats; h public.beat_huellas;
begin
  if not public.puede_vender(u) then raise exception 'venta_cerrada' using errcode = 'P0001'; end if;
  select * into b from public.beats where id = p_beat and user_id = u for update;
  if not found or b.status <> 'draft' then raise exception 'beat' using errcode = '42501'; end if;
  if not exists (select 1 from public.beat_cobros c where c.user_id = u and c.metodos <> '[]') then raise exception 'sin_cobro' using errcode = 'P0001'; end if;
  if p_archivo !~ ('^' || u::text || '/v-') then raise exception 'archivo' using errcode = '42501'; end if;
  select * into h from public.beat_huellas x where x.path = p_archivo and x.user_id = u;
  if not found then raise exception 'sin_huella' using errcode = 'P0001'; end if;
  insert into public.beat_dueno (etag, user_id) values (h.etag, u) on conflict (etag) do nothing;
  if exists (select 1 from public.beat_dueno d where d.etag = h.etag and d.user_id <> u) then raise exception 'beat_ajeno' using errcode = 'P0001'; end if;
  -- Un beat retirado por denuncia o comprado a otra persona no vuelve por esta puerta.
  if exists (select 1 from public.beat_vetos v where v.user_id = u and v.etag = h.etag) then raise exception 'retirada' using errcode = 'P0001'; end if;
  insert into public.beat_tienda (beat_id, user_id, archivo, precio, moneda, licencia) values (p_beat, u, p_archivo, p_precio, p_moneda, p_licencia);
  if p_publicar then update public.beats set status = 'published' where id = p_beat; end if;
end $$;

create function public.beat_cambiar_venta(p_beat uuid, p_precio numeric, p_moneda text, p_licencia text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.beat_tienda set precio = p_precio, moneda = p_moneda, licencia = p_licencia where beat_id = p_beat and user_id = auth.uid() and not vendido;
  if not found then raise exception 'beat' using errcode = '42501'; end if;
end $$;

create function public.compra_viva(c public.beat_compras) returns boolean language sql stable set search_path = '' as $$
  select c.estado in ('pagada','disputa') or (c.estado = 'abierta' and c.caduca_at > now()) $$;

create function public.compra_paso(p_compra uuid, p_que text, p_nota text, p_prueba text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.beat_compra_pasos where compra_id = p_compra) >= 60 then raise exception 'demasiado' using errcode = 'P0001'; end if;
  insert into public.beat_compra_pasos (compra_id, quien, que, nota, prueba) values (p_compra, auth.uid(), p_que, left(btrim(coalesce(p_nota, '')), 500), p_prueba);
end $$;

create function public.comprar_beat(p_beat uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); s public.beat_tienda; b public.beats; c uuid; cod text; a constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; r bytea;
begin
  if u is null then raise exception 'sesion' using errcode = '42501'; end if;
  select * into s from public.beat_tienda where beat_id = p_beat for update;
  if not found then raise exception 'beat' using errcode = 'P0001'; end if;
  select * into b from public.beats where id = p_beat;
  if s.user_id = u then raise exception 'propio' using errcode = 'P0001'; end if;
  -- Si ya hay una compra suya en curso o entregada, se vuelve a ella.
  select x.id into c from public.beat_compras x where x.beat_id = p_beat and x.comprador = u and (public.compra_viva(x) or x.estado = 'entregada') order by x.created_at desc limit 1;
  if found then return c; end if;
  if s.vendido or b.status <> 'published' or not public.puede_vender(s.user_id) or public.is_blocked_pair(s.user_id, u)
    or public.sancion_hasta(s.user_id) > now()
    or not exists (select 1 from public.profiles p where p.user_id = s.user_id and p.is_public) then raise exception 'beat' using errcode = 'P0001'; end if;
  if exists (select 1 from public.profiles p where p.user_id = u and p.account_type = 'listener') or not exists (select 1 from public.profiles p where p.user_id = u)
    then raise exception 'oyente' using errcode = 'P0001'; end if;
  if s.licencia = 'excl' and exists (select 1 from public.beat_compras x where x.beat_id = p_beat and public.compra_viva(x)) then raise exception 'reservado' using errcode = 'P0001'; end if;
  if (select count(*) from public.beat_compras x where x.comprador = u and x.created_at > now() - interval '24 hours') >= 10 then raise exception 'demasiado' using errcode = 'P0001'; end if;
  loop
    r := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    select 'LY-' || string_agg(substr(a, get_byte(r, i) % 32 + 1, 1), '') into cod from generate_series(0, 5) i;
    exit when not exists (select 1 from public.beat_compras x where x.codigo = cod);
  end loop;
  insert into public.beat_compras (codigo, beat_id, comprador, productor, comprador_nombre, productor_nombre, titulo, archivo, precio, moneda, licencia)
  select cod, p_beat, u, s.user_id, coalesce(nullif(p.name, ''), '@' || p.handle, ''), coalesce(nullif(q.name, ''), '@' || q.handle, ''), b.title, s.archivo, s.precio, s.moneda, s.licencia
  from public.profiles p, public.profiles q where p.user_id = u and q.user_id = s.user_id returning id into c;
  perform public.compra_paso(c, 'pide', '', null);
  perform public.pc_notify(s.user_id, 'venta_pide', u, c, b.title);
  return c;
end $$;

create function public.compra_pagada(p_compra uuid, p_metodo text, p_nota text, p_prueba text) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.beat_compras; s public.beat_tienda; e text := 'pagada'; tarde boolean := false;
begin
  select * into c from public.beat_compras where id = p_compra and comprador = u;
  if not found or c.productor is null then raise exception 'compra' using errcode = '42501'; end if;
  select * into s from public.beat_tienda where beat_id = c.beat_id for update;
  select * into c from public.beat_compras where id = p_compra for update;
  if c.estado not in ('abierta','disputa') then raise exception 'estado' using errcode = 'P0001'; end if;
  if p_prueba is not null and p_prueba !~ ('^' || u::text || '/p-') then raise exception 'prueba' using errcode = '42501'; end if;
  if p_prueba is null and btrim(coalesce(p_nota, '')) = '' then raise exception 'falta_prueba' using errcode = 'P0001'; end if;
  -- Quien pagó tarde no pierde el rastro: si el exclusivo ya es de otra persona, entra directamente como desacuerdo.
  if c.estado = 'abierta' and (s.beat_id is null or s.vendido or (c.licencia = 'excl' and exists (select 1 from public.beat_compras x where x.beat_id = c.beat_id and x.id <> c.id and public.compra_viva(x))))
    then e := 'disputa'; tarde := true; end if;
  update public.beat_compras set estado = e, metodo = left(p_metodo, 20), pagada_at = coalesce(pagada_at, now()),
    disputa_at = case when e = 'disputa' then now() end, updated_at = now() where id = p_compra;
  perform public.compra_paso(p_compra, case when tarde then 'tarde' else 'pagado' end, p_nota, p_prueba);
  perform public.pc_notify(c.productor, 'venta_pago', u, p_compra, c.titulo);
  return e;
end $$;

-- La única puerta que suelta el archivo.
create function public.compra_recibido(p_compra uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.beat_compras; s public.beat_tienda; o record;
begin
  select * into c from public.beat_compras where id = p_compra and productor = u;
  if not found or c.comprador is null then raise exception 'compra' using errcode = '42501'; end if;
  select * into s from public.beat_tienda where beat_id = c.beat_id for update;
  select * into c from public.beat_compras where id = p_compra for update;
  if c.estado not in ('abierta','pagada','disputa') then raise exception 'estado' using errcode = 'P0001'; end if;
  if s.vendido then raise exception 'vendido' using errcode = 'P0001'; end if;
  if c.licencia = 'excl' and exists (select 1 from public.beat_compras x where x.beat_id = c.beat_id and x.id <> c.id and public.compra_viva(x)) then raise exception 'reservado' using errcode = 'P0001'; end if;
  update public.beat_compras set estado = 'entregada', entregada_at = now(), updated_at = now() where id = p_compra;
  update public.beat_tienda set entregas = entregas + 1, vendido = (c.licencia = 'excl') where beat_id = c.beat_id;
  if c.licencia = 'excl' then update public.beats set status = 'paused' where id = c.beat_id; end if;
  perform public.compra_paso(p_compra, 'recibido', '', null);
  perform public.pc_notify(c.comprador, 'venta_ok', u, p_compra, c.titulo);
end $$;

-- Desacuerdo: lo abre quien produce si el pago no ha llegado, o quien compra si pasan 72 horas sin respuesta.
create function public.compra_desacuerdo(p_compra uuid, p_nota text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.beat_compras;
begin
  select * into c from public.beat_compras where id = p_compra and u in (comprador, productor) for update;
  if not found then raise exception 'compra' using errcode = '42501'; end if;
  if c.estado <> 'pagada' then raise exception 'estado' using errcode = 'P0001'; end if;
  if u = c.comprador and c.updated_at > now() - interval '72 hours' then raise exception 'pronto' using errcode = 'P0001'; end if;
  update public.beat_compras set estado = 'disputa', disputa_at = now(), updated_at = now() where id = p_compra;
  perform public.compra_paso(p_compra, case when u = c.productor then 'no_llega' else 'reclama' end, p_nota, null);
  perform public.pc_notify(case when u = c.productor then c.comprador else c.productor end, 'venta_no', u, p_compra, c.titulo);
end $$;

create function public.compra_nota(p_compra uuid, p_nota text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.beat_compras; a boolean := false;
begin
  select * into c from public.beat_compras where id = p_compra;
  if found and u is distinct from c.comprador and u is distinct from c.productor then a := c.estado = 'disputa' and public.venta_admin(); end if;
  if c.id is null or u is null or not (coalesce(u in (c.comprador, c.productor), false) or a) then raise exception 'compra' using errcode = '42501'; end if;
  if not public.compra_viva(c) or btrim(coalesce(p_nota, '')) = '' then raise exception 'estado' using errcode = 'P0001'; end if;
  perform public.compra_paso(p_compra, case when a then 'lyricist' else 'nota' end, p_nota, null);
  if u is distinct from c.comprador then perform public.pc_notify(c.comprador, 'venta_msg', u, p_compra, c.titulo); end if;
  if u is distinct from c.productor then perform public.pc_notify(c.productor, 'venta_msg', u, p_compra, c.titulo); end if;
end $$;

-- Quien compra puede retirarse cuando quiera; quien produce, antes de que le digan que han pagado o tras 7 días de desacuerdo.
create function public.compra_cancelar(p_compra uuid, p_nota text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.beat_compras;
begin
  select * into c from public.beat_compras where id = p_compra and u in (comprador, productor) for update;
  if not found then raise exception 'compra' using errcode = '42501'; end if;
  if c.estado not in ('abierta','pagada','disputa') then raise exception 'estado' using errcode = 'P0001'; end if;
  if u = c.productor and (c.estado = 'pagada' or (c.estado = 'disputa' and c.disputa_at > now() - interval '7 days')) then raise exception 'pronto' using errcode = 'P0001'; end if;
  update public.beat_compras set estado = 'cancelada', updated_at = now() where id = p_compra;
  perform public.compra_paso(p_compra, 'cancela', p_nota, null);
  perform public.pc_notify(case when u = c.productor then c.comprador else c.productor end, 'venta_fin', u, p_compra, c.titulo);
end $$;

-- Todo lo que enseña la ficha de una compra. Los datos de cobro solo salen mientras está en curso y solo a quien compra.
create function public.compra_ver(p_compra uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.beat_compras; soy text;
begin
  select * into c from public.beat_compras where id = p_compra;
  if not found or u is null then return null; end if;
  soy := case when u = c.comprador then 'compra' when u = c.productor then 'vende' when c.estado = 'disputa' and public.venta_admin() then 'admin' end;
  if soy is null then return null; end if;
  return to_jsonb(c) - 'archivo' - 'comprador' - 'productor' || jsonb_build_object('soy', soy, 'viva', public.compra_viva(c), 'ahora', now(),
    'archivo', case when soy = 'vende' or (soy = 'compra' and c.estado = 'entregada') then c.archivo end,
    'otro', case when soy = 'compra' then c.productor when soy = 'vende' then c.comprador end,
    'entregas', (select count(*) from public.beat_compras x where x.productor = c.productor and x.estado = 'entregada'),
    'cobros', case when soy = 'compra' and c.estado in ('abierta','pagada','disputa') then coalesce((select k.metodos from public.beat_cobros k where k.user_id = c.productor), '[]') end,
    'caratula', (select b.cover_path from public.beats b where b.id = c.beat_id),
    'pasos', (select coalesce(jsonb_agg(jsonb_build_object('q', s.que, 'n', s.nota, 'p', s.prueba, 'at', s.at,
        'de', case when s.quien = c.comprador then 'compra' when s.quien = c.productor then 'vende' when s.que = 'lyricist' then 'admin' end) order by s.id), '[]')
      from public.beat_compra_pasos s where s.compra_id = c.id));
end $$;

-- Con una compra en curso, el beat no se borra; vendido en exclusiva, no se vuelve a publicar.
create function public.beat_venta_guardia() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if coalesce((select auth.role()), '') in ('anon','authenticated') and exists (select 1 from public.beat_compras x where x.beat_id = old.id and public.compra_viva(x))
      then raise exception 'venta_en_curso' using errcode = 'P0001'; end if;
    return old;
  end if;
  if new.status = 'published' and old.status <> 'published' and exists (select 1 from public.beat_tienda s where s.beat_id = new.id and s.vendido)
    then raise exception 'vendido' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger e_venta before update or delete on public.beats for each row execute function public.beat_venta_guardia();

-- Si una de las dos cuentas se cierra a mitad, la compra se cierra también; la otra persona conserva su registro.
create function public.compra_huerfana() returns trigger language plpgsql set search_path = '' as $$
begin
  if ((new.productor is null and old.productor is not null) or (new.comprador is null and old.comprador is not null)) and new.estado in ('abierta','pagada','disputa')
    then new.estado := 'cancelada'; new.updated_at := now(); end if;
  return new;
end $$;
create trigger huerfana before update on public.beat_compras for each row execute function public.compra_huerfana();

alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in ('dedic','chain','opin','beat','saved','duel','mentor','pc_invite','pc_accept','pc_decline','pc_publish','pc_published','pc_preject','pc_unpub','pc_ended','ev_invite','ev_stats','report','strike','strike_no','strike_r','ad_invite','ad_rev','ad_ok','ad_no','pc_comment','pc_left','pc_removed','pc_split','pc_split_ok','pc_split_no','venta_pide','venta_pago','venta_ok','venta_no','venta_msg','venta_fin'));

revoke all on function public.venta_admin(), public.puede_vender(uuid), public.ventas_estado(), public.guardar_cobros(jsonb), public.beat_a_la_venta(uuid, text, numeric, text, text, boolean),
  public.beat_cambiar_venta(uuid, numeric, text, text), public.compra_viva(public.beat_compras), public.compra_paso(uuid, text, text, text), public.comprar_beat(uuid),
  public.compra_pagada(uuid, text, text, text), public.compra_recibido(uuid), public.compra_desacuerdo(uuid, text), public.compra_nota(uuid, text), public.compra_cancelar(uuid, text),
  public.compra_ver(uuid), public.beat_venta_guardia(), public.compra_huerfana() from public, anon, authenticated;
grant execute on function public.venta_admin(), public.ventas_estado(), public.guardar_cobros(jsonb), public.beat_a_la_venta(uuid, text, numeric, text, text, boolean),
  public.beat_cambiar_venta(uuid, numeric, text, text), public.comprar_beat(uuid), public.compra_pagada(uuid, text, text, text), public.compra_recibido(uuid),
  public.compra_desacuerdo(uuid, text), public.compra_nota(uuid, text), public.compra_cancelar(uuid, text), public.compra_ver(uuid) to authenticated;
grant execute on function public.puede_vender(uuid) to service_role;
grant select on public.beat_tienda, public.beat_compras, public.beat_compra_pasos to service_role;
commit;
notify pgrst,'reload schema';
