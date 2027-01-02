import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const ORIGENES = new Set([
  "https://lyricist.es",
  "https://www.lyricist.es",
  "https://lyricist-go74.vercel.app",
]);
const origenOk = (o: string) =>
  ORIGENES.has(o) || /^https:\/\/lyricist-go74-git-[a-z0-9-]+\.vercel\.app$/.test(o);
const cors = (req: Request) => {
  const o = req.headers.get("Origin") ?? "";
  return {
    "Access-Control-Allow-Origin": origenOk(o) ? o : "https://lyricist.es",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Vary": "Origin",
  };
};
const env = (k: string) => Deno.env.get(k) ?? "";
const listo = () =>
  env("NAVER_CLIENT_ID").length >= 8 &&
  env("NAVER_CLIENT_SECRET").length >= 8 &&
  env("NAVER_ESTADO_SECRETO").length >= 32 &&
  !!env("SUPABASE_URL") &&
  !!env("SUPABASE_SERVICE_ROLE_KEY");
const admin = () =>
  createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
const b64 = (b: Uint8Array) =>
  btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64txt = (t: string) => b64(new TextEncoder().encode(t));
const unb64 = (t: string) => {
  const s = t.replace(/-/g, "+").replace(/_/g, "/");
  return atob(s + "=".repeat((4 - (s.length % 4)) % 4));
};
const azar = (n: number) => b64(crypto.getRandomValues(new Uint8Array(n)));
const firma = async (datos: string) => {
  const clave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env("NAVER_ESTADO_SECRETO")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", clave, new TextEncoder().encode(datos));
  return b64(new Uint8Array(mac));
};
const igual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
type Estado = { v: string; e: number; n: string };
const leeEstado = async (estado: string): Promise<Estado | null> => {
  const partes = estado.split(".");
  if (partes.length !== 2) return null;
  if (!igual(partes[1], await firma(partes[0]))) return null;
  try {
    const d = JSON.parse(unb64(partes[0])) as Estado;
    if (!d || typeof d.v !== "string" || typeof d.n !== "string") return null;
    if (!Number.isFinite(d.e) || d.e < Date.now() || d.e > Date.now() + 900000) return null;
    return volverOk(d.v) ? d : null;
  } catch {
    return null;
  }
};
const volverOk = (v: string) => {
  try {
    const u = new URL(v);
    return origenOk(u.origin) && !u.search && !u.hash &&
      /^\/(index\.html)?$/.test(u.pathname);
  } catch {
    return false;
  }
};
const galleta = (req: Request) => {
  const cruda = req.headers.get("Cookie") ?? "";
  for (const trozo of cruda.split(";")) {
    const [k, ...resto] = trozo.trim().split("=");
    if (k === "lyricist_naver") return resto.join("=");
  }
  return "";
};
const redirige = (destino: string, extra: Record<string, string> = {}) =>
  new Response(null, {
    status: 302,
    headers: {
      "Location": destino,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      ...extra,
    },
  });
const falla = (volver: string) =>
  redirige(
    (volverOk(volver) ? volver : "https://lyricist.es/") + "?acceso=error",
    { "Set-Cookie": "lyricist_naver=; Path=/functions/v1/acceso-naver; Max-Age=0; HttpOnly; Secure; SameSite=Lax" },
  );
let sondaCache = { t: 0, ok: false };

