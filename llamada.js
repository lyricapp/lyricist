(function(){
"use strict";
if(typeof PC==="undefined"||typeof document==="undefined")return;
const X={ll:["Llamar","Call","通话","اتصال","Panggil","Appeler","Chiama"],
 en:["Entrar","Join","加入","انضمام","Gabung","Rejoindre","Entra"],
 te:["{n} está en llamada","{n} is on a call","{n} 正在通话","{n} في مكالمة","{n} sedang menelepon","{n} est en appel","{n} è in chiamata"],
 esp:["Llamando…","Calling…","正在呼叫…","جارٍ الاتصال…","Memanggil…","Appel…","Chiamata…"],
 con:["Conectando…","Connecting…","正在连接…","جارٍ التوصيل…","Menghubungkan…","Connexion…","Connessione…"],
 sin:["Recuperando la señal…","Getting the signal back…","正在恢复信号…","جارٍ استعادة الإشارة…","Memulihkan sinyal…","Récupération du signal…","Recupero del segnale…"],
 yo:["Tú","You","你","أنت","Kamu","Toi","Tu"],
 mu:["Silenciar mi micrófono","Mute my microphone","将我的麦克风静音","كتم ميكروفوني","Bisukan mikrofonku","Couper mon micro","Silenzia il mio microfono"],
 mn:["Activar mi micrófono","Unmute my microphone","打开我的麦克风","تشغيل ميكروفوني","Aktifkan mikrofonku","Activer mon micro","Attiva il mio microfono"],
 fin:["Colgar","Hang up","挂断","إنهاء المكالمة","Tutup telepon","Raccrocher","Riaggancia"],
 ir:["Volver a la canción","Back to the song","返回歌曲","العودة إلى الأغنية","Kembali ke lagu","Revenir à la chanson","Torna alla canzone"],
 gra:["Grabando: llamada en pausa","Recording: call paused","录音中：通话暂停","جارٍ التسجيل: المكالمة متوقفة","Merekam: panggilan dijeda","Enregistrement : appel en pause","Registrazione: chiamata in pausa"],
 gr2:["{n} está grabando","{n} is recording","{n} 正在录音","{n} يسجّل","{n} sedang merekam","{n} enregistre","{n} sta registrando"],
 aca:["La llamada ha terminado","The call has ended","通话已结束","انتهت المكالمة","Panggilan berakhir","L’appel est terminé","La chiamata è terminata"],
 lle:["La llamada está completa: caben siete personas","The call is full: up to seven people","通话已满：最多七人","المكالمة ممتلئة: سبعة أشخاص كحد أقصى","Panggilan penuh: maksimal tujuh orang","L’appel est complet : sept personnes maximum","La chiamata è completa: c’è posto per sette persone"],
 nad:["Aún no hay nadie más en esta canción","There’s nobody else in this song yet","这首歌还没有其他人","لا يوجد أحد آخر في هذه الأغنية بعد","Belum ada orang lain di lagu ini","Il n’y a encore personne d’autre dans cette chanson","Non c’è ancora nessun altro in questa canzone"],
 blo:["No puedes entrar en esta llamada","You can’t join this call","你无法加入此通话","لا يمكنك الانضمام إلى هذه المكالمة","Kamu tidak bisa bergabung ke panggilan ini","Tu ne peux pas rejoindre cet appel","Non puoi entrare in questa chiamata"],
 red:["No se pudo conectar. Revisa la conexión e inténtalo otra vez.","Couldn’t connect. Check your connection and try again.","无法连接。请检查网络后重试。","تعذّر الاتصال. تحقق من الشبكة وحاول مجددًا.","Tidak bisa terhubung. Periksa koneksi lalu coba lagi.","Connexion impossible. Vérifie ta connexion et réessaie.","Connessione non riuscita. Controlla la rete e riprova."],
 lla:["Te llama","is calling you","正在呼叫你","يتصل بك","meneleponmu","t’appelle","Ti chiama"],
 llg:["Te invita a su llamada","invites you to a call","邀请你加入通话","يدعوك إلى مكالمته","mengundangmu ke panggilannya","t’invite à son appel","Ti invita alla sua chiamata"],
 con2:["Contestar","Answer","接听","رد","Jawab","Répondre","Rispondi"],rec:["Rechazar","Decline","拒绝","رفض","Tolak","Refuser","Rifiuta"],
 nco:["No contesta","No answer","无人接听","لا يوجد رد","Tidak dijawab","Pas de réponse","Non risponde"],
 noq:["Ahora no puede hablar","Can’t talk right now","现在不方便接听","لا يمكنه التحدث الآن","Sedang tidak bisa bicara","Ne peut pas parler pour le moment","Ora non può parlare"],
 eno:["Esa persona no recibe llamadas tuyas","That person doesn’t take calls from you","对方不接受你的来电","هذا الشخص لا يستقبل مكالماتك","Orang itu tidak menerima panggilanmu","Cette personne ne reçoit pas tes appels","Questa persona non riceve chiamate da te"],
 eoc:["Está en otra llamada","On another call","正在通话中","في مكالمة أخرى","Sedang di panggilan lain","Déjà en appel","È in un’altra chiamata"],
 ees:["Ya has llamado varias veces. Prueba dentro de un rato.","You’ve called several times. Try again later.","你已呼叫多次，请稍后再试。","لقد اتصلت عدة مرات. حاول لاحقًا.","Kamu sudah menelepon beberapa kali. Coba lagi nanti.","Tu as déjà appelé plusieurs fois. Réessaie plus tard.","Hai già chiamato più volte. Riprova tra un po’."],
 epr:["Las llamadas aún no están activas en tu cuenta","Calls aren’t active on your account yet","你的账号尚未开通通话","المكالمات غير مفعّلة في حسابك بعد","Panggilan belum aktif di akunmu","Les appels ne sont pas encore actifs sur ton compte","Le chiamate non sono ancora attive nel tuo account"],
 mas:["Invitar a la llamada","Invite to the call","邀请加入通话","دعوة إلى المكالمة","Undang ke panggilan","Inviter à l’appel","Invita alla chiamata"],
 mav:["Nadie de quien sigues o con quien colaboras acepta llamadas tuyas por ahora.","Nobody you follow or work with accepts calls from you yet.","你关注或合作的人暂时都不接受你的来电。","لا أحد ممن تتابعهم أو تتعاون معهم يقبل مكالماتك حاليًا.","Belum ada orang yang kamu ikuti atau ajak kolaborasi yang menerima panggilanmu.","Aucune personne que tu suis ou avec qui tu collabores n’accepte tes appels pour l’instant.","Nessuno di chi segui o con cui collabori accetta chiamate da te per ora."],
 llm2:["Llamando a {n}","Calling {n}","正在呼叫 {n}","جارٍ الاتصال بـ {n}","Memanggil {n}","Appel de {n}","Chiamata a {n}"],
 per:["Ver el perfil","See the profile","查看主页","عرض الملف","Lihat profil","Voir le profil","Vedi il profilo"],
 aj:["Quién puede llamarte","Who can call you","谁可以呼叫你","من يمكنه الاتصال بك","Siapa yang bisa meneleponmu","Qui peut t’appeler","Chi può chiamarti"],
 ajd:["Elige una o varias opciones. Si no eliges ninguna, nadie puede llamarte. A quien bloquees no podrá nunca.","Pick one or more. If you pick none, nobody can call you. People you block never can.","可选一项或多项。不选则无人可以呼叫你。被你屏蔽的人永远不能。","اختر خيارًا أو أكثر. إن لم تختر شيئًا فلن يتصل بك أحد. ومن تحظره لن يتمكن أبدًا.","Pilih satu atau lebih. Jika tidak memilih, tak ada yang bisa meneleponmu. Orang yang kamu blokir tidak akan pernah bisa.","Choisis une ou plusieurs options. Sans choix, personne ne peut t’appeler. Les personnes bloquées ne le peuvent jamais.","Scegli una o più opzioni. Se non ne scegli nessuna, nessuno può chiamarti. Chi blocchi non potrà mai."],
 q_sigo:["Personas que sigo","People I follow","我关注的人","من أتابعهم","Orang yang kuikuti","Les personnes que je suis","Persone che seguo"],
 q_colabora:["Con quien colaboro","People I work with","与我合作的人","من أتعاون معهم","Rekan kolaborasiku","Mes collaborateurs","Con chi collaboro"],
 q_artistas:["Cualquier artista o productor","Any artist or producer","任何音乐人或制作人","أي فنان أو منتج","Artis atau produser mana pun","Tout artiste ou producteur","Qualsiasi artista o produttore"],
 q_oyentes:["Cualquier oyente","Any listener","任何听众","أي مستمع","Pendengar mana pun","Tout auditeur","Qualsiasi ascoltatore"],
 ajn:["Ahora mismo no puede llamarte nadie.","Nobody can call you right now.","目前无人可以呼叫你。","لا يمكن لأحد الاتصال بك الآن.","Saat ini tidak ada yang bisa meneleponmu.","Personne ne peut t’appeler pour l’instant.","Adesso non può chiamarti nessuno."],
 ajc:["Dentro de una canción compartida, quien colabora contigo puede llamar igualmente.","Inside a shared song, the people you work with can still call.","在共享歌曲中，合作者仍可发起通话。","داخل الأغنية المشتركة، يمكن لمن يتعاون معك الاتصال دائمًا.","Di dalam lagu bersama, rekan kolaborasi tetap bisa menelepon.","Dans une chanson partagée, tes collaborateurs peuvent toujours appeler.","Dentro una canzone condivisa, chi collabora con te può chiamare comunque."],
 av:["te ha llamado","called you","呼叫了你","اتصل بك","meneleponmu","t’a appelé","ti ha chiamato"],
 cam:["Encender la cámara","Turn camera on","打开摄像头","تشغيل الكاميرا","Nyalakan kamera","Activer la caméra","Accendi la fotocamera"],
 can:["Apagar la cámara","Turn camera off","关闭摄像头","إيقاف الكاميرا","Matikan kamera","Couper la caméra","Spegni la fotocamera"],
 gir:["Cambiar de cámara","Switch camera","切换摄像头","تبديل الكاميرا","Ganti kamera","Changer de caméra","Cambia fotocamera"],
 gra2:["Ampliar o reducir el vídeo","Enlarge or shrink the video","放大或缩小视频","تكبير الفيديو أو تصغيره","Perbesar atau perkecil video","Agrandir ou réduire la vidéo","Ingrandisci o riduci il video"],
 cno:["No se pudo abrir la cámara. Revisa su permiso en el navegador.","Couldn’t open the camera. Check its permission in your browser.","无法打开摄像头。请检查浏览器权限。","تعذّر فتح الكاميرا. تحقق من إذنها في المتصفح.","Kamera tidak bisa dibuka. Periksa izinnya di browser.","Impossible d’ouvrir la caméra. Vérifie son autorisation dans le navigateur.","Non è stato possibile aprire la fotocamera. Controlla il permesso nel browser."],
 inv:["Invitar a {n}","Invite {n}","邀请 {n}","دعوة {n}","Undang {n}","Inviter {n}","Invita {n}"],
 ivd:["Le hemos avisado: {n}","{n} has been notified","已通知 {n}","أُبلغ {n}","{n} sudah diberi tahu","Nous avons averti {n}","Avvisato: {n}"],
 sni:["Solo puedes entrar si te invitan","You can only join if you’re invited","受邀后才能加入","لا يمكنك الدخول إلا بدعوة","Kamu hanya bisa masuk jika diundang","Tu ne peux entrer que sur invitation","Puoi entrare solo se ti invitano"],
 otr:["Sigues la llamada en otro dispositivo","You’re on this call on another device","你已在另一台设备上通话","أنت في هذه المكالمة على جهاز آخر","Kamu sudah di panggilan ini di perangkat lain","Tu suis cet appel sur un autre appareil","Continui la chiamata su un altro dispositivo"]};
const x=(k,n)=>{const s=X[k][L]||X[k][0];return n==null?s:s.replace("{n}",()=>n)};
PCT.k_call=["te ha llamado en vuestra canción","called you in your song","在你们的歌曲中呼叫了你","اتصل بك في أغنيتكم","meneleponmu di lagu kalian","t’a appelé dans votre chanson","ti ha chiamato nella vostra canzone"];
const svg=d=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
 TEL=svg('<path d="M6.6 3.5h2.3a1.4 1.4 0 0 1 1.35 1l.8 2.9a1.4 1.4 0 0 1-.4 1.4L9.300 10a12.500 12.500 0 0 0 4.700 4.700l1.200-1.350a1.4 1.400 0 0 1 1.400-.4l2.900.8a1.400 1.400 0 0 1 1 1.350v2.300a2.300 2.300 0 0 1-2.500 2.300A15.800 15.800 0 0 1 4.300 6a2.300 2.300 0 0 1 2.300-2.500z"/>'),
 FIN=svg('<path d="M12 9.500c-3.300 0-6.300.9-8.500 2.500a1.700 1.700 0 0 0-.55 2l.75 1.700a1.400 1.400 0 0 0 1.700.78l2.500-.8a1.400 1.400 0 0 0 .95-1.200l.15-1.900a12.500 12.500 0 0 1 6 0l.15 1.900a1.400 1.400 0 0 0 .95 1.200l2.500.8a1.400 1.400 0 0 0 1.700-.78l.75-1.700a1.700 1.700 0 0 0-.55-2C18.300 10.400 15.300 9.500 12 9.500z"/>'),
 MIC=svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 MNO=svg('<path d="M15 9.500V6a3 3 0 0 0-5.700-1.300M9 9v2a3 3 0 0 0 4.500 2.600M5 11a7 7 0 0 0 11.200 5.600M19 11a7 7 0 0 1-.6 2.800M12 18v3M4 4l16 16"/>');
const CAM=svg('<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 10.800l5-2.800v8l-5-2.800z"/>'),CNO=svg('<path d="M8.500 6.500H13a2.500 2.500 0 0 1 2.500 2.500v1.800l5-2.800v8l-2-1.100M14.500 16.800a2.500 2.500 0 0 1-1.500.7H5.500A2.500 2.500 0 0 1 3 15V9a2.500 2.500 0 0 1 1.800-2.400M4 4l16 16"/>'),
 GIR=svg('<path d="M4 11a8 8 0 0 1 14-4.500L20 8.500M20 4v4.500h-4.500M20 13a8 8 0 0 1-14 4.500L4 15.500M4 20v-4.500h4.500"/>'),GRA=svg('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>');
const puede=()=>!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const yoDe=s=>s&&s._pc&&(s._pc.gente||[]).find(m=>m.uid===UID);
const esLee=s=>{const m=yoDe(s);return !!(m&&m.per==="lee")};
const leePuede=s=>{const m=yoDe(s);return !!(m&&m.per==="lee"&&m.estado==="active"&&m.acuerdo&&m.escucha===true)};
const puedeEntrar=s=>!!s&&!!s._pc&&(pcCom(s)||leePuede(s));
const vivoAcepta=(de,uid,seq,ultimo)=>!!de&&de===uid&&typeof seq==="number"&&seq>(ultimo||0);
window.ll552={leePuede,vivoAcepta};
const hms=t=>{t=Math.max(0,Math.floor(t/1000));const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=String(t%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+s:m+":"+s};
const nuevoSid=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(b=>b.toString(16).padStart(2,"0")).join("");
const rpc=async(n,a)=>{const r=await pcCli().rpc(n,a);if(r.error)throw r.error;return r.data};

let K=null;const VIVA={};
const can=()=>K&&(K.dir||PC.get(K.id)),enSitio=()=>K&&V.name==="song"&&V.id===K.id;
const gente=()=>K?[...K.P.values()]:[],unida=p=>p.c?/connected|completed/.test(p.c.iceConnectionState):!!p.rutaOk;
function manda(k,d,a){if(!K||!K.listo)return;try{K.ch.send({type:"broadcast",event:"s",payload:Object.assign({k,de:K.sid,u:UID,a:a||""},d)})}catch(e){}}
const estado=a=>manda("estado",{mudo:!!K.mudo,graba:!!K.graba,cam:!!K.cam,ruta:K.ruta||"malla",v:3},a);
const rutaRed=k=>!!k&&(k.ruta==="agora"||k.ruta==="skyway");
const hayRutaRed=()=>!!(rutasRed&&(rutasRed.skyway||rutasRed.agora));

const conTurno=v=>Array.isArray(v)&&v.some(q=>[q&&q.urls].flat().some(u=>/^turns?:/.test(u||"")));
let redesCache=null,redesHasta=0,redesEn=0,redesP=null,rutasRed=null,presupuestoRed=null,redJsP=null;
async function redes(forzar){const base=[{urls:"stun:stun.cloudflare.com:3478"}];
 if(!forzar&&redesCache&&redesHasta>Date.now())return redesCache;
 if(redesP)return redesP;
 redesP=(async()=>{let mejor=base;
 for(let i=0;i<2&&!conTurno(mejor);i++){try{const r=await Promise.race([pcCli().functions.invoke("llamada-red",{body:{accion:"ice",sid:K?K.sid:""}}),new Promise((_,n)=>setTimeout(()=>n(0),5000))]);
  if(r&&!r.error&&r.data){if(r.data.rutas)rutasRed=r.data.rutas;if(r.data.presupuesto)presupuestoRed=r.data.presupuesto;if(Array.isArray(r.data.iceServers)&&r.data.iceServers.length)mejor=[...base,...r.data.iceServers.filter(q=>conTurno([q]))]}}catch(e){}}
 if(conTurno(mejor)){redesCache=mejor;redesEn=Date.now();redesHasta=redesEn+50*60*1000}
 return mejor})();
 try{return await redesP}finally{redesP=null}}
const PERF={voz:"minptime=10;stereo=0;sprop-stereo=0;maxaveragebitrate=48000;maxplaybackrate=48000;sprop-maxcapturerate=48000;useinbandfec=1;usedtx=0;cbr=0",tel:"minptime=10;stereo=0;sprop-stereo=0;maxaveragebitrate=40000;maxplaybackrate=48000;sprop-maxcapturerate=48000;useinbandfec=1;usedtx=1;cbr=0",mus:"minptime=10;stereo=1;sprop-stereo=1;maxaveragebitrate=160000;maxplaybackrate=48000;sprop-maxcapturerate=48000;useinbandfec=1;usedtx=0;cbr=0"};
function ajustaSdp(sdp){let ai=0;return String(sdp||"").split(/(?=^m=)/m).map(sec=>{
 if(!sec.startsWith("m=audio"))return sec;
 const f=PERF[ai++===0?(K&&K.dir?"tel":"voz"):"mus"],pt=(sec.match(/a=rtpmap:(\d+) opus\/48000\/2/i)||[])[1];if(!pt)return sec;
 const linea=`a=fmtp:${pt} ${f}\r\n`;
 sec=new RegExp(`a=fmtp:${pt} [^\r\n]*\r\n`).test(sec)?sec.replace(new RegExp(`a=fmtp:${pt} [^\r\n]*\r\n`),linea):sec.replace(new RegExp(`(a=rtpmap:${pt} opus/48000/2\r\n)`,"i"),"$1"+linea);
 return sec.replace(/a=ptime:\d+\r\n/,"").replace(linea,linea+"a=ptime:20\r\n")}).join("")}
function codecs(tr,tipo,remoto){try{
 const caps=(RTCRtpSender.getCapabilities&&RTCRtpSender.getCapabilities("audio")||{}).codecs||[],pick=n=>caps.find(c=>c.mimeType.toLowerCase()===n);
 let lista=[...(tipo==="voz"?[pick("audio/red")]:[]),pick("audio/opus"),pick("audio/pcmu"),pick("audio/pcma"),pick("audio/telephone-event")].filter(Boolean);
 if(remoto)lista=lista.filter(c=>new RegExp(`a=rtpmap:\\d+ ${c.mimeType.split("/")[1]}/`,"i").test(remoto));
 if(lista.length&&tr.setCodecPreferences)tr.setCodecPreferences(lista)}catch(e){}}
async function senderA(p,tipo){const tx=tipo==="mus"?p.mx:p.tx;if(!tx||p["sa_"+tipo])return false;p["sa_"+tipo]=1;
 try{const q=tx.getParameters();if(!q.encodings||!q.encodings.length)return false;
  const e=q.encodings[0],n=Math.max(1,gente().length),cap=p["cap_"+tipo]||(tipo==="mus"?[160,128,96,64][Math.min(n-1,3)]*1000:K.dir?56000:n<3?64000:n<5?48000:36000);
  e.maxBitrate=cap;
  try{e.priority=e.networkPriority=tipo==="mus"?"medium":"high";if("dtx" in e)e.dtx=K.dir&&tipo==="voz"?"enabled":"disabled";await tx.setParameters(q)}
  catch(_){const q2=tx.getParameters();if(q2.encodings&&q2.encodings[0]){q2.encodings[0].maxBitrate=cap;await tx.setParameters(q2)}}
  return true}catch(e){return false}finally{p["sa_"+tipo]=0}}
function musicaA(p){if(!p.mx)return;const t=K&&!K.dir&&K.de===UID&&p.v2&&window.escMusTrack?escMusTrack():null;
 if(p.musT!==t){p.musT=t;p.mx.replaceTrack(t).catch(()=>{});senderA(p,"mus")}}
window.llMusSonando=()=>!!(K&&gente().some(p=>p.mau&&p.mau.srcObject&&p.mau.srcObject.getAudioTracks().some(t=>t.readyState==="live"&&!t.muted)));
async function calidad(){if(!K)return;const k=K;
 for(const p of gente()){if(!p.c)continue;musicaA(p);senderA(p,"voz");if(p.mx)senderA(p,"mus");
  try{let perdida=null,rtt=null,disponible=null;const st=await p.c.getStats();if(K!==k)return;
   st.forEach(r=>{if(r.type==="remote-inbound-rtp"&&r.kind==="audio"){if(typeof r.fractionLost==="number")perdida=r.fractionLost;if(typeof r.roundTripTime==="number")rtt=r.roundTripTime}
    if(r.type==="candidate-pair"&&r.nominated){if(typeof r.currentRoundTripTime==="number"&&rtt==null)rtt=r.currentRoundTripTime;if(typeof r.availableOutgoingBitrate==="number")disponible=r.availableOutgoingBitrate}});
   const escalera=[20000,28000,36000,48000,64000],techo=K.dir?56000:gente().length<3?64000:gente().length<5?48000:36000;
   let cap=p.cap_voz||techo;const i=escalera.reduce((a,v,j)=>v<=cap?j:a,0);
   if((perdida!=null&&perdida>.08)||(rtt!=null&&rtt>.4)||(disponible!=null&&disponible<cap*1.2)){cap=escalera[Math.max(0,i-1)];p.bien=0}
   else if(perdida!=null&&perdida<.01&&(rtt==null||rtt<.15)){p.bien=(p.bien||0)+1;if(p.bien>=3&&cap<techo){cap=escalera[Math.min(escalera.length-1,i+1)];p.bien=0}}
   else p.bien=0;
   cap=Math.min(cap,techo);if(cap!==p.cap_voz){p.cap_voz=cap;senderA(p,"voz")}
   p.cal={perdida,rtt,disponible,cap,relay:!!(redesCache&&conTurno(redesCache)),rutas:rutasRed,t:Date.now()};
   window.llCalidad={ruta:K.ruta||"malla",rutas:rutasRed,presupuesto:presupuestoRed,gente:gente().map(q=>q.cal).filter(Boolean)};
  }catch(e){}}}
const pideMic=async()=>{try{return await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:{ideal:true},noiseSuppression:{ideal:true},autoGainControl:{ideal:true},channelCount:{ideal:1}}})}catch(e){if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))throw e;return navigator.mediaDevices.getUserMedia({audio:true})}};
async function ponMic(){const k=K,st=await pideMic();if(K!==k||k.graba){st.getTracks().forEach(t=>t.stop());return false}
 if(k.mic)k.mic.getTracks().forEach(t=>t.stop());k.mic=st;const t=st.getAudioTracks()[0];t.enabled=!k.mudo;t.onended=()=>{if(K===k&&!k.graba&&k.mic===st)setTimeout(()=>{if(K===k&&!k.graba)ponMic().catch(()=>{})},600)};
 for(const p of k.P.values())if(p.tx)p.tx.replaceTrack(t).catch(()=>{});if(rutaRed(k)&&window.RedRuta)RedRuta.micNuevo(t).catch(()=>{});oyeme();return true}
