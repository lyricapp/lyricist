
insert into storage.buckets (id, name, public, file_size_limit)
values ('audios','audios',false,52428800)
on conflict (id) do nothing;

create policy audios_files_insert on storage.objects
  for insert to authenticated
  with check (bucket_id='audios' and (storage.foldername(name))[1]=(select auth.uid()::text));

create policy audios_files_select on storage.objects
  for select to authenticated
  using (bucket_id='audios' and (storage.foldername(name))[1]=(select auth.uid()::text));

create policy audios_files_update on storage.objects
  for update to authenticated
  using (bucket_id='audios' and (storage.foldername(name))[1]=(select auth.uid()::text))
  with check (bucket_id='audios' and (storage.foldername(name))[1]=(select auth.uid()::text));

create policy audios_files_delete on storage.objects
  for delete to authenticated
  using (bucket_id='audios' and (storage.foldername(name))[1]=(select auth.uid()::text));
