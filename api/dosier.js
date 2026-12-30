const SB = "https://rzlyaklxfxfuwuocfemr.supabase.co", KEY = "sb_publishable_acmN9ncqKat1bEBT7CGMzg_Drq7jVkr", WEB = "https://lyricist.es/";
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const uno = v => String(Array.isArray(v) ? v[0] : v || "");
const LG = ["es", "en", "zh", "ar", "id", "fr", "it"];
const T = {
  dos: ["Dosier de artista", "Artist press kit", "艺人资料", "الملف الصحفي للفنان", "Press kit artis", "Dossier de presse", "Press kit dell’artista"],
  can: ["Canciones", "Songs", "歌曲", "الأغاني", "Lagu", "Chansons", "Canzoni"],
  con: ["Contacto", "Contact", "联系方式", "التواصل", "Kontak", "Contact", "Contatti"],
  lla: ["Llamar", "Call", "拨打电话", "اتصل", "Telepon", "Appeler", "Chiama"],
  pdf: ["Guardar en PDF", "Save as PDF", "保存为 PDF", "حفظ بصيغة PDF", "Simpan sebagai PDF", "Enregistrer en PDF", "Salva in PDF"],
  num: ["Número de artista", "Artist number", "艺人编号", "رقم الفنان", "Nomor artis", "Numéro d’artiste", "Numero d’artista"],
  por: ["Dosier emitido por Lyricist", "Press kit issued by Lyricist", "本资料由 Lyricist 出具", "ملف صادر عن Lyricist", "Press kit diterbitkan oleh Lyricist", "Dossier émis par Lyricist", "Press kit emesso da Lyricist"],
  sin: ["Sin título", "Untitled", "无标题", "بلا عنوان", "Tanpa judul", "Sans titre", "Senza titolo"],
  no: ["Este dosier no está disponible", "This press kit isn’t available", "此资料暂不可用", "هذا الملف غير متاح", "Press kit ini tidak tersedia", "Ce dossier n’est pas disponible", "Questo press kit non è disponibile"],
  ir: ["Ir a Lyricist", "Go to Lyricist", "前往 Lyricist", "الذهاب إلى Lyricist", "Ke Lyricist", "Aller sur Lyricist", "Vai a Lyricist"],
  mal: ["No se ha podido cargar. Inténtalo de nuevo en un momento.", "Couldn’t load it. Try again in a moment.", "无法加载，请稍后再试。", "تعذّر التحميل. حاول بعد قليل.", "Gagal memuat. Coba lagi sebentar.", "Chargement impossible. Réessayez dans un instant.", "Non è stato possibile caricarlo. Riprova tra poco."]
};
const qr = txt => {
  const n = 25, M = Array.from({ length: n }, () => Array(n).fill(null)), AB = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:", bits = [], mete = (v, l) => { for (let i = l - 1; i >= 0; i--) bits.push(v >> i & 1); };
  mete(2, 4); mete(txt.length, 9);
  for (let i = 0; i < txt.length; i += 2) { const a = AB.indexOf(txt[i]); i + 1 < txt.length ? mete(a * 45 + AB.indexOf(txt[i + 1]), 11) : mete(a, 6); }
  for (let i = 0; i < 4 && bits.length < 176; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let i = 0; D.length < 22; i++) D.push(i % 2 ? 17 : 236);
  const X = [], L = []; for (let i = 0, v = 1; i < 255; i++) { X[i] = v; L[v] = i; v <<= 1; if (v > 255) v ^= 285; }
  const mul = (a, b) => a && b ? X[(L[a] + L[b]) % 255] : 0;
  let G = [1]; for (let i = 0; i < 22; i++) { const N = Array(G.length + 1).fill(0); G.forEach((g, q) => { N[q] ^= g; N[q + 1] ^= mul(g, X[i]); }); G = N; }
  const R = D.concat(Array(22).fill(0)); for (let i = 0; i < 22; i++) { const f = R[i]; if (f) G.forEach((g, q) => { R[i + q] ^= mul(g, f); }); }
  const flujo = []; D.concat(R.slice(22)).forEach(b => { for (let i = 7; i >= 0; i--) flujo.push(b >> i & 1); });
  const ojo = (y, x) => { for (let a = -1; a < 8; a++) for (let b = -1; b < 8; b++) if (M[y + a] && y + a >= 0 && x + b >= 0 && x + b < n) M[y + a][x + b] = +(a >= 0 && a < 7 && b >= 0 && b < 7 && (a % 6 === 0 || b % 6 === 0 || a > 1 && a < 5 && b > 1 && b < 5)); };
  ojo(0, 0); ojo(0, 18); ojo(18, 0);
  for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) M[18 + a][18 + b] = +(Math.max(Math.abs(a), Math.abs(b)) !== 1);
  for (let i = 8; i < 17; i++) M[6][i] = M[i][6] = +(i % 2 === 0);
  const F = []; for (let i = 0; i < 6; i++) F.push([[i, 8], [8, n - 1 - i]]); F.push([[7, 8], [8, n - 7]], [[8, 8], [8, n - 8]], [[8, 7], [n - 7, 8]]); for (let i = 9; i < 15; i++) F.push([[8, 14 - i], [n - 15 + i, 8]]);
  F.forEach(f => f.forEach(([y, x]) => { M[y][x] = 0; })); M[n - 8][8] = 1;
  const huecos = []; for (let x = n - 1, sube = true; x > 0; x -= 2, sube = !sube) { if (x === 6) x--; for (let i = 0; i < n; i++) for (const c of [x, x - 1]) { const y = sube ? n - 1 - i : i; if (M[y][c] === null) huecos.push([y, c]); } }
  const K = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + (x / 3 | 0)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
  let mejor = null, nota = Infinity;
  K.forEach((k, m) => {
    const Q = M.map(f => f.slice()); huecos.forEach(([y, x], i) => { Q[y][x] = (flujo[i] || 0) ^ +(k(y, x) === 0); });
    let c = (3 << 3 | m) << 10; for (let i = 14; i > 9; i--) if (c >> i & 1) c ^= 1335 << i - 10; const f = ((3 << 3 | m) << 10 | c) ^ 21522;
    F.forEach((p, i) => p.forEach(([y, x]) => { Q[y][x] = f >> i & 1; }));
    let s = 0, o = 0; const lin = [...Q.map(q => q.join("")), ...Q.map((_, i) => Q.map(q => q[i]).join(""))];
    lin.forEach(l => { (l.match(/0{5,}|1{5,}/g) || []).forEach(r => { s += r.length - 2; }); for (let i = 0; i < n - 10; i++) { const w = l.substr(i, 11); if (w === "10111010000" || w === "00001011101") s += 40; } });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { o += Q[y][x]; if (y && x && Q[y][x] === Q[y - 1][x] && Q[y][x] === Q[y][x - 1] && Q[y][x] === Q[y - 1][x - 1]) s += 3; }
    s += (Math.abs(o * 20 - n * n * 10) / (n * n) | 0) * 10; if (s < nota) { nota = s; mejor = Q; }
  });
  return `<svg class="q" viewBox="-3 -3 31 31" role="img" aria-label="QR" shape-rendering="crispEdges"><path d="${mejor.map((f, y) => f.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : "").join("")).join("")}"/></svg>`;
};
const CSS = `@font-face{font-family:Pf;src:url(/fuentes/playfair-display-v1.woff2) format("woff2");font-display:swap}@font-face{font-family:In;src:url(/fuentes/inter-v1.woff2) format("woff2");font-display:swap}
:root{--t:#f3e7d6;--s:#b7a48e;--n:#1d1916;--b:clamp(24px,6.5vw,96px)}*{box-sizing:border-box}h1,h2,p,ol,ul,figure{margin:0;padding:0;font-weight:400;list-style:none}
html{background:var(--n);-webkit-text-size-adjust:100%}body{margin:0;color:var(--t);font:400 1rem/1.6 In,system-ui,sans-serif;background:var(--n) url(/tex-cartulina-v1.webp) 0 0/500px;-webkit-font-smoothing:antialiased}a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--t);outline-offset:6px;border-radius:2px}
.p{position:relative;height:100vh;height:100svh;min-height:480px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:max(22px,env(safe-area-inset-top)) max(var(--b),env(safe-area-inset-right)) clamp(30px,6vh,64px) max(var(--b),env(safe-area-inset-left))}
.p>*{position:relative}.f,.f img{position:absolute;inset:0;width:100%;height:100%}.f img{object-fit:cover;object-position:50% 24%}.f::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,10,8,.5),transparent 20%,transparent 46%,rgba(14,10,8,.34) 64%,rgba(14,10,8,.86) 88%,rgba(14,10,8,.94))}
.m{display:flex;justify-content:space-between;align-items:center;gap:20px;font-size:.92rem}.m span:first-child{display:flex;align-items:center;gap:9px}.m svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}.k{font-variant-numeric:tabular-nums;letter-spacing:.06em;white-space:nowrap}
h1{font-family:Pf,Georgia,serif;font-size:clamp(3rem,min(var(--w)*1vw,24vh),17rem);line-height:.92;letter-spacing:-.028em;overflow-wrap:anywhere;margin-inline-start:-.03em}h1:lang(ar),h1:lang(zh){letter-spacing:0;line-height:1.2}
.l{margin-top:clamp(16px,2.6vh,28px);font-size:clamp(1.04rem,1.7vw,1.35rem);line-height:1.45;max-width:34ch;text-wrap:balance}
.s0{position:absolute!important;top:46%;left:50%;width:min(74vw,62vh);aspect-ratio:1;transform:translate(-50%,-50%);background:url(/tex-sellodosier-v1.webp) 50%/contain no-repeat}
.r{padding:clamp(72px,13vh,150px) max(var(--b),env(safe-area-inset-right)) max(44px,env(safe-area-inset-bottom)) max(var(--b),env(safe-area-inset-left));display:grid;gap:clamp(64px,11vh,120px)}
.x{display:grid;gap:clamp(56px,9vh,88px)}.x>*{min-width:0}.bio p{max-width:58ch;color:#d9cab6;line-height:1.75}.bio p+p{margin-top:1.1em}.bio p:first-child{font-family:Pf,Georgia,serif;font-size:clamp(1.42rem,2.3vw,2rem);line-height:1.4;color:var(--t);max-width:30ch;text-wrap:pretty}
.h{margin-top:clamp(36px,5vh,52px);color:var(--s);display:grid;gap:9px;font-size:.96rem;line-height:1.5}.h li{display:flex;gap:20px}.h i{flex:none;font-style:normal;font-variant-numeric:tabular-nums;color:var(--t)}.h span{overflow-wrap:anywhere;min-width:0}
.c{display:grid;gap:clamp(8px,1.4vh,14px);align-content:start}.c a{display:grid;grid-template-columns:1.7rem minmax(0,1fr);align-items:baseline;padding:4px 0;transition:opacity .25s}.c i{font:400 .92rem/1 In,sans-serif;color:var(--s)}.c b{font:400 clamp(1.8rem,3.6vw,3.1rem)/1.14 Pf,Georgia,serif;letter-spacing:-.012em;overflow-wrap:anywhere}@media(hover:hover){.c:hover a:not(:hover){opacity:.42}}
.t p:first-child:not(:last-child){color:var(--s);margin-bottom:10px}.t .e{font:400 clamp(1.5rem,3.4vw,2.7rem)/1.25 Pf,Georgia,serif;overflow-wrap:anywhere}.t .e a{background:linear-gradient(currentColor,currentColor) 0 100%/100% 1px no-repeat;padding-bottom:3px}.t .o{display:flex;flex-wrap:wrap;gap:6px 30px;margin-top:20px}.o a{padding:9px 0}
.z{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:center}.q{display:block;width:112px;height:112px;background:#f3e7d6;fill:#14100d;border-radius:2px}.z p{font-size:.92rem;line-height:1.5;color:var(--s)}.z .k{font-size:1.32rem;color:var(--t)}.z u{display:block;width:220px;aspect-ratio:1;background:url(/tex-sellodosier-v1.webp) 50%/contain no-repeat}
.g{all:unset;cursor:pointer;font-size:.92rem;color:var(--s);padding:12px 0;justify-self:start}
@media(max-width:640px){.z{grid-template-columns:auto minmax(0,1fr);row-gap:56px}.z u{grid-column:1/-1;justify-self:center;width:62%}.g{justify-self:center}.r{gap:clamp(60px,9vh,88px)}}
[dir=rtl] [dir=auto]{text-align:right}
.v{min-height:100vh;display:grid;place-content:center;justify-items:center;gap:26px;padding:30px;text-align:center}.v h1{font-size:clamp(1.9rem,6vw,3.2rem);line-height:1.15;max-width:16ch;margin:0}.v a{padding:10px 0;border-bottom:1px solid var(--s)}
@media(min-width:900px){.x.y{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9vw}.q{width:132px;height:132px}}
@media(max-height:520px){.p{min-height:0;padding-bottom:22px}}
@page{size:A4;margin:0}@media print{*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}html,body{font-size:10pt}.p{height:296mm;min-height:0;padding:12mm 14mm 16mm;break-after:page}h1{font-size:min(calc(var(--w)*1.75mm),44mm)}.l{font-size:13pt}.s0{width:130mm}.r{padding:18mm 14mm 12mm;gap:13mm;min-height:295mm;align-content:space-between}.x,.x.y{grid-template-columns:1.15fr 1fr;gap:12mm}.x:not(.y){grid-template-columns:1fr}.z{grid-template-columns:auto minmax(0,1fr) auto}.z u{grid-column:auto}.bio p:first-child{font-size:15pt}.bio p{line-height:1.6}.h{margin-top:8mm}.c b{font-size:20pt}.t .e{font-size:18pt}.q{width:27mm;height:27mm}.z u{width:42mm}.d .bio p:first-child{font-size:11.5pt;max-width:none}.d .bio p{font-size:9pt;line-height:1.5}.d .h{font-size:8.6pt;gap:1.6mm;margin-top:5mm}.d .c b{font-size:15pt}.d.r{gap:9mm;padding-top:15mm}.g{display:none}section,li{break-inside:avoid}}`;
const L = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke-width="1.6"/><path d="M17.2 12.8V28.300C17.200 32.400 20.500 33.200 23.700 31 26.600 28.900 27.900 26.400 30.400 27.300 33 28.200 33.600 31.200 36.300 30.100" stroke-width="3.400"/></svg>';
const hoja = (l, cab, cuerpo) => `<!doctype html><html lang="${LG[l]}"${l === 3 ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#1d1916"><link rel="icon" href="/icon-512.PNG">${cab}<style>${CSS}</style></head><body>${cuerpo}</body></html>`;
module.exports = async (req, res) => {
  const c = req.query || {}, h = uno(c.h).toLowerCase(), nu = /^\d{6}$/.test(uno(c.n)) ? +uno(c.n) : 0, pr = String(req.headers["accept-language"] || "").slice(0, 2).toLowerCase(), suyo = LG.indexOf(pr) < 0 ? 1 : LG.indexOf(pr);
  let d = null, mal = false;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (nu || /^[a-z0-9._-]{3,30}$/.test(h)) try {
    const r = await fetch(`${SB}/rest/v1/rpc/dosier_de`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(nu ? { p_numero: nu } : { p_handle: h }), signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw 0;
    d = await r.json();
  } catch (e) { mal = true; }
  if (!d) {
    res.statusCode = mal ? 503 : 404; res.setHeader("Cache-Control", "no-store");
    return res.end(hoja(suyo, "<title>Lyricist</title>", `<main class="v"><h1>${E(T[mal ? "mal" : "no"][suyo])}</h1><a href="${WEB}">${T.ir[suyo]}</a></main>`));
  }
  const l = LG[d.idioma] ? d.idioma : 0, x = k => T[k][l], n = d.nombre || "@" + d.handle, perfil = `${WEB}@${encodeURIComponent(d.handle)}`, propia = /^[0-9a-f-]{36}\/[A-Za-z0-9-]{8,60}\.jpg$/.test(d.foto || "") && d.foto_w > 0 && d.foto_h > 0,
    foto = propia ? `${SB}/storage/v1/object/public/portadas/${d.foto}` : "", num = String(d.tel || "").replace(/[^\d+]/g, ""), wa = d.wa && /^\+\d{7,15}$/.test(num) ? "https://wa.me/" + num.slice(1) : "", seis = String(d.numero | 0).padStart(6, "0"), bonito = seis.slice(0, 3) + " " + seis.slice(3),
    corto = String(d.lema || d.bio || x("dos")).replace(/\s+/g, " ").slice(0, 160), pf = String(d.bio || "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean), largo = Math.max(3, ...n.split(/\s+/).map(s => [...s].length)), ancho = Math.min(27, 148 / largo).toFixed(1);
  const bio = pf.map(s => `<p dir="auto">${E(s).replace(/\n/g, "<br>")}</p>`).join(""), hit = (d.hitos || []).map(s => { const m = /^(\d{4})\s*[·:.,–—-]\s*(.+)$/.exec(s); return `<li dir="auto">${m ? `<i>${m[1]}</i><span>${E(m[2])}</span>` : `<span>${E(s)}</span>`}</li>`; }).join(""),
    can = (d.canciones || []).map((s, i) => `<li><a href="${perfil}/${encodeURIComponent(s.id)}"><i>${i + 1}</i><b dir="auto">${E(s.t || x("sin"))}</b></a></li>`).join(""), uno1 = bio || hit ? `<section class="bio">${bio}${hit ? `<ul class="h">${hit}</ul>` : ""}</section>` : "", dos = can ? `<ol class="c" aria-label="${x("can")}">${can}</ol>` : "",
    otros = [wa && `<a href="${E(wa)}" rel="noopener">WhatsApp</a>`, num && `<a href="tel:${E(num)}" aria-label="${x("lla")}" dir="ltr">${E(d.tel)}</a>`].filter(Boolean).join(""),
    con = d.contacto || d.correo || num ? `<section class="t" aria-label="${x("con")}">${d.contacto ? `<p dir="auto">${E(d.contacto)}</p>` : ""}${d.correo ? `<p class="e"><a dir="ltr" href="mailto:${E(d.correo)}">${E(d.correo)}</a></p>` : ""}${otros ? `<p class="o">${otros}</p>` : ""}</section>` : "";
  res.statusCode = 200; res.setHeader("Cache-Control", "public, max-age=0, s-maxage=20"); res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.end(hoja(l, `<title>${E(n)} · ${x("dos")}</title><meta name="description" content="${E(corto)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="Lyricist"><meta property="og:title" content="${E(n)} · ${x("dos")}"><meta property="og:description" content="${E(corto)}"><meta property="og:url" content="${WEB}dosier/${encodeURIComponent(d.handle)}"><meta property="og:image" content="${E(foto || WEB + "og-lyricist.png")}"><meta name="twitter:card" content="summary_large_image">`,
    `<header class="p">${foto ? `<figure class="f"><img src="${E(foto)}" width="${d.foto_w | 0}" height="${d.foto_h | 0}" alt="${E(n)}" fetchpriority="high"></figure>` : '<div class="s0"></div>'}<div class="m"><span>${L}Lyricist</span><span class="k" dir="ltr">${bonito}</span></div><div><h1 dir="auto" style="--w:${ancho}">${E(n)}</h1>${d.lema ? `<p class="l" dir="auto">${E(d.lema)}</p>` : ""}</div></header>
<main class="r${String(d.bio || "").length + hit.length > 760 ? " d" : ""}">${uno1 || dos ? `<div class="x${uno1 && dos ? " y" : ""}">${uno1}${dos}</div>` : ""}${con}<footer class="z"><a href="${WEB}n/${seis}" aria-label="${x("num")} ${seis}">${qr("HTTPS://LYRICIST.ES/N/" + seis)}</a><p><span>${x("num")}</span><br><span class="k" dir="ltr">${bonito}</span><br>${x("por")}</p><u></u></footer><button type="button" class="g" onclick="print()">${x("pdf")}</button></main>`));
};
