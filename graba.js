/* ===== Grabación y mezcla de la voz =====
   Nivel del micrófono, entrada al ritmo del beat, retraso medido del móvil, ambientes y varias voces (Pro).
   Todo ocurre en el dispositivo. La mezcla se hace en un solo sitio (tkMix): lo que se escucha es lo que se exporta. */
"use strict";
(()=>{
const P={
 low:["Muy bajo: acércate al micrófono","Too quiet: move closer to the mic","声音太小：靠近麦克风","منخفض جدًا: اقترب من الميكروفون","Terlalu pelan: dekatkan ke mikrofon","Trop faible : rapproche-toi du micro"],
 ok:["Buen nivel","Good level","音量合适","مستوى جيد","Level bagus","Bon niveau"],
 sat:["Satura: aléjate un poco","Clipping: move back a little","失真：稍微远一点","تشويش: ابتعد قليلًا","Pecah: mundur sedikit","Ça sature : recule un peu"],
 idle:["El nivel de tu voz se verá aquí al grabar","Your voice level shows here while recording","录音时此处显示音量","يظهر مستوى صوتك هنا أثناء التسجيل","Level suaramu tampil di sini saat merekam","Le niveau de ta voix s’affiche ici pendant l’enregistrement"],
 satT:["saturada","clipped","失真","مشوّشة","pecah","saturée"],
 satM:["Esta toma ha saturado en algún momento. Prueba otra un poco más lejos del micrófono.","This take clipped at some point. Try another a little further from the mic.","这次录音有失真。离麦克风稍远一点再录一次。","حدث تشويش في هذا التسجيل. جرّب مرة أخرى أبعد قليلًا عن الميكروفون.","Rekaman ini sempat pecah. Coba lagi sedikit lebih jauh dari mikrofon.","Cette prise a saturé par moments. Refais-en une un peu plus loin du micro."],
 cal:["Ajustar al móvil","Match my phone","校准手机","ضبط مع الهاتف","Sesuaikan ponsel","Régler sur mon téléphone"],
 calD:["Mide el retraso de este móvil para que la voz caiga en su sitio","Measures this phone’s delay so your voice lands in time","测量此手机的延迟，让人声准确对拍","يقيس تأخّر هاتفك ليقع صوتك في مكانه","Mengukur jeda ponsel ini agar suara pas","Mesure le retard de ce téléphone pour que la voix tombe juste"],
 calN:["Medido: {n} ms","Measured: {n} ms","已测量：{n} 毫秒","تم القياس: {n} م.ث","Terukur: {n} ms","Mesuré : {n} ms"],
 calGo:["Escuchando los clics. Si llevas auriculares, acércalos al micrófono.","Listening for the clicks. If you wear headphones, hold them near the mic.","正在听取点击声。若戴耳机，请靠近麦克风。","أستمع إلى النقرات. إن كنت تضع سماعات فقرّبها من الميكروفون.","Mendengarkan klik. Jika memakai headphone, dekatkan ke mikrofon.","J’écoute les clics. Si tu as un casque, approche-le du micro."],
 calOk:["Listo. Tus próximas tomas ya cuentan con ese retraso.","Done. Your next takes will allow for that delay.","完成。之后的录音会自动补偿。","تم. ستراعي تسجيلاتك القادمة هذا التأخر.","Selesai. Rekaman berikutnya sudah memperhitungkannya.","C’est fait. Tes prochaines prises en tiendront compte."],
 calNo:["No se han oído bien los clics. Sube el volumen, busca silencio y repite.","The clicks weren’t clear. Turn the volume up, find a quiet spot and retry.","没有听清点击声。请调高音量，在安静处重试。","لم تُسمع النقرات بوضوح. ارفع الصوت وابحث عن هدوء ثم أعد.","Klik tidak terdengar jelas. Naikkan volume, cari tempat tenang, lalu ulangi.","Les clics n’étaient pas nets. Monte le volume, trouve le calme et recommence."],
 bt:["Parece que usas auriculares Bluetooth: llegan con retraso. Ajusta el móvil con ellos puestos o usa cable.","You seem to be on Bluetooth headphones, which lag. Match your phone with them on, or use a cable.","你似乎在用蓝牙耳机，会有延迟。请戴着校准，或改用有线耳机。","يبدو أنك تستخدم سماعات بلوتوث وهي تتأخر. اضبط الهاتف وهي متصلة أو استخدم سلكًا.","Sepertinya kamu memakai headphone Bluetooth yang punya jeda. Sesuaikan saat dipakai, atau gunakan kabel.","On dirait un casque Bluetooth : il a du retard. Règle le téléphone avec, ou prends un câble."],
 met:["Metrónomo","Metronome","节拍器","المترونوم","Metronom","Métronome"],
 metD:["Suena mientras grabas. Mejor con auriculares.","Plays while you record. Best with headphones.","录音时播放，建议戴耳机。","يعمل أثناء التسجيل. الأفضل مع السماعات.","Berbunyi saat merekam. Lebih baik pakai headphone.","Il joue pendant l’enregistrement. Mieux au casque."],
 amb:["Ambiente","Space","空间","الأجواء","Ruang","Ambiance"],a0:["Seco","Dry","干声","جاف","Kering","Sec"],a1:["Cabina","Booth","录音间","كابينة","Bilik","Cabine"],a2:["Sala","Room","房间","غرفة","Ruangan","Salle"],a3:["Escenario","Stage","舞台","مسرح","Panggung","Scène"],
 vx:["Efecto en toda la voz","Effect on the whole voice","整段人声效果","مؤثر على الصوت كله","Efek untuk seluruh suara","Effet sur toute la voix"],vx0:["No","Off","关","بدون","Mati","Non"],vx1:["Teléfono","Telephone","电话","هاتف","Telepon","Téléphone"],vx2:["Megáfono","Megaphone","扩音器","مكبّر صوت","Megafon","Mégaphone"],
 ec:["Eco a tempo","Echo in time","节拍回声","صدى مع الإيقاع","Gema sesuai tempo","Écho en rythme"],ec0:["No","Off","关","بدون","Mati","Non"],ec1:["Corto","Short","短","قصير","Pendek","Court"],ec2:["Con swing","Swing","摇摆","متأرجح","Swing","Swing"],ec3:["Largo","Long","长","طويل","Panjang","Long"],
 amq:["Cantidad","Amount","强度","المقدار","Kadar","Quantité"],
 prep:["Preparando la mezcla…","Preparing the mix…","正在混音…","جارٍ تجهيز المزج…","Menyiapkan mix…","Préparation du mixage…"],
 fx:["Escuchar con filtro y ambiente","Listen with filter and space","带滤波和空间试听","استمع مع الفلتر والأجواء","Dengar dengan filter dan ruang","Écouter avec filtre et ambiance"],
 sum:["Sumar voz","Layer voice","叠加人声","إضافة كطبقة","Tambah lapisan","Superposer"],
 r0:["Principal","Lead","主唱","رئيسي","Utama","Principale"],r1:["Doblaje","Double","叠唱","مضاعفة","Dobel","Doublage"],r2:["Coro","Backing","和声","كورال","Latar","Chœur"],
 vol:["Volumen","Volume","音量","الصوت","Volume","Volume"],pan:["Lado","Side","左右","الجهة","Sisi","Côté"],
 vcs:["{n} voces sumadas","{n} layered voices","已叠加 {n} 轨人声","{n} طبقات صوتية","{n} lapisan suara","{n} voix superposées"],
 pro:["Cuenta Pro","Pro account","Pro 账户","حساب برو","Akun Pro","Compte Pro"],
 proD:["Apágalo para usar Lyricist como una cuenta normal. Cambia al momento y solo lo ves tú.","Turn it off to use Lyricist as a normal account. It changes at once and only you see it.","关闭后以普通账户使用。立即生效，仅你可见。","أوقفه لاستخدام Lyricist كحساب عادي. يتغيّر فورًا ولا يراه غيرك.","Matikan untuk memakai Lyricist sebagai akun biasa. Langsung berubah dan hanya kamu yang melihat.","Désactive-le pour utiliser Lyricist comme un compte normal. Effet immédiat, visible par toi seul."],
 proNo:["No se pudo cambiar. Comprueba la conexión.","Couldn’t change it. Check your connection.","无法更改，请检查网络。","تعذّر التغيير. تحقّق من الاتصال.","Tidak bisa diubah. Periksa koneksi.","Impossible de changer. Vérifie la connexion."],
 pro1:["Tu cuenta tiene todo lo de Pro.","Your account has everything in Pro.","你的账户拥有 Pro 的全部功能。","حسابك يضم كل مزايا برو.","Akunmu punya semua fitur Pro.","Ton compte a tout ce que Pro comprend."]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<6?l:0];return n==null?q:q.replace("{n}",n)};window.gbx=x;

/* ---------- plan de la cuenta: lo decide el servidor (my_plan); aquí solo se recuerda para abrir sin esperar ---------- */
const PK="lyricist-plan";let plan=null,planU=null;
const uid=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"";
window.esPro=()=>{const u=uid();if(!u)return false;if(planU!==u){planU=u;try{const m=JSON.parse(localStorage.getItem(PK)||"{}");plan=m.u===u?m.p:null}catch(e){plan=null}planCarga()}return plan==="premium"};
function planPon(p){const was=plan;plan=p;planU=uid();try{localStorage.setItem(PK,JSON.stringify({u:planU,p}))}catch(e){}
 try{if(window.__ev)__ev.EV.prem=p}catch(e){}
 if(was===p)return;
 /* el cambio se nota al momento en lo que haya en pantalla */
 try{if(TK.rec||TK.cd)return;if(V.modal==="takes"||V.modal==="maq"||V.modal==="tked"&&!TK.rec)modal();if(V.name==="artist"||V.name==="settings"){const y=scrollY;render();scrollTo(0,y)}if(window.comPinta)comPinta()}catch(e){}}
window.planPon=planPon;
async function planCarga(){const u=uid();if(!u||!window.lyricSB)return;try{const r=await lyricSB.rpc("my_plan");if(u===uid()&&!r.error&&typeof r.data==="string")planPon(r.data)}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&uid())planCarga()});
window.planFila=()=>window.lgFounder&&lgFounder()?swR("plansw","",x("pro"),x("proD"),esPro()):"";

