/* ===== La mejor toma, verso a verso =====
   Varias tomas sobre el mismo beat: de cada verso se elige la toma que mejor salió y se unen en una nueva.
   El corte entre dos tomas busca el silencio más cercano al cambio de verso; las originales no se tocan. */
"use strict";
(()=>{
const P={
 h:["Mejor toma","Best take","最佳录音","أفضل تسجيل","Rekaman terbaik","Meilleure prise"],
 d:["Elige en cada verso la toma que mejor salió. Al tocarla, la oyes.","Pick the best take for each line. Tap one to hear it.","为每一句选择最好的录音，点按即可试听。","اختر لكل سطر أفضل تسجيل. المسه لتسمعه.","Pilih rekaman terbaik untuk tiap baris. Ketuk untuk mendengar.","Choisis la meilleure prise pour chaque vers. Touche-la pour l’écouter."],
 all:["Usar en todos los versos","Use on every line","用于所有句子","استخدمه في كل الأسطر","Pakai di semua baris","Utiliser sur tous les vers"],
 max:["Se usan las {n} últimas tomas de este beat.","Using the last {n} takes on this beat.","使用此伴奏的最近 {n} 次录音。","تُستخدم آخر {n} تسجيلات على هذا البيت.","Memakai {n} rekaman terakhir di beat ini.","Les {n} dernières prises sur ce beat sont utilisées."],
 no:["Sin grabar","Not recorded","未录音","غير مسجّل","Belum direkam","Non enregistré"],
 tr:["Tramo","Section","片段","مقطع","Bagian","Passage"],
 oye:["Escuchar","Listen","试听","استمع","Dengar","Écouter"],
 prep:["Uniendo…","Joining…","正在拼接…","جارٍ الدمج…","Menyatukan…","Assemblage…"],
 carga:["Abriendo las tomas…","Opening the takes…","正在打开录音…","جارٍ فتح التسجيلات…","Membuka rekaman…","Ouverture des prises…"],
 une:["Unir y guardar","Join and save","拼接并保存","ادمج واحفظ","Gabungkan dan simpan","Assembler et enregistrer"],
 keep:["Se guarda como una toma nueva.","Saved as a new take.","保存为新的录音。","يُحفظ كتسجيل جديد.","Disimpan sebagai rekaman baru.","Enregistrée comme nouvelle prise."],
 bad:["No se han podido unir las tomas.","Could not join the takes.","无法拼接录音。","تعذّر دمج التسجيلات.","Rekaman tidak bisa digabung.","Impossible d’assembler les prises."],
 tk:["Toma {n}","Take {n}","录音 {n}","تسجيل {n}","Rekaman {n}","Prise {n}"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<6?l:0];return n==null?q:q.replace("{n}",n)};
const MAX=6,H=.02,F=.014,E={sid:"",key:"",K:[],V:[],sel:[],job:0,au:null,url:"",id:"",w:0,mas:false},MEM=new Map();window.CMP=E;
const lat=k=>tkLat(k)/1000,R0=k=>k.rate||1;
/* las tomas que se pueden unir: mismo beat, misma velocidad y con su sitio en la canción */
const grupo=s=>{const G=new Map(),hay=b=>b&&S.lib.some(l=>l.id===b);for(const k of (s&&s.takes)||[]){if(k.off==null)continue;const b=[k.beat,curId,...(s.beats||[])].find(hay);if(!b)continue;const g=b+"|"+R0(k).toFixed(3);if(!G.has(g))G.set(g,{b,r:R0(k),L:[]});G.get(g).L.push(k)}
 let m=null;for(const g of G.values())if(!m||g.L.length>m.L.length||g.L.length===m.L.length&&g.b===curId)m=g;return m&&m.L.length>1?m:null};
window.cmpFila=()=>grupo(song())?`<button class="pill" data-a="cmp">${ic("star")}${x("h")}</button>`:"";

/* ---------- lo que se oye en cada toma: volumen cada 20 ms ---------- */
async function abre(k){const o=await aget("take-"+k.id);if(!o||!o.ab)return null;const b=await decAudio(o.ab),sr=b.sampleRate,n=b.length,c=b.numberOfChannels,d=new Int16Array(n),C=[...Array(c)].map((_,i)=>b.getChannelData(i));
 for(let i=0;i<n;i++){let v=0;for(let j=0;j<c;j++)v+=C[j][i];v/=c;d[i]=v>1?32767:v<-1?-32767:v*32767}
 const h=Math.round(sr*H),e=new Float32Array(Math.ceil(n/h));for(let i=0;i<e.length;i++){let q=0,m=0;for(let j=i*h;j<n&&j<(i+1)*h;j+=2){const v=d[j]/32767;q+=v*v;m++}e[i]=Math.sqrt(q/(m||1))}
 const o2=[...e].sort((a,b)=>a-b),pi=o2[Math.floor(o2.length*.95)]||0;let q=0,m=0;for(const v of e)if(v>pi*.25){q+=v*v;m++}
 return{k,sr,d,e,dur:n/sr,niv:Math.sqrt(q/(m||1))||1e-4}}
/* segundo de la canción ↔ segundo de la toma */
const den=(z,t)=>(t-z.k.off)/R0(z.k)+lat(z.k),fue=(z,t)=>(t-lat(z.k))*R0(z.k)+z.k.off;
const fza=(z,t)=>{const i=Math.floor(den(z,t)/H);return i<0||i>=z.e.length?0:Math.max(z.e[i],z.e[i+1]||0,z.e[i-1]||0)/z.niv};
const cubre=(z,a,b)=>{const p=den(z,a),q=den(z,b);if((Math.min(q,z.dur)-Math.max(p,0))/(q-p)<.6)return false;let m=0;for(let i=Math.max(0,Math.floor(p/H));i<q/H&&i<z.e.length;i++)if(z.e[i]>m)m=z.e[i];return m>.004&&m>z.niv*.2};

/* ---------- versos ---------- */
function versos(g){const A0=Math.min(...E.K.map(z=>fue(z,0))),Z0=Math.max(...E.K.map(z=>fue(z,z.dur))),q=cabTiempos(g.b),l=S.lib.find(y=>y.id===g.b);let V;
 if(q.L.length)V=q.L.map((s,i)=>({s,a:q.T[i],z:i+1<q.T.length?q.T[i+1]:q.T[i]+Math.min(6,i?q.T[i]-q.T[i-1]:3)}));
 else{const p=(l&&+l.bpm>0?gbPulso(+l.bpm):.65)*8,a=Math.max(0,A0),n=Math.min(200,Math.ceil((Z0-a)/p-.3));V=[...Array(Math.max(1,n))].map((_,i)=>({s:"",a:a+i*p,z:a+(i+1)*p}))}
 V=V.filter(v=>v.z>v.a);V.forEach(v=>v.c=E.K.map(z=>cubre(z,v.a,v.z)));
 while(V.length&&!V[0].c.some(Boolean))V.shift();while(V.length&&!V[V.length-1].c.some(Boolean))V.pop();return V}
const mejor=v=>{let i=E.K.findIndex((z,j)=>z.k.chosen&&v.c[j]);if(i<0)for(i=v.c.length-1;i>=0&&!v.c[i];)i--;return i};

/* ---------- montaje ---------- */
/* el corte: cerca del cambio de verso, donde menos suenan las dos tomas */
const corte=(p,q,t,a,z)=>{let u=t,m=1e9;for(let s=Math.max(a,t-.55);s<=Math.min(z,t+.4);s+=H){const c=(p?fza(p,s):0)+(q?fza(q,s):0)+Math.abs(s-t)*.12;if(c<m){m=c;u=s}}return u};
function piezas(){const V=E.V,L=[];let c=null;
 V.forEach((v,i)=>{const z=E.K[E.sel[i]]||null;if(i&&z===(c?c.z:null)){if(c)c.b=v.z;return}
  const p=c,m=w=>(w.a+w.z)/2,u=i?corte(p&&p.z,z,v.a,m(V[i-1]),m(v)):z?Math.max(fue(z,0),v.a-4):v.a;if(p)p.b=u;c=z?{z,a:u,b:v.z}:null;if(c)L.push(c)});
 if(c)c.b=Math.min(fue(c.z,c.z.dur),V[V.length-1].z+4);return L.filter(q=>q.b-q.a>.05)}
function monta(L){const r=R0(L[0].z.k),sr=L[0].z.sr,a=L[0].a,b=L[L.length-1].b,n=Math.max(1,Math.ceil((b-a)/r*sr)),o=new Float32Array(n),f=Math.round(F*sr);
 /* la toma que más se usa marca el volumen; las demás se acercan a ella, con tope */
 const T=new Map();L.forEach(q=>T.set(q.z,(T.get(q.z)||0)+q.b-q.a));const ref=[...T].sort((p,q)=>q[1]-p[1])[0][0].niv;
 for(const q of L){const z=q.z,g=Math.max(.5,Math.min(2,ref/z.niv))/32767,i0=Math.round((q.a-a)/r*sr)-(f>>1),m=Math.round((q.b-q.a)/r*sr)+f,s0=Math.round(den(z,q.a)*sr)-(f>>1);
  for(let i=0;i<m;i++){const s=s0+i,w=i0+i;if(s<0||w<0||w>=n||s>=z.d.length)continue;o[w]+=z.d[s]*g*Math.min(1,(i+1)/f,(m-i)/f)}}
 let p=0;for(let i=0;i<n;i++){const v=o[i]<0?-o[i]:o[i];if(v>p)p=v}if(p>.98)for(let i=0;i<n;i++)o[i]*=.98/p;
 const B=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:sr});B.copyToChannel(o,0);return{b:B,a}}
