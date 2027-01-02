"use strict";
const TB={};
function fft(re,im,inv){const N=re.length;let t=TB[N];
 if(!t){t=TB[N]={c:new Float64Array(N/2),s:new Float64Array(N/2),r:new Uint32Array(N)};for(let i=0;i<N/2;i++){t.c[i]=Math.cos(2*Math.PI*i/N);t.s[i]=Math.sin(2*Math.PI*i/N)}const b=Math.log2(N);for(let i=0;i<N;i++){let q=0;for(let j=0;j<b;j++)if(i>>j&1)q|=1<<(b-1-j);t.r[i]=q}}
 const{c,s,r}=t;for(let i=0;i<N;i++){const j=r[i];if(i<j){let a=re[i];re[i]=re[j];re[j]=a;a=im[i];im[i]=im[j];im[j]=a}}
 for(let z=2;z<=N;z<<=1){const h=z>>1,q=N/z;for(let i=0;i<N;i+=z)for(let k=0,w=0;k<h;k++,w+=q){const u=i+k,v=u+h,cs=c[w],sn=inv?s[w]:-s[w],x=re[v]*cs-im[v]*sn,y=re[v]*sn+im[v]*cs;re[v]=re[u]-x;im[v]=im[u]-y;re[u]+=x;im[u]+=y}}
 if(inv)for(let i=0;i<N;i++){re[i]/=N;im[i]/=N}}
const hann=N=>Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));

