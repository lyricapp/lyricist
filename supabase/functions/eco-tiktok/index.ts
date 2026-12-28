// Lyricist · Edge Function eco-tiktok (verify_jwt = true: solo la usa el editor del perfil, con sesión)
// Recibe { url }. Sigue los enlaces cortos que da la app de TikTok hasta la dirección del vídeo y comprueba,
// con el servicio público de TikTok (oembed), que no lo rechaza. Ese servicio también acepta vídeos que ya no existen:
// si uno no se deja ver, lo dice el reproductor en el perfil. No guarda nada.
// Respuestas: { ok, id, user } · { error: "no" } no es un vídeo público · { error: "luego" } no se ha podido saber.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const HOST = /^(www\.|m\.|vm\.|vt\.)?tiktok\.com$/;

// Solo https y solo tiktok.com: la función nunca pide otra dirección, tampoco al seguir una redirección.
export function limpia(s: unknown): URL | null {
  if (typeof s !== "string" || s.length > 300) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" && HOST.test(u.hostname) && !u.port && !u.username && !u.password ? u : null;
  } catch { return null; }
}
export const video = (u: URL) => /^\/@([\w.]{1,30})\/video\/(\d{8,25})\/?$/.exec(u.pathname);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let u = limpia((await req.json().catch(() => null))?.url);
  if (!u) return json({ error: "no" });
  try {
    for (let i = 0; i < 4 && !video(u); i++) {
      const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(6000), headers: { Accept: "text/html" } });
      await r.body?.cancel();
      const a = r.headers.get("location");
      const n: URL | null = a ? limpia(new URL(a, u).href.split("?")[0]) : null;
      if (!n) return json({ error: r.status >= 500 || r.status === 429 ? "luego" : "no" });
      u = n;
    }
    const m = video(u);
    if (!m) return json({ error: "no" });
    const r = await fetch("https://www.tiktok.com/oembed?url=" + encodeURIComponent(`https://www.tiktok.com/@${m[1]}/video/${m[2]}`),
      { redirect: "error", signal: AbortSignal.timeout(6000), headers: { Accept: "application/json" } });
    if (r.status >= 500 || r.status === 429 || r.status === 403) { await r.body?.cancel(); return json({ error: "luego" }); }
    const d = await r.json().catch(() => null);
    return json(r.ok && d?.html ? { ok: true, id: m[2], user: m[1] } : { error: "no" });
  } catch { return json({ error: "luego" }); }
});
