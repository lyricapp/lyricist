begin;
drop function if exists public.idioma_apunta(text, boolean);
drop function if exists public.idioma_resumen();
drop table if exists public.idiomas_pedidos;
delete from public.notices where kind = 'idioma';
commit;
