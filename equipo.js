/* Ajustes > Anuncios, en equipo. La sección solo existe para la cuenta fundadora y para quien ella designa. Quien está designado
   ve solo lo suyo y todo lo que envía pasa por revisión; el servidor lo exige igual, esto es solo la pantalla. */
(function(){
const T={
 env:["Enviar a revisión","Send for review","提交审核","إرسال للمراجعة","Kirim untuk ditinjau","Envoyer en révision"],
 enviado:["Enviado a revisión","Sent for review","已提交审核","أُرسل للمراجعة","Terkirim untuk ditinjau","Envoyé en révision"],
 pendiente:["En revisión","In review","审核中","قيد المراجعة","Sedang ditinjau","En révision"],
 rechazado:["No aprobado","Not approved","未通过","غير مقبول","Tidak disetujui","Non approuvée"],
 it:["Tus envíos","Your submissions","你的提交","إرسالاتك","Kirimanmu","Tes envois"],
 id:["Lyricist revisa cada anuncio antes de que salga en Explorar. Si cambias uno ya aprobado, vuelve a revisión.","Lyricist reviews every announcement before it appears in Explore. If you change an approved one, it goes back to review.","每条公告在探索页显示前都由 Lyricist 审核。修改已通过的公告后需重新审核。","تراجع Lyricist كل إعلان قبل ظهوره في الاستكشاف. إذا غيّرت إعلانًا مقبولًا يعود للمراجعة.","Lyricist meninjau setiap pengumuman sebelum tampil di Jelajahi. Jika kamu mengubah yang sudah disetujui, ia ditinjau lagi.","Lyricist vérifie chaque annonce avant sa sortie dans Explorer. Si tu en modifies une déjà approuvée, elle repasse en révision."],
 rt:["Por revisar","To review","待审核","للمراجعة","Perlu ditinjau","À vérifier"],
 rn:["{n} por revisar","{n} to review","{n} 条待审核","{n} للمراجعة","{n} perlu ditinjau","{n} à vérifier"],
 ab:["El botón lleva a:","The button goes to:","按钮跳转至：","يفتح الزر:","Tombol menuju:","Le bouton mène à :"],
 sb:["Sin botón","No button","无按钮","بدون زر","Tanpa tombol","Sans bouton"],
 fin:["Termina el {n}","Ends on {n}","{n} 结束","ينتهي في {n}","Berakhir {n}","Se termine le {n}"],
 ok:["Aprobar","Approve","通过","موافقة","Setujui","Approuver"],
 no:["No aprobar","Don’t approve","不通过","رفض","Tolak","Refuser"],
 mo:["Motivo (lo verá quien lo envió)","Reason (the sender will see it)","原因（提交者可见）","السبب (سيراه المُرسِل)","Alasan (akan dilihat pengirim)","Motif (visible par l’expéditeur)"],
 can:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler"],
 okd:["Aprobado. Ya sale en Explorar","Approved. It’s now in Explore","已通过，已在探索页显示","تمت الموافقة. يظهر الآن في الاستكشاف","Disetujui. Sudah tampil di Jelajahi","Approuvée. Elle est dans Explorer"],
 okp:["Aprobado. Está en pausa","Approved. It’s paused","已通过，目前暂停","تمت الموافقة. وهو متوقف مؤقتًا","Disetujui. Sedang dijeda","Approuvée. Elle est en pause"],
 nod:["No aprobado. Se lo hemos dicho","Not approved. We’ve let them know","未通过，已通知对方","مرفوض. تم إبلاغه","Tidak disetujui. Pengirim sudah diberi tahu","Refusée. La personne est prévenue"],
 cam:["Ha cambiado mientras lo mirabas. Revísalo otra vez.","It changed while you were looking. Please check it again.","内容刚刚有改动，请重新审核。","تغيّر أثناء مشاهدتك له. راجعه مرة أخرى.","Isinya berubah saat kamu melihatnya. Tinjau lagi.","Elle a changé pendant ta lecture. Vérifie-la de nouveau."],
 err:["No se pudo guardar. Inténtalo otra vez.","Could not save. Try again.","无法保存，请重试。","تعذر الحفظ. حاول مرة أخرى.","Tidak dapat menyimpan. Coba lagi.","Impossible d’enregistrer. Réessaie."],
 et:["Quién puede enviar anuncios","Who can send announcements","谁可以提交公告","من يمكنه إرسال الإعلانات","Siapa yang bisa mengirim pengumuman","Qui peut envoyer des annonces"],
 ed:["Solo les aparece esta sección y solo ven lo suyo. Nada sale sin tu aprobación.","They only get this section and only see their own. Nothing goes out without your approval.","他们只能看到此部分及自己的内容。未经你批准不会发布。","يظهر لهم هذا القسم فقط ويرون ما يخصهم فقط. لا يُنشر شيء دون موافقتك.","Mereka hanya melihat bagian ini dan miliknya sendiri. Tak ada yang tampil tanpa persetujuanmu.","Ils n’ont que cette section et ne voient que leurs envois. Rien ne sort sans ton accord."],
 bu:["Buscar por nombre o usuario","Search by name or username","按名称或用户名搜索","ابحث بالاسم أو المستخدم","Cari nama atau nama pengguna","Chercher par nom ou pseudo"],
 si:["Dar acceso a {n}","Give {n} access","授权给 {n}","منح {n} صلاحية","Beri akses ke {n}","Donner l’accès à {n}"],
 da:["Acceso dado","Access given","已授权","تم منح الصلاحية","Akses diberikan","Accès donné"],
 qu:["Quitar","Remove","移除","إزالة","Hapus","Retirer"],qd:["Acceso retirado","Access removed","已移除授权","أُزيلت الصلاحية","Akses dihapus","Accès retiré"],
 seg:["¿Seguro? Toca otra vez","Sure? Tap again","确定？再点一次","متأكد؟ اضغط مرة أخرى","Yakin? Ketuk lagi","Sûr ? Touche encore"],
 na:["Nadie más tiene acceso.","Nobody else has access.","没有其他人有权限。","لا أحد آخر لديه صلاحية.","Belum ada orang lain yang punya akses.","Personne d’autre n’a accès."],
 cu:["{p} en revisión · {a} aprobados","{p} in review · {a} approved","{p} 审核中 · {a} 已通过","{p} قيد المراجعة · {a} مقبول","{p} ditinjau · {a} disetujui","{p} en révision · {a} approuvées"],
 lim:["Ya hay 10 personas con acceso.","10 people already have access.","已有 10 人获得授权。","لدى 10 أشخاص صلاحية بالفعل.","Sudah ada 10 orang dengan akses.","10 personnes ont déjà accès."],
 tope:["Ya tienes 20 anuncios. Borra alguno para enviar otro.","You already have 20 announcements. Delete one to send another.","你已有 20 条公告，请先删除一条。","لديك 20 إعلانًا. احذف واحدًا أولًا.","Kamu sudah punya 20 pengumuman. Hapus satu dulu.","Tu as déjà 20 annonces. Supprimes-en une d’abord."],
 tope5:["Ya tienes 5 vídeos. Borra alguno para enviar otro.","You already have 5 videos. Delete one to send another.","你已有 5 个视频，请先删除一个。","لديك 5 فيديوهات. احذف واحدًا أولًا.","Kamu sudah punya 5 video. Hapus satu dulu.","Tu as déjà 5 vidéos. Supprimes-en une d’abord."],
 k_ad_invite:["te ha dado acceso a Anuncios","gave you access to Announcements","已授权你使用公告","منحك الوصول إلى الإعلانات","memberimu akses ke Pengumuman","t’a donné accès aux Annonces"],
 k_ad_rev:["ha enviado un anuncio a revisión:","sent an announcement for review:","提交了待审核公告：","أرسل إعلانًا للمراجعة:","mengirim pengumuman untuk ditinjau:","a envoyé une annonce à vérifier :"],
 k_ad_ok:["ha aprobado tu anuncio:","approved your announcement:","已通过你的公告：","وافقت على إعلانك:","menyetujui pengumumanmu:","a approuvé ton annonce :"],
 k_ad_no:["no ha aprobado tu anuncio:","did not approve your announcement:","未通过你的公告：","لم توافق على إعلانك:","tidak menyetujui pengumumanmu:","n’a pas approuvé ton annonce :"]};
const t=(k,o)=>{let s=(T[k]||[k])[typeof L==="number"&&L>=0&&L<6?L:0]||T[k][0];for(const x in o)s=s.split("{"+x+"}").join(o[x]);return s};
window.adeq=t;
const c=()=>window.lyricSB,$id=i=>document.getElementById(i),jefe=()=>AD.admin===true;
const persona=u=>(AD.eq||[]).find(p=>p.user_id===u),nom=p=>p?(p.name||(p.handle?"@"+p.handle:"")):"";
/* en la lista: de quién es (solo la cuenta fundadora lo recibe) y el motivo si no se aprobó */
window.adQuien=r=>(jefe()&&r.created_by&&persona(r.created_by)?`<small class="eqde" dir="auto">${esc(nom(persona(r.created_by)))}</small>`:"")+(r.estado==="rechazado"&&r.motivo?`<small class="eqmo" dir="auto">${esc(r.motivo)}</small>`:"");
let pide=0;
async function equipo(){if(!jefe()||!c())return;const y=++pide;try{const r=await c().rpc("anuncio_equipo");if(r.error)throw r.error;if(y!==pide)return;AD.eq=r.data||[]}catch(e){AD.eq=AD.eq||[]}AD.eqT=Date.now()}
/* cuántos esperan, en la lista de Ajustes */
window.adRevBadge=()=>{if(!jefe())return"";if(!AD.eqT||Date.now()-AD.eqT>6e4){AD.eqT=Date.now();const a=pend();equipo().then(()=>{if(pend()!==a&&V.name==="settings"&&!V.sset)render()})}const n=pend();return n?t("rn",{n}):""};
const pend=()=>(AD.eq||[]).reduce((n,p)=>n+(p.pendientes||0),0);
window.adEquipoAntes=()=>jefe()?`<div id="eqrev"></div>`:`<div class="card eqint"><b>${esc(t("it"))}</b><p class="mut">${esc(t("id"))}</p></div>`;
window.adEquipoDespues=()=>{if(!jefe())return"";setTimeout(()=>{busca();equipo().then(()=>{lista();if(window.adEquipoPinta)adEquipoPinta(1);tambien()})},0);
 return `<div class="card eqq"><b>${esc(t("et"))}</b><p class="mut">${esc(t("ed"))}</p><label class="fl"><input id="eqb" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(t("bu"))}" aria-label="${esc(t("bu"))}"></label><div id="eqr"></div><div id="eql"><p class="mut">…</p></div></div>`};
/* los nombres llegan después que las listas */
const tambien=()=>{if((AD.eq||[]).length){try{window.adAdminLoad&&$id("adlist")&&adAdminLoad()}catch(e){}window.banLista&&$id("banlist")&&banLista()}};
function busca(){const i=$id("eqb"),r=$id("eqr");if(!i||!window.evUserSearch)return;
 evUserSearch(i,r,{excludeTaken:false,onPick:p=>{r.innerHTML=`<button type="button" class="pri eqsi">${ic("check")}<span dir="auto">${esc(t("si",{n:p.name||"@"+p.handle}))}</span></button>`;
  r.firstChild.onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;try{const q=await c().rpc("anuncio_gestor_poner",{p_handle:p.handle});if(q.error)throw q.error;r.innerHTML="";msgOk(t("da"));await equipo();lista()}catch(e){b.disabled=false;msgErr(/demasiados/.test(e&&e.message||"")?t("lim"):t("err"))}}}})}
function lista(){const h=$id("eql");if(!h)return;const a=(AD.eq||[]).filter(p=>p.gestor);
 h.innerHTML=a.length?a.map(p=>`<div class="evprow"><span class="sm1"><b dir="auto">${esc(nom(p)||"—")}</b><span class="mut">${p.handle?`<bdi>@${esc(p.handle)}</bdi> · `:""}${esc(t("cu",{p:p.pendientes,a:p.publicados}))}</span></span><button type="button" class="pill" data-eqq="${esc(p.user_id)}">${esc(t("qu"))}</button></div>`).join(""):`<p class="mut">${esc(t("na"))}</p>`;
 h.querySelectorAll("[data-eqq]").forEach(b=>b.onclick=async()=>{if(!b.dataset.s){b.dataset.s=1;b.textContent=t("seg");setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=t("qu")}},4000);return}
  b.disabled=true;try{const q=await c().rpc("anuncio_gestor_quitar",{p_user:b.dataset.eqq});if(q.error)throw q.error;msgOk(t("qd"));await equipo();lista()}catch(e){b.disabled=false;msgErr(t("err"))}})}
