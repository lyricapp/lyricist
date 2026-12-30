-- Espacio en la nube: tope por tipo de cuenta, uso sin contar dos veces y medidor para la app.
-- Todos los audios viven ya en R2; lo que quede en el almacenamiento anterior y ya esté en R2 no cuenta doble.
-- Nadie pierde nada: quien pase del tope conserva lo suyo y solo deja de subir audios nuevos.
create or replace function public.tope_almacen(p_uid uuid) returns bigint
 language sql stable security definer set search_path to '' as $f$
  select case when not public.es_premium(p_uid) then 209715200
    when exists (select 1 from public.app_admins a where a.user_id = p_uid) then null
    else 2147483648 end::bigint;
$f$;

create or replace function public.uso_almacen(p_uid uuid) returns bigint
 language sql stable security definer set search_path to '' as $f$
  select coalesce((select sum(u.bytes) from public.r2_uploads u where u.user_id = p_uid),0)::bigint
       + coalesce((select sum(case when o.metadata->>'size' ~ '^[0-9]+$' then (o.metadata->>'size')::bigint else 0 end)
                   from storage.objects o
                   where o.name like p_uid::text || '/%'
                     and not (o.bucket_id = 'audios'
                       and exists (select 1 from public.r2_uploads r where r.key = 'library/' || o.name))),0)::bigint;
$f$;

create or replace function public.reservar_subida(p_uid uuid, p_key text, p_bytes bigint) returns boolean
 language plpgsql security definer set search_path to '' as $f$
declare previo bigint; tope bigint;
begin
  if p_bytes is null or p_bytes <= 0 or p_bytes > 52428800 then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_uid::text, 0));
  select u.bytes into previo from public.r2_uploads u where u.key = p_key and u.user_id = p_uid;
  tope := public.tope_almacen(p_uid);
  -- cambiar un archivo por otro que no pesa más siempre se puede
  if tope is not null and p_bytes > coalesce(previo,0)
     and public.uso_almacen(p_uid) - coalesce(previo,0) + p_bytes > tope then
    return false;
  end if;
  insert into public.r2_uploads (key, user_id, bytes) values (p_key, p_uid, p_bytes)
    on conflict (key) do update
      set user_id = excluded.user_id, bytes = excluded.bytes, created_at = now();
  return true;
end $f$;

create or replace function public.hay_espacio() returns boolean
 language sql stable security definer set search_path to '' as $f$
  select t.tope is null or public.uso_almacen((select auth.uid())) < t.tope
    from (select public.tope_almacen((select auth.uid())) tope) t;
$f$;

-- Lo que ve cada persona de su propio espacio: total, tope (null = sin tope) y los archivos que más ocupan.
create or replace function public.mi_espacio() returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid());
begin
  if yo is null then return null; end if;
  return jsonb_build_object('usado', public.uso_almacen(yo), 'tope', public.tope_almacen(yo),
    'lista', coalesce((select jsonb_agg(jsonb_build_object('k', q.k, 'b', q.b) order by q.b desc) from (
      select z.k, sum(z.b)::bigint b from (
        select regexp_replace(replace(u.key, yo::text || '/', ''), '\.play\.mp3$', '') k, u.bytes b
          from public.r2_uploads u where u.user_id = yo and split_part(u.key,'/',2) = yo::text
        union all
        select 'library/' || split_part(o.name,'/',2), (o.metadata->>'size')::bigint
          from storage.objects o where o.bucket_id = 'audios' and o.name like yo::text || '/%'
            and o.archived_at is null and o.metadata->>'size' ~ '^[0-9]+$'
            and not exists (select 1 from public.r2_uploads r where r.key = 'library/' || o.name)
      ) z group by z.k order by 2 desc limit 200) q), '[]'::jsonb));
end $f$;

revoke all on function public.tope_almacen(uuid), public.mi_espacio() from public, anon, authenticated;
grant execute on function public.tope_almacen(uuid) to service_role;
grant execute on function public.mi_espacio() to authenticated;
