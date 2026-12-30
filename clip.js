/* ===== Vídeo para compartir =====
   Un vídeo vertical de 1080 × 1920 con la maqueta, la letra al compás y la marca. Se hace entero en el móvil: nada se sube.
   La luz de la tira avanza con la canción y respira con los graves. */
"use strict";
(()=>{
const P={
 t:["Vídeo para compartir","Video to share","分享视频","فيديو للمشاركة","Video untuk dibagikan","Vidéo à partager"],
 bt:["Hacer un vídeo","Make a video","制作视频","إنشاء فيديو","Buat video","Faire une vidéo"],
 bd:["Vertical, con tu letra al compás","Vertical, with your lyrics in time","竖屏，歌词同步","عمودي وكلماتك متزامنة","Vertikal, lirik mengikuti lagu","Vertical, avec tes paroles en rythme"],
 du:["Duración","Length","时长","المدة","Durasi","Durée"],de:["Desde","From","起点","البداية","Mulai dari","À partir de"],fo:["Fondo","Background","背景","الخلفية","Latar","Fond"],
 m0:["Nogal","Walnut","胡桃木","جوز","Kenari","Noyer"],m1:["Cuero","Leather","皮革","جلد","Kulit","Cuir"],m2:["Rojo","Red","红色","أحمر","Merah","Rouge"],
 le:["Letra","Lyrics","歌词","الكلمات","Lirik","Paroles"],an:["Adelantar la letra","Lyrics earlier","歌词提前","تقديم الكلمات","Majukan lirik","Avancer les paroles"],re:["Retrasar la letra","Lyrics later","歌词延后","تأخير الكلمات","Mundurkan lirik","Retarder les paroles"],
 go:["Crear el vídeo","Create the video","生成视频","أنشئ الفيديو","Buat video","Créer la vidéo"],
 mx:["Preparando el sonido…","Preparing the sound…","正在准备声音…","جارٍ تجهيز الصوت…","Menyiapkan suara…","Préparation du son…"],
 en:["Creando el vídeo. No cierres Lyricist.","Creating the video. Keep Lyricist open.","正在生成视频，请勿关闭 Lyricist。","جارٍ إنشاء الفيديو. لا تغلق Lyricist.","Membuat video. Jangan tutup Lyricist.","Création de la vidéo. Garde Lyricist ouvert."],
 ok:["Listo","Ready","已完成","جاهز","Siap","Prête"],sh:["Compartir o guardar","Share or save","分享或保存","مشاركة أو حفظ","Bagikan atau simpan","Partager ou enregistrer"],
 st:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler"],
 no:["Este navegador no puede crear vídeos. Prueba con Chrome o Safari actualizados.","This browser can’t create videos. Try an up-to-date Chrome or Safari.","此浏览器无法生成视频，请使用最新版 Chrome 或 Safari。","هذا المتصفح لا يستطيع إنشاء الفيديو. جرّب أحدث إصدار من Chrome أو Safari.","Browser ini tidak bisa membuat video. Coba Chrome atau Safari terbaru.","Ce navigateur ne peut pas créer de vidéo. Essaie Chrome ou Safari à jour."],
 er:["No se pudo crear el vídeo. Prueba con uno más corto.","Couldn’t create the video. Try a shorter one.","无法生成视频，请缩短时长再试。","تعذّر إنشاء الفيديو. جرّب مدة أقصر.","Video tidak bisa dibuat. Coba yang lebih pendek.","Impossible de créer la vidéo. Essaie plus court."],
 sl:["Sin letra saldrán solo el título y la marca.","Without lyrics, only the title and brand appear.","没有歌词时仅显示标题和品牌。","بلا كلمات يظهر العنوان والعلامة فقط.","Tanpa lirik, hanya judul dan merek yang tampil.","Sans paroles, seuls le titre et la marque apparaissent."]};
const x=k=>{const l=S.lang|0;return P[k][l>=0&&l<6?l:0]};
const W=1080,H=1920,FPS=30,X0=90,X1=900;/* a la derecha, TikTok y Reels ponen sus botones */
const C={k:"",beat:"",ini:0,des:0,len:30,mat:0,mix:null,seg:null,L:[],T:[],au:null,url:"",ph:"",pct:0,blob:null,job:0,raf:0,tex:null};window.CLIP=C;
const carga=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const lienzo=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const sv=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
let fuente=null;const FN='"Clip Lyricist",system-ui,sans-serif';
const letraF=()=>fuente||(fuente=(async()=>{try{const f=new FontFace("Clip Lyricist","url(./fcov/inter-v1.woff2)",{weight:"100 900"});await f.load();document.fonts.add(f)}catch(e){}})());

/* ---------- el decorado: el material a su tamaño real, nunca estirado ---------- */
async function decorado(mat){
 const c=lienzo(W,H),g=c.getContext("2d"),i=await carga(["./tex-nogal-v2.webp","./tex-telacuero-v1.webp","./tex-telaterciopelo-v1.webp"][mat]);
 if(mat===0){/* dos tablas, con su junta */
  g.drawImage(i,60,0,W,960,0,0,W,960);g.save();g.translate(W,960);g.scale(-1,1);g.drawImage(i,940,12,W,960,0,0,W,960);g.restore();
  g.globalCompositeOperation="multiply";g.fillStyle="#9a5a30";g.fillRect(0,0,W,H);g.globalCompositeOperation="source-over";
  g.fillStyle="rgba(8,3,1,.85)";g.fillRect(0,958,W,3);g.fillStyle="rgba(255,205,150,.16)";g.fillRect(0,961,W,1.5)}
 else{g.save();g.transform(0,1,1,0,0,0);g.drawImage(i,0,0,H,W,0,0,H,W);g.restore()}
 /* luz cálida arriba a la izquierda; el centro, tranquilo para la letra */
 g.globalCompositeOperation="multiply";let q=g.createRadialGradient(200,60,60,420,760,1650);q.addColorStop(0,"#fff0dc");q.addColorStop(.28,mat?"#a99484":"#a88a74");q.addColorStop(.6,mat?"#51443d":"#4f3c31");q.addColorStop(1,"#1c130e");g.fillStyle=q;g.fillRect(0,0,W,H);
 q=g.createLinearGradient(0,380,0,1330);q.addColorStop(0,"#fff");q.addColorStop(.25,"#8d8580");q.addColorStop(.75,"#8d8580");q.addColorStop(1,"#fff");g.fillStyle=q;g.fillRect(0,380,W,950);
 g.globalCompositeOperation="source-over";return c}
const YL=1386,LH=16;/* la tira */
function halo(){const c=lienzo(W,760),g=c.getContext("2d");g.save();g.translate((X0+X1)/2,380);g.scale(1,.5);const q=g.createRadialGradient(0,0,0,0,0,680);[[0,.62],[.12,.44],[.28,.26],[.48,.12],[.72,.04],[1,0]].forEach(([a,b])=>q.addColorStop(a,`rgba(255,158,74,${b})`));g.fillStyle=q;g.fillRect(-900,-800,1800,1600);g.restore();return c}
async function marca(){try{const s=LWM.W.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="1469" height="460" ').replace(/var\(--wmf,([^)]*)\)/g,"$1");return await carga("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s))}catch(e){return null}}
async function prepara(){await letraF();const s=song(),mat=C.mat,[bg,mk,cv]=await Promise.all([decorado(mat),marca(),carga(covG(s)).catch(()=>null)]);return{mat,bg,mk,cv,ha:halo(),ti:(s.title||"").trim()||t("untitled"),ar:(S.artist&&S.artist.name||"").trim()}}

/* ---------- la letra: se parte en renglones una vez ---------- */
const TAM=80,INT=94,HUE=46;
function renglones(){const g=lienzo(8,8).getContext("2d");g.font=`800 ${TAM}px ${FN}`;let y=0;
 const parte=(U,sep,m)=>{const o=[];let q="";for(const w of U){const p=q?q+sep+w:w;if(q&&g.measureText(p).width>m){o.push(q);q=w}else q=p}if(q)o.push(q);return o};
 C.R=C.L.map(s=>{/* chino y japonés se parten por letra; lo demás, por palabra, con renglones parejos y sin partir nunca una palabra */
  const cj=/[\u3040-\u30ff\u3400-\u9fff]/.test(s)&&!/\s/.test(s),U=cj?[...s]:s.split(/\s+/),sep=cj?"":" ",m=X1-X0;let o=parte(U,sep,m);if(o.length>1)for(let k=m-20;k>m*.45;k-=20){const p=parte(U,sep,k);if(p.length>o.length||p.some(l=>g.measureText(l).width>m))break;o=p}
  const an=Math.max(...o.map(l=>g.measureText(l).width)),e=Math.min(1,m/an);
  const r={o,y,e,h:o.length*INT,rtl:/[\u0590-\u08ff]/.test(s)};y+=r.h+HUE;return r})}
/* graves del trozo, suavizados: suben rápido y caen despacio */
function graves(b){const d=b.getChannelData(0),sr=b.sampleRate,n=Math.ceil(b.duration*FPS)+1,o=new Float32Array(n),k=1-Math.exp(-6.283*140/sr);let z=0;for(let i=0;i<n;i++){let e=0;const a=Math.floor(i*sr/FPS),f=Math.min(d.length,Math.floor((i+1)*sr/FPS));for(let j=a;j<f;j++){z+=k*(d[j]-z);e+=z*z}o[i]=Math.sqrt(e/Math.max(1,f-a))}
 const m=[...o].sort((a,b)=>a-b)[Math.floor(n*.96)]||1;let v=0;for(let i=0;i<n;i++){const q=Math.min(1,o[i]/m);v+=(q-v)*(q>v?.55:.13);o[i]=v}return o}

/* ---------- un fotograma, siempre igual para el mismo segundo ---------- */
function pinta(g,t){const D=C.seg?C.seg.duration:C.len,x0=C.tex;if(!x0)return;const ev=C.gr?C.gr[Math.min(C.gr.length-1,Math.max(0,Math.round(t*FPS)))]:0;
 g.globalAlpha=1;g.drawImage(x0.bg,0,0);
 /* la tira ilumina el material */
 const luz=.6+.4*ev;g.globalCompositeOperation="lighter";g.globalAlpha=luz*(x0.mat===2?.8:1);g.drawImage(x0.ha,0,YL-380);g.globalCompositeOperation="source-over";g.globalAlpha=1;
 /* portada y título */
 const cy=214,cz=176;g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=34;g.shadowOffsetX=8;g.shadowOffsetY=16;g.fillStyle="#120904";g.beginPath();g.roundRect(X0,cy,cz,cz,26);g.fill();g.restore();
 if(x0.cv){const i=x0.cv,m=Math.min(i.naturalWidth,i.naturalHeight);g.save();g.beginPath();g.roundRect(X0,cy,cz,cz,26);g.clip();g.imageSmoothingQuality="high";g.drawImage(i,(i.naturalWidth-m)/2,(i.naturalHeight-m)/2,m,m,X0,cy,cz,cz);g.restore()}
 g.textBaseline="alphabetic";g.direction="ltr";g.textAlign="left";const cabe=(s,p,f)=>{g.font=`${f} ${p}px ${FN}`;if(g.measureText(s).width<=X1-X0-cz-36)return s;while(s.length>1&&g.measureText(s+"…").width>X1-X0-cz-36)s=s.slice(0,-1);return s.trim()+"…"};
 const tx=X0+cz+36;let s=cabe(x0.ti,60,800);g.fillStyle="#fff3e2";g.fillText(s,tx,cy+(x0.ar?82:110));if(x0.ar){s=cabe(x0.ar,38,500);g.fillStyle="rgba(255,226,190,.78)";g.fillText(s,tx,cy+138)}
 /* la letra */
 if(C.R&&C.R.length){const T=C.T,R=C.R,q=t+C.ini-C.des;/* arranca con el verso elegido ya encendido, sin enseñar los de antes */let i=Math.min(C.i0||0,T.length-1);const i0=i;while(i<T.length-1&&T[i+1]<=q+.06)i++;const a=i>i0?sv(T[i]-.06,T[i]+.42,q):1,ya=R[i].y+R[i].h/2,yb=i>i0?R[i-1].y+R[i-1].h/2:ya,sc=yb+(ya-yb)*a,cn=800;
  g.font=`800 ${TAM}px ${FN}`;
  R.forEach((r,j)=>{if(j<i0)return;const y=cn+r.y-sc;if(y>1330||y+r.h<430)return;let o=j===i?.34+.66*a:j===i-1?1-.82*a:j<i?.18:.34;
   r.o.forEach((l,n)=>{const yy=y+n*INT+TAM*.86,m=yy-TAM*.35,f=sv(440,560,m)*(1-sv(1190,1300,m));if(f<=0)return;g.direction=r.rtl?"rtl":"ltr";g.textAlign=r.rtl?"right":"left";const px=r.rtl?X1:X0;if(r.e<1)g.font=`800 ${TAM*r.e}px ${FN}`;
    g.globalAlpha=o*f*.55;g.fillStyle="#0a0401";g.fillText(l,px+2,yy+4);g.globalAlpha=o*f;g.fillStyle="#fff6e9";g.fillText(l,px,yy);if(r.e<1)g.font=`800 ${TAM}px ${FN}`})});g.globalAlpha=1;g.direction="ltr";g.textAlign="left"}
 /* la tira: un surco en el material y la luz dentro */
 const w=X1-X0,p=Math.min(1,Math.max(0,t/D)),r=LH/2;g.fillStyle="rgba(255,214,165,.2)";g.beginPath();g.roundRect(X0-5,YL-4,w+10,LH+10,r+5);g.fill();g.fillStyle="#0e0603";g.beginPath();g.roundRect(X0-5,YL-5,w+10,LH+9,r+5);g.fill();
 g.save();g.beginPath();g.roundRect(X0,YL,w,LH,r);g.clip();g.fillStyle="rgba(255,166,82,.2)";g.fillRect(X0,YL,w,LH);const e=X0+w*p,gr=g.createLinearGradient(e-90,0,e+26,0);gr.addColorStop(0,"#ffb866");gr.addColorStop(.72,"#fff1d6");gr.addColorStop(1,"rgba(255,190,110,0)");g.globalAlpha=.8+.2*ev;g.fillStyle=gr;g.fillRect(X0,YL,Math.max(0,e-X0+26),LH);g.restore();g.globalAlpha=1;
 /* la marca */
 if(x0.mk){g.globalAlpha=.96;g.drawImage(x0.mk,X0-6,YL+66,284,284*460/1469);g.globalAlpha=1}
 g.font=`600 34px ${FN}`;g.textAlign="right";g.fillStyle="rgba(255,226,190,.8)";g.fillText("lyricist.es",X1,YL+122);g.textAlign="left"}
Object.assign(C,{pinta,prepara,renglones,graves,W,H,FPS});

/* ---------- el trozo de sonido ---------- */
function corta(){const m=C.mix,sr=m.sampleRate;C.ini=Math.max(0,Math.min(C.ini,Math.max(0,m.duration-3)));const n=Math.max(1,Math.min(m.length-Math.floor(C.ini*sr),Math.round(C.len*sr))),a=Math.floor(C.ini*sr),b=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:sr}),f1=a?Math.round(sr*.25):1,f2=Math.min(n,Math.round(sr*.9)),cola=a+n<m.length-sr*.05;
 for(let c=0;c<2;c++){const d=m.getChannelData(Math.min(c,m.numberOfChannels-1)).slice(a,a+n);for(let i=0;i<f1&&i<n;i++)d[i]*=i/f1;if(cola)for(let i=0;i<f2;i++)d[n-1-i]*=i/f2;b.copyToChannel(d,c)}return b}
async function trozo(){const j=C.job;suelta();C.blob=null;C.seg=corta();C.gr=graves(C.seg);const w=await tkWav(C.seg);if(j!==C.job)return;
 const au=C.au||new Audio();if(!C.au){C.au=au;mediaOwn(au,song().title||x("t"));au._xt={name:x("t")+" · "+(song().title||""),cover:covG(song())};["play","pause","ended"].forEach(e=>au.addEventListener(e,()=>{boton();if(e==="play")vivo()}));au.addEventListener("seeked",()=>vivo())}
 au._pk=mkPeaks(C.seg);C.url=URL.createObjectURL(w);au.src=C.url;C.ph="";modal()}
function suelta(){if(C.au)C.au.pause();if(C.url){URL.revokeObjectURL(C.url);C.url=""}}
const boton=()=>{const b=document.getElementById("clp");if(b&&C.au)b.innerHTML=ic(C.au.paused?"play":"pause")};
function vivo(){cancelAnimationFrame(C.raf);const c=document.getElementById("clc");if(!c||!C.tex)return;const g=c.getContext("2d");if(C.ph==="en"){g.setTransform(1,0,0,1,0,0);g.scale(c.width/W,c.height/H);pinta(g,0);g.setTransform(1,0,0,1,0,0);return}g.setTransform(c.width/W,0,0,c.height/H,0,0);pinta(g,C.au&&C.url?C.au.currentTime:0);if(C.au&&!C.au.paused)C.raf=requestAnimationFrame(vivo)}

/* ---------- crear el MP4 ---------- */
async function crea(){const j=++C.job,ok=()=>j===C.job&&V.modal==="clip";if(C.au)C.au.pause();cancelAnimationFrame(C.raf);C.ph="en";C.pct=0;modal();let wl=null,out=null;try{wl=await navigator.wakeLock.request("screen")}catch(e){}
 try{const M=await import("./mb.js");let e=1;if(!await M.canEncodeVideo("avc",{width:W,height:H,bitrate:6e6})){e=2/3;if(!await M.canEncodeVideo("avc",{width:720,height:1280,bitrate:3e6}))throw Error("viejo")}
  if(!await M.canEncodeAudio("aac"))await M.aac();const c=lienzo(W*e,H*e),g=c.getContext("2d",{alpha:false});g.setTransform(e,0,0,e,0,0);
  out=new M.Output({format:new M.Mp4OutputFormat({fastStart:"in-memory"}),target:new M.BufferTarget()});const v=new M.CanvasSource(c,{codec:"avc",bitrate:e===1?6e6:3e6,keyFrameInterval:2}),a=new M.AudioBufferSource({codec:"aac",bitrate:192e3});out.addVideoTrack(v,{frameRate:FPS});out.addAudioTrack(a);await out.start();
  const n=Math.max(1,Math.floor(C.seg.duration*FPS));await Promise.all([a.add(C.seg).then(()=>a.close()),(async()=>{for(let i=0;i<n;i++){if(!ok())throw Error("cancel");pinta(g,i/FPS);await v.add(i/FPS,1/FPS);if(i%6===0){C.pct=i/n;const f=document.getElementById("clf");const u=document.getElementById("clc");if(u)u.getContext("2d").drawImage(c,0,0,u.width,u.height);if(f)f.style.transform=`scaleX(${C.pct.toFixed(3)})`;const q=document.getElementById("clq");if(q)q.textContent=Math.round(C.pct*100)+" %";await new Promise(r=>setTimeout(r))}}v.close()})()]);
  await out.finalize();if(!ok())return;C.blob=new Blob([out.target.buffer],{type:"video/mp4"});C.ph="ok"}
 catch(e){try{out&&await out.cancel()}catch(q){}if(!ok())return;console.warn("clip",e);C.ph=e&&e.message==="viejo"?"no":"er"}finally{try{wl&&wl.release()}catch(e){}}modal()}

/* ---------- pantalla ---------- */
const seg=(a,arr,c,al,dis)=>`<div class="seg2" role="group" aria-label="${al}">${arr.map(([v,l])=>`<button class="${v===c?"on":""}" aria-pressed="${v===c}" data-a="${a}" data-v="${v}"${dis?" disabled":""}>${l}</button>`).join("")}</div>`;
/* hacer vídeos: solo con el plan completo */
window.clipFila=k=>!esPro()?"":`<button class="clf" data-a="clip" data-id="${k}"><span class="sm1"><b>${x("bt")}</b><span class="mut">${x("bd")}</span></span>${ic("share")}</button>`;
function hoja(m){if(!song()||!C.k){V.modal=false;modal();return}const w=C.ph==="mx",e=C.ph==="en",r=w||e,g=C.L.length;
 m.innerHTML=`<div class="sheet clip"><div class="row" style="justify-content:space-between"><button class="ib" data-a="clipb" aria-label="${t("back")}">${ic("back","flip")}</button><b>${x("t")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>
 <div class="clg"><div class="clv"><canvas id="clc" width="360" height="640" aria-hidden="true"></canvas>${r?"":`<button class="ib" id="clp" data-a="clipo" aria-label="${t("play")||"▶"}">${ic("play")}</button>`}</div>
 <div class="clo"${r?" inert":""}><span class="mut">${x("du")}</span>${seg("cliplen",[[15,"15 s"],[30,"30 s"],[60,"60 s"]],C.len,x("du"))}<span class="mut">${x("fo")}</span>${seg("clipmat",[0,1,2].map(i=>[i,x("m"+i)]),C.mat,x("fo"))}
 ${g?`<label><span class="mut">${x("de")}</span><select data-c="clipini">${C.L.map((s,i)=>`<option value="${i}"${i===C.i0?" selected":""}>${esc(s)}</option>`).join("")}</select></label><div class="cld"><span class="mut">${x("le")}</span><span class="mqsy"><button class="ib sm" data-a="clipdes" data-v="0.1" aria-label="${x("re")}">−</button><b dir="ltr">${C.des>0?"−":C.des<0?"+":""}${Math.abs(C.des).toFixed(1)} s</b><button class="ib sm" data-a="clipdes" data-v="-0.1" aria-label="${x("an")}">+</button></span></div>`:`<p class="mut hn">${x("sl")}</p>`}</div></div>
 <div class="clz">${r?`<p class="mut hn" role="status">${x(w?"mx":"en")} ${e?'<b id="clq">0 %</b>':""}</p><div class="atprog"><i id="clf"${w?' class="clw"':""}></i></div>${e?`<button class="pill" data-a="clipx">${x("st")}</button>`:""}`
 :C.ph==="ok"?`<p class="mut hn" role="status">${x("ok")} · MP4 · ${(C.blob.size/1048576).toFixed(1)} MB</p><button class="pri" data-a="clipsh">${ic("share")}${x("sh")}</button>`
 :`${C.ph==="no"||C.ph==="er"?`<p class="mut hn warn">${x(C.ph)}</p>`:""}<button class="pri" data-a="clipgo">${x("go")}</button>`}</div></div>`;
 instWire(m);vivo()}
window.IDM=Object.assign(window.IDM||{},{clip:hoja});
const cierra=()=>{if(!C.k)return;C.job++;cancelAnimationFrame(C.raf);suelta();if(C.au){C.au.removeAttribute("src");C.au.load();if(XT===C.au)xEnd();C.au=null}C.k="";C.mix=C.seg=C.tex=C.blob=C.gr=null};
const md=modal;modal=function(){md.apply(this,arguments);if(V.modal!=="clip"&&V.modal!=="file")cierra();xSync()};
Object.assign(A,{
 clip:async id=>{const s=song();if(!esPro()||!s||TK.rec||TK.cd)return;const k=(s.takes||[]).find(q=>q.id===id),bs=(s.beats||[]).filter(b=>b&&S.lib.some(l=>l.id===b));if(!k||!bs.length){msg(t("maqNeed"));return}
  const beat=[k.beat,curId,bs[0]].find(b=>bs.includes(b));stopTake();if(playing)pause();cierra();const j=++C.job,ok=()=>j===C.job&&V.modal==="clip",R=k.rate||1,vs=k.off==null?(k.in||0):k.off/R;
  Object.assign(C,{k:k.id,beat,des:0,ph:"mx",i0:0});const z=cabTiempos(beat,vs*R);C.L=z.L;C.T=z.T.map(q=>q/R);
  if(C.L.length){let i=C.T.findIndex(q=>q>=vs-.35);C.i0=i<0?0:i;C.ini=Math.max(0,Math.max(vs,C.T[C.i0])-.6)}else C.ini=Math.max(0,vs-.6);V.modal="clip";modal();
  try{C.tex=await prepara();if(!ok())return;renglones();vivo();const m=await tkMix(k,ok,{beat,part:"all"});if(!m||!ok())return;C.mix=m;await trozo()}catch(e){if(!ok())return;console.warn("clip",e);C.ph="er";modal()}},
 clipb:()=>{const k=C.k;if(k)A.maq(k)},
 clipo:()=>{const a=C.au;if(!a)return;if(a.paused){audSes("playback");a.play().catch(()=>{})}else a.pause()},
 cliplen:(id,v)=>{if(!C.mix||C.len===+v)return;C.len=+v;C.job++;trozo()},
 clipmat:async(id,v)=>{C.mat=+v;C.blob=null;C.ph="";modal();const q=await prepara();if(V.modal==="clip"&&C.mat===q.mat){C.tex=q;vivo()}},
 clipdes:(id,v)=>{C.des=Math.max(-3,Math.min(3,Math.round((C.des+ +v)*10)/10));C.blob=null;C.ph="";const p=C.au&&!C.au.paused;modal();if(p)vivo();boton()},
 clipgo:()=>{if(C.seg)crea()},clipx:()=>{C.job++;C.ph="";modal()},
 clipsh:()=>{if(C.blob)saveFile(safeN(song().title||"Lyricist")+" - Lyricist.mp4",C.blob)}});
FASTA.add("clipdes");
document.addEventListener("change",e=>{const q=e.target;if(!q.dataset||q.dataset.c!=="clipini"||!C.mix)return;C.i0=+q.value;C.ini=Math.max(0,C.T[C.i0]-.6);C.job++;trozo()});
})();
