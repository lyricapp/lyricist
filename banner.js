(function(){
const F={w:1440,h:720,s:30,mb:10},FN="banner-video";
const T={
 t:["Vídeo en Explorar","Video in Explore","探索页视频","فيديو في الاستكشاف","Video di Jelajahi","Vidéo dans Explorer","Video in Esplora"],
  up:["Elegir vídeo","Choose video","选择视频","اختيار فيديو","Pilih video","Choisir une vidéo","Scegli video"],
 ch:["Cambiar vídeo","Change video","更换视频","تغيير الفيديو","Ganti video","Changer de vidéo","Cambia video"],
 fm:["Vale cualquier vídeo: si es largo, pesa mucho o viene en otro formato, lo preparas aquí mismo.","Any video works: if it’s long, heavy or in another format, you get it ready right here.","任何视频都可以：太长、太大或格式不同，都能在这里处理好。","أي فيديو مناسب: إن كان طويلًا أو ثقيلًا أو بصيغة أخرى، تجهّزه هنا مباشرة.","Video apa pun bisa: kalau panjang, besar, atau formatnya lain, siapkan langsung di sini.","Toute vidéo convient : si elle est longue, lourde ou dans un autre format, tu la prépares ici même.","Va bene qualsiasi video: se è lungo, pesante o in un altro formato, lo prepari qui stesso."],
 fr:["Lo que mejor va: MP4 (H.264), {w} × {h}, hasta {s} s. Se ve en casi todos los móviles.","Best: MP4 (H.264), {w} × {h}, up to {s} s. It plays on nearly every phone.","最佳：MP4（H.264），{w} × {h}，最长 {s} 秒，几乎所有手机都能播放。","الأفضل: MP4 (H.264)، {w} × {h}، حتى {s} ث. يعمل على كل الهواتف تقريبًا.","Terbaik: MP4 (H.264), {w} × {h}, maks. {s} dtk. Bisa diputar di hampir semua ponsel.","L’idéal : MP4 (H.264), {w} × {h}, {s} s max. Lisible sur presque tous les téléphones.","L’ideale: MP4 (H.264), {w} × {h}, fino a {s} s. Si vede su quasi tutti i telefoni."],
 ab:["Abriendo el vídeo…","Opening the video…","正在打开视频…","جارٍ فتح الفيديو…","Membuka video…","Ouverture de la vidéo…","Apertura del video…"],
 ti:["Elige el trozo: hasta {s} segundos","Choose the part: up to {s} seconds","选择片段：最长 {s} 秒","اختر المقطع: حتى {s} ثانية","Pilih bagiannya: maks. {s} detik","Choisis le passage : {s} secondes max","Scegli il pezzo: fino a {s} secondi"],
 mv:["Arrastra la imagen para encuadrarla.","Drag the picture to frame it.","拖动画面调整取景。","اسحب الصورة لضبط الإطار.","Geser gambar untuk mengatur bingkainya.","Fais glisser l’image pour la cadrer.","Trascina l’immagine per inquadrarla."],
 ll:["Llenar","Fill","填满","ملء","Penuhi","Remplir","Riempi"],en:["Entero","Whole","完整","كامل","Utuh","Entière","Intero"],
 us:["Usar este trozo","Use this part","使用此片段","استخدم هذا المقطع","Pakai bagian ini","Utiliser ce passage","Usa questo pezzo"],
 pr:["Preparando… {n} %","Getting it ready… {n}%","处理中… {n}%","جارٍ التجهيز… {n}%","Menyiapkan… {n}%","Préparation… {n} %","Preparazione… {n} %"],
 pa:["Parar","Stop","停止","إيقاف","Berhenti","Arrêter","Ferma"],vt:["Ver el trozo","Play this part","播放片段","تشغيل المقطع","Putar bagian ini","Lire le passage","Guarda il pezzo"],
 hi:["Inicio","Start","起点","البداية","Awal","Début","Inizio"],hf:["Final","End","终点","النهاية","Akhir","Fin","Fine"],ho:["Mover el trozo","Move the part","移动片段","تحريك المقطع","Geser bagian","Déplacer le passage","Sposta il pezzo"],
 eC:["Este móvil no sabe leer este vídeo ({c}). Prueba desde el móvil que lo grabó, o guárdalo en MP4 (H.264).","This phone can’t read this video ({c}). Try from the phone that recorded it, or save it as MP4 (H.264).","此手机无法读取该视频（{c}）。请用拍摄它的手机重试，或存为 MP4（H.264）。","لا يستطيع هذا الهاتف قراءة هذا الفيديو ({c}). جرّب من الهاتف الذي صوّره، أو احفظه بصيغة MP4 (H.264).","Ponsel ini tidak bisa membaca video ini ({c}). Coba dari ponsel yang merekamnya, atau simpan sebagai MP4 (H.264).","Ce téléphone ne sait pas lire cette vidéo ({c}). Essaie depuis celui qui l’a filmée, ou enregistre-la en MP4 (H.264).","Questo telefono non riesce a leggere il video ({c}). Prova dal telefono che l’ha registrato, oppure salvalo in MP4 (H.264)."],
 eA:["No se ha podido abrir. Puede que no sea un vídeo o que esté dañado.","It couldn’t be opened. It may be damaged or not a video.","无法打开。文件可能已损坏或不是视频。","تعذر فتحه. قد يكون تالفًا أو ليس فيديو.","Tidak bisa dibuka. Mungkin rusak atau bukan video.","Impossible de l’ouvrir. Le fichier est peut-être abîmé ou n’est pas une vidéo.","Non è stato possibile aprirlo. Forse non è un video o è danneggiato."],
 eK:["No se ha podido preparar. Prueba con un trozo más corto o con otro vídeo.","It couldn’t be prepared. Try a shorter part or another video.","处理失败。请选择更短的片段或其他视频。","تعذر التجهيز. جرّب مقطعًا أقصر أو فيديو آخر.","Gagal disiapkan. Coba bagian yang lebih pendek atau video lain.","La préparation a échoué. Essaie un passage plus court ou une autre vidéo.","Non è stato possibile prepararlo. Prova con un pezzo più corto o con un altro video."],
 eU:["El sonido de este vídeo no se ha podido convertir: irá sin sonido.","This video’s sound couldn’t be converted: it will have no sound.","该视频的声音无法转换，将无声播放。","تعذر تحويل صوت هذا الفيديو: سيُنشر بلا صوت.","Suara video ini tidak bisa dikonversi: videonya akan tanpa suara.","Le son de cette vidéo n’a pas pu être converti : elle sera muette.","L’audio di questo video non si è potuto convertire: andrà senza suono."],
 sg:["Lo importante, dentro de la línea: las esquinas llevan botones.","Keep what matters inside the line: the corners hold buttons.","重要内容请放在线内：四角有按钮。","ضع المهم داخل الخط: الزوايا فيها أزرار.","Letakkan yang penting di dalam garis: sudut berisi tombol.","L’essentiel à l’intérieur du trait : les coins ont des boutons.","L’importante dentro la linea: negli angoli ci sono i pulsanti."],
 nm:["Qué anuncia (para lectores de pantalla)","What it announces (for screen readers)","宣传内容（供屏幕阅读器使用）","ماذا يعلن (لقارئات الشاشة)","Isi pengumuman (untuk pembaca layar)","Ce qu’elle annonce (lecteurs d’écran)","Cosa annuncia (per i lettori di schermo)"],
 pub:["Publicar vídeo","Publish video","发布视频","نشر الفيديو","Terbitkan video","Publier la vidéo","Pubblica video"],
 sub:["Subiendo… {n} %","Uploading… {n}%","上传中… {n}%","جارٍ الرفع… {n}%","Mengunggah… {n}%","Envoi… {n} %","Caricamento… {n} %"],
 mir:["Revisando…","Checking…","检查中…","جارٍ الفحص…","Memeriksa…","Vérification…","Controllo…"],
    eM:["Tiene que ser un MP4 con códec H.264. Es el que se ve en todos los móviles.","It must be an MP4 with the H.264 codec. It’s the one every phone can play.","必须是 H.264 编码的 MP4，所有手机都能播放。","يجب أن يكون MP4 بترميز H.264، فهو يعمل على كل الهواتف.","Harus MP4 dengan codec H.264, yang bisa diputar di semua ponsel.","Il faut un MP4 au codec H.264, lisible sur tous les téléphones.","Deve essere un MP4 con codec H.264. È quello che si vede su tutti i telefoni."],
 eH:["Este vídeo está en HEVC y no se vería en todos los móviles. Expórtalo en H.264.","This video is HEVC, which not every phone can play. Export it as H.264.","此视频为 HEVC 编码，并非所有手机都能播放。请导出为 H.264。","هذا الفيديو بترميز HEVC ولا يعمل على كل الهواتف. صدّره بترميز H.264.","Video ini HEVC dan tidak bisa diputar di semua ponsel. Ekspor sebagai H.264.","Cette vidéo est en HEVC, illisible sur certains téléphones. Exporte-la en H.264.","Questo video è in HEVC e non si vedrebbe su tutti i telefoni. Esportalo in H.264."],
 eV:["El móvil no ha podido abrir el vídeo. Vuelve a elegirlo. ({c})","Your phone couldn’t open the video. Choose it again. ({c})","手机无法打开该视频，请重新选择。（{c}）","تعذر على الهاتف فتح الفيديو. اختره مرة أخرى. ({c})","Ponsel tidak dapat membuka video. Pilih lagi. ({c})","Le téléphone n’a pas pu ouvrir la vidéo. Choisis-la à nouveau. ({c})","Il telefono non è riuscito ad aprire il video. Sceglilo di nuovo. ({c})"],
 eP:["Pesa {n} MB y el máximo son {m} MB.","It’s {n} MB and the limit is {m} MB.","文件为 {n} MB，上限 {m} MB。","الحجم {n} م.ب والحد {m} م.ب.","Ukurannya {n} MB, maksimum {m} MB.","Elle pèse {n} Mo, le maximum est {m} Mo.","Pesa {n} MB e il massimo è {m} MB."],
 eS:["Dura {n} s y el máximo son {s} s.","It’s {n} s long and the limit is {s} s.","时长 {n} 秒，上限 {s} 秒。","مدته {n} ث والحد {s} ث.","Durasinya {n} dtk, maksimum {s} dtk.","Elle dure {n} s, le maximum est {s} s.","Dura {n} s e il massimo è {s} s."],
 eR:["Mide {a} × {b}. Hace falta el doble de ancho que de alto, como {w} × {h}.","It’s {a} × {b}. It must be twice as wide as it is tall, like {w} × {h}.","尺寸为 {a} × {b}。宽度需为高度的两倍，如 {w} × {h}。","أبعاده {a} × {b}. يجب أن يكون العرض ضعف الارتفاع، مثل {w} × {h}.","Ukurannya {a} × {b}. Lebarnya harus dua kali tingginya, seperti {w} × {h}.","Elle fait {a} × {b}. La largeur doit être le double de la hauteur, comme {w} × {h}.","Misura {a} × {b}. Serve il doppio in larghezza rispetto all’altezza, come {w} × {h}."],
 eN:["Elige un vídeo y escribe qué anuncia.","Choose a video and write what it announces.","请选择视频并填写宣传内容。","اختر فيديو واكتب ما يعلن عنه.","Pilih video dan tulis isinya.","Choisis une vidéo et écris ce qu’elle annonce.","Scegli un video e scrivi cosa annuncia."],
 eB:["Elige a dónde lleva el botón, o borra su texto.","Choose where the button goes, or clear its text.","请选择按钮的去向，或清除其文字。","اختر وجهة الزر أو امسح نصه.","Pilih tujuan tombol, atau hapus teksnya.","Choisis où mène le bouton, ou efface son texte.","Scegli dove porta il pulsante, o cancella il suo testo."],
 eT:["Escribe el texto del botón, o elige «{b}».","Write the button text, or choose “{b}”.","请填写按钮文字，或选择“{b}”。","اكتب نص الزر أو اختر «{b}».","Tulis teks tombol, atau pilih “{b}”.","Écris le texte du bouton, ou choisis « {b} ».","Scrivi il testo del pulsante, o scegli «{b}»."],
 eL:["Ya hay 20 vídeos. Borra alguno para subir otro.","There are already 20 videos. Delete one to upload another.","已有 20 个视频。请先删除一个。","يوجد 20 فيديو بالفعل. احذف واحدًا أولًا.","Sudah ada 20 video. Hapus satu dulu.","Il y a déjà 20 vidéos. Supprimes-en une d’abord.","Ci sono già 20 video. Eliminane qualcuno per caricarne un altro."],
 ok:["Vídeo guardado","Video saved","视频已保存","تم حفظ الفيديو","Video tersimpan","Vidéo enregistrée","Video salvato"],del:["Vídeo borrado","Video deleted","视频已删除","تم حذف الفيديو","Video dihapus","Vidéo supprimée","Video eliminato"],
 son:["Activar sonido","Turn sound on","开启声音","تشغيل الصوت","Nyalakan suara","Activer le son","Attiva audio"],sil:["Quitar sonido","Turn sound off","关闭声音","كتم الصوت","Matikan suara","Couper le son","Togli audio"],
  eQ:["No cabe en tu espacio. Libera espacio y vuelve a intentarlo.","It doesn’t fit in your space. Free up space and try again.","你的空间不足。请释放空间后重试。","لا تتسع مساحتك له. حرّر مساحة وحاول مجددًا.","Ruangmu tidak cukup. Bebaskan ruang lalu coba lagi.","Cela ne tient pas dans ton espace. Libère de l’espace et réessaie.","Non entra nel tuo spazio. Libera spazio e riprova."],
 pl:["Reproducir","Play","播放","تشغيل","Putar","Lire","Riproduci"]};
const t=(k,o)=>{let s=T[k][typeof L==="number"&&L>=0&&L<7?L:0]||T[k][0];for(const x in {...F,...o})s=s.split("{"+({mb:"m"}[x]||x)+"}").join(({...F,...o})[x]);return s};
const $id=i=>document.getElementById(i),S1='<path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z"/>',SVG=(p,c)=>`<svg class="i ${c||""}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={son:SVG(S1+'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>'),sil:SVG(S1+'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'),pl:SVG('<path fill="currentColor" d="M8.5 5.8v12.4L18.5 12z"/>')};
const llama=async b=>{const c=window.lyricSB;if(!c)throw Error("sb");const r=await c.functions.invoke(FN,{body:b});if(r.error){let e="fail";try{e=(await r.error.context.json()).error||e}catch(x){}throw Error(e)}if(!r.data||r.data.error)throw Error(r.data&&r.data.error||"fail");return r.data};

const B={l:null,t:0,b:0,n:-1};let io=null;try{localStorage.removeItem("lyricist_ban_off")}catch(e){}
try{const o=JSON.parse(localStorage.getItem("lyricist_ban_l")),e=o?Date.now()-o.at:1/0;if(e<6048e5&&Array.isArray(o.l))B.l=e<72e6?o.l:o.l.map(x=>({...x,video:"",poster:""}))}catch(e){}
const quieto=()=>matchMedia("(prefers-reduced-motion:reduce)").matches||!!(navigator.connection&&navigator.connection.saveData);
function pieza(x){const e=document.createElement("div");e.className="banv";e.setAttribute("role","group");e.setAttribute("aria-label",x.titulo||"");
 e.innerHTML=`<div class="banm"><img alt="" draggable="false"><video muted loop playsinline webkit-playsinline preload="none" tabindex="-1" aria-hidden="true"></video></div><button class="banp" aria-label="${esc(t("pl"))}">${I.pl}</button>${x.boton&&x.destino?`<button class="bang"><span dir="auto">${esc(x.boton)}</span>${ic("next","flip")}</button>`:""}${x.sonido?`<button class="bans" aria-pressed="false" aria-label="${esc(t("son"))}">${I.sil}</button>`:""}`;
 const v=e.querySelector("video"),im=e.querySelector("img"),pb=e.querySelector(".banp"),sb=e.querySelector(".bans");v.muted=true;if(x.poster)im.src=x.poster;else im.remove();
 let ve=false,manual=false;const calla=()=>{v.muted=true;if(sb){sb.innerHTML=I.sil;sb.setAttribute("aria-pressed","false");sb.setAttribute("aria-label",t("son"))}};
 const va=()=>{if(!ve||!x.video||document.hidden||(quieto()&&!manual))return;if(!v.src)v.src=x.video;const p=v.play();p&&p.catch(()=>{if(v.paused&&ve)e.classList.add("para")})},para=()=>{v.pause();calla()};
 v.addEventListener("playing",()=>{e.classList.add("va");e.classList.remove("para")});v.addEventListener("timeupdate",()=>{if(!v.muted&&playing)calla()});v.addEventListener("error",()=>{if(v.src){e.classList.remove("va");e.classList.add("mal")}});
 im.addEventListener("error",()=>im.remove());if(quieto())e.classList.add("para");
 pb.onclick=()=>{manual=true;va()};
 if(sb)sb.onclick=()=>{if(v.muted){if(playing)pause();v.muted=false;sb.innerHTML=I.son;sb.setAttribute("aria-pressed","true");sb.setAttribute("aria-label",t("sil"));manual=true;va()}else calla()};
 e._ver=s=>{ve=s;s?va():para()};e._calla=calla;return e}
document.addEventListener("visibilitychange",()=>document.querySelectorAll(".banv").forEach(e=>{if(document.hidden)e.querySelector("video").pause(),e._calla();else e._ver&&e.dataset.ve==="1"&&e._ver(true)}));
function mira(e){if(!io)io=new IntersectionObserver(a=>a.forEach(z=>{const s=z.isIntersecting&&z.intersectionRatio>=.55;if((z.target.dataset.ve==="1")!==s){z.target.dataset.ve=s?"1":"";z.target._ver(s)}}),{threshold:[0,.55]});io.observe(e)}
function pinta(){const h=$id("expvid");if(!h)return;const l=B.l||[],x=l[Math.max(0,B.n)%(l.length||1)],c=h.firstElementChild;
 if(!x){h.innerHTML="";return}if(c&&c.dataset.id===x.id&&(c._p||!x.poster))return;
 h.innerHTML="";const e=pieza(x);e.dataset.id=x.id;e._p=x.poster;h.append(e);mira(e);
 const g=e.querySelector(".bang");if(g)g.onclick=()=>adGo(x);}
async function carga(){B.n++;pinta();if(B.b||Date.now()-B.t<6e5||!navigator.onLine)return;B.b=1;try{B.l=(await llama({accion:"activos"})).lista||[];B.t=Date.now();try{localStorage.setItem("lyricist_ban_l",JSON.stringify({at:B.t,l:B.l}))}catch(e){}}catch(e){B.t=Date.now()-54e4}B.b=0;pinta()}

const P={f:null,url:"",poster:null,purl:"",seg:0,son:false,ed:null,l:null,on:true,sube:0};
const suelta=()=>{if(P.r){const q=P.r;P.r=null;q.fin()}[P.url,P.purl].forEach(u=>u&&URL.revokeObjectURL(u));Object.assign(P,{f:null,url:"",poster:null,purl:"",seg:0,son:false})};
function panel(){suelta();const x=P.ed,d=x?x.destino||"":"",fin=x&&x.termina_at?new Date(Date.parse(x.termina_at)-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16):"";P.on=x?!!x.activo:true;
 setTimeout(()=>{hueco();const f=$id("banf");if(f)f.onchange=()=>{const a=f.files[0];a&&toma(a).finally(()=>{f.value=""})};},0);
 return `<div class="card adform banf" id="banform"><b>${esc(t("t"))}</b><div id="banh"></div>${x?"":`<p class="banfm">${esc(t("fm"))}<small>${esc(t("fr"))}</small></p>`}<p class="mut banerr" id="bane" role="alert"></p><input id="banf" type="file" accept="video/*,.mkv,.mov,.m4v,.webm,.ts" hidden>
 <label class="fl">${esc(t("nm"))}<input id="ban-titulo" maxlength="120" value="${x?esc(x.titulo):""}"></label>
 ${adOpc("ban",x?x.boton||"":"",d,fin)}
 <div class="row"><button class="pri" id="banpub" data-a="banpub">${ic("send")}<span>${esc(AD.ges?adeq("env"):x?adx("save"):t("pub"))}</span></button>${x?`<button class="pill dgr" data-a="bandel" data-v="${esc(x.id)}">${adx("del")}</button>`:""}</div></div>`}
function hueco(){const h=$id("banh");if(!h)return;h.innerHTML="";const x=P.ed||(P.f?{video:P.url,poster:P.purl,sonido:P.son}:null);
 if(x){const e=pieza({...x,boton:"",destino:""});h.append(e);mira(e);if(P.ed)return;const b=document.createElement("button");b.className="pill bancb";b.textContent=t("ch");b.onclick=()=>$id("banf").click();h.append(b);return}
 h.innerHTML=`<button class="banhu"><i aria-hidden="true"></i><span>${ic("plus")}<b>${esc(t("up"))}</b><small>${esc(t("sg"))}</small></span></button>`;h.firstChild.onclick=()=>$id("banf").click()}
const error=m=>{const e=$id("bane");if(e)e.textContent=m||""};
async function toma(f){error("");suelta();hueco();let m="";
 if(f.size<=F.mb*1048576)try{await directo(f);return}catch(e){m=typeof e==="string"?e:t("eV",{c:e&&e.name||"?"})}
 else m=t("eP",{n:(f.size/1048576).toFixed(1).replace(".",L===1||L===2?".":",")});
 const h=$id("banh");if(!h)return;h.innerHTML=`<div class="banhu banab"><span>${esc(t("ab"))}</span></div>`;
 try{const R=await(await import("./recorta.js")).abre(f,F);if($id("banh")!==h||P.f||P.r){R.cierra();return}taller(R,f)}
 catch(e){if($id("banh")!==h)return;hueco();const c=String(e&&e.message||"");error(c==="viejo"?m:c.startsWith("codec:")?t("eC",{c:({hevc:"HEVC",vp9:"VP9",av1:"AV1"})[c.slice(6)]||c.slice(6).toUpperCase()}):c==="nada"||/format/i.test(c)?t("eA"):navigator.onLine?t("eA"):adx("fail"))}}
function taller(R,f){const h=$id("banh"),max=F.s,min=Math.min(1,R.dur),lar=Math.min(max,R.dur),E={ini:0,len:lar,x:.5,y:.5,entero:false},libre=()=>!E.entero&&(R.mueveX||R.mueveY),url=URL.createObjectURL(f);let ocup=false,muerto=false,ped=0,pint=false,img=null;
 const mm=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"),pc=v=>v/R.dur*100+"%";
 h.innerHTML=`<div class="bant"><div class="banm bantv"><canvas></canvas><video playsinline webkit-playsinline preload="none"></video><button class="bantp" aria-label="${esc(t("vt"))}">${I.pl}</button></div>
 ${R.mueveX||R.mueveY?`<div class="bantf" role="group"><button data-e="" aria-pressed="true">${esc(t("ll"))}</button><button data-e="1" aria-pressed="false">${esc(t("en"))}</button></div><p class="bantm">${esc(t("mv"))}</p>`:""}
 <p class="bantt"><span>${esc(t("ti",{s:max}))}</span><b dir="ltr"></b></p>
 <div class="bans3" dir="ltr"><div class="bansf"></div><i class="bano"></i><i class="bano"></i><div class="banw" role="slider" tabindex="0" aria-label="${esc(t("ho"))}"><u class="bana" role="slider" tabindex="0" aria-label="${esc(t("hi"))}"></u><u class="banz" role="slider" tabindex="0" aria-label="${esc(t("hf"))}"></u></div></div>
 <p class="bantc" dir="ltr"><span>${esc(R.cod)} · ${R.w} × ${R.h} · ${mm(R.dur)}</span> → <b>MP4 (H.264) · ${F.w} × ${F.h}</b></p>
 <div class="row"><button class="pri bantu"><span>${esc(t("us"))}</span></button><button class="pill bantx">${esc(t("ch"))}</button></div></div>`;
 const q=s=>h.querySelector(s),v=q("video"),cv=q("canvas"),tv=q(".bantv"),fr=q(".bans3"),w=q(".banw"),a=q(".bana"),z=q(".banz"),us=q(".bantu"),ot=q(".bantx"),bp=q(".bantp");
 P.r={fin(){muerto=true;R.para();v.removeAttribute("src");v.load();URL.revokeObjectURL(url);setTimeout(()=>R.cierra(),0)}};
 const lugar=()=>{const W=tv.clientWidth,H=tv.clientHeight,e=(E.entero?Math.min:Math.max)(W/R.w,H/R.h),aw=R.w*e,ah=R.h*e;[cv,v].forEach(n=>{n.style.width=aw+"px";n.style.height=ah+"px";n.style.left=(W-aw)*(E.entero?.5:E.x)+"px";n.style.top=(H-ah)*(E.entero?.5:E.y)+"px"});tv.classList.toggle("mueve",libre());return {dx:W-aw,dy:H-ah}};
 const foto=async()=>{ped=1;if(pint)return;pint=true;while(ped&&!muerto){ped=0;const c=await R.cuadro(E.ini+(E.fin?E.len:0)).catch(()=>null);if(c&&!muerto){cv.width=c.width;cv.height=c.height;cv.getContext("2d").drawImage(c,0,0)}}pint=false};
 const cuadra=()=>{w.style.left=pc(E.ini);w.style.width=pc(E.len);const o=h.querySelectorAll(".bano");o[0].style.cssText="left:0;width:"+pc(E.ini);o[1].style.cssText="right:0;width:"+pc(R.dur-E.ini-E.len);q(".bantt b").textContent=mm(E.ini)+" – "+mm(E.ini+E.len)+" · "+Math.round(E.len)+" s";
  [[w,E.ini,0,R.dur-E.len],[a,E.ini,0,E.ini+E.len-min],[z,E.ini+E.len,E.ini+min,R.dur]].forEach(([n,x,l,m])=>{n.setAttribute("aria-valuemin",Math.round(l));n.setAttribute("aria-valuemax",Math.round(m));n.setAttribute("aria-valuenow",Math.round(x));n.setAttribute("aria-valuetext",mm(x))})};
 const alto=()=>{v.pause();tv.classList.remove("suena")};
 const pon=(c,s)=>{alto();const f0=E.ini+E.len;E.fin=c===z;
  if(c===w)E.ini=Math.min(Math.max(0,s),R.dur-E.len);
  else if(c===a){E.ini=Math.min(Math.max(0,s),f0-min);if(f0-E.ini>max)E.len=max;else E.len=f0-E.ini}
  else{const n=Math.min(Math.max(E.ini+min,s),R.dur);if(n-E.ini>max)E.ini=n-max;E.len=n-E.ini}
  cuadra();foto()};
 const arr=(n,ini,mueve)=>{n.addEventListener("touchstart",e=>e.stopPropagation(),{passive:true});n.addEventListener("pointerdown",e=>{if(ocup||e.button>0)return;e.stopPropagation();const d=ini(e);if(!d)return;e.preventDefault();n.setPointerCapture(e.pointerId);const X=e.clientX,Y=e.clientY,m=k=>mueve(d,k.clientX-X,k.clientY-Y),fin=()=>{n.removeEventListener("pointermove",m);n.removeEventListener("pointerup",fin);n.removeEventListener("pointercancel",fin)};n.addEventListener("pointermove",m);n.addEventListener("pointerup",fin);n.addEventListener("pointercancel",fin)})};
 arr(fr,e=>{let c=e.target===a?a:e.target===z?z:w;if(c===w&&!w.contains(e.target)){const r=fr.getBoundingClientRect();pon(w,(e.clientX-r.left)/r.width*R.dur-E.len/2)}return {c,s:c===z?E.ini+E.len:E.ini,k:R.dur/fr.clientWidth}},(d,x)=>pon(d.c,d.s+x*d.k));
 [w,a,z].forEach(n=>n.addEventListener("keydown",e=>{const k={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!k||ocup)return;e.preventDefault();e.stopPropagation();pon(n,(n===z?E.ini+E.len:E.ini)+k*(e.shiftKey?5:1))}));
 arr(tv,e=>!e.target.closest("button")&&libre()&&{x:E.x,y:E.y,...lugar()},(d,x,y)=>{const u=n=>Math.min(1,Math.max(0,n));if(d.dx<-1)E.x=u(d.x+x/d.dx);if(d.dy<-1)E.y=u(d.y+y/d.dy);lugar()});
 h.querySelectorAll(".bantf button").forEach(b=>b.onclick=()=>{if(ocup)return;E.entero=!!b.dataset.e;h.querySelectorAll(".bantf button").forEach(o=>o.setAttribute("aria-pressed",o===b));q(".bantm").style.visibility=E.entero?"hidden":"";lugar()});
 bp.onclick=()=>{if(ocup)return;if(playing)pause();if(!v.src)v.src=url;v.currentTime=E.ini;const p=v.play();p&&p.then(()=>tv.classList.add("suena")).catch(()=>{bp.hidden=true})};
 v.onclick=alto;v.onerror=()=>{if(v.src){alto();bp.hidden=true}};v.ontimeupdate=()=>{if(v.currentTime>=E.ini+E.len-.05)v.currentTime=E.ini;if(!v.muted&&playing)alto()};
 ot.onclick=()=>{if(ocup){R.para();return}$id("banf").click()};
 us.onclick=async()=>{if(ocup)return;ocup=true;alto();error("");h.firstChild.classList.add("ocup");us.disabled=true;const s=us.firstChild;s.textContent=t("pr",{n:0});ot.textContent=t("pa");
  try{const o=await R.convierte(E,n=>{s.textContent=t("pr",{n:Math.round(n*100)})});if(muerto)return;const u=URL.createObjectURL(o.f);P.r.fin();P.r=null;Object.assign(P,{f:o.f,url:u,poster:o.poster,purl:URL.createObjectURL(o.poster),seg:o.seg,son:o.son});hueco();if(o.mudo)error(t("eU"))}
  catch(e){if(muerto)return;ocup=false;h.firstChild.classList.remove("ocup");us.disabled=false;s.textContent=t("us");ot.textContent=t("ch");if(!(e&&/cancel/i.test(e.name+e.message)))error(t("eK"))}};
 lugar();cuadra();foto();new ResizeObserver(()=>{if(!muerto)lugar()}).observe(tv);
 const n=Math.max(6,Math.round((fr.clientWidth||320)/34)),fi=q(".bansf");R.tira(n,c=>{if(muerto)return false;const k=document.createElement("canvas");k.width=c.width;k.height=c.height;k.getContext("2d").drawImage(c,0,0);fi.append(k)}).catch(()=>{});fi.style.setProperty("--n",n)}
async function directo(f){
 try{  const u=new Uint8Array(await f.arrayBuffer()),busca=s=>{const a=[...s].map(c=>c.charCodeAt(0));for(let i=u.indexOf(a[0]);i>=0&&i<u.length;i=u.indexOf(a[0],i+1))if(u[i+1]===a[1]&&u[i+2]===a[2]&&u[i+3]===a[3])return i;return -1};
  if(String.fromCharCode(...u.slice(4,8))!=="ftyp"||(busca("avc1")<0&&busca("avc3")<0))throw t(busca("hvc1")>=0||busca("hev1")>=0?"eH":"eM");
  const url=URL.createObjectURL(f),v=document.createElement("video"),pausa=n=>new Promise(ok=>setTimeout(ok,n));
  v.muted=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.preload="auto";v.style.cssText="position:fixed;left:0;top:0;width:2px;height:1px;opacity:.01;pointer-events:none";document.body.append(v);
  try{await new Promise((ok,no)=>{const c=setTimeout(()=>no(t("eV",{c:"T"})),15000);v.onloadedmetadata=()=>{clearTimeout(c);ok()};v.onerror=()=>{clearTimeout(c);no(t("eV",{c:v.error?v.error.code:0}))};v.src=url;v.load()});
   const a=v.videoWidth,h=v.videoHeight,s=v.duration;if(!(s<=F.s+.5))throw t("eS",{n:Number.isFinite(s)?Math.ceil(s):"∞"});if(!a||Math.abs(a/h-2)>.03)throw t("eR",{a,b:h});
   try{const q=v.play();q&&q.catch(()=>{})}catch(e){}
   for(let i=0;i<30&&v.readyState<2;i++)await pausa(100);
   v.pause();await new Promise(ok=>{const c=setTimeout(ok,3000);v.onseeked=()=>{clearTimeout(c);ok()};v.currentTime=Math.min(.6,s/3)});await pausa(120);
   const c=document.createElement("canvas"),g2=c.getContext("2d");c.width=1080;c.height=540;g2.fillStyle="#1c0f08";g2.fillRect(0,0,1080,540);if(v.readyState>=2)g2.drawImage(v,0,0,1080,540);const p=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.84));if(!p)throw t("eV",{c:"P"});
   Object.assign(P,{f,url,poster:p,purl:URL.createObjectURL(p),seg:s,son:busca("mp4a")>=0})}catch(e){URL.revokeObjectURL(url);throw e}
  finally{v.onerror=null;v.removeAttribute("src");v.load();v.remove()}
  hueco()}finally{}}
const sube=(u,f,ty,n)=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open("PUT",u);x.setRequestHeader("Content-Type",ty);x.setRequestHeader("If-None-Match","*");if(n)x.upload.onprogress=e=>e.lengthComputable&&n(e.loaded/e.total);x.onload=()=>x.status<300?ok():no(Error("put"));x.onerror=x.ontimeout=()=>no(Error("put"));x.timeout=300000;x.send(f)});
async function lista(){try{P.l=(await llama({accion:"todos"})).lista||[];AD.vidMal=false}catch(e){P.l=P.l||[];AD.vidMal=true}filas()}
const filas=()=>{AD.vids=P.l;window.adLista&&adLista()};
const g=i=>($id(i)?.value||"").trim();
Object.assign(A,{
 bantog:async(i,v,b)=>{const r=(P.l||[]).find(x=>x.id===v);if(!r)return;b.disabled=true;try{await llama({...r,accion:"guardar",activo:!r.activo});r.activo=!r.activo;B.t=0}catch(e){msgErr(adx("fail"))}filas()},
 bandel:async(i,v,b)=>{if(!b.dataset.s){b.dataset.s="1";b.textContent=adx("sure");setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=adx("del")}},4000);return}
  b.disabled=true;try{await llama({accion:"borrar",id:v});P.l=(P.l||[]).filter(x=>x.id!==v);B.t=0;B.l=(B.l||[]).filter(x=>x.id!==v);if(P.ed&&P.ed.id===v){P.ed=null;adCerrar()}else filas();msgOk(t("del"))}catch(e){b.disabled=false;msgErr(adx("fail"))}},
 banpub:async(i,v,b)=>{if(P.sube)return;error("");const titulo=g("ban-titulo"),boton=g("ban-boton");let destino=g("ban-destino");if(P.r){error(t("ti",{s:F.s})+" · «"+t("us")+"»");return}if(!titulo||(!P.ed&&!P.f)){error(t("eN"));return}
  if(boton&&!destino){error(t("eB"));return}if(destino&&!boton){error(t("eT",{b:adx("destNone")}));return}
  if(destino==="url"){destino=g("ban-url");if(!/^https:\/\/[^\s]+$/.test(destino)){error(adx("destUrl"));return}}
  const z=g("ban-fin"),c={titulo,boton,destino,activo:P.on,termina_at:z?new Date(z).toISOString():null},s=b.querySelector("span"),s0=s.textContent;b.disabled=true;P.sube=1;
  try{if(P.ed)await llama({...c,accion:"guardar",id:P.ed.id});
   else{s.textContent=t("sub",{n:0});const k=await llama({accion:"firmar",bytes:P.f.size,poster:P.poster.size});await sube(k.poster,P.poster,"image/jpeg");await sube(k.video,P.f,"video/mp4",n=>{s.textContent=t("sub",{n:Math.round(n*100)})});s.textContent=t("mir");await llama({...c,accion:"crear",id:k.id,segundos:P.seg,sonido:P.son})}
   P.ed=null;P.l=null;B.t=0;msgOk(AD.ges?adeq("enviado"):t("ok"));P.sube=0;adCerrar()}
  catch(e){P.sube=0;b.disabled=false;s.textContent=s0;error(e&&e.message==="full"?t("eL"):e&&e.message==="full5"?adeq("tope5"):e&&e.message==="quota"?t("eQ"):adx("fail"))}}});
window.banLoad=carga;window.banPieza=x=>{const e=pieza(x);mira(e);return e};window.banLista=lista;window.banOtra=()=>{B.t=0};window.banPanel=id=>{P.ed=id&&(P.l||[]).find(x=>x.id===id)||null;return panel()};
})();
