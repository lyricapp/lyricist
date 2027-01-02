(function () {
"use strict";
const raiz = typeof window !== "undefined" ? window : globalThis;
const NOTAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const X = {
  tab: ["Tonalidad", "Key", "调性", "المقام", "Nada dasar", "Tonalité", "Tonalità"],
  tit: ["Tu tonalidad cómoda", "Your comfortable key", "适合你的调性", "مقامك المريح", "Nada dasar nyamamu", "Ta tonalité confortable", "La tua tonalità comoda"],
  sub: ["Solo recomendación: sin karaoke y sin subir tu voz. Mide tu nota grave y tu nota aguda cómodas, o elígelas.", "Recommendation only: no karaoke and your voice is not uploaded. Measure your comfortable low and high notes, or choose them.", "仅供推荐：没有卡拉OK，也不会上传你的声音。测量或选择你舒适的低音和高音。", "توصية فقط: بلا كاريوكي ولا يُرفع صوتك. قِس نغمتك المنخفضة والعالية المريحتين أو اخترهما.", "Hanya rekomendasi: tanpa karaoke dan suaramu tidak diunggah. Ukur atau pilih nada rendah dan tinggi yang nyaman.", "Recommandation seulement : sans karaoké et ta voix n’est pas envoyée. Mesure ou choisis tes notes grave et aiguë confortables.", "Solo raccomandazione: senza karaoke e la tua voce non viene caricata. Misura o scegli le note grave e acuta comode."],
  grave: ["Nota grave cómoda", "Comfortable low note", "舒适低音", "النغمة المنخفضة المريحة", "Nada rendah nyaman", "Note grave confortable", "Nota grave comoda"],
  aguda: ["Nota aguda cómoda", "Comfortable high note", "舒适高音", "النغمة العالية المريحة", "Nada tinggi nyaman", "Note aiguë confortable", "Nota acuta comoda"],
  medir: ["Medir con micrófono", "Measure with microphone", "用麦克风测量", "القياس بالميكروفون", "Ukur dengan mikrofon", "Mesurer au micro", "Misura con il microfono"],
  canta: ["Canta una nota cómoda y sostenla…", "Sing a comfortable note and hold it…", "唱一个舒适的音并保持…", "غنِّ نغمة مريحة وثبّتها…", "Nyanyikan nada nyaman dan tahan…", "Chante une note confortable et tiens-la…", "Canta una nota comoda e tienila…"],
  clave: ["Tonalidad de la canción o beat", "Song or beat key", "歌曲或伴奏调性", "مقام الأغنية أو الإيقاع", "Nada dasar lagu atau beat", "Tonalité de la chanson ou du beat", "Tonalità della canzone o del beat"],
  mayor: ["Mayor", "Major", "大调", "كبير", "Mayor", "Majeur", "Maggiore"],
  menor: ["Menor", "Minor", "小调", "صغير", "Minor", "Mineur", "Minore"],
  canGrave: ["Nota más grave de la canción", "Lowest note in the song", "歌曲最低音", "أدنى نغمة في الأغنية", "Nada terendah lagu", "Note la plus grave de la chanson", "Nota più grave della canzone"],
  canAguda: ["Nota más aguda de la canción", "Highest note in the song", "歌曲最高音", "أعلى نغمة في الأغنية", "Nada tertinggi lagu", "Note la plus aiguë de la chanson", "Nota più acuta della canzone"],
  rec: ["Recomendación", "Recommendation", "推荐", "التوصية", "Rekomendasi", "Recommandation", "Raccomandazione"],
  queda: ["Déjala como está", "Leave it as it is", "保持不变", "اتركها كما هي", "Biarkan seperti itu", "Laisse-la ainsi", "Lasciala così"],
  sube: ["Sube {n} semitono(s)", "Raise it {n} semitone(s)", "升高 {n} 个半音", "ارفعها {n} نصف نغمة", "Naikkan {n} seminada", "Monte de {n} demi-ton(s)", "Alzala di {n} semitono/i"],
  baja: ["Baja {n} semitono(s)", "Lower it {n} semitone(s)", "降低 {n} 个半音", "اخفضها {n} نصف نغمة", "Turunkan {n} seminada", "Descends de {n} demi-ton(s)", "Abbassala di {n} semitono/i"],
  nueva: ["Nueva tonalidad: {k}", "New key: {k}", "新调性：{k}", "المقام الجديد: {k}", "Nada dasar baru: {k}", "Nouvelle tonalité : {k}", "Nuova tonalità: {k}"],
  rango: ["Tu rango cómodo: {a}–{b}", "Your comfortable range: {a}–{b}", "你的舒适音域：{a}–{b}", "نطاقك المريح: {a}–{b}", "Rentang nyamamu: {a}–{b}", "Ta tessiture confortable : {a}–{b}", "La tua estensione comoda: {a}–{b}"],
  ajusta: ["La canción es más ancha que tu rango cómodo: esta es la opción más centrada.", "The song is wider than your comfortable range: this is the most centred option.", "歌曲音域比你的舒适音域宽：这是最居中的选择。", "الأغنية أوسع من نطاقك المريح: هذا الخيار الأكثر توسطًا.", "Lagu lebih lebar dari rentang nyamamu: ini pilihan paling tengah.", "La chanson est plus large que ta tessiture confortable : c’est l’option la plus centrée.", "La canzone è più ampia della tua estensione comoda: è l’opzione più centrata."],
  errMic: ["No se pudo usar el micrófono. Elige las notas a mano.", "The microphone could not be used. Choose the notes manually.", "无法使用麦克风。请手动选择音高。", "تعذر استخدام الميكروفون. اختر النغمات يدويًا.", "Mikrofon tidak dapat digunakan. Pilih nada secara manual.", "Le micro n’a pas pu être utilisé. Choisis les notes à la main.", "Impossibile usare il microfono. Scegli le note a mano."],
  errNota: ["No se detectó una nota estable. Inténtalo otra vez.", "No stable note was detected. Try again.", "未检测到稳定的音高。请重试。", "لم تُكتشف نغمة ثابتة. حاول مجددًا.", "Tidak ada nada stabil terdeteksi. Coba lagi.", "Aucune note stable détectée. Réessaie.", "Nessuna nota stabile rilevata. Riprova."]
};
const tx = (k, q) => {
  let s = X[k][(typeof S !== "undefined" ? S.lang | 0 : 0)] || X[k][0];
  if (q) for (const n in q) s = s.replace("{" + n + "}", q[n]);
  return s;
};
const nombreNota = (m) => NOTAS[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const nombreClave = (raizNota, menor) => NOTAS[((raizNota % 12) + 12) % 12] + (menor ? "m" : "");
function recomienda(vGrave, vAguda, clave, menor, cGrave, cAguda) {
  if (vAguda < vGrave) [vGrave, vAguda] = [vAguda, vGrave];
  if (cAguda < cGrave) [cGrave, cAguda] = [cAguda, cGrave];
  const margen = Math.min(2, Math.floor((vAguda - vGrave) / 6));
  const centroVoz = (vGrave + vAguda) / 2;
  let mejor = null;
  for (let d = -6; d <= 6; d++) {
    const a = cGrave + d, b = cAguda + d;
    const fuera = Math.max(0, vGrave + margen - a) + Math.max(0, b - (vAguda - margen));
    const centro = Math.abs((a + b) / 2 - centroVoz);
    const puntos = fuera * 10 + centro + Math.abs(d) * 0.35;
    if (!mejor || puntos < mejor.puntos) mejor = { d, puntos, fuera };
  }
  return {
    semitonos: mejor.d,
    clave: nombreClave(clave + mejor.d, menor),
    ancha: (cAguda - cGrave) > (vAguda - vGrave - margen * 2),
    rango: [vGrave, vAguda]
  };
}
function tonoHz(datos, sr) {
  let rms = 0;
  for (let i = 0; i < datos.length; i++) rms += datos[i] * datos[i];
  rms = Math.sqrt(rms / datos.length);
  if (rms < 0.012) return 0;
  const minP = Math.max(2, Math.floor(sr / 1000));
  const maxP = Math.min(Math.floor(sr / 65), Math.floor(datos.length / 2));
  const dif = new Float32Array(maxP + 1);
  for (let p = 1; p <= maxP; p++) {
    let suma = 0;
    for (let i = 0; i + p < datos.length; i++) {
      const d = datos[i] - datos[i + p];
      suma += d * d;
    }
    dif[p] = suma;
  }
  const cmnd = new Float32Array(maxP + 1);
  cmnd[0] = 1;
  let acumulado = 0;
  for (let p = 1; p <= maxP; p++) {
    acumulado += dif[p];
    cmnd[p] = acumulado ? dif[p] * p / acumulado : 1;
  }
  let periodo = -1;
  for (let p = minP; p <= maxP; p++) {
    if (cmnd[p] < 0.12) {
      while (p + 1 <= maxP && cmnd[p + 1] < cmnd[p]) p++;
      periodo = p;
      break;
    }
  }
  if (periodo < 0) {
    let mejor = 1;
    for (let p = minP; p <= maxP; p++) if (cmnd[p] < mejor) { mejor = cmnd[p]; periodo = p; }
    if (mejor > 0.2) return 0;
  }
  let ajuste = 0;
  if (periodo > minP && periodo < maxP) {
    const a = cmnd[periodo - 1], b = cmnd[periodo], c = cmnd[periodo + 1];
    const den = a - 2 * b + c;
    if (den) ajuste = 0.5 * (a - c) / den;
  }
  return sr / (periodo + ajuste);
}
const midiHz = (hz) => Math.round(69 + 12 * Math.log2(hz / 440));
let estado = { grave: 48, aguda: 67, clave: 0, menor: false, canGrave: 60, canAguda: 72, midiendo: "" };
try {
  const g = JSON.parse(localStorage.getItem("lyricist-tonalidad") || "null");
  if (g) estado = Object.assign(estado, g);
} catch (e) {}
const guarda = () => {
  try {
    const { grave, aguda, clave, menor, canGrave, canAguda } = estado;
    localStorage.setItem("lyricist-tonalidad", JSON.stringify({ grave, aguda, clave, menor, canGrave, canAguda }));
  } catch (e) {}
};
const opcionesNota = (sel) => {
  let h = "";
  for (let m = 36; m <= 84; m++) h += `<option value="${m}"${m === sel ? " selected" : ""}>${nombreNota(m)}</option>`;
  return h;
};
const opcionesClave = (sel) => NOTAS.map((n, i) =>
  `<option value="${i}"${i === sel ? " selected" : ""}>${n}</option>`).join("");
function tarjeta() {
  const r = recomienda(estado.grave, estado.aguda, estado.clave, estado.menor, estado.canGrave, estado.canAguda);
  const frase = r.semitonos === 0 ? tx("queda") :
    tx(r.semitonos > 0 ? "sube" : "baja", { n: Math.abs(r.semitonos) });
  return `<section class="card toncard" aria-label="${tx("tit")}">
    <h3>${logo()}<span>${tx("tit")}</span></h3><p class="mut">${tx("sub")}</p>
    <div class="tongrid">
      <label>${tx("grave")}<select id="ton-grave">${opcionesNota(estado.grave)}</select></label>
      <label>${tx("aguda")}<select id="ton-aguda">${opcionesNota(estado.aguda)}</select></label>
      <button type="button" class="pill" id="ton-medir-grave" ${estado.midiendo ? "disabled" : ""}>${estado.midiendo === "grave" ? tx("canta") : tx("medir")}</button>
      <button type="button" class="pill" id="ton-medir-aguda" ${estado.midiendo ? "disabled" : ""}>${estado.midiendo === "aguda" ? tx("canta") : tx("medir")}</button>
      <label>${tx("clave")}<span class="tonclave"><select id="ton-clave">${opcionesClave(estado.clave)}</select>
      <select id="ton-modo"><option value="0"${estado.menor ? "" : " selected"}>${tx("mayor")}</option><option value="1"${estado.menor ? " selected" : ""}>${tx("menor")}</option></select></span></label>
      <span></span>
      <label>${tx("canGrave")}<select id="ton-can-grave">${opcionesNota(estado.canGrave)}</select></label>
      <label>${tx("canAguda")}<select id="ton-can-aguda">${opcionesNota(estado.canAguda)}</select></label>
    </div>
    <div class="tonrec" aria-live="polite"><span class="mut">${tx("rec")}</span>
      <strong>${frase}</strong><span>${tx("nueva", { k: r.clave })}</span>
      <span class="mut">${tx("rango", { a: nombreNota(r.rango[0]), b: nombreNota(r.rango[1]) })}</span>
      ${r.ancha ? `<span class="mut">${tx("ajusta")}</span>` : ""}
    </div></section>`;
}
async function mide(cual) {
  if (estado.midiendo) return;
  estado.midiendo = cual;
  if (typeof render === "function") render();
  let stream = null, ctx = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const fuente = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    fuente.connect(an);
    const datos = new Float32Array(an.fftSize);
    const notas = [];
    const fin = Date.now() + 4000;
    while (Date.now() < fin) {
      an.getFloatTimeDomainData(datos);
      const hz = tonoHz(datos, ctx.sampleRate);
      if (hz) {
        const m = midiHz(hz);
        if (m >= 36 && m <= 84) notas.push(m);
      }
      await new Promise((ok) => setTimeout(ok, 90));
    }
    if (notas.length < 5) throw new Error("nota");
    notas.sort((a, b) => a - b);
    estado[cual] = notas[Math.floor(notas.length / 2)];
    guarda();
  } catch (e) {
    if (typeof msgErr === "function") msgErr(tx(e && e.message === "nota" ? "errNota" : "errMic"));
  } finally {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (ctx) ctx.close().catch(() => {});
    estado.midiendo = "";
    if (typeof render === "function") render();
  }
}
function conecta() {
  const une = (id, fn) => {
    const e = document.getElementById(id);
    if (e && !e.dataset.ton) { e.dataset.ton = "1"; e.addEventListener("change", () => { fn(+e.value); guarda(); render(); }); }
  };
  une("ton-grave", (v) => estado.grave = v);
  une("ton-aguda", (v) => estado.aguda = v);
  une("ton-clave", (v) => estado.clave = v);
  une("ton-modo", (v) => estado.menor = !!v);
  une("ton-can-grave", (v) => estado.canGrave = v);
  une("ton-can-aguda", (v) => estado.canAguda = v);
  const bg = document.getElementById("ton-medir-grave");
  if (bg && !bg.dataset.ton) { bg.dataset.ton = "1"; bg.addEventListener("click", () => mide("grave")); }
  const ba = document.getElementById("ton-medir-aguda");
  if (ba && !ba.dataset.ton) { ba.dataset.ton = "1"; ba.addEventListener("click", () => mide("aguda")); }
}
const logo = () => `<svg class="tonlogo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v2.8M20.6 12h-2.8M12 20.6v-2.8M3.4 12h2.8"/><circle cx="9.8" cy="15.2" r="2.1" fill="currentColor" stroke="none"/><path d="M11.9 15.2V8.4c1.7.2 2.9 1.1 3.5 2.7"/></svg>`;
const estadoAT = () => raiz.__AT || (typeof AT !== "undefined" ? AT : null);
raiz.tonTab = () => {
  const a = estadoAT(), on = !!(a && a.tab === "ton");
  return `<button type="button" class="tontab${on ? " on" : ""}" role="tab" aria-selected="${on}" data-a="atttab" data-v="ton">${logo()}<span>${tx("tab")}</span></button>`;
};
raiz.tonCard = () => {
  const a = estadoAT();
  if (!a || a.tab !== "ton") return "";
  setTimeout(conecta, 0);
  try { return tarjeta(); } catch (e) {
    return `<section class="card toncard" aria-label="${tx("tit")}"><h3>${logo()}<span>${tx("tit")}</span></h3><p class="mut">${tx("sub")}</p></section>`;
  }
};
if (typeof document !== "undefined" && !raiz.__tonToque) {
  raiz.__tonToque = true;
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest('[data-a="atttab"][data-v="ton"]');
    if (!b) return;
    const a = estadoAT();
    if (a) a.tab = "ton";
    if (typeof render === "function") render();
  }, true);
}
raiz.tonalidad = { recomienda, nombreNota, nombreClave, tonoHz, midiHz };
if (typeof module !== "undefined" && module.exports) module.exports = raiz.tonalidad;
})();