/* ---------- retraso ---------- */
window.tkLat=k=>k.ms!=null?k.ms:(k.lat||k.io||0);
const CK="lyricist-retraso",cals=()=>{try{return JSON.parse(localStorage.getItem(CK)||"{}")}catch(e){return{}}};
const clave=st=>{try{return(st.getAudioTracks()[0].label||"mic").slice(0,80)}catch(e){return"mic"}};
const oido=()=>window.MIC?MIC.oido():"";
const calUlt=()=>{const c=cals();return c._u&&c[c._u]!=null?c[c._u]:null};
window.gbIo=(st,cx)=>{const c=cals(),k=clave(st)+oido();if(c[k]!=null)return c[k];let il=0;try{il=st.getAudioTracks()[0].getSettings().latency||0}catch(e){}return Math.min(400,Math.round(((cx.baseLatency||0)+(cx.outputLatency||0)+il)*1000))};
const esBt=(st,cx)=>/bluetooth|airpods|buds|hands-?free|headset \(|wh-\d|wf-\d/i.test(clave(st))||!!window.MIC&&MIC.bt()||(cx.outputLatency||0)>.14;

/* ---------- clics ---------- */
const tic=window.gbTic=(cx,t,a,v)=>{const o=cx.createOscillator(),g=cx.createGain();o.type="triangle";o.frequency.setValueAtTime(a?1760:1240,t);o.frequency.exponentialRampToValueAtTime(a?1100:820,t+.03);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.5,t+.0015);g.gain.exponentialRampToValueAtTime(.0008,t+.06);o.connect(g);g.connect(cx.destination);o.start(t);o.stop(t+.07);return o};
/* cuenta de cuatro cómoda: un tempo doble o mitad cae en el mismo pulso */
window.gbPulso=b=>{b=+b>0?+b:92;while(b>150)b/=2;while(b<62)b*=2;return 60/b};
window.gbVivo=async cx=>{if(cx.state!=="running")await Promise.race([cx.resume().catch(()=>{}),tWait(1500)]);const c0=cx.currentTime;for(let i=0;i<60&&cx.currentTime===c0;i++)await tWait(10);return cx.state==="running"};

