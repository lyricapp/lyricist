(function () {
"use strict";
const raiz = typeof window !== "undefined" ? window : globalThis;
const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort.wasm.min.js";
const BUNDLE = "https://cdn.jsdelivr.net/npm/@ricky0123/vad-web@0.0.31/dist/bundle.min.js";
const BASE = "https://cdn.jsdelivr.net/npm/@ricky0123/vad-web@0.0.31/dist/";
const WASM = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
const cache = new WeakMap();
let motor = null;
let motorP = null;
let roto = false;
let cola = Promise.resolve();
function cargaScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => res();
    s.onerror = () => rej(new Error("vad"));
    document.head.appendChild(s);
  });
}
function creaMotor() {
  if (motor) return Promise.resolve(motor);
  if (motorP) return motorP;
  if (roto || typeof document === "undefined") return Promise.resolve(null);
  motorP = (async () => { try {
    if (!raiz.ort) await cargaScript(ORT);
    if (!raiz.vad) await cargaScript(BUNDLE);
    motor = await raiz.vad.NonRealTimeVAD.new({
      model: "v5",
      baseAssetPath: BASE,
      onnxWASMBasePath: WASM,
      positiveSpeechThreshold: 0.35,
      negativeSpeechThreshold: 0.2,
      redemptionMs: 400,
      preSpeechPadMs: 120,
      minSpeechMs: 120
    });
    return motor;
  } catch (e) {
    roto = true;
    motor = null;
    return null;
  } finally { motorP = null; } })();
  return motorP;
}
function mono(buf) {
  const n = buf.numberOfChannels || 1;
  if (n === 1) return buf.getChannelData(0);
  const a = buf.getChannelData(0);
  const b = buf.getChannelData(1);
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = (a[i] + b[i]) / 2;
  return out;
}
function limpia(segmentos, dur) {
  const out = [];
  for (const s of segmentos || []) {
    let a = Math.max(0, s[0] - 0.06);
    let z = Math.min(dur, s[1] + 0.12);
    if (!(z > a)) continue;
    const ult = out[out.length - 1];
    if (ult && a <= ult[1] + 0.25) ult[1] = Math.max(ult[1], z);
    else out.push([a, z]);
  }
  return out;
}
async function vadPrepara(buf) {
  if (!buf || !buf.getChannelData) return null;
  if (cache.has(buf)) return cache.get(buf);
  const promesa = cola.then(async () => {
    const m = await creaMotor();
    if (!m) return null;
    try {
      const segmentos = [];
      const trabajo = (async () => {
        for await (const seg of m.run(mono(buf), buf.sampleRate)) {
          segmentos.push([seg.start / 1000, seg.end / 1000]);
        }
      })();
      await Promise.race([
        trabajo,
        new Promise((_, rej) => setTimeout(() => rej(new Error("vad")), 30000))
      ]);
      return limpia(segmentos, buf.duration);
    } catch (e) {
      roto = true;
      motor = null;
      motorP = null;
      return null;
    }
  });
  cola = promesa.catch(() => null);
  cache.set(buf, promesa);
  const r = await promesa;
  cache.set(buf, r);
  return r;
}
function vadRatosSync(buf) {
  const r = buf && cache.get(buf);
  return Array.isArray(r) && r.length ? r : null;
}
async function vadGate(buf) {
  const ratos = await vadPrepara(buf);
  if (!ratos) return null;
  const out = [[0, false]];
  for (const [a, z] of ratos) {
    out.push([a, true]);
    if (z < buf.duration) out.push([z, false]);
  }
  return out;
}
raiz.vadPrepara = vadPrepara;
raiz.vadRatosSync = vadRatosSync;
raiz.vadGate = vadGate;
raiz.__vadPrueba = { limpia };
})();
