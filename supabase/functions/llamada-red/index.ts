import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { agoraValido, canalAgora, tokenAgora, uidAgora } from "./agora.ts";
import { miembroSkyway, salaSkyway, skywayValido, tokenSkyway } from "./skyway.ts";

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
const AGORA_SEG_MES = 9000 * 60;
const AGORA_SEG_TRAMO = 900;
const TURN_BYTES_MES = 800_000_000_000;
const TURN_BYTES_CREDENCIAL = 180_000_000;
const TURN_TTL = 3600;
const SKYWAY_SEG_MES = 600 * 60;
const SKYWAY_CONEXIONES_MES = 100;
const SKYWAY_SEG_TRAMO = 900;
const secretosAgora = () => {
  const appId = Deno.env.get("AGORA_APP_ID") ?? "";
  const certificado = Deno.env.get("AGORA_CERTIFICATE") ?? "";
  return agoraValido(appId, certificado) ? { appId, certificado } : null;
};
const secretosSkyway = () => {
  const appId = Deno.env.get("SKYWAY_APP_ID") ?? "";
  const secreto = Deno.env.get("SKYWAY_SECRET_KEY") ?? "";
  const prueba = Deno.env.get("SKYWAY_MODO") === "prueba";
  return prueba && skywayValido(appId, secreto) ? { appId, secreto } : null;
};
const rutas = () => ({
  turn: !!(Deno.env.get("TURN_KEY_ID") && Deno.env.get("TURN_KEY_TOKEN")),
  sfu: !!(Deno.env.get("SFU_APP_ID") && Deno.env.get("SFU_APP_SECRET")),
  agora: !!secretosAgora(),
  skyway: !!secretosSkyway(),
  skywayPrueba: true,
});
const texto = (v: unknown, max: number) => typeof v === "string" && v.length <= max ? v : "";