/* ---------- nivel del micrófono: nunca puede estropear la grabación, así que todo va protegido ---------- */
const G=window.GB={cx:null,own:null,an:null,s:null,raf:0,sat:false,bt:false,cal:"",tm:0,mon:[]};
window.gbMide=(st,cx)=>{try{G.sat=false;G.bt=esBt(st,cx);G.s=cx.createMediaStreamSource(st);G.an=cx.createAnalyser();G.an.fftSize=2048;G.s.connect(G.an)}catch(e){G.an=null;return}
 const d=new Float32Array(2048);let v=0,h=0,ht=0,mx=0,mt=performance.now(),e="",sT=0,last=0;
 const f=n=>{if(!G.an)return;G.raf=requestAnimationFrame(f);if(n-last<30)return;last=n;G.an.getFloatTimeDomainData(d);let p=0;for(let i=0;i<d.length;i++){const a=d[i]<0?-d[i]:d[i];if(a>p)p=a}
  const y=p>0?Math.max(0,Math.min(1,1+20*Math.log10(p)/48)):0;v=y>v?y:v+(y-v)*.16;if(y>h||n-ht>1100){h=y;ht=n}
  if(p>=.985){sT=n;if(TK.rec)G.sat=true}mx=Math.max(mx,p);let q=e||"ok";if(n-sT<2200&&sT)q="sat";else if(n-mt>2600){q=mx<.045?"low":"ok";mx=0;mt=n}else if(e==="sat")q="ok";
  if(window.micLuz)micLuz(v);const b=document.getElementById("gbm");if(!b)return;b.style.setProperty("--v",v.toFixed(3));b.style.setProperty("--h",h.toFixed(3));if(q!==e||b.dataset.e!==q){e=q;b.dataset.e=q;const t=document.getElementById("gbt");if(t)t.textContent=x(q)}};
 G.raf=requestAnimationFrame(f)};
