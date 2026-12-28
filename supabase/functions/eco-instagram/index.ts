// Lyricist · Edge Function eco-instagram (verify_jwt = false: los perfiles públicos se ven sin cuenta)
// Recibe { handle }. Lee del perfil PUBLICADO (nunca de la petición) las publicaciones elegidas y dice cuáles no se dejan ver
// fuera de Instagram: cuenta en privado, publicación borrada o inserción desactivada. Instagram no avisa de ello al navegador,
// enseña una página casi vacía. Si no está claro, no se señala nada. Respuesta: { ok, fuera: ["p/…"] }.
import { createClient } from "npm:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const H = 3600_000, MAX = 600;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// true: se ve · false: Instagram enseña su aviso de contenido no disponible · null: no se sabe
export const lee = (h: string): boolean | null =>
  h.includes("EmbedBrokenMedia") ? false : /class="[^"]*EmbeddedMedia/.test(h) ? true : null;

async function mira(cod: string): Promise<boolean | null> {
  try {
    const r = await fetch(`https://www.instagram.com/${cod}/embed/`,
      { redirect: "manual", signal: AbortSignal.timeout(5000), headers: { Accept: "text/html" } });
    if (r.status !== 200) { await r.body?.cancel(); return null; }
    return lee(await r.text());
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const h = (await req.json().catch(() => null))?.handle;
  if (typeof h !== "string" || !/^[a-z0-9._-]{1,30}$/.test(h)) return json({ error: "bad_request" }, 400);
  const pf = await admin.from("profiles").select("trophies").eq("handle", h).eq("is_public", true).maybeSingle();
  if (pf.error) return json({ error: "server" }, 500);
  const ig = pf.data?.trophies?.eco?.ig;
  const L = (Array.isArray(ig) ? ig : []).filter((c: unknown): c is string => typeof c === "string" && /^(p|reel|tv)\/[\w-]{5,40}$/.test(c)).slice(0, 3);
  if (!L.length) return json({ ok: true, fuera: [] });
  // Lo que se ve se recuerda 12 h; lo que no, 1 h, para que vuelva pronto si se abre la cuenta.
  const { data: g, error } = await admin.from("eco_cache").select("clave,datos,at").in("clave", L.map((c) => "ig:" + c));
  if (error) return json({ error: "server" }, 500);
  const S = new Map<string, boolean>();
  for (const x of g ?? []) if (Date.now() - Date.parse(x.at) < (x.datos?.v ? 12 : 1) * H) S.set(x.clave.slice(3), x.datos?.v === true);
  const falta = L.filter((c) => !S.has(c));
  if (falta.length) {
    const n = await admin.from("eco_cache").select("clave", { count: "exact", head: true })
      .like("clave", "ig:%").gt("at", new Date(Date.now() - H).toISOString());
    if (!n.error && (n.count ?? MAX) < MAX) {
      const R = await Promise.all(falta.map(mira)), filas: { clave: string; datos: { v: boolean }; at: string }[] = [];
      R.forEach((v, i) => { if (v !== null) { S.set(falta[i], v); filas.push({ clave: "ig:" + falta[i], datos: { v }, at: new Date().toISOString() }); } });
      if (filas.length) await admin.from("eco_cache").upsert(filas);
    }
  }
  return json({ ok: true, fuera: L.filter((c) => S.get(c) === false) });
});
