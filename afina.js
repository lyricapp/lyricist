/* ===== Afinador y metrónomo (Herramientas de audio) =====
   Todo ocurre en el dispositivo: el micrófono solo se escucha, no se graba. */
"use strict";
(()=>{
const P={
 af:["Afinador","Tuner","调音器","الموالف","Penala","Accordeur"],me:["Metrónomo","Metronome","节拍器","المترونوم","Metronom","Métronome"],
 afH:["Toca una cuerda cerca del micrófono. El sonido no se graba ni sale de tu móvil.","Play a string near the microphone. The sound isn’t recorded and never leaves your phone.","在麦克风附近拨动一根弦。声音不会被录制，也不会离开你的手机。","اعزف وترًا قرب الميكروفون. لا يُسجَّل الصوت ولا يغادر هاتفك.","Petik satu senar di dekat mikrofon. Suara tidak direkam dan tidak keluar dari ponselmu.","Joue une corde près du micro. Le son n’est pas enregistré et ne quitte pas ton téléphone."],
 go:["Empezar a afinar","Start tuning","开始调音","ابدأ الضبط","Mulai menyetel","Commencer"],stop:["Parar","Stop","停止","إيقاف","Berhenti","Arrêter"],
 lis:["Toca una cuerda","Play a string","拨动一根弦","اعزف وترًا","Petik satu senar","Joue une corde"],ok:["Afinada","In tune","已调准","مضبوط","Pas","Juste"],
 up:["Aprieta un poco","Tighten a little","稍微调紧","شُدّ قليلًا","Kencangkan sedikit","Tends un peu"],dn:["Afloja un poco","Loosen a little","稍微调松","أرخِ قليلًا","Kendurkan sedikit","Détends un peu"],
 gu:["Guitarra","Guitar","吉他","غيتار","Gitar","Guitare"],dd:["Drop D","Drop D","Drop D","Drop D","Drop D","Drop D"],hb:["Medio tono abajo","Half step down","降半音","نصف درجة أدنى","Turun setengah","Demi-ton plus bas"],ba:["Bajo","Bass","贝斯","باص","Bas","Basse"],uk:["Ukelele","Ukulele","尤克里里","يوكوليلي","Ukulele","Ukulélé"],cr:["Cromático","Chromatic","半音阶","كروماتي","Kromatik","Chromatique"],
 inst:["Instrumento","Instrument","乐器","الآلة","Instrumen","Instrument"],ref:["Oír la nota","Hear the note","听音","اسمع النغمة","Dengar nada","Écouter la note"],
 play:["Empezar","Start","开始","ابدأ","Mulai","Démarrer"],tap:["Marcar el ritmo","Tap the beat","点按节拍","انقر الإيقاع","Ketuk irama","Taper le rythme"],tapH:["Toca al menos cuatro veces siguiendo la canción","Tap at least four times along with the song","跟着歌曲至少点按四次","انقر أربع مرات على الأقل مع الأغنية","Ketuk minimal empat kali mengikuti lagu","Tape au moins quatre fois en suivant la chanson"],
 cmp:["Compás","Time","拍号","الميزان","Birama","Mesure"]};
const x=k=>P[k][(S.lang|0)>=0&&(S.lang|0)<6?S.lang|0:0];
const NN=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],nom=m=>NN[((m%12)+12)%12],hz=(m,a)=>a*Math.pow(2,(m-69)/12);
const INS={gu:[40,45,50,55,59,64],dd:[38,45,50,55,59,64],hb:[39,44,49,54,58,63],ba:[28,33,38,43],uk:[67,60,64,69],cr:[]};
const Z=()=>S.afi=Object.assign({i:"gu",a:440,b:90,c:4},S.afi||{});

/* ---- tono exacto: diferencia normalizada (YIN) y ajuste fino por interpolación ---- */
function pitch(b,sr){const n=b.length;let e=0,md=0;for(let i=0;i<n;i++)md+=b[i];md/=n;for(let i=0;i<n;i++)e+=(b[i]-md)**2;const rms=Math.sqrt(e/n);if(rms<.0035)return{f:0,rms};
  const lo=Math.floor(sr/1400),hi=Math.min(Math.floor(sr/26),n>>1),W=n-hi-1,d=new Float32Array(hi+2),c=new Float32Array(hi+2);
  for(let t=1;t<=hi+1;t++){let s=0;for(let i=0;i<W;i+=2){const v=b[i]-b[i+t];s+=v*v}d[t]=s}
  let r=0;c[0]=1;for(let t=1;t<=hi+1;t++){r+=d[t];c[t]=r?d[t]*t/r:1}
  let T=0;for(let t=lo;t<=hi;t++)if(c[t]<.12){while(t<hi&&c[t+1]<c[t])t++;T=t;break}
  if(!T){let m=1;for(let t=lo;t<=hi;t++)if(c[t]<m){m=c[t];T=t}if(m>.28)return{f:0,rms}}
  const pb=t=>{const a=d[t-1],m=d[t],z=d[t+1],q=a-2*m+z;return t+(q?(a-z)/(2*q):0)};
  let P0=pb(T);/* más ciclos, más precisión */
  for(const k of [2,4,8]){const q=Math.round(P0*k);if(q+2>hi)break;let b0=q;for(let t=q-2;t<=q+2;t++)if(d[t]<d[b0])b0=t;if(c[b0]<.3)P0=pb(b0)/k}
  return{f:sr/P0,rms,c:c[T]}}
window.__afPitch=pitch;

const F={on:false,st:null,cx:null,an:null,buf:null,raf:0,h:[],t:0,ref:null,err:"",ok0:0};
const card=()=>{const z=Z(),I=INS[z.i]||INS.gu;
  return `<div class="card atbox afb" id="afb"><p class="mut">${x("afH")}</p>
  <div class="afn" aria-live="polite"><b id="afno">–</b><span class="mut" id="afhz" dir="ltr">&nbsp;</span></div>
  <div class="afg" aria-hidden="true"><i class="afc"></i><i class="afp" id="afp"></i></div><div class="afe" dir="ltr" aria-hidden="true"><span>−50</span><span>0</span><span>+50</span></div>
  <p class="afm" id="afm">${F.on?x("lis"):"&nbsp;"}</p>
  ${I.length?`<div class="afs" dir="ltr">${I.map((m,i)=>`<button type="button" data-a="afref" data-v="${m}" data-afs="${m}" aria-label="${x("ref")}: ${nom(m)}"><b>${nom(m)}</b><small>${I.length-i}</small></button>`).join("")}</div>`:""}
  ${F.err?`<p class="mut">${F.err}</p>`:""}
  <div class="row afrow"><button class="pri" data-a="afgo">${ic(F.on?"pause":"mic")}${x(F.on?"stop":"go")}</button></div>
  <div class="bk2 afo"><label class="fl">${x("inst")}<select data-afx="i">${Object.keys(INS).map(k=>`<option value="${k}"${k===z.i?" selected":""}>${x(k)}</option>`).join("")}</select></label><label class="fl">${"La / A4"}<select data-afx="a">${[432,438,440,441,442,443,444,445].map(v=>`<option value="${v}"${v===z.a?" selected":""}>${v} Hz</option>`).join("")}</select></label></div></div>`};
function paint(r){const z=Z(),I=INS[z.i],q=s=>document.getElementById(s),no=q("afno");if(!no)return;
  if(!r){if(performance.now()-F.t>1400){F.h=[];no.textContent="–";no.parentNode.classList.remove("ok");q("afhz").innerHTML="&nbsp;";q("afm").textContent=x("lis");q("afp").style.opacity=.25;document.querySelectorAll("[data-afs]").forEach(b=>b.classList.remove("on"))}return}
  let m=69+12*Math.log2(r/z.a),g;if(I.length)g=I.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);else g=Math.round(m);
  const lejos=Math.abs(m-g)>3.5;if(lejos)g=Math.round(m);
  const c=(m-g)*100,cl=Math.max(-50,Math.min(50,c)),ok=Math.abs(c)<=3;F.t=performance.now();
  no.textContent=nom(lejos||!I.length?g:g);q("afhz").textContent=r.toFixed(1)+" Hz · "+(c>0?"+":c<0?"−":"")+Math.abs(c).toFixed(Math.abs(c)<10?1:0)+" cent";
  no.parentNode.classList.toggle("ok",ok);const p=q("afp");p.style.opacity=1;p.style.transform=`translateX(${cl}cqw)`;p.classList.toggle("ok",ok);
  q("afm").textContent=x(ok?"ok":c<0?"up":"dn");document.querySelectorAll("[data-afs]").forEach(b=>{const on=+b.dataset.afs===g;b.classList.toggle("on",on);if(on&&ok)b.classList.add("ok")})}
