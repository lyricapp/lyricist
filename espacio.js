"use strict";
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
