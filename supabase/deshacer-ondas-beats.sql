-- Deshace migracion-ondas-beats.sql.
drop table if exists public.beat_ondas;
drop function if exists public.beat_onda_mia(text);
