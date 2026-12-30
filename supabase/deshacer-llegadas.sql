-- Deshace migracion-llegadas.sql. Se pierden los totales.
begin;
drop function if exists public.llegada_apunta(text, text);
drop function if exists public.llegada_resumen();
drop table if exists public.llegadas;
commit;