function oyeme(){try{const C=window.AudioContext||window.webkitAudioContext;if(!K.cx)K.cx=new C();K.cx.resume().catch(()=>{});if(K.fu)K.fu.disconnect();K.fu=K.cx.createMediaStreamSource(K.mic);K.an=K.an||Object.assign(K.cx.createAnalyser(),{fftSize:512});K.fu.connect(K.an)}catch(e){}}

function persona(sid,u){let p=K.P.get(sid);if(p)return p;
 for(const q of [...K.P.values()])if(q.u===u)suelta(q);
 p={sid,u,cola:[],sale:[],t:performance.now(),n:0};K.P.set(sid,p);
 if(rutaRed(K)){p.c=null;p.rutaOk=!!K.agoraOk;const au=p.au=new Audio();au.autoplay=true;au.setAttribute("playsinline","");au.className="llau";au.setAttribute("aria-hidden","true");document.body.appendChild(au);const mau=p.mau=new Audio();mau.autoplay=true;mau.setAttribute("playsinline","");mau.className="llau";mau.setAttribute("aria-hidden","true");document.body.appendChild(mau);return p}
 const c=p.c=new RTCPeerConnection({iceServers:K.ice,bundlePolicy:"max-bundle"}),au=p.au=new Audio();au.autoplay=true;au.setAttribute("playsinline","");au.muted=!!K.graba;au.volume=1;au.className="llau";au.setAttribute("aria-hidden","true");document.body.appendChild(au);
 const mau=p.mau=new Audio();mau.autoplay=true;mau.setAttribute("playsinline","");mau.className="llau";mau.setAttribute("aria-hidden","true");document.body.appendChild(mau);
 const t=K.mic&&K.mic.getAudioTracks()[0];
 if(sid>K.sid){const tr=c.addTransceiver(t||"audio",{direction:"sendrecv"});p.tx=tr.sender;codecs(tr,"voz");p.vx=c.addTransceiver("video",{direction:"sendrecv"}).sender;const mr=c.addTransceiver("audio",{direction:"sendrecv"});p.mtr=mr;p.mx=mr.sender;codecs(mr,"mus");camaraA(p)}
 c.ontrack=e=>{if(e.track.kind==="video"){p.vs=new MediaStream([e.track]);ventana();return}
  if(p.mtr&&e.transceiver===p.mtr){mau.srcObject=e.streams[0]||new MediaStream([e.track]);mau.play().catch(()=>{});if(window.escMusStream)escMusStream(true);e.track.onended=()=>{mau.srcObject=null;if(window.llMezclaPide)llMezclaPide()};return}
  au.srcObject=e.streams[0]||new MediaStream([e.track]);au.muted=!!K.graba;au.play().catch(()=>{K&&(K.toca=1)});pinta()};
 c.onicecandidate=e=>{if(!e.candidate)return;p.sale.push(e.candidate.toJSON());if(!p.ts)p.ts=setTimeout(()=>{p.ts=0;const v=p.sale.splice(0);if(K&&K.P.get(sid)===p)manda("ice",{c:v},sid)},150)};
 c.oniceconnectionstatechange=()=>{if(!K||K.P.get(sid)!==p)return;const s=c.iceConnectionState;
  if(unida(p)){clearTimeout(p.tr);p.tr=0;p.n=0;p.ya=1;if(!K.t0){K.t0=Date.now()}}
  else if(s==="failed")otraVez(p);else if(s==="disconnected"&&!p.tr)p.tr=setTimeout(()=>{p.tr=0;if(!unida(p))otraVez(p)},4000);
  pinta()};
 return p}
