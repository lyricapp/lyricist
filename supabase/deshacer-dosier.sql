begin;
drop function if exists public.dosier_de(text, integer);
drop function if exists public.dosier_pon(jsonb);
drop table if exists public.dosier;
drop table if exists public.dosier_numeros;
commit;
