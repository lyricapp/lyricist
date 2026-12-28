-- Resúmenes al móvil (19:00, hora de España): el diario de reacciones, guardados y seguidores; el de personas nuevas, solo para
-- las cuentas de app_admins; y el semanal de canciones nuevas de artistas que no se siguen (domingo, solo si se activa).
-- pg_cron llama a la función resumen-push con una clave que se crea aquí mismo y vive en Vault: nadie la escribe ni la ve.
begin;
set local lock_timeout='5s';
create extension if not exists pg_net with schema extensions;

-- Primera publicación de cada canción. La pone el servidor; volver a publicar o editar no la cambia.
create table public.song_estrenos (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null,
  at timestamptz not null default now(),
  previa boolean not null default false,   -- ya estaba publicada al activar esto: no se sabe cuándo se publicó
  primary key (user_id, song_id)
);
create index song_estrenos_at_idx on public.song_estrenos (at) where not previa;
alter table public.song_estrenos enable row level security;
revoke all on public.song_estrenos from public, anon, authenticated;
create function public.anotar_estreno() returns trigger language plpgsql security definer set search_path='' as $$
begin
  begin
    insert into public.song_estrenos(user_id,song_id) values(new.user_id,new.song_id) on conflict do nothing;
  exception when others then raise warning 'anotar_estreno: %',sqlerrm; end;
  return null;
end $$;
revoke all on function public.anotar_estreno() from public, anon, authenticated;
create trigger anotar_estreno after insert on public.public_songs for each row execute function public.anotar_estreno();
insert into public.song_estrenos(user_id,song_id,previa) select user_id,song_id,true from public.public_songs on conflict do nothing;

-- Un resumen de cada tipo por persona y día, aunque la tarea se repita
create table public.push_resumenes (
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('dia','altas','semana')),
  dia date not null,
  primary key (user_id, tipo, dia)
);
alter table public.push_resumenes enable row level security;
revoke all on public.push_resumenes from public, anon, authenticated;

-- Qué toca enviar en el momento p_ahora. El día va de 19:00 a 19:00, hora de España (también en los cambios de hora).
create function public.resumen_push_datos(p_ahora timestamptz)
returns table(user_id uuid, tipo text, lang int, a int, b int, c int, d int)
language sql stable security definer set search_path='' as $$
  with h as (
    select x.dia, (x.dia+time '19:00') at time zone 'Europe/Madrid' fin,
           (x.dia-1+time '19:00') at time zone 'Europe/Madrid' ini,
           (x.dia-7+time '19:00') at time zone 'Europe/Madrid' sem,
           extract(isodow from x.dia)=7 domingo
    from (select ((p_ahora at time zone 'Europe/Madrid')-interval '19 hours')::date dia) x),
  p as (
    select s.user_id uid,
           case when u.data->>'lang' ~ '^[0-5]$' then (u.data->>'lang')::int else 0 end lang,
           coalesce(case when jsonb_typeof(u.data->'pushNo')='array' then u.data->'pushNo' end,'[]'::jsonb) no,
           coalesce(case when jsonb_typeof(u.data->'pushSi')='array' then u.data->'pushSi' end,'[]'::jsonb) si
    from (select distinct s0.user_id from public.push_subscriptions s0) s left join public.user_data u on u.user_id=s.user_id),
  dia as (
    select p.uid, p.lang,
      (select count(*)::int from public.reactions r where r.target_user=p.uid and r.user_id<>p.uid and r.created_at>=h.ini and r.created_at<h.fin
         and not public.is_blocked_pair(r.user_id,p.uid)) a,
      (select count(*)::int from public.collection_items i where i.song_user=p.uid and i.coll_owner<>p.uid and i.created_at>=h.ini and i.created_at<h.fin
         and not public.is_blocked_pair(i.coll_owner,p.uid)) b,
      (select count(*)::int from public.follows f where f.followee=p.uid and f.follower<>p.uid and f.created_at>=h.ini and f.created_at<h.fin
         and not public.is_blocked_pair(f.follower,p.uid)) c
    from p,h where not p.no ? 'reac'),
  nuevas as (
    select count(*)::int a, (count(*) filter (where q.user_id is not null and q.account_type is distinct from 'listener'))::int b,
           (count(*) filter (where q.account_type='listener'))::int c, (count(*) filter (where q.user_id is null))::int d
    from h join auth.users u on u.created_at>=h.ini and u.created_at<h.fin left join public.profiles q on q.user_id=u.id),
  semana as (
    select p.uid, p.lang, count(*)::int a, count(distinct e.user_id)::int b
    from p, h, public.song_estrenos e
      join public.public_songs g on g.user_id=e.user_id and g.song_id=e.song_id
      join public.profiles q on q.user_id=e.user_id and q.is_public and q.account_type is distinct from 'listener'
    where h.domingo and p.si ? 'semana' and not e.previa and e.at>=h.sem and e.at<h.fin and e.user_id<>p.uid
      and not exists (select 1 from public.follows f where f.follower=p.uid and f.followee=e.user_id)
      and not public.is_blocked_pair(e.user_id,p.uid)
    group by p.uid,p.lang)
  select uid,'dia',lang,a,b,c,0 from dia where a+b+c>0
  union all select p.uid,'altas',p.lang,n.a,n.b,n.c,n.d from p join public.app_admins m on m.user_id=p.uid cross join nuevas n
    where n.a>0 and not p.no ? 'altas'
  union all select uid,'semana',lang,a,b,0,0 from semana;
