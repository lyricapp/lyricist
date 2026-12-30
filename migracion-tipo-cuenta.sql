
begin;

alter table public.profiles
  add column if not exists account_type text not null default 'artist';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_account_type_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_account_type_check
      check (account_type in ('artist', 'listener'));
  end if;
end $$;

create index if not exists profiles_account_type_idx
  on public.profiles (account_type);

comment on column public.profiles.account_type is
  'Tipo de cuenta: artist (compone y publica) o listener (oyente: escucha, sigue, favoritos, comenta).';



commit;


