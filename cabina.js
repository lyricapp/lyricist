"use strict";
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
 gv:["Voz","Voice","人声","الصوت","Suara","Voix","Voce"],gvD:["Filtro y cadena de la voz, en su orden","Filter and voice chain, in order","滤波与人声链，按顺序排列","الفلتر وسلسلة الصوت بترتيبها","Filter dan rantai suara, sesuai urutan","Filtre et chaîne de la voix, dans l’ordre","Filtro e catena della voce, in ordine"],ge:["Espacio","Space","空间","الفضاء","Ruang","Espace","Spazio"],geD:["Sala y eco se apartan al cantar y vuelven en las pausas","Room and echo step back while you sing and return in the pauses","演唱时空间与回声后退，停顿时回来","القاعة والصدى يتراجعان أثناء الغناء ويعودان في الوقفات","Ruang dan gema mundur saat bernyanyi dan kembali saat jeda","Salle et écho s’effacent quand tu chantes et reviennent dans les pauses","Sala ed eco si fanno da parte mentre canti e tornano nelle pause"],gs:["Estilo y versiones","Style and versions","风格与版本","الأسلوب والإصدارات","Gaya dan versi","Style et versions","Stile e versioni"],gsD:["Estilos, comparativa y clip","Styles, comparison and clip","风格、对比与片段","الأساليب والمقارنة والمقطع","Gaya, perbandingan, dan klip","Styles, comparaison et clip","Stili, confronto e clip"],
 pr:["Haz una toma y aquí le das el sonido que quieras.","Record a take, then shape its sound here.","先录一条，再在这里调整声音。","سجّل أولًا ثم شكّل الصوت هنا.","Rekam dulu, lalu atur suaranya di sini.","Fais une prise, puis façonne le son ici.","Fai una take e qui le dai il suono che vuoi."]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const GRP=(()=>{try{return JSON.parse(localStorage.getItem("lyricist-sonido")||"{}")||{}}catch(e){return{}}})();
const grp=(k,t,d,body)=>body?`<details class="mzgrp" data-grp="${k}"${GRP[k]===false?"":" open"}><summary><span class="sm1"><b>${x(t)}</b><span class="mut">${x(d)}</span></span>${ic("next","acv")}</summary><div class="mzgrpb">${body}</div></details>`:"";
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.dataset&&d.dataset.grp){GRP[d.dataset.grp]=d.open;try{localStorage.setItem("lyricist-sonido",JSON.stringify(GRP))}catch(q){}}},true);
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
  h=de?mesaSeg()+(mz||`<div class="mzgr" id="mzgr">${grp("voz","gv","gvD",`<section class="mixc">${fi}${vo}</section>`)}${grp("espacio","ge","geD",`<section class="mixc">${rvFilas()}${ba}</section>`)}${grp("estilo","gs","gsD",`<section>${mesaComp()}</section>${mesaVer()}<section><h4>${x("es")}</h4>${es}${window.mesaEst?mesaEst():""}</section>${cl}`)}</div>${mesaPie()}`)
  :(k?oyeFila(k,x("oi"),k.off!=null?beatOk(s):true):`<p class="mut">${x("pr")}</p>`)+cl+`<div class="zke"><b>${x("es")}</b>${es}</div>
  <div class="mzgr" id="mzgr">${grp("voz","gv","gvD",`<section class="mixc">${fi}${vo}</section>`)}${grp("espacio","ge","geD",`<section class="mixc">${rvFilas()}${ba}</section>`)}</div>`}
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
