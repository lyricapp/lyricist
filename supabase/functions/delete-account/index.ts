
import { createClient } from "npm:@supabase/supabase-js@2";
import { createHash } from "node:crypto";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function del(table: string, column: string, uid: string, fails: string[]): Promise<void> {
  const { error } = await admin.from(table).delete().eq(column, uid);
  if (error) fails.push(`${table}.${column}`);
}

async function delLike(table: string, column: string, patron: string, fails: string[]): Promise<void> {
  const { error } = await admin.from(table).delete().like(column, patron);
  if (error) fails.push(`${table}.${column}`);
}

async function grupo(
  tareas: [string, string][], uid: string, fails: string[],
): Promise<void> {
  await Promise.all(tareas.map(([t, c]) => del(t, c, uid, fails)));
}

async function delBucket(
  bucket: string, uid: string, fails: string[], prefijo?: string,
): Promise<void> {
  const carpeta = prefijo ?? uid;
  for (let vuelta = 0; vuelta < 100; vuelta++) {
    const { data: files, error: listErr } = await admin.storage
      .from(bucket)
      .list(carpeta, { limit: 1000 });
    if (listErr) { fails.push(`storage.${bucket}.list`); return; }
    if (!files?.length) return;
    const rutas: string[] = [];
    for (const f of files) {
      if (f.metadata) rutas.push(`${carpeta}/${f.name}`);
      else await delBucket(bucket, uid, fails, `${carpeta}/${f.name}`);
    }
    if (rutas.length) {
      const { error } = await admin.storage.from(bucket).remove(rutas);
      if (error) { fails.push(`storage.${bucket}`); return; }
    }
    if (files.length < 1000) return;
  }
  fails.push(`storage.${bucket}.resto`);
}

const R2_BUCKET = Deno.env.get("R2_BUCKET") ?? "";
const R2_ENDPOINT = (Deno.env.get("R2_ENDPOINT") ?? "").replace(/\/$/, "");
const R2_KEY = Deno.env.get("R2_ACCESS_KEY_ID") ?? "";
const R2_SECRET = Deno.env.get("R2_SECRET_ACCESS_KEY") ?? "";
const enc = new TextEncoder();
async function sha256Hex(data: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(data));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, enc.encode(data));
}
const uriEncode = (s: string) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
async function r2Fetch(method: string, key: string, query = "", body?: Uint8Array, extra?: Record<string, string>): Promise<Response> {
  const host = new URL(R2_ENDPOINT).host;
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const payloadHash = body
    ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", body))]
      .map((b) => b.toString(16).padStart(2, "0")).join("")
    : await sha256Hex("");
  const headers: Record<string, string> = { host, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate, ...(extra ?? {}) };
  const signedHeaders = Object.keys(headers).sort().join(";");
  const canonicalHeaders = Object.keys(headers).sort().map((h) => `${h}:${headers[h]}\n`).join("");
  const canonicalUri = "/" + R2_BUCKET + (key ? "/" + key.split("/").map(uriEncode).join("/") : "");
  const canonical = [method, canonicalUri, query, canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonical)].join("\n");
  let k = await hmac(enc.encode("AWS4" + R2_SECRET), date);
  k = await hmac(k, "auto"); k = await hmac(k, "s3"); k = await hmac(k, "aws4_request");
  const sig = [...new Uint8Array(await hmac(k, toSign))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return fetch(`${R2_ENDPOINT}${canonicalUri}${query ? "?" + query : ""}`, {
    method,
    body,
    headers: { ...headers, Authorization: `AWS4-HMAC-SHA256 Credential=${R2_KEY}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}` },
  });
}
async function delR2Claves(keys: string[], fails: string[], area: string): Promise<void> {
  for (let i = 0; i < keys.length; i += 1000) {
    const tanda = keys.slice(i, i + 1000);
    const xml = '<?xml version="1.0" encoding="UTF-8"?><Delete><Quiet>true</Quiet>' +
      tanda.map((k) => "<Object><Key>" +
        k.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
        "</Key></Object>").join("") + "</Delete>";
    const bytes = enc.encode(xml);
    const md5 = createHash("md5").update(bytes).digest("base64");
    try {
      const r = await r2Fetch("POST", "", "delete=", bytes,
        { "content-type": "application/xml", "content-md5": md5 });
      const text = await r.text();
      if (!r.ok || text.includes("<Error>")) fails.push(`r2.${area}`);
    } catch {
      fails.push(`r2.${area}`);
    }
  }
}

