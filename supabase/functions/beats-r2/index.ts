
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
const AREAS = new Set(["library", "published", "collab", "venta", "prueba"]);
const MAX_PRUEBA = 6291456;
const FOTO_RE = /^(cover-img|cov-[A-Za-z0-9_-]{1,120})$/;
const MAX_FOTO = 10485760;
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

async function listR2(prefix: string): Promise<Map<string, number> | null> {
  const out = new Map<string, number>();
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
      if (!k) continue;
      const key = xmlDecode(k[1]);
      if (key.startsWith(prefix)) out.set(key, s ? Number(s[1]) : 0);
    }
    const next = text.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/);
    if (!next) return out;
    token = xmlDecode(next[1]);
  }
  return null;
}


type UploadRow = { key: string; user_id: string; bytes: number };

async function fetchUploadRows(keys: string[]): Promise<Map<string, UploadRow> | null> {
  if (!keys.length) return new Map();
  const { data, error } = await admin.from("r2_uploads")
    .select("key,user_id,bytes").in("key", keys);
  if (error) return null;
  return new Map((data ?? []).map((r) => [r.key, r as UploadRow]));
}

async function deleteUploadRows(keys: string[]): Promise<boolean> {
  if (!keys.length) return true;
  const { error } = await admin.from("r2_uploads").delete().in("key", keys);
  return !error;
}