window.gbFin=()=>{cancelAnimationFrame(G.raf);clearInterval(G.tm);G.tm=0;try{G.s&&G.s.disconnect()}catch(e){}G.s=G.an=null;G.mon.forEach(s=>{try{s.stop()}catch(e){}});G.mon=[];if(G.own){const c=G.own;G.own=null;c.close().catch(()=>{})}};
window.gbMotor=()=>{const C=window.AudioContext||window.webkitAudioContext;return G.own=new C()};
/* metrónomo mientras se graba: los golpes se programan en el reloj del audio */
window.gbMetro=(cx,t,p)=>{let n=0;const g=()=>{while(t<cx.currentTime+.3){tic(cx,t,n%4===0,.34);t+=p;n++}};g();G.tm=setInterval(g,80)};

/* ---------- medir el retraso: se graba igual que una toma y se busca dónde caen los clics ---------- */
const PAT=[0,.43,.98,1.37,2.02,2.51];
window.gbBusca=(d,sr,off)=>{/* d: grabación; off: segundo de la grabación en el que se mandó el primer clic */
 const H=Math.round(sr*.001),n=Math.floor(d.length/H),e=new Float32Array(n);let a=0,b=0;const k=Math.exp(-6.283*700/sr);
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<H;j++){const v=d[i*H+j];b=k*(b+v-a);a=v;s+=b*b}e[i]=Math.sqrt(s/H)}
 const o=new Float32Array(n);for(let i=6;i<n;i++){let m=0;for(let j=2;j<7;j++)m+=e[i-j];o[i]=Math.max(0,e[i]-m/5*1.4)}
 const s=o.slice().sort(),ru=s[Math.floor(n*.9)]+1e-6;let B=-1,L=0;
 for(let l=-60;l<=700;l++){let q=0;for(const t of PAT){const c=Math.round((off+t)*1000)+l;let m=0;for(let j=-3;j<=3;j++)m=Math.max(m,o[c+j]||0);q+=Math.min(m,ru*60)}if(q>B){B=q;L=l}}
 const g=[];for(const t of PAT){const c=Math.round((off+t)*1000)+L;let m=0,w=0;for(let j=-14;j<=14;j++)if((o[c+j]||0)>m){m=o[c+j];w=j}if(m>ru*5)g.push(L+w)}
 if(g.length<4)return null;g.sort((p,q)=>p-q);const md=g[g.length>>1],z=g.filter(v=>Math.abs(v-md)<=9);return z.length<4?null:Math.round(z.reduce((p,q)=>p+q,0)/z.length)};
async function calibra(){
 if(TK.rec||TK.cd||TK.ask||G.cal==="go")return;stopTake();if(playing)pause();TK.ask=1;const q0=performance.now();let st;V.mic="";
 const fin=micWait(k=>{V.mic=k;if(V.modal==="takes")modal()});
 try{st=await micStream(false)}catch(e){fin();TK.ask=0;micFail(e,performance.now()-q0);return}fin();V.mic="";
 const cierra=()=>{st.getTracks().forEach(t=>t.stop());TK.ask=0;gbFin();setStud(false)};
 if(V.modal!=="takes"){cierra();return}
 G.cal="go";modal();
 try{setStud(true,"play-and-record");ensureCtx();const cx=ctx;await gbVivo(cx);await tWait(250);gbMide(st,cx);
  const ch=[],r=micRecorder(st,micMime());let t1=0;r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};r.onstart=()=>{t1=cx.currentTime};const fn=new Promise(o=>r.onstop=o);
  const t0=cx.currentTime+.7;r.start(250);const tr=cx.currentTime;PAT.forEach(t=>tic(cx,t0+t,true,.9));
  await tWait(700+2510+900);r.stop();await Promise.race([fn,tWait(3000)]);
  const b=await decAudio(await new Blob(ch,{type:r.mimeType}).arrayBuffer()),ms=gbBusca(b.getChannelData(0),b.sampleRate,t0-(t1||tr));
  if(ms==null||ms<-40||ms>650)G.cal="no";else{const c=cals(),k=clave(st)+oido();c[k]=ms;c._u=k;const K=Object.keys(c).filter(z=>z!=="_u");if(K.length>12)delete c[K[0]];try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}G.cal="ok"}
 }catch(e){G.cal="no"}
 cierra();if(V.modal==="takes")modal()}

