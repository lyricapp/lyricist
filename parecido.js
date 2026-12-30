/* Obras parecidas: aviso antes de publicar y comparación para la cuenta fundadora (supabase/migracion-detectores.sql).
   Solo avisa. Si algo falla, tarda o no hay conexión, se publica como siempre. */
(function(){
"use strict";
const T={
 tl:["Se parece a una letra ya publicada","This looks like lyrics already published","与已发布的歌词相似","تشبه كلمات منشورة من قبل","Mirip dengan lirik yang sudah terbit","Ça ressemble à des paroles déjà publiées"],
 ta:["Suena como un beat ya publicado","This sounds like a beat already published","与已发布的伴奏相似","يشبه إيقاعًا منشورًا من قبل","Terdengar seperti beat yang sudah terbit","Ça sonne comme un beat déjà publié"],
 de:["«{t}», de {n}","“{t}”, by {n}","《{t}》，作者 {n}","«{t}»، بقلم {n}","“{t}”, oleh {n}","« {t} », de {n}"],
 ot:["Es de otra persona.","It belongs to someone else.","属于另一位用户。","تعود لشخص آخر.","Milik orang lain.","Cela appartient à quelqu’un d’autre."],
 pl:["Si es tuya o tienes permiso, publícala. Una persona comparará las dos.","If it’s yours or you have permission, publish it. A person will compare them.","如果是你的作品或已获许可，可以发布。我们会人工比对两者。","إن كانت لك أو لديك إذن فانشرها. سيقارن شخص بينهما.","Kalau ini milikmu atau kamu punya izin, terbitkan saja. Seseorang akan membandingkan keduanya.","Si elles sont à toi ou si tu as l’autorisation, publie-les. Une personne comparera les deux."],
 pa:["Puede que uséis el mismo loop. Si es tuyo o tienes permiso, publícalo. Una persona comparará los dos.","You may both be using the same loop. If it’s yours or you have permission, publish it. A person will compare them.","可能是你们用了同一个 loop。如果是你的作品或已获许可，可以发布。我们会人工比对两者。","ربما تستخدمان الـ loop نفسه. إن كان لك أو لديك إذن فانشره. سيقارن شخص بينهما.","Mungkin kalian memakai loop yang sama. Kalau ini milikmu atau kamu punya izin, terbitkan saja. Seseorang akan membandingkan keduanya.","Vous utilisez peut-être le même loop. S’il est à toi ou si tu as l’autorisation, publie-le. Une personne comparera les deux."],
 no:["Revisar antes","Check first","先检查","راجع أولًا","Periksa dulu","Vérifier d’abord"],
 si:["Publicar igualmente","Publish anyway","仍然发布","انشر على أي حال","Tetap terbitkan","Publier quand même"],
 mi:["Comprobando el beat…","Checking the beat…","正在检查伴奏…","جارٍ فحص الإيقاع…","Memeriksa beat…","Vérification du beat…"],
 co:["Coincidencia: {n} %","Match: {n}%","重合度：{n}%","التطابق: {n}%","Kecocokan: {n}%","Correspondance : {n} %"],
 nu:["La denunciada","The reported one","被举报的作品","المُبلَّغ عنها","Yang dilaporkan","Celle signalée"],
 or:["La otra","The other one","另一作品","الأخرى","Yang satunya","L’autre"],
 ve:["Versos que coinciden","Matching lines","重合的歌词","الأسطر المتطابقة","Baris yang cocok","Vers en commun"],
 sg:["empieza a coincidir en {s}","starts matching at {s}","从 {s} 开始重合","يبدأ التطابق عند {s}","mulai cocok pada {s}","commence à correspondre à {s}"],
 fe:["La fecha es la de publicación en Lyricist: no prueba quién la creó antes.","The date is when it was published on Lyricist: it doesn’t prove who created it first.","日期为在 Lyricist 上的发布时间，不能证明谁先创作。","التاريخ هو تاريخ النشر في Lyricist ولا يثبت من أبدعها أولًا.","Tanggalnya adalah saat terbit di Lyricist: bukan bukti siapa yang lebih dulu membuatnya.","La date est celle de la publication sur Lyricist : elle ne prouve pas qui l’a créée en premier."],
 ya:["La otra obra ya no está publicada.","The other work is no longer published.","另一作品已不再公开。","لم يعد العمل الآخر منشورًا.","Karya yang satunya sudah tidak terbit.","L’autre œuvre n’est plus publiée."]};
const ix=()=>{const i=S.lang|0;return i>=0&&i<6?i:0},x=(k,o)=>{let s=T[k][ix()];if(o)for(const z in o)s=s.split("{"+z+"}").join(o[z]);return s};
const c=()=>window.lyricSB,tope=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("tarda")),ms))]);
let D=null;
/* pregunta: verdadero si se publica. Cerrar la hoja de cualquier forma es «revisar antes» */
const pregunta=(tipo,r)=>new Promise(ok=>{let hecho=0;const m=document.getElementById("modal"),z=m.style.zIndex,fin=v=>{if(hecho)return;hecho=1;clearInterval(iv);D=null;if(V.modal==="parecido"){V.modal=false;modal()}setTimeout(()=>{m.style.zIndex=z},420);ok(v)};
  D={tipo,r,fin};try{toastHide()}catch(e){}m.style.zIndex="10050";V.modal="parecido";modal();const iv=setInterval(()=>{if(V.modal!=="parecido")fin(false)},150)});
