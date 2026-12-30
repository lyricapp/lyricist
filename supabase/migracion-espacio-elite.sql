create or replace function public.tope_almacen(p_uid uuid) returns bigint
 language sql stable security definer set search_path to '' as $f$
  select case when not public.es_premium(p_uid) then 209715200
    when exists (select 1 from public.app_admins a where a.user_id = p_uid) then null
    when public.es_elite(p_uid) then 10737418240
    else 2147483648 end::bigint;
$f$;

create or replace function public.mi_espacio() returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare yo uuid := (select auth.uid()); el boolean;
begin
  if yo is null then return null; end if;
  el := public.es_premium(yo) and public.es_elite(yo);
  return jsonb_build_object('usado', public.uso_almacen(yo), 'tope', case when el then 10737418240 else public.tope_almacen(yo) end, 'elite', el,
    'lista', coalesce((select jsonb_agg(jsonb_build_object('k', q.k, 'b', q.b) order by q.b desc) from (
      select z.k, sum(z.b)::bigint b from (
        select regexp_replace(replace(u.key, yo::text || '/', ''), '\.play\.mp3$', '') k, u.bytes b
          from public.r2_uploads u where u.user_id = yo and split_part(u.key,'/',2) = yo::text
        union all
        select 'library/' || split_part(o.name,'/',2), (o.metadata->>'size')::bigint
          from storage.objects o where o.bucket_id = 'audios' and o.name like yo::text || '/%'
            and o.archived_at is null and o.metadata->>'size' ~ '^[0-9]+$'
            and not exists (select 1 from public.r2_uploads r where r.key = 'library/' || o.name)
      ) z group by z.k order by 2 desc limit 1000) q), '[]'::jsonb));
end $f$;

revoke all on function public.tope_almacen(uuid), public.mi_espacio() from public, anon, authenticated;
grant execute on function public.tope_almacen(uuid) to service_role;
grant execute on function public.mi_espacio() to authenticated;
