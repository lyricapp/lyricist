(function(){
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
 tu:["Tú","You","你","أنت","Kamu","Toi","Tu"],voz:["Nota de voz","Voice note","语音","رسالة صوتية","Catatan suara","Note vocale","Nota vocale"],
 aqui:["Comentar aquí","Comment here","在此评论","علّق هنا","Komentari di sini","Commenter ici","Commenta qui"],
 ir:["Ir a {q}","Go to {q}","跳到 {q}","اذهب إلى {q}","Ke {q}","Aller à {q}","Vai a {q}"],
 en:["En {q}","At {q}","在 {q}","عند {q}","Di {q}","À {q}","A {q}"]};
const tx=(k,q)=>{const s=X[k][L]||X[k][0];return q==null?s:s.replace("{q}",q)};
window.comTx=tx;
PCT.k_comment=["ha comentado en vuestra canción","commented on your song","评论了你们的歌曲","علّق على أغنيتكم","mengomentari lagu kalian","a commenté votre chanson","ha commentato nella vostra canzone"];

const CM={},VK="lyricist-pc-cv";
const visto=()=>{try{return JSON.parse(localStorage.getItem(VK)||"{}")}catch(e){return{}}};
const de=s=>CM[s.id]||(CM[s.id]={at:undefined,rows:[],p:null});
async function carga(s,at){const c=de(s);if(c.p)return c.p;
 return c.p=(async()=>{try{const q=cols=>pcCli().from("private_collab_comentarios").select(cols).eq("collab_id",s.id).order("created_at",{ascending:true}).limit(600);
  let r=await q("id,padre,autor,hoja,linea,verso,texto,voz_seg,onda,borrado,resuelto_at,created_at,seg,seccion,fuente_tipo,fuente_id");
  if(r.error&&/seg|seccion|fuente|schema cache|column/i.test(String(r.error.message||r.error))){c.anclaCap=false;r=await q("id,padre,autor,hoja,linea,verso,texto,voz_seg,onda,borrado,resuelto_at,created_at")}else if(!r.error)c.anclaCap=true;
  if(r.error)throw r.error;c.rows=r.data||[];c.at=at||null;c.v=(c.v||0)+1;repinta(s)}catch(e){if(c.at===undefined)c.at=null}finally{c.p=null}})()}
window.comMira=(s,at)=>{const c=de(s);if((at||null)!==(c.at===undefined?NaN:c.at))return carga(s,at)};
const hilos=s=>{const c=de(s),m=new Map();c.rows.forEach(r=>{if(!r.padre)m.set(r.id,{r,q:[r]})});c.rows.forEach(r=>{const h=r.padre&&m.get(r.padre);if(h)h.q.push(r)});
 const v=visto()[s.id]||{};return[...m.values()].map(h=>{h.n=h.q.filter(x=>!x.borrado).length;h.nue=h.q.some(x=>x.autor!==UID&&!x.borrado&&Date.parse(x.created_at)>(v[h.r.id]||0));h.sh=s.sheets.find(x=>x.id===h.r.hoja);h.i=h.sh?sitioAncla(h.sh,h.r):-1;return h}).filter(h=>h.n)};
const mmss=v=>{v=Math.max(0,Math.floor(v||0));return Math.floor(v/60)+":"+String(v%60).padStart(2,"0")};
function sitioAncla(sh,r){const T=sh.text.split("\n");
 if(r.seccion){const t=T.findIndex(l=>{const m=l.match(/^\[(.+?)(?:\s+\d+:\d\d)?\]\s*$/);return m&&m[1].trim()===r.seccion});
  if(t>=0){for(let i=t+1;i<T.length;i++){if(isTag(T[i]))break;if(T[i].trim())return i}return t}}
 return sitio(T,r.verso,r.linea)}
const anclaDe=r=>r&&(r.seg!=null||r.seccion)?{seg:r.seg==null?null:+r.seg,seccion:r.seccion||null,fuente_tipo:r.fuente_tipo||null,fuente_id:r.fuente_id||null}:null;
const anclaTxt=a=>!a?"":[(a.seccion?"["+a.seccion+"]":""),(a.seg!=null?mmss(a.seg):"")].filter(Boolean).join(" · ");
window.comAnclaTxt=anclaTxt;window.comMmss=mmss;
function anclaPara(s,tipo,fuenteId,seg){
 const sh=(typeof sheet==="function"&&song()===s&&sheet()&&!sheet().oc&&sheet().type!=="score")?sheet():s.sheets.find(h=>!h.oc&&h.type!=="score")||s.sheets[0];
 const T=(sh.text||"").split("\n");let seccion=null,linea=-1;
 const tg=[];T.forEach((l,i)=>{const m=l.match(/^\[(.+?)(?:\s+(\d+):(\d\d))?\]\s*$/);if(m)tg.push({name:m[1].trim(),t:m[2]!=null?+m[2]*60+ +m[3]:null,line:i})});
 const conT=tg.filter(q=>q.t!=null&&seg!=null&&q.t<=seg).pop();
 if(conT){seccion=conT.name;for(let i=conT.line+1;i<T.length;i++){if(isTag(T[i]))break;if(T[i].trim()){linea=i;break}}if(linea<0)linea=conT.line}
 if(linea<0){linea=T.findIndex(l=>l.trim()&&!isTag(l));if(linea<0)linea=0}
 const verso=(T[linea]||"").trim()||(seccion?"["+seccion+"]":mmss(seg));
 return{hoja:sh.id,i:linea,verso,ancla:{seg:seg==null?null:Math.round(seg*10)/10,seccion,fuente_tipo:tipo||null,fuente_id:fuenteId||null}}}
window.comAnclaPara=anclaPara;
const faltaFn=e=>!!e&&(e.code==="PGRST202"||/pc_comentar_en|pc_guia_|schema cache|could not find the function|function .* does not exist/i.test(String(e.message||e||"")));
window.comFaltaFn=faltaFn;
async function enviaAncla(s,q,txt){
 const a=q.ancla||{};
 try{return await pcRpc("pc_comentar_en",{p_id:s.id,p_hoja:q.hoja,p_linea:Math.max(0,q.i),p_verso:(q.verso||"·").slice(0,300),p_texto:txt,p_padre:q.padre||null,p_seg:a.seg,p_seccion:a.seccion,p_fuente_tipo:a.fuente_tipo,p_fuente_id:a.fuente_id})}
 catch(e){if(!faltaFn(e))throw e;
  const et=anclaTxt(a),verso=(et?et+" · ":"")+(q.verso||"·");
  return pcRpc("pc_comentar",{p_id:s.id,p_hoja:q.hoja,p_linea:Math.max(0,q.i),p_verso:verso.slice(0,300),p_texto:txt,p_padre:q.padre||null})}}
window.comEnviaAncla=enviaAncla;
window.pcComentarAqui=(id,tipo,fuenteId,seg)=>{const s=PC.get(id)||song();if(!s||!s._pc)return;
 const q=anclaPara(s,tipo,fuenteId,seg);V.cm=Object.assign(q,{volver:0});V.modal="com";modal()};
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
 hilos(s).forEach(h=>{if(h.sh!==sh||h.r.resuelto_at||h.i<0)return;const f=F.get(h.i)||{n:0};f.n+=h.n;f.nue=f.nue||h.nue;f.seg=f.seg||h.r.seg!=null||!!h.r.seccion;F.set(h.i,f)});window.ideaF&&ideaF(s,sh,F);
 if(vivo(s)&&document.activeElement===ta){const e=edSel();if(e&&e[0]===e[1]){const i=tx0.slice(0,e[0]).split("\n").length-1;if(T[i]&&T[i].trim()&&!isTag(T[i])&&!F.has(i))F.set(i,{n:0})}}
 else if(vivo(s)&&!pcEsc(s)&&pcCom(s)&&V.cmT&&V.cmT.h===sh.id){const i=V.cmT.i;if(T[i]&&T[i].trim()&&!isTag(T[i])&&!F.has(i))F.set(i,{n:0})}
 const O=[];let o=0;T.forEach(l=>{O.push(o);o+=l.length+1});const R=F.size?mkReader(ta):null,K=[...F.keys()].sort((a,b)=>a-b),oy=ta.offsetTop;
 const P=K.map(i=>{const l=T[i],a=O[i]+l.length-l.trimStart().length,z=O[i]+l.trimEnd().length;if(z>R.len||z<=a)return null;const q=R.rects(a,z)[0];return q?(q.c+oy-15).toFixed(1):null});
 while(g.children.length>K.length)g.lastChild.remove();
 K.forEach((i,j)=>{let b=g.children[j];const f=F.get(i);if(!b){b=document.createElement("button");b.type="button";b.tabIndex=-1;b.dataset.a="comver";g.appendChild(b)}
  b.hidden=P[j]==null;b.dataset.v=i;const k=f.n+"|"+!!f.nue+"|"+!!f.seg;if(b._k!==k){b._k=k;b.className=(f.n?f.nue?"vcn vcx":"vcn":"vca")+(f.seg?" vcseg":"");b.setAttribute("aria-label",f.n?tx("t")+" "+f.n:tx("add"));b.innerHTML=`<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M5.6 1.5h12.8a4.1 4.1 0 0 1 4.1 4.1v7.2a4.1 4.1 0 0 1-4.1 4.1h-7.1l-4.9 4v-4h-.8a4.1 4.1 0 0 1-4.1-4.1V5.600a4.1 4.1 0 0 1 4.1-4.100z"/>${f.n?"":'<path class="vcp" d="M12 5.700v7M8.500 9.200h7"/>'}</svg>${f.n?`<b>${f.n>9?"9+":f.n}</b>`:""}`}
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
 const abajo=c.scrollHeight-c.scrollTop-c.clientHeight<40,an=r?anclaDe(r):V.cm.ancla;
 c.innerHTML=(an&&anclaTxt(an)?`<p class="vcanchwrap"><button class="vcanch" data-a="comsalta">${ic("play")}${esc(tx("ir",anclaTxt(an)))}</button></p>`:"")+(window.ideaH?ideaH(s,V.cm):"")+(r&&!ah?`<p class="vca2">${esc(tx("no"))}</p>`:r&&ah!==r.verso?`<p class="vca2" dir="auto">${esc(tx("era",r.verso))}</p>`:"")+q.map(x=>msgH(s,x)).join("");c.hidden=!c.innerHTML;if(abajo)c.scrollTop=1e6;
 const o=m.querySelector(".vcok");if(o){o.hidden=!r||!vivo(s)||!(pcEsc(s)||pcCom(s)&&r.autor===UID);const y=!!(r&&r.resuelto_at);o.innerHTML=ic(y?"undo":"tick")+esc(tx(y?"ab":"ok"));o.dataset.v=y?"":"1"}
 const t=m.querySelector("textarea");if(t)t.placeholder=r?tx("re"):tx("ph");if(G.length)marca(s,G);comUI()}
window.comCuerpo=cuerpo;window.comHay=s=>grupo(s).length;
window.comHoja=m=>{const s=song(),q=V.cm;if(!s||!s._pc||!q){V.modal=false;return}if(q.prop&&window.ideaProp){ideaProp(m);return}
 if(q.list){const H=hilos(s),orden=h=>s.sheets.indexOf(h.sh)*1e6+h.i,A=H.filter(h=>!h.r.resuelto_at).sort((a,b)=>(a.i<0)-(b.i<0)||orden(a)-orden(b)),IL=window.ideaLista?ideaLista(s):"",Z=H.filter(h=>h.r.resuelto_at);
  const f=h=>{const u=h.q.filter(x=>!x.borrado).pop(),v=h.i>=0?h.sh.text.split("\n")[h.i].trim():h.r.verso,an=anclaDe(h.r);return`<button class="vcr" data-a="comir" data-v="${h.r.id}">${cara(s,u.autor)}<span class="sm1"><b dir="auto">${esc(v)}</b>${an&&anclaTxt(an)?`<small class="vcanchl">${esc(tx("en",anclaTxt(an)))}</small>`:""}<small dir="auto">${esc(u.texto||tx("voz"))}</small></span>${h.nue?'<em class="vcnu"></em>':""}${h.n>1?`<small>${h.n}</small>`:""}</button>`};
  m.innerHTML=`<div class="sheet vcs">${cab(`<button class="ib" data-a="mclose" aria-label="${t("back")}">${ic("back","flip")}</button>`,esc(tx("t")))}${H.length||IL?`<div class="vcl vci">${IL}${IL&&A.length?`<p class="dcap">${esc(tx("t"))}</p>`:""}${A.map(f).join("")}${Z.length?`<p class="dcap">${esc(tx("res"))}</p><div class="vcz">${Z.map(f).join("")}</div>`:""}</div>`:`<p class="mut vcv">${esc(tx("n0"))}</p>`}</div>`;return}
 const sh=s.sheets.find(x=>x.id===q.hoja),r=q.id&&de(s).rows.find(x=>x.id===q.id),v=(sh&&q.i>=0&&sh.text.split("\n")[q.i]||r&&r.verso||q.verso||"").trim();if(!q.verso)q.verso=v;
 m.innerHTML=`<div class="sheet vcs">${cab(`<button class="ib" data-a="comlist" aria-label="${t("back")}">${ic("back","flip")}</button>`,esc(v))}<div class="vcl" hidden></div>${vivo(s)&&!pcCom(s)?"":vivo(s)?`<div class="vce"><textarea rows="1" maxlength="600" dir="auto" enterkeyhint="send" aria-label="${esc(tx("ph"))}">${esc(q.txt||"")}</textarea><span class="vcvz"></span><button class="vcg" data-a="comenv" aria-label="${esc(tx("env"))}" disabled>${ic("send")}</button></div><div class="vcpie">${window.ideaBot?ideaBot(s):""}<button class="pill vcok" data-a="comok" hidden></button></div>`:`<p class="mut">${esc(tx("fin"))}</p>`}</div>`;
 const ta=m.querySelector("textarea");if(ta){const f=()=>{q.txt=ta.value;ta.style.height="auto";ta.style.height=Math.min(132,ta.scrollHeight)+"px";m.querySelector(".vcg").disabled=!ta.value.trim()||!!q.env};ta.oninput=f;ta.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&matchMedia("(hover:hover)").matches){e.preventDefault();A.comenv()}};f();if(VOZ()&&window.vozMic)vozMic(m.querySelector(".vcvz"))}
 cuerpo();const c=m.querySelector(".vcl");c.scrollTop=1e6;if(ta&&c.hidden&&!q.volver&&!q.sinfoco)ta.focus({preventScroll:true})};