async function upsertUploadRows(rows: UploadRow[]): Promise<boolean> {
  const clean = rows.filter((r) => r.bytes > 0).map((r) => ({
    ...r, estado: "activa", logica: r.key.split("/")[0], expira_at: null, lote: null,
  }));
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
  const listing = new Map<string, number>();
  for (const prefix of prefixes) {
    const part = await listR2(prefix);
    if (!part) return false;
    for (const [k, v] of part) listing.set(k, v);
  }
  const rows: (UploadRow & { created_at: string; estado?: string })[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("r2_uploads")
      .select("key,user_id,bytes,created_at,estado").eq("user_id", uid)
      .range(from, from + 999);
    if (error) return false;
    rows.push(...((data ?? []) as (UploadRow & { created_at: string; estado?: string })[]));
    if (!data || data.length < 1000) break;
  }
  const cutoff = Date.now() - 20 * 60 * 1000;
  const drop: string[] = [];
  const fix: UploadRow[] = [];
  const known = new Set<string>();
  for (const row of rows) {
    known.add(row.key);
    if (!prefixes.some((p) => row.key.startsWith(p))) continue;
    const size = listing.get(row.key);
    if (size === undefined) {
      if (Date.parse(row.created_at) < cutoff) drop.push(row.key);
    } else if (size <= 0) {
      drop.push(row.key);
    } else if (size !== Number(row.bytes) || row.estado !== "activa") {
      fix.push({ key: row.key, user_id: uid, bytes: size });
    }
  }
  for (const [key, size] of listing) {
    if (!known.has(key) && size > 0) fix.push({ key, user_id: uid, bytes: size });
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

async function ventaEnUso(area: string, path: string): Promise<boolean> {
  if (area === "prueba") {
    const { data, error } = await admin.from("beat_compra_pasos").select("id").eq("prueba", path).limit(1);
    return !!error || !!data?.length;
  }
  const [t, c] = await Promise.all([
    admin.from("beat_tienda").select("beat_id").eq("archivo", path).limit(1),
    admin.from("beat_compras").select("id").eq("archivo", path).neq("estado", "cancelada").limit(1),
  ]);
  return !!t.error || !!c.error || !!t.data?.length || !!c.data?.length;
}

async function canRead(uid: string | null, area: string, path: string): Promise<boolean> {
  const base = path.endsWith(".play.mp3") ? path.slice(0, -9) : path;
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

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user } } = await userClient.auth.getUser();
  const uid = user?.id ?? "";
  const anonRead = action === "sign-get" && (area === "published" || area === "collab");
  if (!uid && !anonRead) return json({ error: "unauthorized" }, 401);

  if (action === "cors") {
    if (uid !== FOUNDER_ID) return json({ error: "forbidden" }, 403);
    const xml = `<?xml version="1.0" encoding="UTF-8"?><CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><CORSRule><AllowedOrigin>https://lyricist.es</AllowedOrigin><AllowedOrigin>https://www.lyricist.es</AllowedOrigin><AllowedOrigin>https://lyricist-go74.vercel.app</AllowedOrigin><AllowedMethod>GET</AllowedMethod><AllowedMethod>PUT</AllowedMethod><AllowedMethod>DELETE</AllowedMethod><AllowedMethod>HEAD</AllowedMethod><AllowedHeader>content-type</AllowedHeader><AllowedHeader>if-none-match</AllowedHeader><ExposeHeader>content-length</ExposeHeader><ExposeHeader>content-type</ExposeHeader><ExposeHeader>etag</ExposeHeader><MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>`;
    const r = await r2Fetch("PUT", "", "cors=", xml, "application/xml");
    return json({ ok: r.ok, status: r.status }, r.ok ? 200 : 502);
  }

  if (action === "list") {
    const prefix = `library/${uid}/`;
    const q = String(body.prefix ?? "");
    if (q && !/^[A-Za-z0-9_-]{1,80}$/.test(q)) return json({ error: "bad_path" }, 400);
    const listing = await listR2(prefix + q);
    if (!listing) return json({ error: "storage" }, 502);
    const names = [...listing.keys()].map((k) => k.slice(prefix.length));
    return json({ ok: true, names });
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

  if (action === "pc-commit-track") {
    const collabId = String(body.collabId ?? "");
    const temp = String(body.tempPath ?? "");
    const name = String(body.name ?? "").slice(0, 160);
    const mime = String(body.mime ?? "").slice(0, 80);
    const size = Number(body.size ?? 0);
    if (!UUID_RE.test(collabId) || !temp.startsWith(uid + "/pc-tmp-") || !PATH_RE.test(temp)) {
      return json({ error: "bad_path" }, 400);
    }
    if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) return json({ error: "too_big" }, 413);
    const { data: c } = await admin.from("private_collabs")
      .select("owner_id,guest_id,status,track_path").eq("id", collabId).maybeSingle();
    if (!c) return json({ error: "forbidden" }, 403);
    const yo = uid === c.owner_id ? null : await miembro(collabId, uid);
    if (uid !== c.owner_id && (yo?.estado !== "active" || yo?.permiso !== "escribe")) return json({ error: "forbidden" }, 403);
    if (c.status !== "pending" && c.status !== "active") return json({ error: "not_active" }, 409);
    if (uid !== c.owner_id && c.status !== "active") return json({ error: "not_active" }, 409);
    if (uid !== c.owner_id && (await blocked(c.owner_id, uid))) return json({ error: "blocked" }, 403);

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
      const { data: other } = await admin.from("private_collabs").select("id")
        .eq("track_path", prev).neq("id", collabId).limit(1);
      if (other && other.length) prevDeletable = false;
    }
    const tempKeys = [`library/${temp}`, `library/${temp}.play.mp3`];
    const prevKeys = prevDeletable && prev
      ? [`library/${prev}`, `library/${prev}.play.mp3`]
      : [];
    const savedRows = await fetchUploadRows([...tempKeys, ...prevKeys]);
    if (!savedRows) return json({ error: "quota_check" }, 502);
    const restoreSaved = async () => {
      await upsertUploadRows([...savedRows.values()]);
    };

    let stamp = Date.now();
    let slot = `${c.owner_id}/pc-${collabId}-${stamp}`;
    for (;;) {
      const h = await head(`library/${slot}`);
      if (h.status === 404) break;
      if (h.status !== 200) return json({ error: "storage" }, 502);
      slot = `${c.owner_id}/pc-${collabId}-${++stamp}`;
    }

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
    if (tempPlaySize > 0 && (await r2Copy(`library/${temp}.play.mp3`, `library/${slot}.play.mp3`))) {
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
    const { data } = await admin.from("private_collabs")
      .select("owner_id,guest_id,track_path").eq("id", collabId).maybeSingle();
    const yo = data && uid !== data.owner_id ? await miembro(collabId, uid) : null;
    if (!data || (uid !== data.owner_id && (yo?.estado !== "active" || yo?.permiso !== "escribe"))) {
      return json({ error: "forbidden" }, 403);
    }
    if (!pcPathAllowed(prev, collabId, data.owner_id, data.guest_id, uid)) {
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
      if (prem.data !== true && !adm.data?.length) {
        if (prem.error || adm.error) return json({ error: "db" }, 502);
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
    const ruta = `${uid}/pc-${tipo}-${collabId}-${crypto.randomUUID()}.mp3`;
    const rutaBeat = sizeBeat > 0 ? ruta.replace(/\.mp3$/, "-beat.mp3") : null;
    const piezas = [
      { ruta, bytes: size },
      ...(rutaBeat ? [{ ruta: rutaBeat, bytes: sizeBeat }] : []),
    ];
    const reservadas: string[] = [];
    const sueltaReservas = async () => {
      if (reservadas.length) await deleteUploadRows(reservadas);
    };
    for (const pieza of piezas) {
      const key = `library/${pieza.ruta}`;
      let reserved = await reserve(uid, key, pieza.bytes);
      if (reserved === "quota") {
        await reconcile(uid);
        reserved = await reserve(uid, key, pieza.bytes);
      }
      if (reserved !== "ok") {
        await sueltaReservas();
        return reserved === "quota"
          ? json({ error: "quota" }, 413)
          : json({ error: "quota_check" }, 502);
      }
      reservadas.push(key);
    }
    const firma = async (pieza: { ruta: string; bytes: number }) => ({
      url: await presign("PUT", `library/${pieza.ruta}`, 900, "audio/mpeg", pieza.bytes,
        { "if-none-match": "*" }),
      urlRespaldo: await presign("PUT", `library/${pieza.ruta}`, 900, "audio/mpeg", pieza.bytes),
    });
    const principal = await firma(piezas[0]);
    const beat = piezas[1] ? await firma(piezas[1]) : null;
    return json({
      ok: true,
      path: ruta,
      url: principal.url,
      urlRespaldo: principal.urlRespaldo,
      pathBeat: rutaBeat,
      urlBeat: beat?.url ?? null,
      urlBeatRespaldo: beat?.urlRespaldo ?? null,
    });
  }

  const path = String(body.path ?? "");
  if (!AREAS.has(area) || !PATH_RE.test(path) || path.includes("..")) {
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
      if (error || !data?.length) return json({ error: "forbidden" }, 403);
    } else if (area === "library" && FOTO_RE.test(path.split("/")[1])) {
      if (!/^image\/(jpeg|png|webp)$/.test(contentType)) return json({ error: "bad_type" }, 400);
      if (size > MAX_FOTO) return json({ error: "too_big" }, 413);
    } else if (!/^(audio|video)\//.test(contentType)) return json({ error: "bad_type" }, 400);
    if (area === "library" && size > MAX_LIB) {
      const { data, error } = await admin.rpc("tope_almacen", { p_uid: uid });
      if (error) return json({ error: "quota_check" }, 502);
      if (data !== null && Number(data) < 1073741824) return json({ error: "too_big" }, 413);
    }
    if (area === "venta") {
      if (!path.split("/")[1].startsWith("v-")) return json({ error: "bad_path" }, 400);
      const { data, error } = await admin.rpc("puede_vender", { p_user: uid });
      if (error || data !== true) return json({ error: "forbidden" }, 403);
      if (await ventaEnUso(area, path)) return json({ error: "in_use" }, 409);
    }
    let reserved = await reserve(uid, key, size);
    if (reserved === "quota") {
      await reconcile(uid);
      reserved = await reserve(uid, key, size);
    }
    if (reserved === "quota") return json({ error: "quota" }, 413);
    if (reserved !== "ok") return json({ error: "quota_check" }, 502);
    return json({ ok: true, url: await presign("PUT", key, 900, contentType, size) });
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

  if (action === "delete") {
    if (!path.startsWith(uid + "/")) return json({ error: "forbidden" }, 403);
    const base = path.endsWith(".play.mp3") ? path.slice(0, -9) : path;
    if (area === "library") {
      const usoDel = await pcEnUso(base);
      if (usoDel === "error_db") return json({ error: "db" }, 502);
      if (usoDel === "en_uso") return json({ error: "in_use" }, 409);
    }
    if ((area === "venta" || area === "prueba") && (await ventaEnUso(area, base))) return json({ error: "in_use" }, 409);
    const mainOk = await r2Delete(`${area}/${base}`);
    const playOk = await r2Delete(`${area}/${base}.play.mp3`);
    const confirmed: string[] = [];
    if (mainOk) confirmed.push(`${area}/${base}`);
    if (playOk) confirmed.push(`${area}/${base}.play.mp3`);
    const rowsOk = await deleteUploadRows(confirmed);
    const ok = mainOk && playOk && rowsOk;
    return json({ ok, mainOk, playOk, rowsOk }, ok ? 200 : 502);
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
