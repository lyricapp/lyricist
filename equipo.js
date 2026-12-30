(function(){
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
