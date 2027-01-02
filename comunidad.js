(function(){
"use strict";
if(typeof document==="undefined")return;
const X={
 t:["Comunidad","Community","社区","المجتمع","Komunitas","Communauté","Comunità"],
 para:["Mensajes de {n} para sus seguidores","Messages from {n} for their followers","{n} 给关注者的消息","رسائل {n} لمتابعيه","Pesan {n} untuk pengikutnya","Messages de {n} pour ses abonnés","Messaggi di {n} per i suoi follower"],
 honesto:["No es un chat privado: tu mensaje lo ven todos tus seguidores y sus respuestas se ven en la comunidad.","This is not a private chat: all your followers see your message and their replies are visible in the community.","这不是私聊：所有关注者都能看到你的消息，他们的回复在社区中可见。","ليست محادثة خاصة: يرى جميع متابعيك رسالتك وتظهر ردودهم في المجتمع.","Ini bukan obrolan pribadi: semua pengikutmu melihat pesanmu dan balasan mereka terlihat di komunitas.","Ce n’est pas un chat privé : tous tes abonnés voient ton message et leurs réponses sont visibles dans la communauté.","Non è una chat privata: tutti i tuoi follower vedono il messaggio e le loro risposte sono visibili nella comunità."],
 ph:["Escribe para tus seguidores","Write to your followers","写给你的关注者","اكتب لمتابعيك","Tulis untuk pengikutmu","Écris à tes abonnés","Scrivi ai tuoi follower"],
 phr:["Responder en la comunidad","Reply in the community","在社区中回复","الرد في المجتمع","Balas di komunitas","Répondre dans la communauté","Rispondi nella comunità"],
 env:["Enviar","Send","发送","إرسال","Kirim","Envoyer","Invia"],
 vacio:["Todavía no hay mensajes. Cuando {n} escriba, lo verás aquí.","No messages yet. When {n} writes, you will see it here.","还没有消息。{n} 发布后会显示在这里。","لا رسائل بعد. عندما يكتب {n} ستراها هنا.","Belum ada pesan. Saat {n} menulis, kamu akan melihatnya di sini.","Pas encore de messages. Quand {n} écrira, tu le verras ici.","Ancora nessun messaggio. Quando {n} scriverà, lo vedrai qui."],
 sigue:["Sigue a {n} para entrar en su comunidad.","Follow {n} to join their community.","关注 {n} 即可加入其社区。","تابع {n} للانضمام إلى مجتمعه.","Ikuti {n} untuk bergabung dengan komunitasnya.","Suis {n} pour rejoindre sa communauté.","Segui {n} per entrare nella sua comunità."],
 tu:["Tú","You","你","أنت","Kamu","Toi","Tu"],
 borra:["Borrar","Delete","删除","حذف","Hapus","Supprimer","Elimina"],
 seguro:["¿Borrar?","Delete?","删除？","حذف؟","Hapus?","Supprimer ?","Eliminare?"],
 gusta:["Me gusta","Like","喜欢","يعجبني","Suka","J’aime","Mi piace"],
 hecho:["Mensaje enviado a tus seguidores","Message sent to your followers","消息已发给你的关注者","أُرسلت الرسالة إلى متابعيك","Pesan terkirim ke pengikutmu","Message envoyé à tes abonnés","Messaggio inviato ai tuoi follower"],
 muchos:["Demasiados mensajes hoy. Prueba mañana.","Too many messages today. Try tomorrow.","今天消息太多了，明天再试。","رسائل كثيرة اليوم. جرّب غدًا.","Terlalu banyak pesan hari ini. Coba besok.","Trop de messages aujourd’hui. Réessaie demain.","Troppi messaggi oggi. Riprova domani."],
 perfil:["Activa tu perfil público para escribir a tus seguidores.","Turn on your public profile to write to your followers.","开启公开主页后才能给关注者发消息。","فعّل ملفك العام للكتابة لمتابعيك.","Aktifkan profil publikmu untuk menulis ke pengikutmu.","Active ton profil public pour écrire à tes abonnés.","Attiva il profilo pubblico per scrivere ai tuoi follower."],
 err:["No se ha podido. Prueba otra vez.","It did not work. Try again.","未能完成，请重试。","لم ينجح الأمر. حاول مجددًا.","Tidak berhasil. Coba lagi.","Ça n’a pas marché. Réessaie.","Non ha funzionato. Riprova."],
 cargando:["Cargando…","Loading…","加载中…","جارٍ التحميل…","Memuat…","Chargement…","Caricamento…"]};
const tx=(k,q)=>{let s=X[k][S.lang|0]||X[k][0];return q==null?s:s.replace("{n}",q)};
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let D=null,ocupado=false,borrando="";
const hora=t=>{const d=new Date(t),h=new Date(),o={hour:"2-digit",minute:"2-digit"};
 if(d.toDateString()!==h.toDateString())Object.assign(o,{day:"numeric",month:"short"});
 return d.toLocaleString(typeof LC!=="undefined"?LC[S.lang|0]:undefined,o)};
const falla=e=>{const s=String((e&&e.message)||e||"");
 msgErr(/comunidad_muchos/.test(s)?tx("muchos"):/comunidad_perfil|comunidad_oyente/.test(s)?tx("perfil"):tx("err"))};
async function carga(){if(!D)return;
 try{const r=await window.lyricSB.rpc("comunidad_leer",{p_artista:D.artista});
  if(r.error)throw r.error;D.datos=r.data;D.fallo=false;
  window.lyricSB.rpc("comunidad_marcar_leido",{p_artista:D.artista}).then(()=>{},()=>{});
 }catch(e){D.fallo=true}
 if(V.modal==="comunidad")modal()}
const resp=q=>q.map(r=>`<div class="cmr"><small><b dir="auto">${E(r.autor===UID?tx("tu"):r.nombre||(r.handle?"@"+r.handle:""))}</b> · ${E(hora(r.created_at))}</small><p dir="auto">${E(r.texto)}</p>${r.autor===UID||D.datos.soy_artista?`<button type="button" class="cmx" data-a="cmborra" data-v="respuesta:${r.id}">${E(borrando==="respuesta:"+r.id?tx("seguro"):tx("borra"))}</button>`:""}</div>`).join("");
const hoja=m=>{if(!D){m.innerHTML="";return}
 const nombre=D.nombre||"";
 let cuerpo;
 if(!D.datos&&!D.fallo)cuerpo=`<p class="mut">${tx("cargando")}</p>`;
 else if(D.fallo)cuerpo=`<p class="mut">${tx("sigue",E(nombre))}</p>`;
 else if(!D.datos.mensajes.length)cuerpo=`<p class="mut">${tx("vacio",E(nombre))}</p>`;
 else cuerpo=D.datos.mensajes.map(q=>`<article class="cmm"><small>${E(hora(q.created_at))}</small><p dir="auto">${E(q.texto)}</p><div class="cmf"><button type="button" class="pill cmg${q.reaccione?" on":""}" data-a="cmgusta" data-v="${q.id}" aria-pressed="${!!q.reaccione}" aria-label="${E(tx("gusta"))}">${typeof ic==="function"?ic("heart"):""}<span>${q.reacciones||""}</span></button>${D.datos.soy_artista?`<button type="button" class="cmx" data-a="cmborra" data-v="mensaje:${q.id}">${E(borrando==="mensaje:"+q.id?tx("seguro"):tx("borra"))}</button>`:""}</div><div class="cmrs">${resp(q.respuestas||[])}</div><div class="cme"><textarea rows="1" maxlength="500" dir="auto" data-cmresp="${q.id}" placeholder="${E(tx("phr"))}" aria-label="${E(tx("phr"))}"></textarea><button type="button" class="pri cms" data-a="cmresp" data-v="${q.id}">${tx("env")}</button></div></article>`).join("");
 const escribe=D.datos&&D.datos.soy_artista?`<div class="cmn"><p class="mut">${tx("honesto")}</p><textarea rows="3" maxlength="1000" dir="auto" id="cmnuevo" placeholder="${E(tx("ph"))}" aria-label="${E(tx("ph"))}"></textarea><button type="button" class="pri cms" data-a="cmpublica">${tx("env")}</button></div>`:"";
 m.innerHTML=`<div class="sheet cmsheet"><div class="cmh"><button type="button" class="ib" data-a="mclose" aria-label="×">${typeof ic==="function"?ic("x"):"×"}</button><div><h3>${tx("t")}</h3><p class="mut">${tx("para",E(nombre))}</p></div></div>${escribe}<div class="cmlista">${cuerpo}</div></div>`};
window.IDM=Object.assign(window.IDM||{},{comunidad:hoja});
window.comunidadAbre=(artista,nombre)=>{if(!artista||typeof GUEST!=="undefined"&&GUEST)return;
 D={artista,nombre:nombre||"",datos:null,fallo:false};borrando="";
 V.modal="comunidad";modal();carga()};
window.comunidadBoton=(artista,nombre,n)=>!artista?"":`<button type="button" class="pill" data-a="cmabre" data-v="${E(artista)}" data-n="${E(nombre||"")}">${tx("t")}${n?` <b>${n>99?"99+":n}</b>`:""}</button>`;
window.comunidadSinLeer=async()=>{try{const r=await window.lyricSB.rpc("comunidad_sin_leer");
 return r.error?[]:(r.data||[]).filter(q=>q.n>0)}catch(e){return[]}};
Object.assign(A,{
 cmabre:(id,v,b)=>comunidadAbre(v,b&&b.dataset.n),
 cmpublica:async()=>{if(ocupado||!D)return;const t=document.getElementById("cmnuevo");
  const texto=t?t.value.trim():"";if(!texto)return;ocupado=true;
  try{const r=await window.lyricSB.rpc("comunidad_publicar",{p_texto:texto});
   if(r.error)throw r.error;msgOk(tx("hecho"));await carga()}
  catch(e){falla(e)}finally{ocupado=false}},
 cmresp:async(id,v)=>{if(ocupado||!D)return;
  const t=document.querySelector(`[data-cmresp="${v}"]`);
  const texto=t?t.value.trim():"";if(!texto)return;ocupado=true;
  try{const r=await window.lyricSB.rpc("comunidad_responder",{p_mensaje:v,p_texto:texto});
   if(r.error)throw r.error;await carga()}
  catch(e){falla(e)}finally{ocupado=false}},
 cmgusta:async(id,v)=>{if(ocupado||!D||!D.datos)return;
  const q=D.datos.mensajes.find(x=>x.id===v);if(!q)return;ocupado=true;
  try{const r=await window.lyricSB.rpc("comunidad_reaccionar",{p_mensaje:v,p_si:!q.reaccione});
   if(r.error)throw r.error;q.reaccione=!q.reaccione;q.reacciones=r.data;modal()}
  catch(e){falla(e)}finally{ocupado=false}},
 cmborra:async(id,v)=>{if(borrando!==v){borrando=v;modal();
   setTimeout(()=>{if(borrando===v){borrando="";if(V.modal==="comunidad")modal()}},4000);return}
  borrando="";const p=v.split(":");
  try{const r=await window.lyricSB.rpc("comunidad_borrar",{p_tipo:p[0],p_id:p[1]});
   if(r.error)throw r.error;await carga()}
  catch(e){falla(e)}}
});
const kt=window.ixKindTxt;
if(kt)window.ixKindTxt=k=>k==="comunidad"?tx("t"):kt(k);
})();
