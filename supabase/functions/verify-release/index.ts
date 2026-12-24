// Lyricist · Edge Function verify-release (verify_jwt = true)
// Recibe { enlace_id }. Busca el código personal del artista en la descripción
// pública de su canción. No guarda ni registra títulos, descripciones ni respuestas.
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
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Solo se llama a estas dos direcciones fijas; nunca a una dirección que mande el usuario.
async function getJson(url: string): Promise<{ status: number; data: any }> {
  const r = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" } });
  const t = await r.text();
  if (!r.ok || t.length > 300_000) return { status: r.ok ? 502 : r.status, data: null };
  try { return { status: 200, data: JSON.parse(t) }; } catch { return { status: 502, data: null }; }
}

export async function comprobar(p: { plataforma: string; clave: string; url: string; codigo: string }): Promise<string> {
  const tiene = (s: unknown) => String(s ?? "").toUpperCase().split(/[^A-Z0-9-]+/).includes(p.codigo);
  if (p.plataforma === "youtube") {
    if (!YT_KEY) return "solo_manual";
    const q = new URLSearchParams({ part: "snippet,status", id: p.clave, key: YT_KEY,
      fields: "items(snippet(description),status(privacyStatus))" });
    const { status, data } = await getJson("https://www.googleapis.com/youtube/v3/videos?" + q);
    if (status !== 200) return "servicio_no_disponible";
    const v = data?.items?.[0];
    if (!v || v.status?.privacyStatus !== "public") return "no_publica";
    return tiene(v.snippet?.description) ? "ok" : "sin_codigo";
  }
  if (p.plataforma === "soundcloud") {
    const q = new URLSearchParams({ format: "json", url: p.url });
    const { status, data } = await getJson("https://soundcloud.com/oembed?" + q);
    if (status === 404 || status === 403) return "no_publica";
    if (status !== 200) return "servicio_no_disponible";
    return tiene(data?.description) ? "ok" : "sin_codigo";
  }
  return "solo_manual";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const user = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user: u } } = await user.auth.getUser();
  if (!u) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  const id = String(body?.enlace_id ?? "");
  if (!UUID.test(id)) return json({ error: "bad_id" }, 400);

  const pre = await admin.rpc("verif_preparar", { p_user: u.id, p_enlace: id });
  if (pre.error) return pre.error.message.includes("demasiados_intentos")
    ? json({ resultado: "demasiados_intentos" }, 429) : json({ error: "server" }, 500);
  const p = pre.data?.[0];
  if (!p) return json({ resultado: "solo_manual" });

  let resultado: string;
  try { resultado = await comprobar(p); } catch { resultado = "servicio_no_disponible"; }
  if (resultado === "ok") {
    const c = await admin.rpc("verif_confirmar", { p_user: u.id, p_enlace: id });
    if (c.error) resultado = c.error.message.includes("ya_verificado") ? "enlace_ya_verificado" : "servicio_no_disponible";
  }
  return json({ resultado });
});
