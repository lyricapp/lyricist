drop function if exists public.trofeos_de(uuid), public.resolver_trofeo(uuid,text,boolean), public.resolver_enlace(uuid,boolean,text),
  public.enlaces_de_cuenta(uuid), public.revisiones_pendientes(), public.verif_confirmar(uuid,uuid), public.verif_preparar(uuid,uuid),
  public.quitar_enlace_lanzamiento(uuid), public.pedir_revision_enlace(uuid,text), public.anadir_enlace_lanzamiento(text,text,text),
  public.recalcular_trofeos(uuid), public.mi_codigo_verificacion(), public.leer_enlace(text);
drop table if exists public.trofeos_lanzamiento, public.lanzamiento_enlaces, public.lanzamientos, public.verif_intentos, public.verif_codigos;
