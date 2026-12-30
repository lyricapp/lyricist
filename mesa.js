/* ===== Mesa: mezclar las tomas en vivo =====
   Tiempo: el tiempo cae como la letra. Un carril por voz y las tomas como bloques: se añaden con un +, se repiten, se cortan y se arrastran a tempo.
   Espacio: cada voz es una esfera frente a ti; acercarla la sube y la seca, alejarla la baja y le da sala.
   Cada canal tiene sus ocho mandos (volumen, lado, ancho, sala, graves, claridad, aire y eco): suenan igual en vivo y en el archivo.
   Todo está siempre en su sitio: nada aparece ni desaparece moviendo lo demás.
   Todo suena en el reproductor, a la vez que el beat, y el archivo final sale de las mismas cuentas (mqMix). Nada toca las tomas originales.
   Las piezas (resina, esferas de cristal, suelo de laca) son fotos de estudio hechas en 3D: tex-mesa*. El píxel es solo para las pantallas: puntos de luz, como los de un equipo. */
"use strict";
(()=>{
const P={
 t:["Tiempo","Time","时间","الزمن","Waktu","Temps"],e:["Espacio","Space","空间","الفضاء","Ruang","Espace"],s:["Sonido","Sound","音色","الصوت","Suara","Son"],
 v:["Mesa","Desk","调音台","الطاولة","Meja","Console"],
 mas:["Añadir una toma","Add a take","添加录音","أضف تسجيلًا","Tambah rekaman","Ajouter une prise"],
 cu:["Compás {n}","Bar {n}","第 {n} 小节","المازورة {n}","Birama {n}","Mesure {n}"],
 gr:["Grabar aquí","Record here","在此录音","سجّل هنا","Rekam di sini","Enregistrer ici"],
 re:["Repetir","Repeat","重复","كرّر","Ulangi","Répéter"],co:["Cortar","Split","切开","قص","Potong","Couper"],qu:["Quitar","Remove","移除","إزالة","Hapus","Retirer"],de:["Deshacer","Undo","撤销","تراجع","Urungkan","Annuler"],
 to:["Toca un bloque para moverlo, o un hueco para añadir.","Tap a block to move it, or a gap to add.","点按音块可移动，点按空位可添加。","اضغط كتلة لتحريكها أو فراغًا للإضافة.","Ketuk blok untuk memindahkan, atau celah untuk menambah.","Touche un bloc pour le déplacer, ou un vide pour ajouter."],
 ar:["Arrástralo: se mueve a tempo. Tira de sus topes para recortar.","Drag it: it moves in time. Pull its ends to trim.","拖动即可按节拍移动，拉两端可裁剪。","اسحبها فتتحرك مع الإيقاع، واسحب طرفيها للقص.","Seret: bergerak sesuai tempo. Tarik ujungnya untuk memangkas.","Fais-le glisser : il suit le tempo. Tire ses bouts pour rogner."],
 es:["Acerca lo que quieras oír más. A los lados, izquierda y derecha.","Bring closer what you want louder. Sideways is left and right.","想听得更清楚就拉近，左右即声像。","قرّب ما تريد سماعه أكثر، والجانبان يمين ويسار.","Dekatkan yang ingin lebih terdengar. Ke samping: kiri dan kanan.","Approche ce que tu veux entendre plus. Sur les côtés : gauche et droite."],
 pr:["Preparando las voces…","Preparing the voices…","正在准备人声…","جارٍ تجهيز الأصوات…","Menyiapkan suara…","Préparation des voix…"],
 ex:["Crear archivo","Create file","生成文件","إنشاء ملف","Buat berkas","Exporter"],em:["Mezclando…","Mixing…","混音中…","جارٍ المزج…","Mencampur…","Mixage…"],el:["Guardar","Save","保存","حفظ","Simpan","Enregistrer"],
 si:["Silenciar {n}","Mute {n}","静音 {n}","كتم {n}","Bisukan {n}","Couper {n}"],no:["Aún no hay tomas. Graba la primera aquí mismo.","No takes yet. Record the first one right here.","还没有录音，就在这里录第一条吧。","لا تسجيلات بعد. سجّل الأول هنا.","Belum ada rekaman. Rekam yang pertama di sini.","Pas encore de prise. Enregistre la première ici."],
 fa:["Falta el audio de una toma en este dispositivo.","A take’s audio is missing on this device.","此设备缺少一条录音的音频。","صوت أحد التسجيلات غير موجود على هذا الجهاز.","Audio satu rekaman tidak ada di perangkat ini.","L’audio d’une prise manque sur cet appareil."],
 cm:["Comparar","Compare","对比","قارن","Bandingkan","Comparer"],c0:["Con arreglos","Processed","处理后","بعد المعالجة","Diolah","Traitée"],c1:["Voz original","Original voice","原声","الصوت الأصلي","Suara asli","Voix d’origine"],
 k0:["Volumen","Volume","音量","المستوى","Volume","Volume"],k1:["Lado","Pan","声像","الجهة","Sisi","Côté"],k2:["Ancho","Width","宽度","الاتساع","Lebar","Largeur"],k7:["Sala","Room","空间","القاعة","Ruang","Salle"],
 k4:["Graves","Low","低频","الغليظ","Bass","Graves"],k5:["Claridad","Clarity","清晰","الوضوح","Jernih","Clarté"],k6:["Aire","Air","空气感","الهواء","Udara","Air"],k8:["Eco","Echo","回声","الصدى","Gema","Écho"],
 mu:["Silenciar","Mute","静音","كتم","Bisukan","Couper"],so:["Sola","Solo","独奏","منفرد","Solo","Seule"],mo:["Mono","Mono","单声道","أحادي","Mono","Mono"],cl:["Colocar","Place","摆位","ترتيب","Tata","Placer"],
 cs:["Cambiar de canal","Change channel","切换声道","تغيير القناة","Ganti kanal","Changer de canal"],ef:["Efecto","Effect","效果","مؤثر","Efek","Effet"],nat:["Natural","Natural","原声","طبيعي","Natural","Naturel"],ms:["Más mandos","More controls","更多旋钮","مزيد من المفاتيح","Kontrol lain","Autres réglages"],
 oy:["Escuchar sola","Hear it alone","单独试听","استمع وحده","Dengar sendiri","Écouter seule"],be:["Beat","Beat","伴奏","الإيقاع","Beat","Beat"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<6?l:0];return n==null?q:q.replace("{n}",n)};
const CO=["ambar","coral","luna"],LUZ=["#ffc27a","#ff9a86","#9fc0ff"],Z=28,ESP=46;
const M=window.MESA={v:"t",sel:"",hue:null,tray:null,B:new Map(),U:[],g:null,ch:0,solo:null,mono:false,cp:0,S:[],on:false,carga:0,ex:{ph:"",b:null},rec:null,toca:0,raf:0,ult:-1};
const nm=l=>gbx("r"+l),carriles=()=>esPro()?3:1,bi=()=>curId&&buf&&S.lib.find(l=>l.id===curId);
const pul=()=>gbPulso(+((bi()||{}).bpm)||0),bar=()=>pul()*4;
/* o: segundo de la canción en el que caería el segundo 0 de la toma · a, z: trozo de la toma que suena */
const arr=mk=>{const s=song();if(!s||!curId)return null;const T=s.mesa||(mk?s.mesa={}:{});let a=T[curId];if(!a){a={r:rate,L:[[1,0,0],[.62,-.3,0],[.5,.55,0]],C:[]};if(mk)T[curId]=a}return a};
/* un canal guardado: [volumen, lado, silencio, ancho, graves, claridad, aire, sala, eco]. Lo que falte vale lo de siempre. El 3 es el beat */
const cn=(a,l)=>{const q=a.L[l]||[],d=(i,v)=>q[i]==null?v:q[i];return{v:l===3?1:d(0,1),p:d(1,0),m:d(2,0)?1:0,w:d(3,l===3?1:0),g:d(4,0),c:d(5,0),a:d(6,0),s:d(7,.5),e:d(8,.5)}};
const pc=(a,l,i,v)=>{(a.L[l]=a.L[l]||[1,0,0])[i]=v};
const toma=c=>((song()||{}).takes||[]).find(k=>k.id===c.t),lat=c=>{const k=toma(c);return k?tkLat(k)/1000:0};
const vivos=a=>(a||arr()||{C:[]}).C.filter(c=>c.l<carriles()&&toma(c));
const ini=(c,a=arr())=>c.o+(c.a-lat(c))*a.r,fin=(c,a=arr())=>c.o+(c.z-lat(c))*a.r;
const guarda=()=>{M.ex={ph:"",b:null};touch()};
const foto=()=>JSON.stringify([arr(true),gMIX().bal]),apila=J=>{M.U.push(J);if(M.U.length>30)M.U.shift();const u=document.querySelector('[data-a="mzund"]');if(u)u.disabled=false};
const antes=()=>{apila(foto());return arr(true)};
/* al soltar un bloque sobre otro del mismo carril, el de debajo se recoge; su audio sigue entero y se puede volver a estirar */
function encaja(a,n){const i=ini(n,a),f=fin(n,a);a.C=a.C.filter(c=>{if(c===n||c.l!==n.l)return true;const p=ini(c,a),q=fin(c,a);if(q<=i+.01||p>=f-.01)return true;if(p<i&&q>f){const d={...c,i:uid(),a:(f-c.o)/a.r+lat(c)};a.C.push(d);c.z=(i-c.o)/a.r+lat(c);return true}if(p<i){c.z=(i-c.o)/a.r+lat(c);return true}if(q>f){c.a=(f-c.o)/a.r+lat(c);return true}return false})}
/* la primera vez se abre con lo que ya había: la toma elegida (o la última) y las que estaban sumadas */
function estrena(){const s=song();if(!s||!bi()||s.mesa&&s.mesa[curId])return;const T=(s.takes||[]).filter(k=>k.off!=null&&(!k.beat||k.beat===curId));if(!T.length)return;
 const m=T.find(k=>k.chosen)||T.filter(k=>!k.mz).pop()||T[T.length-1],a=arr(true);a.r=m.rate||1;
 for(const k of [m].concat(T.filter(k=>k!==m&&k.mz&&Math.abs((k.rate||1)-a.r)<.001))){const l=k===m?0:Math.max(1,k.rol|0||1);if(l&&!esPro())continue;const c={i:uid(),t:k.id,l,o:k.off,a:0,z:k.dur};if(k!==m&&k.v!=null)a.L[l][0]=k.v;if(k!==m&&k.p!=null)a.L[l][1]=k.p;a.C.push(c);encaja(a,c)}
 touch()}
const uid=()=>Math.random().toString(36).slice(2,9);

/* ---------- motor en vivo ---------- */
/* comparar: la misma mezcla, en el mismo sitio y al mismo volumen, pero con la voz tal como se grabó */
const gMIX=()=>window.mixDe(),crudo=()=>({...gMIX(),f:0,rv:0,ec:0,nr:0,pm:0,pj:0,hu:0,af:0,cu:0,vx:0}),MIX=()=>M.cru?crudo():gMIX();
const clave=k=>{const m=MIX();return[k.id,m.nr|0,m.pm|0,m.pj|0,esPro()?m.af|0:0,tnDe(curId),m.f===2?1:0].join("|")};
let CJ=0;
async function carga(){const a=arr();if(!a)return true;const j=++CJ,K=[...new Set(vivos(a).map(c=>c.t))].map(id=>toma({t:id})).filter(k=>!M.B.has(clave(k)));
 const U=new Set(vivos(a).map(c=>clave(toma(c)))),c0=M.cru;if(M.cmp){M.cru=!c0;vivos(a).forEach(c=>U.add(clave(toma(c))));M.cru=c0}for(const q of M.B.keys())if(!U.has(q))M.B.delete(q);
 if(!K.length)return cuadra(a,j);M.carga=1;estado();let ok=true;
 let hechas=0;M.cp=0;for(const k of K){M.cp=hechas++/K.length;cuenta(1);try{const q=clave(k),d=await tkDec(k.id);if(!d){ok=false;M.falta=1;continue}const b=await vozLista(k,d,curId,MIX()),g=MIX().f===2?await mqGate(b):null;M.B.set(q,{b,g,pk:onda(d)});if(k.id&&Math.abs(d.duration-k.dur)>.6)k.dur=d.duration}catch(e){ok=false}if(j!==CJ)return false}
 if(!await cuadra(a,j))return false;M.carga=0;if(!ok)msg(x("fa"));estado();return ok}
/* cada frase de los dobles, a la vez que la principal: se guarda por bloque y deja de valer en cuanto algo se mueve */
const pieza=(c,a)=>({id:c.t,k:clave(toma(c)),b:M.B.get(clave(toma(c))).b,s:ini(c,a)/a.r,a:c.a,z:c.z}),pq=(c,a)=>JSON.stringify([clave(toma(c)),c.a,c.z,ini(c,a),a.r,vivos(a).filter(q=>!q.l).map(q=>[clave(toma(q)),q.a,q.z,ini(q,a)])]);
async function cuadra(a,j){if(!M.Q)M.Q=new Map();if(!MIX().cu||!window.dobleCuadra)return true;const T=vivos(a),L=T.filter(c=>!c.l&&M.B.has(clave(toma(c)))),q=new Map();for(const c of T){if(!c.l||!M.B.has(clave(toma(c))))continue;const k=pq(c,a),v=M.Q.get(c.i);if(v&&v.k===k){q.set(c.i,v);continue}const S=await dobleCuadra(L.map(l=>pieza(l,a)),pieza(c,a));if(j!==CJ)return false;q.set(c.i,{k,S})}M.Q=q;return true}
const trozos=(c,a)=>{const v=c.l&&MIX().cu&&M.Q&&M.Q.get(c.i);return v&&v.S.some(s=>s.d)&&v.k===pq(c,a)?v.S.map(s=>({...c,a:s.a,z:s.z,o:c.o+s.d*a.r})):[c]};
/* volumen cada 50 ms, para dibujar la voz dentro de su bloque */
const onda=b=>{const d=b.getChannelData(0),n=Math.round(b.sampleRate*.05),r=new Float32Array(Math.ceil(d.length/n));let p=.02;for(let i=0;i<r.length;i++){let m=0;for(let j=i*n,z=Math.min(d.length,j+n);j<z;j+=5){const v=d[j]<0?-d[j]:d[j];if(v>m)m=v}r[i]=m;if(m>p)p=m}for(let i=0;i<r.length;i++)r[i]/=p;return r};
const OND=new Map();
async function ondas(){for(const k of (song()||{}).takes||[]){if(OND.has(k.id))continue;try{const d=await tkDec(k.id);OND.set(k.id,d?onda(d):null)}catch(e){OND.set(k.id,null)}if(!visto())return;document.querySelectorAll(`[data-on="${k.id}"]`).forEach(pintaClip)}}
/* canal de voz: tono, volumen, lado y ancho. El ancho suma a un lado lo que resta al otro (la voz sin graves, 13 ms después): en mono desaparece y la voz queda intacta */
const est=n=>{n.channelCount=1;n.channelCountMode="explicit";return n};
const tono3=(cx,F)=>{const N=F.map(([t,f])=>{const b=cx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=.8;b.gain.value=0;return b});N[0].connect(N[1]);N[1].connect(N[2]);return N};
const puesto=(cx,ya)=>(n,v)=>ya?n.setValueAtTime(v,cx.currentTime):n.setTargetAtTime(v,cx.currentTime,.03);
window.mzCanal=cx=>{const[i,m,z]=tono3(cx,[["lowshelf",200],["peaking",2800],["highshelf",9000]]),g=est(cx.createGain()),p=cx.createStereoPanner?cx.createStereoPanner():cx.createGain(),o=cx.createGain(),h=cx.createGain(),k=cx.createGain(),an=cx.createAnalyser?cx.createAnalyser():null;
 /* una sola voz: el filtro la devuelve por dos canales y al repartirla saldría 3 dB más fuerte */
 z.connect(g);g.connect(p);p.connect(o);o.connect(h);o.connect(k);if(an){an.fftSize=256;g.connect(an)}
 const s=est(cx.createGain()),hp=cx.createBiquadFilter(),d=cx.createDelay(.05),n=cx.createGain(),u=cx.createChannelMerger(2);s.gain.value=0;hp.type="highpass";hp.frequency.value=260;d.delayTime.value=.013;n.gain.value=-1;z.connect(s);s.connect(hp);hp.connect(d);d.connect(u,0,0);d.connect(n);n.connect(u,0,1);u.connect(o);
 /* el giro reparte la voz sin que cambie su fuerza: en el centro vale lo mismo que en el archivo (de ahí la raíz de 2) */
 return{i,o,h,k,an,pon:(c,ya)=>{const q=puesto(cx,ya),v=c.m?0:c.v;q(g.gain,p.pan?v*1.4142:v);if(p.pan)q(p.pan,c.p);q(s.gain,v*c.w*.75*(1-Math.abs(c.p)));q(i.gain,c.g);q(m.gain,c.c);q(z.gain,c.a);q(h.gain,sala(c.v)*c.s*2);q(k.gain,sala(c.v)*c.e*2)}}};
/* el beat: tono y ancho. A 1 sale exactamente como entra */
window.mzBeat=cx=>{const[i,m,z]=tono3(cx,[["lowshelf",120],["peaking",2800],["highshelf",9000]]),e=cx.createGain(),o=cx.createGain(),sp=cx.createChannelSplitter(2),u=cx.createChannelMerger(2),J=[],X=[];e.channelCount=2;e.channelCountMode="explicit";e.connect(i);z.connect(sp);for(const n of[0,1]){const j=cx.createGain(),x=cx.createGain();x.gain.value=0;sp.connect(j,n);j.connect(u,0,n);sp.connect(x,1-n);x.connect(u,0,n);J.push(j);X.push(x)}u.connect(o);
 return{i:e,o,pon:(c,ya)=>{const q=puesto(cx,ya);q(i.gain,c.g);q(m.gain,c.c);q(z.gain,c.a);J.forEach(j=>q(j.gain,(1+c.w)/2));X.forEach(x=>q(x.gain,(1-c.w)/2))}}};
/* comparando con la voz original, el canal solo pone volumen y sitio */
/* el efecto de una frase manda sobre el de toda la voz */
const efe=c=>M.cru?0:c.x==null?MIX().vx|0:c.x;
const canal=(a,l)=>{const c=cn(a,l);return M.cru&&l<3?{...c,w:0,g:0,c:0,a:0}:c};
function monta(){if(M.g&&M.g.cx===ctx)return M.g;const cx=ctx,mx=MIX(),v=cx.createGain(),e=cx.createGain(),k=cx.createGain(),L=[];v.connect(vgn);
 for(let l=0;l<3;l++){const i=cx.createGain(),K=mzCanal(cx);(mx.f?vchain(i,mx.f,cx,null).out:i).connect(K.i);K.o.connect(v);K.h.connect(e);K.k.connect(k);L.push({i,K,an:K.an})}
 if(mx.rv){const r=rvBus(cx,mx.rv,mx.rq,(+((bi()||{}).bpm)||0)*rate);e.connect(r.in);r.out.connect(vgn)}
 if(mx.ec){const r=ecoBus(cx,mx.ec,(+((bi()||{}).bpm)||0)*rate);k.connect(r.in);r.out.connect(vgn)}
 const b=mzBeat(cx),me=cx.createGain(),sp=cx.createChannelSplitter(2),md=[0,1].map(n=>{const q=cx.createAnalyser();q.fftSize=512;sp.connect(q,n);return q});me.channelCount=2;me.channelCountMode="explicit";vgn.connect(me);me.connect(sp);
 M.g={cx,v,e,k,L,b,me,md,n:1,sg:firma()};{const a=arr(),c=a&&vivos(a).find(c=>!a.L[c.l][2]&&M.B.has(clave(toma(c))));vozAltura(curId,buf,mx.f,c&&M.B.get(clave(toma(c))).b).then(n=>{if(M.g){M.g.n=n;niveles()}}).catch(()=>{})}
 bgn.disconnect();bgn.connect(b.i);if(mx.hu&&window.beatSitio){const h=M.g.h=beatSitio(cx);b.o.connect(h.in);h.out.connect(vgn)}else b.o.connect(vgn);niveles(true);return M.g}
const ajustes=()=>JSON.stringify({...gMIX(),bal:0,rq:0});
const firma=()=>{const m=MIX();return[m.ec|0,m.vx|0,m.hu,m.f,m.rv,m.rq,curId].join("|")};
/* cuanto más lejos, menos volumen y más sala */
const sala=v=>.55+Math.max(0,1-v)*1.5;
/* «Sola» y «Mono» son solo para escuchar: ni se guardan ni van al archivo */
const callado=(a,l)=>cn(a,l).m||M.solo!=null&&M.solo!==l;
function niveles(ya){const G=M.g,a=arr();if(!G||!a)return;const q=MIX().bal,p=puesto(G.cx,ya),w=(q<.5?q*2:1+(q-.5)*2)*G.n;p(G.v.gain,w);p(G.e.gain,w);p(G.k.gain,w);if(bgn)p(bgn.gain,callado(a,3)?0:q>.5?(1-q)*2:1);G.b.pon(cn(a,3),ya);
 G.L.forEach((n,l)=>n.K.pon({...canal(a,l),m:callado(a,l)},ya));const o=M.mono?1:2;if(vgn&&(vgn.channelCountMode==="explicit"?1:2)!==o){vgn.channelCount=o;vgn.channelCountMode=M.mono?"explicit":"max"}
 const mu=[0,1,2].map(l=>callado(a,l)||a.L[l][0]<.2?1:0).join("");if(G.mu!==mu){G.mu=mu;sitio()}}
/* el beat se aparta en los ratos en que suena alguna voz: los mismos que en el archivo */
function sitio(){const G=M.g,a=arr();if(G&&G.h&&a)G.h.pon((G.ra||[]).filter(r=>!callado(a,r[2])&&a.L[r[2]][0]>=.2),G.cx.currentTime)}
function calla(){M.S.forEach(s=>{try{s.stop()}catch(e){}});M.S=[];if(M.g&&M.g.ra){M.g.ra=[];sitio()}}
function suelta(){calla();if(M.g){const G=M.g;M.g=null;try{G.v.disconnect();G.e.disconnect();G.k.disconnect();if(bgn&&G.cx===ctx){bgn.disconnect();bgn.connect(vgn);G.b.o.disconnect();if(G.h)G.h.out.disconnect();vgn.disconnect(G.me);vgn.channelCount=2;vgn.channelCountMode="max"}}catch(e){}}if(bgn&&ctx)bgn.gain.setValueAtTime(1,ctx.currentTime)}
/* las voces salen del mismo reloj que el beat: no se pueden separar */
function suena(){calla();const a=arr();if(!a||!ctx||Math.abs(rate-a.r)>.001&&vivos(a).length)return;if(M.g&&M.g.sg!==firma())suelta();const G=monta(),t0=Math.max(ctx.currentTime,last),p=pos+Math.max(0,ctx.currentTime-last)*rate;
 G.ra=[];for(const c of vivos(a).flatMap(c=>trozos(c,a))){const B=M.B.get(clave(toma(c)));if(!B)continue;const u=Math.max(c.a,(p-c.o)/a.r+lat(c)),D=Math.min(c.z,B.b.duration)-u;if(D<.02)continue;
  const at=t0+Math.max(0,(ini(c,a)-p)/a.r),s=ctx.createBufferSource(),g=ctx.createGain(),F=Math.min(.008,D/3),X=efe(c)?vozFx(ctx,efe(c)):null,g1=X?X.out:g;if(X)g.connect(X.in);s.buffer=B.b;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(1,at+F);g.gain.setValueAtTime(1,at+D-F);g.gain.linearRampToValueAtTime(0,at+D);s.connect(g);
  if(B.g){const q=ctx.createGain();let e=1;for(const[t,o]of B.g)if(t<=u)e=o?1:.2;q.gain.setValueAtTime(e,at);for(const[t,o]of B.g)if(t>u&&t<u+D)q.gain.setTargetAtTime(o?1:.2,at+t-u,o?.012:.09);g1.connect(q);q.connect(G.L[c.l].i)}else g1.connect(G.L[c.l].i);
  s.start(at,u,D);M.S.push(s);if(G.h)for(const[r,f]of vozRatos(B.b))if(f>u&&r<u+D)G.ra.push([at+Math.max(0,r-u),at+Math.min(D,f-u),c.l])}
 sitio()}
const re=()=>{if(M.on&&playing&&src&&!TK.rec&&!TK.cd)suena()};
const visto=()=>V.modal==="takes"&&V.tkt==="m"&&!!document.getElementById("mzh");
function entra(){if(M.on)return;M.on=true;M.sid=(song()||{}).id;const a=arr();if(a&&vivos(a).length&&Math.abs(rate-a.r)>.001)setRate(a.r);if(!TK.au)setStud(true,"playback");reloj()}
function sale(){if(!M.on)return;M.on=false;M.solo=null;M.mono=false;cancelAnimationFrame(M.raf);M.raf=0;suelta();if(stud&&!TK.rec&&!TK.cd)setStud(false)}
{const s0=start,p0=stopSrc,r0=setRate;
 start=function(at){if(M.on&&(song()||{}).id!==M.sid)sale();if(M.on&&!stud&&!TK.rec&&!TK.cd){stud=true;audSes("playback")}s0.apply(this,arguments);if(M.on&&!TK.rec&&!TK.cd&&playing){M.toca=0;suena();if(!M.raf)reloj()}};
 stopSrc=function(){calla();p0.apply(this,arguments);if(!M.on&&M.g)suelta();if(M.on&&!visto())setTimeout(()=>{if(M.on&&!visto()&&!playing)sale()},0)};
 setRate=function(r){if(M.on&&arr()&&vivos().length&&Math.abs(r-arr().r)>.001){pUI();return}r0(r)};}
/* al grabar desde la mesa se oyen sus voces, no las sumadas a mano */
{const c0=window.gbCapas,s0=window.gbSuenan;window.gbCapas=async()=>{if(!M.rec)return c0();await carga();return[]};
 window.gbSuenan=(L,at)=>{if(!M.rec)return s0(L,at);const G0=M.on;M.on=true;last=at;suena();M.on=G0}}
{const n0=window.cabNueva;window.cabNueva=(id,b)=>{const R=M.rec;M.rec=null;n0(id,b);if(!R||!id)return;const s=song(),k=(s.takes||[]).find(q=>q.id===id);if(!k||k.off==null)return;const a=antes();if(!a.C.length)a.r=k.rate||1;const c={i:uid(),t:id,l:R.l,o:k.off,a:0,z:k.dur};a.C.push(c);encaja(a,c);M.sel=c.i;M.sc=null;M.v="t";V.tkt="m";guarda()}}

/* ---------- dibujo: solo las ondas y el contador; lo demás son fotos ---------- */
const lienzo=(c,w,h)=>{const d=Math.min(3,window.devicePixelRatio||1),W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;const g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(d,0,0,d,0,0);return g};
const barra=(g,x,y,w,h)=>{const r=Math.min(w,h)/2;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};
/* la voz, grabada dentro de la resina */
function pintaClip(c){const w=c.clientWidth,h=c.clientHeight,o=OND.get(c.dataset.on);if(!w||!h)return;const g=lienzo(c,w,h);if(!o)return;const k=+c.dataset.k,a=+c.dataset.de,z=+c.dataset.ha,R=!c.dataset.h,n=R?h:w,a0=R&&h>30?26:9,m=R?w/2:h/2+4;g.fillStyle=LUZ[k];
 for(let i=a0;i<n-9;i+=4){const u=a+(z-a)*i/n,j=Math.floor(u*20),q=Math.max(1,Math.round((z-a)/n*80));let v=0;for(let e=j;e<j+q;e++)if(o[e]>v)v=o[e];const l=Math.max(1,v*(R?m-12:h/2-22));g.globalAlpha=.42+.5*v;R?barra(g,m-l,i,l*2,2):barra(g,i,m-l,2,l*2)}g.globalAlpha=1}
/* pantalla de la mesa: puntos de luz de 3 en 3. Compás en grande, los cuatro golpes debajo y el nivel de cada voz a la derecha */
const D57=["e11111111110e","40c040404040e","e11010204081f","1f02040201110e","2060a121f0202","1f101e0101110e","608101e11110e","1f010204080808","e11110e11110e","e11110f01020c"].map(h=>h.padStart(14,"0").match(/../g).map(q=>parseInt(q,16)));
const punto=(g,i,j,c,a)=>{g.fillStyle=c;g.globalAlpha=a;g.beginPath();g.arc(i*3+1.5,j*3+1.5,1.12,0,7);g.fill()},AMB="#ffb765",NV=[0,0,0];
const letras=t=>{const G=window.LEDG;if(!G)return null;const L=[...t].map(c=>G[c]);return L.some(q=>!q)?null:{L,w:L.reduce((a,q)=>a+q.w+1,-1)}};
const LR=[0,0];
function cuenta(ya){const c=document.getElementById("mzn");if(!c)return;const w=c.clientWidth-16,h=c.clientHeight-10,B=bi(),t=B?now():0,b=B?Math.floor(t/bar()+1e-6)+1:0,q=B?Math.floor((t/pul()+1e-6)%4):0,N=Math.floor(w/3),F=Math.floor(h/3),K=M.kv,cg=M.carga||!B?Math.max(.04,M.cp):0,nv=NV.slice(0,carriles()).map(v=>Math.round(Math.min(1,v)*F)),lr=LR.map(v=>Math.round(v*40)),s=[b,q,nv,lr,w,cg,K&&K.t+K.f].join();if(w<1||c._s===s&&!ya)return;c._s=s;const g=lienzo(c,w,h),E=new Map(),on=(i,j,k,a)=>{if(i>=0&&i<N&&j>=0&&j<F)E.set(j*N+i,[k,a||1])};
 let L=nv.length,X=N-1-L*5;const V=K&&(letras(K.t)||letras(K.t.split(" ")[0]));
 if(V){/* el mando que se mueve: su valor en grande y su recorrido debajo */let P=V;if(P.w>N-2)P=letras(K.t.split(" ")[0])||P;if(P.w+2>X){L=0;X=N}let i0=1;for(const z of P.L){for(let j=0;j<7;j++)for(let i=0;i<z.w;i++)if(z.f[j]>>(z.w-1-i)&1)on(i0+i,1+j,K.c);i0+=z.w+1}
  const T=X-2,p=Math.round(K.f*(T-1)),d=Math.round(K.d*(T-1));for(let i=0;i<T;i++)on(1+i,F-2,K.c,i>=Math.min(p,d)&&i<=Math.max(p,d)?1:.24)}
 else{const S3=B?String(b).padStart(3," "):"   ";for(let d=0;d<3;d++)if(S3[d]!==" ")for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(D57[+S3[d]][j]>>(4-i)&1)on(1+d*6+i,1+j,AMB);
  if(cg){const T=X-2;for(let i=0;i<T;i++)on(1+i,F-2,AMB,i<cg*T?1:.24)}
  else{for(let k=0;k<4;k++)for(let i=0;i<4;i++)on(1+k*5+i,F-2,AMB,k===q?1:.26);
   /* lo que sale por cada lado: arriba el izquierdo, abajo el derecho */const T=X-24;if(T>=9)for(let n=0;n<2;n++){const l=Math.round(LR[n]*T);for(let i=0;i<T;i++)on(22+i,2+n*3,i>T*.86?"#ff8a6a":"#ffc68a",i<l?1:.2)}}}
 if(L)nv.forEach((v,k)=>{for(let j=0;j<F;j++)for(let i=0;i<4;i++)on(X+k*5+i,F-1-j,LUZ[k],j<v?1:.2)});
 for(let j=0;j<F;j++)for(let i=0;i<N;i++){const e=E.get(j*N+i);punto(g,i,j,e?e[0]:"#ffd9a8",e?e[1]:.07)}g.globalAlpha=1;c.setAttribute("aria-label",cg?x("pr"):x("cu",b)+" · "+(q+1))}
/* el beat, de arriba abajo */
function pintaBeat(){const c=document.getElementById("mzo");if(!c||!buf)return;const h=c.clientHeight,g=lienzo(c,ESP,h),N=Math.floor(h/3),d=buf.getChannelData(0),n=d.length/N,q=Math.max(1,n/80|0);let p=0;const v=[];for(let i=0;i<N;i++){let m=0;for(let j=i*n|0,z=Math.min(d.length,(i+1)*n|0);j<z;j+=q){const u=Math.abs(d[j]);if(u>m)m=u}v.push(m);if(m>p)p=m}
 /* también es pantalla: columna de puntos */
 for(let i=0;i<N;i++){const l=Math.round(v[i]/(p||1)*4);for(let k=-4;k<=4;k++)punto(g,10+k,i,"#ffc68a",Math.abs(k)<=l?.66:.07)}g.globalAlpha=1}
const orbe=k=>`<i class="mzx" data-o="${k}" aria-hidden="true"></i>`;

/* ---------- pantalla ---------- */
const seg=(a,L,c,al)=>`<div class="seg2" role="group" aria-label="${al}">${L.map(([v,l])=>`<button class="${v===c?"on":""}" aria-pressed="${v===c}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
const alto=()=>Math.ceil(Math.max(buf.duration,...vivos().map(c=>fin(c)))/bar()+.01)*Z;
const y=s=>s/bar()*Z,seGrid=s=>Math.round(s/pul())*pul();
const partes=()=>window.cabPartes?cabPartes(curId):[];
/* la canción tiene beat pero aún no está cargado: la mesa sale entera, con todo en su sitio, y se carga sola */
const A0={r:1,L:[[1,0,0],[.62,-.3,0],[.5,.55,0]],C:[]},NOF=new Set(),espera=()=>{const s=song();return !s||bi()||V.modal!=="takes"?"":(s.beats||[]).find(b=>b&&!NOF.has(b)&&S.lib.some(l=>l.id===b))||""};
window.mesaHay=()=>!!(bi()||espera());
window.mesaSeg=()=>mesaHay()?seg("mzv",["t","e","s"].map(v=>[v,x(v)]),M.v,x("v")):"";
/* devuelve el dibujo de la mesa, o nada si toca «Sonido» o no hay beat */
window.mesaHoja=()=>{if(!mesaHay()||M.v==="s")return"";if(bi())estrena();return `<div class="mzh" id="mzh" data-v="${M.v}">${M.v==="t"?tiempo():espacio()}${mandos()}</div>`};
function tiempo(){const a=arr()||A0,n=carriles(),C=vivos(a),B=bi();
 const cab=Array.from({length:n},(_,l)=>`<button class="mzl${a.L[l][2]?" off":""}" data-a="mzm" data-v="${l}" aria-pressed="${!!a.L[l][2]}" aria-label="${x("si",nm(l))}">${orbe(l)}<span>${nm(l)}</span></button>`).join("");
 const mas=!B?"":Array.from({length:n},(_,l)=>{const u=C.filter(c=>c.l===l),f=u.length?Math.max(...u.map(c=>fin(c,a))):0;let t=M.hue&&M.hue.l===l?M.hue.t:Math.ceil(f/bar()-.02)*bar();if(t>=buf.duration-1)return"";const e=u.map(c=>ini(c,a)).filter(q=>q>t+.01),h=Math.min(48,e.length?y(Math.min(...e)-t)-2:48);if(h<26)return"";return `<button class="mzm" style="--l:${l};top:${y(t).toFixed(1)}px;height:${h.toFixed(1)}px" data-a="mzmas" data-v="${l}|${t.toFixed(3)}" aria-label="${x("mas")}: ${nm(l)}, ${x("cu",Math.floor(t/bar()+.01)+1)}">${ic("plus")}</button>`}).join("");
 return `<div class="mzc" style="--n:${n}"><span></span>${cab}</div><div class="mzes">${!B?`<div class="mzs"></div>`:`<div class="mzs" id="mzs" style="--n:${n}"><div class="mzt" id="mzt" style="height:${alto()}px;--z:${Z}px" dir="ltr"><canvas id="mzo" style="height:${y(buf.duration).toFixed(1)}px" aria-hidden="true"></canvas>
 ${Array.from({length:Math.ceil(alto()/Z/4)},(_,i)=>`<i class="mzk" style="top:${i*4*Z}px">${i*4+1}</i>`).join("")}${partes().map(p=>`<b class="mzp" style="top:${y(p.t).toFixed(1)}px" dir="auto">${esc(p.s)}</b>`).join("")}
 ${mas}${C.map(c=>bloque(c,a)).join("")}<div class="mzj" id="mzj" aria-hidden="true"></div></div></div>`}</div>`}
/* las tomas para elegir salen encima de los botones, en su mismo hueco: nada de lo demás se mueve */
const FXI=['<circle cx="12" cy="12" r="7.6"/><path d="M6.7 17.3L17.3 6.7"/>','<path d="M7.6 4.2l2.2 4.3-2 1.7c1 2.6 3.2 4.9 5.9 6l1.8-2 4.3 2.2c-.2 2.3-1.7 3.8-3.8 3.6C9.6 19.3 4.8 14.3 4 8c-.2-2.1 1.3-3.6 3.6-3.8z"/>','<path d="M4 10v4.2l3 .3 9.5 4.3V5.400L7 9.700z"/><path d="M8.3 14.9l1 4.3h2.3l-.7-3.200M19 9.3c1.200 1.500 1.200 4 0 5.500"/>'],fxi=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${FXI[n]}</svg>`;
const efectos=c=>`<div class="mzy"><div class="mzyt"><span><b dir="auto">${esc(toma(c).name)}</b> · ${x("ef")}</span><button class="ib sm" data-a="mzno" aria-label="×">${ic("x")}</button></div><div class="mzyl mzfx" role="radiogroup" aria-label="${x("ef")}">${[0,1,2].map(n=>`<button class="mzg" role="radio" aria-checked="${efe(c)===n}" data-a="mzfx" data-v="${n}"><i></i>${fxi(n)}<span>${n?vxN(n):x("nat")}</span></button>`).join("")}</div></div>`;
const bandeja=()=>M.tray&&M.tray.ef?(eleg()?efectos(eleg()):""):M.tray&&bi()?`<div class="mzy"><div class="mzyt"><span><b>${nm(M.tray.l)}</b> · ${x("cu",Math.floor(M.tray.t/bar()+.01)+1)}</span><button class="ib sm" data-a="mzno" aria-label="×">${ic("x")}</button></div><div class="mzyl"><button class="mzg" data-a="mzrec">${ic("mic")}<span>${x("gr")}</span></button>${((song()||{}).takes||[]).map(k=>`<div class="mzd"><div role="button" tabindex="0" class="mzr" data-k="${M.tray.l}" data-a="mzpon" data-id="${k.id}" aria-label="${x("mas")}: ${esc(k.name)}"><canvas data-on="${k.id}" data-k="${M.tray.l}" data-de="0" data-ha="${k.dur}" data-h="1"></canvas><b dir="auto">${esc(k.name)}</b><small>${fmt(k.dur)}</small></div><button class="ib sm" data-a="mzoye" data-id="${k.id}" aria-label="${x("oy")}: ${esc(k.name)}">${ic(TK.pid===k.id&&TK.au&&!TK.au.paused?"pause":"play")}</button></div>`).join("")}</div></div>`:"";
const bloque=(c,a)=>{const k=toma(c),t=y(ini(c,a)),h=Math.max(18,y(fin(c,a))-t),s=c.i===M.sel;return `<div role="button" tabindex="0" class="mzb${s?" on":""}${a.L[c.l][2]?" off":""}" style="--l:${c.l};--c:${LUZ[c.l]};top:${t.toFixed(1)}px;height:${h.toFixed(1)}px" data-a="mzsel" data-id="${c.i}" data-k="${c.l}" aria-pressed="${s}" aria-label="${esc(k.name)}, ${nm(c.l)}, ${x("cu",Math.max(1,Math.floor(ini(c,a)/bar()+.01)+1))}"><canvas data-on="${c.t}" data-k="${c.l}" data-de="${c.a}" data-ha="${c.z}"></canvas>${h>30?`<b dir="auto">${esc(k.name)}</b>${efe(c)?`<em>${fxi(efe(c))}</em>`:""}`:""}${s&&h>44?'<i class="mzu" data-t="a"></i><i class="mzu z" data-t="z"></i>':""}</div>`};
/* en «Sonido», el mismo reproductor en el mismo sitio: se toca un ajuste y se oye al momento */
window.mesaPie=()=>mesaHay()&&M.v==="s"?`<div class="mzh pie" id="mzh" data-v="s">${fila()}</div>`:"";
window.mesaComp=()=>seg("mzcmp",[[0,x("c0")],[1,x("c1")]],M.cru?1:0,x("cm"));
/* los lados se abren: con poco giro ya se separa de la del centro, y las esferas no se pisan */
const abre=p=>+(Math.sign(p)*Math.abs(p)**.55).toFixed(3),cierra=X=>Math.sign(X)*Math.abs(X)**(1/.55);
const xy=(a,l)=>l===3?[0,1-MIX().bal]:[abre(a.L[l][1]),Math.min(1,a.L[l][0]/1.2)];
function espacio(){const a=arr()||A0,n=carriles();if(M.ch!==3&&M.ch>=n)M.ch=0;const o=l=>{const[X,Y]=xy(a,l),c=cn(a,l),q=l===3?x("be"):nm(l);return `<div class="mzor${callado(a,l)?" off":""}${M.ch===l?" sel":""}" role="slider" tabindex="0" data-l="${l}" aria-label="${q}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Y*100)}" style="--x:${X};--y:${Y};--w:${l===3?c.w/2:c.w};--c:${LUZ[l]||"#ffb35a"}"><i></i><u></u>${orbe(l)}<b>${q}</b></div>`};
 return `<div class="mze" id="mze" dir="ltr"><em>L</em><em>R</em>${[3,...Array(n).keys()].map(o).join("")}</div>`}
/* ---------- los mandos de cada canal ---------- */
const pc1=v=>Math.round(v*100)+" %",db=v=>v<=.011?"-∞ dB":(q=>(q>=.05?"+":"")+(Math.abs(q)<.05?0:q).toFixed(1)+" dB")(20*Math.log10(v)),eqt=v=>(v>0?"+":"")+v.toFixed(1)+" dB";
/* i: dónde se guarda · a, z: recorrido · d: donde descansa · m: marca del arco (desde ahí se enciende) */
const KN=[["k0",0,0,1.2,1],["k1",1,-1,1,0],["k2",3,0,1,0],["k7",7,0,1,.5],["k4",4,-9,9,0],["k5",5,-9,9,0],["k6",6,-9,9,0],["k8",8,0,1,.5]];
const kD=(k,l)=>k===0?(l===3?.5:[1,.62,.5][l]):k===2&&l===3?1:KN[k][4],kR=(k,l)=>l===3&&k===0?[0,1]:l===3&&k===2?[0,2]:[KN[k][2],KN[k][3]],kM=(k,l)=>k===1||k>3&&k<7?0:k===2&&l===3?1:kR(k,l)[0];
const kNo=(k,l)=>l===3&&(k===1||k===3||k===7);
const kV=(k,l)=>{const a=arr()||A0,c=cn(a,l),m=gMIX();return k===0?(l===3?1-m.bal:c.v):k===1?c.p:k===2?c.w:k===3?(m.rv?c.s:0):k===7?(m.ec?c.e:0):[c.g,c.c,c.a][k-4]};
const kT=(k,l,v)=>{if(k===0){if(l!==3)return db(v);const q=1-v;return db((q>.5?(1-q)*2:1)/(q<.5?Math.max(.001,q*2):1+(q-.5)*2))}return k===1?(Math.abs(v)<.005?"C":(v<0?"L ":"R ")+Math.round(Math.abs(v)*100)):k>3&&k<7?eqt(v):pc1(v)};
const mando=k=>`<div class="mzk1" role="slider" tabindex="0" data-n="${k}" aria-label="${x(KN[k][0])}"><span class="mzkb"><svg viewBox="0 0 100 100" aria-hidden="true"><path pathLength="270" d="M19.24 80.76A43.5 43.5 0 1 1 80.76 80.76"/><path pathLength="270" d="M19.24 80.76A43.5 43.5 0 1 1 80.76 80.76"/></svg></span><b>${x(KN[k][0])}</b></div>`;
const tecla=(a,k,i,v)=>`<button class="mztk" data-a="${a}"${v?` data-v="${v}"`:""}>${i?ic(i):"<i></i>"}<span>${x(k)}</span></button>`;
const tira=()=>`<div class="mzch${M.b2?" b2":""}" id="mzch"><div class="mztl"><button class="mztk mzcn" data-a="mzch"><i class="mzx" id="mzcx"></i><span id="mzcn"></span></button>${tecla("mzmu","mu")}${tecla("mzso","so")}${tecla("mzmo","mo")}${tecla("mzcol","cl","mzcol")}</div><div class="mzks">${KN.map((_,k)=>mando(k)).join("")}<button class="mztk mzbk" data-a="mzbk" aria-label="${x("ms")}">${ic("next")}</button></div></div>`;
/* todo se actualiza en su sitio, sin volver a montar la hoja */
function pinK(e){const k=+e.dataset.n,l=M.ch,no=kNo(k,l),[z0,z1]=kR(k,l),v=no?kD(k,l)||0:kV(k,l),f=(v-z0)/(z1-z0),m=(kM(k,l)-z0)/(z1-z0),i=Math.round(f*47),b=e.firstChild,A=Math.min(f,m)*270,Z=Math.max(f,m)*270;b.style.backgroundPosition=`${(i%8)/7*100}% ${(i>>3)/5*100}%`;const d=no||Z-A<1;for(const q of b.querySelectorAll("path")){q.style.opacity=d?0:"";q.style.strokeDasharray=`${(Z-A).toFixed(1)} 300`;q.style.strokeDashoffset=(-A).toFixed(1)}
 e.classList.toggle("no",no);e.setAttribute("aria-disabled",no);e.tabIndex=no?-1:0;e.setAttribute("aria-valuemin",z0);e.setAttribute("aria-valuemax",z1);e.setAttribute("aria-valuenow",+v.toFixed(2));e.setAttribute("aria-valuetext",no?"–":kT(k,l,v))}
function pinE(){const a=arr()||A0,h=document.getElementById("mzch");if(!h)return;h.style.setProperty("--c",LUZ[M.ch]||"#ffb35a");document.getElementById("mzcn").textContent=M.ch===3?x("be"):nm(M.ch);document.getElementById("mzcx").dataset.o=M.ch;h.querySelector(".mzcn").setAttribute("aria-label",(M.ch===3?x("be"):nm(M.ch))+". "+x("cs"));
 for(const[q,v]of[["mzmu",cn(a,M.ch).m],["mzso",M.solo===M.ch],["mzmo",M.mono]]){const b=h.querySelector(`[data-a="${q}"]`);b.classList.toggle("on",!!v);b.setAttribute("aria-pressed",!!v)}
 h.querySelectorAll(".mzk1").forEach(pinK);document.querySelectorAll(".mzor").forEach(o=>{const l=+o.dataset.l,[X,Y]=xy(a,l),c=cn(a,l);o.style.setProperty("--x",X);o.style.setProperty("--y",Y);o.style.setProperty("--w",l===3?c.w/2:c.w);o.setAttribute("aria-valuenow",Math.round(Y*100));o.classList.toggle("off",callado(a,l));o.classList.toggle("sel",l===M.ch)})}
const dice=(k,l,v)=>{const[z0,z1]=kR(k,l);clearTimeout(M.tk);M.kv={t:kT(k,l,v),f:(v-z0)/(z1-z0),d:(kM(k,l)-z0)/(z1-z0),c:LUZ[l]||AMB};cuenta(1)},callaV=()=>{clearTimeout(M.tk);M.tk=setTimeout(()=>{M.kv=null;cuenta(1)},900)};
function ponK(k,l,v){const a=arr(true),[z0,z1]=kR(k,l),m=gMIX();v=Math.max(z0,Math.min(z1,v));if(k===0&&l===3)m.bal=+(1-v).toFixed(3);else if(k===3||k===7){/* girar la sala o el eco los enciende solo para este canal */const G=k===3?"rv":"ec",i=KN[k][1];if(!m[G]&&v>.01){for(let q=0;q<3;q++)pc(a,q,i,0);m[G]=1;pc(a,l,i,+v.toFixed(2));window.tkCambia()}else if(m[G])pc(a,l,i,+v.toFixed(2))}else pc(a,l,KN[k][1],k>3?Math.round(v*2)/2:+v.toFixed(3));niveles();dice(k,l,kV(k,l));pinE()}
function giraK(e){const o=e.target.closest(".mzk1");if(!o||e.button||!bi())return;e.preventDefault();const k=+o.dataset.n,l=M.ch;if(kNo(k,l))return;const[z0,z1]=kR(k,l),R=z1-z0,D=kD(k,l),v0=kV(k,l),id=e.pointerId,J=foto(),im=[D,kM(k,l)];let y=e.clientY,X=e.clientX,ac=v0,mv=false,ult=v0;try{o.setPointerCapture(id)}catch(q){}o.classList.add("mv");o.focus({preventScroll:true});dice(k,l,v0);
 const mo=q=>{if(q.pointerId!==id)return;const d=(y-q.clientY)+(q.clientX-X);y=q.clientY;X=q.clientX;if(!mv&&Math.abs(d)<1)return;mv=true;ac=Math.max(z0,Math.min(z1,ac+d/170*R));/* imán suave donde descansa */let v=ac;for(const p of im)if(Math.abs(v-p)<R*.022)v=p;if(v===ult)return;if(im.includes(v)||v===z0||v===z1)hap("paso");ult=v;ponK(k,l,v)},
 up=q=>{if(q.pointerId!==id)return;["pointermove","pointerup","pointercancel"].forEach(n=>o.removeEventListener(n,n==="pointermove"?mo:up));o.classList.remove("mv");callaV();const t=performance.now();if(!mv){/* dos toques: vuelve a su sitio */if(M.dt&&M.dt[0]===o&&t-M.dt[1]<340){M.dt=null;apila(J);hap("paso");ponK(k,l,D);callaV();save();guarda();exp()}else M.dt=[o,t];return}apila(J);save();guarda();exp()};
 o.addEventListener("pointermove",mo);o.addEventListener("pointerup",up);o.addEventListener("pointercancel",up)}
function teclaK(e){const o=e.target.closest(".mzk1"),d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5}[e.key];if(!o||!bi()||!d&&e.key!=="Home")return;const k=+o.dataset.n,l=M.ch;if(kNo(k,l))return;e.preventDefault();const[z0,z1]=kR(k,l);apila(foto());ponK(k,l,d?kV(k,l)+d*(k>3&&k<7?.5:(z1-z0)/40):kD(k,l));callaV();save();guarda();exp()}
function mandos(){const a=arr()||A0,c=M.v==="t"&&a.C.find(q=>q.i===M.sel),s=song(),ts=((s||{}).takes||[]);
 return `<div class="mzf">${M.v==="t"?`${bandeja()}<p class="hn">${x(c?"ar":ts.length?"to":"no")}</p><div class="mza">${[["mzrep","plus","re"],["mzcor","scissors","co"],["mzef","","ef"],["mzqui","trash","qu"]].map(([k,i,n])=>`<button class="pill" data-a="${k}"${c?"":" disabled"} aria-label="${x(n)}">${i?ic(i):fxi(c&&efe(c)||2)}<span>${x(n)}</span></button>`).join("")}</div>`:tira()}${fila()}</div>`}
