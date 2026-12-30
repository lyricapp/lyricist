const SB = "https://rzlyaklxfxfuwuocfemr.supabase.co", KEY = "sb_publishable_acmN9ncqKat1bEBT7CGMzg_Drq7jVkr", WEB = "https://lyricist.es/";
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const uno = v => String(Array.isArray(v) ? v[0] : v || "");
const LG = ["es", "en", "zh", "ar", "id", "fr", "it"];
const T = {
  dos: ["Dosier de artista", "Artist press kit", "艺人资料", "الملف الصحفي للفنان", "Press kit artis", "Dossier de presse", "Press kit dell’artista"],
  bio: ["Biografía", "Biography", "简介", "السيرة", "Biografi", "Biographie", "Biografia"],
  hit: ["Trayectoria", "Highlights", "经历", "محطات", "Perjalanan", "Parcours", "Percorso"],
  can: ["Canciones", "Songs", "歌曲", "الأغاني", "Lagu", "Chansons", "Canzoni"],
  con: ["Contacto", "Contact", "联系方式", "التواصل", "Kontak", "Contact", "Contatti"],
  cor: ["Escribir un correo", "Send an email", "发送邮件", "أرسل بريدًا", "Kirim email", "Écrire un e-mail", "Scrivi un’e-mail"],
  lla: ["Llamar", "Call", "拨打电话", "اتصل", "Telepon", "Appeler", "Chiama"],
  pdf: ["Guardar en PDF", "Save as PDF", "保存为 PDF", "حفظ بصيغة PDF", "Simpan sebagai PDF", "Enregistrer en PDF", "Salva in PDF"],
  per: ["Ver su perfil en Lyricist", "See the profile on Lyricist", "在 Lyricist 查看主页", "شاهد الملف على Lyricist", "Lihat profil di Lyricist", "Voir le profil sur Lyricist", "Vedi il profilo su Lyricist"],
  sin: ["Sin título", "Untitled", "无标题", "بلا عنوان", "Tanpa judul", "Sans titre", "Senza titolo"],
  no: ["Este dosier no está disponible", "This press kit isn’t available", "此资料暂不可用", "هذا الملف غير متاح", "Press kit ini tidak tersedia", "Ce dossier n’est pas disponible", "Questo press kit non è disponibile"],
  ir: ["Ir a Lyricist", "Go to Lyricist", "前往 Lyricist", "الذهاب إلى Lyricist", "Ke Lyricist", "Aller sur Lyricist", "Vai a Lyricist"],
  mal: ["No se ha podido cargar. Inténtalo de nuevo en un momento.", "Couldn’t load it. Try again in a moment.", "无法加载，请稍后再试。", "تعذّر التحميل. حاول بعد قليل.", "Gagal memuat. Coba lagi sebentar.", "Chargement impossible. Réessayez dans un instant.", "Non è stato possibile caricarlo. Riprova tra poco."]
};
const CSS = `@font-face{font-family:Pf;src:url(/fuentes/playfair-display-v1.woff2) format("woff2");font-display:swap;font-weight:400 900}@font-face{font-family:In;src:url(/fuentes/inter-v1.woff2) format("woff2");font-display:swap;font-weight:100 900}
:root{--t:#2a1a10;--s:#6d5240;--p:#f4eadc;--m:linear-gradient(180deg,#8a9199,#fbfcfd 30%,#59616b 62%,#c3cad2)}*{box-sizing:border-box}
html{background:var(--p);-webkit-text-size-adjust:100%}body{margin:0;color:var(--t);font:400 1.0625rem/1.65 In,system-ui,sans-serif;background:var(--p) url(/tex-cal-v1.webp) 50% 0/600px;background-blend-mode:soft-light;min-height:100vh}
a{color:inherit}main{max-width:1120px;margin:0 auto;padding:max(28px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(40px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
h1,h2{font-family:Pf,Georgia,serif;font-weight:600;margin:0;text-wrap:balance;overflow-wrap:anywhere}h1{font-size:clamp(2.7rem,9vw,5.4rem);line-height:1.04;letter-spacing:-.015em}h2{font-size:1.6rem;line-height:1.2;margin-bottom:16px}
.f{margin:0;border-radius:6px;overflow:hidden;box-shadow:0 1px 0 rgba(255,255,255,.7),0 22px 44px -26px rgba(52,26,8,.6)}.f img{display:block;width:100%;height:auto}
.r{width:168px;border-radius:50%}.r img{aspect-ratio:1;object-fit:cover}
.a{display:grid;gap:30px}.n p{margin:14px 0 0}.l{font-size:1.2rem;line-height:1.5}.g{color:var(--s)}
.b{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}.b a,.b button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 22px;border-radius:12px;font-weight:600;text-align:center;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(42,26,16,.34)}
.b .x{background:#3a2214;color:#fff4e4;box-shadow:inset 0 1px 0 rgba(255,226,190,.28),0 10px 20px -14px rgba(52,26,8,.9)}.b :focus-visible,.c a:focus-visible,footer a:focus-visible{outline:3px solid #a8581c;outline-offset:3px}
hr{height:3px;margin:46px 0 36px;border:0;border-radius:3px;background:var(--m);opacity:.85}section p{margin:0 0 1em;max-width:64ch}section p:last-child{margin-bottom:0}
.h{margin:0;padding:0;list-style:none;max-width:760px}.h li{padding:13px 0;border-bottom:1px solid rgba(42,26,16,.16);overflow-wrap:anywhere}.h li:last-child{border:0}
.c{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:18px 28px}.c a{display:flex;align-items:center;gap:16px;text-decoration:none;border-radius:8px}.c img{flex:none;width:84px;height:84px;border-radius:6px;object-fit:cover;box-shadow:0 10px 18px -12px rgba(52,26,8,.8)}.c b{display:block;font-weight:600;line-height:1.35;overflow-wrap:anywhere}.c small{color:var(--s);font-size:.94rem}
dl{margin:0;display:grid;gap:4px}dd{margin:0;overflow-wrap:anywhere}dd a{display:inline-block;padding:7px 0;text-underline-offset:4px;text-decoration-color:rgba(42,26,16,.4)}
footer{margin-top:52px;display:flex;flex-wrap:wrap;gap:8px 24px;justify-content:space-between;color:var(--s);font-size:.94rem}footer a{padding:6px 0;text-underline-offset:4px}
.dos{display:grid;gap:42px}html[dir=rtl] [dir=auto]{text-align:right}
@media(max-width:560px){.b{display:grid;grid-template-columns:1fr 1fr}.b>:last-child:nth-child(odd){grid-column:1/-1}.b a,.b button{padding:10px 12px}.v .b{display:flex}.v .b a{padding:10px 22px}}
.v{min-height:80vh;display:grid;place-content:center;justify-items:center;text-align:center}.v h1{font-size:clamp(1.8rem,6vw,2.8rem);max-width:18ch}
@media(min-width:820px){main{padding-top:56px}.a.d{grid-template-columns:minmax(0,var(--k,1fr)) minmax(0,1fr);gap:56px;align-items:center}.dos:has(>:nth-child(2)){grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:64px}.dos>*{min-width:0}}
@page{size:A4;margin:14mm}@media print{html,body{background:#fff!important;font-size:10.5pt}main{max-width:none;padding:0}.b,.per{display:none!important}.a.d{display:grid;grid-template-columns:62mm 1fr;gap:9mm;align-items:center}.f{box-shadow:none}.dos{grid-template-columns:1.5fr 1fr;gap:10mm}h2{font-size:14pt;margin-bottom:3mm}.f img{max-height:86mm;width:auto;max-width:100%}h1{font-size:32pt}hr{margin:6mm 0 5mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.c{grid-template-columns:1fr 1fr 1fr;gap:4mm 6mm}.h li{padding:2mm 0}dd a{padding:0}.c img{width:18mm;height:18mm;box-shadow:none}.c li,.h li{break-inside:avoid}h2{break-after:avoid}footer{margin-top:9mm}}`;
const hoja = (l, cab, cuerpo) => `<!doctype html><html lang="${LG[l]}"${l === 3 ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#f4eadc"><link rel="icon" href="/icon-512.PNG">${cab}<style>${CSS}</style></head><body><main>${cuerpo}</main></body></html>`;
module.exports = async (req, res) => {
  const h = uno((req.query || {}).h).toLowerCase(), pr = String(req.headers["accept-language"] || "").slice(0, 2).toLowerCase(), suyo = LG.indexOf(pr) < 0 ? 1 : LG.indexOf(pr);
  let d = null, mal = false;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (/^[a-z0-9._-]{3,30}$/.test(h)) try {
    const r = await fetch(`${SB}/rest/v1/rpc/dosier_de`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_handle: h }), signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw 0;
    d = await r.json();
  } catch (e) { mal = true; }
  if (!d) {
    res.statusCode = mal ? 503 : 404; res.setHeader("Cache-Control", "no-store");
    return res.end(hoja(suyo, "<title>Lyricist</title>", `<div class="v"><h1>${E(T[mal ? "mal" : "no"][suyo])}</h1><div class="b"><a class="x" href="${WEB}">${T.ir[suyo]}</a></div></div>`));
  }
  const l = LG[d.idioma] ? d.idioma : 0, x = k => T[k][l], n = d.nombre || "@" + d.handle, perfil = `${WEB}@${encodeURIComponent(d.handle)}`, propia = /^[0-9a-f-]{36}\/[A-Za-z0-9-]{8,60}\.jpg$/.test(d.foto || "") && d.foto_w > 0 && d.foto_h > 0,
    foto = propia ? `${SB}/storage/v1/object/public/portadas/${d.foto}` : d.retrato ? `/api/perfil?foto=1&h=${encodeURIComponent(d.handle)}` : "", al = encodeURIComponent(String(d.al || "").replace(/\D/g, "").slice(0, 14)),
    og = propia ? foto : foto ? WEB + foto.slice(1) : WEB + "og-lyricist.png", num = String(d.tel || "").replace(/[^\d+]/g, ""), wa = d.wa && /^\+\d{7,15}$/.test(num) ? "https://wa.me/" + num.slice(1) : "",
    corto = String(d.lema || d.bio || x("dos")).replace(/\s+/g, " ").slice(0, 160), pf = String(d.bio || "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean),
    bot = [d.correo && `<a class="x" href="mailto:${E(d.correo)}">${x("cor")}</a>`, wa && `<a href="${E(wa)}" rel="noopener">WhatsApp</a>`, num && `<a href="tel:${E(num)}">${x("lla")}</a>`, `<button type="button" onclick="print()">${x("pdf")}</button>`].filter(Boolean).join(""),
    sec = [];
  const bio = pf.length ? `<section><h2>${x("bio")}</h2>${pf.map(s => `<p dir="auto">${E(s).replace(/\n/g, "<br>")}</p>`).join("")}</section>` : "", hit = (d.hitos || []).length ? `<section><h2>${x("hit")}</h2><ul class="h">${d.hitos.map(s => `<li dir="auto">${E(s)}</li>`).join("")}</ul></section>` : "";
  if (bio || hit) sec.push(bio && hit ? `<div class="dos">${bio}${hit}</div>` : bio + hit);
  if ((d.canciones || []).length) sec.push(`<section><h2>${x("can")}</h2><ul class="c">${d.canciones.map(s => `<li><a href="${perfil}/${encodeURIComponent(s.id)}"><img src="/api/perfil?foto=1&amp;h=${encodeURIComponent(d.handle)}&amp;c=${encodeURIComponent(s.id)}" width="84" height="84" alt=""><span><b dir="auto">${E(s.t || x("sin"))}</b>${s.g ? `<small dir="auto">${E(s.g)}</small>` : ""}</span></a></li>`).join("")}</ul></section>`);
  if (d.contacto || d.correo || num) sec.push(`<section><h2>${x("con")}</h2><dl>${d.contacto ? `<dd dir="auto">${E(d.contacto)}</dd>` : ""}${d.correo ? `<dd><a dir="ltr" href="mailto:${E(d.correo)}">${E(d.correo)}</a></dd>` : ""}${num ? `<dd><a dir="ltr" href="tel:${E(num)}">${E(d.tel)}</a></dd>` : ""}</dl></section>`);
  res.statusCode = 200; res.setHeader("Cache-Control", "public, max-age=0, s-maxage=20"); res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.end(hoja(l, `<title>${E(n)} · ${x("dos")}</title><meta name="description" content="${E(corto)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="Lyricist"><meta property="og:title" content="${E(n)} · ${x("dos")}"><meta property="og:description" content="${E(corto)}"><meta property="og:url" content="${WEB}dosier/${encodeURIComponent(d.handle)}"><meta property="og:image" content="${E(og)}"><meta name="twitter:card" content="${propia ? "summary_large_image" : "summary"}">`,
    `<header class="a${propia ? " d" : ""}"${propia ? ` style="--k:${Math.min(1.35, Math.max(.7, d.foto_w / d.foto_h)).toFixed(2)}fr"` : ""}>${foto ? `<figure class="f${propia ? "" : " r"}"><img src="${E(foto)}${propia ? "" : "&amp;v=" + al}"${propia ? ` width="${d.foto_w | 0}" height="${d.foto_h | 0}"` : ' width="168" height="168"'} alt="${E(n)}" fetchpriority="high"></figure>` : ""}<div class="n"><h1 dir="auto">${E(n)}</h1>${d.lema ? `<p class="l" dir="auto">${E(d.lema)}</p>` : ""}${d.genero || d.ciudad ? `<p class="g" dir="auto">${E([d.genero, d.ciudad].filter(Boolean).join(" · "))}</p>` : ""}<div class="b">${bot}</div></div></header>${sec.map(s => "<hr>" + s).join("")}<footer><span>${x("dos")} · Lyricist</span><a class="per" href="${perfil}">${x("per")}</a></footer>`));
};
