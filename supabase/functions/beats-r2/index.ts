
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
const MAX_BYTES = 52428800;
const AREAS = new Set(["library", "published", "collab", "venta", "prueba", "foto"]);
const MAX_PRUEBA = 6291456;
const FOTO_RE = /^(cover-img|cov-[A-Za-z0-9_-]{1,120})$/;
const MAX_FOTO = 10485760;
const MAX_IMG = 2097152;
const IMG_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const FOTO_PATH_RE = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
const MAX_LIB = 26214400;
const PATH_RE = /^[0-9a-f-]{36}\/[A-Za-z0-9][A-Za-z0-9._-]{0,180}$/;
const UUID_RE = /^[0-9a-f-]{36}$/;
const FOUNDER_ID = "3bc4c63b-08a4-4867-b89d-1e4f5282556e";

const ORIGINS = new Set(["https://lyricist.es", "https://www.lyricist.es", "https://lyricist-go74.vercel.app"]);
const OLD_ORIGIN = "https://lyricapp.github.io";
const TTL = 3600, TTL_SONG = 1200, TTL_PC = 180;
const CORS = {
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

async function presign(method: string, key: string, expires: number, contentType?: string, size?: number, extra?: Record<string, string>): Promise<string> {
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
  if (extra) Object.assign(headers, extra);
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

async function head(key: string): Promise<{ status: number; size: number; etag: string }> {
  try {
    const r = await r2Fetch("HEAD", key);
    const size = Number(r.headers.get("content-length") ?? 0);
    const etag = (r.headers.get("etag") ?? "").replace(/^W\//, "").replace(/"/g, "").toLowerCase();
    return { status: r.status, size: Number.isFinite(size) ? size : 0, etag };
  } catch {
    return { status: 0, size: 0, etag: "" };
  }
}

async function r2Delete(key: string): Promise<boolean> {
  try {
    const r = await r2Fetch("DELETE", key);
    return r.ok || r.status === 404;
  } catch {
    return false;
  }
}

async function r2Copy(from: string, to: string): Promise<boolean> {
  try {
    const r = await r2Fetch("PUT", to, "", undefined, undefined,
      { "x-amz-copy-source": `/${R2_BUCKET}/${from}` });
    if (!r.ok) return false;
    const text = await r.text();
    return !text.includes("<Error>");
  } catch {
    return false;
  }
}

const xmlDecode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, "&");

async function listR2(prefix: string): Promise<Map<string, { size: number; last: number }> | null> {
  const out = new Map<string, { size: number; last: number }>();
  let token = "";
  for (let page = 0; page < 50; page++) {
    const q = new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" });
    if (token) q.set("continuation-token", token);
    const query = [...q.entries()].sort().map(([k, v]) => `${uriEncode(k)}=${uriEncode(v)}`).join("&");
    let text: string;
    try {
      const r = await r2Fetch("GET", "", query);
      if (!r.ok) return null;
      text = await r.text();
    } catch {
      return null;
    }
    for (const block of text.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const k = block[1].match(/<Key>([^<]+)<\/Key>/);
      const s = block[1].match(/<Size>(\d+)<\/Size>/);
      const lm = block[1].match(/<LastModified>([^<]+)<\/LastModified>/);
      if (!k) continue;
      const key = xmlDecode(k[1]);
      if (key.startsWith(prefix)) out.set(key, { size: s ? Number(s[1]) : 0, last: lm ? Date.parse(lm[1]) : 0 });
    }
    const next = text.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/);
    if (!next) return out;
    token = xmlDecode(next[1]);
  }
  return null;
}


type UploadRow = {
  key: string; user_id: string; bytes: number;
  logica?: string; tipo?: string; rol?: string; orden?: number;
  estado?: string; expira_at?: string | null; lote?: string | null;
  content_type?: string | null; collab_id?: string | null;
};

async function fetchUploadRows(keys: string[]): Promise<Map<string, UploadRow> | null> {
  if (!keys.length) return new Map();
  const { data, error } = await admin.from("r2_uploads")
    .select("key,user_id,bytes,logica,tipo,rol,orden,estado,expira_at,lote,content_type,collab_id")
    .in("key", keys);
  if (error) return null;
  return new Map((data ?? []).map((r) => [r.key, r as UploadRow]));
}

async function borrarClaves(uid: string, keys: string[]): Promise<number> {
  const unicas = [...new Set(keys.filter(Boolean))];
  if (!unicas.length) return 0;
  const hechas: string[] = [];
  for (let i = 0; i < unicas.length; i += 10) {
    const tanda = unicas.slice(i, i + 10);
    const res = await Promise.all(tanda.map((k) => r2Delete(k)));
    tanda.forEach((k, j) => { if (res[j]) hechas.push(k); });
  }
  if (hechas.length) {
    await admin.rpc("confirmar_borradas", { p_uid: uid, p_keys: hechas });
  }
  return hechas.length;
}

async function deleteUploadRows(keys: string[]): Promise<boolean> {
  if (!keys.length) return true;
  const { error } = await admin.from("r2_uploads").delete().in("key", keys);
  return !error;
}

async function upsertUploadRows(rows: UploadRow[]): Promise<boolean> {
  const clean = rows.filter((r) => r.bytes > 0).map((r) => {
    const area = r.key.split("/")[0], file = r.key.split("/")[2] ?? "";
    const biblio = area === "library" && !file.startsWith("pc-") && !r.key.endsWith(".play.mp3");
    return {
      key: r.key, user_id: r.user_id, bytes: r.bytes,
      estado: r.estado === "reservada" ? "reservada" : "activa",
      logica: r.logica ?? (biblio ? file : area),
      tipo: r.tipo ?? (biblio ? "biblioteca" : area === "library" ? "pc" : area),
      expira_at: r.estado === "reservada" ? r.expira_at ?? null : null,
      lote: r.estado === "reservada" ? r.lote ?? null : null,
    };
  });
  if (!clean.length) return true;
  const { error } = await admin.from("r2_uploads").upsert(clean, { onConflict: "key" });
  return !error;
}

async function reserve(uid: string, key: string, bytes: number): Promise<"ok" | "quota" | "error"> {
  const { data, error } = await admin.rpc("reservar_subida", {
    p_uid: uid, p_key: key, p_bytes: bytes,
  });
  if (error) return "error";
  return data === true ? "ok" : "quota";
}

async function reconcile(uid: string): Promise<boolean> {
  const prefixes = [...AREAS].map((a) => `${a}/${uid}/`);
  const listing = new Map<string, { size: number; last: number }>();
  for (const prefix of prefixes) {
    const part = await listR2(prefix);
    if (!part) return false;
    for (const [k, v] of part) listing.set(k, v);
  }
  const rows: (UploadRow & { created_at: string })[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("r2_uploads")
      .select("key,user_id,bytes,created_at,estado,logica,tipo,expira_at,lote")
      .eq("user_id", uid).range(from, from + 999);
    if (error) return false;
    rows.push(...((data ?? []) as (UploadRow & { created_at: string })[]));
    if (!data || data.length < 1000) break;
  }
  const cutoff = Date.now() - 20 * 60 * 1000;
  const drop: string[] = [];
  const fix: UploadRow[] = [];
  const known = new Set<string>();
  for (const row of rows) {
    known.add(row.key);
    if (!prefixes.some((p) => row.key.startsWith(p))) continue;
    const obj = listing.get(row.key);
    if (row.estado === "borrando") {
      if (await r2Delete(row.key)) drop.push(row.key);
      continue;
    }
    if (row.estado === "reservada") {
      const caduca = row.expira_at ? Date.parse(row.expira_at) : 0;
      if (caduca && caduca < Date.now() && !row.key.includes("/pc-")) {
        if (await r2Delete(row.key)) drop.push(row.key);
      } else if (caduca && caduca < Date.now() && row.key.includes("/pc-")) {
        const uso = await pcEnUso(row.key.slice("library/".length));
        if (uso === "libre" && await r2Delete(row.key)) drop.push(row.key);
        else if (uso === "en_uso") {
          await admin.from("r2_uploads")
            .update({ estado: "activa", expira_at: null }).eq("key", row.key);
        }
      }
      continue;
    }
    if (obj === undefined) {
      if (Date.parse(row.created_at) < cutoff) drop.push(row.key);
    } else if (obj.size <= 0) {
      drop.push(row.key);
    } else if (obj.size !== Number(row.bytes)) {
      fix.push({ key: row.key, user_id: uid, bytes: obj.size, logica: row.logica, tipo: row.tipo });
    }
  }
  for (const [key, obj] of listing) {
    if (known.has(key) || obj.size <= 0) continue;
    if (obj.last && obj.last > cutoff) continue;
    const file = key.split("/")[2] ?? "";
    if (key.startsWith("foto/") || (key.startsWith("library/") &&
      (file.startsWith("pc-") || /^[0-9a-f-]{36}\.[a-z0-9]+$/.test(file)))) {
      await r2Delete(key);
      continue;
    }
    fix.push({ key, user_id: uid, bytes: obj.size });
  }
  let ok = true;
  for (let i = 0; i < drop.length; i += 500) {
    ok = (await deleteUploadRows(drop.slice(i, i + 500))) && ok;
  }
  for (let i = 0; i < fix.length; i += 500) {
    ok = (await upsertUploadRows(fix.slice(i, i + 500))) && ok;
  }
  return ok;
}

async function blocked(a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return false;
  const [x, y] = await Promise.all([
    admin.from("user_blocks").select("blocker").eq("blocker", a).eq("blocked", b).limit(1),
    admin.from("user_blocks").select("blocker").eq("blocker", b).eq("blocked", a).limit(1),
  ]);
  if (x.error || y.error) return true;
  return !!(x.data?.length || y.data?.length);
}

async function isPublicProfile(uid: string): Promise<boolean> {
  const { data, error } = await admin.from("profiles").select("is_public")
    .eq("user_id", uid).maybeSingle();
  return !error && !!data && data.is_public === true;
}

async function canReadSong(uid: string | null, path: string): Promise<boolean> {
  const { data: a, error } = await admin.from("song_audio")
    .select("user_id,song_id,hidden").eq("path", path).maybeSingle();
  if (error || !a || a.hidden !== false) return false;
  const [song, prof] = await Promise.all([
    admin.from("public_songs").select("song_id").eq("user_id", a.user_id).eq("song_id", a.song_id).maybeSingle(),
    admin.from("profiles").select("is_public,account_type").eq("user_id", a.user_id).maybeSingle(),
  ]);
  if (song.error || !song.data || prof.error || !prof.data) return false;
  if (prof.data.is_public !== true || prof.data.account_type === "listener") return false;
  return !(uid && (await blocked(a.user_id, uid)));
}

async function miembro(collabId: string, uid: string): Promise<{ estado: string; acuerdo_at: string | null; permiso: string } | null> {
  const { data } = await admin.from("private_collab_miembros")
    .select("estado,acuerdo_at,permiso").eq("collab_id", collabId).eq("user_id", uid).maybeSingle();
  return data ?? null;
}

async function miembroEstado(collabId: string, uid: string): Promise<{
  m: { estado: string; acuerdo_at: string | null; permiso: string } | null;
  error: boolean;
}> {
  const { data, error } = await admin.from("private_collab_miembros")
    .select("estado,acuerdo_at,permiso").eq("collab_id", collabId).eq("user_id", uid).maybeSingle();
  return { m: data ?? null, error: !!error };
}

async function bloqueadoEstado(a: string, b: string): Promise<"si" | "no" | "error"> {
  if (!a || !b || a === b) return "no";
  const [x, y] = await Promise.all([
    admin.from("user_blocks").select("blocker").eq("blocker", a).eq("blocked", b).limit(1),
    admin.from("user_blocks").select("blocker").eq("blocker", b).eq("blocked", a).limit(1),
  ]);
  if (x.error || y.error) return "error";
  return x.data?.length || y.data?.length ? "si" : "no";
}

async function borrarSueltas(keys: string[]): Promise<number> {
  const unicas = [...new Set(keys.filter(Boolean))];
  if (!unicas.length) return 0;
  const hechas: string[] = [];
  for (let i = 0; i < unicas.length; i += 10) {
    const tanda = unicas.slice(i, i + 10);
    const res = await Promise.all(tanda.map((k) => r2Delete(k)));
    tanda.forEach((k, j) => { if (res[j]) hechas.push(k); });
  }
  if (hechas.length) await deleteUploadRows(hechas);
  return hechas.length;
}

const PISTA_MIMES = new Set([
  "audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/aac",
  "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm",
  "video/mp4", "video/webm",
]);

function pistaFallo(error: string): Response {
  const status = error === "quota" || error === "too_big" ? 413
    : error === "forbidden" || error === "blocked" ? 403
    : error === "not_found" ? 404
    : error === "ocupada" || error === "expirada" ||
        error === "not_active" || error === "lote_conflict" ? 409
    : error === "db" ? 502 : 400;
  return json({ error }, status);
}

async function pcEnUso(path: string): Promise<"libre" | "en_uso" | "error_db"> {
  const base = path.endsWith(".play.mp3") ? path.slice(0, -9) : path;
  const mezcla = base.replace(/-beat\.mp3$/, ".mp3");
  const rutas = [...new Set([base, mezcla])];
  const [t, m, q, qb] = await Promise.all([
    admin.from("private_collabs").select("id").eq("track_path", base).limit(1),
    admin.from("private_collabs").select("id").eq("mezcla_path", mezcla).limit(1),
    admin.from("private_collab_propuestas").select("id").in("path", rutas).limit(1),
    admin.from("private_collab_propuestas").select("id").in("path_beat", rutas).limit(1),
  ]);
  if (t.error || m.error || q.error || qb.error) return "error_db";
  return t.data?.length || m.data?.length || q.data?.length || qb.data?.length
    ? "en_uso"
    : "libre";
}

async function canReadVenta(uid: string, path: string): Promise<boolean> {
  const { data, error } = await admin.from("beat_compras").select("id")
    .eq("archivo", path).eq("comprador", uid).eq("estado", "entregada").limit(1);
  return !error && !!data && data.length > 0;
}

async function canReadPrueba(uid: string, path: string): Promise<boolean> {
  const { data, error } = await admin.from("beat_compra_pasos")
    .select("beat_compras!inner(productor,estado)").eq("prueba", path).limit(5);
  if (error || !data) return false;
  const c = data.map((x: any) => x.beat_compras);
  if (c.some((x) => x.productor === uid)) return true;
  if (!c.some((x) => x.estado === "disputa")) return false;
  const { data: a } = await admin.from("app_admins").select("user_id").eq("user_id", uid).limit(1);
  return !!a && a.length > 0;
}

async function ventaEnUso(area: string, path: string): Promise<"libre" | "en_uso" | "error_db"> {
  if (area === "prueba") {
    const { data, error } = await admin.from("beat_compra_pasos").select("id").eq("prueba", path).limit(1);
    if (error) return "error_db";
    return data?.length ? "en_uso" : "libre";
  }
  const [t, c] = await Promise.all([
    admin.from("beat_tienda").select("beat_id").eq("archivo", path).limit(1),
    admin.from("beat_compras").select("id").eq("archivo", path).neq("estado", "cancelada").limit(1),
  ]);
  if (t.error || c.error) return "error_db";
  return t.data?.length || c.data?.length ? "en_uso" : "libre";
}

type LoteItem = {
  i: number; tipo: string; rol: string; area: string; path: string;
  key: string; logica: string; bytes: number; content_type: string; estado: string;
};

function loteFallo(error: string): Response {
  const status = error === "quota" || error === "too_big" ? 413
    : error === "forbidden" ? 403
    : error === "not_found" ? 404
    : error === "lote_conflict" ? 409 : 400;
  return json({ error }, status);
}

async function reservarLote(
  uid: string, lote: string, items: Record<string, unknown>[],
): Promise<{ data?: Record<string, unknown>; fallo?: Response }> {
  for (let intento = 0; intento < 2; intento++) {
    const { data, error } = await admin.rpc("reservar_lote", {
      p_uid: uid, p_lote: lote, p_items: items,
    });
    if (error || !data) return { fallo: json({ error: "db" }, 502) };
    if (data.ok === true) {
      const expiradas = Array.isArray(data.expiradas) ? data.expiradas.map(String) : [];
      if (expiradas.length) await borrarClaves(uid, expiradas);
      return { data };
    }
    if (data.error === "quota" && intento === 0) {
      await reconcile(uid);
      continue;
    }
    return { fallo: loteFallo(String(data.error ?? "bad_path")) };
  }
  return { fallo: json({ error: "quota" }, 413) };
}

async function firmarItems(items: LoteItem[]): Promise<Record<string, unknown>[]> {
  return Promise.all(items.map(async (it) => {
    const base: Record<string, unknown> = { ...it };
    if (it.estado === "reservada") {
      base.url = await presign("PUT", it.key, 900, it.content_type, it.bytes,
        { "if-none-match": "*" });
      if (it.tipo === "escucha") {
        base.urlRespaldo = await presign("PUT", it.key, 900, it.content_type, it.bytes);
      }
    }
    return base;
  }));
}

async function permisoEscucha(
  uid: string, collabId: string, tipo: string, origen: string,
  size: number, sizeBeat: number,
): Promise<Response | null> {
  const { data: c, error: cErr } = await admin.from("private_collabs")
    .select("owner_id,status,mezcla_path,mezcla_by").eq("id", collabId).maybeSingle();
  if (cErr) return json({ error: "db" }, 502);
  if (!c) return json({ error: "forbidden" }, 403);
  const yo = await miembro(collabId, uid);
  if (!yo || yo.estado !== "active") return json({ error: "forbidden" }, 403);
  if (tipo === "mezcla") {
    if (c.status !== "pending" && c.status !== "active") {
      return json({ error: "not_active" }, 409);
    }
    if (uid !== c.owner_id) {
      const { data: invitados, error: invErr } = await admin
        .from("private_collab_miembros").select("user_id")
        .eq("collab_id", collabId).eq("invitado_por", uid)
        .in("estado", ["pending", "active"]).neq("user_id", c.owner_id).limit(1);
      if (invErr) return json({ error: "db" }, 502);
      if (!invitados?.length) return json({ error: "forbidden" }, 403);
    }
    if (c.mezcla_path && uid !== c.owner_id && uid !== c.mezcla_by) {
      return json({ error: "forbidden" }, 403);
    }
  } else {
    if (c.status !== "active") return json({ error: "not_active" }, 409);
    if (yo.permiso !== "escribe") return json({ error: "forbidden" }, 403);
    if (uid !== c.owner_id && !yo.acuerdo_at) return json({ error: "forbidden" }, 403);
    if (uid !== c.owner_id && (await blocked(c.owner_id, uid))) {
      return json({ error: "blocked" }, 403);
    }
    if (origen !== "pista" && origen !== "mezcla") {
      return json({ error: "bad_path" }, 400);
    }
  }
  if (tipo === "mezcla" || origen === "mezcla") {
    const [prem, adm] = await Promise.all([
      admin.rpc("es_premium", { p_uid: uid }),
      admin.from("app_admins").select("user_id").eq("user_id", uid).limit(1),
    ]);
    if (prem.error || adm.error) return json({ error: "db" }, 502);
    if (prem.data !== true && !adm.data?.length) {
      return json({ error: "forbidden" }, 403);
    }
  }
  if (Math.max(size, sizeBeat) > MAX_LIB) {
    const { data, error } = await admin.rpc("tope_almacen", { p_uid: uid });
    if (error) return json({ error: "quota_check" }, 502);
    if (data !== null && Number(data) < 1073741824) {
      return json({ error: "too_big" }, 413);
    }
  }
  return null;
}

async function canReadFoto(uid: string | null, path: string): Promise<boolean> {
  if (!FOTO_PATH_RE.test(path)) return false;
  const owner = path.split("/")[0];
  if (uid && uid === owner) return true;
  const full = "foto/" + path;
  const [prof, song] = await Promise.all([
    admin.from("profiles").select("user_id,is_public,account_type")
      .eq("photo_path", full).maybeSingle(),
    admin.from("public_songs").select("user_id")
      .eq("cover_path", full).maybeSingle(),
  ]);
  if (prof.error || song.error) return false;
  let dueno = "";
  if (prof.data && prof.data.is_public === true &&
      prof.data.account_type !== "listener") dueno = prof.data.user_id;
  if (!dueno && song.data) {
    const { data: p2, error } = await admin.from("profiles")
      .select("is_public,account_type").eq("user_id", song.data.user_id).maybeSingle();
    if (!error && p2 && p2.is_public === true && p2.account_type !== "listener") {
      dueno = song.data.user_id;
    }
  }
  if (!dueno) return false;
  return !(uid && (await blocked(dueno, uid)));
}

async function canRead(uid: string | null, area: string, path: string): Promise<boolean> {
  const base = path.endsWith(".play.mp3") ? path.slice(0, -9) : path;
  if (area === "foto") return canReadFoto(uid, base);
  if (area === "library") {
    if (!uid) return false;
    if (base.split("/")[1]?.startsWith("pc-mezcla-")) {
      const { data, error } = await admin.rpc("pc_puede_escuchar_mezcla_uid", { p_uid: uid, p_path: base });
      return !error && data === true;
    }
    if (base.split("/")[1]?.startsWith("pc-prop-")) {
      const { data, error } = await admin.rpc("pc_puede_propuesta_uid", { p_uid: uid, p_path: base });
      return !error && data === true;
    }
    const { data, error } = await admin.from("private_collabs")
      .select("id,owner_id,status,track_by")
      .eq("track_path", base)
      .limit(5);
    if (error) return false;
    if (data && data.length) {
      for (const c of data) {
        if (!["pending", "active"].includes(c.status)) continue;
        if (uid === c.owner_id) return true;
        const { data: bloq, error: bloqErr } = await admin.rpc("pc_bloqueo_activo", { p_id: c.id, p_uid: uid });
        if (bloqErr || bloq === true) continue;
        const m = await miembro(c.id, uid);
        if (!m || !["pending", "active"].includes(m.estado) || !m.acuerdo_at) continue;
        if (await blocked(c.owner_id, uid)) continue;
        if (c.track_by && (await blocked(c.track_by, uid))) continue;
        return true;
      }
      return false;
    }
    return base.startsWith(uid + "/");
  }
  if (uid && base.startsWith(uid + "/")) return true;
  if (area === "venta") return !!uid && canReadVenta(uid, path);
  if (area === "prueba") return !!uid && canReadPrueba(uid, path);
  if (area === "published") {
    if (base.split("/")[1]?.startsWith("song-")) return canReadSong(uid, base);
    const { data } = await admin.from("beats").select("user_id,status").eq("path", base).limit(5);
    if (!data || !data.length) return false;
    for (const beat of data) {
      const owner = beat.user_id;
      if (uid && uid === owner) return true;
      if (beat.status !== "published") continue;
      if (!(await isPublicProfile(owner))) continue;
      if (uid && (await blocked(owner, uid))) continue;
      return true;
    }
    return false;
  }
  const nowIso = new Date().toISOString();
  const [byAudio, byVoice, challenge] = await Promise.all([
    admin.from("collabs").select("id,user_id,expires_at").eq("audio_path", base).limit(5),
    admin.from("collabs").select("id,user_id,expires_at").eq("voice_path", base).limit(5),
    admin.from("challenges").select("id,created_by").eq("beat_path", base)
      .gt("ends_at", nowIso).limit(1),
  ]);
  const seen = new Set<string>();
  for (const c of [...(byAudio.data ?? []), ...(byVoice.data ?? [])]) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    if (!c.expires_at || Date.parse(c.expires_at) <= Date.now()) continue;
    if (uid && uid === c.user_id) return true;
    if (uid && (await blocked(c.user_id, uid))) continue;
    if (await isPublicProfile(c.user_id)) return true;
    if (uid) {
      const { data: join } = await admin.from("collab_joins").select("collab_id")
        .eq("collab_id", c.id).eq("user_id", uid).limit(1);
      if (join && join.length) return true;
    }
  }
  if (challenge.data && challenge.data.length) {
    const creator = challenge.data[0].created_by;
    if (uid && creator && uid !== creator && (await blocked(creator, uid))) return false;
    return true;
  }
  return false;
}