function fila(){const a=arr()||A0,E=M.ex.ph;return `<div class="mzw"><button class="ib" data-a="mzund" aria-label="${x("de")}"${M.U.length?"":" disabled"}>${ic("undo")}</button><canvas id="mzn" class="mzn" role="img"></canvas><button class="pill mzq2" data-a="mzexp" id="mzx2"${vivos(a).length&&E!=="mix"?"":" disabled"}>${ic(E==="ok"?"share":"wave")}<span>${x(E==="ok"?"el":E==="mix"?"em":"ex")}</span></button><span class="vh" id="mzst" role="status">${M.carga?x("pr"):""}</span></div>`}
const estado=()=>{const e=document.getElementById("mzst");if(e)e.textContent=M.carga?x("pr"):"";if(!M.carga)M.cp=0;cuenta(1)};
/* después de pintar la hoja */
/* solo se desplaza si lo elegido no se ve entero */
const asoma=s=>{const c=eleg(),q=M.ver;M.ver=0;if(!q)return;const t=M.tray&&!M.tray.ef?y(M.tray.t):c?y(ini(c)):null,h=s.clientHeight;if(t==null||t>=s.scrollTop+8&&t+48<=s.scrollTop+h)return;M.toca=performance.now();const z=Math.max(0,t-Math.max(16,(h-60)/3));matchMedia("(prefers-reduced-motion:reduce)").matches?s.scrollTop=z:s.scrollTo({top:z,behavior:"smooth"})};
window.mesaViva=m=>{if(!visto()){if(M.on&&!playing)sale();return}
 {const b=espera();if(b){cuenta(1);if(M.e!==b){M.e=b;Promise.resolve(loadTrack(b,true,false)).catch(()=>{}).then(()=>{M.e="";if(!bi())NOF.add(b);if(visto()&&!TK.rec&&!TK.cd)modal()})}return}}entra();const s=document.getElementById("mzs");m.querySelectorAll("canvas[data-on]").forEach(pintaClip);pintaBeat();cuenta(1);
 if(s){if(M.sc!=null){s.scrollTop=M.sc;asoma(s)}else{const C=vivos(),e=eleg(),t=e?ini(e):C.length?Math.min(...C.map(c=>ini(c))):now();s.scrollTop=Math.max(0,y(t)-(e?90:40))}s.addEventListener("scroll",()=>{M.sc=s.scrollTop},{passive:true});["pointerdown","wheel"].forEach(e=>s.addEventListener(e,()=>{M.toca=performance.now()},{passive:true}))}
 const e=document.getElementById("mze");if(e)e.addEventListener("pointerdown",mueveOrbe);if(e){e.addEventListener("keydown",teclaOrbe);const h=document.getElementById("mzch");h.addEventListener("pointerdown",giraK);h.addEventListener("keydown",teclaK);pinE()}const t=document.getElementById("mzt");if(t){t.addEventListener("pointerdown",mueveBloque);t.addEventListener("click",hueco)}
 m.querySelectorAll('.mzh [role="button"]').forEach(b=>b.addEventListener("keydown",e=>{if(e.target===b&&e.key==="Enter"||e.target===b&&e.key===" "){e.preventDefault();b.click()}}));
 posa();ondas();carga().then(ok=>{re()})};
