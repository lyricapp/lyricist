/* Avisos que faltaban: pedir un idioma que aún no tenemos, quedarse sin conexión y versión nueva con el mismo número.
   Del idioma solo se cuenta cuál es, por día; nunca quién lo pide. */
(function(){
"use strict";
if(typeof document==="undefined")return;
const X={
 t:["¿Quieres Lyricist en {l}?","Want Lyricist in {l}?","想要{l}版 Lyricist 吗？","هل تريد Lyricist بـ{l}؟","Mau Lyricist dalam {l}?","Tu veux Lyricist en {l} ?"],
 d:["Todavía no hablamos tu idioma. Pídelo y lo prepararemos para una próxima versión. Cuando esté, Lyricist se abrirá solo en él.","We don’t speak your language yet. Ask for it and we’ll work on it for an upcoming version. Once it’s ready, Lyricist will open in it by itself.","我们还没有你的语言。提出请求，我们会为后续版本准备。完成后，Lyricist 会自动以该语言打开。","لا نتحدث لغتك بعد. اطلبها وسنعمل عليها لنسخة قادمة. وعندما تصبح جاهزة سيفتح Lyricist بها تلقائيًا.","Kami belum berbicara bahasamu. Mintalah dan kami akan menyiapkannya untuk versi mendatang. Setelah siap, Lyricist akan terbuka dalam bahasa itu.","Nous ne parlons pas encore ta langue. Demande-la et nous la préparerons pour une prochaine version. Une fois prête, Lyricist s’ouvrira tout seul dans cette langue."],
 si:["Pedir {l}","Request {l}","请求{l}","اطلب {l}","Minta {l}","Demander {l}"],no:["Ahora no","Not now","暂时不用","ليس الآن","Nanti saja","Pas maintenant"],
 p:["Solo contamos el idioma, no quién lo pide.","We only count the language, not who asks.","我们只统计语言，不记录是谁请求。","نحصي اللغة فقط، لا من يطلبها.","Kami hanya menghitung bahasanya, bukan siapa yang meminta.","Nous comptons seulement la langue, pas qui la demande."],
 ok:["Pedido: {l}. Gracias por ayudarnos a crecer.","Requested: {l}. Thank you for helping us grow.","已请求：{l}。谢谢你帮助我们成长。","تم الطلب: {l}. شكرًا لمساعدتنا على النمو.","Diminta: {l}. Terima kasih sudah membantu kami tumbuh.","Demandé : {l}. Merci de nous aider à grandir."],
 ya:["Lyricist ya habla tu idioma: {l}.","Lyricist now speaks your language: {l}.","Lyricist 现在支持你的语言：{l}。","أصبح Lyricist يتحدث لغتك: {l}.","Lyricist kini berbicara bahasamu: {l}.","Lyricist parle désormais ta langue : {l}."],
 f:["¿Falta tu idioma? Pídelo","Is your language missing? Request it","没有你的语言？提出请求","لغتك غير موجودة؟ اطلبها","Bahasamu belum ada? Minta","Il manque ta langue ? Demande-la"],
 e:["¿Qué idioma echas en falta?","Which language are you missing?","你想要哪种语言？","ما اللغة التي تنقصك؟","Bahasa apa yang belum ada?","Quelle langue te manque ?"],
 sin:["Sin conexión. Puedes seguir escribiendo: se guarda en este dispositivo.","You’re offline. Keep writing: it’s saved on this device.","已离线。可以继续写，内容会保存在此设备上。","لا يوجد اتصال. واصل الكتابة: يُحفظ كل شيء على هذا الجهاز.","Tidak ada koneksi. Tetap menulis: tersimpan di perangkat ini.","Hors connexion. Continue d’écrire : tout est enregistré sur cet appareil."],
 sig:["Sin conexión. Como invitado, nada se guarda al cerrar.","You’re offline. As a guest, nothing is kept when you close.","已离线。访客模式下，关闭后不会保留任何内容。","لا يوجد اتصال. بصفتك ضيفًا لا يُحفظ شيء عند الإغلاق.","Tidak ada koneksi. Sebagai tamu, tidak ada yang tersimpan saat ditutup.","Hors connexion. En invité, rien n’est conservé à la fermeture."],
 con:["Conexión recuperada.","You’re back online.","已恢复连接。","عاد الاتصال.","Koneksi kembali.","Connexion rétablie."],
 nv:["Hay mejoras nuevas en Lyricist.","There are new improvements in Lyricist.","Lyricist 有新的改进。","هناك تحسينات جديدة في Lyricist.","Ada peningkatan baru di Lyricist.","Il y a des nouveautés dans Lyricist."],
 ac:["Actualizar","Update","更新","تحديث","Perbarui","Mettre à jour"],
 pt:["Idiomas que faltan","Missing languages","缺少的语言","اللغات الناقصة","Bahasa yang belum ada","Langues manquantes"],
 pv:["Nadie ha llegado todavía con un idioma que no tengamos.","Nobody has arrived yet with a language we don’t have.","目前还没有人使用我们未支持的语言。","لم يصل أحد بعد بلغة لا نملكها.","Belum ada yang datang dengan bahasa yang belum kami punya.","Personne n’est encore arrivé avec une langue que nous n’avons pas."],
 pn:["{p} lo han pedido · {a} móviles lo usan","{p} requested it · {a} phones use it","{p} 人请求 · {a} 部手机使用","طلبها {p} · يستخدمها {a} هاتفًا","{p} meminta · {a} ponsel memakainya","{p} demandes · {a} téléphones l’utilisent"],
 pe:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible."],
 k:["piden Lyricist en otro idioma:","are asking for another language:","请求其他语言：","يطلبون لغة أخرى:","meminta bahasa lain:","demandent une autre langue :"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<6?i:0},x=(k,o)=>{let s=X[k][li()];for(const q in o||{})s=s.replace("{"+q+"}",()=>o[q]);return s};
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* idiomas que ya abre Lyricist (los que resuelve langDev) */
const SI=["es","ca","gl","eu","en","zh","ar","id","in","fr"];
const LISTA=["pt","de","it","ru","tr","ja","ko","hi","bn","ur","fa","he","vi","th","ms","fil","pl","uk","ro","nl","el","cs","hu","bg","sr","hr","sv","da","nb","fi","ca","gl","eu","sw","ha","yo","ig","am","wo","ln","so","zu","ta","te","mr","pa"];
const cod=l=>{const c=String(l||"").toLowerCase().split(/[-_]/)[0];return /^[a-z]{2,3}$/.test(c)?(c==="iw"?"he":c==="no"||c==="nn"?"nb":c==="tl"?"fil":c):""};
const nombre=(c,en)=>{try{const n=new Intl.DisplayNames([en||c],{type:"language",fallback:"none"}).of(c);if(n)return n.charAt(0).toLocaleUpperCase(c)+n.slice(1)}catch(e){}return c.toUpperCase()};
/* solo falta si ninguno de los idiomas del dispositivo está; el que falta es el primero */
const falta=()=>{const a=(navigator.languages&&navigator.languages.length?[...navigator.languages]:[navigator.language]).map(cod).filter(Boolean);return a.length&&!a.some(c=>SI.includes(c))?a[0]:""};

/* ---------- recuento: uno por móvil e idioma; lo pendiente se manda cuando haya conexión ---------- */
const K="lyricist-idioma",lee=()=>{let r=null;try{r=JSON.parse(localStorage.getItem(K))}catch(e){}r=r&&typeof r==="object"?r:{};r.v=r.v||[];r.p=r.p||[];r.q=r.q||[];return r},pon=r=>{try{localStorage.setItem(K,JSON.stringify(r))}catch(e){}};
const noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;
let env=0;const manda=async()=>{const c=window.lyricSB,q=lee().q.slice(0,6);if(env||!q.length||!c||!navigator.onLine)return;env=1;
 try{for(const z of q){const e=await c.rpc("idioma_apunta",{p_codigo:z.slice(2),p_pide:z[0]==="p"});if(e.error)break;const r=lee();r.q=r.q.filter(k=>k!==z);pon(r)}}catch(e){}env=0};
const apunta=(c,pide)=>{const r=lee(),l=pide?r.p:r.v;if(l.includes(c))return;l.push(c);r.q.push((pide?"p-":"v-")+c);pon(r);manda()};

/* ---------- tarjeta ---------- */
let F="",lib=false;
const globo='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.4 3.9 5.3 3.9 8.6s-1.3 6.2-3.9 8.6c-2.6-2.4-3.9-5.3-3.9-8.6s1.3-6.2 3.9-8.6z"/></svg>';
const hoja=m=>{const n=F?nombre(F):"",o=E(n);
 m.innerHTML=`<div class="sheet avp idc"><span class="avc" aria-hidden="true">${globo}</span><h3>${lib?x("e"):x("t",{l:`<bdi lang="${F}">${o}</bdi>`})}</h3>${lib?`<label class="fl idl"><select id="idsel" aria-label="${x("e")}">${LISTA.filter(c=>!SI.includes(c)||["ca","gl","eu"].includes(c)).map(c=>[c,nombre(c)]).sort((a,b)=>a[1].localeCompare(b[1])).map(([c,q])=>`<option value="${c}"${c===F?" selected":""}>${E(q)}</option>`).join("")}</select></label>`:`<p>${x("d")}</p>`}<div class="avb"><button type="button" class="pri" data-a="idpide"><span>${x("si",{l:`<bdi>${o}</bdi>`})}</span></button><button type="button" class="pill" data-a="mclose">${x("no")}</button></div><p class="idn">${x("p")}</p></div>`};
window.IDM=Object.assign(window.IDM||{},{idioma:hoja});
document.addEventListener("change",e=>{if(e.target.id!=="idsel")return;F=e.target.value;const b=document.querySelector(".idc .pri");if(b)b.innerHTML=`<span>${x("si",{l:`<bdi>${E(nombre(F))}</bdi>`})}</span>`});
Object.assign(A,{
 idpide:()=>{const c=F;if(!c)return;apunta(c,true);V.modal=false;modal();msgOk(x("ok",{l:nombre(c)}))},
 idabre:()=>{lib=true;F=falta()||"pt";if(!LISTA.includes(F))LISTA.push(F);V.modal="idioma";modal()}});
window.idiFalta=()=>`<button type="button" class="pill idf" data-a="idabre">${x("f")}</button>`;

/* Sale con la app ya abierta y nada delante. Si se cierra, vuelve al mes; si nadie la cierra, vuelve la próxima vez. */
const libre=()=>{const g=document.getElementById("gate");return(!g||g.classList.contains("gone"))&&!V.modal&&V.name!=="song"&&!playing&&!document.hidden&&!document.querySelector("#acep,#wel,#tch,#tour,.ovc.in,.xov.in")};
const mira=()=>{const c=falta(),r=lee();
 /* ya lo tenemos: se le dice una vez */
 const h=r.p.find(q=>SI.includes(q)&&!["ca","gl","eu"].includes(q));if(h){r.p=r.p.filter(q=>q!==h);pon(r);msgOk(x("ya",{l:nombre(h)}))}
 if(!c)return;if(!noMide())apunta(c,false);if(r.p.includes(c)||Date.now()-(r.x||0)<30*864e5)return;
 let n=0;const va=()=>{if(!libre()){if(n++<200)setTimeout(va,1500);return}lib=false;F=c;V.modal="idioma";modal();
  const o=setInterval(()=>{if(V.modal==="idioma")return;clearInterval(o);const q=lee();q.x=Date.now();pon(q)},400)};setTimeout(va,5000)};
const ini=()=>{const g=document.getElementById("gate");if(g&&!g.classList.contains("gone")){setTimeout(ini,1500);return}mira();setTimeout(manda,6000)};setTimeout(ini,1500);

/* ---------- sin conexión: se espera 4 s, para no avisar de un parpadeo de la red ---------- */
let to=0,caida=false;const den=()=>{const g=document.getElementById("gate");return!g||g.classList.contains("gone")};
const cae=()=>{clearTimeout(to);to=setTimeout(()=>{if(navigator.onLine||caida||!den())return;caida=true;msg(x(GUEST?"sig":"sin"))},4000)};
addEventListener("offline",cae);if(!navigator.onLine)setTimeout(cae,2500);
addEventListener("online",()=>{clearTimeout(to);if(caida){caida=false;if(den())msgOk(x("con"))}setTimeout(manda,3000)});

/* ---------- mejoras publicadas sin cambiar el número: como mucho un aviso al día y nunca a un invitado, que perdería lo escrito ---------- */
window.mejoraLista=()=>{const k="lyricist-mejora";try{if(GUEST||Date.now()-(+localStorage.getItem(k)||0)<864e5)return;localStorage.setItem(k,String(Date.now()))}catch(e){return}
 msg(x("nv"),()=>{try{save()}catch(e){}Promise.resolve(window.lyricSyncFlush&&window.lyricSyncFlush()).catch(()=>{}).then(()=>location.reload())},x("ac"))};

/* ---------- para el dueño: qué piden, y su aviso en la campana ---------- */
const kt=window.ixKindTxt;if(kt)window.ixKindTxt=k=>k==="idioma"?x("k"):kt(k);
const n2=window.ix2Notice;window.ix2Notice=n=>{if(n&&n.kind==="idioma"){V.sset="primc";A.settings?A.settings():A.tab(null,"settings");return true}return n2?n2(n):false};
const pp=window.primPanel;let D=null;
const cuerpo=()=>D==="e"?`<p class="mut">${x("pe")}</p>`:!D?`<p class="mut grw"><i class="ucw"></i></p>`:!D.length?`<p class="mut">${x("pv")}</p>`:D.map(q=>`<div class="idr"><b>${E(nombre(q.codigo,LC[li()]))}</b><span>${x("pn",{p:q.pedidos,a:q.vistos})}</span></div>`).join("");
if(pp)window.primPanel=()=>{const h=pp();if(!h)return h;setTimeout(async()=>{try{const r=await window.lyricSB.rpc("idioma_resumen");if(r.error)throw 0;D=r.data||[]}catch(e){if(!Array.isArray(D))D="e"}const c=document.getElementById("idx");if(c)c.innerHTML=cuerpo()},0);
 return h+`<div class="card bkc"><b>${x("pt")}</b><div id="idx" aria-live="polite">${cuerpo()}</div></div>`};
})();
