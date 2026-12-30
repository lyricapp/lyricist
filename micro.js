/* ===== El micrófono =====
   Con cuál se graba y cómo. Sin esto manda el sistema: con auriculares puestos suele pasar al suyo, que por
   Bluetooth suena a llamada. Aquí se ven todos los que el móvil deja ver, se elige uno y se recuerda.
   La voz se pide natural (sin filtros de llamada) siempre que el beat no salga por el altavoz. */
"use strict";
(()=>{
const P={
 t:["Micrófono","Microphone","麦克风","الميكروفون","Mikrofon","Micro"],
 d:["Con cuál quieres grabar","Which one to record with","选择录音用的麦克风","أيّها تريد التسجيل به","Yang mana untuk merekam","Lequel utiliser pour enregistrer"],
 auto:["Automático","Automatic","自动","تلقائي","Otomatis","Auto"],
 autoD:["El USB si hay uno; si no, el integrado. Nunca el Bluetooth.","USB if there is one; otherwise built-in. Never Bluetooth.","有 USB 用 USB，否则用内置，绝不用蓝牙。","USB إن وُجد، وإلا المدمج. لا بلوتوث أبدًا.","USB jika ada; jika tidak, bawaan. Tidak pernah Bluetooth.","L’USB s’il y en a un ; sinon l’intégré. Jamais le Bluetooth."],
 int:["Integrado","Built-in","内置","المدمج","Bawaan","Intégré"],
 intD:["El de este dispositivo","The one in this device","本设备自带","الموجود في هذا الجهاز","Milik perangkat ini","Celui de cet appareil"],
 cab:["Auriculares con cable","Wired headphones","有线耳机","سماعات سلكية","Headphone kabel","Écouteurs filaires"],
 cabD:["El del cable","The one on the cable","线控上的麦克风","الموجود على السلك","Yang ada di kabel","Celui du câble"],
 bt:["Bluetooth","Bluetooth","蓝牙","بلوتوث","Bluetooth","Bluetooth"],
 btD:["Suena a llamada y también empeora lo que oyes","Sounds like a phone call and also worsens what you hear","音质如通话，听到的声音也会变差","يبدو كمكالمة ويُضعف ما تسمعه أيضًا","Terdengar seperti telepon dan menurunkan suara yang kamu dengar","Son de téléphone, et ce que tu entends se dégrade aussi"],
 usb:["USB","USB","USB","USB","USB","USB"],
 usbD:["Conectado por cable","Connected by cable","通过线缆连接","متصل بسلك","Terhubung lewat kabel","Connecté par câble"],
 extD:["Conectado ahora","Connected now","当前已连接","متصل الآن","Terhubung sekarang","Connecté"],
 cas:["Llevo auriculares","I’m wearing headphones","我戴着耳机","أضع سماعات","Saya memakai headphone","Je porte un casque"],
 casD:["Tu voz se graba natural. Sin ellos, se limpia el beat que sale por el altavoz y la voz pierde algo de cuerpo.","Your voice is recorded natural. Without them, the beat from the speaker is cleaned out and the voice loses some body.","人声原样录制。不戴时会去除扬声器传出的伴奏，人声会略显单薄。","يُسجَّل صوتك طبيعيًا. بدونها يُزال الإيقاع الخارج من مكبّر الصوت ويفقد صوتك بعض امتلائه.","Suaramu direkam alami. Tanpa itu, beat dari speaker dibersihkan dan suara jadi sedikit tipis.","Ta voix est enregistrée telle quelle. Sans casque, le beat du haut-parleur est nettoyé et la voix perd un peu de corps."],
 nat:["Voz natural","Natural voice","原声","صوت طبيعي","Suara alami","Voix naturelle"],
 pro:["Con filtro de llamada","With call filter","带通话滤波","مع مرشّح المكالمات","Dengan filter telepon","Avec filtre d’appel"],
 tel:["calidad de llamada","phone-call quality","通话音质","جودة مكالمة","kualitas telepon","qualité d’appel"],
 oye:["Probar el micrófono","Test the microphone","测试麦克风","جرّب الميكروفون","Tes mikrofon","Tester le micro"],
 hab:["Habla: la barra se mueve con este micrófono","Speak: the bar moves with this microphone","说话：指示条随此麦克风变化","تكلّم: يتحرك الشريط مع هذا الميكروفون","Bicaralah: batang bergerak sesuai mikrofon ini","Parle : la barre bouge avec ce micro"],
 and:["En Android a veces decide el sistema. Da un toque suave junto a cada micrófono y mira cuál mueve la barra.","On Android the system sometimes decides. Tap gently next to each microphone and see which one moves the bar.","在 Android 上有时由系统决定。轻敲各麦克风旁，看哪个使指示条变化。","في أندرويد يقرر النظام أحيانًا. انقر برفق قرب كل ميكروفون وانظر أيّها يحرّك الشريط.","Di Android kadang sistem yang menentukan. Ketuk pelan di dekat tiap mikrofon dan lihat mana yang menggerakkan batang.","Sur Android, le système décide parfois. Tapote près de chaque micro et regarde lequel fait bouger la barre."],
 uno:["Ahora solo hay este. Si conectas otro, aparecerá aquí.","Only this one for now. Connect another and it will show here.","目前仅此一个。连接其他麦克风后会显示在这里。","هذا فقط الآن. إن وصلت آخر فسيظهر هنا.","Sekarang hanya ini. Jika menyambungkan yang lain, akan muncul di sini.","Seul celui-ci pour l’instant. Branche-en un autre et il apparaîtra ici."],
 fal:["«{n}» no está conectado. Se graba con otro.","“{n}” isn’t connected. Recording with another one.","“{n}”未连接，将使用其他麦克风录音。","«{n}» غير متصل. سيُسجَّل بغيره.","“{n}” tidak terhubung. Merekam dengan yang lain.","« {n} » n’est pas connecté. Enregistrement avec un autre."],
 son:["Micrófono Lyricist","Lyricist microphone","Lyricist 麦克风","ميكروفون Lyricist","Mikrofon Lyricist","Micro Lyricist"],
 sonD:["Le da a tu voz el carácter de un gran micrófono: cuerpo, claridad y calor. La toma original no se toca.","Gives your voice the character of a great microphone: body, clarity and warmth. The original take stays untouched.","让人声拥有优质麦克风的质感：饱满、清晰、温暖。原始录音不会改动。","يمنح صوتك طابع ميكروفون عظيم: امتلاء ووضوح ودفء. ويبقى التسجيل الأصلي كما هو.","Memberi suaramu karakter mikrofon hebat: tebal, jernih, dan hangat. Rekaman asli tidak diubah.","Donne à ta voix le caractère d’un grand micro : corps, clarté et chaleur. La prise d’origine reste intacte."],
 cor:["El micrófono se ha cortado. Se guarda lo grabado hasta ahí.","The microphone cut out. What was recorded so far is being saved.","麦克风中断，已录内容会保存。","انقطع الميكروفون. يُحفظ ما سُجّل حتى الآن.","Mikrofon terputus. Rekaman sampai di sini disimpan.","Le micro s’est coupé. Ce qui est enregistré est conservé."]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<6?l:0];return n==null?q:q.replace("{n}",n)};
const K="lyricist-micro",md=navigator.mediaDevices;
const M=window.MIC={L:[],q:null,cas:null,st:null,info:null,ask:0,job:0,tm:0,fal:""};
const quiere=()=>{if(M.q)return M.q;try{M.q=JSON.parse(localStorage.getItem(K)||"null")}catch(e){}return M.q=M.q&&M.q.k?M.q:{k:"auto"}};

/* qué es cada uno: el navegador solo da un nombre, en el idioma del sistema o en inglés */
const tipo=n=>/bluetooth|hands-?free|airpods|\bbuds|galaxy buds|freebuds|earbuds|\bbeats\b|\bjbl\b|\bbose\b|\bjabra\b|soundcore|\btws\b|\bw[hf]-\d|蓝牙|بلوتوث/i.test(n)?"bt"
 :/usb|scarlett|focusrite|\br[øo]de\b|shure|yeti|motu|behringer|lightning audio/i.test(n)&&!/earpods/i.test(n)?"usb"
 :/iphone|ipad|built-?in|internal|speakerphone|integrad|interno|int[ée]gr|bawaan|内置|內建|المدمج|macbook|smartphone|earpiece/i.test(n)&&!/headset mic/i.test(n)?"int"
 :/headset|headphone|earpods|wired|auricular|casque|[ée]couteur|kabel|耳机|耳機|سماع/i.test(n)?"cab":"ext";
/* Android repite el del teléfono dos veces («Speakerphone» y «Headset earpiece»); los alias del sistema no son micrófonos */
async function mira(){if(!md||!md.enumerateDevices)return M.L;let a=[];try{a=(await md.enumerateDevices()).filter(d=>d.kind==="audioinput"&&d.label&&d.deviceId)}catch(e){}
 const r=a.filter(d=>!/^(default|communications)$/.test(d.deviceId)).map(d=>({id:d.deviceId,n:d.label,k:tipo(d.label)}));
 M.L=r.filter(d=>!(/^headset earpiece$/i.test(d.n)&&r.some(q=>/^speakerphone$/i.test(q.n))));return M.L}
const casAuto=()=>M.L.some(d=>d.k==="bt"||d.k==="cab"||d.k==="usb");
const cascos=()=>M.cas==null?casAuto():M.cas;
/* el que toca: el elegido si sigue conectado; si no, el automático */
function toca(){const q=quiere(),L=M.L,au=()=>L.find(d=>d.k==="usb")||L.find(d=>d.k==="int")||null;M.fal="";if(q.k==="auto")return au();
 const d=L.find(d=>d.id===q.id)||L.find(d=>d.n===q.n)||(q.k!=="ext"?L.find(d=>d.k===q.k):null);if(!d&&L.length)M.fal=q.n;return d||au()}
/* uso: false = solo voz; true = con el beat sonando; "nota" = hablar (comentarios), ahí el filtro ayuda */
M.prep=async uso=>{await mira();const d=toca();return{id:d&&M.L.length>1?d.id:"",ec:uso==="nota"||!!uso&&!cascos(),sabe:M.L.length>0}};
/* lo que el navegador dice que ha dado, no lo que se pidió */
M.anota=(st,q)=>{const a=st.getAudioTracks()[0];let s={};try{s=a.getSettings()||{}}catch(e){}M.info={ec:s.echoCancellation==null?q.ec:!!s.echoCancellation,sr:s.sampleRate||0,n:a.label||"",id:s.deviceId||""};
 /* se desenchufa, entra una llamada u otra app se lo queda: se cierra la toma con lo que ya hay */
 let z=0;const corta=()=>{if(TK.stream===st&&TK.rec){recStop();msg(x("cor"))}};a.addEventListener("ended",corta);a.addEventListener("mute",()=>{clearTimeout(z);z=setTimeout(()=>{if(a.muted)corta()},1500)});a.addEventListener("unmute",()=>clearTimeout(z))};
/* con qué se escucha cuenta para el retraso: el mismo micrófono no llega igual por altavoz que por Bluetooth */
M.oido=()=>M.L.some(d=>d.k==="bt")?"|bt":M.L.some(d=>d.k==="cab"||d.k==="usb")?"|cable":"";
M.bt=()=>M.L.some(d=>d.k==="bt");

/* ---------- probar: el nivel en directo, sin grabar nada ---------- */
const visto=()=>V.modal==="takes"&&V.tkt==="g"&&!!window.CAB&&CAB.op==="mic"&&!document.hidden;
const pinta=()=>{if(visto()&&!TK.rec&&!TK.cd)modal()};
window.micCalla=()=>{M.job++;M.ask=0;clearInterval(M.tm);if(M.st){M.st.getTracks().forEach(t=>t.stop());M.st=null;gbFin()}};
async function prueba(){if(TK.rec||TK.cd||TK.ask)return;stopTake();if(playing)pause();micCalla();const j=M.job+1,q0=performance.now();V.mic="";
 const fin=micWait(k=>{if(M.job===j){V.mic=k;pinta()}});let st;M.ask=1;
 try{const p=micStream(!!(TK.wb&&buf));/* micStream suelta la prueba anterior y estrena turno */M.ask=1;pinta();st=await p}catch(e){fin();if(M.job===j){M.ask=0;micFail(e,performance.now()-q0)}return}
 fin();if(M.job!==j||!visto()){st.getTracks().forEach(t=>t.stop());if(M.job===j)M.ask=0;return}
 M.ask=0;V.mic="";M.st=st;await mira();
 try{const cx=gbMotor();await gbVivo(cx);if(M.st!==st){cx.close().catch(()=>{});return}gbMide(st,cx)}catch(e){}
 const t0=performance.now();M.tm=setInterval(()=>{if(!visto()||performance.now()-t0>45e3){micCalla();audSes("auto");pinta()}},400);pinta()}

/* ---------- el micrófono Lyricist, asomado ----------
   Es una pieza modelada en 3D y fotografiada girando. Quieto son dos fotos: el cuerpo y su luz. El giro completo
   (17 posturas) solo se descarga si el movimiento 3D está puesto. La cápsula se enciende con la voz. */
const FW=360,FH=598,NP=17,COLS=6,Z=window.MICRO3D={c:null,g:null,f:{},lv:0,to:0,gx:0,gy:0,raf:0,ya:""};
const foto=n=>{if(!Z.f[n]){const i=Z.f[n]=new Image();i.onload=()=>{i.ok=1;dibuja()};i.onerror=()=>{delete Z.f[n]};i.src="./tex-micro"+n+"-v1.webp"}return Z.f[n].ok?Z.f[n]:null};
function dibuja(){const c=Z.c;if(!c||!c.isConnected)return;const g=Z.g||(Z.g=c.getContext("2d"));if(!g)return;const gira=Math.abs(Z.gx)>.004&&!window.LITE,G=gira&&foto("giro"),GL=gira&&foto("girol"),F=foto("frente"),L=foto("luz");
 /* entre dos posturas no se funden fotos (la malla saldría doble): se coge la más cercana y su superficie se corre por tiras
    lo que falta de giro, como en un cilindro: mucho en el centro, nada en los bordes */
 const pon=(im,sola,a)=>{g.globalAlpha=a;if(sola){g.drawImage(im,0,0);return}const p=(NP-1)/2*(1+Math.max(-1,Math.min(1,Z.gx))),k=Math.round(p),d=(p-k)*.02618*168,X=k%COLS*FW,Y=Math.floor(k/COLS)*FH;
  for(let x=0;x<FW;x+=8){const u=(x+4-180)/168,m=d*Math.sqrt(Math.max(0,1-u*u));g.drawImage(im,X+Math.max(0,Math.min(FW-8,x-m)),Y,8,FH,x,0,8,FH)}};
 g.globalCompositeOperation="source-over";g.globalAlpha=1;g.clearRect(0,0,FW,FH);if(G)pon(G,false,1);else if(F)pon(F,true,1);else return;
 if(F&&Z.lv>.01&&(GL||L)){g.globalCompositeOperation="lighter";G&&GL?pon(GL,false,Z.lv):pon(L||GL,!!L,Z.lv);
  /* la luz no debe pintar fuera de la silueta */g.globalCompositeOperation="destination-in";g.globalAlpha=1;g.drawImage(F,0,0)}
 /* el arco de luz de detrás roza los cantos del micro: cálido, siguiendo la cúpula y luego los lados */
 g.globalCompositeOperation="source-atop";g.globalAlpha=1;for(const[q,a]of[[g.createRadialGradient(180,183,118,180,183,178),[0,0,360,183]],[g.createLinearGradient(0,0,360,0),[0,183,360,FH]]]){const L=a[1]>0,p=L?[[.03,.3],[.048,.09],[.1,0],[.9,0],[.952,.09],[.97,.3]]:[[0,0],[.55,0],[.8,.09],[.93,.3]];for(const[u,o]of p)q.addColorStop(u,`rgba(255,172,96,${o})`);g.fillStyle=q;g.fillRect(...a)}
 g.globalCompositeOperation="source-over";const h=c.closest(".mcbt").querySelector(".mcpa");if(h){/* la luz llega a la tarjeta y, al inclinar, la pared del fondo se desplaza menos que el micro */const[s,l]=h.children;l.style.opacity=Math.min(1,Z.lv).toFixed(3);s.style.transform=l.style.transform=`translateX(${(-Z.gx*7).toFixed(2)}px)`}c.style.transform=`translateY(${(2+Z.gy*2).toFixed(2)}px)`}
function late(n){Z.raf=0;const b=TK.rec||M.st?.2:TK.cd?.12:0,to=Math.max(b,TK.rec||M.st?b+Z.to*.8:0),d=to-Z.lv;Z.to*=.9;Z.lv=Math.abs(d)<.004?to:Z.lv+d*(d>0?.42:.13);if(!n||RIT.va(n)||Z.lv===to)dibuja();if((b||Z.lv>.004)&&Z.c&&Z.c.isConnected&&!document.hidden)Z.raf=requestAnimationFrame(late)}
const anda=()=>{if(!Z.raf)Z.raf=requestAnimationFrame(late)};
window.micLuz=v=>{if(v>Z.to)Z.to=v;anda()};
window.micGiro=(x,y)=>{Z.gx=x;Z.gy=y;if(Z.c&&Z.c.isConnected&&!Z.raf)dibuja()};
/* el lienzo es siempre el mismo: la hoja se vuelve a escribir a menudo y así no parpadea ni vuelve a subir */
window.micMonta=m=>{const h=m.querySelector(".mcbt");if(!h){Z.ya="";return}if(!Z.c){const c=Z.c=document.createElement("canvas");c.width=FW;c.height=FH;c.setAttribute("aria-hidden","true")}
 h.lastElementChild.append(Z.c);foto("frente");foto("luz");if(!Z.ya&&!matchMedia("(prefers-reduced-motion:reduce)").matches)h.classList.add("sube");Z.ya=1;dibuja();anda()};
window.micBoton=(on,tx)=>`<div class="mcbt" role="button" tabindex="0" data-a="rec" aria-label="${tx}" aria-pressed="${on}"><div class="mcpa" aria-hidden="true"><i></i><i></i></div><div class="lzar" aria-hidden="true"><i></i></div><div></div></div>`;
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("mcbt")){e.preventDefault();e.target.click()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Z.c&&Z.c.isConnected)anda()});
window.micSon=()=>swR("mixpm",MIX().pm?0:1,x("son"),x("sonD"),!!MIX().pm);

