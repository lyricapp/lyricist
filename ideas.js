(function(){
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
 mezN:["Hay mezcla nueva de {q}","{q} shared a new mix","{q} 分享了新混音","مزيج جديد من {q}","Mix baru dari {q}","Nouveau mix de {q}","Nuovo mix di {q}"],
 mez:["Mezcla nueva","New mix","新混音","مزيج جديد","Mix baru","Nouveau mix","Nuovo mix"],
 pr1:["1 propuesta nueva","1 new suggestion","1 条新提议","اقتراح جديد واحد","1 usulan baru","1 nouvelle proposition","1 nuova proposta"],
 prn:["{n} propuestas nuevas","{n} new suggestions","{n} 条新提议","اقتراحات جديدة: {n}","{n} usulan baru","{n} nouvelles propositions","{n} nuove proposte"],
 prDe:["{q} propone otra versión","{q} suggests another version","{q} 提议另一版本","{q} يقترح نسخة أخرى","{q} mengusulkan versi lain","{q} propose une autre version","{q} propone un’altra versione"],
 comDe:["Comentarios de {q}","Comments from {q}","{q} 的评论","تعليقات من {q}","Komentar dari {q}","Commentaires de {q}","Commenti di {q}"],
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
 k_task_ok:["ha terminado lo que le encargaste","finished what you asked for","完成了你分配的任务","أنهى ما أسندته إليه","menyelesaikan tugas darimu","a terminé ce que tu lui avais confié","ha finito quello che gli avevi affidato"],
 k_propuesta:["ha propuesto otra versión para escuchar","suggested another version to listen to","提议了另一版本供收听","اقترح نسخة أخرى للاستماع","mengusulkan versi lain untuk didengar","a proposé une autre version à écouter","ha proposto un’altra versione da ascoltare"]});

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
function fija(s,props){const h=letraDe(s);if(!h)return;const a=guarda(s.id),n={u:UID,t:Date.now(),h,g:gLet(s),tr:s._pc.track_path||"",mz:s._pc.mezcla_at||"",pr:(props||(a&&a.pr)||[]).map(q=>q.id||q)};
 if(a){if(a.b)Object.assign(n,{b:a.b,bt:a.bt,bg:a.bg,btr:a.btr,q:a.q,bmz:a.bmz,bpr:a.bpr});if(n.t-a.t<3e4&&JSON.stringify(a.h)===JSON.stringify(h)&&a.g===n.g&&a.tr===n.tr&&a.mz===n.mz&&JSON.stringify(a.pr||[])===JSON.stringify(n.pr))return}pon(s.id,n)}
async function traeProps(s){try{const r=await pcCli().from("private_collab_propuestas").select("id,autor,nota,created_at,origen").eq("collab_id",s.id).order("created_at",{ascending:false}).limit(3);return r.error?null:r.data||[]}catch(e){return null}}
function compara(s,x,props){
 const B=x.b||x.h,ahora=letraDe(s);if(!ahora)return null;const yo=pcYo(s),oc=new Set((s._pc.ocultas||[]).map(o=>o.id)),antes=new Set(Object.values(B).flatMap(t=>t.split("\n").map(l=>l.trim()))),hoy=new Set(Object.values(ahora).flatMap(t=>t.split("\n").map(l=>l.trim()))),N=[],nuevas=[];
 ((s._b||{}).lyrics||[]).forEach(h=>{if(h.type==="score")return;const L=(h.text||"").split("\n");letra.faltan(h.text||"",B[h.id]||"").forEach(i=>{const v=L[i].trim();if(isTag(v)||antes.has(v))return;nuevas.push(v);const l=(h.au||"")[i];if(l===yo)return;N.push({hoja:h.id,i,v,l:l&&l!=="-"?l:""})})});
 const q=(x.q||[]).slice();Object.keys(x.h).forEach(id=>{if(oc.has(id))return;const L=x.h[id].split("\n");letra.faltan(x.h[id],ahora[id]||"").forEach(i=>{const v=L[i].trim();if(!isTag(v)&&!hoy.has(v)&&!nuevas.some(n=>comenta.parecido(n,v)>.5))q.push(v)})});
 const Q=[...new Set(q)].filter(v=>!hoy.has(v)).slice(0,60),t0=x.bt||x.t,g0=x.bg||x.g||"",gn=gLet(s),yoL=[...gn].filter(l=>!g0.includes(l)&&l!==yo),sa=[...g0].filter(l=>!gn.includes(l));
 const comRowsN=(window.comRows?comRows(s):[]).filter(r=>r.autor!==UID&&!r.borrado&&Date.parse(r.created_at)>t0),com=comRowsN.length,comAut=[...new Set(comRowsN.map(r=>r.autor))],dec=ideas(s).filter(k=>meToca(s,k)&&Date.parse(k.r.created_at)>t0),en=abiertos(s).filter(e=>por(s,e.para).uid===UID&&e.de!==UID&&Date.parse(e.created_at)>t0);
 const tr0=x.btr!=null?x.btr:x.tr||"",tr=s._pc.track_path&&s._pc.track_path!==tr0&&s._pc.track_by!==UID;
 const mz0=x.bmz!=null?x.bmz:x.mz||"",mz=!!(s._pc.mezcla_at&&s._pc.mezcla_at!==mz0&&Date.parse(s._pc.mezcla_at)>t0&&s._pc.mezcla_by!==UID);
 const pr0=x.bpr!=null?x.bpr:x.pr,pr=(props||[]).filter(q=>q.autor!==UID&&(pr0?!pr0.includes(q.id):Date.parse(q.created_at)>t0));
 const r={N,Q,com,comAut,dec:dec.length,en,yoL,sa,tr:!!tr,mz,pr,t0};r.hay=!!(N.length||Q.length||com||dec.length||en.length||yoL.length||sa.length||tr||mz||pr.length);return r}