const posa=()=>{const j=document.getElementById("mzj");if(j)j.style.transform=`translateY(${y(now()).toFixed(1)}px)`};
const BY=new Uint8Array(256),BL=new Uint8Array(512);
function reloj(){cancelAnimationFrame(M.raf);let n=0;const f=()=>{if(!M.on){M.raf=0;return}M.raf=requestAnimationFrame(f);if(!visto()){if(!playing)sale();else if(M.solo!=null||M.mono){M.solo=null;M.mono=false;niveles()}return}const t=now();
  if(playing&&src&&t<M.ult-.5&&performance.now()-(M.sal||0)>400){M.sal=performance.now();suena()}M.ult=t;
  if(!playing&&M.ty===t&&NV[0]+NV[1]+NV[2]+LR[0]+LR[1]<.04)return;if(!playing&&M.ty===t){NV.forEach((v,k)=>NV[k]=v*.86);LR.forEach((v,k)=>LR[k]=v*.86)}M.ty=t;posa();cuenta();const s=document.getElementById("mzs");if(s&&playing&&performance.now()-M.toca>2600&&!M.dr){const o=y(t)-s.clientHeight*.36;if(Math.abs(o-s.scrollTop)>1)s.scrollTop+=(o-s.scrollTop)*.12}
  if(++n%3===0&&M.g){for(let k=0;k<3;k++){let v=0;M.g.L[k].an.getByteTimeDomainData(BY);for(let q=0;q<256;q+=4){const u=Math.abs(BY[q]-128)/128;if(u>v)v=u}NV[k]=Math.max(playing&&v>.004?Math.max(0,1+20*Math.log10(v)/36):0,NV[k]*.84)}
   M.g.md.forEach((an,k)=>{let v=0;an.getByteTimeDomainData(BL);for(let q=0;q<512;q+=3){const u=Math.abs(BL[q]-128)/128;if(u>v)v=u}LR[k]=Math.max(playing&&v>.004?Math.max(0,1+20*Math.log10(v)/42):0,LR[k]*.86)});
   document.querySelectorAll(".mzor").forEach(e=>{const k=+e.dataset.l,v=k===3?Math.max(playing?bandaBeat(t):0,(e._v||0)*.82):NV[k];e._v=v;e.firstChild.style.opacity=(.12+Math.min(.75,v*1.1)).toFixed(2)})}};f()}
