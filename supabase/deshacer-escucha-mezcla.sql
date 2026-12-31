drop policy if exists audios_pc_mezcla_select on storage.objects;
drop function if exists public.pc_mezcla_quitar(uuid);
drop function if exists public.pc_mezcla_poner(uuid, text, bigint);
drop function if exists public.pc_mezcla_permiso(uuid, uuid, boolean);
drop function if exists public.pc_mezcla_estado(uuid);
drop function if exists public.pc_puede_escuchar_mezcla(text);
drop function if exists public.pc_mezcla_invitante(uuid, uuid);
alter table public.private_collabs
  drop column if exists mezcla_size,
  drop column if exists mezcla_at,
  drop column if exists mezcla_by,
  drop column if exists mezcla_path;
alter table public.private_collab_miembros
  drop column if exists escucha_mezcla;