let last=0;
function loop(ts){if(!F.on)return;if(!document.getElementById("afb")||document.hidden){stop();return}F.raf=requestAnimationFrame(loop);if(ts-last<70)return;last=ts;
  F.an.getFloatTimeDomainData(F.buf);if(performance.now()<(F.mute||0))return;const r=pitch(F.buf,F.cx.sampleRate);if(!r.f){paint(0);return}
  /* mediana de las últimas lecturas: fuera saltos sueltos; una nota nueva empieza de cero */
  if(F.h.length&&Math.abs(12*Math.log2(r.f/F.h[F.h.length-1]))>.8)F.h=F.nu&&Math.abs(12*Math.log2(r.f/F.nu))<.8?[]:F.h.concat();
  if(F.h.length&&Math.abs(12*Math.log2(r.f/F.h[F.h.length-1]))>.8){F.nu=r.f;return}
  F.nu=0;F.h.push(r.f);if(F.h.length>7)F.h.shift();const s=[...F.h].sort((a,b)=>a-b);paint(s[s.length>>1])}
async function go(){F.err="";const t0=performance.now();mstop();try{if(typeof pause==="function"&&playing)pause()}catch(e){}
  try{F.st=await micStream(false);if(!document.getElementById("afb")){F.st.getTracks().forEach(t=>t.stop());F.st=null;return}
    F.cx=new(window.AudioContext||window.webkitAudioContext)();if(F.cx.state==="suspended")await F.cx.resume();F.an=F.cx.createAnalyser();F.an.fftSize=8192;F.buf=new Float32Array(F.an.fftSize);F.cx.createMediaStreamSource(F.st).connect(F.an);F.h=[];F.t=0;F.on=true;pinta();F.raf=requestAnimationFrame(loop)}
  catch(e){soltar();F.err=esc(micTx(await micWhy(e,performance.now()-t0,"afinador")));pinta()}}
