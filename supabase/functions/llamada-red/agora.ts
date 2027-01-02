const enc = new TextEncoder();
const u16 = (n: number) => new Uint8Array([n & 255, (n >> 8) & 255]);
const u32 = (n: number) => new Uint8Array([n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255]);
const cadena = (s: string) => {
  const b = enc.encode(s);
  return [u16(b.length), b];
};
const une = (partes: Uint8Array[]) => {
  const total = partes.reduce((a, p) => a + p.length, 0);
  const salida = new Uint8Array(total);
  let o = 0;
  for (const p of partes) {
    salida.set(p, o);
    o += p.length;
  }
  return salida;
};
const hmac = async (clave: Uint8Array, datos: Uint8Array) => {
  const k = await crypto.subtle.importKey("raw", clave, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, datos));
};
const comprime = async (datos: Uint8Array) => {
  const flujo = new Blob([datos]).stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(flujo).arrayBuffer());
};
const base64 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s);
};
export const agoraValido = (appId: string, certificado: string) =>
  /^[0-9a-f]{32}$/i.test(appId || "") && /^[0-9a-f]{32}$/i.test(certificado || "");
export const uidAgora = async (usuario: string) => {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("uid:" + usuario)));
  const n = (h[0] | (h[1] << 8) | (h[2] << 16) | (h[3] << 24)) >>> 0;
  return n === 0 ? 1 : n;
};
export const canalAgora = async (certificado: string, llamada: string) => {
  const h = await hmac(enc.encode(certificado), enc.encode("canal:" + llamada));
  return "lyr-" + [...h.subarray(0, 20)].map((b) => b.toString(16).padStart(2, "0")).join("");
};
export async function tokenAgora(opciones: {
  appId: string;
  certificado: string;
  canal: string;
  uid: number;
  publica: boolean;
  seg: number;
  ahora?: number;
  sal?: number;
}) {
  const seg = Math.max(60, Math.min(86400, Math.floor(opciones.seg)));
  const emitido = Math.floor(opciones.ahora ?? Date.now() / 1000);
  const sal = opciones.sal ?? (crypto.getRandomValues(new Uint32Array(1))[0] % 99999999) + 1;
  const privilegios: [number, number][] = opciones.publica ? [[1, seg], [2, seg]] : [[1, seg]];
  const servicio = une([
    u16(1),
    u16(privilegios.length),
    ...privilegios.flatMap(([k, v]) => [u16(k), u32(v)]),
    ...cadena(opciones.canal),
    ...cadena(String(opciones.uid >>> 0)),
  ]);
  const cuerpo = une([
    ...cadena(opciones.appId),
    u32(emitido),
    u32(seg),
    u32(sal),
    u16(1),
    servicio,
  ]);
  let firma = await hmac(u32(emitido), enc.encode(opciones.certificado));
  firma = await hmac(u32(sal), firma);
  const sello = await hmac(firma, cuerpo);
  const contenido = une([u16(sello.length), sello, cuerpo]);
  return "007" + base64(await comprime(contenido));
}
