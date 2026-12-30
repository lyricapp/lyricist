(function(){
"use strict";
if(typeof document==="undefined")return;
const X={
 hn:["{n}, ya hablamos tu idioma","{n}, we speak your language now","{n}，我们会说你的语言了","{n}، صرنا نتحدث لغتك","{n}, kini kami berbicara bahasamu","{n}, on parle enfin ta langue","{n}, ora parliamo la tua lingua"],
 h0:["Ya hablamos tu idioma","We speak your language now","我们会说你的语言了","صرنا نتحدث لغتك","Kini kami berbicara bahasamu","On parle enfin ta langue","Ora parliamo la tua lingua"],
 hb:["Lyricist ya está en tu idioma, de principio a fin. Estás en tu casa.","Lyricist is now in your language, from start to finish. Make yourself at home.","Lyricist 现已全面支持你的语言。这里就是你的家。","أصبح Lyricist بلغتك من البداية إلى النهاية. أنت في بيتك.","Lyricist kini hadir dalam bahasamu, dari awal sampai akhir. Anggap rumah sendiri.","Lyricist est maintenant dans ta langue, du début à la fin. Tu es ici chez toi.","Lyricist ora è nella tua lingua, dall’inizio alla fine. Sei a casa tua."],
 hs:["Tus canciones siguen donde las dejaste.","Your songs are right where you left them.","你的歌曲都还在原处。","أغانيك في مكانها كما تركتها.","Lagu-lagumu tetap di tempatnya.","Tes chansons sont là où tu les as laissées.","Le tue canzoni sono dove le hai lasciate."],
 hc:["Cambiar a {l}","Switch to {l}","切换到{l}","التبديل إلى {l}","Ganti ke {l}","Passer en {l}","Passa all’italiano"],
 hv:["Vamos","Let’s go","走吧","هيا بنا","Ayo","C’est parti","Andiamo"],
 sa:["Pedirlo y avisarme","Request it and notify me","申请并通知我","اطلبها ونبّهني","Minta dan beri tahu aku","Demander et me prévenir","Chiedila e avvisami"],
 so:["Solo pedirlo","Just request it","仅申请","اطلبها فقط","Minta saja","Demander seulement","Solo chiederla"],
 pa:["Si solo lo pides, contamos el idioma y no quién. Si quieres que te avisemos, lo guardamos con tu cuenta hasta que esté listo.","If you just request it, we count the language, not who asked. If you want us to notify you, we keep it with your account until it’s ready.","仅申请时，我们只统计语言，不记录是谁。若需通知，我们会将其与你的账号一起保存，直到上线。","إن اكتفيت بالطلب نعدّ اللغة لا من طلبها. وإن أردت أن ننبّهك نحفظها مع حسابك حتى تصبح جاهزة.","Jika hanya meminta, kami menghitung bahasanya, bukan siapa yang meminta. Jika ingin diberi tahu, kami menyimpannya di akunmu sampai siap.","Si tu la demandes seulement, on compte la langue, pas la personne. Si tu veux être prévenu, on la garde avec ton compte jusqu’à ce qu’elle soit prête.","Se la chiedi soltanto, contiamo la lingua e non chi la chiede. Se vuoi che ti avvisiamo, la salviamo con il tuo account finché non è pronta."],
 av:["Te avisaremos en cuanto esté: {l}.","We’ll tell you as soon as it’s ready: {l}.","上线后会立即通知你：{l}。","سننبّهك فور جاهزيتها: {l}.","Kami akan memberitahumu begitu siap: {l}.","On te préviendra dès que c’est prêt : {l}.","Ti avviseremo appena è pronta: {l}."],
 aq:["Ya no me avises","Don’t notify me anymore","不再通知我","لا تنبّهني بعد الآن","Jangan beri tahu lagi","Ne plus me prévenir","Non avvisarmi più"],
 aw:["Hecho: no te avisaremos.","Done: we won’t notify you.","好的，不会再通知你。","تم: لن ننبّهك.","Selesai: kami tidak akan memberitahumu.","C’est fait : on ne te préviendra pas.","Fatto: non ti avviseremo."],
 ae:["No se ha podido guardar. Prueba otra vez.","Couldn’t save it. Try again.","无法保存，请重试。","تعذّر الحفظ. حاول مجددًا.","Gagal menyimpan. Coba lagi.","Impossible d’enregistrer. Réessaie.","Non è stato possibile salvare. Riprova."],
 ks:["ya habla tu idioma:","now speaks your language:","现已支持你的语言：","أصبح يتحدث لغتك:","kini berbicara bahasamu:","parle maintenant ta langue :","ora parla la tua lingua:"],
 t:["¿Quieres Lyricist en {l}?","Want Lyricist in {l}?","想要{l}版 Lyricist 吗？","هل تريد Lyricist بـ{l}؟","Mau Lyricist dalam {l}?","Tu veux Lyricist en {l} ?","Vuoi Lyricist in {l}?"],
 d:["Todavía no hablamos tu idioma. Pídelo y lo prepararemos para una próxima versión. Cuando esté, Lyricist se abrirá solo en él.","We don’t speak your language yet. Ask for it and we’ll work on it for an upcoming version. Once it’s ready, Lyricist will open in it by itself.","我们还没有你的语言。提出请求，我们会为后续版本准备。完成后，Lyricist 会自动以该语言打开。","لا نتحدث لغتك بعد. اطلبها وسنعمل عليها لنسخة قادمة. وعندما تصبح جاهزة سيفتح Lyricist بها تلقائيًا.","Kami belum berbicara bahasamu. Mintalah dan kami akan menyiapkannya untuk versi mendatang. Setelah siap, Lyricist akan terbuka dalam bahasa itu.","Nous ne parlons pas encore ta langue. Demande-la et nous la préparerons pour une prochaine version. Une fois prête, Lyricist s’ouvrira tout seul dans cette langue.","Non parliamo ancora la tua lingua. Chiedila e la prepareremo per una prossima versione. Quando sarà pronta, Lyricist si aprirà da solo in quella lingua."],
 si:["Pedir {l}","Request {l}","请求{l}","اطلب {l}","Minta {l}","Demander {l}","Chiedi {l}"],no:["Ahora no","Not now","暂时不用","ليس الآن","Nanti saja","Pas maintenant","Non ora"],
 p:["Solo contamos el idioma, no quién lo pide.","We only count the language, not who asks.","我们只统计语言，不记录是谁请求。","نحصي اللغة فقط، لا من يطلبها.","Kami hanya menghitung bahasanya, bukan siapa yang meminta.","Nous comptons seulement la langue, pas qui la demande.","Contiamo solo la lingua, non chi la chiede."],
 ok:["Pedido: {l}. Gracias por ayudarnos a crecer.","Requested: {l}. Thank you for helping us grow.","已请求：{l}。谢谢你帮助我们成长。","تم الطلب: {l}. شكرًا لمساعدتنا على النمو.","Diminta: {l}. Terima kasih sudah membantu kami tumbuh.","Demandé : {l}. Merci de nous aider à grandir.","Richiesta: {l}. Grazie per aiutarci a crescere."],
 f:["¿Falta tu idioma? Pídelo","Is your language missing? Request it","没有你的语言？提出请求","لغتك غير موجودة؟ اطلبها","Bahasamu belum ada? Minta","Il manque ta langue ? Demande-la","Manca la tua lingua? Chiedila"],
 e:["¿Qué idioma echas en falta?","Which language are you missing?","你想要哪种语言？","ما اللغة التي تنقصك؟","Bahasa apa yang belum ada?","Quelle langue te manque ?","Quale lingua ti manca?"],
 sin:["Sin conexión. Puedes seguir escribiendo: se guarda en este dispositivo.","You’re offline. Keep writing: it’s saved on this device.","已离线。可以继续写，内容会保存在此设备上。","لا يوجد اتصال. واصل الكتابة: يُحفظ كل شيء على هذا الجهاز.","Tidak ada koneksi. Tetap menulis: tersimpan di perangkat ini.","Hors connexion. Continue d’écrire : tout est enregistré sur cet appareil.","Senza connessione. Puoi continuare a scrivere: si salva su questo dispositivo."],
 sig:["Sin conexión. Como invitado, nada se guarda al cerrar.","You’re offline. As a guest, nothing is kept when you close.","已离线。访客模式下，关闭后不会保留任何内容。","لا يوجد اتصال. بصفتك ضيفًا لا يُحفظ شيء عند الإغلاق.","Tidak ada koneksi. Sebagai tamu, tidak ada yang tersimpan saat ditutup.","Hors connexion. En invité, rien n’est conservé à la fermeture.","Senza connessione. Come ospite, alla chiusura non si salva nulla."],
 con:["Conexión recuperada.","You’re back online.","已恢复连接。","عاد الاتصال.","Koneksi kembali.","Connexion rétablie.","Connessione ripristinata."],
 nv:["Hay mejoras nuevas en Lyricist.","There are new improvements in Lyricist.","Lyricist 有新的改进。","هناك تحسينات جديدة في Lyricist.","Ada peningkatan baru di Lyricist.","Il y a des nouveautés dans Lyricist.","Ci sono nuovi miglioramenti in Lyricist."],
 ac:["Actualizar","Update","更新","تحديث","Perbarui","Mettre à jour","Aggiorna"],
 pt:["Idiomas que faltan","Missing languages","缺少的语言","اللغات الناقصة","Bahasa yang belum ada","Langues manquantes","Lingue che mancano"],
 pv:["Nadie ha llegado todavía con un idioma que no tengamos.","Nobody has arrived yet with a language we don’t have.","目前还没有人使用我们未支持的语言。","لم يصل أحد بعد بلغة لا نملكها.","Belum ada yang datang dengan bahasa yang belum kami punya.","Personne n’est encore arrivé avec une langue que nous n’avons pas.","Nessuno è ancora arrivato con una lingua che non abbiamo."],
 pn:["{p} lo han pedido · {a} móviles lo usan","{p} requested it · {a} phones use it","{p} 人请求 · {a} 部手机使用","طلبها {p} · يستخدمها {a} هاتفًا","{p} meminta · {a} ponsel memakainya","{p} demandes · {a} téléphones l’utilisent","{p} l’hanno chiesta · {a} telefoni la usano"],
 pe:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible.","Non è stato possibile caricare."],
 k:["piden Lyricist en otro idioma:","are asking for another language:","请求其他语言：","يطلبون لغة أخرى:","meminta bahasa lain:","demandent une autre langue :","chiedono Lyricist in un’altra lingua:"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,o,i)=>{let s=X[k][i==null?li():i];for(const q in o||{})s=s.replace("{"+q+"}",()=>o[q]);return s};
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SI=["es","ca","gl","eu","en","zh","ar","id","in","fr","it"];
const YA={es:0,en:1,zh:2,ar:3,id:4,in:4,fr:5,it:6};
const LISTA=["pt","de","it","ru","tr","ja","ko","hi","bn","ur","fa","he","vi","th","ms","fil","pl","uk","ro","nl","el","cs","hu","bg","sr","hr","sv","da","nb","fi","ca","gl","eu","sw","ha","yo","ig","am","wo","ln","so","zu","ta","te","mr","pa"];
const cod=l=>{const c=String(l||"").toLowerCase().split(/[-_]/)[0];return /^[a-z]{2,3}$/.test(c)?(c==="iw"?"he":c==="no"||c==="nn"?"nb":c==="tl"?"fil":c):""};
const nombre=(c,en)=>{try{const n=new Intl.DisplayNames([en||c],{type:"language",fallback:"none"}).of(c);if(n)return n.charAt(0).toLocaleUpperCase(c)+n.slice(1)}catch(e){}return c.toUpperCase()};
const falta=()=>{const a=(navigator.languages&&navigator.languages.length?[...navigator.languages]:[navigator.language]).map(cod).filter(Boolean);return a.length&&!a.some(c=>SI.includes(c))?a[0]:""};

const K="lyricist-idioma",lee=()=>{let r=null;try{r=JSON.parse(localStorage.getItem(K))}catch(e){}r=r&&typeof r==="object"?r:{};r.v=r.v||[];r.p=r.p||[];r.q=r.q||[];r.h=r.h||[];r.a=r.a||[];return r},pon=r=>{try{localStorage.setItem(K,JSON.stringify(r))}catch(e){}};
const noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;
let env=0;const manda=async()=>{const c=window.lyricSB,q=lee().q.slice(0,6);if(env||!q.length||!c||!navigator.onLine)return;env=1;
 try{for(const z of q){const e=await c.rpc("idioma_apunta",{p_codigo:z.slice(2),p_pide:z[0]==="p"});if(e.error)break;const r=lee();r.q=r.q.filter(k=>k!==z);pon(r)}}catch(e){}env=0};
const apunta=(c,pide)=>{const r=lee(),l=pide?r.p:r.v;if(l.includes(c))return;l.push(c);r.q.push((pide?"p-":"v-")+c);pon(r);manda()};

let F="",lib=false,ec="";const miCta=()=>!GUEST&&typeof UID!=="undefined"&&!!UID&&!!window.lyricSB;
const mio=()=>{const a=S.artist||{};return String(a.name||"").trim().slice(0,40)||(a.handle?"@"+String(a.handle).replace(/^@/,"").slice(0,30):"")};
const globo='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.4 3.9 5.3 3.9 8.6s-1.3 6.2-3.9 8.6c-2.6-2.4-3.9-5.3-3.9-8.6s1.3-6.2 3.9-8.6z"/></svg>';
const hoja=m=>{const n=F?nombre(F):"",o=E(n);
 m.innerHTML=`<div class="sheet avp idc"><span class="avc" aria-hidden="true">${globo}</span><h3>${lib?x("e"):x("t",{l:`<bdi lang="${F}">${o}</bdi>`})}</h3>${lib?`<label class="fl idl"><select id="idsel" aria-label="${x("e")}">${LISTA.filter(c=>!SI.includes(c)||["ca","gl","eu"].includes(c)).map(c=>[c,nombre(c)]).sort((a,b)=>a[1].localeCompare(b[1])).map(([c,q])=>`<option value="${c}"${c===F?" selected":""}>${E(q)}</option>`).join("")}</select></label>`:`<p>${x("d")}</p>`}<div class="avb">${miCta()?lee().a.includes(F)?`<button type="button" class="pri" data-a="idquita"><span>${x("aq")}</span></button>`:`<button type="button" class="pri" data-a="idavisa"><span>${x("sa")}</span></button><button type="button" class="pill" data-a="idpide"><span>${x("so")}</span></button>`:`<button type="button" class="pri" data-a="idpide"><span>${x("si",{l:`<bdi>${o}</bdi>`})}</span></button>`}<button type="button" class="pill" data-a="mclose">${x("no")}</button></div><p class="idn">${x(miCta()?"pa":"p")}</p></div>`};
const casa=m=>{const i=YA[ec],n=mio(),l=E(nombre(ec)),ya=(S.lang|0)===i;
 m.innerHTML=`<div class="sheet avp idc" lang="${ec}" dir="${i===3?"rtl":"ltr"}"><span class="avc" aria-hidden="true">${globo}</span><h3>${n?x("hn",{n:`<bdi>${E(n)}</bdi>`},i):x("h0",null,i)}</h3><p>${x("hb",null,i)}${GUEST?"":" "+x("hs",null,i)}</p><div class="avb"><button type="button" class="pri" data-a="idcambia"><span>${ya?x("hv",null,i):x("hc",{l:`<bdi>${l}</bdi>`},i)}</span></button>${ya?"":`<button type="button" class="pill" data-a="mclose">${x("no",null,i)}</button>`}</div></div>`};
window.IDM=Object.assign(window.IDM||{},{idioma:hoja,idcasa:casa});
document.addEventListener("change",e=>{if(e.target.id!=="idsel")return;F=e.target.value;modal()});
let en=0;const guardaAv=async si=>{if(en||!F)return false;en=1;try{const e=await window.lyricSB.rpc("idioma_avisame",{p_codigo:F,p_si:si});if(e.error)throw 0;const q=lee();q.a=q.a.filter(k=>k!==F);if(si)q.a.push(F);pon(q);return true}catch(e){msgErr(x("ae"));return false}finally{en=0}};
Object.assign(A,{
 idavisa:async()=>{const c=F;if(!await guardaAv(true))return;apunta(c,true);V.modal=false;modal();msgOk(x("av",{l:nombre(c)}));window.avisaPide&&avisaPide("en")},
 idquita:async()=>{if(!await guardaAv(false))return;V.modal=false;modal();msgOk(x("aw"))},
 idcambia:()=>{const i=YA[ec],q=lee();q.h.push(ec);pon(q);V.modal=false;modal();if((S.lang|0)===i)return;S.langEl=1;S.lang=i;langPon(S);if(!GUEST)langGuarda();save();applyLang();render()},
 idpide:()=>{const c=F;if(!c)return;apunta(c,true);V.modal=false;modal();msgOk(x("ok",{l:nombre(c)}))},
 idabre:()=>{lib=true;F=falta()||"pt";if(!LISTA.includes(F))LISTA.push(F);V.modal="idioma";modal()}});
window.idiFalta=()=>`<button type="button" class="pill idf" data-a="idabre">${x("f")}</button>`;

const libre=()=>{const g=document.getElementById("gate");return(!g||g.classList.contains("gone"))&&!V.modal&&V.name!=="song"&&!playing&&!document.hidden&&!document.querySelector("#acep,#wel,#tch,#tour,.ovc.in,.xov.in")};
const abreCasa=(c,ya)=>{let n=0;const va=()=>{if(!ya&&!libre()){if(n++<200)setTimeout(va,1500);return}ec=c;V.modal="idcasa";modal();
  const o=setInterval(()=>{if(V.modal==="idcasa")return;clearInterval(o);const q=lee();q.z=Date.now();if((S.lang|0)===YA[ec]&&!q.h.includes(ec))q.h.push(ec);pon(q)},400)};setTimeout(va,ya?0:2500)};
const estrena=async()=>{const K2="lyricist-estrena";try{if(typeof AD==="undefined"||AD.admin!==true||Date.now()-(+localStorage.getItem(K2)||0)<864e5)return;const e=await window.lyricSB.rpc("idioma_estrena",{p_idiomas:Object.fromEntries(Object.keys(YA).map(k=>[k,nombre(k)]))});if(e.error)return;localStorage.setItem(K2,String(Date.now()));if(e.data>0)await window.lyricSB.functions.invoke("send-push",{body:{to_user_id:null,kind:"idioma_si",ref_id:null}})}catch(e){}};
const mira=()=>{const c=falta(),r=lee();
 const h=r.p.concat(r.v).find(q=>q in YA&&!r.h.includes(q));if(h){if(Date.now()-(r.z||0)>30*864e5){abreCasa(h);return}}
 if(!c)return;if(!noMide())apunta(c,false);if(r.p.includes(c)||Date.now()-(r.x||0)<30*864e5)return;
 let n=0;const va=()=>{if(!libre()){if(n++<200)setTimeout(va,1500);return}lib=false;F=c;V.modal="idioma";modal();
  const o=setInterval(()=>{if(V.modal==="idioma")return;clearInterval(o);const q=lee();q.x=Date.now();pon(q)},400)};setTimeout(va,5000)};
const ini=()=>{const g=document.getElementById("gate");if(g&&!g.classList.contains("gone")){setTimeout(ini,1500);return}mira();setTimeout(manda,6000);setTimeout(estrena,15000)};setTimeout(ini,1500);

let to=0,caida=false;const den=()=>{const g=document.getElementById("gate");return!g||g.classList.contains("gone")};
const cae=()=>{clearTimeout(to);to=setTimeout(()=>{if(navigator.onLine||caida||!den())return;caida=true;msg(x(GUEST?"sig":"sin"))},4000)};
addEventListener("offline",cae);if(!navigator.onLine)setTimeout(cae,2500);
addEventListener("online",()=>{clearTimeout(to);if(caida){caida=false;if(den())msgOk(x("con"))}setTimeout(manda,3000)});

window.mejoraLista=()=>{const k="lyricist-mejora";try{if(GUEST||Date.now()-(+localStorage.getItem(k)||0)<864e5)return;localStorage.setItem(k,String(Date.now()))}catch(e){return}
 msg(x("nv"),()=>{try{save()}catch(e){}Promise.resolve(window.lyricSyncFlush&&window.lyricSyncFlush()).catch(()=>{}).then(()=>location.reload())},x("ac"))};

const kt=window.ixKindTxt;if(kt)window.ixKindTxt=k=>k==="idioma"?x("k"):k==="idioma_si"?x("ks"):kt(k);
const n2=window.ix2Notice;window.ix2Notice=n=>{if(n&&n.kind==="idioma"){V.sset="primc";A.settings?A.settings():A.tab(null,"settings");return true}if(n&&n.kind==="idioma_si"){const c=String(n.ref||"").split(" · ").pop();if(c in YA)abreCasa(c,true);return true}return n2?n2(n):false};
const pp=window.primPanel;let D=null;
const cuerpo=()=>D==="e"?`<p class="mut">${x("pe")}</p>`:!D?`<p class="mut grw"><i class="ucw"></i></p>`:!D.length?`<p class="mut">${x("pv")}</p>`:D.map(q=>`<div class="idrw"><b>${E(nombre(q.codigo,LC[li()]))}</b><span>${x("pn",{p:q.pedidos,a:q.vistos})}</span></div>`).join("");
if(pp)window.primPanel=()=>{const h=pp();if(!h)return h;setTimeout(async()=>{try{const r=await window.lyricSB.rpc("idioma_resumen");if(r.error)throw 0;D=r.data||[]}catch(e){if(!Array.isArray(D))D="e"}const c=document.getElementById("idx");if(c)c.innerHTML=cuerpo()},0);
 return h+`<div class="card bkc"><b>${x("pt")}</b><div id="idx" aria-live="polite">${cuerpo()}</div></div>`};
})();