const falla=e=>{const x=String((e&&e.message)||e||"");msgErr(!navigator.onLine||/fetch|network|load failed/i.test(x)?tx("red"):/pc_com_many|pc_voz_many/.test(x)?tx("many"):/pc_com_gone/.test(x)?tx("del"):pcErr(e))};
window.comManda=async voz=>{const s=song(),q=V.cm;if(!s||!q||q.env)return false;const txt=(q.txt||"").trim();if(!txt&&!voz)return false;q.env=1;const b=document.querySelector(".vcg");if(b)b.disabled=true;
 try{const r=q.id&&de(s).rows.some(x=>x.id===q.id)?q.id:null;let id;
  if(!voz&&(q.ancla||r&&anclaDe(de(s).rows.find(x=>x.id===r))))id=await enviaAncla(s,Object.assign({},q,{padre:r}),txt);
  else{const a={p_id:s.id,p_hoja:q.hoja,p_linea:Math.max(0,q.i),p_verso:(q.verso||"·").slice(0,300),p_texto:txt,p_padre:r};if(voz)Object.assign(a,{p_voz:voz.datos,p_seg:voz.seg,p_onda:voz.onda});
  id=await pcRpc("pc_comentar",a)}q.txt="";if(!r)q.id=id;const t=document.querySelector(".vce textarea");if(t&&V.cm===q){t.value="";t.oninput()}await tras(s);const c=document.querySelector(".vcl");if(c)c.scrollTop=1e6;return true}
 catch(e){falla(e);return false}finally{q.env=0;const t=document.querySelector(".vce textarea");if(t&&t.oninput)t.oninput()}};