/* ---------- ambientes: salas propias, calculadas aquí (sin descargas). El mismo cálculo sirve para escuchar y para exportar ---------- */
const AM={1:{rt:.28,pre:.003,hf:.5,er:[7,11,17,23],g:.5,w:.5},2:{rt:1,pre:.016,hf:.42,er:[13,21,34,47,61],g:.5,w:.9},3:{rt:2.3,pre:.034,hf:.36,er:[29,43,67,89,113],g:.46,w:1,eco:.2}};
const IR=new Map();
function sala(k,sr){const id=k+"|"+sr;if(IR.has(id))return IR.get(id);const a=AM[k],n=Math.ceil(sr*(a.rt*1.15+.05)),b=new AudioBuffer({numberOfChannels:2,length:n,sampleRate:sr});
 let z=k*7919+17;const rnd=()=>(z=(z*16807)%2147483647)/1073741823.5-1;
 for(let c=0;c<2;c++){const d=b.getChannelData(c),dec=Math.log(1000)/(a.rt*sr),at=sr*.012*k;let lp=0;
  for(let i=0;i<n;i++){const t=i/n,q=.92-(.92-.1)*Math.min(1,Math.pow(t,a.hf));lp+=q*(rnd()-lp);d[i]=lp*Math.exp(-dec*i)*Math.min(1,i/at)/Math.sqrt(q)}
  a.er.forEach((m,j)=>{const i=Math.round(sr*(m+(c?1.7*(j+1)%5:0))/1000);if(i<n)d[i]+=(j%2?-1:1)*(1.5-.22*j)*(c===j%2?1:.72)});
  const f=Math.min(n,Math.round(sr*.02));for(let i=0;i<f;i++)d[n-1-i]*=i/f}
 IR.set(id,b);return b}
/* eco a tempo: corchea, corchea con puntillo o negra. Cada vuelta es más oscura y más floja, y salta de lado; no toca los graves */
const EC=[0,.5,.75,1],EF=.36;
window.ecoBus=(cx,k,bpm)=>{const T=gbPulso(bpm)*EC[k],i=cx.createGain(),hp=cx.createBiquadFilter(),lp=cx.createBiquadFilter(),d1=cx.createDelay(4),d2=cx.createDelay(4),fb=cx.createGain(),o=cx.createGain(),lado=(n,v)=>{if(!cx.createStereoPanner){n.connect(o);return}const p=cx.createStereoPanner();p.pan.value=v;n.connect(p);p.connect(o)};
 hp.type="highpass";hp.frequency.value=320;lp.type="lowpass";lp.frequency.value=3600;d1.delayTime.value=d2.delayTime.value=Math.min(3.9,T);fb.gain.value=EF;o.gain.value=.24;const g2=cx.createGain();g2.gain.value=EF;
 i.connect(hp);hp.connect(d1);d1.connect(lp);lado(lp,-.45);lp.connect(g2);g2.connect(d2);lado(d2,.45);d2.connect(fb);fb.connect(d1);return{in:i,out:o}};
/* voz de teléfono y de megáfono. La misma cadena suena en vivo y sale en el archivo.
   Teléfono: solo la banda de una llamada, con el nasal del auricular y una pizca de saturación.
   Megáfono: la bocina resuena en dos puntos, el altavoz satura de verdad y la plaza devuelve un rebote corto. */
const VX={1:{hp:380,lp:3100,pk:[[1500,1.1,5]],k:2.4,g:.52},2:{hp:520,lp:4300,pk:[[1050,2.2,8],[2500,2.6,7]],k:6,g:.27,eco:[.046,.24]}},VC={};
window.vozFx=(cx,n)=>{const v=VX[n],i=cx.createGain(),o=cx.createGain();let p=i;const pon=q=>{p.connect(q);p=q},fi=(t,f,Q,g)=>{const b=cx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=Q;if(g)b.gain.value=g;pon(b)};
 for(const Q of[-2.7,2.3])fi("highpass",v.hp,Q);for(const[f,Q,g]of v.pk)fi("peaking",f,Q,g);
 const c=VC[n]||(VC[n]=Float32Array.from({length:2049},(_,j)=>Math.tanh(v.k*(j/1024-1))/Math.tanh(v.k))),w=cx.createWaveShaper();w.curve=c;pon(w);for(const Q of[-2.7,2.3])fi("lowpass",v.lp,Q);
 p.connect(o);if(v.eco){const d=cx.createDelay(.2),e=cx.createGain();d.delayTime.value=v.eco[0];e.gain.value=v.eco[1];p.connect(d);d.connect(e);e.connect(o)}o.gain.value=v.g;return{in:i,out:o}};