function pcPathAllowed(
  prev: string,
  collabId: string,
  ownerId: string,
  guestId: string | null,
  uid: string,
): boolean {
  const slash = prev.indexOf("/");
  if (slash < 0) return false;
  const folder = prev.slice(0, slash);
  const file = prev.slice(slash + 1);
  if (!file.startsWith("pc-")) return false;
  if (folder === uid) return true;
  if (folder !== ownerId && folder !== guestId) return false;
  return file === `pc-${collabId}` || file.startsWith(`pc-${collabId}-`);
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "", ok = ORIGINS.has(origin) || origin === OLD_ORIGIN || (!origin && !!req.headers.get("Authorization"));
  const r = ok ? await handle(req) : json({ error: "origin" }, 403);
  if (ok) r.headers.set("Access-Control-Allow-Origin", origin);
  r.headers.set("Vary", "Origin");
  r.headers.set("Cache-Control", "no-store");
  return r;
});

const IMG_DESTINOS = new Set([
  "perfil", "portada", "beat", "dosier",
  "evento-cartel", "evento-fondo", "evento-qr",
]);

async function imgDuenoEvento(uid: string, eventoId: string): Promise<boolean> {
  const [ev, adm, ges] = await Promise.all([
    admin.from("eventos").select("created_by").eq("id", eventoId).maybeSingle(),
    admin.from("app_admins").select("user_id").eq("user_id", uid).limit(1),
    admin.from("evento_gestores").select("user_id")
      .eq("evento_id", eventoId).eq("user_id", uid).limit(1),
  ]);
  if (ev.error || adm.error || ges.error || !ev.data) return false;
  return ev.data.created_by === uid || !!adm.data?.length || !!ges.data?.length;
}