/* ---------- pantalla ---------- */
const nom=d=>d.k==="int"?x("int"):d.k==="cab"?x("cab"):d.k==="bt"&&/^bluetooth headset$/i.test(d.n)?x("bt"):d.k==="usb"&&/^usb( audio)?$/i.test(d.n)?x("usb"):d.n;
const breve=()=>{const d=M.L.length?toca():null,q=quiere();return d?nom(d):q.k==="auto"?x("auto"):q.k==="int"?x("int"):q.k==="cab"?x("cab"):q.n||x("t")};
window.micChip=()=>`<button class="mich" data-a="mipan" aria-expanded="${CAB.op==="mic"}" aria-label="${x("t")}: ${esc(breve())}">${ic("mic")}<span>${esc(breve())}</span></button>`;
const fila=(v,n,d,on,ya)=>`<button class="mirw${on?" on":""}" role="radio" aria-checked="${on}" data-a="misel" data-v="${esc(v)}"><i class="mira"></i><span class="sm1"><b><bdi>${esc(n)}</bdi></b><small>${d}</small></span>${ya?`<em>${ic("mic")}</em>`:""}</button>`;
window.micPanel=()=>{const L=M.L,q=quiere(),d=L.length?toca():null,el=q.k!=="auto"&&!M.fal&&d?d.id:"auto",i=M.info,vivo=!!M.st;
 return `<div class="mipn"><div><b>${x("t")}</b><p class="mut hn" role="status">${vivo&&i?`${x(i.ec?"pro":"nat")}${i.sr?` · <bdi>${(i.sr/1000).toFixed(1).replace(".0","")} kHz</bdi>`:""}${i.sr&&i.sr<=24000?" · "+x("tel"):""}`:x("d")}</p></div><div class="milt" role="radiogroup" aria-label="${x("t")}">${fila("auto",x("auto"),x("autoD"),el==="auto",false)}${L.map(m=>fila(m.id,nom(m),x({int:"intD",cab:"cabD",bt:"btD",usb:"usbD",ext:"extD"}[m.k]),el===m.id,vivo&&d===m)).join("")}</div>
 ${M.fal?`<p class="mut hn warn">${esc(x("fal",M.fal))}</p>`:""}${L.length===1?`<p class="mut hn">${x("uno")}</p>`:""}${MIC_ANDROID&&L.length>1?`<p class="mut hn">${x("and")}</p>`:""}
 ${micSon()}${TK.wb?swR("micas",cascos()?0:1,x("cas"),x("casD"),cascos()):""}
 ${vivo?`<p class="mut hn">${x("hab")}</p>`:`<button class="pill" data-a="mioye"${M.ask?" disabled":""}>${ic("mic")}${x("oye")}</button>`}</div>`};
