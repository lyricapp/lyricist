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

async function r2(metodo: string, clave: string, cuerpo?: ArrayBuffer,
  tipo?: string, crearSolo?: boolean) {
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
  const cab = `host:${host}\n` +
    (crearSolo ? "if-none-match:*\n" : "") +
    `x-amz-content-sha256:${huella}\nx-amz-date:${sello}\n`;
  const firmadas = crearSolo
    ? "host;if-none-match;x-amz-content-sha256;x-amz-date"
    : "host;x-amz-content-sha256;x-amz-date";
  const canon = [metodo, ruta, "", cab, firmadas, huella].join("\n");
  const alcance = `${fecha}/auto/s3/aws4_request`;
  const firmar = ["AWS4-HMAC-SHA256", sello, alcance, await sha(canon)].join("\n");
  let k: ArrayBuffer | string = "AWS4" + secreto;
  for (const p of [fecha, "auto", "s3", "aws4_request"]) k = await hmac(k, p);
  const firma = hex(await hmac(k, firmar));
  return fetch(`https://${host}${ruta}`, {
    method: metodo,
    headers: {
      "Authorization":
        `AWS4-HMAC-SHA256 Credential=${acceso}/${alcance}, SignedHeaders=${firmadas}, Signature=${firma}`,
      "x-amz-content-sha256": huella,
      "x-amz-date": sello,
      ...(crearSolo ? { "If-None-Match": "*" } : {}),
      ...(cuerpo ? { "Content-Type": tipo ?? "audio/mpeg" } : {}),
    },
    body: cuerpo,
    signal: AbortSignal.timeout(55000),
  });
}

const hostBase = () => (Deno.env.get("SONIC_HOST_URL") ?? "").replace(/\/+$/, "");
async function host(ruta: string, init?: RequestInit) {
  const r = await fetch(hostBase() + ruta, {
    ...init,
    headers: {
      "Authorization": `Bearer ${Deno.env.get("SONIC_HOST_KEY")}`,
      ...(init?.headers ?? {}),
    },
    signal: AbortSignal.timeout(55000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("proveedor");
  return d;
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
  const configurado = /^https:\/\//.test(hostBase()) &&
    !!(Deno.env.get("SONIC_HOST_KEY") && Deno.env.get("R2_ACCOUNT_ID") &&
      Deno.env.get("R2_ACCESS_KEY_ID") && Deno.env.get("R2_SECRET_ACCESS_KEY") &&
      Deno.env.get("R2_BUCKET"));

  if (cuerpo.accion === "crear") {
    if (!configurado) return json({ error: "sin_configurar" }, 503);
    if (cuerpo.consentimiento !== true) return json({ error: "consentimiento" }, 400);
    const { data: reserva, error } = await db.rpc("sonic_reservar", {
      p_uid: uid,
      p_clave: String(cuerpo.clave ?? ""),
      p_prompt: String(cuerpo.prompt ?? ""),
      p_segundos: Math.round(Number(cuerpo.segundos) || 0),
      p_consentimiento: true,
      p_version: String(cuerpo.version ?? "").slice(0, 40),
    });
    if (error) return json({ error: "db" }, 502);
    if (!reserva?.ok) return json({ error: reserva?.error ?? "db" }, 400);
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
      const forma = new FormData();
      forma.append("audio", new Blob([datos], { type: origen.content_type }),
        `audio.${ext}`);
      forma.append("prompt", String(cuerpo.prompt ?? "").trim());
      const creado = await host("/jobs", { method: "POST", body: forma });
      job = String(creado.job_id ?? creado.id ?? "");
      if (!job || job.length > 120) throw new Error("proveedor");
      const { data: avance, error: e2 } = await db.rpc("sonic_avanzar", {
        p_trabajo: trabajo, p_estado: "procesando", p_job: job,
      });
      if (e2 || !avance?.ok) throw new Error("db");
      return json({ trabajo, estado: "procesando" });
    } catch (e) {
      await db.rpc("sonic_avanzar", {
        p_trabajo: trabajo, p_estado: "fallo", p_job: job,
        p_error: (e as Error).message.slice(0, 80),
      });
      return json({ trabajo, estado: "fallo" });
    }
  }

  if (cuerpo.accion === "estado") {
    const { data: t } = await db.from("sonic_trabajos")
      .select("id,estado,proveedor_job,resultado_clave")
      .eq("id", String(cuerpo.trabajo ?? "")).eq("user_id", uid).single();
    if (!t) return json({ error: "no" }, 404);
    if (["listo", "fallo", "cancelado"].includes(t.estado)) {
      return json({ trabajo: t.id, estado: t.estado, clave: t.resultado_clave });
    }
    if (!configurado || !t.proveedor_job) {
      return json({ trabajo: t.id, estado: t.estado });
    }
    try {
      const d = await host(`/jobs/${encodeURIComponent(t.proveedor_job)}`);
      const est = String(d.status ?? d.estado ?? "");
      if (est === "failed" || est === "fallo") {
        await db.rpc("sonic_avanzar", {
          p_trabajo: t.id, p_estado: "fallo", p_error: "proveedor",
        });
        return json({ trabajo: t.id, estado: "fallo" });
      }
      if (est !== "success" && est !== "listo" && est !== "done") {
        return json({ trabajo: t.id, estado: "procesando" });
      }
      const enlace = String(d.download_url ?? d.result_url ?? d.url ?? "");
      if (!/^https:\/\//.test(enlace)) throw new Error("resultado");
      const { data: reclamo, error: e0 } = await db.rpc("sonic_avanzar", {
        p_trabajo: t.id, p_estado: "guardando",
      });
      if (e0) return json({ error: "db" }, 502);
      if (!reclamo?.ok) return json({ trabajo: t.id, estado: "guardando" });
      const r = await fetch(enlace, { signal: AbortSignal.timeout(55000) });
      if (!r.ok) throw new Error("resultado");
      const datos = await r.arrayBuffer();
      const tipo = (r.headers.get("Content-Type") ?? "audio/wav")
        .split(";")[0].trim().toLowerCase();
      const tipoOk = tipo === "audio/mpeg" ? "audio/mpeg" : "audio/wav";
      const { data: reserva, error: e1 } = await db.rpc("sonic_reserva_resultado", {
        p_trabajo: t.id, p_uid: uid, p_bytes: datos.byteLength,
        p_content_type: tipoOk,
      });
      if (e1) throw new Error("db");
      if (!reserva?.ok) throw new Error(reserva?.error ?? "db");
      const sube = await r2("PUT", reserva.clave, datos, tipoOk, true);
      if (!sube.ok && sube.status !== 412) {
        await db.rpc("sonic_libera_resultado", { p_trabajo: t.id, p_uid: uid });
        throw new Error("guardar");
      }
      const { data: activa, error: e2 } = await db.rpc("sonic_activa_resultado", {
        p_trabajo: t.id, p_uid: uid,
      });
      if (e2 || !activa?.ok) throw new Error("db");
      return json({ trabajo: t.id, estado: "listo", clave: activa.clave });
    } catch (e) {
      const m = (e as Error).message;
      if (m === "db") return json({ trabajo: t.id, estado: "guardando" });
      if (m !== "guardar") {
        await db.rpc("sonic_libera_resultado", { p_trabajo: t.id, p_uid: uid });
      }
      await db.rpc("sonic_avanzar", {
        p_trabajo: t.id, p_estado: "fallo", p_error: m.slice(0, 80),
      });
      return json({ trabajo: t.id, estado: "fallo" });
    }
  }
  return json({ error: "accion" }, 400);
});
