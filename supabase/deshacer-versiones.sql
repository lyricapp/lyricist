begin;
drop function if exists public.version_nombra(text, text, bigint, text);
drop function if exists public.versiones_sube(jsonb);
drop table if exists public.versiones;
commit;