window.IDM=Object.assign(window.IDM||{},{parecido:m=>{if(!D){V.modal=false;modal();return}const r=D.r,a=D.tipo==="audio",q=r.handle?"@"+r.handle:"";
  m.innerHTML=`<div class="sheet avp parh"><span class="avc" aria-hidden="true">${ic("flag")}</span><h3>${esc(x(a?"ta":"tl"))}</h3><p class="parq"><b dir="auto">${esc(r.titulo?q?x("de",{t:r.titulo,n:q}):r.titulo:x("ot"))}</b></p><p>${esc(x(a?"pa":"pl"))}</p><div class="avb"><button type="button" class="pri" data-a="parno">${esc(x("no"))}</button><button type="button" class="pill" data-a="parsi">${esc(x("si"))}</button></div></div>`}});
Object.assign(A,{parno:()=>D&&D.fin(false),parsi:()=>D&&D.fin(true)});
const una=r=>{if(r.error)throw r.error;return(r.data&&r.data[0])||null};
/* antes de publicar una letra. Resuelve si se sigue adelante */
window.parecidoLetra=async s=>{try{const l=(s.sheets||[]).map(h=>h.text||"").join("\n").trim();if(l.length<40||!c()||GUEST||!UID||navigator.onLine===false)return true;
  const r=una(await tope(c().rpc("letra_parecida",{p_song:String(s.id),p_lyrics:l.slice(0,20000)}),2500));return r?await pregunta("letra",r):true}catch(e){return true}};
let car=null;const carga=()=>window.huellaAudio?Promise.resolve():car||(car=new Promise((ok,no)=>{const e=document.createElement("script");e.src="./huella.js";e.onload=ok;e.onerror=()=>{car=null;e.remove();no(new Error("huella"))};document.head.appendChild(e)}));
/* la onda es un adorno: si no llega, el beat se publica igual. oido: lo que se escucha en el mercado, si no es el beat entero */
const guarda=async(path,onda)=>{if(!onda)return;try{await c().from("beat_ondas").insert({path,onda})}catch(e){}};
/* un beat recién subido y sellado: guarda su huella y, si se va a publicar, pregunta */
window.parecidoBeat=async(blob,path,publica,di,oido)=>{try{if(di)di(x("mi"));
  const r=await tope((async()=>{await carga();const h=await huellaAudio(blob);guarda(path,oido?await ondaAudio(oido):h&&h.onda);return h?una(await c().rpc("beat_parecido",{p_path:path,p_h:h.h,p_t:h.t})):null})(),20000);
  return r&&publica?await pregunta("audio",r):true}catch(e){return true}};
