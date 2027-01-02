const SB = "https://rzlyaklxfxfuwuocfemr.supabase.co", KEY = "sb_publishable_acmN9ncqKat1bEBT7CGMzg_Drq7jVkr", WEB = "https://lyricist.es/";
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const uno = v => String(Array.isArray(v) ? v[0] : v || "");
const pide = async ruta => {
  const r = await fetch(`${SB}/rest/v1/${ruta}&limit=1`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error("perfil " + r.status);
  return (await r.json())[0] || null;
};
const lee = (h, cols) => pide(`profiles?handle=eq.${encodeURIComponent(h)}&is_public=is.true&select=${cols}`);
const cancion = (u, c, cols) => pide(`public_songs?user_id=eq.${encodeURIComponent(u)}&song_id=eq.${encodeURIComponent(c)}&select=${cols}`);
const IMG = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;
module.exports = async (req, res) => {
  const q = req.query || {}, h = uno(q.h).toLowerCase(), vale = /^[a-z0-9._-]{3,30}$/.test(h), c = /^[\w-]{1,64}$/.test(uno(q.c)) ? uno(q.c) : "";
  if (q.foto) {
    let m = null;
    try { const p = vale && await lee(h, "user_id,photo,photo_path"), s = p && c && await cancion(p.user_id, c, "cover,cover_path"); m = p && (IMG.exec(s && s.cover || "") || IMG.exec(p.photo || ""));
      const ruta = p && ((s && s.cover_path) || p.photo_path);
      if (!m && ruta && /^foto\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(ruta)) {
        const r = await fetch(SB + "/functions/v1/beats-r2", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Origin: "https://lyricist.es" }, body: JSON.stringify({ action: "img-sign-get-batch", paths: [ruta] }), signal: AbortSignal.timeout(4000) });
        const d = r.ok && await r.json(), it = d && d.items && d.items[0];
        if (it && it.estado === "ok" && it.url) { res.statusCode = 302; res.setHeader("Location", it.url); res.setHeader("Cache-Control", "public, max-age=600, s-maxage=600"); return res.end(); }
      } }
    catch (e) { res.statusCode = 503; res.setHeader("Cache-Control", "no-store"); return res.end(); }
    if (!m) { res.statusCode = 302; res.setHeader("Location", WEB + "icon-512.PNG"); res.setHeader("Cache-Control", "public, s-maxage=600"); return res.end(); }
    res.statusCode = 200; res.setHeader("Content-Type", "image/" + m[1]); res.setHeader("Cache-Control", "public, max-age=600, s-maxage=600"); return res.end(Buffer.from(m[2], "base64"));
  }
  const de = /^[a-z]{1,2}$/.test(uno(q.de)) ? "&de=" + uno(q.de) : "", ir = WEB + (vale ? "?a=" + encodeURIComponent(h) + (c ? "&c=" + encodeURIComponent(c) : "") + (q.eco ? "&eco=1" : "") + de : "");
  let p = null, s = null, mal = false;
  try { p = vale && await lee(h, "user_id,name,tagline,genre,updated_at"); if (p && c) s = await cancion(p.user_id, c, "title,genre,updated_at"); } catch (e) { mal = true; }
  const t = s ? `${s.title || "Lyricist"} · ${p.name || "@" + h}` : p ? `${p.name || "@" + h} · Lyricist` : "Lyricist", d = s ? [s.genre, "@" + h, "Lyricist"].filter(Boolean).join(" · ") : p ? [p.tagline || p.genre, "@" + h].filter(Boolean).join(" · ") : "Escribe letras, graba tu voz y comparte tu música",
    img = p ? `${WEB}api/perfil?foto=1&h=${encodeURIComponent(h)}${s ? "&c=" + encodeURIComponent(c) : ""}&v=${encodeURIComponent(String((s || p).updated_at || "").replace(/\D/g, "").slice(0, 14))}` : WEB + "og-lyricist.png";
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", mal ? "no-store" : "public, max-age=0, s-maxage=600");
  res.end(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${E(t)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="description" content="${E(d)}"><meta property="og:type" content="${s ? "music.song" : "profile"}"><meta property="og:site_name" content="Lyricist"><meta property="og:title" content="${E(t)}"><meta property="og:description" content="${E(d)}"><meta property="og:url" content="${E(vale ? WEB + "@" + h + (s ? "/" + c : "") : WEB)}"><meta property="og:image" content="${E(img)}"><meta property="og:image:alt" content="${E(t)}">
<meta name="twitter:card" content="${p ? "summary" : "summary_large_image"}"><meta name="twitter:title" content="${E(t)}"><meta name="twitter:description" content="${E(d)}"><meta name="twitter:image" content="${E(img)}">
<style>html{background:#1c0e07;color:#f3dcc0;font:16px system-ui;height:100%}body{margin:0;height:100%;display:grid;place-items:center}a{color:inherit}</style><script>(function(u,r){try{r=r?new URL(r).hostname:""}catch(e){r=""}location.replace(u+(r&&/\\?/.test(u)?"&r="+encodeURIComponent(r):""))})(${JSON.stringify(ir).replace(/</g, "\\u003c")},document.referrer)</script><noscript><meta http-equiv="refresh" content="0;url=${E(ir)}"></noscript></head><body><a href="${E(ir)}">Lyricist</a></body></html>`);
};