Deno.serve(async (req) => {
  const CORS = cors(req);
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const cuerpo = await req.json().catch(() => ({}));
  const accion = texto(cuerpo?.accion, 20) || "ice";
  const user = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: sesion, error: errorSesion } = await user.auth.getUser();
  const uid = sesion?.user?.id ?? "";
  if (errorSesion || !uid) return json({ error: "fuera" }, 403);
  const llaveServicio = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const servicio = llaveServicio
    ? createClient(Deno.env.get("SUPABASE_URL")!, llaveServicio, { auth: { persistSession: false } })
    : null;
  const presupuesto = async () => {
    if (!servicio) return null;
    const { data, error } = await servicio.rpc("red_estado");
    if (error || !data) return null;
    return {
      agoraSegUsados: Number(data.agoraSeg) || 0,
      agoraSegLimite: AGORA_SEG_MES,
      turnBytesUsados: Number(data.turnBytes) || 0,
      turnBytesLimite: TURN_BYTES_MES,
      turnCredenciales: Number(data.turnCred) || 0,
      skywaySegUsados: Number(data.skywaySeg) || 0,
      skywaySegLimite: SKYWAY_SEG_MES,
      skywayConexiones: Number(data.skywayConexiones) || 0,
      skywayConexionesLimite: SKYWAY_CONEXIONES_MES,
    };
  };

  if (accion === "estado") {
    return json({ rutas: rutas(), presupuesto: await presupuesto() });
  }

  if (accion === "cerrar") {
    const reserva = texto(cuerpo?.reserva, 64);
    if (!servicio || !reserva) return json({ ok: false, motivo: "sin-freno" });
    const { data, error } = await servicio.rpc("red_cerrar_reserva", { p_reserva: reserva, p_usuario: uid });
    if (error) {
      console.error("red-cerrar", error.code || "db");
      return json({ ok: false, motivo: "db" });
    }
    return json(data ?? { ok: false });
  }

  if (accion === "agora" || accion === "skyway") {
    const proveedor = accion;
    const agora = proveedor === "agora" ? secretosAgora() : null;
    const skyway = proveedor === "skyway" ? secretosSkyway() : null;
    if (!agora && !skyway) return json({ ruta: "malla", motivo: "sin-secretos", rutas: rutas() });
    if (!servicio) return json({ ruta: "malla", motivo: "sin-freno", rutas: rutas() });
    const id = texto(cuerpo?.id, 200);
    const sid = texto(cuerpo?.sid, 64);
    const motivo = texto(cuerpo?.motivo, 20);
    if (!id || !sid || !["entra", "fallo", "grupo", "renueva"].includes(motivo)) {
      return json({ ruta: "malla", motivo: "datos", rutas: rutas() });
    }
    const rpcSigue = cuerpo?.tipo === "dir" ? "ll_sigue" : "pc_llamada_sigue";
    const { data: sigue, error: errorSigue } = await user.rpc(rpcSigue, { p_id: id, p_sid: sid });
    const gente = Array.isArray(sigue) ? sigue : Array.isArray(sigue?.gente) ? sigue.gente : [];
    const dentro = gente.some((g: { s?: string; u?: string }) => g && g.u === uid && (!g.s || g.s === sid));
    if (errorSigue || !dentro) return json({ ruta: "malla", motivo: "fuera", rutas: rutas() });
    if (skyway) {
      const sala = await salaSkyway(skyway.secreto, id);
      const { data: reserva, error: errorReserva } = await servicio.rpc("red_reservar_skyway", {
        p_llamada: id, p_usuario: uid, p_sid: sid, p_seg: SKYWAY_SEG_TRAMO,
        p_limite_seg: SKYWAY_SEG_MES, p_limite_conexiones: SKYWAY_CONEXIONES_MES,
        p_canal: sala, p_motivo: motivo,
      });
      if (errorReserva) {
        console.error("red-skyway", errorReserva.code || "db");
        return json({ ruta: "malla", motivo: "sin-freno", rutas: rutas() });
      }
      if (!reserva?.ok) {
        return json({ ruta: "malla", motivo: reserva?.motivo || "presupuesto", rutas: rutas(), presupuesto: await presupuesto() });
      }
      const miembro = await miembroSkyway(skyway.secreto, uid);
      const mapa: Record<string, string> = {};
      for (const g of gente) {
        if (g && typeof g.u === "string" && g.u) mapa[await miembroSkyway(skyway.secreto, g.u)] = g.u;
      }
      const token = await tokenSkyway({
        appId: skyway.appId, secreto: skyway.secreto, sala: reserva.canal,
        miembro, publica: cuerpo?.lee !== true, seg: SKYWAY_SEG_TRAMO,
      });
      return json({
        ruta: "skyway", proveedor: "skyway", sala: reserva.canal, miembro, token,
        seg: SKYWAY_SEG_TRAMO, reserva: reserva.reserva, mapa, gente: gente.length,
        rutas: rutas(), presupuesto: await presupuesto(),
      });
    }
    const canal = await canalAgora(agora!.certificado, id);
    const { data: reserva, error: errorReserva } = await servicio.rpc("red_reservar_agora", {
      p_llamada: id, p_usuario: uid, p_sid: sid, p_seg: AGORA_SEG_TRAMO,
      p_limite_seg: AGORA_SEG_MES, p_canal: canal, p_motivo: motivo,
    });
    if (errorReserva) {
      console.error("red-agora", errorReserva.code || "db");
      return json({ ruta: "malla", motivo: "sin-freno", rutas: rutas() });
    }
    if (!reserva?.ok) {
      return json({ ruta: "malla", motivo: reserva?.motivo || "presupuesto", rutas: rutas(), presupuesto: await presupuesto() });
    }
    const mio = await uidAgora(uid);
    const mapa: Record<string, string> = {};
    for (const g of gente) {
      if (g && typeof g.u === "string" && g.u) mapa[String(await uidAgora(g.u))] = g.u;
    }
    const token = await tokenAgora({
      appId: agora!.appId, certificado: agora!.certificado, canal: reserva.canal,
      uid: mio, publica: cuerpo?.lee !== true, seg: AGORA_SEG_TRAMO,
    });
    return json({
      ruta: "agora", proveedor: "agora", appId: agora!.appId, canal: reserva.canal,
      uid: mio, token, seg: AGORA_SEG_TRAMO, reserva: reserva.reserva, mapa,
      gente: gente.length, rutas: rutas(), presupuesto: await presupuesto(),
    });
  }

  if (accion !== "ice") return json({ error: "accion" }, 400);
  const { data: dentro, error } = await user.rpc("llamada_estoy");
  if (error) return json({ error: "db" }, 502);
  if (dentro !== true) return json({ error: "fuera" }, 403);
  const idTurn = Deno.env.get("TURN_KEY_ID"), tokenTurn = Deno.env.get("TURN_KEY_TOKEN");
  if (!idTurn || !tokenTurn) {
    console.error("turn", "sin-secretos");
    return json({ iceServers: STUN, turn: false, motivo: "sin-secretos", rutas: rutas() });
  }
  if (!servicio) {
    console.error("turn", "sin-freno");
    return json({ iceServers: STUN, turn: false, motivo: "sin-freno", rutas: rutas() });
  }
  const { data: reserva, error: errorReserva } = await servicio.rpc("red_reservar_turn", {
    p_usuario: uid,
    p_sid: texto(cuerpo?.sid, 64),
    p_bytes: TURN_BYTES_CREDENCIAL,
    p_limite_bytes: TURN_BYTES_MES,
  });
  if (errorReserva) {
    console.error("red-turn", errorReserva.code || "db");
    return json({ iceServers: STUN, turn: false, motivo: "sin-freno", rutas: rutas() });
  }
  if (!reserva?.ok) {
    return json({
      iceServers: STUN,
      turn: false,
      motivo: reserva?.motivo || "presupuesto",
      rutas: rutas(),
      presupuesto: await presupuesto(),
    });
  }
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${idTurn}/credentials/generate-ice-servers`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenTurn}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ttl: TURN_TTL }),
        signal: AbortSignal.timeout(3000),
      });
      const d = await r.json().catch(() => ({}));
      const lista = Array.isArray(d.iceServers) ? d.iceServers : d.iceServers ? [d.iceServers] : [];
      const limpia = lista.map((s: { urls: string | string[] }) => ({ ...s, urls: [s.urls].flat().filter((u) => !/:53(\?|$)/.test(u)) }))
        .filter((s: { urls: string[] }) => s.urls.length);
      if (r.ok && limpia.length) {
        return json({ iceServers: limpia, turn: true, ttl: TURN_TTL, rutas: rutas(), presupuesto: await presupuesto() });
      }
      console.error("turn", r.status);
      if (r.status < 500) break;
    } catch (e) {
      console.error("turn", (e as Error).name);
    }
  }
  return json({ iceServers: STUN, turn: false, motivo: "red", rutas: rutas(), presupuesto: await presupuesto() });
});
