const b64url = (v: string | Uint8Array) => {
  const s = typeof v === "string" ? v : String.fromCharCode(...v);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const hex = async (texto: string) => {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
};
export const skywayValido = (appId: string, secreto: string) =>
  /^[A-Za-z0-9_-]{8,128}$/.test(appId) && secreto.length >= 16 && secreto.length <= 256;
export const miembroSkyway = async (secreto: string, usuario: string) =>
  "u-" + (await hex(secreto + ":miembro:" + usuario)).slice(0, 32);
export const salaSkyway = async (secreto: string, llamada: string) =>
  "lyr-" + (await hex(secreto + ":sala:" + llamada)).slice(0, 40);
export async function tokenSkyway(opciones: {
  appId: string;
  secreto: string;
  sala: string;
  miembro: string;
  publica: boolean;
  seg: number;
}) {
  const iat = Math.floor(Date.now() / 1000);
  const cabecera = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const cuerpo = b64url(JSON.stringify({
    jti: crypto.randomUUID(),
    iat,
    exp: iat + opciones.seg,
    version: 3,
    scope: {
      appId: opciones.appId,
      turn: { enabled: true },
      analytics: { enabled: false },
      noiseCancelling: { enabled: false },
      stt: { enabled: false },
      rooms: [{
        id: "*",
        name: opciones.sala,
        methods: ["create", "updateMetadata"],
        sfu: { enabled: true, maxSubscribersLimit: 5 },
        member: {
          id: "*",
          name: opciones.miembro,
          methods: opciones.publica ? ["publish", "subscribe"] : ["subscribe"],
        },
      }],
    },
  }));
  const clave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(opciones.secreto),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const firma = new Uint8Array(
    await crypto.subtle.sign("HMAC", clave, new TextEncoder().encode(cabecera + "." + cuerpo)),
  );
  return cabecera + "." + cuerpo + "." + b64url(firma);
}