function soltar(){F.on=false;cancelAnimationFrame(F.raf);try{F.st&&F.st.getTracks().forEach(t=>t.stop())}catch(e){}F.st=null;try{F.cx&&F.cx.close()}catch(e){}F.cx=F.an=null}
function stop(){if(!F.on&&!F.st)return;soltar();pinta()}
/* nota de referencia: suena y el afinador no se escucha a sí mismo */
let RC=null;
function refe(m){try{RC=RC||new(window.AudioContext||window.webkitAudioContext)();RC.resume();const t=RC.currentTime+.02,f=hz(m,Z().a),g=RC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+2);g.connect(RC.destination);[[1,1],[2,.5],[3,.28],[4,.12]].forEach(([k,v])=>{const o=RC.createOscillator(),q=RC.createGain();o.frequency.value=f*k;q.gain.value=v*.5;o.connect(q);q.connect(g);o.start(t);o.stop(t+2.05)});F.mute=performance.now()+2100}catch(e){}}

/* ---- metrónomo: los golpes se programan en el reloj del audio, no en el de la pantalla ---- */
const M={on:false,t:0,n:0,id:0,q:[],tp:[]};
const mcard=()=>{const z=Z();return `<div class="card atbox afb meb" id="meb"><div class="mebp" aria-live="polite"><button class="ib" data-a="mebd" data-v="-1" aria-label="−1">−</button><span><b id="mebn">${z.b}</b><small class="mut">BPM</small></span><button class="ib" data-a="mebd" data-v="1" aria-label="+1">+</button></div>
  <input type="range" min="40" max="240" step="1" value="${z.b}" data-afx="b" aria-label="BPM"><div class="medo" dir="ltr">${Array.from({length:z.c},(_,i)=>`<i${i?"":' class="ac"'}></i>`).join("")}</div>
  <div class="row afrow"><button class="pri" data-a="mego">${ic(M.on?"pause":"play")}${x(M.on?"stop":"play")}</button><button class="pill" data-a="metap">${x("tap")}</button></div><p class="mut" id="mett">${x("tapH")}</p>
  <label class="fl">${x("cmp")}<select data-afx="c">${[2,3,4,5,6,7].map(v=>`<option value="${v}"${v===z.c?" selected":""}>${v}/${v>5?8:4}</option>`).join("")}</select></label></div>`};