async function imgBorraViejas(
  viejas: { bucket: string; path: string }[],
): Promise<number> {
  let hechas = 0;
  for (const v of viejas) {
    try {
      const { error } = await admin.storage.from(v.bucket).remove([v.path]);
      if (!error) hechas++;
    } catch { }
  }
  return hechas;
}

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_KEY || !R2_SECRET) return json({ error: "not_configured" }, 503);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const action = String(body.action ?? "");
  const area = String(body.area ?? "");
  if (action !== "list" && req.headers.get("Origin") === OLD_ORIGIN) return json({ error: "origin" }, 403);

  if (action === "pc-borrar-cola") {
    const clave = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!clave || (req.headers.get("Authorization") ?? "") !== `Bearer ${clave}`) {
      return json({ error: "unauthorized" }, 401);
    }
    const { data: filas, error } = await admin.rpc("pc_borrados_reclamar", { p_limite: 50 });
    if (error || !Array.isArray(filas)) return json({ error: "db" }, 502);
    let borrados = 0, enUso = 0, fallos = 0;
    const token = filas.length ? String(filas[0].claim_token ?? "") : "";
    const hechos: string[] = [];
    const fallados = new Map<string, string[]>();
    const quitaFila = async (id: unknown): Promise<boolean> => {
      hechos.push(String(id));
      return true;
    };
    const marcaFallo = async (fila: { id: unknown; intentos?: unknown }, motivo: string) => {
      fallos++;
      const grupo = fallados.get(motivo) ?? [];
      grupo.push(String(fila.id));
      fallados.set(motivo, grupo);
    };
    for (const fila of filas ?? []) {
      const ruta = String(fila.path ?? "");
      if (!PATH_RE.test(ruta) || ruta.includes("..") || !ruta.split("/")[1]?.startsWith("pc-")) {
        if (!(await quitaFila(fila.id))) await marcaFallo(fila, "db");
        continue;
      }
      const uso = await pcEnUso(ruta);
      if (uso === "error_db") {
        await marcaFallo(fila, "db");
        continue;
      }
      if (uso === "en_uso") {
        if (await quitaFila(fila.id)) enUso++;
        else await marcaFallo(fila, "db");
        continue;
      }
      const r2Ok = await r2Delete(`library/${ruta}`);
      let audiosOk = true;
      try {
        const { error: e2 } = await admin.storage.from("audios").remove([ruta]);
        audiosOk = !e2;
      } catch { audiosOk = false; }
      const rowsOk = await deleteUploadRows([`library/${ruta}`]);
      if (r2Ok && audiosOk && rowsOk) {
        if (await quitaFila(fila.id)) borrados++;
        else await marcaFallo(fila, "db");
      } else {
        await marcaFallo(fila,
          [!r2Ok && "r2", !audiosOk && "audios", !rowsOk && "rows"].filter(Boolean).join(","));
      }
    }
    if (token && hechos.length) {
      const { data: n, error: e } = await admin.rpc("pc_borrados_hecho", { p_token: token, p_ids: hechos });
      if (e || Number(n ?? 0) !== hechos.length) fallos++;
    }
    for (const [motivo, ids] of fallados) {
      const { data: n, error: e } = await admin.rpc("pc_borrados_fallo", {
        p_token: token, p_ids: ids, p_error: motivo,
      });
      if (e || Number(n ?? 0) !== ids.length) fallos++;
    }
    return json({ ok: fallos === 0, borrados, enUso, fallos });
  }

  if (action === "img-borrar-cola") {
    const clave = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!clave || (req.headers.get("Authorization") ?? "") !== `Bearer ${clave}`) {
      return json({ error: "unauthorized" }, 401);
    }
    const { data: filas, error } = await admin.rpc("img_borrados_reclamar", {
      p_limite: 50,
    });
    if (error || !Array.isArray(filas)) return json({ error: "db" }, 502);
    const token = filas.length ? String(filas[0].claim_token ?? "") : "";
    const hechos: string[] = [], fallados: string[] = [];
    for (const fila of filas) {
      let ok = false;
      try {
        const r = await admin.storage.from(String(fila.bucket))
          .remove([String(fila.path)]);
        ok = !r.error;
      } catch { ok = false; }
      (ok ? hechos : fallados).push(String(fila.id));
    }
    if (token && hechos.length) {
      await admin.rpc("img_borrados_hecho", { p_token: token, p_ids: hechos });
    }
    if (token && fallados.length) {
      await admin.rpc("img_borrados_fallo", { p_token: token, p_ids: fallados });
    }
    return json({ ok: !fallados.length, borrados: hechos.length, fallos: fallados.length });
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user } } = await userClient.auth.getUser();
  const uid = user?.id ?? "";
  const anonRead = (action === "sign-get" &&
    (area === "published" || area === "collab" || area === "foto")) ||
    action === "img-sign-get-batch";
  if (!uid && !anonRead) return json({ error: "unauthorized" }, 401);

  if (action === "cors") {
    if (uid !== FOUNDER_ID) return json({ error: "forbidden" }, 403);
    const xml = `<?xml version="1.0" encoding="UTF-8"?><CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><CORSRule><AllowedOrigin>https://lyricist.es</AllowedOrigin><AllowedOrigin>https://www.lyricist.es</AllowedOrigin><AllowedOrigin>https://lyricist-go74.vercel.app</AllowedOrigin><AllowedMethod>GET</AllowedMethod><AllowedMethod>PUT</AllowedMethod><AllowedMethod>DELETE</AllowedMethod><AllowedMethod>HEAD</AllowedMethod><AllowedHeader>content-type</AllowedHeader><AllowedHeader>if-none-match</AllowedHeader><ExposeHeader>content-length</ExposeHeader><ExposeHeader>content-type</ExposeHeader><ExposeHeader>etag</ExposeHeader><MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>`;
    const r = await r2Fetch("PUT", "", "cors=", xml, "application/xml");
    return json({ ok: r.ok, status: r.status }, r.ok ? 200 : 502);
  }

  if (action === "list") {
    const q = String(body.prefix ?? "");
    if (q && !/^[A-Za-z0-9._-]{1,80}$/.test(q)) return json({ error: "bad_path" }, 400);
    const { data, error } = await admin.rpc("listar_logicas", {
      p_uid: uid, p_prefijo: q,
    });
    if (error || !Array.isArray(data)) return json({ error: "db" }, 502);
    return json({ ok: true, names: data.map(String) });
  }

  if (action === "mudar") {
    const pedidos = Array.isArray(body.names) ? body.names.slice(0, 40).map(String) : [];
    const names: string[] = [];
    let bytes = 0;
    for (const n of pedidos) {
      if (bytes > 94371840) break;
      if (!PATH_RE.test(`${uid}/${n}`) || n.includes("..")) continue;
      const k = `library/${uid}/${n}`;
      const h = await head(k);
      if (h.status === 200) { names.push(n); continue; }
      if (h.status !== 404) continue;
      const { data: f, error } = await admin.storage.from("audios").download(`${uid}/${n}`);
      if (error || !f || !f.size || f.size > MAX_BYTES) continue;
      const buf = await f.arrayBuffer();
      bytes += buf.byteLength;
      const type = (f.type || "application/octet-stream").split(";")[0].slice(0, 80);
      let bien = false;
      try {
        const r = await fetch(await presign("PUT", k, 300, type, buf.byteLength),
          { method: "PUT", headers: { "Content-Type": type }, body: buf });
        const etag = (r.headers.get("etag") ?? "").replace(/"/g, "").toLowerCase();
        const md5 = createHash("md5").update(new Uint8Array(buf)).digest("hex");
        const ya = r.ok ? await head(k) : null;
        bien = !!ya && ya.status === 200 && ya.size === buf.byteLength && (etag || ya.etag) === md5;
      } catch {  }
      if (bien) bien = await upsertUploadRows([{ key: k, user_id: uid, bytes: buf.byteLength }]);
      if (bien) names.push(n);
      else await r2Delete(k);
    }
    return json({ ok: true, names });
  }

  if (action === "pc-mezcla-mover") {
    const ruta = String(body.path ?? "");
    if (!PATH_RE.test(ruta) || ruta.includes("..") || !ruta.split("/")[1]?.startsWith("pc-mezcla-")) {
      return json({ error: "bad_path" }, 400);
    }
    const base = ruta.replace(/-beat\.mp3$/, ".mp3");
    const { data: c } = await admin.from("private_collabs")
      .select("id,mezcla_by").eq("mezcla_path", base)
      .in("status", ["pending", "active"]).limit(1);
    if (!c || !c.length || !(await canRead(uid, "library", ruta))) {
      return json({ error: "forbidden" }, 403);
    }
    const carpeta = ruta.split("/")[0];
    let principal = false;
    for (const variante of [base, base.replace(/\.mp3$/, "-beat.mp3")]) {
      const k = `library/${variante}`;
      const h = await head(k);
      if (h.status === 200) {
        if (variante === base) principal = true;
        continue;
      }
      if (h.status !== 404) continue;
      const { data: f, error } = await admin.storage.from("audios").download(variante);
      if (error || !f || !f.size || f.size > MAX_BYTES) continue;
      const buf = await f.arrayBuffer();
      let bien = false;
      try {
        const r = await fetch(await presign("PUT", k, 300, "audio/mpeg", buf.byteLength),
          { method: "PUT", headers: { "Content-Type": "audio/mpeg" }, body: buf });
        const etag = (r.headers.get("etag") ?? "").replace(/"/g, "").toLowerCase();
        const md5 = createHash("md5").update(new Uint8Array(buf)).digest("hex");
        const ya = r.ok ? await head(k) : null;
        bien = !!ya && ya.status === 200 && ya.size === buf.byteLength && (etag || ya.etag) === md5;
      } catch {  }
      if (bien) bien = await upsertUploadRows([{ key: k, user_id: carpeta, bytes: buf.byteLength }]);
      if (bien) {
        await admin.storage.from("audios").remove([variante]);
        if (variante === base) principal = true;
      } else await r2Delete(k);
    }
    return json({ ok: principal }, principal ? 200 : 502);
  }

  if (action === "pc-track-sign-put") {
    const collabId = String(body.collabId ?? "");
    const lote = String(body.lote ?? "");
    const name = String(body.name ?? "").slice(0, 160);
    const mime = String(body.mime ?? body.contentType ?? "").split(";")[0].slice(0, 80);
    const size = Number(body.size ?? 0);
    const sizePlay = Number(body.sizePlay ?? 0);
    if (!UUID_RE.test(collabId) || !UUID_RE.test(lote)) {
      return json({ error: "bad_path" }, 400);
    }
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES ||
      !Number.isFinite(sizePlay) || sizePlay < 0 || sizePlay > size) {
      return json({ error: "too_big" }, 413);
    }
    if (!PISTA_MIMES.has(mime)) return json({ error: "bad_type" }, 400);
    let datos: Record<string, unknown> | null = null;
    for (let intento = 0; intento < 2; intento++) {
      const { data, error } = await admin.rpc("pc_pista_reservar", {
        p_uid: uid, p_collab: collabId, p_lote: lote,
        p_nombre: name, p_mime: mime, p_bytes: size, p_bytes_play: sizePlay,
      });
      if (error || !data) return json({ error: "db" }, 502);
      datos = data as Record<string, unknown>;
      const expiradas = Array.isArray(datos.expiradas)
        ? datos.expiradas.map(String) : [];
      if (expiradas.length) await borrarSueltas(expiradas);
      if (datos.ok === true) break;
      if (datos.error === "quota" && intento === 0 && datos.owner_id) {
        await reconcile(String(datos.owner_id));
        continue;
      }
      return pistaFallo(String(datos.error ?? "bad_path"));
    }
    if (!datos || datos.ok !== true) return json({ error: "quota" }, 413);
    const items = ((datos.items ?? []) as LoteItem[])
      .slice().sort((a, b) => a.i - b.i);
    const principal = items.find((x) => x.rol === "principal");
    const play = items.find((x) => x.rol === "play");
    if (!principal) return json({ error: "db" }, 502);
    const firmados = datos.activado === true ? items : await firmarItems(items);
    const fp = firmados.find((x) => x.rol === "principal") as
      Record<string, unknown> | undefined;
    const fplay = firmados.find((x) => x.rol === "play") as
      Record<string, unknown> | undefined;
    return json({
      ok: true, lote, activado: datos.activado === true,
      expira_at: datos.expira_at ?? null,
      path: principal.path, url: fp?.url ?? null,
      pathPlay: play?.path ?? null, urlPlay: fplay?.url ?? null,
    });
  }

  if (action === "pc-track-activate") {
    const collabId = String(body.collabId ?? "");
    const lote = String(body.lote ?? "");
    if (!UUID_RE.test(collabId) || !UUID_RE.test(lote)) {
      return json({ error: "bad_path" }, 400);
    }
    const fallidas = Array.isArray(body.fallidas)
      ? body.fallidas.map(Number).filter((n) => Number.isInteger(n) && n >= 0)
      : [];
    const [loteQ, filasQ] = await Promise.all([
      admin.from("r2_lotes")
        .select("lote,user_id,estado,collab_id,pista_por")
        .eq("lote", lote).maybeSingle(),
      admin.from("r2_uploads")
        .select("key,user_id,bytes,tipo,rol,orden,estado,content_type")
        .eq("lote", lote).eq("tipo", "pc-track").order("orden"),
    ]);
    if (loteQ.error || filasQ.error) return json({ error: "db" }, 502);
    if (!loteQ.data) return json({ error: "not_found" }, 404);
    if (loteQ.data.collab_id !== collabId || loteQ.data.pista_por !== uid) {
      return json({ error: "forbidden" }, 403);
    }
    if (loteQ.data.estado === "reservado") {
      const filas = (filasQ.data ?? []) as UploadRow[];
      const principal = filas.find((x) => x.rol === "principal");
      if (!principal) return json({ error: "not_found" }, 404);
      const play = filas.find((x) => x.rol === "play");
      const aVer = [principal,
        ...(play && !fallidas.includes(1) ? [play] : [])];
      const cabezas = await Promise.all(aVer.map((f) => head(f.key)));
      for (let i = 0; i < aVer.length; i++) {
        if (cabezas[i].status === 404) {
          return json({ error: "not_found" }, 404);
        }
        if (cabezas[i].status !== 200 ||
          cabezas[i].size !== Number(aVer[i].bytes)) {
          return json({ error: "storage" }, 502);
        }
      }
    }
    const { data, error } = await admin.rpc("pc_pista_activar", {
      p_uid: uid, p_collab: collabId, p_lote: lote, p_fallidas: fallidas,
    });
    if (error || !data) return json({ error: "db" }, 502);
    const viejas = Array.isArray(data.viejas) ? data.viejas.map(String) : [];
    const claves = Array.isArray(data.claves) ? data.claves.map(String) : [];
    if (viejas.length) await borrarSueltas(viejas);
    if (claves.length) await borrarSueltas(claves);
    if (data.ok !== true) return pistaFallo(String(data.error ?? "db"));
    return json({
      ok: true, lote, path: data.path ?? null, prev: data.prev ?? null,
      play: data.play === true, ya: data.ya === true,
    });
  }

  if (action === "pc-track-cancel") {
    const collabId = String(body.collabId ?? "");
    const lote = String(body.lote ?? "");
    if (!UUID_RE.test(collabId) || !UUID_RE.test(lote)) {
      return json({ error: "bad_path" }, 400);
    }
    const { data, error } = await admin.rpc("pc_pista_cancelar", {
      p_uid: uid, p_collab: collabId, p_lote: lote,
    });
    if (error || !data) return json({ error: "db" }, 502);
    const claves = Array.isArray(data.claves) ? data.claves.map(String) : [];
    const borradas = claves.length ? await borrarSueltas(claves) : 0;
    if (data.ok !== true) return pistaFallo(String(data.error ?? "db"));
    return json({ ok: true, lote, borradas, ya: data.ya === true });
  }

  if (action === "pc-commit-track") {
    const collabId = String(body.collabId ?? "");
    const temp = String(body.tempPath ?? "");
    const name = String(body.name ?? "").slice(0, 160);
    const mime = String(body.mime ?? "").split(";")[0].slice(0, 80);
    const size = Number(body.size ?? 0);
    const tempOk = UUID_RE.test(collabId) && PATH_RE.test(temp) &&
      (temp === `${uid}/pc-tmp-${collabId}-nueva` ||
        new RegExp(`^${uid}/pc-tmp-${collabId}-[0-9a-f-]{36}$`).test(temp));
    if (!tempOk) {
      return json({ error: "bad_path" }, 400);
    }
    if (!PISTA_MIMES.has(mime)) return json({ error: "bad_type" }, 400);
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) return json({ error: "too_big" }, 413);
    const { data: c, error: cErr } = await admin.from("private_collabs")
      .select("owner_id,guest_id,status,track_path").eq("id", collabId).maybeSingle();
    if (cErr) return json({ error: "db" }, 502);
    if (!c) return json({ error: "forbidden" }, 403);
    if (uid !== c.owner_id) {
      const yo = await miembroEstado(collabId, uid);
      if (yo.error) return json({ error: "db" }, 502);
      if (yo.m?.estado !== "active" || yo.m?.permiso !== "escribe") {
        return json({ error: "forbidden" }, 403);
      }
    }
    if (c.status !== "pending" && c.status !== "active") return json({ error: "not_active" }, 409);
    if (uid !== c.owner_id && c.status !== "active") return json({ error: "not_active" }, 409);
    if (uid !== c.owner_id) {
      const bloq = await bloqueadoEstado(c.owner_id, uid);
      if (bloq === "error") return json({ error: "db" }, 502);
      if (bloq === "si") return json({ error: "blocked" }, 403);
    }

    const tempHead = await head(`library/${temp}`);
    if (tempHead.status === 404) return json({ error: "not_found" }, 404);
    if (tempHead.status !== 200) return json({ error: "storage" }, 502);
    const tempSize = tempHead.size > 0 ? tempHead.size : size;
    if (tempSize > MAX_BYTES) return json({ error: "too_big" }, 413);
    const tempPlayHead = await head(`library/${temp}.play.mp3`);
    const tempPlaySize = tempPlayHead.status === 200 ? tempPlayHead.size : 0;

    const prev: string | null = c.track_path ?? null;
    let prevDeletable = !!prev && prev !== temp &&
      pcPathAllowed(prev, collabId, c.owner_id, c.guest_id, uid);
    if (prevDeletable && prev) {
      const usoPrev = await pcEnUso(prev);
      if (usoPrev === "error_db") return json({ error: "db" }, 502);
      const { data: other, error: otherErr } = await admin
        .from("private_collabs").select("id")
        .eq("track_path", prev).neq("id", collabId).limit(1);
      if (otherErr) return json({ error: "db" }, 502);
      if (other && other.length) prevDeletable = false;
    }
    const tempKeys = [`library/${temp}`, `library/${temp}.play.mp3`];
    const prevKeys = prevDeletable && prev
      ? [`library/${prev}`, `library/${prev}.play.mp3`]
      : [];
    const savedRows = await fetchUploadRows([...tempKeys, ...prevKeys]);
    if (!savedRows) return json({ error: "quota_check" }, 502);
    const tempRow = savedRows.get(`library/${temp}`);
    const tempRowOk = !!tempRow && tempRow.user_id === uid &&
      Number(tempRow.bytes) === tempSize &&
      (tempRow.estado === "reservada" || tempRow.estado === "activa") &&
      (tempRow.tipo === "pc-temp" || tempRow.tipo === "pc") &&
      (!(tempRow as { collab_id?: string }).collab_id ||
        (tempRow as { collab_id?: string }).collab_id === collabId);
    if (!tempRowOk) return json({ error: "forbidden" }, 403);
    const playRow = savedRows.get(`library/${temp}.play.mp3`);
    const playRowOk = !!playRow && playRow.user_id === uid &&
      Number(playRow.bytes) === tempPlaySize &&
      (playRow.estado === "reservada" || playRow.estado === "activa");
    const restoreSaved = async () => {
      await upsertUploadRows([...savedRows.values()]);
    };

    const slot = `${c.owner_id}/pc-${collabId}-${crypto.randomUUID()}`;

    if (!(await r2Copy(`library/${temp}`, `library/${slot}`))) {
      await r2Delete(`library/${slot}`);
      return json({ error: "storage" }, 502);
    }
    const slotHead = await head(`library/${slot}`);
    if (slotHead.status !== 200 || (slotHead.size > 0 && slotHead.size !== tempSize)) {
      await r2Delete(`library/${slot}`);
      return json({ error: "storage" }, 502);
    }
    let playCopied = false;
    if (playRowOk && tempPlaySize > 0 && (await r2Copy(`library/${temp}.play.mp3`, `library/${slot}.play.mp3`))) {
      playCopied = true;
    } else if (tempPlaySize > 0) {
      await r2Delete(`library/${slot}.play.mp3`);
    }

    const rowsFreed = await deleteUploadRows([...tempKeys, ...prevKeys]);
    const undoCopy = async () => {
      await r2Delete(`library/${slot}`);
      await r2Delete(`library/${slot}.play.mp3`);
      await deleteUploadRows([`library/${slot}`, `library/${slot}.play.mp3`]);
      await restoreSaved();
    };
    if (!rowsFreed) {
      await undoCopy();
      return json({ error: "quota_check" }, 502);
    }
    const reserved = await reserve(c.owner_id, `library/${slot}`, tempSize);
    if (reserved !== "ok") {
      await undoCopy();
      return reserved === "quota"
        ? json({ error: "quota" }, 413)
        : json({ error: "quota_check" }, 502);
    }
    if (playCopied) {
      const playReserved = await reserve(c.owner_id, `library/${slot}.play.mp3`, tempPlaySize);
      if (playReserved !== "ok") {
        await r2Delete(`library/${slot}.play.mp3`);
        await deleteUploadRows([`library/${slot}.play.mp3`]);
        playCopied = false;
      }
    }

    const upd: Record<string, unknown> = {
      track_path: slot, track_name: name, track_mime: mime,
      track_size: tempSize, track_by: uid,
    };
    const { data: filas, error } = await admin.from("private_collabs").update(upd)
      .eq("id", collabId).in("status", ["pending", "active"]).select("id");
    if (error || !filas?.length) {
      await undoCopy();
      return json({ error: "db" }, 502);
    }

    if (prevDeletable && prev) {
      await admin.rpc("pc_encolar_borrado", { p_path: prev, p_collab: collabId });
    }
    const cleanup = async (key: string) => {
      if (await r2Delete(key)) return;
      const saved = savedRows.get(key);
      if (saved) {
        await upsertUploadRows([saved]);
        return;
      }
      const h = await head(key);
      const folder = key.split("/")[1] ?? "";
      if (h.status === 200 && h.size > 0 && UUID_RE.test(folder)) {
        await upsertUploadRows([{ key, user_id: folder, bytes: h.size }]);
      }
    };
    await cleanup(`library/${temp}`);
    await cleanup(`library/${temp}.play.mp3`);
    if (prevDeletable && prev) {
      await cleanup(`library/${prev}`);
      await cleanup(`library/${prev}.play.mp3`);
    }
    return json({ ok: true, path: slot, prev: prevDeletable ? prev : null, play: playCopied });
  }

  if (action === "pc-delete-prev") {
    const collabId = String(body.collabId ?? "");
    const prev = String(body.path ?? "");
    if (!UUID_RE.test(collabId) || !PATH_RE.test(prev)) {
      return json({ error: "bad_path" }, 400);
    }
    const { data, error: delErr } = await admin.from("private_collabs")
      .select("owner_id,guest_id,track_path").eq("id", collabId).maybeSingle();
    if (delErr) return json({ error: "db" }, 502);
    if (!data) return json({ error: "forbidden" }, 403);
    if (uid !== data.owner_id) {
      const yo = await miembroEstado(collabId, uid);
      if (yo.error) return json({ error: "db" }, 502);
      if (yo.m?.estado !== "active" || yo.m?.permiso !== "escribe") {
        return json({ error: "forbidden" }, 403);
      }
    }
    const prevFile = prev.split("/")[1] ?? "";
    const prevOk = pcPathAllowed(prev, collabId, data.owner_id, data.guest_id, uid) &&
      (prevFile === `pc-${collabId}` ||
        prevFile.startsWith(`pc-${collabId}-`));
    if (!prevOk) {
      return json({ error: "forbidden" }, 403);
    }
    const usoPrev = await pcEnUso(prev);
    if (usoPrev === "error_db") return json({ error: "db" }, 502);
    if (usoPrev === "en_uso") {
      return json({ error: prev === data.track_path ? "still_current" : "in_use" }, 409);
    }
    const mainOk = await r2Delete(`library/${prev}`);
    const playOk = await r2Delete(`library/${prev}.play.mp3`);
    const confirmed: string[] = [];
    if (mainOk) confirmed.push(`library/${prev}`);
    if (playOk) confirmed.push(`library/${prev}.play.mp3`);
    const rowsOk = await deleteUploadRows(confirmed);
    return json({ ok: mainOk && rowsOk, playOk, rowsOk });
  }

  if (action === "pc-propuesta-borrar") {
    const ruta = String(body.path ?? "");
    const m = ruta.match(/^[0-9a-f-]{36}\/pc-prop-([0-9a-f-]{36})-([0-9]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(-beat)?\.mp3$/i);
    if (!PATH_RE.test(ruta) || ruta.includes("..") || !m) {
      return json({ error: "bad_path" }, 400);
    }
    const collabId = m[1];
    const { data: c, error: cErr2 } = await admin.from("private_collabs")
      .select("owner_id").eq("id", collabId).maybeSingle();
    if (cErr2) return json({ error: "db" }, 502);
    if (!c || (uid !== c.owner_id && ruta.split("/")[0] !== uid)) {
      return json({ error: "forbidden" }, 403);
    }
    const usoProp = await pcEnUso(ruta);
    if (usoProp === "error_db") return json({ error: "db" }, 502);
    if (usoProp === "en_uso") return json({ ok: true, enUso: true });
    const base = ruta.replace(/-beat\.mp3$/, ".mp3");
    const beat = base.replace(/\.mp3$/, "-beat.mp3");
    const mainOk = await r2Delete(`library/${base}`);
    const beatOk = await r2Delete(`library/${beat}`);
    const confirmed: string[] = [];
    if (mainOk) confirmed.push(`library/${base}`);
    if (beatOk) confirmed.push(`library/${beat}`);
    const rowsOk = await deleteUploadRows(confirmed);
    return json({ ok: mainOk && beatOk && rowsOk, mainOk, beatOk, rowsOk },
      mainOk && beatOk && rowsOk ? 200 : 502);
  }

  if (action === "pc-escucha-sign-put") {
    const collabId = String(body.collabId ?? "");
    const tipo = String(body.tipo ?? "");
    const origen = String(body.origen ?? "");
    const size = Number(body.size ?? 0);
    const sizeBeat = Number(body.sizeBeat ?? 0);
    if (!UUID_RE.test(collabId) || (tipo !== "mezcla" && tipo !== "prop")) {
      return json({ error: "bad_path" }, 400);
    }
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES ||
      !Number.isFinite(sizeBeat) || sizeBeat < 0 || sizeBeat > MAX_BYTES) {
      return json({ error: "too_big" }, 413);
    }
    if (String(body.contentType ?? "") !== "audio/mpeg") {
      return json({ error: "bad_type" }, 400);
    }
    const falloPermiso = await permisoEscucha(uid, collabId, tipo, origen, size, sizeBeat);
    if (falloPermiso) return falloPermiso;
    const lote = crypto.randomUUID();
    const items: Record<string, unknown>[] = [{
      tipo: "escucha", rol: "principal", sub: tipo, collab_id: collabId,
      bytes: size, content_type: "audio/mpeg",
    }];
    if (sizeBeat > 0) {
      items.push({
        tipo: "escucha", rol: "beat", sub: tipo, collab_id: collabId, de: 0,
        bytes: sizeBeat, content_type: "audio/mpeg",
      });
    }
    const reserva = await reservarLote(uid, lote, items);
    if (reserva.fallo) return reserva.fallo;
    const firmados = await firmarItems((reserva.data!.items ?? []) as LoteItem[]);
    const principal = firmados[0], beat = firmados[1];
    return json({
      ok: true, lote,
      path: principal.path, url: principal.url, urlRespaldo: principal.urlRespaldo,
      pathBeat: beat?.path ?? null, urlBeat: beat?.url ?? null,
      urlBeatRespaldo: beat?.urlRespaldo ?? null,
    });
  }


  if (action === "img-sign-get-batch") {
    const pedidos = Array.isArray(body.paths) ? body.paths.slice(0, 60).map(String) : null;
    if (!pedidos || !pedidos.length) return json({ error: "bad_path" }, 400);
    const unicas = [...new Set(pedidos)];
    const validas = unicas.filter((x) => x.startsWith("foto/") &&
      FOTO_PATH_RE.test(x.slice(5)));
    const permitidas = new Set<string>();
    let falloDb = false;
    const propias = validas.filter((x) => uid && x.slice(5).startsWith(uid + "/"));
    propias.forEach((x) => permitidas.add(x));
    const resto = validas.filter((x) => !permitidas.has(x));
    if (resto.length) {
      const [prof, song] = await Promise.all([
        admin.from("profiles").select("user_id,photo_path,is_public,account_type")
          .in("photo_path", resto),
        admin.from("public_songs").select("user_id,cover_path")
          .in("cover_path", resto),
      ]);
      if (prof.error || song.error) falloDb = true;
      const duenos = new Map<string, string>();
      for (const r of prof.data ?? []) {
        if (r.is_public === true && r.account_type !== "listener") {
          duenos.set(r.photo_path, r.user_id);
        }
      }
      const songOwners = [...new Set((song.data ?? []).map((r) => r.user_id))];
      if (songOwners.length) {
        const { data: ps, error } = await admin.from("profiles")
          .select("user_id,is_public,account_type").in("user_id", songOwners);
        if (error) falloDb = true;
        const pub = new Set((ps ?? [])
          .filter((r) => r.is_public === true && r.account_type !== "listener")
          .map((r) => r.user_id));
        for (const r of song.data ?? []) {
          if (pub.has(r.user_id) && !duenos.has(r.cover_path)) {
            duenos.set(r.cover_path, r.user_id);
          }
        }
      }
      for (const [path, dueno] of duenos) {
        if (uid && (await blocked(dueno, uid))) continue;
        permitidas.add(path);
      }
    }
    const items = await Promise.all(unicas.map(async (path) => {
      if (!validas.includes(path) || !permitidas.has(path)) {
        return { path, estado: falloDb && validas.includes(path) ? "error" : "no" };
      }
      const h = await head(path);
      if (h.status === 404) return { path, estado: "no" };
      if (h.status !== 200) return { path, estado: "error" };
      return { path, estado: "ok", url: await presign("GET", path, TTL) };
    }));
    return json({ ok: true, items });
  }

  if (action === "img-sign-put-batch") {
    const pedidos = Array.isArray(body.items) ? body.items : null;
    if (!pedidos || pedidos.length < 1 || pedidos.length > 3) {
      return json({ error: "bad_path" }, 400);
    }
    const lote = UUID_RE.test(String(body.lote ?? ""))
      ? String(body.lote) : crypto.randomUUID();
    const fotoItems: Record<string, unknown>[] = [];
    const fotoIdx: number[] = [];
    const salida: Record<string, unknown>[] = new Array(pedidos.length);
    for (let i = 0; i < pedidos.length; i++) {
      const it = (pedidos[i] ?? {}) as Record<string, unknown>;
      const destino = String(it.destino ?? "");
      const bytes = Number(it.bytes ?? 0);
      const ctype = String(it.contentType ?? it.content_type ?? "")
        .split(";")[0].slice(0, 80);
      const ref = String(it.ref ?? "");
      if (!IMG_DESTINOS.has(destino)) return json({ error: "bad_path" }, 400);
      if (!IMG_MIMES.has(ctype)) return json({ error: "bad_type" }, 400);
      if (!Number.isFinite(bytes) || bytes <= 0 || bytes > MAX_IMG) {
        return json({ error: "too_big" }, 413);
      }
      if (destino === "perfil" || destino === "portada") {
        const dest = destino === "perfil" ? "perfil"
          : "portada:" + String(it.songId ?? ref);
        if (destino === "portada" &&
            !/^portada:[A-Za-z0-9_-]{1,64}$/.test(dest)) {
          return json({ error: "bad_path" }, 400);
        }
        fotoIdx.push(i);
        fotoItems.push({
          tipo: "foto", rol: "principal", destino: dest,
          bytes, content_type: ctype,
        });
        continue;
      }
      const ext = ctype === "image/png" ? "png"
        : ctype === "image/webp" ? "webp" : "jpg";
      let bucket = "portadas", path = "";
      if (destino === "beat" || destino === "dosier") {
        if (destino === "beat" && ref) {
          if (!UUID_RE.test(ref)) return json({ error: "bad_path" }, 400);
          const { data, error } = await admin.from("beats")
            .select("id").eq("id", ref).eq("user_id", uid).maybeSingle();
          if (error) return json({ error: "db" }, 502);
          if (!data) return json({ error: "forbidden" }, 403);
        }
        path = `${uid}/${crypto.randomUUID()}.${ext}`;
      } else {
        bucket = "eventos";
        if (!UUID_RE.test(ref)) return json({ error: "bad_path" }, 400);
        if (!(await imgDuenoEvento(uid, ref))) {
          return json({ error: "forbidden" }, 403);
        }
        path = `${ref}/${crypto.randomUUID()}.${ext}`;
      }
      const { data, error } = await admin.storage.from(bucket)
        .createSignedUploadUrl(path);
      if (error || !data) return json({ error: "storage" }, 502);
      salida[i] = {
        i, destino, bucket, path,
        token: data.token, signedUrl: data.signedUrl,
      };
    }
    if (fotoItems.length) {
      const reserva = await reservarLote(uid, lote, fotoItems);
      if (reserva.fallo) return reserva.fallo;
      const firmados = await firmarItems(
        (reserva.data!.items ?? []) as LoteItem[]);
      firmados.forEach((f, j) => {
        salida[fotoIdx[j]] = {
          i: fotoIdx[j], destino: pedidos[fotoIdx[j]].destino,
          bucket: "foto", path: "foto/" + String(f.path),
          url: f.url ?? null, estado: f.estado,
        };
      });
      return json({
        ok: true, lote,
        activado: reserva.data!.activado === true, items: salida,
      });
    }
    return json({ ok: true, lote: null, items: salida });
  }

  if (action === "img-activate") {
    const pedidos = Array.isArray(body.items) ? body.items : null;
    if (!pedidos || pedidos.length < 1 || pedidos.length > 3) {
      return json({ error: "bad_path" }, 400);
    }
    const lote = String(body.lote ?? "");
    const foto = pedidos.some((x) =>
      ["perfil", "portada"].includes(String(x?.destino ?? "")));
    const storageItems: Record<string, unknown>[] = [];
    for (const bruto of pedidos) {
      const it = (bruto ?? {}) as Record<string, unknown>;
      const destino = String(it.destino ?? "");
      if (!IMG_DESTINOS.has(destino)) return json({ error: "bad_path" }, 400);
      if (destino === "perfil" || destino === "portada") continue;
      const bucket = destino.startsWith("evento-") ? "eventos" : "portadas";
      const path = String(it.path ?? "");
      const ref = String(it.ref ?? "");
      const okPath = bucket === "eventos"
        ? UUID_RE.test(ref) && path.startsWith(ref + "/") &&
          FOTO_PATH_RE.test(path)
        : path.startsWith(uid + "/") && FOTO_PATH_RE.test(path);
      if (!okPath) return json({ error: "bad_path" }, 400);
      let info: { size?: number; contentType?: string } | null = null;
      try {
        const r = await admin.storage.from(bucket).info(path);
        if (!r.error && r.data) info = r.data as typeof info;
      } catch { }
      if (!info) {
        const folder = path.split("/")[0], name = path.split("/")[1];
        const { data, error } = await admin.storage.from(bucket)
          .list(folder, { limit: 100, search: name });
        const found = (data ?? []).find((x) => x.name === name);
        if (error || !found) return json({ error: "not_found" }, 404);
        info = {
          size: Number(found.metadata?.size ?? 0),
          contentType: String(found.metadata?.mimetype ?? ""),
        };
      }
      if (!info.size || info.size > MAX_IMG) {
        return json({ error: "too_big" }, 413);
      }
      if (info.contentType && !IMG_MIMES.has(info.contentType.split(";")[0])) {
        return json({ error: "bad_type" }, 400);
      }
      storageItems.push({ destino, path, ref });
    }
    let viejasR2: string[] = [];
    if (foto) {
      if (!UUID_RE.test(lote)) return json({ error: "bad_path" }, 400);
      const { data: filas, error } = await admin.from("r2_uploads")
        .select("key,bytes,estado").eq("lote", lote).eq("user_id", uid)
        .eq("tipo", "foto").in("estado", ["reservada", "activa"]);
      if (error) return json({ error: "db" }, 502);
      if (!filas?.length) return json({ error: "not_found" }, 404);
      for (const fila of filas) {
        if (fila.estado !== "reservada") continue;
        const h = await head(fila.key);
        if (h.status === 404) return json({ error: "not_found" }, 404);
        if (h.status !== 200 || h.size !== Number(fila.bytes)) {
          return json({ error: "storage" }, 502);
        }
      }
      const { data, error: rpcErr } = await admin.rpc("activar_foto", {
        p_uid: uid, p_lote: lote,
      });
      if (rpcErr || !data) return json({ error: "db" }, 502);
      viejasR2 = Array.isArray(data.viejas) ? data.viejas.map(String) : [];
      if (viejasR2.length) await borrarClaves(uid, viejasR2);
      if (data.ok !== true) return loteFallo(String(data.error ?? "db"));
    }
    let viejas: { bucket: string; path: string }[] = [];
    if (storageItems.length) {
      const { data, error } = await admin.rpc("activar_img", {
        p_uid: uid, p_items: storageItems,
      });
      if (error || !data) return json({ error: "db" }, 502);
      if (data.ok !== true) return loteFallo(String(data.error ?? "db"));
      viejas = Array.isArray(data.viejas) ? data.viejas : [];
      if (viejas.length) await imgBorraViejas(viejas);
    }
    return json({ ok: true, viejas: viejas.length + viejasR2.length });
  }

  if (action === "img-limpiar") {
    const destino = String(body.destino ?? "");
    const dest = destino === "perfil" ? "perfil"
      : destino === "portada" ? "portada:" + String(body.songId ?? body.ref ?? "")
      : "";
    if (!dest || (dest !== "perfil" &&
        !/^portada:[A-Za-z0-9_-]{1,64}$/.test(dest))) {
      return json({ error: "bad_path" }, 400);
    }
    const { data, error } = await admin.rpc("limpiar_foto", {
      p_uid: uid, p_destino: dest,
    });
    if (error || !data) return json({ error: "db" }, 502);
    if (data.ok !== true) return loteFallo(String(data.error ?? "db"));
    const claves = Array.isArray(data.claves) ? data.claves.map(String) : [];
    if (claves.length) await borrarClaves(uid, claves);
    return json({ ok: true, borradas: claves.length });
  }

  if (action === "sign-put-batch") {
    const lote = String(body.lote ?? "");
    const pedidos = Array.isArray(body.items) ? body.items : null;
    if (!UUID_RE.test(lote) || !pedidos || pedidos.length < 1 || pedidos.length > 8) {
      return json({ error: "bad_path" }, 400);
    }
    const items: Record<string, unknown>[] = [];
    for (const bruto of pedidos) {
      const it = (bruto ?? {}) as Record<string, unknown>;
      const tipo = String(it.tipo ?? "");
      const rol = String(it.rol ?? "principal");
      const bytes = Number(it.bytes ?? 0);
      const contentType = String(it.contentType ?? it.content_type ?? "").split(";")[0].slice(0, 80);
      if (!Number.isFinite(bytes) || bytes <= 0 || bytes > MAX_BYTES) {
        return json({ error: "too_big" }, 413);
      }
      const item: Record<string, unknown> = {
        tipo, rol, bytes, content_type: contentType,
      };
      if (it.logica != null) item.logica = String(it.logica).slice(0, 180);
      if (it.compraId != null) {
        if (!UUID_RE.test(String(it.compraId))) return json({ error: "bad_path" }, 400);
        item.compra_id = String(it.compraId);
      }
      if (it.collabId != null) {
        if (!UUID_RE.test(String(it.collabId))) return json({ error: "bad_path" }, 400);
        item.collab_id = String(it.collabId);
      }
      if (it.sub != null) item.sub = String(it.sub);
      if (it.destino != null) item.destino = String(it.destino);
      if (it.de != null) item.de = Number(it.de);
      if (tipo === "escucha") {
        const collabId = String(it.collabId ?? "");
        if (!UUID_RE.test(collabId)) return json({ error: "bad_path" }, 400);
        const falloPermiso = await permisoEscucha(
          uid, collabId, String(it.sub ?? ""), String(it.origen ?? ""),
          bytes, rol === "principal" ? Number(pedidos[1]?.bytes ?? 0) : 0);
        if (falloPermiso) return falloPermiso;
      }
      if (tipo === "pc-temp" && rol === "principal") {
        const collabId = String(it.collabId ?? "");
        if (!UUID_RE.test(collabId)) return json({ error: "bad_path" }, 400);
        const { data: c, error: cErr } = await admin.from("private_collabs")
          .select("owner_id,status").eq("id", collabId).maybeSingle();
        if (cErr) return json({ error: "db" }, 502);
        if (!c) return json({ error: "forbidden" }, 403);
        if (uid !== c.owner_id) {
          const yo = await miembroEstado(collabId, uid);
          if (yo.error) return json({ error: "db" }, 502);
          if (yo.m?.estado !== "active" || yo.m?.permiso !== "escribe") {
            return json({ error: "forbidden" }, 403);
          }
        }
        if (c.status !== "pending" && c.status !== "active") {
          return json({ error: "not_active" }, 409);
        }
        if (uid !== c.owner_id && c.status !== "active") {
          return json({ error: "not_active" }, 409);
        }
        if (uid !== c.owner_id) {
          const bloq = await bloqueadoEstado(c.owner_id, uid);
          if (bloq === "error") return json({ error: "db" }, 502);
          if (bloq === "si") return json({ error: "blocked" }, 403);
        }
      }
      if (tipo === "foto") {
        if (!IMG_MIMES.has(contentType)) return json({ error: "bad_type" }, 400);
        if (bytes > 1048576) return json({ error: "too_big" }, 413);
      }
      if (tipo === "cancion" && rol === "principal") {
        const { data, error } = await userClient.rpc("puede_subir_cancion");
        if (error) return json({ error: "db" }, 502);
        if (data !== true) return json({ error: "forbidden" }, 403);
      }
      items.push(item);
    }
    const reserva = await reservarLote(uid, lote, items);
    if (reserva.fallo) return reserva.fallo;
    return json({
      ok: true, lote, activado: reserva.data!.activado === true,
      expira_at: reserva.data!.expira_at ?? null,
      items: await firmarItems((reserva.data!.items ?? []) as LoteItem[]),
    });
  }

  if (action === "complete-batch") {
    const lote = String(body.lote ?? "");
    if (!UUID_RE.test(lote)) return json({ error: "bad_path" }, 400);
    const fallidas = Array.isArray(body.fallidas)
      ? body.fallidas.map(Number).filter((n) => Number.isInteger(n) && n >= 0)
      : [];
    const { data: filas, error: filasErr } = await admin.from("r2_uploads")
      .select("key,user_id,bytes,logica,tipo,rol,orden,estado,content_type")
      .eq("lote", lote).eq("user_id", uid)
      .in("estado", ["reservada", "activa"]).order("orden");
    if (filasErr) return json({ error: "db" }, 502);
    if (!filas?.length) return json({ error: "not_found" }, 404);
    const huellas: Record<string, unknown>[] = [];
    const etags = new Map<number, string>();
    for (const fila of filas as UploadRow[]) {
      if (fallidas.includes(Number(fila.orden)) && (fila.rol === "play" || fila.rol === "voz")) {
        continue;
      }
      const h = await head(fila.key);
      if (h.status === 404) return json({ error: "not_found" }, 404);
      if (h.status !== 200 || h.size !== Number(fila.bytes)) {
        return json({ error: "storage" }, 502);
      }
      if (["beat", "venta", "preview"].includes(String(fila.tipo)) &&
        ["principal", "full", "preview"].includes(String(fila.rol)) && !h.etag) {
        return json({ error: "storage" }, 502);
      }
      etags.set(Number(fila.orden), h.etag);
    }
    const { data: activado, error: actErr } = await admin.rpc("activar_lote", {
      p_uid: uid, p_lote: lote, p_fallidas: fallidas,
    });
    if (actErr || !activado) return json({ error: "db" }, 502);
    if (activado.ok !== true) return loteFallo(String(activado.error ?? "not_found"));
    const activos = (activado.items ?? []) as LoteItem[];
    for (const it of activos) {
      if (!["beat", "venta", "preview"].includes(it.tipo)) continue;
      if (!["principal", "full", "preview"].includes(it.rol)) continue;
      const play = activos.find((x) => x.rol === "play" &&
        x.path === it.path + ".play.mp3");
      huellas.push({
        i: it.i, etag: etags.get(it.i) ?? "",
        play_etag: play ? etags.get(play.i) ?? null : null,
      });
    }
    let sellos: unknown[] = [];
    if (huellas.length) {
      const { data: sello, error: selloErr } = await admin.rpc("sellar_lote", {
        p_uid: uid, p_lote: lote, p_huellas: huellas,
      });
      if (selloErr || !sello) return json({ error: "db" }, 502);
      if (sello.ok !== true) return loteFallo(String(sello.error ?? "db"));
      sellos = sello.sellos ?? [];
    }
    const viejas = Array.isArray(activado.viejas) ? activado.viejas.map(String) : [];
    const borradas = viejas.length ? await borrarClaves(uid, viejas) : 0;
    return json({
      ok: true, lote, items: activos, sellos,
      viejas: viejas.length, borradas,
    });
  }

  if (action === "cancel-batch") {
    const lote = String(body.lote ?? "");
    if (!UUID_RE.test(lote)) return json({ error: "bad_path" }, 400);
    const { data, error } = await admin.rpc("cancelar_lote", {
      p_uid: uid, p_lote: lote,
    });
    if (error || !data) return json({ error: "db" }, 502);
    if (data.ok !== true) return loteFallo(String(data.error ?? "not_found"));
    const claves = Array.isArray(data.claves) ? data.claves.map(String) : [];
    const borradas = claves.length ? await borrarClaves(uid, claves) : 0;
    return json({ ok: true, lote, borradas });
  }

  const path = String(body.path ?? "");
  const porLogica = area === "library" && body.logica != null &&
    (action === "delete" || action === "sign-get");
  if (!AREAS.has(area) || (!porLogica && (!PATH_RE.test(path) || path.includes("..")))) {
    return json({ error: "bad_path" }, 400);
  }
  const key = `${area}/${path}`;

  if (action === "sign-put") {
    if (!path.startsWith(uid + "/")) return json({ error: "forbidden" }, 403);
    if (area === "library") {
      const usoPut = await pcEnUso(path);
      if (usoPut === "error_db") return json({ error: "db" }, 502);
      if (usoPut === "en_uso") return json({ error: "in_use" }, 409);
    }
    const size = Number(body.size ?? 0);
    const contentType = String(body.contentType ?? "application/octet-stream").slice(0, 80);
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) return json({ error: "too_big" }, 413);
    if (area === "prueba") {
      if (!path.split("/")[1].startsWith("p-")) return json({ error: "bad_path" }, 400);
      if (size > MAX_PRUEBA) return json({ error: "too_big" }, 413);
      if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(contentType)) return json({ error: "bad_type" }, 400);
      const { data, error } = await admin.from("beat_compras").select("id")
        .eq("comprador", uid).in("estado", ["abierta", "disputa"]).limit(1);
      if (error) return json({ error: "db" }, 502);
      if (!data?.length) return json({ error: "forbidden" }, 403);
    } else if (area === "library" && FOTO_RE.test(path.split("/")[1])) {
      if (!/^image\/(jpeg|png|webp)$/.test(contentType)) return json({ error: "bad_type" }, 400);
      if (size > MAX_FOTO) return json({ error: "too_big" }, 413);
    } else if (!/^(audio|video)\//.test(contentType)) return json({ error: "bad_type" }, 400);
    if (area === "library" && size > MAX_LIB) {
      const { data, error } = await admin.rpc("tope_almacen", { p_uid: uid });
      if (error) return json({ error: "quota_check" }, 502);
      if (data !== null && Number(data) < 1073741824) return json({ error: "too_big" }, 413);
    }
    if (area === "venta" || area === "prueba") {
      const usoVenta = await ventaEnUso(area, path);
      if (usoVenta === "error_db") return json({ error: "db" }, 502);
      if (usoVenta === "en_uso") return json({ error: "in_use" }, 409);
    }
    if (area === "venta") {
      if (!path.split("/")[1].startsWith("v-")) return json({ error: "bad_path" }, 400);
      const { data, error } = await admin.rpc("puede_vender", { p_user: uid });
      if (error) return json({ error: "db" }, 502);
      if (data !== true) return json({ error: "forbidden" }, 403);
    }
    const previas = await fetchUploadRows([key]);
    if (!previas) return json({ error: "db" }, 502);
    const previa = previas.get(key);
    if (previa && (previa.estado === "reservada" || previa.estado === "activa")) {
      return json({ error: "in_use" }, 409);
    }
    let reserved = await reserve(uid, key, size);
    if (reserved === "quota") {
      const otra = await fetchUploadRows([key]);
      if (otra?.get(key)) return json({ error: "in_use" }, 409);
      await reconcile(uid);
      reserved = await reserve(uid, key, size);
    }
    if (reserved === "quota") {
      const otra = await fetchUploadRows([key]);
      if (otra?.get(key)) return json({ error: "in_use" }, 409);
      return json({ error: "quota" }, 413);
    }
    if (reserved !== "ok") return json({ error: "quota_check" }, 502);
    return json({
      ok: true,
      url: await presign("PUT", key, 900, contentType, size, { "if-none-match": "*" }),
    });
  }

  if (action === "seal") {
    const venta = area === "venta" && path.startsWith(`${uid}/v-`);
    if ((!venta && (area !== "published" || path.startsWith(`${uid}/v-`))) || !path.startsWith(uid + "/") || path.endsWith(".play.mp3") ||
      path.split("/")[1]?.startsWith("song-")) return json({ error: "forbidden" }, 403);
    const [main, play] = await Promise.all([head(key), head(`${key}.play.mp3`)]);
    if (main.status === 404) return json({ error: "not_found" }, 404);
    if (main.status !== 200 || !main.etag || main.size <= 0 || (play.status !== 200 && play.status !== 404)) {
      return json({ error: "storage" }, 502);
    }
    const { data, error } = await admin.rpc("sellar_beat", {
      p_user: uid, p_path: path, p_etag: main.etag,
      p_play: play.status === 200 && play.etag ? play.etag : null, p_bytes: main.size,
    });
    if (error) return json({ error: "db" }, 502);
    return json({ ok: true, dup: data === true });
  }

  if (action === "delete" && area === "library" && body.logica != null) {
    const logica = String(body.logica);
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,179}$/.test(logica) || logica.startsWith("pc-")) {
      return json({ error: "bad_path" }, 400);
    }
    const { data: fila, error } = await admin.from("r2_uploads")
      .select("key,estado").eq("user_id", uid).eq("tipo", "biblioteca")
      .eq("logica", logica).eq("estado", "activa").maybeSingle();
    if (error) return json({ error: "db" }, 502);
    if (!fila) return json({ ok: true, mainOk: true, playOk: true, rowsOk: true });
    const mainOk = await r2Delete(fila.key);
    const playOk = await r2Delete(fila.key + ".play.mp3");
    const confirmed: string[] = [];
    if (mainOk) confirmed.push(fila.key);
    if (playOk) confirmed.push(fila.key + ".play.mp3");
    const rowsOk = await deleteUploadRows(confirmed);
    const ok = mainOk && playOk && rowsOk;
    return json({ ok, mainOk, playOk, rowsOk }, ok ? 200 : 502);
  }

  if (action === "delete") {
    if (!path.startsWith(uid + "/")) return json({ error: "forbidden" }, 403);
    if (area === "foto") {
      const full = "foto/" + path;
      const [prof, song] = await Promise.all([
        admin.from("profiles").select("user_id").eq("photo_path", full).limit(1),
        admin.from("public_songs").select("user_id").eq("cover_path", full).limit(1),
      ]);
      if (prof.error || song.error) return json({ error: "db" }, 502);
      if (prof.data?.length || song.data?.length) {
        return json({ error: "in_use" }, 409);
      }
    }
    const base = path.endsWith(".play.mp3") ? path.slice(0, -9) : path;
    if (area === "library") {
      const usoDel = await pcEnUso(base);
      if (usoDel === "error_db") return json({ error: "db" }, 502);
      if (usoDel === "en_uso") return json({ error: "in_use" }, 409);
    }
    if (area === "venta" || area === "prueba") {
      const usoDel = await ventaEnUso(area, base);
      if (usoDel === "error_db") return json({ error: "db" }, 502);
      if (usoDel === "en_uso") return json({ error: "in_use" }, 409);
    }
    const mainOk = await r2Delete(`${area}/${base}`);
    const playOk = await r2Delete(`${area}/${base}.play.mp3`);
    const confirmed: string[] = [];
    if (mainOk) confirmed.push(`${area}/${base}`);
    if (playOk) confirmed.push(`${area}/${base}.play.mp3`);
    const rowsOk = await deleteUploadRows(confirmed);
    const ok = mainOk && playOk && rowsOk;
    return json({ ok, mainOk, playOk, rowsOk }, ok ? 200 : 502);
  }

  if (action === "sign-get" && area === "library" && body.logica != null) {
    if (!uid) return json({ error: "unauthorized" }, 401);
    const logica = String(body.logica);
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,179}$/.test(logica) || logica.startsWith("pc-")) {
      return json({ error: "bad_path" }, 400);
    }
    const { data: fila, error } = await admin.from("r2_uploads")
      .select("key").eq("user_id", uid).eq("tipo", "biblioteca")
      .eq("logica", logica).eq("estado", "activa").maybeSingle();
    if (error) return json({ error: "db" }, 502);
    if (!fila) return json({ error: "not_found" }, 404);
    const candidates = body.preferPlay ? [fila.key + ".play.mp3", fila.key] : [fila.key];
    for (const candidate of candidates) {
      const h = await head(candidate);
      if (h.status === 200) {
        return json({
          ok: true, url: await presign("GET", candidate, TTL),
          play: candidate.endsWith(".play.mp3"),
        });
      }
    }
    return json({ error: "not_found" }, 404);
  }

  if (action === "sign-get") {
    const uso = String(body.uso ?? "escuchar");
    if (uso !== "escuchar" && uso !== "descargar") return json({ error: "bad_uso" }, 400);
    if (!(await canRead(uid || null, area, path))) return json({ error: "forbidden" }, 403);
    if (uso === "descargar" && area === "library" && path.split("/")[1]?.startsWith("pc-")) {
      const { data, error } = await admin.rpc("pc_puede_descargar_uid", { p_uid: uid, p_path: path });
      if (error || data !== true) return json({ error: "forbidden" }, 403);
    }
    const candidates = body.preferPlay && !path.endsWith(".play.mp3")
      ? [`${key}.play.mp3`, key]
      : [key];
    let huella: { etag: string; play: string | null } | null = null;
    if (area === "venta" || (area === "published" && !path.split("/")[1]?.startsWith("song-"))) {
      const { data, error } = await admin.from("beat_huellas").select("etag,play")
        .eq("path", path.endsWith(".play.mp3") ? path.slice(0, -9) : path).maybeSingle();
      if (error) return json({ error: "db" }, 502);
      huella = data;
    }
    for (const candidate of candidates) {
      const h = await head(candidate);
      if (h.status === 200) {
        if (huella && h.etag !== (candidate.endsWith(".play.mp3") ? huella.play : huella.etag)) continue;
        const ttl = path.split("/")[1]?.startsWith("pc-") ? TTL_PC
          : path.split("/")[1]?.startsWith("song-") ? TTL_SONG : TTL;
        return json({ ok: true, url: await presign("GET", candidate, ttl), play: candidate.endsWith(".play.mp3") });
      }
    }
    return json({ error: "not_found" }, 404);
  }

  return json({ error: "bad_action" }, 400);
}
