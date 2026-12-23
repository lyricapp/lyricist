// Lyricist · Edge Function beats-r2
// Firma subidas y lecturas de beats en el contenedor privado de R2 sin
// exponer las claves. Solo actúa para la sesión recibida y comprueba en
// servidor a quién pertenece cada objeto:
// - library: carpeta propia; el invitado de una colaboración privada solo
//   lee la pista asociada si aceptó el acuerdo y no hay bloqueo.
// - published: carpeta propia para escribir; lectura si el beat consta
//   publicado en la tabla beats.
// - collab: carpeta propia para escribir; lectura si el fragmento consta
//   en una petición de colaboración o un reto vigente.
// La copia de reproducción viaja junto al original con sufijo .play.mp3
// y hereda exactamente los mismos permisos.

import { createClient } from "npm:@supabase/supabase-js@2";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const R2_BUCKET = Deno.env.get("R2_BUCKET") ?? "";
const R2_ENDPOINT = (Deno.env.get("R2_ENDPOINT") ?? "").replace(/\/$/, "");
const R2_KEY = Deno.env.get("R2_ACCESS_KEY_ID") ?? "";
const R2_SECRET = Deno.env.get("R2_SECRET_ACCESS_KEY") ?? "";
const MAX_BYTES = 52428800;
const AREAS = new Set(["library", "published", "collab"]);
const PATH_RE = /^[0-9a-f-]{36}\/[A-Za-z0-9][A-Za-z0-9._-]{0,180}$/;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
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

