begin;
alter table public.public_songs drop constraint if exists public_songs_links_check;
alter table public.public_songs drop column if exists links;
commit;
notify pgrst,'reload schema';
