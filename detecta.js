/* ===== Detección de tempo y tono =====
   Tempo: ataques en ocho bandas, autocorrelación hasta varios compases y ajuste fino
   con las repeticiones largas. Tono: notas (picos) frente a perfiles, con el bajo
   aparte para decidir la tónica. Devuelven también cuánto se fían de sí mismas. */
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
  /* un tempo vale si se repite al pulso, a la blanca, al compás y a varios compases */
  const W=[[1,1],[2,1.1],[4,1.5],[8,1.2],[16,.8]],sc=b=>{const l=6000/b;let s=0,w=0;for(const[k,g]of W){const v=pk(l*k,k>2?1.5:1);if(v!=null){s+=g*v;w+=g}}
    const h=at(l/2),t=at(l/3),z=at(l*1.5),y=at(l*3);let r=w?s/w:0;r+=.18*(h||0);if(y!=null)r-=.12*Math.max(0,y-(at(l*4)||0));return r};
  const pri=b=>Math.exp(-.5*Math.pow(Math.log2(b/112)/.62,2));
  const C=[];for(let b=56;b<=200;b+=.5)C.push([b,sc(b)*(.55+.45*pri(b))]);
  C.sort((a,b)=>b[1]-a[1]);let b=C[0][0];
  /* mitad o doble: si por debajo de 85 corren fusas, el pulso real es el doble */
  const f32=6000/b/8,dob=b<85&&f32>4?at(f32)-.5*(at(f32*.5)||0)-.5*(at(f32*1.5)||0):0,semi=at(f32*2)||0;if(dob>.25*Math.max(.05,semi)&&at(f32)>.12*AC[0]/1)b*=2;
  /* ajuste fino: cuanto más lejos está la repetición, más preciso */
  for(const k of [8,16,32,64,96]){const l=6000/b*k;if(l>L-12)break;const r=Math.min(6,l*.012);let m=-9,g=l;for(let d=-r;d<=r;d+=.1){const v=at(l+d);if(v>m){m=v;g=l+d}}if(m>.12)b=6000*k/g}
  const rel=(a,c)=>[1,2,.5].some(z=>Math.abs(a/c/z-1)<.03),riv=C.find(c=>!rel(c[0],b)),same=x=>{const c=C.filter(c=>Math.abs(c[0]/x-1)<.02).sort((p,q)=>q[1]-p[1])[0];return c?c[1]:0};
  const top=C[0][1]||1e-9,alt=[b*2,b/2].filter(v=>v>=56&&v<=200).sort((p,q)=>same(q)-same(p))[0]||0;
  return{bpm:Math.round(b),fino:b,c:Math.max(0,1-(riv?riv[1]:0)/top),oct:alt?same(alt)/top:0,alt:Math.round(alt),f:top/(AC[0]||1)}}