// URL firmada de corta vida para un objeto concreto.
async function presign(method: string, key: string, expires: number, contentType?: string, size?: number): Promise<string> {
  const host = new URL(R2_ENDPOINT).host;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const headers: Record<string, string> = { host };
  if (method === "PUT") {
    headers["content-length"] = String(size);
    headers["content-type"] = contentType || "application/octet-stream";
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
  const canonicalUri = "/" + R2_BUCKET + "/" + key.split("/").map(uriEncode).join("/");
  const canonicalQs = [...qs.entries()].sort().map(([k, v]) => `${uriEncode(k)}=${uriEncode(v)}`).join("&");
  const canonical = [method, canonicalUri, canonicalQs, canonicalHeaders, signedHeaders, "UNSIGNED-PAYLOAD"].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonical)].join("\n");
  const sig = [...new Uint8Array(await hmac(await signingKey(date), toSign))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${R2_ENDPOINT}${canonicalUri}?${canonicalQs}&X-Amz-Signature=${sig}`;
}

// Petición firmada por cabecera, solo para uso interno de la función
// (comprobar existencia, listar la carpeta propia y fijar CORS).
async function r2Fetch(method: string, key: string, query = "", body?: string, contentType?: string, extra?: Record<string, string>): Promise<Response> {
  const host = new URL(R2_ENDPOINT).host;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const payloadHash = await sha256Hex(body ?? "");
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

async function exists(key: string): Promise<boolean> {
  try {
    const r = await r2Fetch("HEAD", key);
    return r.ok;
  } catch {
    return false;
  }
}

async function blocked(a: string, b: string): Promise<boolean> {
  const { data } = await admin.from("user_blocks").select("blocker")
    .or(`and(blocker.eq.${a},blocked.eq.${b}),and(blocker.eq.${b},blocked.eq.${a})`)
    .limit(1);
  return !!(data && data.length);
}

async function canRead(uid: string, area: string, path: string): Promise<boolean> {
  const base = path.endsWith(".play.mp3") ? path.slice(0, -9) : path;
  if (base.startsWith(uid + "/")) return true;
  if (area === "library") {
    const { data } = await admin.from("private_collabs")
      .select("owner_id,guest_id,status,agreement_at")
      .eq("track_path", base)
      .in("status", ["pending", "active"])
      .limit(1);
    if (!data || !data.length) return false;
    const c = data[0];
    if (uid === c.owner_id) return !(await blocked(c.owner_id, c.guest_id));
    if (uid !== c.guest_id || !c.agreement_at) return false;
    return !(await blocked(c.owner_id, uid));
  }
  if (area === "published") {
    const { data } = await admin.from("beats").select("id").eq("path", base).limit(1);
    return !!(data && data.length);
  }
  const [c1, c2] = await Promise.all([
    admin.from("collabs").select("id").eq("audio_path", base)
      .gt("expires_at", new Date().toISOString()).limit(1),
    admin.from("challenges").select("id").eq("beat_path", base)
      .gt("ends_at", new Date().toISOString()).limit(1),
  ]);
  return !!((c1.data && c1.data.length) || (c2.data && c2.data.length));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_KEY || !R2_SECRET) return json({ error: "not_configured" }, 503);

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const uid = user.id;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const action = String(body.action ?? "");

  // CORS del contenedor: solo orígenes de Lyricist y su preview. Lo fija
  // la cuenta fundadora una vez; el resto de acciones no lo necesitan.
  if (action === "cors") {
    const { data: prof } = await admin.from("profiles").select("handle").eq("user_id", uid).maybeSingle();
    if (!prof || prof.handle !== "blacklyonreal") return json({ error: "forbidden" }, 403);
    const xml = `<?xml version="1.0" encoding="UTF-8"?><CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><CORSRule><AllowedOrigin>https://lyricist.es</AllowedOrigin><AllowedOrigin>https://www.lyricist.es</AllowedOrigin><AllowedOrigin>https://lyricist-go74.vercel.app</AllowedOrigin><AllowedOrigin>https://lyricist-go74-git-teclado-lyricist-paneles-lyricist1.vercel.app</AllowedOrigin><AllowedMethod>GET</AllowedMethod><AllowedMethod>PUT</AllowedMethod><AllowedMethod>DELETE</AllowedMethod><AllowedMethod>HEAD</AllowedMethod><AllowedHeader>content-type</AllowedHeader><ExposeHeader>content-length</ExposeHeader><ExposeHeader>content-type</ExposeHeader><MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>`;
    const r = await r2Fetch("PUT", "", "cors=", xml, "application/xml");
    return json({ ok: r.ok, status: r.status }, r.ok ? 200 : 502);
  }

  if (action === "list") {
    const prefix = `library/${uid}/`;
    const names: string[] = [];
    let token = "";
    for (let page = 0; page < 10; page++) {
      const q = new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" });
      if (token) q.set("continuation-token", token);
      const query = [...q.entries()].sort().map(([k, v]) => `${uriEncode(k)}=${uriEncode(v)}`).join("&");
      const r = await r2Fetch("GET", "", query);
      if (!r.ok) return json({ error: "storage", status: r.status }, 502);
      const text = await r.text();
      for (const m of text.matchAll(/<Key>([^<]+)<\/Key>/g)) {
        const k = m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
        if (k.startsWith(prefix)) names.push(k.slice(prefix.length));
      }
      const next = text.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/);
      if (!next) break;
      token = next[1];
    }
    return json({ ok: true, names });
  }

  // Confirma el audio nuevo de una colaboración: lo copia al mismo
  // puesto/ruta del anterior solo tras la subida correcta del temporal,
  // actualiza la fila y elimina el temporal. El anterior queda intacto
  // si algo falla antes de la copia.
  if (action === "pc-commit-track") {
    const collabId = String(body.collabId ?? "");
    const temp = String(body.tempPath ?? "");
    const name = String(body.name ?? "").slice(0, 160);
    const mime = String(body.mime ?? "").slice(0, 80);
    const size = Number(body.size ?? 0);
    if (!/^[0-9a-f-]{36}$/.test(collabId) || !temp.startsWith(uid + "/pc-tmp-") || !PATH_RE.test(temp)) {
      return json({ error: "bad_path" }, 400);
    }
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) return json({ error: "too_big" }, 413);
    const { data: c } = await admin.from("private_collabs")
      .select("owner_id,guest_id,status,track_path,agreement_at").eq("id", collabId).maybeSingle();
    if (!c || (uid !== c.owner_id && uid !== c.guest_id)) return json({ error: "forbidden" }, 403);
    if (c.status !== "pending" && c.status !== "active") return json({ error: "not_active" }, 409);
    if (uid === c.guest_id && c.status !== "active") return json({ error: "not_active" }, 409);
    if (await blocked(c.owner_id, c.guest_id)) return json({ error: "blocked" }, 403);
    if (!(await exists(`library/${temp}`))) return json({ error: "not_found" }, 404);
    const slot = c.track_path && c.track_path.includes("/pc-")
      ? c.track_path : `${c.owner_id}/pc-${collabId}`;
    const copy = async (from: string, to: string) => {
      const r = await r2Fetch("PUT", to, "", undefined, undefined,
        { "x-amz-copy-source": `/${R2_BUCKET}/${from}` });
      return r.ok;
    };
    if (!(await copy(`library/${temp}`, `library/${slot}`))) {
      return json({ error: "storage" }, 502);
    }
    const hasPlay = await exists(`library/${temp}.play.mp3`);
    if (hasPlay) await copy(`library/${temp}.play.mp3`, `library/${slot}.play.mp3`);
    else await r2Fetch("DELETE", `library/${slot}.play.mp3`);
    const upd: Record<string, unknown> = {
      track_path: slot, track_name: name, track_mime: mime,
      track_size: size, track_by: uid,
    };
    if (uid === c.owner_id && c.track_path !== slot) {
      upd.agreement_at = null; upd.agreement_version = null;
    }
    const { error } = await admin.from("private_collabs").update(upd).eq("id", collabId);
    if (error) return json({ error: "db" }, 502);
    await r2Fetch("DELETE", `library/${temp}`);
    await r2Fetch("DELETE", `library/${temp}.play.mp3`);
    return json({ ok: true, path: slot });
  }

  // Borra el audio anterior de una colaboración solo cuando ya no es el
  // vigente y es una copia propia de la colaboración (pc-), nunca un
  // beat de la biblioteca de un artista.
  if (action === "pc-delete-prev") {
    const collabId = String(body.collabId ?? "");
    const prev = String(body.path ?? "");
    if (!/^[0-9a-f-]{36}$/.test(collabId) || !PATH_RE.test(prev) || !prev.includes("/pc-")) {
      return json({ error: "bad_path" }, 400);
    }
    const { data } = await admin.from("private_collabs")
      .select("owner_id,guest_id,track_path").eq("id", collabId).maybeSingle();
    if (!data || (uid !== data.owner_id && uid !== data.guest_id)) {
      return json({ error: "forbidden" }, 403);
    }
    if (data.track_path === prev) return json({ error: "still_current" }, 409);
    const r1 = await r2Fetch("DELETE", `library/${prev}`);
    const r2 = await r2Fetch("DELETE", `library/${prev}.play.mp3`);
    return json({ ok: r1.ok || r1.status === 404, playOk: r2.ok || r2.status === 404 });
  }

  const area = String(body.area ?? "");
  const path = String(body.path ?? "");
  if (!AREAS.has(area) || !PATH_RE.test(path) || path.includes("..")) {
    return json({ error: "bad_path" }, 400);
  }
  const key = `${area}/${path}`;

  if (action === "sign-put") {
    if (!path.startsWith(uid + "/")) return json({ error: "forbidden" }, 403);
    const size = Number(body.size ?? 0);
    const contentType = String(body.contentType ?? "application/octet-stream").slice(0, 80);
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) return json({ error: "too_big" }, 413);
    if (!/^(audio|video)\//.test(contentType)) return json({ error: "bad_type" }, 400);
    return json({ ok: true, url: await presign("PUT", key, 900, contentType, size) });
  }

  if (action === "sign-delete") {
    if (!path.startsWith(uid + "/")) return json({ error: "forbidden" }, 403);
    return json({ ok: true, url: await presign("DELETE", key, 300) });
  }

  if (action === "sign-get") {
    if (!(await canRead(uid, area, path))) return json({ error: "forbidden" }, 403);
    // Con preferencia de reproducción se sirve la copia ligera si existe;
    // si no, el original. Sin objeto en R2 se responde 404 y el cliente
    // cae al almacenamiento anterior para los beats antiguos.
    const candidates = body.preferPlay && !path.endsWith(".play.mp3")
      ? [`${key}.play.mp3`, key]
      : [key];
    for (const candidate of candidates) {
      if (await exists(candidate)) {
        return json({ ok: true, url: await presign("GET", candidate, 3600), play: candidate.endsWith(".play.mp3") });
      }
    }
    return json({ error: "not_found" }, 404);
  }

  return json({ error: "bad_action" }, 400);
});