$$;

-- Lo pide la función resumen-push con la clave: devuelve lo que falta por enviar y lo deja apuntado
create function public.resumen_push_tomar(p_clave text)
returns table(user_id uuid, tipo text, lang int, a int, b int, c int, d int)
language plpgsql security definer set search_path='' as $$
begin
  if p_clave is null or not exists (select 1 from vault.decrypted_secrets v where v.name='resumen_push_clave' and v.decrypted_secret=p_clave) then
    raise exception 'clave'; end if;
  delete from public.push_resumenes r where r.dia<current_date-30;
  return query
    with t as materialized (select * from public.resumen_push_datos(now())),
    n as (insert into public.push_resumenes as r (user_id,tipo,dia)
      select t.user_id,t.tipo,((now() at time zone 'Europe/Madrid')-interval '19 hours')::date from t
      on conflict do nothing returning r.user_id,r.tipo)
    select t.* from t join n on n.user_id=t.user_id and n.tipo=t.tipo;
end $$;

-- La tarea corre a las 17:00 y a las 18:00 UTC; solo sigue la que cae a las 19:00 en España
create function public.resumen_push_lanzar() returns bigint language plpgsql security definer set search_path='' as $$
declare k text;
begin
  if extract(hour from now() at time zone 'Europe/Madrid')<>19 then return null; end if;
  select v.decrypted_secret into k from vault.decrypted_secrets v where v.name='resumen_push_clave';
  return net.http_post(url:='https://rzlyaklxfxfuwuocfemr.supabase.co/functions/v1/resumen-push', body:='{}'::jsonb,
    headers:=jsonb_build_object('Content-Type','application/json','x-resumen',k), timeout_milliseconds:=30000);
end $$;

revoke all on function public.resumen_push_datos(timestamptz) from public, anon, authenticated;
revoke all on function public.resumen_push_tomar(text) from public, anon, authenticated;
revoke all on function public.resumen_push_lanzar() from public, anon, authenticated;
grant execute on function public.resumen_push_tomar(text) to service_role;

do $$ begin
  if not exists (select 1 from vault.secrets where name='resumen_push_clave') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'resumen_push_clave','Clave entre pg_cron y la función resumen-push');
  end if;
end $$;
select cron.schedule('resumenes-push','0 17,18 * * *','select public.resumen_push_lanzar()');
commit;