const bandaBeat=t=>{const d=buf.getChannelData(0),i=t*buf.sampleRate|0;let m=0;for(let j=0;j<900;j+=9){const u=Math.abs(d[i+j]||0);if(u>m)m=u}return m*.6};
const repinta=()=>{if(V.modal==="takes")modal()};

/* ---------- gestos ---------- */
function hueco(e){if(e.target.closest("[data-a]")||M.dr)return;const t=document.getElementById("mzt"),r=t.getBoundingClientRect(),w=(r.width-ESP)/carriles(),l=Math.floor((e.clientX-r.left-ESP)/w),s=(e.clientY-r.top)/Z*bar();if(l<0){if(s<buf.duration)seekTo(Math.max(0,s));posa();return}if(l>=carriles())return;M.sel="";M.hue={l,t:Math.min(Math.floor(s/bar())*bar(),Math.max(0,buf.duration-2))};M.tray={...M.hue};M.ver=1;hap("paso");repinta()}
/* un bloque elegido se arrastra a golpes de tempo: así conserva la intención con la que se cantó */
function mueveBloque(e){const b=e.target.closest(".mzb.on");if(!b||e.button)return;const a=arr(),c=a.C.find(q=>q.i===M.sel);if(!c)return;e.preventDefault();const T=e.target.dataset.t,r=document.getElementById("mzt").getBoundingClientRect(),w=(r.width-ESP)/carriles(),o0=c.o,a0=c.a,z0=c.z,l0=c.l,D=toma(c).dur,s=document.getElementById("mzs"),y0=e.clientY+s.scrollTop,x0=e.clientX,id=e.pointerId,J=foto();let mv=false,ey=e.clientY,ex=e.clientX,au=0;
 try{b.setPointerCapture(id)}catch(q){}
 const pon=()=>{const d=(ey+s.scrollTop-y0)/Z*bar();if(!mv&&Math.hypot(ey+s.scrollTop-y0,ex-x0)<5)return;if(!mv){mv=true;M.dr=true;b.classList.add("mv")}const g=seGrid(d);if(T==="a")c.a=Math.min(c.z-.25,Math.max(0,a0+g/a.r));else if(T==="z")c.z=Math.max(c.a+.25,Math.min(D,z0+g/a.r));else{const n=Math.max(0,Math.min(carriles()-1,Math.floor((ex-r.left-ESP)/w)));if(n!==c.l){hap("paso");c.l=n;b.style.setProperty("--l",n);b.style.setProperty("--c",LUZ[n]);b.dataset.k=n;b.querySelector("canvas").dataset.k=n;pintaClip(b.querySelector("canvas"))}let o=o0+g;const lo=-(ini({...c,o:0},a));o=Math.max(lo-.001,Math.min(o,buf.duration-1+lo));if(o!==c.o)c.o=o}
  const t=y(ini(c,a)),h=Math.max(18,y(fin(c,a))-t);if(b._t!==t||b._h!==h){if(b._t!=null)hap("paso");b._t=t;b._h=h;b.style.top=t+"px";b.style.height=h+"px";if(T){const k=b.querySelector("canvas");k.dataset.de=c.a;k.dataset.ha=c.z;pintaClip(k)}}};
 const bor=()=>{const q=s.getBoundingClientRect(),v=ey>q.bottom-40?6:ey<q.top+40?-6:0;if(v){s.scrollTop+=v;pon()}au=requestAnimationFrame(bor)};au=requestAnimationFrame(bor);
 const mo=q=>{if(q.pointerId!==id)return;ey=q.clientY;ex=q.clientX;pon()},up=q=>{if(q.pointerId!==id)return;cancelAnimationFrame(au);["pointermove","pointerup","pointercancel"].forEach(k=>b.removeEventListener(k,k==="pointermove"?mo:up));if(!mv)return;b.classList.remove("mv");if(q.type==="pointercancel"){c.o=o0;c.a=a0;c.z=z0;c.l=l0}else if(c.o!==o0||c.a!==a0||c.z!==z0||c.l!==l0){apila(J);encaja(a,c);guarda()}M.hue=null;setTimeout(()=>{M.dr=false},50);repinta();re()};
 b.addEventListener("pointermove",mo);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up)}