Deno.serve(async (req) => {
  const CORS = cors(req);
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), {
      status,
      headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return json({ ok: false }, 405);
  const url = new URL(req.url);
  const q = url.searchParams;

  if (q.get("sonda") === "1") {
    if (!listo() || env("NAVER_PUBLICO") !== "1") return json({ ok: false });
    if (Date.now() - sondaCache.t < 60000) return json({ ok: sondaCache.ok });
    const { error } = await admin().from("acceso_naver").select("naver_id").limit(1);
    sondaCache = { t: Date.now(), ok: !error };
    if (error) console.error("naver", "sonda", error.code ?? "");
    return json({ ok: sondaCache.ok });
  }

  if (!listo()) return json({ ok: false }, 503);
  const retorno = env("SUPABASE_URL") + "/functions/v1/acceso-naver";

  if (q.has("volver")) {
    const volver = q.get("volver") ?? "";
    if (!volverOk(volver)) return json({ ok: false }, 400);
    const n = azar(24);
    const verificador = azar(48);
    const reto = b64(new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verificador)),
    ));
    const datos = b64txt(JSON.stringify({ v: volver, e: Date.now() + 600000, n } satisfies Estado));
    const estado = datos + "." + (await firma(datos));
    const destino = new URL("https://nid.naver.com/oauth2.0/authorize");
    destino.searchParams.set("response_type", "code");
    destino.searchParams.set("client_id", env("NAVER_CLIENT_ID"));
    destino.searchParams.set("redirect_uri", retorno);
    destino.searchParams.set("state", estado);
    destino.searchParams.set("code_challenge", reto);
    destino.searchParams.set("code_challenge_method", "S256");
    return redirige(destino.toString(), {
      "Set-Cookie":
        `lyricist_naver=${n}.${verificador}; Path=/functions/v1/acceso-naver; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
    });
  }

  const estado = await leeEstado(q.get("state") ?? "");
  const volver = estado?.v ?? "";
  if (!estado) return falla(volver);
  const [nGalleta, verificador] = galleta(req).split(".");
  if (!nGalleta || !verificador || !igual(nGalleta, estado.n)) return falla(volver);
  const codigo = q.get("code") ?? "";
  if (!codigo || q.has("error")) return falla(volver);

  try {
    const cuerpo = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: env("NAVER_CLIENT_ID"),
      client_secret: env("NAVER_CLIENT_SECRET"),
      code: codigo,
      state: q.get("state") ?? "",
      redirect_uri: retorno,
      code_verifier: verificador,
    });
    const rToken = await fetch("https://nid.naver.com/oauth2.0/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: cuerpo,
      signal: AbortSignal.timeout(8000),
    });
    const token = await rToken.json().catch(() => ({}));
    if (!rToken.ok || typeof token.access_token !== "string" || !token.access_token) {
      console.error("naver", "token", rToken.status);
      return falla(volver);
    }
    const rPerfil = await fetch("https://openapi.naver.com/v1/nid/me", {
      headers: { "Authorization": "Bearer " + token.access_token },
      signal: AbortSignal.timeout(8000),
    });
    const perfil = await rPerfil.json().catch(() => ({}));
    const r = perfil?.response ?? {};
    const naverId = typeof r.id === "string" ? r.id : "";
    const correo = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
    if (
      !rPerfil.ok || perfil?.resultcode !== "00" || !naverId || naverId.length > 128 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)
    ) {
      console.error("naver", "perfil", rPerfil.status);
      return falla(volver);
    }

    const db = admin();
    const { data: vinculo, error: errVinculo } = await db
      .from("acceso_naver")
      .select("user_id")
      .eq("naver_id", naverId)
      .maybeSingle();
    if (errVinculo) {
      console.error("naver", "vinculo", errVinculo.code ?? "");
      return falla(volver);
    }
    let correoCuenta = correo;
    if (vinculo?.user_id) {
      const { data: dueno, error: errDueno } = await db.auth.admin.getUserById(vinculo.user_id);
      if (errDueno || !dueno?.user?.email) {
        console.error("naver", "dueno");
        return falla(volver);
      }
      correoCuenta = dueno.user.email;
    } else {
      const nombre = typeof r.nickname === "string" && r.nickname
        ? r.nickname
        : typeof r.name === "string" ? r.name : "";
      const { error: errCrear } = await db.auth.admin.createUser({
        email: correo,
        email_confirm: true,
        user_metadata: {
          full_name: nombre,
          name: nombre,
          avatar_url: typeof r.profile_image === "string" ? r.profile_image : "",
        },
        app_metadata: { provider: "naver", naver_id: naverId },
      });
      if (errCrear && !/already|exists|registered/i.test(errCrear.message ?? "")) {
        console.error("naver", "crear", errCrear.code ?? "");
        return falla(volver);
      }
    }

    const { data: enlace, error: errEnlace } = await db.auth.admin.generateLink({
      type: "magiclink",
      email: correoCuenta,
      options: { redirectTo: volver },
    });
    const accion = enlace?.properties?.action_link;
    const uid = enlace?.user?.id;
    if (errEnlace || !accion || !uid) {
      console.error("naver", "enlace", errEnlace?.code ?? "");
      return falla(volver);
    }
    if (!vinculo?.user_id) {
      const { error: errGuardar } = await db
        .from("acceso_naver")
        .insert({ naver_id: naverId, user_id: uid });
      if (errGuardar) {
        console.error("naver", "guardar", errGuardar.code ?? "");
        return falla(volver);
      }
    } else if (vinculo.user_id !== uid) {
      console.error("naver", "cruce");
      return falla(volver);
    }
    return redirige(accion, {
      "Set-Cookie": "lyricist_naver=; Path=/functions/v1/acceso-naver; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
    });
  } catch (e) {
    console.error("naver", "red", (e as Error).name);
    return falla(volver);
  }
});