const propone=p=>K.sid<p.sid;
async function ofrece(p,otra){try{if(p.of||!K||K.P.get(p.sid)!==p||!p.c||p.c.signalingState!=="stable")return;p.of=1;
 if(otra&&Date.now()-redesEn>30*60*1000){try{p.c.setConfiguration({iceServers:await redes(true)})}catch(e){}}
 const o=await p.c.createOffer(otra?{iceRestart:true}:{});await p.c.setLocalDescription({type:o.type,sdp:ajustaSdp(o.sdp)});const d=p.c.localDescription||o;manda("sdp",{d:{type:d.type,sdp:d.sdp}},p.sid);senderA(p,"voz");if(p.mx)senderA(p,"mus")}catch(e){}finally{p.of=0}}
async function renueva(p){const k=K;if(!k||p.rn||k.P.get(p.sid)!==p||!p.c||unida(p))return;p.rn=1;try{const ice=await redes();if(K!==k||k.P.get(p.sid)!==p||unida(p))return;k.ice=ice;
  const v={mudo:p.mudo,graba:p.graba,cam:p.cam,li:p.li,ya:p.ya,t:p.t,n:p.n};k.P.delete(p.sid);clearTimeout(p.tr);clearTimeout(p.ts);try{p.c.oniceconnectionstatechange=null;p.c.close()}catch(e){}p.au.pause();p.au.srcObject=null;p.au.remove();if(p.mau){p.mau.pause();p.mau.srcObject=null;p.mau.remove()};
  const n=persona(p.sid,p.u);Object.assign(n,v);estado(p.sid);if(propone(n))ofrece(n);else manda("hola",{},p.sid);otraVez(n);pinta()}catch(e){}finally{p.rn=0}}
function otraVez(p){if(p.tr||!K||K.P.get(p.sid)!==p||!p.c)return;const espera=[1500,3000,6000,10000][Math.min(p.n,3)];p.tr=setTimeout(()=>{p.tr=0;if(!K||K.P.get(p.sid)!==p||!p.c||unida(p))return;p.n++;
  if(p.n>=3&&!rutaRed(K)&&hayRutaRed())pideAgora("fallo");
  if(p.n===2||p.n%4===0){renueva(p);return}
  if(propone(p))ofrece(p,true);else manda("otra",{},p.sid);otraVez(p)},espera)}
function suelta(p){if(!K||K.P.get(p.sid)!==p)return;K.P.delete(p.sid);clearTimeout(p.tr);clearTimeout(p.ts);try{p.c.oniceconnectionstatechange=null;p.c.close()}catch(e){}p.au.pause();p.au.srcObject=null;p.au.remove();if(p.mau){p.mau.pause();p.mau.srcObject=null;p.mau.remove()};verso();ventana();caudal();pinta();
 const k=K;if(k.dir&&p.ya&&!k.P.size)setTimeout(()=>{if(K===k&&!k.P.size)cuelga("aca")},1200)}

async function sigue(){const k=K;if(!k||k.lat)return k&&k.lat;const t=performance.now();
 return k.lat=(async()=>{try{const R=await rpc(k.dir?"ll_sigue":"pc_llamada_sigue",{p_id:k.id,p_sid:k.sid});if(K!==k)return;
   const L0=Array.isArray(R)?R:(R&&Array.isArray(R.gente)?R.gente:null);if(!L0)return;
   if(R&&!Array.isArray(R)&&R.de)k.de=R.de;
   if(!L0.length){const v=k.dir?null:await rpc("pc_llamada",{p_id:k.id}).catch(()=>null);if(K===k)cuelga(v&&v.gente&&v.gente.includes(UID)?"otr":"aca",true);return}
   k.ros=new Map(L0.map(g=>[g.s,g.u]));gente().forEach(p=>{if(p.t<t&&!k.ros.has(p.sid))suelta(p)});if(L0.length>=6&&!rutaRed(k)&&hayRutaRed())pideAgora("grupo")}catch(e){}finally{k.lat=null}})()}
