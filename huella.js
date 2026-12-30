/* Huella de audio: parejas de picos del espectro y el momento en que suenan. Reconoce un beat aunque lo recorten, lo conviertan, le cambien
   el volumen o le pongan voz encima. Se calcula en el dispositivo y solo salen números
   (supabase/migracion-detectores.sql). */
(function(){
const SR=8000,N=1024,H=256,MAX=4000,REP=16;
const decodifica=async b=>{const ab=await b.arrayBuffer(),X=window.OfflineAudioContext||window.webkitOfflineAudioContext;let o;
  /* a 8 kHz ocupa seis veces menos; quien no lo admite, a 48 */
  try{o=new X(1,1,SR)}catch(e){o=new X(1,1,48000)}
  return new Promise((ok,no)=>{const p=o.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no)})};
const mono=a=>{const k=Math.max(1,Math.round(a.sampleRate/SR)),n=Math.floor(a.length/k),y=new Float32Array(n),C=a.numberOfChannels;
  for(let c=0;c<C;c++){const d=a.getChannelData(c);if(k===1)for(let i=0;i<n;i++)y[i]+=d[i]/C;else for(let i=0;i<n;i++){let s=0;for(let j=0;j<k;j++)s+=d[i*k+j];y[i]+=s/k/C}}
  return y};
const mezcla=x=>{x=Math.imul(x^x>>>15,0x2c1b3c6d);x=Math.imul(x^x>>>12,0x297a2d39);return(x^x>>>15)>>>0};
const COS=new Float32Array(N/2),SEN=new Float32Array(N/2),VEN=new Float32Array(N),REV=new Uint16Array(N);
for(let i=0;i<N/2;i++){COS[i]=Math.cos(2*Math.PI*i/N);SEN[i]=Math.sin(2*Math.PI*i/N)}
for(let i=0;i<N;i++){VEN[i]=.5-.5*Math.cos(2*Math.PI*i/N);let r=0;for(let b=0;b<10;b++)r|=(i>>b&1)<<(9-b);REV[i]=r}
const fft=(re,im)=>{for(let s=2;s<=N;s*=2){const h=s/2,p=N/s;for(let i=0;i<N;i+=s)for(let j=0;j<h;j++){const c=COS[j*p],q=SEN[j*p],a=i+j,b=a+h,x=re[b]*c+im[b]*q,y=im[b]*c-re[b]*q;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}};
const aire=()=>new Promise(r=>setTimeout(r,0));
async function calcula(y){const F=Math.min(32000,Math.floor((y.length-N)/H)+1),B=N/2;if(F<40)return null;
  const E=new Float32Array(F*B),re=new Float32Array(N),im=new Float32Array(N);
  for(let f=0;f<F;f++){for(let i=0;i<N;i++){re[REV[i]]=y[f*H+i]*VEN[i]}im.fill(0);fft(re,im);for(let b=0;b<B;b++)E[f*B+b]=re[b]*re[b]+im[b]*im[b];if(f%400===399)await aire()}
  /* pico: el más fuerte de su vecindad (±9 bandas, ±7 instantes) y por encima de la media de su instante */
  const T=[];for(let f=0;f<F;f++){let m=0;for(let b=8;b<440;b++)m+=E[f*B+b];m=m/432;const L=[];
    if(m>1e-6)for(let b=8;b<440;b++){const v=E[f*B+b];if(v<m*2)continue;let ok=1;for(let c=b-9;ok&&c<=b+9;c++)if(E[f*B+c]>v)ok=0;
      for(let g=Math.max(0,f-7);ok&&g<=f+7&&g<F;g++)for(let c=b-9;c<=b+9;c++)if(E[g*B+c]>v){ok=0;break}
      if(ok)L.push([v,b])}
    L.sort((a,b)=>b[0]-a[0]);for(const x of L.slice(0,4))T.push([f,x[1]]);if(f%800===799)await aire()}
  const V=new Map(),P=[];for(let i=0;i<T.length;i++){let k=0;for(let j=i+1;j<T.length&&k<4;j++){const d=T[j][0]-T[i][0];if(d<2)continue;if(d>63)break;if(Math.abs(T[j][1]-T[i][1])>90)continue;
    const h=T[i][1]<<15|T[j][1]<<6|d,n=V.get(h)||0;k++;if(n>=REP)continue;V.set(h,n+1);P.push([mezcla(h),h,T[i][0]])}}
  if(P.length<60)return null;
  /* si sobran, siempre las mismas: así un trozo y el entero guardan parejas comunes */
  P.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);const Q=P.slice(0,MAX);return{h:Q.map(p=>p[1]),t:Q.map(p=>p[2])}}
/* onda de 240 pasos y golpe de graves 20 veces por segundo, un carácter por valor */
const LET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",car=v=>LET[Math.max(0,Math.min(63,Math.round(v*63)))];
const onda=y=>{const n=y.length,W=SR/20,G=Math.min(24000,Math.floor(n/W));if(G<20)return"";const st=n/240,P=[],E=[];
  for(let i=0;i<240;i++){let m=0;for(let j=Math.floor(i*st),z=Math.min(n,Math.floor((i+1)*st));j<z;j+=2){const v=Math.abs(y[j]);if(v>m)m=v}P.push(m)}
  let a=0,b=0;for(let g=0;g<G;g++){let e=0;for(let j=g*W;j<(g+1)*W;j++){a+=(y[j]-a)*.12;b+=(a-b)*.12;e+=b*b}E.push(Math.sqrt(e/W))}
  const mp=Math.max(...P)||1,me=E.slice().sort((p,q)=>p-q)[Math.floor(G*.98)]||1;return P.map(v=>car(v/mp)).join("")+"."+E.map(v=>car(v/me)).join("")};
window.huellaAudio=async b=>{const y=mono(await decodifica(b)),h=await calcula(y);return h&&Object.assign(h,{onda:onda(y)})};
window.ondaAudio=async b=>onda(mono(await decodifica(b)));
})();
