// Lyricist · Edge Function release-date (verify_jwt = true)
// Recibe { song_id, urls }. Pregunta a la plataforma cuándo se publicó cada enlace y lo guarda.
// La fecha nunca viene de la app: aunque la mande, se ignora.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const YT_KEY = Deno.env.get("YOUTUBE_API_KEY") ?? "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// Solo direcciones fijas; la clave ya viene limpia de leer_enlace().
async function getJson(url: string): Promise<any> {
  const r = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" } });
  const t = await r.text();
  if (!r.ok || t.length > 1_000_000) throw new Error("servicio");
  return JSON.parse(t);
}

type Fecha = { publicada: string; solo_dia: boolean } | null;
const dia = (s: unknown): Fecha => {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(s ?? ""));
  return m && !m[1].startsWith("0000") && !isNaN(Date.parse(m[1])) ? { publicada: m[1] + "T00:00:00Z", solo_dia: true } : null;
};
export async function fecha(plataforma: string, clave: string): Promise<Fecha> {
  if (plataforma === "youtube") {
    if (!YT_KEY) throw new Error("sin_clave");
    const q = new URLSearchParams({ part: "snippet,status", id: clave, key: YT_KEY,
      fields: "items(snippet(publishedAt),status(privacyStatus))" });
    const v = (await getJson("https://www.googleapis.com/youtube/v3/videos?" + q))?.items?.[0];
    const at = v?.snippet?.publishedAt;
    return v?.status?.privacyStatus === "public" && !isNaN(Date.parse(at)) ? { publicada: at, solo_dia: false } : null;
  }
  if (plataforma === "deezer") {
    const d = await getJson("https://api.deezer.com/" + clave);
    if (d?.error && d.error.code !== 800) throw new Error("servicio");
    return dia(d?.release_date ?? d?.album?.release_date);
  }
  if (plataforma === "apple") {
    const d = await getJson("https://itunes.apple.com/lookup?" + new URLSearchParams({ id: clave }));
    return dia(d?.results?.[0]?.releaseDate);
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const user = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user: u } } = await user.auth.getUser();
  if (!u) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const song = body?.song_id, urls = body?.urls;
  if (typeof song !== "string" || !song || song.length > 40 || !Array.isArray(urls) || urls.length > 12 ||
    urls.some((x: unknown) => typeof x !== "string" || x.length > 400)) return json({ error: "bad_request" }, 400);

  const pre = await admin.rpc("fechas_preparar", { p_user: u.id, p_song: song, p_urls: urls });
  if (pre.error) {
    const m = pre.error.message;
    return m.includes("demasiados_intentos") ? json({ error: "demasiados_intentos" }, 429)
      : m.includes("sin_cancion") ? json({ error: "sin_cancion" }, 409) : json({ error: "server" }, 500);
  }
  const r = await Promise.allSettled((pre.data ?? []).map(async (p: { plataforma: string; clave: string }) => {
    const f = await fecha(p.plataforma, p.clave);
    if (!f) return;
    const { error } = await admin.rpc("fechas_guardar", { p_user: u.id, p_song: song, p_plataforma: p.plataforma,
      p_clave: p.clave, p_publicada: f.publicada, p_solo_dia: f.solo_dia });
    if (error) throw new Error("guardar");
  }));
  return json({ ok: true, pendientes: r.filter((x) => x.status === "rejected").length });
});