async function conocida(sid,u){if(K.ros.get(sid)===u)return true;const k=K,n=performance.now();if(k.lat)await k.lat;else if(n-(k.pre||-1e9)>1500){k.pre=n;await sigue()}else{await new Promise(r=>setTimeout(r,1500));await sigue()}return K===k&&K.ros.get(sid)===u}

async function llega(m){if(K&&K.dir&&m&&m.k==="no"){const n=K.dir._pc.gente.find(g=>g.uid===m.u);if(n&&!gente().some(p=>p.u===m.u)){n.fuera=1;if(!gente().length)cuelga("noq");else msg(x("noq"))}return}
 if(!K||!m||m.de===K.sid||typeof m.de!=="string"||m.a&&m.a!==K.sid)return;const k=K;
 if(!(await conocida(m.de,m.u))||K!==k)return;
 if(k.dir&&!k.dir._pc.gente.some(g=>g.uid===m.u&&g.p.handle)){await conoce(k);if(K!==k)return}
 if(m.k==="hola"||m.k==="aqui"){const nueva=!K.P.has(m.de),p=persona(m.de,m.u);if(m.k==="hola"){manda("aqui",{},m.de);if(K.pi&&K.pi.mia)pistaDi(m.de);mezclaDi(m.de)}estado(m.de);if(propone(p)&&(nueva||!unida(p)&&m.k==="hola"))ofrece(p,!nueva);if(K.li)manda("linea",K.li,m.de);pinta();return}
 if(m.k==="adios"){const p=K.P.get(m.de);if(p)suelta(p);K.ros.delete(m.de);return}
 if(m.k==="ruta"){if((m.ruta==="agora"||m.ruta==="skyway")&&K.ruta!==m.ruta)pideAgora("entra",true,m.ruta);else if(m.ruta==="malla"&&rutaRed(K))vuelveMalla();return}
 const p=K.P.get(m.de)||persona(m.de,m.u);
 if(m.k==="sdp"&&m.d&&p.c){(p.pas=(p.pas||Promise.resolve()).then(async()=>{try{
   if(m.d.type==="offer"){if(propone(p))return;if(p.c.remoteDescription&&p.c.remoteDescription.sdp===m.d.sdp&&p.c.localDescription){manda("sdp",{d:{type:p.c.localDescription.type,sdp:p.c.localDescription.sdp}},m.de);return}await p.c.setRemoteDescription(m.d);const TR=p.c.getTransceivers(),AU=TR.filter(q=>q.receiver.track.kind==="audio"),tr=AU[0],vr=TR.find(q=>q.receiver.track.kind==="video");if(vr){vr.direction="sendrecv";p.vx=vr.sender;camaraA(p)}if(AU[1]){AU[1].direction="sendrecv";p.mtr=AU[1];p.mx=AU[1].sender;codecs(AU[1],"mus",m.d.sdp)}if(tr){tr.direction="sendrecv";p.tx=tr.sender;codecs(tr,"voz",m.d.sdp);const t=K.mic&&K.mic.getAudioTracks()[0];if(t&&!K.graba)await p.tx.replaceTrack(t)}
    const a=await p.c.createAnswer();await p.c.setLocalDescription({type:a.type,sdp:ajustaSdp(a.sdp)});manda("sdp",{d:{type:a.type,sdp:p.c.localDescription.sdp}},m.de);senderA(p,"voz");if(p.mx)senderA(p,"mus")}
   else if(p.c.signalingState==="have-local-offer")await p.c.setRemoteDescription(m.d);
   for(const c of p.cola.splice(0))await p.c.addIceCandidate(c).catch(()=>{})}catch(e){}}));return}
 if(m.k==="ice"&&Array.isArray(m.c)&&p.c){for(const c of m.c.slice(0,40)){if(p.c.remoteDescription)p.c.addIceCandidate(c).catch(()=>{});else p.cola.push(c)}return}
 if(m.k==="otra"){if(p.c&&propone(p))ofrece(p,true);return}
 if(m.k==="estado"){p.mudo=!!m.mudo;p.graba=!!m.graba;p.cam=!!m.cam;p.v2=m.v>=2;if((m.ruta==="agora"||m.ruta==="skyway")&&K.ruta!==m.ruta)pideAgora("entra",false,m.ruta);musicaA(p);pinta();ventana();return}
 if(m.k==="linea"){p.li=typeof m.h==="string"&&m.i>=0?{h:m.h,i:+m.i,v:String(m.v||"").slice(0,120)}:null;verso();return}
 if(m.k==="cambio"){if(K.dir)return;clearTimeout(K.tm);K.tm=setTimeout(()=>PC.mira(),120);return}
 if(m.k==="pista")pistaLlega(p,m);
 if(m.k==="mezcla"){if(K.dir||!vivoAcepta(K.de,m.u,m.seq,K.mseq))return;K.mseq=m.seq;const s2=can();if(s2&&window.escVivoAplica)escVivoAplica(s2,m).catch(()=>{});return}
 if(m.k==="mezcla-pide"){if(!K.dir&&K.de===UID)mezclaDi(m.de,true);return}}

const deDir=()=>({id:"",title:"",_pc:{status:"active",yo:"o",gente:[{uid:UID,letra:"o",estado:"active",p:S.artist||{}}]}});
const ponGente=(d,L0)=>(L0||[]).forEach(g=>{if(!g||g.u===UID)return;const p={name:g.name||"",handle:g.handle||"",photo:g.photo||"",account_type:g.account_type},v=d._pc.gente.find(q=>q.uid===g.u);if(v){v.p=p;if(g.e!=="fuera")v.fuera=0;return}d._pc.gente.push({uid:g.u,estado:"active",p,letra:"gabcdefhijklmnpq"[d._pc.gente.length-1]||"q"})});
async function conoce(k){if(k.cn)return k.cn;return k.cn=rpc("ll_personas",{p_id:k.id}).then(v=>{if(K===k){ponGente(k.dir,v);pinta()}},()=>{}).then(()=>{k.cn=null})}

function cargaRed(){if(window.RedRuta)return Promise.resolve(window.RedRuta);if(redJsP)return redJsP;
 redJsP=new Promise((ok,no)=>{const e=document.createElement("script");e.src="./red.js";e.onload=()=>window.RedRuta?ok(window.RedRuta):no(new Error("red"));e.onerror=()=>no(new Error("red"));document.head.appendChild(e);setTimeout(()=>no(new Error("red")),8000)}).catch(e=>{redJsP=null;throw e});return redJsP}
async function redPide(accion,extra){const r=await Promise.race([pcCli().functions.invoke("llamada-red",{body:Object.assign({accion},extra||{})}),new Promise((_,no)=>setTimeout(()=>no(new Error("limite")),10000))]);
 if(!r||r.error||!r.data)throw new Error("red");if(r.data.rutas)rutasRed=r.data.rutas;if(r.data.presupuesto)presupuestoRed=r.data.presupuesto;return r.data}
function cierraReserva(k){const reserva=k&&k.agoraReserva;if(!reserva)return;k.agoraReserva=null;redPide("cerrar",{reserva}).catch(()=>{})}
function aStub(p){clearTimeout(p.tr);clearTimeout(p.ts);p.tr=0;p.ts=0;if(p.c){try{p.c.oniceconnectionstatechange=null;p.c.close()}catch(e){}}p.c=null;p.tx=null;p.mx=null;p.mtr=null;p.vx=null;p.vs=null;p.cam=false;p.rutaOk=!!K.agoraOk;if(p.au){p.au.pause();p.au.srcObject=null}if(p.mau){p.mau.pause();p.mau.srcObject=null}}
async function pideAgora(motivo,forzar,proveedor){const k=K;if(!k||rutaRed(k)||k.agoraP||!k.dentro)return false;
 if(motivo==="entra"&&!forzar&&Date.now()-(k.agoraEntra||0)<20000)return false;
 if(motivo!=="entra"&&Date.now()-(k.agoraIntento||0)<60000)return false;
 if(motivo==="entra")k.agoraEntra=Date.now();else k.agoraIntento=Date.now();
 return k.agoraP=(async()=>{let datos=null;
  try{await cargaRed();if(K!==k)return false;
   const orden=proveedor?[proveedor]:(rutasRed&&rutasRed.skyway?["skyway","agora"]:["agora"]);
   for(const prov of orden){if(prov==="agora"&&rutasRed&&!rutasRed.agora)continue;if(prov==="skyway"&&rutasRed&&!rutasRed.skyway)continue;
    datos=await redPide(prov,{id:k.id,sid:k.sid,tipo:k.dir?"dir":"song",lee:!!k.lee,motivo});
    if(datos&&datos.ruta===prov&&datos.token)break;
    if(datos&&datos.reserva)redPide("cerrar",{reserva:datos.reserva}).catch(()=>{});datos=null}
   if(K!==k){if(datos&&datos.reserva)redPide("cerrar",{reserva:datos.reserva}).catch(()=>{});return false}
   if(!datos||!datos.token)return false;
   k.agoraReserva=datos.reserva||null;
   await RedRuta.entra(Object.assign({},datos,{lee:!!k.lee}),{
    micTrack:()=>k.mic&&k.mic.getAudioTracks()[0]||null,
    mudo:()=>!!k.mudo,graba:()=>!!k.graba,
    habla:(u,nivel)=>{const q=gente().find(p=>p.u===u);if(q&&nivel>5)q.ha=performance.now()},
    remoto:(u,ok)=>{const q=gente().find(p=>p.u===u);if(q){q.rutaOk=!!ok;if(ok){q.ya=1;if(!k.t0)k.t0=Date.now()}}pinta()},
    renueva:async()=>{if(K!==k||!rutaRed(k))return null;
     const d=await redPide(k.ruta,{id:k.id,sid:k.sid,tipo:k.dir?"dir":"song",lee:!!k.lee,motivo:"renueva"});
     if(!d||d.ruta!==k.ruta)return d||null;
     const vieja=k.agoraReserva;k.agoraReserva=d.reserva||null;
     if(vieja&&vieja!==k.agoraReserva)redPide("cerrar",{reserva:vieja}).catch(()=>{});
     return d},
    renovada:()=>{},
    caida:(motivoCaida)=>{if(K===k&&rutaRed(k)){vuelveMalla();if(motivoCaida==="presupuesto")manda("ruta",{ruta:"malla"})}},
   });
   if(K!==k){RedRuta.sal().catch(()=>{});cierraReserva(k);return false}
   k.ruta=datos.ruta;k.agoraOk=true;if(k.cam)camara(false);
   gente().forEach(aStub);if(gente().length&&!k.t0)k.t0=Date.now();
   estado();if(motivo==="fallo"||motivo==="grupo")manda("ruta",{ruta:k.ruta});
   ventana();pinta();return true}
  catch(e){if(K===k){cierraReserva(k);if(window.RedRuta)RedRuta.sal().catch(()=>{})}return false}
  finally{if(K===k)k.agoraP=null}})()}
