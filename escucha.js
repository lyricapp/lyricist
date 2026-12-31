(()=>{"use strict";
if(typeof PC==="undefined"||typeof document==="undefined"||window.__escMez)return;
window.__escMez=1;
const X={
 ti:["Escuchar mezcla","Listen to the mix","听混音","استمع إلى المزيج","Dengar mix","Écouter le mix","Ascolta il mix"],
 de:["Solo se escucha aquí, en el reproductor. No se abre el mezclador ni se descarga.","It only plays here, in the player. The mixer does not open and nothing downloads.","只能在此播放器中收听。不会打开调音台，也不会下载。","يُسمَع هنا فقط في المشغّل. لا يُفتح الخلاط ولا يُنزَّل شيء.","Hanya diputar di sini, di pemutar. Mixer tidak terbuka dan tidak ada unduhan.","Lecture ici seulement, dans le lecteur. Le mixeur ne s’ouvre pas et rien ne se télécharge.","Si ascolta solo qui, nel lettore. Il mixer non si apre e non si scarica nulla."],
 pe:["Quién puede escucharla","Who can listen","谁可以收听","من يمكنه الاستماع","Siapa yang bisa mendengar","Qui peut l’écouter","Chi può ascoltarlo"],
 co:["Compartir mezcla","Share the mix","分享混音","مشاركة المزيج","Bagikan mix","Partager le mix","Condividi il mix"],
 ac:["Actualizar mezcla","Update the mix","更新混音","تحديث المزيج","Perbarui mix","Mettre à jour le mix","Aggiorna il mix"],
 re:["Retirar mezcla","Remove the mix","撤下混音","إزالة المزيج","Tarik mix","Retirer le mix","Rimuovi il mix"],
 ok:["Mezcla compartida.","Mix shared.","混音已分享。","تمت مشاركة المزيج.","Mix dibagikan.","Mix partagé.","Mix condiviso."],
 qu:["Mezcla retirada.","Mix removed.","混音已撤下。","أُزيل المزيج.","Mix ditarik.","Mix retiré.","Mix rimosso."],
 pr:["Preparando la mezcla…","Preparing the mix…","正在准备混音…","جارٍ تجهيز المزيج…","Menyiapkan mix…","Préparation du mix…","Preparazione del mix…"],
 ha:["Abre Mezclar, prepara la mezcla con Exportar y vuelve aquí para compartirla.","Open Mix, prepare the mix with Export, then come back here to share it.","打开混音，用导出准备好，再回来分享。","افتح المزج وجهّزه بالتصدير ثم عد هنا لمشاركته.","Buka Mix, siapkan dengan Ekspor, lalu kembali ke sini untuk membagikannya.","Ouvre Mixer, prépare le mix avec Exporter, puis reviens ici pour le partager.","Apri Mix, prepara il mix con Esporta, poi torna qui per condividerlo."],
 no:["Todavía no hay mezcla compartida.","No mix shared yet.","尚未分享混音。","لا يوجد مزيج مشترك بعد.","Belum ada mix yang dibagikan.","Aucun mix partagé pour l’instant.","Nessun mix condiviso ancora."],
 er:["No se pudo. Comprueba la conexión e inténtalo otra vez.","It didn’t work. Check your connection and try again.","未能完成。检查网络后重试。","تعذّر ذلك. تحقّق من الاتصال وحاول مجددًا.","Tidak bisa. Periksa koneksi dan coba lagi.","Impossible. Vérifie ta connexion et réessaie.","Non è riuscito. Controlla la connessione e riprova."],
 pl:["Reproducir la mezcla","Play the mix","播放混音","تشغيل المزيج","Putar mix","Lire le mix","Riproduci il mix"],
 pa:["Pausar la mezcla","Pause the mix","暂停混音","إيقاف المزيج مؤقتًا","Jeda mix","Mettre le mix en pause","Metti in pausa il mix"],
 fe:["Compartida el","Shared on","分享于","تمت مشاركتها في","Dibagikan pada","Partagé le","Condiviso il"]};
const x=k=>{const l=(typeof S!=="undefined"&&S.lang)|0;return X[k][l>=0&&l<7?l:0]};
const rpc=async(n,a)=>{const r=await pcCli().rpc(n,a);if(r.error)throw r.error;return r.data};
let abierto=null,estado=null,au=null,ocupado=false,auPath="",auHora=0,auReintento=false;
const nombre=(s,u)=>{const m=(s._pc.gente||[]).find(q=>q.uid===u),p=m&&m.p||{};return p.name||(p.handle?"@"+p.handle:"")||"—"};
const tiempo=v=>{v=Math.max(0,Math.floor(v||0));return Math.floor(v/60)+":"+String(v%60).padStart(2,"0")};
const fechaMezcla=()=>{const m=estado&&estado.path&&String(estado.path).match(/-(\d{13})\.mp3$/);if(!m)return"";const d=new Date(+m[1]);if(isNaN(d)||d.getTime()>Date.now()+86400000)return"";try{return x("fe")+" "+new Intl.DateTimeFormat(document.documentElement.lang||undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(d)}catch(_){return""}};
function paraAudio(){if(au){au.onplay=au.onpause=au.onended=au.ontimeupdate=au.onloadedmetadata=au.onerror=null;au.pause();au.removeAttribute("src");au.load&&au.load();au=null}auPath="";auHora=0;auReintento=false}
function cierra(){paraAudio();const e=document.getElementById("escmez");if(e)e.remove();abierto=null;estado=null}
async function trae(s){estado=await rpc("pc_mezcla_estado",{p_id:s.id});return estado}
function pinta(s){
 const viejo=document.getElementById("escmez");if(viejo)viejo.remove();
 const e=document.createElement("div");e.id="escmez";
 e.style.cssText="position:fixed;inset:0;z-index:120;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)";
 const miembros=estado&&estado.invitante?(estado.miembros||[]):[];
 e.innerHTML=`<div class="sheet vcs" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(x("ti"))}" style="width:min(560px,100%);max-height:88dvh;overflow:auto">
  <div class="vch"><b>${esc(x("ti"))}</b><button class="ib" data-em="x" aria-label="×">${ic("x")}</button></div>
  <p class="idn">${esc(x("de"))}</p>
  ${fechaMezcla()?`<p class="idn">${esc(fechaMezcla())}</p>`:""}
  ${estado&&estado.puedo?`<div class="row" style="align-items:center;gap:10px;padding:8px 2px">
    <button class="ib" data-em="play" aria-label="${esc(x("pl"))}">${ic("play")}</button>
    <input type="range" min="0" max="1000" value="0" data-em="pos" aria-label="${esc(x("ti"))}" style="flex:1;min-width:0">
    <span class="mut" data-em="tm" dir="ltr">0:00</span></div>`:`<p class="idn">${esc(x("no"))}</p>`}
  ${miembros.length?`<h4>${esc(x("pe"))}</h4>${miembros.map(m=>`<div class="row" style="align-items:center;justify-content:space-between;gap:12px;padding:7px 2px">
    <span dir="auto" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nombre(s,m.user_id))}</span>
    <button class="pill${m.escucha?" on":""}" role="switch" aria-checked="${!!m.escucha}" aria-label="${esc(x("ti"))}: ${esc(nombre(s,m.user_id))}" data-em="permiso" data-u="${m.user_id}">${ic(m.escucha?"check":"x")}</button></div>`).join("")}`:""}
  ${estado&&estado.invitante?`<div class="row idb" style="flex-wrap:wrap;gap:8px">
    <button class="pill pri2" data-em="comparte">${ic("share")}${esc(x(estado.hay?"ac":"co"))}</button>
    ${estado.hay?`<button class="pill" data-em="retira">${ic("trash")}${esc(x("re"))}</button>`:""}</div>`:""}
 </div>`;
 e.addEventListener("click",ev=>{if(ev.target===e)cierra()});
 e.querySelector('[data-em="x"]').onclick=cierra;
 e.querySelectorAll('[data-em="permiso"]').forEach(b=>b.onclick=async()=>{
  if(ocupado)return;ocupado=true;b.disabled=true;
  const m=(estado.miembros||[]).find(q=>q.user_id===b.dataset.u);
  try{await rpc("pc_mezcla_permiso",{p_id:s.id,p_user:b.dataset.u,p_si:!(m&&m.escucha)});await trae(s);pinta(s)}
  catch(_){msgErr(x("er"));b.disabled=false}
  ocupado=false;
 });
 const bc=e.querySelector('[data-em="comparte"]');if(bc)bc.onclick=()=>comparte(s,bc);
 const br=e.querySelector('[data-em="retira"]');if(br)br.onclick=async()=>{
  if(ocupado)return;ocupado=true;br.disabled=true;
  try{const vieja=await rpc("pc_mezcla_quitar",{p_id:s.id});
   if(vieja&&vieja.indexOf(UID+"/")===0)await pcCli().storage.from("audios").remove([vieja]).catch(()=>{});
   paraAudio();await trae(s);msgOk(x("qu"));pinta(s)}
  catch(_){msgErr(x("er"));br.disabled=false}
  ocupado=false;
 };
 const bp=e.querySelector('[data-em="play"]');if(bp){bp.onclick=()=>reproduce(s,bp,e);enlaza(s,bp,e)}
 document.body.appendChild(e);
 const foco=e.querySelector(".sheet");if(foco)foco.focus({preventScroll:true});
}
function enlaza(s,b,e){
 const pos=e.querySelector('[data-em="pos"]'),tm=e.querySelector('[data-em="tm"]');
 const marca=()=>{if(b.isConnected){const sonando=au&&!au.paused;b.innerHTML=ic(sonando?"pause":"play");b.setAttribute("aria-label",x(sonando?"pa":"pl"))}};
 const pintaTiempo=()=>{if(!au)return;if(pos&&au.duration&&document.activeElement!==pos)pos.value=Math.round(au.currentTime/au.duration*1000);if(tm)tm.textContent=tiempo(au.currentTime)+" / "+tiempo(au.duration);if(pos)pos.setAttribute("aria-valuetext",tiempo(au.currentTime)+" / "+tiempo(au.duration))};
 if(au){au.onplay=marca;au.onpause=marca;au.onended=marca;au.ontimeupdate=pintaTiempo;au.onloadedmetadata=pintaTiempo;au.onerror=()=>{if(!auReintento){auReintento=true;auHora=0;reproduce(s,b,e,true)}else msgErr(x("er"))};marca();pintaTiempo()}
 if(pos){pos.addEventListener("input",()=>{if(au&&au.duration){au.currentTime=pos.value/1000*au.duration;pintaTiempo()}});pos.addEventListener("change",()=>pos.blur())}
}
async function urlFresca(s){
 const est=await trae(s);if(!est.puedo||!est.path)throw 0;
 const r=await pcCli().storage.from("audios").createSignedUrl(est.path,120);
 if(r.error||!r.data||!r.data.signedUrl)throw r.error||0;
 return{path:est.path,url:r.data.signedUrl};
}
async function blobMezcla(s){
 const M=window.MESA;
 if(M&&M.ex&&M.ex.ph==="ok"&&M.ex.b&&M.sid===s.id)return M.ex.b;
 if(M&&typeof V!=="undefined"&&V.modal==="takes"&&window.A&&A.mzexp){
  if(!(M.ex&&M.ex.ph))A.mzexp();
  for(let i=0;i<240;i++){await new Promise(r=>setTimeout(r,500));
   if(M.ex&&M.ex.ph==="ok"&&M.ex.b)return M.ex.b;
   if(!M.ex||!M.ex.ph)break}
 }
 return null;
}
async function comparte(s,b){
 if(ocupado)return;ocupado=true;b.disabled=true;const antes=b.innerHTML;b.innerHTML=esc(x("pr"));
 try{
  const blob=await blobMezcla(s);
  if(!blob){msgErr(x("ha"));return}
  if(blob.size>52428800)throw 0;
  const vieja=estado&&estado.path&&estado.path.indexOf(UID+"/")===0?estado.path:"";
  const path=UID+"/pc-mezcla-"+s.id+"-"+Date.now()+".mp3";
  const up=await pcCli().storage.from("audios").upload(path,blob,{contentType:"audio/mpeg",upsert:false});
  if(up.error)throw up.error;
  try{await rpc("pc_mezcla_poner",{p_id:s.id,p_path:path,p_size:blob.size})}
  catch(err){await pcCli().storage.from("audios").remove([path]).catch(()=>{});throw err}
  if(vieja&&vieja!==path)await pcCli().storage.from("audios").remove([vieja]).catch(()=>{});
  paraAudio();await trae(s);msgOk(x("ok"));pinta(s);
 }catch(_){msgErr(x("er"))}
 finally{ocupado=false;if(b.isConnected){b.disabled=false;b.innerHTML=antes}}
}
async function reproduce(s,b,e,forzar){
 try{
  if(au&&!au.paused&&!forzar){au.pause();return}
  const caduca=!au||forzar||Date.now()-auHora>90000;
  if(caduca){
   const donde=au?au.currentTime||0:0,sonaba=au&&!au.paused;
   const f=await urlFresca(s);
   if(!au||auPath!==f.path){paraAudio();au=new Audio(f.url);au.preload="auto";if(window.mediaOwn)mediaOwn(au,x("ti"))}
   else au.src=f.url;
   auPath=f.path;auHora=Date.now();enlaza(s,b,e);
   if(donde>0){const salta=()=>{try{au.currentTime=Math.min(donde,au.duration||donde)}catch(_){}};if(au.readyState>=1)salta();else au.addEventListener("loadedmetadata",salta,{once:true})}
   if(forzar&&!sonaba&&donde===0)return;
  }
  if(window.pause&&typeof playing!=="undefined"&&playing)pause();
  if(window.stopTake)stopTake();
  await au.play();auReintento=false;
 }catch(_){msgErr(x("er"))}
}
const escTag=()=>{try{const ti=(typeof song==="function"&&song()&&song().title)||"",ar=(typeof S!=="undefined"&&S.artist&&S.artist.name)||"";const F=(id,s)=>{if(!s)return[];const u=[1,255,254];for(const c of s){for(let i=0;i<c.length;i++){const v=c.charCodeAt(i);u.push(v&255,v>>8)}}const n=u.length;return[...id].map(c=>c.charCodeAt(0)).concat([n>>>24,n>>16&255,n>>8&255,n&255,0,0],u)};const b=F("TIT2",ti).concat(F("TPE1",ar)),n=b.length;return new Uint8Array([73,68,51,3,0,0,n>>21&127,n>>14&127,n>>7&127,n&127].concat(b))}catch(_){return new Uint8Array(0)}};
const escLame=()=>window.lamejs&&lamejs.Mp3Encoder?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.crossOrigin="anonymous";s.src="./mp3enc.js";s.onload=()=>window.lamejs&&lamejs.Mp3Encoder?ok():no(new Error("lame"));s.onerror=no;document.head.appendChild(s)});
async function escMp3(b){
 let buf=b;const OK=[8000,11025,12000,16000,22050,24000,32000,44100,48000];
 if(!OK.includes(buf.sampleRate)){const oc=new OfflineAudioContext(Math.min(2,buf.numberOfChannels),Math.ceil(buf.duration*44100),44100);const src=oc.createBufferSource();src.buffer=buf;src.connect(oc.destination);src.start();buf=await oc.startRendering()}
 await escLame();
 const ch=Math.min(2,buf.numberOfChannels),enc=new lamejs.Mp3Encoder(ch,buf.sampleRate,320);
 const L=buf.getChannelData(0),R=ch>1?buf.getChannelData(1):L,parts=[escTag()],step=1152*32;
 const li=new Int16Array(step),ri=new Int16Array(step);
 for(let o=0;o<buf.length;o+=step){
  const m=Math.min(step,buf.length-o);
  for(let i=0;i<m;i++){let v=L[o+i]*32767;li[i]=v>32767?32767:v<-32768?-32768:v;v=R[o+i]*32767;ri[i]=v>32767?32767:v<-32768?-32768:v}
  const d=enc.encodeBuffer(li.subarray(0,m),ri.subarray(0,m));if(d.length)parts.push(new Uint8Array(d));
  await new Promise(r=>setTimeout(r,0));
 }
 const f=enc.flush();if(f.length)parts.push(new Uint8Array(f));
 return new Blob(parts,{type:"audio/mpeg"});
}
const escInstala=()=>{if(typeof window.mqMp3!=="function"||window.__escMp3)return false;window.__escMp3=1;const mq0=window.mqMp3;window.mqMp3=async b=>{try{return await escMp3(b)}catch(_){return mq0(b)}};return true};
if(!escInstala()){let escN=0;const escT=setInterval(()=>{if(escInstala()||++escN>120)clearInterval(escT)},250)}
async function abre(id){
 const s=PC.get(id);if(!s||!s._pc||s._pc.status!=="active")return;
 abierto=id;
 try{await trae(s);if(abierto===id)pinta(s)}catch(_){msgErr(x("er"))}
}
const bar0=window.pcBar;
if(typeof bar0==="function"){
 window.pcBar=s=>{
  const h=bar0(s);
  if(!s||!s._pc||s._pc.status!=="active"||!(window.esPro&&esPro()))return h;
  if(h.indexOf('data-a="escmez"')>=0)return h;
  const boton=`<button class="ib" data-a="escmez" data-id="${s.id}" aria-label="${esc(x("ti"))}" title="${esc(x("ti"))}">${ic("wave")}</button>`;
  return h.indexOf('<span class="pcacts">')>=0
    ?h.replace('<span class="pcacts">',()=>boton+'<span class="pcacts">')
    :h+boton;
 };
}
if(window.A)A.escmez=id=>abre(id);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&abierto)cierra()});
})();
