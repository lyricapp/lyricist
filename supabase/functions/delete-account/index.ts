
import { createClient } from "npm:@supabase/supabase-js@2";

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

async function delBucket(bucket: string, uid: string, fails: string[]): Promise<void> {
  for (let vuelta = 0; vuelta < 100; vuelta++) {
    const { data: files, error: listErr } = await admin.storage
      .from(bucket)
      .list(uid, { limit: 1000 });
    if (listErr) { fails.push(`storage.${bucket}.list`); return; }
    const paths = (files ?? []).map((f) => `${uid}/${f.name}`);
    if (!paths.length) return;
    const { error } = await admin.storage.from(bucket).remove(paths);
    if (error) { fails.push(`storage.${bucket}`); return; }
    if (paths.length < 1000) return;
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
async function r2Fetch(method: string, key: string, query = ""): Promise<Response> {
  const host = new URL(R2_ENDPOINT).host;
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const payloadHash = await sha256Hex("");
  const headers: Record<string, string> = { host, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate };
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
    headers: { ...headers, Authorization: `AWS4-HMAC-SHA256 Credential=${R2_KEY}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}` },
  });
}
async function delR2(uid: string, fails: string[]): Promise<void> {
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_KEY || !R2_SECRET) {
    fails.push("r2.config");
    return;
  }
  for (const area of ["library", "published", "collab", "venta", "prueba"]) {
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
      for (const key of keys) {
        try {
          const r = await r2Fetch("DELETE", key);
          if (!r.ok && r.status !== 404) fails.push(`r2.${area}`);
        } catch { fails.push(`r2.${area}`); }
      }
      const next = text.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/);
      if (!next) break;
      token = next[1];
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

  for (const bucket of ["collab", "beats", "audios", "portadas"]) {
    await delBucket(bucket, uid, fails);
  }
  await delR2(uid, fails);

  const { data: reqs } = await admin.from("opinion_requests").select("id").eq("user_id", uid);
  const reqIds = (reqs ?? []).map((r) => r.id);
  if (reqIds.length) {
    const { error } = await admin.from("opinion_notes").delete().in("request_id", reqIds);
    if (error) fails.push("opinion_notes.request_id");
  }

  await del("collab_joins", "user_id", uid, fails);
  await del("collabs", "user_id", uid, fails);
  await del("beats", "user_id", uid, fails);
  await del("beat_uses", "user_id", uid, fails);
  await del("push_subscriptions", "user_id", uid, fails);
  await del("push_sends", "sender", uid, fails);
  await del("push_sends", "recipient", uid, fails);
  await del("public_songs", "user_id", uid, fails);
  await del("collection_items", "song_user", uid, fails);
  await del("collection_items", "coll_owner", uid, fails);
  await del("collections", "user_id", uid, fails);
  await del("chains", "user_id", uid, fails);
  await del("chain_verses", "user_id", uid, fails);
  await del("challenge_entries", "user_id", uid, fails);
  await del("challenge_trophies", "user_id", uid, fails);
  await del("word_bars", "user_id", uid, fails);
  await del("duel_bars", "user_id", uid, fails);
  await del("duel_votes", "voter", uid, fails);
  await del("follows", "follower", uid, fails);
  await del("follows", "followee", uid, fails);
  await del("reactions", "user_id", uid, fails);
  await del("reactions", "target_user", uid, fails);
  await del("notices", "user_id", uid, fails);
  await del("notices", "from_user", uid, fails);
  await del("opinion_notes", "user_id", uid, fails);
  await del("opinion_requests", "user_id", uid, fails);
  await del("reports", "reporter", uid, fails);
  await del("feedback", "user_id", uid, fails);
  await del("songs", "user_id", uid, fails);
  await del("entitlements", "user_id", uid, fails);
  await del("profiles", "user_id", uid, fails);
  await del("user_data", "user_id", uid, fails);

  const { error: duelErr } = await admin.from("duels").delete()
    .eq("challenger", uid).eq("status", "pending");
  if (duelErr) fails.push("duels.challenger");

  if (fails.length) return json({ ok: false, stage: "data", fails }, 500);

  const { error: authErr } = await admin.auth.admin.deleteUser(uid);
  if (authErr) return json({ ok: false, stage: "auth", fails }, 500);

  return json({ ok: true, fails });
});