function vuelveMalla(){const k=K;if(!k||!rutaRed(k))return;k.ruta="malla";k.agoraOk=false;
 if(window.RedRuta)RedRuta.sal().catch(()=>{});cierraReserva(k);
 const antes=gente().map(p=>({sid:p.sid,u:p.u,mudo:p.mudo,graba:p.graba,li:p.li,ya:p.ya,t:p.t}));
 antes.forEach(q=>{const p=K.P.get(q.sid);if(p){clearTimeout(p.tr);clearTimeout(p.ts);K.P.delete(q.sid);if(p.au)p.au.remove();if(p.mau)p.mau.remove()}});
 antes.forEach(q=>{const p=persona(q.sid,q.u);Object.assign(p,{mudo:q.mudo,graba:q.graba,li:q.li,ya:q.ya,t:q.t});if(propone(p))ofrece(p)});
 manda("hola",{});estado();ventana();pinta()}
async function entra(id,o){
 if(K&&K.id===id&&id||A._ll)return;const s=o?null:PC.get(id);if(!s&&!o)return;if(!puede()){msgErr(micTx("api"));return}
 if(K)cuelga();A._ll=1;
 const k=K={id,sid:nuevoSid(),P:new Map(),ros:new Map(),ice:[],ini:Date.now(),est:"con",dir:o?deDir():null,mudo:!o&&esLee(s),lee:!o&&esLee(s),mseq:0,mseqDi:0};if(o&&o.p)ponGente(k.dir,[o.p]);window.LLON=true;pinta();
 try{audSes(k.lee?"playback":"play-and-record");
  if(!k.lee)try{await ponMic()}catch(e){if(K===k){cuelga(null,true);msgErr(micTx(await micWhy(e,900)))}return}
  if(K!==k)return;
  const r=await(o?o.a?rpc("ll_llama",{p_user:o.a,p_sid:k.sid}):rpc("ll_entrar",{p_id:id,p_sid:k.sid}):rpc("pc_llamada_entrar",{p_id:id,p_sid:k.sid}));if(o){id=k.id=k.dir.id=r.id;ponGente(k.dir,r.personas);if(o.a)try{window.pushPing&&pushPing(o.a,"ll_call",null,r.id)}catch(e){}}k.dentro=1;if(K!==k){rpc(o?"ll_salir":"pc_llamada_salir",{p_id:id,p_sid:k.sid}).catch(()=>{});return}
  k.de=r.de||null;k.ros=new Map(r.gente.map(g=>[g.s,g.u]));if(r.nueva)try{window.pushPing&&pushPing(null,"pc")}catch(e){}
  k.ice=await redes();k.rutas=rutasRed;if(K!==k)return;
  const q=await pcCli().auth.getSession(),tk=q&&q.data&&q.data.session&&q.data.session.access_token;if(K!==k)return;if(tk&&pcCli().realtime)pcCli().realtime.setAuth(tk);
  k.ch=pcCli().channel("llamada:"+id,{config:{private:true,broadcast:{self:false,ack:false}}});
  k.ch.on("broadcast",{event:"s"},m=>{llega(m.payload).catch(()=>{})});
  await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("canal")),12000);k.ch.subscribe(e=>{if(K!==k)return;
   if(e==="SUBSCRIBED"){clearTimeout(t);k.listo=1;k.est="ok";manda("hola",{});ok();pinta()}else if(!k.listo&&(e==="CHANNEL_ERROR"||e==="TIMED_OUT")){clearTimeout(t);no(new Error("canal"))}})});
  if(hayRutaRed())pideAgora("entra");k.lt=setInterval(sigue,25000);k.tk=setInterval(tic,170);k.tc=setInterval(calidad,2000);calidad();if(o&&o.a){suenaMarca(k);k.tn=setTimeout(()=>{if(K===k&&!gente().length)cuelga("nco")},45000)}despierta();linea();pinta()}
 catch(e){if(K===k){cuelga(null,true);const m=String((e&&e.message)||e||"");msgErr(/llamada_pro/.test(m)?x(o?"epr":"aca"):/^ll_no/.test(m)?x("eno"):/^ll_ocup/.test(m)?x("eoc"):/^ll_esp/.test(m)?x("ees"):/^ll_aca/.test(m)?x("aca"):/llamada_llena/.test(m)?x("lle"):/llamada_solo/.test(m)?x("nad"):/llamada_invita/.test(m)?x("sni"):/pc_blocked/.test(m)?x("blo"):/^pc_/.test(m)?pcErr(e):x("red"))}
  if(!o)mira(PC.get(id))}
 finally{A._ll=0;pinta()}}

function cuelga(m,sinPedir){const k=K;if(!k)return;manda("adios",{});if(rutaRed(k)&&window.RedRuta)RedRuta.sal().catch(()=>{});cierraReserva(k);clearInterval(k.lt);clearInterval(k.tk);clearInterval(k.tc);clearTimeout(k.tm);clearTimeout(k.tl);clearInterval(k.tg);clearTimeout(k.tn);clearInterval(k.tm2);if(V.modal==="llmas"){V.modal=false;modal()}
 gente().forEach(p=>{clearTimeout(p.tr);clearTimeout(p.ts);try{p.c.oniceconnectionstatechange=null;p.c.close()}catch(e){}p.au.pause();p.au.srcObject=null;p.au.remove();if(p.mau){p.mau.pause();p.mau.srcObject=null;p.mau.remove()}});
 if(k.mic)k.mic.getTracks().forEach(t=>{t.onended=null;t.stop()});if(k.cam)k.cam.getTracks().forEach(t=>t.stop());if(k.cx)k.cx.close().catch(()=>{});if(k.wl)k.wl.release().catch(()=>{});
 const ch=k.ch;if(ch)setTimeout(()=>{try{pcCli().removeChannel(ch)}catch(e){}},250);
 K=null;window.LLON=false;audSes("auto");const s=PC.get(k.id);
 if(k.dentro)rpc(k.dir?"ll_salir":"pc_llamada_salir",{p_id:k.id,p_sid:k.sid}).catch(()=>{}).then(()=>k.dir||mira(s));delete VIVA[k.id];
 verso();ventana();pinta();if(m)msg(x(m))}

const camaraA=p=>{if(K&&K.cam&&p.vx)p.vx.replaceTrack(K.cam.getVideoTracks()[0]).then(()=>caudal()).catch(()=>{})};
function caudal(){if(!K||!K.cam)return;const n=gente().length,[b,e]=n<2?[W.g?25e5:12e5,W.g?1:1.5]:n<4?[35e4,3]:[15e4,4];gente().forEach(p=>{if(!p.vx||!p.vx.track)return;try{const q=p.vx.getParameters();if(!q.encodings||!q.encodings.length)return;q.encodings[0].maxBitrate=b;q.encodings[0].scaleResolutionDownBy=e;p.vx.setParameters(q).catch(()=>{})}catch(e){}})}
async function camara(on,cara){const k=K;if(!k||k.cz||rutaRed(k)&&on)return;k.cz=1;try{if(k.cam){k.cam.getTracks().forEach(t=>{t.onended=null;t.stop()});k.cam=null}
  if(on){const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:cara||k.fc||"user",width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24,max:30}}});if(K!==k){st.getTracks().forEach(t=>t.stop());return}k.fc=cara||k.fc||"user";k.cam=st;st.getVideoTracks()[0].onended=()=>{if(K===k&&k.cam===st)camara(false)};gente().forEach(camaraA)}
  else gente().forEach(p=>p.vx&&p.vx.replaceTrack(null).catch(()=>{}))}
 catch(e){if(K===k){gente().forEach(p=>p.vx&&p.vx.replaceTrack(null).catch(()=>{}));msgErr(x("cno"))}}finally{k.cz=0;if(K===k){estado();pinta();ventana()}}}
let W={d:1,y:null,g:false};
window.llGiro=(a,b)=>{const c=document.querySelector("#llw .llwc");if(!c)return;const q=Math.abs(a)+Math.abs(b)<.012;c.style.transform=q?"":`perspective(620px) rotateX(${(-b*9).toFixed(2)}deg) rotateY(${(a*12).toFixed(2)}deg)`;c.firstChild.style.transform=q?"":`translate(${(a*46).toFixed(1)}%,${(b*30).toFixed(1)}%)`};
function ventana(){let e=document.getElementById("llw");const s=can(),G=K?gente().filter(p=>p.cam&&p.vs):[];if(!s||!G.length&&!K.cam){if(e){e.classList.remove("ve");e.querySelectorAll("video").forEach(v=>v.srcObject=null);e.id="";setTimeout(()=>e.remove(),260)}return}
 if(!e){e=document.createElement("div");e.id="llw";e.innerHTML=`<div class="llwc"><i class="llwl" aria-hidden="true"></i><div class="llwg"></div><div class="llwb"><button class="ib" data-a="llgran"></button><button class="ib" data-a="llgira"></button></div></div>`;document.body.appendChild(e);arrastra(e);requestAnimationFrame(()=>e.classList.add("ve"))}
 const z=[...G.map(p=>({k:p.sid,st:p.vs,n:pcNm(quien(s,p.u))})),...(K.cam?[{k:"yo",st:K.cam,n:x("yo"),yo:1}]:[])],g=e.querySelector(".llwg");
 [...g.children].forEach(c=>{if(!z.some(q=>q.k===c.dataset.k)){c.firstChild.srcObject=null;c.remove()}});
 z.forEach(q=>{let c=[...g.children].find(c=>c.dataset.k===q.k);if(!c){c=document.createElement("figure");c.dataset.k=q.k;c.innerHTML='<video playsinline muted autoplay></video><figcaption dir="auto"></figcaption>'}g.appendChild(c);const v=c.firstChild;v.muted=true;if(v.srcObject!==q.st){v.srcObject=q.st;v.play().catch(()=>{})}c.className=q.yo?"yo"+(K.fc==="user"?" es":""):"";const f=c.lastChild;if(f.textContent!==q.n)f.textContent=q.n});
 e.dataset.n=G.length>1?"m":"1";e.classList.toggle("dos",G.length===1&&!!K.cam);e.classList.toggle("gr",W.g);const[b1,b2]=e.querySelectorAll(".llwb button");b1.innerHTML=GRA;b1.setAttribute("aria-label",x("gra2"));b1.setAttribute("aria-pressed",W.g);b2.innerHTML=GIR;b2.setAttribute("aria-label",x("gir"));b2.hidden=!K.cam;coloca(e)}
