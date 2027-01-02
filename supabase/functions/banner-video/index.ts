
import { createClient } from "npm:@supabase/supabase-js@2";
import { createHash } from "node:crypto";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const R2_BUCKET = Deno.env.get("R2_BUCKET") ?? "";
const R2_ENDPOINT = (Deno.env.get("R2_ENDPOINT") ?? "").replace(/\/$/, "");
const R2_KEY = Deno.env.get("R2_ACCESS_KEY_ID") ?? "";
const R2_SECRET = Deno.env.get("R2_SECRET_ACCESS_KEY") ?? "";
const MAX_VIDEO = 10485760, MAX_POSTER = 524288, MAX_FILAS = 20, MAX_SUYOS = 5, DIA = 86400;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ORIGINS = new Set(["https://lyricist.es", "https://www.lyricist.es", "https://lyricist-go74.vercel.app"]);
const CORS = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const enc = new TextEncoder();
async function sha256Hex(data: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(data));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, enc.encode(data));
}
async function signingKey(date: string): Promise<ArrayBuffer> {
  let k = await hmac(enc.encode("AWS4" + R2_SECRET), date);
  k = await hmac(k, "auto");
  k = await hmac(k, "s3");
  return hmac(k, "aws4_request");
}
const uriEncode = (s: string) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