/* cola de revisión: se ve la pieza tal como saldría, quién la envía y a dónde lleva */
const DN={reto:"destReto",perfil:"destPerfil",componer:"destComponer",instalar:"destInstalar"};let huella="";
window.adEquipoPinta=f=>{const h=$id("eqrev");if(!h)return;
 const q=[...(AD.rows||[]).map(r=>({r,v:false})),...(AD.vids||[]).map(r=>({r,v:true}))].filter(x=>x.r.estado==="pendiente").sort((a,b)=>Date.parse(a.r.updated_at)-Date.parse(b.r.updated_at));
 const k=q.map(x=>x.r.id+x.r.updated_at+nom(persona(x.r.created_by))).join()+L;if(h.firstChild?k===huella:!q.length)return;huella=k;h.innerHTML="";if(!q.length)return;
 const card=document.createElement("div");card.className="card eqrev";card.innerHTML=`<b>${esc(t("rt"))}</b>`;h.append(card);
 q.forEach(({r,v})=>{const d=document.createElement("div");d.className="eqit";const p=persona(r.created_by),de=String(r.destino||""),fin=r.termina_at?new Date(r.termina_at).toLocaleString(["es","en","zh","ar","id","fr"][L]||"es",{dateStyle:"medium",timeStyle:"short"}):"";
  d.innerHTML=`<p class="eqau"><b dir="auto">${esc(nom(p)||"—")}</b>${p&&p.handle&&p.name?` <span class="mut"><bdi>@${esc(p.handle)}</bdi></span>`:""}</p><div class="eqpv"></div>${v?`<p class="eqti" dir="auto">${esc(r.titulo)}</p>`:""}<p class="mut eqds">${r.boton&&de?`${esc(t("ab"))} <bdi>${esc(DN[de]?adx(DN[de]):de)}</bdi>`:esc(t("sb"))}${fin?"<br>"+esc(t("fin",{n:fin})):""}</p><div class="row eqbt"><button type="button" class="pri">${ic("check")}<span>${esc(t("ok"))}</span></button><button type="button" class="pill">${esc(t("no"))}</button></div>`;
  const pv=d.querySelector(".eqpv");if(v&&window.banPieza)pv.append(banPieza(r));else pv.innerHTML=`<div class="adcard" style="${aicCol(r.icono)}"><span class="adhs">${aic(r.icono)}</span><div class="adbd"><b dir="auto">${esc(r.titulo)}</b><p dir="auto">${esc(r.texto)}</p>${r.boton?`<span class="adgo"><span>${esc(r.boton)}</span>${ic("next","flip")}</span>`:""}</div></div>`;
  const bt=d.querySelector(".eqbt"),[si,no]=bt.children;
  const manda=async(ok,m,b)=>{b.disabled=true;try{const z=await c().rpc("anuncio_revisar",{p_id:r.id,p_video:v,p_visto:r.updated_at,p_ok:ok,p_motivo:m||""});if(z.error)throw z.error;
    if(z.data)msgOk(t(ok?r.activo?"okd":"okp":"nod"));else msgErr(t("cam"));AD.t=0;window.banOtra&&banOtra();await equipo();lista();tambien()}catch(e){b.disabled=false;msgErr(t("err"))}};
  si.onclick=()=>manda(true,"",si);
  no.onclick=()=>{const w=document.createElement("div");w.innerHTML=`<label class="fl">${esc(t("mo"))}<input maxlength="200"></label><div class="row eqbt"><button type="button" class="pill dgr">${esc(t("no"))}</button><button type="button" class="pill">${esc(t("can"))}</button></div>`;bt.hidden=true;bt.style.display="none";d.append(w);const [a,b]=w.querySelectorAll("button"),i=w.querySelector("input");i.focus();a.onclick=()=>manda(false,i.value,a);b.onclick=()=>{w.remove();bt.hidden=false;bt.style.display=""}};
  card.append(d)})};
/* campana: los cuatro avisos llevan a la sección */
const kt=window.ixKindTxt;window.ixKindTxt=k=>T["k_"+k]?t("k_"+k):kt?kt(k):"";
const n2=window.ix2Notice;window.ix2Notice=n=>{if(!n||!/^ad_/.test(n.kind||""))return n2?n2(n):false;
 if(!adVe()){AD.admin=null;adCheck()}V.name="settings";V.sset="ads";V.sdir="in";V.menu=false;render();scrollTo(0,0);return true};
})();
