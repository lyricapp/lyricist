(() => {
"use strict";
const raiz = typeof window !== "undefined" ? window : globalThis;
if (raiz.RedRuta) return;
const SDK = "https://download.agora.io/sdk/release/AgoraRTC_N-4.20.0.js";
let sdkP = null;
let sesion = null;
const espera = (pr, ms) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error("limite")), ms))]);
function cargaSdk() {
  if (raiz.AgoraRTC) return Promise.resolve(raiz.AgoraRTC);
  if (sdkP) return sdkP;
  sdkP = espera(new Promise((ok, no) => {
    const e = document.createElement("script");
    e.src = SDK;
    e.async = true;
    e.onload = () => raiz.AgoraRTC ? ok(raiz.AgoraRTC) : no(new Error("sdk"));
    e.onerror = () => no(new Error("sdk"));
    document.head.appendChild(e);
  }), 12000).catch((e) => { sdkP = null; throw e; });
  return sdkP;
}
const segRenueva = (seg) => Math.max(30, (seg || 900) - 180);
async function entra(datos, hooks) {
  if (sesion) await sal();
  const AgoraRTC = await cargaSdk();
  try { AgoraRTC.disableLogUpload && AgoraRTC.disableLogUpload(); } catch (e) {}
  try { AgoraRTC.setLogLevel && AgoraRTC.setLogLevel(4); } catch (e) {}
  const s = sesion = {
    datos, hooks, cliente: AgoraRTC.createClient({ mode: "rtc", codec: "vp8" }),
    pista: null, mapa: Object.assign({}, datos.mapa || {}), saliendo: false,
    renovando: null, tm: 0, remotos: new Map(),
  };
  const usuarioDe = (uid) => s.mapa[String(uid)] || "";
  const aplicaRemoto = (u) => {
    const t = u && u.audioTrack;
    if (t) {
      try { t.setVolume(s.hooks.graba() ? 0 : 100); } catch (e) {}
      t.play();
    }
  };
  s.cliente.on("user-published", async (u, tipo) => {
    if (tipo !== "audio" || sesion !== s) return;
    try {
      await s.cliente.subscribe(u, "audio");
      s.remotos.set(String(u.uid), u);
      aplicaRemoto(u);
      s.hooks.remoto(usuarioDe(u.uid), true, u.uid);
    } catch (e) {}
  });
  s.cliente.on("user-unpublished", (u, tipo) => {
    if (tipo === "audio") s.hooks.remoto(usuarioDe(u.uid), false, u.uid);
  });
  s.cliente.on("user-left", (u) => {
    s.remotos.delete(String(u.uid));
    s.hooks.remoto(usuarioDe(u.uid), false, u.uid);
  });
  s.cliente.on("volume-indicator", (vols) => {
    (vols || []).forEach((v) => {
      if (v && v.level > 5) s.hooks.habla(usuarioDe(v.uid), v.level, v.uid);
    });
  });
  s.cliente.on("token-privilege-will-expire", () => { renueva(); });
  s.cliente.on("token-privilege-did-expire", () => {
    if (sesion === s && !s.saliendo) s.hooks.caida("caducada");
  });
  s.cliente.on("connection-state-change", (estado) => {
    if (sesion === s && !s.saliendo && (estado === "DISCONNECTED" || estado === "FAILED")) {
      setTimeout(() => {
        if (sesion === s && !s.saliendo && /DISCONNECTED|FAILED/.test(s.cliente.connectionState || "")) {
          s.hooks.caida("red");
        }
      }, 8000);
    }
  });
  try {
    await espera(s.cliente.join(datos.appId, datos.canal, datos.token, datos.uid), 12000);
    if (sesion !== s) throw new Error("fuera");
    try { s.cliente.enableAudioVolumeIndicator && s.cliente.enableAudioVolumeIndicator(); } catch (e) {}
    if (!datos.lee) await publica(s, s.hooks.micTrack());
    programaRenueva(s);
    return true;
  } catch (e) {
    if (sesion === s) sesion = null;
    try { await s.cliente.leave(); } catch (_) {}
    throw e;
  }
}
async function publica(s, track) {
  if (!track || s.datos.lee) return false;
  const AgoraRTC = raiz.AgoraRTC;
  const pista = AgoraRTC.createCustomAudioTrack({ mediaStreamTrack: track });
  const vieja = s.pista;
  s.pista = pista;
  try { await pista.setEnabled(!s.hooks.mudo() && !s.hooks.graba()); } catch (e) {}
  await s.cliente.publish(pista);
  if (vieja) {
    try { await s.cliente.unpublish(vieja); } catch (e) {}
    try { vieja.close(); } catch (e) {}
  }
  return true;
}
function programaRenueva(s) {
  clearTimeout(s.tm);
  s.tm = setTimeout(() => { renueva(); }, segRenueva(s.datos.seg) * 1000);
}
async function renueva() {
  const s = sesion;
  if (!s || s.saliendo) return;
  if (s.renovando) return s.renovando;
  s.renovando = (async () => {
    try {
      const datos = await s.hooks.renueva();
      if (sesion !== s || s.saliendo) return;
      if (!datos || !datos.token) {
        s.hooks.caida((datos && datos.motivo) || "presupuesto");
        return;
      }
      await s.cliente.renewToken(datos.token);
      if (sesion !== s || s.saliendo) return;
      s.datos = Object.assign({}, s.datos, datos);
      if (datos.mapa) s.mapa = Object.assign({}, s.mapa, datos.mapa);
      s.hooks.renovada(datos);
      programaRenueva(s);
    } catch (e) {
      if (sesion === s && !s.saliendo) {
        clearTimeout(s.tm);
        s.tm = setTimeout(() => { renueva(); }, 30000);
      }
    } finally {
      if (sesion === s) s.renovando = null;
    }
  })();
  return s.renovando;
}
async function sal() {
  const s = sesion;
  if (!s) return;
  sesion = null;
  s.saliendo = true;
  clearTimeout(s.tm);
  if (s.pista) {
    try { await s.cliente.unpublish(s.pista); } catch (e) {}
    try { s.pista.close(); } catch (e) {}
    s.pista = null;
  }
  try { await s.cliente.leave(); } catch (e) {}
}
async function micNuevo(track) {
  const s = sesion;
  if (!s || s.saliendo || s.datos.lee) return false;
  if (!track) {
    if (s.pista) {
      const vieja = s.pista;
      s.pista = null;
      try { await s.cliente.unpublish(vieja); } catch (e) {}
      try { vieja.close(); } catch (e) {}
    }
    return true;
  }
  return publica(s, track);
}
function sincroniza() {
  const s = sesion;
  if (!s) return;
  if (s.pista) {
    try {
      const r = s.pista.setEnabled(!s.hooks.mudo() && !s.hooks.graba());
      if (r && r.catch) r.catch(() => {});
    } catch (e) {}
  }
  s.remotos.forEach((u) => {
    if (u.audioTrack) {
      try { u.audioTrack.setVolume(s.hooks.graba() ? 0 : 100); } catch (e) {}
    }
  });
}
function mapa(m) {
  if (sesion && m) sesion.mapa = Object.assign({}, sesion.mapa, m);
}
raiz.RedRuta = {
  entra, sal, micNuevo, sincroniza, mapa,
  activa: () => !!sesion,
  _prueba: { sdk: SDK, segRenueva },
};
})();