async function llega(s){const v=VS[s.id]||(VS[s.id]={});if(v.p)return;v.p=1;try{
  for(let i=0;i<8;i++){const q=await pcCli().from("private_collabs").select("updated_at,comentarios_at").eq("id",s.id).maybeSingle();if(q.error||!q.data)return;
   if(song()!==s)return;if(q.data.updated_at===s._pc.at&&!PC._fl[s.id]){await comMira(s,q.data.comentarios_at);break}
   await PC.mira();if(q.data.updated_at!==s._pc.at)await new Promise(r=>setTimeout(r,700));if(i===7)return}
  const props=await traeProps(s);
  const x=guarda(s.id);v.r=null;if(x){const r=compara(s,x,props);if(r&&r.hay){v.r=r;if(!x.b)Object.assign(x,{b:x.h,bt:x.t,bg:x.g||"",btr:x.tr||"",bmz:x.mz||"",bpr:x.pr||null});x.q=r.Q;pon(s.id,x)}else if(x.b){["b","bt","bg","btr","q","bmz","bpr"].forEach(k=>delete x[k]);pon(s.id,x)}}
  v.ok=1;v.t=Date.now();fija(s,props);tira(s)}catch(e){}finally{v.p=0}}
const partes=r=>{const o=[];if(r.N.length)o.push(plu("v",r.N.length));if(r.Q.length)o.push(plu("q",r.Q.length));if(r.dec)o.push(plu("d",r.dec));if(r.en.length)o.push(plu("e",r.en.length));if(r.com)o.push(plu("c",r.com));if(r.mz)o.push(tx("mez"));if(r.pr&&r.pr.length)o.push(plu("pr",r.pr.length));r.yoL.forEach(l=>o.push(l));r.sa.forEach(l=>o.push(l));return o};
const linea=(s,r)=>{const o=partes(Object.assign({},r,{yoL:[],sa:[]}));r.yoL.forEach(l=>o.push(tx("ent",{q:nom(por(s,l).p)})));r.sa.forEach(l=>o.push(tx("sal",{q:nom(por(s,l).p)})));if(r.tr)o.push(tx("pis"));return o.join(" · ")};
window.vueltaH=s=>{const v=s&&s._pc&&VS[s.id],r=v&&v.r;if(!r||!vivo(s))return"";const G=[...new Set(r.N.map(n=>n.l).filter(Boolean))].slice(0,3);
 return`<div class="vlv"><button class="vlb" data-a="vlver">${G.length?`<span class="vlc">${G.map(l=>cara(s,por(s,l))).join("")}</span>`:""}<span class="sm1"><b>${esc(tx("vis"))}</b><small dir="auto">${esc(linea(s,r))}</small></span></button><button class="vlx" data-a="vlfuera" aria-label="${esc(tx("cer"))}">${ic("x")}</button></div>`};