function dtTono(ch,sr){
  const p=dtPrep(ch,sr),x=p.x,s=p.sr,N=8192,W=Math.min(90,Math.max(1,Math.floor(x.length/N*1.5))),C=new Float64Array(12),D=new Float64Array(12),re=new Float32Array(N),im=new Float32Array(N),mg=new Float32Array(N/2);
  if(x.length<N)return{key:"",c:0};let tx=0,ty=0;const P=[];
  for(let w=0;w<W;w++){const o=Math.floor((x.length-N)*(W>1?w/(W-1):0));for(let i=0;i<N;i++){re[i]=x[o+i]*(.5-.5*Math.cos(2*Math.PI*i/N));im[i]=0}fft(re,im);let mx=0;for(let k=0;k<N/2;k++){mg[k]=Math.hypot(re[k],im[k]);if(mg[k]>mx)mx=mg[k]}if(mx<1e-4)continue;
    for(let k=Math.ceil(38*N/s);k<2200*N/s;k++){const v=mg[k];if(v<mx*.012||v<=mg[k-1]||v<mg[k+1])continue;
      /* solo picos de verdad: el ruido de cajas y platos no da nota */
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
/* «Am», «F# minor», «Bbm», «La menor» o rueda Camelot («8A») → «A min» */
function dtKeyTx(v){v=String(v||"").trim().replace(/♯/g,"#").replace(/♭/g,"b");let m=v.match(/^(1[0-2]|[1-9])([ABab])$/);
  if(m){const n=+m[1],mi=/a/i.test(m[2]),r=((n-1)*7+(mi?8:11))%12;return DTN[r]+(mi?" min":" maj")}
  const es={do:"C",re:"D",mi:"E",fa:"F",sol:"G",la:"A",si:"B"};v=v.replace(/^(do|re|mi|fa|sol|la|si)(?=[\s#b]|$)/i,x=>es[x.toLowerCase()]);
  m=v.match(/^([A-Ga-g])\s?(#|b|sharp|flat)?\s*(m|min|minor|menor|maj|major|mayor|M)?$/);if(!m)return"";let i=DTN.indexOf(m[1].toUpperCase());if(/^(#|sharp)$/.test(m[2]||""))i++;if(/^(b|flat)$/.test(m[2]||""))i--;return DTN[(i+12)%12]+(/^(m|min|minor|menor)$/.test(m[3]||"")?" min":" maj")}
const dtB=v=>{const n=Math.round(parseFloat(String(v||"").replace(",",".")));return n>=40&&n<=250?n:0};
/* lo que el autor ya escribió en el nombre del archivo */
function dtNombre(n){let s=" "+String(n||"").replace(/\.[a-z0-9]{2,4}$/i,"").replace(/[_]+/g," ")+" ",bpm=0,key="";
  s=s.replace(/[\s\-([]*\b(?:bpm\s*[:=-]?\s*(\d{2,3})|(\d{2,3})\s*-?\s*bpm)\b[)\]]*/i,(m,a,b)=>{const v=dtB(a||b);if(!v)return m;bpm=v;return" "});
  s=s.replace(/(^|[\s\-([])([A-G](?:#|b|♯|♭)?\s?(?:minor|major|min|maj|menor|mayor))(?=[\s\-)\]]|$)[)\]]?/i,(m,p,k)=>{const v=dtKeyTx(k);if(!v)return m;key=v;return" "});
  if(!key&&bpm)s=s.replace(/(^|[\s\-([])([A-G](?:#|b|♯|♭)?m?)(?=[\s\-)\]]|$)[)\]]?/,(m,p,k)=>{const v=dtKeyTx(k);if(!v||k==="A")return m;key=v;return" "});
  s=s.replace(/\s{2,}/g," ").replace(/^[\s\-–|·,]+|[\s\-–|·,]+$/g,"").replace(/\s-\s-\s/g," - ");
  return{bpm,key,name:s}}
/* etiquetas dentro del archivo: MP3 (ID3), M4A y WAV (ACID o ID3) */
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
/* portada cuadrada, ligera, igual que la que se elige a mano */
const dtPortada=b=>new Promise(ok=>{if(!b||b.size>12e6)return ok("");const u=URL.createObjectURL(b),i=new Image(),fin=v=>{URL.revokeObjectURL(u);ok(v)};i.onerror=()=>fin("");i.onload=()=>{try{const w=i.naturalWidth,h=i.naturalHeight,m=Math.min(w,h),n=Math.min(384,m);if(m<64)return fin("");const c=document.createElement("canvas");c.width=c.height=n;const g=c.getContext("2d");g.imageSmoothingQuality="high";g.fillStyle="#2a1608";g.fillRect(0,0,n,n);g.drawImage(i,(w-m)/2,(h-m)/2,m,m,0,0,n,n);const d=c.toDataURL("image/jpeg",.8);fin(/^data:image\/jpeg/.test(d)?d:"")}catch(e){fin("")}};i.src=u});
/* el cálculo va en un hilo aparte: la app no se detiene mientras analiza */
let DTW=null;
function dtMide(buf){const ch=buf.getChannelData(0),sr=buf.sampleRate,n=Math.min(ch.length,Math.floor(sr*150)),x=ch.slice(0,n),aqui=()=>({b:dtTempo(x,sr),k:dtTono(x,sr)});
  return new Promise(ok=>{let w;try{if(!DTW)DTW=URL.createObjectURL(new Blob(["const DTN="+JSON.stringify(DTN)+";"+[fft,dtPrep,dtFlux,dtTempo,dtTono].join("\n")+"\nonmessage=e=>postMessage({b:dtTempo(e.data.x,e.data.s),k:dtTono(e.data.x,e.data.s)})"],{type:"text/javascript"}));w=new Worker(DTW)}catch(e){return ok(aqui())}
    const fin=v=>{clearTimeout(t);w.terminate();ok(v)},t=setTimeout(()=>fin(aqui()),20000);w.onmessage=e=>fin(e.data);w.onerror=()=>fin(aqui());w.postMessage({x,s:sr})})}
/* dt: b y k valen 1 si el dato es seguro (lo dice el archivo o lo ha confirmado la persona) */
async function dtTodo(ab,nombre,buf){const e=ab?dtEtiquetas(ab):{},n=dtNombre(nombre),m=await dtMide(buf),B=e.bpm||n.bpm,K=e.key||n.key,
  r={bpm:B||m.b.bpm||0,key:K||m.k.key||"–",dt:{v:1,b:B?1:0,k:K?1:0}};
  if(n.name)r.name=n.name.slice(0,80);if(e.gen)r.gen=e.gen;if(e.cov){const c=await dtPortada(e.cov);if(c)r.cov=c}return r}
/* beats de antes: se vuelven a medir una vez, al ponerlos. Lo que la persona ya hubiera retocado no se cambia. */
async function dtRevisa(l,ab,buf){if(!l||l.dt||l.video||l.credit||DTR.has(l.id))return;DTR.add(l.id);
  try{const r=await dtTodo(ab,l.name,buf),toc=l.stg||l.mood||l.note||l.gen||l.pubBeat||(l.tags||[]).length;if(l.dt)return;l.dt=r.dt;
    if(toc){if(!r.dt.b&&r.bpm!==l.bpm)l.dt.nb=r.bpm;if(!r.dt.k&&r.key!==l.key)l.dt.nk=r.key;if(r.dt.b&&r.bpm!==l.bpm){l.dt.b=0;l.dt.nb=r.bpm}if(r.dt.k&&r.key!==l.key){l.dt.k=0;l.dt.nk=r.key}}
    else{l.bpm=r.bpm;l.key=r.key}
    save();if(typeof pUI==="function")pUI()}catch(e){}}
const DTR=new Set();
/* ---- en los formularios: una línea con lo detectado; si hay duda, un toque ---- */
const DTX={q:["¿Cuál es el correcto?","Which one is right?","哪个正确？","أيهما الصحيح؟","Mana yang benar?","Lequel est juste ?"],o:["Otro","Other","其他","آخر","Lainnya","Autre"],n:["No lo sé","Not sure","不确定","لا أعرف","Tidak tahu","Je ne sais pas"],c:["Corregir","Fix","更正","تصحيح","Perbaiki","Corriger"],k:["Tono","Key","调性","المقام","Nada dasar","Tonalité"],
  d:["Lo detecta Lyricist","Detected by Lyricist","由 Lyricist 检测","يكتشفه Lyricist","Dideteksi Lyricist","Détecté par Lyricist"],
  f:["Confirma el BPM y el tono antes de publicar.","Confirm the BPM and key before publishing.","发布前请确认 BPM 和调性。","أكّد الـBPM والمقام قبل النشر.","Konfirmasi BPM dan nada dasar sebelum menerbitkan.","Confirme le BPM et la tonalité avant de publier."]};
const dtx=k=>DTX[k][(S.lang|0)>=0&&(S.lang|0)<6?S.lang|0:0];
const dtIn=(x,k)=>x.querySelector(k==="b"?'[data-f="bpm"],[data-pf="bpm"]':'[data-f="music_key"],[data-pf="key"]');
const dtLib=x=>x.dataset.id?S.lib.find(l=>l.id===x.dataset.id):null;
/* inp: las casillas de siempre, que quedan guardadas y solo salen con «Otro» o «Corregir» */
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