Object.assign(A,{
 mipan:()=>{if(CAB.op==="mic"){CAB.op=false;micCalla();modal();return}CAB.op="mic";modal();prueba()},
 mioye:()=>prueba(),
 mixpm:(id,v)=>{MIX().pm=+v;save();modal();tkCambia()},
 misel:(id,v)=>{const d=M.L.find(q=>q.id===v);M.q=d?{k:d.k,id:d.id,n:d.n}:{k:"auto"};try{localStorage.setItem(K,JSON.stringify(M.q))}catch(e){}hap("paso");modal();prueba()},
 micas:(id,v)=>{M.cas=!!+v;modal();prueba()}
});
/* se enchufa o se quita algo: vuelve la detección y, si se está mirando, se rehace la prueba */
if(md&&md.addEventListener)md.addEventListener("devicechange",async()=>{const a=M.L.map(d=>d.id).join();await mira();if(a===M.L.map(d=>d.id).join())return;M.cas=null;if(TK.rec||TK.cd||TK.ask)return;if(visto()){if(!M.ask)prueba()}else if(V.modal==="takes"&&V.tkt==="g")modal()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&M.st){micCalla();audSes("auto")}else if(!document.hidden)pinta()});
window.micFalta=()=>M.fal?x("fal",M.fal):"";
mira().then(()=>{if(V.modal==="takes"&&V.tkt==="g"&&!TK.rec&&!TK.cd)modal()});
})();
