(() => {
"use strict";
const raiz = typeof window !== "undefined" ? window : globalThis;
if (raiz.RedRuta) return;
const SDK = "https://download.agora.io/sdk/release/AgoraRTC_N-4.20.0.js";
const SDK_SKYWAY = "https://cdn.jsdelivr.net/npm/@skyway-sdk/room@2.5.2/dist/skyway_room-latest.js";
let sdkP = null;
let sdkSkywayP = null;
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

function cargaSkyway() {
  if (raiz.skyway_room) return Promise.resolve(raiz.skyway_room);
  if (sdkSkywayP) return sdkSkywayP;
  sdkSkywayP = espera(new Promise((ok, no) => {
    const e = document.createElement("script");
    e.src = SDK_SKYWAY;
    e.async = true;
    e.onload = () => raiz.skyway_room ? ok(raiz.skyway_room) : no(new Error("sdk"));
    e.onerror = () => no(new Error("sdk"));
    document.head.appendChild(e);
  }), 12000).catch((e) => { sdkSkywayP = null; throw e; });
  return sdkSkywayP;
}
async function entraSkyway(datos, hooks) {
  const SDKW = await cargaSkyway();
  const s = sesion = {
    datos, hooks, proveedor: "skyway", mapa: Object.assign({}, datos.mapa || {}),
    saliendo: false, renovando: null, tm: 0, remotos: new Map(), subs: new Map(),
    contexto: null, sala: null, yo: null, local: null, publicacion: null,
  };
  const usuarioDe = (nombre) => s.mapa[String(nombre)] || "";
  const suscribe = async (pub) => {
    if (!pub || sesion !== s || pub.contentType !== "audio" || s.subs.has(pub.id)) return;
    if (s.yo && pub.publisher && pub.publisher.id === s.yo.id) return;
    s.subs.set(pub.id, null);
    try {
      const r = await s.yo.subscribe(pub.id);
      if (sesion !== s) return;
      const el = document.createElement("audio");
      el.autoplay = true; el.setAttribute("playsinline", ""); el.className = "llau";
      el.setAttribute("aria-hidden", "true"); el.muted = !!s.hooks.graba();
      document.body.appendChild(el);
      r.stream.attach(el);
      el.play().catch(() => {});
      const nombre = pub.publisher && pub.publisher.name;
      s.subs.set(pub.id, { sub: r.subscription, el, nombre });
      s.remotos.set(String(nombre), { el, stream: r.stream });
      s.hooks.remoto(usuarioDe(nombre), true, nombre);
    } catch (e) { s.subs.delete(pub.id); }
  };
  try {
    s.contexto = await espera(SDKW.SkyWayContext.Create(datos.token), 12000);
    if (sesion !== s) throw new Error("fuera");
    s.contexto.onTokenUpdateReminder.add(() => { renueva(); });
    s.contexto.onTokenExpired.add(() => {
      if (sesion === s && !s.saliendo) s.hooks.caida("caducada");
    });
    s.contexto.onFatalError.add(() => {
      if (sesion === s && !s.saliendo) setTimeout(() => {
        if (sesion === s && !s.saliendo) s.hooks.caida("red");
      }, 8000);
    });
    s.sala = await espera(SDKW.SkyWayRoom.FindOrCreate(s.contexto, { type: "sfu", name: datos.sala }), 12000);
    if (sesion !== s) throw new Error("fuera");
    s.yo = await espera(s.sala.join({ name: datos.miembro }), 12000);
    if (sesion !== s) throw new Error("fuera");
    s.sala.onStreamPublished.add((e) => suscribe(e.publication));
    s.sala.onStreamUnpublished.add((e) => {
      const q = s.subs.get(e.publication.id);
      if (q) {
        q.el.pause(); q.el.remove(); s.subs.delete(e.publication.id);
        s.remotos.delete(String(q.nombre));
        s.hooks.remoto(usuarioDe(q.nombre), false, q.nombre);
      }
    });
    s.sala.onMemberLeft.add((e) => {
      const nombre = e.member && e.member.name;
      if (nombre) s.hooks.remoto(usuarioDe(nombre), false, nombre);
    });
    (s.sala.publications || []).forEach(suscribe);
    if (!datos.lee) await publicaSkyway(s, s.hooks.micTrack());
    programaRenueva(s);
    return true;
  } catch (e) {
    if (sesion === s) sesion = null;
    await cierraSkyway(s).catch(() => {});
    throw e;
  }
}
async function publicaSkyway(s, track) {
  if (!track || s.datos.lee || !s.yo) return false;
  const SDKW = raiz.skyway_room;
  const local = new SDKW.LocalAudioStream(track.clone(), { stopTrackWhenDisabled: false });
  const pub = await s.yo.publish(local, {
    maxSubscribers: 5,
    isEnabled: !s.hooks.mudo() && !s.hooks.graba(),
  });
  const viejaPub = s.publicacion, viejoLocal = s.local;
  s.local = local; s.publicacion = pub;
  if (viejaPub) {
    try { await s.yo.unpublish(viejaPub.id); } catch (e) {}
    try { viejoLocal && viejoLocal.release(); } catch (e) {}
  }
  return true;
}
async function cierraSkyway(s) {
  s.saliendo = true;
  clearTimeout(s.tm);
  s.subs.forEach((q) => { if (q) { q.el.pause(); q.el.remove(); } });
  s.subs.clear(); s.remotos.clear();
  if (s.yo && s.publicacion) {
    try { await s.yo.unpublish(s.publicacion.id); } catch (e) {}
    s.publicacion = null;
  }
  if (s.local) { try { s.local.release(); } catch (e) {} s.local = null; }
  if (s.yo) { try { await s.yo.leave(); } catch (e) {} s.yo = null; }
  if (s.sala) { try { await s.sala.dispose(); } catch (e) {} s.sala = null; }
  if (s.contexto) { try { s.contexto.dispose(); } catch (e) {} s.contexto = null; }
}
const segRenueva = (seg) => Math.max(30, (seg || 900) - 180);
async function entra(datos, hooks) {
  if (sesion) await sal();
  if (datos && datos.proveedor === "skyway") return entraSkyway(datos, hooks);
  const AgoraRTC = await cargaSdk();
  try { AgoraRTC.disableLogUpload && AgoraRTC.disableLogUpload(); } catch (e) {}
  try { AgoraRTC.setLogLevel && AgoraRTC.setLogLevel(4); } catch (e) {}
  const s = sesion = {
    datos, hooks, proveedor: "agora", cliente: AgoraRTC.createClient({ mode: "rtc", codec: "vp8" }),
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
      if (s.proveedor === "skyway") await s.contexto.updateAuthToken(datos.token);
      else await s.cliente.renewToken(datos.token);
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
  if (s.proveedor === "skyway") return cierraSkyway(s);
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
  if (s.proveedor === "skyway") {
    if (!track) {
      if (s.yo && s.publicacion) {
        try { await s.yo.unpublish(s.publicacion.id); } catch (e) {}
        s.publicacion = null;
      }
      if (s.local) { try { s.local.release(); } catch (e) {} s.local = null; }
      return true;
    }
    return publicaSkyway(s, track);
  }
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
  if (s.proveedor === "skyway") {
    if (s.publicacion) {
      const p = (!s.hooks.mudo() && !s.hooks.graba()) ? s.publicacion.enable() : s.publicacion.disable();
      if (p && p.catch) p.catch(() => {});
    }
    s.remotos.forEach((q) => { if (q.el) q.el.muted = !!s.hooks.graba(); });
    return;
  }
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
  _prueba: { sdk: SDK, sdkSkyway: SDK_SKYWAY, segRenueva },
};
})();
