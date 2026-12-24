drop table if exists public.evento_stats_acceso cascade;
drop table if exists public.evento_estadisticas cascade;
drop function if exists public.stats_acceso_evento(uuid);
drop function if exists public.quitar_stats_evento(uuid,uuid);
drop function if exists public.asignar_stats_evento(uuid,text);
drop function if exists public.registrar_evento_stat(uuid,text,text);
drop function if exists public.ve_estadisticas_evento(uuid);
delete from public.notices where kind in ('ev_invite','ev_stats');
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check
  check (kind = any (array['dedic','chain','opin','beat','saved','duel','mentor',
                            'pc_invite','pc_accept','pc_decline','pc_publish',
                            'pc_published','pc_preject','pc_unpub','pc_ended']));
drop policy if exists eventos_files_insert on storage.objects;
drop policy if exists eventos_files_select on storage.objects;
drop policy if exists eventos_files_delete on storage.objects;
drop function if exists public.gestiona_ruta_evento(text);
drop table if exists public.evento_gestores cascade;
drop table if exists public.eventos cascade;
drop function if exists public.gestores_evento(uuid);
drop function if exists public.quitar_gestor_evento(uuid,uuid);
drop function if exists public.asignar_gestor_evento(uuid,text);
drop function if exists public.eventos_guardia();
drop function if exists public.gestiona_evento(uuid);
drop function if exists public.es_fundador();
-- El bucket «eventos» se vacía y se borra desde el panel de Storage.
