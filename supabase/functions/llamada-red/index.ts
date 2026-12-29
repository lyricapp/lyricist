// Reparte los servidores de red de una llamada (Cloudflare Realtime TURN). Solo a quien está dentro de una.
// Secretos: TURN_KEY_ID y TURN_KEY_TOKEN. Sin ellos devuelve solo STUN: la llamada funciona en casi todas las wifis.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "https://lyricist.es",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const STUN = [{ urls: "stun:stun.cloudflare.com:3478" }];
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const user = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: dentro, error } = await user.rpc("llamada_estoy");
  if (error || dentro !== true) return json({ error: "fuera" }, 403);

  const id = Deno.env.get("TURN_KEY_ID"), token = Deno.env.get("TURN_KEY_TOKEN");
  if (!id || !token) return json({ iceServers: STUN });
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl: 14400 }), // lo que dura como mucho una llamada
      signal: AbortSignal.timeout(3000),
    });
    const d = await r.json();
    const lista = Array.isArray(d.iceServers) ? d.iceServers : d.iceServers ? [d.iceServers] : [];
    // los navegadores bloquean el puerto 53
    const limpia = lista.map((s: { urls: string | string[] }) => ({ ...s, urls: [s.urls].flat().filter((u) => !/:53(\?|$)/.test(u)) }))
      .filter((s: { urls: string[] }) => s.urls.length);
    if (r.ok && limpia.length) return json({ iceServers: limpia });
    console.error("turn", r.status);
  } catch (e) {
    console.error("turn", (e as Error).name);
  }
  return json({ iceServers: STUN });
});