window.vxN=n=>x("vx"+n);
window.rvCola=(mx,bpm)=>Math.max(mx.rv&&AM[mx.rv]?AM[mx.rv].rt*.9+.1:0,mx.ec?Math.min(4,gbPulso(bpm)*EC[mx.ec]*4):0);
window.rvBus=(cx,k,q,bpm)=>{const a=AM[k],i=cx.createGain(),hp=cx.createBiquadFilter(),dl=cx.createDelay(1),cv=cx.createConvolver(),lp=cx.createBiquadFilter(),o=cx.createGain();
 hp.type="highpass";hp.frequency.value=k===1?160:240;lp.type="lowpass";lp.frequency.value=k===3?7200:8800;dl.delayTime.value=a.pre;cv.buffer=sala(k,cx.sampleRate);
 i.connect(hp);hp.connect(dl);dl.connect(cv);cv.connect(lp);lp.connect(o);o.gain.value=a.g*Math.pow(Math.max(0,Math.min(1,q))*2,1.5)*1.25;
 if(a.eco){/* eco a tempo: corchea con puntillo, oscuro y corto */const e=cx.createDelay(2),fb=cx.createGain(),l2=cx.createBiquadFilter(),eg=cx.createGain();e.delayTime.value=gbPulso(bpm)*.75;fb.gain.value=.26;l2.type="lowpass";l2.frequency.value=3200;eg.gain.value=a.eco;hp.connect(e);e.connect(l2);l2.connect(fb);fb.connect(e);l2.connect(eg);eg.connect(o);eg.connect(dl)}
 return{in:i,out:o}};
const seg=(a,arr,c)=>`<div class="seg2">${arr.map(([v,l])=>`<button class="${String(v)===String(c)?"on":""}" aria-pressed="${String(v)===String(c)}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
window.rvFilas=()=>{const mx=MIX();return `<div class="mixr gbam"><span class="mut">${x("amb")}</span>${seg("mixrv",[0,1,2,3].map(i=>[i,x("a"+i)]),mx.rv)}</div><div class="mixr gbq${mx.rv?"":" no"}"><span class="mut">${x("amq")}</span><input type="range" min="5" max="100" value="${Math.round(mx.rq*100)}" data-gb="rq"${mx.rv?"":" disabled"} aria-label="${x("amb")}: ${x("amq")}"></div><div class="mixr gbam"><span class="mut">${x("ec")}</span>${seg("mixec",[0,1,2,3].map(i=>[i,x("ec"+i)]),mx.ec|0)}</div><div class="mixr gbam"><span class="mut">${x("vx")}</span>${seg("mixvx",[0,1,2].map(i=>[i,x("vx"+i)]),mx.vx|0)}</div>`};

/* ---------- varias voces (Pro): las que se suman acompañan a la toma que se escucha, se graba o se exporta ---------- */
const ROL=[[1,0],[.62,-.3],[.5,.55]];
window.tkCapas=(k,beat)=>{if(!esPro())return[];const s=song();if(!s)return[];const R=(k&&k.rate)||(k?1:rate);return(s.takes||[]).filter(q=>q.mz&&q.off!=null&&(!k||q.id!==k.id)&&(!q.beat||q.beat===beat)&&Math.abs((q.rate||1)-R)<.001).slice(0,8)};
window.tkVoz=k=>esPro()&&k.mz?{v:k.v==null?ROL[k.rol|0][0]:k.v,p:k.p==null?ROL[k.rol|0][1]:k.p}:{v:1,p:0};
const DC=new Map();
window.tkDec=async id=>{if(DC.has(id)){const b=DC.get(id);DC.delete(id);DC.set(id,b);return b}const o=await aget("take-"+id);if(!o||!o.ab)return null;const b=await decAudio(o.ab);DC.set(id,b);while(DC.size>4)DC.delete(DC.keys().next().value);return b};
/* deja a mano una voz que aún no está guardada; sin audio, la suelta */
window.tkPon=(id,b)=>{b?DC.set(id,b):DC.delete(id)};
window.tkLado=(cx,n,p)=>{if(!p||!cx.createStereoPanner)return n;const s=cx.createStereoPanner();s.pan.value=p;n.connect(s);return s};
/* al grabar se oyen las voces ya sumadas, cada una en su sitio */
window.gbCapas=async()=>{const r=[];for(const q of tkCapas(null,curId)){const b=await tkDec(q.id);if(b)r.push({q,b})}return r};
window.gbSuenan=(L,at)=>{for(const{q,b}of L){const s=ctx.createBufferSource(),g=ctx.createGain(),z=tkVoz(q),d=q.off/rate-tkLat(q)/1000-pos/rate;s.buffer=b;g.gain.value=z.v;s.connect(g);tkLado(ctx,g,z.p).connect(vgn);if(d>=0)s.start(at+d);else if(-d<b.duration)s.start(at,-d);G.mon.push(s)}};
window.tkVozFila=k=>{if(!k.mz||!esPro())return"";const z=tkVoz(k);return `<div class="gbv">${seg("tkrol",[0,1,2].map(i=>[k.id+"|"+i,x("r"+i)]),k.id+"|"+(k.rol|0))}
 <label class="mixr"><span class="mut">${x("vol")}</span><input type="range" class="gbl" min="0" max="100" value="${Math.round(z.v*100)}" data-gb="v" data-id="${k.id}" aria-label="${x("vol")}"></label><label class="mixr"><span class="mut">${x("pan")}</span><input type="range" min="-100" max="100" value="${Math.round(z.p*100)}" data-gb="p" data-id="${k.id}" aria-label="${x("pan")}"></label></div>`};