async function presign(method: string, key: string, expires: number, contentType?: string, size?: number, fijo?: Date, cache?: string, soloCrear = false): Promise<string> {
  const host = new URL(R2_ENDPOINT).host;
  const now = fijo ?? new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const headers: Record<string, string> = { host };
  if (method === "PUT") {
    headers["content-length"] = String(size);
    headers["content-type"] = contentType || "application/octet-stream";
    if (soloCrear) headers["if-none-match"] = "*";
  }
  const signedHeaders = Object.keys(headers).sort().join(";");
  const canonicalHeaders = Object.keys(headers).sort().map((h) => `${h}:${headers[h]}\n`).join("");
  const qs = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${R2_KEY}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expires),
    "X-Amz-SignedHeaders": signedHeaders,
  });
  if (cache) qs.set("response-cache-control", cache);
  const canonicalUri = "/" + R2_BUCKET + "/" + key.split("/").map(uriEncode).join("/");
  const canonicalQs = [...qs.entries()].sort().map(([k, v]) => `${uriEncode(k)}=${uriEncode(v)}`).join("&");
  const canonical = [method, canonicalUri, canonicalQs, canonicalHeaders, signedHeaders, "UNSIGNED-PAYLOAD"].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonical)].join("\n");
  const sig = [...new Uint8Array(await hmac(await signingKey(date), toSign))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${R2_ENDPOINT}${canonicalUri}?${canonicalQs}&X-Amz-Signature=${sig}`;
}

async function r2Fetch(method: string, key: string, query = "", body?: string | Uint8Array, contentType?: string, extra?: Record<string, string>): Promise<Response> {
  const host = new URL(R2_ENDPOINT).host;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const payloadHash = typeof body === "string" || body === undefined
    ? await sha256Hex(body ?? "")
    : [...new Uint8Array(await crypto.subtle.digest("SHA-256", body))]
      .map((b) => b.toString(16).padStart(2, "0")).join("");
  const headers: Record<string, string> = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) headers["content-type"] = contentType;
  if (extra) Object.assign(headers, extra);
  const signedHeaders = Object.keys(headers).sort().join(";");
  const canonicalHeaders = Object.keys(headers).sort().map((h) => `${h}:${headers[h]}\n`).join("");
  const canonicalUri = "/" + R2_BUCKET + (key ? "/" + key.split("/").map(uriEncode).join("/") : "");
  const canonical = [method, canonicalUri, query, canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonical)].join("\n");
  const sig = [...new Uint8Array(await hmac(await signingKey(date), toSign))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  return fetch(`${R2_ENDPOINT}${canonicalUri}${query ? "?" + query : ""}`, {
    method,
    headers: {
      ...headers,
      Authorization: `AWS4-HMAC-SHA256 Credential=${R2_KEY}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}`,
    },
    body,
  });
}

const kv = (id: string) => `banners/${id}.mp4`;
const kp = (id: string) => `banners/${id}.jpg`;
async function enlaces(id: string) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  const c = `public, max-age=${2 * DIA}, immutable`;
  const [video, poster] = await Promise.all([kv(id), kp(id)]
    .map((k) => presign("GET", k, 2 * DIA, undefined, undefined, d, c)));
  return { video, poster };
}
async function borraLote(keys: string[]): Promise<boolean> {
  const unicas = [...new Set(keys.filter(Boolean))];
  for (let i = 0; i < unicas.length; i += 1000) {
    const tanda = unicas.slice(i, i + 1000);
    const xml = '<?xml version="1.0" encoding="UTF-8"?><Delete><Quiet>true</Quiet>' +
      tanda.map((k) => "<Object><Key>" +
        k.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
        "</Key></Object>").join("") + "</Delete>";
    const bytes = enc.encode(xml);
    const md5 = createHash("md5").update(bytes).digest("base64");
    try {
      const r = await r2Fetch("POST", "", "delete=", bytes, "application/xml",
        { "content-md5": md5 });
      const text = await r.text();
      if (!r.ok || text.includes("<Error>")) return false;
    } catch {
      return false;
    }
  }
  return true;
}
async function cabeza(key: string): Promise<{ status: number; size: number }> {
  try {
    const r = await r2Fetch("HEAD", key);
    await r.body?.cancel();
    return { status: r.status, size: Number(r.headers.get("content-length") ?? 0) };
  } catch {
    return { status: 0, size: 0 };
  }
}
async function limpia(): Promise<{ borradas: number; adoptadas: number }> {
  let borradas = 0, adoptadas = 0;
  try {
    const ahora = new Date().toISOString();
    const [borrandoQ, expiradasQ] = await Promise.all([
      admin.from("r2_uploads").select("key,estado,expira_at")
        .eq("tipo", "banner").eq("estado", "borrando").limit(200),
      admin.from("r2_uploads").select("key,estado,expira_at")
        .eq("tipo", "banner").eq("estado", "reservada")
        .lt("expira_at", ahora).limit(200),
    ]);
    const filas = [...(borrandoQ.data ?? []), ...(expiradasQ.data ?? [])];
    const claves = filas.map((f) => String(f.key));
    if (claves.length && await borraLote(claves)) {
      const { error } = await admin.from("r2_uploads").delete().in("key", claves);
      if (!error) borradas += claves.length;
    }
    const r = await r2Fetch("GET", "", "list-type=2&max-keys=1000&prefix=banners%2F");
    if (!r.ok) return { borradas, adoptadas };
    const xml = await r.text();
    const { data, error } = await admin.from("banners_video")
      .select("id,created_by,bytes");
    if (error || !data) return { borradas, adoptadas };
    const vivos = new Map(data.map((x) => [String(x.id), x]));
    const { data: registradas } = await admin.from("r2_uploads")
      .select("key").eq("tipo", "banner").in("estado", ["reservada", "activa"]);
    const conFila = new Set((registradas ?? []).map((x) => String(x.key)));
    const huerfanas: string[] = [];
    const adoptar: Record<string, unknown>[] = [];
    for (const m of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const k = m[1].match(/<Key>(banners\/([0-9a-f-]{36})\.(mp4|jpg))<\/Key>/);
      const t = m[1].match(/<LastModified>([^<]+)</);
      if (!k || !t) continue;
      const vivo = vivos.get(k[2]);
      if (!vivo) {
        if (Date.now() - Date.parse(t[1]) > 36e5) huerfanas.push(k[1]);
        continue;
      }
      if (!conFila.has(k[1]) && vivo.created_by) {
        const h = await cabeza(k[1]);
        if (h.status === 200 && h.size > 0) {
          adoptar.push({
            key: k[1], user_id: vivo.created_by, bytes: h.size,
            estado: "activa", logica: `banner-${k[2]}-${k[3] === "mp4" ? "video" : "poster"}`,
            tipo: "banner",
          });
        }
      }
    }
    if (adoptar.length) {
      const { error: insErr } = await admin.from("r2_uploads")
        .upsert(adoptar, { onConflict: "key", ignoreDuplicates: true });
      if (!insErr) adoptadas = adoptar.length;
    }
    if (huerfanas.length && await borraLote(huerfanas)) {
      await admin.from("r2_uploads").delete().in("key", huerfanas);
      borradas += huerfanas.length;
    }
  } catch {  }
  return { borradas, adoptadas };
}
async function mantenimientoOk(req: Request): Promise<boolean> {
  const clave = req.headers.get("x-mantenimiento") ?? "";
  if (!/^[0-9a-f]{64}$/.test(clave)) return false;
  const { data, error } = await admin.rpc("r2_mantenimiento_ok", {
    p_clave: clave,
  });
  return !error && data === true;
}
async function suyos(uid: string): Promise<number> {
  const { count, error } = await admin.from("banners_video").select("id", { count: "exact", head: true }).eq("created_by", uid);
  return error ? MAX_SUYOS : count ?? 0;
}
const txt = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
function campos(b: Record<string, unknown>) {
  const titulo = txt(b.titulo, 120), boton = txt(b.boton, 40), destino = txt(b.destino, 500);
  if (!titulo) return null;
  if (!["", "reto", "perfil", "componer", "instalar"].includes(destino) && !/^https:\/\/[^\s]+$/.test(destino)) return null;
  let termina_at: string | null = null;
  if (b.termina_at) {
    const t = Date.parse(String(b.termina_at));
    if (!Number.isFinite(t)) return null;
    termina_at = new Date(t).toISOString();
  }
  return { titulo, boton, destino, activo: b.activo !== false, termina_at, updated_at: new Date().toISOString() };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "",
    ok = ORIGINS.has(origin) || (!origin && !!req.headers.get("x-mantenimiento"));
  const r = ok ? await handle(req) : json({ error: "origin" }, 403);
  if (ok) r.headers.set("Access-Control-Allow-Origin", origin);
  r.headers.set("Vary", "Origin");
  r.headers.set("Cache-Control", "no-store");
  return r;
});

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_KEY || !R2_SECRET) return json({ error: "not_configured" }, 503);
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const accion = String(b.accion ?? "");

  if (accion === "limpiar") {
    if (!(await mantenimientoOk(req))) return json({ error: "unauthorized" }, 401);
    const r = await limpia();
    return json({ ok: true, ...r });
  }

  if (accion === "activos") {
    const ya = new Date().toISOString();
    const { data, error } = await admin.from("banners_video")
      .select("id,titulo,boton,destino,sonido").eq("activo", true).eq("estado", "aprobado")
      .or(`termina_at.is.null,termina_at.gt.${ya}`)
      .order("created_at", { ascending: false }).limit(5);
    if (error) return json({ error: "db" }, 500);
    return json({ lista: await Promise.all((data ?? []).map(async (x) => ({ ...x, ...await enlaces(x.id) }))) });
  }

  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const { data: es, error: e0 } = await userClient.from("app_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (e0) return json({ error: "db" }, 500);
  if (!es) {
    const { data: g, error: e1 } = await userClient.from("anuncio_gestores").select("user_id").eq("user_id", user.id).maybeSingle();
    if (e1) return json({ error: "db" }, 500);
    if (!g) return json({ error: "forbidden" }, 403);
  }
  const jefe = !!es;

  if (accion === "todos") {
    let q = admin.from("banners_video")
      .select("id,titulo,boton,destino,sonido,activo,termina_at,segundos,created_at,updated_at,estado,motivo" + (jefe ? ",created_by" : ""));
    if (!jefe) q = q.eq("created_by", user.id);
    const { data, error } = await q.order("created_at", { ascending: false }).limit(MAX_FILAS)
      .returns<Array<{ id: string }>>();
    if (error) return json({ error: "db" }, 500);
    return json({ lista: await Promise.all((data ?? []).map(async (x) => ({ ...x, ...await enlaces(x.id) }))) });
  }
  if (accion === "firmar") {
    const v = Number(b.bytes), p = Number(b.poster);
    if (!Number.isInteger(v) || v < 1000 || v > MAX_VIDEO || !Number.isInteger(p) || p < 100 || p > MAX_POSTER) return json({ error: "size" }, 400);
    const { count, error } = await admin.from("banners_video").select("id", { count: "exact", head: true });
    if (error) return json({ error: "db" }, 500);
    if ((count ?? 0) >= MAX_FILAS) return json({ error: "full" }, 409);
    if (!jefe && await suyos(user.id) >= MAX_SUYOS) return json({ error: "full5" }, 409);
    await limpia();
    const id = crypto.randomUUID();
    const { data: reserva, error: resErr } = await admin.rpc("reservar_lote", {
      p_uid: user.id, p_lote: id,
      p_items: [
        { tipo: "banner", rol: "video", destino: id, bytes: v, content_type: "video/mp4" },
        { tipo: "banner", rol: "poster", destino: id, bytes: p, content_type: "image/jpeg" },
      ],
    });
    if (resErr || !reserva) return json({ error: "db" }, 500);
    if (reserva.ok !== true) {
      return json({ error: reserva.error === "quota" ? "quota" : "db" },
        reserva.error === "quota" ? 413 : 500);
    }
    const [video, poster] = await Promise.all([
      presign("PUT", kv(id), 900, "video/mp4", v, undefined, undefined, true),
      presign("PUT", kp(id), 900, "image/jpeg", p, undefined, undefined, true),
    ]);
    return json({ id, video, poster });
  }

  const id = String(b.id ?? "");
  if (!UUID_RE.test(id)) return json({ error: "bad_request" }, 400);
  if (accion === "crear") {
    const c = campos(b), s = Number(b.segundos);
    if (!c || !(s > 0.5 && s <= 31)) return json({ error: "bad_request" }, 400);
    const { data: ya } = await admin.from("banners_video")
      .select("id,created_by").eq("id", id).maybeSingle();
    if (ya) {
      return ya.created_by === user.id || jefe
        ? json({ ok: true, id })
        : json({ error: "missing" }, 404);
    }
    if (!jefe && await suyos(user.id) >= MAX_SUYOS) return json({ error: "full5" }, 409);
    const { data: filas, error: filasErr } = await admin.from("r2_uploads")
      .select("key,bytes,estado,logica")
      .eq("lote", id).eq("user_id", user.id).eq("tipo", "banner")
      .in("estado", ["reservada", "activa"]);
    if (filasErr) return json({ error: "db" }, 500);
    if (!filas || filas.length !== 2) return json({ error: "missing" }, 409);
    const filaVideo = filas.find((f) => f.key === kv(id));
    const filaPoster = filas.find((f) => f.key === kp(id));
    if (!filaVideo || !filaPoster) return json({ error: "missing" }, 409);
    const r = await r2Fetch("GET", kv(id), "", undefined, undefined, { range: "bytes=0-11" });
    const cab = r.ok ? new Uint8Array(await r.arrayBuffer()) : new Uint8Array();
    const total = Number((r.headers.get("content-range") ?? "").split("/")[1]);
    const po = await cabeza(kp(id));
    if (!po || po.status !== 200 || po.size !== Number(filaPoster.bytes) ||
      total !== Number(filaVideo.bytes) ||
      !(total > 0 && total <= MAX_VIDEO) ||
      new TextDecoder().decode(cab.slice(4, 8)) !== "ftyp") {
      return json({ error: "missing" }, 409);
    }
    if (filas.some((f) => f.estado === "reservada")) {
      const { data: activado, error: actErr } = await admin.rpc("activar_lotes", {
        p_uid: user.id, p_lotes: [id],
      });
      if (actErr || !activado || activado.ok !== true) {
        return json({ error: "db" }, 500);
      }
    }
    const { error } = await admin.from("banners_video")
      .insert({ id, created_by: user.id, ...c, segundos: Math.round(s * 10) / 10, sonido: b.sonido === true, bytes: total, estado: jefe ? "aprobado" : "pendiente" });
    if (error) {
      const { data: otra } = await admin.from("banners_video")
        .select("id,created_by").eq("id", id).maybeSingle();
      if (otra && (otra.created_by === user.id || jefe)) {
        return json({ ok: true, id });
      }
      await admin.from("r2_uploads").update({ estado: "borrando" })
        .in("key", [kv(id), kp(id)]);
      if (await borraLote([kv(id), kp(id)])) {
        await admin.from("r2_uploads").delete().in("key", [kv(id), kp(id)]);
      }
      return json({ error: "db" }, 500);
    }
    return json({ ok: true, id });
  }
  if (accion === "guardar") {
    const c = campos(b);
    if (!c) return json({ error: "bad_request" }, 400);
    let cambio: Record<string, unknown> = c;
    if (!jefe) {
      const { data: v, error: e2 } = await admin.from("banners_video").select("titulo,boton,destino,termina_at,estado")
        .eq("id", id).eq("created_by", user.id).maybeSingle();
      if (e2) return json({ error: "db" }, 500);
      if (!v) return json({ error: "missing" }, 404);
      const igual = v.titulo === c.titulo && v.boton === c.boton && v.destino === c.destino &&
        (v.termina_at ? Date.parse(v.termina_at) : 0) === (c.termina_at ? Date.parse(c.termina_at) : 0);
      if (!igual) cambio = { ...c, estado: "pendiente", motivo: "" };
    }
    let q = admin.from("banners_video").update(cambio).eq("id", id);
    if (!jefe) q = q.eq("created_by", user.id);
    const { data, error } = await q.select("id");
    return error ? json({ error: "db" }, 500) : data?.length ? json({ ok: true }) : json({ error: "missing" }, 404);
  }
  if (accion === "borrar") {
    let q = admin.from("banners_video").delete().eq("id", id);
    if (!jefe) q = q.eq("created_by", user.id);
    const { data, error } = await q.select("id");
    if (error) return json({ error: "db" }, 500);
    if (!data?.length) return json({ error: "missing" }, 404);
    await admin.from("r2_uploads").update({ estado: "borrando" })
      .in("key", [kv(id), kp(id)]);
    if (await borraLote([kv(id), kp(id)])) {
      await admin.from("r2_uploads").delete().in("key", [kv(id), kp(id)]);
    }
    return json({ ok: true });
  }
  return json({ error: "bad_request" }, 400);
}
