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