window.tkSuma=k=>k.off!=null&&esPro()?`<button class="pill${k.mz?" on":""}" aria-pressed="${!!k.mz}" data-a="tkmz" data-id="${k.id}">${ic(k.mz?"check":"plus")}${x("sum")}</button>`:"";

/* ---------- panel de grabación ---------- */
window.gbNivel=()=>`<div class="gbm" id="gbm" data-e="" aria-hidden="true"><i></i></div><p class="mut hn" id="gbt" role="status">${x("idle")}</p>`;
window.gbOpc=()=>{const mx=MIX(),u=calUlt(),go=G.cal==="go";
 return (TK.wb?`<div class="gbc"><span class="sm1"><b>${x("cal")}</b><span class="mut" role="status">${go?x("calGo"):G.cal==="ok"?x("calN",u)+". "+x("calOk"):G.cal==="no"?x("calNo"):u!=null?x("calN",u):x("calD")}</span></span><button class="ib" data-a="gbcal" aria-label="${x("cal")}"${go||TK.rec||TK.cd?" disabled":""}>${ic("clock")}</button></div>${G.bt&&G.cal!=="ok"?`<p class="mut hn warn">${x("bt")}</p>`:""}${lpFila()}`
 :`${swR("gbmet",mx.met?0:1,x("met"),x("metD"),mx.met)}${mx.met?`<div class="gbb"><button class="ib sm" data-a="gbbpm" data-v="-1" aria-label="−1">−</button><b dir="ltr">${mx.mb} BPM</b><button class="ib sm" data-a="gbbpm" data-v="1" aria-label="+1">+</button></div>`:""}`)};
Object.assign(A,{
 gbcal:()=>calibra(),
 gbmet:(id,v)=>{const m=MIX();m.met=+v;if(m.met){const l=cur();m.mb=Math.round(l&&+l.bpm?+l.bpm*rate:m.mb)}save();modal()},
 gbbpm:(id,v)=>{const m=MIX();m.mb=Math.max(40,Math.min(240,m.mb+ +v));save();const b=document.querySelector(".gbb b");if(b)b.textContent=m.mb+" BPM"},
 mixvx:(id,v)=>{MIX().vx=+v;save();modal();tkCambia()},
 mixec:(id,v)=>{MIX().ec=+v;save();modal();tkCambia()},
 mixrv:(id,v)=>{MIX().rv=+v;save();modal();tkCambia()},
 tkmz:id=>{const k=(song().takes||[]).find(q=>q.id===id);if(!k)return;k.mz=!k.mz;if(k.mz&&k.rol==null)k.rol=(song().takes||[]).some(q=>q!==k&&q.mz&&!(q.rol|0))?1:0;touch();modal();tkCambia()},
 tkrol:(id,v)=>{const[i,r]=v.split("|"),k=(song().takes||[]).find(q=>q.id===i);if(!k)return;k.rol=+r;delete k.v;delete k.p;touch();modal();tkCambia()},
 plansw:async()=>{const b=document.querySelector('[data-a="plansw"]');if(b)b.disabled=true;try{const r=await lyricSB.rpc("probar_premium",{p_on:!esPro()});if(r.error)throw r.error;planPon(typeof r.data==="string"?r.data:"free")}catch(e){msgErr(x("proNo"))}if(b)b.disabled=false}
});
document.addEventListener("input",e=>{const i=e.target,g=i.dataset&&i.dataset.gb;if(!g)return;if(g==="rq")MIX().rq=+i.value/100;else{const k=(song().takes||[]).find(q=>q.id===i.dataset.id);if(!k)return;let v=+i.value/100;if(g==="p"&&Math.abs(v)<.06)v=0;k[g]=v}});
document.addEventListener("change",e=>{const g=e.target.dataset&&e.target.dataset.gb;if(!g)return;g==="rq"?save():touch();tkCambia()});

/* ---------- escuchar una toma: siempre en el reproductor. Con el beat suena la misma mezcla que la maqueta ---------- */
const MZ={au:null,url:"",key:"",job:0,tm:0,pk:null};
/* un instante de silencio dentro del toque: el iPhone solo deja sonar después al elemento que ya se tocó */
const SIL="data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
const iconos=()=>{if(V.modal!=="takes")return;document.querySelectorAll('#modal [data-a="tplay"],#modal [data-a="tplayb"]').forEach(b=>{const w=b.dataset.a==="tplayb",y=TK.pid===b.dataset.id&&!!TK.pb===w,on=y&&TK.au&&!TK.au.paused&&!TK.busy;b.classList.toggle("on",!!y);const k=on?"pause":w?"wave":"play";if(b._k!==k){b._k=k;b.innerHTML=ic(k)}});
 document.querySelectorAll("#modal [data-tkp]").forEach(e=>e.hidden=!(TK.busy&&TK.pid===e.dataset.tkp))};
