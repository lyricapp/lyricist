import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const ORIGENES = new Set([
  "https://lyricist.es",
  "https://www.lyricist.es",
  "https://lyricist-go74.vercel.app",
  "https://lyricapp.github.io",
]);
const cors = (req: Request) => {
  const o = req.headers.get("Origin") ?? "";
  const ok = ORIGENES.has(o) || /^https:\/\/lyricist-go74-git-[a-z0-9-]+\.vercel\.app$/.test(o);
  return {
    "Access-Control-Allow-Origin": ok ? o : "https://lyricist.es",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};
const STUN = [{ urls: "stun:stun.cloudflare.com:3478" }];
const rutas = () => ({
  turn: !!(Deno.env.get("TURN_KEY_ID") && Deno.env.get("TURN_KEY_TOKEN")),
  sfu: !!(Deno.env.get("SFU_APP_ID") && Deno.env.get("SFU_APP_SECRET")),
  agora: !!(Deno.env.get("AGORA_APP_ID") && Deno.env.get("AGORA_CERTIFICATE")),
});

Deno.serve(async (req) => {
  const CORS = cors(req);
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const user = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: dentro, error } = await user.rpc("llamada_estoy");
  if (error) return json({ error: "db" }, 502);
  if (dentro !== true) return json({ error: "fuera" }, 403);

  const id = Deno.env.get("TURN_KEY_ID"), token = Deno.env.get("TURN_KEY_TOKEN");
  if (!id || !token) {
    console.error("turn", "sin-secretos");
    return json({ iceServers: STUN, turn: false, rutas: rutas() });
  }
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ttl: 14400 }),
        signal: AbortSignal.timeout(3000),
      });
      const d = await r.json().catch(() => ({}));
      const lista = Array.isArray(d.iceServers) ? d.iceServers : d.iceServers ? [d.iceServers] : [];
      const limpia = lista.map((s: { urls: string | string[] }) => ({ ...s, urls: [s.urls].flat().filter((u) => !/:53(\?|$)/.test(u)) }))
        .filter((s: { urls: string[] }) => s.urls.length);
      if (r.ok && limpia.length) return json({ iceServers: limpia, turn: true, rutas: rutas() });
      console.error("turn", r.status);
      if (r.status < 500) break;
    } catch (e) {
      console.error("turn", (e as Error).name);
    }
  }
  return json({ iceServers: STUN, turn: false, rutas: rutas() });
});
