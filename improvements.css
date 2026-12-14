/* Ajustes de seguridad para iOS (Lyricist).
   Solo reglas que afectan a scroll, zoom y safe-area.
   Eliminadas: overflow:hidden global en html/body (bloqueaba el scroll de la app),
   reglas [class*="player"] y .floating-player (no coincidían con ningún elemento
   y podían fijar en el centro cualquier nodo con esa clase), .main-container y
   .lyrics-container (sin uso), y un bloque de texto basura que rompía el parser CSS. */

html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  overscroll-behavior-y: none;
}

body {
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
  overscroll-behavior-y: contain;
}

/* Evita el zoom automático de iOS al enfocar campos de texto */
input, textarea, select {
  font-size: 16px !important;
}

/* Respuesta táctil inmediata sin retardo de doble toque */
button, [role="button"], .btn {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

#rted {
  overscroll-behavior: contain;
  touch-action: pan-y;
}

/* ==========================================================================
   0.3.1 · Cabecera unificada y parte superior calculada
   Una sola capa superior (avatar, nombre, búsqueda y filtro) que se desvanece
   hacia el contenido, sin bordes visibles. El área de estado la gestiona la
   propia cabecera: body y #app no suman margen extra.
   ========================================================================== */

body{padding-top:0!important}
body::after{display:none!important}
#app{padding-top:0!important}
#app>.eh:first-child{padding-top:calc(env(safe-area-inset-top,0px) + 10px)}

/* Capa de cabecera: sin fondo propio, solo un velo translúcido que se desvanece */
.hd{
  position:sticky;top:0;z-index:40;
  margin:0 -16px 4px;
  padding:calc(env(safe-area-inset-top,0px) + 8px) 16px 10px;
  background:none;border:0;box-shadow:none;
}
.hd::before{
  content:"";position:absolute;inset:0 0 -30px;z-index:-1;pointer-events:none;
  background:var(--bgtop);
  -webkit-mask-image:linear-gradient(#000 calc(100% - 30px),transparent);
          mask-image:linear-gradient(#000 calc(100% - 30px),transparent);
}

/* El velo superior es el mismo degradado del fondo, a tamaño de pantalla:
   cubre el contenido sin dejar ninguna línea ni cambio de tono. */
:root{--bgtop:radial-gradient(120% 70% at 50% -8%,var(--g1) 0%,var(--g2) 46%,var(--g3) 100%) 0 0/100vw 100vh no-repeat}

/* Resto de pantallas: fundido suave bajo la barra de estado, sin borde */
body:not([data-view="home"])::after{
  display:block!important;content:"";position:fixed;top:0;left:0;right:0;z-index:13;pointer-events:none;
  height:calc(env(safe-area-inset-top,0px) + 18px);
  background:var(--bgtop);
  -webkit-mask-image:linear-gradient(#000 55%,transparent);
          mask-image:linear-gradient(#000 55%,transparent);
}

/* Pestañas de Comunidad: caben siempre en una fila y se deslizan si hace falta */
#cmbox{min-width:0;max-width:100%}
.cmtabs{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;width:100%;box-sizing:border-box}
.cmtabs .pill{min-width:0!important;width:100%;justify-content:center;padding:8px 2px;font-size:.76rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box}
.cmtabs .pill>.i{display:none}

/* Fila superior: menú · logotipo · avatar, con medidas compactas */
.hd .hdtop{align-items:center;min-height:46px;margin:0}
.hd .hdtop>.hmb{width:40px;height:40px;margin-inline-end:14px;background:transparent;border-color:transparent}
.hd .hdtop>h1{font-size:1.85rem;padding-inline-start:0}
.hd .hdtop>.row{padding:0!important;margin:0!important;flex-wrap:nowrap}

/* Avatar: tamaño sobrio, sin rebotes, anillo estático */
.hd .duo.dh{width:46px;height:46px;--rw:2px}
.hd .duo.dh>.avbtn{width:46px;height:46px}
.hd .duo.dh>.avbtn .i{width:1.3rem;height:1.3rem}
.hd .duo .rb{display:none}
.hd .duo *,.hd .duo{animation:none!important;transition:none!important}
.hd .duo .rgl.gw{opacity:.4}
.hd .duo>.mbd{
  top:auto;bottom:-4px;inset-inline-start:auto;inset-inline-end:-4px;
  width:20px;height:20px;border:0!important;box-shadow:inset 0 0 8px -3px var(--rc)
}
.hd .duo>.mbd .mj{width:.78rem;height:.78rem}

/* Nombre artístico y racha: una línea discreta bajo la fila superior */
.hd .artwrap{margin:6px 0 0}

/* Búsqueda y filtro dentro de la misma capa */
.hd .row.sr{margin:10px 0 0;gap:10px;align-items:center}
.hd .row.sr .sbx{flex:1}
.hd .row.sr>.ib:not(.sbx){width:44px;height:44px;flex:none}
.hd .sbx .q{height:44px;box-sizing:border-box}