function ponOrbe(o,X,Y,fin){const l=+o.dataset.l,a=arr(true);Y=Math.max(0,Math.min(1,Y));if(l===3)gMIX().bal=+(1-Y).toFixed(3);else{X=Math.max(-1,Math.min(1,X));if(Math.abs(X)<.09)X=0;a.L[l][0]=+(Y*1.2).toFixed(3);a.L[l][1]=+cierra(X).toFixed(2);if(Math.abs(X)<1&&(X===0)!==(o._c===true)){o._c=X===0;if(o._c)hap("paso")}}niveles();pinE();dice(0,l,kV(0,l));if(fin){callaV();save();guarda()}}
function mueveOrbe(e){const o=e.target.closest(".mzor");if(!o||e.button||!bi())return;e.preventDefault();const r=e.currentTarget.getBoundingClientRect(),q=o.getBoundingClientRect(),id=e.pointerId,s=getComputedStyle(o),Y0=parseFloat(s.getPropertyValue("--t")),w=r.width-88,h=r.height-parseFloat(s.getPropertyValue("--v")),dx=e.clientX-(q.left+q.width/2),dy=e.clientY-(q.top+parseFloat(s.getPropertyValue("--q"))/2),J=foto();let mv=false;o._c=!(+o.style.getPropertyValue("--x"));M.ch=+o.dataset.l;pinE();try{o.setPointerCapture(id)}catch(z){}o.classList.add("mv");
 const p=(z,f)=>{mv=true;ponOrbe(o,((z.clientX-dx-r.left-44)/w-.5)*2,(z.clientY-dy-r.top-Y0)/h,f)},mo=z=>{if(z.pointerId===id)p(z)},up=z=>{if(z.pointerId!==id)return;["pointermove","pointerup","pointercancel"].forEach(k=>o.removeEventListener(k,k==="pointermove"?mo:up));o.classList.remove("mv");callaV();if(mv){apila(J);save();guarda();exp()}};
 o.addEventListener("pointermove",mo);o.addEventListener("pointerup",up);o.addEventListener("pointercancel",up)}