window.tkIconos=iconos;
const oye=au=>{["play","pause"].forEach(e=>au.addEventListener(e,()=>{if(TK.au===au)iconos()}));au.addEventListener("ended",()=>{if(TK.au===au&&!TK.busy){stopTake();iconos()}});
 /* con el panel ya cerrado, al pararla se suelta: el reproductor vuelve al beat */
 au.addEventListener("pause",()=>setTimeout(()=>{if(TK.au===au&&au.paused&&!TK.busy&&!V.modal){stopTake();iconos();if(XT===au)xEnd()}},60))};
const clv=k=>JSON.stringify([k.id,tkLat(k),k.rate,k.off,MIX(),S.eq,k.beat,tnDe(k.beat||curId),esPro(),curId,tkVoz(k),k.off==null?0:tkCapas(k,k.beat||curId).map(q=>[q.id,tkLat(q),tkVoz(q)])]);
const beatDe=k=>{if(k.off==null)return"";const b=[k.beat,curId].concat((song()||{}).beats||[]).find(b=>b&&S.lib.some(l=>l.id===b));return b||""};
async function mezcla(k,j){const key=clv(k);if(MZ.key===key&&MZ.url)return true;const ok=()=>j===MZ.job,b=beatDe(k),m=await tkMix(k,ok,{beat:b,part:"cut"});if(!m||!ok())return false;
 const w=await tkWav(m);if(!ok())return false;if(MZ.url)URL.revokeObjectURL(MZ.url);MZ.url=URL.createObjectURL(w);MZ.key=key;MZ.pk=mkPeaks(m);return true}
const dice=(au,k)=>{const s=song()||{};au._nm=(s.title?s.title+" · ":"")+k.name;au._xt={name:au._nm,cover:s.id?cov(s):""}};
window.takePlay=async(id,wb)=>{
 if(TK.rec||TK.cd||TK.ask)return;
 if(TK.pid===id&&!!TK.pb===!!wb&&TK.au){if(TK.busy)return;TK.au.paused?TK.au.play().catch(()=>{}):TK.au.pause();return}
 stopTake();const s=song(),k=(s.takes||[]).find(q=>q.id===id);if(!k)return;
 if(wb){
  if(!MZ.au){MZ.au=new Audio();mediaOwn(MZ.au,"");oye(MZ.au)}
  const au=MZ.au,j=++MZ.job;TK.au=au;TK.pid=id;TK.pb=true;TK.busy=true;iconos();
  try{if(!au._ya||MZ.key!==clv(k)){au._noxp=true;au.src=SIL;au.play().then(()=>{au._ya=1}).catch(()=>{})}
   if(!await mezcla(k,j)||TK.au!==au)return;
   au._noxp=false;dice(au,k);au._pk=MZ.pk;au.src=MZ.url;au.currentTime=0;TK.busy=false;audSes("playback");await au.play()
  }catch(e){if(j!==MZ.job)return;TK.busy=false;if(e&&e.name==="NotAllowedError"){iconos();return}stopTake();msgErr(t("maqNo"))}
  iconos();return}
 const n0=_audRecN,o=await aget("take-"+id);if(!o||!o.ab){msgErr(t("takeGone"),()=>pickFile("audio/*",f=>reUpTake(id,f)),t("reup"));return}
 if(_audRecN>n0){try{msgOk(t("reupOk"))}catch(e){}}
 TK.url=URL.createObjectURL(new Blob([o.ab],{type:o.type||k.mime}));const au=new Audio(TK.url);mediaOwn(au,k.name);oye(au);dice(au,k);TK.au=au;TK.pid=id;TK.pb=false;
 try{await au.play()}catch(e){stopTake();msgErr(t("badfmt"),null,null,t("badfmtHint"))}iconos()};
/* cambia el filtro, el ambiente, el balance o una voz mientras suena: se rehace y sigue por donde iba */
window.tkCambia=()=>{clearTimeout(MZ.tm);if(V.modal==="maq"){window.mqRehaz&&mqRehaz();return}if(!TK.pb||!TK.au)return;MZ.tm=setTimeout(async()=>{const au=TK.au,k=(((song()||{}).takes)||[]).find(q=>q.id===TK.pid);if(!k||!TK.pb||TK.busy)return;const j=++MZ.job;
 try{if(!await mezcla(k,j)||TK.au!==au)return;const p=au.currentTime,on=!au.paused;au._pk=MZ.pk;au.src=MZ.url;au.currentTime=p;if(on)await au.play()}catch(e){}},260)};
window.tkCalla=()=>{MZ.job++;TK.busy=false;clearTimeout(MZ.tm)};
})();