const VOZ=[[125,57.7],[160,56.8],[200,60.2],[250,60.3],[315,59],[400,62.1],[500,62.1],[630,60.5],[800,56.8],[1000,53.7],[1250,53],[1600,52],[2000,48.7],[2500,48.1],[3150,46.8],[4000,45.6],[5000,44.5],[6300,44.3],[8000,43.7],[10000,43.4],[12500,41.3],[16000,40.7]];
const CAR=[[50,-9],[80,-1],[125,2],[200,2.2],[320,0],[450,-2],[800,-.8],[1600,0],[3000,1.4],[5000,2],[8000,2],[12000,3.4],[16000,3],[20000,0]];
const curva=(P,f)=>{if(f<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(f<=P[i][0]){const a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*Math.log(f/a[0])/Math.log(b[0]/a[0])}return P[P.length-1][1]};
function retrato(x,sr){const N=4096,w=hann(N),n=x.length,F=Math.max(1,Math.min(500,Math.floor((n-N)/2048)+1)),re=new Float64Array(N),im=new Float64Array(N),T=[];
 for(let m=0;m<F;m++){const o=F>1?Math.floor(m*(n-N)/(F-1)):0;let e=0;for(let i=0;i<N;i++){re[i]=(x[o+i]||0)*w[i];e+=re[i]*re[i]}T.push([e,o])}
 const mx=T.reduce((a,b)=>Math.max(a,b[0]),0),on=T.filter(q=>q[0]>mx*.003),B=VOZ.map(()=>0);if(!(mx>1e-7)||on.length<3)return null;
 for(const[,o]of on){for(let i=0;i<N;i++){re[i]=(x[o+i]||0)*w[i];im[i]=0}fft(re,im);VOZ.forEach(([f],b)=>{const a=Math.max(1,Math.round(f*.891*N/sr)),z=Math.min(N/2-1,Math.max(a,Math.round(f*1.122*N/sr)-1));let s=0;for(let k=a;k<=z;k++)s+=re[k]*re[k]+im[k]*im[k];B[b]+=s/on.length})}
 return B.map(v=>10*Math.log10(v+1e-12))}
function correccion(x,sr){const r=retrato(x,sr);if(!r)return VOZ.map(q=>[q[0],0]);const d=VOZ.map((q,i)=>q[1]-r[i]);let m=0;for(let i=3;i<14;i++)m+=d[i]/11;
 const s=d.map((_,i)=>{let a=0,b=0;for(let j=0;j<d.length;j++){const w=Math.exp(-(((i-j)/2.4)**2));a+=(d[j]-m)*w;b+=w}return a/b});
 return VOZ.map((q,i)=>[q[0],Math.max(-5,Math.min(q[0]<160?3:q[0]>9000?3.5:5,s[i]*.5))])}
function micro(x,sr){const c=correccion(x,sr),N=2048,H=1024,K=N/2+1,w=hann(N).map(Math.sqrt),n=x.length,F=Math.ceil((n+N)/H),re=new Float64Array(N),im=new Float64Array(N),out=new Float32Array(n),g=new Float64Array(K);
 for(let k=0;k<K;k++){const f=Math.max(20,k*sr/N);g[k]=10**((curva(c,f)+curva(CAR,f))/20)}
 for(let f=0;f<F;f+=2){const o=f*H-N+H,o2=o+H;for(let i=0;i<N;i++){const j=o+i,q=o2+i;re[i]=j>=0&&j<n?x[j]*w[i]:0;im[i]=q>=0&&q<n?x[q]*w[i]:0}fft(re,im);
  for(let k=0;k<K;k++){re[k]*=g[k];im[k]*=g[k];if(k&&k<K-1){re[N-k]*=g[k];im[N-k]*=g[k]}}fft(re,im,1);
  for(let i=0;i<N;i++){const j=o+i,q=o2+i;if(j>=0&&j<n)out[j]+=re[i]*w[i];if(q>=0&&q<n)out[q]+=im[i]*w[i]}}
 const kl=1-Math.exp(-6.283*5000/sr),ks=Math.exp(-1/(.12*sr)),kd=Math.exp(-6.283*25/sr);let l=0,l2=0,e=0,p=0,h=0;
 for(let i=0;i<n;i++){l+=kl*(out[i]-l);l2+=kl*(l-l2);const a=l2<0?-l2:l2;e=a>e?a:e*ks;const q=e>1e-4?l2*l2/e:0;h=kd*(h+q-p);p=q;out[i]+=h*.045}
 return out}

function limpia(x,sr){const N=2048,H=512,K=N/2+1,w=hann(N),n=x.length,F=Math.ceil((n+N)/H),re=new Float64Array(N),im=new Float64Array(N),out=new Float32Array(n);
 const lee=(f,b)=>{const o=f*H-N+H;for(let i=0;i<N;i++){const j=o+i;b[i]=j>=0&&j<n?x[j]*w[i]:0}};
 const M=Math.min(400,F),P=new Float32Array(M*K),E=new Float32Array(M);for(let m=0;m<M;m++){lee(Math.floor(m*F/M),re);im.fill(0);fft(re,im);let e=0;for(let k=0;k<K;k++){const v=Math.hypot(re[k],im[k]);P[m*K+k]=v;e+=v*v}E[m]=e}
 const so=Array.from({length:M},(_,i)=>i).filter(i=>E[i]>1e-7).sort((a,b)=>E[a]-E[b]),q=so.slice(Math.floor(so.length*.02),Math.max(3,Math.floor(so.length*.14)));if(q.length<3)return x;
 const nz=new Float32Array(K);for(const i of q)for(let k=0;k<K;k++)nz[k]+=P[i*K+k]**2/q.length;
 const med=E[so[Math.floor(so.length*.6)]],suma=nz.reduce((a,b)=>a+b,0);
 const hay=suma<med*.09;
 const a0=Math.round(4800*N/sr),a1=Math.min(K-1,Math.round(11000*N/sr)),b0=Math.round(250*N/sr);let vm=0,vn=0;for(const i of so.slice(Math.floor(so.length*.5))){for(let k=b0;k<a0;k++)vm+=P[i*K+k]**2;vn++}vm=vm/Math.max(1,vn);
 const G=new Float32Array(K).fill(1),A2=new Float32Array(K),g=new Float32Array(K);let ds=1;const SU=.14;
 for(let f=0;f<F;f++){lee(f,re);im.fill(0);fft(re,im);let hf=0;
  for(let k=0;k<K;k++){const p=re[k]*re[k]+im[k]*im[k];if(hay){const s=p/(nz[k]*1.9+1e-12),pr=.94*A2[k]+.06*Math.max(0,s-1),v=Math.max(pr,.25*Math.max(0,s-1));g[k]=Math.max(SU,v/(1+v))}else g[k]=1;if(k>=a0&&k<=a1)hf+=p}
  for(let k=0;k<K;k++){const s=k>0&&k<K-1?(g[k-1]+2*g[k]+g[k+1])/4:g[k];G[k]=s>G[k]?G[k]+(s-G[k])*.75:G[k]+(s-G[k])*.35;const p=re[k]*re[k]+im[k]*im[k];A2[k]=hay?G[k]*G[k]*p/(nz[k]*1.9+1e-12):0}
  const t=Math.max(.42,Math.min(1,Math.sqrt(vm*.05/(hf+1e-12))));ds+=(t-ds)*(t<ds?.8:.3);
  for(let k=0;k<K;k++){let v=G[k];if(ds<.999&&k>a0-24){const c=k<a0?(k-a0+24)/24:1;v*=1-(1-ds)*c}re[k]*=v;im[k]*=v;if(k&&k<N/2){re[N-k]=re[k];im[N-k]=-im[k]}}
  fft(re,im,true);const o=f*H-N+H;for(let i=0;i<N;i++){const j=o+i;if(j>=0&&j<n)out[j]+=re[i]*w[i]/1.5}}
 return out}

const HF=.02;
function nivel(x,sr){const H=Math.round(sr*HF),n=Math.ceil(x.length/H),L=new Float32Array(n),k=1-Math.exp(-6.283*140/sr);let z=0;for(let i=0;i<n;i++){let e=0;const b=Math.min(x.length,(i+1)*H);for(let j=i*H;j<b;j++){z+=k*(x[j]-z);const v=x[j]-z;e+=v*v}L[i]=e/Math.max(1,b-i*H)}
 const M=new Float32Array(n);for(let i=0;i<n;i++)M[i]=10*Math.log10((L[Math.max(0,i-1)]+L[i]+L[Math.min(n-1,i+1)])/3+1e-12);return{H,L,M}}
function frases(M,une,min){const s=[...M].sort((a,b)=>a-b),ref=s[Math.floor(s.length*.95)]||-120;if(ref<-75)return[];const u=Math.max(ref-26,Math.min(s[Math.floor(s.length*.08)]+8,ref-16)),o=[];let a=-1,f=0;for(let i=0;i<=M.length;i++){if(i<M.length&&M[i]>u){if(a<0)a=i;f=i+1}else if(a>=0&&(i===M.length||(i-f)*HF>=une)){if((f-a)*HF>=min)o.push([a,f]);a=-1}}return o}

function pareja(x,sr){const{H,L,M}=nivel(x,sr),n=M.length,F=[];
 const parte=(a,b)=>{if((b-a)*HF<=5){F.push([a,b]);return}const m=Math.round(1.5/HF);let k=a+m,v=1e9;for(let i=a+m;i<b-m;i++){let e=0;for(let j=-4;j<=4;j++)e+=M[i+j];if(e<v){v=e;k=i}}parte(a,k);parte(k,b)};
 for(const[a,b]of frases(M,.3,.16))parte(a,b);if(F.length<2)return x;
 const P=F.map(([a,b])=>{let mx=0,e=0,c=0;for(let i=a;i<b;i++)mx=Math.max(mx,L[i]);for(let i=a;i<b;i++)if(L[i]>mx*.01){e+=L[i];c++}return 10*Math.log10(e/Math.max(1,c)+1e-12)});
 const o=P.map((v,i)=>[v,F[i][1]-F[i][0]]).sort((a,b)=>a[0]-b[0]),T=o.reduce((s,q)=>s+q[1],0);let s=0,me=o[0][0];for(const q of o){s+=q[1];if(s>=T/2){me=q[0];break}}
 const g=P.map(v=>Math.max(-6,Math.min(5,(me-v)*.65))),G=new Float32Array(n),D=4;
 for(let k=0,i=0;i<n;i++){while(k<F.length-1&&i>=F[k+1][0]-D)k++;const den=i>=F[k][0]-D&&i<F[k][1]+D;G[i]=den?g[k]:Math.min(0,i<F[k][0]?g[k]:g[k],k<F.length-1&&i>=F[k][1]?g[k+1]:0)}
 const S=new Float32Array(n+1);for(let i=0;i<=n;i++){let a=0,b=0;for(let j=-4;j<=4;j++){const w=5-Math.abs(j),q=i+j<0?0:i+j>=n?n-1:i+j;a+=G[q]*w;b+=w}S[i]=10**(a/b/20)}
 const y=new Float32Array(x.length);for(let i=0;i<x.length;i++){const p=Math.max(0,i/H-.5),k=Math.floor(p),t=p-k;y[i]=x[i]*(S[k]*(1-t)+S[Math.min(n,k+1)]*t)}return y}

const CMP=[null,{t1:8,r1:3,w1:6,t2:-4,r2:2,w2:10},{t1:5,r1:4,w1:5,t2:-7,r2:3,w2:8}];
function compresor(C,sr,q){const K=CMP[q|0],n=C[0].length,no={C,gr:null};if(!K||!n)return no;const x=C.length>1?C[0].map((v,i)=>(v+C[1][i])/2):C[0],{M}=nivel(x,sr),F=frases(M,.3,.16);if(!F.length)return no;
 let e=0,c=0;for(const[a,b]of F){let m=-200;for(let i=a;i<b;i++)if(M[i]>m)m=M[i];for(let i=a;i<b;i++)if(M[i]>m-20){e+=10**(M[i]/10);c++}}const ref=10*Math.log10(e/c+1e-12);
 const B=8,nb=Math.ceil(n/B),dt=B/sr,k=s=>1-Math.exp(-dt/s),kh=1-Math.exp(-6.283*110/sr),W=Math.max(1,Math.round(sr*.0012/B)),G=new Float32Array(nb+W+2).fill(1),D=new Float32Array(Math.ceil(n/(sr*HF))+1);
 const cod=(u,w,z)=>u<=-w/2?0:u>=w/2?u*z:z*(u+w/2)**2/(2*w),z1=1-1/K.r1,z2=1-1/K.r2,a1=k(.0004),s1=k(.055),s1b=k(.3),am=k(.012),af=k(.009),sf=k(.07),ag=k(.13),sg=k(.9),qf=k(1.2),qg=k(6);
 let lo=0,g1=0,h1=0,ms=0,gf=0,gs=0;
 for(let b=0;b<nb;b++){let p=0,r=0;const i0=b*B,i1=Math.min(n,i0+B);for(let i=i0;i<i1;i++){lo+=kh*(x[i]-lo);const v=x[i]-lo,u=v<0?-v:v;if(u>p)p=u;r+=v*v}r/=i1-i0;
  const o1=cod(20*Math.log10(p+1e-9)-ref-K.t1,K.w1,z1);h1+=(o1-h1)*(o1>h1?a1*.25:s1b);const m1=Math.max(o1,h1*.35);g1+=(m1-g1)*(m1>g1?a1:s1);
  ms+=(r-ms)*am;const l=10*Math.log10(ms+1e-12)-g1,o2=cod(l-ref-K.t2,K.w2,z2),ca=l<ref-26;gf+=(o2-gf)*(o2>gf?af:ca?qf:sf);gs+=(o2-gs)*(o2>gs?ag:ca?qg:sg);
  const d=g1+.55*gf+.45*gs;G[b+1]=10**(-d/20);const j=Math.floor(i0/sr/HF);if(d>D[j])D[j]=d}
 for(let b=nb+1;b<G.length;b++)G[b]=G[nb];
 const Y=C.map(d=>{const y=new Float32Array(n);for(let i=0;i<n;i++){const u=i/B+W,b=Math.floor(u),t=u-b;y[i]=d[i]*(G[b]*(1-t)+G[b+1]*t)}return y});return{C:Y,gr:D}}

const bq=(ty,f,sr,Q)=>{const w=6.283185307179586*f/sr,c=Math.cos(w),a=Math.sin(w)/(2*(Q||.7071));let b0,b1,b2;if(ty==="lp"){b0=(1-c)/2;b1=1-c;b2=b0}else if(ty==="hp"){b0=(1+c)/2;b1=-(1+c);b2=b0}else{b0=a;b1=0;b2=-a}const a0=1+a;return[b0/a0,b1/a0,b2/a0,-2*c/a0,(1-a)/a0]};
const bqRun=(x,K)=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],o=K[0]*v+K[1]*x1+K[2]*x2-K[3]*y1-K[4]*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o}return y};
function seda(C,sr,nivel){const n=C[0].length,D=new Float32Array(Math.ceil(n/(sr*HF))+1);if(!nivel||!n)return{C,ds:D};
 const mx=nivel>1?7:4.5,um=nivel>1?-6.5:-4.5;
 const banda=C.map(d=>bqRun(bqRun(bqRun(d,bq("hp",4800,sr)),bq("hp",4800,sr)),bq("lp",9500,sr)));
 const ref=bqRun(C[0],bq("hp",300,sr));
 const ka=1-Math.exp(-1/(.0012*sr)),kr=1-Math.exp(-1/(.07*sr)),kg=1-Math.exp(-1/(.004*sr)),kgr=1-Math.exp(-1/(.09*sr));
 let eb=0,er=0,g=0;const G=new Float32Array(n);
 for(let i=0;i<n;i++){let b=0;for(const d of banda)b+=d[i]*d[i]/banda.length;const r=ref[i]*ref[i];
  eb+=(b-eb)*(b>eb?ka:kr);er+=(r-er)*(r>er?ka:kr);
  const ex=10*Math.log10((eb+1e-12)/(er*.16+1e-9)),t=Math.max(0,Math.min(mx,(ex-um)/8*mx));
  g+=(t-g)*(t>g?kg:kgr);G[i]=g;const j=Math.floor(i/sr/HF);if(g>D[j])D[j]=g}
 const w=6.283185307179586*6700/sr,cw=Math.cos(w),al=Math.sin(w)/(2*.9);
 return{C:C.map(d=>{const y=new Float32Array(n);let x1=0,x2=0,y1=0,y2=0,K=null;
  for(let i=0;i<n;i++){if(!(i&63)){const A=10**(-G[i]/40),a0=1+al/A;K=[(1+al*A)/a0,-2*cw/a0,(1-al*A)/a0,-2*cw/a0,(1-al/A)/a0]}
   const v=d[i],o=K[0]*v+K[1]*x1+K[2]*x2-K[3]*y1-K[4]*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o}return y}),ds:D}}