const ficha=a=>{const k=E.K[0].k;return{off:a,rate:R0(k),beat:E.beat,ms:0,...(k.loop!=null?{loop:k.loop}:{})}};

/* ---------- escuchar: siempre en el reproductor ---------- */
const calla=()=>{E.job++;E.w=0;if(E.au)E.au.pause()};
async function suena(b,nm,id){if(!E.au){E.au=new Audio();mediaOwn(E.au,"");["play","pause","ended"].forEach(e=>E.au.addEventListener(e,pinta))}
 const j=E.job,w=await tkWav(b);if(j!==E.job||V.modal!=="cmp")return;if(E.url)URL.revokeObjectURL(E.url);E.url=URL.createObjectURL(w);const au=E.au,s=song();au._nm=nm;au._xt={name:nm,cover:covG(s)};au._pk=mkPeaks(b);E.id=id;audSes("playback");au.src=E.url;await au.play().catch(()=>{})}
const oyeV=async i=>{const v=E.V[i],z=E.K[E.sel[i]];if(!z)return;calla();const a=Math.max(fue(z,0),v.a-.12),b=Math.min(fue(z,z.dur),v.z+.12);await suena(monta([{z,a,b}]).b,(v.s||x("tr")+" "+(i+1))+" · "+z.k.name,"v"+i)};
async function oye(){const au=E.au;if(au&&E.id==="todo"&&E.w===0&&!au.ended&&au.currentTime>0){au.paused?au.play().catch(()=>{}):au.pause();return}
 calla();const L=piezas();if(!L.length)return;const j=E.job;E.w=1;pinta();if(!E.au){E.au=new Audio();mediaOwn(E.au,"");["play","pause","ended"].forEach(e=>E.au.addEventListener(e,pinta))}
 try{const m=monta(L),id="cmp"+Date.now();tkPon(id,m.b);const r=await tkMix({id,name:x("h"),...ficha(m.a)},()=>j===E.job&&V.modal==="cmp",{beat:E.beat,part:"cut"});tkPon(id);if(!r||j!==E.job)return;E.w=0;await suena(r,((song()||{}).title||t("untitled"))+" · "+x("h"),"todo")}
 catch(e){if(j===E.job){E.w=0;msgErr(x("bad"))}}finally{pinta()}}

/* ---------- pantalla ---------- */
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
/* al cerrar se sueltan las tomas; lo que suene sigue en el reproductor */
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