function tic(t,a){const c=M.cx,o=c.createOscillator(),g=c.createGain();o.frequency.value=a?1500:1000;g.gain.setValueAtTime(a?.5:.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.06)}
function prog(){if(!M.on)return;if(!document.getElementById("meb")){mstop();return}const z=Z(),c=M.cx;if(M.t<c.currentTime-.2)M.t=c.currentTime+.05;while(M.t<c.currentTime+(document.hidden?1.3:.2)){const k=M.n%z.c;tic(M.t,k===0);const d=(M.t-c.currentTime)*1000;setTimeout(()=>{if(!M.on)return;document.querySelectorAll(".medo i").forEach((e,i)=>e.classList.toggle("on",i===k))},Math.max(0,d));M.t+=60/z.b;M.n++}}
function mgo(){try{if(typeof pause==="function"&&playing)pause()}catch(e){}stop();M.cx=M.cx||new(window.AudioContext||window.webkitAudioContext)();M.cx.resume();M.on=true;M.n=0;M.t=M.cx.currentTime+.08;clearInterval(M.id);M.id=setInterval(prog,60);prog();pinta()}
function mstop(){if(!M.on)return;M.on=false;clearInterval(M.id);try{M.cx.suspend()}catch(e){}pinta()}
const bpm=v=>{const z=Z();z.b=Math.max(40,Math.min(240,Math.round(v)));const n=document.getElementById("mebn"),r=document.querySelector('[data-afx="b"]');if(n)n.textContent=z.b;if(r)r.value=z.b;save()};
function pinta(){const b=document.getElementById("afb"),m=document.getElementById("meb");if(b)b.outerHTML=card();if(m)m.outerHTML=mcard()}

const T=window.__AT;
window.afTab=()=>T.tab==="af"?card():T.tab==="me"?mcard():"";
window.afTabs=()=>[["af","mic"],["me","clock"]].map(([k,i])=>`<button class="${T.tab===k?"on":""}" role="tab" aria-selected="${T.tab===k}" data-a="atttab" data-v="${k}">${ic(i)}<span>${x(k)}</span></button>`).join("");
window.afStop=()=>{if(F.on||F.st)soltar();if(M.on){M.on=false;clearInterval(M.id);try{M.cx.suspend()}catch(e){}}};
Object.assign(A,{afgo:()=>F.on?stop():go(),afref:(id,v)=>refe(+v),mego:()=>M.on?mstop():mgo(),mebd:(id,v)=>bpm(Z().b+ +v),
  metap:()=>{const n=performance.now(),q=M.tp;if(q.length&&n-q[q.length-1]>2000)q.length=0;q.push(n);if(q.length>12)q.shift();if(q.length>3){const d=q.slice(1).map((v,i)=>v-q[i]).sort((a,b)=>a-b),md=d[d.length>>1],g=d.filter(v=>Math.abs(v-md)<md*.2);bpm(60000/(g.reduce((a,b)=>a+b,0)/g.length))}}});
const cam=e=>{const k=e.target.dataset&&e.target.dataset.afx;if(!k)return;if(k==="b"){bpm(+e.target.value);return}if(e.type!=="change")return;const z=Z();z[k]=k==="i"?e.target.value:+e.target.value;save();F.h=[];M.n=0;pinta()};
document.addEventListener("input",cam);document.addEventListener("change",cam);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&F.on)stop()});
})();