function terciopelo(C,sr,nivel){const n=C[0].length,mez=[.035,.07,.105][Math.max(0,Math.min(2,nivel|0))];if(!n)return C;
 return C.map(d=>{const suave=bqRun(bqRun(d,bq("hp",130,sr)),bq("lp",1050,sr)),y=new Float32Array(n),k=2.1,den=Math.tanh(k);
  let p0=0,p1=0;for(let i=0;i<n;i++){const a=suave[i],m=(p0+a)/2,sat=(Math.tanh(k*m)+Math.tanh(k*a))/(2*den);p0=a;y[i]=d[i]+mez*sat*.72}return y})}
function respiro(C,sr){const n=C[0].length,D=new Float32Array(Math.ceil(n/(sr*HF))+1);if(!n)return{C,rs:D};
 const x=C.length>1?C[0].map((v,i)=>(v+C[1][i])/2):C[0],{M}=nivel(x,sr),F=frases(M,.32,.16);if(!F.length)return{C,rs:D};
 const nf=M.length,G=new Float32Array(nf).fill(.56),pad=6;
 for(const[a,b]of F)for(let i=Math.max(0,a-pad);i<Math.min(nf,b+pad);i++)G[i]=1;
 const S=new Float32Array(nf+1);for(let i=0;i<=nf;i++){let a=0,b=0;for(let j=-6;j<=6;j++){const w=7-Math.abs(j),q=i+j<0?0:i+j>=nf?nf-1:i+j;a+=G[q]*w;b+=w}S[i]=a/b;if(i<nf)D[i]=-20*Math.log10(Math.max(.2,S[i]))}
 const H=Math.round(sr*HF),Y=C.map(d=>{const y=new Float32Array(n);for(let i=0;i<n;i++){const p=Math.max(0,i/H-.5),k=Math.floor(p),t=p-k;y[i]=d[i]*(S[k]*(1-t)+S[Math.min(nf,k+1)]*t)}return y});
 return{C:Y,rs:D}}
