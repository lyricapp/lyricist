begin;

alter table public.beats
  add column cover_path text
    constraint beats_cover_path_check
    check (cover_path ~ ('^' || user_id::text || '/[A-Za-z0-9-]{8,60}\.jpg$'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portadas', 'portadas', true, 524288, array['image/jpeg']);

create policy portadas_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'portadas' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy portadas_files_select on storage.objects for select to authenticated
  using (bucket_id = 'portadas' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy portadas_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'portadas' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
