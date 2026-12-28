// Lyricist · Edge Function eco-youtube (verify_jwt = false: los perfiles públicos se ven sin cuenta)
// Recibe { handle }. Lee el canal del perfil PUBLICADO (nunca de la petición) y devuelve sus datos públicos.
// Guarda la respuesta 12 h en eco_cache y limita las consultas, porque la cuota de YouTube
// se comparte con release-date y verify-release, que no pueden quedarse sin ella.
import { createClient } from "npm:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const YT_KEY = Deno.env.get("YOUTUBE_API_KEY") ?? "";
const H = 3600_000, VIDA = 12 * H, MAX = 1200;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function yt(ruta: string, q: Record<string, string>): Promise<any> {
  const r = await fetch("https://www.googleapis.com/youtube/v3/" + ruta + "?" + new URLSearchParams({ ...q, key: YT_KEY }),
    { redirect: "error", signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" } });
  if (r.status === 404) return { items: [] };
  if (!r.ok) throw new Error("servicio");
  return await r.json();
}

// Dirección del canal → filtro de channels.list. Los enlaces /c/ no se pueden consultar y se dejan como enlace.
export function canal(links: unknown): { clave: string; q: Record<string, string> } | null {
  for (const l of Array.isArray(links) ? links : []) {
    let u: URL;
    try { u = new URL(String(l)); } catch { continue; }
    if (!/^(www\.|m\.|music\.)?youtube\.com$/.test(u.hostname)) continue;
    let p = u.pathname;
    try { p = decodeURIComponent(p); } catch { continue; }
    let m = /^\/channel\/(UC[\w-]{22})(\/|$)/.exec(p);
    if (m) return { clave: "id:" + m[1], q: { id: m[1] } };
    m = /^\/@([\p{L}\p{N}\p{M}._·-]{3,60})(\/|$)/u.exec(p);
    if (m) return { clave: "@" + m[1].toLowerCase(), q: { forHandle: "@" + m[1] } };
    m = /^\/user\/([\w-]{1,60})(\/|$)/.exec(p);
    if (m) return { clave: "u:" + m[1].toLowerCase(), q: { forUsername: m[1] } };
  }
  return null;
}
const num = (x: unknown) => (x != null && /^\d+$/.test(String(x)) ? Number(x) : null);
export const seg = (d: unknown) => {
  const m = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(d ?? ""));
  return m ? +(m[1] ?? 0) * 86400 + +(m[2] ?? 0) * 3600 + +(m[3] ?? 0) * 60 + +(m[4] ?? 0) : 0;
};

async function pide(q: Record<string, string>) {
  const c = (await yt("channels", { part: "snippet,statistics", ...q,
    fields: "items(id,snippet(title),statistics(viewCount,subscriberCount,hiddenSubscriberCount,videoCount))" }))?.items?.[0];
  if (!c?.id) return null;
  const s = c.statistics ?? {};
  const pl = await yt("playlistItems", { part: "contentDetails", playlistId: "UU" + c.id.slice(2), maxResults: "6",
    fields: "items(contentDetails(videoId))" });
  const ids = (pl.items ?? []).map((x: any) => x?.contentDetails?.videoId).filter(Boolean);
  const vs = ids.length
    ? (await yt("videos", { part: "snippet,contentDetails,statistics,status", id: ids.join(","),
      fields: "items(id,snippet(title,publishedAt,liveBroadcastContent),contentDetails(duration),statistics(viewCount),status(privacyStatus,embeddable))" })).items ?? []
    : [];
  return {
    id: c.id, titulo: String(c.snippet?.title ?? "").slice(0, 120),
    subs: s.hiddenSubscriberCount ? null : num(s.subscriberCount), visitas: num(s.viewCount), videos: num(s.videoCount),
    lista: vs.filter((v: any) => v?.status?.privacyStatus === "public" && v.snippet?.liveBroadcastContent !== "upcoming")
      .sort((a: any, b: any) => Date.parse(b.snippet?.publishedAt) - Date.parse(a.snippet?.publishedAt)).slice(0, 3)
      .map((v: any) => ({ id: v.id, titulo: String(v.snippet?.title ?? "").slice(0, 140), at: v.snippet?.publishedAt,
        dur: seg(v.contentDetails?.duration), visitas: num(v.statistics?.viewCount), inc: v.status?.embeddable !== false })),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const h = (await req.json().catch(() => null))?.handle;
  if (typeof h !== "string" || !/^[a-z0-9._-]{3,30}$/.test(h)) return json({ error: "bad_request" }, 400);
  const pf = await admin.from("profiles").select("links").eq("handle", h).eq("is_public", true).maybeSingle();
  if (pf.error) return json({ error: "server" }, 500);
  const c = canal(pf.data?.links);
  if (!c) return json({ ok: true, datos: null });

  const { data: g, error } = await admin.from("eco_cache").select("datos,at").eq("clave", c.clave).maybeSingle();
  if (error) return json({ error: "server" }, 500);
  const edad = g ? Date.now() - Date.parse(g.at) : Infinity;
  if (g && edad < VIDA) return json({ ok: true, datos: g.datos, at: g.at });
  const vieja = () => (g && edad < 29 * 24 * H ? json({ ok: true, datos: g.datos, at: g.at }) : json({ error: "luego" }, 503));
  if (!YT_KEY) return vieja();
  const n = await admin.from("eco_cache").select("clave", { count: "exact", head: true }).not("clave", "like", "ig:%").gt("at", new Date(Date.now() - VIDA).toISOString());
  if (n.error || (n.count ?? MAX) >= MAX) return vieja();
  try {
    const datos = await pide(c.q), at = new Date().toISOString();
    const w = await admin.from("eco_cache").upsert({ clave: c.clave, datos, at });
    if (w.error) throw new Error("guardar");
    await admin.from("eco_cache").delete().lt("at", new Date(Date.now() - 29 * 24 * H).toISOString());
    return json({ ok: true, datos, at });
  } catch { return vieja(); }
});