function cadena(C,sr,eb,res){let ds=null,rs=null;if(res){const r=respiro(C,sr);C=r.C;rs=r.rs}
 C=terciopelo(C,sr,eb);const q=seda(C,sr,eb);return{C:q.C,ds:q.ds,rs}}

const BF=[150,300,500,800,1300,2100,3400,5200,8000];
function rasgos(x,sr){const N=1024,H=Math.round(sr*.005),K=BF.length-1,w=hann(N),n=Math.ceil(x.length/H),R=new Float32Array(n*K),re=new Float64Array(N),im=new Float64Array(N),B=BF.map(f=>Math.max(1,Math.round(f*N/sr)));
 for(let f=0;f<n;f+=2){const o=f*H-N/2,q=o+H;for(let i=0;i<N;i++){re[i]=(x[o+i]||0)*w[i];im[i]=(x[q+i]||0)*w[i]}fft(re,im);for(let b=0;b<K;b++){let u=0,v=0;for(let k=B[b];k<Math.max(B[b]+1,B[b+1]);k++){const a=re[k]+re[N-k],c=im[k]-im[N-k],d=im[k]+im[N-k],e=re[N-k]-re[k];u+=a*a+c*c;v+=d*d+e*e}R[f*K+b]=u;if(f+1<n)R[(f+1)*K+b]=v}}
 for(let b=0;b<K;b++){let m=0;for(let i=0;i<n;i++)if(R[i*K+b]>m)m=R[i*K+b];for(let i=0;i<n;i++)R[i*K+b]=Math.max(-5,Math.log10(R[i*K+b]/(m||1)+1e-9))}return R}
function cuadra(A,X,sr,ext){const K=BF.length-1,h=Math.round(sr*.005)/sr,a=rasgos(A,sr),b=rasgos(X,sr),na=a.length/K,nb=b.length/K,off=Math.round(ext/h),MX=Math.round(.12/h),dur=X.length/sr,FR=frases(nivel(X,sr).M,.14,.16),O=[];
 for(const[p,q]of FR){const i0=Math.max(0,Math.floor((p-2)*HF/h)),i1=Math.min(nb,Math.ceil((q+2)*HF/h)),n=i1-i0,mb=new Float64Array(K);let sb=0;for(let k=0;k<K;k++){for(let i=i0;i<i1;i++)mb[k]+=b[i*K+k]/n;for(let i=i0;i<i1;i++)sb+=(b[i*K+k]-mb[k])**2}
  const sc=l=>{const j=off+l;if(i0+j<0||i1+j>na)return 0;let c=0,sa=0;for(let k=0;k<K;k++){let m=0;for(let i=i0;i<i1;i++)m+=a[(i+j)*K+k]/n;for(let i=i0;i<i1;i++){const u=a[(i+j)*K+k]-m;c+=u*(b[i*K+k]-mb[k]);sa+=u*u}}return sa>1e-6*n?c/Math.sqrt(sa*sb+1e-9):0};
  const S=[];for(let l=-MX;l<=MX;l++)S.push(sc(l));let m=0;for(let i=1;i<S.length;i++)if(S[i]-.03*Math.abs(i-MX)/MX>S[m]-.03*Math.abs(m-MX)/MX)m=i;let d=0;
  if(S[m]>.55&&m>0&&m<S.length-1&&S[m]>S[MX]+.01){const y=S[m-1]-2*S[m]+S[m+1];d=(m-MX+(y<0?.5*(S[m-1]-S[m+1])/y:0))*h;if(Math.abs(d)<.008)d=0}
  O.push([p*HF,q*HF,d,S[m]])}
 const r=[];O.forEach((q,i)=>{const z=i<O.length-1?(q[1]+O[i+1][0])/2:dur,u=r[r.length-1];if(u&&Math.abs(u[2]-q[2])<.001)u[1]=z;else r.push([u?u[1]:0,z,q[2]])});return r.length?r:[[0,dur,0]]}

function mide(C,sr){const n=C[0].length,B=Math.round(sr*.1),nb=Math.floor(n/B),E=new Float64Array(Math.max(0,nb));
 const f1=()=>{const G=3.999843853973347,Q=.7071752369554196,f=1681.974450955533,K=Math.tan(Math.PI*f/sr),Vh=10**(G/20),Vb=Vh**.4996667741545416,a=1+K/Q+K*K;return[(Vh+Vb*K/Q+K*K)/a,2*(K*K-Vh)/a,(Vh-Vb*K/Q+K*K)/a,2*(K*K-1)/a,(1-K/Q+K*K)/a]},f2=()=>{const f=38.13547087602444,Q=.5003270373238773,K=Math.tan(Math.PI*f/sr),a=1+K/Q+K*K;return[1,-2,1,2*(K*K-1)/a,(1-K/Q+K*K)/a]},A=f1(),D=f2();
 for(const x of C){let a=0,b=0,c=0,d=0,s=0,j=0,q=0;for(let i=0;i<nb*B;i++){const v=x[i],y=A[0]*v+a;a=A[1]*v-A[3]*y+b;b=A[2]*v-A[4]*y;const z=D[0]*y+c;c=D[1]*y-D[3]*z+d;d=D[2]*y-D[4]*z;s+=z*z;if(++j===B){E[q++]+=s/B;s=0;j=0}}}
 if(C.length===1)for(let i=0;i<nb;i++)E[i]*=2;
 const L=[];for(let i=0;i+4<=nb;i++)L.push((E[i]+E[i+1]+E[i+2]+E[i+3])/4);const db=v=>-.691+10*Math.log10(v+1e-12),av=a=>a.reduce((p,q)=>p+q,0)/a.length;let g=L.filter(v=>db(v)>-70);if(!g.length)return-70;const r=db(av(g))-10;g=g.filter(v=>db(v)>r);return g.length?db(av(g)):-70}
function picoReal(C,por){const n=C[0].length,P=por?new Float32Array(n):null;let pk=0;
 for(const d of C)for(let i=0;i<n;i++){const a=d[i-1]||0,b=d[i],c=d[i+1]||0,e=d[i+2]||0;let p=b<0?-b:b;
  for(const t of[.25,.5,.75]){const v=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t*t*t),u=v<0?-v:v;if(u>p)p=u}
  if(p>pk)pk=p;if(P&&p>P[i])P[i]=p}
 return por?P:pk}