/* la tarjeta del beat que suena late con sus graves, leídos en el segundo por el que va */
const LET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",valores=s=>Array.from(s,q=>Math.max(0,LET.indexOf(q))/63),ON=new Map();let au=null,id="",G=null,raf=0,luz=0,med=0,amp=.08,vez=0,viva=[],suya=null;
const quieta=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
const late=()=>{raf=0;const on=au&&!au.paused&&!au.ended&&(suya?suya():window.lyricAuNow&&lyricAuNow(id)===au);let v=0;
  if(on&&G){const p=au.currentTime*20,i=Math.floor(p),a=G[i]||0;const q=a+((G[i+1]||0)-a)*(p-i);
    /* igual que en las canciones: cuenta el golpe frente a lo que venía sonando, no el volumen */
    med+=(q-med)*.05;amp=Math.max(amp*.992,Math.abs(q-med),.03);v=quieta()?.55:q<.01?0:Math.max(0,Math.min(1,Math.pow(Math.max(0,.5+.75*(q-med)/amp),1.25)))}
  luz+=(v-luz)*(v>luz?.7:.16);const S1=!on?[]:viva.length&&viva.every(e=>e.isConnected)&&++vez%20?viva:[...document.querySelectorAll(suya?".ucb .slot":".bkx .slot")].filter(e=>e.parentElement.dataset.bk===id);
  viva.forEach(e=>{if(!S1.includes(e)){e.classList.remove("live");e.firstElementChild.style.opacity=0}});
  S1.forEach(e=>{e.classList.add("live");e.firstElementChild.style.opacity=(.08+.92*Math.pow(luz,1.5)).toFixed(2)});viva=S1;
  if(on)raf=requestAnimationFrame(late)};
/* b.onda: ya medida (beats de ejemplo); b.suya: cómo saber que sigue siendo la que suena */
window.beatLate=async(a,b)=>{au=a;id=b.id;suya=b.suya||null;G=null;luz=med=0;amp=.08;const va=()=>{if(au===a&&!raf)raf=requestAnimationFrame(late)};["play","pause","ended"].forEach(k=>a.addEventListener(k,va));va();
  try{let o=b.onda?await b.onda():ON.get(b.path);if(o==null){const r=await c().from("beat_ondas").select("onda").eq("path",b.path).maybeSingle();if(r.error)return;o=(r.data&&r.data.onda)||"";ON.set(b.path,o)}
    if(!o||au!==a)return;const[p,g]=o.split(".");a._pk=valores(p);G=valores(g);window.pUI&&pUI()}catch(e){}};
/* denuncia automática abierta por la cuenta fundadora: las dos obras, una junto a otra. "" si no es automática */
const fecha=d=>{try{return new Date(d).toLocaleDateString(["es","en","zh","ar","id","fr"][ix()],{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}},seg=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
window.parecidoVer=async n=>{const d=una(await c().rpc("ver_parecido",{p_report:n.ref_id}));if(!d)return"";n.par=d;
  const lado=(k,t,q,f,s)=>`<div class="parl"><span class="mut">${esc(x(k))}</span><b dir="auto">${esc(t||"—")}</b><span class="mut" dir="auto">${esc([q,f&&fecha(f)].filter(Boolean).join(" · "))}</span>${s!=null?`<span class="mut">${esc(x("sg",{s:seg(s)}))}</span>`:""}</div>`;
  return `<div class="parv"><b>${esc(x("co",{n:d.grado}))}</b><div class="parg">${lado("nu",d.titulo||n.ref,n.from_handle?"@"+n.from_handle:n.from_name,d.desde,d.seg)}${lado("or",d.con_titulo,d.con_handle?"@"+d.con_handle:d.con_nombre,d.con_desde,d.con_seg)}</div>${d.sigue?"":`<p class="mut">${esc(x("ya"))}</p>`}${d.versos&&d.versos.length?`<div><span class="mut">${esc(x("ve"))}</span><p class="ntex" dir="auto">${d.versos.map(esc).join("<br>")}</p></div>`:""}${d.tipo==="audio"?`<div class="parb"></div>`:""}<p class="mut">${esc(x("fe"))}</p></div>`};
/* para oírlos: las mismas tarjetas del Mercado, en el reproductor de la app */
window.parecidoUne=async(box,n)=>{const b=box.querySelector(".parb"),d=n.par;if(!b||!d||!d.beats||b.childElementCount)return;
  try{const r=await c().from("beats").select("*").in("id",d.beats);if(r.error||!b.isConnected)return;const L=(r.data||[]).sort((p,q)=>d.beats.indexOf(p.id)-d.beats.indexOf(q.id));if(L.length&&window.beatsPinta)beatsPinta(b,L)}catch(e){}};
})();
