begin;
drop function if exists public.idioma_avisame(text, boolean);
drop function if exists public.idioma_estrena(jsonb);
drop table if exists public.idiomas_avisos;
delete from public.notices where kind = 'idioma_si';
delete from public.legal_texts where lang = 'it';
commit;