function volumen(C,sr,meta,maxg,te){const n=C[0].length,l=mide(C,sr),pk=picoReal(C);if(!pk||l<=-69)return{C,lufs:l,tp:20*Math.log10(pk+1e-12)};
 const TE=te||.86,g=Math.min(10**((meta-l)/20),maxg||8,TE*1.7/pk);
 if(pk*g<=TE){for(const d of C)for(let i=0;i<n;i++)d[i]*=g}
 else{const W=Math.round(sr*.004),rl=Math.exp(-1/(sr*.09)),q=new Float32Array(n+W),P=picoReal(C,1);let m=1;
  const need=new Float32Array(n);for(let i=0;i<n;i++){const p=P[i]*g;need[i]=p>TE?TE/p:1}
  const dq=new Int32Array(n);let h=0,t=0;for(let i=0;i<n+W;i++){if(i<n){while(t>h&&need[dq[t-1]]>=need[i])t--;dq[t++]=i}while(h<t&&dq[h]<i-W)h++;const v=h<t?need[dq[h]]:1;m=v<m?v:1-(1-m)*rl;if(m>v)m=v;q[i]=m}
  let s=0;for(let i=0;i<W;i++)s+=q[i];for(let i=0;i<n;i++){s+=q[i+W]-(i?q[i-1]:0);const k=s/(W+1);for(const d of C)d[i]*=g*k}
  const pf=picoReal(C);if(pf>TE){const k=TE/pf;for(const d of C)for(let i=0;i<n;i++)d[i]*=k}}
 return{C,lufs:mide(C,sr),tp:20*Math.log10(picoReal(C)+1e-12)}}

function tono(C,sr,sem,av){const r=2**(sem/12),n=C[0].length,N=2048,Hs=512,Ha=Hs/r,w=hann(N),K=N/2+1,S2=C.length>1,X=C[0],Y=S2?C[1]:C[0],nf=Math.ceil((n+N)/Ha),m=Math.ceil(n*r)+N*2,oL=new Float32Array(m),oR=S2?new Float32Array(m):null;
 const re=new Float64Array(N),im=new Float64Array(N),Mg=new Float64Array(K),Ph=new Float64Array(K),Pa=new Float64Array(K),Ps=new Float64Array(K),Pm=new Float64Array(K),Co=new Float64Array(K),Si=new Float64Array(K),pk=new Int32Array(K),W2=2*Math.PI;let fl=0,ult=-9;const go=[];
 let a0=0;for(let f=0;f<nf;f++){const an=Math.round(f*Ha)-N/2,ha=an-a0;a0=an;for(let i=0;i<N;i++){const j=an+i,q=j>=0&&j<n;re[i]=q?X[j]*w[i]:0;im[i]=q&&S2?Y[j]*w[i]:0}fft(re,im);
  let e=0,sf=0;for(let k=0;k<K;k++){const z=(N-k)&(N-1),lr=(re[k]+re[z])/2,li=(im[k]-im[z])/2,rr=(im[k]+im[z])/2,ri=(re[z]-re[k])/2;let a=lr+rr,b=li+ri;const pl=lr*lr+li*li,pr=rr*rr+ri*ri;if(a*a+b*b<.2*(pl+pr)){if(pl>pr){a=lr;b=li}else{a=rr;b=ri}}Mg[k]=Math.sqrt(pl+pr);Ph[k]=Math.atan2(b,a);if(k>6){e+=Mg[k];const d=Mg[k]-Pm[k];if(d>0)sf+=d}}
  const rel=sf/(e+1e-9),gol=f>0&&e>1e-3&&rel>.36&&rel>fl*1.25&&f-ult>3;fl=fl*.7+rel*.3;if(gol){ult=f;go.push(an)}
  if(!f||gol){for(let k=0;k<K;k++){Co[k]=1;Si[k]=0;Ps[k]=Ph[k]}
   if(gol)for(let k=1;k<8;k++){const om=W2*k/N;let d=Ph[k]-Pa[k]-om*ha;d-=W2*Math.round(d/W2);const p=(Pm.ps?Pm.ps[k]:Ph[k])+(om+d/ha)*Hs,t=p-Ph[k];Ps[k]=p;Co[k]=Math.cos(t);Si[k]=Math.sin(t)}}
  else{let c=0;for(let k=1;k<K-1;k++)if(Mg[k]>=Mg[k-1]&&Mg[k]>Mg[k+1]&&(k<3||Mg[k]>=Mg[k-2])&&(k>K-3||Mg[k]>Mg[k+2]))pk[c++]=k;if(!c)pk[c++]=1;
   let k=0;for(let i=0;i<c;i++){const p=pk[i],om=W2*p/N;let d=Ph[p]-Pa[p]-om*ha;d-=W2*Math.round(d/W2);const t=Ps[p]+(om+d/ha)*Hs-Ph[p],cs=Math.cos(t),sn=Math.sin(t);let hi=K;if(i<c-1){let mn=1e99;for(let z=p;z<pk[i+1];z++)if(Mg[z]<mn){mn=Mg[z];hi=z+1}}for(;k<hi;k++){Co[k]=cs;Si[k]=sn;Pm[k]=0;}}
   for(let k=0;k<K;k++)Ps[k]=Ph[k]+Math.atan2(Si[k],Co[k])}
  Pm.ps=Pm.ps||new Float64Array(K);for(let k=0;k<K;k++){Pm[k]=Mg[k];Pa[k]=Ph[k];Pm.ps[k]=Ps[k]}
  for(let k=0;k<K;k++){const z=(N-k)&(N-1),lr=(re[k]+re[z])/2,li=(im[k]-im[z])/2,rr=(im[k]+im[z])/2,ri=(re[z]-re[k])/2,c=Co[k],s=Si[k],Lr=lr*c-li*s,Li=lr*s+li*c,Rr=rr*c-ri*s,Ri=rr*s+ri*c;if(k===0||k===N/2){re[k]=lr;im[k]=rr}else{re[k]=Lr-Ri;im[k]=Li+Rr;re[z]=Lr+Ri;im[z]=Rr-Li}}
  fft(re,im,true);const o=f*Hs;for(let i=0;i<N;i++){oL[o+i]!==undefined&&(oL[o+i]+=re[i]*w[i]/1.5);if(S2&&o+i<m)oR[o+i]+=im[i]*w[i]/1.5}
  if(av&&f%400===0)av(f/nf*.8)}
 const Z=24,R=512,cut=Math.min(1,1/r)*.97,T=new Float32Array(Z*R+2);for(let i=0;i<T.length;i++){const u=i/R,s=u?Math.sin(Math.PI*u*cut)/(Math.PI*u):cut,q=.42+.5*Math.cos(Math.PI*u/Z)+.08*Math.cos(2*Math.PI*u/Z);T[i]=u<Z?s*q:0}
 const sal=o=>{const y=new Float32Array(n);for(let i=0;i<n;i++){const p=i*r+N/2,b=Math.floor(p),fr=p-b;let s=0;for(let j=-Z+1;j<=Z;j++){const u=Math.abs(j-fr)*R,z=u|0;s+=(o[b+j]||0)*(T[z]+(T[z+1]-T[z])*(u-z))}y[i]=s}return y};
 const O=S2?[sal(oL),sal(oR)]:[sal(oL)],h=Math.round(sr*.0015),V=Math.round(sr*.05),en=(D,i)=>{let s=0;for(const d of D)for(let j=i-h;j<=i+h;j++){const v=d[j]||0;s+=v*v}return s};
 for(const a of go){let b=0,m=0,p=1e-9;for(let i=a;i<a+N;i+=h){const e=en(C,i);if(e/p>m&&e>1e-4){m=e/p;b=i}p=Math.max(1e-6,p*.6+e*.4)}if(!b)continue;b-=h;let g=1;for(let i=Math.max(0,b-V);i<b&&i<n;i+=h){const q=Math.max(.12,Math.min(1,Math.sqrt((en(C,i)+1e-9)/(en(O,i)+1e-9))));const g0=g;g+=(q-g)*.6;for(let j=0;j<h&&i+j<n;j++){const k=g0+(g-g0)*j/h;for(const d of O)d[i+j]*=k}}
  const g0=g;for(let j=0;j<h&&b+j<n;j++)for(const d of O)d[b+j]*=g0+(1-g0)*j/h}
 return O}

