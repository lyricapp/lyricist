/* Vídeo anunciado en Explorar (2:1) y su ranura para subirlo en Ajustes > Anuncios. Los archivos y la lista los da la función
   banner-video. El vídeo entra sin sonido, solo se mueve mientras se ve y nunca suena a la vez que el reproductor. */
(function(){
const F={w:1440,h:720,s:30,mb:10},FN="banner-video";
const T={
 t:["Vídeo en Explorar","Video in Explore","探索页视频","فيديو في الاستكشاف","Video di Jelajahi","Vidéo dans Explorer"],
  up:["Elegir vídeo","Choose video","选择视频","اختيار فيديو","Pilih video","Choisir une vidéo"],
 ch:["Cambiar vídeo","Change video","更换视频","تغيير الفيديو","Ganti video","Changer de vidéo"],
 fm:["{w} × {h} · MP4 · hasta {s} s · {m} MB","{w} × {h} · MP4 · up to {s} s · {m} MB","{w} × {h} · MP4 · 最长 {s} 秒 · {m} MB","{w} × {h} · MP4 · حتى {s} ث · {m} م.ب","{w} × {h} · MP4 · maks. {s} dtk · {m} MB","{w} × {h} · MP4 · {s} s max · {m} Mo"],
 sg:["Lo importante, dentro de la línea: las esquinas llevan botones.","Keep what matters inside the line: the corners hold buttons.","重要内容请放在线内：四角有按钮。","ضع المهم داخل الخط: الزوايا فيها أزرار.","Letakkan yang penting di dalam garis: sudut berisi tombol.","L’essentiel à l’intérieur du trait : les coins ont des boutons."],
 nm:["Qué anuncia (para lectores de pantalla)","What it announces (for screen readers)","宣传内容（供屏幕阅读器使用）","ماذا يعلن (لقارئات الشاشة)","Isi pengumuman (untuk pembaca layar)","Ce qu’elle annonce (lecteurs d’écran)"],
 pub:["Publicar vídeo","Publish video","发布视频","نشر الفيديو","Terbitkan video","Publier la vidéo"],
 sub:["Subiendo… {n} %","Uploading… {n}%","上传中… {n}%","جارٍ الرفع… {n}%","Mengunggah… {n}%","Envoi… {n} %"],
 mir:["Revisando…","Checking…","检查中…","جارٍ الفحص…","Memeriksa…","Vérification…"],
    eM:["Tiene que ser un MP4 con códec H.264. Es el que se ve en todos los móviles.","It must be an MP4 with the H.264 codec. It’s the one every phone can play.","必须是 H.264 编码的 MP4，所有手机都能播放。","يجب أن يكون MP4 بترميز H.264، فهو يعمل على كل الهواتف.","Harus MP4 dengan codec H.264, yang bisa diputar di semua ponsel.","Il faut un MP4 au codec H.264, lisible sur tous les téléphones."],
 eH:["Este vídeo está en HEVC y no se vería en todos los móviles. Expórtalo en H.264.","This video is HEVC, which not every phone can play. Export it as H.264.","此视频为 HEVC 编码，并非所有手机都能播放。请导出为 H.264。","هذا الفيديو بترميز HEVC ولا يعمل على كل الهواتف. صدّره بترميز H.264.","Video ini HEVC dan tidak bisa diputar di semua ponsel. Ekspor sebagai H.264.","Cette vidéo est en HEVC, illisible sur certains téléphones. Exporte-la en H.264."],
 eV:["El móvil no ha podido abrir el vídeo. Vuelve a elegirlo. ({c})","Your phone couldn’t open the video. Choose it again. ({c})","手机无法打开该视频，请重新选择。（{c}）","تعذر على الهاتف فتح الفيديو. اختره مرة أخرى. ({c})","Ponsel tidak dapat membuka video. Pilih lagi. ({c})","Le téléphone n’a pas pu ouvrir la vidéo. Choisis-la à nouveau. ({c})"],
 eP:["Pesa {n} MB y el máximo son {m} MB.","It’s {n} MB and the limit is {m} MB.","文件为 {n} MB，上限 {m} MB。","الحجم {n} م.ب والحد {m} م.ب.","Ukurannya {n} MB, maksimum {m} MB.","Elle pèse {n} Mo, le maximum est {m} Mo."],
 eS:["Dura {n} s y el máximo son {s} s.","It’s {n} s long and the limit is {s} s.","时长 {n} 秒，上限 {s} 秒。","مدته {n} ث والحد {s} ث.","Durasinya {n} dtk, maksimum {s} dtk.","Elle dure {n} s, le maximum est {s} s."],
 eR:["Mide {a} × {b}. Hace falta el doble de ancho que de alto, como {w} × {h}.","It’s {a} × {b}. It must be twice as wide as it is tall, like {w} × {h}.","尺寸为 {a} × {b}。宽度需为高度的两倍，如 {w} × {h}。","أبعاده {a} × {b}. يجب أن يكون العرض ضعف الارتفاع، مثل {w} × {h}.","Ukurannya {a} × {b}. Lebarnya harus dua kali tingginya, seperti {w} × {h}.","Elle fait {a} × {b}. La largeur doit être le double de la hauteur, comme {w} × {h}."],
 eN:["Elige un vídeo y escribe qué anuncia.","Choose a video and write what it announces.","请选择视频并填写宣传内容。","اختر فيديو واكتب ما يعلن عنه.","Pilih video dan tulis isinya.","Choisis une vidéo et écris ce qu’elle annonce."],
 eB:["Elige a dónde lleva el botón, o borra su texto.","Choose where the button goes, or clear its text.","请选择按钮的去向，或清除其文字。","اختر وجهة الزر أو امسح نصه.","Pilih tujuan tombol, atau hapus teksnya.","Choisis où mène le bouton, ou efface son texte."],
 eT:["Escribe el texto del botón, o elige «{b}».","Write the button text, or choose “{b}”.","请填写按钮文字，或选择“{b}”。","اكتب نص الزر أو اختر «{b}».","Tulis teks tombol, atau pilih “{b}”.","Écris le texte du bouton, ou choisis « {b} »."],
 eL:["Ya hay 20 vídeos. Borra alguno para subir otro.","There are already 20 videos. Delete one to upload another.","已有 20 个视频。请先删除一个。","يوجد 20 فيديو بالفعل. احذف واحدًا أولًا.","Sudah ada 20 video. Hapus satu dulu.","Il y a déjà 20 vidéos. Supprimes-en une d’abord."],
 ok:["Vídeo guardado","Video saved","视频已保存","تم حفظ الفيديو","Video tersimpan","Vidéo enregistrée"],del:["Vídeo borrado","Video deleted","视频已删除","تم حذف الفيديو","Video dihapus","Vidéo supprimée"],
 son:["Activar sonido","Turn sound on","开启声音","تشغيل الصوت","Nyalakan suara","Activer le son"],sil:["Quitar sonido","Turn sound off","关闭声音","كتم الصوت","Matikan suara","Couper le son"],
  pl:["Reproducir","Play","播放","تشغيل","Putar","Lire"],cer:["Quitar vídeo","Dismiss video","关闭视频","إخفاء الفيديو","Tutup video","Masquer la vidéo"]};
const t=(k,o)=>{let s=T[k][typeof L==="number"&&L>=0&&L<6?L:0]||T[k][0];for(const x in {...F,...o})s=s.split("{"+({mb:"m"}[x]||x)+"}").join(({...F,...o})[x]);return s};
const $id=i=>document.getElementById(i),S1='<path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z"/>',SVG=(p,c)=>`<svg class="i ${c||""}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={son:SVG(S1+'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>'),sil:SVG(S1+'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'),pl:SVG('<path fill="currentColor" d="M8.5 5.8v12.4L18.5 12z"/>')};
const llama=async b=>{const c=window.lyricSB;if(!c)throw Error("sb");const r=await c.functions.invoke(FN,{body:b});if(r.error){let e="fail";try{e=(await r.error.context.json()).error||e}catch(x){}throw Error(e)}if(!r.data||r.data.error)throw Error(r.data&&r.data.error||"fail");return r.data};

/* ---- Explorar ---- */
const B={l:null,t:0,b:0,fuera:null,cerrado:0};let io=null;
const fuera=()=>{if(!B.fuera){B.fuera=new Set();try{const a=JSON.parse(localStorage.getItem("lyricist_ban_off")||"[]");Array.isArray(a)&&a.forEach(x=>B.fuera.add(x))}catch(e){}}return B.fuera};
const quieto=()=>matchMedia("(prefers-reduced-motion:reduce)").matches||!!(navigator.connection&&navigator.connection.saveData);
/* una sola pieza, la misma en Explorar y en la vista previa */
function pieza(x,prev){const e=document.createElement("div");e.className="banv";e.setAttribute("role","group");e.setAttribute("aria-label",x.titulo||"");
 e.innerHTML=`<img alt="" draggable="false"><video muted loop playsinline webkit-playsinline preload="none" tabindex="-1" aria-hidden="true"></video><button class="banp" aria-label="${esc(t("pl"))}">${I.pl}</button>${x.boton&&x.destino?`<button class="bang"><span dir="auto">${esc(x.boton)}</span>${ic("next","flip")}</button>`:""}${x.sonido?`<button class="bans" aria-pressed="false" aria-label="${esc(t("son"))}">${I.sil}</button>`:""}${prev?"":`<button class="banx" aria-label="${esc(t("cer"))}">${ic("x")}</button>`}`;
 const v=e.querySelector("video"),im=e.querySelector("img"),pb=e.querySelector(".banp"),sb=e.querySelector(".bans");v.muted=true;im.src=x.poster||"";
 let ve=false,manual=false;const calla=()=>{v.muted=true;if(sb){sb.innerHTML=I.sil;sb.setAttribute("aria-pressed","false");sb.setAttribute("aria-label",t("son"))}};
 const va=()=>{if(!ve||document.hidden||(quieto()&&!manual))return;if(!v.src)v.src=x.video;const p=v.play();p&&p.catch(()=>{if(v.paused&&ve)e.classList.add("para")})},para=()=>{v.pause();calla()};
 v.addEventListener("playing",()=>{e.classList.add("va");e.classList.remove("para")});v.addEventListener("timeupdate",()=>{if(!v.muted&&playing)calla()});v.addEventListener("error",()=>{if(v.src){e.classList.remove("va");e.classList.add("mal")}});
 im.addEventListener("error",()=>im.remove());if(quieto())e.classList.add("para");
 pb.onclick=()=>{manual=true;va()};
 if(sb)sb.onclick=()=>{if(v.muted){if(playing)pause();v.muted=false;sb.innerHTML=I.son;sb.setAttribute("aria-pressed","true");sb.setAttribute("aria-label",t("sil"));manual=true;va()}else calla()};
 e._ver=s=>{ve=s;s?va():para()};e._calla=calla;return e}
document.addEventListener("visibilitychange",()=>document.querySelectorAll(".banv").forEach(e=>{if(document.hidden)e.querySelector("video").pause(),e._calla();else e._ver&&e.dataset.ve==="1"&&e._ver(true)}));
function mira(e){if(!io)io=new IntersectionObserver(a=>a.forEach(z=>{const s=z.isIntersecting&&z.intersectionRatio>=.55;if((z.target.dataset.ve==="1")!==s){z.target.dataset.ve=s?"1":"";z.target._ver(s)}}),{threshold:[0,.55]});io.observe(e)}
function pinta(){const h=$id("expvid");if(!h)return;const x=B.cerrado?null:(B.l||[]).find(y=>!fuera().has(y.id)),c=h.firstElementChild;
 if(!x){if(c&&!c.classList.contains("sale"))h.innerHTML="";return}if(c&&c.dataset.id===x.id)return;
 h.innerHTML="";const e=pieza(x);e.dataset.id=x.id;h.append(e);mira(e);
 const g=e.querySelector(".bang");if(g)g.onclick=()=>adGo(x);
 e.querySelector(".banx").onclick=()=>{fuera().add(x.id);B.cerrado=1;try{localStorage.setItem("lyricist_ban_off",JSON.stringify([...fuera()].slice(-60)))}catch(z){}e._ver(false);e.style.height=e.offsetHeight+"px";e.classList.add("sale");requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.height="0px"}));setTimeout(()=>{h.innerHTML=""},420)}}
async function carga(){B.cerrado=0;pinta();if(B.b||Date.now()-B.t<6e5||!navigator.onLine)return;B.b=1;try{B.l=(await llama({accion:"activos"})).lista||[];B.t=Date.now()}catch(e){B.t=Date.now()-54e4}B.b=0;pinta()}

/* ---- Ajustes > Anuncios ---- */
const P={f:null,url:"",poster:null,purl:"",seg:0,son:false,ed:null,l:null,on:true,sube:0};
const suelta=()=>{[P.url,P.purl].forEach(u=>u&&URL.revokeObjectURL(u));Object.assign(P,{f:null,url:"",poster:null,purl:"",seg:0,son:false})};
function panel(){suelta();const x=P.ed,d=x?x.destino||"":"",fin=x&&x.termina_at?new Date(Date.parse(x.termina_at)-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16):"";P.on=x?!!x.activo:true;
 setTimeout(()=>{hueco();const f=$id("banf");if(f)f.onchange=()=>{const a=f.files[0];a&&toma(a).finally(()=>{f.value=""})};},0);
 return `<div class="card adform banf" id="banform"><b>${esc(t("t"))}</b><div id="banh"></div><p class="banfm">${esc(t("fm"))}</p><p class="mut banerr" id="bane" role="alert"></p><input id="banf" type="file" accept="video/mp4" hidden>
 <label class="fl">${esc(t("nm"))}<input id="ban-titulo" maxlength="120" value="${x?esc(x.titulo):""}"></label>
 ${adOpc("ban",x?x.boton||"":"",d,fin)}
 <div class="row"><button class="pri" id="banpub" data-a="banpub">${ic("send")}<span>${esc(AD.ges?adeq("env"):x?adx("save"):t("pub"))}</span></button>${x?`<button class="pill dgr" data-a="bandel" data-v="${esc(x.id)}">${adx("del")}</button>`:""}</div></div>`}
function hueco(){const h=$id("banh");if(!h)return;h.innerHTML="";const x=P.ed||(P.f?{video:P.url,poster:P.purl,sonido:P.son}:null);
 if(x){const e=pieza({...x,boton:"",destino:""},true);h.append(e);mira(e);if(P.ed)return;const b=document.createElement("button");b.className="pill bancb";b.textContent=t("ch");b.onclick=()=>$id("banf").click();h.append(b);return}
 h.innerHTML=`<button class="banhu"><i aria-hidden="true"></i><span>${ic("plus")}<b>${esc(t("up"))}</b><small>${esc(t("sg"))}</small></span></button>`;h.firstChild.onclick=()=>$id("banf").click()}
const error=m=>{const e=$id("bane");if(e)e.textContent=m||""};
/* se comprueba antes de subir: así un vídeo que no se vería en algún móvil no llega a publicarse */
async function toma(f){error("");suelta();hueco();const b=$id("banpub");
 try{if(f.size>F.mb*1048576)throw t("eP",{n:(f.size/1048576).toFixed(1).replace(".",L===1||L===2?".":",")});
  const u=new Uint8Array(await f.arrayBuffer()),busca=s=>{const a=[...s].map(c=>c.charCodeAt(0));for(let i=u.indexOf(a[0]);i>=0&&i<u.length;i=u.indexOf(a[0],i+1))if(u[i+1]===a[1]&&u[i+2]===a[2]&&u[i+3]===a[3])return i;return -1};
  if(String.fromCharCode(...u.slice(4,8))!=="ftyp"||(busca("avc1")<0&&busca("avc3")<0))throw t(busca("hvc1")>=0||busca("hev1")>=0?"eH":"eM");
  const url=URL.createObjectURL(f),v=document.createElement("video"),pausa=n=>new Promise(ok=>setTimeout(ok,n));
  /* el iPhone solo da las medidas hasta que el vídeo se reproduce: se arranca en silencio para tener la imagen,
     y si ni así la da (ahorro de batería), la portada es un fondo liso: el vídeo es bueno igualmente */
  v.muted=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.preload="auto";v.style.cssText="position:fixed;left:0;top:0;width:2px;height:1px;opacity:.01;pointer-events:none";document.body.append(v);
  try{await new Promise((ok,no)=>{const c=setTimeout(()=>no(t("eV",{c:"T"})),15000);v.onloadedmetadata=()=>{clearTimeout(c);ok()};v.onerror=()=>{clearTimeout(c);no(t("eV",{c:v.error?v.error.code:0}))};v.src=url;v.load()});
   const a=v.videoWidth,h=v.videoHeight,s=v.duration;if(!(s<=F.s+.5))throw t("eS",{n:Number.isFinite(s)?Math.ceil(s):"∞"});if(!a||Math.abs(a/h-2)>.03)throw t("eR",{a,b:h});
   try{const q=v.play();q&&q.catch(()=>{})}catch(e){}
   for(let i=0;i<30&&v.readyState<2;i++)await pausa(100);
   v.pause();await new Promise(ok=>{const c=setTimeout(ok,3000);v.onseeked=()=>{clearTimeout(c);ok()};v.currentTime=Math.min(.6,s/3)});await pausa(120);
   const c=document.createElement("canvas"),g2=c.getContext("2d");c.width=1080;c.height=540;g2.fillStyle="#1c0f08";g2.fillRect(0,0,1080,540);if(v.readyState>=2)g2.drawImage(v,0,0,1080,540);const p=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.84));if(!p)throw t("eV",{c:"P"});
   Object.assign(P,{f,url,poster:p,purl:URL.createObjectURL(p),seg:s,son:busca("mp4a")>=0})}catch(e){URL.revokeObjectURL(url);throw e}
  finally{v.onerror=null;v.removeAttribute("src");v.load();v.remove()}
  hueco()}catch(e){error(typeof e==="string"?e:t("eV",{c:e&&e.name||"?"}))}}
const sube=(u,f,ty,n)=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open("PUT",u);x.setRequestHeader("Content-Type",ty);if(n)x.upload.onprogress=e=>e.lengthComputable&&n(e.loaded/e.total);x.onload=()=>x.status<300?ok():no(Error("put"));x.onerror=x.ontimeout=()=>no(Error("put"));x.timeout=300000;x.send(f)});
async function lista(){try{P.l=(await llama({accion:"todos"})).lista||[];AD.vidMal=false}catch(e){P.l=P.l||[];AD.vidMal=true}filas()}
const filas=()=>{AD.vids=P.l;window.adLista&&adLista()};
const g=i=>($id(i)?.value||"").trim();
Object.assign(A,{
 bantog:async(i,v,b)=>{const r=(P.l||[]).find(x=>x.id===v);if(!r)return;b.disabled=true;try{await llama({...r,accion:"guardar",activo:!r.activo});r.activo=!r.activo;B.t=0}catch(e){msgErr(adx("fail"))}filas()},
 bandel:async(i,v,b)=>{if(!b.dataset.s){b.dataset.s="1";b.textContent=adx("sure");setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=adx("del")}},4000);return}
  b.disabled=true;try{await llama({accion:"borrar",id:v});P.l=(P.l||[]).filter(x=>x.id!==v);B.t=0;B.l=(B.l||[]).filter(x=>x.id!==v);if(P.ed&&P.ed.id===v){P.ed=null;adCerrar()}else filas();msgOk(t("del"))}catch(e){b.disabled=false;msgErr(adx("fail"))}},
 banpub:async(i,v,b)=>{if(P.sube)return;error("");const titulo=g("ban-titulo"),boton=g("ban-boton");let destino=g("ban-destino");if(!titulo||(!P.ed&&!P.f)){error(t("eN"));return}
  if(boton&&!destino){error(t("eB"));return}if(destino&&!boton){error(t("eT",{b:adx("destNone")}));return}
  if(destino==="url"){destino=g("ban-url");if(!/^https:\/\/[^\s]+$/.test(destino)){error(adx("destUrl"));return}}
  const z=g("ban-fin"),c={titulo,boton,destino,activo:P.on,termina_at:z?new Date(z).toISOString():null},s=b.querySelector("span"),s0=s.textContent;b.disabled=true;P.sube=1;
  try{if(P.ed)await llama({...c,accion:"guardar",id:P.ed.id});
   else{s.textContent=t("sub",{n:0});const k=await llama({accion:"firmar",bytes:P.f.size,poster:P.poster.size});await sube(k.poster,P.poster,"image/jpeg");await sube(k.video,P.f,"video/mp4",n=>{s.textContent=t("sub",{n:Math.round(n*100)})});s.textContent=t("mir");await llama({...c,accion:"crear",id:k.id,segundos:P.seg,sonido:P.son})}
   P.ed=null;P.l=null;B.t=0;msgOk(AD.ges?adeq("enviado"):t("ok"));P.sube=0;adCerrar()}
  catch(e){P.sube=0;b.disabled=false;s.textContent=s0;error(e&&e.message==="full"?t("eL"):e&&e.message==="full5"?adeq("tope5"):adx("fail"))}}});
window.banLoad=carga;window.banPieza=x=>{const e=pieza(x,true);mira(e);return e};window.banLista=lista;window.banOtra=()=>{B.t=0};window.banPanel=id=>{P.ed=id&&(P.l||[]).find(x=>x.id===id)||null;return panel()};
})();
