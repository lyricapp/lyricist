// Lyricist · Relleno inicial de r2_uploads con lo que ya hay en R2.
// Se ejecuta una sola vez en servidor, después de aplicar
// migracion-seguridad-tipo-cuotas.sql y antes de desplegar la beats-r2
// nueva, para que la cuota de 500 MB cuente también los audios que ya
// existían. No borra ni mueve ningún objeto: solo registra clave,
// dueño (la carpeta) y tamaño. Repetirlo es seguro (actualiza tamaños).
//
// Uso:
//   node supabase/rellenar-r2-uploads.mjs            (solo informa)
//   node supabase/rellenar-r2-uploads.mjs --aplicar  (escribe las filas)
//
// Variables de entorno necesarias (no se imprimen nunca):
//   R2_BUCKET, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { createHash, createHmac } from "node:crypto";

const aplicar = process.argv.includes("--aplicar");
const R2_BUCKET = process.env.R2_BUCKET ?? "";
const R2_ENDPOINT = (process.env.R2_ENDPOINT ?? "").replace(/\/$/, "");
const R2_KEY = process.env.R2_ACCESS_KEY_ID ?? "";
const R2_SECRET = process.env.R2_SECRET_ACCESS_KEY ?? "";
const SUPABASE_URL = (process.env.SUPABASE_URL ?? "").replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

const faltan = [
  ["R2_BUCKET", R2_BUCKET], ["R2_ENDPOINT", R2_ENDPOINT],
  ["R2_ACCESS_KEY_ID", R2_KEY], ["R2_SECRET_ACCESS_KEY", R2_SECRET],
  ["SUPABASE_URL", SUPABASE_URL], ["SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY],
].filter(([, v]) => !v).map(([k]) => k);
if (faltan.length) {
  console.error(`Faltan variables de entorno: ${faltan.join(", ")}`);
  process.exit(1);
}

const sha256Hex = (data) => createHash("sha256").update(data).digest("hex");
const hmac = (key, data) => createHmac("sha256", key).update(data).digest();
const uriEncode = (s) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
const xmlDecode = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, "&");

// Listado firmado de un prefijo del contenedor, paginado hasta el final.
async function listR2(prefix) {
  const out = [];
  let token = "";
  for (let page = 0; page < 1000; page++) {
    const q = new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" });
    if (token) q.set("continuation-token", token);
    const query = [...q.entries()].sort()
      .map(([k, v]) => `${uriEncode(k)}=${uriEncode(v)}`).join("&");
    const host = new URL(R2_ENDPOINT).host;
    const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
    const date = amzDate.slice(0, 8);
    const scope = `${date}/auto/s3/aws4_request`;
    const payloadHash = sha256Hex("");
    const headers = {
      host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    };
    const signedHeaders = Object.keys(headers).sort().join(";");
    const canonicalHeaders = Object.keys(headers).sort()
      .map((h) => `${h}:${headers[h]}\n`).join("");
    const canonical = ["GET", "/" + R2_BUCKET, query, canonicalHeaders,
      signedHeaders, payloadHash].join("\n");
    const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256Hex(canonical)].join("\n");
    let k = hmac("AWS4" + R2_SECRET, date);
    k = hmac(k, "auto"); k = hmac(k, "s3"); k = hmac(k, "aws4_request");
    const sig = createHmac("sha256", k).update(toSign).digest("hex");
    const r = await fetch(`${R2_ENDPOINT}/${R2_BUCKET}?${query}`, {
      headers: {
        ...headers,
        Authorization: `AWS4-HMAC-SHA256 Credential=${R2_KEY}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}`,
      },
    });
    if (!r.ok) throw new Error(`R2 respondió ${r.status} listando ${prefix}`);
    const text = await r.text();
    for (const block of text.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const key = block[1].match(/<Key>([^<]+)<\/Key>/);
      const size = block[1].match(/<Size>(\d+)<\/Size>/);
      if (key) out.push({ key: xmlDecode(key[1]), bytes: size ? Number(size[1]) : 0 });
    }
    const next = text.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/);
    if (!next) return out;
    token = xmlDecode(next[1]);
  }
  throw new Error(`Listado de ${prefix} demasiado largo`);
}

async function upsertRows(rows) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/r2_uploads?on_conflict=key`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!r.ok) throw new Error(`Supabase respondió ${r.status} al guardar filas`);
}

const KEY_RE = /^(library|published|collab)\/([0-9a-f-]{36})\/[A-Za-z0-9][A-Za-z0-9._-]{0,180}$/;
const rows = [];
let omitidos = 0;
let totalBytes = 0;
for (const area of ["library", "published", "collab"]) {
  const objects = await listR2(`${area}/`);
  for (const obj of objects) {
    const m = obj.key.match(KEY_RE);
    if (!m || obj.bytes <= 0) {
      omitidos++;
      continue;
    }
    rows.push({ key: obj.key, user_id: m[2], bytes: obj.bytes });
    totalBytes += obj.bytes;
  }
  console.log(`${area}: ${objects.length} objetos`);
}
console.log(`Filas a registrar: ${rows.length} (${totalBytes} bytes). Omitidos: ${omitidos}.`);

if (!aplicar) {
  console.log("Sin --aplicar no se ha escrito nada.");
  process.exit(0);
}

// Por lotes; si un lote falla (p. ej. carpeta de una cuenta ya borrada,
// que la clave foránea rechaza), se reintenta fila a fila y se cuentan
// las rechazadas sin detener el resto.
let guardadas = 0;
let rechazadas = 0;
for (let i = 0; i < rows.length; i += 500) {
  const batch = rows.slice(i, i + 500);
  try {
    await upsertRows(batch);
    guardadas += batch.length;
  } catch {
    for (const row of batch) {
      try {
        await upsertRows([row]);
        guardadas++;
      } catch {
        rechazadas++;
      }
    }
  }
}
console.log(`Guardadas: ${guardadas}. Rechazadas: ${rechazadas}.`);
if (rechazadas) process.exit(2);