function sigue(x,sr){const Q=4,s=sr/Q,T=25,h=new Float64Array(T);let hs=0;
 for(let i=0;i<T;i++){const u=i-(T-1)/2,v=u?Math.sin(2*Math.PI*.42*u/Q)/(Math.PI*u/Q):.84;h[i]=v*(.42-.5*Math.cos(2*Math.PI*i/(T-1))+.08*Math.cos(4*Math.PI*i/(T-1)));hs+=h[i]}
 const n=Math.max(0,Math.floor((x.length-T)/Q)),y=new Float32Array(n);
 for(let i=0;i<n;i++){let a=0;for(let j=0;j<T;j++)a+=x[i*Q+j]*h[j];y[i]=a/hs}
 const H=Math.max(1,Math.round(s*.005)),W=Math.round(s*.028),lo=Math.max(2,Math.floor(s/1100)),hi=Math.ceil(s/55),F=Math.max(0,Math.floor((n-W-hi)/H)),C=[],d=new Float64Array(hi+2);
 for(let f=0;f<F;f++){const o=f*H;let e=0;for(let i=0;i<W;i++)e+=y[o+i]**2;const rms=Math.sqrt(e/W);let ru=0;
  for(let t=1;t<=hi+1;t++){let q=0;for(let i=0;i<W;i+=2){const v=y[o+i]-y[o+i+t];q+=v*v}ru+=q;d[t]=ru?q*t/ru:1}
  const cand=[];const pon=(t,pen)=>{if(t<lo||t>hi||d[t]>.48)return;const a=d[t-1]||1,m=d[t],z=d[t+1]||1,k=a-2*m+z,per=t+(k?Math.max(-.5,Math.min(.5,(a-z)/(2*k))):0),fr=s/per;
   if(cand.some(q=>Math.abs(Math.log2(q.f/fr))<.045))return;cand.push({f:fr,d:Math.min(1,m+pen)})};
  const loc=[];for(let t=lo;t<=hi;t++)if(d[t]<=d[t-1]&&d[t]<d[t+1]&&d[t]<.48)loc.push(t);
  loc.sort((a,b)=>d[a]-d[b]);for(const t of loc.slice(0,7))pon(t,0);
  for(const t of loc.slice(0,4)){pon(t*2,.035);pon(Math.round(t/2),.09)}
  for(const a of cand)for(const b of cand){const r=b.f/a.f,k=Math.round(r);
   if(k>=2&&Math.abs(r-k)<.04&&b.d<a.d+.1)a.d+=.22;
   if(Math.abs(r-.5)<.02&&b.d<a.d+.05)a.d+=.1}
  cand.sort((a,b)=>a.d-b.d);C.push({rms,c:cand.slice(0,5)})}
 const f0=new Float32Array(F),cf=new Float32Array(F);if(!F)return{f0,H:H*Q,c:W*Q/2,cf};
 const NS=6,back=new Int16Array(F*NS),cost=new Float64Array(NS).fill(1e9),next=new Float64Array(NS);
 const emi=(f,j)=>{const q=C[f];if(j>=q.c.length)return q.rms<.004?0:q.c.length&&q.c[0].d<.16?1.25:.55;
  const a=q.c[j];return 2.4*a.d+.03*Math.abs(Math.log2(a.f/220))+(q.rms<.004?.8:0)};
 for(let j=0;j<NS;j++)cost[j]=emi(0,j);
 for(let f=1;f<F;f++){next.fill(1e9);
  for(let j=0;j<NS;j++){const ej=emi(f,j);
   for(let i=0;i<NS;i++){if(cost[i]>=1e8)continue;const a=C[f-1].c[i],b=C[f].c[j];let tr=0;
    if(a&&b){const ct=Math.abs(1200*Math.log2(b.f/a.f));tr=.45*Math.min(1,ct/600)+(Math.abs(ct-1200)<90?.3:0)}
    else if(!!a!==!!b)tr=.18;
    const v=cost[i]+tr+ej;if(v<next[j]){next[j]=v;back[f*NS+j]=i}}}
  cost.set(next)}
 let st=0;for(let j=1;j<NS;j++)if(cost[j]<cost[st])st=j;
 const sel=new Int16Array(F);for(let f=F-1;f>=0;f--){sel[f]=st;st=back[f*NS+st]}
 for(let f=0;f<F;f++){const a=C[f].c[sel[f]];if(a&&C[f].rms>=.004){f0[f]=a.f;cf[f]=Math.max(0,Math.min(1,1-a.d/.48))}}
 for(let f=0;f<F;){if(!f0[f]){f++;continue}let g=f;while(g<F&&f0[g])g++;if(g-f<8)for(let i=f;i<g;i++){f0[i]=0;cf[i]=0}f=g}
 for(let f=0;f<F;){if(f0[f]){f++;continue}let g=f;while(g<F&&!f0[g])g++;
  if(f>0&&g<F&&g-f<=6&&Math.abs(Math.log2(f0[g]/f0[f-1]))<.35)for(let i=f;i<g;i++){const t=(i-f+1)/(g-f+1);f0[i]=f0[f-1]*(f0[g]/f0[f-1])**t;cf[i]=.35}
  f=g}
 return{f0,H:H*Q,c:W*Q/2,cf}}
