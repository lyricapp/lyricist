(window.JT=window.JT||{}).uno="535b7092f5";
const DTN=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
function dtPrep(ch,sr){const q=Math.max(1,Math.round(sr/11025)),n=Math.floor(ch.length/q),o=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<q;j++)s+=ch[i*q+j];o[i]=s/q}return{x:o,sr:sr/q}}
function dtFlux(x,sr){const N=512,hop=sr/100,F=Math.min(Math.floor((x.length-N)/hop),12000),B=8,ed=[1,3,6,11,19,34,62,115,232],pv=new Float32Array(B),E=Array.from({length:B},()=>new Float32Array(Math.max(0,F))),re=new Float32Array(N),im=new Float32Array(N),w=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
  for(let f=0;f<F;f++){const s=Math.round(f*hop);for(let i=0;i<N;i++){re[i]=x[s+i]*w[i];im[i]=0}fft(re,im);for(let b=0;b<B;b++){let e=0;for(let k=ed[b];k<ed[b+1];k++)e+=re[k]*re[k]+im[k]*im[k];const v=Math.log(1+200*Math.sqrt(e/(ed[b+1]-ed[b])));E[b][f]=f?Math.max(0,v-pv[b]):0;pv[b]=v}}
  return E}
function dtTempo(ch,sr){
  const p=dtPrep(ch,sr),E=dtFlux(p.x,p.sr),F=E[0].length;if(F<300)return{bpm:0,c:0,alt:0};
  const L=Math.min(Math.floor(F*.8),6800),AC=new Float32Array(L+2);let M=1;while(M<F*2)M<<=1;
  E.forEach(e=>{let m=0;for(const v of e)m+=v;m/=F;let d=0;for(const v of e)d+=(v-m)*(v-m);if(d<1e-6)return;const re=new Float32Array(M),im=new Float32Array(M);for(let i=0;i<F;i++)re[i]=e[i]-m;fft(re,im);for(let i=0;i<M;i++){re[i]=re[i]*re[i]+im[i]*im[i];im[i]=0}fft(re,im);for(let l=0;l<L;l++)AC[l]+=re[l]/M/d*F/(F-l)});
  const at=l=>{if(l>=L-1)return null;const i=Math.floor(l),f=l-i;return AC[i]*(1-f)+AC[i+1]*f},pk=(l,r)=>{let m=-9;for(let d=-r;d<=r;d+=.5){const v=at(l+d);if(v==null)return null;if(v>m)m=v}return m};
  const W=[[1,1],[2,1.1],[4,1.5],[8,1.2],[16,.8]],sc=b=>{const l=6000/b;let s=0,w=0;for(const[k,g]of W){const v=pk(l*k,k>2?1.5:1);if(v!=null){s+=g*v;w+=g}}
    const h=at(l/2),t=at(l/3),z=at(l*1.5),y=at(l*3);let r=w?s/w:0;r+=.18*(h||0);if(y!=null)r-=.12*Math.max(0,y-(at(l*4)||0));return r};
  const pri=b=>Math.exp(-.5*Math.pow(Math.log2(b/112)/.62,2));
  const C=[];for(let b=56;b<=200;b+=.5)C.push([b,sc(b)*(.55+.45*pri(b))]);
  C.sort((a,b)=>b[1]-a[1]);let b=C[0][0];
  const f32=6000/b/8,dob=b<85&&f32>4?at(f32)-.5*(at(f32*.5)||0)-.5*(at(f32*1.5)||0):0,semi=at(f32*2)||0;if(dob>.25*Math.max(.05,semi)&&at(f32)>.12*AC[0]/1)b*=2;
  for(const k of [8,16,32,64,96]){const l=6000/b*k;if(l>L-12)break;const r=Math.min(6,l*.012);let m=-9,g=l;for(let d=-r;d<=r;d+=.1){const v=at(l+d);if(v>m){m=v;g=l+d}}if(m>.12)b=6000*k/g}
  const rel=(a,c)=>[1,2,.5].some(z=>Math.abs(a/c/z-1)<.03),riv=C.find(c=>!rel(c[0],b)),same=x=>{const c=C.filter(c=>Math.abs(c[0]/x-1)<.02).sort((p,q)=>q[1]-p[1])[0];return c?c[1]:0};
  const top=C[0][1]||1e-9,alt=[b*2,b/2].filter(v=>v>=56&&v<=200).sort((p,q)=>same(q)-same(p))[0]||0;
  return{bpm:Math.round(b),fino:b,c:Math.max(0,1-(riv?riv[1]:0)/top),oct:alt?same(alt)/top:0,alt:Math.round(alt),f:top/(AC[0]||1)}}
function dtTono(ch,sr){
  const p=dtPrep(ch,sr),x=p.x,s=p.sr,N=8192,W=Math.min(90,Math.max(1,Math.floor(x.length/N*1.5))),C=new Float64Array(12),D=new Float64Array(12),re=new Float32Array(N),im=new Float32Array(N),mg=new Float32Array(N/2);
  if(x.length<N)return{key:"",c:0};let tx=0,ty=0;const P=[];
  for(let w=0;w<W;w++){const o=Math.floor((x.length-N)*(W>1?w/(W-1):0));for(let i=0;i<N;i++){re[i]=x[o+i]*(.5-.5*Math.cos(2*Math.PI*i/N));im[i]=0}fft(re,im);let mx=0;for(let k=0;k<N/2;k++){mg[k]=Math.hypot(re[k],im[k]);if(mg[k]>mx)mx=mg[k]}if(mx<1e-4)continue;
    for(let k=Math.ceil(38*N/s);k<2200*N/s;k++){const v=mg[k];if(v<mx*.012||v<=mg[k-1]||v<mg[k+1])continue;
      let nb=0;for(let j=3;j<9;j++)nb+=mg[k-j]+mg[k+j]||0;if(v<nb/12*3.2)continue;
      const a=Math.log(mg[k-1]+1e-9),b=Math.log(v+1e-9),c=Math.log(mg[k+1]+1e-9),d=(a-c)/(2*(a-2*b+c)||1),f=(k+d)*s/N,m=69+12*Math.log2(f/440),g=Math.pow(v/mx,.6);P.push([m,g,f]);const an=2*Math.PI*(m-Math.round(m));if(f>110){tx+=g*Math.cos(an);ty+=g*Math.sin(an)}}}
  if(P.length<8)return{key:"",c:0};const tun=Math.atan2(ty,tx)/(2*Math.PI);
  for(const[m,g,f]of P){const q=m-tun,r=Math.round(q),z=1-2*Math.abs(q-r);if(z<=0)continue;const n=((r%12)+12)%12;if(f<=170)D[n]+=g*z;if(f>=100)C[n]+=g*z*(f>1000?.6:1)}
  const MA=[.9,.05,.45,.05,.7,.5,.05,.75,.05,.45,.05,.4],MI=[.9,.05,.45,.7,.05,.5,.05,.75,.45,.05,.45,.15];
  const cor=(a,b)=>{let ma=0,mb=0;for(let i=0;i<12;i++){ma+=a[i]/12;mb+=b[i]/12}let n=0,x2=0,y2=0;for(let i=0;i<12;i++){n+=(a[i]-ma)*(b[i]-mb);x2+=(a[i]-ma)**2;y2+=(b[i]-mb)**2}return n/(Math.sqrt(x2*y2)||1)};
  const sm=a=>a.reduce((x,y)=>x+y,0)||1,sc=sm(C),sd=sm(D),T=Array.from(C,v=>Math.pow(v/sc,.75)),R=[];
  for(let r=0;r<12;r++){const t=T.map((_,i)=>T[(i+r)%12]),bs=D[r]/sd*.15;R.push([cor(t,MA)+bs,DTN[r]+" maj",r,0]);R.push([cor(t,MI)+bs,DTN[r]+" min",r,1])}
  R.sort((a,b)=>b[0]-a[0]);const w=R[0],pr=w[3]?(w[2]+3)%12:(w[2]+9)%12,o=R.find((q,i)=>i&&!(q[2]===pr&&q[3]!==w[3]));return{key:w[1],c:w[0]-o[0],rel:w[0]-R.find(q=>q[2]===pr&&q[3]!==w[3])[0]}}

const detectBPM=(ch,sr)=>dtTempo(ch,sr).bpm||0,detectKey=(ch,sr)=>dtTono(ch,sr).key||"–";
const dtRel=k=>{const m=String(k||"").match(/^([A-G]#?) (maj|min)$/);if(!m)return"";const i=DTN.indexOf(m[1]);return m[2]==="min"?DTN[(i+3)%12]+" maj":DTN[(i+9)%12]+" min"};
function dtKeyTx(v){v=String(v||"").trim().replace(/♯/g,"#").replace(/♭/g,"b");let m=v.match(/^(1[0-2]|[1-9])([ABab])$/);
  if(m){const n=+m[1],mi=/a/i.test(m[2]),r=((n-1)*7+(mi?8:11))%12;return DTN[r]+(mi?" min":" maj")}
  const es={do:"C",re:"D",mi:"E",fa:"F",sol:"G",la:"A",si:"B"};v=v.replace(/^(do|re|mi|fa|sol|la|si)(?=[\s#b]|$)/i,x=>es[x.toLowerCase()]);
  m=v.match(/^([A-Ga-g])\s?(#|b|sharp|flat)?\s*(m|min|minor|menor|maj|major|mayor|M)?$/);if(!m)return"";let i=DTN.indexOf(m[1].toUpperCase());if(/^(#|sharp)$/.test(m[2]||""))i++;if(/^(b|flat)$/.test(m[2]||""))i--;return DTN[(i+12)%12]+(/^(m|min|minor|menor)$/.test(m[3]||"")?" min":" maj")}
const dtB=v=>{const n=Math.round(parseFloat(String(v||"").replace(",",".")));return n>=40&&n<=250?n:0};
function dtNombre(n){let s=" "+String(n||"").replace(/\.[a-z0-9]{2,4}$/i,"").replace(/[_]+/g," ")+" ",bpm=0,key="";
  s=s.replace(/[\s\-([]*\b(?:bpm\s*[:=-]?\s*(\d{2,3})|(\d{2,3})\s*-?\s*bpm)\b[)\]]*/i,(m,a,b)=>{const v=dtB(a||b);if(!v)return m;bpm=v;return" "});
  s=s.replace(/(^|[\s\-([])([A-G](?:#|b|♯|♭)?\s?(?:minor|major|min|maj|menor|mayor))(?=[\s\-)\]]|$)[)\]]?/i,(m,p,k)=>{const v=dtKeyTx(k);if(!v)return m;key=v;return" "});
  if(!key&&bpm)s=s.replace(/(^|[\s\-([])([A-G](?:#|b|♯|♭)?m?)(?=[\s\-)\]]|$)[)\]]?/,(m,p,k)=>{const v=dtKeyTx(k);if(!v||k==="A")return m;key=v;return" "});
  s=s.replace(/\s{2,}/g," ").replace(/^[\s\-–|·,]+|[\s\-–|·,]+$/g,"").replace(/\s-\s-\s/g," - ");
  return{bpm,key,name:s}}
function dtEtiquetas(ab){const o={},u=new Uint8Array(ab),dv=new DataView(ab),A=(i,n)=>String.fromCharCode(...u.subarray(i,i+n)),
  id3=p=>{if(A(p,3)!=="ID3")return;const v=u[p+3],syn=i=>(u[i]&127)<<21|(u[i+1]&127)<<14|(u[i+2]&127)<<7|u[i+3]&127,end=Math.min(u.length,p+10+syn(p+6));if(v<3||v>4||u[p+5]&128)return;let i=p+10;if(u[p+5]&64)i+=v===4?syn(i):dv.getUint32(i)+4;
    while(i+10<end){const id=A(i,4);if(!/^[A-Z0-9]{4}$/.test(id))break;const n=v===4?syn(i+4):dv.getUint32(i+4);i+=10;if(n<1||i+n>end)break;const e=u[i],b=u.subarray(i+1,i+n);
      if(id[0]==="T"&&n<2000){let x="";try{x=new TextDecoder(["iso-8859-1","utf-16","utf-16be","utf-8"][e]||"utf-8").decode(b).split("\0")[0].trim()}catch(z){}if(id==="TBPM")o.bpm=dtB(x);if(id==="TKEY")o.key=dtKeyTx(x);if(id==="TIT2")o.name=x;if(id==="TCON"&&!/^\(?\d+\)?$/.test(x))o.gen=x.replace(/^\(\d+\)/,"")}
      if(id==="APIC"&&!o.cov){let j=1;while(j<b.length&&b[j-1])j++;const mt=A(i+1,j-1);j++;const w=e===1||e===2;while(j<b.length&&(w?b[j]||b[j+1]:b[j]))j+=w?2:1;j+=w?2:1;if(/^image\/(jpe?g|png)$/i.test(mt)||/^(jpe?g|png)$/i.test(mt))o.cov=new Blob([b.slice(j)],{type:/png/i.test(mt)?"image/png":"image/jpeg"})}
      i+=n}};
  try{if(u.length>16){id3(0);
    if(A(0,4)==="RIFF"){let i=12;while(i+8<u.length){const id=A(i,4),n=dv.getUint32(i+4,true);if(id==="acid"&&n>=24&&i+32<=u.length&&!(dv.getUint32(i+8,true)&1)){const b=dtB(dv.getFloat32(i+28,true));if(b)o.bpm=o.bpm||b}if(/^id3 $/i.test(id))id3(i+8);i+=8+n+(n&1)}}
    if(A(4,4)==="ftyp"){const at=(a,b,q)=>{let i=a;while(i+8<=b){const n=dv.getUint32(i),id=A(i+4,4);if(n<8||i+n>b)break;q(id,i+8,i+n);i+=n}},dat=(a,b,f)=>at(a,b,(id,x,y)=>{if(id==="data"&&y-x>8)f(x+8,y,dv.getUint32(x))}),tx=(x,y)=>new TextDecoder().decode(u.subarray(x,y)).trim();
      at(0,u.length,(id,x,y)=>{if(id==="moov")at(x,y,(id,x,y)=>{if(id==="udta")at(x,y,(id,x,y)=>{if(id==="meta")at(x+4,y,(id,x,y)=>{if(id==="ilst")at(x,y,(id,x,y)=>dat(x,y,(p,q,ty)=>{if(id==="tmpo"&&q-p>=2)o.bpm=dtB(dv.getUint16(p));if(id==="©nam")o.name=tx(p,q);if(id==="©gen")o.gen=tx(p,q);if(id==="covr"&&(ty===13||ty===14))o.cov=new Blob([u.slice(p,q)],{type:ty===14?"image/png":"image/jpeg"})}))})})})})}}}catch(e){}
  if(o.gen)o.gen=String(o.gen).slice(0,40);return o}
const dtPortada=b=>new Promise(ok=>{if(!b||b.size>12e6)return ok("");const u=URL.createObjectURL(b),i=new Image(),fin=v=>{URL.revokeObjectURL(u);ok(v)};i.onerror=()=>fin("");i.onload=()=>{try{const w=i.naturalWidth,h=i.naturalHeight,m=Math.min(w,h),n=Math.min(384,m);if(m<64)return fin("");const c=document.createElement("canvas");c.width=c.height=n;const g=c.getContext("2d");g.imageSmoothingQuality="high";g.fillStyle="#2a1608";g.fillRect(0,0,n,n);g.drawImage(i,(w-m)/2,(h-m)/2,m,m,0,0,n,n);const d=c.toDataURL("image/jpeg",.8);fin(/^data:image\/jpeg/.test(d)?d:"")}catch(e){fin("")}};i.src=u});
let DTW=null;
function dtMide(buf){const ch=buf.getChannelData(0),sr=buf.sampleRate,n=Math.min(ch.length,Math.floor(sr*150)),x=ch.slice(0,n),aqui=()=>({b:dtTempo(x,sr),k:dtTono(x,sr)});
  return new Promise(ok=>{let w;try{if(!DTW)DTW=URL.createObjectURL(new Blob(["const DTN="+JSON.stringify(DTN)+";"+[fft,dtPrep,dtFlux,dtTempo,dtTono].join("\n")+"\nonmessage=e=>postMessage({b:dtTempo(e.data.x,e.data.s),k:dtTono(e.data.x,e.data.s)})"],{type:"text/javascript"}));w=new Worker(DTW)}catch(e){return ok(aqui())}
    const fin=v=>{clearTimeout(t);w.terminate();ok(v)},t=setTimeout(()=>fin(aqui()),20000);w.onmessage=e=>fin(e.data);w.onerror=()=>fin(aqui());w.postMessage({x,s:sr})})}
async function dtTodo(ab,nombre,buf){const e=ab?dtEtiquetas(ab):{},n=dtNombre(nombre),m=await dtMide(buf),B=e.bpm||n.bpm,K=e.key||n.key,
  r={bpm:B||m.b.bpm||0,key:K||m.k.key||"–",dt:{v:1,b:B?1:0,k:K?1:0}};
  if(n.name)r.name=n.name.slice(0,80);if(e.gen)r.gen=e.gen;if(e.cov){const c=await dtPortada(e.cov);if(c)r.cov=c}return r}
async function dtRevisa(l,ab,buf){if(!l||l.dt||l.video||l.credit||DTR.has(l.id))return;DTR.add(l.id);
  try{const r=await dtTodo(ab,l.name,buf),toc=l.stg||l.mood||l.note||l.gen||l.pubBeat||(l.tags||[]).length;if(l.dt)return;l.dt=r.dt;
    if(toc){if(!r.dt.b&&r.bpm!==l.bpm)l.dt.nb=r.bpm;if(!r.dt.k&&r.key!==l.key)l.dt.nk=r.key;if(r.dt.b&&r.bpm!==l.bpm){l.dt.b=0;l.dt.nb=r.bpm}if(r.dt.k&&r.key!==l.key){l.dt.k=0;l.dt.nk=r.key}}
    else{l.bpm=r.bpm;l.key=r.key}
    save();if(typeof pUI==="function")pUI()}catch(e){}}
const DTR=new Set();
const DTX={q:["¿Cuál es el correcto?","Which one is right?","哪个正确？","أيهما الصحيح؟","Mana yang benar?","Lequel est juste ?","Qual è quello giusto?"],o:["Otro","Other","其他","آخر","Lainnya","Autre","Altro"],n:["No lo sé","Not sure","不确定","لا أعرف","Tidak tahu","Je ne sais pas","Non lo so"],c:["Corregir","Fix","更正","تصحيح","Perbaiki","Corriger","Correggi"],k:["Tono","Key","调性","المقام","Nada dasar","Tonalité","Tonalità"],
  d:["Lo detecta Lyricist","Detected by Lyricist","由 Lyricist 检测","يكتشفه Lyricist","Dideteksi Lyricist","Détecté par Lyricist","Rilevato da Lyricist"],
  f:["Confirma el BPM y el tono antes de publicar.","Confirm the BPM and key before publishing.","发布前请确认 BPM 和调性。","أكّد الـBPM والمقام قبل النشر.","Konfirmasi BPM dan nada dasar sebelum menerbitkan.","Confirme le BPM et la tonalité avant de publier.","Conferma BPM e tonalità prima di pubblicare."]};
const dtx=k=>DTX[k][(S.lang|0)>=0&&(S.lang|0)<7?S.lang|0:0];
const dtIn=(x,k)=>x.querySelector(k==="b"?'[data-f="bpm"],[data-pf="bpm"]':'[data-f="music_key"],[data-pf="key"]');
const dtLib=x=>x.dataset.id?S.lib.find(l=>l.id===x.dataset.id):null;
const dtBox=(id,b,k,inp)=>`<div class="dtb" data-id="${esc(id||"")}"${b?' data-b="1"':""}${k?' data-k="1"':""}><div class="dtv"></div><div class="bk2 dti" hidden>${inp}</div></div>`;
function dtPinta(r){(r||document).querySelectorAll(".dtb").forEach(x=>{const l=dtLib(x),d=(l&&l.dt)||{},B=Math.round(+dtIn(x,"b").value||0),K=dtIn(x,"k").value.trim(),v=x.querySelector(".dtv"),sb=x.dataset.b,sk=x.dataset.k,ed=!x.querySelector(".dti").hidden;
  const chip=(t,k,v,on)=>`<button type="button" class="pill xs${on?" on":""}" data-dt="${k}" data-v="${esc(String(v))}">${esc(t)}</button>`,u=a=>[...new Set(a)];
  const bs=u([B,d.nb,B*2<=200?B*2:0,B/2>=55?Math.round(B/2):0].filter(Boolean)).slice(0,3),ks=u([K&&K!=="–"?K:"",d.nk&&d.nk!=="–"?d.nk:"",dtRel(K)].filter(Boolean)).slice(0,3);
  const tx=[sb&&B?B+" BPM":"",sk&&keyS(K)?keyS(K):"",l&&l.dur?fmt(l.dur):""].filter(Boolean).join(" · ");
  v.innerHTML=ed?"":`${sb||sk?`<div class="dtl"><span class="sm1"><b dir="ltr">${esc(tx||"–")}</b><span class="mut">${dtx("d")}</span></span>${sb&&sk?`<button type="button" class="pill xs" data-dt="ed">${ic("pencil")}${dtx("c")}</button>`:""}</div>`:""}
  ${sb&&sk?"":`<p class="mut dtq">${dtx("q")}</p>${sb?"":`<div class="row dtr"><b>BPM</b>${bs.map(z=>chip(z,"b",z)).join("")}${chip(dtx("o"),"ed","")}</div>`}${sk?"":`<div class="row dtr"><b>${dtx("k")}</b>${ks.map(z=>chip(keyS(z),"k",z)).join("")}${chip(dtx("n"),"k","")}</div>`}`}`})}
function dtFija(x,k){x.dataset[k]=1;const l=dtLib(x);if(!l)return;l.dt=Object.assign({v:1,b:0,k:0},l.dt);l.dt[k]=1;delete l.dt[k==="b"?"nb":"nk"];const v=dtIn(x,k).value.trim();if(k==="b")l.bpm=Math.round(+v||0);else l.key=v||"–";save()}
const dtFalta=r=>{const x=r.querySelector(".dtb");return !!x&&!(x.dataset.b&&x.dataset.k)};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-dt]");if(!b)return;const x=b.closest(".dtb"),k=b.dataset.dt;
  if(k==="ed"){x.querySelector(".dti").hidden=false;dtPinta(x.parentNode);return}
  const i=dtIn(x,k);i.value=b.dataset.v;i.dispatchEvent(new Event("input",{bubbles:true}));dtFija(x,k);dtPinta(x.parentNode);const m=document.getElementById("mkm");if(m&&m.textContent===dtx("f"))m.textContent=""});
document.addEventListener("change",e=>{const x=e.target.closest&&e.target.closest(".dti");if(!x)return;const q=x.closest(".dtb");dtFija(q,"b");dtFija(q,"k")});
try{(function(){(()=>{try{
const RATO=6e5;let wl=null,pide=0,espera=0,toque=Date.now();
const suena=()=>{try{return !!playing||!!(XT&&!XT.paused)}catch(e){return false}};
const hace=()=>{if(document.hidden)return false;
  try{if(TK.rec||TK.cd)return true}catch(e){}
  if(document.querySelector("#publ .publy,#atril"))return suena()||Date.now()-toque<RATO;
  return suena()&&(document.body.dataset.view==="song"||V.name==="song"||!!document.querySelector(".lyr.big"))};
async function mira(){
  if(!navigator.wakeLock)return;const q=hace();
  if(!q){if(wl){const w=wl;wl=null;try{await w.release()}catch(e){}}return}
  if(wl||pide||Date.now()<espera)return;pide=1;
  try{const w=await navigator.wakeLock.request("screen");
    w.addEventListener("release",()=>{if(wl===w)wl=null});
    if(hace())wl=w;else w.release().catch(()=>{})}
  catch(e){espera=Date.now()+8000}pide=0}
setInterval(()=>{if(!document.hidden)mira()},2000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){espera=0;toque=Date.now();mira()}});
document.addEventListener("pointerdown",()=>{toque=Date.now()},{capture:true,passive:true});
document.addEventListener("scroll",()=>{toque=Date.now()},{capture:true,passive:true});
document.addEventListener("click",()=>setTimeout(mira,60),true);
window.pantalla=()=>!!wl;

const LS="lyricist-letra",MIN=.8,MAX=2,R=document.documentElement;
const solo=()=>{const x=document.getElementById("ta");return!!x&&x.classList.contains("ro")};
window.ROZ={};
const hoja=()=>Math.max(16,solo()&&ROZ[sheet().id]||+sheet().style.size||16);
const lim=(x,a,b)=>Math.min(b,Math.max(a,x));
let z=1;try{z=lim(+localStorage.getItem(LS)||1,MIN,MAX)}catch(e){}
const pon=v=>{z=v;R.style.setProperty("--lz",v.toFixed(3))};if(z!==1)pon(z);
let g=null,et=0,ro=null;
const rotulo=x=>{if(!ro){ro=document.createElement("div");ro.className="lzr";ro.setAttribute("aria-hidden","true")}
  if(!ro.isConnected)document.body.appendChild(ro);ro.textContent=x;void ro.offsetWidth;ro.classList.add("in");clearTimeout(et);et=setTimeout(()=>ro.classList.remove("in"),700)};
const d2=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
const rueda=e=>{for(e=e&&e.parentElement;e&&e!==document.body;e=e.parentElement)if(e.scrollHeight>e.clientHeight+2&&/auto|scroll/.test(getComputedStyle(e).overflowY))return e;return null};
document.addEventListener("touchstart",e=>{
  if(e.touches.length!==2){g=null;return}
  const a=e.touches[0].target,q=a&&a.closest?a:a&&a.parentElement,b=e.touches[1].target;
  const k=q&&q.closest(".publy,.krk.kfull,.lyr.big,.atx,#ta");
  if(!k||!k.contains(b))return;
  const d=d2(e.touches);if(d<30)return;
  const ed=k.id==="ta",y=(e.touches[0].clientY+e.touches[1].clientY)/2;
  g={k,ed,d,z0:ed?hoja():z,on:0,y,sc:ed?k.parentElement:k.matches(".ksta")?k:rueda(k),cab:0};
  if(k.matches(".lyr"))try{if(kd&&kd.moved)TL.on=false;kd=null;const s=KAR[k.dataset.sid];if(s)s.dg=0}catch(x){}
  const r=k.getBoundingClientRect();g.f=(y-r.top)/Math.max(1,r.height);
  const p=document.elementFromPoint((e.touches[0].clientX+e.touches[1].clientX)/2,y),v=p&&p.closest("p,b,.ln,#ta>*");
  if(v&&k.contains(v)&&v!==k){const u=v.getBoundingClientRect();g.v=v;g.f=(y-u.top)/Math.max(1,u.height)}
},{capture:true,passive:true});
document.addEventListener("touchmove",e=>{
  if(!g||e.touches.length!==2)return;const r=d2(e.touches)/g.d;
  if(!g.on){if(Math.abs(r-1)<.06)return;g.on=1;g.d*=r;return}
  const v=g.ed?Math.round(lim(g.z0*r,16,36)):Math.round(lim(g.z0*r,MIN,MAX)*50)/50;
  if(v===(g.ed?hoja():z))return;
  if(g.ed){if(solo())ROZ[sheet().id]=v;else{sheet().style.size=v;g.cab=1}styleTA();rotulo(v)}else{pon(v);rotulo(Math.round(v*100)+" %")}
  if(!g.ed&&v===1||v===(g.ed?36:MAX)||v===(g.ed?16:MIN))hap("paso");
  if(g.k.matches(".lyr"))g.k._mk=g.k._p=g.k._y=null;
  if(g.k.matches(".krk")&&!g.k.matches(".ksta")){const i=[...g.k.children].find(x=>x.tagName==="I"),y=i&&(i.querySelector(".lk1")||i.firstElementChild);
    if(y)i.style.transform=`translateY(${-(y.offsetTop+y.offsetHeight/2)}px)`}
  const o=g.v&&g.v.isConnected?g.v:g.k,q=o.getBoundingClientRect(),dy=q.top+q.height*g.f-g.y;
  if(g.sc&&Math.abs(dy)>.5&&!g.k.matches(".lyr,.krk:not(.ksta)"))g.sc.scrollTop+=dy;
},{capture:true,passive:true});
["touchend","touchcancel"].forEach(n=>document.addEventListener(n,()=>{if(!g)return;const h=g;g=null;if(!h.on)return;
  if(h.ed){if(h.cab){touch();try{edStateQ()}catch(e){}}}else try{localStorage.setItem(LS,String(z))}catch(e){}
},{capture:true,passive:true}));
}catch(e){console.error(e)}})();
(()=>{try{
const K="lyricist-sigue",i=()=>{const l=S.lang|0;return l>=0&&l<7?l:0};
const T={a:["La letra avanza sola","Lyrics scroll by themselves","歌词自动滚动","الكلمات تتقدّم وحدها","Lirik bergulir sendiri","Les paroles avancent toutes seules","Il testo avanza da solo"],
 b:["La letra avanza con la canción. Muévela con el dedo y seguirá desde ahí.","Lyrics move with the song. Drag them and they’ll carry on from there.","歌词随歌曲滚动。用手指拖动，它会从那里继续。","تتقدّم الكلمات مع الأغنية. حرّكها بإصبعك وستتابع من هناك.","Lirik bergerak mengikuti lagu. Geser dengan jari dan akan lanjut dari situ.","Les paroles suivent la chanson. Déplace-les du doigt et elles reprendront de là.","Il testo avanza con la canzone. Spostalo con il dito e continuerà da lì."]};
const svg='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 11h9M4 16h6M17.5 11v8.5M14.5 16.5l3 3 3-3"/></svg>';
const h0=window.ix2LyricHook;window.ix2LyricHook=function(el,s){try{monta(el,s)}catch(e){console.error(e)}return h0&&h0.apply(this,arguments)};
function monta(el,s){
  const top=el.querySelector(".pubtop"),hoja=el.querySelector(".publy");if(!top||!hoja||hoja.querySelectorAll("p:not(.pubgap)").length<6)return;
  const b=document.createElement("button");b.type="button";b.className="ib sgb";b.innerHTML=svg;b.setAttribute("aria-label",T.a[i()]);b.setAttribute("aria-pressed","false");top.appendChild(b);
  let on=false,toco=false,raf=0,ts0=0,dedo=0,libre=0,mano=0,sc=null,P=[],y=0,ve=0,puesto=0,m0=null,t0=0,an=null,quieto=0;
  const media=()=>{try{return XT||null}catch(e){return null}},fuera=()=>!!el.querySelector(".pldk[data-t]");
  const pos=e=>e.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop;
  const busca=()=>{const k=el.querySelector(".krk.ksta:not([hidden])");const n=k||(HZ()?hoja:el);if(n===sc&&P[0]&&P[0].isConnected)return;
    sc=n;P=[...(k?k.querySelectorAll("b"):hoja.querySelectorAll("p:not(.pubgap)"))];y=ve=puesto=sc.scrollTop;an=null;m0=null};
  const tramo=()=>Math.max(1,pos(P[P.length-1])-pos(P[0]));
  const largo=a=>a&&a.duration>P.length*1.2&&!(a._ext&&a.duration<32&&P.length>8)?a.duration:0;
  const lee=()=>{const r=sc.getBoundingClientRect(),v=el.querySelector(".pldk.fijo:not(.libre):not([hidden])");let z=0,f=r.height;
    if(sc===el){z=top.getBoundingClientRect().bottom-r.top;if(v)z=Math.max(z,v.offsetHeight)}const p=document.getElementById("player").getBoundingClientRect();
    if(document.body.classList.contains("xpov")&&!HZ())f=Math.min(f,p.top-r.top);return z+(f-z)*.4};
  let sab=0;
  const paso=a=>tramo()/(largo(a)||P.length*3.6)*(sab||1);
  const lim=v=>Math.max(0,Math.min(sc.scrollHeight-sc.clientHeight,v));
  const situa=a=>{y=largo(a)?lim(pos(P[0])+tramo()*Math.min(1,a.currentTime/a.duration)*(sab||1)-lee()):sc.scrollTop;ve=puesto=sc.scrollTop;an=null};
  const va=ts=>{raf=0;if(!on||!el.isConnected||el.inert)return;raf=requestAnimationFrame(va);const dt=ts0?Math.min(.1,(ts-ts0)/1000):0;ts0=ts;busca();
    const a=media(),x=sc.scrollTop;
    if(mano||dedo||ts<libre||Math.abs(x-puesto)>2){mano=1;
      if(Math.abs(x-puesto)>.5){puesto=x;quieto=ts}if(dedo||ts<libre||ts-quieto<220)return;
      const t=a?a.currentTime:ts/1000;if(an&&t-an.t>12&&x>an.y+20)sab=Math.max(.4,Math.min(2.5,(sab||1)*(.4+.6*(x-an.y)/Math.max(20,y-an.y))));
      an={t,y:x};y=ve=puesto=x;t0=t;mano=0;return}
    let d=0;if(a){if(m0!==a){m0=a;t0=a.currentTime;situa(a);return}const t=a.currentTime;d=t-t0;t0=t;if(a.paused&&Math.abs(d)<.3)d=0}
    else{m0=null;if(toco||fuera())d=dt}
    if(!an)an={t:a?t0:ts/1000,y};
    if(d){y=lim(y+d*paso(a))}
    if(Math.abs(y-ve)<.05)return;
    ve=Math.abs(y-ve)>4&&RMQ.matches?y:ve+(y-ve)*Math.min(1,dt*(Math.abs(y-ve)>40?4:8));sc.scrollTop=ve;puesto=sc.scrollTop};
  const pon=(v,mano)=>{on=v;toco=v&&!!mano;b.classList.toggle("on",v);b.setAttribute("aria-pressed",v);if(raf){cancelAnimationFrame(raf);raf=0}if(!v)return;ts0=mano=0;sc=null;busca();raf=requestAnimationFrame(va)};
  b.onclick=()=>{pon(!on,true);try{localStorage.setItem(K,on?"1":"0")}catch(e){}try{hap("paso")}catch(e){}if(on&&!b._d){b._d=1;msg(T.b[i()])}};
  el.addEventListener("touchstart",e=>{if(sc&&sc.contains(e.target)&&!e.target.closest(".sgb"))dedo=1},{passive:true});
  ["touchend","touchcancel"].forEach(k=>el.addEventListener(k,e=>{if(!e.touches.length&&dedo){dedo=0;libre=performance.now()+260;quieto=performance.now()}},{passive:true}));
  el.addEventListener("wheel",()=>{libre=performance.now()+260;quieto=performance.now()},{passive:true});
  try{if(localStorage.getItem(K)==="1")pon(true)}catch(e){}
}
}catch(e){console.error(e)}})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{try{
const B=document.body,pl=document.getElementById("player");
const tb=()=>document.getElementById("lqtab"),pos=(e,i)=>{if(!e)return 0;const t=getComputedStyle(e).transform;return t&&t!=="none"?new DOMMatrixReadOnly(t).m42:i||0};
let vel=0,hz0=null,on0=false;
const muelle=(e,de,a,w,ms,ret,v)=>{if(!e||!e.animate||Math.abs(de-a)<.5&&!v)return;const A=de-a,B=(v||0)+w*A,K=[];for(let i=0;i<=32;i++){const s=i/32*ms/1000;K.push({transform:`translateY(${(a+(A+B*s)*Math.exp(-w*s)*(i<32?1:0)).toFixed(2)}px)`})}
  e.animate(K,{duration:ms,delay:ret,easing:"linear",fill:"backwards"})};
const pliega=on=>{const t=tb(),p0=pos(pl),t0=pos(t);[pl,t].forEach(e=>e&&e.getAnimations&&e.getAnimations().forEach(a=>{if(!a.transitionProperty)a.cancel()}));pl.style.transform="";B.classList.remove("hzd");document.getElementById("bar").style.removeProperty("--velo");
  if(on!=null)B.classList.toggle("hzh",on);const v=vel;vel=0;if(RMQ.matches||document.hidden)return;
  muelle(pl,p0,pos(pl),14,560,on===false?40:0,v);muelle(t,t0,pos(t),on===false?24:18,on===false?320:440,on?150:0)};
const f0=fit;fit=function(){const r=f0.apply(this,arguments);const h=HZ(),on=h&&!!S.phid&&!pl.hidden&&B.classList.contains("lqon");
  const pu=h&&B.classList.contains("xpov")&&!!document.querySelector("#publ:not([inert])");if(B.classList.contains("hzl")!==pu)B.classList.toggle("hzl",pu);
  const ex=pu&&!!(XT&&XT._ext)&&!!document.querySelector("#publ .pldk:not([hidden]) iframe");if(B.classList.contains("hzx")!==ex)B.classList.toggle("hzx",ex);
  const ed=h&&(pu||V.name==="song"&&!B.classList.contains("exon")||B.classList.contains("pmod"));if(B.classList.contains("edl")!==ed)B.classList.toggle("edl",ed);
  if(B.classList.contains("hzh")!==on){if(hz0===h&&on0&&h)pliega(on);else B.classList.toggle("hzh",on)}hz0=h;on0=B.classList.contains("lqon");
  if(h){const v=B.classList.contains("lqon")&&!on&&!ed?pl.offsetHeight+12:0,e=document.documentElement.style,a=document.getElementById("app").style;
    if(fit.$pz!==v||e.getPropertyValue("--pd")!==v+"px"){fit.$pz=v;e.setProperty("--pd",v+"px")}
    const p=v+22+"px";if(a.paddingBottom!==p)a.paddingBottom=p}
  return r};
const guarda=v=>{S.phid=v;if(v)S.prest=false;save();fit();try{hap("paso")}catch(e){}};
{let g=null,eat=0;const alto=()=>pl.offsetHeight+24,baja=y=>{pl.style.transform=`translateY(${y.toFixed(1)}px)`;document.getElementById("bar").style.setProperty("--velo",Math.max(0,1-Math.max(0,y)/26).toFixed(2))};
 document.addEventListener("pointerdown",e=>{if(!HZ()||e.button||!e.isPrimary||!e.target.closest)return;const t=e.target.closest("#lqtab"),l=!t&&!pl.classList.contains("open")&&!S.phid&&e.target.closest("#player .lqp");if(!t&&!l)return;
  g={t:!!t,l,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,s:[[e.clientY,e.timeStamp]]}},true);
 addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){g=null;return}if(Math.abs(dy)<8||g.t&&dy>0)return;if(g.t){g=null;eat=e.timeStamp;guarda(false);return}
   g.on=true;g.y+=dy>0?8:-8;g.b=pos(pl);pl.getAnimations().forEach(a=>a.cancel());B.classList.add("hzd");try{g.l.setPointerCapture(e.pointerId)}catch(_){}}
  g.s.push([e.clientY,e.timeStamp]);while(g.s.length>2&&e.timeStamp-g.s[0][1]>90)g.s.shift();let y=g.b+e.clientY-g.y;if(y<0)y=-6*(1-Math.exp(y/40));g.p=y;baja(Math.min(y,alto()))},true);
 const fin=e=>{if(!g||e.pointerId!==g.id)return;const k=g;g=null;if(!k.on)return;eat=e.timeStamp;const s=k.s[0],v=(e.clientY-s[0])/Math.max(16,e.timeStamp-s[1]),y=k.p||0;vel=Math.max(-900,Math.min(900,v*1000));
  if(e.type!=="pointercancel"&&(y>alto()*.36&&v>-.2||v>.45&&y>6)){vel=Math.max(0,vel);guarda(true)}else{vel=Math.min(0,vel);pliega(null)}};
 addEventListener("pointerup",fin,true);addEventListener("pointercancel",fin,true);
 document.addEventListener("click",e=>{if(eat&&e.timeStamp-eat<350){eat=0;e.stopImmediatePropagation();e.preventDefault()}},true)}
document.addEventListener("click",e=>{if(!HZ()||!e.target.closest)return;const o=e.target.closest("#lqhide"),t=!o&&e.target.closest("#lqtab");if(!o&&!t)return;
  e.preventDefault();e.stopImmediatePropagation();guarda(!!o)},true);
const apa=()=>{const q=HZ()&&V.name==="song"&&/^(style|tags|rhyme|sheets)$/.test(V.pn||"");if(B.classList.contains("hzp")!==q)B.classList.toggle("hzp",q);
  const c=HZ()&&V.name==="song"&&!!document.querySelector("#hl .bt>.pcbar");if(B.classList.contains("hzc")!==c)B.classList.toggle("hzc",c)};
{const p0=A.pn;A.pn=function(){const r=p0.apply(this,arguments);apa();return r};const r0=render;render=function(){const r=r0.apply(this,arguments);apa();return r}}
const gira=()=>{const tw=document.querySelector(".paper .tw"),k=tw&&tw.scrollHeight>tw.clientHeight?tw.scrollTop/(tw.scrollHeight-tw.clientHeight):null;
  try{bar()}catch(e){}try{fit()}catch(e){}apa();dispatchEvent(new Event("resize"));
  requestAnimationFrame(()=>{try{fit()}catch(e){}if(k!=null&&tw.isConnected)tw.scrollTop=k*(tw.scrollHeight-tw.clientHeight)});
  if(!RMQ.matches)["#bar","#player","#app"].forEach(q=>{const e=document.querySelector(q);if(e&&e.animate)e.animate([{opacity:0},{opacity:1}],{duration:260,easing:"ease-out"})})};
HZQ.addEventListener?HZQ.addEventListener("change",gira):HZQ.addListener(gira);
let ex="";new MutationObserver(()=>{const e=B.classList.contains("exon")+"|"+B.classList.contains("pmod")+"|"+B.classList.contains("xpov");if(e===ex)return;ex=e;if(HZ())fit()}).observe(B,{attributes:true,attributeFilter:["class"]});
if(HZ())gira();
document.addEventListener("click",e=>{if(HZ()&&e.target.closest&&e.target.closest("#publ .plr[data-pl]"))document.getElementById("publ").scrollTo({top:0,behavior:RMQ.matches?"auto":"smooth"})});
const TX={n:["Atril","Prompter","提词器","الملقّن","Prompter","Prompteur","Leggio"],no:["Escribe algo y aquí podrás cantarlo en grande.","Write something and sing it big here.","先写点歌词，就能在这里放大演唱。","اكتب شيئًا لتغنّيه هنا بخط كبير.","Tulis sesuatu, lalu nyanyikan di sini dengan huruf besar.","Écris quelque chose et chante-le ici en grand.","Scrivi qualcosa e qui potrai cantarlo in grande."],
 v:["Velocidad","Speed","速度","السرعة","Kecepatan","Vitesse","Velocità"],cd:["Cambiar a deslizante","Switch to slider","切换为滑块","التبديل إلى شريط التمرير","Ganti ke penggeser","Passer au curseur","Passa allo scorrimento"],cb:["Cambiar a botones","Switch to buttons","切换为按钮","التبديل إلى الأزرار","Ganti ke tombol","Passer aux boutons","Passa ai pulsanti"],
 pi:["Colorear la letra","Colour the lyrics","给歌词上色","تلوين الكلمات","Warnai lirik","Colorer les paroles","Colora il testo"],li:["Listo","Done","完成","تم","Selesai","Terminé","Fatto"],
 pa:["Toca un verso o desliza sobre unas palabras","Tap a line or slide across words","点一行，或在词上滑动","المس سطرًا أو مرّر على كلمات","Ketuk baris atau geser pada kata","Touche un vers ou glisse sur des mots","Tocca un verso o scorri su alcune parole"],
 fu:["Mi fuente","My font","我的字体","خطي","Font saya","Ma police","Il mio font"],ri:["Rimas","Rhymes","押韵","القوافي","Rima","Rimes","Rime"],pp:["Por partes","By section","按段落","حسب الأجزاء","Per bagian","Par parties","Per parti"],
 vo:["Voces","Voices","声部","الأصوات","Suara","Voix","Voci"],qu:["Quitar","Clear","清除","مسح","Hapus","Effacer","Togli"],de:["Deshacer","Undo","撤销","تراجع","Urungkan","Annuler","Annulla"],co:["Color","Colour","颜色","لون","Warna","Couleur","Colore"],
 p:["Reproducir o pausar","Play or pause","播放或暂停","تشغيل أو إيقاف مؤقت","Putar atau jeda","Lecture ou pause","Riproduci o pausa"]},x=k=>TX[k][S.lang|0]||TX[k][0];
const KMN=["tChorus","tVerse","tBridge","tIntro",0,0,0],KMC=["#f0a13c","#5f9fe0","#a884e6","#62b57c","#e87a9d","#35b3ab","#c9a94e"],
 KMR=[/estribillo|\bcoro\b|chorus|hook|refr[aá]in|reff|副歌|لازمة/i,/estrofa|verso|verse|couplet|bait|主歌|مقطع/i,/puente|bridge|pont|pre|桥|جسر/i,/intro|outro|inter|尾奏|前奏|مقدمة|ختام/i],
 kmLee=(id,tx)=>{const e=(S.km||{})[id];if(!e||!Array.isArray(e.m)||typeof e.t!=="string")return[];const m=e.m.filter(r=>Array.isArray(r)&&r[1]>r[0]&&KMC[r[2]]).map(r=>({a:r[0],b:r[1],k:r[2]}));
  return(e.t===tx?m:fmtMove(m,e.t,tx)).filter(r=>r.b>r.a&&r.a>=0&&r.b<=tx.length)},
 kmPon=(id,tx,m)=>{const K=Object.assign({},S.km);if(m.length)K[id]={t:tx,m:m.map(r=>[r.a,r.b,r.k]),at:Date.now()};else delete K[id];
  const v=Object.keys(K);if(v.length>80)v.sort((a,b)=>(K[a].at||0)-(K[b].at||0)).slice(0,v.length-80).forEach(k=>delete K[k]);S.km=K;save()},
 kmSet=(m,a,b,k)=>{const o=[];m.forEach(r=>{if(r.b<=a||r.a>=b)o.push(r);else{if(r.a<a)o.push({a:r.a,b:a,k:r.k});if(r.b>b)o.push({a:b,b:r.b,k:r.k})}});if(k!=null)o.push({a,b,k});o.sort((x,y)=>x.a-y.a);
  const z=[];o.forEach(r=>{const u=z[z.length-1];if(u&&u.k===r.k&&u.b===r.a)u.b=r.b;else z.push(r)});return z};
function atLetra(h,tx,M,D){const st=h.style||{},fu=S.atu!==0,ri=S.atr!==0,F=fu?h.fmt||[]:[],me=ri?rmeta(tx):[],L=[];let o=0;
  tx.split("\n").forEach((ln,i)=>{const q=ln.trim(),a=o+(ln.length-ln.trimStart().length);L.push({q,a,b:a+q.length,i});o+=ln.length+1});
  const trozo=(l)=>{const w=me[l.i]&&me[l.i].c>=0&&l.q.match(/(\p{L}[\p{L}'’]*)[^\p{L}]*$/u),ra=w?l.a+w.index:-1,rb=w?ra+w[1].length:-1,en=M.some(r=>r.a<=l.a&&r.b>=l.b);let s="",pos=0;
    const parte=(a,b)=>{const c=new Set([a,b]);F.forEach(r=>{c.add(r.a);c.add(r.b)});if(!en)M.forEach(r=>{c.add(r.a);c.add(r.b)});const C=[...c].filter(x=>x>=a&&x<=b).sort((x,y)=>x-y);let z="";
      for(let i=0;i<C.length-1;i++){const f=F.find(r=>r.a<=C[i]&&r.b>=C[i+1]),k=en?null:M.find(r=>r.a<=C[i]&&r.b>=C[i+1]);let y=esc(tx.slice(C[i],C[i+1]));const mr=k&&k.a!==C[i],ms=k&&k.b!==C[i+1];
        if(f)y=`<span style="${esc(runCss(Object.assign({},f,{z:0}),true)+(f.z&&st.size?"font-size:"+Math.max(.6,Math.min(1.6,f.z/st.size)).toFixed(2)+"em;":""))}">${y}</span>`;
        if(k)y=`<span class="fk${mr?" sa":""}${ms?" sz":""}" style="--fc:${KMC[k.k]}">${y}</span>`;z+=y}return z};
    for(const m of l.q.matchAll(/\S+/gu)){const a=l.a+m.index,b=a+m[0].length;if(m.index>pos)s+=parte(l.a+pos,a);
      s+=`<span class="w" data-a="${a}" data-b="${b}">`+(ra>=a&&ra<b?parte(a,ra)+`<mark style="--c:${RH[me[l.i].c]}">${parte(ra,Math.min(b,rb))}</mark>`+(rb<b?parte(rb,b):""):parte(a,b))+"</span>";pos=m.index+m[0].length}
    return s};
  let s="",ab=null,sec=0,ul="";
  L.forEach(l=>{const k=l.q&&(M.find(r=>r.a<=l.a&&r.b>=l.b)||{}).k;if(ab!=null&&ab!==k){s+="</div>";ab=null}
    if(!l.q){s+="<hr>";return}
    if(isTag(l.q)){s+=`<p class="sec" dir="auto" data-a="${l.a}" data-b="${l.b}"${k!=null?` style="--ac:${KMC[k]}"`:""}>${esc(l.q.slice(1,-1).trim())}</p>`;if(k!=null)sec=1;else sec=2;ab=null;return}
    if(k!=null&&ab==null){s+=`<div class="fj" style="--fc:${KMC[k]}">${KMN[k]&&!sec?`<small>${esc(t(KMN[k]))}</small>`:""}`;ab=k}sec=0;
    const q=D&&D.au[l.i],c=q&&q!=="-"?D.de(q):null;
    if(c){const ini=q!==ul;ul=q;s+=`<p class="v du${c.lado?" ot":""}${ini?" ini":""}" data-q="${esc(q)}" dir="auto" style="--q:${c.col}" data-a="${l.a}" data-b="${l.b}">${ini?`<i class="pu" role="img" aria-label="${esc(c.nm)}"><i>${c.av()}</i></i>${c.mi?"":`<small dir="auto">${esc(c.nm)}</small>`}`:""}<span class="tx">${trozo(l)}</span></p>`}
    else s+=`<p class="v" dir="auto" data-a="${l.a}" data-b="${l.b}">${trozo(l)}</p>`});
  return s+(ab!=null?"</div>":"")}
const abre=()=>{if(document.getElementById("atril"))return;const s=song(),h=sheet(),tx=h.text||"",R=tx.split("\n").map(q=>q.trim());
  if(!R.some(q=>q&&!isTag(q))){msg(x("n")+": "+x("no"));return}
  const el=document.createElement("div");el.id="atril";el.className="xov";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",x("n"));if((S.lang|0)===3)el.dir="rtl";
  el.innerHTML=`<div class="lzar" aria-hidden="true"><i></i></div><div class="ats"><div class="atx"></div></div>
<p class="ath" aria-live="polite">${esc(x("pa"))}</p><button type="button" class="ib atw" aria-pressed="false" aria-label="${esc(x("pi"))}"></button>
<div class="ato"><button type="button" class="tgn" data-o="u">${esc(x("fu"))}</button><button type="button" class="tgn" data-o="r">${esc(x("ri"))}</button><button type="button" class="tgn" data-o="v">${esc(x("vo"))}</button><button type="button" class="tgn" data-o="p">${esc(x("pp"))}</button><button type="button" class="tgn" data-o="d" aria-label="${esc(x("de"))}">${ic("undo")}</button></div>
<div class="atm"><div class="atc" role="radiogroup" aria-label="${esc(x("pi"))}">${KMC.map((c,i)=>`<button type="button" role="radio" data-k="${i}" style="--fc:${c}" aria-label="${esc(KMN[i]?t(KMN[i]):x("co")+" "+(i+1))}"><i></i>${KMN[i]?`<small>${esc(t(KMN[i]))}</small>`:""}</button>`).join("")}<button type="button" role="radio" data-k="-1"><i class="go"></i><small>${esc(x("qu"))}</small></button></div><button type="button" class="xovx" aria-label="${esc(t("back"))}">${ic("x")}</button><button type="button" class="atf" data-d="1" aria-label="${esc(t("kFast"))}">${ic("plus")}</button><button type="button" class="atv"><b></b><i aria-hidden="true"></i></button><button type="button" class="atf" data-d="-1" aria-label="${esc(t("kSlow"))}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><div class="atr" role="slider" tabindex="0" aria-label="${esc(x("v"))}" aria-valuemin="0.5" aria-valuemax="2"><i class="atl"><s></s></i><i class="atk"></i></div><button type="button" class="atp" aria-label="${esc(x("p"))}">${ic("play")}</button></div>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
  const sc=el.querySelector(".ats"),ax=el.querySelector(".atx"),bp=el.querySelector(".atp"),at=el.querySelector(".atm"),out=el.querySelector(".atv"),rl=el.querySelector(".atr"),kn=rl.querySelector(".atk"),lz=rl.querySelector("s"),beat=()=>s.beats.findIndex(b=>b&&S.lib.some(l=>l.id===b)),mio=()=>!!curId&&s.beats.includes(curId);
  const D=(()=>{if(!s._pc||!window.autDe)return null;const au=autDe(s,h,tx),V=[...new Set(R.map((q,i)=>q&&!isTag(q)?au[i]:"-").filter(q=>q&&q!=="-"))];if(!V.some(q=>q!==pcYo(s)))return null;
    const C={};V.forEach(q=>C[q]=autCara(s,q));const A=V.find(q=>C[q].mi)||V[0];V.forEach(q=>C[q].lado=q!==A);return{au,de:q=>C[q]}})();
  let P=[],M=kmLee(h.id,tx),pin=false,pk=0,Hi=[];
  const pinta=()=>{const c=sc.scrollTop+sc.clientHeight*.5,r=P.find(p=>p.offsetTop+p.offsetHeight>c),d=r?r.offsetTop-sc.scrollTop:0,i=P.indexOf(r),st=h.style||{},fu=S.atu!==0;
    ax.style.fontFamily=fu?FONTS[st.font]||"":"";ax.style.fontWeight=fu?st.bold?"700":"500":"";ax.style.color=fu&&st.color||"";ax.style.textAlign=fu&&st.al||"";
    const du=D&&S.ata!==0?D:null;ax.classList.toggle("duo",!!du);ax.innerHTML=atLetra(h,tx,M,du);P=[...ax.querySelectorAll("p.v")];on=-1;if(i>=0&&P[i]){sc.scrollTop=P[i].offsetTop-d;y=sc.scrollTop}};
  let solo=false,y=0,t0=0,dedo=0,lt=now(),on=-1,raf=0,pint=null,ini=0;
  const va=()=>beat()>=0?playing&&mio():solo,
   vel=()=>{const m=P[P.length-1].offsetTop-P[0].offsetTop,d=mio()&&dur()||P.length*4;return m/Math.max(12,d)*(s.ksp||1)},
   rot=()=>{const n=(s.ksp||1).toFixed(2).replace(/0$/,"")+"×";if(out.firstChild.textContent!==n){out.firstChild.textContent=n;rl.setAttribute("aria-valuenow",s.ksp||1);rl.setAttribute("aria-valuetext",n)}el.querySelector('[data-d="1"]').disabled=(s.ksp||1)>=2;el.querySelector('[data-d="-1"]').disabled=(s.ksp||1)<=.5},
   luz=()=>{const c=sc.scrollTop+sc.clientHeight*.5;let i=P.findIndex(p=>p.offsetTop+p.offsetHeight>c);if(i<0)i=P.length-1;if(i!==on){if(P[on])P[on].classList.remove("va");P[i].classList.add("va");on=i;
     if(D){const n=P[i+1]&&P[i+1].matches(".ini")?P[i+1]:null,q=P[i].dataset.q;P.forEach(p=>{if(p.dataset.q){p.classList.toggle("prox",p===n);if(p.matches(".ini")){let j=P.indexOf(p),z=0;for(;j<P.length&&P[j].dataset.q===p.dataset.q;j++)if(j===i)z=1;p.classList.toggle("turno",!!z)}}});
       if(n&&va()&&!n.matches(".ot"))try{hap("firme")}catch(e){}}}},
   paso=ts=>{if(!el.isConnected||el.inert)return;raf=requestAnimationFrame(paso);const dt=t0?Math.min(.1,(ts-t0)/1000):0;t0=ts;const v=va();
    if(v!==pint){pint=v;bp.innerHTML=ic(v?"pause":"play");bp.setAttribute("aria-pressed",v)}
    const tm=now();if(mio()&&playing&&tm<lt-.5&&tm<1.5&&!dedo){sc.scrollTo({top:0,behavior:"smooth"});ini=ts+700}lt=tm;
    if(Math.abs(sc.scrollTop-y)>1.5)y=sc.scrollTop;
    if(v&&!pin&&!dedo&&ts>ini){y=Math.min(sc.scrollHeight-sc.clientHeight,y+vel()*dt);sc.scrollTop=y}
    luz()};
  pinta();rot();raf=requestAnimationFrame(paso);
  const bw=el.querySelector(".atw"),PIN='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5c-4 1.6-8.4 5.6-10.6 9.2l2.4 2.4c3.6-2.2 7.6-6.6 8.2-11.6z"/><path d="M9.4 13.6c-2.3-.3-4 1.2-4.2 3.3-.1 1.5-.8 2.5-2 3.1 3.2 1.1 8.6.4 8.7-3.9"/></svg>',
   ops=()=>{el.querySelectorAll("[data-o]").forEach(b=>{const k=b.dataset.o,v=k==="u"?S.atu!==0:k==="r"?S.atr!==0:k==="v"?S.ata!==0:null;if(k==="v")b.hidden=!D;if(v!==null){b.setAttribute("aria-pressed",v);b.classList.toggle("on",v)}else if(k==="p")b.hidden=!R.some(q=>isTag(q));else b.disabled=!Hi.length});
     el.querySelectorAll(".atc [data-k]").forEach(b=>{const v=+b.dataset.k===pk;b.setAttribute("aria-checked",v);b.classList.toggle("on",v)})},
   pinModo=v=>{pin=v;el.classList.toggle("pi",v);bw.innerHTML=v?ic("check"):PIN;bw.setAttribute("aria-pressed",v);bw.setAttribute("aria-label",x(v?"li":"pi"));ops();if(!v&&S.atd)modo()},
   cambia=m=>{Hi.push(M);if(Hi.length>40)Hi.shift();M=m;kmPon(h.id,tx,M);pinta();ops();try{hap("paso")}catch(e){}},
   lineas=(a,b)=>{let o=0;return tx.split("\n").map(q=>{const i=o+(q.length-q.trimStart().length),e=i+q.trim().length;o+=q.length+1;return[i,e,q.trim()]}).filter(q=>q[2]&&q[0]<b&&q[1]>a)},
   parte=a=>{const L=lineas(0,tx.length+1),i=L.findIndex(q=>q[0]===a);let j=i+1;while(j<L.length&&!isTag(L[j][2]))j++;return L.slice(i,j)},
   llena=(m,L,k)=>L.reduce((z,q)=>kmSet(z,q[0],q[1],k),m),
   toca=(L)=>{const k=pk<0?null:pk,ya=k!=null&&L.every(q=>M.some(r=>r.k===k&&r.a<=q[0]&&r.b>=q[1]));cambia(llena(M,L,ya?null:k))};
  bw.onclick=()=>pinModo(!pin);
  el.querySelector(".atc").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){pk=+b.dataset.k;ops()}});
  el.querySelector(".ato").addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled)return;const k=b.dataset.o;
    if(k==="u"){S.atu=S.atu===0?1:0;save();pinta()}else if(k==="r"){S.atr=S.atr===0?1:0;save();pinta()}
    else if(k==="v"){S.ata=S.ata===0?1:0;save();pinta()}
    else if(k==="d"){M=Hi.pop();kmPon(h.id,tx,M);pinta()}
    else{let otro=4;const V={};cambia(lineas(0,tx.length+1).filter(q=>isTag(q[2])).reduce((m,q)=>{const n=q[2].slice(1,-1).replace(/\s+\d+:\d\d$/,"").replace(/\s*\d+$/,"").trim().toLowerCase();let c=[2,0,1,3].find(i=>KMR[i].test(n));if(c===undefined)c=V[n]!==undefined?V[n]:V[n]=4+(otro++-4)%3;return llena(m,parte(q[0]),c)},M))}
    ops()});
  let ge=null;const pal=e=>{const z=document.elementFromPoint(e.clientX,e.clientY);return z&&sc.contains(z)?z.closest(".w"):null},
   marca=()=>{const a=Math.min(ge.a,ge.z),b=Math.max(ge.b,ge.y);ax.querySelectorAll(".w").forEach(w=>w.classList.toggle("pv",+w.dataset.a>=a&&+w.dataset.b<=b))};
  sc.addEventListener("pointerdown",e=>{if(!pin||ge||e.button>0)return;ge={id:e.pointerId,x:e.clientX,y0:e.clientY,p:e.target.closest("p"),w:pal(e),m:0};ax.style.setProperty("--fp",pk<0?"#8885":KMC[pk])});
  sc.addEventListener("pointermove",e=>{if(!ge||e.pointerId!==ge.id)return;const dx=Math.abs(e.clientX-ge.x),dy=Math.abs(e.clientY-ge.y0);
    if(!ge.m){if(dy>10&&dy>dx){ge=null;return}if(dx<9)return;const w=ge.w||pal(e);if(!w)return;ge.m=1;ge.a=ge.z=+w.dataset.a;ge.b=ge.y=+w.dataset.b;try{sc.setPointerCapture(e.pointerId)}catch(z){}}
    const w=pal(e);if(w){ge.z=+w.dataset.a;ge.y=+w.dataset.b}marca()});
  sc.addEventListener("pointerup",e=>{if(!ge||e.pointerId!==ge.id)return;const g=ge;ge=null;
    if(g.m){const a=Math.min(g.a,g.z),b=Math.max(g.b,g.y);cambia(lineas(a,b).filter(q=>!isTag(q[2])).reduce((m,q)=>kmSet(m,Math.max(a,q[0]),Math.min(b,q[1]),pk<0?null:pk),M))}
    else if(g.p&&g.p.isConnected){const a=+g.p.dataset.a;toca(g.p.matches(".sec")?parte(a):lineas(a,a+1))}});
  sc.addEventListener("pointercancel",()=>{if(ge){ge=null;ax.querySelectorAll(".pv").forEach(w=>w.classList.remove("pv"))}});
  sc.addEventListener("touchstart",()=>{dedo=1},{passive:true});["touchend","touchcancel"].forEach(k=>sc.addEventListener(k,e=>{if(!e.touches.length){dedo=0;ini=performance.now()+250}},{passive:true}));
  el.querySelectorAll(".atf").forEach(b=>b.onclick=()=>{s.ksp=Math.round(Math.max(.5,Math.min(2,(s.ksp||1)+b.dataset.d*.25))*100)/100;save();rot();try{hap("paso")}catch(e){}});
  const pq=v=>(Math.log2(v)+1)/2,qv=q=>Math.pow(2,q*2-1),MA=[.5,.75,1,1.25,1.5,1.75,2].map(pq);
  let q=pq(s.ksp||1),me=q,vq=0,mv=0,tq0=0,ag=null,rk=null,ul=0;
  const mide=()=>{const w=rl.clientWidth,h=rl.clientHeight,ve=h>w;rk={ve,l:(ve?h-kn.offsetHeight:w-kn.offsetWidth),g:ve?-1:getComputedStyle(rl).direction==="rtl"?-1:1}},
   pone=()=>{if(!rk||rk.l<=0)return;const o=(rk.g<0?1-q:q)-.5,p=o*rk.l;kn.style.transform=rk.ve?`translateY(${p}px)`:`translateX(${p}px)`;lz.style.transform=rk.ve?`translateY(${o*50}%) scaleY(${Math.abs(o)})`:`translateX(${o*50}%) scaleX(${Math.abs(o)})`},
   muesca=(a,b)=>MA.some(m=>(a<m)!==(b<m)),
   anda=ts=>{const dt=tq0?Math.min(.032,(ts-tq0)/1000):.016;tq0=ts;const a=q;if(RMQ.matches){q=me;vq=0}else for(let i=0;i<4;i++){vq+=((me-q)*190-vq*28)*dt/4;q+=vq*dt/4}
     q=Math.max(0,Math.min(1,q));const quieto=Math.abs(me-q)<.0008&&Math.abs(vq)<.004;if(quieto){q=me;vq=0}
     if(muesca(a,q))try{hap("paso")}catch(e){}
     s.ksp=Math.round(qv(q)*(quieto&&!ag?20:100))/(quieto&&!ag?20:100);pone();rot();
     if(quieto&&!ag){mv=0;save()}else if(quieto)mv=0;else mv=requestAnimationFrame(anda)},
   va2=p=>{me=Math.max(0,Math.min(1,p));if(!mv){tq0=0;mv=requestAnimationFrame(anda)}},
   iman=p=>{const m=MA.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a);return Math.abs(m-p)<.014?m:p},
   fino=p=>pq(Math.max(.5,Math.min(2,Math.round(qv(Math.max(0,Math.min(1,p)))*20)/20))),
   dedoEn=e=>{const r=rl.getBoundingClientRect(),k=rk.ve?(e.clientY-r.top-kn.offsetHeight/2)/rk.l:(e.clientX-r.left-kn.offsetWidth/2)/rk.l;return rk.g<0?1-k:k};
  rl.addEventListener("pointerdown",e=>{if(ag||e.button>0)return;mide();const p=dedoEn(e),cerca=Math.abs(p-q)*rk.l<30;ag={id:e.pointerId,d:cerca?q-p:0,x:e.clientX,y:e.clientY,m:0};try{rl.setPointerCapture(e.pointerId)}catch(z){}rl.classList.add("ag");if(!cerca)va2(iman(p))});
  rl.addEventListener("pointermove",e=>{if(!ag||e.pointerId!==ag.id)return;if(Math.hypot(e.clientX-ag.x,e.clientY-ag.y)>6)ag.m=1;if(ag.m)va2(iman(dedoEn(e)+ag.d))});
  ["pointerup","pointercancel","lostpointercapture"].forEach(k=>rl.addEventListener(k,e=>{if(!ag||e.pointerId!==ag.id)return;const m=ag.m;ag=null;rl.classList.remove("ag");const h=performance.now();
    if(k==="pointerup"&&!m&&h-ul<330){ul=0;va2(pq(1))}else{ul=m?0:h;va2(fino(me))}}));
  rl.addEventListener("keydown",e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(!d&&e.key!=="Home"&&e.key!=="End")return;e.preventDefault();e.stopPropagation();va2(d?fino(pq(Math.max(.5,Math.min(2,Math.round((qv(me)+d*.05)*20)/20)))):e.key==="Home"?0:1)});
  const modo=()=>{const d=!!S.atd;at.classList.toggle("ds",d);out.setAttribute("aria-label",x(d?"cb":"cd"));if(d){q=me=pq(s.ksp||1);vq=0;mide();pone()}};
  out.onclick=()=>{S.atd=S.atd?0:1;cancelAnimationFrame(mv);mv=0;ag=null;s.ksp=Math.round((s.ksp||1)*20)/20;save();modo();rot();if(!RMQ.matches)at.querySelectorAll(".atf,.atr,.atv").forEach(b=>b.animate&&b.animate([{opacity:0},{opacity:1}],{duration:240,easing:"ease-out"}))};
  modo();if(window.ResizeObserver)new ResizeObserver(()=>{if(S.atd){mide();pone()}}).observe(rl);
  bp.onclick=()=>{const i=beat();if(i<0){solo=!solo;return}if(mio())A.play();else A.beat(s.id,i)};
  el.querySelector(".xovx").onclick=()=>{cancelAnimationFrame(raf);scrOut(el)};
  pinModo(false);bp.focus({preventScroll:true})};
const v0=VIEWS.song;VIEWS.song=function(){const r=v0.apply(this,arguments);try{const p=document.querySelector("#app>.paper");if(p&&sheet().type!=="score"&&!p.querySelector(".atb")){p.classList.add("catb");
  p.insertAdjacentHTML("beforeend",`<button type="button" class="tgn atb" hidden>${ic("expand")}<span>${esc(x("n"))}</span></button>`);p.lastElementChild.onclick=abre;const at=p.lastElementChild;requestAnimationFrame(()=>{if(at.offsetWidth)p.style.setProperty("--atb",at.offsetWidth+20+"px")})}}catch(e){console.error(e)}return r};
if(V.name==="song")VIEWS.song();
}catch(e){console.error(e)}})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){"use strict";
(()=>{
const o=(x,y)=>`style="transform-origin:${x}px ${y}px"`;
const I={
mega:["#ff9a3d","#ffe2b0","Megáfono|Megaphone|扩音器|مكبر صوت|Megafon|Mégaphone|Megafono",`<g class="g-sw" ${o(7,14)}><path class="f" d="M4.4 10.2h4L17 5v13.4l-8.6-4.6h-4a1.2 1.2 0 01-1.2-1.2v-1.2a1.2 1.2 0 011.2-1.2z"/><path d="M6.6 14l1.2 5h2.4l-1-4.2" class="k2"/><path class="h" d="M9.6 11.2l4.8-2.8"/></g><path class="c2 g-tw" d="M19.4 8.6a4.4 4.4 0 010 6.2"/><path class="c2 g-tw d2" d="M21.4 6.4a7.6 7.6 0 010 10.6"/>`],
campana:["#ffc24d","#fff0c2","Campana|Bell|铃铛|جرس|Lonceng|Cloche|Campanella",`<g class="g-ring" ${o(12,3)}><path class="f" d="M12 3.6a5.8 5.8 0 015.8 5.8c0 4.4 1.8 5.8 1.8 7H4.4c0-1.2 1.8-2.6 1.8-7A5.8 5.8 0 0112 3.6z"/><path class="h" d="M8.4 9.4A3.7 3.7 0 0110.6 6"/></g><path class="c2 g-ring d2" ${o(12,3)} d="M10 19a2.1 2.1 0 004 0" stroke-width="2"/>`],
aviso:["#ff7a4d","#ffe0b0","Aviso|Notice|提示|تنبيه|Peringatan|Avis|Avviso",`<g class="g-pu"><path class="f" d="M12 3.4l9.2 16.2H2.8z"/></g><path class="ink g-tw" d="M12 9.4v4.6M12 16.9v.1" stroke-width="2.1"/>`],
novedad:["#ffd45c","#fff6d2","Novedad|New|新功能|جديد|Baru|Nouveauté|Novità",`<path class="f g-pu" d="M12 2.4l2.3 6.1 6.1 2.3-6.1 2.3L12 19.2l-2.3-6.1-6.1-2.3 6.1-2.3z"/><path class="c2 g-tw" d="M19 16.4v4.4M16.8 18.6h4.4"/><path class="c2 g-tw d2" d="M4.8 17v3M3.3 18.5h3"/>`],
trofeo:["#ffc83d","#fff2c0","Trofeo|Trophy|奖杯|كأس|Piala|Trophée|Trofeo",`<path class="k2" d="M7.4 6H4.2c0 3.4 1.4 5.2 3.8 5.6M16.6 6h3.2c0 3.4-1.4 5.2-3.8 5.6"/><path class="f" d="M7.2 3.8h9.6v5.4a4.8 4.8 0 01-9.6 0z"/><path class="k2" d="M12 14v3.4M8.4 20.4h7.2l-1-3h-5.2z"/><path class="h" d="M9.4 6v3.2"/><path class="c2 g-tw" d="M14.2 1.4v3M12.7 2.9h3"/>`],
corona:["#ffce45","#ff8f6b","Corona|Crown|皇冠|تاج|Mahkota|Couronne|Corona",`<g class="g-fl"><path class="f" d="M3.4 8l4.4 3.6L12 5.2l4.2 6.4L20.6 8l-1.8 9.6H5.2z"/><path class="k2" d="M5.6 20.4h12.8"/><circle class="c2f g-tw" cx="12" cy="14" r="1.4"/></g><circle class="c3 g-tw d2" cx="12" cy="3" r="1.1" fill="currentColor"/>`],
medalla:["#ffb347","#ff6f86","Medalla|Medal|奖牌|ميدالية|Medali|Médaille|Medaglia",`<path class="c2" d="M8 2.6l3 6M16 2.6l-3 6" stroke-width="3"/><g class="g-flip"><circle class="f" cx="12" cy="15" r="6.2"/><path class="ink" d="M12 11.8l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z" stroke-width="1"/></g>`],
estrella:["#ffd23d","#fff6c8","Estrella|Star|星星|نجمة|Bintang|Étoile|Stella",`<g class="g-sw"><path class="f" d="M12 3l2.7 5.7 6.2.8-4.5 4.3 1.1 6.2L12 17l-5.5 3 1.1-6.2-4.5-4.3 6.2-.8z"/><path class="h" d="M10.6 9.6l-2.4.5"/></g><circle class="c3 g-tw" cx="20.4" cy="4.4" r="1" fill="currentColor"/><circle class="c3 g-tw d2" cx="3.8" cy="4.8" r=".9" fill="currentColor"/>`],
regalo:["#ff6f86","#ffd98a","Regalo|Gift|礼物|هدية|Hadiah|Cadeau|Regalo",`<path class="f" d="M4.6 11.6h14.8v8.6H4.6z"/><g class="g-tapa" ${o(5,11)}><rect class="f" x="3.4" y="7.6" width="17.2" height="4" rx="1"/><path class="c2" d="M12 7.4c-1.2-3-5.4-4.4-5.4-1.9 0 1.6 2.8 1.9 5.4 1.9zM12 7.4c1.2-3 5.4-4.4 5.4-1.9 0 1.6-2.8 1.9-5.4 1.9z"/></g><path class="c2" d="M12 11.8v8.2" stroke-width="2.2"/>`],
cohete:["#5fb8ff","#ffb347","Lanzamiento|Launch|发布|إطلاق|Peluncuran|Lancement|Uscita",`<g class="g-fl"><path class="f" d="M12 2.4c3.2 2.4 4.4 5.6 4.2 9.4L14.4 16H9.6l-1.8-4.2C7.6 8 8.8 4.8 12 2.4z"/><path class="k2" d="M7.8 11.4L5 14.6l.6 3 2.8-2.4M16.2 11.4l2.8 3.2-.6 3-2.8-2.4"/><circle class="c2f" cx="12" cy="8.8" r="1.7"/></g><path class="c2 g-lla" ${o(12,17)} d="M10.4 17.6L12 22l1.6-4.4z" fill="currentColor"/>`],
fuego:["#ff7a2e","#ffe07a","Fuego|Fire|火焰|نار|Api|Feu|Fuoco",`<path class="f g-lla" ${o(12,21)} d="M12.6 2.2c.6 3.8 5.8 5.8 5.8 11.2a6.4 6.4 0 01-12.8 0c0-2.6 1.4-4.2 2.8-5.6.2 1.6.8 2.6 1.8 2.8-.2-3 .4-6.2 2.4-8.4z"/><path class="c2f g-lla d2" ${o(12,20)} d="M12 19.6a3 3 0 01-3-3c0-1.8 1.6-2.6 3-4.4 1.4 1.8 3 2.6 3 4.4a3 3 0 01-3 3z"/>`],
reto:["#ff5c74","#fff0e2","Reto|Challenge|挑战|تحدٍّ|Tantangan|Défi|Sfida",`<circle class="f" cx="11" cy="13" r="8.4"/><circle class="c2" cx="11" cy="13" r="5.2"/><circle class="c2f g-pu" cx="11" cy="13" r="2"/><g class="g-dar"><path class="k2" d="M11 13l8-8" stroke-width="1.8"/><path class="c2" d="M17.2 6.8V3.6l2.4-2v2.8h2.8l-2 2.4z"/></g>`],
evento:["#ff8a5c","#fff2dc","Evento|Event|活动|فعالية|Acara|Événement|Evento",`<rect class="f" x="3.6" y="5" width="16.8" height="15.4" rx="2.6"/><path class="c2" d="M4 9.8h16"/><path class="k2" d="M8 3v4M16 3v4" stroke-width="2"/><path class="c2f g-pu" ${o(12,15)} d="M12 11.8l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>`],
tiempo:["#6fd3c0","#eafff8","Últimas horas|Last hours|最后时刻|الساعات الأخيرة|Jam terakhir|Dernières heures|Ultime ore",`<circle class="f" cx="12" cy="13" r="8.2"/><path class="k2" d="M9.8 2.4h4.4M12 2.6v2.2M18.4 6l1.4-1.4"/><path class="c2 g-vu" ${o(12,13)} d="M12 13V7.6" stroke-width="2"/><path class="c2 g-vu len" ${o(12,13)} d="M12 13h3.4" stroke-width="2"/>`],
entrada:["#c78bff","#f4e4ff","Entrada|Ticket|门票|تذكرة|Tiket|Billet|Biglietto",`<g class="g-sw"><path class="f" d="M3 7.4h18v3a1.9 1.9 0 000 3.8v3H3v-3a1.9 1.9 0 000-3.8z"/><path class="c2" d="M14.6 8v1.6M14.6 11.5v1.6M14.6 15v1.6"/><path class="c2f g-tw" d="M8.6 9.6l.8 1.7 1.9.3-1.4 1.3.3 1.9-1.6-.9-1.7.9.4-1.9-1.4-1.3 1.8-.3z"/></g>`],
micro:["#ff78ab","#ffd6e6","Micrófono|Microphone|麦克风|ميكروفون|Mikrofon|Micro|Microfono",`<g class="g-sw" ${o(12,20)}><rect class="f" x="8.6" y="2.6" width="6.8" height="11.4" rx="3.4"/><path class="k2" d="M5.6 11a6.4 6.4 0 0012.8 0M12 17.4v3.4M8.8 21h6.4"/><path class="h" d="M10.8 5.6v3"/></g><path class="c2 g-tw" d="M20.6 5.4l1.6-1M20.8 8.6h1.8"/><path class="c2 g-tw d2" d="M3.4 5.4l-1.6-1M3.2 8.6H1.4"/>`],
nota:["#ff8fc0","#ffe08a","Canción|Song|歌曲|أغنية|Lagu|Chanson|Canzone",`<g class="g-fl"><path class="k2" d="M9 17V5.6l10-2.2v11.4" stroke-width="2"/><path class="k2" d="M9 9l10-2.2"/><ellipse class="f" cx="6.6" cy="17.4" rx="2.9" ry="2.4"/><ellipse class="f" cx="16.6" cy="15" rx="2.9" ry="2.4"/></g><circle class="c3 g-tw" cx="4.4" cy="6" r="1" fill="currentColor"/>`],
guitarra:["#e8944a","#ffe3b8","Guitarra|Guitar|吉他|غيتار|Gitar|Guitare|Chitarra",`<g class="g-sw" ${o(8,16)}><path class="k2" d="M12.6 11.4l6.6-6.6" stroke-width="2.4"/><path class="k2" d="M18 3.6l2.4 2.4" stroke-width="2.8"/><path class="f" d="M12.8 9.6c1.8 1 2.6 2.6 1.2 4.2-.8 1-.4 1.8-.6 3a5 5 0 01-5.6 4.2c-2.8-.2-4.6-2-4.8-4.8a5 5 0 014.2-5.6c1.2-.2 2 .2 3-.6.8-.8 1.8-.8 2.6-.4z"/><circle class="ink" cx="8.8" cy="15.2" r="1.7" fill="currentColor"/></g><path class="c2 g-tw" d="M17.6 13.4c1.4 1.4 1.4 3 0 4.4"/>`],
piano:["#ffe6c4","#c98a52","Piano|Piano|钢琴|بيانو|Piano|Piano|Pianoforte",`<rect class="f" x="3" y="6" width="18" height="12.6" rx="2"/><path class="ink" d="M7.5 13v5M12 13v5M16.5 13v5" stroke-width="1.2"/><g class="ink"><path class="g-tec" d="M7.5 7v5.4" stroke-width="2.6"/><path class="g-tec d2" d="M12 7v5.4" stroke-width="2.6"/><path class="g-tec d3" d="M16.5 7v5.4" stroke-width="2.6"/></g>`],
altavoz:["#8f9bff","#e3e7ff","Altavoz|Speaker|音箱|مكبّر|Speaker|Enceinte|Altoparlante",`<rect class="f" x="5.4" y="2.6" width="13.2" height="18.8" rx="2.8"/><circle class="c2f g-pu" cx="12" cy="7" r="1.7"/><circle class="ink" cx="12" cy="14.8" r="4"/><circle class="c2f g-pu d2" cx="12" cy="14.8" r="2"/><path class="c2 g-tw" d="M21 9v6M3 9v6"/>`],
disco:["#38c8e6","#fff0d0","Disco|Record|唱片|أسطوانة|Piringan|Disque|Disco",`<g class="g-vu len"><circle class="f" cx="12" cy="12" r="9.2"/><path class="ink" d="M12 5.6a6.4 6.4 0 015 2.4M12 18.4a6.4 6.4 0 01-5-2.4M12 8a4 4 0 013.2 1.5M12 16a4 4 0 01-3.2-1.5" stroke-width="1.1"/></g><circle class="c2f g-pu" cx="12" cy="12" r="2.4"/>`],
lapiz:["#ffb65c","#ff8f8f","Escribir|Write|写作|كتابة|Menulis|Écrire|Scrivi",`<g class="g-esc"><path class="f" d="M7 14.6L17 4.6l3 3-10 10-4 1z"/><path class="c2" d="M15 6.6l3 3" stroke-width="2"/></g><path class="c2 g-lin" pathLength="10" d="M3.6 21.2h13"/>`],
libro:["#7fc98a","#f2ffe6","Cuaderno|Notebook|笔记本|دفتر|Buku catatan|Carnet|Quaderno",`<path class="f" d="M12 6c-2.4-1.8-5.2-2-8.6-1.8v14c3.4-.2 6.2 0 8.6 1.8 2.4-1.8 5.2-2 8.6-1.8v-14C17.2 4 14.4 4.2 12 6z"/><path class="ink" d="M12 6.4V19" stroke-width="1.2"/><g class="c2"><path class="g-tw" d="M6 8.4c1.4 0 2.6.1 3.8.6M6 11.6c1.4 0 2.6.1 3.8.6"/><path class="g-tw d2" d="M18 8.4c-1.4 0-2.6.1-3.8.6M18 11.6c-1.4 0-2.6.1-3.8.6"/></g>`],
idea:["#ffe04d","#fff8d0","Idea|Idea|灵感|فكرة|Ide|Idée|Idea",`<g class="g-pu"><path class="f" d="M12 4.4a5.8 5.8 0 013.4 10.4c-.7.6-.9 1.2-.9 2h-5c0-.8-.2-1.4-.9-2A5.8 5.8 0 0112 4.4z"/></g><path class="k2" d="M9.8 19.2h4.4M10.6 21.4h2.8"/><path class="c2 g-tw" d="M12 .9v1.3M3.4 9.8H2M22 9.8h-1.4M5.6 3.8l1 1M18.4 3.8l-1 1"/>`],
corazon:["#ff5c74","#ffd0d4","Gracias|Thanks|感谢|شكرًا|Terima kasih|Merci|Grazie",`<g class="g-lat"><path class="f" d="M12 20.4S4 15.6 4 9.8A4.4 4.4 0 0112 7.4a4.4 4.4 0 018 2.4c0 5.8-8 10.6-8 10.6z"/><path class="h" d="M6.7 10.2a2.3 2.3 0 011.8-2.2"/></g>`],
gente:["#5fd0a8","#ffd98a","Comunidad|Community|社区|المجتمع|Komunitas|Communauté|Comunità",`<g class="g-fl d2 c2"><circle cx="5.4" cy="9" r="2.3" fill="currentColor"/><path d="M2 17.6c0-2.6 1.4-4 3.4-4M22 17.6c0-2.6-1.4-4-3.4-4" stroke-width="2.2"/><circle cx="18.6" cy="9" r="2.3" fill="currentColor"/></g><g class="g-fl"><circle class="f" cx="12" cy="8" r="3.4"/><path class="f" d="M5.8 19.4c0-3.8 2.6-5.8 6.2-5.8s6.2 2 6.2 5.8z"/></g>`],
colab:["#ffa564","#6fd0e8","Colaborar|Collaborate|合作|تعاون|Kolaborasi|Collaborer|Collabora",`<path class="g-iz" d="M10 7H7a5 5 0 000 10h3" stroke-width="3.2"/><path class="c2 g-de" d="M14 7h3a5 5 0 010 10h-3" stroke-width="3.2"/><path class="k2 g-tw" d="M9 12h6" stroke-width="2.6"/>`],
mundo:["#4fa8ff","#b9f0c8","Mundo|World|世界|العالم|Dunia|Monde|Mondo",`<circle class="f" cx="12" cy="12" r="8.6"/><path class="c2" d="M3.8 12h16.4M12 3.6c2.6 2.4 3.8 5.2 3.8 8.4s-1.2 6-3.8 8.4c-2.6-2.4-3.8-5.2-3.8-8.4S9.4 6 12 3.6z" stroke-width="1.2"/><g class="g-vu len"><circle class="c3" cx="21.8" cy="12" r="1.4" fill="currentColor"/></g>`],
brujula:["#e0b070","#ff7a5c","Explorar|Explore|探索|استكشاف|Jelajah|Explorer|Esplora",`<circle class="f" cx="12" cy="12" r="9"/><circle class="ink" cx="12" cy="12" r="6.6" stroke-width="1"/><g class="g-aguja"><path class="c2f" d="M12 5.8l2.2 6.2H9.8z"/><path class="ink" d="M12 18.2L9.8 12h4.4z" fill="currentColor" stroke="none"/></g>`],
bandera:["#ff7f50","#ffe0b0","Bandera|Flag|旗帜|علم|Bendera|Drapeau|Bandiera",`<path class="k2" d="M5.4 3v18.4" stroke-width="2.2"/><path class="f g-ond" ${o(5,9)} d="M5.6 4c3-1.6 5.2-1.4 7.4-.2s4.200 1.400 7 .2v9.600c-2.800 1.200-4.800 1-7-.2s-4.400-1.400-7.400.2z"/>`],
escudo:["#58c4a0","#eafff4","Seguridad|Security|安全|أمان|Keamanan|Sécurité|Sicurezza",`<path class="f g-pu" d="M12 2.8l7.600 2.600v5.800c0 5-3.200 8.200-7.600 10-4.400-1.800-7.600-5-7.600-10V5.400z"/><path class="c2 g-lin" pathLength="10" d="M8.400 12l2.600 2.600 4.800-5.200" stroke-width="2.300"/>`],
mejora:["#a8b4c8","#ffc46b","Mejoras|Improvements|改进|تحسينات|Peningkatan|Améliorations|Miglioramenti",`<g class="g-vu len"><path class="f" d="M10.600 2.800h2.800l.500 2.500 1.700.700 2.100-1.400 2 2-1.400 2.100.700 1.700 2.500.500v2.800l-2.500.500-.700 1.700 1.400 2.100-2 2-2.100-1.400-1.700.700-.500 2.500h-2.800l-.500-2.500-1.700-.700-2.100 1.400-2-2 1.400-2.100-.700-1.700-2.500-.500v-2.800l2.500-.500.700-1.700-1.400-2.100 2-2 2.100 1.400 1.700-.700z"/></g><circle class="c2f g-pu" cx="12" cy="12.300" r="3"/>`],
instalar:["#6fb8ff","#e2f1ff","Instalar|Install|安装|تثبيت|Pasang|Installer|Installa",`<rect class="f" x="6" y="2.400" width="12" height="19.200" rx="2.800"/><g class="c2 g-baja"><path d="M12 6.600v7M9 11l3 3 3-3" stroke-width="2.100"/></g><path class="c2" d="M9.400 17.800h5.200"/>`],
video:["#ff7272","#fff0e6","Vídeo|Video|视频|فيديو|Video|Vidéo|Video",`<rect class="f" x="3" y="9" width="18" height="11.600" rx="2"/><g class="g-tapa" ${o(3.5,9)}><path class="f" d="M3 5.600h18V9H3z"/><path class="c2" d="M6.400 9l2-3.200M11.200 9l2-3.200M16 9l2-3.200"/></g><path class="c2f g-pu" ${o(12,15)} d="M10.200 12v5.600l4.800-2.800z"/>`],
foto:["#b98cff","#f1e6ff","Foto|Photo|照片|صورة|Foto|Photo|Foto",`<path class="f" d="M4.800 7h3l1.600-2.600h5.200L16.200 7h3A1.800 1.800 0 0121 8.800v9a1.800 1.800 0 01-1.800 1.800H4.800A1.800 1.800 0 013 17.800v-9A1.800 1.800 0 014.800 7z"/><circle class="c2" cx="12" cy="13" r="3.900" stroke-width="1.900"/><circle class="c2f g-pu" cx="12" cy="13" r="1.600"/><path class="c3 g-tw" d="M19.600 1.400v3.600M17.800 3.200h3.600"/>`],
oferta:["#6ddc8c","#f0fff0","Oferta|Offer|优惠|عرض|Penawaran|Offre|Offerta",`<g class="g-ring" ${o(6,6)}><path class="f" d="M3.600 4.800a1.200 1.200 0 011.200-1.200h7l8.600 8.600a1.700 1.700 0 010 2.400l-5.800 5.800a1.700 1.700 0 01-2.400 0L3.600 11.800z"/><circle class="ink" cx="7.400" cy="7.400" r="1.200" fill="currentColor"/><path class="ink" d="M10.400 15l4.400-4.400M10.800 11.200h.1M14.400 14.500h.1" stroke-width="1.900"/></g>`]
};
const X={
_ok:["#6ddc8c","#f2fff4","",`<circle class="f" cx="12" cy="12" r="9"/><path class="c2 g-una" pathLength="10" d="M7.600 12.400l3 3 5.800-6.400" stroke-width="2.400"/>`],
_info:["#ffc24d","#fff6dc","",`<circle class="f g-pu" cx="12" cy="12" r="9"/><path class="ink" d="M12 11.200v5M12 7.700v.1" stroke-width="2.300"/>`],
_giro:["#6fb8ff","#e2f1ff","",`<circle class="k2" cx="12" cy="12" r="8.600" stroke-width="2.200" opacity=".35"/><path class="c2 g-vu" d="M12 3.400a8.600 8.600 0 018.600 8.600" stroke-width="2.400"/>`]};
const VIEJOS={spark:"novedad",flame:"fuego",trophy:"trofeo",ban:"aviso",flag:"bandera",note:"nota",star:"estrella",globe:"mundo",compass:"brujula",addhome:"instalar"};
const cod=k=>I[k]?k:VIEJOS[k]||"mega",lng=()=>{const n=S.lang|0;return n>=0&&n<7?n:0};
const nom=k=>{const a=I[cod(k)][2].split("|");return a[lng()]||a[0]};
const aic=k=>{const d=X[k]||I[cod(k)];return `<svg class="mj aic" style="--mc:${d[0]};--m2:${d[1]}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d[3]}</svg>`};
const TT=["Elige un icono","Choose an icon","选择图标","اختر أيقونة","Pilih ikon","Choisis une icône","Scegli un’icona"];
window.aic=aic;window.aicCol=k=>`--mc:${/^#ff[c-e]/.test(I[cod(k)][0])?"#ffab45":I[cod(k)][0]};--m2:${I[cod(k)][1]}`;
window.aicCampo=k=>{k=cod(k);return `<input type="hidden" id="adf-icono" value="${k}"><button type="button" class="aicb" data-a="adicopen" aria-haspopup="dialog">${aic(k)}<b>${esc(nom(k))}</b>${ic("down")}</button>`};
window.aicModal=m=>{const c=cod((document.getElementById("adf-icono")||{}).value);
  m.innerHTML=`<div class="sheet moodsh aicsh"><div class="moodhd"><b>${TT[lng()]}</b><button class="mooda" data-a="mclose" aria-label="×">${ic("x")}</button></div><div class="mgr">${Object.keys(I).map((k,i)=>`<button class="mood${k===c?" on":""}" style="--rc:${I[k][0]};--mc:${I[k][0]};--i:${i%8}" data-a="adicset" data-v="${k}" aria-pressed="${k===c}"><span class="av">${aic(k)}</span><small class="t">${esc(nom(k))}</small></button>`).join("")}</div></div>`;
  const b=m.querySelector(".mood.on"),g=m.querySelector(".mgr");if(b&&g)g.scrollTop=Math.max(0,b.offsetTop-g.offsetTop-g.clientHeight/2+50)};
Object.assign(A,{adicopen:()=>{try{window.lyricKb&&lyricKb.hide()}catch(e){}V.modal="adic";modal()},
  adicset:(id,v)=>{const n=document.getElementById("adf-icono");if(n){const w=n.parentNode;n.nextElementSibling.remove();n.outerHTML=aicCampo(v)}V.modal=false;modal()}});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
const P={
 t:["Modo productor","Producer mode","制作人模式","وضع المنتج","Mode produser","Mode producteur","Modalità produttore"],
 d:["Cambia la hoja de letras por tu organizador de beats","Swaps the lyric sheet for your beat organiser","用伴奏整理器替换歌词页","يستبدل ورقة الكلمات بمنظّم إيقاعاتك","Mengganti lembar lirik dengan pengatur beat-mu","Remplace la feuille de paroles par ton organiseur de beats","Cambia il foglio dei testi con il tuo archivio di beat"],
 on:["Modo productor activado. Tus letras siguen guardadas.","Producer mode on. Your lyrics are still saved.","制作人模式已开启，你的歌词仍然保存着。","تم تفعيل وضع المنتج. كلماتك ما زالت محفوظة.","Mode produser aktif. Lirikmu tetap tersimpan.","Mode producteur activé. Tes textes restent enregistrés.","Modalità produttore attivata. I tuoi testi restano salvati."],
 off:["Vuelve la hoja, con todas tus letras.","The sheet is back, with all your lyrics.","歌词页已恢复，所有歌词都在。","عادت ورقة الكلمات مع كل نصوصك.","Lembar lirik kembali, dengan semua lirikmu.","La feuille revient, avec tous tes textes.","Torna il foglio, con tutti i tuoi testi."],
 gate:["La hoja está desactivada en Modo productor.","The sheet is off in Producer mode.","制作人模式下歌词页已关闭。","ورقة الكلمات متوقفة في وضع المنتج.","Lembar lirik nonaktif dalam Mode produser.","La feuille est désactivée en Mode producteur.","Il foglio è disattivato in Modalità produttore."],
 back:["Activar la hoja","Turn the sheet on","开启歌词页","تفعيل الورقة","Aktifkan lembar","Activer la feuille","Attiva il foglio"],
 kept:["Tus letras, guardadas","Your lyrics, saved","你的歌词已保存","كلماتك محفوظة","Lirikmu tersimpan","Tes textes, enregistrés","I tuoi testi, salvati"],
 find:["Buscar por nombre, género, tono o BPM","Search by name, genre, key or BPM","按名称、风格、调性或 BPM 搜索","ابحث بالاسم أو النوع أو المقام أو BPM","Cari nama, genre, nada, atau BPM","Chercher par nom, genre, tonalité ou BPM","Cerca per nome, genere, tonalità o BPM"],
 all:["Todos","All","全部","الكل","Semua","Tous","Tutti"],idea:["Ideas","Ideas","灵感","أفكار","Ide","Idées","Idee"],ok:["Terminados","Finished","已完成","مكتملة","Selesai","Terminés","Finiti"],pub:["Publicados","Published","已发布","منشورة","Terbit","Publiés","Pubblicati"],sold:["Vendidos","Sold","已售出","مباعة","Terjual","Vendus","Venduti"],
 idea1:["Idea","Idea","灵感","فكرة","Ide","Idée","Idea"],ok1:["Terminado","Finished","已完成","مكتمل","Selesai","Terminé","Finito"],pub1:["Publicado","Published","已发布","منشور","Terbit","Publié","Pubblicato"],sold1:["Vendido","Sold","已售出","مباع","Terjual","Vendu","Venduto"],
 add:["Añadir beats","Add beats","添加伴奏","إضافة إيقاعات","Tambah beat","Ajouter des beats","Aggiungi beat"],fol:["Carpetas","Folders","文件夹","مجلدات","Folder","Dossiers","Cartelle"],nf:["Nueva carpeta","New folder","新建文件夹","مجلد جديد","Folder baru","Nouveau dossier","Nuova cartella"],
 e1:["Sube tu primer beat","Upload your first beat","上传你的第一首伴奏","ارفع إيقاعك الأول","Unggah beat pertamamu","Ajoute ton premier beat","Carica il tuo primo beat"],
 e2:["Lyricist calcula el BPM y el tono; tú pones la portada.","Lyricist works out the BPM and key; you bring the cover.","Lyricist 会估算 BPM 和调性，封面由你来定。","يقدّر Lyricist الـBPM والمقام، وأنت تختار الغلاف.","Lyricist memperkirakan BPM dan nada; kamu yang pilih sampulnya.","Lyricist estime le BPM et la tonalité ; à toi la pochette.","Lyricist calcola BPM e tonalità; tu metti la copertina."],
 no:["Ningún beat coincide","No beats match","没有匹配的伴奏","لا إيقاعات مطابقة","Tidak ada beat yang cocok","Aucun beat ne correspond","Nessun beat corrisponde"],
 sort:["Ordenar","Sort","排序","ترتيب","Urutkan","Trier","Ordina"],new:["Más recientes","Newest","最新","الأحدث","Terbaru","Plus récents","Più recenti"],az:["Nombre","Name","名称","الاسم","Nama","Nom","Nome"],bpm:["De más lento a más rápido","Slowest to fastest","从慢到快","من الأبطأ إلى الأسرع","Paling lambat ke cepat","Du plus lent au plus rapide","Dal più lento al più veloce"],
 key:["Tono","Key","调性","المقام","Nada","Tonalité","Tonalità"],gen:["Género","Genre","风格","النوع","Genre","Genre","Genere"],mood:["Ánimo","Mood","情绪","المزاج","Suasana","Ambiance","Umore"],tagA:["Añadir etiqueta","Add tag","添加标签","إضافة وسم","Tambah tag","Ajouter un tag","Aggiungi etichetta"],tags:["Etiquetas","Tags","标签","وسوم","Tag","Tags","Etichette"],
 name:["Nombre","Name","名称","الاسم","Nama","Nom","Nome"],note:["Notas","Notes","备注","ملاحظات","Catatan","Notes","Note"],state:["Estado","Status","状态","الحالة","Status","État","Stato"],
 sheet:["Ficha del beat","Beat details","伴奏详情","تفاصيل الإيقاع","Detail beat","Fiche du beat","Scheda del beat"],cov:["Cambiar portada","Change cover","更换封面","تغيير الغلاف","Ganti sampul","Changer la pochette","Cambia copertina"],covA:["Añadir portada","Add cover","添加封面","إضافة غلاف","Tambah sampul","Ajouter une pochette","Aggiungi copertina"],covX:["Quitar","Remove","移除","إزالة","Hapus","Retirer","Togli"],covBad:["No se pudo leer esa imagen","Couldn’t read that image","无法读取该图片","تعذّرت قراءة الصورة","Gambar tidak bisa dibaca","Impossible de lire cette image","Non è stato possibile leggere quell’immagine"],
 put:["Publicar en el Mercado","Publish to the Market","发布到市场","النشر في السوق","Terbitkan di Pasar","Publier au Marché","Pubblica nel Mercato"],see:["Editar en el Mercado","Edit in the Market","在市场中编辑","التعديل في السوق","Edit di Pasar","Modifier au Marché","Modifica nel Mercato"],seeN:["Lo que cambies aquí se queda en tu organizador; lo publicado se edita en el Mercado.","Changes here stay in your organiser; edit what’s published in the Market.","此处的更改只保留在整理器中；已发布的内容请在市场中编辑。","ما تغيّره هنا يبقى في منظّمك، أما المنشور فيُعدّل في السوق.","Perubahan di sini tetap di pengaturmu; yang sudah terbit diedit di Pasar.","Ce que tu changes ici reste dans ton organiseur ; le publié se modifie au Marché.","Ciò che cambi qui resta nel tuo archivio; ciò che è pubblicato si modifica nel Mercato."],
 by:["De","By","来自","من","Dari","De","Di"],byN:["Este beat es de otra persona: puedes ordenarlo, pero no publicarlo.","This beat is someone else’s: you can organise it, but not publish it.","这首伴奏属于他人：可以整理，但不能发布。","هذا الإيقاع لشخص آخر: يمكنك ترتيبه لا نشره.","Beat ini milik orang lain: bisa kamu atur, tapi tidak bisa diterbitkan.","Ce beat est à quelqu’un d’autre : tu peux le classer, pas le publier.","Questo beat è di un’altra persona: puoi ordinarlo, ma non pubblicarlo."],
 uses:["usos","uses","次使用","استخدامات","pemakaian","utilisations","usi"],uses1:["uso","use","次使用","استخدام","pemakaian","utilisation","uso"],del:["Eliminar beat","Delete beat","删除伴奏","حذف الإيقاع","Hapus beat","Supprimer le beat","Elimina beat"],
 rol:["¿Produces? Cambia la hoja por tu organizador de beats.","Do you produce? Swap the sheet for your beat organiser.","你做制作？把歌词页换成伴奏整理器。","هل تنتج؟ استبدل الورقة بمنظّم إيقاعاتك.","Kamu produser? Ganti lembar dengan pengatur beat.","Tu produis ? Remplace la feuille par ton organiseur de beats.","Produci? Cambia il foglio con il tuo archivio di beat."],go:["Activar","Turn on","开启","تفعيل","Aktifkan","Activer","Attiva"],
 rn:["{a} de {b}","{a} of {b}","{a}/{b}","{a} من {b}","{a} dari {b}","{a} sur {b}","{a} di {b}"]};
const x=k=>{const i=S.lang|0;return P[k][i>=0&&i<7?i:0]};
const M={q:"",st:"all",ord:"new",key:"",gen:"",f:false,id:null,srv:new Map(),t:0,u:""};
const LOGO="icon-512.PNG";
window.prodOn=()=>!LST()&&!!(S.artist&&S.artist.prod);

const mine=()=>S.lib.filter(l=>!l.video&&!l.del);
const keyOk=k=>k&&k!=="–"?String(k):"";
const srvOf=l=>l.pubBeat?M.srv.get(l.pubBeat):null;
const live=l=>{const s=srvOf(l);return !!s&&(s.status||"published")==="published"};
const stOf=l=>l.stg==="sold"?"sold":live(l)?"pub":l.stg==="ok"?"ok":"idea";
window.pmSrv=async f=>{if(GUEST||typeof UID==="undefined"||!UID||!window.lyricSB||!navigator.onLine||(!f&&M.u===UID&&Date.now()-M.t<60000))return;const u=UID;if(M.u!==u){M.u=u;M.srv=new Map()}M.t=Date.now();
  try{const {data,error}=await window.lyricSB.from("beats").select("id,status,uses").eq("user_id",u).limit(500);if(error||UID!==u)return;const a=JSON.stringify([...M.srv]);M.srv=new Map((data||[]).map(b=>[b.id,{status:b.status,uses:b.uses||0}]));if(JSON.stringify([...M.srv])!==a&&prodOn()&&(V.name==="beats"||V.name==="artist")&&!V.modal)render()}catch(e){}};
function lista(){const q=M.q.trim().toLowerCase();
  let r=mine().filter(l=>(M.st==="all"||stOf(l)===M.st)&&(!M.key||keyOk(l.key)===M.key)&&(!M.gen||String(l.gen||"").trim().toLowerCase()===M.gen)&&(!q||[l.name,l.gen,keyOk(l.key),l.bpm?Math.round(l.bpm)+" bpm":"",...(l.tags||[]),(S.libFolders.find(f=>f.id===l.folder)||{}).name].join(" ").toLowerCase().includes(q)));
  if(M.ord==="az")r.sort((a,b)=>a.name.localeCompare(b.name));else if(M.ord==="bpm")r.sort((a,b)=>(+a.bpm||999)-(+b.bpm||999));else r.sort((a,b)=>(b.created||0)-(a.created||0));return r}

const cover=l=>`<img src="${esc(l.cov||LOGO)}" alt="" loading="lazy" decoding="async">`;
const card=l=>{const st=stOf(l),on=tpOn("l:"+l.id),s=srvOf(l),n=s&&s.uses||0,f=S.libFolders.find(z=>z.id===l.folder);
  return `<div class="card pmb" data-id="${esc(l.id)}"><span class="bkcv">${cover(l)}<button type="button" class="ib xplay" data-a="play1" data-v="${esc(l.id)}" data-n="${esc(l.name)}" aria-label="${esc(tpLab(on,l.name))}">${ic(on?"pause":"play")}</button></span><button type="button" class="pmm" data-a="pmopen" data-id="${esc(l.id)}" aria-haspopup="dialog"><span class="pmt"><b>${esc(l.name)}</b><em class="pms" data-s="${st}">${x(st+"1")}</em></span><span class="pmd">${[l.bpm?Math.round(l.bpm)+" BPM":"",keyOk(l.key),l.gen].filter(Boolean).map(z=>`<bdi>${esc(z)}</bdi>`).join(" · ")||"—"}</span><span class="pmw" aria-hidden="true">${awave(l)}</span>${l.credit||n||(f&&!V.alf)?`<span class="pmf">${[l.credit?x("by")+" "+(l.credit.name||"@"+l.credit.by):"",f&&!V.alf?f.name:"",n?n+" "+x(n===1?"uses1":"uses"):""].filter(Boolean).map(esc).join(" · ")}</span>`:""}</button></div>`};

const TABS=["all","idea","ok","pub","sold"];
const tabs=()=>{const A0=mine(),n={all:A0.length,idea:0,ok:0,pub:0,sold:0};A0.forEach(l=>n[stOf(l)]++);return `<div class="pmtabs" role="group" aria-label="${x("state")}">${TABS.map(k=>`<button type="button" class="${M.st===k?"on":""}" data-a="pmst" data-v="${k}" aria-pressed="${M.st===k}"><b>${n[k]}</b><span>${x(k)}</span></button>`).join("")}</div>`};
const opts=(v,L)=>L.map(([k,n])=>`<option value="${esc(k)}"${k===v?" selected":""}>${esc(n)}</option>`).join("");
const filt=()=>{const u=f=>[...new Map(mine().map(f).filter(Boolean).map(z=>[z.toLowerCase(),z])).entries()].sort((a,b)=>a[1].localeCompare(b[1])),K=[...new Set(mine().map(l=>keyOk(l.key)).filter(Boolean))].sort(),G=u(l=>String(l.gen||"").trim());
  return `<div class="bkfl pmfl"><select class="bksel" data-pm="ord" aria-label="${x("sort")}">${opts(M.ord,[["new",x("new")],["az",x("az")],["bpm",x("bpm")]])}</select>${K.length?`<select class="bksel${M.key?" on":""}" data-pm="key" aria-label="${x("key")}">${opts(M.key,[["",x("key")],...K.map(k=>[k,k])])}</select>`:""}${G.length?`<select class="bksel${M.gen?" on":""}" data-pm="gen" aria-label="${x("gen")}">${opts(M.gen,[["",x("gen")],...G])}</select>`:""}</div>`};
const cuerpo=()=>{const all=mine();if(!all.length)return `<div class="emc pmem"><div class="emg">${ic("wave")}</div><p><b>${x("e1")}</b></p><p class="mut">${x("e2")}</p><div class="emb"><button class="pill pri" data-a="pmadd">${ic("plus")}${x("add")}</button></div></div>`;
  const L0=lista();return L0.length?L0.map(card).join(""):`<p class="mut pubmsg">${x("no")}</p>`};
const pinta=()=>{const e=document.getElementById("pml");if(e)e.innerHTML=cuerpo()};
function beatsV(){
  const nf=(M.key?1:0)+(M.gen?1:0)+(M.ord!=="new"?1:0);
  if(M.key&&!mine().some(l=>keyOk(l.key)===M.key))M.key="";if(M.gen&&!mine().some(l=>String(l.gen||"").trim().toLowerCase()===M.gen))M.gen="";
  const ap=document.getElementById("app"),foc=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.pm==="q";
  ap.innerHTML=`<div class="gsp on" aria-hidden="true" style="height:${window.__gspH||0}px"></div><div class="gfix on"><div class="hd">${hdTop()}<div class="row sr"><div class="sbx">${ic("search")}<input class="q" data-pm="q" placeholder="${x("find")}" value="${esc(M.q)}" aria-label="${x("find")}" autocapitalize="none" autocorrect="off"><button class="ib fbtn${M.f||nf?" on":""}" data-a="pmfil" aria-expanded="${M.f}" aria-label="${t("filters")}">${ic("filter")}${nf?`<i class="bd">${nf}</i>`:""}</button></div></div></div></div>
  ${mine().length?tabs()+(M.f?filt():""):""}
  ${mine().length||S.libFolders.length?`<div class="pmh"><b>${x("fol")}</b><button class="pill xs" data-a="newafolder">${ic("plus")}${x("nf")}</button></div>${S.libFolders.length?`<div class="pmfo">${S.libFolders.map(f=>{const n=S.lib.filter(l=>l.folder===f.id&&!l.video).length;return `<button type="button" class="pmfc" data-a="afopen" data-v="${esc(f.id)}" style="--fc:${f.color||"#8fb6d8"}"><i></i><b>${esc(f.name)}</b><span>${n}</span></button>`}).join("")}</div>`:""}`:""}
  <div id="pml">${cuerpo()}</div>`;
  if(foc){const q=ap.querySelector('[data-pm="q"]');if(q)try{q.focus({preventScroll:true})}catch(e){}}
  grpSpacer();requestAnimationFrame(()=>grpSpacer());setTimeout(pmSrv,0)}
VIEWS.beats=beatsV;
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.pm;if(k==="q"){M.q=e.target.value;pinta()}});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.pm;if(k==="ord"||k==="key"||k==="gen"){M[k]=e.target.value;render()}});

const beat=()=>S.lib.find(l=>l.id===M.id);
window.pmModal=m=>{const l=beat();if(!l){V.modal=false;m.hidden=true;return}const st=l.stg||"",s=srvOf(l),own=!l.credit;
  m.innerHTML=`<div class="sheet pmsh"><div class="row" style="justify-content:space-between"><b>${x("sheet")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>
  <div class="pmc"><span class="bkcv">${cover(l)}</span><span class="sm1"><label class="fl">${x("name")}<input data-pf="name" maxlength="80" value="${esc(l.name)}"></label><span class="row"><label class="pill xs">${ic("image")}${x(l.cov?"cov":"covA")}<input type="file" accept="image/*" data-pf="cov" hidden></label>${l.cov?`<button type="button" class="pill xs" data-a="pmcx">${x("covX")}</button>`:""}</span></span></div>
  <div class="cap">${x("state")}</div><div class="pmseg" role="group" aria-label="${x("state")}">${[["","idea1"],["ok","ok1"],["sold","sold1"]].map(([v,n])=>`<button type="button" class="${st===v?"on":""}" data-a="pmstg" data-v="${v}" aria-pressed="${st===v}">${x(n)}</button>`).join("")}</div>
  ${dtBox(l.id,l.credit||l.dt&&l.dt.b,l.credit||l.dt&&l.dt.k,`<label class="fl">BPM<input data-pf="bpm" type="number" inputmode="numeric" min="20" max="400" value="${l.bpm?Math.round(l.bpm):""}"></label><label class="fl">${x("key")}<input data-pf="key" maxlength="12" value="${esc(keyOk(l.key))}"></label>`)}<div class="bk2"><label class="fl">${x("gen")}<input data-pf="gen" maxlength="40" value="${esc(l.gen||"")}"></label><label class="fl">${x("mood")}<select data-pf="mood">${opts(l.mood||"",[["","—"],...(window.mkMoods?mkMoods():[])])}</select></label></div>
  <div class="fl">${x("tags")}${campos({at:'data-pf="tags"',v:(l.tags||[]).join(", "),n:5,l:20,sep:", ",add:x("tagA"),lab:x("tags"),mini:1})}</div>
  <label class="fl">${x("fol")}<select data-pf="folder">${opts(l.folder||"",[["","—"],...S.libFolders.map(f=>[f.id,f.name])])}</select></label>
  <label class="fl">${x("note")}<textarea class="nt" rows="3" data-pf="note" maxlength="2000">${esc(l.note||"")}</textarea></label>
  ${own?(s?`<p class="mut">${x("seeN")}</p><button class="pri" data-a="pmmk" data-v="mine">${ic("wave")}${x("see")}</button>`:`<button class="pri" data-a="pmmk" data-v="up">${ic("globe")}${x("put")}</button>`):`<p class="mut">${x("byN")}</p>`}
  <button class="pill dgr pmdel" data-a="pmdel">${ic("trash")}${x("del")}</button></div>`;dtPinta(m)};
const fijar=e=>{const k=e.target.dataset&&e.target.dataset.pf,l=k&&k!=="cov"&&beat();if(!l)return;const v=String(e.target.value||"").trim();
  if(k==="name"){if(v)l.name=v.slice(0,80)}else if(k==="bpm"){const n=Math.round(+v||0);if(n>=20&&n<=400)l.bpm=n;else if(!v)l.bpm=0}
  else if(k==="tags")l.tags=[...new Set(v.split(/[,،，、]/).map(z=>z.trim().replace(/^#+/,"").toLowerCase().slice(0,20)).filter(Boolean))].slice(0,5);
  else l[k]=v;save()};
document.addEventListener("input",fijar);
document.addEventListener("change",async e=>{const k=e.target.dataset&&e.target.dataset.pf;if(!k)return;if(k!=="cov"){fijar(e);return}
  const f=e.target.files[0],l=beat();e.target.value="";if(!f||!l)return;const u=URL.createObjectURL(f);
  try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),w=im.naturalWidth,h=im.naturalHeight,m=Math.min(w,h);if(!m)throw 0;const n=Math.min(384,m),c=document.createElement("canvas");c.width=c.height=n;const g=c.getContext("2d");g.fillStyle="#2a1608";g.fillRect(0,0,n,n);g.imageSmoothingQuality="high";g.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,n,n);
    const d=c.toDataURL("image/jpeg",.8);if(!/^data:image\/jpeg/.test(d))throw 0;l.cov=d;save();if(V.modal==="beat"&&M.id===l.id)modal()}catch(z){msgErr(x("covBad"))}finally{URL.revokeObjectURL(u)}});

const poner=on=>{S.artist.prod=on;save();V.alf=null;V.afH=0;V.lf=null;if(V.modal)V.modal=false;render();msg(x(on?"on":"off"))};
Object.assign(A,{
  pmtog:()=>poner(!S.artist.prod),pmon:()=>poner(true),
  pmst:(id,v)=>{M.st=v;render()},pmfil:()=>{M.f=!M.f;render()},
  pmopen:id=>{M.id=id;V.modal="beat";modal()},
  pmstg:(id,v)=>{const l=beat();if(!l)return;l.stg=v||"";save();document.querySelectorAll(".pmseg button").forEach(b=>{const on=b.dataset.v===(v||"");b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})},
  pmcx:()=>{const l=beat();if(!l)return;delete l.cov;save();modal()},
  pmdel:()=>{const i=M.id;A.mclose();A.ldel(null,i)},
  pmmk:(id,v)=>{const i=M.id;A.mclose();openMarket(v,false,i)},
  pmadd:()=>{V.menu=false;bar();const p=document.createElement("input");p.type="file";p.accept=ACCEPT;p.multiple=true;p.hidden=true;document.body.appendChild(p);
    p.onchange=async()=>{const F=[...p.files];p.remove();const n0=S.lib.length;for(let i=0;i<F.length;i++){if(F.length>1)msgProg(x("rn").replace("{a}",i+1).replace("{b}",F.length));await upload({target:{files:[F[i]]}})}
      if(F.length===1&&S.lib.length===n0+1&&prodOn()&&!V.modal){M.id=S.lib[S.lib.length-1].id;V.modal="beat";modal()}};p.click()}});
{const c0=A.mclose;A.mclose=function(){const b=V.modal==="beat";const r=c0.apply(this,arguments);if(b)render();return r}}
window.pmMenu=()=>`<div class="scr" data-a="menu"></div><div class="menu"><button class="pri" data-a="pmadd">${ic("wave")}${x("add")}</button><button data-a="newafolder">${ic("folder")}${x("nf")}</button><label class="mlbl">${ic("image")}${t("cimg")}<input type="file" accept="image/*" data-c="newcover" hidden></label></div>`;

window.pmCard=()=>LST()?"":`<button type="button" class="card stcard pmsw" data-a="pmtog" role="switch" aria-checked="${prodOn()}"><span class="sti">${ic("wave")}</span><span class="sm1"><b>${x("t")}</b><span class="mut">${x("d")}</span></span><span class="socsw${prodOn()?" on":""}" aria-hidden="true"><i></i></span></button>`;
window.pmStats=()=>{setTimeout(pmSrv,0);const L0=mine(),n=k=>L0.filter(l=>stOf(l)===k).length;return `<div class="pfs"><span><b>${L0.length}</b>Beats</span><span><b>${n("ok")}</b>${x("ok")}</span><span><b>${n("pub")}</b>${x("pub")}</span></div>`};
window.pmRol=(m,on)=>{const si=!prodOn()&&!LST()&&on.some(i=>i>=0&&ROLES[i][6]===3);let e=m.querySelector(".pmro");if(!si){if(e)e.remove();return}if(e)return;e=document.createElement("div");e.className="pmro";e.innerHTML=`<span>${x("rol")}</span><button type="button" class="pill xs" data-a="pmon">${x("go")}</button>`;const g=m.querySelector(".rolg");if(g)g.before(e)};

const cierra=()=>msg(x("gate"),()=>poner(false),x("back"));
{const o0=openSong;openSong=function(){if(prodOn()){cierra();return}return o0.apply(this,arguments)}}
{const n0=A.newsong;A.newsong=function(){if(prodOn()){V.menu=false;bar();cierra();return}return n0.apply(this,arguments)}}
{const r0=render;render=function(){if(prodOn()){if(V.name==="home"||V.name==="song")V.name="beats"}else if(V.name==="beats")V.name="home";return r0.apply(this,arguments)}}
{const t0=A.tab;A.tab=function(id,v,b){if(prodOn()){if(v==="home"){V.alf=null;V.afH=0;if(V.name==="beats"&&!V.menu&&document.getElementById("expv")&&!document.getElementById("expv").hidden)return t0.call(this,id,"beats",b);v="beats"}else if(v==="studio"||v==="web"){V.alf=null;V.afH=0}}return t0.call(this,id,v,b)}}
for(const k of ["afopen","newafolder"]){const f0=A[k];A[k]=function(){if(prodOn())V.afH=1;return f0.apply(this,arguments)}}
for(const k of ["afback","afdel"]){const f0=A[k];A[k]=function(){const h=prodOn()&&V.afH;if(!h)return f0.apply(this,arguments);V.afH=0;V.name="beats";const r=f0.apply(this,arguments);scrollTo(0,0);return r}}
{const r0=libRowG;libRowG=function(l){return prodOn()&&!l.video?card(l):r0(l)}}
window.pmStudio=()=>`${window.mkCard?mkCard():""}${learnCard()}${S.songs.length?`<button class="card stcard" data-a="pmtog"><span class="sti">${ic("note")}</span><span class="sm1"><b>${x("kept")}</b><span class="mut">${S.songs.length} · ${x("back")}</span></span>${ic("next","flip")}</button>`:""}`;
if(prodOn()&&typeof introState!=="undefined")render();
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
const X=window.ECOX;if(!X)return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const T={
 kn:["tiene un vídeo nuevo:","has a new video:","有新视频：","لديه فيديو جديد:","punya video baru:","a une nouvelle vidéo :","ha un nuovo video:"],
 fd:["Destacado","Featured","精选","مميّز","Unggulan","À la une","In evidenza"],fp:["Destacar","Feature","设为精选","تمييز","Jadikan unggulan","Mettre à la une","Evidenzia"],fq:["Quitar destacado","Unfeature","取消精选","إلغاء التمييز","Batalkan unggulan","Retirer de la une","Togli dall’evidenza"],
 fo:["Es lo primero que verán en tu ecosistema.","It’s the first thing people will see in your ecosystem.","这将是大家在你的全平台首先看到的内容。","سيكون أول ما يرونه في منظومتك.","Inilah yang pertama dilihat orang di ekosistemmu.","C’est la première chose qu’on verra dans ton écosystème.","È la prima cosa che vedranno nel tuo ecosistema."],
 av:["Avisar a seguidores","Notify followers","通知关注者","إشعار المتابعين","Beri tahu pengikut","Prévenir les abonnés","Avvisa i follower"],as:["¿Avisar ya?","Notify now?","现在通知？","إشعار الآن؟","Beri tahu sekarang?","Prévenir maintenant ?","Avvisare ora?"],
 a1:["Avisado a {n} seguidores","{n} followers notified","已通知 {n} 位关注者","تم إشعار {n} من المتابعين","{n} pengikut diberi tahu","{n} abonnés prévenus","Avvisati {n} follower"],a0:["Todavía no tienes seguidores a quienes avisar.","You don’t have followers to notify yet.","你还没有可通知的关注者。","ليس لديك متابعون لإشعارهم بعد.","Kamu belum punya pengikut untuk diberi tahu.","Tu n’as pas encore d’abonnés à prévenir.","Non hai ancora follower da avvisare."],
 ay:["Ya avisaste de este vídeo.","You already notified people about this video.","你已就此视频发过通知。","سبق أن أشعرت بهذا الفيديو.","Video ini sudah pernah diberitahukan.","Tu as déjà prévenu pour cette vidéo.","Hai già avvisato di questo video."],ae:["Solo un aviso al día. Podrás avisar de este mañana.","One notice a day. You can send this one tomorrow.","每天只能通知一次，明天可再发。","إشعار واحد في اليوم. يمكنك إرسال هذا غدًا.","Hanya satu pemberitahuan per hari. Yang ini bisa besok.","Un seul avis par jour. Tu pourras envoyer celui-ci demain.","Solo un avviso al giorno. Potrai avvisare di questo domani."],af:["No se ha podido avisar. Prueba más tarde.","Couldn’t notify. Try again later.","通知失败，请稍后再试。","تعذر الإشعار. حاول لاحقًا.","Gagal memberi tahu. Coba lagi nanti.","Envoi impossible. Réessaie plus tard.","Non è stato possibile avvisare. Riprova più tardi."],
 px:["Próximo","Up next","即将到来","القادم","Berikutnya","À venir","Prossimo"],pc:["Concierto","Concert","演出","حفل","Konser","Concert","Concerto"],pl2:["Lanzamiento","Release","发行","إصدار","Rilisan","Sortie","Uscita"],
 pi:["Tu próximo concierto o lanzamiento","Your next concert or release","你的下一场演出或发行","حفلك أو إصدارك القادم","Konser atau rilisanmu berikutnya","Ton prochain concert ou ta prochaine sortie","Il tuo prossimo concerto o la prossima uscita"],pj:["Sale arriba en tu ecosistema y se quita solo cuando pasa la fecha.","It shows at the top of your ecosystem and goes away once the date has passed.","显示在你的全平台顶部，日期过后自动消失。","يظهر أعلى منظومتك ويختفي تلقائيًا بعد التاريخ.","Tampil di atas ekosistemmu dan hilang sendiri setelah tanggalnya lewat.","S’affiche en haut de ton écosystème et disparaît une fois la date passée.","Appare in cima al tuo ecosistema e si toglie da sola passata la data."],
 pn:["Nombre","Name","名称","الاسم","Nama","Nom","Nome"],pd:["Fecha","Date","日期","التاريخ","Tanggal","Date","Data"],ph:["Hora (si la hay)","Time (if any)","时间（可选）","الوقت (إن وُجد)","Jam (jika ada)","Heure (s’il y en a une)","Ora (se c’è)"],pw:["Lugar","Place","地点","المكان","Tempat","Lieu","Luogo"],pu:["Enlace a las entradas o a la canción","Link to the tickets or the song","购票或歌曲链接","رابط التذاكر أو الأغنية","Tautan tiket atau lagu","Lien vers les billets ou le morceau","Link ai biglietti o alla canzone"],
 pe:["Entradas","Tickets","购票","التذاكر","Tiket","Billets","Biglietti"],po:["Ver","See","查看","عرض","Lihat","Voir","Vedi"],px2:["Quitar","Remove","移除","إزالة","Hapus","Retirer","Togli"],pm:["Pon al menos el nombre y una fecha que no haya pasado.","Add at least a name and a date that hasn’t passed.","请至少填写名称和未过去的日期。","أضف الاسم وتاريخًا لم يمضِ على الأقل.","Isi setidaknya nama dan tanggal yang belum lewat.","Mets au moins le nom et une date à venir.","Metti almeno il nome e una data non ancora passata."],
 sh:["Compartir","Share","分享","مشاركة","Bagikan","Partager","Condividi"],qr:["Código QR","QR code","二维码","رمز QR","Kode QR","Code QR","Codice QR"],qs:["Guardar QR","Save QR","保存二维码","حفظ رمز QR","Simpan QR","Enregistrer le QR","Salva QR"],cp:["Enlace copiado","Link copied","链接已复制","تم نسخ الرابط","Tautan disalin","Lien copié","Link copiato"],
 to:["Toques por red, últimos 30 días","Taps per network, last 30 days","各平台点击，近 30 天","النقرات لكل شبكة، آخر 30 يومًا","Ketukan per jaringan, 30 hari terakhir","Touches par réseau, 30 derniers jours","Tocchi per social, ultimi 30 giorni"],tn:["Aún no hay toques. Cuentan las visitas de otras personas, nunca las tuyas ni quién fue.","No taps yet. Visits by other people count, never yours, and never who it was.","暂无点击。只统计他人访问，不含你自己，也不记录是谁。","لا نقرات بعد. تُحتسب زيارات الآخرين فقط، لا زياراتك ولا هوية أحد.","Belum ada ketukan. Yang dihitung kunjungan orang lain, bukan kamu, dan tidak dicatat siapa.","Pas encore de touches. On compte les visites des autres, jamais les tiennes ni qui c’était.","Ancora nessun tocco. Contano le visite degli altri, mai le tue né chi è stato."],
 t:["Ecosistema","Ecosystem","全平台","المنظومة","Ekosistem","Écosystème","Ecosistema"],
 s:["Todo lo que hace {n}, en un sitio.","Everything {n} does, in one place.","{n} 的全部作品，尽在一处。","كل ما يقدّمه {n} في مكان واحد.","Semua karya {n}, di satu tempat.","Tout ce que fait {n}, au même endroit.","Tutto quello che fa {n}, in un posto solo."],
 subs:["suscriptores","subscribers","订阅者","مشترك","subscriber","abonnés","iscritti"],vis:["visitas","views","次观看","مشاهدة","tayangan","vues","visualizzazioni"],vid:["vídeos","videos","个视频","فيديو","video","vidéos","video"],
 dat:["Datos de YouTube","YouTube data","YouTube 数据","بيانات YouTube","Data YouTube","Données YouTube","Dati di YouTube"],
 can:["Abrir canal","Open channel","打开频道","فتح القناة","Buka kanal","Ouvrir la chaîne","Apri canale"],ab:["Abrir {r}","Open {r}","打开 {r}","فتح {r}","Buka {r}","Ouvrir {r}","Apri {r}"],
 pl:["Reproducir","Play","播放","تشغيل","Putar","Lire","Riproduci"],
 de:["{a} de {b}","{a} of {b}","{a}/{b}","{a} من {b}","{a} dari {b}","{a} sur {b}","{a} di {b}"],an:["Anterior","Previous","上一个","السابق","Sebelumnya","Précédent","Precedente"],si:["Siguiente","Next","下一个","التالي","Berikutnya","Suivant","Successivo"],
 et:["Tu ecosistema","Your ecosystem","我的全平台","منظومتك","Ekosistemmu","Ton écosystème","Il tuo ecosistema"],
 en:["Elige qué redes enseñas y en qué orden. Escribe tu @usuario o pega el enlace.","Choose which networks you show and in what order. Type your @username or paste the link.","选择要展示的平台及顺序。输入 @用户名或粘贴链接。","اختر الشبكات التي تعرضها وترتيبها. اكتب @اسم المستخدم أو الصق الرابط.","Pilih jaringan yang ditampilkan dan urutannya. Tulis @username atau tempel tautannya.","Choisis les réseaux à montrer et leur ordre. Écris ton @pseudo ou colle le lien.","Scegli quali social mostrare e in che ordine. Scrivi il tuo @utente o incolla il link."],
 mx:["Se muestran las seis primeras.","The first six are shown.","显示前六个。","تظهر الست الأولى.","Enam pertama yang ditampilkan.","Les six premiers sont affichés.","Si mostrano i primi sei."],
 solo:["se actualiza solo","updates by itself","自动更新","يتحدّث تلقائيًا","diperbarui otomatis","se met à jour tout seul","si aggiorna da solo"],
 aqui:["suena en tu perfil","plays on your profile","在主页中播放","يُشغَّل في ملفك","diputar di profilmu","s’écoute sur ton profil","suona nel tuo profilo"],
 enl:["enlace","link","链接","رابط","tautan","lien","link"],
 ig:["Elige hasta 3 publicaciones","Choose up to 3 posts","最多选择 3 个帖子","اختر حتى 3 منشورات","Pilih hingga 3 postingan","Choisis jusqu’à 3 publications","Scegli fino a 3 post"],
 igp:["Añadir publicación","Add post","添加帖子","إضافة منشور","Tambah postingan","Ajouter une publication","Aggiungi post"],
 igm:["Ese enlace no es de una publicación. En Instagram, abre la publicación en el navegador y copia su dirección: instagram.com/p/… o /reel/…","That link isn’t a post. On Instagram, open the post in a browser and copy its address: instagram.com/p/… or /reel/…","该链接不是帖子。请在浏览器中打开帖子并复制地址：instagram.com/p/… 或 /reel/…","هذا الرابط ليس لمنشور. افتح المنشور في المتصفح وانسخ عنوانه: instagram.com/p/… أو /reel/…","Tautan itu bukan postingan. Buka postingan di browser dan salin alamatnya: instagram.com/p/… atau /reel/…","Ce lien n’est pas une publication. Ouvre la publication dans un navigateur et copie son adresse : instagram.com/p/… ou /reel/…","Quel link non è di un post. Su Instagram apri il post nel browser e copia l’indirizzo: instagram.com/p/… o /reel/…"],
 tt:["Elige hasta 3 vídeos","Choose up to 3 videos","最多选择 3 个视频","اختر حتى 3 فيديوهات","Pilih hingga 3 video","Choisis jusqu’à 3 vidéos","Scegli fino a 3 video"],
 ttp:["Añadir vídeo","Add video","添加视频","إضافة فيديو","Tambah video","Ajouter une vidéo","Aggiungi video"],
 ttm:["Ese enlace no es de un vídeo. En TikTok, abre el vídeo, toca Compartir y copia el enlace.","That link isn’t a video. On TikTok, open the video, tap Share and copy the link.","该链接不是视频。请在 TikTok 中打开视频，点按“分享”并复制链接。","هذا الرابط ليس لفيديو. افتح الفيديو في TikTok واضغط على مشاركة وانسخ الرابط.","Tautan itu bukan video. Di TikTok, buka videonya, ketuk Bagikan, lalu salin tautannya.","Ce lien n’est pas une vidéo. Sur TikTok, ouvre la vidéo, touche Partager et copie le lien.","Quel link non è di un video. Su TikTok apri il video, tocca Condividi e copia il link."],
 ttb:["Comprobando el vídeo…","Checking the video…","正在检查视频…","جارٍ التحقق من الفيديو…","Memeriksa video…","Vérification de la vidéo…","Verifica del video…"],
 ttx:["TikTok no deja mostrar ese vídeo. Suele pasar cuando la cuenta o el vídeo están en privado.","TikTok won’t let us show that video. This usually happens when the account or the video is private.","TikTok 不允许显示该视频。通常是因为账户或视频设为私密。","لا يسمح TikTok بعرض هذا الفيديو. يحدث ذلك غالبًا عندما يكون الحساب أو الفيديو خاصًا.","TikTok tidak mengizinkan video itu ditampilkan. Biasanya karena akun atau videonya privat.","TikTok ne permet pas d’afficher cette vidéo. C’est souvent parce que le compte ou la vidéo est privé.","TikTok non permette di mostrare quel video. Di solito succede quando l’account o il video sono privati."],
 ttl:["No hemos podido abrir ese enlace corto. Abre el vídeo en el navegador y copia su dirección completa.","We couldn’t open that short link. Open the video in a browser and copy its full address.","无法打开该短链接。请在浏览器中打开视频并复制完整地址。","لم نتمكن من فتح هذا الرابط المختصر. افتح الفيديو في المتصفح وانسخ عنوانه الكامل.","Kami tidak bisa membuka tautan pendek itu. Buka videonya di browser dan salin alamat lengkapnya.","Nous n’avons pas pu ouvrir ce lien court. Ouvre la vidéo dans un navigateur et copie son adresse complète.","Non siamo riusciti ad aprire quel link breve. Apri il video nel browser e copia l’indirizzo completo."],
 ttn:["Si tu cuenta de TikTok es privada, tus vídeos no se verán aquí.","If your TikTok account is private, your videos won’t show here.","如果你的 TikTok 账户是私密的，视频将无法在此显示。","إذا كان حسابك على TikTok خاصًا، فلن تظهر فيديوهاتك هنا.","Jika akun TikTok-mu privat, videomu tidak akan tampil di sini.","Si ton compte TikTok est privé, tes vidéos ne s’afficheront pas ici.","Se il tuo account TikTok è privato, i tuoi video non si vedranno qui."],
 ign:["Si tu cuenta de Instagram es privada, o no permites insertar tus publicaciones en otras webs, no se verán aquí.","If your Instagram account is private, or you don’t allow your posts to be embedded on other sites, they won’t show here.","如果你的 Instagram 账户是私密的，或未允许在其他网站嵌入帖子，内容将无法在此显示。","إذا كان حسابك على Instagram خاصًا، أو لا تسمح بتضمين منشوراتك في مواقع أخرى، فلن تظهر هنا.","Jika akun Instagram-mu privat, atau kamu tidak mengizinkan postinganmu disematkan di situs lain, postingan itu tidak akan tampil di sini.","Si ton compte Instagram est privé, ou si tu n’autorises pas l’intégration de tes publications sur d’autres sites, elles ne s’afficheront pas ici.","Se il tuo account Instagram è privato, o non permetti di incorporare i tuoi post in altri siti, non si vedranno qui."],
 pv:["Cerrado al público","Closed to the public","未对公众开放","مغلق أمام الجمهور","Tertutup untuk umum","Fermé au public","Chiuso al pubblico"],pvs:["La cuenta de {u} está en privado o ya no muestra esto fuera de {r}.","{u}’s account is private, or no longer shows this outside {r}.","{u} 的账户设为私密，或不再于 {r} 之外展示此内容。","حساب {u} خاص، أو لم يعد يعرض هذا خارج {r}.","Akun {u} privat, atau tidak lagi menampilkan ini di luar {r}.","Le compte de {u} est privé ou ne montre plus ceci ailleurs que sur {r}.","L’account di {u} è privato o non mostra più questo contenuto fuori da {r}."],
 nd:["Ahora no se puede ver","Can’t be shown right now","暂时无法显示","لا يمكن عرضه الآن","Belum bisa ditampilkan","Impossible à afficher pour l’instant","Ora non si può vedere"],nds:["{r} no ha respondido. Prueba dentro de un rato.","{r} didn’t respond. Try again in a while.","{r} 没有响应，请稍后再试。","لم يستجب {r}. جرّب بعد قليل.","{r} tidak merespons. Coba lagi nanti.","{r} n’a pas répondu. Réessaie dans un moment.","{r} non ha risposto. Riprova tra un po’."],
 own:["Solo tú ves este aviso: {r} no ha dejado mostrar esto. Suele pasar cuando la cuenta está en privado.","Only you see this notice: {r} didn’t let us show this. It usually happens when the account is private.","仅你可见：{r} 未允许显示此内容。通常是因为账户设为私密。","هذا التنبيه يظهر لك وحدك: لم يسمح {r} بعرض هذا. يحدث ذلك غالبًا عندما يكون الحساب خاصًا.","Hanya kamu yang melihat pemberitahuan ini: {r} tidak mengizinkan ini ditampilkan. Biasanya karena akunnya privat.","Toi seul vois cet avis : {r} n’a pas permis d’afficher ceci. C’est souvent parce que le compte est privé.","Solo tu vedi questo avviso: {r} non ha permesso di mostrarlo. Di solito succede quando l’account è privato."],
 up:["Subir {r}","Move {r} up","上移 {r}","نقل {r} للأعلى","Naikkan {r}","Monter {r}","Sposta su {r}"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,o)=>{let v=T[k][li()];for(const q in o||{})v=v.replace("{"+q+"}",()=>o[q]);return v};
const loc=()=>["es","en","zh","ar","id","fr","it"][li()],nom=k=>(X.SOC.find(s=>s[0]===k)||[])[1]||k;
const num=n=>{try{return new Intl.NumberFormat(loc(),n<1e4?{useGrouping:"always"}:n<1e5?{}:{notation:"compact",maximumFractionDigits:1}).format(n)}catch(e){return String(n)}};
const cor=n=>{try{return new Intl.NumberFormat(loc(),{notation:"compact",maximumFractionDigits:1}).format(n)}catch(e){return String(n)}};
const hace=at=>{const s=(Date.parse(at)-Date.now())/1000,a=Math.abs(s),u=[["year",31557600],["month",2629800],["week",604800],["day",86400],["hour",3600],["minute",60]].find(q=>a>=q[1])||["minute",60];if(isNaN(s))return "";
 try{return new Intl.RelativeTimeFormat(loc(),{numeric:"auto"}).format(Math.round(s/u[1]),u[0])}catch(e){return ""}};
const may=s=>s.charAt(0).toUpperCase()+s.slice(1);
const mmss=s=>{const h=s/3600|0,m=(s/60|0)%60,z=String(s%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+z:m+":"+z};

const BASE=["yt","tt","ig","sp","am","sc","x","fb","web"],DEN=["yt","tt","ig","sp","am","sc"];
const orden=a=>{const o=String(a.socord||"").split(",").filter(k=>BASE.includes(k));return [...new Set(o.concat(BASE))]};
const igCod=u=>{const m=/^https:\/\/(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]{5,40})\/?(?:[?#]|$)/i.exec(X.safeUrl(u).replace(/^http:/,"https:"));return m&&!/instagram\.com\/share\//i.test(u)?(/^reel/i.test(m[1])?"reel":m[1].toLowerCase())+"/"+m[2]:""};
const igL=v=>String(v||"").split("\n").map(s=>s.trim()).filter(Boolean);
const ttCod=u=>(/^https:\/\/(?:www\.|m\.)?tiktok\.com\/@[\w.]{1,30}\/video\/(\d{8,25})\/?(?:[?#]|$)/i.exec(X.safeUrl(u).replace(/^http:/,"https:"))||[])[1]||"";
const ttCor=u=>/^https:\/\/(?:v[mt]\.tiktok\.com\/[\w-]+|(?:www\.|m\.)?tiktok\.com\/t\/[\w-]+)\/?(?:[?#]|$)/i.test(X.safeUrl(u).replace(/^http:/,"https:"));
window.ecoOrd=orden;
window.ecoPay=a=>{const L=(k,f)=>a["socon_"+k]===false?[]:[...new Set(igL(a["soc_"+k+"p"]).map(f).filter(Boolean))].slice(0,3),ig=L("ig",igCod),tt=L("tt",ttCod);
 const pr=proxDe(a),fij=fijDe(a.ecofij);
 return ig.length||tt.length||a.socord||pr||fij?Object.assign({ig,o:a.socord?1:0},tt.length?{tt}:null,pr?{prox:pr}:null,fij?{fij}:null):null};
window.ecoKind=()=>x("kn");
const corta=(v,n)=>String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,n),hoy=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fijDe=v=>{const m=/^(yt:[\w-]{6,20}|tt:\d{8,25}|ig:(?:p|reel|tv)\/[\w-]{5,40})(?:\|(.{0,100}))?$/.exec(String(v||""));return m?m[1]+(m[2]&&m[1].startsWith("yt")?"|"+m[2]:""):""};
const proxV=q=>{if(!q||typeof q!=="object"||!/^\d{4}-\d\d-\d\d$/.test(q.d||"")||isNaN(Date.parse(q.d+"T12:00:00"))||q.d<hoy()||!corta(q.n,80))return null;const u=X.safeUrl(q.u||"");return {t:q.t==="l"?"l":"c",n:corta(q.n,80),d:q.d,h:/^([01]\d|2[0-3]):[0-5]\d$/.test(q.h||"")?q.h:"",l:corta(q.l,80),u:u&&u.length<=300?u:""}};
const proxDe=a=>proxV({t:a.px_t,n:a.px_n,d:a.px_d,h:a.px_h,l:a.px_l,u:a.px_u});
const proxT=q=>{const d=new Date(q.d+"T12:00:00"),f=o=>{try{return new Intl.DateTimeFormat(loc()+(li()===3?"-u-nu-latn":""),o).format(d)}catch(e){return ""}};
 return `<div class="ecopx"><span class="ecofe" aria-hidden="true"><small>${E(f({month:"short"}))}</small><b>${d.getDate()}</b></span><span class="ecopt"><small>${x(q.t==="l"?"pl2":"pc")}</small><b dir="auto">${E(q.n)}</b><span>${E([f({weekday:"long",day:"numeric",month:"long",...(d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})}),q.h,q.l].filter(Boolean).join(" · "))}</span></span>${q.u?`<a class="ecopb" href="${E(q.u)}" target="_blank" rel="noopener noreferrer nofollow">${x(q.t==="l"?"po":"pe")}</a>`:""}</div>`};

window.ecoEd=a=>{const O=orden(a),lleno=k=>!!String(a["soc_"+k]||"").trim();let n=0;const prim=O.find(lleno);
 return `<div class="soced ecoed"><p class="mut">${x("en")}</p>${O.map(k=>{const v=a["soc_"+k]||"",on=a["socon_"+k]!==false,N=E(nom(k));if(v&&on)n++;
  return `<div class="ecof"><div class="socr${v?"":" emp"}${on?"":" off"}"><span class="soci">${X.socSvg(k)}</span><label class="ecol"><b>${N}<small>${x(k==="yt"?"solo":DEN.includes(k)&&k!=="ig"&&k!=="tt"?"aqui":"enl")}</small></b><input data-i="art:soc_${k}" value="${E(v)}" dir="ltr" placeholder="${k==="sp"||k==="am"||k==="web"?"https://…":"@"+E(X.px2("socUser"))}" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="url"></label>${v&&k!==prim?`<button type="button" class="ecoup" data-a="ecoup" data-v="${k}" aria-label="${E(x("up",{r:nom(k)}))}">${icn("down")}</button>`:""}<button type="button" class="socsw${on?" on":""}" data-a="socon" data-v="${k}" role="switch" aria-checked="${on}" aria-label="${E(X.px2("socShow"))} ${N}"><i></i></button></div>${k==="ig"&&v&&on?`<div class="ecoig"><span class="mut">${x("ig")}</span>${campos({at:'data-i="art:soc_igp"',v:a.soc_igp,n:3,l:240,sep:"\n",ph:"https://instagram.com/p/…",add:x("igp"),lab:x("ig")})}<p class="mut ecomal" aria-live="polite"${mal(a)?"":" hidden"}>${x("igm")}</p><p class="mut econo">${icn("lock")}<span>${x("ign")}</span></p></div>`:""}${k==="tt"&&v&&on?`<div class="ecoig"><span class="mut">${x("tt")}</span>${campos({at:'data-i="art:soc_ttp"',v:a.soc_ttp,n:3,l:240,sep:"\n",ph:"https://vm.tiktok.com/…",add:x("ttp"),lab:x("tt")})}<p class="mut ecomal ecott" aria-live="polite"${ttAv(a)?"":" hidden"}>${ttAv(a)}</p><p class="mut econo">${icn("lock")}<span>${x("ttn")}</span></p></div>`:""}</div>`}).join("")}${n>6?`<p class="mut">${x("mx")}</p>`:""}</div>${edProx(a)}${n?`<div class="ecoto"></div>`:""}<div class="ecoll"></div>`};
const edProx=a=>{const algo=["n","d","h","l","u"].some(k=>String(a["px_"+k]||"").trim()),c=(k,ty,mx)=>`<label class="fl"><b class="flt">${x({n:"pn",d:"pd",h:"ph",l:"pw",u:"pu"}[k])}</b><input data-i="art:px_${k}" type="${ty}"${mx?` maxlength="${mx}"`:""}${ty==="date"?` min="${hoy()}"`:""}${k==="u"?' dir="ltr" placeholder="https://…" autocapitalize="none" spellcheck="false" inputmode="url"':""} value="${E(a["px_"+k]||"")}"></label>`;
 setTimeout(()=>{toquesPinta();window.lleganPinta&&lleganPinta()},0);
 return `<div class="ecopr"><b class="flt">${x("pi")}</b><p class="mut">${x("pj")}</p><div class="ecosg" role="group">${[["c","pc"],["l","pl2"]].map(q=>`<button type="button" data-a="ecoprt" data-v="${q[0]}" aria-pressed="${(a.px_t==="l"?"l":"c")===q[0]}">${x(q[1])}</button>`).join("")}</div>${c("n","text",80)}<div class="ecod2">${c("d","date")}${c("h","time")}</div>${c("l","text",80)}${c("u","url",300)}<p class="mut ecoprm" aria-live="polite"${algo&&!proxDe(a)?"":" hidden"}>${x("pm")}</p>${algo?`<button type="button" class="pill" data-a="ecoprx">${x("px2")}</button>`:""}</div>`};
let TOQ=null,toqT=0;
const toquesPinta=async()=>{const c=document.querySelector(".ecoto");if(!c||typeof UID==="undefined"||!UID||!X.cli())return;
 if(!TOQ||Date.now()-toqT>3e5){try{const r=await X.cli().from("eco_toques").select("red,n").eq("user_id",UID).gte("dia",new Date(Date.now()-29*864e5).toISOString().slice(0,10));if(r.error)throw r.error;TOQ={};(r.data||[]).forEach(q=>{TOQ[q.red]=(TOQ[q.red]||0)+q.n});toqT=Date.now()}catch(e){return}}
 const d=document.querySelector(".ecoto");if(!d)return;const L=Object.entries(TOQ).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]),m=L.length?L[0][1]:1;
 d.innerHTML=`<b class="flt">${x("to")}</b>${L.length?`<dl>${L.map(q=>`<div><dt>${E(q[0]==="px"?x("px"):nom(q[0]))}</dt><dd><i style="width:${Math.max(3,q[1]/m*100)}%"></i></dd><dd>${E(num(q[1]))}</dd></div>`).join("")}</dl>`:`<p class="mut">${x("tn")}</p>`}`};
const DADO=new Set();
const toque=(p,k)=>{const q=p.handle+":"+k;if(DADO.has(q)||(typeof UID!=="undefined"&&UID===p.user_id))return;DADO.add(q);try{const r=X.cli().rpc("eco_toque",{p_handle:p.handle,p_red:k});r&&r.then&&r.then(()=>{},()=>{})}catch(e){}};
window.ecoTit=()=>x("et");
const icn=(n,c)=>{try{return ic(n,c)}catch(e){return ""}};
const mal=a=>igL(a.soc_igp).some(u=>!igCod(u));
const TTV=new Map();
const ttAv=a=>{const L=igL(a.soc_ttp),e=L.map(u=>ttCod(u)||ttCor(u)?TTV.get(u):"mal");
 return e.includes("mal")?x("ttm"):e.includes("no")?x("ttx"):L.some((u,i)=>e[i]==="luego"&&!ttCod(u))?x("ttl"):e.includes("")?x("ttb"):""};
const ttDi=()=>{const m=document.querySelector(".ecott");if(m){const h=document.querySelector('[data-i="art:soc_ttp"]'),t=ttAv({soc_ttp:h?h.value:""});m.hidden=!t;m.textContent=t}};
const ttMira=v=>igL(v).slice(0,3).forEach(async u=>{if(TTV.has(u)||!(ttCod(u)||ttCor(u)))return;TTV.set(u,"");ttDi();let r="luego",d;
 try{d=(await X.cli().functions.invoke("eco-tiktok",{body:{url:X.safeUrl(u).replace(/^http:/,"https:").split("?")[0]}})).data;if(d&&d.ok&&/^\d{8,25}$/.test(d.id))r="ok";else if(d&&d.error==="no")r="no"}catch(e){}
 if(r==="luego")setTimeout(()=>TTV.delete(u),15000);TTV.set(u,r);
 if(r==="ok"&&!ttCod(u)){const w="https://www.tiktok.com/@"+(/^[\w.]{1,30}$/.test(d.user)?d.user:"v")+"/video/"+d.id,h=document.querySelector('[data-i="art:soc_ttp"]');TTV.set(w,"ok");
  if(h&&igL(h.value).includes(u)){const n=igL(h.value).map(q=>q===u?w:q).join("\n"),foc=h.parentNode.contains(document.activeElement);window.camposSet(h,n);h.dispatchEvent(new Event("input",{bubbles:true}));if(foc)h.parentNode.querySelector(".cma:not([hidden]),.cmi").focus({preventScroll:true})}}
 ttDi()});
let ttT=0;
document.addEventListener("input",e=>{const i=e.target.dataset&&e.target.dataset.i;if(!i||i.indexOf("art:soc_")!==0)return;
 if(i==="art:soc_igp"){const m=document.querySelector(".ecomal:not(.ecott)");if(m)m.hidden=!mal({soc_igp:e.target.value});return}
 if(i==="art:soc_ttp"){const v=e.target.value;ttDi();clearTimeout(ttT);ttT=setTimeout(()=>ttMira(v),500);return}
 const r=e.target.closest(".socr");if(r)r.classList.toggle("emp",!e.target.value.trim())});
document.addEventListener("change",e=>{const i=e.target.dataset&&e.target.dataset.i;if(!i||!/^art:soc_(?!igp|ttp)/.test(i))return;setTimeout(()=>{const f=document.activeElement;if(!f||!/^(INPUT|TEXTAREA)$/.test(f.tagName))render()},60)});
 const pxm=()=>{const m=document.querySelector(".ecoprm"),a=S.artist;if(m)m.hidden=!["n","d","h","l","u"].some(k=>String(a["px_"+k]||"").trim())||!!proxDe(a)};
document.addEventListener("input",e=>{const i=e.target.dataset&&e.target.dataset.i;if(i&&i.indexOf("art:px_")===0)setTimeout(pxm,0)});
const publica=()=>{save();try{window.lyricPubQ&&window.lyricPubQ()}catch(e){}};
Object.assign(A,{ecoprt:(id,v)=>{S.artist.px_t=v;publica();document.querySelectorAll(".ecosg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v))},
 ecoprx:()=>{["t","n","d","h","l","u"].forEach(k=>delete S.artist["px_"+k]);publica();render()},
 ecoup:(id,v)=>{const a=S.artist,O=orden(a),i=O.indexOf(v);let j=i-1;while(j>0&&!String(a["soc_"+O[j]]||"").trim())j--;if(j<0)return;O.splice(i,1);O.splice(j,0,v);a.socord=O.join(",");save();render();
 const b=document.querySelector(`[data-a="ecoup"][data-v="${v}"]`)||document.querySelector(`[data-a="socon"][data-v="${v}"]`);if(b)b.focus({preventScroll:true});try{window.lyricPubQ&&window.lyricPubQ()}catch(e){}}});

const flecha='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9.5 8H16v6.5"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.2v11.6l9.4-5.8z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const abre=(u,tx)=>`<a class="ecoab" href="${E(u)}" target="_blank" rel="noopener noreferrer nofollow">${E(tx)}${flecha}</a>`;
const marco=(src,t,al,cl)=>`<div class="emarco viene${cl?" "+cl:""}"><iframe src="${E(src)}" title="${E(t)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" allowfullscreen${al?` style="height:${al}px"`:""}></iframe></div>`;
const llega=f=>{const m=f.closest(".emarco");if(m)m.classList.remove("viene")};
const espera=(c,k,u,own)=>{const f=c.querySelector("iframe"),av=k==="ig"||k==="tt";if(!f)return;f._cae=no=>{if(f.isConnected&&(no||f.closest(".viene")))c.innerHTML=(own?`<p class="econo ecoso" role="status">${icn("lock")}<span>${E(x("own",{r:nom(k)}))}</span></p>`:"")+(av?persi(k,u,no):tarj(k,u))};
 if(av)setTimeout(()=>f._cae(),12000);else f.addEventListener("load",()=>setTimeout(()=>llega(f),120),{once:true})};
const persi=(k,u,no)=>{const r=nom(k);return`<div class="eper ${k}" role="status"><div class="epla" aria-hidden="true"></div><div class="epba"><b>${E(x(no?"pv":"nd"))}</b><small>${E(x(no?"pvs":"nds",{u:usr(u),r}))}</small></div></div>`};
const FUE=new Map();
const igFue=h=>{const g=FUE.get(h);if(g&&Date.now()-g.t<6e5)return g.p;const p=(async()=>{try{const {data,error}=await X.cli().functions.invoke("eco-instagram",{body:{handle:h}});return !error&&data&&Array.isArray(data.fuera)?data.fuera:[]}catch(e){return []}})();FUE.set(h,{t:Date.now(),p});return p};
const usr=u=>{try{const q=decodeURIComponent(new URL(u).pathname).split("/").filter(Boolean);const h=(q[0]||"").replace(/^@/,"");return /^[\w.·-]{2,40}$/.test(h)&&!/^(channel|user|c|artist|intl-\w+|share)$/.test(h)?"@"+h:X.hostOf(u)}catch(e){return X.hostOf(u)}};
const tarj=(k,u)=>`<a class="ecotj" href="${E(u)}" target="_blank" rel="noopener noreferrer nofollow"><span class="ecoic">${X.socSvg(k)}</span><span class="sm1"><b>${E(usr(u))}</b><span class="mut">${E(x("ab",{r:nom(k)}))}</span></span>${flecha}</a>`;
const pie=(k,u,iz)=>`<div class="ecopie"><span>${iz||""}</span>${abre(u,x("ab",{r:nom(k)}))}</div>`;
const scU=u=>(/^https:\/\/(?:www\.|m\.)?soundcloud\.com\/([\w-]{2,60})\/?(?:[?#]|$)/i.exec(u)||[])[1];
const inc=u=>{const h=scU(u);return h?{src:"https://w.soundcloud.com/player/?url="+encodeURIComponent("https://soundcloud.com/"+h)+"&color=%23f0b46a&auto_play=false&visual=true&show_comments=false&hide_related=true",h:340}:X.embedOf(u)};
const vive=(k,u,L)=>k==="yt"?!!X.embedOf(u)||/youtube\.com\/(@|channel\/|user\/)/.test(u):k==="tt"||k==="ig"?L[k].length>0:!!inc(u);
const DAT=new Map();
const ytDat=h=>{const g=DAT.get(h);if(g&&Date.now()-g.t<6e5)return g.p;const p=(async()=>{const {data,error}=await X.cli().functions.invoke("eco-youtube",{body:{handle:h}});if(error||!data||!data.ok)throw 0;return data.datos?Object.assign({leido:data.at},data.datos):null})();DAT.set(h,{t:Date.now(),p});p.catch(()=>DAT.delete(h));return p};
const mini=(id,g)=>`https://i.ytimg.com/vi/${id}/${g?"hqdefault":"mqdefault"}.jpg`,vOk=v=>v&&/^[\w-]{6,20}$/.test(v.id);
const panta=v=>{const et=E(x("pl")+": "+v.titulo),cu=`<span class="im"><img src="${mini(v.id,1)}" alt="" decoding="async"></span><span class="pl">${PLAY}</span><span class="tx"><span><b dir="auto">${E(v.titulo)}</b><small>${v.at?E(may(hace(v.at))):""}</small></span>${v.dur?`<i>${mmss(v.dur)}</i>`:""}</span>`;
 return v.inc===false?`<a class="epant" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer" aria-label="${et}">${cu}</a>`:`<button type="button" class="epant" data-yv="${v.id}" aria-label="${et}">${cu}</button>`};
const ytPinta=(c,u,d,p,M)=>{let L=(d.lista||[]).filter(vOk);{const m=/^yt:([\w-]{6,20})(?:\|(.*))?$/.exec(M&&M.fij||"");if(m){const v=L.find(q=>q.id===m[1])||(m[2]?{id:m[1],titulo:m[2]}:null);if(v)L=[v].concat(L.filter(q=>q!==v))}}
 const C=[[d.subs,"subs"],[d.visitas,"vis"],[d.videos,"vid"]].filter(q=>typeof q[0]==="number");
 if(!L.length&&!C.length){c.innerHTML=tarj("yt",u);return}
 c.innerHTML=`<div class="ecov">${L[0]?panta(L[0]):""}</div>${C.length?`<div class="ecif" style="--n:${C.length}">${C.map(q=>`<div><b>${E(num(q[0]))}</b><small>${x(q[1])}</small></div>`).join("")}</div>`:""}${L.length>1?`<div class="emas">${L.slice(1,3).map(v=>v.inc===false?`<a class="em1" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer">${minis(v)}</a>`:`<button type="button" class="em1" data-yv="${v.id}">${minis(v)}</button>`).join("")}</div>`:""}<div class="ecopie"><span>${x("dat")} · ${E(hace(d.leido))}</span>${abre(/^UC[\w-]{22}$/.test(d.id)?"https://www.youtube.com/channel/"+d.id:u,x("can"))}</div>`;if(p&&L[0])mio(c,p,M,"yt:"+L[0].id,L[0].titulo)};
const minis=v=>`<span class="m"><img src="${mini(v.id)}" alt="" loading="lazy" decoding="async"></span><b dir="auto">${E(v.titulo)}</b>${v.visitas!=null?`<small>${E(cor(v.visitas))} ${x("vis")}</small>`:""}`;
const toca=(c,id)=>{const e=X.embedOf("https://youtu.be/"+id),v=c.querySelector(".ecov");if(!e||!v)return;X.sonLibre();v.innerHTML=`<div class="epant vivo">${X.ytFrame(Object.assign({},e,{src:e.src+"?autoplay=1"}))}</div>`;
 const r=v.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)v.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};
addEventListener("message",e=>{const ig=e.origin==="https://www.instagram.com";if(!ig&&e.origin!=="https://www.tiktok.com")return;let d=e.data;if(typeof d==="string")try{d=JSON.parse(d)}catch(q){return}if(!d)return;
 const f=[...document.querySelectorAll(ig?".emarco.ig iframe":".emarco.tt iframe")].find(q=>q.contentWindow===e.source);if(!f)return;
 if(ig){const h=d.type==="MEASURE"&&d.details&&+d.details.height;if(h>120&&h<2400){f.style.height=Math.ceil(h)+"px";(f._mir||Promise.resolve()).then(()=>llega(f))}}
 else if(d["x-tiktok-player"]){if(d.type==="onPlayerReady")llega(f);else if(d.type==="onPlayerError"&&f._cae)f._cae(1);else if(d.type==="onStateChange"&&d.value===1)X.sonLibre()}});
const suyo=p=>typeof UID!=="undefined"&&!!UID&&UID===p.user_id;
const mio=(c,p,L,z,tit)=>{c.querySelectorAll(":scope>.ecofd,:scope>.ecomi").forEach(q=>q.remove());const f=(L.fij||"").split("|")[0]===z;
 if(f)c.insertAdjacentHTML("afterbegin",`<p class="ecofd"><span>${x("fd")}</span></p>`);if(!suyo(p))return;
 c.insertAdjacentHTML("beforeend",`<div class="ecomi"><button type="button" class="pill" data-fij="${f?"":E(z)}">${x(f?"fq":"fp")}</button><button type="button" class="pill" data-avi="${E(z)}">${x("av")}</button></div>`);
 c.querySelector("[data-fij]").onclick=()=>{const v=f?"":z+(tit?"|"+corta(tit,100):"");S.artist.ecofij=v;L.fij=v;if(p.trophies)p.trophies.eco=Object.assign({},p.trophies.eco,{fij:v});save();X.pub();mio(c,p,L,z,tit);const b=c.querySelector("[data-fij]");b&&b.focus({preventScroll:true});if(v)msgOk(x("fo"))};
 const a=c.querySelector("[data-avi]");let ar=0;a.onclick=async()=>{if(!ar){ar=1;a.textContent=x("as");setTimeout(()=>{ar=0;if(a.isConnected&&!a.disabled)a.textContent=x("av")},5000);return}
  a.disabled=true;try{const r=await X.cli().rpc("eco_avisar",{p_pieza:z});if(r.error)throw r.error;const n=r.data&&r.data.n||0;msgOk(n?x("a1",{n:num(n)}):x("a0"));if(n)try{window.pushPing&&pushPing(null,"eco","",r.data.id)}catch(e){}a.textContent=x("av")}
  catch(e){const m=String(e&&e.message||"");msgErr(x(m==="ya"?"ay":m==="espera"?"ae":"af"));a.disabled=m==="ya";a.textContent=x("av");ar=0}}};
const pinta=(c,k,u,p,L,i)=>{c.dataset.k=k;
 if(k==="yt"){const e=X.embedOf(u);if(e){c.innerHTML=`<div class="epant vivo">${X.ytFrame(e)}</div>`+pie(k,u);return}
  if(!vive(k,u,L)){c.innerHTML=tarj(k,u);return}
  c.innerHTML='<div class="epant espera"></div><div class="ecif espera"></div>';ytDat(p.handle).then(d=>{if(c.isConnected&&c.dataset.k==="yt")d?ytPinta(c,u,d,p,L):c.innerHTML=tarj(k,u)}).catch(()=>{if(c.isConnected&&c.dataset.k==="yt")c.innerHTML=tarj(k,u)});return}
 const own=typeof UID!=="undefined"&&!!UID&&UID===p.user_id,Q=k==="ig"||k==="tt"?L[k]:[];
 if(Q.length){i=Math.max(0,Math.min(Q.length-1,i|0));const nv=Q.length>1?`<span class="econav"><button type="button" data-ig="${i-1}" aria-label="${E(x("an"))}"${i?"":" disabled"}>${icn("next","flip")}</button><span aria-live="polite">${x("de",{a:i+1,b:Q.length})}</span><button type="button" data-ig="${i+1}" aria-label="${E(x("si"))}"${i<Q.length-1?"":" disabled"}>${icn("next","flip")}</button></span>`:"";
  c.innerHTML=`<div class="ecocu">${marco(k==="tt"?"https://www.tiktok.com/player/v1/"+Q[i]+"?controls=1&description=0&music_info=0&rel=0":"https://www.instagram.com/"+Q[i]+"/embed/",nom(k),0,k)}</div>`+pie(k,u,nv);const w=c.querySelector(".ecocu");espera(w,k,u,own);mio(c,p,L,k+":"+Q[i]);
  if(k==="ig"){const f=w.querySelector("iframe"),q=igFue(p.handle).then(l=>{if(l.includes(Q[i]))f._cae(1)});f._mir=Promise.race([q,new Promise(r=>setTimeout(r,3500))])}return}
 const e=(k==="sp"||k==="am"||k==="sc")&&inc(u);c.innerHTML=e?marco(e.src,nom(k),e.h)+pie(k,u):tarj(k,u);if(e)espera(c,k,u,own)};
const redes=p=>{if(p.account_type==="listener")return [];const eco=(p.trophies&&p.trophies.eco)||{},ig=(Array.isArray(eco.ig)?eco.ig:[]).filter(c=>/^(p|reel|tv)\/[\w-]{5,40}$/.test(c)).slice(0,3),tt=(Array.isArray(eco.tt)?eco.tt:[]).filter(c=>/^\d{8,25}$/.test(c)).slice(0,3),M={ig,tt},v=new Set();
 let L=(Array.isArray(p.links)?p.links:[]).map(X.safeUrl).filter(Boolean).map(u=>[X.socOf(u),u]).filter(q=>DEN.includes(q[0])&&!v.has(q[0])&&v.add(q[0]));
 if(!eco.o)L.sort((a,b)=>BASE.indexOf(a[0])-BASE.indexOf(b[0]));
 L=L.filter(q=>vive(q[0],q[1],M)).concat(L.filter(q=>!vive(q[0],q[1],M))); const fij=fijDe(eco.fij),fk=fij.slice(0,2),fc=fij.slice(3).split("|")[0],j=L.findIndex(q=>q[0]===fk&&vive(q[0],q[1],M));
 if(fij&&j>=0&&(fk==="yt"?!X.embedOf(L[j][1]):M[fk].includes(fc))){L.unshift(L.splice(j,1)[0]);M.fij=fij;if(M[fk])M[fk]=[fc].concat(M[fk].filter(q=>q!==fc))}
 return L.some(q=>vive(q[0],q[1],M))?Object.assign(L,M):[]};
window.ecoTiene=(p,u)=>redes(p).some(q=>q[1]===u);
window.ecoPinta=(p,box)=>{if(!box)return;const L=redes(p),pr=p.account_type==="listener"?null:proxV(p.trophies&&p.trophies.eco&&p.trophies.eco.prox);if(!L.length&&!pr){window.ecoIr=0;box.remove();return}
 const cab=`<div class="ecoca"><h3>${x("t")}</h3><span class="ecocb"><button type="button" data-qr="1" aria-expanded="false">${x("qr")}</button><button type="button" data-sh="1">${icn("send")}<span>${x("sh")}</span></button></span></div>`,url=X.linkOf(p.handle,"eco=1");
 box.addEventListener("click",async e=>{const q=e.target.closest("[data-qr]"),s=e.target.closest("[data-sh]");if(e.target.closest(".ecopb"))toque(p,"px");
  if(q){const w=box.querySelector(".ecoqr"),ab=!w.firstChild;w.innerHTML="";q.setAttribute("aria-expanded",ab);if(ab){const c=X.qrCanvas(url,8),b=document.createElement("button");c.setAttribute("role","img");c.setAttribute("aria-label",x("qr"));b.type="button";b.className="pill";b.textContent=x("qs");b.onclick=()=>c.toBlob(z=>z&&X.shareBlob(z,"lyricist-"+p.handle+"-ecosistema-qr.png"),"image/png");w.append(c,b)}}
  if(s){try{if(navigator.share){await navigator.share({title:p.name||p.handle,url});return}}catch(z){if(z&&z.name==="AbortError")return}try{await navigator.clipboard.writeText(url);msgOk(x("cp"))}catch(z){msgOk(url)}}});
 if(window.ecoIr){window.ecoIr=0;setTimeout(()=>{if(box.isConnected)box.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})},500)}
 if(!L.length){box.className="eco";box.innerHTML=cab+`<div class="ecoqr"></div>`+proxT(pr);return}
 box.className="eco";box.innerHTML=`${cab}<p class="sub mut">${E(x("s",{n:p.name||p.handle}))}</p><div class="ecoqr"></div>${pr?proxT(pr):""}${L.length>1?`<div class="esel"><div class="esc" role="tablist" aria-label="${x("t")}">${L.map((q,i)=>`<button type="button" class="esr${i?"":" luce"}" role="tab" aria-selected="${!i}" tabindex="${i?-1:0}" data-n="${i}">${X.socSvg(q[0])}<b>${E(nom(q[0]))}</b></button>`).join("")}</div></div>`:""}<div class="ecop" role="tabpanel"></div>`;
 const c=box.querySelector(".ecop"),B=[...box.querySelectorAll(".esr")];let act=0;
 const ve=n=>{if(n===act&&c.innerHTML)return;act=n;B.forEach((b,i)=>{const s=i===n;b.classList.toggle("luce",s);b.setAttribute("aria-selected",s);b.tabIndex=s?0:-1});if(B[n]){const s=B[n].parentNode;if(s.scrollWidth>s.clientWidth)s.scrollTo({left:B[n].offsetLeft-(s.clientWidth-B[n].offsetWidth)/2,behavior:"smooth"})}pinta(c,L[n][0],L[n][1],p,L)};
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b){if(e.target.closest(".ecop a"))toque(p,L[act][0]);return}if(b.dataset.n||b.dataset.yv||b.dataset.ig)toque(p,b.dataset.n?L[+b.dataset.n][0]:L[act][0]);if(b.dataset.n)ve(+b.dataset.n);else if(b.dataset.yv)toca(c,b.dataset.yv);else if(b.dataset.ig)pinta(c,L[act][0],L[act][1],p,L,+b.dataset.ig)});
 box.addEventListener("keydown",e=>{if(!e.target.classList.contains("esr")||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const d=(e.key==="ArrowRight"?1:-1)*(li()===3?-1:1),n=(act+d+L.length)%L.length;ve(n);B[n].focus()});
 if("IntersectionObserver" in window){const o=new IntersectionObserver(q=>{if(q.some(z=>z.isIntersecting)){o.disconnect();if(!c.innerHTML)ve(act)}},{rootMargin:"300px"});o.observe(box)}else ve(0)};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
function trozos(a,b){let i=0,x=a.length,y=b.length;while(i<x&&i<y&&a[i]===b[i])i++;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}
 const n=x-i,m=y-i,out=[];if(!n&&!m)return out;if(!n||!m||n*m>4e6)return[{a0:i,a1:x,b0:i,b1:y}];
 const W=m+1,T=new Uint32Array((n+1)*W);
 for(let p=n-1;p>=0;p--)for(let q=m-1;q>=0;q--)T[p*W+q]=a[i+p]===b[i+q]?T[(p+1)*W+q+1]+1:Math.max(T[(p+1)*W+q],T[p*W+q+1]);
 let p=0,q=0,h=null;const cierra=()=>{if(h){out.push({a0:h[0],a1:i+p,b0:h[1],b1:i+q});h=null}};
 while(p<n||q<m){if(p<n&&q<m&&a[i+p]===b[i+q]){cierra();p++;q++;continue}if(!h)h=[i+p,i+q];if(q>=m||(p<n&&T[(p+1)*W+q]>=T[p*W+q+1]))p++;else q++}
 cierra();return out}
const igual=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function union(a,b){const out=[];let p=0;for(const h of trozos(a,b)){out.push(...a.slice(p,h.a0),...a.slice(h.a0,h.a1),...b.slice(h.b0,h.b1));p=h.a1}return out.concat(a.slice(p))}
function mezcla(base,mio,suyo,cede){
 if(mio===suyo||suyo===base)return{texto:mio,doble:false};if(mio===base)return{texto:suyo,doble:false};
 const B=base.split("\n"),M=mio.split("\n"),S=suyo.split("\n"),H=[...trozos(B,M).map(h=>({...h,q:0})),...trozos(B,S).map(h=>({...h,q:1}))].sort((x,y)=>x.a0-y.a0||x.a1-y.a1||y.q-x.q);
 const out=[];let pos=0,doble=false;
 for(let i=0;i<H.length;){let lo=H[i].a0,hi=H[i].a1;const g=[H[i++]];
  while(i<H.length&&(H[i].a0<hi||(H[i].a0===lo&&H[i].a1===lo&&hi===lo)))hi=Math.max(hi,H[i].a1),g.push(H[i++]);
  out.push(...B.slice(pos,lo));
  const lado=(q,T)=>{const r=[];let k=lo;for(const h of g)if(h.q===q){r.push(...B.slice(k,h.a0),...T.slice(h.b0,h.b1));k=h.a1}return r.concat(B.slice(k,hi))};
  const m=lado(0,M),s=lado(1,S),b=B.slice(lo,hi);
  if(igual(m,s)||igual(s,b))out.push(...m);else if(igual(m,b))out.push(...s);
  else{const nada=x=>!x.some(l=>l.trim());if(nada(m)&&!nada(b))out.push(...s);else if(nada(s)&&!nada(b))out.push(...m);
   else if(nada(b)&&nada(m))out.push(...s);else if(nada(b)&&nada(s))out.push(...m);
   else if(cede)out.push(...s);
   else{out.push(...union(s,m));if(!nada(b))doble=true}}
  pos=hi}
 return{texto:out.concat(B.slice(pos)).join("\n"),doble}}
function pasos(U,F,de,a,mueve){const u=[],f=[];U.forEach((t,i)=>{const x=mezcla(de,t,a,1).texto;if(x===a||x===u[u.length-1])return;u.push(x);f.push(mueve(F[i],t,x))});return[u,f]}
function lugar(de,a,c){const A=de.split("\n"),B=a.split("\n");let l=0,r=c;while(l<A.length-1&&r>A[l].length){r-=A[l].length+1;l++}
 let d=0,n=null;for(const h of trozos(A,B)){if(h.a1<=l)d=h.b1-h.a1;else if(h.a0<=l){const k=B.slice(h.b0,h.b1).indexOf(A[l]);n=k>=0?h.b0+k:Math.min(h.b0+(l-h.a0),Math.max(h.b0,h.b1-1));break}else break}
 if(n===null)n=l+d;n=Math.max(0,Math.min(n,B.length-1));let o=0;for(let i=0;i<n;i++)o+=B[i].length+1;return Math.min(a.length,o+Math.min(r,B[n].length))}
function autores(base,ba,txt,yo,mem){const B=base.split("\n"),T=txt.split("\n"),A=ba&&ba.length===B.length?ba:"-".repeat(B.length),out=[];let p=0;
 if(mem)B.forEach((l,i)=>{if(A[i]!=="-")mem.set(l,A[i])});
 const H=trozos(B,T),q=new Map();H.forEach(h=>{for(let i=h.a0;i<h.a1;i++)if(B[i].trim())q.set(B[i],[...(q.get(B[i])||[]),A[i]])});
 for(const h of H){for(;p<h.a0;p++)out.push(A[p]);for(let i=h.b0;i<h.b1;i++){const l=T[i],m=q.get(l);out.push(!l.trim()?"-":m&&m.length?m.shift():mem&&mem.get(l)||yo)}p=h.a1}
 for(;p<B.length;p++)out.push(A[p]);return out.join("")}
function faltan(antes,ahora){const A=antes.split("\n"),q=new Set();for(const h of trozos(A,ahora.split("\n")))for(let i=h.a0;i<h.a1;i++)if(A[i].trim())q.add(i);return q}
const junta=(ahora,antes)=>{const a=ahora.split("\n"),b=antes.split("\n"),out=[];let p=0;
 for(const h of trozos(a,b)){out.push(...a.slice(p,h.a1));const f=b.slice(h.b0,h.b1);if(f.some(x=>x.trim()))out.push(...f);p=h.a1}return out.concat(a.slice(p)).join("\n")};
const MIN=6e4,HOR=36e5,DIA=864e5;
function poda(L,now){const v=new Set(),out=[];let peso=0;
 for(let i=L.length-1;i>=0;i--){const x=L[i],e=now-x.t;if(e>90*DIA)continue;const g=e<2*HOR?0:e<DIA?15*MIN:e<7*DIA?2*HOR:DIA;
  if(i&&g&&!(x.k&&e<7*DIA)){const c=g+":"+Math.floor(x.t/g);if(v.has(c))continue;v.add(c)}out.unshift(x)}
 return out.filter((x,i)=>(peso+=x.text.length)<6e5&&i<150||!i)}
function tres(V){if(V.length<=3)return;const[a,b,c,d]=V;V.splice(a.t-c.t<10*MIN?1:b.t-d.t<HOR?2:3,1);V.length=3}
window.letra={autores,pasos,mezcla,lugar,faltan,junta,poda,tres};
if(typeof document==="undefined"||typeof idbOpen==="undefined")return;

const DB="lyricist-letras";let dp=null,cola=Promise.resolve();
const abre=()=>dp||(dp=idbOpen(DB).then(d=>{const f=d.onversionchange;d.onversionchange=()=>{dp=null;f&&f()};return d}).catch(e=>{dp=null;throw e}));
const kd=(s,h)=>NSX+"|"+s+"|"+h;
const pon=(sid,hid,x)=>cola=cola.then(async()=>{const d=await abre(),k=kd(sid,hid),L=await idbGet(d,k)||[];if(L[0]&&L[0].text===x.text){if(x.k&&!L[0].k){L[0].k=1;await idbPut(d,k,L)}return}L.unshift(x);await idbPut(d,k,poda(L,Date.now()));window.verSube&&verSube(sid,hid,x)}).catch(()=>{});
window.histGuarda=(sh,texto,k)=>{const s=song();if(!s||!texto||!texto.trim())return;pon(s.id,sh.id,k?{t:Date.now(),text:texto,k:1}:{t:Date.now(),text:texto})};
window.histDe=(sid,sh,texto)=>{if(texto&&texto.trim())pon(sid,sh.id,{t:Date.now(),text:texto,k:1})};
window.histCaja={pon,lee:async k=>{await cola;return idbGet(await abre(),k)},cambia:(k,f)=>cola=cola.then(async()=>{const d=await abre();await idbPut(d,k,f(await idbGet(d,k)||[]))}).catch(()=>{}),todo:async(s,h)=>{await cola;try{return await idbGet(await abre(),kd(s,h))||[]}catch(e){return[]}}};
window.histBorra=pre=>{if(pre&&window.verBorra)verBorra(pre.slice(0,-1));return cola=cola.then(async()=>{const d=await abre();for(const k of await idbKeys(d))if(String(k).startsWith(NSX+"|"+pre))await new Promise(ok=>{const x=d.transaction("a","readwrite");x.objectStore("a").delete(k);x.oncomplete=x.onerror=x.onabort=ok})}).catch(()=>{})};
window.histTodo=async(s,sh)=>{await cola;let L=[];try{L=await idbGet(await abre(),kd(s.id,sh.id))||[]}catch(e){}
 const v=new Set();return[...L,...(sh.ver||[])].sort((a,b)=>b.t-a.t).filter(x=>x&&x.text&&!v.has(x.text)&&v.add(x.text))};
if(GUEST)try{if(!localStorage.getItem("lyricist-guest"))histBorra("")}catch(e){}

const ME={},memo=id=>ME[id]||(ME[id]=new Map());letra.memo=memo;
window.autDe=(s,sh,tx)=>{const z=pcBase(s,sh),yo=pcYo(s);return z?autores(z.text,z.au,tx,yo,memo(sh.id)):s._b?tx.split("\n").map(l=>l.trim()?yo:"-").join(""):""};
window.autCara=(s,q)=>{const mi=q===pcYo(s),p=mi?S.artist||{}:pcPor(s,q),nm=mi?tx1("tu"):pcNm(p),f=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo||"")?p.photo:"";
 return{mi,nm,k:q+"|"+nm+"|"+f.length+"|"+(p.name||""),col:pcColor(s,q),av:()=>avIn(f,p.name||p.handle||nm,ic("user"))}};
window.autUI=()=>{const s=song(),g=$("#aut"),ta=$("#ta");if(!g||!ta||!s||!s._pc)return;
 const sh=sheet(),tx=ta.textContent,au=autDe(s,sh,tx);
 const T=tx.split("\n"),J=[];let o=0,u=null;T.forEach((l,i)=>{const a=o,e=l.trimEnd().length,m=l.length-l.trimStart().length;o+=l.length+1;if(!e||isTag(l))return;if(u&&u.q===au[i]){u.z=[a+m,a+e];return}J.push(u={q:au[i],a:[a+m,a+e],z:[a+m,a+e]})});
 const R=mkReader(ta),oy=ta.offsetTop,F=J.filter(x=>x.q&&x.q!=="-"),N=g.children;
 const P=F.map(x=>{if(x.z[1]>R.len)return null;const c=R.rects(x.a[0],x.a[1])[0],d=R.rects(x.z[0],x.z[1]).pop();return c&&d?[c.c+oy-9,d.c+oy+9]:null});
 while(N.length>F.length)g.lastChild.remove();
 F.forEach((x,i)=>{const y=P[i];let b=N[i];if(!b){b=document.createElement("button");b.type="button";b.tabIndex=-1;b.dataset.a="pcaut";g.appendChild(b)}if(!y){b.hidden=true;return}b.hidden=false;
  const c=autCara(s,x.q);
  if(b._k!==c.k){b._k=c.k;b.className=c.mi?"yo":"";b.dataset.v=c.nm;b.style.setProperty("--q",c.col);b.setAttribute("aria-label",c.nm);b.innerHTML="<i>"+c.av()+"</i>"}
  const t=y[0].toFixed(1),h=Math.max(18,y[1]-y[0]).toFixed(1);if(b._t!==t){b._t=t;b.style.transform="translateY("+t+"px)"}if(b._h!==h){b._h=h;b.style.height=h+"px"}})};
const tx1=k=>tx(k);

const X={tu:["Tú","You","你","أنت","Kamu","Toi","Tu"],esc:["Escrito por {q}","Written by {q}","由 {q} 写下","كتبه {q}","Ditulis oleh {q}","Écrit par {q}","Scritto da {q}"],escT:["Escrito por ti","Written by you","由你写下","بقلمك","Ditulis olehmu","Écrit par toi","Scritto da te"],
 sub:["Copias automáticas de este texto. Toca una para verla.","Automatic copies of this text. Tap one to see it.","此文本的自动副本。点按即可查看。","نسخ تلقائية من هذا النص. اضغط على واحدة لعرضها.","Salinan otomatis teks ini. Ketuk salah satu untuk melihatnya.","Copies automatiques de ce texte. Touches-en une pour la voir.","Copie automatiche di questo testo. Toccane una per vederla."],
 dd:["Se guardan hasta 90 días en este dispositivo. Las tres más útiles viajan con tu cuenta.","Kept for up to 90 days on this device. The three most useful travel with your account.","在本设备上最多保存 90 天。其中最有用的三份会随你的账号同步。","تُحفظ حتى 90 يومًا على هذا الجهاز. وتنتقل أهم ثلاث نسخ مع حسابك.","Disimpan hingga 90 hari di perangkat ini. Tiga yang paling berguna ikut dengan akunmu.","Gardées jusqu’à 90 jours sur cet appareil. Les trois plus utiles suivent ton compte.","Si conservano fino a 90 giorni su questo dispositivo. Le tre più utili viaggiano con il tuo account."],
 hoy:["Hoy","Today","今天","اليوم","Hari ini","Aujourd’hui","Oggi"],ayer:["Ayer","Yesterday","昨天","أمس","Kemarin","Hier","Ieri"],
 f1:["1 línea que ya no está","1 line no longer there","1 行已不在","سطر واحد لم يعد موجودًا","1 baris yang sudah tidak ada","1 ligne qui n’y est plus","1 riga che non c’è più"],
 fn:["{n} líneas que ya no están","{n} lines no longer there","{n} 行已不在","{n} أسطر لم تعد موجودة","{n} baris yang sudah tidak ada","{n} lignes qui n’y sont plus","{n} righe che non ci sono più"],
 f0:["No falta nada en tu texto","Nothing missing from your text","你的文本没有缺失","لا ينقص نصك شيء","Tidak ada yang hilang dari teksmu","Rien ne manque à ton texte","Non manca nulla nel tuo testo"],
 solo:["Recuperar solo lo que falta","Bring back only what’s missing","仅恢复缺失内容","استعادة الناقص فقط","Kembalikan yang hilang saja","Récupérer seulement ce qui manque","Recupera solo ciò che manca"],
 todo:["Volver a esta versión","Go back to this version","恢复到此版本","العودة إلى هذه النسخة","Kembali ke versi ini","Revenir à cette version","Torna a questa versione"],
 ok:["Recuperado","Recovered","已恢复","تمت الاستعادة","Dipulihkan","Récupéré","Recuperato"],
 des:["Lo resaltado ya no está en tu texto.","Highlighted lines are no longer in your text.","高亮部分已不在你的文本中。","الأسطر المميزة لم تعد في نصك.","Yang disorot sudah tidak ada di teksmu.","Ce qui est surligné n’est plus dans ton texte.","Ciò che è evidenziato non è più nel tuo testo."]};
const tx=(k,o)=>{let s=X[k][L]||X[k][0];if(o)for(const q in o)s=s.replace("{"+q+"}",o[q]);return s};
let vs=[],de="",mas=false,mal=false,histPinta=null;const el=s=>!!(window.verElite&&verElite(s));
const dia=t=>{const d=new Date(t),h=new Date();h.setHours(0,0,0,0);return t>=+h?tx("hoy"):t>=h-DIA?tx("ayer"):d.toLocaleDateString(LC[L],{day:"numeric",month:"long"})},
 hora=t=>new Date(t).toLocaleTimeString(LC[L],{hour:"2-digit",minute:"2-digit"});
window.histDia=t=>dia(t);window.histHora=t=>hora(t);
const cab=window.histCab=(a,b)=>`<div class="hvh">${a}<b>${b}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>`;
window.histHoja=m=>{const s=song(),sh=sheet();if(!s||!sh)return;
 const v=V.hv!=null&&de===s.id+sh.id?vs[V.hv]:null;
 if(v){const f=faltan(v.text,sh.text);if(el(s))verNombrable(s.id,sh.id,v);
  m.innerHTML=`<div class="sheet hvs">${cab(`<button class="ib" data-a="hvback" aria-label="${t("back")}">${ic("back","flip")}</button>`,esc(dia(v.t)+", "+hora(v.t)))}<p class="mut">${esc(f.size?tx("des"):tx("f0"))}</p><div class="hvt" dir="auto" tabindex="0">${v.text.split("\n").map((l,i)=>f.has(i)?`<mark>${esc(l)}</mark>`:`<span>${esc(l)||"&nbsp;"}</span>`).join("")}</div>${el(s)?verCampo(v):""}<div class="hvb">${f.size?`<button class="pri" data-a="hvsolo">${ic("undo")}${esc(tx("solo"))}</button>`:""}<button class="pill" data-a="hvtodo">${esc(tx("todo"))}</button></div></div>`;
  const q=m.querySelector("mark"),c=m.querySelector(".hvt");if(q)c.scrollTop=Math.max(0,q.offsetTop-c.offsetTop-60);return}
 V.hv=null;const pinta=()=>{let g="";const q0=m.querySelector(".hvl"),y0=q0?q0.scrollTop:0;
  m.innerHTML=`<div class="sheet hvs">${cab("",t("versions"))}<p class="mut">${esc(tx("sub"))}</p>${vs.length?`<div class="hvl">${vs.map((x,i)=>{if(x.text===sh.text)return"";const f=faltan(x.text,sh.text),d=dia(x.t),li=x.text.split("\n"),p=x.n?x.n:f.size?li[[...f][0]]:li.find(y=>y.trim())||"";const h=d!==g?`<p class="dcap">${esc(g=d)}</p>`:"";
   return h+`<button class="hvr" data-a="hvopen" data-v="${i}"><time>${esc(hora(x.t))}</time><span class="sm1"><b dir="auto"${x.n?' class="hvn1"':""}>${esc(p.slice(0,90))}</b><small class="${f.size?"hvf":""}">${esc(f.size?f.size===1?tx("f1"):tx("fn",{n:f.size}):tx("f0"))}</small></span>${ic("next","flip")}</button>`}).join("")}${mas&&el(s)?verMas():""}</div>`:`<p class="mut hvn">${t("versionsEmpty")}</p>`}<p class="mut hvp">${esc(el(s)?verPie(mal?"o":"p"):tx("dd"))}</p></div>`;const q1=m.querySelector(".hvl");if(q1)q1.scrollTop=y0};
 if(de!==s.id+sh.id){vs=sh.ver||[];de=s.id+sh.id;mas=mal=false}pinta();histPinta=pinta;if(vs.nube)return;
 const sigue=()=>V.modal==="ver"&&V.hv==null&&sheet()===sh;
 histTodo(s,sh).then(async L=>{if(!sigue())return;const k=L.map(x=>x.t).join();if(k!==vs.map(x=>x.t).join()){vs=L;pinta()}
  if(!el(s))return;try{const n=await verLee(s.id,sh.id);if(!n)return;verSana(s.id,sh.id,L,n);if(!sigue())return;mas=n.mas;mal=false;vs=verJunta(L,n.L);vs.nube=1}catch(e){mal=true;if(!sigue())return}pinta()})};
window.histMas=async()=>{const s=song(),sh=sheet(),Q=vs.filter(x=>x.nube);if(!s||!sh||!Q.length)return;try{const n=await verLee(s.id,sh.id,Math.min(...Q.map(x=>x.t)));if(!n||V.modal!=="ver"||V.hv!=null||sheet()!==sh)return;mas=n.mas;vs=verJunta(vs,n.L);vs.nube=1}catch(e){mal=true}histPinta&&histPinta()};
const pone=txt=>{const sh=sheet();histGuarda(sh,sh.text,1);ver(sh,sh.text);setText(txt);V.modal=false;V.hv=null;render();msgOk(tx("ok"))};
Object.assign(A,{pcaut:(i,v,el)=>{const q=el&&el.dataset.v;q&&msg(el.className==="yo"?tx("escT"):tx("esc",{q}))},hvopen:(i,v)=>{V.hv=+v;modal()},hvback:()=>{V.hv=null;modal()},hvsolo:()=>{const x=vs[V.hv];x&&pone(junta(sheet().text,x.text))},hvtodo:()=>{const x=vs[V.hv];x&&pone(x.text)}});
addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("#aut button"))e.preventDefault()},true);
addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("#aut button"))e.preventDefault()},true);
{const v0=A.vers;A.vers=function(){V.hv=null;de="";return v0.apply(this,arguments)}}
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
const VOZ=()=>!!(window.esPro&&esPro());
const nrm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const par=s=>{const m=new Map(),n=" "+nrm(s)+" ";for(let i=0;i<n.length-1;i++){const k=n.slice(i,i+2);m.set(k,(m.get(k)||0)+1)}return m};
function parecido(a,b){const x=par(a),y=par(b);let c=0,n=0;x.forEach((v,k)=>{n+=v;c+=Math.min(v,y.get(k)||0)});y.forEach(v=>n+=v);return n?2*c/n:0}
function sitio(L,verso,linea){let q=-1,d=1e9;L.forEach((l,i)=>{if(l.trim()===verso&&Math.abs(i-linea)<d){q=i;d=Math.abs(i-linea)}});if(q>=0)return q;
 let v=.5;L.forEach((l,i)=>{if(!l.trim())return;const s=parecido(l,verso)-Math.min(.12,Math.abs(i-linea)*.01);if(s>v){v=s;q=i}});return q}
window.comenta={sitio,parecido};
if(typeof document==="undefined"||typeof PC==="undefined")return;

const X={t:["Comentarios","Comments","评论","التعليقات","Komentar","Commentaires","Commenti"],
 add:["Comentar este verso","Comment on this line","评论这一行","علّق على هذا السطر","Komentari baris ini","Commenter ce vers","Commenta questo verso"],
 ph:["Escribe un comentario","Write a comment","写条评论","اكتب تعليقًا","Tulis komentar","Écris un commentaire","Scrivi un commento"],
 env:["Enviar","Send","发送","إرسال","Kirim","Envoyer","Invia"],
 re:["Responder","Reply","回复","ردّ","Balas","Répondre","Rispondi"],
 ok:["Marcar como resuelto","Mark as resolved","标记为已解决","وضع علامة «محلول»","Tandai selesai","Marquer comme résolu","Segna come risolto"],
 ab:["Volver a abrir","Reopen","重新打开","إعادة الفتح","Buka lagi","Rouvrir","Riapri"],
 era:["El verso decía: «{q}»","The line said: “{q}”","原句：「{q}」","كان السطر: «{q}»","Barisnya dulu: “{q}”","Le vers disait : « {q} »","Il verso diceva: «{q}»"],
 no:["Este verso ya no está en la letra","This line is no longer in the lyrics","这一行已不在歌词中","لم يعد هذا السطر في الكلمات","Baris ini sudah tidak ada di lirik","Ce vers n’est plus dans le texte","Questo verso non è più nel testo"],
 del:["Comentario borrado","Comment deleted","评论已删除","حُذف التعليق","Komentar dihapus","Commentaire supprimé","Commento eliminato"],
 delB:["Borrar mi comentario","Delete my comment","删除我的评论","حذف تعليقي","Hapus komentarku","Supprimer mon commentaire","Elimina il mio commento"],
 delQ:["¿Borrar?","Delete?","删除？","حذف؟","Hapus?","Supprimer ?","Eliminare?"],
 n0:["Aún no hay comentarios. Toca un verso y después el bocadillo del margen.","No comments yet. Tap a line, then the bubble in the margin.","还没有评论。点按一行，再点页边的气泡。","لا تعليقات بعد. اضغط على سطر ثم على الفقاعة في الهامش.","Belum ada komentar. Ketuk sebuah baris, lalu balon di tepi.","Pas encore de commentaires. Touche un vers, puis la bulle dans la marge.","Ancora nessun commento. Tocca un verso e poi il fumetto a margine."],
 res:["Resueltos","Resolved","已解决","المحلولة","Selesai","Résolus","Risolti"],
 nue:["Comentario nuevo","New comment","新评论","تعليق جديد","Komentar baru","Nouveau commentaire","Nuovo commento"],
 fin:["La colaboración terminó: los comentarios ya no se pueden cambiar.","The collaboration ended: comments can no longer be changed.","合作已结束，评论无法再更改。","انتهى التعاون: لم يعد بالإمكان تغيير التعليقات.","Kolaborasi berakhir: komentar tidak bisa diubah lagi.","La collaboration est terminée : les commentaires ne changent plus.","La collaborazione è finita: i commenti non si possono più modificare."],
 red:["Sin conexión. Tu comentario sigue aquí: envíalo al volver.","You’re offline. Your comment is still here: send it when you’re back.","离线中。评论仍在此处，恢复后再发送。","لا اتصال. تعليقك ما زال هنا: أرسله عند العودة.","Offline. Komentarmu masih di sini: kirim saat kembali.","Hors ligne. Ton commentaire est toujours là : envoie-le à ton retour.","Senza connessione. Il tuo commento resta qui: invialo quando torna."],
 many:["Demasiados comentarios seguidos. Prueba en unos minutos.","Too many comments in a row. Try again in a few minutes.","评论过于频繁，请几分钟后再试。","تعليقات كثيرة متتالية. حاول بعد دقائق.","Terlalu banyak komentar. Coba beberapa menit lagi.","Trop de commentaires d’affilée. Réessaie dans quelques minutes.","Troppi commenti di seguito. Riprova tra qualche minuto."],
 tu:["Tú","You","你","أنت","Kamu","Toi","Tu"],voz:["Nota de voz","Voice note","语音","رسالة صوتية","Catatan suara","Note vocale","Nota vocale"]};
const tx=(k,q)=>{const s=X[k][L]||X[k][0];return q==null?s:s.replace("{q}",q)};
window.comTx=tx;
PCT.k_comment=["ha comentado en vuestra canción","commented on your song","评论了你们的歌曲","علّق على أغنيتكم","mengomentari lagu kalian","a commenté votre chanson","ha commentato nella vostra canzone"];

const CM={},VK="lyricist-pc-cv";
const visto=()=>{try{return JSON.parse(localStorage.getItem(VK)||"{}")}catch(e){return{}}};
const de=s=>CM[s.id]||(CM[s.id]={at:undefined,rows:[],p:null});
async function carga(s,at){const c=de(s);if(c.p)return c.p;
 return c.p=(async()=>{try{const r=await pcCli().from("private_collab_comentarios").select("id,padre,autor,hoja,linea,verso,texto,voz_seg,onda,borrado,resuelto_at,created_at").eq("collab_id",s.id).order("created_at",{ascending:true}).limit(600);
  if(r.error)throw r.error;c.rows=r.data||[];c.at=at||null;c.v=(c.v||0)+1;repinta(s)}catch(e){if(c.at===undefined)c.at=null}finally{c.p=null}})()}
window.comMira=(s,at)=>{const c=de(s);if((at||null)!==(c.at===undefined?NaN:c.at))return carga(s,at)};
const hilos=s=>{const c=de(s),m=new Map();c.rows.forEach(r=>{if(!r.padre)m.set(r.id,{r,q:[r]})});c.rows.forEach(r=>{const h=r.padre&&m.get(r.padre);if(h)h.q.push(r)});
 const v=visto()[s.id]||{};return[...m.values()].map(h=>{h.n=h.q.filter(x=>!x.borrado).length;h.nue=h.q.some(x=>x.autor!==UID&&!x.borrado&&Date.parse(x.created_at)>(v[h.r.id]||0));h.sh=s.sheets.find(x=>x.id===h.r.hoja);h.i=h.sh?sitio(h.sh.text.split("\n"),h.r.verso,h.r.linea):-1;return h}).filter(h=>h.n)};
const marca=(s,H)=>{try{const a=visto(),v={};const o=a[s.id]||{};de(s).rows.forEach(r=>{if(!r.padre&&o[r.id])v[r.id]=o[r.id]});H.forEach(h=>v[h.r.id]=Date.parse(h.q[h.q.length-1].created_at));a[s.id]=v;localStorage.setItem(VK,JSON.stringify(a))}catch(e){}};
const vivo=s=>s._pc.status==="active";
function repinta(s){if(song()!==s)return;comUI();if(V.modal==="com")cuerpo();const n=document.querySelector(".vcbtn i");if(n)n.textContent=cuenta(s)||"";
 if(hilos(s).some(h=>h.nue&&!h.r.resuelto_at)&&V.modal!=="com")pcSv(s.id,tx("nue"))}
const cuenta=s=>hilos(s).filter(h=>!h.r.resuelto_at).length+(window.ideaN?ideaN(s):0);
window.comRows=s=>de(s).rows;window.comCuenta=s=>{const n=document.querySelector(".vcbtn i");if(n)n.textContent=cuenta(s)||""};
window.comBoton=s=>`<button class="pill vcbtn" data-a="comlist">${ic("coment")}${esc(tx("t"))}<i>${cuenta(s)||""}</i></button>`;

window.comUI=()=>{const s=song(),g=$("#com"),ta=$("#ta");if(!g||!ta||!s||!s._pc||!ta.offsetWidth)return;
 const c=de(s);if(c.at===undefined&&!c.p){carga(s);return}
 const sh=sheet(),tx0=ta.textContent,T=tx0.split("\n"),F=new Map();
 hilos(s).forEach(h=>{if(h.sh!==sh||h.r.resuelto_at||h.i<0)return;const f=F.get(h.i)||{n:0};f.n+=h.n;f.nue=f.nue||h.nue;F.set(h.i,f)});window.ideaF&&ideaF(s,sh,F);
 if(vivo(s)&&document.activeElement===ta){const e=edSel();if(e&&e[0]===e[1]){const i=tx0.slice(0,e[0]).split("\n").length-1;if(T[i]&&T[i].trim()&&!isTag(T[i])&&!F.has(i))F.set(i,{n:0})}}
 else if(vivo(s)&&!pcEsc(s)&&pcCom(s)&&V.cmT&&V.cmT.h===sh.id){const i=V.cmT.i;if(T[i]&&T[i].trim()&&!isTag(T[i])&&!F.has(i))F.set(i,{n:0})}
 const O=[];let o=0;T.forEach(l=>{O.push(o);o+=l.length+1});const R=F.size?mkReader(ta):null,K=[...F.keys()].sort((a,b)=>a-b),oy=ta.offsetTop;
 const P=K.map(i=>{const l=T[i],a=O[i]+l.length-l.trimStart().length,z=O[i]+l.trimEnd().length;if(z>R.len||z<=a)return null;const q=R.rects(a,z)[0];return q?(q.c+oy-15).toFixed(1):null});
 while(g.children.length>K.length)g.lastChild.remove();
 K.forEach((i,j)=>{let b=g.children[j];const f=F.get(i);if(!b){b=document.createElement("button");b.type="button";b.tabIndex=-1;b.dataset.a="comver";g.appendChild(b)}
  b.hidden=P[j]==null;b.dataset.v=i;const k=f.n+"|"+!!f.nue;if(b._k!==k){b._k=k;b.className=f.n?f.nue?"vcn vcx":"vcn":"vca";b.setAttribute("aria-label",f.n?tx("t")+" "+f.n:tx("add"));b.innerHTML=`<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M5.6 1.5h12.8a4.1 4.1 0 0 1 4.1 4.1v7.2a4.1 4.1 0 0 1-4.1 4.1h-7.1l-4.9 4v-4h-.8a4.1 4.1 0 0 1-4.1-4.1V5.600a4.1 4.1 0 0 1 4.1-4.100z"/>${f.n?"":'<path class="vcp" d="M12 5.700v7M8.500 9.200h7"/>'}</svg>${f.n?`<b>${f.n>9?"9+":f.n}</b>`:""}`}
  if(P[j]!=null&&b._y!==P[j]){b._y=P[j];b.style.transform="translateY("+P[j]+"px)"}})};
document.addEventListener("click",e=>{const ta=e.target.closest&&e.target.closest("#ta.ro"),s=ta&&song();if(!s||!s._pc||!pcCom(s)||!getSelection().isCollapsed)return;let n,o;if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(e.clientX,e.clientY);n=p&&p.offsetNode;o=p&&p.offset}else if(document.caretRangeFromPoint){const p=document.caretRangeFromPoint(e.clientX,e.clientY);n=p&&p.startContainer;o=p&&p.startOffset}
 if(!n||!ta.contains(n))return;const r=document.createRange();r.selectNodeContents(ta);r.setEnd(n,o);V.cmT={h:sheet().id,i:r.toString().split("\n").length-1};comUI()});
let cq=0;document.addEventListener("selectionchange",()=>{if(!cq&&document.getElementById("com"))cq=requestAnimationFrame(()=>{cq=0;try{comUI()}catch(e){}})});
["pointerdown","mousedown"].forEach(k=>addEventListener(k,e=>{if(e.target.closest&&e.target.closest("#com button"))e.preventDefault()},true));

const hora=t=>{const d=new Date(t),h=new Date(),o={hour:"2-digit",minute:"2-digit"};if(d.toDateString()!==h.toDateString())Object.assign(o,{day:"numeric",month:"short"});return d.toLocaleString(LC[L],o)};
const quien=(s,a)=>a===UID?Object.assign({yo:1},S.artist||{}):pcDeUid(s,a);
const cara=(s,a)=>{const p=quien(s,a),f=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo||"")?p.photo:"";return`<i class="vcc${p.yo?" yo":""}"${p.yo?"":` style="--q:${pcColor(s,((s._pc.gente||[]).find(m=>a&&m.uid===a)||{}).letra)}"`}>${avIn(f,p.name||p.handle||"",ic("user"))}</i>`};
const cab=(a,b,c)=>`<div class="vch">${a}<b dir="auto">${b}</b>${c||""}<button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>`;
const grupo=s=>{const q=V.cm;return q.idea&&q.i<0?[]:hilos(s).filter(h=>h.r.hoja===q.hoja&&(q.id?h.r.id===q.id||(h.i>=0&&h.i===q.i&&!h.r.resuelto_at):h.i===q.i&&!h.r.resuelto_at))};
const msgH=(s,m)=>`<div class="vcm${m.autor===UID?" yo":""}">${cara(s,m.autor)}<div class="vct"><small>${esc(m.autor===UID?tx("tu"):pcNm(pcDeUid(s,m.autor)))} · ${esc(hora(m.created_at))}</small>${m.borrado?`<p class="vcd">${esc(tx("del"))}</p>`:(m.voz_seg?window.vozH?vozH(m):`<p class="vcd">${esc(tx("voz"))}</p>`:"")+(m.texto?`<p dir="auto">${esc(m.texto)}</p>`:"")}</div>${m.autor===UID&&!m.borrado&&vivo(s)?`<button class="vcdel" data-a="comdel" data-v="${m.id}" aria-label="${esc(tx("delB"))}">${V.cm.del===m.id?esc(tx("delQ")):ic("trash")}</button>`:""}</div>`;
function cuerpo(){const s=song(),m=$("#modal");if(!s||!V.cm)return;if(V.cm.list){comHoja(m);return}const c=m.querySelector(".vcl");if(!c)return;
 const G=grupo(s);if(G[0]&&!V.cm.id)V.cm.id=G[0].r.id;const q=G.flatMap(h=>h.q).filter(x=>!x.borrado||!x.padre).sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)),r=G[0]&&G[0].r,sh=s.sheets.find(x=>x.id===V.cm.hoja),ah=sh&&G[0]&&G[0].i>=0?sh.text.split("\n")[G[0].i].trim():"";
 const abajo=c.scrollHeight-c.scrollTop-c.clientHeight<40;c.innerHTML=(window.ideaH?ideaH(s,V.cm):"")+(r&&!ah?`<p class="vca2">${esc(tx("no"))}</p>`:r&&ah!==r.verso?`<p class="vca2" dir="auto">${esc(tx("era",r.verso))}</p>`:"")+q.map(x=>msgH(s,x)).join("");c.hidden=!c.innerHTML;if(abajo)c.scrollTop=1e6;
 const o=m.querySelector(".vcok");if(o){o.hidden=!r||!vivo(s)||!(pcEsc(s)||pcCom(s)&&r.autor===UID);const y=!!(r&&r.resuelto_at);o.innerHTML=ic(y?"undo":"tick")+esc(tx(y?"ab":"ok"));o.dataset.v=y?"":"1"}
 const t=m.querySelector("textarea");if(t)t.placeholder=r?tx("re"):tx("ph");if(G.length)marca(s,G);comUI()}
window.comCuerpo=cuerpo;window.comHay=s=>grupo(s).length;
window.comHoja=m=>{const s=song(),q=V.cm;if(!s||!s._pc||!q){V.modal=false;return}if(q.prop&&window.ideaProp){ideaProp(m);return}
 if(q.list){const H=hilos(s),orden=h=>s.sheets.indexOf(h.sh)*1e6+h.i,A=H.filter(h=>!h.r.resuelto_at).sort((a,b)=>(a.i<0)-(b.i<0)||orden(a)-orden(b)),IL=window.ideaLista?ideaLista(s):"",Z=H.filter(h=>h.r.resuelto_at);
  const f=h=>{const u=h.q.filter(x=>!x.borrado).pop(),v=h.i>=0?h.sh.text.split("\n")[h.i].trim():h.r.verso;return`<button class="vcr" data-a="comir" data-v="${h.r.id}">${cara(s,u.autor)}<span class="sm1"><b dir="auto">${esc(v)}</b><small dir="auto">${esc(u.texto||tx("voz"))}</small></span>${h.nue?'<em class="vcnu"></em>':""}${h.n>1?`<small>${h.n}</small>`:""}</button>`};
  m.innerHTML=`<div class="sheet vcs">${cab("",esc(tx("t")))}${H.length||IL?`<div class="vcl vci">${IL}${IL&&A.length?`<p class="dcap">${esc(tx("t"))}</p>`:""}${A.map(f).join("")}${Z.length?`<p class="dcap">${esc(tx("res"))}</p><div class="vcz">${Z.map(f).join("")}</div>`:""}</div>`:`<p class="mut vcv">${esc(tx("n0"))}</p>`}</div>`;return}
 const sh=s.sheets.find(x=>x.id===q.hoja),r=q.id&&de(s).rows.find(x=>x.id===q.id),v=(sh&&q.i>=0&&sh.text.split("\n")[q.i]||r&&r.verso||q.verso||"").trim();if(!q.verso)q.verso=v;
 m.innerHTML=`<div class="sheet vcs">${cab(q.volver?`<button class="ib" data-a="comlist" aria-label="${t("back")}">${ic("back","flip")}</button>`:"",esc(v))}<div class="vcl" hidden></div>${vivo(s)&&!pcCom(s)?"":vivo(s)?`<div class="vce"><textarea rows="1" maxlength="600" dir="auto" enterkeyhint="send" aria-label="${esc(tx("ph"))}">${esc(q.txt||"")}</textarea><span class="vcvz"></span><button class="vcg" data-a="comenv" aria-label="${esc(tx("env"))}" disabled>${ic("send")}</button></div><div class="vcpie">${window.ideaBot?ideaBot(s):""}<button class="pill vcok" data-a="comok" hidden></button></div>`:`<p class="mut">${esc(tx("fin"))}</p>`}</div>`;
 const ta=m.querySelector("textarea");if(ta){const f=()=>{q.txt=ta.value;ta.style.height="auto";ta.style.height=Math.min(132,ta.scrollHeight)+"px";m.querySelector(".vcg").disabled=!ta.value.trim()||!!q.env};ta.oninput=f;ta.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&matchMedia("(hover:hover)").matches){e.preventDefault();A.comenv()}};f();if(VOZ()&&window.vozMic)vozMic(m.querySelector(".vcvz"))}
 cuerpo();const c=m.querySelector(".vcl");c.scrollTop=1e6;if(ta&&c.hidden&&!q.volver&&!q.sinfoco)ta.focus({preventScroll:true})};
const falla=e=>{const x=String((e&&e.message)||e||"");msgErr(!navigator.onLine||/fetch|network|load failed/i.test(x)?tx("red"):/pc_com_many|pc_voz_many/.test(x)?tx("many"):/pc_com_gone/.test(x)?tx("del"):pcErr(e))};
window.comManda=async voz=>{const s=song(),q=V.cm;if(!s||!q||q.env)return false;const txt=(q.txt||"").trim();if(!txt&&!voz)return false;q.env=1;const b=document.querySelector(".vcg");if(b)b.disabled=true;
 try{const r=q.id&&de(s).rows.some(x=>x.id===q.id)?q.id:null,a={p_id:s.id,p_hoja:q.hoja,p_linea:Math.max(0,q.i),p_verso:(q.verso||"·").slice(0,300),p_texto:txt,p_padre:r};if(voz)Object.assign(a,{p_voz:voz.datos,p_seg:voz.seg,p_onda:voz.onda});
  const id=await pcRpc("pc_comentar",a);q.txt="";if(!r)q.id=id;const t=document.querySelector(".vce textarea");if(t&&V.cm===q){t.value="";t.oninput()}await tras(s);const c=document.querySelector(".vcl");if(c)c.scrollTop=1e6;return true}
 catch(e){falla(e);return false}finally{q.env=0;const t=document.querySelector(".vce textarea");if(t&&t.oninput)t.oninput()}};
async function tras(s){const c=de(s);if(c.p)await c.p;await carga(s,c.at);PC.mira()}
Object.assign(A,{
 comver:(id,v)=>{const sh=sheet(),i=+v;V.cm={hoja:sh.id,i,verso:sh.text.split("\n")[i].trim()};V.modal="com";modal()},
 comlist:()=>{V.cm={list:1};V.modal="com";modal()},
 comir:(id,v)=>{const s=song(),h=hilos(s).find(x=>x.r.id===v);if(!h)return;V.cm={hoja:h.r.hoja,i:h.i,id:v,verso:h.r.verso,volver:1};modal()},
 comenv:()=>comManda(),
 comok:async(id,v)=>{const s=song(),q=V.cm;if(!q||q.env)return;q.env=1;try{for(const h of grupo(s))await pcRpc("pc_com_resolver",{p_com:h.r.id,p_si:!!v});await tras(s);if(v){if(q.volver)A.comlist();else{V.modal=false;modal()}}}catch(e){falla(e)}finally{q.env=0}},
 comdel:async(id,v)=>{const s=song(),q=V.cm;if(q.del!==v){q.del=v;cuerpo();setTimeout(()=>{if(q.del===v&&V.cm===q){q.del=null;cuerpo()}},4000);return}q.del=null;try{await pcRpc("pc_com_borrar",{p_com:v});await tras(s);if(!grupo(s).length&&V.cm===q){if(q.volver)A.comlist();else{V.modal=false;modal()}}}catch(e){falla(e)}}
});
window.comPinta=()=>{if(V.modal==="com")modal()};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
if(typeof document==="undefined"||typeof PC==="undefined")return;
const X={
 pro:["Proponer otra versión","Suggest another version","提议另一个版本","اقترح نسخة أخرى","Usulkan versi lain","Proposer une autre version","Proponi un’altra versione"],
 pq:["{q} propone","{q} suggests","{q} 提议","{q} يقترح","{q} mengusulkan","{q} propose","{q} propone"],
 pt:["Propones","You suggest","你提议","تقترح","Kamu mengusulkan","Tu proposes","Proponi tu"],
 vq:["{q} pregunta al grupo","{q} asks the group","{q} 征求大家意见","{q} يسأل المجموعة","{q} bertanya ke grup","{q} demande au groupe","{q} chiede al gruppo"],
 vt:["Preguntas al grupo","You’re asking the group","你在征求大家意见","تسأل المجموعة","Kamu bertanya ke grup","Tu demandes au groupe","Chiedi al gruppo"],
 aho:["Ahora","Now","现在","الآن","Sekarang","Actuel","Adesso"],otr:["Otra versión","Another version","另一版本","نسخة أخرى","Versi lain","Autre version","Altra versione"],
 ok:["Aceptar","Accept","接受","قبول","Terima","Accepter","Accetta"],no:["Dejar como está","Keep as is","保持原样","إبقاء كما هو","Biarkan","Laisser tel quel","Lascia com’è"],
 ret:["Retirar","Withdraw","撤回","سحب","Tarik","Retirer","Ritira"],
 dq:["Decide {q}","{q} decides","由 {q} 决定","القرار لـ {q}","{q} yang memutuskan","{q} décide","Decide {q}"],
 dt:["Te toca decidir","It’s up to you","由你决定","القرار لك","Kamu yang memutuskan","À toi de décider","Tocca a te decidere"],
 gr:["Vota el grupo","The group votes","大家投票","المجموعة تصوّت","Grup memilih","Le groupe vote","Vota il gruppo"],
 nd:["Si acepta, el verso cambia y sigue a nombre de {q}.","If accepted, the line changes and stays credited to {q}.","若接受，这一行会更改，署名仍为 {q}。","إذا قُبلت يتغيّر السطر ويبقى باسم {q}.","Jika diterima, baris berubah dan tetap atas nama {q}.","Si c’est accepté, le vers change et reste au nom de {q}.","Se accetta, il verso cambia e resta a nome di {q}."],
 ng:["Cambia si lo elige más de la mitad del grupo. Si hay empate, se queda como está.","It changes if more than half the group picks it. A tie leaves it as is.","超过半数选择才会更改，平票则保持原样。","يتغيّر إذا اختاره أكثر من نصف المجموعة، وعند التعادل يبقى كما هو.","Berubah jika dipilih lebih dari separuh grup. Jika seri, tetap seperti semula.","Il change si plus de la moitié du groupe le choisit. En cas d’égalité, il reste tel quel.","Cambia se lo sceglie più di metà del gruppo. In caso di parità resta com’è."],
 fv:["Han votado {n} de {t}","{n} of {t} have voted","{n}/{t} 人已投票","صوّت {n} من {t}","{n} dari {t} sudah memilih","{n} sur {t} ont voté","Hanno votato {n} su {t}"],
 env:["Proponer","Suggest","提议","اقترح","Usulkan","Proposer","Proponi"],vot:["Pedir votos","Ask for votes","发起投票","اطلب التصويت","Minta suara","Demander un vote","Chiedi voti"],
 cam:["El verso ha cambiado desde entonces. Decía: «{q}»","The line has changed since. It said: “{q}”","这一行后来改过。原句：「{q}」","تغيّر السطر منذ ذلك الحين. كان: «{q}»","Baris ini sudah berubah. Dulu: “{q}”","Le vers a changé depuis. Il disait : « {q} »","Il verso è cambiato da allora. Diceva: «{q}»"],
 camE:["El verso ha cambiado mientras tanto. Míralo otra vez.","The line changed in the meantime. Take another look.","这一行刚刚改过，请再看一次。","تغيّر السطر في هذه الأثناء. راجعه مجددًا.","Baris ini berubah barusan. Lihat lagi.","Le vers a changé entre-temps. Regarde-le à nouveau.","Nel frattempo il verso è cambiato. Guardalo di nuovo."],
 hec:["Verso cambiado","Line changed","已更改","تغيّر السطر","Baris diubah","Vers changé","Verso cambiato"],enl:["Propuesta enviada","Suggestion sent","提议已发送","أُرسل الاقتراح","Usulan terkirim","Proposition envoyée","Proposta inviata"],
 ig:["Cambia algo para proponerlo.","Change something first.","请先做些修改。","غيّر شيئًا أولًا.","Ubah sesuatu dulu.","Change quelque chose d’abord.","Cambia qualcosa per proporlo."],
 mal:["Escribe una sola línea, distinta de la actual.","Write a single line, different from the current one.","请写一行，且与原句不同。","اكتب سطرًا واحدًا مختلفًا عن الحالي.","Tulis satu baris yang berbeda dari sekarang.","Écris une seule ligne, différente de l’actuelle.","Scrivi una sola riga, diversa da quella attuale."],
 muc:["Hay demasiadas cosas abiertas en esta canción. Cierra alguna primero.","Too many open items in this song. Close some first.","这首歌未处理的事项太多，请先处理一些。","هناك أمور مفتوحة كثيرة في هذه الأغنية. أغلق بعضها أولًا.","Terlalu banyak yang terbuka di lagu ini. Selesaikan dulu sebagian.","Trop de choses ouvertes dans cette chanson. Règles-en d’abord.","Ci sono troppe cose aperte in questa canzone. Chiudine prima qualcuna."],
 ya:["Ya no está: se ha decidido o se ha retirado.","It’s gone: already decided or withdrawn.","已不存在：已决定或撤回。","لم يعد موجودًا: حُسم أو سُحب.","Sudah tidak ada: diputuskan atau ditarik.","Ce n’est plus là : décidé ou retiré.","Non c’è più: è stato deciso o ritirato."],
 pend:["Versos por decidir","Lines to decide","待决定的诗句","أسطر بانتظار القرار","Baris menunggu keputusan","Vers à décider","Versi da decidere"],
 enc:["Encargos","Tasks","分工","المهام","Tugas","À faire","Incarichi"],
 enN:["Qué falta y a quién le toca.","What’s missing and who’s on it.","还缺什么，由谁来写。","ما ينقص ومن يتولاه.","Apa yang kurang dan siapa yang mengerjakan.","Ce qui manque et qui s’en charge.","Cosa manca e a chi tocca."],
 enP:["Segunda estrofa","Second verse","第二段主歌","المقطع الثاني","Bait kedua","Deuxième couplet","Seconda strofa"],
 enB:["Encargar","Assign","分配","إسناد","Tugaskan","Confier","Affida"],
 enQ:["Para quién","For whom","给谁","لمن","Untuk siapa","Pour qui","Per chi"],
 enH:["Hecho","Done","已完成","تم","Selesai","Fait","Fatto"],enD:["Marcar como hecho: {q}","Mark as done: {q}","标记为完成：{q}","وضع علامة «تم»: {q}","Tandai selesai: {q}","Marquer comme fait : {q}","Segna come fatto: {q}"],
 enX:["Quitar encargo","Remove task","移除","إزالة المهمة","Hapus tugas","Retirer","Togli incarico"],
 le:["Le toca: {q}","On it: {q}","负责：{q}","عليه: {q}","Bagiannya: {q}","S’en charge : {q}","Tocca a: {q}"],te:["Te toca: {q}","You’re on: {q}","由你负责：{q}","عليك: {q}","Bagianmu: {q}","À toi : {q}","Tocca a te: {q}"],
 vis:["Desde tu última visita","Since your last visit","自上次访问以来","منذ زيارتك الأخيرة","Sejak kunjungan terakhirmu","Depuis ta dernière visite","Dalla tua ultima visita"],
 v1:["1 verso","1 line","1 行","سطر واحد","1 baris","1 vers","1 verso"],vn:["{n} versos","{n} lines","{n} 行","الأسطر: {n}","{n} baris","{n} vers","{n} versi"],
 c1:["1 comentario","1 comment","1 条评论","تعليق واحد","1 komentar","1 commentaire","1 commento"],cn:["{n} comentarios","{n} comments","{n} 条评论","التعليقات: {n}","{n} komentar","{n} commentaires","{n} commenti"],
 d1:["1 verso por decidir","1 line to decide","1 行待决定","سطر بانتظار قرارك","1 baris menunggumu","1 vers à décider","1 verso da decidere"],dn:["{n} versos por decidir","{n} lines to decide","{n} 行待决定","بانتظار قرارك: {n}","{n} baris menunggumu","{n} vers à décider","{n} versi da decidere"],
 e1:["1 encargo para ti","1 task for you","1 项给你的任务","مهمة لك","1 tugas untukmu","1 chose à faire","1 incarico per te"],en:["{n} encargos para ti","{n} tasks for you","{n} 项给你的任务","مهام لك: {n}","{n} tugas untukmu","{n} choses à faire","{n} incarichi per te"],
 qu:["Ya no están","No longer there","已删除","لم تعد موجودة","Sudah tidak ada","Ne sont plus là","Non ci sono più"],q1:["1 verso quitado","1 line removed","删除了 1 行","حُذف سطر","1 baris dihapus","1 vers retiré","1 verso tolto"],qn:["{n} versos quitados","{n} lines removed","删除了 {n} 行","أسطر محذوفة: {n}","{n} baris dihapus","{n} vers retirés","{n} versi tolti"],
 ent:["{q} está en la canción","{q} is in the song","{q} 加入了歌曲","{q} في الأغنية","{q} masuk ke lagu","{q} est dans la chanson","{q} è nella canzone"],sal:["{q} ya no está en la canción","{q} is no longer in the song","{q} 已离开歌曲","{q} لم يعد في الأغنية","{q} sudah tidak di lagu ini","{q} n’est plus dans la chanson","{q} non è più nella canzone"],
 pis:["Hay pista nueva","There’s a new track","有新的音轨","يوجد مقطع جديد","Ada trek baru","Il y a une nouvelle piste","C’è una nuova pista"],
 mas:["y {n} más","and {n} more","还有 {n} 行","و{n} أخرى","dan {n} lagi","et {n} de plus","e altri {n}"],cer:["Cerrar","Close","关闭","إغلاق","Tutup","Fermer","Chiudi"],
 pdf:["Guardar en PDF","Save as PDF","保存为 PDF","حفظ PDF","Simpan PDF","Enregistrer en PDF","Salva in PDF"],
 hT:["Hoja de reparto","Split sheet","分成表","ورقة التوزيع","Lembar pembagian","Feuille de répartition","Foglio di ripartizione"],
 hA:["Acordado el {f}","Agreed on {f}","商定于 {f}","اتُّفق عليه في {f}","Disepakati {f}","Accord du {f}","Concordato il {f}"],
 hAr:["Artista","Artist","艺人","الفنان","Artis","Artiste","Artista"],hAc:["Aceptado","Accepted","接受日期","القبول","Diterima","Accepté","Accettato"],hF:["Firma","Signature","签名","التوقيع","Tanda tangan","Signature","Firma"],hP:["Parte","Share","份额","الحصة","Bagian","Part","Quota"],
 hTo:["Total","Total","合计","المجموع","Total","Total","Totale"],hPr:["Producción: {q}","Producer: {q}","制作人：{q}","الإنتاج: {q}","Produser: {q}","Production : {q}","Produzione: {q}"],
 hN:["Recoge lo que cada artista aceptó dentro de Lyricist. No sustituye a un contrato firmado.","It records what each artist accepted inside Lyricist. It does not replace a signed contract.","记录每位艺人在 Lyricist 内接受的内容，不能替代已签署的合同。","توثّق ما قبله كل فنان داخل Lyricist، ولا تحل محل عقد موقّع.","Mencatat yang diterima setiap artis di dalam Lyricist. Tidak menggantikan kontrak yang ditandatangani.","Elle reprend ce que chaque artiste a accepté dans Lyricist. Elle ne remplace pas un contrat signé.","Riporta ciò che ogni artista ha accettato dentro Lyricist. Non sostituisce un contratto firmato."],
 hG:["Generada el {f}","Created on {f}","生成于 {f}","أُنشئت في {f}","Dibuat {f}","Créée le {f}","Generato il {f}"]};
const tx=(k,o)=>{let s=X[k][L]||X[k][0];for(const q in o||{})s=s.split("{"+q+"}").join(o[q]);return s};
const plu=(k,n)=>n===1?tx(k+"1"):tx(k+"n",{n});
Object.assign(PCT,{
 k_idea:["propone otra versión de un verso tuyo","suggests another version of your line","对你的一行提出了另一版本","يقترح نسخة أخرى من سطر لك","mengusulkan versi lain untuk barismu","propose une autre version de ton vers","propone un’altra versione di un tuo verso"],
 k_idea_ok:["ha aceptado tu versión del verso","accepted your version of the line","接受了你的版本","قبل نسختك من السطر","menerima versi barismu","a accepté ta version du vers","ha accettato la tua versione del verso"],
 k_idea_no:["prefiere dejar el verso como está","prefers to keep the line as is","希望保持原句","يفضّل إبقاء السطر كما هو","memilih membiarkan baris itu","préfère laisser le vers tel quel","preferisce lasciare il verso com’è"],
 k_voto:["pide tu voto para un verso","asks for your vote on a line","请你为一行投票","يطلب صوتك على سطر","meminta suaramu untuk sebuah baris","demande ton vote sur un vers","chiede il tuo voto per un verso"],
 k_voto_si:["ha dado el último voto: el verso cambia","cast the last vote: the line changes","投出最后一票：这一行已更改","أدلى بالصوت الأخير: تغيّر السطر","memberi suara terakhir: baris berubah","a donné le dernier vote : le vers change","ha dato l’ultimo voto: il verso cambia"],
 k_voto_no:["ha dado el último voto: el verso se queda como está","cast the last vote: the line stays as is","投出最后一票：保持原句","أدلى بالصوت الأخير: يبقى السطر كما هو","memberi suara terakhir: baris tetap","a donné le dernier vote : le vers reste tel quel","ha dato l’ultimo voto: il verso resta com’è"],
 k_task:["te ha hecho un encargo en vuestra canción","gave you a task in your song","在你们的歌曲中给你分配了任务","أسند إليك مهمة في أغنيتكم","memberimu tugas di lagu kalian","t’a confié quelque chose dans votre chanson","ti ha dato un incarico nella vostra canzone"],
 k_task_ok:["ha terminado lo que le encargaste","finished what you asked for","完成了你分配的任务","أنهى ما أسندته إليه","menyelesaikan tugas darimu","a terminé ce que tu lui avais confié","ha finito quello che gli avevi affidato"]});

const D={},de=s=>D[s.id]||(D[s.id]={at:undefined,I:[],E:[],p:null});
const vivo=s=>s._pc.status==="active",grupoA=s=>(s._pc.gente||[]).filter(m=>m.estado==="active"&&m.uid),grupoE=s=>grupoA(s).filter(m=>pcPm(m)==="escribe");
const nom=p=>p&&(p.name||(p.handle?"@"+p.handle:""))||pct("ctaX"),por=(s,l)=>(s._pc.gente||[]).find(m=>m.letra===l)||{p:{}},deU=(s,u)=>(s._pc.gente||[]).find(m=>u&&m.uid===u)||{p:{}};
const cara=(s,m,c)=>{const yo=m.uid===UID,p=yo?Object.assign({},m.p,S.artist||{}):m.p||{},f=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo||"")?p.photo:"";return`<i class="vcc${yo?" yo":""}${c?" "+c:""}"${yo?"":` style="--q:${pcColor(s,m.letra)}"`}>${avIn(f,p.name||p.handle||"",ic("user"))}</i>`};
async function carga(s,at){const c=de(s);if(c.p)return c.p;
 return c.p=(async()=>{try{const q=pcCli(),[a,b]=await Promise.all([q.from("private_collab_ideas").select("id,autor,hoja,linea,verso,texto,firma,voto,created_at").eq("collab_id",s.id).order("created_at",{ascending:true}).limit(200),
   q.from("private_collab_encargos").select("id,de,para,texto,hecho_at,created_at").eq("collab_id",s.id).order("created_at",{ascending:true}).limit(200)]);
  if(a.error||b.error)throw a.error||b.error;const I=a.data||[],ids=I.filter(x=>x.voto).map(x=>x.id),v=ids.length?await q.from("private_collab_votos").select("idea_id,user_id,si").in("idea_id",ids):{data:[]};if(v.error)throw v.error;
  I.forEach(x=>x.v=(v.data||[]).filter(y=>y.idea_id===x.id));c.I=I;c.E=b.data||[];c.at=at||null;repinta(s)}catch(e){if(c.at===undefined)c.at=null}finally{c.p=null}})()}
{const m0=window.comMira;window.comMira=(s,at)=>{const c=de(s),r=m0&&m0(s,at);return(at||null)!==(c.at===undefined?NaN:c.at)?Promise.all([r,carga(s,at)]):r}}
const ideas=s=>de(s).I.map(r=>{const sh=s.sheets.find(h=>h.id===r.hoja);if(!sh)return null;const T=sh.text.split("\n"),i=comenta.sitio(T,r.verso,r.linea);return{r,sh,i,x:i<0||T[i].trim()!==r.verso}}).filter(Boolean);
const decide=(s,r)=>{const m=por(s,r.firma);return m.estado==="active"&&m.uid&&pcPm(m)==="escribe"?m:(s._pc.gente||[]).find(q=>q.uid===s._pc.owner_id)||m};
const meToca=(s,k)=>vivo(s)&&!k.x&&(k.r.voto?pcEsc(s)&&!k.r.v.some(v=>v.user_id===UID):decide(s,k.r).uid===UID);
const enc=s=>de(s).E,abiertos=s=>enc(s).filter(e=>!e.hecho_at);
function repinta(s){if(song()!==s)return;try{comUI()}catch(e){}if(V.modal==="com"&&window.comCuerpo)comCuerpo();if(V.modal==="enc")pintaEnc();const n=document.querySelector(".encbtn i");if(n)n.textContent=abiertos(s).length||"";const g=document.querySelector(".pcg");if(g&&!V.modal)pcGPinta(s);comCuenta(s)}
async function alDia(s){for(let i=0;i<4&&pcSucia(s);i++)await PC.flush(s);if(pcSucia(s))throw new Error(navigator.onLine?"":"fetch")}
async function trae(s){try{const x=await PC._trae(s.id);if(x&&!PC._fl[s.id]){pcRebase(s,x);if(pcSucia(s))PC.saveSoon(s)}}catch(e){}const c=de(s);if(c.p)await c.p;await carga(s,c.at)}
const falla=e=>{const m=String((e&&e.message)||e||"");msgErr(!navigator.onLine||/fetch|network|load failed/i.test(m)?pct("offl"):/pc_idea_cambio/.test(m)?tx("camE"):/pc_idea_mal/.test(m)?tx("mal"):/pc_idea_many/.test(m)?tx("muc"):/pc_(idea|enc)_no|pc_idea_ajena/.test(m)?tx("ya"):pcErr(e))};
let ocu=0;const hace=async f=>{const s=song();if(ocu||!s||!s._pc)return false;ocu=1;const b=[...document.querySelectorAll("#modal .idb button")];b.forEach(x=>x.disabled=true);try{return await f(s)}catch(e){falla(e);await trae(s);return false}finally{ocu=0;b.forEach(x=>{if(x.isConnected)x.disabled=false})}};

const pal=t=>t.match(/\p{Script=Han}|[^\s\p{Script=Han}]+|\s+/gu)||[];
function marca(a,b){const A=pal(a),B=pal(b),n=A.length,m=B.length;if(n*m>4e4)return esc(b);const T=Array.from({length:n+1},()=>new Uint16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=A[i]===B[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 let i=0,j=0,o="";const P=[];while(j<m){if(i<n&&A[i]===B[j]){P.push([B[j],0]);i++;j++}else if(i<n&&T[i+1][j]>T[i][j+1])i++;else{P.push([B[j],1]);j++}}
 P.forEach((x,k)=>{if(!x[0].trim())x[1]=(P[k-1]||[])[1]&&(P[k+1]||[])[1]?1:0});P.forEach(([w,q],k)=>{if(q&&!(P[k-1]||[])[1])o+="<mark>";o+=esc(w);if(q&&!(P[k+1]||[])[1])o+="</mark>"});return o}
window.ideaF=(s,sh,F)=>ideas(s).forEach(k=>{if(k.sh!==sh||k.i<0||!vivo(s))return;const f=F.get(k.i)||{n:0};f.n++;f.nue=f.nue||meToca(s,k);F.set(k.i,f)});
const delVerso=(s,q)=>ideas(s).filter(k=>q.idea&&k.r.id===q.idea||(k.r.hoja===q.hoja&&k.i>=0&&k.i===q.i));
window.ideaN=s=>vivo(s)?ideas(s).length:0;
const ficha=(s,k)=>{const r=k.r,yo=r.autor===UID,a=deU(s,r.autor),q=esc(nom(a.p)),d=decide(s,r),mia=!r.voto&&d.uid===UID,own=pcIsOwner(s),G=grupoE(s),cab=`<p class="idq">${cara(s,a)}<span>${r.voto?yo?esc(tx("vt")):tx("vq",{q}):yo?esc(tx("pt")):tx("pq",{q})}</span>${(yo||own&&!mia)&&vivo(s)?`<button class="idre" data-a="idquita" data-v="${r.id}">${esc(tx("ret"))}</button>`:""}</p>`;
 if(k.x)return`<div class="idc">${cab}<p class="idt" dir="auto">${esc(r.texto)}</p><p class="idn">${esc(tx("cam",{q:r.verso}))}</p>${mia&&!yo&&vivo(s)?`<div class="row idb"><button class="pill" data-a="idno" data-v="${r.id}">${esc(tx("no"))}</button></div>`:""}</div>`;
 if(r.voto){const mio=r.v.find(v=>v.user_id===UID),op=(si,l,h)=>{const W=r.v.filter(v=>v.si===si);return`<button class="idv" role="radio" aria-checked="${!!mio&&mio.si===si}" data-a="idvota" data-id="${r.id}" data-v="${si?1:""}"${vivo(s)&&pcEsc(s)?"":" disabled"}><i class="idr"></i><span class="sm1"><small>${esc(tx(l))}</small><b dir="auto">${h}</b></span><span class="idw">${W.slice(0,5).map(v=>cara(s,deU(s,v.user_id))).join("")}${W.length>5?`<em>${W.length}</em>`:""}</span></button>`};
  return`<div class="idc">${cab}<div class="idb" role="radiogroup">${op(false,"aho",esc(r.verso))}${op(true,"otr",marca(r.verso,r.texto))}</div><p class="idn">${esc(tx("fv",{n:r.v.length,t:G.length}))}. ${esc(tx("ng"))}</p></div>`}
 return`<div class="idc">${cab}<p class="idt" dir="auto">${marca(r.verso,r.texto)}</p>${vivo(s)?mia?`<div class="row idb"><button class="pill pri2" data-a="idsi" data-v="${r.id}">${ic("check")}${esc(tx("ok"))}</button><button class="pill" data-a="idno" data-v="${r.id}">${esc(tx("no"))}</button></div>`:`<p class="idn">${esc(tx("dq",{q:nom(d.p)}))}</p>`:""}</div>`};
window.ideaH=(s,q)=>delVerso(s,q).map(k=>ficha(s,k)).join("");
window.ideaBot=s=>{const q=V.cm,sh=s.sheets.find(h=>h.id===q.hoja);return vivo(s)&&pcEsc(s)&&grupoE(s).length>1&&sh&&!sh.oc&&sh.type!=="score"&&q.i>=0?`<button class="pill idpb" data-a="idpro">${ic("otraver")}${esc(tx("pro"))}</button>`:""};
window.ideaLista=s=>{const K=vivo(s)?ideas(s).sort((a,b)=>meToca(s,b)-meToca(s,a)):[];return K.length?`<p class="dcap">${esc(tx("pend"))}</p>${K.map(k=>{const a=deU(s,k.r.autor),d=decide(s,k.r);return`<button class="vcr" data-a="idir" data-v="${k.r.id}">${cara(s,a)}<span class="sm1"><b dir="auto">${esc(k.r.texto)}</b><small>${esc(k.r.voto?tx("fv",{n:k.r.v.length,t:grupoE(s).length}):d.uid===UID?tx("dt"):tx("dq",{q:nom(d.p)}))}</small></span>${meToca(s,k)?'<em class="vcnu"></em>':""}</button>`}).join("")}`:""};
const firma=(s,h,i)=>{const a=(pcUna(s,h).au||"")[i];return a&&a!=="-"?a:pcDe(s,h)};
window.ideaProp=m=>{const s=song(),q=V.cm,sh=s&&s.sheets.find(h=>h.id===q.hoja);if(!sh){V.modal=false;modal();return}const v=(sh.text.split("\n")[q.i]||"").trim(),f=firma(s,sh,q.i),d=decide(s,{firma:f}),mio=d.uid===UID,dn=esc(nom(d.p));if(mio)q.voto=1;
 const nota=()=>q.voto?tx("ng"):tx("nd",{q:nom(por(s,f).p)});
 m.innerHTML=`<div class="sheet vcs idps"><div class="vch"><button class="ib" data-a="idatras" aria-label="${t("back")}">${ic("back","flip")}</button><b>${esc(tx("otr"))}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div><p class="idh"><small>${esc(tx("aho"))}</small><span dir="auto">${esc(v)}</span></p><div class="vce"><textarea rows="1" maxlength="300" dir="auto" enterkeyhint="done" aria-label="${esc(tx("otr"))}">${esc(q.ptx==null?v:q.ptx)}</textarea></div>${mio?"":`<div class="stseg idsg" role="radiogroup"><button role="radio" aria-checked="${!q.voto}" class="${q.voto?"":"on"}" data-a="idmodo" data-v=""><span>${tx("dq",{q:dn})}</span></button><button role="radio" aria-checked="${!!q.voto}" class="${q.voto?"on":""}" data-a="idmodo" data-v="1"><span>${esc(tx("gr"))}</span></button></div>`}<p class="idn idno">${esc(nota())}</p><div class="row idb idfi"><button class="pill pri2" data-a="idenv">${esc(tx(q.voto?"vot":"env"))}</button></div></div>`;
 const ta=m.querySelector("textarea"),b=m.querySelector('[data-a="idenv"]'),g=()=>{if(/[\n\r]/.test(ta.value))ta.value=ta.value.replace(/[\n\r]+/g," ");q.ptx=ta.value;ta.style.height="auto";ta.style.height=Math.min(132,ta.scrollHeight)+"px";b.disabled=!ta.value.trim()||ta.value.trim()===v};
 ta.oninput=g;ta.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();ta.blur()}};g();q._n=()=>{m.querySelectorAll(".idsg button").forEach(x=>{const o=!!x.dataset.v===!!q.voto;x.classList.toggle("on",o);x.setAttribute("aria-checked",o)});m.querySelector(".idno").textContent=nota();b.textContent=tx(q.voto?"vot":"env")}};
const sigue=s=>{const q=V.cm;if(V.modal!=="com"||!q)return;if(delVerso(s,q).length||(window.comHay&&comHay(s)))modal();else if(q.volver)A.comlist();else{V.modal=false;modal()}};
const resuelve=(v,si)=>hace(async s=>{if(si)await alDia(s);await pcRpc("pc_idea_decidir",{p_idea:v,p_si:si});await trae(s);if(si)msgOk(tx("hec"));sigue(s)});
Object.assign(A,{
 idpro:()=>{V.cm.prop=1;modal()},idatras:()=>{V.cm.prop=0;modal()},idmodo:(id,v)=>{const q=V.cm;q.voto=!!v;if(q._n)q._n()},
 idenv:()=>hace(async s=>{const q=V.cm,sh=s.sheets.find(h=>h.id===q.hoja),v=(sh.text.split("\n")[q.i]||"").trim(),n=(q.ptx||"").trim();if(!n||n===v){msgErr(tx("ig"));return}await alDia(s);
  await pcRpc("pc_proponer",{p_id:s.id,p_hoja:q.hoja,p_linea:q.i,p_verso:v,p_texto:n,p_voto:!!q.voto});q.prop=0;q.ptx=null;await trae(s);msgOk(tx("enl"));if(V.cm===q&&V.modal==="com")modal()}),
 idsi:(id,v)=>resuelve(v,true),idno:(id,v)=>resuelve(v,false),
 idquita:(id,v)=>hace(async s=>{await pcRpc("pc_idea_quitar",{p_idea:v});await trae(s);sigue(s)}),
 idvota:(id,v)=>hace(async s=>{const si=!!v;const r=de(s).I.find(x=>x.id===id),mio=r&&r.v.find(x=>x.user_id===UID);if(mio&&mio.si===si)return;await alDia(s);const z=await pcRpc("pc_idea_votar",{p_idea:id,p_si:si});await trae(s);if(z==="si")msgOk(tx("hec"));sigue(s)}),
 idir:(id,v)=>{const s=song(),k=ideas(s).find(x=>x.r.id===v);if(!k)return;V.cm={hoja:k.r.hoja,i:k.i,idea:v,verso:k.i>=0?k.sh.text.split("\n")[k.i].trim():k.r.verso,volver:1};V.modal="com";modal()}
});

window.encBoton=s=>`<button class="pill encbtn" data-a="enclist">${ic("tick")}${esc(tx("enc"))}<i>${abiertos(s).length||""}</i></button>`;
window.encDe=(s,m)=>{const a=vivo(s)?abiertos(s).filter(e=>e.para===m.letra):[];return a.length?tx(m.uid===UID?"te":"le",{q:a[0].texto+(a.length>1?" +"+(a.length-1):"")}):""};
const EQ={};
const sug=s=>{const u=new Set(enc(s).filter(e=>!e.hecho_at).map(e=>e.texto.toLowerCase())),o=[];s.sheets.forEach(h=>h.text.split("\n").forEach(l=>{if(isTag(l))o.push(l.trim().slice(1,-1).trim())}));o.push(tx("enP"));return[...new Map(o.filter(x=>x&&x.length<40&&!u.has(x.toLowerCase())).map(x=>[x.toLowerCase(),x])).values()].slice(0,6)};
const filaE=(s,e)=>{const m=por(s,e.para),pu=vivo(s)&&(m.uid===UID||e.de===UID),bo=vivo(s)&&(e.de===UID||pcIsOwner(s));return`<div class="enr${e.hecho_at?" ok":""}">${cara(s,m)}<span class="sm1"><b dir="auto">${esc(e.texto)}</b><small dir="auto">${esc(m.uid===UID?comTx("tu"):nom(m.p))}</small></span>${bo?`<button class="enx" data-a="encquita" data-v="${e.id}" aria-label="${esc(tx("enX"))}">${ic("x")}</button>`:""}${pu||e.hecho_at?`<button class="enk" role="checkbox" aria-checked="${!!e.hecho_at}" aria-label="${esc(tx("enD",{q:e.texto}))}" data-a="enchecho" data-v="${e.id}"${pu?"":" disabled"}>${ic("check")}</button>`:""}</div>`};
const listaE=s=>{const a=abiertos(s),h=enc(s).filter(e=>e.hecho_at).reverse().slice(0,20);return a.map(e=>filaE(s,e)).join("")+(h.length?`<p class="dcap">${esc(tx("enH"))}</p>${h.map(e=>filaE(s,e)).join("")}`:"")};
function pintaEnc(){const s=song(),l=document.querySelector(".enl");if(!s||!l)return;l.innerHTML=listaE(s);l.hidden=!l.innerHTML}
window.encHoja=m=>{const s=song();if(!s||!s._pc){V.modal=false;return}const G=grupoA(s).filter(m=>m.per!=="lee"),q=EQ[s.id]||(EQ[s.id]={});if(!G.some(g=>g.letra===q.p))q.p=(G.find(g=>g.uid!==UID)||G[0]||{}).letra;
 m.innerHTML=`<div class="sheet vcs ens"><div class="vch"><b>${esc(tx("enc"))}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div><p class="idn enn">${esc(tx("enN"))}</p><div class="vcl enl" hidden></div>${vivo(s)&&pcEsc(s)?`<div class="enw" role="radiogroup" aria-label="${esc(tx("enQ"))}">${G.map(g=>`<button role="radio" aria-checked="${g.letra===q.p}" data-a="encpara" data-v="${g.letra}">${cara(s,g)}<small dir="auto">${esc(g.uid===UID?comTx("tu"):nom(g.p))}</small></button>`).join("")}</div><div class="ench">${sug(s).map(x=>`<button data-a="encsug" data-v="${esc(x)}" dir="auto">${esc(x)}</button>`).join("")}</div><div class="vce idb"><textarea rows="1" maxlength="120" dir="auto" enterkeyhint="send" placeholder="${esc(tx("enP"))}" aria-label="${esc(tx("enc"))}">${esc(q.t||"")}</textarea><button class="vcg" data-a="encenv" aria-label="${esc(tx("enB"))}">${ic("send")}</button></div>`:""}</div>`;
 const ta=m.querySelector("textarea");if(ta){const g=()=>{q.t=ta.value;ta.style.height="auto";ta.style.height=Math.min(88,ta.scrollHeight)+"px";m.querySelector(".vcg").disabled=!ta.value.trim()};ta.oninput=g;ta.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();A.encenv()}};g()}
 pintaEnc()};
Object.assign(A,{
 enclist:()=>{V.modal="enc";modal();const s=song();if(s&&de(s).at===undefined)carga(s)},
 encpara:(id,v)=>{const s=song();EQ[s.id].p=v;document.querySelectorAll(".enw button").forEach(b=>b.setAttribute("aria-checked",b.dataset.v===v))},
 encsug:(id,v)=>{const ta=document.querySelector(".ens textarea");if(ta){ta.value=v;ta.oninput()}},
 encenv:()=>hace(async s=>{const q=EQ[s.id],t=(q.t||"").trim();if(!t)return;await pcRpc("pc_encargar",{p_id:s.id,p_para:q.p,p_texto:t});q.t="";const ta=document.querySelector(".ens textarea");if(ta){ta.value="";ta.oninput()}await trae(s)}),
 enchecho:(id,v)=>hace(async s=>{const e=enc(s).find(x=>x.id===v);if(!e)return;await pcRpc("pc_encargo_hecho",{p_enc:v,p_si:!e.hecho_at});await trae(s)}),
 encquita:(id,v)=>hace(async s=>{await pcRpc("pc_encargo_quitar",{p_enc:v});await trae(s)})
});

const VK="lyricist-pc-vis",VS={},PAUSA=5*6e4;
const todo=()=>{try{return JSON.parse(localStorage.getItem(VK)||"{}")}catch(e){return{}}};
const pon=(id,x)=>{try{const a=todo();if(x)a[id]=x;else delete a[id];const k=Object.keys(a);if(k.length>30)k.sort((p,q)=>a[p].t-a[q].t).slice(0,k.length-30).forEach(z=>delete a[z]);localStorage.setItem(VK,JSON.stringify(a))}catch(e){}};
const guarda=id=>{const x=todo()[id];return x&&x.u===UID?x:null};
const letraDe=s=>{const o={};let n=0;((s._b||{}).lyrics||[]).forEach(h=>{if(h.type!=="score"){o[h.id]=h.text||"";n+=o[h.id].length}});return n>6e4?null:o};
const gLet=s=>grupoA(s).map(m=>m.letra).sort().join("");
function fija(s){const h=letraDe(s);if(!h)return;const a=guarda(s.id),n={u:UID,t:Date.now(),h,g:gLet(s),tr:s._pc.track_path||""};if(a){if(a.b)Object.assign(n,{b:a.b,bt:a.bt,bg:a.bg,btr:a.btr,q:a.q});if(n.t-a.t<3e4&&JSON.stringify(a.h)===JSON.stringify(h)&&a.g===n.g&&a.tr===n.tr)return}pon(s.id,n)}
function compara(s,x){
 const B=x.b||x.h,ahora=letraDe(s);if(!ahora)return null;const yo=pcYo(s),oc=new Set((s._pc.ocultas||[]).map(o=>o.id)),antes=new Set(Object.values(B).flatMap(t=>t.split("\n").map(l=>l.trim()))),hoy=new Set(Object.values(ahora).flatMap(t=>t.split("\n").map(l=>l.trim()))),N=[],nuevas=[];
 ((s._b||{}).lyrics||[]).forEach(h=>{if(h.type==="score")return;const L=(h.text||"").split("\n");letra.faltan(h.text||"",B[h.id]||"").forEach(i=>{const v=L[i].trim();if(isTag(v)||antes.has(v))return;nuevas.push(v);const l=(h.au||"")[i];if(l===yo)return;N.push({hoja:h.id,i,v,l:l&&l!=="-"?l:""})})});
 const q=(x.q||[]).slice();Object.keys(x.h).forEach(id=>{if(oc.has(id))return;const L=x.h[id].split("\n");letra.faltan(x.h[id],ahora[id]||"").forEach(i=>{const v=L[i].trim();if(!isTag(v)&&!hoy.has(v)&&!nuevas.some(n=>comenta.parecido(n,v)>.5))q.push(v)})});
 const Q=[...new Set(q)].filter(v=>!hoy.has(v)).slice(0,60),t0=x.bt||x.t,g0=x.bg||x.g||"",gn=gLet(s),yoL=[...gn].filter(l=>!g0.includes(l)&&l!==yo),sa=[...g0].filter(l=>!gn.includes(l));
 const com=(window.comRows?comRows(s):[]).filter(r=>r.autor!==UID&&!r.borrado&&Date.parse(r.created_at)>t0).length,dec=ideas(s).filter(k=>meToca(s,k)&&Date.parse(k.r.created_at)>t0),en=abiertos(s).filter(e=>por(s,e.para).uid===UID&&e.de!==UID&&Date.parse(e.created_at)>t0);
 const tr0=x.btr!=null?x.btr:x.tr||"",tr=s._pc.track_path&&s._pc.track_path!==tr0&&s._pc.track_by!==UID;
 const r={N,Q,com,dec:dec.length,en,yoL,sa,tr:!!tr,t0};r.hay=!!(N.length||Q.length||com||dec.length||en.length||yoL.length||sa.length||tr);return r}
async function llega(s){const v=VS[s.id]||(VS[s.id]={});if(v.p)return;v.p=1;try{
  for(let i=0;i<8;i++){const q=await pcCli().from("private_collabs").select("updated_at,comentarios_at").eq("id",s.id).maybeSingle();if(q.error||!q.data)return;
   if(song()!==s)return;if(q.data.updated_at===s._pc.at&&!PC._fl[s.id]){await comMira(s,q.data.comentarios_at);break}
   await PC.mira();if(q.data.updated_at!==s._pc.at)await new Promise(r=>setTimeout(r,700));if(i===7)return}
  const x=guarda(s.id);v.r=null;if(x){const r=compara(s,x);if(r&&r.hay){v.r=r;if(!x.b)Object.assign(x,{b:x.h,bt:x.t,bg:x.g||"",btr:x.tr||""});x.q=r.Q;pon(s.id,x)}else if(x.b){delete x.b;delete x.bt;delete x.bg;delete x.btr;delete x.q;pon(s.id,x)}}
  v.ok=1;v.t=Date.now();fija(s);tira(s)}catch(e){}finally{v.p=0}}
const partes=r=>{const o=[];if(r.N.length)o.push(plu("v",r.N.length));if(r.Q.length)o.push(plu("q",r.Q.length));if(r.dec)o.push(plu("d",r.dec));if(r.en.length)o.push(plu("e",r.en.length));if(r.com)o.push(plu("c",r.com));r.yoL.forEach(l=>o.push(l));r.sa.forEach(l=>o.push(l));return o};
const linea=(s,r)=>{const o=partes(Object.assign({},r,{yoL:[],sa:[]}));r.yoL.forEach(l=>o.push(tx("ent",{q:nom(por(s,l).p)})));r.sa.forEach(l=>o.push(tx("sal",{q:nom(por(s,l).p)})));if(r.tr)o.push(tx("pis"));return o.join(" · ")};
window.vueltaH=s=>{const v=s&&s._pc&&VS[s.id],r=v&&v.r;if(!r||!vivo(s))return"";const G=[...new Set(r.N.map(n=>n.l).filter(Boolean))].slice(0,3);
 return`<div class="vlv"><button class="vlb" data-a="vlver">${G.length?`<span class="vlc">${G.map(l=>cara(s,por(s,l))).join("")}</span>`:""}<span class="sm1"><b>${esc(tx("vis"))}</b><small dir="auto">${esc(linea(s,r))}</small></span></button><button class="vlx" data-a="vlfuera" aria-label="${esc(tx("cer"))}">${ic("x")}</button></div>`};
function tira(s){if(song()!==s)return;const b=document.querySelector(".bt>.pcbar"),o=document.querySelector(".vlv"),h=vueltaH(s);if(o){if(!h){o.classList.add("sale");setTimeout(()=>o.remove(),260)}else o.outerHTML=h}else if(b&&h)b.insertAdjacentHTML("afterend",h)}
const vista=s=>{const x=guarda(s.id),v=VS[s.id];if(v)v.r=null;if(x){["b","bt","bg","btr","q"].forEach(k=>delete x[k]);pon(s.id,x)}tira(s)};
window.vueltaHoja=m=>{const s=song(),r=V.vl;if(!s||!s._pc||!r){V.modal=false;return}const P=new Map();r.N.forEach(n=>P.set(n.l,[...(P.get(n.l)||[]),n]));
 const d=new Date(r.t0),f=d.toLocaleString(LC[L],d.toDateString()===new Date().toDateString()?{hour:"2-digit",minute:"2-digit"}:{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}),fila=(a,i,x)=>`<button class="vcr vlf"${a}>${i}<span class="sm1"><b dir="auto">${x}</b></span>${ic("next","flip")}</button>`;
 m.innerHTML=`<div class="sheet vcs vls"><div class="vch"><b>${esc(tx("vis"))}<small>${esc(f)}</small></b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div><div class="vcl">${
  [...P].map(([l,N])=>{const g=l?por(s,l):{p:{}};return`<section class="vlg"><p class="idq">${l?cara(s,g):""}<span>${l?esc(nom(g.p))+" · ":""}${esc(plu("v",N.length))}</span></p>${N.slice(0,8).map(n=>`<button class="vll" style="--q:${l?pcColor(s,l):"var(--mut)"}" data-a="vlir" data-id="${esc(n.hoja)}" data-v="${n.i}" dir="auto">${esc(n.v)}</button>`).join("")}${N.length>8?`<p class="idn">${esc(tx("mas",{n:N.length-8}))}</p>`:""}</section>`}).join("")}${
  r.Q.length?`<section class="vlg"><p class="idq"><span>${esc(tx("qu"))}</span></p>${r.Q.slice(0,6).map(v=>`<p class="vlq" dir="auto">${esc(v)}</p>`).join("")}${r.Q.length>6?`<p class="idn">${esc(tx("mas",{n:r.Q.length-6}))}</p>`:""}</section>`:""}${
  r.dec?fila(' data-a="comlist"',ic("coment"),esc(plu("d",r.dec))):""}${r.en.map(e=>fila(' data-a="enclist"',ic("tick"),esc(tx("te",{q:e.texto})))).join("")}${r.com?fila(' data-a="comlist"',ic("coment"),esc(plu("c",r.com))):""}${
  [...r.yoL.map(l=>tx("ent",{q:nom(por(s,l).p)})),...r.sa.map(l=>tx("sal",{q:nom(por(s,l).p)})),...(r.tr?[tx("pis")]:[])].map(x=>`<p class="vlo" dir="auto">${esc(x)}</p>`).join("")}</div></div>`};
function ir(s,id,i,v){const h=s.sheets.find(x=>x.id===id);if(!h)return;const k=s.sheets.indexOf(h);if(V.sheet!==k){V.sheet=k;V.pn="";render()}
 setTimeout(()=>{const ta=$("#ta"),g=$("#com");if(!ta||song()!==s)return;const T=ta.textContent.split("\n");if((T[i]||"").trim()!==v)i=comenta.sitio(T,v,i);if(i<0)return;let o=0;for(let j=0;j<i;j++)o+=T[j].length+1;const R=mkReader(ta).rects(o,o+Math.max(1,T[i].length));if(!R[0])return;
  const sc=ta.parentElement,y=ta.offsetTop+R[0].c;sc.scrollTo({top:Math.max(0,y-90),behavior:RMQ.matches?"auto":"smooth"});const p=document.querySelector(".paper"),r=p&&p.getBoundingClientRect();if(r&&(r.top>innerHeight*.6||r.top<0))p.scrollIntoView({block:"start",behavior:RMQ.matches?"auto":"smooth"});
  if(g){const f=document.createElement("i");f.className="vlz";f.style.top=(ta.offsetTop+R[0].c-17)+"px";f.style.height=(R[R.length-1].c-R[0].c+34)+"px";ta.parentElement.appendChild(f);setTimeout(()=>f.remove(),2400)}},V.sheet===k?60:260)}
Object.assign(A,{
 vlver:()=>{const s=song(),v=s&&VS[s.id];if(!v||!v.r)return;V.vl=v.r;V.modal="vue";modal();vista(s)},vlfuera:()=>{const s=song();if(s)vista(s)},
 vlir:(id,v)=>{const s=song(),r=V.vl,n=r&&r.N.find(x=>x.hoja===id&&x.i===+v);V.modal=false;modal();if(n)setTimeout(()=>ir(s,id,+v,n.v),320)}
});
const late=()=>{const s=V.name==="song"&&PC.get(V.id);if(!s||!vivo(s)||document.hidden||!navigator.onLine||!pcCli())return;const v=VS[s.id];if(v&&v.ok&&Date.now()-v.t<PAUSA){v.t=Date.now();if(!PC._fl[s.id]&&!PC._tm[s.id])fija(s)}else llega(s)};
setInterval(late,5e3);document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(late,400)});
{const o0=openSong;openSong=function(id){const a=V.name==="song"&&V.id===id;if(!a&&VS[id])VS[id].ok=0;const r=o0.apply(this,arguments);setTimeout(late,120);return r}}

function pdfFoto(jpg,w,h,tit){const e=new TextEncoder(),P=[],of=[];let n=0;const add=x=>{const u=typeof x==="string"?e.encode(x):x;P.push(u);n+=u.length},ob=x=>{of.push(n);add(x)};
 const hx="<FEFF"+[...tit].flatMap(c=>c.length>1?[c.charCodeAt(0),c.charCodeAt(1)]:[c.charCodeAt(0)]).map(c=>c.toString(16).padStart(4,"0")).join("").toUpperCase()+">",co=`q 595 0 0 842 0 0 cm /I Do Q`;
 add("%PDF-1.4\n");ob("1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n");ob("2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n");ob("3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>endobj\n");
 ob(`4 0 obj<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`);add(jpg);add("\nendstream endobj\n");ob(`5 0 obj<</Length ${co.length}>>stream\n${co}\nendstream endobj\n`);ob(`6 0 obj<</Title${hx}/Producer(Lyricist)>>endobj\n`);
 const xr=n;add(`xref\n0 7\n0000000000 65535 f \n`+of.map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+`trailer<</Size 7/Root 1 0 R/Info 6 0 R>>\nstartxref\n${xr}\n%%EOF`);return new Blob(P,{type:"application/pdf"})}
async function hojaPdf(s){
 const K=4,W=595,H=842,M=52,c=document.createElement("canvas");c.width=W*K;c.height=H*K;const g=c.getContext("2d"),rtl=L===3,SA='-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Arabic","Noto Sans SC",system-ui,sans-serif',SE='"L Cormorant Garamond",Georgia,"Noto Serif",serif';
 try{await Promise.race([Promise.all([document.fonts.load(`600 34px ${SE}`),document.fonts.load(`500 34px ${SE}`)]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 g.scale(K,K);g.fillStyle="#fff";g.fillRect(0,0,W,H);g.textBaseline="alphabetic";g.direction=rtl?"rtl":"ltr";
 const TR=[...LWM.W.replace(/<g class="fl"[\s\S]*?<\/g>/g,"").matchAll(/ d="([^"]+)" stroke="[^"]*" stroke-width="(\d+)"/g)].map(m=>[new Path2D(m[1]),+m[2]]),traza=(L0,x,y,k,col)=>{g.save();g.translate(x,y);g.scale(k,k);g.lineCap=g.lineJoin="round";g.strokeStyle=col;L0.forEach(q=>{g.lineWidth=q[1];g.stroke(q[0])});g.restore()};
 {const AG="#f5ecdf",cx=W/2,cy=562,r=146;g.strokeStyle=AG;g.lineWidth=2.4;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();const k=r/302;traza(TR.slice(0,1),cx-(512+13)*k,cy-(512-77)*k,k*.9,AG);
  const w=.054;traza(TR,rtl?M-425*w:W-M-1894*w,46-318*w+4,w,"#a8642c")}
 const px=x=>rtl?W-x:x,tw=(t,x,y,f,col,al,mx)=>{g.font=f;g.fillStyle=col;g.textAlign=al==="fin"?rtl?"left":"right":rtl?"right":"left";let q=t;if(mx){while(q.length>1&&g.measureText(q).width>mx)q=q.slice(0,-1);if(q!==t)q=q.trimEnd()+"…"}g.fillText(q,px(x),y)},ln=(x,y,x2,col,w)=>{g.fillStyle=col;g.fillRect(Math.min(px(x),px(x2)),y,Math.abs(x2-x),w)};
 const parte=(t,f,mx)=>{g.font=f;const o=[];let l="";(t.match(/\p{Script=Han}|[^\s\p{Script=Han}]+\s*|\s+/gu)||[t]).forEach(w=>{if(l&&g.measureText((l+w).trimEnd()).width>mx){o.push(l.trimEnd());l=w.trimStart()}else l+=w});if(l.trim())o.push(l.trimEnd());return o};
 const fe=(d,o)=>new Date(d).toLocaleDateString(LC[L],o||{day:"numeric",month:"long",year:"numeric"}),R=pcReparto(s).d.filter(x=>x.r).sort((a,b)=>b.r.parte-a.r.parte),tono=l=>PCCOL[Math.max(0,"ogabcdefhijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(l))%PCCOL.length],TI="#17130f",MU="#6d6660";
 tw(tx("hT"),M,70,`500 11px ${SA}`,"#8a5528");let y=106;const T=parte(s.title||t("untitled"),`600 34px ${SE}`,W-2*M).slice(0,3);T.forEach(l=>{tw(l,M,y,`600 34px ${SE}`,TI);y+=36});tw(tx("hA",{f:fe(s._pc.reparto_at)}),M,y-10,`400 11px ${SA}`,MU);y+=18;
 {let x=M;const an=W-2*M;R.forEach((q,i)=>{const w=an*q.r.parte/1e4;if(w<=0)return;g.fillStyle=tono(q.m.letra);const a=px(x),b=px(x+w-(i<R.length-1?1.5:0));g.fillRect(Math.min(a,b),y,Math.abs(a-b),6);x+=w})}
 y+=34;const cA=258,cF=350,cP=W-M;tw(tx("hAr"),M,y,`500 9px ${SA}`,MU);tw(tx("hAc"),cA,y,`500 9px ${SA}`,MU);tw(tx("hF"),cF,y,`500 9px ${SA}`,MU);tw(tx("hP"),cP,y,`500 9px ${SA}`,MU,"fin");y+=10;ln(M,y,W-M,TI,.9);
 const fh=Math.max(21,Math.min(50,(H-130-y-60)/Math.max(1,R.length))),dos=fh>=30;
 R.forEach(q=>{const me=q.m.p||{},m=y+fh/2,n=nom(me),h=me.handle&&me.name?"\u2066@"+me.handle+"\u2069":"";
  g.fillStyle=tono(q.m.letra);g.beginPath();g.arc(px(M+4),dos&&h?m-5:m,3.6,0,7);g.fill();tw(n,M+16,dos&&h?m-1:m+4,`600 12.500px ${SA}`,TI,"",186);if(dos&&h)tw(h,M+16,m+12,`400 9.500px ${SA}`,MU,"",186);
  tw(q.r.at?fe(q.r.at,{day:"numeric",month:"short",year:"numeric"}):"—",cA,m+4,`400 10px ${SA}`,TI,"",86);ln(cF,m+(dos?9:6),cF+118,"#b9b2aa",.6);tw(pcPor100(q.r.parte),cP,m+5,`600 15px ${SA}`,TI,"fin");y+=fh;ln(M,y,W-M,"#e4dfd9",.6)});
 y+=26;tw(tx("hTo"),M,y,`500 11px ${SA}`,MU);tw(pcPor100(R.reduce((a,q)=>a+q.r.parte,0)),cP,y,`600 15px ${SA}`,TI,"fin");const pr=(s.info||{}).producer;if(pr){y+=26;tw(tx("hPr",{q:String(pr)}),M,y,`400 10.500px ${SA}`,TI,"",W-2*M)}
 let p=H-66;ln(M,p-18,W-M,"#e4dfd9",.6);parte(tx("hN"),`400 9px ${SA}`,W-2*M).forEach(l=>{tw(l,M,p,`400 9px ${SA}`,MU);p+=13});tw(tx("hG",{f:fe(Date.now())})+" · lyricist.es",M,p,`400 9px ${SA}`,MU);
 const u=c.toDataURL("image/jpeg",.93).split(",")[1],b=atob(u),j=new Uint8Array(b.length);for(let i=0;i<b.length;i++)j[i]=b.charCodeAt(i);const w=c.width,h=c.height;c.width=c.height=0;return pdfFoto(j,w,h,tx("hT")+" · "+(s.title||t("untitled")))}
window.repPdf=hojaPdf;
window.repPdfB=s=>`<button class="pill" data-a="pcxreppdf" data-id="${s.id}">${ic("file")}${esc(tx("pdf"))}</button>`;
A.pcxreppdf=async id=>{const s=PC.get(id);if(!s||!s._pc.reparto_at||A._pf)return;A._pf=1;try{await saveFile(safeN(tx("hT")+" - "+(s.title||t("untitled")))+".pdf",await hojaPdf(s))}catch(e){msgErr(pct("errGen"))}finally{A._pf=0}};

window.IDM=Object.assign(window.IDM||{},{enc:encHoja,vue:vueltaHoja});
window.ideaAviso=(s,k)=>{const f=()=>{if(song()!==s||V.modal)return;if(/^pc_task/.test(k))A.enclist();else if(ideaN(s)&&/^pc_(idea|voto)$/.test(k)){const a=ideas(s).filter(q=>meToca(s,q));a.length===1?A.idir("",a[0].r.id):A.comlist()}};Promise.resolve(comMira(s,"")).then(f)};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
if(typeof PC==="undefined"||typeof document==="undefined")return;
const X={ll:["Llamar","Call","通话","اتصال","Panggil","Appeler","Chiama"],
 en:["Entrar","Join","加入","انضمام","Gabung","Rejoindre","Entra"],
 te:["{n} está en llamada","{n} is on a call","{n} 正在通话","{n} في مكالمة","{n} sedang menelepon","{n} est en appel","{n} è in chiamata"],
 esp:["Llamando…","Calling…","正在呼叫…","جارٍ الاتصال…","Memanggil…","Appel…","Chiamata…"],
 con:["Conectando…","Connecting…","正在连接…","جارٍ التوصيل…","Menghubungkan…","Connexion…","Connessione…"],
 sin:["Recuperando la señal…","Getting the signal back…","正在恢复信号…","جارٍ استعادة الإشارة…","Memulihkan sinyal…","Récupération du signal…","Recupero del segnale…"],
 yo:["Tú","You","你","أنت","Kamu","Toi","Tu"],
 mu:["Silenciar mi micrófono","Mute my microphone","将我的麦克风静音","كتم ميكروفوني","Bisukan mikrofonku","Couper mon micro","Silenzia il mio microfono"],
 mn:["Activar mi micrófono","Unmute my microphone","打开我的麦克风","تشغيل ميكروفوني","Aktifkan mikrofonku","Activer mon micro","Attiva il mio microfono"],
 fin:["Colgar","Hang up","挂断","إنهاء المكالمة","Tutup telepon","Raccrocher","Riaggancia"],
 ir:["Volver a la canción","Back to the song","返回歌曲","العودة إلى الأغنية","Kembali ke lagu","Revenir à la chanson","Torna alla canzone"],
 gra:["Grabando: llamada en pausa","Recording: call paused","录音中：通话暂停","جارٍ التسجيل: المكالمة متوقفة","Merekam: panggilan dijeda","Enregistrement : appel en pause","Registrazione: chiamata in pausa"],
 gr2:["{n} está grabando","{n} is recording","{n} 正在录音","{n} يسجّل","{n} sedang merekam","{n} enregistre","{n} sta registrando"],
 aca:["La llamada ha terminado","The call has ended","通话已结束","انتهت المكالمة","Panggilan berakhir","L’appel est terminé","La chiamata è terminata"],
 lle:["La llamada está completa: caben siete personas","The call is full: up to seven people","通话已满：最多七人","المكالمة ممتلئة: سبعة أشخاص كحد أقصى","Panggilan penuh: maksimal tujuh orang","L’appel est complet : sept personnes maximum","La chiamata è completa: c’è posto per sette persone"],
 nad:["Aún no hay nadie más en esta canción","There’s nobody else in this song yet","这首歌还没有其他人","لا يوجد أحد آخر في هذه الأغنية بعد","Belum ada orang lain di lagu ini","Il n’y a encore personne d’autre dans cette chanson","Non c’è ancora nessun altro in questa canzone"],
 blo:["No puedes entrar en esta llamada","You can’t join this call","你无法加入此通话","لا يمكنك الانضمام إلى هذه المكالمة","Kamu tidak bisa bergabung ke panggilan ini","Tu ne peux pas rejoindre cet appel","Non puoi entrare in questa chiamata"],
 red:["No se pudo conectar. Revisa la conexión e inténtalo otra vez.","Couldn’t connect. Check your connection and try again.","无法连接。请检查网络后重试。","تعذّر الاتصال. تحقق من الشبكة وحاول مجددًا.","Tidak bisa terhubung. Periksa koneksi lalu coba lagi.","Connexion impossible. Vérifie ta connexion et réessaie.","Connessione non riuscita. Controlla la rete e riprova."],
 lla:["Te llama","is calling you","正在呼叫你","يتصل بك","meneleponmu","t’appelle","Ti chiama"],
 llg:["Te invita a su llamada","invites you to a call","邀请你加入通话","يدعوك إلى مكالمته","mengundangmu ke panggilannya","t’invite à son appel","Ti invita alla sua chiamata"],
 con2:["Contestar","Answer","接听","رد","Jawab","Répondre","Rispondi"],rec:["Rechazar","Decline","拒绝","رفض","Tolak","Refuser","Rifiuta"],
 nco:["No contesta","No answer","无人接听","لا يوجد رد","Tidak dijawab","Pas de réponse","Non risponde"],
 noq:["Ahora no puede hablar","Can’t talk right now","现在不方便接听","لا يمكنه التحدث الآن","Sedang tidak bisa bicara","Ne peut pas parler pour le moment","Ora non può parlare"],
 eno:["Esa persona no recibe llamadas tuyas","That person doesn’t take calls from you","对方不接受你的来电","هذا الشخص لا يستقبل مكالماتك","Orang itu tidak menerima panggilanmu","Cette personne ne reçoit pas tes appels","Questa persona non riceve chiamate da te"],
 eoc:["Está en otra llamada","On another call","正在通话中","في مكالمة أخرى","Sedang di panggilan lain","Déjà en appel","È in un’altra chiamata"],
 ees:["Ya has llamado varias veces. Prueba dentro de un rato.","You’ve called several times. Try again later.","你已呼叫多次，请稍后再试。","لقد اتصلت عدة مرات. حاول لاحقًا.","Kamu sudah menelepon beberapa kali. Coba lagi nanti.","Tu as déjà appelé plusieurs fois. Réessaie plus tard.","Hai già chiamato più volte. Riprova tra un po’."],
 epr:["Las llamadas aún no están activas en tu cuenta","Calls aren’t active on your account yet","你的账号尚未开通通话","المكالمات غير مفعّلة في حسابك بعد","Panggilan belum aktif di akunmu","Les appels ne sont pas encore actifs sur ton compte","Le chiamate non sono ancora attive nel tuo account"],
 mas:["Invitar a la llamada","Invite to the call","邀请加入通话","دعوة إلى المكالمة","Undang ke panggilan","Inviter à l’appel","Invita alla chiamata"],
 mav:["Nadie de quien sigues o con quien colaboras acepta llamadas tuyas por ahora.","Nobody you follow or work with accepts calls from you yet.","你关注或合作的人暂时都不接受你的来电。","لا أحد ممن تتابعهم أو تتعاون معهم يقبل مكالماتك حاليًا.","Belum ada orang yang kamu ikuti atau ajak kolaborasi yang menerima panggilanmu.","Aucune personne que tu suis ou avec qui tu collabores n’accepte tes appels pour l’instant.","Nessuno di chi segui o con cui collabori accetta chiamate da te per ora."],
 llm2:["Llamando a {n}","Calling {n}","正在呼叫 {n}","جارٍ الاتصال بـ {n}","Memanggil {n}","Appel de {n}","Chiamata a {n}"],
 per:["Ver el perfil","See the profile","查看主页","عرض الملف","Lihat profil","Voir le profil","Vedi il profilo"],
 aj:["Quién puede llamarte","Who can call you","谁可以呼叫你","من يمكنه الاتصال بك","Siapa yang bisa meneleponmu","Qui peut t’appeler","Chi può chiamarti"],
 ajd:["Elige una o varias opciones. Si no eliges ninguna, nadie puede llamarte. A quien bloquees no podrá nunca.","Pick one or more. If you pick none, nobody can call you. People you block never can.","可选一项或多项。不选则无人可以呼叫你。被你屏蔽的人永远不能。","اختر خيارًا أو أكثر. إن لم تختر شيئًا فلن يتصل بك أحد. ومن تحظره لن يتمكن أبدًا.","Pilih satu atau lebih. Jika tidak memilih, tak ada yang bisa meneleponmu. Orang yang kamu blokir tidak akan pernah bisa.","Choisis une ou plusieurs options. Sans choix, personne ne peut t’appeler. Les personnes bloquées ne le peuvent jamais.","Scegli una o più opzioni. Se non ne scegli nessuna, nessuno può chiamarti. Chi blocchi non potrà mai."],
 q_sigo:["Personas que sigo","People I follow","我关注的人","من أتابعهم","Orang yang kuikuti","Les personnes que je suis","Persone che seguo"],
 q_colabora:["Con quien colaboro","People I work with","与我合作的人","من أتعاون معهم","Rekan kolaborasiku","Mes collaborateurs","Con chi collaboro"],
 q_artistas:["Cualquier artista o productor","Any artist or producer","任何音乐人或制作人","أي فنان أو منتج","Artis atau produser mana pun","Tout artiste ou producteur","Qualsiasi artista o produttore"],
 q_oyentes:["Cualquier oyente","Any listener","任何听众","أي مستمع","Pendengar mana pun","Tout auditeur","Qualsiasi ascoltatore"],
 ajn:["Ahora mismo no puede llamarte nadie.","Nobody can call you right now.","目前无人可以呼叫你。","لا يمكن لأحد الاتصال بك الآن.","Saat ini tidak ada yang bisa meneleponmu.","Personne ne peut t’appeler pour l’instant.","Adesso non può chiamarti nessuno."],
 ajc:["Dentro de una canción compartida, quien colabora contigo puede llamar igualmente.","Inside a shared song, the people you work with can still call.","在共享歌曲中，合作者仍可发起通话。","داخل الأغنية المشتركة، يمكن لمن يتعاون معك الاتصال دائمًا.","Di dalam lagu bersama, rekan kolaborasi tetap bisa menelepon.","Dans une chanson partagée, tes collaborateurs peuvent toujours appeler.","Dentro una canzone condivisa, chi collabora con te può chiamare comunque."],
 av:["te ha llamado","called you","呼叫了你","اتصل بك","meneleponmu","t’a appelé","ti ha chiamato"],
 cam:["Encender la cámara","Turn camera on","打开摄像头","تشغيل الكاميرا","Nyalakan kamera","Activer la caméra","Accendi la fotocamera"],
 can:["Apagar la cámara","Turn camera off","关闭摄像头","إيقاف الكاميرا","Matikan kamera","Couper la caméra","Spegni la fotocamera"],
 gir:["Cambiar de cámara","Switch camera","切换摄像头","تبديل الكاميرا","Ganti kamera","Changer de caméra","Cambia fotocamera"],
 gra2:["Ampliar o reducir el vídeo","Enlarge or shrink the video","放大或缩小视频","تكبير الفيديو أو تصغيره","Perbesar atau perkecil video","Agrandir ou réduire la vidéo","Ingrandisci o riduci il video"],
 cno:["No se pudo abrir la cámara. Revisa su permiso en el navegador.","Couldn’t open the camera. Check its permission in your browser.","无法打开摄像头。请检查浏览器权限。","تعذّر فتح الكاميرا. تحقق من إذنها في المتصفح.","Kamera tidak bisa dibuka. Periksa izinnya di browser.","Impossible d’ouvrir la caméra. Vérifie son autorisation dans le navigateur.","Non è stato possibile aprire la fotocamera. Controlla il permesso nel browser."],
 inv:["Invitar a {n}","Invite {n}","邀请 {n}","دعوة {n}","Undang {n}","Inviter {n}","Invita {n}"],
 ivd:["Le hemos avisado: {n}","{n} has been notified","已通知 {n}","أُبلغ {n}","{n} sudah diberi tahu","Nous avons averti {n}","Avvisato: {n}"],
 sni:["Solo puedes entrar si te invitan","You can only join if you’re invited","受邀后才能加入","لا يمكنك الدخول إلا بدعوة","Kamu hanya bisa masuk jika diundang","Tu ne peux entrer que sur invitation","Puoi entrare solo se ti invitano"],
 otr:["Sigues la llamada en otro dispositivo","You’re on this call on another device","你已在另一台设备上通话","أنت في هذه المكالمة على جهاز آخر","Kamu sudah di panggilan ini di perangkat lain","Tu suis cet appel sur un autre appareil","Continui la chiamata su un altro dispositivo"]};
const x=(k,n)=>{const s=X[k][L]||X[k][0];return n==null?s:s.replace("{n}",()=>n)};
PCT.k_call=["te ha llamado en vuestra canción","called you in your song","在你们的歌曲中呼叫了你","اتصل بك في أغنيتكم","meneleponmu di lagu kalian","t’a appelé dans votre chanson","ti ha chiamato nella vostra canzone"];
const svg=d=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
 TEL=svg('<path d="M6.6 3.5h2.3a1.4 1.4 0 0 1 1.35 1l.8 2.9a1.4 1.4 0 0 1-.4 1.4L9.300 10a12.500 12.500 0 0 0 4.700 4.700l1.200-1.350a1.4 1.400 0 0 1 1.400-.4l2.900.8a1.400 1.400 0 0 1 1 1.350v2.300a2.300 2.300 0 0 1-2.500 2.300A15.800 15.800 0 0 1 4.300 6a2.300 2.300 0 0 1 2.300-2.500z"/>'),
 FIN=svg('<path d="M12 9.500c-3.300 0-6.300.9-8.500 2.500a1.700 1.700 0 0 0-.55 2l.75 1.700a1.400 1.400 0 0 0 1.700.78l2.500-.8a1.400 1.400 0 0 0 .95-1.200l.15-1.900a12.500 12.500 0 0 1 6 0l.15 1.900a1.400 1.400 0 0 0 .95 1.200l2.500.8a1.400 1.400 0 0 0 1.700-.78l.75-1.700a1.700 1.700 0 0 0-.55-2C18.300 10.400 15.300 9.500 12 9.500z"/>'),
 MIC=svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 MNO=svg('<path d="M15 9.500V6a3 3 0 0 0-5.700-1.300M9 9v2a3 3 0 0 0 4.500 2.600M5 11a7 7 0 0 0 11.200 5.600M19 11a7 7 0 0 1-.6 2.800M12 18v3M4 4l16 16"/>');
const CAM=svg('<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 10.800l5-2.800v8l-5-2.800z"/>'),CNO=svg('<path d="M8.500 6.500H13a2.500 2.500 0 0 1 2.500 2.500v1.800l5-2.800v8l-2-1.100M14.500 16.800a2.500 2.500 0 0 1-1.500.7H5.500A2.500 2.500 0 0 1 3 15V9a2.500 2.500 0 0 1 1.800-2.400M4 4l16 16"/>'),
 GIR=svg('<path d="M4 11a8 8 0 0 1 14-4.500L20 8.500M20 4v4.500h-4.500M20 13a8 8 0 0 1-14 4.500L4 15.500M4 20v-4.500h4.500"/>'),GRA=svg('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>');
const puede=()=>!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const hms=t=>{t=Math.max(0,Math.floor(t/1000));const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=String(t%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+s:m+":"+s};
const nuevoSid=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(b=>b.toString(16).padStart(2,"0")).join("");
const rpc=async(n,a)=>{const r=await pcCli().rpc(n,a);if(r.error)throw r.error;return r.data};

let K=null;const VIVA={};
const can=()=>K&&(K.dir||PC.get(K.id)),enSitio=()=>K&&V.name==="song"&&V.id===K.id;
const gente=()=>K?[...K.P.values()]:[],unida=p=>p.c&&/connected|completed/.test(p.c.iceConnectionState);
function manda(k,d,a){if(!K||!K.listo)return;try{K.ch.send({type:"broadcast",event:"s",payload:Object.assign({k,de:K.sid,u:UID,a:a||""},d)})}catch(e){}}
const estado=a=>manda("estado",{mudo:!!K.mudo,graba:!!K.graba,cam:!!K.cam},a);

async function redes(){const base=[{urls:"stun:stun.cloudflare.com:3478"}];
 try{const r=await Promise.race([pcCli().functions.invoke("llamada-red",{body:{}}),new Promise((_,n)=>setTimeout(()=>n(0),4000))]);
  if(r&&!r.error&&r.data&&Array.isArray(r.data.iceServers)&&r.data.iceServers.length)return r.data.iceServers}catch(e){}
 return base}
const pideMic=()=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
async function ponMic(){const k=K,st=await pideMic();if(K!==k||k.graba){st.getTracks().forEach(t=>t.stop());return false}
 if(k.mic)k.mic.getTracks().forEach(t=>t.stop());k.mic=st;const t=st.getAudioTracks()[0];t.enabled=!k.mudo;t.onended=()=>{if(K===k&&!k.graba&&k.mic===st)setTimeout(()=>{if(K===k&&!k.graba)ponMic().catch(()=>{})},600)};
 for(const p of k.P.values())if(p.tx)p.tx.replaceTrack(t).catch(()=>{});oyeme();return true}
function oyeme(){try{const C=window.AudioContext||window.webkitAudioContext;if(!K.cx)K.cx=new C();K.cx.resume().catch(()=>{});if(K.fu)K.fu.disconnect();K.fu=K.cx.createMediaStreamSource(K.mic);K.an=K.an||Object.assign(K.cx.createAnalyser(),{fftSize:512});K.fu.connect(K.an)}catch(e){}}

function persona(sid,u){let p=K.P.get(sid);if(p)return p;
 for(const q of [...K.P.values()])if(q.u===u)suelta(q);
 p={sid,u,cola:[],sale:[],t:performance.now(),n:0};K.P.set(sid,p);
 const c=p.c=new RTCPeerConnection({iceServers:K.ice}),au=p.au=new Audio();au.autoplay=true;au.setAttribute("playsinline","");au.muted=!!K.graba;
 const t=K.mic&&K.mic.getAudioTracks()[0];
 if(sid>K.sid){p.tx=c.addTransceiver(t||"audio",{direction:"sendrecv"}).sender;p.vx=c.addTransceiver("video",{direction:"sendrecv"}).sender;camaraA(p)}
 c.ontrack=e=>{if(e.track.kind==="video"){p.vs=new MediaStream([e.track]);ventana();return}au.srcObject=e.streams[0]||new MediaStream([e.track]);au.play().catch(()=>{K&&(K.toca=1)});pinta()};
 c.onicecandidate=e=>{if(!e.candidate)return;p.sale.push(e.candidate.toJSON());if(!p.ts)p.ts=setTimeout(()=>{p.ts=0;const v=p.sale.splice(0);if(K&&K.P.get(sid)===p)manda("ice",{c:v},sid)},150)};
 c.oniceconnectionstatechange=()=>{if(!K||K.P.get(sid)!==p)return;const s=c.iceConnectionState;
  if(unida(p)){clearTimeout(p.tr);p.tr=0;p.n=0;p.ya=1;if(!K.t0){K.t0=Date.now()}}
  else if(s==="failed")otraVez(p);else if(s==="disconnected"&&!p.tr)p.tr=setTimeout(()=>{p.tr=0;if(!unida(p))otraVez(p)},4000);
  pinta()};
 return p}
const propone=p=>K.sid<p.sid;
async function ofrece(p,otra){try{if(p.of)return;p.of=1;const o=await p.c.createOffer(otra?{iceRestart:true}:{});await p.c.setLocalDescription(o);manda("sdp",{d:{type:o.type,sdp:o.sdp}},p.sid)}catch(e){}finally{p.of=0}}
function otraVez(p){if(p.tr||!K||K.P.get(p.sid)!==p)return;p.tr=setTimeout(()=>{p.tr=0;if(!K||K.P.get(p.sid)!==p||unida(p))return;p.n++;if(propone(p))ofrece(p,true);else manda("otra",{},p.sid);otraVez(p)},Math.min(8000,p.n*2000))}
function suelta(p){if(!K||K.P.get(p.sid)!==p)return;K.P.delete(p.sid);clearTimeout(p.tr);clearTimeout(p.ts);try{p.c.oniceconnectionstatechange=null;p.c.close()}catch(e){}p.au.pause();p.au.srcObject=null;verso();ventana();caudal();pinta();
 const k=K;if(k.dir&&p.ya&&!k.P.size)setTimeout(()=>{if(K===k&&!k.P.size)cuelga("aca")},1200)}

async function sigue(){const k=K;if(!k||k.lat)return k&&k.lat;const t=performance.now();
 return k.lat=(async()=>{try{const L0=await rpc(k.dir?"ll_sigue":"pc_llamada_sigue",{p_id:k.id,p_sid:k.sid});if(K!==k)return;if(!Array.isArray(L0))return;
   if(!L0.length){const v=k.dir?null:await rpc("pc_llamada",{p_id:k.id}).catch(()=>null);if(K===k)cuelga(v&&v.gente&&v.gente.includes(UID)?"otr":"aca",true);return}
   k.ros=new Map(L0.map(g=>[g.s,g.u]));gente().forEach(p=>{if(p.t<t&&!k.ros.has(p.sid))suelta(p)})}catch(e){}finally{k.lat=null}})()}
async function conocida(sid,u){if(K.ros.get(sid)===u)return true;const k=K,n=performance.now();if(k.lat)await k.lat;else if(n-(k.pre||-1e9)>1500){k.pre=n;await sigue()}else{await new Promise(r=>setTimeout(r,1500));await sigue()}return K===k&&K.ros.get(sid)===u}

async function llega(m){if(K&&K.dir&&m&&m.k==="no"){const n=K.dir._pc.gente.find(g=>g.uid===m.u);if(n&&!gente().some(p=>p.u===m.u)){n.fuera=1;if(!gente().length)cuelga("noq");else msg(x("noq"))}return}
 if(!K||!m||m.de===K.sid||typeof m.de!=="string"||m.a&&m.a!==K.sid)return;const k=K;
 if(!(await conocida(m.de,m.u))||K!==k)return;
 if(k.dir&&!k.dir._pc.gente.some(g=>g.uid===m.u&&g.p.handle)){await conoce(k);if(K!==k)return}
 if(m.k==="hola"||m.k==="aqui"){const nueva=!K.P.has(m.de),p=persona(m.de,m.u);if(m.k==="hola"){manda("aqui",{},m.de);if(K.pi&&K.pi.mia)pistaDi(m.de)}estado(m.de);if(propone(p)&&(nueva||!unida(p)&&m.k==="hola"))ofrece(p,!nueva);if(K.li)manda("linea",K.li,m.de);pinta();return}
 if(m.k==="adios"){const p=K.P.get(m.de);if(p)suelta(p);K.ros.delete(m.de);return}
 const p=K.P.get(m.de)||persona(m.de,m.u);
 if(m.k==="sdp"&&m.d){(p.pas=(p.pas||Promise.resolve()).then(async()=>{try{
   if(m.d.type==="offer"){if(propone(p))return;await p.c.setRemoteDescription(m.d);const TR=p.c.getTransceivers(),tr=TR[0];if(TR[1]){TR[1].direction="sendrecv";p.vx=TR[1].sender;camaraA(p)}if(tr){tr.direction="sendrecv";p.tx=tr.sender;const t=K.mic&&K.mic.getAudioTracks()[0];if(t&&!K.graba)await p.tx.replaceTrack(t)}
    const a=await p.c.createAnswer();await p.c.setLocalDescription(a);manda("sdp",{d:{type:a.type,sdp:a.sdp}},m.de)}
   else if(p.c.signalingState==="have-local-offer")await p.c.setRemoteDescription(m.d);
   for(const c of p.cola.splice(0))await p.c.addIceCandidate(c).catch(()=>{})}catch(e){}}));return}
 if(m.k==="ice"&&Array.isArray(m.c)){for(const c of m.c.slice(0,40)){if(p.c.remoteDescription)p.c.addIceCandidate(c).catch(()=>{});else p.cola.push(c)}return}
 if(m.k==="otra"){if(propone(p))ofrece(p,true);return}
 if(m.k==="estado"){p.mudo=!!m.mudo;p.graba=!!m.graba;p.cam=!!m.cam;pinta();ventana();return}
 if(m.k==="linea"){p.li=typeof m.h==="string"&&m.i>=0?{h:m.h,i:+m.i,v:String(m.v||"").slice(0,120)}:null;verso();return}
 if(m.k==="cambio"){if(K.dir)return;clearTimeout(K.tm);K.tm=setTimeout(()=>PC.mira(),120);return}
 if(m.k==="pista")pistaLlega(p,m)}

const deDir=()=>({id:"",title:"",_pc:{status:"active",yo:"o",gente:[{uid:UID,letra:"o",estado:"active",p:S.artist||{}}]}});
const ponGente=(d,L0)=>(L0||[]).forEach(g=>{if(!g||g.u===UID)return;const p={name:g.name||"",handle:g.handle||"",photo:g.photo||"",account_type:g.account_type},v=d._pc.gente.find(q=>q.uid===g.u);if(v){v.p=p;if(g.e!=="fuera")v.fuera=0;return}d._pc.gente.push({uid:g.u,estado:"active",p,letra:"gabcdefhijklmnpq"[d._pc.gente.length-1]||"q"})});
async function conoce(k){if(k.cn)return k.cn;return k.cn=rpc("ll_personas",{p_id:k.id}).then(v=>{if(K===k){ponGente(k.dir,v);pinta()}},()=>{}).then(()=>{k.cn=null})}
async function entra(id,o){
 if(K&&K.id===id&&id||A._ll)return;const s=o?null:PC.get(id);if(!s&&!o)return;if(!puede()){msgErr(micTx("api"));return}
 if(K)cuelga();A._ll=1;
 const k=K={id,sid:nuevoSid(),P:new Map(),ros:new Map(),ice:[],ini:Date.now(),est:"con",dir:o?deDir():null};if(o&&o.p)ponGente(k.dir,[o.p]);window.LLON=true;pinta();
 try{audSes("play-and-record");
  try{await ponMic()}catch(e){if(K===k){cuelga(null,true);msgErr(micTx(await micWhy(e,900)))}return}
  if(K!==k)return;
  const r=await(o?o.a?rpc("ll_llama",{p_user:o.a,p_sid:k.sid}):rpc("ll_entrar",{p_id:id,p_sid:k.sid}):rpc("pc_llamada_entrar",{p_id:id,p_sid:k.sid}));if(o){id=k.id=k.dir.id=r.id;ponGente(k.dir,r.personas);if(o.a)try{window.pushPing&&pushPing(o.a,"ll_call",null,r.id)}catch(e){}}k.dentro=1;if(K!==k){rpc(o?"ll_salir":"pc_llamada_salir",{p_id:id,p_sid:k.sid}).catch(()=>{});return}
  k.ros=new Map(r.gente.map(g=>[g.s,g.u]));if(r.nueva)try{window.pushPing&&pushPing(null,"pc")}catch(e){}
  k.ice=await redes();if(K!==k)return;
  const q=await pcCli().auth.getSession(),tk=q&&q.data&&q.data.session&&q.data.session.access_token;if(K!==k)return;if(tk&&pcCli().realtime)pcCli().realtime.setAuth(tk);
  k.ch=pcCli().channel("llamada:"+id,{config:{private:true,broadcast:{self:false,ack:false}}});
  k.ch.on("broadcast",{event:"s"},m=>{llega(m.payload).catch(()=>{})});
  await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("canal")),12000);k.ch.subscribe(e=>{if(K!==k)return;
   if(e==="SUBSCRIBED"){clearTimeout(t);k.listo=1;k.est="ok";manda("hola",{});ok();pinta()}else if(!k.listo&&(e==="CHANNEL_ERROR"||e==="TIMED_OUT")){clearTimeout(t);no(new Error("canal"))}})});
  k.lt=setInterval(sigue,25000);k.tk=setInterval(tic,170);if(o&&o.a){suenaMarca(k);k.tn=setTimeout(()=>{if(K===k&&!gente().length)cuelga("nco")},45000)}despierta();linea();pinta()}
 catch(e){if(K===k){cuelga(null,true);const m=String((e&&e.message)||e||"");msgErr(/llamada_pro/.test(m)?x(o?"epr":"aca"):/^ll_no/.test(m)?x("eno"):/^ll_ocup/.test(m)?x("eoc"):/^ll_esp/.test(m)?x("ees"):/^ll_aca/.test(m)?x("aca"):/llamada_llena/.test(m)?x("lle"):/llamada_solo/.test(m)?x("nad"):/llamada_invita/.test(m)?x("sni"):/pc_blocked/.test(m)?x("blo"):/^pc_/.test(m)?pcErr(e):x("red"))}
  if(!o)mira(PC.get(id))}
 finally{A._ll=0;pinta()}}

function cuelga(m,sinPedir){const k=K;if(!k)return;manda("adios",{});clearInterval(k.lt);clearInterval(k.tk);clearTimeout(k.tm);clearTimeout(k.tl);clearInterval(k.tg);clearTimeout(k.tn);clearInterval(k.tm2);if(V.modal==="llmas"){V.modal=false;modal()}
 gente().forEach(p=>{clearTimeout(p.tr);clearTimeout(p.ts);try{p.c.oniceconnectionstatechange=null;p.c.close()}catch(e){}p.au.pause();p.au.srcObject=null});
 if(k.mic)k.mic.getTracks().forEach(t=>{t.onended=null;t.stop()});if(k.cam)k.cam.getTracks().forEach(t=>t.stop());if(k.cx)k.cx.close().catch(()=>{});if(k.wl)k.wl.release().catch(()=>{});
 const ch=k.ch;if(ch)setTimeout(()=>{try{pcCli().removeChannel(ch)}catch(e){}},250);
 K=null;window.LLON=false;audSes("auto");const s=PC.get(k.id);
 if(k.dentro)rpc(k.dir?"ll_salir":"pc_llamada_salir",{p_id:k.id,p_sid:k.sid}).catch(()=>{}).then(()=>k.dir||mira(s));delete VIVA[k.id];
 verso();ventana();pinta();if(m)msg(x(m))}

const camaraA=p=>{if(K&&K.cam&&p.vx)p.vx.replaceTrack(K.cam.getVideoTracks()[0]).then(()=>caudal()).catch(()=>{})};
function caudal(){if(!K||!K.cam)return;const n=gente().length,[b,e]=n<2?[W.g?25e5:12e5,W.g?1:1.5]:n<4?[35e4,3]:[15e4,4];gente().forEach(p=>{if(!p.vx||!p.vx.track)return;try{const q=p.vx.getParameters();if(!q.encodings||!q.encodings.length)return;q.encodings[0].maxBitrate=b;q.encodings[0].scaleResolutionDownBy=e;p.vx.setParameters(q).catch(()=>{})}catch(e){}})}
async function camara(on,cara){const k=K;if(!k||k.cz)return;k.cz=1;try{if(k.cam){k.cam.getTracks().forEach(t=>{t.onended=null;t.stop()});k.cam=null}
  if(on){const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:cara||k.fc||"user",width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24,max:30}}});if(K!==k){st.getTracks().forEach(t=>t.stop());return}k.fc=cara||k.fc||"user";k.cam=st;st.getVideoTracks()[0].onended=()=>{if(K===k&&k.cam===st)camara(false)};gente().forEach(camaraA)}
  else gente().forEach(p=>p.vx&&p.vx.replaceTrack(null).catch(()=>{}))}
 catch(e){if(K===k){gente().forEach(p=>p.vx&&p.vx.replaceTrack(null).catch(()=>{}));msgErr(x("cno"))}}finally{k.cz=0;if(K===k){estado();pinta();ventana()}}}
let W={d:1,y:null,g:false};
window.llGiro=(a,b)=>{const c=document.querySelector("#llw .llwc");if(!c)return;const q=Math.abs(a)+Math.abs(b)<.012;c.style.transform=q?"":`perspective(620px) rotateX(${(-b*9).toFixed(2)}deg) rotateY(${(a*12).toFixed(2)}deg)`;c.firstChild.style.transform=q?"":`translate(${(a*46).toFixed(1)}%,${(b*30).toFixed(1)}%)`};
function ventana(){let e=document.getElementById("llw");const s=can(),G=K?gente().filter(p=>p.cam&&p.vs):[];if(!s||!G.length&&!K.cam){if(e){e.classList.remove("ve");e.querySelectorAll("video").forEach(v=>v.srcObject=null);e.id="";setTimeout(()=>e.remove(),260)}return}
 if(!e){e=document.createElement("div");e.id="llw";e.innerHTML=`<div class="llwc"><i class="llwl" aria-hidden="true"></i><div class="llwg"></div><div class="llwb"><button class="ib" data-a="llgran"></button><button class="ib" data-a="llgira"></button></div></div>`;document.body.appendChild(e);arrastra(e);requestAnimationFrame(()=>e.classList.add("ve"))}
 const z=[...G.map(p=>({k:p.sid,st:p.vs,n:pcNm(quien(s,p.u))})),...(K.cam?[{k:"yo",st:K.cam,n:x("yo"),yo:1}]:[])],g=e.querySelector(".llwg");
 [...g.children].forEach(c=>{if(!z.some(q=>q.k===c.dataset.k)){c.firstChild.srcObject=null;c.remove()}});
 z.forEach(q=>{let c=[...g.children].find(c=>c.dataset.k===q.k);if(!c){c=document.createElement("figure");c.dataset.k=q.k;c.innerHTML='<video playsinline muted autoplay></video><figcaption dir="auto"></figcaption>'}g.appendChild(c);const v=c.firstChild;v.muted=true;if(v.srcObject!==q.st){v.srcObject=q.st;v.play().catch(()=>{})}c.className=q.yo?"yo"+(K.fc==="user"?" es":""):"";const f=c.lastChild;if(f.textContent!==q.n)f.textContent=q.n});
 e.dataset.n=G.length>1?"m":"1";e.classList.toggle("dos",G.length===1&&!!K.cam);e.classList.toggle("gr",W.g);const[b1,b2]=e.querySelectorAll(".llwb button");b1.innerHTML=GRA;b1.setAttribute("aria-label",x("gra2"));b1.setAttribute("aria-pressed",W.g);b2.innerHTML=GIR;b2.setAttribute("aria-label",x("gir"));b2.hidden=!K.cam;coloca(e)}
function limites(e){const t=document.getElementById("lls"),B=[t,document.getElementById("player"),document.getElementById("bar"),document.querySelector(".hnt"),document.querySelector(".tipf")].map(q=>{if(!q||q.hidden)return innerHeight;const r=q.getBoundingClientRect(),c=getComputedStyle(q);return r.height&&c.visibility!=="hidden"&&+c.opacity>.05&&r.top<innerHeight&&r.top>innerHeight*.3?r.top:innerHeight});let a=Math.max(8,parseFloat(getComputedStyle(e).getPropertyValue("--sat"))||0)+56,z=document.querySelector(".bt>.pcbar.llb"),zb=z?z.getBoundingClientRect().bottom+8:0;if(zb<innerHeight*.5)a=Math.max(a,zb);return[a,Math.max(a,Math.min(...B)-e.offsetHeight-8)]}
function coloca(e){if(e._m)return;const[a,b]=limites(e),y=Math.min(b,Math.max(a,W.y==null?b:W.y)),X0=W.d?innerWidth-e.offsetWidth-12:12;e.style.transform=`translate(${X0}px,${Math.round(y)}px)`}
function arrastra(e){let o=null,ux=0,uy=0,gx=0,gy=0,raf=0;const c=e.firstChild,gira=()=>{raf=0;gx+=(ux-gx)*.18;gy+=(uy-gy)*.18;ux*=.86;uy*=.86;llGiro(gx,gy);if(o||Math.abs(gx)+Math.abs(gy)>.01)raf=requestAnimationFrame(gira);else llGiro(0,0)};e.addEventListener("pointerdown",v=>{if(v.target.closest("button"))return;const r=e.getBoundingClientRect();o={x:v.clientX-r.left,y:v.clientY-r.top};e._m=1;e.classList.add("mv");try{e.setPointerCapture(v.pointerId)}catch(q){}});
 e.addEventListener("pointermove",v=>{if(!o)return;ux=Math.max(-1,Math.min(1,ux+(v.movementX||0)/26));uy=Math.max(-1,Math.min(1,uy+(v.movementY||0)/26));if(!raf&&!RMQ.matches)raf=requestAnimationFrame(gira);const[a,b]=limites(e),X1=Math.min(innerWidth-e.offsetWidth-4,Math.max(4,v.clientX-o.x)),y=Math.min(b,Math.max(a,v.clientY-o.y));W.y=y;W.d=X1+e.offsetWidth/2>innerWidth/2?1:0;e.style.transform=`translate(${X1}px,${y}px)`});
 ["pointerup","pointercancel"].forEach(n=>e.addEventListener(n,()=>{if(!o)return;o=null;e._m=0;e.classList.remove("mv");coloca(e)}))}
addEventListener("resize",()=>{const e=document.getElementById("llw");e&&coloca(e)});

async function despierta(){const k=K;if(!k||!navigator.wakeLock||document.hidden)return;try{const w=await navigator.wakeLock.request("screen");if(K===k)k.wl=w;else w.release()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!K||document.hidden)return;despierta();sigue();gente().forEach(p=>{p.au.play().catch(()=>{});if(!unida(p))otraVez(p)});const t=K.mic&&K.mic.getAudioTracks()[0];if(!K.graba&&(!t||t.readyState==="ended"))ponMic().catch(()=>{})});
document.addEventListener("pointerup",()=>{if(!K||!K.toca)return;K.toca=0;gente().forEach(p=>p.au.play().catch(()=>{K&&(K.toca=1)}))},true);
addEventListener("pagehide",()=>{if(K)cuelga()});

const mic0=window.micStream;
if(mic0)window.micStream=async function(){const k=K;if(!k)return mic0.apply(this,arguments);
 k.graba=(k.graba||0)+1;gente().forEach(p=>{p.au.muted=true;p.tx&&p.tx.replaceTrack(null).catch(()=>{})});if(k.mic){k.mic.getTracks().forEach(t=>{t.onended=null;t.stop()});k.mic=null}estado();pinta();
 const vuelve=()=>{if(K!==k)return;k.graba--;if(k.graba>0)return;audSes("play-and-record");ponMic().catch(()=>{}).then(()=>{if(K!==k)return;gente().forEach(p=>{p.au.muted=false;p.au.play().catch(()=>{})});estado();pinta()})};
 let st;try{st=await mic0.apply(this,arguments)}catch(e){vuelve();throw e}
 const iv=setInterval(()=>{if(st.getTracks().every(t=>t.readyState==="ended")){clearInterval(iv);vuelve()}},300);return st};

function linea(){if(!K||K.tl)return;K.tl=setTimeout(()=>{if(!K)return;K.tl=0;let o=null;const s=enSitio()&&song(),h=s&&sheet(),ta=document.getElementById("ta");
  if(h&&!h.oc&&ta){let i=-1;if(document.activeElement===ta){const e=edSel();if(e)i=ta.textContent.slice(0,e[0]).split("\n").length-1}else if(V.cmT&&V.cmT.h===h.id)i=V.cmT.i;else if(K.li&&K.li.h===h.id&&!pcEsc(s))i=K.li.i;
   const l=i>=0&&ta.textContent.split("\n")[i];if(l&&l.trim())o={h:h.id,i,v:l.trim().slice(0,120)}}
  const n=JSON.stringify(o);if(n!==K.ln){K.ln=n;K.li=o;manda("linea",o||{i:-1})}},300)}
document.addEventListener("selectionchange",linea);document.addEventListener("click",()=>K&&linea());
function verso(){const ta=document.getElementById("ta"),z=ta&&ta.parentElement;let c=document.getElementById("llv");
 const s=enSitio()&&song(),h=s&&sheet(),G=h&&!h.oc&&z&&ta.offsetWidth?gente().filter(p=>p.li&&p.li.h===h.id):[];
 if(!G.length){if(c)[...c.children].forEach(e=>e.classList.remove("on"));return}
 if(!c||c.parentElement!==z){if(c)c.remove();c=document.createElement("div");c.id="llv";c.setAttribute("aria-hidden","true");z.insertBefore(c,ta)}
 const T=ta.textContent.split("\n"),O=[];let o=0;T.forEach(l=>{O.push(o);o+=l.length+1});const R=mkReader(ta),oy=ta.offsetTop,ox=ta.offsetLeft,usado=new Map();
 const P=G.map(p=>{const i=comenta.sitio(T,p.li.v,p.li.i),l=i>=0&&T[i];if(!l||!l.trim())return null;const a=O[i]+l.length-l.trimStart().length,e=O[i]+l.trimEnd().length;if(e>R.len)return null;const q=R.rects(a,e);if(!q.length)return null;const n=usado.get(i)||0;usado.set(i,n+1);return{sid:p.sid,q:pcColor(s,letra(s,p.u)),l:Math.min(...q.map(r=>r.l))+ox,r:Math.max(...q.map(r=>r.r))+ox,y:q[0].c-q[0].h/2+oy,b:q[q.length-1].c+q[0].h/2+oy+n*3}}).filter(Boolean);
 [...c.children].forEach(e=>{if(!P.some(p=>p.sid===e.dataset.s)){e.classList.remove("on");if(!K||!K.P.has(e.dataset.s))setTimeout(()=>e.remove(),400)}});
 P.forEach(p=>{let e=[...c.children].find(q=>q.dataset.s===p.sid);if(!e){e=document.createElement("i");e.dataset.s=p.sid;c.appendChild(e)}e.style.cssText=`--q:${p.q};width:${(p.r-p.l+20).toFixed(1)}px;height:${(p.b-p.y+4).toFixed(1)}px;transform:translate(${(p.l-10).toFixed(1)}px,${(p.y-1).toFixed(1)}px)`;requestAnimationFrame(()=>e.classList.add("on"))})}
const cu0=window.comUI;window.comUI=function(){const r=cu0&&cu0.apply(this,arguments);if(K)try{verso()}catch(e){}return r};
const di0=PC._dice;PC._dice=function(s){if(K&&!K.dir&&s&&s.id===K.id)manda("cambio",{});return di0.apply(this,arguments)};
const rp0=window.pcRpc;window.pcRpc=async function(n){const r=await rp0.apply(this,arguments);if(K&&!K.dir&&/^pc_(comentar|com_|proponer|idea_|encarg|hoja_)/.test(n))manda("cambio",{});return r};

const enC=()=>K&&pcAudio&&pcAudioId===K.id;
function pistaDi(a){if(!enC())return;manda("pista",{p:!pcAudio.paused,t:pcAudio.currentTime,r:pcAudioPath},a)}
const pe0=window.pcEnsure;window.pcEnsure=async function(){const a=await pe0.apply(this,arguments);if(a&&!a._ll){a._ll=1;["play","pause","seeked"].forEach(e=>a.addEventListener(e,()=>{if(!K||a!==pcAudio||pcAudioId!==K.id||performance.now()<(K.rem||0))return;K.pi={mia:!a.paused};clearTimeout(K.tp);K.tp=setTimeout(()=>pistaDi(),60)}))}return a};
async function pistaLlega(p,m){const k=K,s=can(),t0=performance.now();if(!s||!s._pc.track_path||m.r!==s._pc.track_path||typeof m.t!=="number"||!isFinite(m.t))return;K.pi={mia:false};
 if(!m.p){if(enC()&&!pcAudio.paused){K.rem=performance.now()+700;pcAudio.pause()}return}
 if(K.graba)return;
 let rtt=0;try{(await p.c.getStats()).forEach(r=>{if(r.type==="candidate-pair"&&r.nominated&&r.currentRoundTripTime)rtt=r.currentRoundTripTime})}catch(e){}
 try{K.rem=performance.now()+6e4;const a=await pcEnsure(k.id,m.r);if(K!==k)return;if(a.readyState<1)await new Promise(r=>{a.addEventListener("loadedmetadata",r,{once:true});setTimeout(r,3000)});
  if(!a.paused&&typeof playing!=="undefined"&&playing)pause();const en=()=>m.t+rtt/2+(performance.now()-t0)/1000;
  if(a.paused||Math.abs(a.currentTime-en())>.18){a.currentTime=Math.min(en(),(a.duration||1e9)-.05)}
  if(a.paused){try{if(typeof playing!=="undefined"&&playing)pause()}catch(e){}a.volume=1;await a.play();if(Math.abs(a.currentTime-en())>.12)a.currentTime=en()}}
 catch(e){}finally{if(K===k)K.rem=performance.now()+700}}

const letra=(s,u)=>((s._pc.gente||[]).find(m=>m.uid===u)||{}).letra;
const quien=(s,u)=>u===UID?S.artist||{}:pcDeUid(s,u);
const cara=(s,u,c,sid)=>{const p=quien(s,u);return`<i class="llc${c||""}"${sid?` data-s="${sid}"`:""} style="--q:${pcColor(s,letra(s,u))}">${avIn(pcOkPh(p.photo)?p.photo:"",p.name||p.handle||"",ic("user"))}</i>`};
const caras=s=>{const G=gente(),v=G.slice(0,G.length>3?2:3);return`<span class="llcs">${v.length?v.map(p=>cara(s,p.u,p.mudo?" mu":"",p.sid)).join(""):cara(s,(pcOtros(s)[0]||{}).uid," es")}${G.length>v.length?`<em>+${G.length-v.length}</em>`:""}</span>`};
const texto=s=>{const G=gente(),g=G.find(p=>p.graba);if(K.graba)return x("gra");if(g)return x("gr2",pcNm(quien(s,g.u)));if(K.est!=="ok")return x("con");if(!G.length)return x("esp");if(!G.some(unida))return x(G.some(p=>p.ya)?"sin":"con");return hms(Date.now()-K.t0)};
const nombres=s=>{const G=gente();return G.length?pcLista(G.map(p=>pcNm(quien(s,p.u)))):pcNoms(s)};
const falta=s=>(s._pc.gente||[]).filter(m=>m.uid&&m.uid!==UID&&m.estado==="active"&&(m.p||{}).account_type==="listener"&&pcPm(m)!=="lee"&&!gente().some(p=>p.u===m.uid));
const botones=(s,f)=>`${s===K.dir&&K.listo&&gente().length&&gente().length<6?`<button class="ib" data-a="llmas" aria-label="${esc(x("mas"))}">${ic("plus")}</button>`:""}${!f&&K.listo&&falta(s)[0]&&!(K.inv||{})[falta(s)[0].uid]?`<button class="ib" data-a="llinv" data-v="${falta(s)[0].uid}" aria-label="${esc(x("inv",pcNm(falta(s)[0].p)))}">${ic("plus")}</button>`:""}${!f&&s._pc.track_path?`<span class="llp" data-pcplayer="${s.id}"><button class="ib" data-a="pcxtrack" data-id="${s.id}" data-path="${esc(s._pc.track_path)}" aria-label="${pct("trackPlay")}">${ic("play")}</button></span>`:""}<button class="ib llm${K.mudo?" no":""}" data-a="llmudo" aria-pressed="${!!K.mudo}" aria-label="${esc(x(K.mudo?"mn":"mu"))}">${K.mudo?MNO:MIC}</button><button class="ib llc0${K.cam?" on":""}" data-a="llcam" aria-pressed="${!!K.cam}" aria-label="${esc(x(K.cam?"can":"cam"))}">${K.cam?CAM:CNO}</button><button class="ib llf" data-a="llfin" aria-label="${esc(x("fin"))}">${FIN}</button>`;
const bar0=window.pcBar;
window.pcBar=s=>{
 if(K&&K.id===s.id)return`<div class="pcbar llb">${caras(s)}<span class="sm1"><b dir="auto">${esc(nombres(s))}</b><span class="mut llt" role="status">${esc(texto(s))}</span><span data-pcsv="${s.id}" hidden></span></span><span class="llac">${botones(s)}</span></div>`;
 const h=bar0(s);if(!puede()||s._pc.status!=="active"||!pcCom(s))return h;const v=VIVA[s.id];
 if(v){const o=v.gente.filter(u=>u!==UID),n=o.length?pcLista(o.map(u=>pcNm(quien(s,u)))):x("yo");return`<div class="pcbar llb lle"><span class="llcs">${(o.length?o:[UID]).slice(0,3).map(u=>cara(s,u,"")).join("")}</span><span class="sm1"><b dir="auto">${esc(n)}</b><span class="mut" dir="auto">${esc(x("te",n).replace(n,"").trim().replace(/^./,c=>c.toUpperCase()))}</span><span data-pcsv="${s.id}" hidden></span></span><span class="llac"><button class="pill sm pri2" data-a="llama" data-id="${s.id}">${TEL}${esc(x("en"))}</button></span></div>`}
 return window.esPro&&esPro()&&!LST()&&pcOtros(s).some(m=>m.estado==="active")?h.replace('<span class="pcacts">',()=>`<button class="ib llt0" data-a="llama" data-id="${s.id}" aria-label="${esc(x("ll"))}">${TEL}</button><span class="pcacts">`).replace(/<button class="pill sm" data-a="pcxprop"( data-id="[^"]*")>(<svg[\s\S]*?<\/svg>)[^<]*<\/button>/,(q,a,b)=>`<button class="ib llt0" data-a="pcxprop"${a} aria-label="${esc(pct("propPub"))}">${b}</button>`):h};
function pinta(){const s=V.name==="song"&&V.id&&PC.get(V.id),y=document.querySelector(".bt>.pcbar");
 if(s&&y&&!(y.contains(document.activeElement)&&y.querySelector("input"))){const q=y.querySelector("[data-pcsv]"),n=q?q.textContent:"",a=document.activeElement&&y.contains(document.activeElement)&&document.activeElement.dataset.a,h=pcBar(s);if(y._h!==h){y.outerHTML=h;const z=document.querySelector(".bt>.pcbar");z._h=h;if(n&&!/llb/.test(h))pcSv(s.id,n);if(a){const b=z.querySelector(`[data-a="${a}"]`);b&&b.focus({preventScroll:true})}pcPlayerPaint()}}
 tira()}
let ro=null;
function tira(){let e=document.getElementById("lls");const s=K&&!enSitio()&&can();const tt=document.getElementById("toast");if(!s){if(e){e.remove();if(ro)ro.disconnect();if(tt)tt.style.marginBottom=""}return}
 const h=`<button class="llir" data-a="llir" aria-label="${esc(x(K.dir?"per":"ir"))}">${caras(s)}<span class="sm1"><b dir="auto">${esc(K.dir?nombres(s):s.title||t("untitled"))}</b><span class="mut llt" role="status">${esc(texto(s))}</span></span></button><span class="llac">${botones(s,1)}</span>`;
 if(!e){e=document.createElement("div");e.id="lls";document.body.appendChild(e);if(tt)tt.style.marginBottom="66px";ro=ro||new ResizeObserver(()=>situa());[document.getElementById("player"),document.getElementById("bar")].forEach(q=>q&&ro.observe(q))}
 const k=h.replace(/<span class="mut llt".*?<\/span>/,"");if(e._h!==k){e._h=k;e.innerHTML=h}situa()}
function situa(){const e=document.getElementById("lls");if(!e)return;const H=innerHeight,y=[document.getElementById("player"),document.getElementById("bar"),document.querySelector(".tipf")].map(q=>{if(!q||q.hidden)return H;const r=q.getBoundingClientRect(),c=getComputedStyle(q);return r.height&&c.visibility!=="hidden"&&+c.opacity>.05&&r.top<H?r.top:H}),b=Math.round(H-Math.min(...y))+8;if(e._b!==b){e._b=b;e.style.bottom=b+"px"}}
const st0=situa;situa=function(){st0();const w=document.getElementById("llw");w&&coloca(w)};
let D=null,seg=0;
function tic(){if(!K)return;const s=can();if(!s){cuelga("aca");return}if(document.hidden)return;
 gente().forEach(p=>{let n=0;try{const r=p.c.getReceivers()[0],q=r&&r.getSynchronizationSources&&r.getSynchronizationSources()[0];n=q&&q.audioLevel||0}catch(e){}const h=!p.mudo&&n>.012;p.ha=h?performance.now():p.ha||0;document.querySelectorAll(`.llc[data-s="${p.sid}"]`).forEach(e=>e.classList.toggle("ha",performance.now()-p.ha<450))});
 if(K.an&&!K.mudo&&!K.graba){D=D||new Uint8Array(512);K.an.getByteTimeDomainData(D);let m=0;for(const v of D)m=Math.max(m,Math.abs(v-128));if(m>6)K.ha=performance.now()}
 document.querySelectorAll(".llm").forEach(b=>b.classList.toggle("ha",!K.mudo&&!K.graba&&performance.now()-(K.ha||0)<450));
 if(enC()&&!pcAudio.paused){const o=gente().some(p=>performance.now()-(p.ha||0)<900)||performance.now()-(K.ha||0)<900,v=pcAudio.volume,q=o?.35:1;if(Math.abs(v-q)>.02)pcAudio.volume=Math.max(0,Math.min(1,v+Math.sign(q-v)*Math.min(.16,Math.abs(q-v))))}
 if(++seg%6===0){const v=texto(s);document.querySelectorAll(".llt").forEach(e=>{if(e.textContent!==v)e.textContent=v});if(!enSitio()!==!!document.getElementById("lls"))pinta();situa();if(seg%30===0&&K.pi&&K.pi.mia)pistaDi()}}
async function mira(s){if(!s||!s._pc||s._pc.status!=="active"||!pcCom(s)||!puede()||K&&K.id===s.id)return;try{const v=await rpc("pc_llamada",{p_id:s.id});if(v&&v.gente)VIVA[s.id]=v;else delete VIVA[s.id];clearTimeout(mira.t);if(v&&v.gente)mira.t=setTimeout(()=>{if(V.name==="song"&&V.id===s.id)mira(s)},20000);if(V.name==="song"&&V.id===s.id)pinta()}catch(e){}}
const cm0=window.comMira;window.comMira=function(s,at){if(s&&s._llat!==at){s._llat=at;mira(s)}return cm0&&cm0.apply(this,arguments)};
let ab="";const re0=window.render;window.render=function(){const r=re0.apply(this,arguments);const s=V.name==="song"&&V.id&&PC.get(V.id),k=s?s.id:"";if(k!==ab){ab=k;if(s)mira(s)}if(K){tira();linea();setTimeout(situa,90);setTimeout(situa,450);requestAnimationFrame(()=>{try{verso()}catch(e){}})}return r};
Object.assign(A,{llama:id=>entra(id),llfin:()=>cuelga(),
 llmudo:()=>{if(!K)return;K.mudo=!K.mudo;const t=K.mic&&K.mic.getAudioTracks()[0];if(t)t.enabled=!K.mudo;estado();pinta()},
 llcam:()=>camara(!(K&&K.cam)),llgira:()=>camara(true,K&&K.fc==="user"?"environment":"user"),llgran:()=>{W.g=!W.g;ventana();caudal();estado()},
 llinv:async(id,u)=>{const k=K,s=can();if(!k||!s)return;try{await rpc("pc_llamada_invitar",{p_id:k.id,p_user:u});(k.inv=k.inv||{})[u]=1;try{window.pushPing&&pushPing(null,"pc")}catch(e){}msgOk(x("ivd",pcNm(quien(s,u))));pinta()}catch(e){msgErr(pcErr(e))}},
 llir:()=>{const s=can();if(!s)return;if(K.dir){const m=pcOtros(s)[0];if(m&&m.p.handle&&window.lyricOpenPub)lyricOpenPub(m.p.handle,false);return}V.modal=false;modal();openSong(s.id)}});

const abierto=()=>!!(window.esPro&&esPro())&&pcSigned();
let QQ=null,TB=null,SN=null,tono=null;
const poner=v=>{QQ=Array.isArray(v)?v:[];escucha()};
async function carga(){if(!abierto()||QQ)return;try{poner(await rpc("ll_ver"))}catch(e){}suena()}
async function escucha(){const q=QQ&&QQ.length&&!document.hidden&&abierto();if(!q){if(TB){const c=TB;TB=null;try{pcCli().removeChannel(c)}catch(e){}}return}
 if(TB||!pcCli().realtime)return;TB=1;try{const s=await pcCli().auth.getSession(),k=s&&s.data&&s.data.session&&s.data.session.access_token;if(!k){TB=null;return}pcCli().realtime.setAuth(k);
  TB=pcCli().channel("timbre:"+UID,{config:{private:true}}).on("broadcast",{event:"timbre"},m=>{const p=m.payload||{};if(p.k==="fin"&&SN&&SN.id===p.id)calla();else if(p.k==="suena")suena()});TB.subscribe()}catch(e){TB=null}}
document.addEventListener("visibilitychange",()=>{escucha();if(!document.hidden&&abierto())suena()});
async function suena(){if(!pcSigned())return;clearTimeout(suena.t);try{const v=await rpc("ll_suena"),m=(v||[]).find(q=>!K||K.id!==q.id);if(!m){calla();return}
  if(!SN||SN.id!==m.id){calla();SN=m;tarjeta();timbre()}suena.t=setTimeout(suena,Math.min(5000,Math.max(800,m.queda*1000+200)))}catch(e){if(SN)suena.t=setTimeout(suena,4000)}}
function calla(){clearTimeout(suena.t);if(tono){clearInterval(tono.i);try{tono.c.close()}catch(e){}tono=null}try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}SN=null;const e=document.getElementById("lltj");if(e){e.id="";e.classList.remove("ve");e.classList.add("llva");setTimeout(()=>e.remove(),280)}}
function nota(c,f,t0,g){[1,3.98].forEach((m,i)=>{const o=c.createOscillator(),a=c.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(0,t0);a.gain.linearRampToValueAtTime(g/(i?7:1),t0+.012);a.gain.exponentialRampToValueAtTime(.0001,t0+(i?.35:1.5));o.connect(a).connect(c.destination);o.start(t0);o.stop(t0+1.6)})}
function toca1(F,g,cada){try{const C=window.AudioContext||window.webkitAudioContext,c=new C(),d=()=>{if(c.state!=="running"){c.resume().catch(()=>{});return}F.forEach((f,i)=>nota(c,f,c.currentTime+.03+i*.19,g))};d();setTimeout(d,250*(c.state==="running"?1e6:1));return{c,i:setInterval(d,cada)}}catch(e){return null}}
function timbre(){if(TK&&TK.rec||K)return;tono=toca1([659.26,987.77,880],.16,2600);try{window.tacto&&tacto.on()&&navigator.vibrate&&navigator.vibrate([240,140,240])}catch(e){}}
function suenaMarca(k){const z=toca1([440,554.37],.05,3200);if(!z)return;const f=()=>{clearInterval(z.i);clearInterval(k.tm2);z.c.close().catch(()=>{})};k.tm2=setInterval(()=>{if(K!==k||gente().length)f()},200)}
const foto=(p,c)=>`<i class="llc${c||""}" style="--q:var(--ac)">${avIn(pcOkPh(p.photo)?p.photo:"",p.name||p.handle||"",ic("user"))}</i>`;
function tarjeta(){const m=SN;let e=document.getElementById("lltj");if(e)e.remove();e=document.createElement("div");e.id="lltj";e.setAttribute("role","alertdialog");e.setAttribute("aria-label",(m.name||"@"+m.handle)+" "+x(m.n>1?"llg":"lla"));if(L===3)e.dir="rtl";
 e.innerHTML=`<div class="llwc">${foto(m)}<span class="sm1"><b dir="auto">${esc(m.name||"@"+m.handle)}</b><span class="mut">${esc(x(m.n>1?"llg":"lla"))}</span></span><button class="ib llf" data-a="llno" aria-label="${esc(x("rec"))}">${FIN}</button><button class="ib llsi" data-a="llsi" aria-label="${esc(x("con2"))}">${TEL}</button></div>`;
 document.body.appendChild(e);requestAnimationFrame(()=>e.classList.add("ve"))}
window.llAjuste=()=>{if(!abierto())return"";if(!QQ)carga().then(()=>{if(QQ&&V.name==="settings")render()});const q=QQ||[];return`<div class="card bkc"><div class="bkh"><span class="sic" style="--c:#4f9d74">${TEL}</span><b>${esc(x("aj"))}</b></div><p class="mut bkl">${esc(x("ajd"))}</p><div class="llaj">${["sigo","colabora","artistas","oyentes"].map(k=>swR("llquien",k,esc(x("q_"+k)),"",q.includes(k))).join("")}</div><p class="mut bkl">${q.length?"":esc(x("ajn"))+" "}${esc(x("ajc"))}</p></div>`};
window.llPerfil=(p,b)=>{if(!b||!p||!abierto()||p.user_id===UID||!puede())return;rpc("ll_puedo",{p_user:p.user_id}).then(v=>{if(!v||!b.isConnected||b.parentElement.querySelector(".llpf"))return;const e=document.createElement("button");e.className="pill pubfol llpf";e.innerHTML=TEL+esc(x("ll"));e.onclick=()=>{if(K&&K.dir&&K.dir._pc.gente.some(g=>g.uid===p.user_id))return;entra("",{a:p.user_id,p:{u:p.user_id,name:p.name,handle:p.handle,photo:p.photo,account_type:p.account_type}})};b.insertAdjacentElement("afterend",e)}).catch(()=>{})};
let LI=null;
window.IDM=Object.assign(window.IDM||{},{llmas:m=>{const d=K&&K.dir,G=d?(LI||[]).filter(p=>!gente().some(g=>g.u===p.u)):[];m.innerHTML=`<div class="sheet"><div class="sh"><span class="sm1"><b>${esc(x("mas"))}</b></span><button class="ib" data-a="close" aria-label="${esc(t("close"))}">${ic("x")}</button></div>${LI?G.length?`<div class="llli">${G.map(p=>`<div class="llpe">${foto(p)}<span class="sm1"><b dir="auto">${esc(p.name||"@"+p.handle)}</b><span class="mut" dir="auto">@${esc(p.handle||"")}</span></span><button class="ib llt0" data-a="llinvd" data-v="${p.u}" ${(K.inv||{})[p.u]?"disabled":""} aria-label="${esc(x("inv",p.name||"@"+p.handle))}">${(K.inv||{})[p.u]?ic("check"):TEL}</button></div>`).join("")}</div>`:`<p class="mut">${esc(x("mav"))}</p>`:`<p class="mut">…</p>`}</div>`}});
Object.assign(A,{
 llno:()=>{const m=SN;calla();if(m)rpc("ll_rechazar",{p_id:m.id}).catch(()=>{})},
 llsi:()=>{const m=SN;if(!m)return;calla();entra(m.id,{id:m.id,p:m})},
 llquien:async(id,v)=>{if(!QQ)return;const a=QQ,n=a.includes(v)?a.filter(q=>q!==v):[...a,v];QQ=n;render();try{poner(await rpc("ll_poner",{p_quien:n}))}catch(e){QQ=a;msgErr(pcErr(e));render()}},
 llmas:()=>{if(!K||!K.dir)return;LI=null;V.modal="llmas";modal();rpc("ll_lista").then(v=>{LI=v||[]},()=>{LI=[]}).then(()=>{if(V.modal==="llmas")modal()})},
 llinvd:async(id,u)=>{const k=K;if(!k||!k.dir)return;try{await rpc("ll_invitar",{p_id:k.id,p_user:u});(k.inv=k.inv||{})[u]=1;const p=(LI||[]).find(q=>q.u===u);ponGente(k.dir,p&&[p]);try{window.pushPing&&pushPing(u,"ll_call",null,k.id)}catch(e){}if(V.modal==="llmas")modal()}catch(e){const m=String(e&&e.message||"");msgErr(x(/ocup/.test(m)?"eoc":/espera/.test(m)?"ees":/llena/.test(m)?"lle":"eno"))}}});
const kt0=window.ixKindTxt;window.ixKindTxt=k=>k==="ll_call"?x("av"):kt0?kt0(k):"";
const xn0=A.ixnotice;if(xn0)A.ixnotice=function(id,v){suena();return xn0.apply(this,arguments)};
try{navigator.serviceWorker&&navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.t==="llama"){suena();const s=V.name==="song"&&V.id&&PC.get(V.id);if(s)mira(s)}})}catch(e){}
{let n=0;const i=setInterval(()=>{n++;if(pcSigned()&&window.esPro&&(esPro()||n>20)||n>60){clearInterval(i);carga()}},1500)}
window.llamada={suena,get sn(){return SN},get k(){return K},entra,cuelga,mira,verso};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
if(typeof document==="undefined"||!window.pushState)return;
const X={
 inv:["¿Te avisamos cuando responda?","Want to know when they reply?","对方回复时通知你？","هل ننبّهك عند الرد؟","Mau diberi tahu saat dibalas?","On te prévient de la réponse ?","Ti avvisiamo quando risponde?"],
 en:["¿Te avisamos cuando haya cambios?","Want to know when something changes?","有变化时通知你？","هل ننبّهك عند أي تغيير؟","Mau diberi tahu saat ada perubahan?","On te prévient des changements ?","Ti avvisiamo quando ci sono novità?"],
 d:["Sabrás al momento si alguien acepta, comenta, vota o propone publicar, aunque tengas Lyricist cerrada.","You’ll know right away if someone accepts, comments, votes or proposes publishing, even with Lyricist closed.","即使关闭 Lyricist，有人接受、评论、投票或提议发布时，你也会立即知道。","ستعرف فورًا إذا قبل أحد أو علّق أو صوّت أو اقترح النشر، حتى وLyricist مغلق.","Kamu langsung tahu saat ada yang menerima, berkomentar, memilih, atau mengusulkan terbit, meski Lyricist ditutup.","Tu sauras tout de suite si quelqu’un accepte, commente, vote ou propose de publier, même avec Lyricist fermé.","Saprai subito se qualcuno accetta, commenta, vota o propone di pubblicare, anche con Lyricist chiusa."],
 di:["En iPhone, los avisos llegan cuando Lyricist está en tu pantalla de inicio. Ponla ahí, ábrela y actívalos en Ajustes.","On iPhone, alerts arrive once Lyricist is on your home screen. Add it, open it and turn them on in Settings.","在 iPhone 上，需先将 Lyricist 添加到主屏幕。添加后打开它，并在设置中开启通知。","على iPhone تصل التنبيهات بعد إضافة Lyricist إلى الشاشة الرئيسية. أضفه وافتحه ثم فعّلها من الإعدادات.","Di iPhone, pemberitahuan tiba setelah Lyricist ada di layar utama. Tambahkan, buka, lalu aktifkan di Pengaturan.","Sur iPhone, les alertes arrivent quand Lyricist est sur ton écran d’accueil. Ajoute-la, ouvre-la et active-les dans Réglages.","Su iPhone gli avvisi arrivano quando Lyricist è nella schermata Home. Mettila lì, aprila e attivali in Impostazioni."],
 si:["Sí, avísame","Yes, notify me","好，通知我","نعم، نبّهني","Ya, beri tahu","Oui, préviens-moi","Sì, avvisami"],
 co:["Cómo ponerla","Show me how","查看方法","كيف أضيفه","Lihat caranya","Voir comment","Come si fa"],
 no:["Ahora no","Not now","暂时不用","ليس الآن","Nanti saja","Pas maintenant","Non ora"],
 q:["Qué quieres recibir","What you want to receive","选择接收内容","ما الذي تريد تلقيه","Yang ingin kamu terima","Ce que tu veux recevoir","Cosa vuoi ricevere"],
 colab:["Colaboraciones","Collaborations","合作","التعاونات","Kolaborasi","Collaborations","Collaborazioni"],
 colabd:["Invitaciones, comentarios, votos, encargos y publicar","Invites, comments, votes, tasks and publishing","邀请、评论、投票、任务与发布","الدعوات والتعليقات والتصويت والمهام والنشر","Undangan, komentar, suara, tugas, dan terbit","Invitations, commentaires, votes, tâches et publication","Inviti, commenti, voti, incarichi e pubblicazione"],
 duelos:["Duelos, opiniones y beats","Duels, feedback and beats","对决、意见与伴奏","المبارزات والآراء والإيقاعات","Duel, masukan, dan beat","Duels, avis et beats","Duelli, pareri e beat"],
 duelosd:["Cuando alguien te reta, te responde o usa tu beat","When someone challenges you, replies or uses your beat","有人挑战你、回复你或使用你的伴奏时","عندما يتحداك أحد أو يرد عليك أو يستخدم إيقاعك","Saat ada yang menantang, membalas, atau memakai beat-mu","Quand on te défie, te répond ou utilise ton beat","Quando qualcuno ti sfida, ti risponde o usa il tuo beat"],
 sigo:["Artistas que sigues","Artists you follow","你关注的艺人","الفنانون الذين تتابعهم","Artis yang kamu ikuti","Artistes que tu suis","Artisti che segui"],
 sigod:["Como mucho un aviso al día de cada artista","At most one alert a day per artist","每位艺人每天最多一条","تنبيه واحد يوميًا كحد أقصى لكل فنان","Maksimal satu pemberitahuan per artis per hari","Une alerte par jour et par artiste au maximum","Al massimo un avviso al giorno per artista"],
 reac:["Reacciones y seguidores","Reactions and followers","反应与关注者","التفاعلات والمتابعون","Reaksi dan pengikut","Réactions et abonnés","Reazioni e follower"],
 reacd:["Todo junto en un solo resumen al día","All together in one daily summary","合并为每天一条汇总","كلها معًا في ملخص يومي واحد","Semua dalam satu ringkasan per hari","Le tout dans un seul résumé par jour","Tutto insieme in un solo riepilogo al giorno"],
 semana:["Resumen de la semana","Weekly summary","每周汇总","ملخص الأسبوع","Ringkasan mingguan","Résumé de la semaine","Riepilogo della settimana"],
 semanad:["Los domingos: canciones nuevas de artistas que aún no sigues","On Sundays: new songs from artists you don’t follow yet","每周日：你尚未关注的艺人的新歌","كل أحد: أغانٍ جديدة لفنانين لا تتابعهم بعد","Setiap Minggu: lagu baru dari artis yang belum kamu ikuti","Le dimanche : nouvelles chansons d’artistes que tu ne suis pas encore","La domenica: canzoni nuove di artisti che non segui ancora"],
 altas:["Personas nuevas","New people","新用户","أشخاص جدد","Orang baru","Nouvelles personnes","Persone nuove"],
 altasd:["Solo para ti: cuántas han llegado hoy","Only for you: how many joined today","仅你可见：今天新增人数","لك وحدك: كم شخصًا انضم اليوم","Hanya untukmu: berapa yang bergabung hari ini","Rien que pour toi : combien sont arrivées aujourd’hui","Solo per te: quante sono arrivate oggi"]};
const x=k=>{const a=X[k],i=S.lang|0;return a[i]||a[0]};
const G=["colab","duelos","sigo","reac","altas"],KEY="lyricist-avisos-pide",DIAS=14;
const no=()=>Array.isArray(S.pushNo)?S.pushNo:[],si=()=>Array.isArray(S.pushSi)?S.pushSi:[];
const jefe=()=>{try{return AD.admin===true}catch(e){return false}};
const act=g=>g==="semana"?si().includes(g):!no().includes(g);
window.avisaQue=()=>`<div class="avq"><b>${x("q")}</b>${["colab","duelos","sigo","reac","semana"].concat(jefe()?["altas"]:[]).map(g=>swR("avisag",g,x(g),x(g+"d"),act(g))).join("")}</div>`;
let mo="inv",ios=false;
window.avisaPide=async m=>{try{
  const st=await pushState();if(st!=="off"&&st!=="ios")return;
  if(Date.now()-(+localStorage.getItem(KEY)||0)<DIAS*864e5)return;
  let n=0;const va=()=>{if(V.modal||document.querySelector(".xov.in")){if(n++<12)setTimeout(va,800);return}
    localStorage.setItem(KEY,String(Date.now()));mo=m==="en"?"en":"inv";ios=st==="ios";V.modal="avisa";modal()};setTimeout(va,1400);
}catch(e){}};
const hoja=m=>{m.innerHTML=`<div class="sheet avp"><span class="avc" aria-hidden="true">${ic("bell")}</span><h3>${x(mo)}</h3><p>${x(ios?"di":"d")}</p><div class="avb"><button type="button" class="pri" data-a="${ios?"avisains":"avisasi"}">${x(ios?"co":"si")}</button><button type="button" class="pill" data-a="mclose">${x("no")}</button></div></div>`};
window.IDM=Object.assign(window.IDM||{},{avisa:hoja});
let yo=0;
Object.assign(A,{
 avisasi:async()=>{if(yo)return;yo=1;try{const r=await pushEnable();V.modal=false;modal();if(r==="on")msgOk(t("pushDone"));else if(r==="denied")msg(t("pushDenied"));window.pushPinta&&pushPinta()}catch(e){msgErr(t("pushErr"))}finally{yo=0}},
 avisains:()=>{V.modal=false;modal();setTimeout(()=>{try{instGo()}catch(e){}},320)},
 avisag:(id,v,b)=>{const on=!act(v);if(v==="semana")S.pushSi=on?["semana"]:[];else if(G.includes(v)){const a=no().filter(g=>G.includes(g));S.pushNo=on?a.filter(g=>g!==v):[...a,v]}else return;save();const q=b||document.querySelector(`[data-a="avisag"][data-v="${v}"]`);if(q){q.classList.toggle("on",on);q.setAttribute("aria-checked",on)}}
});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
if(typeof document==="undefined"||!window.TONO||!/Android/i.test(navigator.userAgent||""))return;
const X={
 t:["Tono de pantalla","Screen tone","屏幕色调","لون الشاشة","Rona layar","Teinte de l’écran","Tono dello schermo"],
 d:["Si ves la madera muy roja o los colores muy vivos, baja el tono. Tus portadas se guardan igual.","If the wood looks too red or colours too vivid, tone them down. Your covers are saved unchanged.","如果木纹偏红或颜色过艳，可调低色调。你的封面保存时不受影响。","إذا بدا الخشب شديد الحمرة أو الألوان زاهية جدًا فخفّف اللون. تُحفظ أغلفتك كما هي.","Jika kayu tampak terlalu merah atau warna terlalu mencolok, turunkan ronanya. Sampulmu tetap tersimpan apa adanya.","Si le bois paraît trop rouge ou les couleurs trop vives, baisse la teinte. Tes pochettes sont enregistrées sans changement.","Se vedi il legno molto rosso o i colori molto accesi, abbassa il tono. Le tue copertine si salvano uguali."],
 n0:["Original","Original","原始","الأصلي","Asli","Originale","Originale"],
 n1:["Suave","Soft","柔和","ناعم","Lembut","Douce","Morbido"],
 n2:["Más suave","Softer","更柔和","أنعم","Lebih lembut","Plus douce","Più morbido"],
 n3:["Muy suave","Softest","最柔和","الأنعم","Paling lembut","Très douce","Molto morbido"],
 q:["¿Ves los colores muy rojos o muy vivos?","Do colours look too red or too vivid?","颜色看起来偏红或过艳？","هل تبدو الألوان شديدة الحمرة أو الزهو؟","Warna tampak terlalu merah atau mencolok?","Les couleurs te semblent trop rouges ou trop vives ?","Vedi i colori molto rossi o molto accesi?"],
 a:["Ajustar","Adjust","调整","ضبط","Atur","Régler","Regola"]};
const x=k=>{const a=X[k],i=S.lang|0;return a[i]||a[0]},K="lyricist-tono",KP="lyricist-tono-pide",R=document.documentElement;
window.tonoCard=()=>`<div class="card"><b>${x("t")}</b><div class="fsr tnr" role="group" aria-label="${x("t")}">${[0,1,2,3].map(i=>`<button type="button" class="fsb${i===TONO.v?" on":""}" data-a="tono" data-v="${i}" aria-pressed="${i===TONO.v}">${x("n"+i)}</button>`).join("")}</div><p class="mut">${x("d")}</p></div>`;
let q=0;
A.tono=(id,v)=>{v=+v;if(!(v in TONO.N))return;try{localStorage.setItem(K,String(v))}catch(e){}pon(v)};
const pon=v=>{const de=TONO.v;TONO.v=v;
  clearTimeout(q);if(!RMQ.matches){R.style.filter=TONO.css(de)||"saturate(1) hue-rotate(0deg)";void R.offsetHeight;R.style.transition="filter .4s ease"}
  R.style.filter=TONO.css(v)||(RMQ.matches?"":"saturate(1) hue-rotate(0deg)");
  q=setTimeout(()=>{R.style.transition="";R.style.filter=TONO.css(v)},RMQ.matches?0:460);
  try{const c=getComputedStyle(R).getPropertyValue("--stb").trim();if(c)stbMeta(c)}catch(e){}
  document.querySelectorAll('[data-a="tono"]').forEach(b=>{const on=+b.dataset.v===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})};
A.tonover=()=>{V.sset="disp";A.tab(null,"settings");V.sset="disp";render();setTimeout(()=>{const e=document.querySelector(".tnr");e&&e.scrollIntoView({block:"center",behavior:RMQ.matches?"auto":"smooth"})},350)};
const samsung=async()=>{const u=navigator.userAgent;if(/SamsungBrowser|\bSM-[A-Z]\d/i.test(u))return true;
  try{const h=await navigator.userAgentData.getHighEntropyValues(["model"]);return/^(SM-|Galaxy)/i.test(h.model||"")}catch(e){return false}};
if(!TONO.sam)samsung().then(s=>{if(!s)return;TONO.sam=true;try{localStorage.setItem("lyricist-sam","1");if(localStorage.getItem(K)===null)pon(2)}catch(e){}});
window.tonoPide=async()=>{try{if(localStorage.getItem(K)!==null||Date.now()-(+localStorage.getItem(KP)||0)<30*864e5||!await samsung())return false;
  if(V.modal||V.name!=="home"||document.hidden||/^(TEXTAREA|INPUT)$/.test((document.activeElement||{}).tagName||"")||GUEST)return false;
  localStorage.setItem(KP,String(Date.now()));msg(x("q"),()=>A.tonover(),x("a"));return true}catch(e){return false}};
let n=0;const iv=setInterval(async()=>{if(await tonoPide()||++n>10)clearInterval(iv)},25000);
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
const T={
 tab:["Ventas","Sales","交易","المبيعات","Penjualan","Ventes","Vendite"],
 vender:["Vender este beat","Sell this beat","出售这个伴奏","بِع هذا الإيقاع","Jual beat ini","Vendre ce beat","Vendi questo beat"],
 venderH:["En el mercado sonará solo un adelanto. El beat entero queda guardado hasta que confirmes que te han pagado.","The market plays only a preview. The full beat stays locked until you confirm you’ve been paid.","市场里只能试听片段。在你确认收款之前，完整伴奏一直锁定。","في السوق يُسمع مقطع قصير فقط. يبقى الإيقاع كاملًا مقفلًا حتى تؤكد أنك قبضت.","Di pasar hanya terdengar cuplikan. Beat utuh terkunci sampai kamu memastikan sudah dibayar.","Le marché ne joue qu’un extrait. Le beat complet reste verrouillé jusqu’à ce que tu confirmes le paiement.","Nel mercato suonerà solo un’anteprima. Il beat intero resta custodito finché non confermi che ti hanno pagato."],
 precio:["Precio","Price","价格","السعر","Harga","Prix","Prezzo"],moneda:["Moneda","Currency","货币","العملة","Mata uang","Devise","Valuta"],
 lic:["Licencia","Licence","授权","الترخيص","Lisensi","Licence","Licenza"],
 uso:["Uso, puedes venderlo más veces","Lease, you can sell it again","普通授权，可多次出售","استخدام، يمكنك بيعه مرات أخرى","Lisensi pakai, bisa dijual lagi","Utilisation, tu peux le revendre","Uso, puoi venderlo più volte"],
 excl:["Exclusiva, se vende una sola vez","Exclusive, sold only once","独家授权，只卖一次","حصري، يباع مرة واحدة","Eksklusif, hanya dijual sekali","Exclusive, vendue une seule fois","Esclusiva, si vende una sola volta"],
 usoC:["Licencia de uso","Lease","普通授权","ترخيص استخدام","Lisensi pakai","Licence d’utilisation","Licenza d’uso"],exclC:["Exclusiva","Exclusive","独家授权","حصري","Eksklusif","Exclusive","Esclusiva"],
 desde:["El adelanto empieza en el segundo","Preview starts at second","试听从第几秒开始","يبدأ المقطع من الثانية","Cuplikan mulai di detik","L’extrait commence à la seconde","L’anteprima inizia al secondo"],
 prep:["Preparando el adelanto…","Preparing the preview…","正在准备试听片段…","جارٍ تجهيز المقطع…","Menyiapkan cuplikan…","Préparation de l’extrait…","Preparazione dell’anteprima…"],
 malPrecio:["Escribe un precio válido.","Enter a valid price.","请输入有效价格。","اكتب سعرًا صحيحًا.","Tulis harga yang benar.","Écris un prix valide.","Scrivi un prezzo valido."],
 sinDec:["Esa moneda no usa decimales.","That currency has no decimals.","该货币没有小数。","هذه العملة بلا كسور.","Mata uang itu tanpa desimal.","Cette devise n’a pas de décimales.","Questa valuta non usa decimali."],
 faltaCobro:["Primero di cómo quieres cobrar.","First add how you want to be paid.","请先填写收款方式。","حدّد أولًا كيف تريد أن تقبض.","Isi dulu cara kamu dibayar.","Indique d’abord comment tu veux être payé.","Prima indica come vuoi essere pagato."],
 ponCobro:["Cómo cobro","How I get paid","我的收款方式","كيف أقبض","Cara saya dibayar","Comment je suis payé","Come incasso"],
 cobroH:["Solo lo ve quien esté comprando un beat tuyo.","Only someone buying one of your beats sees this.","只有正在购买你伴奏的人能看到。","لا يراه إلا من يشتري منك إيقاعًا.","Hanya terlihat oleh orang yang sedang membeli beat-mu.","Seule la personne qui t’achète un beat le voit.","Lo vede solo chi sta comprando un tuo beat."],
 masCobro:["Añadir forma de cobro","Add payment method","添加收款方式","أضف طريقة قبض","Tambah cara bayar","Ajouter un moyen","Aggiungi metodo di pagamento"],
 guardar:["Guardar","Save","保存","حفظ","Simpan","Enregistrer","Salva"],guardado:["Guardado","Saved","已保存","تم الحفظ","Tersimpan","Enregistré","Salvato"],quitar:["Quitar","Remove","移除","إزالة","Hapus","Retirer","Togli"],
 banco:["Transferencia","Bank transfer","银行转账","تحويل بنكي","Transfer bank","Virement","Bonifico"],efectivo:["Efectivo","Cash","现金","نقدًا","Tunai","Espèces","Contanti"],otro:["Otra vía","Other","其他方式","طريقة أخرى","Cara lain","Autre moyen","Altro modo"],
 pTel:["Número de móvil y nombre","Phone number and name","手机号和姓名","رقم الهاتف والاسم","Nomor HP dan nama","Numéro et nom","Numero di cellulare e nome"],pBanco:["IBAN o cuenta y titular","IBAN or account and holder","账号和户名","رقم الحساب وصاحبه","Nomor rekening dan pemilik","IBAN ou compte et titulaire","IBAN o conto e intestatario"],
 pCorreo:["Usuario, correo o enlace","Username, email or link","用户名、邮箱或链接","اسم المستخدم أو البريد أو الرابط","Nama pengguna, email, atau tautan","Pseudo, e-mail ou lien","Utente, email o link"],pEf:["Dónde quedáis","Where to meet","见面地点","مكان اللقاء","Tempat bertemu","Lieu de rendez-vous","Dove vi incontrate"],pOtro:["Explica cómo pagarte","Explain how to pay you","说明付款方式","اشرح كيف يُدفع لك","Jelaskan cara membayarmu","Explique comment te payer","Spiega come pagarti"],
 comprar:["Comprar","Buy","购买","شراء","Beli","Acheter","Compra"],vendido:["Vendido","Sold","已售出","مباع","Terjual","Vendu","Venduto"],
 compras:["Mis compras","My purchases","我的购买","مشترياتي","Pembelianku","Mes achats","I miei acquisti"],ventas:["Mis ventas","My sales","我的销售","مبيعاتي","Penjualanku","Mes ventes","Le mie vendite"],desac:["Desacuerdos por mirar","Disputes to look at","待查看的争议","خلافات للمراجعة","Sengketa untuk ditinjau","Désaccords à regarder","Controversie da vedere"],
 nadaC:["Aún no has comprado ningún beat","You haven’t bought any beats yet","你还没有购买伴奏","لم تشترِ أي إيقاع بعد","Belum membeli beat","Tu n’as encore acheté aucun beat","Non hai ancora comprato nessun beat"],nadaV:["Aún no has vendido ningún beat","You haven’t sold any beats yet","你还没有售出伴奏","لم تبع أي إيقاع بعد","Belum menjual beat","Tu n’as encore vendu aucun beat","Non hai ancora venduto nessun beat"],
 compra:["Compra","Purchase","购买","شراء","Pembelian","Achat","Acquisto"],venta:["Venta","Sale","销售","بيع","Penjualan","Vente","Vendita"],
 e_abierta:["Pendiente de pago","Awaiting payment","待付款","بانتظار الدفع","Menunggu pembayaran","En attente de paiement","In attesa di pagamento"],e_caducada:["Reserva caducada","Reservation expired","预留已过期","انتهى الحجز","Reservasi habis","Réservation expirée","Prenotazione scaduta"],e_pagada:["Pago por confirmar","Payment to confirm","待确认收款","دفع بانتظار التأكيد","Menunggu konfirmasi","Paiement à confirmer","Pagamento da confermare"],e_disputa:["En desacuerdo","In dispute","有争议","محل خلاف","Dalam sengketa","En désaccord","In controversia"],e_entregada:["Entregado","Delivered","已交付","سُلِّم","Terkirim","Livré","Consegnato"],e_cancelada:["Cancelada","Cancelled","已取消","ملغاة","Dibatalkan","Annulé","Annullata"],
 garant:["El dinero va directo a {n}. Lyricist no lo toca: guarda el beat y te lo entrega cuando {n} confirme que lo ha recibido.","The money goes straight to {n}. Lyricist never touches it: we hold the beat and deliver it once {n} confirms the payment.","钱直接付给 {n}，Lyricist 不经手：我们保管伴奏，{n} 确认收款后交付给你。","يذهب المال مباشرة إلى {n}. لا يلمسه Lyricist: نحفظ الإيقاع ونسلّمه لك حين يؤكد {n} الاستلام.","Uang langsung ke {n}. Lyricist tidak menyentuhnya: kami menyimpan beat dan menyerahkannya setelah {n} memastikan pembayaran.","L’argent va directement à {n}. Lyricist n’y touche pas : on garde le beat et on te le livre quand {n} confirme l’avoir reçu.","Il denaro va direttamente a {n}. Lyricist non lo tocca: custodisce il beat e te lo consegna quando {n} conferma di averlo ricevuto."],
 p1:["Paga a {n}","Pay {n}","付款给 {n}","ادفع إلى {n}","Bayar ke {n}","Paie {n}","Paga {n}"],p1c:["Pon este código en el concepto del pago","Put this code in the payment note","付款备注请填写此代码","ضع هذا الرمز في بيان الدفع","Tulis kode ini di keterangan pembayaran","Mets ce code dans le motif du paiement","Metti questo codice nella causale del pagamento"],
 p2:["Enseña el pago","Show the payment","出示付款凭证","أثبت الدفع","Tunjukkan pembayaran","Montre le paiement","Mostra il pagamento"],p2h:["Sube el justificante. Si pagaste en efectivo, cuéntalo en la nota.","Upload the receipt. If you paid cash, say so in the note.","上传付款凭证。如为现金，请在备注中说明。","ارفع إيصال الدفع. إن دفعت نقدًا فاذكر ذلك في الملاحظة.","Unggah bukti bayar. Jika tunai, tulis di catatan.","Envoie le justificatif. Si tu as payé en espèces, dis-le dans la note.","Carica la ricevuta. Se hai pagato in contanti, scrivilo nella nota."],
 subir:["Subir justificante","Upload receipt","上传凭证","ارفع الإيصال","Unggah bukti","Envoyer le justificatif","Carica ricevuta"],cambiarP:["Cambiar justificante","Change receipt","更换凭证","غيّر الإيصال","Ganti bukti","Changer le justificatif","Cambia ricevuta"],listoP:["Justificante listo","Receipt ready","凭证已就绪","الإيصال جاهز","Bukti siap","Justificatif prêt","Ricevuta pronta"],
 nota:["Nota (opcional)","Note (optional)","备注（可选）","ملاحظة (اختيارية)","Catatan (opsional)","Note (facultatif)","Nota (facoltativa)"],pagado:["Ya he pagado","I’ve paid","我已付款","لقد دفعت","Sudah kubayar","J’ai payé","Ho pagato"],
 falta:["Sube el justificante o cuenta en la nota cómo pagaste.","Upload the receipt or say in the note how you paid.","请上传凭证或在备注中说明付款方式。","ارفع الإيصال أو اذكر في الملاحظة كيف دفعت.","Unggah bukti atau tulis cara kamu membayar.","Envoie le justificatif ou explique dans la note comment tu as payé.","Carica la ricevuta o scrivi nella nota come hai pagato."],
 malP:["Tiene que ser una imagen o un PDF de menos de 6 MB.","It has to be an image or a PDF under 6 MB.","必须是小于 6 MB 的图片或 PDF。","يجب أن يكون صورة أو PDF أقل من 6 ميغابايت.","Harus gambar atau PDF di bawah 6 MB.","Il faut une image ou un PDF de moins de 6 Mo.","Deve essere un’immagine o un PDF di meno di 6 MB."],
 reserva:["Reservado para ti hasta el {n}","Reserved for you until {n}","为你预留至 {n}","محجوز لك حتى {n}","Dipesan untukmu sampai {n}","Réservé pour toi jusqu’au {n}","Riservato per te fino al {n}"],
 caducado:["La reserva ha caducado. Si ya habías pagado, avisa igualmente; si no, empieza otra vez desde el beat.","The reservation expired. If you’d already paid, still report it; otherwise start again from the beat.","预留已过期。若已付款仍可提交；否则请从伴奏页重新开始。","انتهى الحجز. إن كنت قد دفعت فأبلغ على أي حال؛ وإلا فابدأ من جديد من الإيقاع.","Reservasi habis. Jika sudah membayar, tetap laporkan; jika belum, mulai lagi dari beat.","La réservation a expiré. Si tu avais déjà payé, signale-le quand même ; sinon, recommence depuis le beat.","La prenotazione è scaduta. Se avevi già pagato, avvisa lo stesso; se no, ricomincia dal beat."],
 espera:["Esperando a que {n} confirme el pago","Waiting for {n} to confirm the payment","等待 {n} 确认收款","بانتظار تأكيد {n} للدفع","Menunggu {n} memastikan pembayaran","En attente de la confirmation de {n}","In attesa che {n} confermi il pagamento"],esperaH:["Te avisamos en cuanto lo haga. Si en 72 horas no responde, aquí podrás reclamar.","We’ll let you know. If there’s no reply in 72 hours, you can raise it here.","确认后会通知你。若 72 小时内无回应，可在此申诉。","سنخبرك فور التأكيد. إن لم يرد خلال 72 ساعة يمكنك الاعتراض هنا.","Kami kabari begitu ada jawaban. Jika 72 jam tak dijawab, kamu bisa ajukan keberatan di sini.","On te prévient dès que c’est fait. Sans réponse sous 72 heures, tu pourras réclamer ici.","Ti avvisiamo appena lo fa. Se entro 72 ore non risponde, qui potrai reclamare."],
 reclama:["No me responde","No reply","对方没有回应","لا يرد","Tidak dijawab","Pas de réponse","Non mi risponde"],
 vPend:["{n} quiere este beat y aún no ha avisado del pago","{n} wants this beat and hasn’t reported a payment yet","{n} 想购买此伴奏，尚未提交付款","{n} يريد هذا الإيقاع ولم يبلغ عن الدفع بعد","{n} mau beat ini dan belum melaporkan pembayaran","{n} veut ce beat et n’a pas encore signalé de paiement","{n} vuole questo beat e non ha ancora avvisato del pagamento"],
 mira:["Mira tu cuenta, no la captura","Check your account, not the screenshot","请查看你的账户，而不是截图","راجع حسابك لا الصورة","Cek rekeningmu, bukan tangkapan layar","Regarde ton compte, pas la capture","Guarda il tuo conto, non lo screenshot"],miraH:["Una captura se puede falsear. Busca {p} con el código {c} y confirma solo si el dinero ya está ahí.","A screenshot can be faked. Look for {p} with code {c} and confirm only if the money is there.","截图可以伪造。请查找金额 {p}、代码 {c}，确认到账后再点确认。","يمكن تزوير الصورة. ابحث عن {p} بالرمز {c} ولا تؤكد إلا إذا وصل المال.","Tangkapan layar bisa dipalsukan. Cari {p} dengan kode {c} dan pastikan hanya jika uangnya sudah masuk.","Une capture peut être falsifiée. Cherche {p} avec le code {c} et ne confirme que si l’argent est bien là.","Uno screenshot si può falsificare. Cerca {p} con il codice {c} e conferma solo se il denaro è già lì."],
 recibido:["Recibido","Received","已收款","استلمت","Diterima","Reçu","Ricevuto"],recibidoS:["Entregar el beat","Deliver the beat","交付伴奏","سلّم الإيقاع","Serahkan beat","Livrer le beat","Consegna il beat"],noLlega:["No me ha llegado","I haven’t received it","我没有收到","لم يصلني","Belum masuk","Je n’ai rien reçu","Non mi è arrivato"],
 ver:["Ver justificante","See receipt","查看凭证","عرض الإيصال","Lihat bukti","Voir le justificatif","Vedi ricevuta"],
 disC:["{n} dice que el pago no le ha llegado","{n} says the payment hasn’t arrived","{n} 表示未收到付款","يقول {n} إن الدفع لم يصل","{n} bilang pembayaran belum masuk","{n} dit que le paiement n’est pas arrivé","{n} dice che il pagamento non è arrivato"],disR:["Has avisado de que no responde","You reported there’s no reply","你已反映对方未回应","أبلغت أنه لا يرد","Kamu melaporkan tak ada jawaban","Tu as signalé l’absence de réponse","Hai segnalato che non risponde"],disV:["Hay un desacuerdo con este pago","There’s a dispute about this payment","此付款存在争议","هناك خلاف حول هذا الدفع","Ada sengketa soal pembayaran ini","Il y a un désaccord sur ce paiement","C’è una controversia su questo pagamento"],disT:["Avisaste cuando el beat ya era de otra persona. Pide a {n} que te devuelva el pago.","You reported the payment after the beat had gone to someone else. Ask {n} for a refund.","你提交付款时伴奏已售给他人。请向 {n} 要求退款。","أبلغت بعد أن صار الإيقاع لشخص آخر. اطلب من {n} ردّ المبلغ.","Kamu melapor setelah beat jadi milik orang lain. Minta {n} mengembalikan pembayaran.","Tu as signalé le paiement alors que le beat était déjà à quelqu’un d’autre. Demande à {n} de te rembourser.","Hai avvisato quando il beat era già di un’altra persona. Chiedi a {n} di restituirti il pagamento."],
 disH:["El beat sigue retenido. Hablad aquí: todo queda anotado con su fecha. Lyricist puede leerlo, pero no tiene el dinero ni puede devolverlo.","The beat stays locked. Talk here: everything is logged with its date. Lyricist can read it but doesn’t hold the money and can’t refund it.","伴奏仍被锁定。请在此沟通：所有内容均带日期记录。Lyricist 可以查看，但不持有款项，也无法退款。","يبقى الإيقاع مقفلًا. تحدثا هنا: كل شيء يُسجَّل بتاريخه. يمكن لـ Lyricist قراءته، لكنه لا يملك المال ولا يستطيع ردّه.","Beat tetap terkunci. Bicarakan di sini: semua tercatat dengan tanggal. Lyricist bisa membacanya, tetapi tidak memegang uangnya dan tidak bisa mengembalikannya.","Le beat reste verrouillé. Parlez ici : tout est noté avec sa date. Lyricist peut le lire, mais n’a pas l’argent et ne peut pas le rembourser.","Il beat resta trattenuto. Parlate qui: tutto resta annotato con la data. Lyricist può leggerlo, ma non ha il denaro né può restituirlo."],
 otraP:["Enviar otro justificante","Send another receipt","再次提交凭证","أرسل إيصالًا آخر","Kirim bukti lain","Envoyer un autre justificatif","Invia un’altra ricevuta"],
 tuyo:["El beat es tuyo","The beat is yours","伴奏归你了","الإيقاع لك","Beat ini milikmu","Le beat est à toi","Il beat è tuo"],tuyoH:["{n} ha confirmado el pago. Guarda una copia del beat y de la licencia.","{n} confirmed the payment. Keep a copy of the beat and the licence.","{n} 已确认收款。请保存伴奏和授权书的副本。","أكد {n} الدفع. احتفظ بنسخة من الإيقاع والترخيص.","{n} sudah memastikan pembayaran. Simpan salinan beat dan lisensinya.","{n} a confirmé le paiement. Garde une copie du beat et de la licence.","{n} ha confermato il pagamento. Salva una copia del beat e della licenza."],
 biblio:["Añadir a mi biblioteca","Add to my library","加入我的音乐库","أضف إلى مكتبتي","Tambah ke pustakaku","Ajouter à ma bibliothèque","Aggiungi alla mia libreria"],bajar:["Descargar beat","Download beat","下载伴奏","نزّل الإيقاع","Unduh beat","Télécharger le beat","Scarica beat"],verLic:["Licencia","Licence","授权书","الترخيص","Lisensi","Licence","Licenza"],
 entregado:["Has entregado el beat","You delivered the beat","你已交付伴奏","سلّمت الإيقاع","Kamu sudah menyerahkan beat","Tu as livré le beat","Hai consegnato il beat"],cancelado:["Esta compra está cancelada","This purchase was cancelled","此购买已取消","هذا الشراء ملغى","Pembelian ini dibatalkan","Cet achat est annulé","Questo acquisto è annullato"],
 cancelar:["Cancelar la compra","Cancel purchase","取消购买","إلغاء الشراء","Batalkan pembelian","Annuler l’achat","Annulla l’acquisto"],cancelarV:["Cancelar","Cancel","取消","إلغاء","Batalkan","Annuler","Annulla"],cerrarV:["Cerrar sin entregar","Close without delivering","不交付并关闭","إغلاق دون تسليم","Tutup tanpa menyerahkan","Fermer sans livrer","Chiudi senza consegnare"],seguro:["¿Seguro? Toca otra vez","Sure? Tap again","确定吗？再点一次","متأكد؟ المس مرة أخرى","Yakin? Ketuk lagi","Sûr ? Touche encore","Sicuro? Tocca di nuovo"],
 escribe:["Escribe a {n}","Write to {n}","给 {n} 留言","اكتب إلى {n}","Tulis ke {n}","Écris à {n}","Scrivi a {n}"],escribe2:["Escribe a las dos partes","Write to both sides","给双方留言","اكتب إلى الطرفين","Tulis ke kedua pihak","Écris aux deux parties","Scrivi a entrambe le parti"],enviar:["Enviar","Send","发送","إرسال","Kirim","Envoyer","Invia"],
 historia:["Historial","History","记录","السجل","Riwayat","Historique","Cronologia"],
 h_pide:["Compra abierta","Purchase opened","已创建购买","فُتح الشراء","Pembelian dibuka","Achat ouvert","Acquisto aperto"],h_pagado:["Pago enviado","Payment reported","已提交付款","أُبلغ عن الدفع","Pembayaran dilaporkan","Paiement signalé","Pagamento inviato"],h_tarde:["Pago avisado fuera de plazo","Payment reported late","逾期提交付款","أُبلغ عن الدفع متأخرًا","Pembayaran dilaporkan terlambat","Paiement signalé hors délai","Pagamento segnalato fuori termine"],h_recibido:["Pago recibido y beat entregado","Payment received, beat delivered","已收款并交付","استُلم الدفع وسُلّم الإيقاع","Pembayaran diterima, beat diserahkan","Paiement reçu, beat livré","Pagamento ricevuto e beat consegnato"],h_no_llega:["El pago no ha llegado","Payment not received","未收到付款","لم يصل الدفع","Pembayaran belum masuk","Paiement non reçu","Il pagamento non è arrivato"],h_reclama:["Sin respuesta","No reply","无回应","لا رد","Tidak ada jawaban","Sans réponse","Nessuna risposta"],h_nota:["Mensaje","Message","留言","رسالة","Pesan","Message","Messaggio"],h_lyricist:["Mensaje de Lyricist","Message from Lyricist","Lyricist 留言","رسالة من Lyricist","Pesan dari Lyricist","Message de Lyricist","Messaggio di Lyricist"],h_cancela:["Cancelada","Cancelled","已取消","أُلغي","Dibatalkan","Annulé","Annullata"],
 entregas:["{n} entregas confirmadas","{n} confirmed deliveries","{n} 次确认交付","{n} عمليات تسليم مؤكدة","{n} penyerahan dikonfirmasi","{n} livraisons confirmées","{n} consegne confermate"],primera:["Es su primera venta aquí","This is their first sale here","这是对方在此的首次销售","هذا أول بيع له هنا","Ini penjualan pertamanya di sini","C’est sa première vente ici","È la sua prima vendita qui"],
 copiado:["Copiado","Copied","已复制","نُسخ","Tersalin","Copié","Copiato"],copiar:["Copiar","Copy","复制","نسخ","Salin","Copier","Copia"],
 sinVia:["{n} no tiene ahora ninguna forma de cobro. Escríbele antes de pagar.","{n} has no payment method right now. Write to them before paying.","{n} 目前没有收款方式。付款前请先联系对方。","لا توجد لدى {n} طريقة قبض الآن. راسله قبل الدفع.","{n} belum punya cara pembayaran. Hubungi dulu sebelum membayar.","{n} n’a aucun moyen de paiement pour l’instant. Écris-lui avant de payer.","{n} al momento non ha nessun metodo di pagamento. Scrivi prima di pagare."],
 x_reservado:["Otra persona lo tiene reservado ahora mismo.","Someone else has it reserved right now.","目前已被他人预留。","محجوز حاليًا لشخص آخر.","Sedang dipesan orang lain.","Quelqu’un d’autre l’a réservé en ce moment.","In questo momento l’ha prenotato un’altra persona."],x_beat:["Este beat ya no está a la venta.","This beat is no longer for sale.","此伴奏已不再出售。","لم يعد هذا الإيقاع معروضًا للبيع.","Beat ini sudah tidak dijual.","Ce beat n’est plus à vendre.","Questo beat non è più in vendita."],x_oyente:["Tu cuenta es de oyente. Cámbiala en Ajustes para comprar beats.","Yours is a listener account. Change it in Settings to buy beats.","你的账户是听众账户。请在设置中更改后再购买。","حسابك حساب مستمع. غيّره في الإعدادات لشراء الإيقاعات.","Akunmu akun pendengar. Ubah di Pengaturan untuk membeli beat.","Ton compte est un compte d’écoute. Change-le dans Réglages pour acheter des beats.","Il tuo account è da ascoltatore. Cambialo in Impostazioni per comprare beat."],x_vendido:["Este beat ya se vendió en exclusiva.","This beat was already sold exclusively.","此伴奏已独家售出。","بيع هذا الإيقاع حصريًا بالفعل.","Beat ini sudah terjual eksklusif.","Ce beat a déjà été vendu en exclusivité.","Questo beat è già stato venduto in esclusiva."],x_venta_en_curso:["Hay una compra en curso. Termínala antes de borrar el beat.","There’s a purchase in progress. Finish it before deleting the beat.","有正在进行的购买，请先完成再删除。","هناك شراء جارٍ. أنهِه قبل حذف الإيقاع.","Ada pembelian berjalan. Selesaikan dulu sebelum menghapus.","Un achat est en cours. Termine-le avant de supprimer le beat.","C’è un acquisto in corso. Concludilo prima di eliminare il beat."],x_venta_cerrada:["La venta de beats aún no está abierta.","Beat sales aren’t open yet.","伴奏销售尚未开放。","بيع الإيقاعات لم يُفتح بعد.","Penjualan beat belum dibuka.","La vente de beats n’est pas encore ouverte.","La vendita di beat non è ancora aperta."],x_demasiado:["Demasiados intentos por hoy. Prueba mañana.","Too many attempts today. Try tomorrow.","今日尝试次数过多，请明天再试。","محاولات كثيرة اليوم. جرّب غدًا.","Terlalu banyak percobaan hari ini. Coba besok.","Trop de tentatives aujourd’hui. Essaie demain.","Troppi tentativi per oggi. Riprova domani."],
 fallo:["No se pudo completar. Prueba otra vez.","Couldn’t finish. Try again.","未能完成，请重试。","تعذّر الإتمام. حاول مجددًا.","Gagal. Coba lagi.","Impossible pour l’instant. Réessaie.","Non è stato possibile completare. Riprova."],entra:["Entra en tu cuenta para comprar","Sign in to buy","登录后购买","سجّل الدخول للشراء","Masuk untuk membeli","Connecte-toi pour acheter","Entra nel tuo account per comprare"],cargando:["Cargando…","Loading…","加载中…","جارٍ التحميل…","Memuat…","Chargement…","Caricamento…"],
 n_venta_pide:["quiere comprar tu beat","wants to buy your beat","想购买你的伴奏","يريد شراء إيقاعك","ingin membeli beat-mu","veut acheter ton beat","vuole comprare il tuo beat"],n_venta_pago:["dice que ya ha pagado","says they’ve paid","表示已付款","يقول إنه دفع","bilang sudah membayar","dit avoir payé","dice di aver già pagato"],n_venta_ok:["ha confirmado tu pago","confirmed your payment","已确认你的付款","أكد دفعتك","memastikan pembayaranmu","a confirmé ton paiement","ha confermato il tuo pagamento"],n_venta_no:["ha abierto un desacuerdo","opened a dispute","提出了争议","فتح خلافًا","membuka sengketa","a ouvert un désaccord","ha aperto una controversia"],n_venta_msg:["te ha escrito sobre una compra","wrote to you about a purchase","就一笔购买给你留言","راسلك بشأن شراء","menulis soal pembelian","t’a écrit au sujet d’un achat","ti ha scritto di un acquisto"],n_venta_fin:["ha cancelado la compra","cancelled the purchase","取消了购买","ألغى الشراء","membatalkan pembelian","a annulé l’achat","ha annullato l’acquisto"],
 l_t:["Licencia de beat","Beat licence","伴奏授权书","ترخيص إيقاع","Lisensi beat","Licence de beat","Licenza del beat"],l_cod:["Código","Code","代码","الرمز","Kode","Code","Codice"],l_por:["Produce","Producer","制作人","المنتج","Produser","Production","Produce"],l_para:["Compra","Buyer","购买者","المشتري","Pembeli","Achat","Compra"],l_fecha:["Pago confirmado el","Payment confirmed on","确认收款日期","تأكد الدفع في","Pembayaran dipastikan pada","Paiement confirmé le","Pagamento confermato il"],l_cond:["Condiciones","Terms","条款","الشروط","Ketentuan","Conditions","Condizioni"],
 l_1:["Quien compra puede escribir y grabar sobre este beat, publicar la canción y ganar dinero con ella en plataformas, vídeos y directos.","The buyer may write and record over this beat, release the song and earn money from it on platforms, videos and live shows.","购买者可以在此伴奏上创作和录音，发布歌曲，并通过平台、视频和现场演出获得收入。","يحق للمشتري الكتابة والتسجيل على هذا الإيقاع ونشر الأغنية والربح منها على المنصات والفيديو والحفلات.","Pembeli boleh menulis dan merekam di atas beat ini, merilis lagunya, dan mendapat uang darinya di platform, video, dan panggung.","L’acheteur peut écrire et enregistrer sur ce beat, publier la chanson et en tirer des revenus sur les plateformes, en vidéo et sur scène.","Chi compra può scrivere e registrare su questo beat, pubblicare la canzone e guadagnarci su piattaforme, video e concerti."],
 l_2:["No puede revender ni regalar el beat por separado, ni registrarlo como suyo. En los créditos figura quien lo produce.","The buyer may not resell or give away the beat on its own, or register it as theirs. The producer is named in the credits.","不得单独转售或赠送此伴奏，也不得登记为自己的作品。署名须注明制作人。","لا يحق له إعادة بيع الإيقاع وحده أو إهداؤه أو تسجيله باسمه. ويُذكر المنتج في الاعتمادات.","Pembeli tidak boleh menjual ulang atau memberikan beat secara terpisah, atau mendaftarkannya sebagai miliknya. Produser dicantumkan di kredit.","Il ne peut ni revendre ni donner le beat seul, ni le déposer à son nom. La personne qui l’a produit figure aux crédits.","Non può rivendere né regalare il beat separatamente, né registrarlo come proprio. Nei crediti figura chi lo produce."],
 l_u:["Licencia no exclusiva: quien produce conserva la autoría y puede venderlo a más personas.","Non-exclusive licence: the producer keeps authorship and may sell it to others.","非独家授权：制作人保留著作权，并可继续出售给他人。","ترخيص غير حصري: يحتفظ المنتج بالتأليف ويمكنه بيعه لآخرين.","Lisensi non-eksklusif: produser tetap pemegang ciptaan dan boleh menjualnya ke orang lain.","Licence non exclusive : la personne qui l’a produit en garde la paternité et peut le vendre à d’autres.","Licenza non esclusiva: chi produce conserva la paternità e può venderlo ad altre persone."],
 l_x:["Licencia exclusiva: desde esta fecha no se vende a nadie más. Las licencias anteriores siguen siendo válidas y la autoría sigue siendo de quien lo produce.","Exclusive licence: from this date it isn’t sold to anyone else. Earlier licences remain valid and the producer keeps authorship.","独家授权：自此日期起不再售予他人。此前的授权仍然有效，著作权仍归制作人。","ترخيص حصري: لا يباع لأحد آخر من هذا التاريخ. تبقى التراخيص السابقة سارية ويبقى التأليف للمنتج.","Lisensi eksklusif: sejak tanggal ini tidak dijual ke orang lain. Lisensi sebelumnya tetap berlaku dan ciptaan tetap milik produser.","Licence exclusive : à partir de cette date, il n’est plus vendu à personne. Les licences antérieures restent valables et la paternité reste à la personne qui l’a produit.","Licenza esclusiva: da questa data non si vende a nessun altro. Le licenze precedenti restano valide e la paternità resta di chi lo produce."],
 l_3:["El reparto de derechos de autor de la canción no se decide aquí: acordadlo aparte.","How the song’s songwriting royalties are split isn’t settled here: agree on it separately.","歌曲著作权收益的分配不在此约定，请另行商定。","توزيع حقوق تأليف الأغنية لا يُحسم هنا: اتفقا عليه على حدة.","Pembagian royalti cipta lagu tidak diatur di sini: sepakati terpisah.","Le partage des droits d’auteur de la chanson n’est pas fixé ici : mettez-vous d’accord à part.","La ripartizione dei diritti d’autore della canzone non si decide qui: accordatevi a parte."],
 l_4:["El acuerdo es entre quien compra y quien produce. Lyricist no es parte de él ni ha cobrado el pago.","This agreement is between the buyer and the producer. Lyricist isn’t a party to it and didn’t collect the payment.","本协议由购买者与制作人订立。Lyricist 并非协议方，也未收取款项。","هذا الاتفاق بين المشتري والمنتج. Lyricist ليس طرفًا فيه ولم يقبض المبلغ.","Perjanjian ini antara pembeli dan produser. Lyricist bukan pihak dan tidak menerima pembayaran.","Cet accord lie l’acheteur et la personne qui a produit le beat. Lyricist n’y est pas partie et n’a pas encaissé le paiement.","L’accordo è tra chi compra e chi produce. Lyricist non ne è parte né ha incassato il pagamento."]};
const L=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},t2=(k,o)=>{let s=(T[k]||[k])[L()]||(T[k]||[k])[0];if(o)for(const q in o)s=s.split("{"+q+"}").join(o[q]);return s};
const E=esc,cli=()=>window.lyricSB,LC=["es","en","zh-CN","ar","id","fr","it"];
const VIAS={bizum:"Bizum",banco:0,muni:"Muni Dinero",orange:"Orange Money",momo:"MTN MoMo",wave:"Wave",mpesa:"M-Pesa",airtel:"Airtel Money",paypal:"PayPal",wise:"Wise",revolut:"Revolut",efectivo:0,otro:0};
const via=k=>VIAS[k]||t2(k in VIAS?k:"otro"),pista=k=>t2(k==="banco"?"pBanco":k==="efectivo"?"pEf":k==="otro"?"pOtro":/^(paypal|wise|revolut)$/.test(k)?"pCorreo":"pTel");
const MON=["EUR","XAF","XOF","USD","GBP","NGN","GHS","KES","ZAR","MAD","AOA","MZN","CVE","CDF","UGX","TZS","RWF","CHF","SEK","NOK","DKK","PLN","RON","CZK","HUF","MXN","COP","BRL"],ENT=/^(XAF|XOF|UGX|RWF)$/;
const dinero=(n,m)=>{n=+n;try{return new Intl.NumberFormat(LC[L()],{style:"currency",currency:m,currencyDisplay:m==="XAF"||m==="XOF"?"code":"narrowSymbol",minimumFractionDigits:n%1?2:0,maximumFractionDigits:2,numberingSystem:"latn"}).format(n)}catch(e){return n+" "+m}};
const fecha=(d,h)=>{try{return new Intl.DateTimeFormat(LC[L()],{day:"numeric",month:"short",...(h?{hour:"2-digit",minute:"2-digit"}:{year:"numeric"}),numberingSystem:"latn"}).format(new Date(d))}catch(e){return""}};
const rpc=async(f,a)=>{const r=await cli().rpc(f,a);if(r.error)throw r.error;return r.data};
const err=e=>{const m=String(e&&(e.message||e.code)||""),k=["venta_en_curso","venta_cerrada","reservado","vendido","oyente","demasiado"].find(x=>m.includes(x))||(m==="beat"?"beat":"");msgErr(m.includes("sin_cobro")?t2("faltaCobro"):m.includes("falta_prueba")?t2("falta"):k?t2("x_"+k):window.stkErr&&stkErr(e)||t2("fallo"))};
const uu=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
const tienda=b=>{const v=b&&b.beat_tienda;return Array.isArray(v)?v[0]:v||null};
let EST=null,ESTU="";
const estado=async()=>{const u=typeof UID!=="undefined"&&UID||"";if(!u||!cli())return{vendo:false,admin:false};if(EST&&ESTU===u)return EST;try{const d=await rpc("ventas_estado");ESTU=u;EST=d||{vendo:false};let q=null;if(!EST.vendo&&!EST.admin)q=await cli().from("beat_compras").select("id").limit(1);window.vtaVe=!q||!!(q.data&&q.data.length);return EST}catch(e){return{vendo:false,admin:false,no:1}}};
window.vtaEstado=estado;window.vtaDe=tienda;window.vtaT=t2;window.vtaKind=k=>T["n_"+k]?t2("n_"+k):"";
const icono=n=>ic(n);
const doble=(b,k,f)=>{let a=0;const o=b.innerHTML;b.onclick=()=>{if(a){a=0;b.innerHTML=o;f();return}a=1;b.style.minWidth=b.offsetWidth+"px";b.textContent=t2(k||"seguro");setTimeout(()=>{if(a){a=0;b.innerHTML=o}},4000)}};
const copia=async(x,b)=>{try{await navigator.clipboard.writeText(x);msgOk(t2("copiado"))}catch(e){const r=document.createRange();r.selectNodeContents(b);const s=getSelection();s.removeAllRanges();s.addRange(r)}};

window.vtaBoton=(b,own)=>{const v=tienda(b);if(!v)return"";
  if(own)return`<span class="vtpz">${E(dinero(v.precio,v.moneda))}<i>${E(t2(v.vendido?"vendido":v.licencia+"C"))}</i></span>`;
  return v.vendido?`<span class="vtpz">${E(t2("vendido"))}</span>`:`<button type="button" class="pill xs vtbx" data-bbuy="${E(b.id)}"><b>${E(dinero(v.precio,v.moneda))}</b><span>${E(t2("comprar"))}</span></button><span class="vtl">${E(t2(v.licencia+"C"))}</span>`};
window.vtaComprar=async b=>{if(!cli()||!UID){msg(t2("entra"));return}
  try{const id=await rpc("comprar_beat",{p_beat:b.id});window.vtaVe=true;try{pushPing(b.user_id,"venta",b.title,id,"./#n=venta:"+id)}catch(e){}abrir(id)}catch(e){err(e)}};
const campos=(v,dsd)=>`<div class="vtcf"><label class="fl">${t2("precio")}<input data-v="precio" inputmode="decimal" autocomplete="off" maxlength="12" value="${v?E(String(+v.precio)):""}"></label><label class="fl">${t2("moneda")}<select data-v="moneda">${MON.map(m=>`<option${(v?v.moneda:localStorage.getItem("vtam")||"EUR")===m?" selected":""}>${m}</option>`).join("")}</select></label></div><label class="fl">${t2("lic")}<select data-v="licencia">${["uso","excl"].map(k=>`<option value="${k}"${v&&v.licencia===k?" selected":""}>${t2(k)}</option>`).join("")}</select></label>${dsd?`<label class="fl">${t2("desde")}<input data-v="desde" type="number" inputmode="numeric" min="0" max="600" value="0"></label>`:""}`;
const leer=box=>{const q=k=>{const x=box.querySelector(`[data-v="${k}"]`);return x?x.value.trim():""},m=q("moneda"),s=q("precio").replace(/[\s\u00a0]/g,""),p=+(/^\d+([.,]\d{1,2})?$/.test(s)?s.replace(",","."):NaN);
  if(!(p>0&&p<=1e7)){msgErr(t2("malPrecio"));return null}if(ENT.test(m)&&p%1){msgErr(t2("sinDec"));return null}
  try{localStorage.setItem("vtam",m)}catch(e){}return{precio:p,moneda:m,licencia:q("licencia"),desde:Math.max(0,+q("desde")||0)}};
window.vtaSubir=async box=>{const e=await estado();if(!e.vendo||!box.isConnected)return;
  box.innerHTML=`<div class="vtsw"><button type="button" class="exsw" role="switch" aria-checked="false"><i></i></button><span><b>${t2("vender")}</b><small>${t2("venderH")}</small></span></div><div class="vtsf" hidden>${campos(null,1)}<button type="button" class="pill xs vtco">${icono("lock")}${t2("ponCobro")}</button></div>`;
  const s=box.querySelector(".exsw"),f=box.querySelector(".vtsf");box.querySelector(".vtsw").onclick=()=>{const on=s.getAttribute("aria-checked")!=="true";s.setAttribute("aria-checked",on);s.classList.toggle("on",on);f.hidden=!on};box.querySelector(".vtco").onclick=()=>cobros()};
window.vtaActiva=box=>{const s=box&&box.querySelector(".exsw");return!!s&&s.getAttribute("aria-checked")==="true"};
window.vtaLeer=leer;
async function adelanto(blob,desde){const AC=window.AudioContext||window.webkitAudioContext,ac=new AC();let b;try{b=await ac.decodeAudioData(await blob.arrayBuffer())}finally{try{ac.close()}catch(e){}}
  const d=Math.min(60,b.duration*.6),i=Math.min(desde,Math.max(0,b.duration-d)),sr=44100,n=Math.floor(d*sr),oc=new OfflineAudioContext(2,n,sr),s=oc.createBufferSource(),g=oc.createGain();
  s.buffer=b;s.connect(g);g.connect(oc.destination);g.gain.setValueAtTime(i>0?0:1,0);g.gain.linearRampToValueAtTime(1,.4);g.gain.setValueAtTime(1,Math.max(.4,d-3));g.gain.linearRampToValueAtTime(0,d);s.start(0,i,d);
  const o=await oc.startRendering(),A=o.getChannelData(0),B=o.getChannelData(1),v=new DataView(new ArrayBuffer(44+n*4)),w=(p,x)=>{for(let k=0;k<x.length;k++)v.setUint8(p+k,x.charCodeAt(k))};
  w(0,"RIFF");v.setUint32(4,36+n*4,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*4,true);
  for(let k=0,p=44;k<n;k++,p+=4){v.setInt16(p,Math.max(-1,Math.min(1,A[k]))*32767,true);v.setInt16(p+2,Math.max(-1,Math.min(1,B[k]))*32767,true)}
  const m=await window.r2Beat.copy(new Blob([v],{type:"audio/wav"}),true);if(!m)throw new Error("adelanto");return m}
let colg=null;
window.vtaPublicar=async({blob,ext,campos:f,venta:v,status,mm,cov,di})=>{const R=window.r2Beat,full=`${UID}/v-${uu()}.${ext}`,pre=`${UID}/${uu()}.mp3`;let id="",a=0,b=0;
  try{if(colg){const q=await cli().from("beats").delete().eq("id",colg.id);if(q.error)throw q.error;R.remove("published",colg.pre);R.remove("venta",colg.full);colg=null}di(t2("prep"));const m=await adelanto(blob,v.desde);di("");a=1;await R.put("venta",full,blob);const s=await R.call({action:"seal",area:"venta",path:full});if(s.dup)throw new Error("beat_ajeno");
    b=1;await R.put("published",pre,m);await R.call({action:"seal",area:"published",path:pre});
    if(window.parecidoBeat&&!await parecidoBeat(blob,pre,status==="published",di,m))throw new Error("revisa_antes");
    id=uid4();const r=await ponUna("beats",{id,user_id:UID,name:mm.name,handle:mm.handle,path:pre,...f,status:"draft",...(cov?{cover_path:cov}:{})});if(r.error){if(!r.error.duda)id="";throw r.error}
    await rpc("beat_a_la_venta",{p_beat:id,p_archivo:full,p_precio:v.precio,p_moneda:v.moneda,p_licencia:v.licencia,p_publicar:status==="published"});return id
  }catch(e){let f1=1;if(id){try{f1=!(await cli().from("beats").delete().eq("id",id)).error}catch(x){f1=0}if(!f1)colg={id,pre,full}}if(f1){if(b)R.remove("published",pre);if(a)R.remove("venta",full)}if(/sin_cobro/.test(e&&e.message||""))setTimeout(()=>cobros(),500);throw e}};
window.vtaErr=e=>{const m=String(e&&e.message||"");return m.includes("sin_cobro")?t2("faltaCobro"):m.includes("venta_cerrada")||m==="forbidden"?t2("x_venta_cerrada"):""};
window.vtaCampos=b=>{const v=tienda(b);return v&&!v.vendido?`<div class="vted">${campos(v)}</div>`:""};
window.vtaGuarda=async(box,b)=>{const v=tienda(b),d=box.querySelector(".vted");if(!v||!d)return true;const n=leer(d);if(!n)return false;if(n.precio===+v.precio&&n.moneda===v.moneda&&n.licencia===v.licencia)return true;
  try{await rpc("beat_cambiar_venta",{p_beat:b.id,p_precio:n.precio,p_moneda:n.moneda,p_licencia:n.licencia});return true}catch(e){err(e);return false}};
window.vtaBorrar=async b=>{const v=tienda(b),r=await cli().from("beats").delete().eq("id",b.id);if(r.error){err(r.error);return false}window.r2Beat.remove("published",b.path);if(v&&v.archivo)window.r2Beat.remove("venta",v.archivo);return true};

async function cobros(){const O=ov("vtc",t2("ponCobro"),10014);let M=[];O.body.innerHTML=`<p class="mut vtin">${t2("cobroH")}</p><div class="vtcm"></div><button type="button" class="pill vtmas">${icono("plus")}${t2("masCobro")}</button><button type="button" class="pri">${t2("guardar")}</button>`;
  const l=O.body.querySelector(".vtcm"),mas=O.body.querySelector(".vtmas"),g=O.body.querySelector(".pri");
  const pinta=()=>{l.innerHTML=M.map((m,i)=>`<div class="card vtcr"><div><select data-i="${i}" data-k="t" aria-label="${E(t2("ponCobro"))}">${Object.keys(VIAS).map(k=>`<option value="${k}"${m.t===k?" selected":""}>${E(via(k))}</option>`).join("")}</select><button type="button" class="ib" data-q="${i}" aria-label="${E(t2("quitar")+": "+via(m.t))}">${icono("x")}</button></div><input class="nt" data-i="${i}" data-k="d" dir="auto" autocomplete="off" maxlength="120" placeholder="${E(pista(m.t))}" aria-label="${E(pista(m.t))}" value="${E(m.d||"")}"></div>`).join("");mas.hidden=M.length>=8;
    l.querySelectorAll("[data-k]").forEach(x=>x[x.dataset.k==="t"?"onchange":"oninput"]=()=>{M[x.dataset.i][x.dataset.k]=x.value;if(x.dataset.k==="t"){const n=x.closest(".vtcr").querySelector("input");n.placeholder=pista(x.value);n.setAttribute("aria-label",pista(x.value))}});l.querySelectorAll("[data-q]").forEach(x=>x.onclick=()=>{M.splice(+x.dataset.q,1);pinta()})};
  mas.onclick=()=>{M.push({t:Object.keys(VIAS).find(k=>!M.some(m=>m.t===k))||"otro",d:"",n:""});pinta();const x=l.lastElementChild;x&&x.scrollIntoView({block:"nearest"})};
  g.disabled=true;try{const r=await cli().from("beat_cobros").select("metodos").eq("user_id",UID).maybeSingle();if(r.error)throw r.error;M=r.data&&r.data.metodos||[];if(!M.length)M=[{t:"bizum",d:"",n:""}];g.disabled=false}catch(e){err(e);return}pinta();
  g.onclick=async()=>{g.disabled=true;try{M=await rpc("guardar_cobros",{p_metodos:M});msgOk(t2("guardado"));O.close()}catch(e){err(e);g.disabled=false}}}
window.vtaCobros=cobros;

const vivoE=c=>c.estado==="abierta"&&new Date(c.caduca_at)<new Date()?"caducada":c.estado;
window.vtaLista=async box=>{const e=await estado(),r=await cli().from("beat_compras").select("id,titulo,precio,moneda,estado,caduca_at,comprador,productor,comprador_nombre,productor_nombre,updated_at").order("updated_at",{ascending:false}).limit(200);if(r.error)throw r.error;if(!box.isConnected)return;
  const D=r.data||[],fila=(c,q)=>`<button type="button" class="vtf" data-c="${E(c.id)}"><span><b dir="auto">${E(c.titulo)}</b><small dir="auto">${E(q)}</small></span><span class="vtfe"><b>${E(dinero(c.precio,c.moneda))}</b><small class="e-${vivoE(c)}">${t2("e_"+vivoE(c))}</small></span></button>`,
    sec=(k,l,q,no)=>l.length||no?`<h3 class="vth">${t2(k)}</h3>${l.length?`<div class="card vtls">${l.map(c=>fila(c,q(c))).join("")}</div>`:`<p class="mut vtin">${t2(no)}</p>`}`:"";
  const V=D.filter(c=>c.productor===UID),C=D.filter(c=>c.comprador===UID),A=D.filter(c=>c.productor!==UID&&c.comprador!==UID);
  box.innerHTML=(A.length?sec("desac",A,c=>c.comprador_nombre+" → "+c.productor_nombre):"")+(e.vendo||V.length?sec("ventas",V,c=>c.comprador_nombre,"nadaV"):"")+(e.vendo?`<button type="button" class="pill vtco">${icono("lock")}${t2("ponCobro")}</button>`:"")+sec("compras",C,c=>c.productor_nombre,"nadaC");
  box.querySelectorAll("[data-c]").forEach(x=>x.onclick=()=>abrir(x.dataset.c,()=>{if(box.isConnected)window.vtaLista(box).catch(()=>{})}));const k=box.querySelector(".vtco");if(k)k.onclick=()=>cobros()};

async function encoge(f){if(f.type==="application/pdf"){if(f.size>6e6)throw 0;return f}if(!/^image\//.test(f.type))throw 0;const u=URL.createObjectURL(f);
  try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),k=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.84));if(!b)throw 0;return b}finally{URL.revokeObjectURL(u)}}
function licencia(c){const l=[t2("l_1"),t2("l_2"),t2(c.licencia==="excl"?"l_x":"l_u"),t2("l_3"),t2("l_4")],sub=[`${t2("l_cod")}: ${c.codigo}`,`${t2("l_por")}: ${c.productor_nombre}`,`${t2("l_para")}: ${c.comprador_nombre}`,`${t2("precio")}: ${(+c.precio).toFixed(+c.precio%1?2:0)} ${c.moneda}`,`${t2("l_fecha")} ${fecha(c.entregada_at)}`],sec=[{h:t2(c.licencia+"C"),text:c.titulo},{h:t2("l_cond"),text:l.map((x,i)=>i+1+". "+x).join("\n\n")}];
  const nm=safeN(t2("l_t")+" "+c.titulo+" "+c.codigo),tt=t2("l_t");
  if([tt,...sub,...sec.map(s=>s.h+s.text)].every(x=>pdfOK(x)))return saveFile(nm+".pdf",pdfMake(tt,sub,sec));
  return saveFile(nm+".txt",new Blob(["\ufeff"+[tt,"",...sub,"",...sec.map(s=>s.h+"\n"+s.text+"\n")].join("\n")],{type:"text/plain;charset=utf-8"}))}
async function abrir(id,vuelve){const O=ov("vtx",t2("compra"),10012);let c=null,pr=null,via0="",tic=0,firma="";const B=O.body;B.innerHTML=`<p class="mut pubmsg">${t2("cargando")}</p>`;
  const cierra=O.el.querySelector(".xovx"),c0=cierra.onclick;cierra.onclick=()=>{clearInterval(tic);c0();vuelve&&vuelve()};
  const avisa=()=>{if(c.otro)try{pushPing(c.otro,"venta",c.titulo,c.id,"./#n=venta:"+c.id)}catch(e){}};
  const hace=async(b,f)=>{B.querySelectorAll("button").forEach(x=>x.disabled=true);try{await f();avisa();pr=null;await trae(1)}catch(e){B.querySelectorAll("button").forEach(x=>x.disabled=false);err(e)}};
  const trae=async f=>{let n;try{n=await rpc("compra_ver",{p_compra:id})}catch(e){if(!c){B.innerHTML=`<p class="mut pubmsg">${noCarga()}</p>`;otraVez(B,()=>trae(1))}return}if(!O.el.isConnected){clearInterval(tic);return}if(!n){B.innerHTML=`<p class="mut pubmsg">${t2("fallo")}</p>`;return}
    const s=n.estado+n.updated_at+n.pasos.length+n.viva+JSON.stringify(n.cobros);if(!f&&s===firma)return;if(!f&&c&&B.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&n.estado===c.estado)return;firma=s;c=n;pinta()};
  const pinta=()=>{const soy=c.soy,ot=soy==="vende"?c.comprador_nombre:c.productor_nombre,n={n:ot},e=c.estado==="abierta"&&!c.viva?"caducada":c.estado,P=dinero(c.precio,c.moneda),paso=e==="entregada"?4:e==="pagada"||e==="disputa"?2:0,ult=[...c.pasos].reverse().find(x=>/^(no_llega|reclama|tarde)$/.test(x.q)),pru=[...c.pasos].reverse().find(x=>x.p);
    O.el.querySelector(".ext").textContent=t2(soy==="vende"?"venta":"compra");
    const cab=`<div class="vtkx"><span class="bkcv"><img src="${E(c.caratula?cli().storage.from("portadas").getPublicUrl(c.caratula).data.publicUrl:"icon-192.PNG")}" alt="" onerror="this.onerror=null;this.src='icon-192.PNG'"></span><span class="vtkt"><b dir="auto">${E(c.titulo)}</b><small dir="auto">${soy==="admin"?E(c.comprador_nombre+" → "+c.productor_nombre):E(ot)}</small></span><span class="vtkp"><b>${E(P)}</b><small>${t2(c.licencia+"C")}</small></span></div>
      ${e==="cancelada"?"":`<ol class="vtp4" aria-label="${E(t2("e_"+e))}">${["e_abierta","e_pagada","e_entregada"].map((k,i)=>{const v=[0,2,4][i],h=paso>v||paso===4,a=paso===v&&!h;return`<li class="${h?"h":a?"a":""}${a&&e==="disputa"?" d":""}"><i></i><span>${t2(a&&e==="disputa"?"e_disputa":a&&e==="caducada"?"e_caducada":k)}</span></li>`}).join("")}</ol>`}`;
    const cod=`<div class="vtcd"><small>${t2(soy==="compra"?"p1c":"l_cod")}</small><button type="button" data-cp="${E(c.codigo)}"><b dir="ltr">${E(c.codigo)}</b>${icono("copy")}</button></div>`;
    const pago=()=>`<h3 class="vth">${t2("p1",n)}</h3>${c.cobros&&c.cobros.length?`<div class="card vtls" role="radiogroup">${c.cobros.map((m,i)=>`<div class="vtv${(via0||c.cobros[0].t)===m.t?" on":""}"><button type="button" role="radio" aria-checked="${(via0||c.cobros[0].t)===m.t}" data-via="${E(m.t)}"><i></i><span><b>${E(via(m.t))}</b>${m.d?`<small dir="auto">${E(m.d)}</small>`:""}</span></button>${m.d?`<button type="button" class="ib" data-cp="${E(m.d)}" aria-label="${E(t2("copiar")+": "+via(m.t))}">${icono("copy")}</button>`:""}</div>`).join("")}</div>`:`<p class="mut vtin">${t2("sinVia",n)}</p>`}${cod}`;
    const sube=k=>`<label class="pill vtup"><span>${icono(pr?"check":"image")}${t2(pr?"listoP":"subir")}</span><input type="file" accept="image/*,application/pdf"></label><textarea class="nt" rows="2" maxlength="500" dir="auto" placeholder="${E(t2("nota"))}" aria-label="${E(t2("nota"))}"></textarea><button type="button" class="pri" data-x="pagado">${t2(k)}</button>`;
    const aviso=(a,b,k)=>`<div class="card vtax ${k||""}"><b>${a}</b>${b?`<p>${b}</p>`:""}</div>`,ver=pru?`<button type="button" class="pill" data-ver="${E(pru.p)}">${icono("image")}${t2("ver")}</button><div class="vtim" hidden></div>`:"";
    const chat=`<div class="vtch"><textarea class="nt" rows="1" maxlength="500" dir="auto" placeholder="${E(soy==="admin"?t2("escribe2"):t2("escribe",n))}" aria-label="${E(soy==="admin"?t2("escribe2"):t2("escribe",n))}"></textarea><button type="button" class="pill" data-x="nota">${t2("enviar")}</button></div>`;
    let h=cab;
    if(soy==="compra"){
      if(e==="abierta"||e==="caducada")h+=(e==="caducada"?aviso(t2("e_caducada"),t2("caducado")):aviso(c.licencia==="excl"?t2("reserva",{n:fecha(c.caduca_at,1)}):c.entregas?t2("entregas",{n:c.entregas}):t2("primera"),t2("garant",{n:E(ot)})))+pago()+`<h3 class="vth">${t2("p2")}</h3><p class="mut vtin">${t2("p2h")}</p>`+sube("pagado");
      else if(e==="pagada")h+=aviso(t2("espera",{n:E(ot)}),t2("esperaH"))+ver+chat+(new Date(c.ahora)-new Date(c.updated_at)>2592e5?`<button type="button" class="pill" data-x="reclama">${icono("flag")}${t2("reclama")}</button>`:"");
      else if(e==="disputa")h+=aviso(ult&&ult.q==="tarde"?t2("disT",{n:E(ot)}):ult&&ult.q==="reclama"?t2("disR"):t2("disC",{n:E(ot)}),t2("disH"),"d")+chat+`<h3 class="vth">${t2("otraP")}</h3>`+sube("enviar");
      else if(e==="entregada")h+=aviso(t2("tuyo"),t2("tuyoH",{n:E(ot)}),"k")+`<button type="button" class="pri" data-x="lib">${icono("plus")}${t2("biblio")}</button><div class="vt2"><button type="button" class="pill" data-x="baja">${icono("wave")}${t2("bajar")}</button><button type="button" class="pill" data-x="lic">${icono("file")}${t2("verLic")}</button></div>`;
      else h+=aviso(t2("cancelado"));
      if(/abierta|pagada|disputa/.test(e))h+=`<button type="button" class="vtq" data-x="cancela">${t2("cancelar")}</button>`;
    }else if(soy==="vende"){
      const ent=`<button type="button" class="pri" data-x="recibido">${icono("check")}${t2("recibido")}</button>`;
      if(e==="abierta"||e==="caducada")h+=aviso(t2("vPend",{n:E(ot)}),t2("miraH",{p:E(P),c:`<bdi dir="ltr">${E(c.codigo)}</bdi>`}))+ent+`<button type="button" class="vtq" data-x="cancela">${t2("cancelarV")}</button>`;
      else if(e==="pagada")h+=aviso(t2("mira"),t2("miraH",{p:E(P),c:`<bdi dir="ltr">${E(c.codigo)}</bdi>`}))+ver+ent+`<button type="button" class="pill" data-x="no">${t2("noLlega")}</button>`+chat;
      else if(e==="disputa")h+=aviso(t2("disV"),t2("disH"),"d")+ver+chat+ent+(new Date(c.ahora)-new Date(c.disputa_at)>6048e5?`<button type="button" class="vtq" data-x="cancela">${t2("cerrarV")}</button>`:"");
      else if(e==="entregada")h+=aviso(t2("entregado"),"","k")+`<button type="button" class="pill" data-x="lic">${icono("file")}${t2("verLic")}</button>`;
      else h+=aviso(t2("cancelado"));
    }else h+=aviso(t2("disV"),t2("disH"),"d")+ver+chat;
    h+=`<h3 class="vth">${t2("historia")}</h3><ol class="vthi">${[...c.pasos].reverse().map(s=>`<li><b>${t2("h_"+s.q)}</b><small>${s.de&&s.de!=="admin"?`<bdi>${E(s.de==="compra"?c.comprador_nombre:c.productor_nombre)}</bdi> · `:""}${E(fecha(s.at,1))}</small>${s.n?`<p dir="auto">${E(s.n)}</p>`:""}</li>`).join("")}</ol>`;
    B.innerHTML=`<div class="vtb0">${h}</div>`;
    const q=k=>B.querySelector(`[data-x="${k}"]`),on=(k,f)=>{const x=q(k);if(x)x.onclick=()=>f(x)};
    B.querySelectorAll("[data-cp]").forEach(x=>x.onclick=()=>copia(x.dataset.cp,x.querySelector("b")||x.parentElement.querySelector("small")||x));
    B.querySelectorAll("[data-via]").forEach(x=>x.onclick=()=>{via0=x.dataset.via;B.querySelectorAll(".vtv").forEach(z=>{const o=z.contains(x);z.classList.toggle("on",o);z.querySelector("[role=radio]").setAttribute("aria-checked",o)})});
    const inp=B.querySelector(".vtup input");if(inp)inp.onchange=async()=>{const f=inp.files[0];inp.value="";if(!f)return;try{pr=await encoge(f);inp.previousElementSibling.innerHTML=icono("check")+t2("listoP");msgOk(t2("listoP"))}catch(e){msgErr(t2("malP"))}};
    on("pagado",x=>{const nt=B.querySelector(".vtup+textarea").value.trim();if(!pr&&!nt){msgErr(t2("falta"));return}hace(x,async()=>{let p=null;if(pr){p=`${UID}/p-${uu()}.${pr.type==="application/pdf"?"pdf":"jpg"}`;await window.r2Beat.put("prueba",p,pr)}try{await rpc("compra_pagada",{p_compra:id,p_metodo:via0||c.cobros&&c.cobros[0]&&c.cobros[0].t||c.metodo||"otro",p_nota:nt,p_prueba:p})}catch(e){if(p)window.r2Beat.remove("prueba",p);throw e}})});
    const r=q("recibido");if(r)doble(r,"recibidoS",()=>hace(r,()=>rpc("compra_recibido",{p_compra:id})));
    const k=q("cancela");if(k)doble(k,0,()=>hace(k,()=>rpc("compra_cancelar",{p_compra:id,p_nota:""})));
    ["no","reclama"].forEach(z=>{const b=q(z);if(b)doble(b,0,()=>hace(b,()=>rpc("compra_desacuerdo",{p_compra:id,p_nota:""})))});
    on("nota",x=>{const a=x.previousElementSibling,v=a.value.trim();if(!v){a.focus();return}hace(x,()=>rpc("compra_nota",{p_compra:id,p_nota:v}))});
    on("lic",()=>licencia(c));
    const trozo=async()=>{const w=await window.r2Beat.download("venta",c.archivo,false);return w.blob()},ext=()=>(c.archivo.match(/\.(\w+)$/)||[])[1]||"mp3";
    on("baja",async x=>{x.disabled=true;msgProg(t2("cargando"));try{const b=await trozo();await saveFile(safeN(c.titulo)+"."+ext(),b);msgOk(t2("guardado"))}catch(e){err(e)}x.disabled=false});
    on("lib",async x=>{x.disabled=true;msgProg(t2("cargando"));try{if(!await window.beatEntra(await trozo(),{title:c.titulo,handle:"",name:c.productor_nombre,id:c.beat_id}))throw new Error(t("notsaved"));x.innerHTML=icono("check")+t2("guardado")}catch(e){err(e);x.disabled=false}});
    const vv=B.querySelector("[data-ver]");if(vv)vv.onclick=async()=>{const m=B.querySelector(".vtim");if(!m.hidden){m.hidden=true;return}vv.disabled=true;try{const b=await(await window.r2Beat.download("prueba",vv.dataset.ver,false)).blob();if(b.type==="application/pdf")await saveFile(safeN(c.codigo)+".pdf",new Blob([b],{type:"application/pdf"}));else{m.innerHTML=`<img alt="${E(t2("ver"))}">`;const i=m.firstChild,u=URL.createObjectURL(b);i.onload=i.onerror=()=>URL.revokeObjectURL(u);i.src=u;m.hidden=false}}catch(e){err(e)}vv.disabled=false}};
  await trae(1);tic=setInterval(()=>{if(!O.el.isConnected){clearInterval(tic);return}if(!document.hidden&&navigator.onLine)trae()},20000)}
window.vtaAbrir=abrir;
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
const T={
 env:["Enviar a revisión","Send for review","提交审核","إرسال للمراجعة","Kirim untuk ditinjau","Envoyer en révision","Invia in revisione"],
 enviado:["Enviado a revisión","Sent for review","已提交审核","أُرسل للمراجعة","Terkirim untuk ditinjau","Envoyé en révision","Inviato in revisione"],
 pendiente:["En revisión","In review","审核中","قيد المراجعة","Sedang ditinjau","En révision","In revisione"],
 rechazado:["No aprobado","Not approved","未通过","غير مقبول","Tidak disetujui","Non approuvée","Non approvato"],
 pu:["Anuncios","Announcements","公告","الإعلانات","Pengumuman","Annonces","Annunci"],
 ac:["Accesos","Access","权限","الصلاحيات","Akses","Accès","Accessi"],
 na1:["Texto","Text","文字","نص","Teks","Texte","Testo"],nv:["Vídeo","Video","视频","فيديو","Video","Vidéo","Video"],
 nw:["Crear","Create","新建","إنشاء","Buat","Créer","Crea"],
 op:["Botón y fecha de fin","Button and end date","按钮和结束日期","الزر وتاريخ الانتهاء","Tombol dan tanggal berakhir","Bouton et date de fin","Pulsante e data di fine"],opc:["Opcional","Optional","可选","اختياري","Opsional","Facultatif","Facoltativo"],
 mas:["Ver todos ({n})","See all ({n})","查看全部（{n}）","عرض الكل ({n})","Lihat semua ({n})","Tout voir ({n})","Vedi tutti ({n})"],
 vac:["Todavía no hay nada publicado.","Nothing published yet.","暂无已发布内容。","لا شيء منشور بعد.","Belum ada yang diterbitkan.","Rien de publié pour l’instant.","Ancora niente di pubblicato."],
 nar:["No hay nada por revisar.","Nothing to review.","没有待审核内容。","لا شيء للمراجعة.","Tidak ada yang perlu ditinjau.","Rien à vérifier.","Niente da revisionare."],
 vm:["No se pudieron cargar los vídeos.","Couldn’t load the videos.","无法加载视频。","تعذر تحميل الفيديوهات.","Video tidak dapat dimuat.","Impossible de charger les vidéos.","Non è stato possibile caricare i video."],
 it:["Tus envíos","Your submissions","你的提交","إرسالاتك","Kirimanmu","Tes envois","I tuoi invii"],
 id:["Lyricist revisa cada anuncio antes de que salga en Explorar. Si cambias uno ya aprobado, vuelve a revisión.","Lyricist reviews every announcement before it appears in Explore. If you change an approved one, it goes back to review.","每条公告在探索页显示前都由 Lyricist 审核。修改已通过的公告后需重新审核。","تراجع Lyricist كل إعلان قبل ظهوره في الاستكشاف. إذا غيّرت إعلانًا مقبولًا يعود للمراجعة.","Lyricist meninjau setiap pengumuman sebelum tampil di Jelajahi. Jika kamu mengubah yang sudah disetujui, ia ditinjau lagi.","Lyricist vérifie chaque annonce avant sa sortie dans Explorer. Si tu en modifies une déjà approuvée, elle repasse en révision.","Lyricist controlla ogni annuncio prima che esca in Esplora. Se ne modifichi uno già approvato, torna in revisione."],
 rt:["Por revisar","To review","待审核","للمراجعة","Perlu ditinjau","À vérifier","Da revisionare"],
 rn:["{n} por revisar","{n} to review","{n} 条待审核","{n} للمراجعة","{n} perlu ditinjau","{n} à vérifier","{n} da revisionare"],
 ab:["El botón lleva a:","The button goes to:","按钮跳转至：","يفتح الزر:","Tombol menuju:","Le bouton mène à :","Il pulsante porta a:"],
 sb:["Sin botón","No button","无按钮","بدون زر","Tanpa tombol","Sans bouton","Senza pulsante"],
 fin:["Termina el {n}","Ends on {n}","{n} 结束","ينتهي في {n}","Berakhir {n}","Se termine le {n}","Finisce il {n}"],
 ok:["Aprobar","Approve","通过","موافقة","Setujui","Approuver","Approva"],
 no:["No aprobar","Don’t approve","不通过","رفض","Tolak","Refuser","Non approvare"],
 mo:["Motivo (lo verá quien lo envió)","Reason (the sender will see it)","原因（提交者可见）","السبب (سيراه المُرسِل)","Alasan (akan dilihat pengirim)","Motif (visible par l’expéditeur)","Motivo (lo vedrà chi l’ha inviato)"],
 can:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler","Annulla"],
 okd:["Aprobado. Ya sale en Explorar","Approved. It’s now in Explore","已通过，已在探索页显示","تمت الموافقة. يظهر الآن في الاستكشاف","Disetujui. Sudah tampil di Jelajahi","Approuvée. Elle est dans Explorer","Approvato. È già in Esplora"],
 okp:["Aprobado. Está en pausa","Approved. It’s paused","已通过，目前暂停","تمت الموافقة. وهو متوقف مؤقتًا","Disetujui. Sedang dijeda","Approuvée. Elle est en pause","Approvato. È in pausa"],
 nod:["No aprobado. Se lo hemos dicho","Not approved. We’ve let them know","未通过，已通知对方","مرفوض. تم إبلاغه","Tidak disetujui. Pengirim sudah diberi tahu","Refusée. La personne est prévenue","Non approvato. Glielo abbiamo detto"],
 cam:["Ha cambiado mientras lo mirabas. Revísalo otra vez.","It changed while you were looking. Please check it again.","内容刚刚有改动，请重新审核。","تغيّر أثناء مشاهدتك له. راجعه مرة أخرى.","Isinya berubah saat kamu melihatnya. Tinjau lagi.","Elle a changé pendant ta lecture. Vérifie-la de nouveau.","È cambiato mentre lo guardavi. Ricontrollalo."],
 err:["No se pudo guardar. Inténtalo otra vez.","Could not save. Try again.","无法保存，请重试。","تعذر الحفظ. حاول مرة أخرى.","Tidak dapat menyimpan. Coba lagi.","Impossible d’enregistrer. Réessaie.","Non è stato possibile salvare. Riprova."],
 et:["Quién puede enviar anuncios","Who can send announcements","谁可以提交公告","من يمكنه إرسال الإعلانات","Siapa yang bisa mengirim pengumuman","Qui peut envoyer des annonces","Chi può inviare annunci"],
 ed:["Solo les aparece esta sección y solo ven lo suyo. Nada sale sin tu aprobación.","They only get this section and only see their own. Nothing goes out without your approval.","他们只能看到此部分及自己的内容。未经你批准不会发布。","يظهر لهم هذا القسم فقط ويرون ما يخصهم فقط. لا يُنشر شيء دون موافقتك.","Mereka hanya melihat bagian ini dan miliknya sendiri. Tak ada yang tampil tanpa persetujuanmu.","Ils n’ont que cette section et ne voient que leurs envois. Rien ne sort sans ton accord.","Solo a loro appare questa sezione e vedono solo le proprie cose. Niente esce senza la tua approvazione."],
 bu:["Buscar por nombre o usuario","Search by name or username","按名称或用户名搜索","ابحث بالاسم أو المستخدم","Cari nama atau nama pengguna","Chercher par nom ou pseudo","Cerca per nome o utente"],
 si:["Dar acceso a {n}","Give {n} access","授权给 {n}","منح {n} صلاحية","Beri akses ke {n}","Donner l’accès à {n}","Dai accesso a {n}"],
 da:["Acceso dado","Access given","已授权","تم منح الصلاحية","Akses diberikan","Accès donné","Accesso dato"],
 qu:["Quitar","Remove","移除","إزالة","Hapus","Retirer","Togli"],qd:["Acceso retirado","Access removed","已移除授权","أُزيلت الصلاحية","Akses dihapus","Accès retiré","Accesso tolto"],
 seg:["¿Seguro? Toca otra vez","Sure? Tap again","确定？再点一次","متأكد؟ اضغط مرة أخرى","Yakin? Ketuk lagi","Sûr ? Touche encore","Sicuro? Tocca di nuovo"],
 na:["Nadie más tiene acceso.","Nobody else has access.","没有其他人有权限。","لا أحد آخر لديه صلاحية.","Belum ada orang lain yang punya akses.","Personne d’autre n’a accès.","Nessun altro ha accesso."],
 cu:["{p} en revisión · {a} aprobados","{p} in review · {a} approved","{p} 审核中 · {a} 已通过","{p} قيد المراجعة · {a} مقبول","{p} ditinjau · {a} disetujui","{p} en révision · {a} approuvées","{p} in revisione · {a} approvati"],
 lim:["Ya hay 10 personas con acceso.","10 people already have access.","已有 10 人获得授权。","لدى 10 أشخاص صلاحية بالفعل.","Sudah ada 10 orang dengan akses.","10 personnes ont déjà accès.","Ci sono già 10 persone con accesso."],
 tope:["Ya tienes 20 anuncios. Borra alguno para enviar otro.","You already have 20 announcements. Delete one to send another.","你已有 20 条公告，请先删除一条。","لديك 20 إعلانًا. احذف واحدًا أولًا.","Kamu sudah punya 20 pengumuman. Hapus satu dulu.","Tu as déjà 20 annonces. Supprimes-en une d’abord.","Hai già 20 annunci. Eliminane qualcuno per inviarne un altro."],
 tope5:["Ya tienes 5 vídeos. Borra alguno para enviar otro.","You already have 5 videos. Delete one to send another.","你已有 5 个视频，请先删除一个。","لديك 5 فيديوهات. احذف واحدًا أولًا.","Kamu sudah punya 5 video. Hapus satu dulu.","Tu as déjà 5 vidéos. Supprimes-en une d’abord.","Hai già 5 video. Eliminane qualcuno per inviarne un altro."],
 k_ad_invite:["te ha dado acceso a Anuncios","gave you access to Announcements","已授权你使用公告","منحك الوصول إلى الإعلانات","memberimu akses ke Pengumuman","t’a donné accès aux Annonces","ti ha dato accesso ad Annunci"],
 k_ad_rev:["ha enviado un anuncio a revisión:","sent an announcement for review:","提交了待审核公告：","أرسل إعلانًا للمراجعة:","mengirim pengumuman untuk ditinjau:","a envoyé une annonce à vérifier :","ha inviato un annuncio in revisione:"],
 k_ad_ok:["ha aprobado tu anuncio:","approved your announcement:","已通过你的公告：","وافقت على إعلانك:","menyetujui pengumumanmu:","a approuvé ton annonce :","ha approvato il tuo annuncio:"],
 k_ad_no:["no ha aprobado tu anuncio:","did not approve your announcement:","未通过你的公告：","لم توافق على إعلانك:","tidak menyetujui pengumumanmu:","n’a pas approuvé ton annonce :","non ha approvato il tuo annuncio:"]};
const t=(k,o)=>{let s=(T[k]||[k])[typeof L==="number"&&L>=0&&L<7?L:0]||T[k][0];for(const x in o)s=s.split("{"+x+"}").join(o[x]);return s};
window.adeq=t;
const c=()=>window.lyricSB,$id=i=>document.getElementById(i),jefe=()=>AD.admin===true;
const persona=u=>(AD.eq||[]).find(p=>p.user_id===u),nom=p=>p?(p.name||(p.handle?"@"+p.handle:"")):"";
let pide=0;
async function equipo(){if(!jefe()||!c())return;const y=++pide;try{const r=await c().rpc("anuncio_equipo");if(r.error)throw r.error;if(y!==pide)return;AD.eq=r.data||[]}catch(e){AD.eq=AD.eq||[]}AD.eqT=Date.now()}
window.adRevBadge=()=>{if(!jefe())return"";if(!AD.eqT||Date.now()-AD.eqT>6e4){AD.eqT=Date.now();const a=pend();equipo().then(()=>{if(pend()!==a&&V.name==="settings"&&!V.sset)render()})}const n=pend();return n?t("rn",{n}):""};
const pend=()=>(AD.eq||[]).reduce((n,p)=>n+(p.pendientes||0),0);
const Q={tab:null,form:null,id:null,y:0,todo:false};
const DEST=[["","destNone"],["reto","destReto"],["perfil","destPerfil"],["componer","destComponer"],["instalar","destInstalar"],["url","destUrl"]];
window.adOpc=(p,boton,d,fin)=>{const u=/^https:/.test(d);setTimeout(()=>{const s=$id(p+"-destino");if(s)s.onchange=()=>{$id(p+"-ul").hidden=s.value!=="url"}},0);
 return `<details class="eqop"${boton||d||fin?" open":""}><summary><span>${esc(t("op"))}</span><small>${esc(t("opc"))}</small>${ic("down")}</summary>
 <label class="fl">${adx("btn")}<input id="${p}-boton" maxlength="40" value="${esc(boton)}"></label>
 <label class="fl">${adx("dest")}<select id="${p}-destino">${DEST.map(([v,k])=>`<option value="${v}"${(u?"url":d)===v?" selected":""}>${esc(adx(k))}</option>`).join("")}</select></label>
 <label class="fl" id="${p}-ul"${u?"":" hidden"}>${esc(adx("destUrl"))}<input id="${p}-url" inputmode="url" placeholder="https://…" value="${u?esc(d):""}"></label>
 <label class="fl">${adx("until")}<input id="${p}-fin" type="datetime-local" value="${fin}"></label></details>`};
window.adPagina=()=>{
 if(Q.form)return `<div class="eqpg">${Q.form==="ad"?adPanel():banPanel(Q.id)}</div>`;
 AD.editId=null;const j=jefe();if(!j)Q.tab="pub";else if(!Q.tab)Q.tab=pend()?"rev":"pub";
 setTimeout(()=>{adLista();if(j&&Q.tab==="acc"){busca();quien()}
  if(!AD.rows||!Q.t||Date.now()-Q.t>2e4){Q.t=Date.now();adAdminLoad();window.banLista&&banLista();if(j)equipo().then(()=>{adLista();quien();pest()})}},0);
 const tb=(k,l)=>`<button role="tab" class="${Q.tab===k?"on":""}" aria-selected="${Q.tab===k}" data-a="eqtab" data-v="${k}"><span>${esc(l)}</span></button>`;
 return `<div class="eqpg">${j?`<div class="stseg eqtb" role="tablist">${tb("pub",t("pu"))}${tb("rev",t("rt"))}${tb("acc",t("ac"))}</div>`:""}${
  Q.tab==="rev"?`<div id="eqrev"></div>`:
  Q.tab==="acc"?`<div class="card eqq"><b>${esc(t("et"))}</b><p class="mut">${esc(t("ed"))}</p><label class="fl"><input id="eqb" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(t("bu"))}" aria-label="${esc(t("bu"))}"></label><div id="eqr"></div><div id="eql"><p class="mut">…</p></div></div>`:
  `<div class="eqnw" role="group" aria-label="${esc(t("nw"))}"><button data-a="eqnew" data-v="ad">${ic("plus")}<span>${esc(t("na1"))}</span></button><button data-a="eqnew" data-v="vid">${ic("plus")}<span>${esc(t("nv"))}</span></button></div>${j?"":`<p class="mut eqint">${esc(t("id"))}</p>`}<div id="eqpub"></div>`}</div>`};
const pest=()=>{const b=document.querySelector('.eqtb [data-v="rev"]');if(!b)return;const n=cola().length;let i=b.querySelector("i.eqn");if(!n){i&&i.remove();return}if(!i){i=document.createElement("i");i.className="eqn";b.append(i)}i.textContent=n};
const cola=()=>[...(AD.rows||[]).map(r=>({r,v:false})),...(AD.vids||[]).map(r=>({r,v:true}))].filter(x=>x.r.estado==="pendiente"&&x.r.created_by!==UID).sort((a,b)=>Date.parse(a.r.updated_at)-Date.parse(b.r.updated_at));
window.adLista=()=>{if(!document.querySelector(".eqpg"))return;pest();revisa();const h=$id("eqpub");if(!h)return;if(!AD.rows){h.innerHTML=`<p class="mut eqva">…</p>`;return}
 const fin=r=>r.termina_at&&Date.parse(r.termina_at)<=Date.now(),vivo=r=>r.activo&&!fin(r)&&r.estado!=="pendiente"&&r.estado!=="rechazado";
 const a=[...AD.rows.map(r=>({r,v:false})),...(AD.vids||[]).map(r=>({r,v:true}))].filter(x=>!jefe()||x.r.estado!=="pendiente").sort((x,y)=>vivo(y.r)-vivo(x.r)||Date.parse(y.r.created_at)-Date.parse(x.r.created_at)),n=Q.todo?a.length:5;
 h.innerHTML=(a.length?`<div class="sgrp eql">${a.slice(0,n).map(({r,v})=>{const rv=r.estado==="pendiente"||r.estado==="rechazado",p=jefe()?persona(r.created_by):null,st=rv?t(r.estado):adx(fin(r)?"expired":r.activo?"active":"paused");
  return `<div class="eqrow"><button class="eqab" data-a="eqed" data-v="${esc(r.id)}">${v?`<img src="${esc(r.poster)}" alt="">`:`<span class="adhs" style="${aicCol(r.icono)}">${aic(r.icono)}</span>`}<span class="sm1"><b dir="auto">${esc(r.titulo)}</b><small><span class="${vivo(r)?"eqsi1":""}">${esc(st)}</span>${p?` · <bdi>${esc(nom(p))}</bdi>`:""}${r.estado==="rechazado"&&r.motivo?`: <bdi>${esc(r.motivo)}</bdi>`:""}</small></span></button>${rv||fin(r)?ic("next","flip"):`<button class="exsw${r.activo?" on":""}" data-a="${v?"bantog":"adtog"}" data-v="${esc(r.id)}" role="switch" aria-checked="${!!r.activo}" aria-label="${esc(adx("active")+": "+r.titulo)}"><i></i></button>`}</div>`}).join("")}</div>`:`<p class="mut eqva">${esc(t("vac"))}</p>`)+(a.length>n?`<button class="pill eqmas" data-a="eqmas">${esc(t("mas",{n:a.length}))}</button>`:"")+(AD.vidMal?`<p class="mut eqva">${esc(t("vm"))}</p>`:"")};
const abre=(f,id)=>{Q.y=scrollY||($id("pg")||{}).scrollTop||0;Q.form=f;Q.id=id||null;const r=id&&f==="ad"&&(AD.rows||[]).find(x=>x.id===id);AD.editId=r?id:null;AD.formOn=r?!!r.activo:true;V.sdir="in";render();scrollTo(0,0)};
window.adCerrar=()=>{Q.form=null;Q.id=null;Q.t=0;AD.editId=null;V.sdir="back";render();const y=Q.y;scrollTo(0,y);requestAnimationFrame(()=>scrollTo(0,y))};
Object.assign(A,{eqtab:(i,v)=>{if(Q.tab===v)return;Q.tab=v;render();scrollTo(0,0)},eqnew:(i,v)=>abre(v),eqmas:()=>{Q.todo=true;adLista()},eqed:(i,v)=>abre((AD.vids||[]).some(x=>x.id===v)?"vid":"ad",v)});
{const b0=A.sback;A.sback=(i,v,b)=>{if(V.sset==="ads"&&Q.form){adCerrar();return}Q.tab=null;b0(i,v,b)};const s0=A.scat;A.scat=(i,v,b)=>{if(v==="ads"){Q.form=null;Q.tab=null;Q.todo=false;Q.t=0}s0(i,v,b)}}
function busca(){const i=$id("eqb"),r=$id("eqr");if(!i||!window.evUserSearch)return;
 evUserSearch(i,r,{excludeTaken:false,onPick:p=>{r.innerHTML=`<button type="button" class="pri eqsi">${ic("check")}<span dir="auto">${esc(t("si",{n:p.name||"@"+p.handle}))}</span></button>`;
  r.firstChild.onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;try{const q=await c().rpc("anuncio_gestor_poner",{p_handle:p.handle});if(q.error)throw q.error;r.innerHTML="";msgOk(t("da"));await equipo();quien()}catch(e){b.disabled=false;msgErr(/demasiados/.test(e&&e.message||"")?t("lim"):t("err"))}}}})}
function quien(){const h=$id("eql");if(!h)return;const a=(AD.eq||[]).filter(p=>p.gestor);
 h.innerHTML=a.length?a.map(p=>`<div class="evprow"><span class="sm1"><b dir="auto">${esc(nom(p)||"—")}</b><span class="mut">${p.handle?`<bdi>@${esc(p.handle)}</bdi> · `:""}${esc(t("cu",{p:p.pendientes,a:p.publicados}))}</span></span><button type="button" class="pill" data-eqq="${esc(p.user_id)}">${esc(t("qu"))}</button></div>`).join(""):`<p class="mut">${esc(t("na"))}</p>`;
 h.querySelectorAll("[data-eqq]").forEach(b=>b.onclick=async()=>{if(!b.dataset.s){b.dataset.s=1;b.textContent=t("seg");setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=t("qu")}},4000);return}
  b.disabled=true;try{const q=await c().rpc("anuncio_gestor_quitar",{p_user:b.dataset.eqq});if(q.error)throw q.error;msgOk(t("qd"));await equipo();quien()}catch(e){b.disabled=false;msgErr(t("err"))}})}
const DN={reto:"destReto",perfil:"destPerfil",componer:"destComponer",instalar:"destInstalar"};let huella="";
const revisa=()=>{const h=$id("eqrev");if(!h)return;const q=cola();
 const k=q.map(x=>x.r.id+x.r.updated_at+nom(persona(x.r.created_by))).join()+L+!!AD.rows;if(h.firstChild&&k===huella)return;huella=k;h.innerHTML="";if(!q.length){h.innerHTML=`<p class="mut eqva">${AD.rows?esc(t("nar")):"…"}</p>`;return}
 const card=document.createElement("div");card.className="card eqrev";h.append(card);
 q.forEach(({r,v})=>{const d=document.createElement("div");d.className="eqit";const p=persona(r.created_by),de=String(r.destino||""),fin=r.termina_at?new Date(r.termina_at).toLocaleString(["es","en","zh","ar","id","fr","it"][L]||"es",{dateStyle:"medium",timeStyle:"short"}):"";
  d.innerHTML=`<p class="eqau"><b dir="auto">${esc(nom(p)||"—")}</b>${p&&p.handle&&p.name?` <span class="mut"><bdi>@${esc(p.handle)}</bdi></span>`:""}</p><div class="eqpv"></div>${v?`<p class="eqti" dir="auto">${esc(r.titulo)}</p>`:""}<p class="mut eqds">${r.boton&&de?`${esc(t("ab"))} <bdi>${esc(DN[de]?adx(DN[de]):de)}</bdi>`:esc(t("sb"))}${fin?"<br>"+esc(t("fin",{n:fin})):""}</p><div class="row eqbt"><button type="button" class="pri">${ic("check")}<span>${esc(t("ok"))}</span></button><button type="button" class="pill">${esc(t("no"))}</button></div>`;
  const pv=d.querySelector(".eqpv");if(v&&window.banPieza)pv.append(banPieza(r));else pv.innerHTML=`<div class="adcard" style="${aicCol(r.icono)}"><span class="adhs">${aic(r.icono)}</span><div class="adbd"><b dir="auto">${esc(r.titulo)}</b><p dir="auto">${esc(r.texto)}</p>${r.boton?`<span class="adgo"><span>${esc(r.boton)}</span>${ic("next","flip")}</span>`:""}</div></div>`;
  const bt=d.querySelector(".eqbt"),[si,no]=bt.children;
  const manda=async(ok,m,b)=>{b.disabled=true;try{const z=await c().rpc("anuncio_revisar",{p_id:r.id,p_video:v,p_visto:r.updated_at,p_ok:ok,p_motivo:m||""});if(z.error)throw z.error;
    if(z.data)msgOk(t(ok?r.activo?"okd":"okp":"nod"));else msgErr(t("cam"));AD.t=0;window.banOtra&&banOtra();await Promise.all([equipo(),adAdminLoad(),window.banLista&&banLista()]);adLista()}catch(e){b.disabled=false;msgErr(t("err"))}};
  si.onclick=()=>manda(true,"",si);
  no.onclick=()=>{const w=document.createElement("div");w.innerHTML=`<label class="fl">${esc(t("mo"))}<input maxlength="200"></label><div class="row eqbt"><button type="button" class="pill dgr">${esc(t("no"))}</button><button type="button" class="pill">${esc(t("can"))}</button></div>`;bt.hidden=true;bt.style.display="none";d.append(w);const [a,b]=w.querySelectorAll("button"),i=w.querySelector("input");i.focus();a.onclick=()=>manda(false,i.value,a);b.onclick=()=>{w.remove();bt.hidden=false;bt.style.display=""}};
  card.append(d)})};
const kt=window.ixKindTxt;window.ixKindTxt=k=>T["k_"+k]?t("k_"+k):kt?kt(k):"";
const n2=window.ix2Notice;window.ix2Notice=n=>{if(!n||!/^ad_/.test(n.kind||""))return n2?n2(n):false;
 if(!adVe()){AD.admin=null;adCheck()}Q.form=null;Q.t=0;Q.tab=n.kind==="ad_rev"?"rev":null;V.name="settings";V.sset="ads";V.sdir="in";V.menu=false;render();scrollTo(0,0);return true};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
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
const sube=(u,f,ty,n)=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open("PUT",u);x.setRequestHeader("Content-Type",ty);if(n)x.upload.onprogress=e=>e.lengthComputable&&n(e.loaded/e.total);x.onload=()=>x.status<300?ok():no(Error("put"));x.onerror=x.ontimeout=()=>no(Error("put"));x.timeout=300000;x.send(f)});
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
  catch(e){P.sube=0;b.disabled=false;s.textContent=s0;error(e&&e.message==="full"?t("eL"):e&&e.message==="full5"?adeq("tope5"):adx("fail"))}}});
window.banLoad=carga;window.banPieza=x=>{const e=pieza(x);mira(e);return e};window.banLista=lista;window.banOtra=()=>{B.t=0};window.banPanel=id=>{P.ed=id&&(P.l||[]).find(x=>x.id===id)||null;return panel()};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
const T={
 t:["Strikes","Strikes","违规警告","الإنذارات","Strike","Strikes","Strike"],
 de:["{n} de 3","{n} of 3","{n}/3","{n} من 3","{n} dari 3","{n} sur 3","{n} di 3"],
 n:["Publicar o vender como tuyo algo ajeno lleva a perder la cuenta: tres strikes.","Publishing or selling someone else’s work as yours can cost you your account: three strikes.","将他人作品当作自己的发布或出售，累计三次警告将失去账户。","نشر عمل غيرك أو بيعه على أنه لك قد يُفقدك حسابك: ثلاثة إنذارات.","Menerbitkan atau menjual karya orang lain sebagai milikmu bisa membuatmu kehilangan akun: tiga strike.","Publier ou vendre l’œuvre d’autrui comme la tienne peut te coûter ton compte : trois strikes.","Pubblicare o vendere come tuo qualcosa di altri porta a perdere l’account: tre strike."],
 i:["Recibes un strike si publicas o vendes como tuyo un beat, una letra o una canción de otra persona, o si haces trampas para ganar méritos. Siempre lo decide una persona, nunca un sistema automático.","You get a strike if you publish or sell someone else’s beat, lyrics or song as yours, or cheat to earn merits. A person always decides, never an automatic system.","如果你将他人的伴奏、歌词或歌曲当作自己的发布或出售，或作弊获取积分，就会收到警告。始终由人工决定，绝不自动处理。","تتلقى إنذارًا إذا نشرت أو بعت إيقاعًا أو كلمات أو أغنية لغيرك على أنها لك، أو غششت لكسب النقاط. القرار دائمًا لإنسان، لا لنظام آلي.","Kamu mendapat strike jika menerbitkan atau menjual beat, lirik, atau lagu orang lain sebagai milikmu, atau curang demi poin. Selalu diputuskan oleh manusia, bukan sistem otomatis.","Tu reçois un strike si tu publies ou vends comme tien le beat, les paroles ou la chanson d’autrui, ou si tu triches pour gagner des mérites. C’est toujours une personne qui décide, jamais un système automatique.","Ricevi uno strike se pubblichi o vendi come tuo un beat, un testo o una canzone di un’altra persona, o se bari per guadagnare meriti. Lo decide sempre una persona, mai un sistema automatico."],
 r1:["Se retira la obra.","The work is taken down.","作品被下架。","يُزال العمل.","Karya diturunkan.","L’œuvre est retirée.","L’opera viene ritirata."],
 r2:["Además, 30 días sin publicar.","Plus 30 days without publishing.","并且 30 天内不能发布。","إضافةً إلى 30 يومًا دون نشر.","Ditambah 30 hari tidak bisa menerbitkan.","En plus, 30 jours sans publier.","Inoltre, 30 giorni senza pubblicare."],
 r3:["Se elimina la cuenta, pasados 14 días para responder.","The account is deleted, after 14 days to reply.","给予 14 天申诉期后删除账户。","يُحذف الحساب بعد مهلة 14 يومًا للرد.","Akun dihapus, setelah 14 hari untuk menanggapi.","Le compte est supprimé, après 14 jours pour répondre.","L’account viene eliminato, passati 14 giorni per rispondere."],
 ajena:["Obra ajena publicada como propia","Someone else’s work published as your own","将他人作品当作自己的发布","عمل لشخص آخر نُشر على أنه لك","Karya orang lain diterbitkan sebagai milik sendiri","Œuvre d’autrui publiée comme la tienne","Opera altrui pubblicata come propria"],
 venta:["Venta de una obra ajena","Selling someone else’s work","出售他人作品","بيع عمل لشخص آخر","Menjual karya orang lain","Vente de l’œuvre d’autrui","Vendita di un’opera altrui"],
 trampa:["Trampas para ganar méritos","Cheating to earn merits","作弊获取积分","غش لكسب النقاط","Curang demi poin","Triche pour gagner des mérites","Trucchi per guadagnare meriti"],
 off:["Retirado: ya no cuenta","Withdrawn: it no longer counts","已撤销，不再计入","سُحب: لم يعد يُحتسب","Dicabut: tidak lagi dihitung","Retiré : il ne compte plus","Ritirato: non conta più"],
 q:["Si no estás de acuerdo, responde en 14 días. Lo volveremos a revisar.","If you disagree, reply within 14 days. We’ll review it again.","如有异议，请在 14 天内回复，我们会重新审核。","إن لم توافق فأجب خلال 14 يومًا. سنراجعه مجددًا.","Jika tidak setuju, tanggapi dalam 14 hari. Kami akan meninjaunya lagi.","Si tu n’es pas d’accord, réponds sous 14 jours. Nous le réexaminerons.","Se non condividi la decisione, rispondi entro 14 giorni. La ricontrolleremo."],
 ph:["Explica por qué la obra es tuya o qué permiso tienes","Explain why the work is yours or what permission you have","说明作品为何属于你，或你获得了什么许可","اشرح لماذا العمل لك أو ما الإذن الذي لديك","Jelaskan mengapa karya itu milikmu atau izin apa yang kamu punya","Explique pourquoi l’œuvre est à toi ou quelle autorisation tu as","Spiega perché l’opera è tua o quale permesso hai"],
 go:["Enviar respuesta","Send reply","发送回复","إرسال الرد","Kirim tanggapan","Envoyer la réponse","Invia risposta"],
 sent:["Respuesta enviada","Reply sent","回复已发送","أُرسل الرد","Tanggapan terkirim","Réponse envoyée","Risposta inviata"],
 mine:["Tu respuesta","Your reply","你的回复","ردك","Tanggapanmu","Ta réponse","La tua risposta"],
 k:["te ha puesto un strike","gave you a strike","向你发出了警告","وجّه إليك إنذارًا","memberimu strike","t’a mis un strike","ti ha dato uno strike"],
 k0:["ha retirado un strike","withdrew a strike","撤销了一次警告","سحب إنذارًا","mencabut strike","a retiré un strike","ha ritirato uno strike"],
 kr:["ha respondido a un strike","replied to a strike","回复了警告","ردّ على إنذار","menanggapi strike","a répondu à un strike","ha risposto a uno strike"],
 put:["Poner strike","Give a strike","发出警告","توجيه إنذار","Beri strike","Mettre un strike","Dai uno strike"],
 why:["Motivo","Reason","原因","السبب","Alasan","Motif","Motivo"],
 nph:["Qué ha pasado y cómo lo has comprobado. Lo leerá la persona.","What happened and how you checked it. The person will read it.","发生了什么、你如何核实。对方会看到。","ما حدث وكيف تحققت منه. سيقرؤه الشخص.","Apa yang terjadi dan bagaimana kamu memeriksanya. Orangnya akan membacanya.","Ce qui s’est passé et comment tu l’as vérifié. La personne le lira.","Cosa è successo e come l’hai verificato. Lo leggerà la persona."],
 act:["Strikes en vigor: {n} de 3","Active strikes: {n} of 3","有效警告：{n}/3","الإنذارات السارية: {n} من 3","Strike aktif: {n} dari 3","Strikes en vigueur : {n} sur 3","Strike in vigore: {n} di 3"],
 rem:["Retirar strike","Withdraw strike","撤销警告","سحب الإنذار","Cabut strike","Retirer le strike","Ritira strike"],
 cl:["Eliminar la cuenta","Delete the account","删除该账户","حذف الحساب","Hapus akun","Supprimer le compte","Elimina l’account"],
 cl2:["Se borra todo y no se puede deshacer","Everything is erased and can’t be undone","将全部删除且无法恢复","سيُمحى كل شيء ولا يمكن التراجع","Semua terhapus dan tak bisa dibatalkan","Tout est effacé, sans retour possible","Si elimina tutto e non si può annullare"],
 done:["Hecho","Done","已完成","تم","Selesai","C’est fait","Fatto"],sure:["¿Seguro? Toca otra vez","Sure? Tap again","确定吗？再点一次","متأكد؟ المس مرة أخرى","Yakin? Ketuk lagi","Sûr ? Touche encore","Sicuro? Tocca di nuovo"],
 e:["No se pudo completar. Prueba otra vez.","Couldn’t finish. Try again.","未能完成，请重试。","تعذّر الإتمام. حاول مجددًا.","Gagal. Coba lagi.","Impossible pour l’instant. Réessaie.","Non è stato possibile completare. Riprova."],
 e24:["Ya tiene un strike de hoy. Lo descubierto a la vez cuenta como uno.","They already have a strike today. Works found together count as one.","今天已有一次警告。同时发现的计为一次。","لديه إنذار اليوم. ما يُكتشف معًا يُحتسب واحدًا.","Sudah ada strike hari ini. Temuan bersamaan dihitung satu.","Un strike a déjà été mis aujourd’hui. Ce qui est découvert ensemble compte pour un.","Ha già uno strike di oggi. Ciò che si scopre insieme conta come uno."],
 en:["Escribe el motivo (10 letras o más)","Write the reason (10 letters or more)","请填写原因（至少 10 个字）","اكتب السبب (10 أحرف على الأقل)","Tulis alasannya (minimal 10 huruf)","Écris le motif (10 lettres ou plus)","Scrivi il motivo (10 lettere o più)"],
 aj:["Ese audio ya lo publicó otra persona. Si es tuyo, escríbenos desde Ajustes, en Ayuda.","Someone else already published that audio. If it’s yours, write to us from Settings, under Help.","该音频已由他人发布。如果是你的作品，请在设置的帮助中联系我们。","نشر شخص آخر هذا الصوت من قبل. إن كان لك فراسلنا من الإعدادات، قسم المساعدة.","Audio itu sudah diterbitkan orang lain. Jika milikmu, hubungi kami lewat Bantuan di Pengaturan.","Cet audio a déjà été publié par quelqu’un d’autre. S’il est à toi, écris-nous depuis Réglages, dans Aide.","Quell’audio l’ha già pubblicato un’altra persona. Se è tuo, scrivici da Impostazioni, in Aiuto."],
 re:["Esta obra se retiró con un strike y no se puede volver a publicar.","This work was taken down with a strike and can’t be published again.","该作品因警告被下架，不能再次发布。","أُزيل هذا العمل بإنذار ولا يمكن نشره مجددًا.","Karya ini diturunkan karena strike dan tidak bisa diterbitkan lagi.","Cette œuvre a été retirée avec un strike et ne peut plus être publiée.","Quest’opera è stata ritirata con uno strike e non si può ripubblicare."],
 sa:["Ahora no puedes publicar por tus strikes. Míralos en Ajustes, en Cuenta.","You can’t publish right now because of your strikes. See them in Settings, under Account.","由于警告，你目前无法发布。请在设置的账户中查看。","لا يمكنك النشر الآن بسبب إنذاراتك. اطّلع عليها في الإعدادات، قسم الحساب.","Kamu belum bisa menerbitkan karena strike. Lihat di Pengaturan, bagian Akun.","Tu ne peux pas publier pour l’instant à cause de tes strikes. Vois-les dans Réglages, dans Compte.","Ora non puoi pubblicare per i tuoi strike. Guardali in Impostazioni, in Account."]
};
const x=(k,o)=>{const i=(S.lang|0)>=0&&(S.lang|0)<7?S.lang|0:0;let s=T[k][i];if(o)for(const z in o)s=s.replace("{"+z+"}",o[z]);return s};
const c=()=>window.lyricSB,FU="3bc4c63b-08a4-4867-b89d-1e4f5282556e",COL="id,numero,motivo,obra,nota,at,retirado_at,respuesta,respuesta_at";
const fecha=d=>{try{return new Date(d).toLocaleDateString(["es","en","zh","ar","id","fr","it"][S.lang|0]||"es",{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}};
const puntos=n=>`<span class="stkp" aria-hidden="true">${[1,2,3].map(i=>`<i${i<=n?' class="on"':""}></i>`).join("")}</span>`;
window.stkNote=()=>`<p class="mut stkn">${esc(x("n"))}</p>`;
window.stkErr=e=>{const m=String((e&&(e.message||e.code))||e||"");return /beat_ajeno/.test(m)?x("aj"):/retirada/.test(m)?x("re"):/sancion/.test(m)?x("sa"):""};
const uno=(s,ab)=>`<div class="stk1${s.retirado_at?" off":""}"><b>${esc(x(s.motivo))}</b><span class="mut">${esc([s.obra,fecha(s.at)].filter(Boolean).join(" · "))}</span><p>${esc(s.nota)}</p>${s.retirado_at?`<p class="mut">${esc(x("off"))}</p>`:s.respuesta?`<p class="mut">${esc(x("mine"))}: ${esc(s.respuesta)}</p>`:Date.now()-Date.parse(s.at)<12096e5?`<p class="mut">${esc(x("q"))}</p><textarea class="nt" rows="3" maxlength="1000" placeholder="${esc(x("ph"))}" aria-label="${esc(x("ph"))}"></textarea><div class="row"><button type="button" class="pill xs" data-stkr="${esc(s.id)}">${esc(x("go"))}</button></div><p class="mut stkm" aria-live="polite"></p>`:""}</div>`;
const une=box=>box.querySelectorAll("[data-stkr]").forEach(b=>b.onclick=async ev=>{ev.stopPropagation();const w=b.closest(".stk1"),ta=w.querySelector("textarea"),v=ta.value.trim();if(!v){ta.focus();return}b.disabled=true;
  try{const r=await c().rpc("responder_strike",{p_id:b.dataset.stkr,p_texto:v.slice(0,1000)});if(r.error||!r.data)throw 0;ta.remove();b.parentElement.remove();w.querySelector(".stkm").textContent=x("sent")}catch(e){b.disabled=false;w.querySelector(".stkm").textContent=x("e")}});
window.stkCard=()=>{setTimeout(carga,0);
  return `<div class="card bkc stkc"><div class="bkh"><span class="sic" style="--c:#c9793f">${ic("flag")}</span><b>${esc(x("t"))}</b><span class="stkh"></span></div><p class="mut bkl">${esc(x("i"))}</p><ol class="stkl">${["r1","r2","r3"].map(k=>`<li>${esc(x(k))}</li>`).join("")}</ol><div class="stkv"></div></div>`};
async function carga(){const card=document.querySelector(".stkc");if(!card||GUEST||typeof UID==="undefined"||!UID||!c())return;
  try{const r=await c().from("strikes").select(COL).eq("user_id",UID).order("at",{ascending:false}).limit(20);if(r.error||!card.isConnected)return;const L=r.data||[],n=L.filter(s=>!s.retirado_at).length;
    card.querySelector(".stkh").innerHTML=puntos(n)+`<span class="mut">${esc(x("de",{n}))}</span>`;const v=card.querySelector(".stkv");v.innerHTML=L.map(s=>uno(s)).join("");une(v)}catch(e){}}
window.stkKind=k=>k==="strike"?x("k"):k==="strike_no"?x("k0"):k==="strike_r"?x("kr"):"";
window.stkNt=async n=>{const r=await c().from("strikes").select(COL).eq("id",n.ref_id).maybeSingle();if(r.error)throw r.error;const s=r.data;if(!s)return"";
  if(n.kind!=="strike_r")return uno(s)+(n.kind==="strike"&&!s.retirado_at?`<p class="mut">${esc(x("r"+s.numero))}</p>`:"");
  return `<div class="stk1"><b>${esc(x(s.motivo))}</b><span class="mut">${esc([s.obra,fecha(s.at)].filter(Boolean).join(" · "))}</span><p>${esc(s.nota)}</p><p class="ntex">${esc(s.respuesta||"").replace(/\n/g,"<br>")}</p>${s.retirado_at?`<p class="mut">${esc(x("off"))}</p>`:`<div class="row"><button type="button" class="pill xs" data-stkq="${esc(s.id)}">${esc(x("rem"))}</button></div><p class="mut stkm" aria-live="polite"></p>`}</div>`};
window.stkRep=async n=>{const r=await c().rpc("ver_strikes",{p_report:n.ref_id}),d=!r.error&&r.data&&r.data[0];if(!d)return"";n.stk=d;const ya=d.de_denuncia&&!d.retirado;
  return `<div class="stkf"><div class="stkh">${puntos(d.activos)}<span class="mut">${esc(x("act",{n:d.activos}))}</span></div>${ya?`<div class="row"><button type="button" class="pill xs" data-stkq="${esc(d.de_denuncia)}">${esc(x("rem"))}</button></div>`:d.activos<3?`<label class="fl">${esc(x("why"))}<select>${["ajena","venta","trampa"].map(k=>`<option value="${k}">${esc(x(k))}</option>`).join("")}</select></label><textarea class="nt" rows="3" maxlength="600" placeholder="${esc(x("nph"))}" aria-label="${esc(x("nph"))}"></textarea><div class="row"><button type="button" class="pill xs dgr" data-stkp>${esc(x("put"))}</button></div>`:""}${d.cerrable?`<p class="mut">${esc(x("cl2"))}</p><div class="row"><button type="button" class="pill xs dgr" data-stkx>${esc(x("cl"))}</button></div>`:""}<p class="mut stkm" aria-live="polite"></p></div>`};
window.stkWire=(box,n,fin)=>{une(box);const m=t=>{const e=box.querySelector(".stkm");if(e)e.textContent=t};
  const dos=(b,f)=>{if(!b)return;const lb=b.textContent;b.onclick=async ev=>{ev.stopPropagation();if(!b.dataset.c){b.dataset.c=1;b.textContent=x("sure");setTimeout(()=>{if(b.isConnected&&b.dataset.c){delete b.dataset.c;b.textContent=lb}},4000);return}
    delete b.dataset.c;b.textContent=lb;b.disabled=true;try{await f();b.closest(".row").remove();m(x("done"));fin&&fin()}catch(e){b.disabled=false;m(typeof e==="string"?e:/muy_seguido/.test((e&&e.message)||"")?x("e24"):x("e"))}}};
  dos(box.querySelector("[data-stkp]"),async()=>{const nt=box.querySelector(".stkf textarea").value.trim();if(nt.length<10)throw x("en");const r=await c().rpc("poner_strike",{p_report:n.ref_id,p_motivo:box.querySelector(".stkf select").value,p_nota:nt});if(r.error)throw r.error});
  dos(box.querySelector("[data-stkq]"),async()=>{const r=await c().rpc("quitar_strike",{p_id:box.querySelector("[data-stkq]").dataset.stkq});if(r.error||!r.data)throw r.error||0});
  dos(box.querySelector("[data-stkx]"),async()=>{if(!n.rp||!n.rp.persona)throw 0;const r=await c().functions.invoke("delete-account",{body:{usuario:n.rp.persona}});if(r.error||!r.data||!r.data.ok)throw 0})};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
const T={
 tl:["Se parece a una letra ya publicada","This looks like lyrics already published","与已发布的歌词相似","تشبه كلمات منشورة من قبل","Mirip dengan lirik yang sudah terbit","Ça ressemble à des paroles déjà publiées","Somiglia a un testo già pubblicato"],
 ta:["Suena como un beat ya publicado","This sounds like a beat already published","与已发布的伴奏相似","يشبه إيقاعًا منشورًا من قبل","Terdengar seperti beat yang sudah terbit","Ça sonne comme un beat déjà publié","Suona come un beat già pubblicato"],
 de:["«{t}», de {n}","“{t}”, by {n}","《{t}》，作者 {n}","«{t}»، بقلم {n}","“{t}”, oleh {n}","« {t} », de {n}","«{t}», di {n}"],
 ot:["Es de otra persona.","It belongs to someone else.","属于另一位用户。","تعود لشخص آخر.","Milik orang lain.","Cela appartient à quelqu’un d’autre.","È di un’altra persona."],
 pl:["Si es tuya o tienes permiso, publícala. Una persona comparará las dos.","If it’s yours or you have permission, publish it. A person will compare them.","如果是你的作品或已获许可，可以发布。我们会人工比对两者。","إن كانت لك أو لديك إذن فانشرها. سيقارن شخص بينهما.","Kalau ini milikmu atau kamu punya izin, terbitkan saja. Seseorang akan membandingkan keduanya.","Si elles sont à toi ou si tu as l’autorisation, publie-les. Une personne comparera les deux.","Se è tua o hai il permesso, pubblicala. Una persona confronterà le due."],
 pa:["Puede que uséis el mismo loop. Si es tuyo o tienes permiso, publícalo. Una persona comparará los dos.","You may both be using the same loop. If it’s yours or you have permission, publish it. A person will compare them.","可能是你们用了同一个 loop。如果是你的作品或已获许可，可以发布。我们会人工比对两者。","ربما تستخدمان الـ loop نفسه. إن كان لك أو لديك إذن فانشره. سيقارن شخص بينهما.","Mungkin kalian memakai loop yang sama. Kalau ini milikmu atau kamu punya izin, terbitkan saja. Seseorang akan membandingkan keduanya.","Vous utilisez peut-être le même loop. S’il est à toi ou si tu as l’autorisation, publie-le. Une personne comparera les deux.","Forse usate lo stesso loop. Se è tuo o hai il permesso, pubblicalo. Una persona confronterà i due."],
 no:["Revisar antes","Check first","先检查","راجع أولًا","Periksa dulu","Vérifier d’abord","Controlla prima"],
 si:["Publicar igualmente","Publish anyway","仍然发布","انشر على أي حال","Tetap terbitkan","Publier quand même","Pubblica comunque"],
 mi:["Comprobando el beat…","Checking the beat…","正在检查伴奏…","جارٍ فحص الإيقاع…","Memeriksa beat…","Vérification du beat…","Verifica del beat…"],
 co:["Coincidencia: {n} %","Match: {n}%","重合度：{n}%","التطابق: {n}%","Kecocokan: {n}%","Correspondance : {n} %","Corrispondenza: {n} %"],
 nu:["La denunciada","The reported one","被举报的作品","المُبلَّغ عنها","Yang dilaporkan","Celle signalée","Quella segnalata"],
 or:["La otra","The other one","另一作品","الأخرى","Yang satunya","L’autre","L’altra"],
 ve:["Versos que coinciden","Matching lines","重合的歌词","الأسطر المتطابقة","Baris yang cocok","Vers en commun","Versi che coincidono"],
 sg:["empieza a coincidir en {s}","starts matching at {s}","从 {s} 开始重合","يبدأ التطابق عند {s}","mulai cocok pada {s}","commence à correspondre à {s}","inizia a coincidere a {s}"],
 fe:["La fecha es la de publicación en Lyricist: no prueba quién la creó antes.","The date is when it was published on Lyricist: it doesn’t prove who created it first.","日期为在 Lyricist 上的发布时间，不能证明谁先创作。","التاريخ هو تاريخ النشر في Lyricist ولا يثبت من أبدعها أولًا.","Tanggalnya adalah saat terbit di Lyricist: bukan bukti siapa yang lebih dulu membuatnya.","La date est celle de la publication sur Lyricist : elle ne prouve pas qui l’a créée en premier.","La data è quella di pubblicazione su Lyricist: non prova chi l’ha creata prima."],
 ya:["La otra obra ya no está publicada.","The other work is no longer published.","另一作品已不再公开。","لم يعد العمل الآخر منشورًا.","Karya yang satunya sudah tidak terbit.","L’autre œuvre n’est plus publiée.","L’altra opera non è più pubblicata."]};
const ix=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,o)=>{let s=T[k][ix()];if(o)for(const z in o)s=s.split("{"+z+"}").join(o[z]);return s};
const c=()=>window.lyricSB,tope=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("tarda")),ms))]);
let D=null;
const pregunta=(tipo,r)=>new Promise(ok=>{let hecho=0;const m=document.getElementById("modal"),z=m.style.zIndex,fin=v=>{if(hecho)return;hecho=1;clearInterval(iv);D=null;if(V.modal==="parecido"){V.modal=false;modal()}setTimeout(()=>{m.style.zIndex=z},420);ok(v)};
  D={tipo,r,fin};try{toastHide()}catch(e){}m.style.zIndex="10050";V.modal="parecido";modal();const iv=setInterval(()=>{if(V.modal!=="parecido")fin(false)},150)});
window.IDM=Object.assign(window.IDM||{},{parecido:m=>{if(!D){V.modal=false;modal();return}const r=D.r,a=D.tipo==="audio",q=r.handle?"@"+r.handle:"";
  m.innerHTML=`<div class="sheet avp parh"><span class="avc" aria-hidden="true">${ic("flag")}</span><h3>${esc(x(a?"ta":"tl"))}</h3><p class="parq"><b dir="auto">${esc(r.titulo?q?x("de",{t:r.titulo,n:q}):r.titulo:x("ot"))}</b></p><p>${esc(x(a?"pa":"pl"))}</p><div class="avb"><button type="button" class="pri" data-a="parno">${esc(x("no"))}</button><button type="button" class="pill" data-a="parsi">${esc(x("si"))}</button></div></div>`}});
Object.assign(A,{parno:()=>D&&D.fin(false),parsi:()=>D&&D.fin(true)});
const una=r=>{if(r.error)throw r.error;return(r.data&&r.data[0])||null};
window.parecidoLetra=async s=>{try{const l=(s.sheets||[]).map(h=>h.text||"").join("\n").trim();if(l.length<40||!c()||GUEST||!UID||navigator.onLine===false)return true;
  const r=una(await tope(c().rpc("letra_parecida",{p_song:String(s.id),p_lyrics:l.slice(0,20000)}),2500));return r?await pregunta("letra",r):true}catch(e){return true}};
let car=null;const carga=()=>window.huellaAudio?Promise.resolve():car||(car=new Promise((ok,no)=>{const e=document.createElement("script");e.src="./huella.js";e.onload=ok;e.onerror=()=>{car=null;e.remove();no(new Error("huella"))};document.head.appendChild(e)}));
const guarda=async(path,onda)=>{if(!onda)return;try{await c().from("beat_ondas").insert({path,onda})}catch(e){}};
window.parecidoBeat=async(blob,path,publica,di,oido)=>{try{if(di)di(x("mi"));
  const r=await tope((async()=>{await carga();const h=await huellaAudio(blob);guarda(path,oido?await ondaAudio(oido):h&&h.onda);return h?una(await c().rpc("beat_parecido",{p_path:path,p_h:h.h,p_t:h.t})):null})(),20000);
  return r&&publica?await pregunta("audio",r):true}catch(e){return true}};
const LET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",valores=s=>Array.from(s,q=>Math.max(0,LET.indexOf(q))/63),ON=new Map();let au=null,id="",G=null,raf=0,luz=0,med=0,amp=.08,vez=0,viva=[],suya=null;
const quieta=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
const late=()=>{raf=0;const on=au&&!au.paused&&!au.ended&&(suya?suya():window.lyricAuNow&&lyricAuNow(id)===au);let v=0;
  if(on&&G){const p=au.currentTime*20,i=Math.floor(p),a=G[i]||0;const q=a+((G[i+1]||0)-a)*(p-i);
    med+=(q-med)*.05;amp=Math.max(amp*.992,Math.abs(q-med),.03);v=quieta()?.55:q<.01?0:Math.max(0,Math.min(1,Math.pow(Math.max(0,.5+.75*(q-med)/amp),1.25)))}
  luz+=(v-luz)*(v>luz?.7:.16);const S1=!on?[]:viva.length&&viva.every(e=>e.isConnected)&&++vez%20?viva:[...document.querySelectorAll(suya?".ucb .slot":".bkx .slot")].filter(e=>e.parentElement.dataset.bk===id);
  viva.forEach(e=>{if(!S1.includes(e)){e.classList.remove("live");e.firstElementChild.style.opacity=0}});
  S1.forEach(e=>{e.classList.add("live");e.firstElementChild.style.opacity=(.08+.92*Math.pow(luz,1.5)).toFixed(2)});viva=S1;
  if(on)raf=requestAnimationFrame(late)};
window.beatLate=async(a,b)=>{au=a;id=b.id;suya=b.suya||null;G=null;luz=med=0;amp=.08;const va=()=>{if(au===a&&!raf)raf=requestAnimationFrame(late)};["play","pause","ended"].forEach(k=>a.addEventListener(k,va));va();
  try{let o=b.onda?await b.onda():ON.get(b.path);if(o==null){const r=await c().from("beat_ondas").select("onda").eq("path",b.path).maybeSingle();if(r.error)return;o=(r.data&&r.data.onda)||"";ON.set(b.path,o)}
    if(!o||au!==a)return;const[p,g]=o.split(".");a._pk=valores(p);G=valores(g);window.pUI&&pUI()}catch(e){}};
const fecha=d=>{try{return new Date(d).toLocaleDateString(["es","en","zh","ar","id","fr","it"][ix()],{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}},seg=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
window.parecidoVer=async n=>{const d=una(await c().rpc("ver_parecido",{p_report:n.ref_id}));if(!d)return"";n.par=d;
  const lado=(k,t,q,f,s)=>`<div class="parl"><span class="mut">${esc(x(k))}</span><b dir="auto">${esc(t||"—")}</b><span class="mut" dir="auto">${esc([q,f&&fecha(f)].filter(Boolean).join(" · "))}</span>${s!=null?`<span class="mut">${esc(x("sg",{s:seg(s)}))}</span>`:""}</div>`;
  return `<div class="parv"><b>${esc(x("co",{n:d.grado}))}</b><div class="parg">${lado("nu",d.titulo||n.ref,n.from_handle?"@"+n.from_handle:n.from_name,d.desde,d.seg)}${lado("or",d.con_titulo,d.con_handle?"@"+d.con_handle:d.con_nombre,d.con_desde,d.con_seg)}</div>${d.sigue?"":`<p class="mut">${esc(x("ya"))}</p>`}${d.versos&&d.versos.length?`<div><span class="mut">${esc(x("ve"))}</span><p class="ntex" dir="auto">${d.versos.map(esc).join("<br>")}</p></div>`:""}${d.tipo==="audio"?`<div class="parb"></div>`:""}<p class="mut">${esc(x("fe"))}</p></div>`};
window.parecidoUne=async(box,n)=>{const b=box.querySelector(".parb"),d=n.par;if(!b||!d||!d.beats||b.childElementCount)return;
  try{const r=await c().from("beats").select("*").in("id",d.beats);if(r.error||!b.isConnected)return;const L=(r.data||[]).sort((p,q)=>d.beats.indexOf(p.id)-d.beats.indexOf(q.id));if(L.length&&window.beatsPinta)beatsPinta(b,L)}catch(e){}};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{try{
const T={
 up:[["Desliza hacia arriba","Salen más controles: volumen, velocidad y repetir."],["Swipe up","More controls come out: volume, speed and loop."],["向上滑动","显示更多控制：音量、速度和循环。"],["اسحب إلى الأعلى","تظهر عناصر تحكم أخرى: الصوت والسرعة والتكرار."],["Geser ke atas","Muncul kontrol lain: volume, kecepatan, dan ulangi."],["Glisse vers le haut","D’autres commandes apparaissent : volume, vitesse et répétition."],["Scorri verso l’alto","Escono altri controlli: volume, velocità e ripetizione."]],
 dn:[["Desliza hacia abajo","El reproductor baja y cubre el menú. Hacia arriba, vuelve."],["Swipe down","The player slides over the menu. Swipe up to bring it back."],["向下滑动","播放器会下移并盖住菜单。向上滑动即可恢复。"],["اسحب إلى الأسفل","ينزل المشغّل ويغطي القائمة. اسحب إلى الأعلى ليعود."],["Geser ke bawah","Pemutar turun menutupi menu. Geser ke atas untuk mengembalikannya."],["Glisse vers le bas","Le lecteur descend et couvre le menu. Vers le haut, il revient."],["Scorri verso il basso","Il lettore scende e copre il menu. Verso l’alto, torna."]],
 bk:[["Desliza desde el borde","Vuelves atrás. En la pantalla principal, abre el menú."],["Swipe from the edge","You go back. On the main screen, it opens the menu."],["从边缘滑动","返回上一页。在主屏幕上则打开菜单。"],["اسحب من الحافة","تعود إلى الخلف. وفي الشاشة الرئيسية تفتح القائمة."],["Geser dari tepi","Kamu kembali. Di layar utama, menu terbuka."],["Glisse depuis le bord","Tu reviens en arrière. Sur l’écran principal, le menu s’ouvre."],["Scorri dal bordo","Torni indietro. Nella schermata principale apre il menu."]],
 nx:["Siguiente","Next","下一步","التالي","Berikutnya","Suivant","Successivo"],ok:["Entendido","Got it","知道了","فهمت","Mengerti","Compris","Capito"]};
const L_=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},$i=id=>document.getElementById(id),H=()=>S.hints||(S.hints={});
const piece=()=>{const b=document.querySelector("#player .lqp");return b&&!$i("player").hidden&&document.body.classList.contains("lqon")&&!document.body.classList.contains("lqhid")&&b.getClientRects().length?b:null};
let G=null,tm=0;
const pend=()=>{const h=H(),r=[];if(!h.gp&&piece())r.push("up","dn");if(!h.gb)r.push("bk");return r};
const libre=()=>{const g=$i("gate"),c=document.body.classList;return !document.hidden&&!(window.enlaceVuelve&&enlaceVuelve())&&(!g||g.classList.contains("gone"))&&!$i("splash")&&introState==="done"&&!sqOn&&!SQ.length&&!sqTourOn&&!sqNotices().some(n=>n.p<5)&&!tBusy()&&!document.querySelector(".ovc.in")&&
  V.name!=="song"&&!V.modal&&!V.drawer&&!V.menu&&!TL.on&&!["nonav","lqmv","lqdrag","kbo","lkb-on","lkb-field"].some(k=>c.contains(k))&&!document.querySelector(".xov.in,.xov:not([hidden]),#pubv,#publ,#nbp,.fpanel")&&
  (GUEST||!window.__syncReady||__syncReady())};
const place=()=>{if(!G)return;const k=G.q[G.i],b=piece(),f=G.f,top=b?b.getBoundingClientRect().top:$i("bar").getBoundingClientRect().top;
  G.el.style.bottom=Math.max(16,innerHeight-top+14)+"px";f.className="gdedo "+k;
  if(k==="bk"){f.style.left="";f.style.top=Math.round(innerHeight*.42)+"px"}
  else if(b){const r=b.getBoundingClientRect();f.style.left=r.left+r.width/2+"px";f.style.top=r.top+r.height/2+"px"}};
const paint=()=>{const k=G.q[G.i],l=L_(),fin=G.i===G.q.length-1,c=G.el.querySelector(".gtx");c.innerHTML=`<b>${T[k][l][0]}</b><p>${T[k][l][1]}</p>`;
  G.el.querySelector(".gpt").innerHTML=G.q.length>1?G.q.map((_,i)=>`<i${i===G.i?' class="on"':""}></i>`).join(""):"";G.el.querySelector("button").textContent=T[fin?"ok":"nx"][l];
  if(!RMQ.matches)c.animate([{opacity:0,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:260,easing:"ease-out"});place()};
const seen=k=>{const h=H();if(k==="bk")h.gb=1;else if(k==="dn")h.gp=1;else return;save()};
const end=()=>{if(!G)return;const g=G;G=null;clearInterval(g.iv);removeEventListener("resize",place);g.f.remove();g.el.classList.remove("in");setTimeout(()=>g.el.remove(),320)};
const next=()=>{if(!G)return;seen(G.q[G.i]);if(++G.i>=G.q.length)end();else paint()};
const mira=()=>{if(!G)return;if(!G.el.isConnected){const g=G;G=null;clearInterval(g.iv);g.f.remove();return}
  if(document.body.classList.contains("lqdrag"))return;
  const k=G.q[G.i],pl=$i("player");if(k!=="bk"&&!piece()||V.name==="song"||V.modal){end();return}
  if(k==="up"&&pl.classList.contains("open")&&!G.op){G.op=1;setTimeout(()=>{if(G&&G.q[G.i]==="up")next()},900)}
  else if(k==="dn"&&S.prest&&!G.pr){G.pr=1;setTimeout(()=>{if(G&&G.q[G.i]==="dn")next()},900)}
  place()};
const go=()=>{if(G||!libre())return false;const q=pend();if(!q.length)return true;
  sqClearMinor();
  const el=document.createElement("div"),f=document.createElement("div");el.id="guia";el.setAttribute("role","status");if(L_()===3)el.dir="rtl";
  el.innerHTML='<div class="gtx"></div><div class="gpie"><span class="gpt" aria-hidden="true"></span><button type="button"></button></div>';
  f.setAttribute("aria-hidden","true");document.body.append(f,el);G={q,i:0,el,f};G.pr=!!S.prest;el.querySelector("button").onclick=next;
  addEventListener("resize",place);paint();requestAnimationFrame(()=>el.classList.add("in"));G.iv=setInterval(mira,200);return true};
const soon=ms=>{clearTimeout(tm);tm=setTimeout(()=>{if(G||H().gp&&H().gb)return;if(!pend().length)return;if(!go())soon(1500)},ms)};
addEventListener("lyatras",()=>{if(G&&G.q[G.i]==="bk")next()});
{const f0=fit;fit=function(){const r=f0.apply(this,arguments);if(!G&&!(H().gp&&H().gb))soon(1600);return r}}
soon(3000);
window.guiaGestos=()=>{const h=H();delete h.gp;delete h.gb;save();soon(400)};
}catch(e){console.error(e)}})();
(()=>{try{
const T={
 k:["Sus botones","Its buttons","按钮说明","أزراره","Tombolnya","Ses boutons","I suoi pulsanti"],g:["Sus gestos","Its gestures","手势说明","إيماءاته","Gesturnya","Ses gestes","I suoi gesti"],
 rep:["Repetir","Loop","循环","تكرار","Ulangi","Répéter","Ripeti"],prev:["Anterior","Previous","上一首","السابق","Sebelumnya","Précédent","Precedente"],play:["Tocar o parar","Play or pause","播放或暂停","تشغيل أو إيقاف","Putar atau jeda","Lire ou pause","Riproduci o ferma"],
 next:["Siguiente","Next","下一首","التالي","Berikutnya","Suivant","Successivo"],more:["Más controles","More controls","更多控制","عناصر أخرى","Kontrol lain","Plus de contrôles","Altri controlli"],hide:["Ocultar","Hide","隐藏","إخفاء","Sembunyikan","Masquer","Nascondi"],
 wv:[["Toca la onda","Saltas a ese punto de la canción. También puedes arrastrar."],["Tap the wave","You jump to that point of the song. You can drag too."],["点按波形","跳到歌曲的那个位置，也可以拖动。"],["المس الموجة","تنتقل إلى تلك النقطة من الأغنية. ويمكنك السحب أيضًا."],["Ketuk gelombang","Lompat ke titik itu. Bisa juga digeser."],["Touche l’onde","Tu vas à ce moment de la chanson. Tu peux aussi glisser."],["Tocca l’onda","Salti a quel punto della canzone. Puoi anche trascinare."]],
 up:[["Desliza hacia arriba","Salen velocidad, volumen y ecualizador."],["Swipe up","Speed, volume and equaliser come out."],["向上滑动","显示速度、音量和均衡器。"],["اسحب إلى الأعلى","تظهر السرعة والصوت والمعادل."],["Geser ke atas","Muncul kecepatan, volume, dan ekualiser."],["Glisse vers le haut","Vitesse, volume et égaliseur apparaissent."],["Scorri verso l’alto","Escono velocità, volume ed equalizzatore."]],
 dn:[["Desliza hacia abajo","Se posa sobre el menú. Hacia arriba, vuelve."],["Swipe down","It rests over the menu. Swipe up to undo."],["向下滑动","停在菜单上方，向上滑即可恢复。"],["اسحب إلى الأسفل","يستقر فوق القائمة. اسحب للأعلى ليعود."],["Geser ke bawah","Menutupi menu. Geser ke atas untuk kembali."],["Glisse vers le bas","Il se pose sur le menu. Vers le haut, il revient."],["Scorri verso il basso","Si posa sul menu. Verso l’alto, torna."]],
 hi:[["Toca la flecha","Se esconde y deja una pestaña."],["Tap the arrow","It hides and leaves a tab."],["点按箭头","播放器隐藏，只留一个标签。"],["المس السهم","يختفي ويترك لسانًا صغيرًا."],["Ketuk panah","Tersembunyi dan menyisakan tab."],["Touche la flèche","Il se cache et laisse un onglet."],["Tocca la freccia","Si nasconde e lascia una linguetta."]],
 sh:[["Toca la pestaña","El reproductor vuelve a salir."],["Tap the tab","The player comes back."],["点按标签","播放器重新出现。"],["المس اللسان","يعود المشغّل للظهور."],["Ketuk tab","Pemutar muncul lagi."],["Touche l’onglet","Le lecteur revient."],["Tocca la linguetta","Il lettore torna fuori."]]};
const HI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5.5l6 6 6-6M5 18.5h14"/></svg>',
 W='<svg class="rgw" viewBox="0 0 120 20" preserveAspectRatio="none" fill="none" stroke-linecap="round"><path d="M0 10Q10-4 20 10T40 10T60 10T80 10T100 10T120 10" stroke="#ff8a4a"/><path d="M0 10Q8 22 18 10T38 10T58 10T78 10T98 10T120 10" stroke="#f3cf7a"/><path d="M0 10Q12 2 24 10T48 10T72 10T96 10T120 10" stroke="#e86a9a"/></svg>';
window.repGuia=()=>{const i=S.lang|0,L=i>=0&&i<7?i:0,I=window.lqIc||{},key=(k,g)=>`<div class="rgk"><i>${g||""}</i><span>${T[k][L]}</span></div>`,
 pl=`<div class="rgp"><b></b><u>${HI}</u>${W}<s></s><em><i></i><i></i><i></i><i></i><i></i></em></div>`,
 mv=k=>`<figure class="rgf"><div class="rgm g-${k}" aria-hidden="true"><i class="rgln"></i><i class="rgln"></i><div class="rgc"><div class="rgd"><i></i><i></i><i></i><i></i><p></p></div>${pl}<div class="rgt"></div><div class="rgb"><i></i><i></i><i></i><i></i><i></i></div></div><span class="rgx"></span></div><figcaption><b>${T[k][L][0]}</b><span class="mut">${T[k][L][1]}</span></figcaption></figure>`;
 return `<div class="card rgcard"><b>${T.g[L]}</b><div class="rgg">${["up","dn","hi","sh"].map(mv).join("")}</div>
 <figure class="rgf rgwide"><div class="rgm g-wv" aria-hidden="true"><div class="rgc">${pl}</div><span class="rgx"></span></div><figcaption><b>${T.wv[L][0]}</b><span class="mut">${T.wv[L][1]}</span></figcaption></figure></div>
 <div class="card rgcard"><b>${T.k[L]}</b><div class="rgks">${key("play",I.play)}${key("prev",I.prev)}${key("next",I.next)}${key("rep",I.loop)}${key("more",I.more)}${key("hide",HI)}</div></div>`}
}catch(e){console.error("guia-rep",e)}})();
(()=>{try{
const Y={},H={};let k0="",h0="",m0="";
const key=()=>[V.name,V.sset,V.lf,V.alf,!!V.stats,!!V.learn,!!V.tools,V.name==="song"?V.id:""].map(x=>x||"").join("|"),
 hoja=()=>{const t=document.getElementById("ta");return t&&t.parentElement},sid=()=>{try{return V.name==="song"&&sheet()?sheet().id:""}catch(e){return""}},
 mk=()=>{const b=document.querySelector("#modal .sheet b");return V.modal&&b?V.modal+"|"+b.textContent:""},ms=()=>[...document.querySelectorAll("#modal .sheet,#modal .fsc")];
const r0=render;render=function(){const y=scrollY,s=hoja();if(s&&h0)H[h0]=s.scrollTop;if(k0)Y[k0]=y;
 const r=r0.apply(this,arguments),k=key();
 if(k===k0){if(Math.abs(scrollY-y)>1)scrollTo(0,y)}
 h0=sid();const n=hoja();if(!h0)for(const i in H)delete H[i];else if(n&&k===k0&&H[h0]&&Math.abs(n.scrollTop-H[h0])>1)n.scrollTop=H[h0];
 k0=k;return r};
const q0=modal;modal=function(){const a=m0,p=a?ms().map(e=>e.scrollTop):0,r=q0.apply(this,arguments);m0=mk();if(p&&a===m0)ms().forEach((e,i)=>{if(p[i]&&Math.abs(e.scrollTop-p[i])>1)e.scrollTop=p[i]});return r};
for(const[a,c]of[["fdel","lf"],["afdel","alf"]]){const f0=A[a];A[a]=function(id){const d=!!V[c],r=f0.apply(this,arguments);if(d&&!V[c])scrollTo(0,Y[key()]||0);return r}}
}catch(e){console.error("sitio",e)}})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
