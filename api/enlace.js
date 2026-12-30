/* lyricist.es/reto, /reto/<id>, /duelo/<id> y /evento/<id> — tarjeta de un reto, un duelo o un evento para WhatsApp, Instagram, TikTok y compañía.
   Como api/perfil.js: las redes solo leen estas etiquetas; a las personas se las lleva a la app, con el reto o el duelo abierto.
   Lee con la clave pública lo mismo que vería cualquiera sin cuenta. */
const SB = "https://rzlyaklxfxfuwuocfemr.supabase.co", KEY = "sb_publishable_acmN9ncqKat1bEBT7CGMzg_Drq7jVkr", WEB = "https://lyricist.es/";
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const uno = v => String(Array.isArray(v) ? v[0] : v || "");
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const corta = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };
const pide = async ruta => {
  const r = await fetch(`${SB}/rest/v1/${ruta}&limit=1`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error("enlace " + r.status);
  return (await r.json())[0] || null;
};
module.exports = async (req, res) => {
  const q = req.query || {}, duelo = uno(q.t) === "duelo", evento = uno(q.t) === "evento", id = UUID.test(uno(q.id)) ? uno(q.id).toLowerCase() : "", ahora = new Date().toISOString();
  let t = "Lyricist", d = "Escribe letras, graba tu voz y comparte tu música", mal = false, o = null, img = "";
  try {
    if (evento) {
      o = id && await pide(`eventos?id=eq.${id}&estado=in.(publicado,cancelado)&select=titulo,estado,dia,hora,sala,ciudad,cartel_path,fondo_path`);
      if (o) {
        const f = /^\d{4}-\d\d-\d\d$/.test(o.dia || "") ? new Date(o.dia + "T12:00:00Z").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) : "";
        const c = [f && f[0].toUpperCase() + f.slice(1), String(o.hora || "").slice(0, 5)].filter(Boolean).join(", "), p = o.cartel_path || o.fondo_path || "";
        t = corta(o.titulo, 80) || t; d = (o.estado === "cancelado" ? "Cancelado. " : "") + [c, o.sala, o.ciudad].filter(Boolean).join(" · ");
        if (/^[0-9a-f-]{36}\/[A-Za-z0-9_-]{8,64}\.(jpg|png|webp)$/.test(p)) img = `${SB}/storage/v1/object/public/eventos/${p}`;
      }
    } else if (duelo) {
      o = id && await pide(`duels?id=eq.${id}&status=eq.active&select=title,ch_name,ch_handle,op_name,op_handle,ends_at`);
      if (o) { const n = (a, b) => a || "@" + b; t = `${n(o.ch_name, o.ch_handle)} vs ${n(o.op_name, o.op_handle)}`; d = `Duelo de rimas: «${corta(o.title, 80)}». ${o.ends_at > ahora ? "Lee los versos y vota." : "Mira cómo terminó."}`; }
    } else {
      o = await pide(`challenges?${id ? "id=eq." + id + "&" : ""}starts_at=lte.${encodeURIComponent(ahora)}&order=starts_at.desc&select=title,prompt,ends_at`);
      if (o) { t = `Reto: ${corta(o.title, 80)}`; d = corta(o.prompt, 170) || (Date.parse(o.ends_at) > Date.now() ? "Escribe tu versión y participa." : "Lee las versiones."); }
    }
  } catch (e) { mal = true; }
  const url = WEB + (evento ? "evento" : duelo ? "duelo" : "reto") + (id ? "/" + id : ""), ir = WEB + (evento || duelo ? (id ? (evento ? "#n=ev:" : "#n=duel:") + id : "") : "#n=reto"), propia = !!img;
  if (!img) img = WEB + "og-lyricist.png";
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", mal ? "no-store" : "public, max-age=0, s-maxage=300");
  res.end(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${E(t)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="description" content="${E(d)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Lyricist"><meta property="og:title" content="${E(t)}"><meta property="og:description" content="${E(d)}"><meta property="og:url" content="${E(url)}"><meta property="og:image" content="${img}">${propia ? "" : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'}<meta property="og:image:alt" content="${E(t)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${E(t)}"><meta name="twitter:description" content="${E(d)}"><meta name="twitter:image" content="${img}">
<style>html{background:#1c0e07;color:#f3dcc0;font:16px system-ui;height:100%}body{margin:0;height:100%;display:grid;place-items:center}a{color:inherit}</style><script>(function(u,r){try{r=r?new URL(r).hostname:""}catch(e){r=""}location.replace(r?u.replace("/#","/?r="+encodeURIComponent(r)+"#"):u)})(${JSON.stringify(ir)},document.referrer)</script><noscript><meta http-equiv="refresh" content="0;url=${E(ir)}"></noscript></head><body><a href="${E(ir)}">Lyricist</a></body></html>`);
};
