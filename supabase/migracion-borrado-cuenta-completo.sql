-- Lyricist · Borrado completo de cuenta (2026-12-16)
-- Registro de la migración delete_account_service_role_grants, ya aplicada.
-- La Edge Function delete-account (supabase/functions/delete-account) borra
-- los datos con service_role; estas tablas no le daban privilegios y el
-- borrado habría quedado incompleto. Solo SELECT y DELETE.
grant select, delete on
  public.collab_joins,
  public.collabs,
  public.collections,
  public.challenge_entries,
  public.challenge_trophies,
  public.word_bars,
  public.duel_votes,
  public.notices,
  public.reports,
  public.feedback,
  public.songs
to service_role;