function limites(e){const t=document.getElementById("lls"),B=[t,document.getElementById("player"),document.getElementById("bar"),document.querySelector(".hnt"),document.querySelector(".tipf")].map(q=>{if(!q||q.hidden)return innerHeight;const r=q.getBoundingClientRect(),c=getComputedStyle(q);return r.height&&c.visibility!=="hidden"&&+c.opacity>.05&&r.top<innerHeight&&r.top>innerHeight*.3?r.top:innerHeight});let a=Math.max(8,parseFloat(getComputedStyle(e).getPropertyValue("--sat"))||0)+56,z=document.querySelector(".bt>.pcbar.llb"),zb=z?z.getBoundingClientRect().bottom+8:0;if(zb<innerHeight*.5)a=Math.max(a,zb);return[a,Math.max(a,Math.min(...B)-e.offsetHeight-8)]}
function coloca(e){if(e._m)return;const[a,b]=limites(e),y=Math.min(b,Math.max(a,W.y==null?b:W.y)),X0=W.d?innerWidth-e.offsetWidth-12:12;e.style.transform=`translate(${X0}px,${Math.round(y)}px)`}
function arrastra(e){let o=null,ux=0,uy=0,gx=0,gy=0,raf=0;const c=e.firstChild,gira=()=>{raf=0;gx+=(ux-gx)*.18;gy+=(uy-gy)*.18;ux*=.86;uy*=.86;llGiro(gx,gy);if(o||Math.abs(gx)+Math.abs(gy)>.01)raf=requestAnimationFrame(gira);else llGiro(0,0)};e.addEventListener("pointerdown",v=>{if(v.target.closest("button"))return;const r=e.getBoundingClientRect();o={x:v.clientX-r.left,y:v.clientY-r.top};e._m=1;e.classList.add("mv");try{e.setPointerCapture(v.pointerId)}catch(q){}});
 e.addEventListener("pointermove",v=>{if(!o)return;ux=Math.max(-1,Math.min(1,ux+(v.movementX||0)/26));uy=Math.max(-1,Math.min(1,uy+(v.movementY||0)/26));if(!raf&&!RMQ.matches)raf=requestAnimationFrame(gira);const[a,b]=limites(e),X1=Math.min(innerWidth-e.offsetWidth-4,Math.max(4,v.clientX-o.x)),y=Math.min(b,Math.max(a,v.clientY-o.y));W.y=y;W.d=X1+e.offsetWidth/2>innerWidth/2?1:0;e.style.transform=`translate(${X1}px,${y}px)`});
 ["pointerup","pointercancel"].forEach(n=>e.addEventListener(n,()=>{if(!o)return;o=null;e._m=0;e.classList.remove("mv");coloca(e)}))}
addEventListener("resize",()=>{const e=document.getElementById("llw");e&&coloca(e)});

async function despierta(){const k=K;if(!k||!navigator.wakeLock||document.hidden)return;try{const w=await navigator.wakeLock.request("screen");if(K===k)k.wl=w;else w.release()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!K||document.hidden)return;despierta();sigue();if(K.de===UID)mezclaDi();else if(window.llMezclaPide)llMezclaPide();gente().forEach(p=>{p.au.play().catch(()=>{});if(!unida(p))otraVez(p)});const t=K.mic&&K.mic.getAudioTracks()[0];if(!K.graba&&(!t||t.readyState==="ended"))ponMic().catch(()=>{})});
document.addEventListener("pointerup",()=>{if(!K||!K.toca)return;K.toca=0;gente().forEach(p=>p.au.play().catch(()=>{K&&(K.toca=1)}))},true);
addEventListener("pagehide",()=>{if(K)cuelga()});
addEventListener("online",()=>{if(K)gente().forEach(p=>{if(!unida(p))otraVez(p)})});
addEventListener("pageshow",()=>{if(!K||K.dir)return;sigue();if(K.de===UID)mezclaDi();else if(window.llMezclaPide)llMezclaPide()});

const mic0=window.micStream;
if(mic0)window.micStream=async function(){const k=K;if(!k)return mic0.apply(this,arguments);
 k.graba=(k.graba||0)+1;gente().forEach(p=>{p.au.muted=true;p.tx&&p.tx.replaceTrack(null).catch(()=>{})});if(rutaRed(k)&&window.RedRuta){RedRuta.micNuevo(null).catch(()=>{});RedRuta.sincroniza()}if(k.mic){k.mic.getTracks().forEach(t=>{t.onended=null;t.stop()});k.mic=null}estado();pinta();
 const vuelve=()=>{if(K!==k)return;k.graba--;if(k.graba>0)return;audSes("play-and-record");ponMic().catch(()=>{}).then(()=>{if(K!==k)return;gente().forEach(p=>{p.au.muted=false;p.au.play().catch(()=>{})});if(k.ruta==="agora"&&window.RedRuta)RedRuta.sincroniza();estado();pinta()})};
 let st;try{st=await mic0.apply(this,arguments)}catch(e){vuelve();throw e}
 const iv=setInterval(()=>{if(st.getTracks().every(t=>t.readyState==="ended")){clearInterval(iv);vuelve()}},300);return st};

function linea(){if(!K||K.tl)return;K.tl=setTimeout(()=>{if(!K)return;K.tl=0;let o=null;const s=enSitio()&&song(),h=s&&sheet(),ta=document.getElementById("ta");
  if(h&&!h.oc&&ta){let i=-1;if(document.activeElement===ta){const e=edSel();if(e)i=ta.textContent.slice(0,e[0]).split("\n").length-1}else if(V.cmT&&V.cmT.h===h.id)i=V.cmT.i;else if(K.li&&K.li.h===h.id&&!pcEsc(s))i=K.li.i;
   const l=i>=0&&ta.textContent.split("\n")[i];if(l&&l.trim())o={h:h.id,i,v:l.trim().slice(0,120)}}
  const n=JSON.stringify(o);if(n!==K.ln){K.ln=n;K.li=o;manda("linea",o||{i:-1})}},300)}
document.addEventListener("selectionchange",linea);document.addEventListener("click",()=>K&&linea());
function verso(){const ta=document.getElementById("ta"),z=ta&&ta.parentElement;let c=document.getElementById("llv");
 const s=enSitio()&&song(),h=s&&sheet(),G=h&&!h.oc&&z&&ta.offsetWidth?gente().filter(p=>p.li&&p.li.h===h.id):[];
 if(!G.length){if(c)[...c.children].forEach(e=>e.classList.remove("on"));return}
 if(!c||c.parentElement!==z){if(c)c.remove();c=document.createElement("div");c.id="llv";c.setAttribute("aria-hidden","true");z.insertBefore(c,ta)}
 const T=ta.textContent.split("\n"),O=[];let o=0;T.forEach(l=>{O.push(o);o+=l.length+1});const R=mkReader(ta),oy=ta.offsetTop,ox=ta.offsetLeft,usado=new Map();
 const P=G.map(p=>{const i=comenta.sitio(T,p.li.v,p.li.i),l=i>=0&&T[i];if(!l||!l.trim())return null;const a=O[i]+l.length-l.trimStart().length,e=O[i]+l.trimEnd().length;if(e>R.len)return null;const q=R.rects(a,e);if(!q.length)return null;const n=usado.get(i)||0;usado.set(i,n+1);return{sid:p.sid,q:pcColor(s,letra(s,p.u)),l:Math.min(...q.map(r=>r.l))+ox,r:Math.max(...q.map(r=>r.r))+ox,y:q[0].c-q[0].h/2+oy,b:q[q.length-1].c+q[0].h/2+oy+n*3}}).filter(Boolean);
 [...c.children].forEach(e=>{if(!P.some(p=>p.sid===e.dataset.s)){e.classList.remove("on");if(!K||!K.P.has(e.dataset.s))setTimeout(()=>e.remove(),400)}});
 P.forEach(p=>{let e=[...c.children].find(q=>q.dataset.s===p.sid);if(!e){e=document.createElement("i");e.dataset.s=p.sid;c.appendChild(e)}e.style.cssText=`--q:${p.q};width:${(p.r-p.l+20).toFixed(1)}px;height:${(p.b-p.y+4).toFixed(1)}px;transform:translate(${(p.l-10).toFixed(1)}px,${(p.y-1).toFixed(1)}px)`;requestAnimationFrame(()=>e.classList.add("on"))})}
const cu0=window.comUI;window.comUI=function(){const r=cu0&&cu0.apply(this,arguments);if(K)try{verso()}catch(e){}return r};
const di0=PC._dice;PC._dice=function(s){if(K&&!K.dir&&s&&s.id===K.id)manda("cambio",{});return di0.apply(this,arguments)};
const rp0=window.pcRpc;window.pcRpc=async function(n){const r=await rp0.apply(this,arguments);if(K&&!K.dir&&/^pc_(comentar|com_|proponer|idea_|encarg|hoja_)/.test(n))manda("cambio",{});return r};

const enC=()=>K&&pcAudio&&pcAudioId===K.id;
function pistaDi(a){if(!enC())return;manda("pista",{p:!pcAudio.paused,t:pcAudio.currentTime,r:pcAudioPath},a)}
function mezclaDi(a,forzar){
 if(!K||K.dir||K.de!==UID)return;
 const s=can();if(!s||!window.escVivoEstado)return;
 const e=escVivoEstado(s);if(!e)return;
 K.mseqDi=(K.mseqDi||0)+1;
 manda("mezcla",Object.assign({},e,{seq:K.mseqDi,forzar:!!forzar}),a);
}
window.llMezclaDi=()=>mezclaDi();
window.llMezclaPide=()=>{if(K&&!K.dir&&K.de&&K.de!==UID)manda("mezcla-pide",{})};
const pe0=window.pcEnsure;window.pcEnsure=async function(){const a=await pe0.apply(this,arguments);if(a&&!a._ll){a._ll=1;["play","pause","seeked"].forEach(e=>a.addEventListener(e,()=>{if(!K||a!==pcAudio||pcAudioId!==K.id||performance.now()<(K.rem||0))return;K.pi={mia:!a.paused};clearTimeout(K.tp);K.tp=setTimeout(()=>pistaDi(),60)}))}return a};
async function pistaLlega(p,m){const k=K,s=can(),t0=performance.now();if(!s||!s._pc.track_path||m.r!==s._pc.track_path||typeof m.t!=="number"||!isFinite(m.t))return;K.pi={mia:false};
 if(!m.p){if(enC()&&!pcAudio.paused){K.rem=performance.now()+700;pcAudio.pause()}return}
 if(K.graba)return;
 let rtt=0;try{(await p.c.getStats()).forEach(r=>{if(r.type==="candidate-pair"&&r.nominated&&r.currentRoundTripTime)rtt=r.currentRoundTripTime})}catch(e){}
 try{K.rem=performance.now()+6e4;const a=await pcEnsure(k.id,m.r);if(K!==k)return;if(a.readyState<1)await new Promise(r=>{a.addEventListener("loadedmetadata",r,{once:true});setTimeout(r,3000)});
  if(!a.paused&&typeof playing!=="undefined"&&playing)pause();const en=()=>m.t+rtt/2+(performance.now()-t0)/1000;
  if(a.paused||Math.abs(a.currentTime-en())>.18){a.currentTime=Math.min(en(),(a.duration||1e9)-.05)}
  if(a.paused){try{if(typeof playing!=="undefined"&&playing)pause()}catch(e){}a.volume=1;await a.play();if(Math.abs(a.currentTime-en())>.12)a.currentTime=en()}}
 catch(e){}finally{if(K===k)K.rem=performance.now()+700}}