function teclaOrbe(e){const o=e.target.closest(".mzor"),d={ArrowUp:[0,-.05],ArrowDown:[0,.05],ArrowLeft:[-.1,0],ArrowRight:[.1,0]}[e.key];if(!o||!d||!bi())return;e.preventDefault();M.ch=+o.dataset.l;apila(foto());ponOrbe(o,(+o.style.getPropertyValue("--x")||0)+d[0],(+o.style.getPropertyValue("--y")||0)+d[1],true)}
const exp=()=>{const b=document.getElementById("mzx2");if(!b)return;const E=M.ex.ph;b.disabled=E==="mix"||!vivos().length;b.innerHTML=ic(E==="ok"?"share":"wave")+`<span>${x(E==="ok"?"el":E==="mix"?"em":"ex")}</span>`};
const eleg=()=>{const a=arr();return a&&a.C.find(c=>c.i===M.sel)};
const cambia=f=>{const a=antes();if(f(a)===false){M.U.pop();return}guarda();repinta()};
const callaToma=()=>{if(TK.au)stopTake()};
Object.assign(A,{
 mzcmp:(id,v)=>{if(!!+v===!!M.cru)return;M.cru=!!+v;M.cmp=1;M.fx=ajustes();modal();if(M.on&&playing){niveles();carga().then(re)}},
 mzch:()=>{const L=[...Array(carriles()).keys(),3];M.ch=L[(L.indexOf(M.ch)+1)%L.length];hap("paso");pinE()},
 mzbk:()=>{document.getElementById("mzch").classList.toggle("b2",M.b2=!M.b2);hap("paso")},
 mzmu:()=>{if(!bi())return;const a=antes();pc(a,M.ch,2,cn(a,M.ch).m?0:1);niveles();guarda();exp();pinE()},
 mzso:()=>{M.solo=M.solo===M.ch?null:M.ch;niveles();pinE()},
 mzmo:()=>{M.mono=!M.mono;niveles();pinE()},
 /* un buen punto de partida: la voz delante y en el centro, los dobles a un lado y los coros abiertos al otro. El tono y los silencios no se tocan */
 mzcol:()=>{if(!bi())return;const a=antes();[[1,0,0],[.62,-.55,.35],[.5,.6,.6]].forEach(([v,p,w],l)=>{pc(a,l,0,v);pc(a,l,1,p);pc(a,l,3,w);pc(a,l,7,.5);pc(a,l,8,.5)});if(a.L[3])pc(a,3,3,1);gMIX().bal=.5;const e=document.getElementById("mze");if(e){e.classList.add("va");setTimeout(()=>e.classList.remove("va"),420)}hap("paso");niveles();save();guarda();exp();pinE()},
 mzv:(id,v)=>{M.cru=false;M.v=v;M.tray=null;M.kv=null;if(v!=="e"){M.solo=null;M.mono=false;niveles()}callaToma();modal()},
 mzsel:id=>{if(M.dr)return;M.sel=M.sel===id?"":id;M.tray=null;M.hue=null;hap("paso");modal()},
 mzm:(id,v)=>{if(!bi())return;const a=antes();pc(a,+v,2,cn(a,+v).m?0:1);niveles();guarda();modal()},
 mzmas:(id,v)=>{const[l,t]=v.split("|");M.tray={l:+l,t:+t};M.hue={l:+l,t:+t};M.sel="";M.ver=1;modal()},
 mzno:()=>{M.tray=null;M.hue=null;callaToma();modal()},
 mzpon:id=>{const T=M.tray,k=(song().takes||[]).find(q=>q.id===id);if(!T||!k)return;callaToma();cambia(a=>{if(!a.C.length)a.r=k.off!=null?k.rate||1:rate;
   /* una toma cantada con el beat guarda su relación con el compás; las demás entran justo en él */
   const c={i:uid(),t:id,l:T.l,o:0,a:0,z:k.dur};c.o=k.off!=null?k.off+Math.round((T.t-ini({...c,o:k.off},a))/bar())*bar():T.t+lat(c)*a.r;if(ini(c,a)<0)c.a=Math.min(c.z-.25,lat(c)-c.o/a.r);if(k.off!=null&&!a.C.some(q=>q.t===id)&&!a.C.some(q=>q.l===T.l))c.o=k.off;a.C.push(c);encaja(a,c);M.sel=c.i;M.tray=null;M.hue=null;M.ver=1});const a=arr();if(Math.abs(rate-a.r)>.001)setRate(a.r)},
 mzrep:()=>{const c=eleg();if(!c)return;cambia(a=>{const n=Math.max(1,Math.ceil((fin(c,a)-ini(c,a))/bar()-.12))*bar(),d={...c,i:uid(),o:c.o+n};if(ini(d,a)>buf.duration-1)return false;a.C.push(d);encaja(a,d);M.sel=d.i;M.ver=1})},
 mzcor:()=>{const c=eleg();if(!c)return;cambia(a=>{const p=now(),i=ini(c,a),f=fin(c,a),t=p>i+.25&&p<f-.25?p:Math.min(f-.25,Math.max(i+.25,Math.round((i+f)/2/bar())*bar()));if(f-i<.6)return false;const u=(t-c.o)/a.r+lat(c),d={...c,i:uid(),a:u};c.z=u;a.C.push(d);M.sel=d.i})},
 /* teléfono o megáfono en la frase elegida; la bandeja se queda abierta para comparar */
 mzef:()=>{if(!eleg())return;M.tray={ef:1};hap("paso");modal()},
 mzfx:(id,v)=>{const c=eleg();if(!c||efe(c)===+v&&c.x!=null)return;hap("paso");cambia(()=>{if(+v===(gMIX().vx|0))delete c.x;else c.x=+v})},
 mzqui:()=>{cambia(a=>{a.C=a.C.filter(c=>c.i!==M.sel);M.sel=""})},
 mzund:()=>{const u=M.U.pop();if(!u)return;{const[a,b]=JSON.parse(u);song().mesa[curId]=a;if(gMIX().bal!==b){gMIX().bal=b;save()}}M.sel="";niveles();guarda();modal()},
 mzoye:id=>{const on=TK.pid===id&&TK.au&&!TK.au.paused;if(playing)pause();takePlay(id,false).then(()=>{if(TK.au)["play","pause","ended"].forEach(e=>TK.au.addEventListener(e,()=>{const b=document.querySelector(`[data-a="mzoye"][data-id="${id}"]`);if(b)b.innerHTML=ic(TK.au&&TK.pid===id&&!TK.au.paused?"pause":"play")}))})},
 mzrec:()=>{const T=M.tray;callaToma();if(playing)pause();M.tray=null;M.hue=null;sale();M.rec={l:T.l};TK.wb=1;seekTo(Math.max(0,T.t));V.tkt="g";CAB.sel=null;modal()},
 mzexp:async()=>{if(M.cru){M.cru=false;modal()}const E=M.ex;if(E.ph==="ok"){await saveFile(safeN(song().title||"Lyricist")+" - "+safeN(x("v"))+".mp3",E.b);return}if(E.ph)return;const a=arr(),R={ph:"mix",b:null},ok=()=>M.ex===R;M.ex=R;exp();
  try{if(!await carga()){M.ex={ph:"",b:null};exp();return}const L=vivos(a).filter(c=>!a.L[c.l][2]&&M.B.has(clave(toma(c)))).flatMap(c=>trozos(c,a)).map(c=>({k:toma(c),b:M.B.get(clave(toma(c))).b,o:c.o,a:c.a,z:Math.min(c.z,M.B.get(clave(toma(c))).b.duration),v:a.L[c.l][0],n:c.l,x:efe(c),d:cn(a,c.l)}));if(!L.length)throw 0;
   const m=await tkMix({rate:a.r,loop:false},ok,{beat:curId,part:"all",arr:L,bd:cn(a,3)});if(!m||!ok())return;__AT.cancel=false;R.b=await mqMp3(m);if(!ok())return;R.ph="ok";exp()}catch(e){if(ok()){M.ex={ph:"",b:null};exp();msgErr(t("maqNo"))}}}
});
/* grabar normal, sin venir de la mesa */
{const k0=A.tktab;A.tktab=(id,v)=>{if(v!=="g"||!M.rec)M.rec=null;M.cru=false;k0(id,v);if(v!=="m"&&M.on)sale()};const t0=A.takes;A.takes=()=>{if(!M.im)M.im=["mesamando","mesafader","mesasuelo"].map(n=>{const i=new Image();i.src=`tex-${n}-v1.webp`;return i});M.cru=false;M.cmp=0;M.rec=null;M.sel="";M.tray=null;M.hue=null;M.sc=null;M.kv=null;M.solo=null;M.mono=false;M.ch=0;M.U=[];M.ex={ph:"",b:null};t0()}}
/* filtro, ambiente o limpieza desde «Sonido»: la mesa lo recoge en vivo */
{const c0=window.tkCambia;let u="";window.tkCambia=()=>{if(M.cru&&ajustes()!==M.fx){M.cru=false;modal()}M.ex={ph:"",b:null};exp();c0();if(!M.on)return;niveles();const f=firma()+MIX().cu+vivos().map(c=>clave(toma(c)));if(f===u&&M.S.length)return;u=f;clearTimeout(M.tc);M.tc=setTimeout(()=>carga().then(re),180)}}
})();