const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const cor = (a, b) => {
  let ma = 0, mb = 0;
  for (let i = 0; i < 12; i++) { ma += a[i] / 12; mb += b[i] / 12; }
  let n = 0, x = 0, y = 0;
  for (let i = 0; i < 12; i++) { n += (a[i] - ma) * (b[i] - mb); x += (a[i] - ma) ** 2; y += (b[i] - mb) ** 2; }
  return n / (Math.sqrt(x * y) || 1);
};
const ESC = (r, mn) => { const e = Array(12).fill(0); (mn ? [0, 2, 3, 5, 7, 8, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).forEach(i => e[(r + i) % 12] = 1); return e; };
const DEBIL = (r, mn) => { const e = Array(12).fill(0); if (mn) e[(r + 11) % 12] = 1; return e; };

function clasifica(H, extra, pista) {
  const R = [];
  for (let r = 0; r < 12; r++) {
    R.push({ r, mn: 0, s: cor(H, MAJ.map((_, i) => MAJ[(i - r + 12) % 12])) });
    R.push({ r, mn: 1, s: cor(H, MIN.map((_, i) => MIN[(i - r + 12) % 12])) });
  }
  if (pista) for (const q of R) {
    if (pista.final != null && q.r === pista.final) q.s += 0.09;
    if (pista.inicial != null && q.r === pista.inicial) q.s += 0.04;
    if (pista.larga != null && q.r === pista.larga) q.s += 0.05;
  }
  R.sort((a, b) => b.s - a.s);
  const w = R[0], rel = w.mn ? (w.r + 3) % 12 : (w.r + 9) % 12;
  const otro = R.find(q => !(q.r === rel && q.mn !== w.mn) && q !== w);
  const esc = ESC(w.r, w.mn);
  let dentro = 0, tot = 0;
  for (let i = 0; i < 12; i++) { tot += H[i]; if (esc[i]) dentro += H[i]; }
  const margen = w.s - otro.s, frac = tot ? dentro / tot : 0;
  const conf = Math.max(0, Math.min(1,
    0.40 * Math.max(0, Math.min(1, (w.s - 0.45) / 0.45)) +
    0.34 * Math.max(0, Math.min(1, margen / 0.16)) +
    0.26 * Math.max(0, Math.min(1, (frac - 0.62) / 0.30)))) * (extra == null ? 1 : extra);
  return { raiz: w.r, menor: !!w.mn, corr: +w.s.toFixed(3), margen: +margen.toFixed(3), dentro: +frac.toFixed(3), conf: +conf.toFixed(3), esc };
}

function claveVoz(f0,cf,H,sr){const F=f0.length;
  const md = new Float32Array(F);
  for (let f = 0; f < F; f++) if (f0[f]) md[f] = 69 + 12 * Math.log2(f0[f] / 440);
  const hist = new Float64Array(12);
  let estables = 0, sonoras = 0, centro = null, inicial = null, final = null;
  for (let f = 2; f < F - 2; f++) {
    if (!f0[f] || cf[f] < 0.45) { centro = null; continue; }
    sonoras++;
    if (centro == null || Math.abs(md[f] - centro) > 1.2) centro = md[f];
    else centro += (md[f] - centro) * 0.055;
    const pendiente = Math.abs(md[f + 2] - md[f - 2]);
    const salto = Math.abs(md[f] - md[f - 1]);
    if (pendiente > 0.4 || salto > 0.35) continue;
    estables++;
    const w = cf[f] * (1 - pendiente / 0.4 * 0.5) * (1 - Math.abs(centro - Math.round(centro)));
    const pc = ((Math.round(centro) % 12) + 12) % 12;
    hist[pc] += w;
    if (inicial == null) inicial = pc;
    final = pc;
  }
  const segEst = estables * H / sr;
  let larga = 0;
  for (let i = 1; i < 12; i++) if (hist[i] > hist[larga]) larga = i;
  const cobertura = Math.max(0, Math.min(1, segEst / 3.5));
  const r = clasifica([...hist], 0.35 + 0.65 * cobertura, { inicial, final, larga });
  if (segEst < 2.5) r.conf = Math.min(r.conf, 0.5);
  if ([...hist].filter(v => v > 0.02 * Math.max(...hist)).length < 4) r.conf = Math.min(r.conf, 0.5);
  return { ...r, segEstables: +segEst.toFixed(2), segSonoras: +(sonoras * H / sr).toFixed(2) };
}
function afina(x,sr,esc,fz,suave,debil){const{f0,H,c,cf}=sigue(x,sr),n=x.length,F=f0.length,cr=new Float32Array(F),dur=fz>1;if(!esc){const kv=claveVoz(f0,cf,H,sr);if(kv.conf>=.55){esc=kv.esc;debil=DEBIL(kv.raiz,kv.menor)}else{esc=Array(12).fill(1);suave=1}}if(!esc.length||esc.length<12||!esc.some(v=>v))esc=Array(12).fill(1);
 const E=m=>{let b=0,q=99;for(let k=Math.floor(m)-7;k<=m+7;k++){const pc=((k%12)+12)%12;if(esc[pc]){const d=Math.abs(k-m)+(debil&&debil[pc]?.3:0);if(d<q){q=d;b=k}}}return b};
 const md=new Float32Array(F);for(let f=0;f<F;f++)if(f0[f])md[f]=69+12*Math.log2(f0[f]/440);
 let sm=0,nt=null,co=0,desde=0,prev=0,salto=0,aguanta=0,von=0;const smh=new Float32Array(F);
 for(let f=0;f<F;f++){if(!f0[f]){co*=.72;cr[f]=co;nt=null;von=0;smh[f]=sm;continue} von++;
  const v=[];for(let g=Math.max(0,f-25);g<=Math.min(F-1,f+5);g++)if(f0[g])v.push(md[g]);v.sort((a,b)=>a-b);
  const med=v[v.length>>1],vf=[];for(let g=Math.max(0,f-7);g<=Math.min(F-1,f+1);g++)if(f0[g])vf.push(md[g]);vf.sort((a,b)=>a-b);
  const rap=vf[vf.length>>1];salto=nt!=null&&Math.abs(rap-nt)>1.2?salto+1:0;
  sm=nt==null||Math.abs(med-sm)>1.2||salto>=4?med:sm+(med-sm)*.055;
  if(salto>=4){sm=rap;nt=E(rap);desde=f;salto=0;aguanta=20}
  else if(aguanta>0){aguanta--;sm=rap}
  if(nt==null||Math.abs(sm-prev)>1.6){nt=E(sm);desde=f}else{const e=E(sm);
   if(e!==nt&&((f-desde>=12&&Math.abs(sm-e)+.18<Math.abs(sm-nt))||Math.abs(sm-nt)>1.2)){nt=e;desde=f}}
  prev=sm;smh[f]=sm;const res=Math.max(-1,Math.min(1,md[f]-sm)),g=Math.max(0,Math.min(1,(cf[f]-.25)/.55));
  const d=sm-nt,db=suave?Math.max(0,Math.min(1,(Math.abs(d)-.14)/.16)):dur?Math.max(0,Math.min(1,(Math.abs(d)-.03)/.09)):Math.max(0,Math.min(1,(Math.abs(d)-.1)/.15));
  const pen=f>=12?Math.abs(sm-smh[f-12]):0,bf=dur?Math.max(.35,Math.min(1,1-(pen-.18)/.35)):Math.max(.12,Math.min(1,1-(pen-.12)/.3));
  const on=dur?Math.max(.35,Math.min(1,von/10)):Math.max(.1,Math.min(1,von/24));
  const cal=1+.08*Math.max(0,Math.min(1,Math.log2(f0[f]/160)/2))*(f0[f]>600?.25:1),w=(suave&&Math.abs(d)>.46?0:pen>.28?co:-d*db)*g*cal*bf*on,al=dur?.65:.3,mx=(dur?.045:.028)*(aguanta>0?2.4:1),tope=suave?.35:dur?1:.8;
  co+=Math.max(-mx,Math.min(mx,(w-co)*al));cr[f]=Math.max(-tope,Math.min(tope,co))}
 const at=i=>{const f=(i-c)/H,a=Math.floor(f),t=f-a;
  if(a<0||a>=F||!f0[a])return null;const b=a+1<F&&f0[a+1]?a+1:a;
  return[sr/(f0[a]+(f0[b]-f0[a])*t),2**((cr[a]+(cr[b]-cr[a])*t)/12),cf[a]]};
 const lp=new Float32Array(n),lp2=new Float32Array(n),k=1-Math.exp(-6.283*900/sr),k2=1-Math.exp(-6.283*2400/sr);let z=0,z2=0,z3=0,z4=0;
 for(let i=0;i<n;i++){z+=k*(x[i]-z);z2+=k*(z-z2);lp[i]=z2;z3+=k2*(x[i]-z3);z4+=k2*(z3-z4);lp2[i]=z4}
 let sg=0;for(let i=0;i<n;i++)sg+=lp[i]**3;sg=sg<0?-1:1;
 const mk=[];let p=0,ant=false;
 while(p<n){const a=at(p);if(!a||a[2]<.22){p+=Math.round(sr*.004);ant=false;continue}
  const T=a[0],r0=ant?T*.18:T*.55,sgn=T<90?lp2:lp;let b=p,best=-1e18;const prev=mk[mk.length-1],Lc=Math.max(16,Math.round(T/2));
  for(let i=Math.max(0,Math.round(p-r0));i<=Math.min(n-1,p+r0);i++){
   let sc=sgn[i]*sg-Math.abs(i-p)/T*.0004;
   if(ant&&prev!=null&&prev-Lc/2>=0&&i-Lc/2>=0&&i+Lc/2<n){let sxy=0,sx=0,sy=0;
    for(let j=-Lc/2;j<Lc/2;j+=4){const u=sgn[prev+j],v=sgn[i+j];sxy+=u*v;sx+=u*u;sy+=v*v}
    sc+=(T<90?.08:.22)*sxy/Math.sqrt(sx*sy+1e-12)}
   if(sc>best){best=sc;b=i}}
  if(!mk.length||b>mk[mk.length-1]+T*.4)mk.push(b);p=Math.round(b+T);ant=true}
 const o=new Float32Array(n),W=new Float32Array(n),paso=Math.round(sr*.004);
 const pon=(ce,to,T)=>{for(let i=-T;i<=T;i++){const a=ce+i,b=to+i;if(a<0||a>=n||b<0||b>=n)continue;
  const w=.5+.5*Math.cos(Math.PI*i/T);o[b]+=x[a]*w;W[b]+=w}};
 let t=0,j=0;
 while(t<n){const a=at(t);
  if(!a||a[2]<.22||!mk.length||Math.abs(Math.log2(a[1]))<.0025){pon(t,t,paso);t+=paso;continue}
  while(j<mk.length-1&&Math.abs(mk[j+1]-t)<=Math.abs(mk[j]-t))j++;
  const T=Math.round(a[0]);
  if(Math.abs(mk[j]-t)>T*1.7){pon(t,t,paso);t+=paso;continue}
  pon(mk[j],Math.round(t),T<90?2*T:T);t=Math.max(t+16,t+T/a[1])}
 let dc=0;const kd=1-Math.exp(-6.283*25/sr);for(let i=0;i<n;i++){const w=W[i],a=w<=.05?0:w>=.2?1:(w-.05)/.15,s=a*a*(3-2*a),v=(w>.001?o[i]/w:x[i])*s+x[i]*(1-s);dc+=kd*(v-dc);o[i]=v-dc}return o}

if(typeof self!=="undefined"&&typeof window==="undefined"&&typeof postMessage==="function")self.onmessage=e=>{const m=e.data;try{let C=m.C,x={};
 if(m.t==="voz"){let v=C[0];if(m.nr)v=limpia(v,m.sr);if(m.pm)v=micro(v,m.sr);if(m.pj)v=pareja(v,m.sr);if(m.af)v=afina(v,m.sr,m.esc,m.af,m.suave,m.debil);C=[v]}else if(m.t==="cuadra"){x.seg=cuadra(C[0],C[1],m.sr,m.ext);C=[]}else if(m.t==="mide"){x.lufs=mide(C,m.sr);x.tp=picoReal(C);C=[]}else if(m.t==="tono")C=tono(C,m.sr,m.sem);else if(m.t==="vol"){const r=volumen(C,m.sr,m.meta,m.maxg,m.te);C=r.C;x.lufs=r.lufs;x.tp=r.tp}else if(m.t==="comp"){const r=compresor(C,m.sr,m.n);C=r.C;x.gr=r.gr}else if(m.t==="cadena"){const r=cadena(C,m.sr,m.eb,m.res);C=r.C;x.ds=r.ds;x.rs=r.rs}else if(m.t==="cadena"){const r=cadena(C,m.sr,m.eb,m.res);C=r.C;x.ds=r.ds;x.rs=r.rs}
 postMessage({id:m.id,C,...x},[...new Set(C.map(a=>a.buffer))])}catch(q){postMessage({id:m.id,err:String(q&&q.message||q)})}};
if(typeof module!=="undefined"&&module.exports)module.exports={nivel,frases,pareja,compresor,seda,terciopelo,respiro,cadena,seda,terciopelo,respiro,cadena,rasgos,cuadra,retrato,correccion,micro,VOZ,limpia,mide,volumen,picoReal,tono,afina,sigue,fft};