async function delR2(uid: string, fails: string[], extra: string[] = []): Promise<void> {
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_KEY || !R2_SECRET) {
    fails.push("r2.config");
    return;
  }
  if (extra.length) await delR2Claves(extra, fails, "banners");
  for (const area of ["library", "published", "collab", "venta", "prueba", "foto"]) {
    const prefix = `${area}/${uid}/`;
    let token = "";
    for (let page = 0; page < 20; page++) {
      const q = new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" });
      if (token) q.set("continuation-token", token);
      const query = [...q.entries()].sort().map(([a, b]) => `${uriEncode(a)}=${uriEncode(b)}`).join("&");
      let text = "";
      try {
        const r = await r2Fetch("GET", "", query);
        if (!r.ok) { fails.push(`r2.${area}.list`); break; }
        text = await r.text();
      } catch { fails.push(`r2.${area}.list`); break; }
      const keys = [...text.matchAll(/<Key>([^<]+)<\/Key>/g)]
        .map((m) => m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"))
        .filter((k) => k.startsWith(prefix));
      if (keys.length) await delR2Claves(keys, fails, area);
      const next = text.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/);
      if (!next) break;
      token = next[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    }
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  let uid = user.id;
  let target: unknown;
  try {
    const text = await req.text();
    target = text ? (JSON.parse(text) ?? {}).usuario : undefined;
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (target !== undefined) {
    if (typeof target !== "string" || !/^[0-9a-f-]{36}$/.test(target) || target === user.id) return json({ error: "forbidden" }, 403);
    const { data, error } = await userClient.rpc("puede_cerrar_cuenta", { p_user: target });
    if (error || data !== true) return json({ error: "forbidden" }, 403);
    uid = target;
  }
  const fails: string[] = [];

  const [eventosQ, bannersQ, reqsQ] = await Promise.all([
    admin.from("eventos").select("id").eq("created_by", uid),
    admin.from("banners_video").select("id").eq("created_by", uid),
    admin.from("opinion_requests").select("id").eq("user_id", uid),
  ]);
  if (eventosQ.error) fails.push("eventos.select");
  if (bannersQ.error) fails.push("banners_video.select");
  if (reqsQ.error) fails.push("opinion_requests.select");
  const eventoIds = (eventosQ.data ?? []).map((r) => String(r.id));
  const bannerKeys = (bannersQ.data ?? []).flatMap((r) => [
    `banners/${r.id}.mp4`, `banners/${r.id}.jpg`,
  ]);

  await Promise.all([
    ...["collab", "beats", "audios", "portadas", "eventos"].map((bucket) =>
      delBucket(bucket, uid, fails)),
    ...eventoIds.map((id) => delBucket("eventos", uid, fails, id)),
    delR2(uid, fails, bannerKeys),
  ]);

  const reqIds = (reqsQ.data ?? []).map((r) => r.id);
  if (reqIds.length) {
    const { error } = await admin.from("opinion_notes").delete().in("request_id", reqIds);
    if (error) fails.push("opinion_notes.request_id");
  }

  await grupo([
    ["collab_joins", "user_id"],
    ["beat_uses", "user_id"],
    ["push_subscriptions", "user_id"],
    ["push_sends", "sender"],
    ["push_sends", "recipient"],
    ["collection_items", "song_user"],
    ["collection_items", "coll_owner"],
    ["chain_verses", "user_id"],
    ["challenge_entries", "user_id"],
    ["challenge_trophies", "user_id"],
    ["duel_bars", "user_id"],
    ["duel_votes", "voter"],
    ["follows", "follower"],
    ["follows", "followee"],
    ["reactions", "user_id"],
    ["reactions", "target_user"],
    ["notices", "user_id"],
    ["notices", "from_user"],
    ["opinion_notes", "user_id"],
    ["reports", "reporter"],
    ["feedback", "user_id"],
    ["user_blocks", "blocker"],
    ["user_blocks", "blocked"],
    ["private_collab_miembros", "user_id"],
    ["evento_gestores", "user_id"],
    ["evento_stats_acceso", "user_id"],
  ], uid, fails);
  await Promise.all([
    delLike("img_borrados", "path", `%${uid}%`, fails),
    delLike("private_collab_borrados", "path", `${uid}/%`, fails),
  ]);

  await grupo([
    ["collabs", "user_id"],
    ["beats", "user_id"],
    ["collections", "user_id"],
    ["chains", "user_id"],
    ["word_bars", "user_id"],
    ["entitlements", "user_id"],
    ["opinion_requests", "user_id"],
    ["dosier", "user_id"],
    ["eventos", "created_by"],
    ["banners_video", "created_by"],
    ["challenges", "created_by"],
    ["private_collabs", "owner_id"],
  ], uid, fails);

  const { error: duelErr } = await admin.from("duels").delete()
    .eq("challenger", uid).eq("status", "pending");
  if (duelErr) fails.push("duels.challenger");

  await grupo([
    ["public_songs", "user_id"],
    ["songs", "user_id"],
    ["profiles", "user_id"],
    ["user_data", "user_id"],
    ["dosier_numeros", "user_id"],
    ["r2_uploads", "user_id"],
  ], uid, fails);

  if (fails.length) return json({ ok: false, stage: "data", fails }, 500);

  const { error: authErr } = await admin.auth.admin.deleteUser(uid);
  if (authErr) return json({ ok: false, stage: "auth", fails }, 500);

  return json({ ok: true, fails });
});