function tira(s){if(song()!==s)return;const b=document.querySelector(".bt>.pcbar"),o=document.querySelector(".vlv"),h=vueltaH(s);if(o){if(!h){o.classList.add("sale");setTimeout(()=>o.remove(),260)}else o.outerHTML=h}else if(b&&h)b.insertAdjacentHTML("afterend",h)}
const vista=s=>{const x=guarda(s.id),v=VS[s.id];if(v)v.r=null;if(x){["b","bt","bg","btr","q","bmz","bpr"].forEach(k=>delete x[k]);pon(s.id,x)}tira(s)};
window.vueltaHoja=m=>{const s=song(),r=V.vl;if(!s||!s._pc||!r){V.modal=false;return}const P=new Map();r.N.forEach(n=>P.set(n.l,[...(P.get(n.l)||[]),n]));
 const d=new Date(r.t0),f=d.toLocaleString(LC[L],d.toDateString()===new Date().toDateString()?{hour:"2-digit",minute:"2-digit"}:{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}),fila=(a,i,x)=>`<button class="vcr vlf"${a}>${i}<span class="sm1"><b dir="auto">${x}</b></span>${ic("next","flip")}</button>`;
 m.innerHTML=`<div class="sheet vcs vls"><div class="vch"><b>${esc(tx("vis"))}<small>${esc(f)}</small></b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div><div class="vcl">${
  [...P].map(([l,N])=>{const g=l?por(s,l):{p:{}};return`<section class="vlg"><p class="idq">${l?cara(s,g):""}<span>${l?esc(nom(g.p))+" · ":""}${esc(plu("v",N.length))}</span></p>${N.slice(0,8).map(n=>`<button class="vll" style="--q:${l?pcColor(s,l):"var(--mut)"}" data-a="vlir" data-id="${esc(n.hoja)}" data-v="${n.i}" dir="auto">${esc(n.v)}</button>`).join("")}${N.length>8?`<p class="idn">${esc(tx("mas",{n:N.length-8}))}</p>`:""}</section>`}).join("")}${
  r.Q.length?`<section class="vlg"><p class="idq"><span>${esc(tx("qu"))}</span></p>${r.Q.slice(0,6).map(v=>`<p class="vlq" dir="auto">${esc(v)}</p>`).join("")}${r.Q.length>6?`<p class="idn">${esc(tx("mas",{n:r.Q.length-6}))}</p>`:""}</section>`:""}${
  r.dec?fila(' data-a="comlist"',ic("coment"),esc(plu("d",r.dec))):""}${r.en.map(e=>fila(' data-a="enclist"',ic("tick"),esc(tx("te",{q:e.texto})))).join("")}${r.com?fila(' data-a="comlist"',ic("coment"),esc(plu("c",r.com)+(r.comAut&&r.comAut.length?" · "+tx("comDe",{q:r.comAut.map(u=>nom(deU(s,u).p)).join(", ")}):""))):""}${
  r.mz?fila(' data-a="vlmezcla"',ic("wave"),esc(tx("mezN",{q:nom(deU(s,s._pc.mezcla_by).p)}))):""}${
  (r.pr||[]).map(q=>fila(` data-a="vlprop" data-v="${q.id}"`,ic("wave"),esc(tx("prDe",{q:nom(deU(s,q.autor).p)}))+(q.nota?" · "+esc(q.nota):""))).join("")}${
  [...r.yoL.map(l=>tx("ent",{q:nom(por(s,l).p)})),...r.sa.map(l=>tx("sal",{q:nom(por(s,l).p)})),...(r.tr?[tx("pis")]:[])].map(x=>`<p class="vlo" dir="auto">${esc(x)}</p>`).join("")}</div></div>`};
function ir(s,id,i,v){const h=s.sheets.find(x=>x.id===id);if(!h)return;const k=s.sheets.indexOf(h);if(V.sheet!==k){V.sheet=k;V.pn="";render()}
 setTimeout(()=>{const ta=$("#ta"),g=$("#com");if(!ta||song()!==s)return;const T=ta.textContent.split("\n");if((T[i]||"").trim()!==v)i=comenta.sitio(T,v,i);if(i<0)return;let o=0;for(let j=0;j<i;j++)o+=T[j].length+1;const R=mkReader(ta).rects(o,o+Math.max(1,T[i].length));if(!R[0])return;
  const sc=ta.parentElement,y=ta.offsetTop+R[0].c;sc.scrollTo({top:Math.max(0,y-90),behavior:RMQ.matches?"auto":"smooth"});const p=document.querySelector(".paper"),r=p&&p.getBoundingClientRect();if(r&&(r.top>innerHeight*.6||r.top<0))p.scrollIntoView({block:"start",behavior:RMQ.matches?"auto":"smooth"});
  if(g){const f=document.createElement("i");f.className="vlz";f.style.top=(ta.offsetTop+R[0].c-17)+"px";f.style.height=(R[R.length-1].c-R[0].c+34)+"px";ta.parentElement.appendChild(f);setTimeout(()=>f.remove(),2400)}},V.sheet===k?60:260)}
window.vlIr=ir;window.vlCompara=compara;
Object.assign(A,{
 vlmezcla:()=>{const s=song();V.modal=false;modal();if(s&&window.pcAbrePropuestas)pcAbrePropuestas(s.id)},
 vlprop:(id,v)=>{const s=song();V.modal=false;modal();if(s&&window.pcAbrePropuestas)pcAbrePropuestas(s.id,v)},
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

{const e=document.createElement("script");e.src="./escucha.js";document.head.appendChild(e)}
