import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const ORIGENES = new Set([
  "https://lyricist.es",
  "https://www.lyricist.es",
  "https://lyricist-go74.vercel.app",
  "https://lyricapp.github.io",
]);
const cors = (req: Request) => {
  const o = req.headers.get("Origin") ?? "";
  const ok = ORIGENES.has(o) ||
    /^https:\/\/lyricist-go74-git-[a-z0-9-]+\.vercel\.app$/.test(o);
  return {
    "Access-Control-Allow-Origin": ok ? o : "https://lyricist.es",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};
const GAUDIO = "https://restapi.gaudiolab.io/developers/api";
const PARTES = ["vocal", "drum", "bass", "electric_guitar", "acoustic_piano"];
const EXT: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
};
const hex = (b: ArrayBuffer) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (d: string | ArrayBuffer) =>
  hex(await crypto.subtle.digest("SHA-256",
    typeof d === "string" ? new TextEncoder().encode(d) : d));
const hmac = async (k: ArrayBuffer | string, d: string) => {
  const key = await crypto.subtle.importKey("raw",
    typeof k === "string" ? new TextEncoder().encode(k) : k,
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", key, new TextEncoder().encode(d));
};

async function r2(metodo: string, clave: string, cuerpo?: ArrayBuffer) {
  const cuenta = Deno.env.get("R2_ACCOUNT_ID")!;
  const acceso = Deno.env.get("R2_ACCESS_KEY_ID")!;
  const secreto = Deno.env.get("R2_SECRET_ACCESS_KEY")!;
  const cubo = Deno.env.get("R2_BUCKET")!;
  const host = `${cuenta}.r2.cloudflarestorage.com`;
  const ruta = `/${cubo}/${clave.split("/").map(encodeURIComponent).join("/")}`;
  const ahora = new Date();
  const fecha = ahora.toISOString().replace(/[-:]/g, "").slice(0, 8);
  const sello = ahora.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const huella = await sha(cuerpo ?? new ArrayBuffer(0));
  const cab = `host:${host}\nx-amz-content-sha256:${huella}\nx-amz-date:${sello}\n`;
  const canon = [metodo, ruta, "", cab,
    "host;x-amz-content-sha256;x-amz-date", huella].join("\n");
  const alcance = `${fecha}/auto/s3/aws4_request`;
  const firmar = ["AWS4-HMAC-SHA256", sello, alcance, await sha(canon)].join("\n");
  let k: ArrayBuffer | string = "AWS4" + secreto;
  for (const p of [fecha, "auto", "s3", "aws4_request"]) k = await hmac(k, p);
  const firma = hex(await hmac(k, firmar));
  return fetch(`https://${host}${ruta}`, {
    method: metodo,
    headers: {
      "Authorization":
        `AWS4-HMAC-SHA256 Credential=${acceso}/${alcance}, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=${firma}`,
      "x-amz-content-sha256": huella,
      "x-amz-date": sello,
      ...(cuerpo ? { "Content-Type": "audio/mpeg" } : {}),
    },
    body: cuerpo,
    signal: AbortSignal.timeout(55000),
  });
}

async function gaudio(ruta: string, metodo: string, cuerpo?: unknown) {
  const r = await fetch(GAUDIO + ruta, {
    method: metodo,
    headers: {
      "x-ga-apikey": Deno.env.get("GAUDIO_API_KEY")!,
      "Content-Type": "application/json",
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.resultCode !== 1000) throw new Error("proveedor");
  return d.resultData;
}

Deno.serve(async (req) => {
  const CORS = cors(req);
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), {
      status,
      headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const usuario = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: sesion } = await usuario.auth.getUser();
  const uid = sesion?.user?.id;
  if (!uid) return json({ error: "sesion" }, 401);
  const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const cuerpo = await req.json().catch(() => ({}));
  const configurado = !!(Deno.env.get("GAUDIO_API_KEY") &&
    Deno.env.get("R2_ACCOUNT_ID") && Deno.env.get("R2_ACCESS_KEY_ID") &&
    Deno.env.get("R2_SECRET_ACCESS_KEY") && Deno.env.get("R2_BUCKET"));

  if (cuerpo.accion === "crear") {
    if (!configurado) return json({ error: "sin_configurar" }, 503);
    if (cuerpo.consentimiento !== true) return json({ error: "consentimiento" }, 400);
    const partes = Array.isArray(cuerpo.partes)
      ? cuerpo.partes.filter((p: string) => PARTES.includes(p)) : [];
    const { data: reserva, error } = await db.rpc("separa_reservar", {
      p_uid: uid,
      p_clave: String(cuerpo.clave ?? ""),
      p_partes: partes,
      p_segundos: Math.round(Number(cuerpo.segundos) || 0),
      p_consentimiento: true,
      p_version: String(cuerpo.version ?? "").slice(0, 40),
    });
    if (error || !reserva?.ok) return json({ error: reserva?.error ?? "db" }, 400);
    const trabajo = reserva.trabajo;
    let job: string | null = null;
    try {
      const { data: origen } = await db.from("r2_uploads")
        .select("key,bytes,content_type").eq("key", cuerpo.clave)
        .eq("user_id", uid).eq("estado", "activa").single();
      if (!origen || origen.bytes > 52428800) throw new Error("origen");
      const baja = await r2("GET", origen.key);
      if (!baja.ok) throw new Error("origen");
      const datos = await baja.arrayBuffer();
      if (datos.byteLength !== origen.bytes) throw new Error("origen");
      const ext = EXT[origen.content_type] ?? "mp3";
      const subida = await gaudio("/v1/files/upload-multipart/create", "POST", {
        fileName: `audio.${ext}`,
        fileSize: datos.byteLength,
      });
      const urls: string[] = subida.preSignedUrl;
      const trozo = Number(subida.chunkSize);
      const trozos = [];
      for (let i = 0; i < urls.length; i++) {
        const parte = datos.slice(i * trozo, (i + 1) * trozo);
        const r = await fetch(urls[i], {
          method: "PUT",
          body: parte,
          signal: AbortSignal.timeout(55000),
        });
        if (!r.ok) throw new Error("subida");
        trozos.push({
          awsETag: (r.headers.get("ETag") ?? "").replaceAll('"', ""),
          partNumber: i + 1,
        });
      }
      await gaudio("/v1/files/upload-multipart/complete", "POST", {
        uploadId: subida.uploadId,
        parts: trozos,
      });
      const creado = await gaudio("/v1/gsep_music_hq_v1/jobs", "POST", {
        audioUploadId: subida.uploadId,
        type: partes.join(","),
      });
      job = creado.jobId;
      await db.rpc("separa_avanzar", {
        p_trabajo: trabajo,
        p_estado: "procesando",
        p_job: job,
        p_upload: subida.uploadId,
      });
      return json({ trabajo, estado: "procesando" });
    } catch (e) {
      await db.rpc("separa_avanzar", {
        p_trabajo: trabajo,
        p_estado: "fallo",
        p_job: job,
        p_error: (e as Error).message.slice(0, 80),
      });
      return json({ trabajo, estado: "fallo" });
    }
  }

  if (cuerpo.accion === "estado") {
    const { data: t } = await db.from("separa_trabajos")
      .select("*").eq("id", String(cuerpo.trabajo ?? ""))
      .eq("user_id", uid).single();
    if (!t) return json({ error: "no" }, 404);
    if (["listo", "fallo", "cancelado"].includes(t.estado)) {
      return json({ trabajo: t.id, estado: t.estado, resultados: t.resultados });
    }
    if (!configurado || !t.proveedor_job) {
      return json({ trabajo: t.id, estado: t.estado });
    }
    try {
      const d = await gaudio(`/v1/gsep_music_hq_v1/jobs/${t.proveedor_job}`, "GET");
      if (d.status === "failed") {
        await db.rpc("separa_avanzar", {
          p_trabajo: t.id, p_estado: "fallo", p_error: "proveedor",
        });
        return json({ trabajo: t.id, estado: "fallo" });
      }
      if (d.status !== "success") {
        return json({ trabajo: t.id, estado: "procesando" });
      }
      const { data: reclamo } = await db.rpc("separa_avanzar", {
        p_trabajo: t.id, p_estado: "guardando",
      });
      if (!reclamo?.ok) return json({ trabajo: t.id, estado: "guardando" });
      const enlaces = d.downloadUrl ?? {};
      const nombres = [...t.partes, ...(enlaces.others ? ["others"] : [])];
      const bajados: { parte: string; datos: ArrayBuffer }[] = [];
      for (const parte of nombres) {
        const enlace = enlaces[parte]?.mp3;
        if (!enlace || !/^https:\/\//.test(enlace)) throw new Error("resultado");
        const r = await fetch(enlace, { signal: AbortSignal.timeout(55000) });
        if (!r.ok) throw new Error("resultado");
        bajados.push({ parte, datos: await r.arrayBuffer() });
      }
      const total = bajados.reduce((s, x) => s + x.datos.byteLength, 0);
      const { data: uso } = await db.rpc("uso_almacen", { p_uid: uid });
      const { data: tope } = await db.rpc("tope_almacen", { p_uid: uid });
      if (typeof uso === "number" && typeof tope === "number" &&
          uso + total > tope) throw new Error("quota");
      const resultados = [];
      for (const x of bajados) {
        const clave = `library/${uid}/sep-${t.id}-${x.parte}.mp3`;
        const sube = await r2("PUT", clave, x.datos);
        if (!sube.ok) throw new Error("guardar");
        const { error } = await db.from("r2_uploads").upsert({
          key: clave,
          user_id: uid,
          bytes: x.datos.byteLength,
          estado: "activa",
          logica: `sep-${t.id}-${x.parte}`,
          tipo: "biblioteca",
          rol: "principal",
          content_type: "audio/mpeg",
        }, { onConflict: "key" });
        if (error) throw new Error("guardar");
        resultados.push({ parte: x.parte, clave, bytes: x.datos.byteLength });
      }
      await db.rpc("separa_avanzar", {
        p_trabajo: t.id, p_estado: "listo", p_resultados: resultados,
      });
      return json({ trabajo: t.id, estado: "listo", resultados });
    } catch (e) {
      await db.rpc("separa_avanzar", {
        p_trabajo: t.id,
        p_estado: "fallo",
        p_error: (e as Error).message.slice(0, 80),
      });
      return json({ trabajo: t.id, estado: "fallo" });
    }
  }
  return json({ error: "accion" }, 400);
});