async function tras(s){const c=de(s);if(c.p)await c.p;await carga(s,c.at);PC.mira()}
Object.assign(A,{
 comver:(id,v)=>{const sh=sheet(),i=+v;V.cm={hoja:sh.id,i,verso:sh.text.split("\n")[i].trim()};V.modal="com";modal()},
 comlist:()=>{V.cm={list:1};V.modal="com";modal()},
 comir:(id,v)=>{const s=song(),h=hilos(s).find(x=>x.r.id===v);if(!h)return;V.cm={hoja:h.r.hoja,i:h.i,id:v,verso:h.r.verso,ancla:anclaDe(h.r),volver:1};modal()},
 comsalta:()=>{const s=song(),q=V.cm;if(!s||!q)return;const an=q.ancla||(q.id?anclaDe(de(s).rows.find(x=>x.id===q.id)):null);
  V.modal=false;modal();if(window.pcSaltaA)pcSaltaA(s,an,q);else if(window.vlIr)vlIr(s,q.hoja,q.i,q.verso)},
 comenv:()=>comManda(),
 comok:async(id,v)=>{const s=song(),q=V.cm;if(!q||q.env)return;q.env=1;try{for(const h of grupo(s))await pcRpc("pc_com_resolver",{p_com:h.r.id,p_si:!!v});await tras(s);if(v){if(q.volver)A.comlist();else{V.modal=false;modal()}}}catch(e){falla(e)}finally{q.env=0}},
 comdel:async(id,v)=>{const s=song(),q=V.cm;if(q.del!==v){q.del=v;cuerpo();setTimeout(()=>{if(q.del===v&&V.cm===q){q.del=null;cuerpo()}},4000);return}q.del=null;try{await pcRpc("pc_com_borrar",{p_com:v});await tras(s);if(!grupo(s).length&&V.cm===q){if(q.volver)A.comlist();else{V.modal=false;modal()}}}catch(e){falla(e)}}
});
{const e=document.createElement("script");e.src="./voznota.js";document.head.appendChild(e)}
window.comPinta=()=>{if(V.modal==="com")modal()};
})();
