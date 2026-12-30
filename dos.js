(window.JT=window.JT||{}).dos="c9b4fdfb9f";
try{(function(){"use strict";
(()=>{
if(!window.customElements||customElements.get("led-t"))return;
const G={};const pon=(s,w)=>s.trim().split(/\s+/).forEach(q=>{const c=q[0],h=q.slice(1);G[c]={w,f:h.match(/../g).map(v=>parseInt(v,16))}});
pon("00e11111111110e 1040c040404040e 20e11010204081f 31f02040201110e 402060a121f0202 51f101e0101110e 60608101e11110e 71f010204080808 80e11110e11110e 90e11110f01020c A0e11111f111111 B1e11111e11111e C0e11101010110e D1e11111111111e E1f10101e10101f F1f10101e101010 G0e11101711110e L1010101010101f M111b1515111111 R1e11111e141211 S0f10100e01011e a00000e010f110f e00000e111f100e m00001a15151515 o00000e1111110e ♯0a0a1f0a1f0a0a #0a0a1f0a1f0a0a b10101e1111111e d01010f1111110f u0000111111110f t04041f04040403 s00000f100e011e +0004041f040400 %18190204081303 ∞00000a150a0000",5);
pon("i02000602020207 l06020202020207 ♭04040406050506 –00000007000000 −00000007000000 -00000007000000 /01010202020404",3);pon(":00000100010000 .00000000000001",1);G[" "]={w:2,f:[0,0,0,0,0,0,0]};
window.LEDG=G;const R=.4,pt=(x,y)=>`M${x+.5-R} ${y+.5}a${R} ${R} 0 1 0 ${2*R} 0a${R} ${R} 0 1 0 ${-2*R} 0`;let nid=0;const CSS="<style>:host{display:inline-block;line-height:0;direction:ltr}svg{display:block;width:calc(var(--c)*var(--ld,2px));height:calc(var(--f)*var(--ld,2px));fill:currentColor;overflow:visible}path{stroke:currentColor;stroke-width:var(--lg,0)}</style>";
class Led extends HTMLElement{
 static get observedAttributes(){return["esc","golpe","g","x"]}
 constructor(){super();this.attachShadow({mode:"open"})}
 connectedCallback(){if(!this.o){this.o=new MutationObserver(()=>this.pinta())}this.o.observe(this,{childList:true,characterData:true,subtree:true});this.pinta()}
 disconnectedCallback(){this.o&&this.o.disconnect()}
 attributeChangedCallback(){if(this.isConnected)this.pinta()}
 pinta(){const t=this.textContent.trim(),e=this.getAttribute("esc"),b=this.getAttribute("golpe"),k=[t,e,b].join("|");if(k===this.k)return;this.k=k;const S=this.shadowRoot,L=[...t].map(c=>G[c]);
  this.setAttribute("role","img");this.setAttribute("aria-label",t);
  if(L.some(q=>!q)){let s=S.querySelector("slot");if(!s){S.innerHTML="<style>:host{display:inline-block}</style><slot></slot>";this.sv=null}return}
  const m=+this.getAttribute("x")||1,w=(L.reduce((a,q)=>a+q.w+1,0)-1)*m,g=(this.getAttribute("g")||"").split("x").map(Number),C=g[0]||Math.max(1,w),F=g[1]||7*m,abajo=e!=null||b!=null?5:0;
  let x=Math.round((C-w)/2),y0=Math.floor((F-abajo-7*m)/2),d="";
  for(const q of L){for(let j=0;j<7;j++)for(let i=0;i<q.w;i++)if(q.f[j]>>(q.w-1-i)&1)for(let u=0;u<m;u++)for(let v=0;v<m;v++)d+=pt(x+i*m+u,y0+j*m+v);x+=(q.w+1)*m}
  let me="";const y=F-4;
  if(e!=null){const md=C>>1,M=md-2;for(let s=-5;s<=5;s++)me+=pt(md+Math.round(s/5*M),F-2);me+=pt(md,F-3);if(e!==""){const p=Math.round(Math.max(-50,Math.min(50,+e))/50*M),z=Math.sign(p);for(let i=0;i<=Math.abs(p);i++)d+=pt(md+z*i,y-1)+pt(md+z*i,y);d+=pt(md+p,y-2)}}
  if(b!=null){const[n,T]=b.split("/").map(Number),A=Math.min(7,Math.floor((C-4)/T)-2),x0=Math.round((C-T*(A+2)+2)/2);for(let i=0;i<T;i++)for(let u=0;u<A;u++){const o=pt(x0+i*(A+2)+u,y)+(i===0||i===n-1?pt(x0+i*(A+2)+u,y+1):"");if(i===n-1)d+=o;else me+=o}}
  let v=this.sv;if(!v||v.C!==C||v.F!==F){const id="p"+ ++nid;S.innerHTML=CSS+`<svg viewBox="0 0 ${C} ${F}" aria-hidden="true" style="--c:${C};--f:${F}">${g[0]?`<defs><pattern id="${id}" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r="${R}"/></pattern></defs><rect width="${C}" height="${F}" fill="url(#${id})" opacity=".085"/>`:""}<path opacity=".34"/><path/></svg>`;const P=S.querySelectorAll("path");v=this.sv={C,F,m:P[0],d:P[1]}}
  v.m.setAttribute("d",me);v.d.setAttribute("d",d)}}
customElements.define("led-t",Led);
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 af:["Afinador","Tuner","调音器","الموالف","Penala","Accordeur","Accordatore"],me:["Metrónomo","Metronome","节拍器","المترونوم","Metronom","Métronome","Metronomo"],
 afH:["Toca una cuerda cerca del micrófono. El sonido no se graba ni sale de tu móvil.","Play a string near the microphone. The sound isn’t recorded and never leaves your phone.","在麦克风附近拨动一根弦。声音不会被录制，也不会离开你的手机。","اعزف وترًا قرب الميكروفون. لا يُسجَّل الصوت ولا يغادر هاتفك.","Petik satu senar di dekat mikrofon. Suara tidak direkam dan tidak keluar dari ponselmu.","Joue une corde près du micro. Le son n’est pas enregistré et ne quitte pas ton téléphone.","Suona una corda vicino al microfono. Il suono non viene registrato e non esce dal tuo telefono."],
 go:["Empezar a afinar","Start tuning","开始调音","ابدأ الضبط","Mulai menyetel","Commencer","Inizia ad accordare"],stop:["Parar","Stop","停止","إيقاف","Berhenti","Arrêter","Ferma"],
 lis:["Toca una cuerda","Play a string","拨动一根弦","اعزف وترًا","Petik satu senar","Joue une corde","Suona una corda"],ok:["Afinada","In tune","已调准","مضبوط","Pas","Juste","Accordata"],
 up:["Aprieta un poco","Tighten a little","稍微调紧","شُدّ قليلًا","Kencangkan sedikit","Tends un peu","Tendi un po’"],dn:["Afloja un poco","Loosen a little","稍微调松","أرخِ قليلًا","Kendurkan sedikit","Détends un peu","Allenta un po’"],
 gu:["Guitarra","Guitar","吉他","غيتار","Gitar","Guitare","Chitarra"],dd:["Drop D","Drop D","Drop D","Drop D","Drop D","Drop D"],hb:["Medio tono abajo","Half step down","降半音","نصف درجة أدنى","Turun setengah","Demi-ton plus bas","Mezzo tono sotto"],ba:["Bajo","Bass","贝斯","باص","Bas","Basse","Basso"],uk:["Ukelele","Ukulele","尤克里里","يوكوليلي","Ukulele","Ukulélé","Ukulele"],cr:["Cromático","Chromatic","半音阶","كروماتي","Kromatik","Chromatique","Cromatico"],
 inst:["Instrumento","Instrument","乐器","الآلة","Instrumen","Instrument","Strumento"],ref:["Oír la nota","Hear the note","听音","اسمع النغمة","Dengar nada","Écouter la note","Ascolta la nota"],
 play:["Empezar","Start","开始","ابدأ","Mulai","Démarrer","Inizia"],tap:["Marcar el ritmo","Tap the beat","点按节拍","انقر الإيقاع","Ketuk irama","Taper le rythme","Batti il tempo"],tapH:["Toca al menos cuatro veces siguiendo la canción","Tap at least four times along with the song","跟着歌曲至少点按四次","انقر أربع مرات على الأقل مع الأغنية","Ketuk minimal empat kali mengikuti lagu","Tape au moins quatre fois en suivant la chanson","Tocca almeno quattro volte seguendo la canzone"],
 cmp:["Compás","Time","拍号","الميزان","Birama","Mesure","Tempo"]};
const x=k=>P[k][(S.lang|0)>=0&&(S.lang|0)<7?S.lang|0:0];
const NN=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],nom=m=>NN[((m%12)+12)%12],hz=(m,a)=>a*Math.pow(2,(m-69)/12);
const INS={gu:[40,45,50,55,59,64],dd:[38,45,50,55,59,64],hb:[39,44,49,54,58,63],ba:[28,33,38,43],uk:[67,60,64,69],cr:[]};
const Z=()=>S.afi=Object.assign({i:"gu",a:440,b:90,c:4},S.afi||{});

function pitch(b,sr){const n=b.length;let e=0,md=0;for(let i=0;i<n;i++)md+=b[i];md/=n;for(let i=0;i<n;i++)e+=(b[i]-md)**2;const rms=Math.sqrt(e/n);if(rms<.0035)return{f:0,rms};
  const lo=Math.floor(sr/1400),hi=Math.min(Math.floor(sr/26),n>>1),W=n-hi-1,d=new Float32Array(hi+2),c=new Float32Array(hi+2);
  for(let t=1;t<=hi+1;t++){let s=0;for(let i=0;i<W;i+=2){const v=b[i]-b[i+t];s+=v*v}d[t]=s}
  let r=0;c[0]=1;for(let t=1;t<=hi+1;t++){r+=d[t];c[t]=r?d[t]*t/r:1}
  let T=0;for(let t=lo;t<=hi;t++)if(c[t]<.12){while(t<hi&&c[t+1]<c[t])t++;T=t;break}
  if(!T){let m=1;for(let t=lo;t<=hi;t++)if(c[t]<m){m=c[t];T=t}if(m>.28)return{f:0,rms}}
  const pb=t=>{const a=d[t-1],m=d[t],z=d[t+1],q=a-2*m+z;return t+(q?(a-z)/(2*q):0)};
  let P0=pb(T);
  for(const k of [2,4,8]){const q=Math.round(P0*k);if(q+2>hi)break;let b0=q;for(let t=q-2;t<=q+2;t++)if(d[t]<d[b0])b0=t;if(c[b0]<.3)P0=pb(b0)/k}
  return{f:sr/P0,rms,c:c[T]}}
window.__afPitch=pitch;

const F={on:false,st:null,cx:null,an:null,buf:null,raf:0,h:[],t:0,ref:null,err:"",ok0:0};
const card=()=>{const z=Z(),I=INS[z.i]||INS.gu;
  return `<div class="card atbox afb" id="afb"><p class="mut">${x("afH")}</p>
  <div class="afn" aria-live="polite"><span class="pant"><led-t id="afno" g="69x27" x="2" esc="">–</led-t></span><span class="mut" id="afhz" dir="ltr">&nbsp;</span></div>
  <p class="afm" id="afm">${F.on?x("lis"):"&nbsp;"}</p>
  ${I.length?`<div class="afs" dir="ltr">${I.map((m,i)=>`<button type="button" data-a="afref" data-v="${m}" data-afs="${m}" aria-label="${x("ref")}: ${nom(m)}"><b>${nom(m)}</b><small>${I.length-i}</small></button>`).join("")}</div>`:""}
  ${F.err?`<p class="mut">${F.err}</p>`:""}
  <div class="row afrow"><button class="pri" data-a="afgo">${ic(F.on?"pause":"mic")}${x(F.on?"stop":"go")}</button></div>
  <div class="bk2 afo"><label class="fl">${x("inst")}<select data-afx="i">${Object.keys(INS).map(k=>`<option value="${k}"${k===z.i?" selected":""}>${x(k)}</option>`).join("")}</select></label><label class="fl">${"La / A4"}<select data-afx="a">${[432,438,440,441,442,443,444,445].map(v=>`<option value="${v}"${v===z.a?" selected":""}>${v} Hz</option>`).join("")}</select></label></div></div>`};
function paint(r){const z=Z(),I=INS[z.i],q=s=>document.getElementById(s),no=q("afno");if(!no)return;
  if(!r){if(performance.now()-F.t>1400){F.h=[];no.textContent="–";no.closest(".afn").classList.remove("ok");q("afhz").innerHTML="&nbsp;";q("afm").textContent=x("lis");no.setAttribute("esc","");document.querySelectorAll("[data-afs]").forEach(b=>b.classList.remove("on"))}return}
  let m=69+12*Math.log2(r/z.a),g;if(I.length)g=I.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);else g=Math.round(m);
  const lejos=Math.abs(m-g)>3.5;if(lejos)g=Math.round(m);
  const c=(m-g)*100,cl=Math.max(-50,Math.min(50,c)),ok=Math.abs(c)<=3;F.t=performance.now();
  no.textContent=nom(lejos||!I.length?g:g);q("afhz").textContent=r.toFixed(1)+" Hz · "+(c>=.05?"+":c<=-.05?"−":"")+Math.abs(c).toFixed(Math.abs(c)<10?1:0)+" cent";
  no.closest(".afn").classList.toggle("ok",ok);no.setAttribute("esc",Math.round(cl));
  q("afm").textContent=x(ok?"ok":c<0?"up":"dn");document.querySelectorAll("[data-afs]").forEach(b=>{const on=+b.dataset.afs===g;b.classList.toggle("on",on);if(on&&ok)b.classList.add("ok")})}
let last=0;
function loop(ts){if(!F.on)return;if(!document.getElementById("afb")||document.hidden){stop();return}F.raf=requestAnimationFrame(loop);if(ts-last<70)return;last=ts;
  F.an.getFloatTimeDomainData(F.buf);if(performance.now()<(F.mute||0))return;const r=pitch(F.buf,F.cx.sampleRate);if(!r.f){paint(0);return}
  if(F.h.length&&Math.abs(12*Math.log2(r.f/F.h[F.h.length-1]))>.8)F.h=F.nu&&Math.abs(12*Math.log2(r.f/F.nu))<.8?[]:F.h.concat();
  if(F.h.length&&Math.abs(12*Math.log2(r.f/F.h[F.h.length-1]))>.8){F.nu=r.f;return}
  F.nu=0;F.h.push(r.f);if(F.h.length>7)F.h.shift();const s=[...F.h].sort((a,b)=>a-b);paint(s[s.length>>1])}
async function go(){F.err="";const t0=performance.now();mstop();try{if(typeof pause==="function"&&playing)pause()}catch(e){}
  try{F.st=await micStream(false);if(!document.getElementById("afb")){F.st.getTracks().forEach(t=>t.stop());F.st=null;return}
    F.cx=new(window.AudioContext||window.webkitAudioContext)();if(F.cx.state==="suspended")await F.cx.resume();F.an=F.cx.createAnalyser();F.an.fftSize=8192;F.buf=new Float32Array(F.an.fftSize);F.cx.createMediaStreamSource(F.st).connect(F.an);F.h=[];F.t=0;F.on=true;pinta();F.raf=requestAnimationFrame(loop)}
  catch(e){soltar();F.err=esc(micTx(await micWhy(e,performance.now()-t0,"afinador")));pinta()}}
function soltar(){F.on=false;cancelAnimationFrame(F.raf);try{F.st&&F.st.getTracks().forEach(t=>t.stop())}catch(e){}F.st=null;try{F.cx&&F.cx.close()}catch(e){}F.cx=F.an=null}
function stop(){if(!F.on&&!F.st)return;soltar();pinta()}
let RC=null;
function refe(m){try{RC=RC||new(window.AudioContext||window.webkitAudioContext)();RC.resume();const t=RC.currentTime+.02,f=hz(m,Z().a),g=RC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+2);g.connect(RC.destination);[[1,1],[2,.5],[3,.28],[4,.12]].forEach(([k,v])=>{const o=RC.createOscillator(),q=RC.createGain();o.frequency.value=f*k;q.gain.value=v*.5;o.connect(q);q.connect(g);o.start(t);o.stop(t+2.05)});F.mute=performance.now()+2100}catch(e){}}

const M={on:false,t:0,n:0,id:0,q:[],tp:[]};
const mcard=()=>{const z=Z();return `<div class="card atbox afb meb" id="meb"><div class="mebp" aria-live="polite"><button class="ib" data-a="mebd" data-v="-1" aria-label="−1">−</button><span><span class="pant"><led-t id="mebn" g="47x27" x="2" golpe="0/${z.c}">${z.b}</led-t></span><small class="mut">BPM</small></span><button class="ib" data-a="mebd" data-v="1" aria-label="+1">+</button></div>
  <input type="range" min="40" max="240" step="1" value="${z.b}" data-afx="b" aria-label="BPM">
  <div class="row afrow"><button class="pri" data-a="mego">${ic(M.on?"pause":"play")}${x(M.on?"stop":"play")}</button><button class="pill" data-a="metap">${x("tap")}</button></div><p class="mut" id="mett">${x("tapH")}</p>
  <label class="fl">${x("cmp")}<select data-afx="c">${[2,3,4,5,6,7].map(v=>`<option value="${v}"${v===z.c?" selected":""}>${v}/${v>5?8:4}</option>`).join("")}</select></label></div>`};
function tic(t,a){const c=M.cx,o=c.createOscillator(),g=c.createGain();o.frequency.value=a?1500:1000;g.gain.setValueAtTime(a?.5:.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.06)}
function prog(){if(!M.on)return;if(!document.getElementById("meb")){mstop();return}const z=Z(),c=M.cx;if(M.t<c.currentTime-.2)M.t=c.currentTime+.05;while(M.t<c.currentTime+(document.hidden?1.3:.2)){const k=M.n%z.c;tic(M.t,k===0);const d=(M.t-c.currentTime)*1000;setTimeout(()=>{if(!M.on)return;const e=document.getElementById("mebn");if(e)e.setAttribute("golpe",(k+1)+"/"+z.c)},Math.max(0,d));M.t+=60/z.b;M.n++}}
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
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 low:["Muy bajo: acércate al micrófono","Too quiet: move closer to the mic","声音太小：靠近麦克风","منخفض جدًا: اقترب من الميكروفون","Terlalu pelan: dekatkan ke mikrofon","Trop faible : rapproche-toi du micro","Troppo basso: avvicinati al microfono"],
 ok:["Buen nivel","Good level","音量合适","مستوى جيد","Level bagus","Bon niveau","Buon livello"],
 sat:["Satura: aléjate un poco","Clipping: move back a little","失真：稍微远一点","تشويش: ابتعد قليلًا","Pecah: mundur sedikit","Ça sature : recule un peu","Satura: allontanati un po’"],
 idle:["El nivel de tu voz se verá aquí al grabar","Your voice level shows here while recording","录音时此处显示音量","يظهر مستوى صوتك هنا أثناء التسجيل","Level suaramu tampil di sini saat merekam","Le niveau de ta voix s’affiche ici pendant l’enregistrement","Il livello della tua voce si vedrà qui mentre registri"],
 satT:["saturada","clipped","失真","مشوّشة","pecah","saturée","saturata"],
 satM:["Esta toma ha saturado en algún momento. Prueba otra un poco más lejos del micrófono.","This take clipped at some point. Try another a little further from the mic.","这次录音有失真。离麦克风稍远一点再录一次。","حدث تشويش في هذا التسجيل. جرّب مرة أخرى أبعد قليلًا عن الميكروفون.","Rekaman ini sempat pecah. Coba lagi sedikit lebih jauh dari mikrofon.","Cette prise a saturé par moments. Refais-en une un peu plus loin du micro.","Questa take ha saturato in qualche punto. Provane un’altra un po’ più lontano dal microfono."],
 cal:["Ajustar al móvil","Match my phone","校准手机","ضبط مع الهاتف","Sesuaikan ponsel","Régler sur mon téléphone","Adatta al telefono"],
 calD:["Mide el retraso de este móvil para que la voz caiga en su sitio","Measures this phone’s delay so your voice lands in time","测量此手机的延迟，让人声准确对拍","يقيس تأخّر هاتفك ليقع صوتك في مكانه","Mengukur jeda ponsel ini agar suara pas","Mesure le retard de ce téléphone pour que la voix tombe juste","Misura il ritardo di questo telefono perché la voce cada al posto giusto"],
 calN:["Medido: {n} ms","Measured: {n} ms","已测量：{n} 毫秒","تم القياس: {n} م.ث","Terukur: {n} ms","Mesuré : {n} ms","Misurato: {n} ms"],
 calGo:["Escuchando los clics. Si llevas auriculares, acércalos al micrófono.","Listening for the clicks. If you wear headphones, hold them near the mic.","正在听取点击声。若戴耳机，请靠近麦克风。","أستمع إلى النقرات. إن كنت تضع سماعات فقرّبها من الميكروفون.","Mendengarkan klik. Jika memakai headphone, dekatkan ke mikrofon.","J’écoute les clics. Si tu as un casque, approche-le du micro.","Ascolto dei clic. Se hai le cuffie, avvicinale al microfono."],
 calOk:["Listo. Tus próximas tomas ya cuentan con ese retraso.","Done. Your next takes will allow for that delay.","完成。之后的录音会自动补偿。","تم. ستراعي تسجيلاتك القادمة هذا التأخر.","Selesai. Rekaman berikutnya sudah memperhitungkannya.","C’est fait. Tes prochaines prises en tiendront compte.","Fatto. Le tue prossime take tengono già conto di quel ritardo."],
 calNo:["No se han oído bien los clics. Sube el volumen, busca silencio y repite.","The clicks weren’t clear. Turn the volume up, find a quiet spot and retry.","没有听清点击声。请调高音量，在安静处重试。","لم تُسمع النقرات بوضوح. ارفع الصوت وابحث عن هدوء ثم أعد.","Klik tidak terdengar jelas. Naikkan volume, cari tempat tenang, lalu ulangi.","Les clics n’étaient pas nets. Monte le volume, trouve le calme et recommence.","I clic non si sono sentiti bene. Alza il volume, cerca silenzio e ripeti."],
 bt:["Parece que usas auriculares Bluetooth: llegan con retraso. Ajusta el móvil con ellos puestos o usa cable.","You seem to be on Bluetooth headphones, which lag. Match your phone with them on, or use a cable.","你似乎在用蓝牙耳机，会有延迟。请戴着校准，或改用有线耳机。","يبدو أنك تستخدم سماعات بلوتوث وهي تتأخر. اضبط الهاتف وهي متصلة أو استخدم سلكًا.","Sepertinya kamu memakai headphone Bluetooth yang punya jeda. Sesuaikan saat dipakai, atau gunakan kabel.","On dirait un casque Bluetooth : il a du retard. Règle le téléphone avec, ou prends un câble.","Sembra che usi cuffie Bluetooth: arrivano in ritardo. Adatta il telefono con quelle indosso o usa il cavo."],
 met:["Metrónomo","Metronome","节拍器","المترونوم","Metronom","Métronome","Metronomo"],
 metD:["Suena mientras grabas. Mejor con auriculares.","Plays while you record. Best with headphones.","录音时播放，建议戴耳机。","يعمل أثناء التسجيل. الأفضل مع السماعات.","Berbunyi saat merekam. Lebih baik pakai headphone.","Il joue pendant l’enregistrement. Mieux au casque.","Suona mentre registri. Meglio con le cuffie."],
 amb:["Ambiente","Space","空间","الأجواء","Ruang","Ambiance","Ambiente"],a0:["Seco","Dry","干声","جاف","Kering","Sec","Asciutto"],a1:["Cabina","Booth","录音间","كابينة","Bilik","Cabine","Cabina"],a2:["Sala","Room","房间","غرفة","Ruangan","Salle","Sala"],a3:["Escenario","Stage","舞台","مسرح","Panggung","Scène","Palco"],
 vx:["Efecto en toda la voz","Effect on the whole voice","整段人声效果","مؤثر على الصوت كله","Efek untuk seluruh suara","Effet sur toute la voix","Effetto su tutta la voce"],vx0:["No","Off","关","بدون","Mati","Non","No"],vx1:["Teléfono","Telephone","电话","هاتف","Telepon","Téléphone","Telefono"],vx2:["Megáfono","Megaphone","扩音器","مكبّر صوت","Megafon","Mégaphone","Megafono"],
 ec:["Eco a tempo","Echo in time","节拍回声","صدى مع الإيقاع","Gema sesuai tempo","Écho en rythme","Eco a tempo"],ec0:["No","Off","关","بدون","Mati","Non","No"],ec1:["Corto","Short","短","قصير","Pendek","Court","Corto"],ec2:["Con swing","Swing","摇摆","متأرجح","Swing","Swing","Con swing"],ec3:["Largo","Long","长","طويل","Panjang","Long","Lungo"],
 amq:["Cantidad","Amount","强度","المقدار","Kadar","Quantité","Quantità"],
 prep:["Preparando la mezcla…","Preparing the mix…","正在混音…","جارٍ تجهيز المزج…","Menyiapkan mix…","Préparation du mixage…","Preparazione del mix…"],
 fx:["Escuchar con filtro y ambiente","Listen with filter and space","带滤波和空间试听","استمع مع الفلتر والأجواء","Dengar dengan filter dan ruang","Écouter avec filtre et ambiance","Ascolta con filtro e ambiente"],
 sum:["Sumar voz","Layer voice","叠加人声","إضافة كطبقة","Tambah lapisan","Superposer","Aggiungi voce"],
 r0:["Principal","Lead","主唱","رئيسي","Utama","Principale","Principale"],r1:["Doblaje","Double","叠唱","مضاعفة","Dobel","Doublage","Doppia"],r2:["Coro","Backing","和声","كورال","Latar","Chœur","Coro"],
 vol:["Volumen","Volume","音量","الصوت","Volume","Volume","Volume"],pan:["Lado","Side","左右","الجهة","Sisi","Côté","Lato"],
 vcs:["{n} voces sumadas","{n} layered voices","已叠加 {n} 轨人声","{n} طبقات صوتية","{n} lapisan suara","{n} voix superposées","{n} voci aggiunte"],
 pro:["Cuenta Pro","Pro account","Pro 账户","حساب برو","Akun Pro","Compte Pro","Account Pro"],
 proD:["Apágalo para usar Lyricist como una cuenta normal. Cambia al momento y solo lo ves tú.","Turn it off to use Lyricist as a normal account. It changes at once and only you see it.","关闭后以普通账户使用。立即生效，仅你可见。","أوقفه لاستخدام Lyricist كحساب عادي. يتغيّر فورًا ولا يراه غيرك.","Matikan untuk memakai Lyricist sebagai akun biasa. Langsung berubah dan hanya kamu yang melihat.","Désactive-le pour utiliser Lyricist comme un compte normal. Effet immédiat, visible par toi seul.","Spegnilo per usare Lyricist come un account normale. Cambia subito e lo vedi solo tu."],
 proNo:["No se pudo cambiar. Comprueba la conexión.","Couldn’t change it. Check your connection.","无法更改，请检查网络。","تعذّر التغيير. تحقّق من الاتصال.","Tidak bisa diubah. Periksa koneksi.","Impossible de changer. Vérifie la connexion.","Non è stato possibile cambiare. Controlla la connessione."],
 pro1:["Tu cuenta tiene todo lo de Pro.","Your account has everything in Pro.","你的账户拥有 Pro 的全部功能。","حسابك يضم كل مزايا برو.","Akunmu punya semua fitur Pro.","Ton compte a tout ce que Pro comprend.","Il tuo account ha tutto quello di Pro."]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};window.gbx=x;

const PK="lyricist-plan";let plan=null,planU=null;
const uid=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"";
window.esPro=()=>{const u=uid();if(!u)return false;if(planU!==u){planU=u;try{const m=JSON.parse(localStorage.getItem(PK)||"{}");plan=m.u===u?m.p:null}catch(e){plan=null}planCarga()}return plan==="premium"};
function planPon(p){const was=plan;plan=p;planU=uid();try{localStorage.setItem(PK,JSON.stringify({u:planU,p}))}catch(e){}
 try{if(window.__ev)__ev.EV.prem=p}catch(e){}
 if(was===p)return;
 try{if(TK.rec||TK.cd)return;if(V.modal==="takes"||V.modal==="maq"||V.modal==="tked"&&!TK.rec)modal();if(V.name==="artist"||V.name==="settings"){const y=scrollY;render();scrollTo(0,y)}if(window.comPinta)comPinta()}catch(e){}}
window.planPon=planPon;
async function planCarga(){const u=uid();if(!u||!window.lyricSB)return;try{const r=await lyricSB.rpc("my_plan");if(u===uid()&&!r.error&&typeof r.data==="string")planPon(r.data)}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&uid())planCarga()});
window.planFila=()=>window.lgFounder&&lgFounder()?swR("plansw","",x("pro"),x("proD"),esPro()):"";

window.tkLat=k=>k.ms!=null?k.ms:(k.lat||k.io||0);
const CK="lyricist-retraso",cals=()=>{try{return JSON.parse(localStorage.getItem(CK)||"{}")}catch(e){return{}}};
const clave=st=>{try{return(st.getAudioTracks()[0].label||"mic").slice(0,80)}catch(e){return"mic"}};
const oido=()=>window.MIC?MIC.oido():"";
const calUlt=()=>{const c=cals();return c._u&&c[c._u]!=null?c[c._u]:null};
window.gbIo=(st,cx)=>{const c=cals(),k=clave(st)+oido();if(c[k]!=null)return c[k];let il=0;try{il=st.getAudioTracks()[0].getSettings().latency||0}catch(e){}return Math.min(400,Math.round(((cx.baseLatency||0)+(cx.outputLatency||0)+il)*1000))};
const esBt=(st,cx)=>/bluetooth|airpods|buds|hands-?free|headset \(|wh-\d|wf-\d/i.test(clave(st))||!!window.MIC&&MIC.bt()||(cx.outputLatency||0)>.14;

const tic=window.gbTic=(cx,t,a,v)=>{const o=cx.createOscillator(),g=cx.createGain();o.type="triangle";o.frequency.setValueAtTime(a?1760:1240,t);o.frequency.exponentialRampToValueAtTime(a?1100:820,t+.03);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.5,t+.0015);g.gain.exponentialRampToValueAtTime(.0008,t+.06);o.connect(g);g.connect(cx.destination);o.start(t);o.stop(t+.07);return o};
window.gbPulso=b=>{b=+b>0?+b:92;while(b>150)b/=2;while(b<62)b*=2;return 60/b};
window.gbVivo=async cx=>{if(cx.state!=="running")await Promise.race([cx.resume().catch(()=>{}),tWait(1500)]);const c0=cx.currentTime;for(let i=0;i<60&&cx.currentTime===c0;i++)await tWait(10);return cx.state==="running"};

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
window.gbMetro=(cx,t,p)=>{let n=0;const g=()=>{while(t<cx.currentTime+.3){tic(cx,t,n%4===0,.34);t+=p;n++}};g();G.tm=setInterval(g,80)};

const PAT=[0,.43,.98,1.37,2.02,2.51];
window.gbBusca=(d,sr,off)=>{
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

const AM={1:{rt:.28,pre:.003,hf:.5,er:[7,11,17,23],g:.5,w:.5},2:{rt:1,pre:.016,hf:.42,er:[13,21,34,47,61],g:.5,w:.9},3:{rt:2.3,pre:.034,hf:.36,er:[29,43,67,89,113],g:.46,w:1,eco:.2}};
const IR=new Map();
function sala(k,sr){const id=k+"|"+sr;if(IR.has(id))return IR.get(id);const a=AM[k],n=Math.ceil(sr*(a.rt*1.15+.05)),b=new AudioBuffer({numberOfChannels:2,length:n,sampleRate:sr});
 let z=k*7919+17;const rnd=()=>(z=(z*16807)%2147483647)/1073741823.5-1;
 for(let c=0;c<2;c++){const d=b.getChannelData(c),dec=Math.log(1000)/(a.rt*sr),at=sr*.012*k;let lp=0;
  for(let i=0;i<n;i++){const t=i/n,q=.92-(.92-.1)*Math.min(1,Math.pow(t,a.hf));lp+=q*(rnd()-lp);d[i]=lp*Math.exp(-dec*i)*Math.min(1,i/at)/Math.sqrt(q)}
  a.er.forEach((m,j)=>{const i=Math.round(sr*(m+(c?1.7*(j+1)%5:0))/1000);if(i<n)d[i]+=(j%2?-1:1)*(1.5-.22*j)*(c===j%2?1:.72)});
  const f=Math.min(n,Math.round(sr*.02));for(let i=0;i<f;i++)d[n-1-i]*=i/f}
 IR.set(id,b);return b}
const EC=[0,.5,.75,1],EF=.36;
window.ecoBus=(cx,k,bpm)=>{const T=gbPulso(bpm)*EC[k],i=cx.createGain(),hp=cx.createBiquadFilter(),lp=cx.createBiquadFilter(),d1=cx.createDelay(4),d2=cx.createDelay(4),fb=cx.createGain(),o=cx.createGain(),lado=(n,v)=>{if(!cx.createStereoPanner){n.connect(o);return}const p=cx.createStereoPanner();p.pan.value=v;n.connect(p);p.connect(o)};
 hp.type="highpass";hp.frequency.value=320;lp.type="lowpass";lp.frequency.value=3600;d1.delayTime.value=d2.delayTime.value=Math.min(3.9,T);fb.gain.value=EF;o.gain.value=.24;const g2=cx.createGain();g2.gain.value=EF;
 i.connect(hp);hp.connect(d1);d1.connect(lp);lado(lp,-.45);lp.connect(g2);g2.connect(d2);lado(d2,.45);d2.connect(fb);fb.connect(d1);return{in:i,out:o}};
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
 if(a.eco){const e=cx.createDelay(2),fb=cx.createGain(),l2=cx.createBiquadFilter(),eg=cx.createGain();e.delayTime.value=gbPulso(bpm)*.75;fb.gain.value=.26;l2.type="lowpass";l2.frequency.value=3200;eg.gain.value=a.eco;hp.connect(e);e.connect(l2);l2.connect(fb);fb.connect(e);l2.connect(eg);eg.connect(o);eg.connect(dl)}
 return{in:i,out:o}};
const seg=(a,arr,c)=>`<div class="seg2">${arr.map(([v,l])=>`<button class="${String(v)===String(c)?"on":""}" aria-pressed="${String(v)===String(c)}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
window.rvFilas=()=>{const mx=MIX();return `<div class="mixr gbam"><span class="mut">${x("amb")}</span>${seg("mixrv",[0,1,2,3].map(i=>[i,x("a"+i)]),mx.rv)}</div><div class="mixr gbq${mx.rv?"":" no"}"><span class="mut">${x("amq")}</span><input type="range" min="5" max="100" value="${Math.round(mx.rq*100)}" data-gb="rq"${mx.rv?"":" disabled"} aria-label="${x("amb")}: ${x("amq")}"></div><div class="mixr gbam"><span class="mut">${x("ec")}</span>${seg("mixec",[0,1,2,3].map(i=>[i,x("ec"+i)]),mx.ec|0)}</div>${esPro()||mx.vx?`<div class="mixr gbam"><span class="mut">${x("vx")}</span>${seg("mixvx",(esPro()?[0,1,2]:[0,mx.vx]).map(i=>[i,x("vx"+i)]),mx.vx|0)}</div>`:""}`};

const ROL=[[1,0],[.62,-.3],[.5,.55]];
window.tkCapas=(k,beat)=>{if(!esPro())return[];const s=song();if(!s)return[];const R=(k&&k.rate)||(k?1:rate);return(s.takes||[]).filter(q=>q.mz&&q.off!=null&&(!k||q.id!==k.id)&&(!q.beat||q.beat===beat)&&Math.abs((q.rate||1)-R)<.001).slice(0,8)};
window.tkVoz=k=>esPro()&&k.mz?{v:k.v==null?ROL[k.rol|0][0]:k.v,p:k.p==null?ROL[k.rol|0][1]:k.p}:{v:1,p:0};
const DC=new Map();
window.tkDec=async id=>{if(DC.has(id)){const b=DC.get(id);DC.delete(id);DC.set(id,b);return b}const o=await aget("take-"+id);if(!o||!o.ab)return null;const b=await decAudio(o.ab);DC.set(id,b);while(DC.size>4)DC.delete(DC.keys().next().value);return b};
window.tkPon=(id,b)=>{b?DC.set(id,b):DC.delete(id)};
window.tkLado=(cx,n,p)=>{if(!p||!cx.createStereoPanner)return n;const s=cx.createStereoPanner();s.pan.value=p;n.connect(s);return s};
window.gbCapas=async()=>{const r=[];for(const q of tkCapas(null,curId)){const b=await tkDec(q.id);if(b)r.push({q,b})}return r};
window.gbSuenan=(L,at)=>{for(const{q,b}of L){const s=ctx.createBufferSource(),g=ctx.createGain(),z=tkVoz(q),d=q.off/rate-tkLat(q)/1000-pos/rate;s.buffer=b;g.gain.value=z.v;s.connect(g);tkLado(ctx,g,z.p).connect(vgn);if(d>=0)s.start(at+d);else if(-d<b.duration)s.start(at,-d);G.mon.push(s)}};
window.tkVozFila=k=>{if(!k.mz||!esPro())return"";const z=tkVoz(k);return `<div class="gbv">${seg("tkrol",[0,1,2].map(i=>[k.id+"|"+i,x("r"+i)]),k.id+"|"+(k.rol|0))}
 <label class="mixr"><span class="mut">${x("vol")}</span><input type="range" class="gbl" min="0" max="100" value="${Math.round(z.v*100)}" data-gb="v" data-id="${k.id}" aria-label="${x("vol")}"></label><label class="mixr"><span class="mut">${x("pan")}</span><input type="range" min="-100" max="100" value="${Math.round(z.p*100)}" data-gb="p" data-id="${k.id}" aria-label="${x("pan")}"></label></div>`};
window.tkSuma=k=>k.off!=null&&esPro()?`<button class="pill${k.mz?" on":""}" aria-pressed="${!!k.mz}" data-a="tkmz" data-id="${k.id}">${ic(k.mz?"check":"plus")}${x("sum")}</button>`:"";

window.gbNivel=()=>`<div class="gbm" id="gbm" data-e="" aria-hidden="true"><i></i></div><p class="mut hn" id="gbt" role="status">${x("idle")}</p>`;
window.gbOpc=()=>{const mx=MIX(),u=calUlt(),go=G.cal==="go";
 return (TK.wb?`<div class="gbc"><span class="sm1"><b>${x("cal")}</b><span class="mut" role="status">${go?x("calGo"):G.cal==="ok"?x("calN",u)+". "+x("calOk"):G.cal==="no"?x("calNo"):u!=null?x("calN",u):x("calD")}</span></span><button class="ib" data-a="gbcal" aria-label="${x("cal")}"${go||TK.rec||TK.cd?" disabled":""}>${ic("clock")}</button></div>${G.bt&&G.cal!=="ok"?`<p class="mut hn warn">${x("bt")}</p>`:""}${lpFila()}`
 :`${swR("gbmet",mx.met?0:1,x("met"),x("metD"),mx.met)}${mx.met?`<div class="gbb"><button class="ib sm" data-a="gbbpm" data-v="-1" aria-label="−1">−</button><b dir="ltr">${mx.mb} BPM</b><button class="ib sm" data-a="gbbpm" data-v="1" aria-label="+1">+</button></div>`:""}`)};
Object.assign(A,{
 gbcal:()=>calibra(),
 gbmet:(id,v)=>{const m=MIX();m.met=+v;if(m.met){const l=cur();m.mb=Math.round(l&&+l.bpm?+l.bpm*rate:m.mb)}save();modal()},
 gbbpm:(id,v)=>{const m=MIX();m.mb=Math.max(40,Math.min(240,m.mb+ +v));save();const b=document.querySelector(".gbb b");if(b)b.textContent=m.mb+" BPM"},
 mixvx:(id,v)=>{if(+v&&!esPro())return;MIX().vx=+v;save();modal();tkCambia()},
 mixec:(id,v)=>{MIX().ec=+v;save();modal();tkCambia()},
 mixrv:(id,v)=>{MIX().rv=+v;save();modal();tkCambia()},
 tkmz:id=>{const k=(song().takes||[]).find(q=>q.id===id);if(!k)return;k.mz=!k.mz;if(k.mz&&k.rol==null)k.rol=(song().takes||[]).some(q=>q!==k&&q.mz&&!(q.rol|0))?1:0;touch();modal();tkCambia()},
 tkrol:(id,v)=>{const[i,r]=v.split("|"),k=(song().takes||[]).find(q=>q.id===i);if(!k)return;k.rol=+r;delete k.v;delete k.p;touch();modal();tkCambia()},
 plansw:async()=>{const b=document.querySelector('[data-a="plansw"]');if(b)b.disabled=true;try{const r=await lyricSB.rpc("probar_premium",{p_on:!esPro()});if(r.error)throw r.error;planPon(typeof r.data==="string"?r.data:"free")}catch(e){msgErr(x("proNo"))}if(b)b.disabled=false}
});
document.addEventListener("input",e=>{const i=e.target,g=i.dataset&&i.dataset.gb;if(!g)return;if(g==="rq")MIX().rq=+i.value/100;else{const k=(song().takes||[]).find(q=>q.id===i.dataset.id);if(!k)return;let v=+i.value/100;if(g==="p"&&Math.abs(v)<.06)v=0;k[g]=v}});
document.addEventListener("change",e=>{const g=e.target.dataset&&e.target.dataset.gb;if(!g)return;g==="rq"?save():touch();tkCambia()});

const MZ={au:null,url:"",key:"",job:0,tm:0,pk:null};
const SIL="data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
const iconos=()=>{if(V.modal!=="takes")return;document.querySelectorAll('#modal [data-a="tplay"],#modal [data-a="tplayb"]').forEach(b=>{const w=b.dataset.a==="tplayb",y=TK.pid===b.dataset.id&&!!TK.pb===w,on=y&&TK.au&&!TK.au.paused&&!TK.busy;b.classList.toggle("on",!!y);const k=on?"pause":w?"wave":"play";if(b._k!==k){b._k=k;b.innerHTML=ic(k)}});
 document.querySelectorAll("#modal [data-tkp]").forEach(e=>e.hidden=!(TK.busy&&TK.pid===e.dataset.tkp))};
window.tkIconos=iconos;
const oye=au=>{["play","pause"].forEach(e=>au.addEventListener(e,()=>{if(TK.au===au)iconos()}));au.addEventListener("ended",()=>{if(TK.au===au&&!TK.busy){stopTake();iconos()}});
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
window.tkCambia=()=>{clearTimeout(MZ.tm);if(V.modal==="maq"){window.mqRehaz&&mqRehaz();return}if(!TK.pb||!TK.au)return;MZ.tm=setTimeout(async()=>{const au=TK.au,k=(((song()||{}).takes)||[]).find(q=>q.id===TK.pid);if(!k||!TK.pb||TK.busy)return;const j=++MZ.job;
 try{if(!await mezcla(k,j)||TK.au!==au)return;const p=au.currentTime,on=!au.paused;au._pk=MZ.pk;au.src=MZ.url;au.currentTime=p;if(on)await au.play()}catch(e){}},260)};
window.tkCalla=()=>{MZ.job++;TK.busy=false;clearTimeout(MZ.tm)};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 nr:["Limpiar voz","Clean voice","净化人声","تنقية الصوت","Bersihkan suara","Nettoyer la voix","Pulisci voce"],
 nrD:["Baja el soplido de fondo y suaviza las eses","Lowers background hiss and softens S sounds","降低底噪，柔化齿音","يخفّض الهسيس ويلطّف حرف السين","Mengurangi desis latar dan melembutkan huruf S","Baisse le souffle et adoucit les « s »","Abbassa il soffio di fondo e addolcisce le esse"],
 pj:["Frases parejas","Even phrases","句句均衡","جُمل متوازنة","Frasa merata","Phrases égales","Frasi uniformi"],
 pjD:["Sube las frases flojas y baja las que se pasan, sin aplastar la voz","Lifts quiet phrases and eases loud ones, without squashing the voice","提升偏轻的乐句，压低过响的乐句，不挤压人声","يرفع الجمل الخافتة ويخفض العالية دون ضغط الصوت","Menaikkan frasa pelan dan menurunkan yang terlalu keras, tanpa menekan suara","Relève les phrases faibles et baisse les trop fortes, sans écraser la voix","Alza le frasi deboli e abbassa quelle troppo forti, senza schiacciare la voce"],
 cp:["Compresor","Compressor","压缩器","الضاغط","Kompresor","Compresseur","Compressore"],cp0:["No","Off","关","بدون","Mati","Non","No"],cp1:["Natural","Natural","自然","طبيعي","Alami","Naturel","Naturale"],cp2:["Firme","Firm","紧实","متماسك","Tegas","Ferme","Deciso"],
 cpD:["Sujeta los golpes y mantiene la voz delante, sin aplastarla","Catches the peaks and keeps the voice up front, without squashing it","控制突出的峰值，让人声始终靠前，不压扁","يضبط القمم ويُبقي الصوت في المقدمة دون سحقه","Menahan puncak dan menjaga suara tetap di depan, tanpa menekannya","Retient les pics et garde la voix devant, sans l’écraser","Trattiene i picchi e tiene la voce davanti, senza schiacciarla"],
 hu:["El beat hace sitio","Beat makes room","伴奏让位","الإيقاع يفسح المجال","Beat memberi ruang","Le beat fait de la place","Il beat fa spazio"],
 huD:["Mientras cantas se aparta un poco donde va tu voz. Al callar, vuelve entero","While you sing it steps back a little where your voice sits, then returns in full","演唱时伴奏在人声频段稍稍后退，停唱即恢复","أثناء غنائك يتراجع قليلًا حيث يقع صوتك، ثم يعود كاملًا","Saat bernyanyi, beat sedikit mundur di wilayah suaramu, lalu kembali penuh","Pendant que tu chantes, il s’efface un peu là où est ta voix, puis revient en entier","Mentre canti si sposta un po’ dove sta la tua voce. Quando taci, torna intero"],
 cu:["Dobles a tiempo","Doubles in time","叠唱对齐","المضاعفة في وقتها","Dobel tepat waktu","Doublages calés","Doppie a tempo"],
 cuD:["Cada frase de tus dobles y coros entra a la vez que la principal","Each phrase of your doubles and backings lands together with the lead","叠唱与和声的每一句都与主唱同时进入","كل جملة في المضاعفة والكورال تدخل مع الصوت الرئيسي","Setiap frasa dobel dan latar masuk bersama suara utama","Chaque phrase de tes doublages et chœurs entre avec la voix principale","Ogni frase delle tue doppie e dei cori entra insieme alla principale"],
 af:["Afinado","Tuning","音准","ضبط النغمة","Penalaan","Justesse","Intonazione"],af0:["No","Off","关","بدون","Mati","Non","No"],af1:["Natural","Natural","自然","طبيعي","Alami","Naturel","Naturale"],af2:["Marcado","Strong","明显","واضح","Kuat","Marqué","Marcato"],
 afK:["Sigue la escala del beat: {n}","Follows the beat’s scale: {n}","跟随伴奏音阶：{n}","يتبع سلّم الإيقاع: {n}","Mengikuti tangga nada beat: {n}","Suit la gamme du beat : {n}","Segue la scala del beat: {n}"],
 afC:["El beat no tiene tono: se lleva a la nota más cercana","The beat has no key: snaps to the nearest note","伴奏没有调性：校到最近的音","لا مقام للإيقاع: يُضبط على أقرب نغمة","Beat tanpa kunci: ke nada terdekat","Le beat n’a pas de tonalité : note la plus proche","Il beat non ha tonalità: si porta alla nota più vicina"],
 may:["{n} mayor","{n} major","{n} 大调","{n} كبير","{n} mayor","{n} majeur","{n} maggiore"],men:["{n} menor","{n} minor","{n} 小调","{n} صغير","{n} minor","{n} mineur","{n} minore"],
 tn:["Tono del beat","Beat pitch","伴奏音高","طبقة الإيقاع","Nada beat","Ton du beat","Tonalità del beat"],tnW:["Cambiando el tono…","Changing pitch…","正在变调…","جارٍ تغيير الطبقة…","Mengubah nada…","Changement de ton…","Cambio di tonalità…"],tnO:["Original","Original","原调","الأصلي","Asli","Original","Originale"],
 dn:["Bajar","Lower","降低","خفض","Turunkan","Baisser","Abbassa"],up:["Subir","Raise","升高","رفع","Naikkan","Monter","Alza"],
 ed:["Editar toma","Edit take","编辑录音","تحرير التسجيل","Edit rekaman","Modifier la prise","Modifica take"],
 edD:["Mueve los dos topes para elegir el tramo","Move both handles to choose the section","拖动两端选择片段","حرّك الطرفين لاختيار المقطع","Geser kedua ujung untuk memilih bagian","Déplace les deux bornes pour choisir le passage","Sposta i due estremi per scegliere la parte"],
 ini:["Inicio","Start","起点","البداية","Awal","Début","Inizio"],fin:["Final","End","终点","النهاية","Akhir","Fin","Fine"],
 oir:["Escuchar tramo","Play section","试听片段","استمع للمقطع","Dengar bagian","Écouter le passage","Ascolta la parte"],
 cut:["Quedarme con este tramo","Keep only this section","仅保留此片段","الاحتفاظ بهذا المقطع فقط","Simpan bagian ini saja","Garder ce passage","Tieni questa parte"],
 pun:["Regrabar este tramo","Re-record this section","重录此片段","إعادة تسجيل هذا المقطع","Rekam ulang bagian ini","Réenregistrer ce passage","Riregistra questa parte"],
 punD:["Oirás lo anterior para entrar a tiempo. Mejor con auriculares.","You’ll hear the part before it so you come in on time. Best with headphones.","会先播放前面的部分，方便准时进入。建议戴耳机。","ستسمع ما قبله لتدخل في الوقت المناسب. الأفضل مع السماعات.","Kamu akan mendengar bagian sebelumnya agar masuk tepat waktu. Lebih baik pakai headphone.","Tu entendras ce qui précède pour entrer à temps. Mieux au casque.","Sentirai ciò che viene prima per entrare a tempo. Meglio con le cuffie."],
 keep:["La toma original no se toca: el cambio se guarda como una toma nueva.","The original take stays as it is: the change is saved as a new take.","原录音不变，改动会另存为新录音。","يبقى التسجيل الأصلي كما هو ويُحفظ التغيير كتسجيل جديد.","Rekaman asli tetap utuh: perubahan disimpan sebagai rekaman baru.","La prise d’origine reste intacte : le changement devient une nouvelle prise.","La take originale non si tocca: la modifica si salva come nuova take."],
 pre:["Prepárate…","Get ready…","准备…","استعد…","Bersiap…","Prépare-toi…","Preparati…"],now:["Grabando","Recording","录音中","جارٍ التسجيل","Merekam","Enregistrement","Registrazione"],stop:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler","Annulla"],
 ok:["Guardada como «{n}»","Saved as “{n}”","已存为“{n}”","حُفظ باسم «{n}»","Disimpan sebagai “{n}”","Enregistrée : « {n} »","Salvata come «{n}»"],
 bad:["No se pudo hacer. La toma original sigue intacta.","That didn’t work. The original take is intact.","操作失败，原录音未改动。","تعذّر ذلك. التسجيل الأصلي سليم.","Gagal. Rekaman asli tetap utuh.","Échec. La prise d’origine est intacte.","Non è stato possibile. La take originale resta intatta."],
 sCut:["recorte","trim","剪辑","مقتطع","potongan","coupe","taglio"],sPun:["arreglada","fixed","修正","معدّل","diperbaiki","corrigée","sistemata"],vu:["vuelta","pass","遍","جولة","putaran","tour","giro"],
 lp:["Grabar en bucle","Loop recording","循环录音","تسجيل متكرر","Rekam berulang","Enregistrer en boucle","Registra in loop"],
 lpD:["El tramo se repite y cada vuelta se guarda como una toma","The section repeats and each pass is saved as a take","片段循环播放，每遍存为一条录音","يتكرر المقطع وتُحفظ كل جولة كتسجيل","Bagian diulang dan tiap putaran disimpan sebagai rekaman","Le passage se répète et chaque tour devient une prise","La parte si ripete e ogni giro si salva come una take"],
 lpN:["{n} vueltas guardadas. Elige la mejor.","{n} passes saved. Pick the best one.","已保存 {n} 遍，选出最好的。","حُفظت {n} جولات. اختر الأفضل.","{n} putaran tersimpan. Pilih yang terbaik.","{n} tours enregistrés. Choisis le meilleur.","{n} giri salvati. Scegli il migliore."],
 lp0:["No se ha oído voz en ninguna vuelta completa.","No voice was heard in any full pass.","没有完整的一遍录到人声。","لم يُسمع صوت في أي جولة كاملة.","Tidak ada suara di putaran penuh.","Aucune voix sur un tour complet.","Non si è sentita voce in nessun giro completo."],
 st:["Pistas por separado","Separate tracks","分轨导出","مسارات منفصلة","Trek terpisah","Pistes séparées","Tracce separate"],stD:["El beat y cada voz en su archivo WAV, para seguir en un estudio","The beat and each voice as its own WAV, ready for a studio","伴奏与每轨人声各为一个 WAV，便于在录音室继续","الإيقاع وكل صوت في ملف WAV مستقل لمتابعة العمل في الاستوديو","Beat dan tiap suara jadi WAV sendiri, siap untuk studio","Le beat et chaque voix dans son WAV, prêts pour un studio","Il beat e ogni voce nel suo file WAV, per continuare in studio"],
 stW:["Preparando las pistas…","Preparing the tracks…","正在准备分轨…","جارٍ تجهيز المسارات…","Menyiapkan trek…","Préparation des pistes…","Preparazione delle tracce…"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};window.tlx=x;

let W=null,wn=0;const esp=new Map();
function dsp(m){return new Promise((ok,no)=>{try{if(!W){W=new Worker("./dsp.js");W.onmessage=e=>{const r=esp.get(e.data.id);esp.delete(e.data.id);r&&(e.data.err?r[1](new Error(e.data.err)):r[0](e.data))};W.onerror=e=>{const l=[...esp.values()];esp.clear();try{W.terminate()}catch(q){}W=null;l.forEach(r=>r[1](new Error("dsp")))}}
 const id=++wn;esp.set(id,[ok,no]);W.postMessage({...m,id},m.C.map(a=>a.buffer))}catch(e){no(e)}})}
const copia=b=>Array.from({length:Math.min(2,b.numberOfChannels)},(_,i)=>b.getChannelData(i).slice());
const caja=(C,sr)=>{const b=new AudioBuffer({numberOfChannels:C.length,length:Math.max(1,C[0].length),sampleRate:sr});C.forEach((d,i)=>b.copyToChannel(d,i));return b};
const falla=(q,e)=>{try{window.lyricReport&&lyricReport("audio","dsp:"+q+" "+(e&&e.message||e))}catch(z){}};

const NT=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],SOL=["Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si♭","Si"];
const tono=(k,d)=>{const m=/^([A-G])\s*([#♯b♭]?)\s*(m(?!aj)|min)?/i.exec(keyS(k)||"");if(!m)return null;let n={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()]+(m[2]?/[#♯]/.test(m[2])?1:-1:0);return{n:((n+(d||0))%12+12)%12,m:!!m[3]}};
const tnDe=window.tnDe=id=>{const l=S.lib.find(q=>q.id===id);return l&&l.tn|0||0};
window.keyT=l=>{const n=tnDe(l.id),k=n?tono(l.key,n):null;return k?NT[k.n]+(k.m?"m":""):keyS(l.key)};
const nom=k=>x(k.m?"men":"may",(S.lang===1||S.lang===2||S.lang===4?NT:SOL)[k.n]);
const escala=b=>{const l=S.lib.find(q=>q.id===b),k=l&&tono(l.key,tnDe(b)),e=Array(12).fill(k?0:1);if(k)(k.m?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).forEach(i=>e[(k.n+i)%12]=1);return e};

const VC=new Map(),NIV=-20,GR=new WeakMap();window.vozGr=b=>GR.get(b);
window.vozLista=async(q,b,beat,mx=MIX())=>{const af=esPro()?mx.af|0:0,esc=af?escala(beat):0,cm=mx.cm|0,key=[q.id,mx.nr|0,mx.pm|0,mx.pj|0,cm,af,af?esc.join(""):""].join("|");
 if(VC.has(key)){const v=VC.get(key);VC.delete(key);VC.set(key,v);return v}
 let r=b,gr=null;try{let C=copia(b);const sr=b.sampleRate;if(af&&C.length>1){const m=C[0];for(let i=0;i<m.length;i++)m[i]=(m[i]+C[1][i])/2;C=[m]}
  if(mx.nr||af||mx.pm||mx.pj){const S2=C.slice(1);C=(await dsp({t:"voz",C:[C[0]],sr,nr:mx.nr,pm:mx.pm,pj:mx.pj,af,esc})).C;for(const d of S2)C.push((await dsp({t:"voz",C:[d],sr,nr:mx.nr,pm:mx.pm,pj:mx.pj,af:0})).C[0])}
  if(cm){const q=await dsp({t:"comp",C,sr,n:cm});C=q.C;gr=q.gr}
  C=(await dsp({t:"vol",C,sr,meta:NIV})).C;r=caja(C,sr);if(gr)GR.set(r,gr)}catch(e){falla("voz",e);return b}
 VC.set(key,r);while(VC.size>4)VC.delete(VC.keys().next().value);return r};
const LB=new Map();const beatNivel=async(id,b)=>{const k=id+"|"+tnDe(id)+"|"+b.length;if(!LB.has(k))try{LB.set(k,(await dsp({t:"mide",C:copia(b),sr:b.sampleRate})).lufs)}catch(e){falla("mide",e);return null}return LB.get(k)};
const SALE=[-20,-19.1,-18.6],SV=new WeakMap();
const vozSale=async(v,f)=>{const m=SALE[f|0];if(!f||!v)return m;const q=SV.get(v)||{},k=f+"|"+(MIX().pm|0)+"|"+(MIX().cm|0);if(q[k]!=null)return q[k];let r=m;
 try{const sr=v.sampleRate,d=v.getChannelData(0),n=Math.min(d.length,30*sr);let o=0;if(d.length>n){const P=sr,E=[];for(let i=0;i<d.length;i+=P){let e=0;for(let j=i;j<Math.min(d.length,i+P);j+=16)e+=d[j]*d[j];E.push(e)}let s=0,x0=-1;for(let i=0;i<E.length;i++){s+=E[i];if(i>=30)s-=E[i-30];if(i>=29&&s>x0){x0=s;o=(i-29)*P}}o=Math.min(o,d.length-n)}
  const oc=new OfflineAudioContext(1,n,sr),s=oc.createBufferSource();s.buffer=caja([d.slice(o,o+n)],sr);vchain(s,f,oc,null).out.connect(oc.destination);s.start();const l=(await dsp({t:"mide",C:[(await oc.startRendering()).getChannelData(0)],sr})).lufs;if(l>-60)r=Math.max(m-5,Math.min(m+5,l))}catch(e){falla("sale",e)}
 q[k]=r;SV.set(v,q);return r};
window.vozAltura=async(id,b,f,v)=>{const l=await beatNivel(id,b),s=await vozSale(v,f);return l==null||l<-60?10**((-20-s)/20):Math.max(.2,Math.min(5,10**((l-1-s)/20)))};
const HU=new WeakMap();window.vozRatos=b=>{let r=HU.get(b);if(r)return r;r=[];const d=b.getChannelData(0),n=Math.round(b.sampleRate*.05);let a=-1,f=0;for(let i=0;i<=d.length;i+=n){let e=0,c=0;for(let j=i;j<Math.min(d.length,i+n);j+=4){e+=d[j]*d[j];c++}const s=i/b.sampleRate;if(c&&e/c>.0004){if(a<0)a=s;f=s+.05}else if(a>=0&&s-f>=.3){r.push([a,f]);a=-1}}if(a>=0)r.push([a,f]);HU.set(b,r);return r};
const HG=[[2400,.6,-3],[380,.8,-1.5]];
window.beatSitio=cx=>{const N=HG.map(([f,q])=>{const b=cx.createBiquadFilter();b.type="peaking";b.frequency.value=f;b.Q.value=q;b.gain.value=0;return b});N[0].connect(N[1]);
 const pon=(R,t0)=>{const J=[];for(const[a,z]of R.slice().sort((p,q)=>p[0]-q[0])){const u=J[J.length-1];if(z<=t0)continue;if(u&&a<u[1]+.35)u[1]=Math.max(u[1],z);else J.push([a,z])}
  N.forEach((n,i)=>{const g=n.gain,v=HG[i][2];g.cancelScheduledValues(t0);if(!J.length||J[0][0]-.06>t0)g.setTargetAtTime(0,t0,.18);for(const[a,z]of J){g.setTargetAtTime(v,Math.max(t0,a-.06),.045);g.setTargetAtTime(0,Math.max(t0,z+.08),.18)}})};
 return{in:N[0],out:N[1],pon}};
const CQ=new Map();window.dobleCuadra=async(L,D)=>{const sr=D.b.sampleRate,T=[{a:D.a,z:D.z,d:0}],fin=D.s+D.z-D.a;L=L.filter(l=>l.id!==D.id&&l.b.sampleRate===sr&&l.s<fin&&l.s+l.z-l.a>D.s);if(!L.length||D.z-D.a<.4)return T;
 const k=JSON.stringify([D.id,D.k,D.a,D.z,L.map(l=>[l.id,l.k,l.a,l.z,Math.round((l.s-D.s)*1e4)])]);if(CQ.has(k))return CQ.get(k);
 const E=.2,i0=Math.round(D.a*sr),n=Math.round((D.z-D.a)*sr),A=new Float32Array(n+Math.round(2*E*sr)),X=D.b.getChannelData(0).slice(i0,i0+n);
 for(const l of L){const d=l.b.getChannelData(0),o=Math.round((l.s-D.s+E)*sr),p=Math.round(l.a*sr),m=Math.min(d.length-p,Math.round((l.z-l.a)*sr));for(let i=Math.max(0,-o);i<m&&o+i<A.length;i++)A[o+i]+=d[p+i]}
 let r=T;try{r=(await dsp({t:"cuadra",C:[A,X],sr,ext:E})).seg.map(([a,z,d])=>({a:D.a+a,z:Math.min(D.z,D.a+z),d})).filter(q=>q.z-q.a>.02)}catch(e){falla("cuadra",e)}
 if(!r.length)r=T;CQ.set(k,r);while(CQ.size>40)CQ.delete(CQ.keys().next().value);return r};
window.dobleListo=(b,Q)=>{if(!Q.some(q=>q.d))return b;const sr=b.sampleRate,C=copia(b).map(d=>{const o=new Float32Array(d.length);for(const q of Q){const i=Math.round(q.a*sr),n=Math.round(q.z*sr)-i,t=i+Math.round(q.d*sr),F=Math.min(Math.round(sr*.008),n>>1);for(let j=0;j<n;j++){if(t+j<0||t+j>=o.length||i+j>=d.length)continue;const w=q.a>0&&j<F?j/F:q.z<b.duration-.02&&n-j<F?(n-j)/F:1;o[t+j]+=d[i+j]*w}}return o});return caja(C,sr)};
window.mezclaNivel=async m=>{const r=await dsp({t:"vol",C:copia(m),sr:m.sampleRate,meta:-14});r.C.forEach((d,i)=>m.copyToChannel(d,i));return m};

const TN={id:"",n:0,b:null,job:0,tm:0,w:0};
window.tnBuf=async(id,b)=>{const n=tnDe(id);if(!n||!b)return b;if(TN.b&&TN.id===id&&TN.n===n&&TN.l===b.length)return TN.b;
 try{TN.w++;tnPinta();const r=caja((await dsp({t:"tono",C:copia(b),sr:b.sampleRate,sem:n})).C,b.sampleRate);Object.assign(TN,{id,n,b:r,l:b.length});return r}catch(e){falla("tono",e);return b}finally{TN.w--;tnPinta()}};
const tnTx=()=>{const l=cur();if(!l)return"";const n=tnDe(l.id),k=tono(l.key,n);return(n?(n>0?"+":"−")+Math.abs(n):x("tnO"))+(k?" · "+nom(k):"")};
function tnPinta(){const e=document.getElementById("eqt");if(!e)return;const l=cur(),n=l?tnDe(l.id):0;e.hidden=!l||!!l.video;
 if(!e.firstChild)e.innerHTML='<span class="tnl"></span><button class="ib tnb" data-a="tnmas" data-v="-1">−</button><b role="status"></b><button class="ib tnb" data-a="tnmas" data-v="1">+</button>';
 const [q,a,b,c]=e.children,tx=TN.w?x("tnW"):tnTx();q.textContent=x("tn");a.disabled=n<=-6;c.disabled=n>=6;a.setAttribute("aria-label",x("tn")+": "+x("dn"));c.setAttribute("aria-label",x("tn")+": "+x("up"));if(b.textContent!==tx)b.textContent=tx}
window.tnPinta=tnPinta;
async function tnAplica(id){const j=++TN.job,ab=await aget(id);if(!ab||curId!==id||j!==TN.job)return;try{const o=await decAudio(ab),b=await tnBuf(id,o);if(j!==TN.job||curId!==id||TK.rec||TK.cd||stud)return;
 const on=playing;if(on){pos=now();liveOff()}buf=b;peaks=mkPeaks(b);await trSync();pUI()}catch(e){falla("aplica",e)}}

const seg=(a,arr,c)=>`<div class="seg2">${arr.map(([v,l])=>`<button class="${v===c?"on":""}" aria-pressed="${v===c}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
window.vozFilas=b=>{const mx=MIX(),k=(()=>{const l=S.lib.find(q=>q.id===b);return l&&tono(l.key,tnDe(b))})();
 return `${window.micSon?micSon():""}${swR("mixnr",mx.nr?0:1,x("nr"),x("nrD"),mx.nr)}${swR("mixpj",mx.pj?0:1,x("pj"),x("pjD"),!!mx.pj)}<div class="mixr"><span class="mut">${x("cp")}</span>${seg("mixcm",[0,1,2].map(i=>[i,x("cp"+i)]),mx.cm|0)}</div>${window.mesaGr?mesaGr():""}<p class="mut hn">${x("cpD")}</p>${b?swR("mixhu",mx.hu?0:1,x("hu"),x("huD"),!!mx.hu):""}${esPro()?swR("mixcu",mx.cu?0:1,x("cu"),x("cuD"),!!mx.cu):""}${esPro()?`<div class="mixr"><span class="mut">${x("af")}</span>${seg("mixaf",[0,1,2].map(i=>[i,x("af"+i)]),mx.af|0)}</div><p class="mut hn"${mx.af?"":' style="opacity:.5"'}>${k?x("afK",nom(k)):x("afC")}</p>`:""}`};

const f1=s=>{s=Math.max(0,s);return Math.floor(s/60)+":"+(s%60).toFixed(1).padStart(4,"0")};
const tramo=(id,a,z,D,pk)=>`<div class="trm" id="${id}" dir="ltr" style="--a:${(a/D*100).toFixed(2)}%;--z:${(z/D*100).toFixed(2)}%"><div class="trw"><svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true"><path d="${Array.from({length:80},(_,i)=>{const n=pk&&pk.length?pk[Math.floor(i*pk.length/80)]:.1,h=Math.max(1,n*18);return`M${i*3+1.5} ${(20-h).toFixed(1)}V${(20+h).toFixed(1)}`}).join("")}"/></svg><i></i><input type="range" min="0" max="${D}" step=".05" value="${a}" data-tr="a" aria-label="${x("ini")}"><input type="range" min="0" max="${D}" step=".05" value="${z}" data-tr="z" aria-label="${x("fin")}"></div><div class="trt"><span data-tt="a">${f1(a)}</span><b data-tt="d">${f1(z-a)}</b><span data-tt="z">${f1(z)}</span></div></div>`;
const MINT=.4;
document.addEventListener("input",e=>{const i=e.target,k=i.dataset&&i.dataset.tr;if(!k)return;const w=i.closest(".trm"),[A1,Z1]=w.querySelectorAll("input"),D=+A1.max,mi=Math.min(w.id==="trlp"?2:MINT,D);let a=+A1.value,z=+Z1.value;if(k==="a"&&a>z-mi)a=Math.max(0,z-mi);if(k==="z"&&z<a+mi)z=Math.min(D,a+mi);if(z-a<mi){a=Math.max(0,z-mi);z=Math.min(D,a+mi)}A1.value=a;Z1.value=z;
 w.style.setProperty("--a",(a/D*100).toFixed(2)+"%");w.style.setProperty("--z",(z/D*100).toFixed(2)+"%");w.querySelector('[data-tt=a]').textContent=f1(a);w.querySelector('[data-tt=z]').textContent=f1(z);w.querySelector('[data-tt=d]').textContent=f1(z-a);
 if(w.id==="trlp"){const l=cur();if(l)l.bu={a,b:z}}else{E.a=a;E.z=z}});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.tr&&e.target.closest("#trlp"))save()});

window.lpTramo=()=>{const l=cur();if(!l||!buf||!TK.wb||!MIX().lp)return null;const D=buf.duration;if(l.bu&&l.bu.b<=D+.1&&l.bu.b-l.bu.a>=1.5)return{a:l.bu.a,b:Math.min(D,l.bu.b)};
 const r=abL[curId],L=Math.min(D,60/(+l.bpm||90)*16),a=r&&r.b!=null?r.a:Math.min(pos,Math.max(0,D-L)),b=r&&r.b!=null?r.b:a+L;return l.bu={a:+a.toFixed(2),b:+Math.max(b,Math.min(D,a+2)).toFixed(2)}};
window.lpFila=()=>{if(!TK.wb||!buf)return"";const r=lpTramo();return swR("mixlp",r?0:1,x("lp"),x("lpD"),!!r)+(r?tramo("trlp",r.a,r.b,+buf.duration.toFixed(2),peaks):"")};
window.lpParte=async(blob,s,off,inf)=>{const {a,b}=inf.lp,R=inf.rate||1,lat=(inf.io||0)/1000,B=await decAudio(await blob.arrayBuffer()),sr=B.sampleRate,d=B.getChannelData(0),V=(b-a)/R,t1=(a-off)/R+lat,inf2={...inf};delete inf2.lp;delete inf2.loop;let n=0,mal=0;s.takes=s.takes||[];const num=s.takes.length+1;
 for(let i=0;i<12;i++){const t0=t1+i*V,pre=.25,ini=Math.max(0,t0-pre),fin=Math.min(B.duration,t0+V+.35);if(B.duration-t0<V*.7)break;let e=0,q=0;for(let j=Math.floor(t0*sr);j<fin*sr;j+=3){e+=(d[j]||0)**2;q++}if(Math.sqrt(e/Math.max(1,q))<.0025)continue;
  const c=d.slice(Math.floor(ini*sr),Math.floor(fin*sr)),f=Math.round(sr*.01);for(let j=0;j<f&&j<c.length;j++){c[j]*=j/f;c[c.length-1-j]*=j/f}
  if(await nueva(s,caja([c],sr),t("take")+" "+num+" · "+x("vu")+" "+(i+1),{off:a-(t0-ini)*R+lat*R,...inf2}))n++;else mal++}
 if(mal)throw new Error("sin guardar");
 msg(n?x("lpN",n):x("lp0"));return n};
window.tkNueva=nueva;async function nueva(s,b,name,o){const id=uid(),w=await tkWav(b),ok=await aput("take-"+id,{ab:await w.arrayBuffer(),type:"audio/wav"});if(!ok){msg(t("notsaved"));return null}
 const k={id,name,dur:b.duration,created:Date.now(),off:null,...o,mime:"audio/wav",chosen:false};if(k.off!=null)k.off=Math.round(k.off*1000)/1000;s.takes.push(k);s.updated=Date.now();save();return k}

const E={id:"",a:0,z:0,D:0,pk:null,b:null,ph:"",cx:0,au:null,url:""};window.TLE=E;
const toma=()=>((song()||{}).takes||[]).find(q=>q.id===E.id);
const base=k=>k.name.split(" · ")[0];
const hereda=k=>{const o={};["io","lat","ms","rate","beat","loop","rol","in"].forEach(q=>{if(k[q]!=null)o[q]=k[q]});return o};
window.tkEdita=k=>`<button class="ib sm" data-a="tked" data-id="${k.id}" aria-label="${x("ed")}">${ic("scissors")}</button>`;
function hoja(m){const k=toma();if(!k||!E.b){V.modal="takes";V.tkt="t";modal();return}const w=!!E.ph;
 m.innerHTML=`<div class="sheet tled"><div class="row" style="justify-content:space-between"><button class="ib" data-a="tkedx" aria-label="${t("back")}"${w?" disabled":""}>${ic("back","flip")}</button><b>${x("ed")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>
 <p class="mut hn"><b>${esc(k.name)}</b> · ${x("edD")}</p><div${w?" inert":""}>${tramo("tred",E.a,E.z,E.D,E.pk)}</div>
 ${E.ph?`<div class="gbm" id="gbm" data-e="" aria-hidden="true"><i></i></div><p class="mut hn" id="gbt" role="status">${gbx("idle")}</p><div class="tlg"><b id="tlph" role="status">${x(E.ph==="rec"?"now":"pre")}</b><button class="pill" data-a="tkpunx">${x("stop")}</button></div>`
 :`<div class="tlb"><button class="pill" data-a="tkoir">${ic("play")}${x("oir")}</button><button class="pill" data-a="tkcut">${ic("scissors")}${x("cut")}</button><button class="pri" data-a="tkpun">${ic("mic")}${x("pun")}</button></div>${V.mic?micCard(V.mic):""}<p class="mut hn">${x("punD")}</p><p class="mut hn">${x("keep")}</p>`}</div>`;instWire(m)}
window.IDM=Object.assign(window.IDM||{},{tked:hoja});
const trozo=(b,a,z)=>{const sr=b.sampleRate,i=Math.floor(a*sr),j=Math.min(b.length,Math.ceil(z*sr)),f=Math.round(sr*.008);return caja(copia(b).map(d=>{const c=d.slice(i,j);for(let q=0;q<f&&q<c.length;q++){c[q]*=q/f;c[c.length-1-q]*=q/f}return c}),sr)};
const calla=()=>{if(E.au)E.au.pause()};

async function regraba(){const k=toma(),s=song();if(!k||E.ph||TK.rec||TK.cd||TK.ask)return;calla();stopTake();if(playing)pause();const wb=k.off!=null&&!!k.beat&&S.lib.some(l=>l.id===k.beat),R=wb&&k.rate||1,q0=performance.now();TK.ask=1;V.mic="";
 const fin=micWait(z=>{V.mic=z;if(V.modal==="tked")modal()});let st;try{st=await micStream(wb)}catch(e){fin();TK.ask=0;V.mic=await micWhy(e,performance.now()-q0);if(V.modal==="tked")modal();return}fin();V.mic="";
 const id=E.id,{a,z,b}=E,srcs=[];let r=null,cx=null,mal=false;const vivo=()=>V.modal==="tked"&&E.id===id&&E.ph,hasta=async w=>{while(vivo()&&cx.currentTime<w)await tWait(12);return vivo()};
 const cierra=()=>{srcs.forEach(q=>{try{q.stop()}catch(e){}});TK.rec=null;TK.ask=0;gbFin();st.getTracks().forEach(q=>q.stop());setStud(false);E.ph=""};
 if(V.modal!=="tked"){cierra();return}E.ph="pre";modal();
 try{let bt=null;if(wb){bt=k.beat===curId&&buf?buf:await tnBuf(k.beat,await decAudio(await aget(k.beat)));}
  setStud(true,"play-and-record");ensureCtx();cx=ctx;if(!await gbVivo(cx))throw new Error("ctx");gbMide(st,cx);
  const lat=tkLat(k)/1000,lead=Math.min(3,a),l=S.lib.find(q=>q.id===k.beat),p=wb?gbPulso((l&&+l.bpm||0)*R):60/92,cta=lead<1.2,at=cx.currentTime+.3+(cta?4*p:0),t0=at+lead,t1=t0+(z-a);
  if(cta)for(let i=0;i<4;i++)srcs.push(gbTic(cx,at+lead-(4-i)*p<cx.currentTime?cx.currentTime+.05:at+lead-(4-i)*p,!i));
  const pon=(B,cuando,desde,dura,rate,g,hastaV)=>{const o=cx.createBufferSource(),v=cx.createGain();o.buffer=B;o.playbackRate.value=rate;v.gain.value=g;o.connect(v);v.connect(vgn);if(desde<0){cuando+=-desde/rate;desde=0}if(desde<B.duration)o.start(cuando,desde,dura);srcs.push(o)};
  if(bt)pon(bt,at,k.off+(a-lead-lat)*R,(lead+z-a+1)*R,R,1);
  if(lead>.05)pon(b,at,a-lead,lead,1,1);
  const ch=[];r=micRecorder(st,micMime());let c1=0;r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};r.onstart=()=>{c1=cx.currentTime};r.onerror=()=>{mal=true};const para=new Promise(o=>r.onstop=o),io=wb||cx?gbIo(st,cx)/1000:0;
  if(!await hasta(t0-.45)){cierra();return}TK.rec=r;TK.t0=performance.now();TK.tm=0;r.start(250);const c0=cx.currentTime;
  if(!await hasta(t0)){r.state!=="inactive"&&r.stop();cierra();return}E.ph="rec";{const e=document.getElementById("tlph");if(e)e.textContent=x("now")}hap("paso");
  if(!await hasta(t1+io+.25)||mal){r.state!=="inactive"&&r.stop();cierra();if(mal)throw new Error("rec");return}
  r.stop();await Promise.race([para,tWait(3000)]);const N=await decAudio(await new Blob(ch,{type:r.mimeType}).arrayBuffer()),d0=t0-(c1||c0)+io;cierra();
  const nb=await cose(b,N,a,z,d0);const nk=await nueva(s,nb,base(k)+" · "+x("sPun"),{off:k.off,...hereda(k)});if(!nk)throw 0;V.modal="takes";V.tkt="t";modal();msg(x("ok",nk.name))
 }catch(e){falla("regraba",e);cierra();if(V.modal==="tked")modal();msgErr(x("bad"))}}
const cose=window.tlCose=async(b,n,a,z,d0)=>{const sr=b.sampleRate,F=.012,o=new OfflineAudioContext(b.numberOfChannels,b.length,sr),v=o.createGain(),w=o.createGain(),p=o.createBufferSource(),q=o.createBufferSource(),z2=Math.min(z,b.duration);p.buffer=b;q.buffer=n;p.connect(v);q.connect(w);v.connect(o.destination);w.connect(o.destination);
 const ra=(g,x0,x1,t)=>{g.setValueAtTime(x0,Math.max(0,t));g.linearRampToValueAtTime(x1,Math.max(0,t)+F)};v.gain.setValueAtTime(1,0);w.gain.setValueAtTime(0,0);ra(v.gain,1,0,a);ra(w.gain,0,1,a);if(z2<b.duration-.03){ra(v.gain,0,1,z2-F);ra(w.gain,1,0,z2-F)}
 p.start(0);const e=d0-a;if(e>=0)q.start(0,e);else q.start(-e);return o.startRendering()};

let stw=false;
window.stFila=()=>esPro()?`<div class="gbc stf"><span class="sm1"><b>${x("st")}</b><span class="mut" id="stt" role="status">${x(stw?"stW":"stD")}</span></span><button class="ib" id="stb" data-a="pistas" aria-label="${x("st")}"${stw?" disabled":""}>${ic("share")}</button></div>`:"";
Object.assign(A,{
 ...Object.fromEntries(["pj","hu","cu"].map(k=>["mix"+k,(id,v)=>{MIX()[k]=+v;save();modal();tkCambia()}])),
 mixcm:(id,v)=>{MIX().cm=+v;save();modal();tkCambia()},
 mixnr:(id,v)=>{MIX().nr=+v;save();modal();tkCambia()},
 mixaf:(id,v)=>{if(!esPro())return;MIX().af=+v;save();modal();tkCambia()},
 mixlp:(id,v)=>{MIX().lp=+v;save();modal()},
 tnmas:(id,v)=>{const l=cur();if(!l||TK.rec||TK.cd)return;l.tn=Math.max(-6,Math.min(6,(l.tn|0)+ +v));if(!l.tn)delete l.tn;save();tnPinta();document.querySelectorAll('.mt em').forEach(e=>{const c=e.closest('[data-id]');if(!c||c.dataset.id===l.id)(e.querySelector('led-t')||e).textContent=keyT(l)});pUI();clearTimeout(TN.tm);TN.job++;const i=l.id;TN.tm=setTimeout(()=>tnAplica(i),450)},
 tked:async id=>{if(TK.rec||TK.cd||TK.ask)return;const k=(song().takes||[]).find(q=>q.id===id);if(!k)return;try{const b=await tkDec(id);if(!b)throw 0;if(V.modal!=="takes")return;stopTake();const D=Math.floor(b.duration*20)/20;Object.assign(E,{id,b,D,a:0,z:D,pk:mkPeaks(b),ph:""});V.mic="";V.modal="tked";modal()}catch(e){msgErr(t("takeGone"))}},
 tkedx:()=>{if(E.ph)return;V.modal="takes";V.tkt="t";modal()},
 tkpunx:()=>{E.ph="";setTimeout(()=>{if(V.modal==="tked")modal()},60)},
 tkoir:async()=>{const k=toma();if(!k)return;if(!E.au){E.au=new Audio();mediaOwn(E.au,"")}const au=E.au;if(!au.paused&&au._k===E.id+E.a+E.z){au.pause();return}const w=await tkWav(trozo(E.b,E.a,E.z));if(E.url)URL.revokeObjectURL(E.url);E.url=URL.createObjectURL(w);au._k=E.id+E.a+E.z;const s=song();au._nm=k.name+" · "+f1(E.a)+"–"+f1(E.z);au._xt={name:au._nm,cover:covG(s)};au._pk=mkPeaks(trozo(E.b,E.a,E.z));audSes("playback");au.src=E.url;au.play().catch(()=>{})},
 tkcut:async()=>{const k=toma(),s=song();if(!k||E.a<.03&&E.z>E.D-.03)return;calla();const R=k.rate||1,o=hereda(k);if(k.off==null&&k.in!=null)o.in=k.in+E.a;try{const nk=await nueva(s,trozo(E.b,E.a,E.z),base(k)+" · "+x("sCut"),{off:k.off==null?null:k.off+E.a*R,...o});if(!nk)return;V.modal="takes";V.tkt="t";modal();msg(x("ok",nk.name))}catch(e){falla("recorte",e);msgErr(x("bad"))}},
 tkpun:()=>regraba(),
 pistas:async()=>{if(stw||!esPro())return;stw=true;const pinta=()=>{const a=document.getElementById("stt"),b=document.getElementById("stb");if(a)a.textContent=x(stw?"stW":"stD");if(b)b.disabled=stw};pinta();
  try{const L=await mqPistas();if(L){const n=safeN(song().title||"Lyricist"),F=[];for(const p of L){F.push({n:n+" - "+safeN(p.n)+".wav",d:new Uint8Array(await(await tkWav(p.b)).arrayBuffer())});p.b=null}await saveFile(n+" - "+safeN(x("st"))+".zip",zipMake(F))}}catch(e){falla("pistas",e);msgErr(t("maqNo"))}stw=false;pinta()}
});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 h:["Mejor toma","Best take","最佳录音","أفضل تسجيل","Rekaman terbaik","Meilleure prise","Take migliore"],
 d:["Elige en cada verso la toma que mejor salió. Al tocarla, la oyes.","Pick the best take for each line. Tap one to hear it.","为每一句选择最好的录音，点按即可试听。","اختر لكل سطر أفضل تسجيل. المسه لتسمعه.","Pilih rekaman terbaik untuk tiap baris. Ketuk untuk mendengar.","Choisis la meilleure prise pour chaque vers. Touche-la pour l’écouter.","Scegli per ogni verso la take venuta meglio. Toccandola la ascolti."],
 all:["Usar en todos los versos","Use on every line","用于所有句子","استخدمه في كل الأسطر","Pakai di semua baris","Utiliser sur tous les vers","Usa in tutti i versi"],
 max:["Se usan las {n} últimas tomas de este beat.","Using the last {n} takes on this beat.","使用此伴奏的最近 {n} 次录音。","تُستخدم آخر {n} تسجيلات على هذا البيت.","Memakai {n} rekaman terakhir di beat ini.","Les {n} dernières prises sur ce beat sont utilisées.","Si usano le ultime {n} take di questo beat."],
 no:["Sin grabar","Not recorded","未录音","غير مسجّل","Belum direkam","Non enregistré","Non registrato"],
 tr:["Tramo","Section","片段","مقطع","Bagian","Passage","Parte"],
 oye:["Escuchar","Listen","试听","استمع","Dengar","Écouter","Ascolta"],
 prep:["Uniendo…","Joining…","正在拼接…","جارٍ الدمج…","Menyatukan…","Assemblage…","Unione…"],
 carga:["Abriendo las tomas…","Opening the takes…","正在打开录音…","جارٍ فتح التسجيلات…","Membuka rekaman…","Ouverture des prises…","Apertura delle take…"],
 une:["Unir y guardar","Join and save","拼接并保存","ادمج واحفظ","Gabungkan dan simpan","Assembler et enregistrer","Unisci e salva"],
 keep:["Se guarda como una toma nueva.","Saved as a new take.","保存为新的录音。","يُحفظ كتسجيل جديد.","Disimpan sebagai rekaman baru.","Enregistrée comme nouvelle prise.","Viene salvata come nuova take."],
 bad:["No se han podido unir las tomas.","Could not join the takes.","无法拼接录音。","تعذّر دمج التسجيلات.","Rekaman tidak bisa digabung.","Impossible d’assembler les prises.","Non è stato possibile unire le take."],
 tk:["Toma {n}","Take {n}","录音 {n}","تسجيل {n}","Rekaman {n}","Prise {n}","Take {n}"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const MAX=6,H=.02,F=.014,E={sid:"",key:"",K:[],V:[],sel:[],job:0,au:null,url:"",id:"",w:0,mas:false},MEM=new Map();window.CMP=E;
const lat=k=>tkLat(k)/1000,R0=k=>k.rate||1;
const grupo=s=>{const G=new Map(),hay=b=>b&&S.lib.some(l=>l.id===b);for(const k of (s&&s.takes)||[]){if(k.off==null)continue;const b=[k.beat,curId,...(s.beats||[])].find(hay);if(!b)continue;const g=b+"|"+R0(k).toFixed(3);if(!G.has(g))G.set(g,{b,r:R0(k),L:[]});G.get(g).L.push(k)}
 let m=null;for(const g of G.values())if(!m||g.L.length>m.L.length||g.L.length===m.L.length&&g.b===curId)m=g;return m&&m.L.length>1?m:null};
window.cmpFila=()=>grupo(song())?`<button class="pill" data-a="cmp">${ic("star")}${x("h")}</button>`:"";

async function abre(k){const o=await aget("take-"+k.id);if(!o||!o.ab)return null;const b=await decAudio(o.ab),sr=b.sampleRate,n=b.length,c=b.numberOfChannels,d=new Int16Array(n),C=[...Array(c)].map((_,i)=>b.getChannelData(i));
 for(let i=0;i<n;i++){let v=0;for(let j=0;j<c;j++)v+=C[j][i];v/=c;d[i]=v>1?32767:v<-1?-32767:v*32767}
 const h=Math.round(sr*H),e=new Float32Array(Math.ceil(n/h));for(let i=0;i<e.length;i++){let q=0,m=0;for(let j=i*h;j<n&&j<(i+1)*h;j+=2){const v=d[j]/32767;q+=v*v;m++}e[i]=Math.sqrt(q/(m||1))}
 const o2=[...e].sort((a,b)=>a-b),pi=o2[Math.floor(o2.length*.95)]||0;let q=0,m=0;for(const v of e)if(v>pi*.25){q+=v*v;m++}
 return{k,sr,d,e,dur:n/sr,niv:Math.sqrt(q/(m||1))||1e-4}}
const den=(z,t)=>(t-z.k.off)/R0(z.k)+lat(z.k),fue=(z,t)=>(t-lat(z.k))*R0(z.k)+z.k.off;
const fza=(z,t)=>{const i=Math.floor(den(z,t)/H);return i<0||i>=z.e.length?0:Math.max(z.e[i],z.e[i+1]||0,z.e[i-1]||0)/z.niv};
const cubre=(z,a,b)=>{const p=den(z,a),q=den(z,b);if((Math.min(q,z.dur)-Math.max(p,0))/(q-p)<.6)return false;let m=0;for(let i=Math.max(0,Math.floor(p/H));i<q/H&&i<z.e.length;i++)if(z.e[i]>m)m=z.e[i];return m>.004&&m>z.niv*.2};

function versos(g){const A0=Math.min(...E.K.map(z=>fue(z,0))),Z0=Math.max(...E.K.map(z=>fue(z,z.dur))),q=cabTiempos(g.b),l=S.lib.find(y=>y.id===g.b);let V;
 if(q.L.length)V=q.L.map((s,i)=>({s,a:q.T[i],z:i+1<q.T.length?q.T[i+1]:q.T[i]+Math.min(6,i?q.T[i]-q.T[i-1]:3)}));
 else{const p=(l&&+l.bpm>0?gbPulso(+l.bpm):.65)*8,a=Math.max(0,A0),n=Math.min(200,Math.ceil((Z0-a)/p-.3));V=[...Array(Math.max(1,n))].map((_,i)=>({s:"",a:a+i*p,z:a+(i+1)*p}))}
 V=V.filter(v=>v.z>v.a);V.forEach(v=>v.c=E.K.map(z=>cubre(z,v.a,v.z)));
 while(V.length&&!V[0].c.some(Boolean))V.shift();while(V.length&&!V[V.length-1].c.some(Boolean))V.pop();return V}
const mejor=v=>{let i=E.K.findIndex((z,j)=>z.k.chosen&&v.c[j]);if(i<0)for(i=v.c.length-1;i>=0&&!v.c[i];)i--;return i};

const corte=(p,q,t,a,z)=>{let u=t,m=1e9;for(let s=Math.max(a,t-.55);s<=Math.min(z,t+.4);s+=H){const c=(p?fza(p,s):0)+(q?fza(q,s):0)+Math.abs(s-t)*.12;if(c<m){m=c;u=s}}return u};
function piezas(){const V=E.V,L=[];let c=null;
 V.forEach((v,i)=>{const z=E.K[E.sel[i]]||null;if(i&&z===(c?c.z:null)){if(c)c.b=v.z;return}
  const p=c,m=w=>(w.a+w.z)/2,u=i?corte(p&&p.z,z,v.a,m(V[i-1]),m(v)):z?Math.max(fue(z,0),v.a-4):v.a;if(p)p.b=u;c=z?{z,a:u,b:v.z}:null;if(c)L.push(c)});
 if(c)c.b=Math.min(fue(c.z,c.z.dur),V[V.length-1].z+4);return L.filter(q=>q.b-q.a>.05)}
function monta(L){const r=R0(L[0].z.k),sr=L[0].z.sr,a=L[0].a,b=L[L.length-1].b,n=Math.max(1,Math.ceil((b-a)/r*sr)),o=new Float32Array(n),f=Math.round(F*sr);
 const T=new Map();L.forEach(q=>T.set(q.z,(T.get(q.z)||0)+q.b-q.a));const ref=[...T].sort((p,q)=>q[1]-p[1])[0][0].niv;
 for(const q of L){const z=q.z,g=Math.max(.5,Math.min(2,ref/z.niv))/32767,i0=Math.round((q.a-a)/r*sr)-(f>>1),m=Math.round((q.b-q.a)/r*sr)+f,s0=Math.round(den(z,q.a)*sr)-(f>>1);
  for(let i=0;i<m;i++){const s=s0+i,w=i0+i;if(s<0||w<0||w>=n||s>=z.d.length)continue;o[w]+=z.d[s]*g*Math.min(1,(i+1)/f,(m-i)/f)}}
 let p=0;for(let i=0;i<n;i++){const v=o[i]<0?-o[i]:o[i];if(v>p)p=v}if(p>.98)for(let i=0;i<n;i++)o[i]*=.98/p;
 const B=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:sr});B.copyToChannel(o,0);return{b:B,a}}
const ficha=a=>{const k=E.K[0].k;return{off:a,rate:R0(k),beat:E.beat,ms:0,...(k.loop!=null?{loop:k.loop}:{})}};

const calla=()=>{E.job++;E.w=0;if(E.au)E.au.pause()};
async function suena(b,nm,id){if(!E.au){E.au=new Audio();mediaOwn(E.au,"");["play","pause","ended"].forEach(e=>E.au.addEventListener(e,pinta))}
 const j=E.job,w=await tkWav(b);if(j!==E.job||V.modal!=="cmp")return;if(E.url)URL.revokeObjectURL(E.url);E.url=URL.createObjectURL(w);const au=E.au,s=song();au._nm=nm;au._xt={name:nm,cover:covG(s)};au._pk=mkPeaks(b);E.id=id;audSes("playback");au.src=E.url;await au.play().catch(()=>{})}
const oyeV=async i=>{const v=E.V[i],z=E.K[E.sel[i]];if(!z)return;calla();const a=Math.max(fue(z,0),v.a-.12),b=Math.min(fue(z,z.dur),v.z+.12);await suena(monta([{z,a,b}]).b,(v.s||x("tr")+" "+(i+1))+" · "+z.k.name,"v"+i)};
async function oye(){const au=E.au;if(au&&E.id==="todo"&&E.w===0&&!au.ended&&au.currentTime>0){au.paused?au.play().catch(()=>{}):au.pause();return}
 calla();const L=piezas();if(!L.length)return;const j=E.job;E.w=1;pinta();if(!E.au){E.au=new Audio();mediaOwn(E.au,"");["play","pause","ended"].forEach(e=>E.au.addEventListener(e,pinta))}
 try{const m=monta(L),id="cmp"+Date.now();tkPon(id,m.b);const r=await tkMix({id,name:x("h"),...ficha(m.a)},()=>j===E.job&&V.modal==="cmp",{beat:E.beat,part:"cut"});tkPon(id);if(!r||j!==E.job)return;E.w=0;await suena(r,((song()||{}).title||t("untitled"))+" · "+x("h"),"todo")}
 catch(e){if(j===E.job){E.w=0;msgErr(x("bad"))}}finally{pinta()}}

const num=i=>`<bdi>${i+1}</bdi>`;
function pinta(){const m=document.querySelector("#modal .cmps");if(!m)return;const on=E.au&&!E.au.paused&&!E.au.ended;
 m.querySelectorAll("[data-cv]").forEach(r=>{const i=+r.dataset.cv;r.classList.toggle("son",!!on&&E.id==="v"+i);r.querySelectorAll("button").forEach(b=>{const s=+b.dataset.v.split("|")[1]===E.sel[i];b.classList.toggle("on",s);b.setAttribute("aria-pressed",s)})});
 const b=m.querySelector('[data-a="cmpoye"]');if(b){b.disabled=!!E.w;b.innerHTML=ic(on&&E.id==="todo"?"pause":"play")+`<span>${x(E.w?"prep":"oye")}</span>`}}
function hoja(m){const s=song();if(!s||!E.K.length||E.sid!==s.id){V.modal="takes";V.tkt="t";modal();return}const o=m.querySelector(".cmps"),y=o?o.scrollTop:0,vy=o?o.querySelector(".cmpv").scrollTop:0;
 m.innerHTML=`<div class="sheet cmps" aria-label="${x("h")}"><div class="row" style="justify-content:space-between"><button class="ib" data-a="cmpx" aria-label="${t("back")}">${ic("back","flip")}</button><b>${x("h")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>
 <p class="mut hn">${x("d")}${E.mas?" "+x("max",MAX):""}</p>
 <div class="cmpk" role="group" aria-label="${x("all")}">${E.K.map((z,i)=>`<button data-a="cmpall" data-v="${i}" aria-label="${x("all")}: ${esc(z.k.name)}"><i>${num(i)}</i><span>${esc(z.k.name)}</span></button>`).join("")}</div>
 <div class="cmpv">${E.V.map((v,i)=>`<div class="cmpr" data-cv="${i}"><span dir="auto">${v.s?esc(v.s):x("tr")+" "+(i+1)+`<small dir="ltr">${fmt(v.a)}–${fmt(v.z)}</small>`}</span>${v.c.some(Boolean)?`<div role="group">${v.c.map((c,j)=>c?`<button data-a="cmpel" data-v="${i}|${j}" aria-label="${esc(E.K[j].k.name)}">${num(j)}</button>`:"").join("")}</div>`:`<small class="mut">${x("no")}</small>`}</div>`).join("")}</div>
 <div class="tlb cmpb"><button class="pill" data-a="cmpoye"></button><button class="pri" data-a="cmpune">${ic("check")}${x("une")}</button></div><p class="mut hn">${x("keep")}</p></div>`;
 instWire(m);pinta();if(y)m.querySelector(".cmps").scrollTop=y;if(vy)m.querySelector(".cmpv").scrollTop=vy}
window.IDM=Object.assign(window.IDM||{},{cmp:hoja});
const c0=A.mclose;A.mclose=function(){const b=V.modal==="cmp",r=c0.apply(this,arguments);if(b&&V.modal!=="cmp"){E.job++;E.w=0;E.K=[];E.V=[];E.sel=[]}return r};
const guarda=()=>MEM.set(E.key,new Map(E.V.map((v,i)=>[i+"|"+v.s,(E.K[E.sel[i]]||{k:{}}).k.id])));
const libera=()=>{calla();E.K=[];E.V=[];E.sel=[];E.id=""};
Object.assign(A,{
 cmp:async()=>{if(TK.rec||TK.cd||TK.ask||E.abre)return;const s=song(),g=grupo(s);if(!g)return;stopTake();if(playing)pause();E.abre=1;const T=setTimeout(()=>msgProg(x("carga")),350);
  try{const L=g.L.slice().sort((a,b)=>a.created-b.created),U=L.slice(-MAX),ch=L.find(k=>k.chosen);if(ch&&!U.includes(ch))U[0]=ch;const K=[];for(const k of U){const z=await abre(k).catch(()=>null);if(z)K.push(z);if(V.modal!=="takes"||song()!==s)return}
   if(K.length<2){msgErr(t("takeGone"));return}Object.assign(E,{sid:s.id,key:s.id+"|"+(V.sheet|0)+"|"+g.b,beat:g.b,K,mas:L.length>MAX,w:0,id:""});E.V=versos(g);if(!E.V.length){E.K=[];msgErr(x("bad"));return}
   const q=MEM.get(E.key);E.sel=E.V.map((v,i)=>{const j=q?K.findIndex(z=>z.k.id===q.get(i+"|"+v.s)):-1;return j>=0&&v.c[j]?j:mejor(v)});V.modal="cmp";modal()}
  catch(e){msgErr(x("bad"))}finally{clearTimeout(T);toastProg();E.abre=0}},
 cmpx:()=>{libera();V.modal="takes";V.tkt="t";modal()},
 cmpel:(id,v)=>{const[i,j]=v.split("|").map(Number);E.sel[i]=j;guarda();pinta();oyeV(i)},
 cmpall:(id,v)=>{E.V.forEach((q,i)=>{if(q.c[+v])E.sel[i]=+v});calla();E.id="";guarda();hap("paso");pinta()},
 cmpoye:()=>oye(),
 cmpune:async()=>{const s=song();if(E.une||!s)return;E.une=1;calla();try{const L=piezas();if(!L.length)throw 0;const m=monta(L),n=(s.takes||[]).filter(k=>k.name.startsWith(x("h"))).length,k=await tkNueva(s,m.b,x("h")+(n?" "+(n+1):""),ficha(m.a));if(!k)return;libera();V.modal="takes";V.tkt="t";modal();msgOk(k.name)}
  catch(e){console.error("une",e);msgErr(x("bad"))}finally{E.une=0}}
});
const toastProg=()=>{if(typeof TCUR!=="undefined"&&TCUR&&TCUR.kind==="prog")toastHide()};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 t:["Micrófono","Microphone","麦克风","الميكروفون","Mikrofon","Micro","Microfono"],
 d:["Con cuál quieres grabar","Which one to record with","选择录音用的麦克风","أيّها تريد التسجيل به","Yang mana untuk merekam","Lequel utiliser pour enregistrer","Con quale vuoi registrare"],
 auto:["Automático","Automatic","自动","تلقائي","Otomatis","Auto","Automatico"],
 autoD:["El USB si hay uno; si no, el integrado. Nunca el Bluetooth.","USB if there is one; otherwise built-in. Never Bluetooth.","有 USB 用 USB，否则用内置，绝不用蓝牙。","USB إن وُجد، وإلا المدمج. لا بلوتوث أبدًا.","USB jika ada; jika tidak, bawaan. Tidak pernah Bluetooth.","L’USB s’il y en a un ; sinon l’intégré. Jamais le Bluetooth.","L’USB se c’è; altrimenti quello integrato. Mai il Bluetooth."],
 int:["Integrado","Built-in","内置","المدمج","Bawaan","Intégré","Integrato"],
 intD:["El de este dispositivo","The one in this device","本设备自带","الموجود في هذا الجهاز","Milik perangkat ini","Celui de cet appareil","Quello di questo dispositivo"],
 cab:["Auriculares con cable","Wired headphones","有线耳机","سماعات سلكية","Headphone kabel","Écouteurs filaires","Cuffie con cavo"],
 cabD:["El del cable","The one on the cable","线控上的麦克风","الموجود على السلك","Yang ada di kabel","Celui du câble","Quello del cavo"],
 bt:["Bluetooth","Bluetooth","蓝牙","بلوتوث","Bluetooth","Bluetooth","Bluetooth"],
 btD:["Suena a llamada y también empeora lo que oyes","Sounds like a phone call and also worsens what you hear","音质如通话，听到的声音也会变差","يبدو كمكالمة ويُضعف ما تسمعه أيضًا","Terdengar seperti telepon dan menurunkan suara yang kamu dengar","Son de téléphone, et ce que tu entends se dégrade aussi","Suona come una chiamata e peggiora anche ciò che senti"],
 usb:["USB","USB","USB","USB","USB","USB"],
 usbD:["Conectado por cable","Connected by cable","通过线缆连接","متصل بسلك","Terhubung lewat kabel","Connecté par câble","Collegato via cavo"],
 extD:["Conectado ahora","Connected now","当前已连接","متصل الآن","Terhubung sekarang","Connecté","Collegato ora"],
 cas:["Llevo auriculares","I’m wearing headphones","我戴着耳机","أضع سماعات","Saya memakai headphone","Je porte un casque","Ho le cuffie"],
 casD:["Tu voz se graba natural. Sin ellos, se limpia el beat que sale por el altavoz y la voz pierde algo de cuerpo.","Your voice is recorded natural. Without them, the beat from the speaker is cleaned out and the voice loses some body.","人声原样录制。不戴时会去除扬声器传出的伴奏，人声会略显单薄。","يُسجَّل صوتك طبيعيًا. بدونها يُزال الإيقاع الخارج من مكبّر الصوت ويفقد صوتك بعض امتلائه.","Suaramu direkam alami. Tanpa itu, beat dari speaker dibersihkan dan suara jadi sedikit tipis.","Ta voix est enregistrée telle quelle. Sans casque, le beat du haut-parleur est nettoyé et la voix perd un peu de corps.","La tua voce si registra naturale. Senza cuffie si ripulisce il beat che esce dall’altoparlante e la voce perde un po’ di corpo."],
 nat:["Voz natural","Natural voice","原声","صوت طبيعي","Suara alami","Voix naturelle","Voce naturale"],
 pro:["Con filtro de llamada","With call filter","带通话滤波","مع مرشّح المكالمات","Dengan filter telepon","Avec filtre d’appel","Con filtro da chiamata"],
 tel:["calidad de llamada","phone-call quality","通话音质","جودة مكالمة","kualitas telepon","qualité d’appel","qualità da chiamata"],
 oye:["Probar el micrófono","Test the microphone","测试麦克风","جرّب الميكروفون","Tes mikrofon","Tester le micro","Prova il microfono"],
 hab:["Habla: la barra se mueve con este micrófono","Speak: the bar moves with this microphone","说话：指示条随此麦克风变化","تكلّم: يتحرك الشريط مع هذا الميكروفون","Bicaralah: batang bergerak sesuai mikrofon ini","Parle : la barre bouge avec ce micro","Parla: la barra si muove con questo microfono"],
 and:["En Android a veces decide el sistema. Da un toque suave junto a cada micrófono y mira cuál mueve la barra.","On Android the system sometimes decides. Tap gently next to each microphone and see which one moves the bar.","在 Android 上有时由系统决定。轻敲各麦克风旁，看哪个使指示条变化。","في أندرويد يقرر النظام أحيانًا. انقر برفق قرب كل ميكروفون وانظر أيّها يحرّك الشريط.","Di Android kadang sistem yang menentukan. Ketuk pelan di dekat tiap mikrofon dan lihat mana yang menggerakkan batang.","Sur Android, le système décide parfois. Tapote près de chaque micro et regarde lequel fait bouger la barre.","Su Android a volte decide il sistema. Dai un tocco leggero accanto a ogni microfono e guarda quale muove la barra."],
 uno:["Ahora solo hay este. Si conectas otro, aparecerá aquí.","Only this one for now. Connect another and it will show here.","目前仅此一个。连接其他麦克风后会显示在这里。","هذا فقط الآن. إن وصلت آخر فسيظهر هنا.","Sekarang hanya ini. Jika menyambungkan yang lain, akan muncul di sini.","Seul celui-ci pour l’instant. Branche-en un autre et il apparaîtra ici.","Ora c’è solo questo. Se ne colleghi un altro, apparirà qui."],
 fal:["«{n}» no está conectado. Se graba con otro.","“{n}” isn’t connected. Recording with another one.","“{n}”未连接，将使用其他麦克风录音。","«{n}» غير متصل. سيُسجَّل بغيره.","“{n}” tidak terhubung. Merekam dengan yang lain.","« {n} » n’est pas connecté. Enregistrement avec un autre.","«{n}» non è collegato. Si registra con un altro."],
 son:["Micrófono Lyricist","Lyricist microphone","Lyricist 麦克风","ميكروفون Lyricist","Mikrofon Lyricist","Micro Lyricist","Microfono Lyricist"],
 sonD:["Le da a tu voz el carácter de un gran micrófono: cuerpo, claridad y calor. La toma original no se toca.","Gives your voice the character of a great microphone: body, clarity and warmth. The original take stays untouched.","让人声拥有优质麦克风的质感：饱满、清晰、温暖。原始录音不会改动。","يمنح صوتك طابع ميكروفون عظيم: امتلاء ووضوح ودفء. ويبقى التسجيل الأصلي كما هو.","Memberi suaramu karakter mikrofon hebat: tebal, jernih, dan hangat. Rekaman asli tidak diubah.","Donne à ta voix le caractère d’un grand micro : corps, clarté et chaleur. La prise d’origine reste intacte.","Dà alla tua voce il carattere di un grande microfono: corpo, chiarezza e calore. La take originale non si tocca."],
 cor:["El micrófono se ha cortado. Se guarda lo grabado hasta ahí.","The microphone cut out. What was recorded so far is being saved.","麦克风中断，已录内容会保存。","انقطع الميكروفون. يُحفظ ما سُجّل حتى الآن.","Mikrofon terputus. Rekaman sampai di sini disimpan.","Le micro s’est coupé. Ce qui est enregistré est conservé.","Il microfono si è interrotto. Si salva quanto registrato fin lì."]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const K="lyricist-micro",md=navigator.mediaDevices;
const M=window.MIC={L:[],q:null,cas:null,st:null,info:null,ask:0,job:0,tm:0,fal:""};
const quiere=()=>{if(M.q)return M.q;try{M.q=JSON.parse(localStorage.getItem(K)||"null")}catch(e){}return M.q=M.q&&M.q.k?M.q:{k:"auto"}};

const tipo=n=>/bluetooth|hands-?free|airpods|\bbuds|galaxy buds|freebuds|earbuds|\bbeats\b|\bjbl\b|\bbose\b|\bjabra\b|soundcore|\btws\b|\bw[hf]-\d|蓝牙|بلوتوث/i.test(n)?"bt"
 :/usb|scarlett|focusrite|\br[øo]de\b|shure|yeti|motu|behringer|lightning audio/i.test(n)&&!/earpods/i.test(n)?"usb"
 :/iphone|ipad|built-?in|internal|speakerphone|integrad|interno|int[ée]gr|bawaan|内置|內建|المدمج|macbook|smartphone|earpiece/i.test(n)&&!/headset mic/i.test(n)?"int"
 :/headset|headphone|earpods|wired|auricular|casque|[ée]couteur|kabel|耳机|耳機|سماع/i.test(n)?"cab":"ext";
async function mira(){if(!md||!md.enumerateDevices)return M.L;let a=[];try{a=(await md.enumerateDevices()).filter(d=>d.kind==="audioinput"&&d.label&&d.deviceId)}catch(e){}
 const r=a.filter(d=>!/^(default|communications)$/.test(d.deviceId)).map(d=>({id:d.deviceId,n:d.label,k:tipo(d.label)}));
 M.L=r.filter(d=>!(/^headset earpiece$/i.test(d.n)&&r.some(q=>/^speakerphone$/i.test(q.n))));return M.L}
const casAuto=()=>M.L.some(d=>d.k==="bt"||d.k==="cab"||d.k==="usb");
const cascos=()=>M.cas==null?casAuto():M.cas;
function toca(){const q=quiere(),L=M.L,au=()=>L.find(d=>d.k==="usb")||L.find(d=>d.k==="int")||null;M.fal="";if(q.k==="auto")return au();
 const d=L.find(d=>d.id===q.id)||L.find(d=>d.n===q.n)||(q.k!=="ext"?L.find(d=>d.k===q.k):null);if(!d&&L.length)M.fal=q.n;return d||au()}
M.prep=async uso=>{await mira();const d=toca();return{id:d&&M.L.length>1?d.id:"",ec:uso==="nota"||!!uso&&!cascos(),sabe:M.L.length>0}};
M.anota=(st,q)=>{const a=st.getAudioTracks()[0];let s={};try{s=a.getSettings()||{}}catch(e){}M.info={ec:s.echoCancellation==null?q.ec:!!s.echoCancellation,sr:s.sampleRate||0,n:a.label||"",id:s.deviceId||""};
 let z=0;const corta=()=>{if(TK.stream===st&&TK.rec){recStop();msg(x("cor"))}};a.addEventListener("ended",corta);a.addEventListener("mute",()=>{clearTimeout(z);z=setTimeout(()=>{if(a.muted)corta()},1500)});a.addEventListener("unmute",()=>clearTimeout(z))};
M.oido=()=>M.L.some(d=>d.k==="bt")?"|bt":M.L.some(d=>d.k==="cab"||d.k==="usb")?"|cable":"";
M.bt=()=>M.L.some(d=>d.k==="bt");

const visto=()=>V.modal==="takes"&&V.tkt==="g"&&!!window.CAB&&CAB.op==="mic"&&!document.hidden;
const pinta=()=>{if(visto()&&!TK.rec&&!TK.cd)modal()};
window.micCalla=()=>{M.job++;M.ask=0;clearInterval(M.tm);if(M.st){M.st.getTracks().forEach(t=>t.stop());M.st=null;gbFin()}};
async function prueba(){if(TK.rec||TK.cd||TK.ask)return;stopTake();if(playing)pause();micCalla();const j=M.job+1,q0=performance.now();V.mic="";
 const fin=micWait(k=>{if(M.job===j){V.mic=k;pinta()}});let st;M.ask=1;
 try{const p=micStream(!!(TK.wb&&buf));M.ask=1;pinta();st=await p}catch(e){fin();if(M.job===j){M.ask=0;micFail(e,performance.now()-q0)}return}
 fin();if(M.job!==j||!visto()){st.getTracks().forEach(t=>t.stop());if(M.job===j)M.ask=0;return}
 M.ask=0;V.mic="";M.st=st;await mira();
 try{const cx=gbMotor();await gbVivo(cx);if(M.st!==st){cx.close().catch(()=>{});return}gbMide(st,cx)}catch(e){}
 const t0=performance.now();M.tm=setInterval(()=>{if(!visto()||performance.now()-t0>45e3){micCalla();audSes("auto");pinta()}},400);pinta()}

const FW=360,FH=598,NP=17,COLS=6,Z=window.MICRO3D={c:null,g:null,f:{},lv:0,to:0,gx:0,gy:0,raf:0,ya:""};
const foto=n=>{if(!Z.f[n]){const i=Z.f[n]=new Image();i.onload=()=>{i.ok=1;dibuja()};i.onerror=()=>{delete Z.f[n]};i.src="./tex-micro"+n+"-v1.webp"}return Z.f[n].ok?Z.f[n]:null};
function dibuja(){const c=Z.c;if(!c||!c.isConnected)return;const g=Z.g||(Z.g=c.getContext("2d"));if(!g)return;const gira=Math.abs(Z.gx)>.004&&!window.LITE,G=gira&&foto("giro"),GL=gira&&foto("girol"),F=foto("frente"),L=foto("luz");
 const pon=(im,sola,a)=>{g.globalAlpha=a;if(sola){g.drawImage(im,0,0);return}const p=(NP-1)/2*(1+Math.max(-1,Math.min(1,Z.gx))),k=Math.round(p),d=(p-k)*.02618*168,X=k%COLS*FW,Y=Math.floor(k/COLS)*FH;
  for(let x=0;x<FW;x+=8){const u=(x+4-180)/168,m=d*Math.sqrt(Math.max(0,1-u*u));g.drawImage(im,X+Math.max(0,Math.min(FW-8,x-m)),Y,8,FH,x,0,8,FH)}};
 g.globalCompositeOperation="source-over";g.globalAlpha=1;g.clearRect(0,0,FW,FH);if(G)pon(G,false,1);else if(F)pon(F,true,1);else return;
 if(F&&Z.lv>.01&&(GL||L)){g.globalCompositeOperation="lighter";G&&GL?pon(GL,false,Z.lv):pon(L||GL,!!L,Z.lv);
  g.globalCompositeOperation="destination-in";g.globalAlpha=1;g.drawImage(F,0,0)}
 g.globalCompositeOperation="source-atop";g.globalAlpha=1;for(const[q,a]of[[g.createRadialGradient(180,183,118,180,183,178),[0,0,360,183]],[g.createLinearGradient(0,0,360,0),[0,183,360,FH]]]){const L=a[1]>0,p=L?[[.03,.3],[.048,.09],[.1,0],[.9,0],[.952,.09],[.97,.3]]:[[0,0],[.55,0],[.8,.09],[.93,.3]];for(const[u,o]of p)q.addColorStop(u,`rgba(255,172,96,${o})`);g.fillStyle=q;g.fillRect(...a)}
 g.globalCompositeOperation="source-over";const h=c.closest(".mcbt").querySelector(".mcpa");if(h){const[s,l]=h.children;l.style.opacity=Math.min(1,Z.lv).toFixed(3);s.style.transform=l.style.transform=`translateX(${(-Z.gx*7).toFixed(2)}px)`}c.style.transform=`translateY(${(2+Z.gy*2).toFixed(2)}px)`}
function late(n){Z.raf=0;const b=TK.rec||M.st?.2:TK.cd?.12:0,to=Math.max(b,TK.rec||M.st?b+Z.to*.8:0),d=to-Z.lv;Z.to*=.9;Z.lv=Math.abs(d)<.004?to:Z.lv+d*(d>0?.42:.13);if(!n||RIT.va(n)||Z.lv===to)dibuja();if((b||Z.lv>.004)&&Z.c&&Z.c.isConnected&&!document.hidden)Z.raf=requestAnimationFrame(late)}
const anda=()=>{if(!Z.raf)Z.raf=requestAnimationFrame(late)};
window.micLuz=v=>{if(v>Z.to)Z.to=v;anda()};
window.micGiro=(x,y)=>{Z.gx=x*.36;Z.gy=y*.36;if(Z.c&&Z.c.isConnected&&!Z.raf)dibuja()};
window.micMonta=m=>{const h=m.querySelector(".mcbt");if(!h){Z.ya="";return}if(!Z.c){const c=Z.c=document.createElement("canvas");c.width=FW;c.height=FH;c.setAttribute("aria-hidden","true")}
 h.lastElementChild.append(Z.c);foto("frente");foto("luz");if(!Z.ya&&!matchMedia("(prefers-reduced-motion:reduce)").matches)h.classList.add("sube");Z.ya=1;dibuja();anda()};
window.micBoton=(on,tx)=>`<div class="mcbt" role="button" tabindex="0" data-a="rec" aria-label="${tx}" aria-pressed="${on}"><div class="mcpa" aria-hidden="true"><i></i><i></i></div><div class="lzar" aria-hidden="true"><i></i></div><div></div></div>`;
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("mcbt")){e.preventDefault();e.target.click()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Z.c&&Z.c.isConnected)anda()});
window.micSon=()=>swR("mixpm",MIX().pm?0:1,x("son"),x("sonD"),!!MIX().pm);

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
if(md&&md.addEventListener)md.addEventListener("devicechange",async()=>{const a=M.L.map(d=>d.id).join();await mira();if(a===M.L.map(d=>d.id).join())return;M.cas=null;if(TK.rec||TK.cd||TK.ask)return;if(visto()){if(!M.ask)prueba()}else if(V.modal==="takes"&&V.tkt==="g")modal()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&M.st){micCalla();audSes("auto")}else if(!document.hidden)pinta()});
window.micFalta=()=>M.fal?x("fal",M.fal):"";
mira().then(()=>{if(V.modal==="takes"&&V.tkt==="g"&&!TK.rec&&!TK.cd)modal()});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 g:["Grabar","Record","录音","تسجيل","Rekam","Enregistrer","Registra"],m:["Mezclar","Mix","混音","مزج","Mix","Mixer","Mixa"],t:["Tomas","Takes","录音库","التسجيلات","Rekaman","Prises","Take"],
 tap:["Toca el verso por el que quieres empezar","Tap the line you want to start from","点按想要开始的歌词","اضغط السطر الذي تريد البدء منه","Ketuk baris awal yang kamu mau","Touche le vers par lequel commencer","Tocca il verso da cui vuoi iniziare"],
 tap2:["¿Va adelantada o atrasada? Toca el verso que cantas","Running ahead or behind? Tap the line you’re singing","快了或慢了？点按你正在唱的那句","متقدمة أو متأخرة؟ اضغط السطر الذي تغنّيه","Terlalu cepat atau lambat? Ketuk baris yang kamu nyanyikan","En avance ou en retard ? Touche le vers que tu chantes","È in anticipo o in ritardo? Tocca il verso che stai cantando"],
 no:["Esta canción aún no tiene letra. Puedes grabar igual.","This song has no lyrics yet. You can still record.","这首歌还没有歌词，仍可录音。","لا كلمات لهذه الأغنية بعد. يمكنك التسجيل على أي حال.","Lagu ini belum punya lirik. Kamu tetap bisa merekam.","Cette chanson n’a pas encore de paroles. Tu peux quand même enregistrer.","Questa canzone non ha ancora un testo. Puoi registrare lo stesso."],
 op:["Opciones","Options","选项","خيارات","Opsi","Options","Opzioni"],
 ve:["Paso de la letra","Lyric pace","歌词速度","سرعة الكلمات","Laju lirik","Rythme des paroles","Ritmo del testo"],v2:["Rápido","Fast","快","سريع","Cepat","Rapide","Veloce"],v4:["Normal","Normal","正常","عادي","Normal","Normal","Normale"],v8:["Lento","Slow","慢","بطيء","Lambat","Lent","Lento"],
 re:["Olvidar los tiempos aprendidos","Forget learned timing","清除已学习的时间","نسيان التوقيت المحفوظ","Lupakan waktu yang dipelajari","Oublier le calage appris","Dimentica i tempi appresi"],
 ul:["Última toma","Last take","最新录音","آخر تسجيل","Rekaman terakhir","Dernière prise","Ultima take"],
 es:["Estilo","Style","风格","النمط","Gaya","Style","Stile"],p0:["Rap","Rap","说唱","راب","Rap","Rap","Rap"],p1:["Melódico","Melodic","旋律","لحني","Melodis","Mélodique","Melodico"],p2:["Íntimo","Intimate","亲密","حميمي","Intim","Intime","Intimo"],p3:["En vivo","Live","现场","حي","Live","En direct","Dal vivo"],
 pd:["Un toque pone filtro, ambiente y limpieza. Luego puedes retocar.","One tap sets filter, space and cleaning. Then fine-tune.","一键设置滤波、空间与净化，之后可微调。","لمسة واحدة تضبط الفلتر والأجواء والتنقية، ثم عدّل كما تشاء.","Satu ketukan mengatur filter, ruang, dan pembersihan. Lalu sesuaikan.","Un geste règle filtre, ambiance et nettoyage. Ensuite, affine.","Un tocco imposta filtro, ambiente e pulizia. Poi puoi ritoccare."],
 oi:["Escuchar cómo queda","Hear how it sounds","试听效果","استمع للنتيجة","Dengar hasilnya","Écouter le résultat","Ascolta come viene"],
 pr:["Haz una toma y aquí le das el sonido que quieras.","Record a take, then shape its sound here.","先录一条，再在这里调整声音。","سجّل أولًا ثم شكّل الصوت هنا.","Rekam dulu, lalu atur suaranya di sini.","Fais une prise, puis façonne le son ici.","Fai una take e qui le dai il suono che vuoi."]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const seg=(a,arr,c,al)=>`<div class="seg2" role="group"${al?` aria-label="${al}"`:""}>${arr.map(([v,l])=>`<button class="${String(v)===String(c)?"on":""}" aria-pressed="${String(v)===String(c)}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
const C={sel:null,cur:-2,tm:0,toca:0,viv:false,op:false,nu:null,sid:"",L:[]};window.CAB=C;

const lineas=()=>{const L=[];let n=0;const R=(sheet().text||"").split("\n").map(q=>{const s=q.trim();if(!s)return{k:"b"};if(isTag(s))return{k:"t",s:s.slice(1,-1)};L.push(s);return{k:"l",s,i:n++}});C.L=L;return R};
const con=()=>TK.wb&&!!buf,clave=()=>con()?curId:"-";
const datos=mk=>{const s=song(),k=clave();if(!s)return{n:4,m:[]};if(!s.lt||!s.lt[k]){if(!mk)return{n:4,m:[]};s.lt=s.lt||{};s.lt[k]={n:4,m:[]}}return s.lt[k]};
const anclas=d=>{let u=-1;return d.m.map(([i,t,s])=>{if(C.L[i]!==s){let b=-1;C.L.forEach((q,j)=>{if(q===s&&(b<0||Math.abs(j-i)<Math.abs(b-i)))b=j});i=b}return[i,t,s]}).filter(q=>q[0]>=0&&q[0]>u&&((u=q[0]),true))};
const paso=d=>{const l=con()&&cur();return l&&+l.bpm>0?d.n*gbPulso(+l.bpm):d.n*.7};
function tiempos(d=datos(),p=paso(d),ini=0){const m=anclas(d),T=[];if(!m.length)return C.L.map((_,i)=>ini+i*p);
 let q=p;if(m.length>1){const a=m[m.length-2],b=m[m.length-1],v=(b[1]-a[1])/(b[0]-a[0]);if(v>p*.45&&v<p*2.3)q=v}
 for(let i=0,j=0;i<C.L.length;i++){while(j<m.length-1&&m[j+1][0]<=i)j++;const a=m[j],b=m[j+1];T[i]=i<a[0]?a[1]-(a[0]-i)*p:b?a[1]+(b[1]-a[1])*(i-a[0])/(b[0]-a[0]):a[1]+(i-a[0])*q}return T}
function ancla(i,t){const d=datos(true);t=Math.round(t*100)/100;d.m=anclas(d).filter(([j,u])=>j<i?u<t-.2:j>i&&u>t+.2);d.m.push([i,t,C.L[i]]);d.m.sort((a,b)=>a[0]-b[0]);if(d.m.length>200)d.m=d.m.slice(0,200);touch()}
const vivo=()=>TK.rec||TK.cd?1:con()&&playing&&!XT?2:0;
const reloj=()=>con()?now():TK.rec?(performance.now()-TK.t0)/1000:0;

window.cabTiempos=(b,ini)=>{lineas();const d=(song().lt||{})[b]||{n:4,m:[]},l=S.lib.find(q=>q.id===b);return{L:C.L.slice(),T:tiempos(d,l&&+l.bpm>0?d.n*gbPulso(+l.bpm):2.4,ini||0)}};

window.cabPartes=b=>{const d=(song()||{}).lt&&song().lt[b];if(!d||!d.m.length)return[];const R=lineas(),l=S.lib.find(q=>q.id===b);if(!anclas(d).length)return[];const T=tiempos(d,l&&+l.bpm>0?d.n*gbPulso(+l.bpm):2.4),o=[];R.forEach((q,i)=>{if(q.k!=="t")return;const n=R.slice(i+1).find(z=>z.k==="l");if(n&&T[n.i]>=0)o.push({t:T[n.i],s:q.s})});return o};

const lista=()=>document.getElementById("zkl");
function centra(b,ya){const l=lista();if(!l||!b)return;const y=b.offsetTop-l.clientHeight*.34;l.scrollTo({top:Math.max(0,y),behavior:ya||matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
function marca(i,ya){const l=lista();if(!l||i===C.cur&&!ya)return;C.cur=i;l.querySelectorAll("button").forEach(b=>{const n=+b.dataset.v;b.classList.toggle("on",n===i);b.classList.toggle("ya",n<i);n===i?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current")});if(ya||performance.now()-C.toca>2600)centra(l.querySelector("button.on"),ya)}
function late(){clearTimeout(C.tm);if(V.modal!=="takes"||V.tkt!=="g"||!lista()){C.viv=0;return}
 const e=document.getElementById("zks"),q=TK.rec?tlx("now"):tlx("pre");if(e&&e.textContent!==q){e.textContent=q;const r=document.getElementById("rtm");if(TK.rec&&r)r.classList.remove("ve")}
 const v=vivo();if(v===1&&C.viv!==1&&C.L.length){const t=reloj(),m=anclas(datos());C.ini=con()?t:null;if(C.sel!=null)ancla(C.sel,t);else if(!m.length||!con()&&m[0][1]>0)ancla(0,t);C.sel=null}
 if(v!==C.viv){C.viv=v;const h=document.getElementById("zkh");if(h)h.textContent=C.L.length?x(v?"tap2":"tap"):x("no")}
 if(C.L.length){let i;if(v){const T=tiempos(),t=reloj()+.12;i=0;while(i<T.length-1&&T[i+1]<=t)i++}else i=C.sel!=null?C.sel:donde();marca(i)}
 C.tm=setTimeout(late,v?50:220)}
const donde=()=>{const m=anclas(datos());if(!con()||!m.length)return 0;const T=tiempos(),t=now()+.12;let i=0;while(i<T.length-1&&T[i+1]<=t)i++;return i};

const ES=[{f:2,rv:1,rq:.45,nr:1,af:0},{f:1,rv:2,rq:.5,nr:1,af:1},{f:1,rv:2,rq:.22,nr:1,af:0},{f:1,rv:3,rq:.45,nr:1,af:0}];
const esCual=mx=>ES.findIndex(e=>mx.f===e.f&&mx.rv===e.rv&&Math.abs(mx.rq-e.rq)<.02&&!!mx.nr===!!e.nr&&(!esPro()||(mx.af|0)===e.af));

const boton=()=>{const on=TK.rec||TK.cd;return micBoton(!!on,t(on?"stopRec":"rec"))};
const suena=k=>TK.pid===k.id&&TK.au&&!TK.au.paused&&!TK.busy;
const oyeFila=(k,tx,wb,del)=>`<div class="zku"><span class="sm1"><b>${tx}</b><span class="mut">${esc(k.name)} · ${fmt(k.dur)}</span><span class="mut" data-tkp="${k.id}" role="status"${TK.busy&&TK.pid===k.id?"":" hidden"}>${gbx("prep")}</span></span><button class="ib${TK.pid===k.id&&TK.au?" on":""}" data-a="${wb?"tplayb":"tplay"}" data-id="${k.id}" aria-label="${tx}">${ic(suena(k)?"pause":wb?"wave":"play")}</button>${del?`<button class="ib" data-a="tkdel" data-id="${k.id}" aria-label="${t("del")}">${ic("trash")}</button>`:""}</div>`;
function hoja(m){const s=song();if(!s){V.modal=false;modal();return}
 if(C.sid!==s.id+"|"+(V.sheet|0)){C.sid=s.id+"|"+(V.sheet|0);C.sel=null;C.nu=null}
 const ts=s.takes||[],mx=MIX(),on=!!(TK.rec||TK.cd);let T=V.tkt;if(T!=="m"&&T!=="t"||on)T="g";V.tkt=T;
 const top=on?`<b class="zkr" role="status"><i></i><span id="zks">${tlx(TK.rec?"now":"pre")}</span></b><span></span>`:seg("tktab",[["g",x("g")],["m",x("m")],["t",x("t")+(ts.length?` <small>${ts.length}</small>`:"")]],T,t("takes"));
 let h="";
 if(T==="g"){const R=lineas(),k=ts.find(q=>q.id===C.nu),d=datos();
  h=(on?"":`<div class="rmode"><button class="${TK.wb?"":"on"}" aria-pressed="${!TK.wb}" data-a="rwb" data-v="0">${ic("mic")}<span>${t("acap")}</span></button><button class="${TK.wb?"on":""}" aria-pressed="${!!TK.wb}" data-a="rwb" data-v="1">${ic("wave")}<span>${t("withBeat")}</span></button></div>`)
  +(TK.wb&&!buf?`<p class="mut hn warn">${t("needBeat")}</p>`:"")+(V.mic?micCard(V.mic):"")
  +(C.op==="mic"&&!on?`<div class="zko miz">${micPanel()}</div>`:C.op&&!on?`<div class="zko">${C.L.length?`<div class="mixr"><span class="mut">${x("ve")}</span>${seg("cbpas",[[2,x("v2")],[4,x("v4")],[8,x("v8")]],d.n)}</div>${d.m.length>1?`<button class="pill" data-a="cbolv">${x("re")}</button>`:""}`:""}${gbOpc()}<p class="mut hn">${t(TK.wb?"hintBeat":"hintAcap")}</p></div>`
  :`<div class="zkw"><div class="zkl" id="zkl" tabindex="-1">${R.map(q=>q.k==="b"?"<i></i>":q.k==="t"?`<small dir="auto">${esc(q.s)}</small>`:`<button dir="auto" data-a="cblin" data-v="${q.i}">${esc(q.s)}</button>`).join("")}</div></div>
  <p class="mut hn zkh" id="zkh">${C.L.length?x(vivo()?"tap2":"tap"):x("no")}</p>`
  +(k&&!on?oyeFila(k,x("ul"),k.off!=null&&beatOk(s),true):""))
  +`<div class="zkf">${gbNivel()}<div class="zkb">${on?`<span class="rtp"><led-t class="rtm" id="rtm" g="27x11">${TK.rec?fmt((performance.now()-TK.t0)/1000):"0:00"}</led-t></span>`:micChip()}${boton()}${on?`<button class="ib mcst" data-a="rec" aria-label="${t("stopRec")}"><i class="sq"></i></button>`:`<button class="ib${C.op===true?" on":""}" data-a="cbop" aria-expanded="${C.op===true}" aria-label="${x("op")}">${ic("eq")}</button>`}</div></div>`}
 else if(T==="m"){const k=ts.find(q=>q.id===TK.pid&&TK.au)||ts.find(q=>q.id===C.nu)||ts.find(q=>q.chosen)||ts[ts.length-1];
  const de=window.mesaHay&&mesaHay(),mz=de?mesaHoja():"";C.mz=!!de;
  const cl=k&&s.beats.some(b=>b&&S.lib.some(l=>l.id===b))?clipFila(k.id):"",es=`${seg("cbest",[0,1,2,3].map(i=>[i,x("p"+i)]),esCual(mx),x("es"))}<p class="mut hn">${x("pd")}</p>`,fi=`<div class="mixr"><span class="mut">${t("mixF")}</span>${seg("mixf",[[0,t("fOff")],[1,t("fSoft")],[2,t("fPro")]],mx.f)}</div>`,vo=vozFilas(k&&k.beat||curId||(s.beats||[]).find(Boolean)),ba=`<div class="mixr"><span class="mut">${t("mixBal")}</span><input type="range" min="0" max="100" value="${Math.round(mx.bal*100)}" data-i="mixbal" aria-label="${t("mixBal")}"></div>`;
  h=de?mesaSeg()+(mz||`<div class="mzgr" id="mzgr"><section>${mesaComp()}</section>${mesaVer()}<section><h4>${x("es")}</h4>${es}${window.mesaEst?mesaEst():""}</section><section class="mixc">${rvFilas()}${ba}</section><section class="mixc">${fi}${vo}</section>${cl}</div>${mesaPie()}`)
  :(k?oyeFila(k,x("oi"),k.off!=null?beatOk(s):true):`<p class="mut">${x("pr")}</p>`)+cl+`<div class="zke"><b>${x("es")}</b>${es}</div>
  <div class="mixc">${fi}${rvFilas()}${vo}${ba}</div>`}
 else h=`<div class="row zki"><label class="pill">${ic("plus")}${t("importVoice")}<input type="file" accept="audio/*" data-c="takein" hidden></label>${window.cmpFila?cmpFila():""}</div>${ts.length?ts.map(takeRow).join(""):`<p class="mut">${t("noTakes")}</p>`}${window.espFila?espFila():""}`;
 const g0=m.querySelector("#mzgr"),gy=g0?g0.scrollTop:0,o=m.querySelector(".sheet.cab"),y=o&&o.dataset.t===T&&T!=="g"?o.scrollTop:0,l0=lista(),ly=l0?l0.scrollTop:null;
 m.innerHTML=`<div class="sheet cab${on?" rec":""}" data-t="${T}"${T==="m"&&C.mz?' data-mz="1"':""} aria-label="${t("takes")}"><div class="row zkt">${top}<button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>${h}</div>`;instWire(m);micMonta(m);
 if(y)m.querySelector(".sheet").scrollTop=y;if(gy){const g=m.querySelector("#mzgr");if(g)g.scrollTop=gy}
 if(window.mesaViva)mesaViva(m);
 if(T==="g"&&lista()){const l=lista();if(ly!=null)l.scrollTop=ly;const c=C.cur;C.cur=-2;if(C.L.length&&c>=0&&c<C.L.length&&ly!=null){C.cur=c;l.querySelectorAll("button").forEach(b=>{const n=+b.dataset.v;b.classList.toggle("on",n===c);b.classList.toggle("ya",n<c)});requestAnimationFrame(()=>centra(l.querySelector("button.on")))}else if(C.L.length)requestAnimationFrame(()=>marca(C.sel!=null?C.sel:donde(),true));
  ["pointerdown","wheel"].forEach(e=>l.addEventListener(e,()=>{C.toca=performance.now()},{passive:true}));late()}}
const beatOk=s=>s.beats.some(Boolean);
window.cabHoja=hoja;
window.cabNueva=(id,bucle)=>{C.nu=id;C.sel=null;C.op=false;if(C.ini!=null&&TK.wb&&buf&&C.ini<dur())try{seekTo(C.ini)}catch(e){}C.ini=null;V.tkt=bucle?"t":"g"};
Object.assign(A,{
 takes:()=>{V.tkt=window.mesaTab?mesaTab():"g";C.nu=null;C.op=false;V.modal="takes";modal()},
 tktab:(id,v)=>{if(TK.rec||TK.cd)return;V.tkt=v;modal();const q=document.querySelector("#modal .sheet");if(q)q.scrollTop=0},
 cbop:()=>{C.op=C.op!==true;modal()},
 cbpas:(id,v)=>{datos(true).n=+v;touch();modal()},
 cbolv:()=>{datos(true).m=[];touch();modal()},
 cblin:(id,v)=>{const i=+v;C.toca=0;if(TK.cd)return;if(vivo())ancla(i,reloj());else{C.sel=i;if(con()&&anclas(datos()).length){const u=tiempos()[i];if(u>=0&&u<dur())seekTo(u)}}hap("paso");marca(i)},
 cbest:(id,v)=>{const e=ES[+v],m=MIX();Object.assign(m,e);if(!esPro())m.af=0;save();modal();tkCambia()}
});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 t:["Tiempo","Time","时间","الزمن","Waktu","Temps","Tempo"],e:["Espacio","Space","空间","الفضاء","Ruang","Espace","Spazio"],s:["Sonido","Sound","音色","الصوت","Suara","Son","Suono"],
 v:["Mesa","Desk","调音台","الطاولة","Meja","Console","Banco"],
 mas:["Añadir una toma","Add a take","添加录音","أضف تسجيلًا","Tambah rekaman","Ajouter une prise","Aggiungi una take"],
 cu:["Compás {n}","Bar {n}","第 {n} 小节","المازورة {n}","Birama {n}","Mesure {n}","Battuta {n}"],
 gr:["Grabar aquí","Record here","在此录音","سجّل هنا","Rekam di sini","Enregistrer ici","Registra qui"],
 re:["Repetir","Repeat","重复","كرّر","Ulangi","Répéter","Ripeti"],co:["Cortar","Split","切开","قص","Potong","Couper","Taglia"],qu:["Quitar","Remove","移除","إزالة","Hapus","Retirer","Togli"],de:["Deshacer","Undo","撤销","تراجع","Urungkan","Annuler","Annulla"],
 to:["Mantén pulsado un bloque para moverlo. Tócalo para ver sus opciones.","Hold a block to move it. Tap it for its options.","按住音块可移动，点按可查看选项。","اضغط مطولًا على كتلة لتحريكها، والمسها لخياراتها.","Tahan blok untuk memindahkan. Ketuk untuk opsinya.","Maintiens un bloc pour le déplacer. Touche-le pour ses options.","Tieni premuto un blocco per spostarlo. Toccalo per le opzioni."],
 ar:["Arrástralo: se mueve a tempo. Tira de sus topes para recortar.","Drag it: it moves in time. Pull its ends to trim.","拖动即可按节拍移动，拉两端可裁剪。","اسحبها فتتحرك مع الإيقاع، واسحب طرفيها للقص.","Seret: bergerak sesuai tempo. Tarik ujungnya untuk memangkas.","Fais-le glisser : il suit le tempo. Tire ses bouts pour rogner.","Trascinalo: si muove a tempo. Tira le estremità per tagliare."],
 es:["Acerca lo que quieras oír más. A los lados, izquierda y derecha.","Bring closer what you want louder. Sideways is left and right.","想听得更清楚就拉近，左右即声像。","قرّب ما تريد سماعه أكثر، والجانبان يمين ويسار.","Dekatkan yang ingin lebih terdengar. Ke samping: kiri dan kanan.","Approche ce que tu veux entendre plus. Sur les côtés : gauche et droite.","Avvicina ciò che vuoi sentire di più. Ai lati, sinistra e destra."],
 pr:["Preparando las voces…","Preparing the voices…","正在准备人声…","جارٍ تجهيز الأصوات…","Menyiapkan suara…","Préparation des voix…","Preparazione delle voci…"],
 ex:["Crear archivo","Create file","生成文件","إنشاء ملف","Buat berkas","Exporter","Crea file"],em:["Mezclando…","Mixing…","混音中…","جارٍ المزج…","Mencampur…","Mixage…","Mixaggio…"],el:["Guardar","Save","保存","حفظ","Simpan","Enregistrer","Salva"],
 si:["Silenciar {n}","Mute {n}","静音 {n}","كتم {n}","Bisukan {n}","Couper {n}","Silenzia {n}"],no:["Aún no hay tomas. Graba la primera aquí mismo.","No takes yet. Record the first one right here.","还没有录音，就在这里录第一条吧。","لا تسجيلات بعد. سجّل الأول هنا.","Belum ada rekaman. Rekam yang pertama di sini.","Pas encore de prise. Enregistre la première ici.","Ancora nessuna take. Registra la prima proprio qui."],
 fa:["Falta el audio de una toma en este dispositivo.","A take’s audio is missing on this device.","此设备缺少一条录音的音频。","صوت أحد التسجيلات غير موجود على هذا الجهاز.","Audio satu rekaman tidak ada di perangkat ini.","L’audio d’une prise manque sur cet appareil.","Manca l’audio di una take su questo dispositivo."],
 cm:["Comparar","Compare","对比","قارن","Bandingkan","Comparer","Confronta"],c0:["Con arreglos","Processed","处理后","بعد المعالجة","Diolah","Traitée","Elaborata"],c1:["Voz original","Original voice","原声","الصوت الأصلي","Suara asli","Voix d’origine","Voce originale"],
 k0:["Volumen","Volume","音量","المستوى","Volume","Volume","Volume"],k1:["Lado","Pan","声像","الجهة","Sisi","Côté","Lato"],k2:["Ancho","Width","宽度","الاتساع","Lebar","Largeur","Ampiezza"],k7:["Sala","Room","空间","القاعة","Ruang","Salle","Sala"],
 k4:["Graves","Low","低频","الغليظ","Bass","Graves","Bassi"],k5:["Claridad","Clarity","清晰","الوضوح","Jernih","Clarté","Chiarezza"],k6:["Aire","Air","空气感","الهواء","Udara","Air","Aria"],k8:["Eco","Echo","回声","الصدى","Gema","Écho","Eco"],
 mu:["Silenciar","Mute","静音","كتم","Bisukan","Couper","Muto"],so:["Sola","Solo","独奏","منفرد","Solo","Seule","Solo"],mo:["Mono","Mono","单声道","أحادي","Mono","Mono","Mono"],cl:["Colocar","Place","摆位","ترتيب","Tata","Placer","Disponi"],
 cs:["Cambiar de canal","Change channel","切换声道","تغيير القناة","Ganti kanal","Changer de canal","Cambia canale"],ef:["Efecto","Effect","效果","مؤثر","Efek","Effet","Effetto"],nat:["Natural","Natural","原声","طبيعي","Natural","Naturel","Naturale"],ms:["Más mandos","More controls","更多旋钮","مزيد من المفاتيح","Kontrol lain","Autres réglages","Altri comandi"],
 bu:["Bucle","Loop","循环","حلقة","Loop","Boucle","Loop"],rh:["Rehacer","Redo","重做","إعادة","Ulangi lagi","Rétablir","Ripristina"],aj:["Ajustes","Adjust","调整","ضبط","Atur","Réglages","Regola"],
 im:["Imán","Snap","吸附","محاذاة","Magnet","Aimant","Magnete"],i0:["Compás","Bar","小节","مازورة","Birama","Mesure","Battuta"],i1:["Pulso","Beat","拍","نبضة","Ketukan","Temps","Quarto"],i2:["Libre","Free","自由","حر","Bebas","Libre","Libero"],
 z0:["Alejar","Zoom out","缩小","تصغير","Perkecil","Dézoomer","Allontana"],z1:["Acercar","Zoom in","放大","تكبير","Perbesar","Zoomer","Avvicina"],
 k9:["Entrada","Fade in","淡入","دخول","Masuk","Entrée","Entrata"],k10:["Salida","Fade out","淡出","خروج","Keluar","Sortie","Uscita"],
 in:["Ir al inicio","Go to start","回到开头","إلى البداية","Ke awal","Aller au début","Vai all’inizio"],pl:["Reproducir o pausar","Play or pause","播放或暂停","تشغيل أو إيقاف مؤقت","Putar atau jeda","Lecture ou pause","Riproduci o pausa"],
 mz:["Mezcla","Mix","混音","المزيج","Mix","Mix","Mix"],mzd:["Oír la mezcla o solo el beat","Hear the mix or just the beat","听混音或仅听伴奏","استمع إلى المزيج أو الإيقاع فقط","Dengar mix atau beat saja","Écouter le mix ou le beat seul","Ascolta il mix o solo il beat"],
 vs:["Versiones de la mezcla","Mix versions","混音版本","نسخ المزيج","Versi mix","Versions du mix","Versioni del mix"],vsn:["Versión {n}","Version {n}","版本 {n}","النسخة {n}","Versi {n}","Version {n}","Versione {n}"],
 vsd:["Guarda dos mezclas distintas y compáralas mientras suena.","Keep two different mixes and compare them while it plays.","保存两种混音，播放时即可对比。","احتفظ بمزيجين مختلفين وقارن بينهما أثناء التشغيل.","Simpan dua mix berbeda dan bandingkan saat diputar.","Garde deux mix différents et compare-les pendant la lecture.","Conserva due mix diversi e confrontali mentre suona."],
 vsc:["Copiar {n}","Copy {n}","将 {n}","نسخ {n}","Salin {n}","Copier {n}","Copia {n}"],vso:["Copiada","Copied","已复制","تم النسخ","Disalin","Copié","Copiata"],
 em1:["Mis estilos","My styles","我的风格","أنماطي","Gaya saya","Mes styles","I miei stili"],em2:["Mi estilo {n}","My style {n}","我的风格 {n}","نمطي {n}","Gaya saya {n}","Mon style {n}","Il mio stile {n}"],
 em3:["Guardar este sonido","Save this sound","保存此音色","احفظ هذا الصوت","Simpan suara ini","Garder ce son","Salva questo suono"],em4:["Actualizar","Update","更新","تحديث","Perbarui","Mettre à jour","Aggiorna"],
 em5:["Nombre del estilo","Style name","风格名称","اسم النمط","Nama gaya","Nom du style","Nome dello stile"],em6:["Guarda filtros, ambiente y mandos para usarlos en cualquier canción.","Saves filters, space and knobs to use in any song.","保存滤波、空间和旋钮设置，可用于任何歌曲。","يحفظ الفلاتر والأجواء والمقابض لاستخدامها في أي أغنية.","Menyimpan filter, ruang, dan kenop untuk lagu mana pun.","Garde filtres, espace et réglages pour n’importe quelle chanson.","Salva filtri, ambiente e comandi per usarli in qualsiasi canzone."],
 em7:["Estilo borrado","Style deleted","风格已删除","حُذف النمط","Gaya dihapus","Style supprimé","Stile eliminato"],
 pi:["Pista {n}","Track {n}","音轨 {n}","المسار {n}","Trek {n}","Piste {n}","Traccia {n}"],pm:["Añadir una pista","Add a track","添加音轨","أضف مسارًا","Tambah trek","Ajouter une piste","Aggiungi una traccia"],pn:["Nombre de la pista","Track name","音轨名称","اسم المسار","Nama trek","Nom de la piste","Nome della traccia"],pq:["Quitar la pista","Remove track","移除音轨","إزالة المسار","Hapus trek","Retirer la piste","Togli la traccia"],pz:["Pista quitada","Track removed","音轨已移除","أُزيل المسار","Trek dihapus","Piste retirée","Traccia tolta"],
 dh:["Deshecho","Undone","已撤销","تم التراجع","Diurungkan","Annulé","Annullato"],gs:["Gestos","Gestures","手势","الإيماءات","Gestur","Gestes","Gesti"],
 q1:["Toca dos veces un bloque","Double-tap a block","双击音块","المس كتلة مرتين","Ketuk blok dua kali","Touche un bloc deux fois","Tocca due volte un blocco"],w1:["Suena desde ese punto","Plays from that spot","从该处播放","يعمل من تلك النقطة","Diputar dari titik itu","Lecture depuis ce point","Suona da quel punto"],
 q2:["Párate mientras arrastras","Pause while dragging","拖动时停一下","توقّف أثناء السحب","Berhenti saat menyeret","Arrête-toi en glissant","Fermati mentre trascini"],w2:["Pasa a ajuste fino","Switches to fine adjust","进入微调","ينتقل إلى الضبط الدقيق","Masuk ke setelan halus","Passe au réglage fin","Passa alla regolazione fine"],
 q3:["Toca con dos dedos","Tap with two fingers","双指轻点","المس بإصبعين","Ketuk dengan dua jari","Touche à deux doigts","Tocca con due dita"],w3:["Deshace lo último","Undoes the last change","撤销上一步","يتراجع عن آخر تغيير","Mengurungkan yang terakhir","Annule le dernier geste","Annulla l’ultima modifica"],
 q4:["Mantén pulsada una pista","Hold a track","按住音轨","اضغط مطولًا على مسار","Tahan sebuah trek","Maintiens une piste","Tieni premuta una traccia"],w4:["La oyes sola mientras pulsas","Solo while you hold","按住时单独播放","تسمعه وحده أثناء الضغط","Solo selama ditahan","Seule tant que tu appuies","La senti sola finché premi"],
 q5:["Mantén los números y arrastra","Hold the numbers and drag","按住数字并拖动","اضغط الأرقام واسحب","Tahan angka lalu seret","Maintiens les chiffres et glisse","Tieni i numeri e trascina"],w5:["Marca un bucle","Marks a loop","标记循环","يحدد حلقة","Menandai loop","Marque une boucle","Segna un loop"],
 q6:["Toca dos veces un mando","Double-tap a knob","双击旋钮","المس مقبضًا مرتين","Ketuk kenop dua kali","Touche un bouton deux fois","Tocca due volte una manopola"],w6:["Vuelve a su sitio","Goes back to its place","恢复默认位置","يعود إلى موضعه","Kembali ke posisinya","Revient à sa place","Torna al suo posto"],
 lj:["Lejos","Far","远","بعيد","Jauh","Loin","Lontano"],cc:["Cerca","Near","近","قريب","Dekat","Près","Vicino"],ma:["Más","More","更多","المزيد","Lainnya","Plus","Altro"],g1:["Bloque","Block","音块","الكتلة","Blok","Bloc","Blocco"],g2:["Escucha","Playback","播放","الاستماع","Putar","Écoute","Ascolto"],g3:["Zoom","Zoom","缩放","التكبير","Zoom","Zoom","Zoom"],
 an:["Añadir","Add","添加","إضافة","Tambah","Ajouter","Aggiungi"],pt:["Pista","Track","音轨","مسار","Trek","Piste","Traccia"],mv:["Mover","Move","移动","تحريك","Geser","Déplacer","Sposta"],sg:["Seguir","Follow","跟随","متابعة","Ikuti","Suivre","Segui"],
 sg1:["La pantalla sigue a la barra de tiempo.","The view follows the playhead.","画面跟随播放线。","الشاشة تتبع مؤشر الوقت.","Layar mengikuti garis waktu.","L’écran suit la tête de lecture.","Lo schermo segue la barra del tempo."],sg0:["La pantalla se queda quieta donde la dejes.","The view stays where you leave it.","画面停在你离开的位置。","تبقى الشاشة حيث تتركها.","Layar tetap di tempat yang kamu tinggalkan.","L’écran reste où tu le laisses.","Lo schermo resta dove lo lasci."],
 im1:["Imán puesto: se pega a las líneas.","Snap on: it sticks to the lines.","吸附已开：自动贴合线条。","المحاذاة مفعّلة: يلتصق بالخطوط.","Magnet aktif: menempel ke garis.","Aimant activé : ça colle aux lignes.","Magnete attivo: si aggancia alle linee."],im0:["Imán quitado: se mueve suelto.","Snap off: it moves freely.","吸附已关：可自由移动。","المحاذاة متوقفة: يتحرك بحرية.","Magnet mati: bergerak bebas.","Aimant désactivé : ça bouge librement.","Magnete spento: si muove libero."],
 af:["Antes","Earlier","提前","أبكر","Lebih awal","Plus tôt","Prima"],dp:["Después","Later","延后","لاحقًا","Lebih lambat","Plus tard","Dopo"],vl:["Voz a la línea","Voice to line","人声对齐线","الصوت على الخط","Suara ke garis","Voix sur la ligne","Voce sulla linea"],su:["Sitio sugerido","Suggested spot","建议位置","الموضع المقترح","Posisi saran","Place suggérée","Posto suggerito"],
 pp:["La mesa propone el sitio","Suggested spots","系统建议位置","مواضع مقترحة","Posisi disarankan","Places suggérées","Posti suggeriti"],pg:["Donde la grabaste: {n}","Where you recorded it: {n}","录制时的位置：{n}","حيث سجّلتها: {n}","Tempat kamu merekam: {n}","Là où tu l’as enregistrée : {n}","Dove l’hai registrata: {n}"],
 pv:["La voz entra en: {n}","The voice comes in at: {n}","人声进入：{n}","يدخل الصوت عند: {n}","Suara masuk di: {n}","La voix entre à : {n}","La voce entra a: {n}"],pno:["No se oye bien dónde empieza la voz.","The start of the voice isn’t clear.","无法清楚识别人声起点。","بداية الصوت غير واضحة.","Awal suara kurang jelas.","Le début de la voix n’est pas clair.","L’inizio della voce non è chiaro."],
 oy:["Escuchar sola","Hear it alone","单独试听","استمع وحده","Dengar sendiri","Écouter seule","Ascolta da sola"],be:["Beat","Beat","伴奏","الإيقاع","Beat","Beat","Beat"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const CO=["ambar","coral","luna"],LUZ=["#ffc27a","#ff9a86","#9fc0ff",,"#8fe3b4","#d0a9ff","#ff9fd0"],MXP=3,LNV=52,LNH=44,TL=44,ESP=46,ZO=[.5,1,1.7,2.8,4.5],HQ=matchMedia("(orientation:landscape) and (min-width:560px)");
const TR=1800,PB=new WeakMap(),M=window.MESA={h:HQ.matches,zm:1,sn:1,fo:1,R:[],lp:null,key:"",sid:"",bid:"",vi:false,oido:false,v:"t",sel:"",hue:null,tray:null,B:new Map(),U:[],g:null,ch:0,solo:null,mono:false,cp:0,S:[],on:false,carga:0,ex:{ph:"",b:null},rec:null,toca:0,raf:0,ult:-1};
const ext=a=>(a&&a.P||[]).filter((p,i,A)=>p&&p[0]>3&&p[0]<4+MXP&&p[0]%1===0&&A.findIndex(q=>q&&q[0]===p[0])===i),CN=a=>esPro()?[0,1,2,...ext(a||arr()).map(p=>p[0])]:[0],nm=l=>{if(l<4)return gbx("r"+l);const p=ext(arr()).find(p=>p[0]===l);return p&&String(p[1]||"").replace(/[<>&"'`]/g,"").slice(0,16)||x("pi",l)},cabe=()=>esPro()&&!!bi()&&ext(arr()).length<MXP,Z=()=>(M.h?40:28)*ZO[M.zm],enLib=b=>b&&S.lib.some(l=>l.id===b),suya=s=>!s||(s.beats||[]).includes(curId)||!!(s.mesa&&s.mesa[curId])||!(s.beats||[]).some(enLib),bi=()=>{const l=curId&&buf&&S.lib.find(l=>l.id===curId);return l&&(M.on||suya(song()))?l:undefined};
const porId=id=>S.songs.find(s=>s.id===id)||(window.PC?PC.get(id):null),cz=()=>M.on?porId(M.sid):song();
const pul=()=>gbPulso(+((bi()||{}).bpm)||0),bar=()=>pul()*4;
const arr=mk=>{const s=cz();if(!s||!curId)return null;const T=s.mesa||(mk?s.mesa={}:{});let a=T[curId];if(!a){a={r:rate,L:[[1,0,0],[.62,-.3,0],[.5,.55,0]],C:[]};if(mk)T[curId]=a}return a};
const cn=(a,l)=>{const q=a.L[l]||[],d=(i,v)=>q[i]==null?v:q[i];return{v:l===3?1:d(0,1),p:d(1,0),m:d(2,0)?1:0,w:d(3,l===3?1:0),g:d(4,0),c:d(5,0),a:d(6,0),s:d(7,.5),e:d(8,.5)}};
const pc=(a,l,i,v)=>{(a.L[l]=a.L[l]||[1,0,0])[i]=v};
const toma=c=>((cz()||{}).takes||[]).find(k=>k.id===c.t),lat=c=>{const k=toma(c);return k?tkLat(k)/1000:0};
const oibles=a=>vivos(a).filter(c=>!c.m);
const vivos=a=>(a||arr()||{C:[]}).C.filter(c=>CN(a||arr()).includes(c.l)&&toma(c));
const ini=(c,a=arr())=>c.o+(c.a-lat(c))*a.r,fin=(c,a=arr())=>c.o+(c.z-lat(c))*a.r;
const guarda=()=>{M.ex={ph:"",b:null};touch();window.mezGuarda&&mezGuarda()};
const SUB=["cm","f","rv","rq","nr","pm","pj","hu","cu","ec","af","vx","bal"],NES=SUB.filter(k=>k!=="bal"&&k!=="cu"),mxS=(K=SUB)=>{const m=gMIX(),o={};K.forEach(k=>o[k]=m[k]==null?0:m[k]);return o},mxP=(o,K=SUB)=>{const m=gMIX();K.forEach(k=>{if(o[k]!=null)m[k]=o[k]})},cop=o=>JSON.parse(JSON.stringify(o));
const foto=mx=>JSON.stringify([{...arr(true),v:undefined},gMIX().bal,mx?mxS():null]),botU=()=>[["mzund",M.U],["mzred",M.R]].forEach(([k,l])=>{const u=document.querySelector(`[data-a="${k}"]`);if(u)u.disabled=!l.length}),apila=J=>{window.mezAntes&&mezAntes(J);M.U.push(J);M.R=[];if(M.U.length>40)M.U.shift();botU()};
const antes=()=>{apila(foto());return arr(true)};
function encaja(a,n){const i=ini(n,a),f=fin(n,a);a.C=a.C.filter(c=>{if(c===n||c.l!==n.l)return true;const p=ini(c,a),q=fin(c,a);if(q<=i+.01||p>=f-.01)return true;if(p<i&&q>f){const d={...c,i:uid(),a:(f-c.o)/a.r+lat(c)};a.C.push(d);c.z=(i-c.o)/a.r+lat(c);return true}if(p<i){c.z=(i-c.o)/a.r+lat(c);return true}if(q>f){c.a=(f-c.o)/a.r+lat(c);return true}return false})}
function estrena(){const s=song();if(!s||!bi()||s.mesa&&s.mesa[curId])return;const T=(s.takes||[]).filter(k=>k.off!=null&&(!k.beat||k.beat===curId));if(!T.length)return;
 const m=T.find(k=>k.chosen)||T.filter(k=>!k.mz).pop()||T[T.length-1],a=arr(true);a.r=m.rate||1;
 for(const k of [m].concat(T.filter(k=>k!==m&&k.mz&&Math.abs((k.rate||1)-a.r)<.001))){const l=k===m?0:Math.max(1,k.rol|0||1);if(l&&!esPro())continue;const c={i:uid(),t:k.id,l,o:k.off,a:0,z:k.dur};if(k!==m&&k.v!=null)a.L[l][0]=k.v;if(k!==m&&k.p!=null)a.L[l][1]=k.p;a.C.push(c);encaja(a,c)}
 touch()}
const uid=()=>Math.random().toString(36).slice(2,9);

const gMIX=()=>window.mixDe(),crudo=()=>({...gMIX(),cm:0,f:0,rv:0,ec:0,nr:0,pm:0,pj:0,hu:0,af:0,cu:0,vx:0}),MIX=()=>M.cru?crudo():gMIX();
const clave=k=>{const m=MIX();return[k.id,m.nr|0,m.pm|0,m.pj|0,m.cm|0,esPro()?m.af|0:0,tnDe(curId),m.f===2?1:0].join("|")};
let CJ=0;
async function carga(){const a=arr();if(!a)return true;const j=++CJ,K=[...new Set(vivos(a).map(c=>c.t))].map(id=>toma({t:id})).filter(k=>!M.B.has(clave(k)));
 const U=new Set(vivos(a).map(c=>clave(toma(c)))),c0=M.cru;if(M.cmp){M.cru=!c0;vivos(a).forEach(c=>U.add(clave(toma(c))));M.cru=c0}for(const q of M.B.keys())if(!U.has(q))M.B.delete(q);
 if(!K.length)return cuadra(a,j);M.carga=1;estado();let ok=true;
 let hechas=0;M.cp=0;for(const k of K){M.cp=hechas++/K.length;cuenta(1);try{const q=clave(k),d=await tkDec(k.id);if(!d){ok=false;M.falta=1;continue}const b=await vozLista(k,d,curId,MIX()),g=MIX().f===2?await mqGate(b):null;M.B.set(q,{b,g,pk:onda(d)});if(k.id&&Math.abs(d.duration-k.dur)>.6)k.dur=d.duration}catch(e){ok=false}if(j!==CJ)return false}
 if(!await cuadra(a,j))return false;M.carga=0;if(!ok)msg(x("fa"));estado();return ok}
const pieza=(c,a)=>({id:c.t,k:clave(toma(c)),b:M.B.get(clave(toma(c))).b,s:ini(c,a)/a.r,a:c.a,z:c.z}),pq=(c,a)=>JSON.stringify([clave(toma(c)),c.a,c.z,ini(c,a),a.r,vivos(a).filter(q=>!q.l).map(q=>[clave(toma(q)),q.a,q.z,ini(q,a)])]);
async function cuadra(a,j){if(!M.Q)M.Q=new Map();if(!MIX().cu||!window.dobleCuadra)return true;const T=vivos(a),L=T.filter(c=>!c.l&&M.B.has(clave(toma(c)))),q=new Map();for(const c of T){if(!c.l||!M.B.has(clave(toma(c))))continue;const k=pq(c,a),v=M.Q.get(c.i);if(v&&v.k===k){q.set(c.i,v);continue}const S=await dobleCuadra(L.map(l=>pieza(l,a)),pieza(c,a));if(j!==CJ)return false;q.set(c.i,{k,S})}M.Q=q;return true}
const trozos=(c,a)=>{const v=c.l&&MIX().cu&&M.Q&&M.Q.get(c.i);return v&&v.S.some(s=>s.d)&&v.k===pq(c,a)?v.S.map(s=>({...c,A0:c.a,Z0:c.z,a:s.a,z:s.z,o:c.o+s.d*a.r})):[c]};
const onda=b=>{const d=b.getChannelData(0),n=Math.round(b.sampleRate*.05),r=new Float32Array(Math.ceil(d.length/n));let p=.02;for(let i=0;i<r.length;i++){let m=0;for(let j=i*n,z=Math.min(d.length,j+n);j<z;j+=5){const v=d[j]<0?-d[j]:d[j];if(v>m)m=v}r[i]=m;if(m>p)p=m}for(let i=0;i<r.length;i++)r[i]/=p;return r};
const OND=new Map();
async function ondas(){for(const k of (song()||{}).takes||[]){if(OND.has(k.id))continue;try{const d=await tkDec(k.id);OND.set(k.id,d?onda(d):null)}catch(e){OND.set(k.id,null)}if(!visto())return;document.querySelectorAll(`[data-on="${k.id}"]`).forEach(pintaClip)}}
const est=n=>{n.channelCount=1;n.channelCountMode="explicit";return n};
const tono3=(cx,F)=>{const N=F.map(([t,f])=>{const b=cx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=.8;b.gain.value=0;return b});N[0].connect(N[1]);N[1].connect(N[2]);return N};
const puesto=(cx,ya)=>(n,v)=>ya?n.setValueAtTime(v,cx.currentTime):n.setTargetAtTime(v,cx.currentTime,.03);
window.mzCanal=cx=>{const[i,m,z]=tono3(cx,[["lowshelf",200],["peaking",2800],["highshelf",9000]]),g=est(cx.createGain()),p=cx.createStereoPanner?cx.createStereoPanner():cx.createGain(),o=cx.createGain(),h=cx.createGain(),k=cx.createGain(),an=cx.createAnalyser?cx.createAnalyser():null;
 z.connect(g);g.connect(p);p.connect(o);o.connect(h);o.connect(k);if(an){an.fftSize=256;g.connect(an)}
 const s=est(cx.createGain()),hp=cx.createBiquadFilter(),d=cx.createDelay(.05),n=cx.createGain(),u=cx.createChannelMerger(2);s.gain.value=0;hp.type="highpass";hp.frequency.value=260;d.delayTime.value=.013;n.gain.value=-1;z.connect(s);s.connect(hp);hp.connect(d);d.connect(u,0,0);d.connect(n);n.connect(u,0,1);u.connect(o);
 return{i,o,h,k,an,pon:(c,ya)=>{const q=puesto(cx,ya),v=c.m?0:c.v;q(g.gain,p.pan?v*1.4142:v);if(p.pan)q(p.pan,c.p);q(s.gain,v*c.w*.75*(1-Math.abs(c.p)));q(i.gain,c.g);q(m.gain,c.c);q(z.gain,c.a);q(h.gain,sala(c.v)*c.s*2);q(k.gain,sala(c.v)*c.e*2)}}};
window.mzBeat=cx=>{const[i,m,z]=tono3(cx,[["lowshelf",120],["peaking",2800],["highshelf",9000]]),e=cx.createGain(),o=cx.createGain(),sp=cx.createChannelSplitter(2),u=cx.createChannelMerger(2),J=[],X=[];e.channelCount=2;e.channelCountMode="explicit";e.connect(i);z.connect(sp);for(const n of[0,1]){const j=cx.createGain(),x=cx.createGain();x.gain.value=0;sp.connect(j,n);j.connect(u,0,n);sp.connect(x,1-n);x.connect(u,0,n);J.push(j);X.push(x)}u.connect(o);
 return{i:e,o,pon:(c,ya)=>{const q=puesto(cx,ya);q(i.gain,c.g);q(m.gain,c.c);q(z.gain,c.a);J.forEach(j=>q(j.gain,(1+c.w)/2));X.forEach(x=>q(x.gain,(1-c.w)/2))}}};
const efe=c=>M.cru?0:c.x==null?MIX().vx|0:c.x;
const canal=(a,l)=>{const c=cn(a,l);return M.cru&&l!==3?{...c,w:0,g:0,c:0,a:0}:c};
const mzSuma=cx=>{const i=cx.createGain(),sp=cx.createChannelSplitter(2),u=cx.createChannelMerger(2),D=[],X=[];i.channelCount=2;i.channelCountMode="explicit";i.connect(sp);for(const n of[0,1]){const d=cx.createGain(),c=cx.createGain();c.gain.value=0;sp.connect(d,n);d.connect(u,0,n);sp.connect(c,1-n);c.connect(u,0,n);D.push(d);X.push(c)}return{i,o:u,pon:(m,ya)=>{const q=puesto(cx,ya);D.forEach(g=>q(g.gain,m?.5:1));X.forEach(g=>q(g.gain,m?.5:0))}}};
function monta(){if(M.g&&M.g.cx===ctx)return M.g;const cx=ctx,mx=MIX(),v=cx.createGain(),e=cx.createGain(),k=cx.createGain(),L=[],w=mzSuma(cx);w.o.connect(vgn);v.connect(w.i);
 for(const l of CN()){const i=cx.createGain(),K=mzCanal(cx);(mx.f?vchain(i,mx.f,cx,null).out:i).connect(K.i);K.o.connect(v);K.h.connect(e);K.k.connect(k);L[l]={i,K,an:K.an}}
 if(mx.rv){const r=rvBus(cx,mx.rv,mx.rq,(+((bi()||{}).bpm)||0)*rate);e.connect(r.in);r.out.connect(w.i)}
 if(mx.ec){const r=ecoBus(cx,mx.ec,(+((bi()||{}).bpm)||0)*rate);k.connect(r.in);r.out.connect(w.i)}
 const b=mzBeat(cx),me=cx.createGain(),sp=cx.createChannelSplitter(2),md=[0,1].map(n=>{const q=cx.createAnalyser();q.fftSize=512;sp.connect(q,n);return q});me.channelCount=2;me.channelCountMode="explicit";vgn.connect(me);me.connect(sp);
 M.g={cx,w,v,e,k,L,b,me,md,n:1,sg:firma()};{const a=arr(),c=a&&vivos(a).find(c=>!cn(a,c.l).m&&M.B.has(clave(toma(c))));vozAltura(curId,buf,mx.f,c&&M.B.get(clave(toma(c))).b).then(n=>{if(M.g){M.g.n=n;niveles()}}).catch(()=>{})}
 bgn.disconnect();bgn.connect(b.i);if(mx.hu&&window.beatSitio){const h=M.g.h=beatSitio(cx);b.o.connect(h.in);h.out.connect(w.i)}else b.o.connect(w.i);niveles(true);return M.g}
const ajustes=()=>JSON.stringify({...gMIX(),bal:0,rq:0});
const firma=()=>{const m=MIX();return[m.ec|0,m.vx|0,m.hu,m.f,m.cm|0,m.rv,m.rq,CN().join("."),curId].join("|")};
const sala=v=>.55+Math.max(0,1-v)*1.5;
const callado=(a,l)=>cn(a,l).m||M.solo!=null&&M.solo!==l;
function niveles(ya){const G=M.g,a=arr();if(!G||!a)return;const q=MIX().bal,p=puesto(G.cx,ya),w=(q<.5?q*2:1+(q-.5)*2)*G.n;p(G.v.gain,w);p(G.e.gain,w);p(G.k.gain,w);if(bgn)p(bgn.gain,callado(a,3)?0:q>.5?(1-q)*2:1);G.b.pon(cn(a,3),ya);
 G.L.forEach((n,l)=>n.K.pon({...canal(a,l),m:callado(a,l)},ya));G.w.pon(M.mono,ya);
 const mu=CN().map(l=>callado(a,l)||cn(a,l).v<.2?1:0).join("");if(G.mu!==mu){G.mu=mu;sitio()}}
function sitio(){const G=M.g,a=arr();if(G&&G.h&&a)G.h.pon((G.ra||[]).filter(r=>!callado(a,r[2])&&cn(a,r[2]).v>=.2),G.cx.currentTime)}
function calla(){M.S.forEach(s=>{try{s.stop()}catch(e){}});M.S=[];if(M.g&&M.g.ra){M.g.ra=[];sitio()}}
function suelta(){calla();if(M.g){const G=M.g;M.g=null;try{G.v.disconnect();G.e.disconnect();G.k.disconnect();if(bgn&&G.cx===ctx){bgn.disconnect();bgn.connect(vgn);G.b.o.disconnect();if(G.h)G.h.out.disconnect();G.w.o.disconnect();vgn.disconnect(G.me)}}catch(e){}}if(bgn&&ctx)bgn.gain.setValueAtTime(1,ctx.currentTime)}
const fund=c=>{const a=c.A0==null?c.a:c.A0,z=c.Z0==null?c.z:c.Z0,L=Math.max(.01,z-a),i=Math.min(L/2,c.fi||0),o=Math.min(L/2,c.fo||0),g=c.g==null?1:c.g;return{a,z,i,o,g,en:t=>g*(i?Math.max(0,Math.min(1,(t-a)/i)):1)*(o?Math.max(0,Math.min(1,(z-t)/o)):1)}};
window.mzEnv=(p,at,u,D,c)=>{const f=fund(c),F=Math.min(.008,D/3),P=[F,D-F];for(const q of[f.a+f.i-u,f.z-f.o-u])if(q>F&&q<D-F)P.push(q);p.setValueAtTime(0,at);P.sort((x,y)=>x-y).forEach(q=>p.linearRampToValueAtTime(f.en(u+q),at+q));p.linearRampToValueAtTime(0,at+D)};
const tramo=()=>{if(visto())return M.lp&&M.lp.on?{a:M.lp.a,b:Math.min(M.lp.b,buf.duration)}:null;const r=abL[curId];return r&&r.b!=null?{a:r.a,b:r.b}:null},vuelta=()=>TK.lp||(loop&&buf?{a:0,b:buf.duration}:null);
function ataSrc(){if(!src)return;const q=TK.lp;src.loop=loop||!!q;src.loopStart=q?q.a:0;src.loopEnd=q?q.b:0}
function ponLp(){if(!M.on||TK.rec||TK.cd||!buf)return;const on=playing&&src;if(on){pos=now();last=ctx.currentTime}TK.lp=tramo();if(!on)return;if(TK.lp&&pos>=TK.lp.b-.02){pos=TK.lp.a;start();return}ataSrc();suena()}
function echa(t0,p,top){const a=arr(),G=M.g;for(const c of oibles(a).flatMap(c=>trozos(c,a))){const B=M.B.get(clave(toma(c)));if(!B)continue;const u=Math.max(c.a,(p-c.o)/a.r+lat(c)),D=Math.min(c.z,B.b.duration,(top-c.o)/a.r+lat(c))-u;if(D<.02)continue;
  const at=t0+Math.max(0,(ini(c,a)-p)/a.r),s=ctx.createBufferSource(),g=ctx.createGain(),X=efe(c)?vozFx(ctx,efe(c)):null,g1=X?X.out:g;if(X)g.connect(X.in);s.buffer=B.b;mzEnv(g.gain,at,u,D,c);s.connect(g);
  if(B.g){const q=ctx.createGain();let e=1;for(const[t,o]of B.g)if(t<=u)e=o?1:.2;q.gain.setValueAtTime(e,at);for(const[t,o]of B.g)if(t>u&&t<u+D)q.gain.setTargetAtTime(o?1:.2,at+t-u,o?.012:.09);g1.connect(q);q.connect(G.L[c.l].i)}else g1.connect(G.L[c.l].i);
  s.onended=()=>{const i=M.S.indexOf(s);if(i>=0)M.S.splice(i,1)};s.start(at,u,D);M.S.push(s);if(G.h)for(const[r,f]of vozRatos(B.b))if(f>u&&r<u+D)G.ra.push([at+Math.max(0,r-u),at+Math.min(D,f-u),c.l])}}
function sigue(){const V=M.vn&&vuelta(),a=arr();if(!V||!ctx||!M.g||!a||!M.S)return;let n=0;while(M.vn<ctx.currentTime+3&&n++<12){echa(M.vn,V.a,V.b);M.vn+=Math.max(.2,(V.b-V.a)/a.r)}if(n&&M.g.ra){M.g.ra=M.g.ra.filter(r=>r[1]>ctx.currentTime-1);sitio()}}
function suena(){calla();M.vn=0;const a=arr();if(!a||!ctx||Math.abs(rate-a.r)>.001&&vivos(a).length)return;if(M.g&&M.g.sg!==firma())suelta();const G=monta(),t0=Math.max(ctx.currentTime,last),V=vuelta();let p=pos+Math.max(0,ctx.currentTime-last)*rate;if(V&&p>=V.b)p=V.a+(p-V.a)%(V.b-V.a);
 if(vivos(a).length)M.oido=true;G.ra=[];echa(t0,p,V?V.b:1e9);if(V){M.vn=t0+(V.b-p)/a.r;sigue()}sitio()}
const re=()=>{if(M.on&&playing&&src&&!TK.rec&&!TK.cd)suena()};
const visto=()=>V.modal==="takes"&&V.tkt==="m"&&!!document.getElementById("mzh");
const LM="lyr-mz"+NSX,memo=()=>{try{if(M.on||M.key)localStorage.setItem(LM,JSON.stringify({s:M.on?M.sid:M.key.split("|")[0],b:M.on?M.bid:M.key.split("|")[1],on:M.on&&M.oido?1:0,tab:M.tab||"",v:M.v,ch:M.ch,sc:M.sc,zm:M.zm,sn:M.sn,fo:M.fo,lp:M.lp}))}catch(e){}},leeM=()=>{try{return JSON.parse(localStorage.getItem(LM)||"null")||{}}catch(e){return{}}};
const pon1=(v,ty)=>{M.yo=1;try{setStud(v,ty)}finally{M.yo=0}};
function prende(id){M.on=true;M.sid=id;M.bid=curId;const a=arr();if(a&&vivos(a).length&&Math.abs(rate-a.r)>.001)setRate(a.r);if(!TK.au||TK.au.paused)pon1(true,"playback");reloj()}
function entra(){const s=song();if(M.on||!s)return;prende(s.id)}
function sale(){if(!M.on)return;M.on=false;M.oido=false;M.solo=null;M.mono=false;cancelAnimationFrame(M.raf);clearTimeout(M.to);M.raf=0;suelta();if(!TK.rec&&!TK.cd){TK.lp=null;if(stud)pon1(false)}memo();pUI()}
function fuera(){M.vi=false;if(!M.on)return;if(!M.oido||!vivos().length){sale();return}M.solo=null;M.mono=false;niveles();ponLp();memo();pUI()}
function recupera(){const r=leeM();if(M.on||!r.on||!buf||curId!==r.b||V.modal||TK.rec||TK.cd||!porId(r.s))return;M.on=true;M.sid=r.s;M.bid=r.b;if(!vivos().length){M.on=false;return}if(playing){M.on=false;prende(r.s)}else{stud=true;const a=arr();if(Math.abs(rate-a.r)>.001)setRate(a.r);reloj();if(!window.LITE)setTimeout(()=>{if(M.on)carga()},1500)}M.oido=true;pUI()}
const conMz=()=>{const ok=s=>s&&s.mesa&&s.mesa[curId]&&(s.mesa[curId].C||[]).some(c=>CN(s.mesa[curId]).includes(c.l)&&(s.takes||[]).some(k=>k.id===c.t));if(!curId||!buf)return null;const s=song();return ok(s)?s:S.songs.find(ok)||null};
{const s0=start,p0=stopSrc,r0=setRate,d0=setStud,m0=mediaTake,l0=setLoop,b0=abApply,t0=loadTrack,u0=pUI;
 const mio=()=>M.on&&!TK.rec&&!TK.cd;
 start=function(at){if(M.on&&curId!==M.bid)sale();if(mio()&&buf){stud=true;audSes("playback");TK.lp=tramo();if(TK.lp&&pos>=TK.lp.b-.02)pos=TK.lp.a}s0.apply(this,arguments);if(mio()&&playing){ataSrc();mediaTake(bel);mediaMeta();M.toca=0;suena();if(vivos().some(c=>!M.B.has(clave(toma(c)))))carga().then(re);if(!M.raf)reloj();memo()}};
 stopSrc=function(){calla();M.vn=0;p0.apply(this,arguments);if(!M.on&&M.g)suelta()};
 setRate=function(r){if(M.on&&arr()&&vivos().length&&Math.abs(r-arr().r)>.001){pUI();return}r0(r);if(mio()&&playing&&src)suena()};
 setStud=function(v,ty){if(M.on&&!M.yo){if(!v)return;if(ty==="play-and-record")sale()}return d0(v,ty)};
 mediaTake=function(el){if(M.on&&el!==bel&&playing)pause();return m0(el)};
 setLoop=function(v){l0(v);if(mio())ponLp()};
 abApply=function(){b0.apply(this,arguments);if(mio())ponLp()};
 loadTrack=async function(id){if(M.on&&id!==M.bid)sale();const r=await t0.apply(this,arguments);recupera();return r};
 let h=null,ks="";pUI=function(){const r=u0.apply(this,arguments),k=[curId,!!buf,!!XT,M.on,V.id,performance.now()/900|0].join("|");if(k===ks)return r;ks=k;
  if(!h){const n=document.querySelector("#player .lqhd .lqn");if(!n)return r;h=document.createElement("button");h.id="lqmz";h.type="button";h.hidden=true;h.innerHTML="<i></i><span></span>";h.addEventListener("click",e=>{e.stopPropagation();A.mzpl()});n.after(h)}
  const q=!!buf&&!XT&&!V.modal&&(M.on||!!conMz()),e=q;if(h.hidden===e)h.hidden=!e;if(e){const s=x("mz");if(h.lastChild.textContent!==s){h.lastChild.textContent=s;h.setAttribute("aria-label",x("mzd"))}if(h._on!==M.on){h._on=M.on;h.classList.toggle("on",M.on);h.setAttribute("aria-pressed",M.on)}}return r};
 const c0=A.rec;if(c0)A.rec=function(){if(!TK.rec&&!TK.cd&&M.on)sale();return c0.apply(this,arguments)};
 let n=0;const va=()=>{if(M.on||++n>40)return;if(buf&&curId)recupera();else setTimeout(va,500)};va();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&mio()&&playing&&ctx&&ctx.state!=="running")ctx.resume().catch(()=>{})})}
{const c0=window.gbCapas,s0=window.gbSuenan;window.gbCapas=async()=>{if(!M.rec)return c0();await carga();return[]};
 window.gbSuenan=(L,at)=>{if(!M.rec)return s0(L,at);const G0=M.on;M.on=true;M.sid=(song()||{}).id;M.bid=curId;last=at;suena();M.on=G0}}
{const n0=window.cabNueva;window.cabNueva=(id,b)=>{const R=M.rec;M.rec=null;n0(id,b);if(!R||!id)return;const s=song(),k=(s.takes||[]).find(q=>q.id===id);if(!k||k.off==null)return;const a=antes();if(!a.C.length)a.r=k.rate||1;const c={i:uid(),t:id,l:R.l,o:k.off,a:0,z:k.dur};a.C.push(c);encaja(a,c);M.sel=c.i;M.sc=null;M.v="t";V.tkt="m";M.key=s.id+"|"+curId;guarda()}}

const lienzo=(c,w,h)=>{const d=Math.min(3,window.devicePixelRatio||1,(window.LITE?8192:16384)/Math.max(w,h,1)),W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;const g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(d,0,0,d,0,0);return g};
const barra=(g,x,y,w,h)=>{const r=Math.min(w,h)/2;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};
function pintaClip(c){const w=c.clientWidth,h=c.clientHeight,o=OND.get(c.dataset.on);if(!w||!h)return;const g=lienzo(c,w,h);if(!o)return;const k=+c.dataset.k,a=+c.dataset.de,z=+c.dataset.ha,cl=c.dataset.cl&&(arr()||{C:[]}).C.find(q=>q.i===c.dataset.cl),fu=cl&&fund(cl),R=!c.dataset.h,n=R?h:w,a0=R&&h>30?26:9,bj=!R&&h<50,m=R?w/2:bj?h-12:h/2+4;g.fillStyle=LUZ[k];
 for(let i=a0;i<n-9;i+=4){const u=a+(z-a)*i/n,j=Math.floor(u*20),q=Math.max(1,Math.round((z-a)/n*80));let v=0;for(let e=j;e<j+q;e++)if(o[e]>v)v=o[e];if(fu)v=Math.min(1,v*fu.en(u+lat(cl)*0));const l=Math.max(1,v*(R?m-12:bj?8:h/2-22));g.globalAlpha=.42+.5*v;R?barra(g,m-l,i,l*2,2):barra(g,i,m-l,2,l*2)}g.globalAlpha=1}
const D57=["e11111111110e","40c040404040e","e11010204081f","1f02040201110e","2060a121f0202","1f101e0101110e","608101e11110e","1f010204080808","e11110e11110e","e11110f01020c"].map(h=>h.padStart(14,"0").match(/../g).map(q=>parseInt(q,16)));
const punto=(g,i,j,c,a)=>{g.fillStyle=c;g.globalAlpha=a;g.beginPath();g.arc(i*3+1.5,j*3+1.5,1.12,0,7);g.fill()},AMB="#ffb765",NV=Array(4+MXP).fill(0);
const letras=t=>{const G=window.LEDG;if(!G)return null;const L=[...t].map(c=>G[c]);return L.some(q=>!q)?null:{L,w:L.reduce((a,q)=>a+q.w+1,-1)}};
const LR=[0,0];
function cuenta(ya){const c=document.getElementById("mzn");if(!c)return;const w=c.clientWidth-(M.h?16:10),h=c.clientHeight-10,B=bi(),t=B?now():0,b=B?Math.floor(t/bar()+1e-6)+1:0,q=B?Math.floor((t/pul()+1e-6)%4):0,N=Math.floor(w/3),F=Math.floor(h/3),K=M.kv,cg=M.carga||!B?Math.max(.04,M.cp):0,Q=CN(),PX=Q.length>3?3:5,nv=Q.map(l=>Math.round(Math.min(1,NV[l]||0)*F)),lr=LR.map(v=>Math.round(v*40)),s=[b,q,nv,lr,w,cg,K&&K.t+K.f].join();if(w<1||c._s===s&&!ya)return;c._s=s;const g=lienzo(c,w,h),E=new Map(),on=(i,j,k,a)=>{if(i>=0&&i<N&&j>=0&&j<F)E.set(j*N+i,[k,a||1])};
 let L=nv.length,X=N-1-L*PX;if(X<19){L=0;X=N}const V=K&&(letras(K.t)||letras(K.t.split(" ")[0]));
 if(V){let P=V;if(P.w>N-2)P=letras(K.t.split(" ")[0])||P;if(P.w+2>X){L=0;X=N}let i0=1;for(const z of P.L){for(let j=0;j<7;j++)for(let i=0;i<z.w;i++)if(z.f[j]>>(z.w-1-i)&1)on(i0+i,1+j,K.c);i0+=z.w+1}
  const T=X-2,p=Math.round(K.f*(T-1)),d=Math.round(K.d*(T-1));for(let i=0;i<T;i++)on(1+i,F-2,K.c,i>=Math.min(p,d)&&i<=Math.max(p,d)?1:.24)}
 else{const S3=B?String(b).padStart(3," "):"   ";for(let d=0;d<3;d++)if(S3[d]!==" ")for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(D57[+S3[d]][j]>>(4-i)&1)on(1+d*6+i,1+j,AMB);
  if(cg){const T=X-2;for(let i=0;i<T;i++)on(1+i,F-2,AMB,i<cg*T?1:.24)}
  else{for(let k=0;k<4;k++)for(let i=0;i<4;i++)on(1+k*5+i,F-2,AMB,k===q?1:.26);
   const T=X-24;if(T>=9)for(let n=0;n<2;n++){const l=Math.round(LR[n]*T);for(let i=0;i<T;i++)on(22+i,2+n*3,i>T*.86?"#ff8a6a":"#ffc68a",i<l?1:.2)}}}
 if(L)nv.forEach((v,k)=>{for(let j=0;j<F;j++)for(let i=0;i<PX-1;i++)on(X+k*PX+i,F-1-j,LUZ[Q[k]],j<v?1:.2)});
 for(let j=0;j<F;j++)for(let i=0;i<N;i++){const e=E.get(j*N+i);punto(g,i,j,e?e[0]:"#ffd9a8",e?e[1]:.07)}g.globalAlpha=1;c.setAttribute("aria-label",cg?x("pr"):x("cu",b)+" · "+(q+1))}
function pintaBeat(){const C=[...document.querySelectorAll("#mzt .mzo")];if(!C.length||!buf)return;const H=M.h,N=Math.floor(y(buf.duration)/3),k=buf.duration+"|"+N,W=PB.get(buf);let v=W&&W.k===k&&W.v;
 if(!v){v=[];let p=0;const d=buf.getChannelData(0),n=d.length/N,q=Math.max(1,n/80|0);for(let i=0;i<N;i++){let m=0;for(let j=i*n|0,z=Math.min(d.length,(i+1)*n|0);j<z;j+=q){const u=Math.abs(d[j]);if(u>m)m=u}v.push(m);if(m>p)p=m}v=v.map(u=>Math.round(u/(p||1)*4));PB.set(buf,{k,v})}
 C.forEach((c,t)=>{const h=H?c.clientWidth:c.clientHeight,g=H?lienzo(c,h,ESP):lienzo(c,ESP,h),i0=t*TR/3,n=Math.floor(h/3);for(let i=0;i<n;i++){const l=v[i0+i];if(l==null)break;for(let k=-4;k<=4;k++)H?punto(g,i,10+k,"#ffc68a",Math.abs(k)<=l?.66:.07):punto(g,10+k,i,"#ffc68a",Math.abs(k)<=l?.66:.07)}g.globalAlpha=1})}
const orbe=k=>`<i class="mzx" data-o="${k}" aria-hidden="true"></i>`;

const seg=(a,L,c,al)=>`<div class="seg2" role="group" aria-label="${al}">${L.map(([v,l])=>`<button class="${v===c?"on":""}" aria-pressed="${v===c}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
const alto=()=>Math.ceil(Math.max(buf.duration,...vivos().map(c=>fin(c)))/bar()+.01)*Z();
const y=s=>s/bar()*Z(),raya=()=>Z()>=28?pul():bar(),pega=s=>M.sn>1?s:Math.round(s/raya())*raya(),izq=(c,a=arr())=>c.a<.01?c.o:ini(c,a),ps=(t,h)=>M.h?`left:${t.toFixed(1)}px;width:${h.toFixed(1)}px`:`top:${t.toFixed(1)}px;height:${h.toFixed(1)}px`,SC=()=>M.h?"scrollLeft":"scrollTop",CL=()=>M.h?"clientWidth":"clientHeight",SX=()=>M.h?"scrollTop":"scrollLeft",mide=()=>{const q=document.getElementById("mzt").getBoundingClientRect(),n=CN().length,j=ESP+(cabe()?TL:0);return M.h?{t:X=>(X.x-q.left)/Z()*bar(),l:X=>Math.floor((X.y-q.top-ESP)/((q.height-j)/n))}:{t:X=>(X.y-q.top)/Z()*bar(),l:X=>Math.floor((X.x-q.left-ESP)/((q.width-j)/n))}},pt=e=>({x:e.clientX,y:e.clientY});
const partes=()=>window.cabPartes?cabPartes(curId):[];
const A0={r:1,L:[[1,0,0],[.62,-.3,0],[.5,.55,0]],C:[]},NOF=new Set(),espera=()=>{const s=song();return !s||bi()||V.modal!=="takes"?"":(s.beats||[]).find(b=>b&&!NOF.has(b)&&S.lib.some(l=>l.id===b))||""};
window.mesaHay=()=>{const s=song();if(M.on&&V.modal==="takes"&&V.tkt==="m"&&s&&(s.id!==M.sid||curId!==M.bid))sale();return!!(bi()||espera())};
const vn=()=>{const a=arr();return a&&a.v&&a.v.n===1?1:0},AB=["A","B"];
window.mesaSeg=()=>{if(!mesaHay())return"";const s=seg("mzv",["t","e","s"].map(v=>[v,x(v)]),M.v,x("v"));return esPro()&&bi()?`<div class="mzsg">${s}<div class="seg2 mzab" role="group" aria-label="${x("vs")}">${AB.map((l,n)=>`<button class="${vn()===n?"on":""}" aria-pressed="${vn()===n}" data-a="mzver" data-v="${n}" aria-label="${x("vsn",l)}">${l}</button>`).join("")}</div></div>`:s};
const elL=a=>[0,1,2].map(l=>[3,4,5,6,7,8].map(i=>{const q=(a.L[l]||[])[i];return q==null?[0,0,0,0,.5,.5][i-3]:q})),igual=e=>{const a=arr()||A0,m=gMIX();return NES.every(k=>e.mx[k]==null||Math.abs((+m[k]||0)-(+e.mx[k]||0))<.011)&&JSON.stringify(elL(a))===JSON.stringify(e.L)};
window.mesaEst=()=>{if(!esPro()||!bi())return"";const E=S.est||[],e=E.find(q=>q.i===M.es)&&igual(E.find(q=>q.i===M.es))?E.find(q=>q.i===M.es):E.find(igual),v=!e&&E.find(q=>q.i===M.es);
 return `<h4>${x("em1")}</h4>${E.length?`<div class="mzel" role="group" aria-label="${x("em1")}">${E.map(q=>`<button class="pill${q===e?" on":""}" aria-pressed="${q===e}" data-a="mzep" data-v="${q.i}" dir="auto">${esc(q.n)}</button>`).join("")}</div>`:`<p class="mut hn">${x("em6")}</p>`}<div class="mzer">${e?`<input class="nm" id="mzen" maxlength="24" value="${esc(e.n)}" aria-label="${x("em5")}" data-e="${e.i}" autocomplete="off" dir="auto"><button class="ib" data-a="mzed" data-v="${e.i}" aria-label="${t("del")}: ${esc(e.n)}">${ic("trash")}</button>`:`<button class="pill" data-a="mzes"${E.length>=12?" disabled":""}>${ic("plus")}<span>${x("em3")}</span></button>${v?`<button class="pill" data-a="mzeu" data-v="${v.i}"><span dir="auto">${x("em4")} «${esc(v.n)}»</span></button>`:""}`}</div>`};
window.mesaFoto=()=>{const s=cz();return s&&bi()&&arr()&&vivos().length?{s:s.id,b:curId,J:foto(true)}:null};
window.mesaPone=J=>{if(!bi()||!esPro())return false;M.R=[];M.U.length>40&&M.U.shift();vuelve([J],M.U);const a=arr();if(vivos().length&&Math.abs(rate-a.r)>.001)setRate(a.r);return true};
window.mesaVer=()=>{if(!esPro()||!bi())return"";const n=vn();return `<section class="mzvr"><h4>${x("vs")}</h4><p class="mut hn">${x("vsd")}</p><div class="mzvh"><button class="pill" data-a="mzvc">${ic("copy")}<span dir="ltr">${AB[n]} → ${AB[1-n]}</span></button>${window.mesaHist?mesaHist():""}</div></section>`};
document.addEventListener("change",e=>{const i=e.target;if(i.id!=="mzen")return;const q=(S.est||[]).find(z=>z.i===i.dataset.e),v=i.value.trim().slice(0,24);if(!q)return;if(!v){i.value=q.n;return}q.n=v;save();const b=[...document.querySelectorAll('[data-a="mzep"]')].find(z=>z.dataset.v===q.i);if(b)b.textContent=v});
document.addEventListener("change",e=>{const i=e.target;if(i.id!=="mzpn")return;const l=+i.dataset.l,a=arr(),v=i.value.trim().slice(0,16);if(!a||!(a.P||[]).some(p=>p[0]===l))return;antes();a.P.find(p=>p[0]===l)[1]=v;guarda();const n=nm(l);i.value=n;document.querySelectorAll(`.mzl[data-v="${l}"] span`).forEach(s=>s.textContent=n)});
document.addEventListener("keydown",e=>{if((e.target.id==="mzen"||e.target.id==="mzpn")&&e.key==="Enter"){e.preventDefault();e.target.blur()}});
const aplicaEs=e=>{const a=arr(true);mxP(e.mx,NES);e.L.forEach((q,l)=>q.forEach((v,i)=>pc(a,l,i+3,v)));save();guarda();modal();niveles();tkCambia()};
window.mesaHoja=()=>{if(!mesaHay()||M.v==="s")return"";if(bi()){estrena();llave()}ajCh();return `<div class="mzh${M.h?" hz":""}" id="mzh" data-v="${M.v}">${M.v==="t"?tiempo():espacio()}${mandos()}</div>`};
function llave(){const s=song(),k=s.id+"|"+curId;if(M.key===k)return;const g=leeM(),q=g.s===s.id&&g.b===curId,o=!M.key;M.key=k;M.U=[];M.R=[];M.UO=null;M.es="";M.sel="";M.tray=null;M.hue=null;M.lp=q&&g.lp&&g.lp.b>g.lp.a?g.lp:null;M.sc=q&&g.sc!=null?g.sc:null;M.ch=q?g.ch|0:0;M.ex={ph:"",b:null};if(o){if(g.zm>=0&&g.zm<5)M.zm=g.zm|0;if(g.sn>=0&&g.sn<3)M.sn=g.sn>1?2:1;if(g.fo===0)M.fo=0}}
window.mesaTab=()=>{const s=song(),g=leeM();if(!s||g.s!==s.id||g.tab!=="m"||!mesaHaySin(s))return"g";if(/^[tes]$/.test(g.v))M.v=g.v;return"m"};
const mesaHaySin=s=>(s.beats||[]).some(enLib)&&(s.takes||[]).length>0;
const ajCh=()=>{const C=CN(),ok=l=>l===3||C.includes(l);if(!ok(M.ch))M.ch=0;if(M.solo!=null&&!ok(M.solo))M.solo=null;if(M.tray&&(M.tray.ch!=null&&!ok(M.tray.ch)||M.tray.l!=null&&!ok(M.tray.l)))M.tray=null};
const nl=l=>l===3?x("be"):nm(l);
function tiempo(){const a=arr()||A0,Q=CN(),n=Q.length,mm=cabe(),tl=mm?TL:0,mn=M.h?LNH:LNV,x2=ESP+n*mn+tl,C=vivos(a),B=bi(),H=M.h;
 const ms=l=>H?`<button class="mzms" data-a="mzm" data-v="${l}" aria-pressed="${!!cn(a,l).m}" aria-label="${x("si",nl(l))}">M</button><button class="mzms so" data-a="mzs1" data-v="${l}" aria-pressed="${M.solo===l}" aria-label="${x("so")}: ${nl(l)}">S</button>`:"",
  ca=l=>`<div class="mzl0${callado(a,l)?" off":""}"><button class="mzl" data-a="mzcab" data-v="${l}" aria-haspopup="true" aria-label="${nl(l)}: ${x("aj")}">${orbe(l)}<span>${nl(l)}</span></button>${ms(l)}</div>`;
 const cab=ca(3)+Q.map(ca).join("")+(mm?`<button class="mzad" data-a="mzad" aria-label="${x("pm")}">${ic("plus")}<span>${x("pt")}</span></button>`:""),z=Z(),pa=z>=68?1:z>=36?2:4;
 const mas=!B?"":Q.map((l,px)=>{const u=C.filter(c=>c.l===l),f=u.length?Math.max(...u.map(c=>fin(c,a))):0;let t=M.hue&&M.hue.l===l?M.hue.t:Math.ceil(f/bar()-.02)*bar();if(t>=buf.duration-1)return"";const e=u.map(c=>ini(c,a)).filter(q=>q>t+.01),h=Math.min(48,e.length?y(Math.min(...e)-t)-2:48);if(h<26)return"";return `<button class="mzm" style="--l:${px};${ps(y(t),h)}" data-a="mzmas" data-v="${l}|${t.toFixed(3)}" aria-label="${x("mas")}: ${nm(l)}, ${x("cu",Math.floor(t/bar()+.01)+1)}">${ic("plus")}</button>`}).join("");
 return `<div class="mzc${n>3?" den":""}" id="mzcb" style="--n:${n};--tl:${tl}px;--mn:${mn}px">${cab}</div><div class="mzes">${!B?`<div class="mzs"></div>`:`<div class="mzs${n>3?" x2":""}" id="mzs" dir="ltr" style="--n:${n};--tl:${tl}px"><div class="mzt${z>=68?" pu":""}" id="mzt" style="${H?"width":"height"}:${alto()}px;${H?"min-height":"min-width"}:${n>3?x2+"px":0};--z:${z}px" dir="ltr">${Array.from({length:Math.ceil(y(buf.duration)/TR)},(_,i)=>`<canvas class="mzo" style="${H?"left":"top"}:${i*TR}px;${H?"width":"height"}:${Math.min(TR,y(buf.duration)-i*TR).toFixed(1)}px" aria-hidden="true"></canvas>`).join("")}
 ${Array.from({length:Math.ceil(alto()/z/pa)},(_,i)=>`<i class="mzk" style="${H?"left":"top"}:${i*pa*z}px">${i*pa+1}</i>`).join("")}${partes().map(p=>`<b class="mzp" style="${H?"left":"top"}:${y(p.t).toFixed(1)}px" dir="auto">${esc(p.s)}</b>`).join("")}
 ${mas}${C.map(c=>bloque(c,a)).join("")}${lazo()}<div class="mzj" id="mzj" aria-hidden="true"></div></div></div>`}</div>`}
const lazo=()=>M.lp&&M.lp.on?`<div class="mzlp" id="mzlp" style="${ps(y(M.lp.a),y(M.lp.b-M.lp.a))}"><i data-p="a"></i><i data-p="b"></i></div>`:"";
const FXI=['<circle cx="12" cy="12" r="7.6"/><path d="M6.7 17.3L17.3 6.7"/>','<path d="M7.6 4.2l2.2 4.3-2 1.7c1 2.6 3.2 4.9 5.9 6l1.8-2 4.3 2.2c-.2 2.3-1.7 3.8-3.8 3.6C9.6 19.3 4.8 14.3 4 8c-.2-2.1 1.3-3.6 3.6-3.8z"/>','<path d="M4 10v4.2l3 .3 9.5 4.3V5.400L7 9.700z"/><path d="M8.3 14.9l1 4.3h2.3l-.7-3.200M19 9.3c1.200 1.500 1.200 4 0 5.500"/>'],IM=['<path d="M5 4v8a7 7 0 0 0 14 0V4h-4.500v8a2.500 2.500 0 0 1-5 0V4zM5 8h4.500M14.500 8H19"/>','<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.500h5"/>','<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5M8 10.500h5M10.500 8v5"/>','<path d="M6 5v14M19 5.500v13L9 12z"/>','<path d="M5 8h9M18 8h1M5 16h1M10 16h9"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>','<path d="M12 4v16M3.500 12H8M5.800 9.700L8.100 12l-2.300 2.300M20.500 12H16M18.200 9.700L15.900 12l2.300 2.300"/>','<path d="M12 3.500v17M3.500 12h17M9.500 6L12 3.500 14.500 6M9.500 18l2.500 2.500 2.500-2.500M6 9.500L3.500 12 6 14.500M18 9.500l2.500 2.500-2.500 2.500"/>'],imi=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IM[n]}</svg>`,fxi=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${FXI[n]}</svg>`;
const tit=(t,o)=>`<div class="mzyt"><span>${o==null?"":orbe(o)}<b dir="auto">${t}</b></span><button class="ib sm" data-a="mzno" aria-label="×">${ic("x")}</button></div>`,tk=(a,v,on,i,s,ro)=>`<button class="mztk${on?" on":""}"${ro?` role="radio" aria-checked="${on}"`:` aria-pressed="${on}"`} data-a="${a}"${v==null?"":` data-v="${v}"`}>${a==="mzir"?"":"<i></i>"}${i||""}<span>${s}</span></button>`;
const EFN=c=>esPro()?[0,1,2]:efe(c)?[0,efe(c)]:[];
const efectos=c=>`<div class="mzy aj">${tit(esc(toma(c).name),c.l)}<div class="mzch" style="--c:${LUZ[c.l]}"><div class="mztl q${EFN(c).length+1}" role="group" aria-label="${x("ef")}">${EFN(c).map(n=>tk("mzfx",n,efe(c)===n,"",n?vxN(n):x("nat"),1)).join("")}${tk("mzbm",null,!!c.m,"",x("mu"))}</div><div class="mzks q3">${[8,9,10].map(mando).join("")}</div></div></div>`;
const canalB=l=>{const a=arr()||A0;return `<div class="mzy aj">${l>3?`<div class="mzyt mzpt"><span>${orbe(l)}<input class="nm" id="mzpn" maxlength="16" data-l="${l}" value="${nm(l)}" aria-label="${x("pn")}" autocomplete="off" dir="auto"></span><button class="ib sm" data-a="mzpq" data-v="${l}" aria-label="${x("pq")}: ${nm(l)}">${ic("trash")}</button><button class="ib sm" data-a="mzno" aria-label="×">${ic("x")}</button></div>`:tit(nl(l),l)}<div class="mzch" style="--c:${LUZ[l]||"#ffb35a"}"><div class="mztl q3">${tk("mzmu",null,!!cn(a,l).m,"",x("mu"))}${tk("mzso",null,M.solo===l,"",x("so"))}${tk("mzir",null,false,imi(4),x("ms"))}</div><div class="mzks">${[0,1,3,7].map(mando).join("")}</div></div></div>`};
const donde=t=>{const p=Math.round(t/pul()*1000)/1000,n=Math.floor(p+.02);return Math.floor(n/4)+1+"."+(((n%4)+4)%4+1)},resto=t=>Math.round((t-Math.round(t/pul())*pul())*1000);
const sitioT=c=>{const v=izq(c),m=resto(v),q=Math.abs(m)<3?0:m;return `<b dir="ltr">${donde(Math.round(v/pul())*pul())}</b><small dir="ltr">${q?(q>0?"+":"−")+Math.abs(q)+" ms":"="}</small>`};
const mover=c=>{const b=(v,i,n)=>lente(i,"mzan",x(v<0?"af":"dp")+": "+n,{v,s:n});return `<div class="mzy aj mzmv">${tit(esc(toma(c).name),c.l)}<div class="mzch" style="--c:${LUZ[c.l]}"><div class="mzps" dir="ltr">${b(-2,"a2",x("i1"))}${b(-1,"a1","10 ms")}<div class="mzpo" id="mzpo" role="status">${sitioT(c)}</div>${b(1,"d1","10 ms")}${b(2,"d2",x("i1"))}</div><div class="mztl q2"><button class="lnl" data-a="mzvl"><span>${x("vl")}</span></button><button class="lnl" data-a="mzsu"><span>${x("su")}</span></button></div></div></div>`};
const propB=k=>{const q=PRO.get(k.id+"|"+curId);return q?`${x("cu",Math.floor(q.t/bar()+.02)+1)}`:""};
const gestos=()=>`<div class="mzy aj mzge">${tit(x("gs"))}<dl class="mzgl">${[1,2,3,4,5,6].map(n=>`<div><dt>${x("q"+n)}</dt><dd>${x("w"+n)}</dd></div>`).join("")}</dl></div>`;
const bandeja=()=>M.tray&&M.tray.ge?gestos():M.tray&&M.tray.ma?grupos():M.tray&&M.tray.ch!=null?canalB(M.tray.ch):M.tray&&M.tray.ef?(eleg()?efectos(eleg()):""):M.tray&&M.tray.mv?(eleg()?mover(eleg()):""):M.tray&&bi()?`<div class="mzy"><div class="mzyt"><span class="mzco">${CN().length>1?CN().map(l=>`<button data-a="mzca" data-v="${l}" aria-pressed="${M.tray.l===l}" aria-label="${nm(l)}">${orbe(l)}</button>`).join(""):""}<span><b dir="auto">${nm(M.tray.l)}</b><em>${M.tray.au?x("pp"):x("cu",Math.floor(M.tray.t/bar()+.01)+1)}</em></span></span><button class="ib sm" data-a="mzno" aria-label="×">${ic("x")}</button></div><div class="mzyl"><button class="mzg" data-a="mzrec">${ic("mic")}<span>${x("gr")}</span></button>${((song()||{}).takes||[]).map(k=>`<div class="mzd"><div role="button" tabindex="0" class="mzr" data-k="${M.tray.l}" data-a="mzpon" data-id="${k.id}" aria-label="${x("mas")}: ${esc(k.name)}"><canvas data-on="${k.id}" data-k="${M.tray.l}" data-de="0" data-ha="${k.dur}" data-h="1"></canvas><b dir="auto">${esc(k.name)}</b><small data-pr="${k.id}">${M.tray.au&&propB(k)||fmt(k.dur)}</small></div><button class="ib sm" data-a="mzoye" data-id="${k.id}" aria-label="${x("oy")}: ${esc(k.name)}">${ic(TK.pid===k.id&&TK.au&&!TK.au.paused?"pause":"play")}</button></div>`).join("")}</div></div>`:"";
const bloque=(c,a)=>{const k=toma(c),t=y(izq(c,a)),h=Math.max(18,y(fin(c,a))-t),s=c.i===M.sel;return `<div role="button" tabindex="0" class="mzb${s?" on":""}${callado(a,c.l)||c.m?" off":""}" style="--l:${CN().indexOf(c.l)};--c:${LUZ[c.l]};${ps(t,h)}" data-a="mzsel" data-id="${c.i}" data-k="${c.l}" aria-pressed="${s}" aria-label="${esc(k.name)}, ${nm(c.l)}, ${x("cu",Math.max(1,Math.floor(ini(c,a)/bar()+.01)+1))}"><canvas data-on="${c.t}" data-k="${c.l}" data-de="${c.a<.01?Math.max(0,lat(c)):c.a}" data-ha="${c.z}" data-cl="${c.i}"${M.h?' data-h="1"':""}></canvas>${h>30?`<b dir="auto">${esc(k.name)}</b>${efe(c)?`<em>${fxi(efe(c))}</em>`:""}`:""}${s&&h>44?'<i class="mzu" data-t="a"></i><i class="mzu z" data-t="z"></i>':""}</div>`};
window.mesaPie=()=>mesaHay()&&M.v==="s"?`<div class="mzh pie${M.h?" hz":""}" id="mzh" data-v="s">${fila()}</div>`:"";
window.mesaGr=()=>V.modal==="takes"&&V.tkt==="m"&&bi()?`<canvas class="mzgr2" id="mzgr2" aria-hidden="true"></canvas>`:"";
const pinGr=(t,ya)=>{const c=document.getElementById("mzgr2");if(!c||!bi())return;const a=arr();let v=0;if(a&&playing&&!M.cru&&MIX().cm)for(const q of oibles(a)){if(callado(a,q.l))continue;const B=M.B.get(clave(toma(q))),g=B&&window.vozGr&&vozGr(B.b),u=(t-q.o)/a.r+lat(q);if(g&&u>=q.a&&u<q.z)v=Math.max(v,g[Math.floor(u/.02)]||0)}M.gv=Math.max(v,(M.gv||0)*.9);const w=c.clientWidth-16,h=c.clientHeight-10;if(w<1)return;const N=Math.floor(w/3),F=Math.floor(h/3),n=Math.round(Math.min(1,M.gv/12)*N),s=n+"|"+N;if(c._s===s&&!ya)return;c._s=s;const g=lienzo(c,w,h);for(let i=0;i<N;i++)for(let j=0;j<F;j++)punto(g,i,j,i>N*.66?"#ff8a6a":AMB,i<n?1:.16);g.globalAlpha=1};
window.mesaComp=()=>seg("mzcmp",[[0,x("c0")],[1,x("c1")]],M.cru?1:0,x("cm"));
const abre=p=>+(Math.sign(p)*Math.abs(p)**.55).toFixed(3),cierra=X=>Math.sign(X)*Math.abs(X)**(1/.55);
const xy=(a,l)=>{if(l===3)return[0,1-MIX().bal];const c=cn(a,l);return[abre(c.p),Math.min(1,c.v/1.2)]};
function espacio(){const a=arr()||A0,o=l=>{const[X,Y]=xy(a,l),c=cn(a,l),q=l===3?x("be"):nm(l);return `<div class="mzor${callado(a,l)?" off":""}${M.ch===l?" sel":""}" role="slider" tabindex="0" data-l="${l}" aria-label="${q}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Y*100)}" style="--x:${X};--y:${Y};--w:${l===3?c.w/2:c.w};--c:${LUZ[l]||"#ffb35a"}"><i></i><u></u>${orbe(l)}<b>${q}</b></div>`};
 return `<div class="mze" id="mze" dir="ltr"><em>L</em><em>R</em>${[3,...CN()].map(o).join("")}</div>`}
const pc1=v=>Math.round(v*100)+" %",db=v=>v<=.011?"-∞ dB":(q=>(q>=.05?"+":"")+(Math.abs(q)<.05?0:q).toFixed(1)+" dB")(20*Math.log10(v)),eqt=v=>(v>0?"+":"")+v.toFixed(1)+" dB";
const KN=[["k0",0,0,1.2,1],["k1",1,-1,1,0],["k2",3,0,1,0],["k7",7,0,1,.5],["k4",4,-9,9,0],["k5",5,-9,9,0],["k6",6,-9,9,0],["k8",8,0,1,.5],["k0",0,0,1.5,1],["k9",0,0,8,0],["k10",0,0,8,0]];
const mxF=()=>{const c=eleg();return c?Math.max(.1,Math.min(8,Math.floor((c.z-c.a)*5)/10)):8};
const kD=(k,l)=>k>7?KN[k][4]:k===0?(l===3?.5:[1,.62,.5][l]||.6):k===2&&l===3?1:KN[k][4],kR=(k,l)=>k>8?[0,mxF()]:k===8?[0,1.5]:l===3&&k===0?[0,1]:l===3&&k===2?[0,2]:[KN[k][2],KN[k][3]],kM=(k,l)=>k>7?0:k===1||k>3&&k<7?0:k===2&&l===3?1:kR(k,l)[0];
const kNo=(k,l)=>k<8&&l===3&&(k===1||k===3||k===7);
const kV=(k,l)=>{if(k>7){const c=eleg()||{};return k===8?(c.g==null?1:c.g):k===9?Math.min(mxF(),c.fi||0):Math.min(mxF(),c.fo||0)}const a=arr()||A0,c=cn(a,l),m=gMIX();return k===0?(l===3?1-m.bal:c.v):k===1?c.p:k===2?c.w:k===3?(m.rv?c.s:0):k===7?(m.ec?c.e:0):[c.g,c.c,c.a][k-4]};
const kT=(k,l,v)=>{if(k===8)return db(v);if(k>8)return v.toFixed(1)+" s";if(k===0){if(l!==3)return db(v);const q=1-v;return db((q>.5?(1-q)*2:1)/(q<.5?Math.max(.001,q*2):1+(q-.5)*2))}return k===1?(Math.abs(v)<.005?"C":(v<0?"L ":"R ")+Math.round(Math.abs(v)*100)):k>3&&k<7?eqt(v):pc1(v)};
const mando=k=>`<div class="mzk1" role="slider" tabindex="0" data-n="${k}" aria-label="${x(KN[k][0])}"><span class="mzkb"><svg viewBox="0 0 100 100" aria-hidden="true"><path pathLength="270" d="M19.24 80.76A43.5 43.5 0 1 1 80.76 80.76"/><path pathLength="270" d="M19.24 80.76A43.5 43.5 0 1 1 80.76 80.76"/></svg></span><b>${x(KN[k][0])}</b></div>`;
const tecla=(a,k,i,v)=>`<button class="mztk" data-a="${a}"${v?` data-v="${v}"`:""}>${i?ic(i):"<i></i>"}<span>${x(k)}</span></button>`;
const tira=()=>`<div class="mzch${M.b2?" b2":""}" id="mzch"><div class="mztl"><button class="mztk mzcn" data-a="mzch"><i class="mzx" id="mzcx"></i><span id="mzcn"></span></button>${tecla("mzmu","mu")}${tecla("mzso","so")}${tecla("mzmo","mo")}${tecla("mzcol","cl","mzcol")}</div><div class="mzks">${[0,1,2,3,4,5,6,7].map(mando).join("")}<button class="mztk mzbk" data-a="mzbk" aria-label="${x("ms")}">${ic("next")}</button></div></div>`;
function pinK(e){const k=+e.dataset.n,l=M.ch,no=kNo(k,l),[z0,z1]=kR(k,l),v=no?kD(k,l)||0:kV(k,l),f=(v-z0)/(z1-z0),m=(kM(k,l)-z0)/(z1-z0),i=Math.round(f*47),b=e.firstChild,A=Math.min(f,m)*270,Z=Math.max(f,m)*270;b.style.backgroundPosition=`${(i%8)/7*100}% ${(i>>3)/5*100}%`;const d=no||Z-A<1;for(const q of b.querySelectorAll("path")){q.style.opacity=d?0:"";q.style.strokeDasharray=`${(Z-A).toFixed(1)} 300`;q.style.strokeDashoffset=(-A).toFixed(1)}
 e.classList.toggle("no",no);e.setAttribute("aria-disabled",no);e.tabIndex=no?-1:0;e.setAttribute("aria-valuemin",z0);e.setAttribute("aria-valuemax",z1);e.setAttribute("aria-valuenow",+v.toFixed(2));e.setAttribute("aria-valuetext",no?"–":kT(k,l,v))}
const pinC=()=>{const a=arr()||A0;document.querySelectorAll("#mzh .mzl0").forEach((e,i)=>{const l=i?CN()[i-1]:3;e.classList.toggle("off",callado(a,l));const[m,s]=e.querySelectorAll(".mzms");if(m){m.setAttribute("aria-pressed",!!cn(a,l).m);s.setAttribute("aria-pressed",M.solo===l)}});const C=vivos(a);document.querySelectorAll("#mzt .mzb").forEach(b=>{const c=C.find(q=>q.i===b.dataset.id);if(c)b.classList.toggle("off",callado(a,c.l)||!!c.m)})};
function pinE(){const a=arr()||A0,h=document.getElementById("mzch");document.querySelectorAll("#mzh .mzk1").forEach(pinK);{const t=document.querySelector(".mzy.aj");if(t&&M.tray&&M.tray.ch!=null)for(const[q,v]of[["mzmu",cn(a,M.ch).m],["mzso",M.solo===M.ch]]){const b=t.querySelector(`[data-a="${q}"]`);b.classList.toggle("on",!!v);b.setAttribute("aria-pressed",!!v)}}pinC();if(!h)return;h.style.setProperty("--c",LUZ[M.ch]||"#ffb35a");document.getElementById("mzcn").textContent=M.ch===3?x("be"):nm(M.ch);document.getElementById("mzcx").dataset.o=M.ch;h.querySelector(".mzcn").setAttribute("aria-label",(M.ch===3?x("be"):nm(M.ch))+". "+x("cs"));
 for(const[q,v]of[["mzmu",cn(a,M.ch).m],["mzso",M.solo===M.ch],["mzmo",M.mono]]){const b=h.querySelector(`[data-a="${q}"]`);b.classList.toggle("on",!!v);b.setAttribute("aria-pressed",!!v)}
 document.querySelectorAll(".mzor").forEach(o=>{const l=+o.dataset.l,[X,Y]=xy(a,l),c=cn(a,l);o.style.setProperty("--x",X);o.style.setProperty("--y",Y);o.style.setProperty("--w",l===3?c.w/2:c.w);o.setAttribute("aria-valuenow",Math.round(Y*100));o.classList.toggle("off",callado(a,l));o.classList.toggle("sel",l===M.ch)})}
const dice=(k,l,v)=>{const[z0,z1]=kR(k,l);clearTimeout(M.tk);M.kv={t:kT(k,l,v),f:(v-z0)/(z1-z0),d:(kM(k,l)-z0)/(z1-z0),c:LUZ[l]||AMB};cuenta(1)},callaV=()=>{clearTimeout(M.tk);M.tk=setTimeout(()=>{M.kv=null;cuenta(1)},900)};
function ponK(k,l,v){if(k>7){const c=eleg();if(!c)return;const[q0,q1]=kR(k,l);v=Math.max(q0,Math.min(q1,v));if(k===8){if(Math.abs(v-1)<.005)delete c.g;else c.g=+v.toFixed(3)}else{const n=k===9?"fi":"fo";if(v<.05)delete c[n];else c[n]=+v.toFixed(1)}dice(k,c.l,kV(k,l));pinE();const e=document.querySelector(`#mzt .mzb[data-id="${c.i}"] canvas`);if(e)pintaClip(e);clearTimeout(M.kt);M.kt=setTimeout(re,140);return}const a=arr(true),[z0,z1]=kR(k,l),m=gMIX();v=Math.max(z0,Math.min(z1,v));if(k===0&&l===3)m.bal=+(1-v).toFixed(3);else if(k===3||k===7){const G=k===3?"rv":"ec",i=KN[k][1];if(!m[G]&&v>.01){for(const q of CN())pc(a,q,i,0);m[G]=1;pc(a,l,i,+v.toFixed(2));window.tkCambia()}else if(m[G])pc(a,l,i,+v.toFixed(2))}else pc(a,l,KN[k][1],k>3?Math.round(v*2)/2:+v.toFixed(3));niveles();dice(k,l,kV(k,l));pinE()}
function giraK(e){const o=e.target.closest(".mzk1");if(!o||e.button||!bi())return;e.preventDefault();const k=+o.dataset.n,l=M.ch;if(kNo(k,l))return;const[z0,z1]=kR(k,l),R=z1-z0,D=kD(k,l),v0=kV(k,l),id=e.pointerId,J=foto(),im=[D,kM(k,l)];let tq=e.timeStamp,vq=.4,y=e.clientY,X=e.clientX,ac=v0,mv=false,ult=v0;try{o.setPointerCapture(id)}catch(q){}o.classList.add("mv");o.focus({preventScroll:true});dice(k,l,v0);
 const mo=q=>{if(q.pointerId!==id)return;const d=(y-q.clientY)+(q.clientX-X);y=q.clientY;X=q.clientX;if(!mv&&Math.abs(d)<1)return;mv=true;vq+=(Math.min(3,Math.abs(d)/Math.max(4,q.timeStamp-tq))-vq)*.4;tq=q.timeStamp;const fq=vq<.07?.3:vq<.2?.3+(vq-.07)*5.4:1;ac=Math.max(z0,Math.min(z1,ac+d/170*R*fq));let v=ac;for(const p of im)if(Math.abs(v-p)<R*.022)v=p;if(v===ult)return;if(im.includes(v)||v===z0||v===z1)hap("paso");ult=v;ponK(k,l,v)},
 up=q=>{if(q.pointerId!==id)return;["pointermove","pointerup","pointercancel"].forEach(n=>o.removeEventListener(n,n==="pointermove"?mo:up));o.classList.remove("mv");callaV();const t=performance.now();if(!mv){if(M.dt&&M.dt[0]===o&&t-M.dt[1]<340){M.dt=null;apila(J);hap("paso");ponK(k,l,D);callaV();save();guarda();exp()}else M.dt=[o,t];return}apila(J);save();guarda();exp()};
 o.addEventListener("pointermove",mo);o.addEventListener("pointerup",up);o.addEventListener("pointercancel",up)}
function teclaK(e){const o=e.target.closest(".mzk1"),d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5}[e.key];if(!o||!bi()||!d&&e.key!=="Home")return;const k=+o.dataset.n,l=M.ch;if(kNo(k,l))return;e.preventDefault();const[z0,z1]=kR(k,l);apila(foto());ponK(k,l,d?kV(k,l)+d*(k>3&&k<7?.5:(z1-z0)/40):kD(k,l));callaV();save();guarda();exp()}
const hzL=()=>M.h&&HZ();
const LK="an,co,mv,aj,im,ma,re,qu,bu,sg,z0,z1,un,rh,pl,pa,pr,a2,a1,d1,d2".split(","),lxy=k=>{const n=LK.indexOf(k);return `--lx:${(n%7*100/6).toFixed(3)}%;--ly:${Math.floor(n/7)*40}%;--lz:${Math.floor(n/7)*40+20}%`},lente=(k,a,n,o={})=>`<button class="lnt${o.on?" on":""}${o.no?" of":""}" data-a="${o.no?"mzeli":a}"${o.v==null?"":` data-v="${o.v}"`}${o.id?` id="${o.id}"`:""} aria-label="${n}"${o.p==null?"":` aria-pressed="${!!o.p}"`}${o.d?" disabled":""}><i style="${lxy(k)}"></i>${o.s===0?"":`<span>${o.s||n}</span>`}</button>`;
const botones=()=>{const c=!eleg(),B=!bi(),T=M.tray||{};return `<div class="lnf">${lente("an","mzmet",x("an"),{d:B})}${lente("co","mzcor",x("co"),{no:c})}${lente("mv","mzmv",x("mv"),{no:c,on:T.mv})}${lente("aj","mzef",x("aj"),{no:c,on:T.ef})}${lente("im","mzim",x("im"),{on:M.sn<2,p:M.sn<2,d:B})}${lente("ma","mzmas2",x("ma"),{on:M.lp&&M.lp.on})}</div>`};
const grupos=()=>{const c=!eleg(),B=!bi(),l=!!(M.lp&&M.lp.on),g=(t,h)=>`<div role="group" aria-label="${x(t)}"><b>${x(t)}</b><div>${h}</div></div>`;return `<div class="mzy aj mzgr"><div class="mzyt"><span><b>${x("ma")}</b></span><button class="lnl mzgb" data-a="mzges">${x("gs")}</button><button class="ib sm" data-a="mzno" aria-label="×">${ic("x")}</button></div><div class="lngr">${g("g1",lente("re","mzrep",x("re"),{no:c})+lente("qu","mzqui",x("qu"),{no:c}))}${g("g2",lente("bu","mzbu",x("bu"),{on:l,p:l,d:B})+lente("sg","mzsg",x("sg"),{on:M.fo,p:M.fo,d:B}))}${g("g3",lente("z0","mzz",x("z0"),{v:-1,d:!M.zm,s:x("lj")})+lente("z1","mzz",x("z1"),{v:1,d:M.zm>=ZO.length-1,s:x("cc")}))}</div></div>`};
function mandos(){const t=M.v==="t",L=hzL();return `<div class="mzf">${t?bandeja()+(L?"":botones()):tira()}${fila(L&&t?botones():"")}</div>`}
const trans=()=>hzL()?`<div class="mztr">${lente("pr","mzini",x("in"),{s:0})}${lente(playing?"pa":"pl","play",x("pl"),{s:0,id:"mzpp"})}</div>`:"";
function fila(q=""){const a=arr()||A0,E=M.ex.ph;return `<div class="mzw">${trans()}<div class="mzud">${lente("un","mzund",x("de"),{s:0,d:!M.U.length})}${lente("rh","mzred",x("rh"),{s:0,d:!M.R.length})}</div>${q}<canvas id="mzn" class="mzn" role="img"></canvas><button class="mzq2 lnl" data-a="mzexp" id="mzx2" aria-label="${x(E==="ok"?"el":E==="mix"?"em":"ex")}"${vivos(a).length&&E!=="mix"?"":" disabled"}>${ic(E==="ok"?"share":"wave")}<span>${x(E==="ok"?"el":E==="mix"?"em":"ex")}</span></button><span class="vh" id="mzst" role="status">${M.carga?x("pr"):""}</span></div>`}
const estado=()=>{const e=document.getElementById("mzst");if(e)e.textContent=M.carga?x("pr"):"";if(!M.carga)M.cp=0;cuenta(1)};
const quieto=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const asoma=s=>{const c=eleg(),q=M.ver;M.ver=0;if(!q)return;const t=M.tray&&M.tray.t!=null?y(M.tray.t):c?y(ini(c)):null,h=s[CL()],k=SC();if(t==null||t>=s[k]+8&&t+48<=s[k]+h)return;M.toca=performance.now();const z=Math.max(0,t-Math.max(16,(h-60)/3));quieto()?s[k]=z:s.scrollTo({[M.h?"left":"top"]:z,behavior:"smooth"})};
const clase=()=>{const B=document.body.classList,q=hzL()&&V.modal==="takes"&&V.tkt==="m"&&!!document.getElementById("mzh")&&!TK.rec&&!TK.cd;if(B.contains("mzhz")!==q){B.toggle("mzhz",q);try{fit()}catch(e){}}};
window.mesaViva=m=>{clase();if(!visto()){if(M.vi)fuera();return}
 {const b=espera();if(b){cuenta(1);if(M.e!==b){M.e=b;Promise.resolve(loadTrack(b,true,false)).catch(()=>{}).then(()=>{M.e="";if(!bi())NOF.add(b);if(visto()&&!TK.rec&&!TK.cd)modal()})}return}}entra();if(!M.vi){M.vi=true;M.tab="m";ponLp();memo()}const s=document.getElementById("mzs");m.querySelectorAll("canvas[data-on]").forEach(pintaClip);pintaBeat();cuenta(1);pinGr(0,1);
 if(s){const k=SC();M.aut=1;M.pin=AHORA();if(M.sc!=null){s[k]=y(M.sc);asoma(s)}else{const C=vivos(),e=eleg(),t=e?ini(e):C.length?Math.min(...C.map(c=>ini(c))):now();s[k]=Math.max(0,y(t)-(e?90:40))}const H0=document.getElementById("mzcb"),kx=SX(),cx=()=>{if(H0)H0[kx]=s[kx]};if(M.sx)s[kx]=M.sx;cx();s.addEventListener("scroll",()=>{if(M.aut||AHORA()-M.pin<90)M.aut=0;else M.sm=AHORA();M.sc=s[k]/Z()*bar();if(M.sx!==s[kx]){M.sx=s[kx];cx()}},{passive:true});["pointerdown","wheel"].forEach(e=>s.addEventListener(e,()=>{M.toca=performance.now()},{passive:true}));pellizca(s)}
 const e=document.getElementById("mze");if(e){e.addEventListener("pointerdown",mueveOrbe);e.addEventListener("keydown",teclaOrbe)}{const h=document.getElementById("mzh");h.addEventListener("pointerdown",giraK);h.addEventListener("pointerdown",sola);h.addEventListener("keydown",teclaK);pinE()}const t=document.getElementById("mzt");if(t){t.addEventListener("pointerdown",mueveLazo);t.addEventListener("pointerdown",mueveBloque);t.addEventListener("click",doble,true);t.addEventListener("click",hueco)}
 m.querySelectorAll('.mzh [role="button"]').forEach(b=>b.addEventListener("keydown",e=>{if(e.target===b&&e.key==="Enter"||e.target===b&&e.key===" "){e.preventDefault();b.click()}}));
 posa();ondas();carga().then(ok=>{if(vivos().some(c=>M.B.has(clave(toma(c))))&&!M.S.length)re()})};
{const m0=modal;modal=function(){const r=m0.apply(this,arguments);if(M.vi&&!visto())fuera();clase();return r}}
HQ.addEventListener("change",()=>{M.h=HQ.matches;if(visto()&&!TK.rec&&!TK.cd)modal()});HZQ.addEventListener("change",()=>{if(visto()&&!TK.rec&&!TK.cd)modal();clase()});
function zum(d,ce){const n=Math.max(0,Math.min(ZO.length-1,M.zm+d));if(n===M.zm)return;const s=document.getElementById("mzs"),h=s?s[CL()]:0,k=SC();let c=ce;if(c==null){const p=y(now())-(s?s[k]:0);c=p>0&&p<h?p:h/2}const t=s?(s[k]+c)/Z()*bar():0;M.zm=n;M.sc=Math.max(0,t-c/Z()*bar());M.toca=performance.now();hap("paso");memo();modal()}
function pellizca(s){let d0=0,D2=null;const P2=e=>[0,1].map(i=>[e.touches[i].clientX,e.touches[i].clientY]);const D=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 s.addEventListener("touchstart",e=>{const n=e.touches.length;d0=n===2?D(e):0;D2=n===2&&!M.dr?{t:performance.now(),p:P2(e)}:null;if(n>1)M.d2=true},{passive:true});
 const z=e=>{const n=e.touches.length;if(D2&&e.type==="touchend"&&n<2){const ok=performance.now()-D2.t<300;D2=null;if(ok){M.nc=performance.now()+420;if(M.U.length){A.mzund();hap("firme");msgAct(x("dh"),x("rh"),()=>A.mzred())}}}if(!n)M.d2=false};["touchend","touchcancel"].forEach(k=>s.addEventListener(k,z,{passive:true}));s.addEventListener("touchmove",e=>{if(D2&&e.touches.length===2&&P2(e).some((q,i)=>Math.hypot(q[0]-D2.p[i][0],q[1]-D2.p[i][1])>11))D2=null;if(M.dr&&e.touches.length===1){if(e.cancelable)e.preventDefault();return}if(e.touches.length!==2||!d0)return;e.preventDefault();const k=D(e)/d0;if(k>1.45||k<.69){const q=s.getBoundingClientRect();d0=0;zum(k>1?1:-1,M.h?(e.touches[0].clientX+e.touches[1].clientX)/2-q.left:(e.touches[0].clientY+e.touches[1].clientY)/2-q.top)}},{passive:false})}
const posa=()=>{const j=document.getElementById("mzj");if(j)j.style.transform=`translate${M.h?"X":"Y"}(${y(now()).toFixed(1)}px)`};
const BY=new Uint8Array(256),BL=new Uint8Array(512);
function reloj(){cancelAnimationFrame(M.raf);clearTimeout(M.to);let n=0;const f=()=>{M.raf=0;if(!M.on)return;if(!visto()){if(M.vi)fuera();if(!M.on)return;if(!vivos().length){sale();return}if(playing)sigue();M.to=setTimeout(f,300);return}M.raf=requestAnimationFrame(f);const t=now();
  if(playing&&n%30===0)sigue();{const b=document.getElementById("mzpp");if(b&&b._p!==playing){b._p=playing;b.firstElementChild.style.cssText=lxy(playing?"pa":"pl")}}
  if(!playing&&M.ty===t&&NV.reduce((p,q)=>p+q)+LR[0]+LR[1]<.04)return;if(!playing&&M.ty===t){NV.forEach((v,k)=>NV[k]=v*.86);LR.forEach((v,k)=>LR[k]=v*.86)}M.ty=t;posa();cuenta();pinGr(t);const s=document.getElementById("mzs");if(s&&M.fo&&playing&&performance.now()-M.toca>2600&&!M.dr&&!(M.tray&&M.tray.mv)){const k=SC(),o=y(t)-s[CL()]*.36;if(Math.abs(o-s[k])>1){M.aut=1;s[k]+=(o-s[k])*.12}}
  if(++n%3===0&&M.g){for(const k of M.g.L.keys()){if(!M.g.L[k])continue;let v=0;M.g.L[k].an.getByteTimeDomainData(BY);for(let q=0;q<256;q+=4){const u=Math.abs(BY[q]-128)/128;if(u>v)v=u}NV[k]=Math.max(playing&&v>.004?Math.max(0,1+20*Math.log10(v)/36):0,NV[k]*.84)}
   M.g.md.forEach((an,k)=>{let v=0;an.getByteTimeDomainData(BL);for(let q=0;q<512;q+=3){const u=Math.abs(BL[q]-128)/128;if(u>v)v=u}LR[k]=Math.max(playing&&v>.004?Math.max(0,1+20*Math.log10(v)/42):0,LR[k]*.86)});
   document.querySelectorAll(".mzor").forEach(e=>{const k=+e.dataset.l,v=k===3?Math.max(playing?bandaBeat(t):0,(e._v||0)*.82):NV[k];e._v=v;e.firstChild.style.opacity=(.12+Math.min(.75,v*1.1)).toFixed(2)})}};f()}
const bandaBeat=t=>{const d=buf.getChannelData(0),i=t*buf.sampleRate|0;let m=0;for(let j=0;j<900;j+=9){const u=Math.abs(d[i+j]||0);if(u>m)m=u}return m*.6};
const repinta=()=>{if(V.modal==="takes")modal()};

function hueco(e){if(e.target.closest("[data-a],.mzlp i")||M.dr||M.fr)return;for(const b of document.querySelectorAll("#mzt .mzb")){const z=b.getBoundingClientRect();if(Math.hypot(Math.max(z.left-e.clientX,0,e.clientX-z.right),Math.max(z.top-e.clientY,0,e.clientY-z.bottom))<10){A.mzsel(b.dataset.id);return}}const q=mide(),p=pt(e),s=q.t(p);let l=q.l(p);if(l<0){if(s<buf.duration)seekTo(Math.max(0,s));posa();return}if(l>=CN().length)return;const px=l;l=CN()[px];if(M.sel||M.tray){M.sel="";M.tray=null;M.hue=null;repinta();return}M.hue={l,t:Math.min(Math.floor(s/bar())*bar(),Math.max(0,buf.duration-2))};M.tray={...M.hue};M.ver=1;hap("paso");repinta()}
const borde=(s,e,pon)=>{const q=s.getBoundingClientRect(),v=M.h?e.x>q.right-44?6:e.x<q.left+44?-6:0:e.y>q.bottom-40?6:e.y<q.top+40?-6:0;const z=s.classList.contains("x2")?M.h?e.y>q.bottom-26?4:e.y<q.top+26?-4:0:e.x>q.right-26?4:e.x<q.left+26?-4:0:0;if(v)s[SC()]+=v;if(z)s[SX()]+=z;if(v||z)pon()};
function mueveLazo(e){const i=e.target.closest(".mzlp i");if(!i||e.button||!M.lp)return;e.preventDefault();e.stopImmediatePropagation();const w=i.dataset.p,b=document.getElementById("mzlp"),s=document.getElementById("mzs"),id=e.pointerId;let p=pt(e),au=0;M.dr=true;try{i.setPointerCapture(id)}catch(q){}
 const pon=()=>{const t=Math.max(0,Math.min(buf.duration,Math.round(mide().t(p)/bar())*bar())),v=w==="a"?Math.min(t,M.lp.b-bar()):Math.max(t,M.lp.a+bar());if(v===M.lp[w]||v<0)return;M.lp[w]=Math.min(v,buf.duration);hap("paso");b.style.cssText=ps(y(M.lp.a),y(M.lp.b-M.lp.a))},bor=()=>{borde(s,p,pon);au=requestAnimationFrame(bor)};au=requestAnimationFrame(bor);
 const mo=q=>{if(q.pointerId===id){p=pt(q);M.toca=performance.now();pon()}},up=q=>{if(q.pointerId!==id)return;cancelAnimationFrame(au);["pointermove","pointerup","pointercancel"].forEach(k=>i.removeEventListener(k,k==="pointermove"?mo:up));setTimeout(()=>{M.dr=false},50);ponLp();memo()};i.addEventListener("pointermove",mo);i.addEventListener("pointerup",up);i.addEventListener("pointercancel",up)}
const guia=t=>{let g=document.getElementById("mzgi");const T=document.getElementById("mzt");if(t==null||!T){if(g)g.remove();return}if(!g){g=document.createElement("i");g.id="mzgi";T.append(g)}g.style[M.h?"left":"top"]=y(t)+"px"};
const diceT=(t,l,fz)=>{const m=resto(t),L=M.sn>1||fz;clearTimeout(M.tk);M.kv={t:donde(L?Math.round(t/pul())*pul():t)+(L&&Math.abs(m)>2?(m>0?" +":" -")+Math.abs(m):""),f:((t/bar())%1+1)%1,d:0,c:LUZ[l]||AMB};cuenta(1)};
const AHORA=()=>performance.now();
function asa(e){const b=document.querySelector("#mzt .mzb.on"),h=e.target.closest(".mzb,[data-a]");if(!b||h&&h!==b)return null;const q=b.getBoundingClientRect(),H=M.h,u=H?e.clientX:e.clientY,w=H?e.clientY:e.clientX,A=H?q.left:q.top,Z=H?q.right:q.bottom,c=H?q.top:q.left,d=H?q.bottom:q.right;if(w<c-6||w>d+6||u<A-20||u>Z+20)return null;const n=Z-A<76?0:Math.min(26,(Z-A)*.22);return{b,t:u<A+n?"a":u>Z-n?"z":"",f:u<A||u>Z}}
function mueveBloque(e){M.fr=AHORA()-(M.sm||0)<110;if(e.button||M.dr||M.d2)return;const G=asa(e);if(G){e.preventDefault();if(G.f)M.dr=true;lleva(G.b,pt(e),e.pointerId,G.t,G.f?2:0);return}const b=e.target.closest(".mzb");if(!b){lazoNuevo(e);return}
 const p0=pt(e),id=e.pointerId,fin1=()=>{clearTimeout(h);b.removeEventListener("pointermove",mo);["pointerup","pointercancel"].forEach(k=>b.removeEventListener(k,fin1))},mo=q=>{if(q.pointerId===id&&Math.hypot(q.clientX-p0.x,q.clientY-p0.y)>8)fin1()},h=setTimeout(()=>{fin1();if(!b.isConnected||M.d2)return;M.dr=true;document.querySelectorAll("#mzt .mzb.on").forEach(q=>q.classList.remove("on"));M.sel=b.dataset.id;M.tray=null;M.hue=null;b.classList.add("on","mv");hap("paso");lleva(b,p0,id,"",1)},260);
 b.addEventListener("pointermove",mo);b.addEventListener("pointerup",fin1);b.addEventListener("pointercancel",fin1)}
function lleva(b,p0,id,T,ya){const a=arr(),c=a.C.find(q=>q.i===M.sel),T0=document.getElementById("mzt");if(!c||!T0)return;const o0=c.o,a0=c.a,z0=c.z,l0=c.l,D=toma(c).dur,s=document.getElementById("mzs"),t0=mide().t(p0),s0=s[SC()],J=foto(),v0=izq(c,a),i0=ini(c,a),f0=fin(c,a);const O=a.C.filter(q=>q!==c),F=O.flatMap(q=>[izq(q,a),fin(q,a)]).concat(now(),M.lp&&M.lp.on?[M.lp.a,M.lp.b]:[]);let mv=false,p=p0,au=0,ul=0,fz=null,qp=p0,qs=s0,qt=0;
 const iman=v=>{const g=pega(v);if(M.sn>1)return v;let m=g,d=Math.min(Math.abs(g-v),9/Z()*bar());for(const k of F)if(k>=0&&Math.abs(k-v)<d&&Math.abs(k-pega(k))>5/Z()*bar()){d=Math.abs(k-v);m=k}return m},eje=q=>M.h?q.x:q.y,va=v=>{if(fz){let d=eje(p)-eje(fz.p);if(!fz.on){if(Math.abs(d)<7)return ul;fz.on=1;fz.p={...p};d=0}if(Math.abs(d)<90)return ul=fz.v+d*.16/Z()*bar();fz=null;qt=AHORA();b.classList.remove("fi")}return ul=iman(v)};
 const quieto=()=>{if(!mv||fz)return;const t=AHORA(),z=s[SC()];if(!qt||z!==qs||Math.hypot(p.x-qp.x,p.y-qp.y)>5){qt=t;qp=p;qs=z}else if(t-qt>520){fz={p:{...p},v:ul,on:0};b.classList.add("fi");hap("firme");diceT(ul,c.l,1)}};
 try{b.setPointerCapture(id)}catch(q){}T0.classList.add("im");
 const pon=()=>{if(!mv&&Math.hypot(p.x-p0.x,p.y-p0.y)+Math.abs(s[SC()]-s0)<5)return;const q=mide(),d=q.t(p)-t0;if(!mv){mv=true;M.dr=true;b.classList.add("mv")}let en;if(T==="a"){c.a=Math.min(c.z-.25,Math.max(0,a0+(va(i0+d)-i0)/a.r));en=izq(c,a)}else if(T==="z"){c.z=Math.max(c.a+.25,Math.min(D,z0+(va(f0+d)-f0)/a.r));en=fin(c,a)}else{const Q=CN(),px=Math.max(0,Math.min(Q.length-1,q.l(p))),n=Q[px];if(n!==c.l){hap("paso");c.l=n;b.style.setProperty("--l",px);b.style.setProperty("--c",LUZ[n]);b.dataset.k=n;b.querySelector("canvas").dataset.k=n;pintaClip(b.querySelector("canvas"))}
   en=Math.max(0,Math.min(va(v0+d),buf.duration-1));c.o=o0+(en-v0)}
  const t=y(izq(c,a)),h=Math.max(18,y(fin(c,a))-t);guia(en);if(b._t!==t||b._h!==h){const w=Math.round(en/(Z()>=56?pul():bar()));if(!fz&&M.sn<2&&b._w!=null&&b._w!==w)hap("paso");b._w=w;diceT(en,c.l,fz);b._t=t;b._h=h;b.style[M.h?"left":"top"]=t+"px";b.style[M.h?"width":"height"]=h+"px";if(T){const k=b.querySelector("canvas");k.dataset.de=c.a<.01?Math.max(0,lat(c)):c.a;k.dataset.ha=c.z;pintaClip(k)}}};
 const bor=()=>{if(mv){if(!fz)borde(s,p,pon);quieto()}au=requestAnimationFrame(bor)};au=requestAnimationFrame(bor);
 const mo=q=>{if(q.pointerId!==id)return;p=pt(q);M.toca=performance.now();pon()},up=q=>{if(q.pointerId!==id)return;cancelAnimationFrame(au);["pointermove","pointerup","pointercancel"].forEach(k=>b.removeEventListener(k,k==="pointermove"?mo:up));guia();T0.classList.remove("im");if(!mv){if(ya){setTimeout(()=>{M.dr=false},80);if(ya<2)repinta()}return}callaV();b.classList.remove("mv","fi");if(q.type==="pointercancel"){c.o=o0;c.a=a0;c.z=z0;c.l=l0}else if(c.o!==o0||c.a!==a0||c.z!==z0||c.l!==l0){apila(J);encaja(a,c);guarda()}if(M.tray&&M.tray.mv)M.tray={mv:1};M.hue=null;setTimeout(()=>{M.dr=false},80);repinta();re()};
 b.addEventListener("pointermove",mo);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up)}
function lazoNuevo(e){const T0=document.getElementById("mzt"),p0=pt(e),id=e.pointerId;if(!T0||e.target.closest("[data-a],.mzlp i")||mide().l(p0)>=0||!bi())return;const s=document.getElementById("mzs");let p=p0,k=0,au=0,on=0;
 const pon=()=>{const t=Math.max(0,Math.min(buf.duration,mide().t(p))),b=bar(),A=Math.floor(Math.min(t,k)/b)*b,Zz=Math.min(buf.duration,Math.max(A+b,Math.ceil(Math.max(t,k)/b)*b));if(M.lp&&M.lp.a===A&&M.lp.b===Zz)return;M.lp={a:A,b:Zz,on:1};hap("paso");let L=document.getElementById("mzlp");if(!L){L=document.createElement("div");L.id="mzlp";L.className="mzlp";L.innerHTML='<i data-p="a"></i><i data-p="b"></i>';T0.append(L)}L.style.cssText=ps(y(A),y(Zz-A))},bor=()=>{borde(s,p,pon);au=requestAnimationFrame(bor)};
 const h=setTimeout(()=>{if(M.d2||!T0.isConnected){fin();return}on=1;M.dr=true;k=(Math.floor(mide().t(p0)/bar())+.5)*bar();M.lp=null;pon();au=requestAnimationFrame(bor)},340),mo=q=>{if(q.pointerId!==id)return;p=pt(q);if(on){M.toca=AHORA();pon()}else if(Math.hypot(p.x-p0.x,p.y-p0.y)>8)fin()},fin=()=>{clearTimeout(h);cancelAnimationFrame(au);window.removeEventListener("pointermove",mo);["pointerup","pointercancel"].forEach(n=>window.removeEventListener(n,up))},up=q=>{if(q.pointerId!==id)return;fin();if(on){ponLp();memo();setTimeout(()=>{M.dr=false},80);repinta()}};
 window.addEventListener("pointermove",mo);["pointerup","pointercancel"].forEach(n=>window.addEventListener(n,up))}
let DT=null;
function doble(e){const b=e.target.closest(".mzb"),t=e.timeStamp;if(!b)return;if(M.fr){e.stopPropagation();return}if(DT&&DT.i===b.dataset.id&&t-DT.t<390&&!M.dr&&bi()){e.stopPropagation();DT=null;const p=mide().t(pt(e));M.sel=b.dataset.id;M.tray=null;M.hue=null;seekTo(Math.max(0,Math.min(p,buf.duration-.5)));M.toca=0;hap("firme");if(!playing)start();posa();repinta()}else DT={i:b.dataset.id,t}}
function sola(e){const m=e.target.closest(".mzl"),o=m?null:orbeDe(e),l=m?+m.dataset.v:o?+o.dataset.l:-1;if(l<0||e.button||!bi())return;const id=e.pointerId,x0=e.clientX,y0=e.clientY;let on=0,s0=null,par=0;const h=setTimeout(()=>{if(M.d2)return;on=1;s0=M.solo;par=!playing;M.solo=l;niveles();pinE();hap("firme");(m||o).classList.add("sl");if(par)start()},o?520:380),mo=q=>{if(q.pointerId===id&&Math.hypot(q.clientX-x0,q.clientY-y0)>8)fin()},fin=q=>{if(q&&q.pointerId!==id)return;clearTimeout(h);window.removeEventListener("pointermove",mo);["pointerup","pointercancel"].forEach(n=>window.removeEventListener(n,fin));if(!on)return;on=0;M.nc=AHORA()+420;(m||o).classList.remove("sl");M.solo=s0;niveles();pinE();if(par&&playing)pause()};window.addEventListener("pointermove",mo);["pointerup","pointercancel"].forEach(n=>window.addEventListener(n,fin))}
document.addEventListener("click",e=>{if(M.nc&&AHORA()<M.nc&&e.target.closest&&e.target.closest("#mzh")){M.nc=0;e.stopPropagation();e.preventDefault()}},true);
function orbeDe(e){const E=document.getElementById("mze");if(!E||!E.contains(e.target))return null;let m=null,d=54;for(const o of E.querySelectorAll(".mzor")){const q=o.getBoundingClientRect(),z=Math.hypot(e.clientX-q.left-q.width/2,e.clientY-q.top-29)-(+o.dataset.l===M.ch?7:0);if(z<d){d=z;m=o}}return m||e.target.closest(".mzor")}
function lleva1(v,ab){const c0=eleg();if(!c0||!M.tray||!M.tray.mv)return;const a=arr(true),T=M.tray,ids=a.C.map(q=>q.i).join();if(!T.J){T.J=foto();T.id=c0.i;apila(T.J)}const C=JSON.parse(T.J)[0].C,c=C.find(q=>q.i===T.id);if(!c)return;const de=izq(c0,a),b0=izq(c,a),en=Math.max(0,Math.min(ab?v:de+v,buf.duration-1));c.o+=en-b0;a.C=C;encaja(a,c);M.sel=c.i;guarda();hap("paso");M.toca=performance.now();diceT(en,c.l);callaV();
 if(a.C.map(q=>q.i).join()!==ids){M.ver=1;repinta()}else{for(const q of a.C){const b=document.querySelector(`#mzt .mzb[data-id="${q.i}"]`);if(!b)continue;const t=y(izq(q,a)),h=Math.max(18,y(fin(q,a))-t);b.style[M.h?"left":"top"]=t+"px";b.style[M.h?"width":"height"]=h+"px";const k=b.querySelector("canvas");if(+k.dataset.ha!==q.z||q.a>=.01&&+k.dataset.de!==q.a){k.dataset.ha=q.z;k.dataset.de=q.a<.01?Math.max(0,lat(q)):q.a;pintaClip(k)}}const P=document.getElementById("mzpo");if(P)P.innerHTML=sitioT(c);M.ver=1;asoma(document.getElementById("mzs"))}clearTimeout(M.kt);M.kt=setTimeout(re,160)}
let rep=0,repY=0;const paso1=v=>lleva1((v<0?-1:1)*(Math.abs(v)>1?pul():.01));
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest('[data-a="mzan"]');repY=0;if(!b||e.button)return;const v=+b.dataset.v;clearTimeout(rep);const f=()=>{repY=1;paso1(v);rep=setTimeout(f,Math.abs(v)>1?260:85)};rep=setTimeout(f,380);const z=()=>{clearTimeout(rep);["pointerup","pointercancel"].forEach(k=>document.removeEventListener(k,z,true))};["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,z,true))});
const PRO=new Map(),VOZ=new Map();
async function analiza(k){if(VOZ.has(k.id))return VOZ.get(k.id);const d=await tkDec(k.id);if(!d)return null;const D=d.getChannelData(0),n=Math.round(d.sampleRate*.01),N=Math.floor(D.length/n),E=new Float32Array(N);for(let i=0;i<N;i++){let v=0;for(let j=i*n,z=j+n;j<z;j+=2)v+=D[j]*D[j];E[i]=Math.sqrt(v*2/n)}
 const O=Float32Array.from(E).sort(),P=O[Math.floor(N*.95)]||0,F=O[Math.floor(N*.1)]||0,th=Math.max(P*.12,Math.min(F*3,P*.4),.004);let i=0,on=-1;for(;i<N-8;i++){let q=0;for(let j=0;j<8;j++)if(E[i+j]>=th)q++;if(E[i]>=th&&q>=6){on=i;break}}let R=null;if(on>=0){for(let j=0;j<6&&on>0&&E[on-1]>=th*.35;j++)on--;const L=[];for(let q=on;q<N-1;q++){const v=Math.log(1+E[q]/(P*.08))-Math.log(1+E[Math.max(0,q-3)]/(P*.08));L.push(v>0?v:0)}const G=[];for(let q=1;q<L.length-1;q++)if(L[q]>.45&&L[q]>=L[q-1]&&L[q]>L[q+1]&&(!G.length||q-G[G.length-1][0]>8))G.push([q,Math.min(2,L[q])]);R={on:on*.01,G:G.slice(0,240).map(q=>[q[0]*.01,q[1]])}}VOZ.set(k.id,R);return R}
const fase=(V,r)=>{const p=pul()/2,G=V.G;if(G.length<8)return 0;let m=0,b=0,su=0,n=0;for(let f=-pul()/4;f<=pul()/4;f+=.01){let v=0;for(const[t,w]of G){const q=t*r+f,d=q-Math.round(q/p)*p;v+=w*Math.exp(-(d*d)/.0016)}su+=v;n++;if(v>m){m=v;b=f}}return m>su/n*1.45?b:0};
const llana=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
async function propone(k,en){const a=arr(),r=a&&a.C.length?a.r:k.off!=null?k.rate||1:rate,la=tkLat(k)/1000;if(en==null&&k.off!=null&&(!k.beat||k.beat===curId)&&Math.abs((k.rate||1)-r)<.001)return{o:k.off,t:k.off,g:1};const V=await analiza(k);if(!V)return null;let T=en;if(T==null){const N=llana(k.name),p=N.length>2&&partes().find(q=>llana(q.s)===N)||N.length>2&&partes().find(q=>N.includes(llana(q.s))&&llana(q.s).length>3);T=p?p.t:Math.round(now()/bar())*bar()}const t=Math.max(0,T+(en==null||M.sn<2?fase(V,r):0));return{o:t-(V.on-la)*r,t}}
async function propTodas(){const b=curId;for(const k of (song()||{}).takes||[]){let q=null;try{q=await propone(k)}catch(e){}if(curId!==b||!M.tray||!M.tray.au||!visto())return;if(!q)continue;PRO.set(k.id+"|"+b,q);const e=document.querySelector(`[data-pr="${k.id}"]`);if(e)e.textContent=propB(k)}}
async function pone(k){const T=M.tray,b=curId,s=song();let q=null;try{q=await propone(k)}catch(e){}if(curId!==b||song()!==s||M.tray!==T)return;callaToma();if(!q)q={o:T.t+tkLat(k)/1000,t:T.t,x:1};
 let g=null;cambia(a=>{if(!a.C.length)a.r=k.off!=null?k.rate||1:rate;const c={i:uid(),t:k.id,l:T.l,o:q.o,a:0,z:k.dur};if(ini(c,a)<0)c.a=Math.min(c.z-.25,lat(c)-c.o/a.r);const ch=l=>a.C.some(z=>z.l===l&&ini(z,a)<fin(c,a)-.02&&fin(z,a)>ini(c,a)+.02);if(ch(c.l)){const f=T.lk?null:CN(a).find(l=>!ch(l));if(f!=null)c.l=f;else{const n0=c.o;let n=0;while(ch(c.l)&&n++<400)c.o+=bar();if(ini(c,a)>buf.duration-1)c.o=n0}}q.t+=c.o-q.o;a.C.push(c);encaja(a,c);M.sel=c.i;M.ch=c.l;M.tray=null;M.hue=null;M.ver=1;g=c});const a=arr();if(Math.abs(rate-a.r)>.001)setRate(a.r);re();const J=M.U[M.U.length-1];if(g)msgAct(q.x?x("pno"):x(q.g?"pg":"pv",x("cu",Math.floor(q.t/bar()+.02)+1)),x("de"),()=>{if(arr()===a&&M.U[M.U.length-1]===J)A.mzund()})}
function ponOrbe(o,X,Y,fin){const l=+o.dataset.l,a=arr(true);Y=Math.max(0,Math.min(1,Y));if(l===3)gMIX().bal=+(1-Y).toFixed(3);else{X=Math.max(-1,Math.min(1,X));if(Math.abs(X)<.09)X=0;pc(a,l,0,+(Y*1.2).toFixed(3));pc(a,l,1,+cierra(X).toFixed(2));if(Math.abs(X)<1&&(X===0)!==(o._c===true)){o._c=X===0;if(o._c)hap("paso")}}niveles();pinE();dice(0,l,kV(0,l));if(fin){callaV();save();guarda()}}
function mueveOrbe(e){const o=orbeDe(e);if(!o||e.button||!bi())return;e.preventDefault();const e0=e.currentTarget,r=e0.getBoundingClientRect(),q=o.getBoundingClientRect(),id=e.pointerId,s=getComputedStyle(o),Y0=parseFloat(s.getPropertyValue("--t")),w=r.width-88,h=r.height-parseFloat(s.getPropertyValue("--v")),dx=e.clientX-(q.left+q.width/2),dy=e.clientY-(q.top+parseFloat(s.getPropertyValue("--q"))/2),J=foto(),x0=e.clientX,y0=e.clientY;let mv=false;o._c=!(+o.style.getPropertyValue("--x"));M.ch=+o.dataset.l;pinE();try{o.setPointerCapture(id)}catch(z){}o.classList.add("mv");
 const p=(z,f)=>{mv=true;ponOrbe(o,((z.clientX-dx-r.left-44)/w-.5)*2,(z.clientY-dy-r.top-Y0)/h,f)},mo=z=>{if(z.pointerId===id&&(mv||Math.hypot(z.clientX-x0,z.clientY-y0)>4))p(z)},up=z=>{if(z.pointerId!==id)return;["pointermove","pointerup","pointercancel"].forEach(k=>o.removeEventListener(k,k==="pointermove"?mo:up));o.classList.remove("mv");callaV();if(mv){apila(J);save();guarda();exp()}else if(z.type==="pointerup"&&!(M.nc>AHORA())){const t=AHORA(),l=+o.dataset.l;if(M.dt&&M.dt[0]===o&&t-M.dt[1]<340){M.dt=null;const a=arr(true),[v,pn]=l===3?[0,0]:[[1,0],[.62,-.55],[.5,.6],[],[.32,-.15],[.32,.15],[.8,1]][l]||[.6,0];if(l===3)gMIX().bal=.5;else{pc(a,l,0,v);pc(a,l,1,pn)}e0.classList.add("va");setTimeout(()=>e0.classList.remove("va"),420);hap("firme");apila(J);niveles();pinE();save();guarda();exp()}else M.dt=[o,t]}};
 o.addEventListener("pointermove",mo);o.addEventListener("pointerup",up);o.addEventListener("pointercancel",up)}
function teclaOrbe(e){const o=e.target.closest(".mzor"),d={ArrowUp:[0,-.05],ArrowDown:[0,.05],ArrowLeft:[-.1,0],ArrowRight:[.1,0]}[e.key];if(!o||!d||!bi())return;e.preventDefault();M.ch=+o.dataset.l;apila(foto());ponOrbe(o,(+o.style.getPropertyValue("--x")||0)+d[0],(+o.style.getPropertyValue("--y")||0)+d[1],true)}
const exp=()=>{const b=document.getElementById("mzx2");if(!b)return;const E=M.ex.ph;b.disabled=E==="mix"||!vivos().length;b.innerHTML=ic(E==="ok"?"share":"wave")+`<span>${x(E==="ok"?"el":E==="mix"?"em":"ex")}</span>`};
const eleg=()=>{const a=arr();return a&&a.C.find(c=>c.i===M.sel)};
const cambia=f=>{const a=antes();if(f(a)===false){M.U.pop();return}guarda();repinta()};
const vuelve=(D,H)=>{const u=D.pop();if(!u)return;const[a,b,q]=JSON.parse(u);H.push(foto(!!q));{const v=arr(true).v;if(v)a.v=v;song().mesa[curId]=a;if(q){mxP(q);save();setTimeout(tkCambia)}else if(gMIX().bal!==b){gMIX().bal=b;save()}}if(!eleg())M.sel="";if(M.tray&&(M.tray.ef||M.tray.mv)&&!M.sel)M.tray=null;if(M.tray&&M.tray.mv)M.tray={mv:1};ajCh();hap("paso");niveles();guarda();modal();re()};
const callaToma=()=>{if(TK.au)stopTake()};
Object.assign(A,{
 mzver:(id,v)=>{const n=+v,a=arr(true);if(!bi()||!esPro()||vn()===n)return;const yo={r:a.r,L:a.L,C:a.C,P:a.P,mx:mxS()},o=a.v&&a.v.o||cop(yo),P=[M.U,M.R];M.cru=false;a.r=o.r;a.L=o.L;a.C=o.C;if(o.P)a.P=o.P;else delete a.P;if(o.mx)mxP(o.mx);a.v={n,o:yo};[M.U,M.R]=M.UO||[[],[]];M.UO=P;M.sel="";M.tray=null;M.hue=null;hap("paso");if(vivos().length&&Math.abs(rate-a.r)>.001)setRate(a.r);save();guarda();modal();niveles();re();tkCambia()},
 mzvc:()=>{const a=arr(true);if(!bi()||!esPro())return;const n=vn(),v0=a.v,u0=M.UO;a.v={n,o:cop({r:a.r,L:a.L,C:a.C,P:a.P,mx:mxS()})};M.UO=null;hap("paso");guarda();msgAct(`${x("vso")}: ${AB[n]} → ${AB[1-n]}`,x("de"),()=>{if(arr()!==a||vn()!==n)return;if(v0)a.v=v0;else delete a.v;M.UO=u0;guarda()})},
 mzes:()=>{if(!esPro()||!bi())return;const E=S.est=S.est||[];if(E.length>=12)return;let n=1;while(E.some(q=>q.n===x("em2",n)))n++;const e={i:uid(),n:x("em2",n),mx:mxS(NES),L:elL(arr(true))};E.push(e);M.es=e.i;hap("paso");save();modal()},
 mzep:(id,v)=>{const e=(S.est||[]).find(q=>q.i===v);if(!e||!esPro()||!bi())return;M.es=v;if(igual(e))return;hap("paso");apila(foto(true));aplicaEs(e)},
 mzeu:(id,v)=>{const e=(S.est||[]).find(q=>q.i===v);if(!e)return;e.mx=mxS(NES);e.L=elL(arr(true));hap("paso");save();modal()},
 mzed:(id,v)=>{const E=S.est||[],k=E.findIndex(q=>q.i===v);if(k<0)return;const e=E[k];E.splice(k,1);save();modal();msgAct(x("em7"),x("de"),()=>{if(!S.est)S.est=[];if(S.est.includes(e))return;S.est.splice(Math.min(k,S.est.length),0,e);save();if(V.modal==="takes")modal()})},
 mzcmp:(id,v)=>{if(!!+v===!!M.cru)return;M.cru=!!+v;M.cmp=1;M.fx=ajustes();modal();if(M.on&&playing){niveles();carga().then(re)}},
 mzch:()=>{const L=[...CN(),3];M.ch=L[(L.indexOf(M.ch)+1)%L.length];hap("paso");pinE()},
 mzad:()=>{if(!cabe())return;const a=antes(),P=a.P=ext(a);let l=4;while(P.some(p=>p[0]===l))l++;P.push([l,""]);a.L[l]=[[.5,-.92,0],[.75,.2,0],[.8,1,0]][l-4];M.ch=l;M.sel="";M.tray=null;M.hue=null;M.sx=1e6;hap("paso");guarda();modal()},
 mzpq:(id,v)=>{const l=+v;if(l<4||!esPro())return;const a=antes(),n0=a.C.length,J=M.U[M.U.length-1];a.P=ext(a).filter(p=>p[0]!==l);if(!a.P.length)delete a.P;a.C=a.C.filter(c=>c.l!==l);a.L[l]=null;M.tray=null;if(M.solo===l)M.solo=null;ajCh();hap("paso");niveles();guarda();modal();if(n0!==a.C.length)re();msgAct(x("pz"),x("de"),()=>{if(arr()===a&&M.U[M.U.length-1]===J)A.mzund()})},
 mzbk:()=>{document.getElementById("mzch").classList.toggle("b2",M.b2=!M.b2);hap("paso")},
 mzmu:()=>{if(!bi())return;const a=antes();pc(a,M.ch,2,cn(a,M.ch).m?0:1);niveles();guarda();exp();pinE()},
 mzso:()=>{M.solo=M.solo===M.ch?null:M.ch;niveles();pinE()},
 mzmo:()=>{M.mono=!M.mono;niveles();pinE()},
 mzcol:()=>{if(!bi())return;const a=antes();[[1,0,0],[.62,-.55,.35],[.5,.6,.6]].concat(CN(a).slice(3).map((l,i)=>[[.32,-.15,.2],[.32,.15,.2],[.8,1,0]][i])).forEach(([v,p,w],j)=>{const l=j<3?j:CN(a)[j];pc(a,l,0,v);pc(a,l,1,p);pc(a,l,3,w);pc(a,l,7,.5);pc(a,l,8,.5)});if(a.L[3])pc(a,3,3,1);gMIX().bal=.5;const e=document.getElementById("mze");if(e){e.classList.add("va");setTimeout(()=>e.classList.remove("va"),420)}hap("paso");niveles();save();guarda();exp();pinE()},
 mzv:(id,v)=>{M.cru=false;M.v=v;M.tray=null;M.kv=null;if(v==="s"){M.solo=null;M.mono=false;niveles()}callaToma();memo();modal()},
 mzsel:id=>{if(M.dr)return;M.sel=M.sel===id?"":id;M.tray=null;M.hue=null;hap("paso");modal()},
 mzm:(id,v)=>{if(!bi())return;const a=antes();pc(a,+v,2,cn(a,+v).m?0:1);hap("paso");niveles();guarda();exp();pinC()},
 mzs1:(id,v)=>{if(!bi())return;M.solo=M.solo===+v?null:+v;hap("paso");niveles();pinC()},
 mzcab:(id,v)=>{if(!bi())return;M.ch=+v;M.sel="";M.hue=null;M.tray=M.tray&&M.tray.ch===+v?null:{ch:+v};hap("paso");callaToma();modal()},
 mzir:()=>{M.tray=null;A.mzv("","e")},
 mzbm:()=>{if(!eleg())return;hap("paso");cambia(()=>{const c=eleg();if(c.m)delete c.m;else c.m=1});re()},
 mzbu:()=>{if(!bi())return;const c=eleg(),b=bar();if(M.lp&&M.lp.on&&!c)M.lp.on=0;else{if(c)M.lp={a:Math.max(0,Math.floor(ini(c)/b+.1)*b),b:Math.min(buf.duration,Math.ceil(fin(c)/b-.1)*b)};else if(!M.lp){const a=Math.floor(now()/b)*b;M.lp={a,b:Math.min(buf.duration,a+4*b)}}M.lp.on=1}hap("paso");M.toca=performance.now();ponLp();memo();modal()},
 mzim:(id,v,b)=>{M.sn=M.sn<2?2:1;hap("paso");memo();b=document.querySelector('[data-a="mzim"]');if(b){b.classList.toggle("on",M.sn<2);b.setAttribute("aria-pressed",M.sn<2)}msg(x(M.sn<2?"im1":"im0"))},
 mzsg:()=>{M.fo=M.fo?0:1;M.toca=M.fo?0:performance.now();hap("paso");memo();const b=document.querySelector('[data-a="mzsg"]');if(b){b.classList.toggle("on",!!M.fo);b.setAttribute("aria-pressed",!!M.fo)}msg(x(M.fo?"sg1":"sg0"))},
 mzmet:()=>{if(!bi())return;const l=CN().includes(M.ch)?M.ch:0;M.sel="";M.hue=null;M.tray={l,t:Math.min(Math.floor(now()/bar()+.02)*bar(),Math.max(0,buf.duration-2)),au:1};hap("paso");repinta();propTodas()},
 mzca:(id,v)=>{if(!M.tray||M.tray.l==null)return;M.tray.l=+v;M.tray.lk=1;M.ch=+v;if(M.hue)M.hue.l=+v;hap("paso");repinta()},
 mzmas2:()=>{M.tray={ma:1};M.hue=null;hap("paso");modal()},
 mzges:()=>{M.tray={ge:1};hap("paso");modal()},
 mzeli:()=>{hap("paso");msg(x(((song()||{}).takes||[]).length?"to":"no"))},
 mzmv:()=>{if(!eleg())return;M.tray={mv:1};hap("paso");modal()},
 mzan:(id,v)=>{if(repY){repY=0;return}paso1(+v)},
 mzvl:async()=>{const c=eleg();if(!c)return;const V=await analiza(toma(c)).catch(()=>null);if(eleg()!==c)return;if(!V||V.on>=c.z){msg(x("pno"));return}const a=arr(),u=Math.max(V.on,c.a),t=c.o+(u-lat(c))*a.r;lleva1(izq(c,a)+Math.round(t/raya())*raya()-t,1)},
 mzsu:async()=>{const c=eleg();if(!c)return;const k=toma(c),a=arr(),q=await propone(k).catch(()=>null);if(eleg()!==c)return;if(!q){msg(x("pno"));return}let o=q.o;if(!q.g){const V=await analiza(k),t=c.o+(Math.max(V.on,c.a)-lat(c))*a.r,n=await propone(k,Math.round(t/bar())*bar());if(eleg()!==c||!n)return;o=n.o;q.t=n.t}lleva1(izq(c,a)+o-c.o,1);msg(x(q.g?"pg":"pv",x("cu",Math.floor(q.t/bar()+.02)+1)))},
 mzz:(id,v)=>zum(+v),
 mzini:()=>{seekTo(M.lp&&M.lp.on?M.lp.a:0);M.toca=0;posa();const s=document.getElementById("mzs");if(s)s[SC()]=Math.max(0,y(now())-40)},
 mzpl:()=>{hap("paso");if(M.on){sale();return}const s=conMz();if(!s)return;const on=playing;if(on)pause();prende(s.id);M.oido=true;memo();if(on)start();pUI()},
 mzmas:(id,v)=>{const[l,t]=v.split("|");M.tray={l:+l,t:+t};M.hue={l:+l,t:+t};M.sel="";M.ver=1;modal()},
 mzno:()=>{M.tray=null;M.hue=null;callaToma();modal()},
 mzpon:id=>{const T=M.tray,k=(song().takes||[]).find(q=>q.id===id);if(!T||!k)return;if(T.au){pone(k);return}callaToma();cambia(a=>{if(!a.C.length)a.r=k.off!=null?k.rate||1:rate;
   const c={i:uid(),t:id,l:T.l,o:0,a:0,z:k.dur};c.o=k.off!=null?k.off+Math.round((T.t-ini({...c,o:k.off},a))/bar())*bar():T.t+lat(c)*a.r;if(ini(c,a)<0)c.a=Math.min(c.z-.25,lat(c)-c.o/a.r);if(k.off!=null&&!a.C.some(q=>q.t===id)&&!a.C.some(q=>q.l===T.l))c.o=k.off;a.C.push(c);encaja(a,c);M.sel=c.i;M.tray=null;M.hue=null;M.ver=1});const a=arr();if(Math.abs(rate-a.r)>.001)setRate(a.r)},
 mzrep:()=>{const c=eleg();if(!c)return;cambia(a=>{const n=Math.max(1,Math.ceil((fin(c,a)-ini(c,a))/bar()-.12))*bar(),d={...c,i:uid(),o:c.o+n};if(ini(d,a)>buf.duration-1)return false;a.C.push(d);encaja(a,d);M.sel=d.i;M.ver=1})},
 mzcor:()=>{const c=eleg();if(!c)return;cambia(a=>{const p=now(),i=ini(c,a),f=fin(c,a),t=p>i+.25&&p<f-.25?p:Math.min(f-.25,Math.max(i+.25,Math.round((i+f)/2/bar())*bar()));if(f-i<.6)return false;const u=(t-c.o)/a.r+lat(c),d={...c,i:uid(),a:u};c.z=u;a.C.push(d);M.sel=d.i})},
 mzef:()=>{if(!eleg())return;M.tray={ef:1};hap("paso");modal()},
 mzfx:(id,v)=>{const c=eleg();if(!c||efe(c)===+v&&c.x!=null||+v&&!esPro())return;hap("paso");cambia(()=>{if(+v===(gMIX().vx|0))delete c.x;else c.x=+v})},
 mzqui:()=>{cambia(a=>{a.C=a.C.filter(c=>c.i!==M.sel);M.sel=""})},
 mzund:()=>vuelve(M.U,M.R),
 mzred:()=>vuelve(M.R,M.U),
 mzoye:id=>{const on=TK.pid===id&&TK.au&&!TK.au.paused;if(playing)pause();takePlay(id,false).then(()=>{if(TK.au)["play","pause","ended"].forEach(e=>TK.au.addEventListener(e,()=>{const b=document.querySelector(`[data-a="mzoye"][data-id="${id}"]`);if(b)b.innerHTML=ic(TK.au&&TK.pid===id&&!TK.au.paused?"pause":"play")}))})},
 mzrec:()=>{const T=M.tray;callaToma();if(playing)pause();M.tray=null;M.hue=null;sale();M.rec={l:T.l};TK.wb=1;seekTo(Math.max(0,T.t));V.tkt="g";CAB.sel=null;modal()},
 mzexp:async()=>{if(M.cru){M.cru=false;modal()}const E=M.ex;if(E.ph==="ok"){await saveFile(safeN(song().title||"Lyricist")+" - "+safeN(x("v"))+(arr()&&arr().v?" "+AB[vn()]:"")+".mp3",E.b);return}if(E.ph)return;const a=arr(),R={ph:"mix",b:null},ok=()=>M.ex===R;M.ex=R;exp();
  try{if(!await carga()){M.ex={ph:"",b:null};exp();return}const L=oibles(a).filter(c=>!cn(a,c.l).m&&M.B.has(clave(toma(c)))).flatMap(c=>trozos(c,a)).map(c=>({k:toma(c),b:M.B.get(clave(toma(c))).b,o:c.o,a:c.a,z:Math.min(c.z,M.B.get(clave(toma(c))).b.duration),v:cn(a,c.l).v,n:c.l,x:efe(c),d:cn(a,c.l),g:c.g,fi:c.fi,fo:c.fo,A0:c.A0==null?c.a:c.A0,Z0:c.Z0==null?c.z:c.Z0}));if(!L.length)throw 0;
   const m=await tkMix({rate:a.r,loop:false},ok,{beat:curId,part:"all",arr:L,bd:cn(a,3)});if(!m||!ok())return;__AT.cancel=false;R.b=await mqMp3(m);if(!ok())return;R.ph="ok";exp()}catch(e){if(ok()){M.ex={ph:"",b:null};exp();msgErr(t("maqNo"))}}}
});
{const k0=A.tktab;A.tktab=(id,v)=>{if(v!=="g"||!M.rec)M.rec=null;M.cru=false;M.tab=v;k0(id,v);memo()};const t0=A.takes;A.takes=()=>{if(!M.im)M.im=["mesamando","mesafader","mesasuelo"].map(n=>{const i=new Image();i.src=`tex-${n}-v1.webp`;return i});M.cru=false;M.cmp=0;M.rec=null;M.tray=null;M.hue=null;M.kv=null;t0()}}
{const c0=window.tkCambia;let u="";window.tkCambia=()=>{if(M.cru&&ajustes()!==M.fx){M.cru=false;modal()}M.ex={ph:"",b:null};exp();c0();if(!M.on)return;niveles();const f=firma()+MIX().cu+vivos().map(c=>clave(toma(c)));if(f===u&&M.S.length)return;u=f;clearTimeout(M.tc);M.tc=setTimeout(()=>carga().then(re),180)}}
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 t:["Vídeo para compartir","Video to share","分享视频","فيديو للمشاركة","Video untuk dibagikan","Vidéo à partager","Video da condividere"],
 bt:["Hacer un vídeo","Make a video","制作视频","إنشاء فيديو","Buat video","Faire une vidéo","Crea un video"],
 bd:["Vertical, con tu letra al compás","Vertical, with your lyrics in time","竖屏，歌词同步","عمودي وكلماتك متزامنة","Vertikal, lirik mengikuti lagu","Vertical, avec tes paroles en rythme","Verticale, con il tuo testo a tempo"],
 du:["Duración","Length","时长","المدة","Durasi","Durée","Durata"],de:["Desde","From","起点","البداية","Mulai dari","À partir de","Da"],fo:["Fondo","Background","背景","الخلفية","Latar","Fond","Sfondo"],
 m0:["Nogal","Walnut","胡桃木","جوز","Kenari","Noyer","Noce"],m1:["Cuero","Leather","皮革","جلد","Kulit","Cuir","Cuoio"],m2:["Rojo","Red","红色","أحمر","Merah","Rouge","Rosso"],
 le:["Letra","Lyrics","歌词","الكلمات","Lirik","Paroles","Testo"],an:["Adelantar la letra","Lyrics earlier","歌词提前","تقديم الكلمات","Majukan lirik","Avancer les paroles","Anticipa il testo"],re:["Retrasar la letra","Lyrics later","歌词延后","تأخير الكلمات","Mundurkan lirik","Retarder les paroles","Ritarda il testo"],
 go:["Crear el vídeo","Create the video","生成视频","أنشئ الفيديو","Buat video","Créer la vidéo","Crea il video"],
 mx:["Preparando el sonido…","Preparing the sound…","正在准备声音…","جارٍ تجهيز الصوت…","Menyiapkan suara…","Préparation du son…","Preparazione dell’audio…"],
 en:["Creando el vídeo. No cierres Lyricist.","Creating the video. Keep Lyricist open.","正在生成视频，请勿关闭 Lyricist。","جارٍ إنشاء الفيديو. لا تغلق Lyricist.","Membuat video. Jangan tutup Lyricist.","Création de la vidéo. Garde Lyricist ouvert.","Creazione del video. Non chiudere Lyricist."],
 ok:["Listo","Ready","已完成","جاهز","Siap","Prête","Pronto"],sh:["Compartir o guardar","Share or save","分享或保存","مشاركة أو حفظ","Bagikan atau simpan","Partager ou enregistrer","Condividi o salva"],
 st:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler","Annulla"],
 no:["Este navegador no puede crear vídeos. Prueba con Chrome o Safari actualizados.","This browser can’t create videos. Try an up-to-date Chrome or Safari.","此浏览器无法生成视频，请使用最新版 Chrome 或 Safari。","هذا المتصفح لا يستطيع إنشاء الفيديو. جرّب أحدث إصدار من Chrome أو Safari.","Browser ini tidak bisa membuat video. Coba Chrome atau Safari terbaru.","Ce navigateur ne peut pas créer de vidéo. Essaie Chrome ou Safari à jour.","Questo browser non può creare video. Prova con Chrome o Safari aggiornati."],
 er:["No se pudo crear el vídeo. Prueba con uno más corto.","Couldn’t create the video. Try a shorter one.","无法生成视频，请缩短时长再试。","تعذّر إنشاء الفيديو. جرّب مدة أقصر.","Video tidak bisa dibuat. Coba yang lebih pendek.","Impossible de créer la vidéo. Essaie plus court.","Non è stato possibile creare il video. Prova con uno più corto."],
 sl:["Sin letra saldrán solo el título y la marca.","Without lyrics, only the title and brand appear.","没有歌词时仅显示标题和品牌。","بلا كلمات يظهر العنوان والعلامة فقط.","Tanpa lirik, hanya judul dan merek yang tampil.","Sans paroles, seuls le titre et la marque apparaissent.","Senza testo appariranno solo il titolo e il marchio."]};
const x=k=>{const l=S.lang|0;return P[k][l>=0&&l<7?l:0]};
const W=1080,H=1920,FPS=30,X0=90,X1=900;
const C={k:"",beat:"",ini:0,des:0,len:30,mat:0,mix:null,seg:null,L:[],T:[],au:null,url:"",ph:"",pct:0,blob:null,job:0,raf:0,tex:null};window.CLIP=C;
const carga=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const lienzo=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const sv=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
let fuente=null;const FN='"Clip Lyricist",system-ui,sans-serif';
const letraF=()=>fuente||(fuente=(async()=>{try{const f=new FontFace("Clip Lyricist","url(./fcov/inter-v1.woff2)",{weight:"100 900"});await f.load();document.fonts.add(f)}catch(e){}})());

async function decorado(mat){
 const c=lienzo(W,H),g=c.getContext("2d"),i=await carga(["./tex-nogal-v2.webp","./tex-telacuero-v1.webp","./tex-telaterciopelo-v1.webp"][mat]);
 if(mat===0){
  g.drawImage(i,60,0,W,960,0,0,W,960);g.save();g.translate(W,960);g.scale(-1,1);g.drawImage(i,940,12,W,960,0,0,W,960);g.restore();
  g.globalCompositeOperation="multiply";g.fillStyle="#9a5a30";g.fillRect(0,0,W,H);g.globalCompositeOperation="source-over";
  g.fillStyle="rgba(8,3,1,.85)";g.fillRect(0,958,W,3);g.fillStyle="rgba(255,205,150,.16)";g.fillRect(0,961,W,1.5)}
 else{g.save();g.transform(0,1,1,0,0,0);g.drawImage(i,0,0,H,W,0,0,H,W);g.restore()}
 g.globalCompositeOperation="multiply";let q=g.createRadialGradient(200,60,60,420,760,1650);q.addColorStop(0,"#fff0dc");q.addColorStop(.28,mat?"#a99484":"#a88a74");q.addColorStop(.6,mat?"#51443d":"#4f3c31");q.addColorStop(1,"#1c130e");g.fillStyle=q;g.fillRect(0,0,W,H);
 q=g.createLinearGradient(0,380,0,1330);q.addColorStop(0,"#fff");q.addColorStop(.25,"#8d8580");q.addColorStop(.75,"#8d8580");q.addColorStop(1,"#fff");g.fillStyle=q;g.fillRect(0,380,W,950);
 g.globalCompositeOperation="source-over";return c}
const YL=1386,LH=16;
function halo(){const c=lienzo(W,760),g=c.getContext("2d");g.save();g.translate((X0+X1)/2,380);g.scale(1,.5);const q=g.createRadialGradient(0,0,0,0,0,680);[[0,.62],[.12,.44],[.28,.26],[.48,.12],[.72,.04],[1,0]].forEach(([a,b])=>q.addColorStop(a,`rgba(255,158,74,${b})`));g.fillStyle=q;g.fillRect(-900,-800,1800,1600);g.restore();return c}
async function marca(){try{const s=LWM.W.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="1469" height="460" ').replace(/var\(--wmf,([^)]*)\)/g,"$1");return await carga("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s))}catch(e){return null}}
async function prepara(){await letraF();const s=song(),mat=C.mat,[bg,mk,cv]=await Promise.all([decorado(mat),marca(),carga(covG(s)).catch(()=>null)]);return{mat,bg,mk,cv,ha:halo(),ti:(s.title||"").trim()||t("untitled"),ar:(S.artist&&S.artist.name||"").trim()}}

const TAM=80,INT=94,HUE=46;
function renglones(){const g=lienzo(8,8).getContext("2d");g.font=`800 ${TAM}px ${FN}`;let y=0;
 const parte=(U,sep,m)=>{const o=[];let q="";for(const w of U){const p=q?q+sep+w:w;if(q&&g.measureText(p).width>m){o.push(q);q=w}else q=p}if(q)o.push(q);return o};
 C.R=C.L.map(s=>{
  const cj=/[\u3040-\u30ff\u3400-\u9fff]/.test(s)&&!/\s/.test(s),U=cj?[...s]:s.split(/\s+/),sep=cj?"":" ",m=X1-X0;let o=parte(U,sep,m);if(o.length>1)for(let k=m-20;k>m*.45;k-=20){const p=parte(U,sep,k);if(p.length>o.length||p.some(l=>g.measureText(l).width>m))break;o=p}
  const an=Math.max(...o.map(l=>g.measureText(l).width)),e=Math.min(1,m/an);
  const r={o,y,e,h:o.length*INT,rtl:/[\u0590-\u08ff]/.test(s)};y+=r.h+HUE;return r})}
function graves(b){const d=b.getChannelData(0),sr=b.sampleRate,n=Math.ceil(b.duration*FPS)+1,o=new Float32Array(n),k=1-Math.exp(-6.283*140/sr);let z=0;for(let i=0;i<n;i++){let e=0;const a=Math.floor(i*sr/FPS),f=Math.min(d.length,Math.floor((i+1)*sr/FPS));for(let j=a;j<f;j++){z+=k*(d[j]-z);e+=z*z}o[i]=Math.sqrt(e/Math.max(1,f-a))}
 const m=[...o].sort((a,b)=>a-b)[Math.floor(n*.96)]||1;let v=0;for(let i=0;i<n;i++){const q=Math.min(1,o[i]/m);v+=(q-v)*(q>v?.55:.13);o[i]=v}return o}

function pinta(g,t){const D=C.seg?C.seg.duration:C.len,x0=C.tex;if(!x0)return;const ev=C.gr?C.gr[Math.min(C.gr.length-1,Math.max(0,Math.round(t*FPS)))]:0;
 g.globalAlpha=1;g.drawImage(x0.bg,0,0);
 const luz=.6+.4*ev;g.globalCompositeOperation="lighter";g.globalAlpha=luz*(x0.mat===2?.8:1);g.drawImage(x0.ha,0,YL-380);g.globalCompositeOperation="source-over";g.globalAlpha=1;
 const cy=214,cz=176;g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=34;g.shadowOffsetX=8;g.shadowOffsetY=16;g.fillStyle="#120904";g.beginPath();g.roundRect(X0,cy,cz,cz,26);g.fill();g.restore();
 if(x0.cv){const i=x0.cv,m=Math.min(i.naturalWidth,i.naturalHeight);g.save();g.beginPath();g.roundRect(X0,cy,cz,cz,26);g.clip();g.imageSmoothingQuality="high";g.drawImage(i,(i.naturalWidth-m)/2,(i.naturalHeight-m)/2,m,m,X0,cy,cz,cz);g.restore()}
 g.textBaseline="alphabetic";g.direction="ltr";g.textAlign="left";const cabe=(s,p,f)=>{g.font=`${f} ${p}px ${FN}`;if(g.measureText(s).width<=X1-X0-cz-36)return s;while(s.length>1&&g.measureText(s+"…").width>X1-X0-cz-36)s=s.slice(0,-1);return s.trim()+"…"};
 const tx=X0+cz+36;let s=cabe(x0.ti,60,800);g.fillStyle="#fff3e2";g.fillText(s,tx,cy+(x0.ar?82:110));if(x0.ar){s=cabe(x0.ar,38,500);g.fillStyle="rgba(255,226,190,.78)";g.fillText(s,tx,cy+138)}
 if(C.R&&C.R.length){const T=C.T,R=C.R,q=t+C.ini-C.des;let i=Math.min(C.i0||0,T.length-1);const i0=i;while(i<T.length-1&&T[i+1]<=q+.06)i++;const a=i>i0?sv(T[i]-.06,T[i]+.42,q):1,ya=R[i].y+R[i].h/2,yb=i>i0?R[i-1].y+R[i-1].h/2:ya,sc=yb+(ya-yb)*a,cn=800;
  g.font=`800 ${TAM}px ${FN}`;
  R.forEach((r,j)=>{if(j<i0)return;const y=cn+r.y-sc;if(y>1330||y+r.h<430)return;let o=j===i?.34+.66*a:j===i-1?1-.82*a:j<i?.18:.34;
   r.o.forEach((l,n)=>{const yy=y+n*INT+TAM*.86,m=yy-TAM*.35,f=sv(440,560,m)*(1-sv(1190,1300,m));if(f<=0)return;g.direction=r.rtl?"rtl":"ltr";g.textAlign=r.rtl?"right":"left";const px=r.rtl?X1:X0;if(r.e<1)g.font=`800 ${TAM*r.e}px ${FN}`;
    g.globalAlpha=o*f*.55;g.fillStyle="#0a0401";g.fillText(l,px+2,yy+4);g.globalAlpha=o*f;g.fillStyle="#fff6e9";g.fillText(l,px,yy);if(r.e<1)g.font=`800 ${TAM}px ${FN}`})});g.globalAlpha=1;g.direction="ltr";g.textAlign="left"}
 const w=X1-X0,p=Math.min(1,Math.max(0,t/D)),r=LH/2;g.fillStyle="rgba(255,214,165,.2)";g.beginPath();g.roundRect(X0-5,YL-4,w+10,LH+10,r+5);g.fill();g.fillStyle="#0e0603";g.beginPath();g.roundRect(X0-5,YL-5,w+10,LH+9,r+5);g.fill();
 g.save();g.beginPath();g.roundRect(X0,YL,w,LH,r);g.clip();g.fillStyle="rgba(255,166,82,.2)";g.fillRect(X0,YL,w,LH);const e=X0+w*p,gr=g.createLinearGradient(e-90,0,e+26,0);gr.addColorStop(0,"#ffb866");gr.addColorStop(.72,"#fff1d6");gr.addColorStop(1,"rgba(255,190,110,0)");g.globalAlpha=.8+.2*ev;g.fillStyle=gr;g.fillRect(X0,YL,Math.max(0,e-X0+26),LH);g.restore();g.globalAlpha=1;
 if(x0.mk){g.globalAlpha=.96;g.drawImage(x0.mk,X0-6,YL+66,284,284*460/1469);g.globalAlpha=1}
 g.font=`600 34px ${FN}`;g.textAlign="right";g.fillStyle="rgba(255,226,190,.8)";g.fillText("lyricist.es",X1,YL+122);g.textAlign="left"}
Object.assign(C,{pinta,prepara,renglones,graves,W,H,FPS});

function corta(){const m=C.mix,sr=m.sampleRate;C.ini=Math.max(0,Math.min(C.ini,Math.max(0,m.duration-3)));const n=Math.max(1,Math.min(m.length-Math.floor(C.ini*sr),Math.round(C.len*sr))),a=Math.floor(C.ini*sr),b=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:sr}),f1=a?Math.round(sr*.25):1,f2=Math.min(n,Math.round(sr*.9)),cola=a+n<m.length-sr*.05;
 for(let c=0;c<2;c++){const d=m.getChannelData(Math.min(c,m.numberOfChannels-1)).slice(a,a+n);for(let i=0;i<f1&&i<n;i++)d[i]*=i/f1;if(cola)for(let i=0;i<f2;i++)d[n-1-i]*=i/f2;b.copyToChannel(d,c)}return b}
async function trozo(){const j=C.job;suelta();C.blob=null;C.seg=corta();C.gr=graves(C.seg);const w=await tkWav(C.seg);if(j!==C.job)return;
 const au=C.au||new Audio();if(!C.au){C.au=au;mediaOwn(au,song().title||x("t"));au._xt={name:x("t")+" · "+(song().title||""),cover:covG(song())};["play","pause","ended"].forEach(e=>au.addEventListener(e,()=>{boton();if(e==="play")vivo()}));au.addEventListener("seeked",()=>vivo())}
 au._pk=mkPeaks(C.seg);C.url=URL.createObjectURL(w);au.src=C.url;C.ph="";modal()}
function suelta(){if(C.au)C.au.pause();if(C.url){URL.revokeObjectURL(C.url);C.url=""}}
const boton=()=>{const b=document.getElementById("clp");if(b&&C.au)b.innerHTML=ic(C.au.paused?"play":"pause")};
function vivo(){cancelAnimationFrame(C.raf);const c=document.getElementById("clc");if(!c||!C.tex)return;const g=c.getContext("2d");if(C.ph==="en"){g.setTransform(1,0,0,1,0,0);g.scale(c.width/W,c.height/H);pinta(g,0);g.setTransform(1,0,0,1,0,0);return}g.setTransform(c.width/W,0,0,c.height/H,0,0);pinta(g,C.au&&C.url?C.au.currentTime:0);if(C.au&&!C.au.paused)C.raf=requestAnimationFrame(vivo)}

async function crea(){const j=++C.job,ok=()=>j===C.job&&V.modal==="clip";if(C.au)C.au.pause();cancelAnimationFrame(C.raf);C.ph="en";C.pct=0;modal();let wl=null,out=null;try{wl=await navigator.wakeLock.request("screen")}catch(e){}
 try{const M=await import("./mb.js");let e=1;if(!await M.canEncodeVideo("avc",{width:W,height:H,bitrate:6e6})){e=2/3;if(!await M.canEncodeVideo("avc",{width:720,height:1280,bitrate:3e6}))throw Error("viejo")}
  if(!await M.canEncodeAudio("aac"))await M.aac();const c=lienzo(W*e,H*e),g=c.getContext("2d",{alpha:false});g.setTransform(e,0,0,e,0,0);
  out=new M.Output({format:new M.Mp4OutputFormat({fastStart:"in-memory"}),target:new M.BufferTarget()});const v=new M.CanvasSource(c,{codec:"avc",bitrate:e===1?6e6:3e6,keyFrameInterval:2}),a=new M.AudioBufferSource({codec:"aac",bitrate:192e3});out.addVideoTrack(v,{frameRate:FPS});out.addAudioTrack(a);await out.start();
  const n=Math.max(1,Math.floor(C.seg.duration*FPS));await Promise.all([a.add(C.seg).then(()=>a.close()),(async()=>{for(let i=0;i<n;i++){if(!ok())throw Error("cancel");pinta(g,i/FPS);await v.add(i/FPS,1/FPS);if(i%6===0){C.pct=i/n;const f=document.getElementById("clf");const u=document.getElementById("clc");if(u)u.getContext("2d").drawImage(c,0,0,u.width,u.height);if(f)f.style.transform=`scaleX(${C.pct.toFixed(3)})`;const q=document.getElementById("clq");if(q)q.textContent=Math.round(C.pct*100)+" %";await new Promise(r=>setTimeout(r))}}v.close()})()]);
  await out.finalize();if(!ok())return;C.blob=new Blob([out.target.buffer],{type:"video/mp4"});C.ph="ok"}
 catch(e){try{out&&await out.cancel()}catch(q){}if(!ok())return;console.warn("clip",e);C.ph=e&&e.message==="viejo"?"no":"er"}finally{try{wl&&wl.release()}catch(e){}}modal()}

const seg=(a,arr,c,al,dis)=>`<div class="seg2" role="group" aria-label="${al}">${arr.map(([v,l])=>`<button class="${v===c?"on":""}" aria-pressed="${v===c}" data-a="${a}" data-v="${v}"${dis?" disabled":""}>${l}</button>`).join("")}</div>`;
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
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 t:["Tu primera canción","Your first song","你的第一首歌","أغنيتك الأولى","Lagu pertamamu","Ta première chanson","La tua prima canzone"],
 d:["Elige un beat, escribe cuatro versos, grábalos y llévate tu vídeo. Unos tres minutos.","Pick a beat, write four lines, record them and take your video with you. About three minutes.","选伴奏、写四句、录下来，带走你的视频。大约三分钟。","اختر إيقاعًا، واكتب أربعة أسطر، وسجّلها، وخذ الفيديو معك. نحو ثلاث دقائق.","Pilih beat, tulis empat baris, rekam, lalu bawa videomu. Sekitar tiga menit.","Choisis un beat, écris quatre vers, enregistre-les et repars avec ta vidéo. Environ trois minutes.","Scegli un beat, scrivi quattro versi, registrali e portati via il tuo video. Circa tre minuti."],
 d0:["Elige un beat, escribe cuatro versos, grábalos y llévate tu canción. Unos tres minutos.","Pick a beat, write four lines, record them and take your song with you. About three minutes.","选伴奏、写四句、录下来，带走你的歌。大约三分钟。","اختر إيقاعًا، واكتب أربعة أسطر، وسجّلها، وخذ أغنيتك معك. نحو ثلاث دقائق.","Pilih beat, tulis empat baris, rekam, lalu bawa lagumu. Sekitar tiga menit.","Choisis un beat, écris quatre vers, enregistre-les et repars avec ta chanson. Environ trois minutes.","Scegli un beat, scrivi quattro versi, registrali e portati via la tua canzone. Circa tre minuti."],
 q40:["Ya puedes escucharla entera y guardarla","You can now hear it whole and save it","现在可以完整试听并保存","يمكنك الآن سماعها كاملة وحفظها","Kini bisa didengar utuh dan disimpan","Tu peux l’écouter en entier et la garder","Ora puoi ascoltarla tutta e salvarla"],
 n30:["Siguiente: tu canción","Next: your song","下一步：你的歌","التالي: أغنيتك","Berikutnya: lagumu","Suite : ta chanson","Avanti: la tua canzone"],
 go:["Empezar","Start","开始","ابدأ","Mulai","Commencer","Inizia"],bl:["Canción en blanco","Blank song","空白歌曲","أغنية فارغة","Lagu kosong","Chanson vierge","Canzone vuota"],
 sg:["Seguir","Continue","继续","متابعة","Lanjutkan","Continuer","Continua"],ce:["Cerrar","Close","关闭","إغلاق","Tutup","Fermer","Chiudi"],
 q2:["Te falta escribir los versos","You still have to write the lines","还差写歌词","بقي أن تكتب الأسطر","Tinggal menulis barisnya","Il te reste à écrire les vers","Ti manca scrivere i versi"],
 q3:["Te falta grabar tu voz","You still have to record your voice","还差录音","بقي أن تسجّل صوتك","Tinggal merekam suaramu","Il te reste à enregistrer ta voix","Ti manca registrare la voce"],
 q4:["Te falta crear el vídeo","You still have to create the video","还差制作视频","بقي أن تنشئ الفيديو","Tinggal membuat videonya","Il te reste à créer la vidéo","Ti manca creare il video"],
 qv:["Ya tienes letra y beat. Te falta tu voz.","You have lyrics and a beat. Only your voice is missing.","词和伴奏都有了，只差你的声音。","لديك الكلمات والإيقاع. لم يبقَ سوى صوتك.","Lirik dan beat sudah ada. Tinggal suaramu.","Tu as les paroles et le beat. Il ne manque que ta voix.","Hai già testo e beat. Manca la tua voce."],
 pa:["Paso {n} de {m}","Step {n} of {m}","第 {n} 步，共 {m} 步","الخطوة {n} من {m}","Langkah {n} dari {m}","Étape {n} sur {m}","Passo {n} di {m}"],
 t1:["Elige un beat","Pick a beat","选一个伴奏","اختر إيقاعًا","Pilih beat","Choisis un beat","Scegli un beat"],
 d1:["Escúchalos y quédate con el que te mueva la cabeza.","Listen and keep the one that makes you nod.","听一听，选那个让你点头的。","استمع واختر ما يحرّك رأسك.","Dengarkan dan ambil yang bikin kamu mengangguk.","Écoute-les et garde celui qui te fait bouger la tête.","Ascoltali e tieni quello che ti fa muovere la testa."],
 el:["Elegir","Pick","选择","اختر","Pilih","Choisir","Scegli"],mi:["Usar un beat mío","Use my own beat","使用我的伴奏","استخدم إيقاعي","Pakai beat-ku","Utiliser mon beat","Usa un mio beat"],
 ej:["Beat de ejemplo","Sample beat","示例伴奏","إيقاع تجريبي","Contoh beat","Beat d’exemple","Beat di esempio"],
 us:["Beats de Lyricist. Úsalos gratis en tus canciones, también comercialmente. No se pueden revender ni registrar como propios.","Beats by Lyricist. Use them free in your songs, commercially too. They can’t be resold or registered as your own.","Lyricist 原创伴奏。可免费用于你的歌曲，包括商业用途。不得转售或登记为自己的作品。","إيقاعات من Lyricist. استخدمها مجانًا في أغانيك، حتى تجاريًا. لا يجوز إعادة بيعها أو تسجيلها باسمك.","Beat milik Lyricist. Gratis untuk lagumu, juga untuk komersial. Tidak boleh dijual ulang atau didaftarkan sebagai milikmu.","Des beats de Lyricist. Utilise-les gratuitement dans tes chansons, même à des fins commerciales. Interdit de les revendre ou de les déposer à ton nom.","Beat di Lyricist. Usali gratis nelle tue canzoni, anche a scopo commerciale. Non si possono rivendere né registrare come propri."],
 no:["No se pudo cargar el beat. Revisa la conexión.","The beat couldn’t load. Check your connection.","伴奏加载失败，请检查网络。","تعذّر تحميل الإيقاع. تحقق من الاتصال.","Beat gagal dimuat. Periksa koneksimu.","Le beat n’a pas pu se charger. Vérifie ta connexion.","Non è stato possibile caricare il beat. Controlla la connessione."],
 t2:["Escribe cuatro versos","Write four lines","写四句歌词","اكتب أربعة أسطر","Tulis empat baris","Écris quatre vers","Scrivi quattro versi"],
 d2:["Contesta con tus palabras. No hace falta que rime.","Answer in your own words. It doesn’t have to rhyme.","用自己的话回答，不必押韵。","أجب بكلماتك. لا يلزم أن تكون مقفّاة.","Jawab dengan kata-katamu. Tidak harus berima.","Réponds avec tes mots. Pas besoin que ça rime.","Rispondi con parole tue. Non serve che faccia rima."],
 v:[["¿Dónde estás?","¿Qué se oye?","¿En quién piensas?","¿Qué le dirías?"],["Where are you?","What can you hear?","Who’s on your mind?","What would you tell them?"],["你在哪里？","你听见了什么？","你在想谁？","你想对TA说什么？"],["أين أنت؟","ماذا تسمع؟","بمن تفكّر؟","ماذا ستقول له؟"],["Kamu di mana?","Apa yang terdengar?","Siapa yang kamu pikirkan?","Apa yang mau kamu katakan?"],["Où es-tu ?","Qu’est-ce qu’on entend ?","À qui penses-tu ?","Que lui dirais-tu ?"],["Dove sei?","Cosa si sente?","A chi pensi?","Cosa gli diresti?"]],
 e:[["Son las tres y sigo en la cocina","La nevera canta más que la radio","Guardo tu taza por si un día subes","Dile a la noche que me dé más tiempo"],["It’s three a.m. and I’m still in the kitchen","The fridge hums louder than the radio","I keep your cup in case you ever come up","Tell the night to lend me some more time"],["凌晨三点我还在厨房","冰箱的声音盖过了收音机","你的杯子我还留着","告诉夜晚再借我一点时间"],["الثالثة ليلًا وما زلت في المطبخ","الثلاجة تغنّي أعلى من الراديو","أحتفظ بكوبك لعلّك تصعد يومًا","قل لليل أن يمنحني وقتًا أكثر"],["Jam tiga pagi dan aku masih di dapur","Kulkas bernyanyi lebih keras dari radio","Cangkirmu kusimpan, siapa tahu kau datang","Bilang pada malam, beri aku waktu lagi"],["Trois heures du matin, je suis encore en cuisine","Le frigo chante plus fort que la radio","Je garde ta tasse au cas où tu monterais","Dis à la nuit de me laisser du temps"],["Sono le tre e sono ancora in cucina","Il frigo canta più della radio","Tengo la tua tazza se un giorno sali","Di’ alla notte che mi dia più tempo"]],
 n2:["Siguiente: grabar","Next: record","下一步：录音","التالي: التسجيل","Berikutnya: rekam","Suite : enregistrer","Avanti: registra"],
 f1:["Te falta un verso","One line to go","还差一句","بقي سطر واحد","Kurang satu baris","Il manque un vers","Ti manca un verso"],fn:["Te faltan {n} versos","{n} lines to go","还差 {n} 句","بقي {n} أسطر","Kurang {n} baris","Il manque {n} vers","Ti mancano {n} versi"],
 t3:["Grábalo","Record it","录下来","سجّلها","Rekam","Enregistre-la","Registralo"],
 d3:["Toca el micro. El beat arranca y cada verso se ilumina cuando te toca. Con auriculares queda mejor.","Tap the mic. The beat starts and each line lights up when it’s your turn. Headphones work best.","点按麦克风。伴奏响起，轮到哪句哪句就亮。戴耳机效果更好。","اضغط الميكروفون. يبدأ الإيقاع ويضيء كل سطر عندما يحين دورك. الأفضل بسماعات.","Ketuk mikrofon. Beat mulai dan tiap baris menyala saat giliranmu. Lebih bagus pakai headphone.","Touche le micro. Le beat démarre et chaque vers s’allume quand c’est à toi. Mieux avec un casque.","Tocca il microfono. Il beat parte e ogni verso si illumina quando tocca a te. Con le cuffie viene meglio."],
 d3b:["Escúchate. Si no te convence, toca el micro y repite.","Listen back. Not happy? Tap the mic and go again.","听一听。不满意就再点麦克风重录。","استمع لنفسك. إن لم يعجبك، اضغط الميكروفون وأعد.","Dengarkan. Kurang puas? Ketuk mikrofon dan ulangi.","Écoute-toi. Pas convaincu ? Touche le micro et recommence.","Ascoltati. Se non ti convince, tocca il microfono e ripeti."],
 n3:["Siguiente: tu vídeo","Next: your video","下一步：你的视频","التالي: الفيديو","Berikutnya: videomu","Suite : ta vidéo","Avanti: il tuo video"],
 t4:["Tu vídeo","Your video","你的视频","الفيديو الخاص بك","Videomu","Ta vidéo","Il tuo video"],
 fi:["Ya tienes tu primera canción","You’ve got your first song","你的第一首歌完成了","أصبحت لديك أغنيتك الأولى","Lagu pertamamu sudah jadi","Tu as ta première chanson","Hai la tua prima canzone"],
 ab:["Abrir mi canción","Open my song","打开我的歌","افتح أغنيتي","Buka laguku","Ouvrir ma chanson","Apri la mia canzone"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,n)=>{const q=P[k][li()];return n==null?q:q.replace("{n}",n).replace("{m}",pasos())};
const pasos=()=>esPro()?4:3,xv=k=>x(esPro()?k:k+"0");
const B=[["reggaeton",["Reggaetón","Reggaeton","雷鬼顿","ريغيتون","Reggaeton","Reggaeton","Reggaeton"],94,"C",16],["hiphop",["Hip hop","Hip hop","嘻哈","هيب هوب","Hip hop","Hip-hop","Hip hop"],92,"F",16],["trap",["Trap","Trap","Trap","تراب","Trap","Trap","Trap"],132,"G",32],["afrobeat",["Afrobeat","Afrobeat","非洲节拍","أفروبيت","Afrobeat","Afrobeat","Afrobeat"],104,"D",16]].map(([id,g,bpm,key,en])=>({id,f:"prim-"+id+"-v1.mp3",g,bpm,key,en,n:8}));
const gn=b=>b.g[li()],nom=b=>x("ej")+" · "+gn(b);
const G={on:"",p:0,au:null,b:"",job:0,ca:"",id:0};window.PRIM=G;
const de=()=>S.songs.find(s=>s.id===(S.prim||{}).s),lin=s=>s.sheets[0].text.split("\n").map(q=>q.trim()).filter(q=>q&&!isTag(q)),beatDe=s=>(s.beats||[]).find(b=>b&&S.lib.some(l=>l.id===b));
const paso=s=>!s||!beatDe(s)?1:lin(s).length<4?2:!(s.takes||[]).some(k=>k.off!=null||k.beat)?3:4;
const cab=(p,d)=>`<div class="uch"><div class="ucg" role="img" aria-label="${x("pa",p)}">${Array.from({length:pasos()},(_,i)=>i+1).map(i=>`<i${i<=p?' class="on"':""}></i>`).join("")}</div><button class="ib" data-a="mclose" aria-label="${x("ce")}">${ic("x")}</button></div><h3 class="uct">${x("t"+p)}</h3>${d?`<p class="ucd">${d}</p>`:""}`;

const RK="lyricist-guia",rl=()=>{try{const r=JSON.parse(localStorage.getItem(RK));if(r&&Array.isArray(r.r)&&Array.isArray(r.q))return r}catch(e){}return{r:[],q:[]}},rs=r=>{try{localStorage.setItem(RK,JSON.stringify(r))}catch(e){}};
const noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true||!!(window.lgFounder&&lgFounder());
let env=false;const manda=async()=>{const q=rl().q,c=window.lyricSB;if(env||!q.length||!c||!navigator.onLine||noMide())return;env=true;
 try{const e=await c.rpc("guia_contar",{p_pasos:q});if(!e.error){const r=rl();r.q=r.q.filter(k=>!q.includes(k));rs(r)}}catch(e){}env=false};
const cuenta=(n,b)=>{if(noMide())return;const r=rl(),k=[];for(let i=1;i<=n;i++)k.push(""+i);if(b&&!r.r.some(q=>q[0]==="b"))k.push("b-"+b);const f=k.filter(q=>!r.r.includes(q));if(!f.length)return;r.r.push(...f);r.q.push(...f);rs(r);manda()};
setTimeout(manda,9000);

const suelta=()=>{const a=G.au;G.au=null;G.b="";if(a){a.pause();if(XT===a)xEnd();a.removeAttribute("src");a.load()}};
const iconos=()=>document.querySelectorAll("#modal [data-a=primoye]").forEach(b=>{const on=!!G.au&&G.b===b.dataset.v&&!G.au.paused;b.innerHTML=ic(on?"pause":"play");b.setAttribute("aria-pressed",on);b.closest(".ucb").classList.toggle("on",G.b===b.dataset.v)});
let onP=null;const onda=id=>(onP||(onP=new Promise(ok=>{const s=document.createElement("script");s.src="./prim-ondas-v1.js";s.onload=()=>ok();s.onerror=()=>{s.remove();onP=null;ok()};document.head.append(s)}))).then(()=>(window.primOndas||{})[id]||"");
const uno=()=>cab(1,x("d1"))+`<div class="ucl">${B.map(b=>`<div class="ucb" data-bk="prim-${b.id}"><span class="slot" aria-hidden="true"><i></i></span><button class="ib" data-a="primoye" data-v="${b.id}" aria-label="${t("play")||"▶"}: ${gn(b)}">${ic("play")}</button><span class="sm1"><b>${gn(b)}</b><span class="mut">${x("ej")}<i class="ucq"> · ${b.bpm} BPM</i></span></span><button class="pill" data-a="primel" data-v="${b.id}"${G.ca?" disabled":""}>${G.ca===b.id?`<i class="ucw"></i>`:""}${x("el")}</button></div>`).join("")}</div><p class="ucn2">${x("us")}</p><button class="pill ucm" data-a="primmio"${G.ca?" disabled":""}>${ic("plus")}${x("mi")}</button>`;
async function monta(l,n,en){const s=de()||{id:uid(),title:x("t"),folder:"",color:"",beats:[null,null,null],sheets:[newSheet()],created:Date.now(),updated:Date.now()};
 if(!S.songs.includes(s))S.songs.push(s);s.beats[0]=l.id;s.lt=s.lt||{};delete s.lt[l.id];if(n)s.lt[l.id]={n,m:[[0,en,""]]};
 S.prim={s:s.id};G.on=s.id;const lb=S.lib.find(q=>q.id===l.id);cuenta(2,(lb&&lb.credit&&lb.credit.prim)||"propio");save();suelta();openSong(s.id);await loadTrack(l.id,true,false);G.p=2;V.modal="prim";modal();if(!loop){G.lp=1;setLoop(true)}try{start()}catch(e){}}

const val=()=>[0,1,2,3].map(i=>{const e=document.getElementById("prv"+i);return e?e.value.replace(/\s+/g," ").trim():""});
const titulo=q=>{if(!q)return x("t");if(q.length<=36)return q;const c=q.slice(0,36),i=c.lastIndexOf(" ");return (i>12?c.slice(0,i):c).replace(/[,;:.\s]+$/,"")};
const faltan=v=>v.filter(q=>!q).length;
const bot2=n=>n?(n===1?x("f1"):x("fn",n)):x("n2");
const dos=()=>{const s=de(),L=lin(s),v=G.v&&G.v.s===s.id?G.v.v:[0,1,2,3].map(i=>L[i]||"");
 return cab(2,x("d2"))+`<div class="ucv">${v.map((q,i)=>`<label><span>${P.v[li()][i]}</span><input id="prv${i}" data-prv="${i}" dir="auto" maxlength="90" autocomplete="off" enterkeyhint="${i<3?"next":"done"}" placeholder="${esc(P.e[li()][i])}" value="${esc(q)}"></label>`).join("")}</div>
 <button class="pri ucn${faltan(v)?" esp":""}" data-a="primgraba"><span>${bot2(faltan(v))}</span></button>`};
const guarda=()=>{const s=de();if(!s||!document.getElementById("prv0"))return;const v=val(),h=s.sheets[0],R=lin(s).slice(4),tx=v.filter(Boolean).concat(R).join("\n");G.v={s:s.id,v};
 if(G.ti===undefined||s.title===G.ti||s.title===x("t"))s.title=G.ti=titulo(v.find(Boolean)||"");if(h.text!==tx)h.text=tx;
 Object.values(s.lt||{}).forEach(d=>{if(d.m.length===1)d.m[0]=[0,d.m[0][1],v.filter(Boolean)[0]||""]});s.updated=Date.now();clearTimeout(G.tg);G.tg=setTimeout(save,400);
 const n=faltan(v),b=document.querySelector("#modal .ucn");if(b){b.classList.toggle("esp",!!n);const q=b.firstElementChild;if(q.textContent!==bot2(n))q.textContent=bot2(n)}};
document.addEventListener("input",e=>{if(e.target.id&&/^prv/.test(e.target.id))guarda()});
document.addEventListener("keydown",e=>{const q=e.target;if(e.key!=="Enter"||!q.id||!/^prv/.test(q.id))return;e.preventDefault();const n=q.dataset.prv!=null&&+q.dataset.prv<3?document.getElementById("prv"+(+q.dataset.prv+1)):null;n?n.focus():q.blur()});

window.IDM=Object.assign(window.IDM||{},{prim:m=>{const p=G.p===2&&de()?2:1;m.innerHTML=`<div class="sheet prim" aria-label="${x("t")}">${p===1?uno():dos()}</div>`;instWire(m);if(p===1){iconos();cuenta(1)}}});

const guiada=()=>G.on&&V.name==="song"&&V.id===G.on&&de();
const c0=window.cabHoja;window.cabHoja=m=>{const g=guiada();if(g){V.tkt="g";if(!TK.wb&&!TK.rec&&!TK.cd)TK.wb=true}c0(m);if(!g)return;
 const h=m.querySelector(".sheet.cab");if(!h)return;h.classList.add("prim");if(TK.rec||TK.cd)return;const k=h.querySelector(".zku");
 h.querySelector(".zkt").outerHTML=cab(3,x(k?"d3b":"d3"));const r=h.querySelector(".rmode");if(r)r.remove();const z=h.querySelector("#zkh");if(z&&k)z.remove();
 const id=k&&k.querySelector("[data-id]").dataset.id;if(id)cuenta(4);if(id)k.insertAdjacentHTML("afterend",`<button class="pri ucn" data-a="primvid" data-v="${id}"><span>${xv("n3")}</span></button>`)};
const f0=IDM.clip;IDM.clip=m=>{f0(m);if(!guiada())return;const h=m.querySelector(".sheet.clip");if(!h)return;h.classList.add("prim");h.firstElementChild.outerHTML=cab(4);
 const z=h.querySelector(".clz");if(!h.querySelector("[data-a=clipsh]"))return;const pr=S.prim;if(!pr.f){pr.f=Date.now();save();cuenta(5)}
 h.querySelector(".uct").textContent=x("fi");z.insertAdjacentHTML("beforeend",`<button class="pill" data-a="primfin">${x("ab")}</button>`)};
const m0=modal;modal=function(){m0.apply(this,arguments);if(V.modal!=="prim"){if(G.au)suelta();if(G.lp){G.lp=0;setLoop(false)}G.v=null}if(!V.modal)G.on="";
 const n=V.modal==="prim"&&V.name!=="song",c=document.body.classList;if(n!==!!G.nn){G.nn=n;if(n)c.add("nonav");else if(V.name!=="song"&&!HZ())c.remove("nonav");xSync()}};

const abre=p=>{const s=de();G.on=s?s.id:"";if(p<3){G.p=p;V.modal="prim";modal()}else if(p===3){if(playing)pause();const d=(s.lt||{})[curId],l=S.lib.find(q=>q.id===curId);try{seekTo(d&&d.m.length&&d.m[0][0]===0&&l&&l.bpm?Math.max(0,d.m[0][1]-8*60/l.bpm):0)}catch(e){}A.takes();const k=(s.takes||[]).slice(-1)[0];if(k){CAB.nu=k.id;modal()}}
 else{const k=[...s.takes].reverse().find(q=>q.off!=null||q.beat);esPro()?A.clip(k.id):acaba(k.id)}};
const acaba=id=>{const r=S.prim;if(!r.f){r.f=Date.now();save();cuenta(5)}G.on="";A.maq(id)};
const nueva=()=>{G.on="";G.p=1;G.ca="";V.modal="prim";modal()};
Object.assign(A,{
 prim:async()=>{if(TK.rec||TK.cd)return;const s=de();if(!s||S.prim.f){nueva();return}const p=paso(s);if(p===1){nueva();return}
  openSong(s.id);const b=beatDe(s);if(curId!==b||!buf)await loadTrack(b,true,false);abre(p)},
 primx:()=>{(S.prim=S.prim||{}).x=Date.now();save();res()},
 primvoz:async id=>{if(TK.rec||TK.cd)return;const s=S.songs.find(q=>q.id===id);if(!s)return;const b=beatDe(s);openSong(id);if(b&&(curId!==b||!buf))await loadTrack(b,true,false);if(V.name!=="song"||V.id!==id||V.modal)return;if(playing)pause();TK.wb=true;A.takes()},
 primoye:(id,v)=>{const b=B.find(q=>q.id===v);if(G.b===v&&G.au){G.au.paused?G.au.play().catch(()=>{}):G.au.pause();return}suelta();
  const a=new Audio("./"+b.f);G.au=a;G.b=v;mediaOwn(a,nom(b));a._xt={name:nom(b),bpm:b.bpm,key:b.key,cover:typeof LOGO!=="undefined"?LOGO:"icon-512.PNG"};
  a._step=d=>A.primoye("",B[(B.indexOf(b)+d+B.length)%B.length].id);["play","pause","ended"].forEach(e=>a.addEventListener(e,()=>{if(G.au===a)iconos()}));
  if(window.beatLate)beatLate(a,{id:"prim-"+v,onda:()=>onda(v),suya:()=>G.au===a});
  a.play().catch(e=>{if(G.au!==a||e&&e.name==="AbortError")return;suelta();iconos();msgErr(x("no"))});iconos()},
 primel:async(id,v)=>{if(G.ca)return;const b=B.find(q=>q.id===v),j=++G.job;if(G.au&&G.b!==v){suelta()}G.ca=v;modal();
  try{let l=S.lib.find(q=>q.credit&&q.credit.prim===v&&!MISS.has(q.id));if(!l||!await aget(l.id)){const r=await fetch("./"+b.f);if(!r.ok)throw 0;const ab=await r.arrayBuffer(),k=ab.slice(0),d=await decAudio(ab),n=uid();const ok=await aput(n,k);if(j!==G.job||V.modal!=="prim"){adel(n);G.ca="";return}
    l={id:n,folder:"",name:nom(b)+" (prod. Lyricist)",bpm:b.bpm,key:b.key,dur:d.duration,pk:mkPeaks(d).filter((_,i)=>i%5===0).map(q=>+q.toFixed(2)),video:false,mime:"audio/mpeg",marks:[],color:"",created:Date.now(),credit:{by:"",name:"Lyricist",prim:v}};S.lib.push(l);if(!ok)msg(t("notsaved"))}
   G.ca="";await monta(l,b.n,+(b.en*60/b.bpm).toFixed(2))}catch(e){console.warn("prim",e);G.ca="";if(V.modal==="prim")modal();msgErr(x("no"))}},
 primmio:()=>pickFile(ACCEPT,async f=>{const n=S.lib.length;suelta();G.ca="-";modal();await upload({target:{files:[f]}});G.ca="";if(S.lib.length>n&&V.modal==="prim")await monta(S.lib[S.lib.length-1],0,0);else if(V.modal==="prim")modal()}),
 primgraba:()=>{guarda();const v=val(),i=v.findIndex(q=>!q);if(i>=0){document.getElementById("prv"+i).focus();return}if(document.activeElement)document.activeElement.blur();save();cuenta(3);render();abre(3)},
 primvid:(id,v)=>{if(esPro()){A.clip(v);return}acaba(v)},
 primfin:()=>A.mclose()});
const cb=A.clipb;A.clipb=()=>guiada()?abre(3):cb();
const dg=A.dgo;A.dgo=function(id,v){const r=dg.apply(this,arguments);if(v==="prim")setTimeout(()=>A.prim(),320);return r};

const apto=()=>!LST()&&!(window.prodOn&&prodOn());
window.primVacia=()=>apto()?`<div class="ucc"><b>${x("t")}</b><p>${xv("d")}</p><div class="emb"><button class="pri" data-a="prim">${x("go")}</button><button class="pill" data-a="newsong">${x("bl")}</button></div></div>`:"";
const aviso=(a,id,tit,q,bt)=>`<div class="ucs"><button class="ucsb" data-a="${a}" data-id="${id}"><span class="sm1"><b>${esc(tit)}</b><span class="mut">${q}</span></span><span class="ucgo">${bt}${ic("next","flip")}</span></button><button class="ib" data-a="primx" aria-label="${x("ce")}">${ic("x")}</button></div>`;
const sinVoz=()=>S.songs.some(s=>(s.takes||[]).length)?null:S.songs.filter(s=>!s.pcDe&&!s._pc&&(+((s.info||{}).status)||0)<3&&beatDe(s)&&(s.sheets||[]).some(h=>(h.text||"").split("\n").filter(q=>q.trim()&&!isTag(q.trim())).length>=4)).sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
window.primSigue=()=>{const q=S.prim||{},s=de();if(!apto()||q.x&&Date.now()-q.x<2592e5)return"";const p=s&&!q.f?paso(s):1;
 if(p>1)return aviso("prim",s.id,s.title,p===4?xv("q4"):x("q"+p),x("sg"));const v=sinVoz();return v?aviso("primvoz",v.id,v.title||t("untitled"),x("qv"),t("rec")):""};
window.primNom=()=>apto()?x("t"):"";
let esp=0;window.primEspera=()=>esp>0;
const w0=welEnd;welEnd=function(done){const v=!!WLC;w0.apply(this,arguments);if(!v||!done||S.songs.length)return;clearInterval(esp);let n=0;
 esp=setInterval(()=>{const fin=()=>{clearInterval(esp);esp=0};if(++n>400||S.songs.length||LST())return fin();
  if(!GUEST&&!S.acctType||document.querySelector("#wel,#tch,#tour,.ovc.in")||V.modal||V.name!=="home")return;fin();if(apto()&&!(window.enlaceVuelve&&enlaceVuelve()))A.prim()},300)};

const Q={
 i:["Móviles que llegan a cada paso de «Tu primera canción».","Phones that reach each step of “Your first song”.","到达“你的第一首歌”每一步的手机数。","الهواتف التي تصل إلى كل خطوة من «أغنيتك الأولى».","Ponsel yang sampai ke tiap langkah “Lagu pertamamu”.","Téléphones qui atteignent chaque étape de « Ta première chanson ».","Telefoni che arrivano a ogni passo di «La tua prima canzone»."],
 p1:["Ven la guía","See the guide","看到引导","يرون الدليل","Melihat panduan","Voient le guide","Vedono la guida"],p2:["Eligen beat","Pick a beat","选择伴奏","يختارون إيقاعًا","Memilih beat","Choisissent un beat","Scelgono un beat"],p3:["Escriben los versos","Write the lines","写好歌词","يكتبون الأسطر","Menulis baris","Écrivent les vers","Scrivono i versi"],p4:["Graban su voz","Record their voice","录制人声","يسجلون صوتهم","Merekam suara","Enregistrent leur voix","Registrano la voce"],p5:["Terminan el vídeo","Finish the video","完成视频","ينهون الفيديو","Menyelesaikan video","Terminent la vidéo","Finiscono il video"],
 d:["{n} días","{n} days","{n} 天","{n} يومًا","{n} hari","{n} jours","{n} giorni"],
 c:["Donde más gente se queda","Where most people stop","最多人停下的地方","حيث يتوقف أكثر الناس","Tempat paling banyak berhenti","Là où le plus de gens s’arrêtent","Dove si ferma più gente"],
 ca:["{a}: solo {b} de {n}","{a}: only {b} of {n}","{a}：{n} 人中仅 {b} 人","{a}: {b} فقط من {n}","{a}: hanya {b} dari {n}","{a} : seulement {b} sur {n}","{a}: solo {b} su {n}"],
 b:["Beat que eligen","Beat they pick","选择的伴奏","الإيقاع الذي يختارونه","Beat yang dipilih","Beat choisi","Beat che scelgono"],bp:["Un beat suyo","Their own beat","自己的伴奏","إيقاع خاص بهم","Beat sendiri","Leur propre beat","Un loro beat"],
 v:["Aún no hay datos. Empezarán a salir cuando alguien abra la guía.","No figures yet. They’ll show up once someone opens the guide.","暂无数据。有人打开引导后就会显示。","لا توجد أرقام بعد. ستظهر عندما يفتح أحدهم الدليل.","Belum ada data. Akan muncul saat ada yang membuka panduan.","Pas encore de chiffres. Ils apparaîtront quand quelqu’un ouvrira le guide.","Ancora nessun dato. Inizieranno ad apparire quando qualcuno aprirà la guida."],
 po:["Con menos de 20 móviles, tómalo solo como una pista.","With fewer than 20 phones, treat this only as a hint.","少于 20 部手机时，仅供参考。","مع أقل من 20 هاتفًا، اعتبرها مجرد إشارة.","Dengan kurang dari 20 ponsel, anggap ini hanya petunjuk.","Avec moins de 20 téléphones, ce n’est qu’un indice.","Con meno di 20 telefoni, prendilo solo come un indizio."],
 e:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible.","Non è stato possibile caricare."],re:["Reintentar","Try again","重试","إعادة المحاولة","Coba lagi","Réessayer","Riprova"],
 n:["Solo totales: no se guarda quién es nadie. Tu cuenta no cuenta, ni quien pide que no se le mida.","Totals only: nobody is identified. Your account isn’t counted, nor anyone who asks not to be measured.","仅为总数，不记录任何人的身份。不计入你的账户，也不计入要求不被统计的人。","مجاميع فقط: لا يُسجَّل من يكون أي شخص. لا يُحتسب حسابك ولا من يطلب عدم قياسه.","Hanya total: tidak mencatat siapa pun. Akunmu tidak dihitung, begitu juga yang meminta tidak diukur.","Seulement des totaux : personne n’est identifié. Ton compte n’est pas compté, ni ceux qui refusent la mesure.","Solo totali: non si salva chi è nessuno. Il tuo account non conta, né chi chiede di non essere misurato."]};
const y=(k,o)=>Q[k][li()].replace(/\{(\w)\}/g,(m,c)=>o&&o[c]!=null?o[c]:m),R={d:30,D:{},e:0,j:0};
const trae=async()=>{const d=R.d,j=++R.j;R.e=0;try{const r=await window.lyricSB.rpc("guia_resumen",{p_dias:d});if(r.error)throw r.error;const o={};(r.data||[]).forEach(q=>o[q.paso]=+q.n);R.D[d]=o}catch(e){if(j===R.j)R.e=1}
 if(j===R.j){const c=document.getElementById("grc");if(c)c.innerHTML=cuerpo()}};
const num=n=>n.toLocaleString(typeof LC!=="undefined"?LC[L]:undefined),barra=(l,n,max,s)=>`<div class="grf"><span class="grl">${l}</span><span class="grn"><b>${num(n)}</b>${s?`<small>${s}</small>`:""}</span><span class="grb"><i style="width:${max?Math.round(n/max*1000)/10:0}%"></i></span></div>`;
const cuerpo=()=>{const o=R.D[R.d];if(R.e&&!o)return`<p class="mut">${y("e")}</p><button class="pill" data-a="primrec" data-v="${R.d}">${y("re")}</button>`;if(!o)return`<p class="mut grw"><i class="ucw"></i></p>`;
 const v=[1,2,3,4,5].map(i=>o[i]||0),t0=v[0];if(!t0)return`<p class="mut">${y("v")}</p>`;
 let pe=-1,mx=0;for(let i=1;i<5;i++){const q=v[i-1]-v[i];if(q>mx){mx=q;pe=i}}
 const bs=[...B.map(b=>[gn(b),o["b-"+b.id]||0]),[y("bp"),o["b-propio"]||0]].sort((a,b)=>b[1]-a[1]),bt=bs.reduce((a,b)=>a+b[1],0);
 return (pe>0?`<div class="grc"><span>${y("c")}</span><b>${y("ca",{a:y("p"+(pe+1)),b:num(v[pe]),n:num(v[pe-1])})}</b></div>`:"")+v.map((n,i)=>barra(y("p"+(i+1)),n,t0,Math.round(n/t0*100)+" %")).join("")+(t0<20?`<p class="mut">${y("po")}</p>`:"")+(bt?`<p class="grh">${y("b")}</p>`+bs.map(([l,n])=>barra(l,n,bs[0][1],"")).join(""):"")};
window.primPanel=()=>{if(!(window.lgFounder&&lgFounder()))return"";setTimeout(trae,0);
 return`<div class="card bkc"><p>${y("i")}</p><div class="row grd" role="group">${[7,30,180].map(d=>`<button class="pill${d===R.d?" on":""}" data-a="primrec" data-v="${d}" aria-pressed="${d===R.d}">${y("d",{n:num(d)})}</button>`).join("")}</div><div id="grc" class="grx" aria-live="polite">${cuerpo()}</div><p class="mut grp0">${y("n")}</p></div>`};
A.primrec=(id,v)=>{R.d=+v;document.querySelectorAll(".grd .pill").forEach(b=>{const on=b.dataset.v===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});const c=document.getElementById("grc");R.e=0;if(c)c.innerHTML=cuerpo();trae()};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{const K="lyr-giro",DOE=window.DeviceOrientationEvent,hay=!!DOE&&navigator.maxTouchPoints>0,TX={
 t:["Movimiento 3D","3D motion","3D 动态","حركة ثلاثية الأبعاد","Gerak 3D","Mouvement 3D","Movimento 3D"],
 d:["Inclina el móvil y la barra y el reproductor se mueven y cambian de luz.","Tilt your phone and the bar and player move and catch the light.","倾斜手机，导航栏和播放器会随之移动并变换光影。","أمِل هاتفك فيتحرك الشريط والمشغّل ويتغير ضوؤهما.","Miringkan ponsel: bilah dan pemutar bergerak dan berganti cahaya.","Inclinez le téléphone : la barre et le lecteur bougent et changent de lumière.","Inclina il telefono e la barra e il lettore si muovono e cambiano luce."],
 n:["El móvil no ha dado permiso para usar el movimiento.","Your phone didn’t allow motion access.","手机未允许使用动作传感器。","لم يسمح الهاتف باستخدام الحركة.","Ponsel tidak mengizinkan akses gerak.","Le téléphone n’a pas autorisé l’accès au mouvement.","Il telefono non ha dato il permesso di usare il movimento."]};
let on=false,viva=false,raf=0,bx=null,by=null,tx=0,ty=0,x=0,y=0,tp=0,P=[];
const guarda=v=>{try{v?localStorage.setItem(K,"1"):localStorage.removeItem(K)}catch(e){}},puesto=()=>{try{return localStorage.getItem(K)==="1"}catch(e){return false}},cap=(v,m)=>v>m?m:v<-m?-m:v;
const piezas=()=>{const a=document.querySelector("#player .lqp"),n=document.querySelector("#bar .nav"),c=n&&n.querySelector(".nclip");if(P.length&&P.every(p=>p.e.isConnected&&p.i.isConnected)&&P.length===(!!a+!!c))return P;
 P=[];[[a,a],[n,n]].forEach(([e,h])=>{if(!e||!h)return;const q=k=>{let l=h.querySelector(":scope>.mqluz."+k);if(!l){l=document.createElement("i");l.className="mqluz mq-"+k;l.setAttribute("aria-hidden","true");h.append(l)}return l};P.push({e,c:q("c"),i:q("i"),d:q("d"),m:e===a?[...a.querySelectorAll(":scope>.lqhd,:scope>.lqkeys,:scope>.lqpos")]:[]})});return P};
const pinta=()=>{const B=document.body.classList,mueve=!B.contains("lqmv")&&!B.contains("lqdrag"),giro=mueve&&!RMQ.matches&&(x||y)?`perspective(900px) rotateX(${(-y*3.2).toFixed(2)}deg) rotateY(${(x*4).toFixed(2)}deg)`:"";
 for(const p of piezas()){p.e.style.transform=giro;p.c.style.opacity=(1-Math.abs(x)).toFixed(3);for(const m of p.m)m.style.translate=giro?`${(x*1.6).toFixed(2)}px ${(y*1.2).toFixed(2)}px`:"";p.i.style.opacity=Math.max(0,x).toFixed(3);p.d.style.opacity=Math.max(0,-x).toFixed(3)}if(window.llGiro&&!RMQ.matches)llGiro(x*.7,y*.7);if(window.micGiro&&!RMQ.matches)micGiro(x,y)};
const paso=n=>{raf=0;x+=(tx-x)*.14;y+=(ty-y)*.14;const q=Math.abs(tx-x)+Math.abs(ty-y)<.004;if(q){x=tx;y=ty;if(Math.abs(x)+Math.abs(y)<.006)x=y=0}if(q||RIT.va(n))pinta();if(!q&&viva)raf=requestAnimationFrame(paso)};
const lee=e=>{if(document.hidden||e.gamma==null||e.beta==null)return;let g=e.gamma,b=e.beta;const a=(screen.orientation&&screen.orientation.angle)||window.orientation||0;if(a===90){const t=g;g=b;b=-t}else if(a===-90||a===270){const t=g;g=-b;b=t}
 const n=e.timeStamp||performance.now(),dt=Math.min(.2,Math.max(0,(n-tp)/1000));tp=n;if(bx===null||Math.abs(g-bx)>70||Math.abs(b-by)>70){bx=g;by=b}const k=1-Math.exp(-dt/5);bx+=(g-bx)*k;by+=(b-by)*k;
 const nx=cap((g-bx)/20,1),ny=cap((b-by)/20,1);if(Math.abs(nx-tx)+Math.abs(ny-ty)<.012)return;tx=nx;ty=ny;if(!raf)raf=requestAnimationFrame(paso)};
const para=()=>{viva=false;removeEventListener("deviceorientation",lee);cancelAnimationFrame(raf);raf=0;x=y=tx=ty=0;bx=null;if(window.micGiro)micGiro(0,0);P.forEach(p=>{p.e.style.transform="";p.m.forEach(m=>m.style.translate="");p.c.remove();p.i.remove();p.d.remove()});P=[];document.documentElement.classList.remove("mqgiro")};
const arranca=()=>{if(viva)return;viva=true;bx=null;document.documentElement.classList.add("mqgiro");addEventListener("deviceorientation",lee);pinta()};
const pide=()=>typeof DOE.requestPermission==="function"?DOE.requestPermission().then(r=>r==="granted"):Promise.resolve(true);
const boton=()=>{document.querySelectorAll('[data-a="giro"]').forEach(b=>{b.classList.toggle("on",on);b.setAttribute("aria-checked",on)})};
window.giro3d={hay,on:()=>on,txt:k=>TX[k][L]||TX[k][0]};
if(!hay)return;on=puesto();
A.giro=()=>{if(on){on=false;guarda(0);para();boton();return}
 pide().then(ok=>{if(ok){on=true;guarda(1);arranca()}else msg(giro3d.txt("n"));boton()},()=>{msg(giro3d.txt("n"));boton()})};
if(on){if(typeof DOE.requestPermission!=="function")arranca();
 else{const f=()=>{removeEventListener("click",f,true);if(on&&!viva)pide().then(ok=>{if(ok&&on)arranca();else if(!ok){on=false;guarda(0);boton()}},()=>{})};addEventListener("click",f,true)}}
new MutationObserver(()=>{if(viva)pinta()}).observe(document.body,{attributes:true,attributeFilter:["class"]})})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{const K="lyr-barra",R=document.documentElement,TX={
 t:["Material de la barra","Bar material","导航栏材质","خامة الشريط","Bahan bilah","Matière de la barre","Materiale della barra"],
 d:["Bajo el cristal, con los iconos grabados. El terciopelo usa el color de tu vitrina.","Under the glass, with engraved icons. Velvet uses your showcase color.","置于玻璃之下，图标为压印效果。天鹅绒使用你展示柜的颜色。","تحت الزجاج بأيقونات محفورة. يأخذ المخمل لون خزانة العرض لديك.","Di bawah kaca, dengan ikon berukir. Beludru memakai warna etalase Anda.","Sous le verre, avec des icônes gravées. Le velours prend la couleur de votre vitrine.","Sotto il vetro, con le icone incise. Il velluto usa il colore della tua vetrina."],
 nogal:["Nogal","Walnut","胡桃木","خشب الجوز","Kenari","Noyer","Noce"],
 terciopelo:["Terciopelo","Velvet","天鹅绒","مخمل","Beludru","Velours","Velluto"],
 cuero:["Cuero","Leather","皮革","جلد","Kulit","Cuir","Cuoio"],
 piano:["Negro piano","Piano black","钢琴黑","أسود البيانو","Hitam piano","Noir piano","Nero pianoforte"],
 no:["No se ha podido cargar. Prueba con conexión.","Couldn’t load it. Try again online.","无法加载，请联网后重试。","تعذّر التحميل. حاول مع اتصال بالإنترنت.","Gagal memuat. Coba lagi saat daring.","Chargement impossible. Réessayez en ligne.","Non è stato possibile caricarlo. Prova con la connessione."]};
const MT=["nogal","terciopelo","cuero","piano"];let mat="nogal";try{const v=localStorage.getItem(K);if(MT.includes(v))mat=v}catch(e){}
const amb=()=>{const b=document.querySelector("#player .lqp");if(b&&!b.querySelector(":scope>.lqamb")){b.insertAdjacentHTML("afterbegin",'<i class="lqamb" aria-hidden="true"></i><i class="lqamb som" aria-hidden="true"></i>')}};
const FT={},trae=c=>FT[c]||(FT[c]=Promise.all(["tela","sello","lampara"].map(k=>{const i=new Image;i.src=`./tex-${k}${c}-v1.webp`;return i.decode()})).catch(e=>{delete FT[c];throw e}));
const pon=c=>{if((R.dataset.barra||"")===c)return;if(c){amb();R.dataset.barra=c}else delete R.dataset.barra};
const quiere=()=>mat==="nogal"?"":mat==="terciopelo"?texSaved():mat,pinta=av=>{const c=quiere();document.querySelectorAll(".brm").forEach(b=>{b.dataset.vel=texSaved()});if(!c)pon("");else if(R.dataset.barra!==c)trae(c).then(()=>{if(quiere()===c)pon(c)},()=>{if(av&&quiere()===c)msg(barra.txt("no"))})};
addEventListener("online",()=>pinta());
window.barra={mat:()=>mat,pinta,txt:k=>TX[k][L]||TX[k][0],
 card:()=>`<div class="card brm" data-vel="${texSaved()}"><b>${barra.txt("t")}</b><small>${barra.txt("d")}</small><div class="brg" role="group" aria-label="${esc(barra.txt("t"))}">${MT.map(m=>`<button type="button" class="brb" data-a="barra" data-v="${m}" aria-pressed="${m===mat}"><i></i><span>${barra.txt(m)}</span></button>`).join("")}</div></div>`};
A.barra=(id,v)=>{if(!MT.includes(v)||v===mat)return;mat=v;try{v==="nogal"?localStorage.removeItem(K):localStorage.setItem(K,v)}catch(e){}pinta(1);
 document.querySelectorAll(".brb").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===mat))};
pinta();addEventListener("load",()=>{if(mat!=="nogal")amb()},{once:true})})();
(()=>{let q=null,raf=0;const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const pinta=()=>{raf=0;const o=q;if(!o)return;const f=o.f.toFixed(2),r=o.g.toFixed(2);if(o.pf!==f||o.pr!==r){o.pf=f;o.pr=r;[o.l,o.b].forEach(n=>{n.style.setProperty("--hf",f);n.style.setProperty("--hr",r)})}
  if(o.f<o.tope){if(performance.now()-o.u>90)o.f=Math.min(o.tope,o.f+.02);pide()}};
const pide=()=>{if(!raf)raf=requestAnimationFrame(pinta)};
const lee=(fz,rad)=>{const o=q;if(!o)return;
  if(fz>0){if(o.f0==null)o.f0=fz;if(fz!==o.f0||fz<1&&fz!==.5)o.real=true;if(o.real&&fz!==o.fz){o.fz=fz;o.u=performance.now();o.f=lim((fz-.06)/.55);o.tope=lim(o.f+.3)}}
  if(rad>1){if(!o.r0)o.r0=rad;o.g=lim((rad-9)/20,.15);if(!o.real&&rad>o.r0*1.06)o.f=Math.max(o.f,lim(.5+(rad/o.r0-1)*1.3))}
  if(o.real&&!(rad>1))o.g=lim(.3+o.f*.7);pide()};
const otras=(l,si)=>document.querySelectorAll("#bar .nlit").forEach(n=>{n.classList.toggle("cede",si&&(n!==l||!!V.menu))});
const fin=()=>{if(!q)return;const o=q;q=null;setTimeout(()=>{if(q&&q.b===o.b)return;o.b.classList.remove("pulsa");o.l.classList.remove("pulsa");setTimeout(()=>{if(!q)otras(o.l,!!V.menu)},90)},Math.max(0,120-(performance.now()-o.t)))};
document.addEventListener("pointerdown",e=>{if(e.button||!e.isPrimary)return;const b=e.target.closest&&e.target.closest("#bar .nav>:is(.nb1,.plus)"),l=b&&b._l;if(!l)return;fin();q={b,l,t:performance.now(),r:b.getBoundingClientRect(),u:0,f:.5,g:.5,tope:.85};b.classList.add("pulsa");l.classList.add("pulsa");otras(l,true);
  lee(e.pointerType==="mouse"?0:e.pressure,e.pointerType==="touch"?Math.max(e.width,e.height)/2:0)},{passive:true});
document.addEventListener("pointermove",e=>{if(!q||!e.isPrimary)return;const r=q.r,m=12;if(e.clientX<r.left-m||e.clientX>r.right+m||e.clientY<r.top-m||e.clientY>r.bottom+m)return fin();
  if(e.pointerType!=="mouse")lee(e.pressure,e.pointerType==="touch"?Math.max(e.width,e.height)/2:0)},{passive:true});
["touchstart","touchmove","touchforcechange"].forEach(k=>document.addEventListener(k,e=>{const t=q&&e.touches[0];if(t)lee(t.force||0,Math.max(t.radiusX||0,t.radiusY||0))},{passive:true}));
["pointerup","pointercancel","blur"].forEach(k=>addEventListener(k,fin,{passive:true,capture:true}))})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const P={
 h:["Espacio en la nube","Cloud space","云端空间","مساحة السحابة","Ruang cloud","Espace cloud","Spazio nel cloud"],
 de:["{a} de {b}","{a} of {b}","{a} / {b}","{a} من {b}","{a} dari {b}","{a} sur {b}","{a} di {b}"],
 sin:["{a} · sin tope","{a} · no limit","{a} · 无上限","{a} · بلا حد","{a} · tanpa batas","{a} · sans limite","{a} · senza limite"],
 d:["Tus beats, tomas y portadas, guardados por si cambias de móvil.","Your beats, takes and covers, kept safe if you change phones.","你的伴奏、录音和封面都有备份，换手机也不会丢。","بيتاتك وتسجيلاتك وأغلفتك محفوظة إن غيّرت هاتفك.","Beat, rekaman, dan sampulmu tersimpan kalau ganti ponsel.","Tes beats, prises et pochettes, à l’abri si tu changes de téléphone.","I tuoi beat, take e copertine, salvati nel caso cambi telefono."],
 casi:["Te queda poco sitio. Quita lo que no uses.","You’re running low. Remove what you don’t use.","空间所剩不多，可删除不用的内容。","بقيت مساحة قليلة. احذف ما لا تستخدمه.","Ruang hampir habis. Hapus yang tidak dipakai.","Il reste peu de place. Retire ce que tu n’utilises pas.","Ti resta poco spazio. Togli quello che non usi."],
 lleno:["Está lleno. Lo nuevo se queda solo en este dispositivo hasta que hagas sitio.","It’s full. New audio stays only on this device until you make room.","空间已满。腾出空间前，新音频只保存在此设备。","امتلأت. يبقى الجديد على هذا الجهاز فقط حتى تفسح مكانًا.","Sudah penuh. Audio baru hanya tersimpan di perangkat ini sampai ada ruang.","C’est plein. Le nouveau reste seulement sur cet appareil jusqu’à ce que tu fasses de la place.","È pieno. Le novità restano solo su questo dispositivo finché non fai spazio."],
 mas:["Lo que más ocupa","What takes the most","占用最多","الأكثر استهلاكًا","Yang paling besar","Ce qui prend le plus","Cosa occupa di più"],
 pap:["En la papelera","In the trash","回收站中","في المهملات","Di sampah","Dans la corbeille","Nel cestino"],
 papD:["Sigue ocupando sitio hasta que se borre del todo.","It still takes space until it’s deleted for good.","彻底删除前仍占用空间。","يظل يشغل مساحة حتى يُحذف نهائيًا.","Masih memakai ruang sampai dihapus permanen.","Ça occupe encore de la place jusqu’à la suppression définitive.","Continua a occupare spazio finché non si elimina del tutto."],
 pub:["Publicados y colaboraciones","Published and collabs","已发布与合作","المنشور والتعاونات","Terbitan dan kolaborasi","Publiés et collaborations","Pubblicati e collaborazioni"],
 otr:["Portadas y otros","Covers and others","封面及其他","الأغلفة وغيرها","Sampul dan lainnya","Pochettes et autres","Copertine e altro"],
 seg:["¿Seguro?","Sure?","确定？","متأكد؟","Yakin?","Sûr ?","Sicuro?"],
 fin:["Borrar del todo","Delete for good","彻底删除","حذف نهائي","Hapus permanen","Supprimer définitivement","Elimina del tutto"],
 no:["No se ha podido mirar ahora.","Couldn’t check right now.","暂时无法查看。","تعذّر الفحص الآن.","Belum bisa diperiksa sekarang.","Vérification impossible pour l’instant.","Ora non è stato possibile controllare."],
 vac:["Aún no hay nada en la nube.","Nothing in the cloud yet.","云端还没有内容。","لا شيء في السحابة بعد.","Belum ada apa-apa di cloud.","Rien dans le cloud pour l’instant.","Ancora niente nel cloud."],
 av:["Has usado el {n} % de tu espacio en la nube.","You’ve used {n}% of your cloud space.","你已使用 {n}% 的云端空间。","استخدمت {n}% من مساحتك في السحابة.","Kamu sudah memakai {n}% ruang cloud.","Tu as utilisé {n} % de ton espace cloud.","Hai usato il {n} % del tuo spazio nel cloud."],
 q:["Te quedan {a}","{a} left","还剩 {a}","بقي لك {a}","Sisa {a}","Il te reste {a}","Ti restano {a}"],
 mm:["Ver más","Show more","显示更多","عرض المزيد","Lihat lainnya","Voir plus","Mostra altro"],
 ver:["Ver","See","查看","عرض","Lihat","Voir","Vedi"]};
const x=(k,o)=>{const l=S.lang|0;let q=P[k][l>=0&&l<7?l:0];for(const n in o||{})q=q.replace("{"+n+"}",o[n]);return q};
const E={n:40,d:null,t:0,u:"",job:null,mal:false,cf:"",de:""};
const quien=()=>!GUEST&&typeof UID!=="undefined"&&UID||"";
const peso=b=>{const m=b/1048576,g=m/1024,u=S.lang===5?["Go","Mo"]:["GB","MB"],n=(v,d)=>v.toLocaleString(["es","en","zh","ar-u-nu-latn","id","fr","it"][S.lang|0]||"es",{maximumFractionDigits:d});return`\u2066${g>=1?n(g,1)+" "+u[0]:n(m<10&&m>0?Math.max(.1,m):m,m<10?1:0)+" "+u[1]}\u2069`};
const parte=()=>E.d&&E.d.tope?Math.min(1,E.d.usado/E.d.tope):0;
async function mira(ya){const u=quien();if(!u||!window.lyricSB)return null;if(E.u!==u){E.d=null;E.t=0;E.u=u}
 if(!ya&&E.d&&Date.now()-E.t<6e4)return E.d;if(E.job)return E.job;
 return E.job=(async()=>{try{const r=await lyricSB.rpc("mi_espacio");if(r.error||!r.data)throw 0;if(quien()!==u)return null;E.d=r.data;E.t=Date.now();E.mal=false}catch(e){E.mal=true}finally{E.job=null}pinta();return E.d})()}
const cifra=()=>E.d?x(E.d.tope==null?"sin":"de",{a:peso(E.d.usado),b:peso(E.d.tope||0)}):E.mal?x("no"):"…";
const barra=()=>`<div class="gbm espb${E.d&&E.d.tope==null?" libre":""}" style="--v:${E.d?Math.max(E.d.usado?.012:0,parte()).toFixed(3):0}" aria-hidden="true"><i></i></div>`;
const dato=()=>`<span class="espt"><b>${x("h")}</b><span class="mut">${cifra()}</span></span>${barra()}${parte()>=.8?`<span class="mut hn">${x(parte()>=1?"lleno":"casi")}</span>`:""}`;
window.espFila=()=>{if(!quien())return"";queueMicrotask(()=>mira());return`<div class="espf" role="button" tabindex="0" data-a="esp" data-v="t" aria-label="${x("h")}">${dato()}</div>`};
function pinta(){document.querySelectorAll(".espf").forEach(e=>{e.innerHTML=dato()});if(V.modal==="esp")modal()}

function reparte(){const lib=new Map(S.lib.map(l=>[l.id,l])),tk=new Map(),ba=new Map();
 S.songs.forEach(s=>(s.takes||[]).forEach(k=>tk.set("take-"+k.id,{k,s})));
 S.trash.forEach(it=>{const d=it.data||{};if(it.kind==="audio")ba.set(d.id,it);else if(it.kind==="take")ba.set("take-"+d.id,it);else if(it.kind==="song")(d.takes||[]).forEach(k=>ba.set("take-"+k.id,it))});
 const L=[],T=new Map();let pub=0,otr=0;
 for(const{k,b}of E.d.lista||[]){const i=k.indexOf("/"),a=k.slice(0,i),n=k.slice(i+1);
  if(a!=="library"||n.startsWith("pc-")){pub+=b;continue}
  if(tk.has(n)){const q=tk.get(n);L.push({n,b,i:"mic",t:q.k.name,s:q.s.title||t("untitled")})}
  else if(lib.has(n)){const l=lib.get(n);L.push({n,b,i:l.video?"video":"wave",t:l.name,s:(l.bpm?l.bpm+" BPM":"")||t("oneAudio")})}
  else if(ba.has(n)){const it=ba.get(n),q=T.get(it.id)||{it,b:0};q.b+=b;T.set(it.id,q)}
  else otr+=b}
 return{L,T:[...T.values()].sort((a,b)=>b.b-a.b),pub,otr}}
const linea=(i,ti,su,b,bo)=>`<div class="espl${bo?"":" solo"}"><span class="tile" style="background:var(--surf2);color:var(--ac)">${ic(i)}</span><span class="sm1"><b dir="auto">${esc(ti||t("untitled"))}</b>${su?`<span class="mut" dir="auto">${esc(su)}</span>`:""}</span><b class="espn">${peso(b)}</b>${bo||"<i></i>"}</div>`;
window.IDM=window.IDM||{};
IDM.esp=m=>{const o=m.querySelector(".espv"),y=o?o.scrollTop:0,y2=o?o.parentNode.scrollTop:0,R=E.d?reparte():null;
 const cu=!R?`<p class="mut">${E.mal?x("no"):"…"}</p>`:!R.L.length&&!R.T.length&&!R.pub&&!R.otr?`<p class="mut">${x("vac")}</p>`:
 (R.T.length?`<section><h4>${x("pap")}</h4><p class="mut hn">${x("papD")}</p>${R.T.map(q=>linea("trash",q.it.data.title||q.it.data.name,"",q.b,`<button class="${E.cf===q.it.id?"pill on":"ib"}" data-a="espx" data-v="${q.it.id}" aria-label="${x("fin")}">${E.cf===q.it.id?x("seg"):ic("x")}</button>`)).join("")}</section>`:"")
 +(R.L.length?`<section><h4>${x("mas")}</h4>${R.L.slice(0,E.n).map(q=>linea(q.i,q.t,q.s,q.b,`<button class="ib" data-a="espq" data-v="${q.n}" aria-label="${t("del")}">${ic("trash")}</button>`)).join("")}${R.L.length>E.n?`<button class="pill espm" data-a="espm"><span>${x("mm")}</span></button>`:""}</section>`:"")
 +(R.pub||R.otr?`<section>${R.pub?linea("globe",x("pub"),"",R.pub):""}${R.otr?linea("image",x("otr"),"",R.otr):""}</section>`:"");
 m.innerHTML=`<div class="sheet esps" aria-label="${x("h")}"><div class="row zkt">${E.de==="t"?`<button class="ib" data-a="espat" aria-label="${t("back")}">${ic("back","flip")}</button>`:""}<b class="sm1">${x("h")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div><div class="espc"><div class="espt"><b class="espg">${cifra()}</b>${E.d&&E.d.elite?`<span class="espe">Elite</span>`:""}</div>${barra()}<p class="mut hn">${parte()>=.8?x(parte()>=1?"lleno":"casi"):(E.d&&E.d.elite&&E.d.tope?x("q",{a:peso(E.d.tope-E.d.usado)})+". ":"")+x("d")}</p></div><div class="espv">${cu}</div></div>`;
 if(y)m.querySelector(".espv").scrollTop=y;if(y2)m.querySelector(".esps").scrollTop=y2};
const luego=()=>{clearTimeout(E.w);E.w=setTimeout(()=>mira(true),1600)};
Object.assign(A,{
 esp:(id,v)=>{if(V.modal!=="esp")E.de=v==="t"||V.modal==="takes"?"t":"";E.cf="";E.n=40;V.modal="esp";modal();mira(true)},
 espm:()=>{E.n+=60;modal()},
 espat:()=>{V.modal="takes";V.tkt="t";modal()},
 espq:(id,v)=>{if(v.startsWith("take-")){const i=v.slice(5),s=S.songs.find(s=>(s.takes||[]).some(k=>k.id===i));if(!s)return;const n=s.takes.findIndex(k=>k.id===i);if(TK.pid===i||TK.pb)stopTake();try{mqQuita(i)}catch(e){}const e=toTrash("take",s.takes.splice(n,1)[0],{songId:s.id,idx:n});s.updated=Date.now();save();msg(t("movedTrash"),()=>{restoreTrash(e.id);if(V.modal==="esp")modal()})}
  else A.ldel(null,v);if(V.modal==="esp")modal()},
 espx:(id,v)=>{if(E.cf!==v){E.cf=v;modal();return}E.cf="";const n=S.trash.findIndex(q=>q.id===v);if(n>=0){purgeItem(S.trash.splice(n,1)[0]);save()}if(E.d){const R=reparte();E.d.lista=E.d.lista.filter(q=>{const k=q.k.slice(q.k.indexOf("/")+1);return!q.k.startsWith("library/")||R.L.some(z=>z.n===k)||S.trash.some(it=>["take-"+(it.data||{}).id,(it.data||{}).id].includes(k)||(it.data&&it.data.takes||[]).some(z=>"take-"+z.id===k))||k.startsWith("cov")||k.startsWith("pc-")})}modal();luego()}
});
window.espLleno=()=>{msgErr(t("quotaFull"),()=>A.esp(),x("ver"));E.t=0};
window.espSube=()=>{E.t=0;clearTimeout(E.v);E.v=setTimeout(async()=>{const d=await mira(true),p=parte();if(!d||p<.8||p>=1)return;const K="lyricist-esp80-"+quien();let u=0;try{u=+localStorage.getItem(K)||0}catch(e){}
 if(Date.now()-u<2592e5||TK.rec||TK.cd)return;try{localStorage.setItem(K,Date.now())}catch(e){}msg(x("av",{n:Math.floor(p*100)}),()=>A.esp(),x("ver"))},5000)};
window.espTxt=()=>({t:x("h"),v:E.d&&E.u===quien()?peso(E.d.usado):""});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
