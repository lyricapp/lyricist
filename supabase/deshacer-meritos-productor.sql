-- Deshace migracion-meritos-productor.sql. Antes hay que volver a la versión anterior de beats-r2. Se pierden las huellas; los metales ganados quedan.
begin;
drop trigger if exists c_original on public.beats;
drop trigger if exists d_huella_fuera on public.beats;
create or replace function public.calcular_chapa(p_user uuid) returns table (puntos integer, metal smallint)
language plpgsql security definer set search_path = '' as $$
declare d integer; n integer; pt integer; m smallint;
begin
  select (count(*) filter (where e.previa)) + least(count(*) filter (where not e.previa),
      (select coalesce(sum(least(t.palabras / 10, 4)), 0) from public.escritura_texto t where t.user_id = p_user))
    into d from public.escritura_marcas e where e.user_id = p_user;
  select coalesce(sum(z.v), 0) into n from (
    select max(case when y.pub then 8 else 3 end) v from (
      select public.letra_palabras(public.letra_texto(s)) w,
        coalesce(s->>'pub','') not in ('','false','0') or s#>>'{info,status}' = '3' pub,
        (select coalesce(sum(case when h ? 'hc' and h->>'hc' ~ '^[0-9]{1,9}$' then (h->>'hc')::numeric else 0 end), 0) from jsonb_array_elements(s->'sheets') h where coalesce(h->>'text','') <> '' and coalesce(h->>'type','lyric') <> 'score') c,
        (select coalesce(sum(char_length(regexp_replace(h->>'text', '[^[:alnum:]]', '', 'g'))), 0) from jsonb_array_elements(s->'sheets') h where coalesce(h->>'text','') <> '' and coalesce(h->>'type','lyric') <> 'score') l,
        (select coalesce(sum(case when h->>'hc' is null then char_length(regexp_replace(h->>'text', '[^[:alnum:]]', '', 'g')) when h->>'pc' ~ '^[0-9]{1,9}$' then (h->>'pc')::numeric else 0 end), 0) from jsonb_array_elements(s->'sheets') h where coalesce(h->>'text','') <> '' and coalesce(h->>'type','lyric') <> 'score') p
      from public.user_data u cross join lateral jsonb_array_elements(case when jsonb_typeof(u.data->'songs') = 'array' then u.data->'songs' else '[]'::jsonb end) s
      join public.song_births b on b.user_id = p_user and b.song_id = s->>'id' and (b.previa or b.born_at < now() - interval '20 hours')
      where u.user_id = p_user and jsonb_typeof(s->'sheets') = 'array'
        and (s#>>'{info,status}' in ('2','3') or coalesce(s->>'pub','') not in ('','false','0'))) y
    where cardinality(y.w) >= 20 and y.l > 0 and y.p <= y.l * 0.4 and y.c >= y.l * 0.6
    group by y.w) z;
  pt := d + least(n, 2 * d);
  m := case when pt >= 400 then 5 when pt >= 180 then 4 when pt >= 70 then 3 when pt >= 25 then 2 when pt >= 8 then 1 else 0 end;
  insert into public.chapas as c (user_id, puntos, metal) values (p_user, pt, m)
    on conflict (user_id) do update set puntos = excluded.puntos, metal = greatest(c.metal, excluded.metal), at = now()
    returning c.puntos, c.metal into pt, m;
  update public.profiles r set trophies = r.trophies || jsonb_build_object('mt', m)
    where r.user_id = p_user and r.trophies->'mt' is distinct from to_jsonb(m);
  return query select pt, m;
end $$;
create or replace function public.perfil_sello() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((select auth.role()), '') not in ('anon','authenticated') then return new; end if;
  if tg_op = 'INSERT' then new.created_at := now(); else new.created_at := old.created_at; end if;
  new.updated_at := now();
  new.trophies := (new.trophies - 'mt') || coalesce((select jsonb_build_object('mt', c.metal) from public.chapas c where c.user_id = new.user_id), '{}'::jsonb);
  return new;
end $$;
drop function if exists public.sellar_beat(uuid, text, text, text, bigint), public.beat_original(), public.beat_huella_fuera(), public.meritos_productor(uuid);
drop table if exists public.beat_huellas, public.beat_dueno;
commit;
notify pgrst,'reload schema';