const letra=(s,u)=>((s._pc.gente||[]).find(m=>m.uid===u)||{}).letra;
const quien=(s,u)=>u===UID?S.artist||{}:pcDeUid(s,u);
const cara=(s,u,c,sid)=>{const p=quien(s,u);return`<i class="llc${c||""}"${sid?` data-s="${sid}"`:""} style="--q:${pcColor(s,letra(s,u))}">${avIn(pcOkPh(p.photo)?p.photo:"",p.name||p.handle||"",ic("user"))}</i>`};
const caras=s=>{const G=gente(),v=G.slice(0,G.length>3?2:3);return`<span class="llcs">${v.length?v.map(p=>cara(s,p.u,p.mudo?" mu":"",p.sid)).join(""):cara(s,(pcOtros(s)[0]||{}).uid," es")}${G.length>v.length?`<em>+${G.length-v.length}</em>`:""}</span>`};
const texto=s=>{const G=gente(),g=G.find(p=>p.graba);if(K.graba)return x("gra");if(g)return x("gr2",pcNm(quien(s,g.u)));if(K.est!=="ok")return x("con");if(!G.length)return x("esp");if(!G.some(unida))return x(G.some(p=>p.ya||performance.now()-p.t>12000)?"sin":"con");return hms(Date.now()-K.t0)};
const nombres=s=>{const G=gente();return G.length?pcLista(G.map(p=>pcNm(quien(s,p.u)))):pcNoms(s)};
const falta=s=>(s._pc.gente||[]).filter(m=>m.uid&&m.uid!==UID&&m.estado==="active"&&!gente().some(p=>p.u===m.uid)&&(((m.p||{}).account_type==="listener"&&pcPm(m)!=="lee")||(m.per==="lee"&&m.acuerdo&&m.escucha===true)));
const botones=(s,f)=>`${s===K.dir&&K.listo&&gente().length&&gente().length<6?`<button class="ib" data-a="llmas" aria-label="${esc(x("mas"))}">${ic("plus")}</button>`:""}${!f&&K.listo&&falta(s)[0]&&!(K.inv||{})[falta(s)[0].uid]?`<button class="ib" data-a="llinv" data-v="${falta(s)[0].uid}" aria-label="${esc(x("inv",pcNm(falta(s)[0].p)))}">${ic("plus")}</button>`:""}${!f&&s._pc.track_path?`<span class="llp" data-pcplayer="${s.id}"><button class="ib" data-a="pcxtrack" data-id="${s.id}" data-path="${esc(s._pc.track_path)}" aria-label="${pct("trackPlay")}">${ic("play")}</button></span>`:""}${K.lee?"":`<button class="ib llm${K.mudo?" no":""}" data-a="llmudo" aria-pressed="${!!K.mudo}" aria-label="${esc(x(K.mudo?"mn":"mu"))}">${K.mudo?MNO:MIC}</button>${rutaRed(K)?"":`<button class="ib llc0${K.cam?" on":""}" data-a="llcam" aria-pressed="${!!K.cam}" aria-label="${esc(x(K.cam?"can":"cam"))}">${K.cam?CAM:CNO}</button>`}`}<button class="ib llf" data-a="llfin" aria-label="${esc(x("fin"))}">${FIN}</button>`;
const bar0=window.pcBar;
window.pcBar=s=>{
 if(K&&K.id===s.id)return`<div class="pcbar llb">${caras(s)}<span class="sm1"><b dir="auto">${esc(nombres(s))}</b><span class="mut llt" role="status">${esc(texto(s))}</span><span data-pcsv="${s.id}" hidden></span></span><span class="llac">${botones(s)}</span></div>`;
 const h=bar0(s);if(!puede()||s._pc.status!=="active"||!puedeEntrar(s))return h;const v=VIVA[s.id];
 if(v){const o=v.gente.filter(u=>u!==UID),n=o.length?pcLista(o.map(u=>pcNm(quien(s,u)))):x("yo");return`<div class="pcbar llb lle"><span class="llcs">${(o.length?o:[UID]).slice(0,3).map(u=>cara(s,u,"")).join("")}</span><span class="sm1"><b dir="auto">${esc(n)}</b><span class="mut" dir="auto">${esc(x("te",n).replace(n,"").trim().replace(/^./,c=>c.toUpperCase()))}</span><span data-pcsv="${s.id}" hidden></span></span><span class="llac"><button class="pill sm pri2" data-a="llama" data-id="${s.id}">${TEL}${esc(x("en"))}</button></span></div>`}
 return window.esPro&&esPro()&&!LST()&&pcOtros(s).some(m=>m.estado==="active")?h.replace('<span class="pcacts">',()=>`<button class="ib llt0" data-a="llama" data-id="${s.id}" aria-label="${esc(x("ll"))}">${TEL}</button><span class="pcacts">`).replace(/<button class="pill sm" data-a="pcxprop"( data-id="[^"]*")>(<svg[\s\S]*?<\/svg>)[^<]*<\/button>/,(q,a,b)=>`<button class="ib llt0" data-a="pcxprop"${a} aria-label="${esc(pct("propPub"))}">${b}</button>`):h};
function pinta(){const s=V.name==="song"&&V.id&&PC.get(V.id),y=document.querySelector(".bt>.pcbar");
 if(s&&y&&!(y.contains(document.activeElement)&&y.querySelector("input"))){const q=y.querySelector("[data-pcsv]"),n=q?q.textContent:"",a=document.activeElement&&y.contains(document.activeElement)&&document.activeElement.dataset.a,h=pcBar(s);if(y._h!==h){y.outerHTML=h;const z=document.querySelector(".bt>.pcbar");z._h=h;if(n&&!/llb/.test(h))pcSv(s.id,n);if(a){const b=z.querySelector(`[data-a="${a}"]`);b&&b.focus({preventScroll:true})}pcPlayerPaint()}}
 tira()}
let ro=null;
function tira(){let e=document.getElementById("lls");const s=K&&!enSitio()&&can();const tt=document.getElementById("toast");if(!s){if(e){e.remove();if(ro)ro.disconnect();if(tt)tt.style.marginBottom=""}return}
 const h=`<button class="llir" data-a="llir" aria-label="${esc(x(K.dir?"per":"ir"))}">${caras(s)}<span class="sm1"><b dir="auto">${esc(K.dir?nombres(s):s.title||t("untitled"))}</b><span class="mut llt" role="status">${esc(texto(s))}</span></span></button><span class="llac">${botones(s,1)}</span>`;
 if(!e){e=document.createElement("div");e.id="lls";document.body.appendChild(e);if(tt)tt.style.marginBottom="66px";ro=ro||new ResizeObserver(()=>situa());[document.getElementById("player"),document.getElementById("bar")].forEach(q=>q&&ro.observe(q))}
 const k=h.replace(/<span class="mut llt".*?<\/span>/,"");if(e._h!==k){e._h=k;e.innerHTML=h}situa()}
function situa(){const e=document.getElementById("lls");if(!e)return;const H=innerHeight,y=[document.getElementById("player"),document.getElementById("bar"),document.querySelector(".tipf")].map(q=>{if(!q||q.hidden)return H;const r=q.getBoundingClientRect(),c=getComputedStyle(q);return r.height&&c.visibility!=="hidden"&&+c.opacity>.05&&r.top<H?r.top:H}),b=Math.round(H-Math.min(...y))+8;if(e._b!==b){e._b=b;e.style.bottom=b+"px"}}
const st0=situa;situa=function(){st0();const w=document.getElementById("llw");w&&coloca(w)};
let D=null,seg=0;
function tic(){if(!K)return;const s=can();if(!s){cuelga("aca");return}if(document.hidden)return;
 gente().forEach(p=>{let n=0;try{const r=p.c.getReceivers()[0],q=r&&r.getSynchronizationSources&&r.getSynchronizationSources()[0];n=q&&q.audioLevel||0}catch(e){}const h=!p.mudo&&n>.012;p.ha=h?performance.now():p.ha||0;document.querySelectorAll(`.llc[data-s="${p.sid}"]`).forEach(e=>e.classList.toggle("ha",performance.now()-p.ha<450))});
 if(K.an&&!K.mudo&&!K.graba){D=D||new Uint8Array(512);K.an.getByteTimeDomainData(D);let m=0;for(const v of D)m=Math.max(m,Math.abs(v-128));if(m>6)K.ha=performance.now()}
 document.querySelectorAll(".llm").forEach(b=>b.classList.toggle("ha",!K.mudo&&!K.graba&&performance.now()-(K.ha||0)<450));
 if(enC()&&!pcAudio.paused){const o=gente().some(p=>performance.now()-(p.ha||0)<900)||performance.now()-(K.ha||0)<900,v=pcAudio.volume,q=o?.35:1;if(Math.abs(v-q)>.02)pcAudio.volume=Math.max(0,Math.min(1,v+Math.sign(q-v)*Math.min(.16,Math.abs(q-v))))}
 gente().forEach(p=>{if(p.c&&!unida(p)&&performance.now()-p.t>15000&&!p.tr)otraVez(p)});
 if(++seg%6===0){const v=texto(s);document.querySelectorAll(".llt").forEach(e=>{if(e.textContent!==v)e.textContent=v});if(!enSitio()!==!!document.getElementById("lls"))pinta();situa();if(seg%30===0&&K.pi&&K.pi.mia)pistaDi();if(seg%30===0)mezclaDi()}}
async function mira(s){if(!s||!s._pc||s._pc.status!=="active"||!puedeEntrar(s)||!puede()||K&&K.id===s.id)return;redes().catch(()=>{});try{const v=await rpc("pc_llamada",{p_id:s.id});if(v&&v.gente)VIVA[s.id]=v;else delete VIVA[s.id];clearTimeout(mira.t);if(v&&v.gente)mira.t=setTimeout(()=>{if(V.name==="song"&&V.id===s.id)mira(s)},20000);if(V.name==="song"&&V.id===s.id)pinta()}catch(e){}}
const cm0=window.comMira;window.comMira=function(s,at){if(s&&s._llat!==at){s._llat=at;mira(s)}return cm0&&cm0.apply(this,arguments)};
let ab="";const re0=window.render;window.render=function(){const r=re0.apply(this,arguments);const s=V.name==="song"&&V.id&&PC.get(V.id),k=s?s.id:"";if(k!==ab){ab=k;if(s)mira(s)}if(K){tira();linea();setTimeout(situa,90);setTimeout(situa,450);requestAnimationFrame(()=>{try{verso()}catch(e){}})}return r};
Object.assign(A,{llama:id=>entra(id),llfin:()=>cuelga(),
 llmudo:()=>{if(!K||K.lee)return;K.mudo=!K.mudo;const t=K.mic&&K.mic.getAudioTracks()[0];if(t)t.enabled=!K.mudo;if(rutaRed(K)&&window.RedRuta)RedRuta.sincroniza();estado();pinta()},
 llcam:()=>camara(!(K&&K.cam)),llgira:()=>camara(true,K&&K.fc==="user"?"environment":"user"),llgran:()=>{W.g=!W.g;ventana();caudal();estado()},
 llinv:async(id,u)=>{const k=K,s=can();if(!k||!s||(k.inv||{})[u])return;(k.inv=k.inv||{})[u]=1;pinta();try{await rpc("pc_llamada_invitar",{p_id:k.id,p_user:u});try{window.pushPing&&pushPing(null,"pc")}catch(e){}msgOk(x("ivd",pcNm(quien(s,u))));pinta()}catch(e){delete k.inv[u];pinta();msgErr(pcErr(e))}},
 llir:()=>{const s=can();if(!s)return;if(K.dir){const m=pcOtros(s)[0];if(m&&m.p.handle&&window.lyricOpenPub)lyricOpenPub(m.p.handle,false);return}V.modal=false;modal();openSong(s.id)}});

const abierto=()=>!!(window.esPro&&esPro())&&pcSigned();
let QQ=null,TB=null,SN=null,tono=null;
const poner=v=>{QQ=Array.isArray(v)?v:[];escucha()};
async function carga(){if(!abierto()||QQ)return;try{poner(await rpc("ll_ver"))}catch(e){}suena()}
async function escucha(){const q=QQ&&QQ.length&&!document.hidden&&abierto();if(!q){if(TB){const c=TB;TB=null;try{pcCli().removeChannel(c)}catch(e){}}return}
 if(TB||!pcCli().realtime)return;TB=1;try{const s=await pcCli().auth.getSession(),k=s&&s.data&&s.data.session&&s.data.session.access_token;if(!k){TB=null;return}pcCli().realtime.setAuth(k);
  TB=pcCli().channel("timbre:"+UID,{config:{private:true}}).on("broadcast",{event:"timbre"},m=>{const p=m.payload||{};if(p.k==="fin"&&SN&&SN.id===p.id)calla();else if(p.k==="suena")suena()});TB.subscribe()}catch(e){TB=null}}
document.addEventListener("visibilitychange",()=>{escucha();if(!document.hidden&&abierto())suena()});
async function suena(){if(!pcSigned())return;clearTimeout(suena.t);try{const v=await rpc("ll_suena"),m=(v||[]).find(q=>!K||K.id!==q.id);if(!m){calla();return}
  if(!SN||SN.id!==m.id){calla();SN=m;tarjeta();timbre()}suena.t=setTimeout(suena,Math.min(5000,Math.max(800,m.queda*1000+200)))}catch(e){if(SN)suena.t=setTimeout(suena,4000)}}
function calla(){clearTimeout(suena.t);if(tono){clearInterval(tono.i);try{tono.c.close()}catch(e){}tono=null}try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}SN=null;const e=document.getElementById("lltj");if(e){e.id="";e.classList.remove("ve");e.classList.add("llva");setTimeout(()=>e.remove(),280)}}
function nota(c,f,t0,g){[1,3.98].forEach((m,i)=>{const o=c.createOscillator(),a=c.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(0,t0);a.gain.linearRampToValueAtTime(g/(i?7:1),t0+.012);a.gain.exponentialRampToValueAtTime(.0001,t0+(i?.35:1.5));o.connect(a).connect(c.destination);o.start(t0);o.stop(t0+1.6)})}
function toca1(F,g,cada){try{const C=window.AudioContext||window.webkitAudioContext,c=new C(),d=()=>{if(c.state!=="running"){c.resume().catch(()=>{});return}F.forEach((f,i)=>nota(c,f,c.currentTime+.03+i*.19,g))};d();setTimeout(d,250*(c.state==="running"?1e6:1));return{c,i:setInterval(d,cada)}}catch(e){return null}}
function timbre(){if(TK&&TK.rec||K)return;tono=toca1([659.26,987.77,880],.16,2600);try{window.tacto&&tacto.on()&&navigator.vibrate&&navigator.vibrate([240,140,240])}catch(e){}}
function suenaMarca(k){const z=toca1([440,554.37],.05,3200);if(!z)return;const f=()=>{clearInterval(z.i);clearInterval(k.tm2);z.c.close().catch(()=>{})};k.tm2=setInterval(()=>{if(K!==k||gente().length)f()},200)}
const foto=(p,c)=>`<i class="llc${c||""}" style="--q:var(--ac)">${avIn(pcOkPh(p.photo)?p.photo:"",p.name||p.handle||"",ic("user"))}</i>`;
function tarjeta(){const m=SN;let e=document.getElementById("lltj");if(e)e.remove();e=document.createElement("div");e.id="lltj";e.setAttribute("role","alertdialog");e.setAttribute("aria-label",(m.name||"@"+m.handle)+" "+x(m.n>1?"llg":"lla"));if(L===3)e.dir="rtl";
 e.innerHTML=`<div class="llwc">${foto(m)}<span class="sm1"><b dir="auto">${esc(m.name||"@"+m.handle)}</b><span class="mut">${esc(x(m.n>1?"llg":"lla"))}</span></span><button class="ib llf" data-a="llno" aria-label="${esc(x("rec"))}">${FIN}</button><button class="ib llsi" data-a="llsi" aria-label="${esc(x("con2"))}">${TEL}</button></div>`;
 document.body.appendChild(e);requestAnimationFrame(()=>e.classList.add("ve"))}
window.llAjuste=()=>{if(!abierto())return"";if(!QQ)carga().then(()=>{if(QQ&&V.name==="settings")render()});const q=QQ||[];return`<div class="card bkc"><div class="bkh"><span class="sic" style="--c:#4f9d74">${TEL}</span><b>${esc(x("aj"))}</b></div><p class="mut bkl">${esc(x("ajd"))}</p><div class="llaj">${["sigo","colabora","artistas","oyentes"].map(k=>swR("llquien",k,esc(x("q_"+k)),"",q.includes(k))).join("")}</div><p class="mut bkl">${q.length?"":esc(x("ajn"))+" "}${esc(x("ajc"))}</p></div>`};
window.llPerfil=(p,b)=>{if(!b||!p||!abierto()||p.user_id===UID||!puede())return;rpc("ll_puedo",{p_user:p.user_id}).then(v=>{if(!v||!b.isConnected||b.parentElement.querySelector(".llpf"))return;const e=document.createElement("button");e.className="pill pubfol llpf";e.innerHTML=TEL+esc(x("ll"));e.onclick=()=>{if(K&&K.dir&&K.dir._pc.gente.some(g=>g.uid===p.user_id))return;entra("",{a:p.user_id,p:{u:p.user_id,name:p.name,handle:p.handle,photo:p.photo,account_type:p.account_type}})};b.insertAdjacentElement("afterend",e)}).catch(()=>{})};
let LI=null;
window.IDM=Object.assign(window.IDM||{},{llmas:m=>{const d=K&&K.dir,G=d?(LI||[]).filter(p=>!gente().some(g=>g.u===p.u)):[];m.innerHTML=`<div class="sheet"><div class="sh"><span class="sm1"><b>${esc(x("mas"))}</b></span><button class="ib" data-a="close" aria-label="${esc(t("close"))}">${ic("x")}</button></div>${LI?G.length?`<div class="llli">${G.map(p=>`<div class="llpe">${foto(p)}<span class="sm1"><b dir="auto">${esc(p.name||"@"+p.handle)}</b><span class="mut" dir="auto">@${esc(p.handle||"")}</span></span><button class="ib llt0" data-a="llinvd" data-v="${p.u}" ${(K.inv||{})[p.u]?"disabled":""} aria-label="${esc(x("inv",p.name||"@"+p.handle))}">${(K.inv||{})[p.u]?ic("check"):TEL}</button></div>`).join("")}</div>`:`<p class="mut">${esc(x("mav"))}</p>`:`<p class="mut">…</p>`}</div>`}});
Object.assign(A,{
 llno:()=>{const m=SN;calla();if(m)rpc("ll_rechazar",{p_id:m.id}).catch(()=>{})},
 llsi:()=>{const m=SN;if(!m)return;calla();entra(m.id,{id:m.id,p:m})},
 llquien:async(id,v)=>{if(!QQ)return;const a=QQ,n=a.includes(v)?a.filter(q=>q!==v):[...a,v];QQ=n;render();try{poner(await rpc("ll_poner",{p_quien:n}))}catch(e){QQ=a;msgErr(pcErr(e));render()}},
 llmas:()=>{if(!K||!K.dir)return;LI=null;V.modal="llmas";modal();rpc("ll_lista").then(v=>{LI=v||[]},()=>{LI=[]}).then(()=>{if(V.modal==="llmas")modal()})},
 llinvd:async(id,u)=>{const k=K;if(!k||!k.dir||(k.inv||{})[u])return;(k.inv=k.inv||{})[u]=1;if(V.modal==="llmas")modal();try{await rpc("ll_invitar",{p_id:k.id,p_user:u});const p=(LI||[]).find(q=>q.u===u);ponGente(k.dir,p&&[p]);try{window.pushPing&&pushPing(u,"ll_call",null,k.id)}catch(e){}if(V.modal==="llmas")modal()}catch(e){delete k.inv[u];if(V.modal==="llmas")modal();const m=String(e&&e.message||"");msgErr(x(/ocup/.test(m)?"eoc":/espera/.test(m)?"ees":/llena/.test(m)?"lle":"eno"))}}});
const kt0=window.ixKindTxt;window.ixKindTxt=k=>k==="ll_call"?x("av"):kt0?kt0(k):"";
const xn0=A.ixnotice;if(xn0)A.ixnotice=function(id,v){suena();return xn0.apply(this,arguments)};
try{navigator.serviceWorker&&navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.t==="llama"){suena();const s=V.name==="song"&&V.id&&PC.get(V.id);if(s)mira(s)}})}catch(e){}
{let n=0;const i=setInterval(()=>{n++;if(pcSigned()&&window.esPro&&(esPro()||n>20)||n>60){clearInterval(i);carga()}},1500)}
window.llamada={suena,get sn(){return SN},get k(){return K},entra,cuelga,mira,verso};
})();

{const e=document.createElement("script");e.src="./escucha.js";document.head.appendChild(e)}
