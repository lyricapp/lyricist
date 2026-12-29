/* La letra, a salvo. Dos cosas:
   1) mezcla(): junta línea a línea lo que varias personas han escrito a la vez sobre la misma canción. Nunca tira lo que alguien
      ha escrito: si las dos cambiaron la misma línea, se quedan las dos versiones, una debajo de otra.
   2) historial: copias automáticas de cada texto en este dispositivo (hasta 90 días), para recuperar lo borrado. Las tres que
      viajan con la cuenta siguen en sheet.ver. No añade nada a lo que se sincroniza. */
(function(){
"use strict";
/* ---------- comparar por líneas ---------- */
function trozos(a,b){let i=0,x=a.length,y=b.length;while(i<x&&i<y&&a[i]===b[i])i++;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}
 const n=x-i,m=y-i,out=[];if(!n&&!m)return out;if(!n||!m||n*m>4e6)return[{a0:i,a1:x,b0:i,b1:y}];
 const W=m+1,T=new Uint32Array((n+1)*W);
 for(let p=n-1;p>=0;p--)for(let q=m-1;q>=0;q--)T[p*W+q]=a[i+p]===b[i+q]?T[(p+1)*W+q+1]+1:Math.max(T[(p+1)*W+q],T[p*W+q+1]);
 let p=0,q=0,h=null;const cierra=()=>{if(h){out.push({a0:h[0],a1:i+p,b0:h[1],b1:i+q});h=null}};
 while(p<n||q<m){if(p<n&&q<m&&a[i+p]===b[i+q]){cierra();p++;q++;continue}if(!h)h=[i+p,i+q];if(q>=m||(p<n&&T[(p+1)*W+q]>=T[p*W+q+1]))p++;else q++}
 cierra();return out}
const igual=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
/* las dos listas juntas, con lo común una sola vez */
function union(a,b){const out=[];let p=0;for(const h of trozos(a,b)){out.push(...a.slice(p,h.a0),...a.slice(h.a0,h.a1),...b.slice(h.b0,h.b1));p=h.a1}return out.concat(a.slice(p))}
/* base: lo último que tenían en común. Devuelve el texto junto y si hubo que dejar dos versiones de lo mismo */
/* cede: ante la misma línea manda la otra persona (al deshacer: solo retrocede lo propio) */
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
/* los pasos de «deshacer» cuando llega algo de la otra persona: cada uno incorpora lo suyo, así deshacer solo quita lo propio */
function pasos(U,F,de,a,mueve){const u=[],f=[];U.forEach((t,i)=>{const x=mezcla(de,t,a,1).texto;if(x===a||x===u[u.length-1])return;u.push(x);f.push(mueve(F[i],t,x))});return[u,f]}
/* dónde queda el cursor cuando el texto cambia alrededor */
function lugar(de,a,c){const A=de.split("\n"),B=a.split("\n");let l=0,r=c;while(l<A.length-1&&r>A[l].length){r-=A[l].length+1;l++}
 let d=0,n=null;for(const h of trozos(A,B)){if(h.a1<=l)d=h.b1-h.a1;else if(h.a0<=l){const k=B.slice(h.b0,h.b1).indexOf(A[l]);n=k>=0?h.b0+k:Math.min(h.b0+(l-h.a0),Math.max(h.b0,h.b1-1));break}else break}
 if(n===null)n=l+d;n=Math.max(0,Math.min(n,B.length-1));let o=0;for(let i=0;i<n;i++)o+=B[i].length+1;return Math.min(a.length,o+Math.min(r,B[n].length))}
/* quién ha escrito cada línea: una letra por línea (cada persona del grupo tiene la suya; o = quien creó la canción, - = no se sabe o está vacía).
   Lo que no cambia conserva su letra; mover una línea de sitio no cambia de quién es; lo nuevo es de «yo». */
function autores(base,ba,txt,yo,mem){const B=base.split("\n"),T=txt.split("\n"),A=ba&&ba.length===B.length?ba:"-".repeat(B.length),out=[];let p=0;
 if(mem)B.forEach((l,i)=>{if(A[i]!=="-")mem.set(l,A[i])});
 const H=trozos(B,T),q=new Map();H.forEach(h=>{for(let i=h.a0;i<h.a1;i++)if(B[i].trim())q.set(B[i],[...(q.get(B[i])||[]),A[i]])});
 for(const h of H){for(;p<h.a0;p++)out.push(A[p]);for(let i=h.b0;i<h.b1;i++){const l=T[i],m=q.get(l);out.push(!l.trim()?"-":m&&m.length?m.shift():mem&&mem.get(l)||yo)}p=h.a1}
 for(;p<B.length;p++)out.push(A[p]);return out.join("")}
/* líneas de «antes» que ya no están en «ahora» */
function faltan(antes,ahora){const A=antes.split("\n"),q=new Set();for(const h of trozos(A,ahora.split("\n")))for(let i=h.a0;i<h.a1;i++)if(A[i].trim())q.add(i);return q}
const junta=(ahora,antes)=>{const a=ahora.split("\n"),b=antes.split("\n"),out=[];let p=0;
 for(const h of trozos(a,b)){out.push(...a.slice(p,h.a1));const f=b.slice(h.b0,h.b1);if(f.some(x=>x.trim()))out.push(...f);p=h.a1}return out.concat(a.slice(p)).join("\n")};
/* ---------- qué copias se quedan ----------
   Por tramos: cuanto más vieja, más separadas. En cada tramo se queda la primera, así no van cambiando con el tiempo.
   Las hechas justo antes de borrar algo (k) se quedan todas durante 7 días. */
const MIN=6e4,HOR=36e5,DIA=864e5;
function poda(L,now){const v=new Set(),out=[];let peso=0;
 for(let i=L.length-1;i>=0;i--){const x=L[i],e=now-x.t;if(e>90*DIA)continue;const g=e<2*HOR?0:e<DIA?15*MIN:e<7*DIA?2*HOR:DIA;
  if(i&&g&&!(x.k&&e<7*DIA)){const c=g+":"+Math.floor(x.t/g);if(v.has(c))continue;v.add(c)}out.unshift(x)}
 return out.filter((x,i)=>(peso+=x.text.length)<6e5&&i<150||!i)}
/* las tres que viajan con la cuenta: la última, otra de hace un rato y otra más antigua */
function tres(V){if(V.length<=3)return;const[a,b,c,d]=V;V.splice(a.t-c.t<10*MIN?1:b.t-d.t<HOR?2:3,1);V.length=3}
window.letra={autores,pasos,mezcla,lugar,faltan,junta,poda,tres};
if(typeof document==="undefined"||typeof idbOpen==="undefined")return;

/* ---------- historial en el dispositivo ---------- */
const DB="lyricist-letras";let dp=null,cola=Promise.resolve();
const abre=()=>dp||(dp=idbOpen(DB).then(d=>{const f=d.onversionchange;d.onversionchange=()=>{dp=null;f&&f()};return d}).catch(e=>{dp=null;throw e}));
const kd=(s,h)=>NSX+"|"+s+"|"+h;
const pon=(sid,hid,x)=>cola=cola.then(async()=>{const d=await abre(),k=kd(sid,hid),L=await idbGet(d,k)||[];if(L[0]&&L[0].text===x.text){if(x.k&&!L[0].k){L[0].k=1;await idbPut(d,k,L)}return}L.unshift(x);await idbPut(d,k,poda(L,Date.now()))}).catch(()=>{});
/* k=1: se guarda justo antes de perder algo */
window.histGuarda=(sh,texto,k)=>{const s=song();if(!s||!texto||!texto.trim())return;pon(s.id,sh.id,k?{t:Date.now(),text:texto,k:1}:{t:Date.now(),text:texto})};
window.histDe=(sid,sh,texto)=>{if(texto&&texto.trim())pon(sid,sh.id,{t:Date.now(),text:texto,k:1})};
window.histBorra=pre=>cola=cola.then(async()=>{const d=await abre();for(const k of await idbKeys(d))if(String(k).startsWith(NSX+"|"+pre))await new Promise(ok=>{const x=d.transaction("a","readwrite");x.objectStore("a").delete(k);x.oncomplete=x.onerror=x.onabort=ok})}).catch(()=>{});
window.histTodo=async(s,sh)=>{await cola;let L=[];try{L=await idbGet(await abre(),kd(s.id,sh.id))||[]}catch(e){}
 const v=new Set();return[...L,...(sh.ver||[])].sort((a,b)=>b.t-a.t).filter(x=>x&&x.text&&!v.has(x.text)&&v.add(x.text))};
if(GUEST)try{if(!localStorage.getItem("lyricist-guest"))histBorra("")}catch(e){}

/* ---------- colaboración: quién ha escrito cada parte ----------
   Una franja en el borde derecho, fuera del texto, con la foto o la inicial donde empieza cada tramo. */
const ME={},memo=id=>ME[id]||(ME[id]=new Map());letra.memo=memo;
/* una letra por línea (vacía si aún no se sabe) y la cara, el nombre y el color de cada persona: para la franja de la hoja y para el Atril */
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

/* ---------- la hoja «Versiones» ---------- */
const X={tu:["Tú","You","你","أنت","Kamu","Toi"],esc:["Escrito por {q}","Written by {q}","由 {q} 写下","كتبه {q}","Ditulis oleh {q}","Écrit par {q}"],escT:["Escrito por ti","Written by you","由你写下","بقلمك","Ditulis olehmu","Écrit par toi"],
 sub:["Copias automáticas de este texto. Toca una para verla.","Automatic copies of this text. Tap one to see it.","此文本的自动副本。点按即可查看。","نسخ تلقائية من هذا النص. اضغط على واحدة لعرضها.","Salinan otomatis teks ini. Ketuk salah satu untuk melihatnya.","Copies automatiques de ce texte. Touches-en une pour la voir."],
 dd:["Se guardan hasta 90 días en este dispositivo. Las tres más útiles viajan con tu cuenta.","Kept for up to 90 days on this device. The three most useful travel with your account.","在本设备上最多保存 90 天。其中最有用的三份会随你的账号同步。","تُحفظ حتى 90 يومًا على هذا الجهاز. وتنتقل أهم ثلاث نسخ مع حسابك.","Disimpan hingga 90 hari di perangkat ini. Tiga yang paling berguna ikut dengan akunmu.","Gardées jusqu’à 90 jours sur cet appareil. Les trois plus utiles suivent ton compte."],
 hoy:["Hoy","Today","今天","اليوم","Hari ini","Aujourd’hui"],ayer:["Ayer","Yesterday","昨天","أمس","Kemarin","Hier"],
 f1:["1 línea que ya no está","1 line no longer there","1 行已不在","سطر واحد لم يعد موجودًا","1 baris yang sudah tidak ada","1 ligne qui n’y est plus"],
 fn:["{n} líneas que ya no están","{n} lines no longer there","{n} 行已不在","{n} أسطر لم تعد موجودة","{n} baris yang sudah tidak ada","{n} lignes qui n’y sont plus"],
 f0:["No falta nada en tu texto","Nothing missing from your text","你的文本没有缺失","لا ينقص نصك شيء","Tidak ada yang hilang dari teksmu","Rien ne manque à ton texte"],
 solo:["Recuperar solo lo que falta","Bring back only what’s missing","仅恢复缺失内容","استعادة الناقص فقط","Kembalikan yang hilang saja","Récupérer seulement ce qui manque"],
 todo:["Volver a esta versión","Go back to this version","恢复到此版本","العودة إلى هذه النسخة","Kembali ke versi ini","Revenir à cette version"],
 ok:["Recuperado","Recovered","已恢复","تمت الاستعادة","Dipulihkan","Récupéré"],
 des:["Lo resaltado ya no está en tu texto.","Highlighted lines are no longer in your text.","高亮部分已不在你的文本中。","الأسطر المميزة لم تعد في نصك.","Yang disorot sudah tidak ada di teksmu.","Ce qui est surligné n’est plus dans ton texte."]};
const tx=(k,o)=>{let s=X[k][L]||X[k][0];if(o)for(const q in o)s=s.replace("{"+q+"}",o[q]);return s};
let vs=[],de="";
const dia=t=>{const d=new Date(t),h=new Date();h.setHours(0,0,0,0);return t>=+h?tx("hoy"):t>=h-DIA?tx("ayer"):d.toLocaleDateString(LC[L],{day:"numeric",month:"long"})},
 hora=t=>new Date(t).toLocaleTimeString(LC[L],{hour:"2-digit",minute:"2-digit"});
const cab=(a,b)=>`<div class="hvh">${a}<b>${b}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>`;
window.histHoja=m=>{const s=song(),sh=sheet();if(!s||!sh)return;
 const v=V.hv!=null&&de===s.id+sh.id?vs[V.hv]:null;
 if(v){const f=faltan(v.text,sh.text);
  m.innerHTML=`<div class="sheet hvs">${cab(`<button class="ib" data-a="hvback" aria-label="${t("back")}">${ic("back","flip")}</button>`,esc(dia(v.t)+", "+hora(v.t)))}<p class="mut">${esc(f.size?tx("des"):tx("f0"))}</p><div class="hvt" dir="auto" tabindex="0">${v.text.split("\n").map((l,i)=>f.has(i)?`<mark>${esc(l)}</mark>`:`<span>${esc(l)||"&nbsp;"}</span>`).join("")}</div><div class="hvb">${f.size?`<button class="pri" data-a="hvsolo">${ic("undo")}${esc(tx("solo"))}</button>`:""}<button class="pill" data-a="hvtodo">${esc(tx("todo"))}</button></div></div>`;
  const q=m.querySelector("mark"),c=m.querySelector(".hvt");if(q)c.scrollTop=Math.max(0,q.offsetTop-c.offsetTop-60);return}
 V.hv=null;const pinta=()=>{let g="";
  m.innerHTML=`<div class="sheet hvs">${cab("",t("versions"))}<p class="mut">${esc(tx("sub"))}</p>${vs.length?`<div class="hvl">${vs.map((x,i)=>{if(x.text===sh.text)return"";const f=faltan(x.text,sh.text),d=dia(x.t),li=x.text.split("\n"),p=f.size?li[[...f][0]]:li.find(y=>y.trim())||"";const h=d!==g?`<p class="dcap">${esc(g=d)}</p>`:"";
   return h+`<button class="hvr" data-a="hvopen" data-v="${i}"><time>${esc(hora(x.t))}</time><span class="sm1"><b dir="auto">${esc(p.slice(0,90))}</b><small class="${f.size?"hvf":""}">${esc(f.size?f.size===1?tx("f1"):tx("fn",{n:f.size}):tx("f0"))}</small></span>${ic("next","flip")}</button>`}).join("")}</div>`:`<p class="mut hvn">${t("versionsEmpty")}</p>`}<p class="mut hvp">${esc(tx("dd"))}</p></div>`};
 if(de!==s.id+sh.id){vs=sh.ver||[];de=s.id+sh.id}pinta();
 histTodo(s,sh).then(L=>{if(V.modal!=="ver"||V.hv!=null||sheet()!==sh)return;const k=L.map(x=>x.t).join();if(k===vs.map(x=>x.t).join())return;vs=L;pinta()})};
const pone=txt=>{const sh=sheet();histGuarda(sh,sh.text,1);ver(sh,sh.text);setText(txt);V.modal=false;V.hv=null;render();msgOk(tx("ok"))};
Object.assign(A,{pcaut:(i,v,el)=>{const q=el&&el.dataset.v;q&&msg(el.className==="yo"?tx("escT"):tx("esc",{q}))},hvopen:(i,v)=>{V.hv=+v;modal()},hvback:()=>{V.hv=null;modal()},hvsolo:()=>{const x=vs[V.hv];x&&pone(junta(sheet().text,x.text))},hvtodo:()=>{const x=vs[V.hv];x&&pone(x.text)}});
addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("#aut button"))e.preventDefault()},true);
addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("#aut button"))e.preventDefault()},true);
{const v0=A.vers;A.vers=function(){V.hv=null;de="";return v0.apply(this,arguments)}}
})();
