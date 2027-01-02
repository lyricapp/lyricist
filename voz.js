(function(){
"use strict";
const raiz=typeof window!=="undefined"?window:globalThis;
const VERSION="2027-01-02";
const IDIOMAS=[["fak","Fang · experimental"],["lin","Lingala"],["swh","Suajili"],["yor","Yoruba"],["hau","Hausa"],["twi","Twi"],["zul","Zulú"],["amh","Amárico"],["eng","English"]];
const X={
 tab:["Leer en fang","Read in Fang","用芳语朗读","القراءة بالفانغ","Baca dalam Fang","Lire en fang","Leggere in fang"],
 tit:["Escucha tu letra en fang","Hear your lyric in Fang","听你的芳语歌词","اسمع كلماتك بالفانغ","Dengar lirikmu dalam Fang","Écoute tes paroles en fang","Ascolta il tuo testo in fang"],
 sub:["Experimental: el fang no está entrenado; se lee por sus sonidos con la voz cercana del lingala. Tú juzgas si suena a fang.","Experimental: Fang is not trained; it is read by its sounds with the nearby Lingala voice. You judge whether it sounds like Fang.","实验性：芳语未经训练；按其发音用相近的林加拉语声音朗读。由你判断是否像芳语。","تجريبي: الفانغ غير مدرّبة؛ تُقرأ بأصواتها بصوت اللينغالا القريب. أنت تحكم إن بدت كالفانغ.","Eksperimental: Fang belum dilatih; dibaca menurut bunyinya dengan suara Lingala terdekat. Kamu menilai apakah terdengar seperti Fang.","Expérimental : le fang n’est pas entraîné ; il est lu par ses sons avec la voix proche du lingala. À toi de juger s’il sonne fang.","Sperimentale: il fang non è addestrato; viene letto per i suoi suoni con la voce vicina del lingala. Giudica tu se suona fang."],
 texto:["Texto a leer","Text to read","要朗读的文本","النص للقراءة","Teks untuk dibaca","Texte à lire","Testo da leggere"],
 idioma:["Idioma","Language","语言","اللغة","Bahasa","Langue","Lingua"],
 ejemplo:["Ej.: ámbolan, mene mvuá","E.g. ámbolan, mene mvuá","例如：ámbolan, mene mvuá","مثال: ámbolan, mene mvuá","Mis. ámbolan, mene mvuá","Ex. : ámbolan, mene mvuá","Es.: ámbolan, mene mvuá"],
 aviso:["Para leerlo, este texto se envía a un servidor externo que ejecuta Africa TTS de AfriSpeech. El resultado se guarda en tu biblioteca privada. Nada se publica.","To read it, this text is sent to an external server running AfriSpeech’s Africa TTS. The result is saved in your private library. Nothing is published.","为朗读，此文本会发送到运行 AfriSpeech 的 Africa TTS 的外部服务器。结果保存到你的私人资料库。不会发布任何内容。","لقراءته، يُرسل هذا النص إلى خادم خارجي يشغّل Africa TTS من AfriSpeech. تُحفظ النتيجة في مكتبتك الخاصة. لا يُنشر شيء.","Untuk membacanya, teks ini dikirim ke server eksternal yang menjalankan Africa TTS dari AfriSpeech. Hasilnya disimpan di pustaka pribadimu. Tidak ada yang diterbitkan.","Pour le lire, ce texte est envoyé à un serveur externe qui exécute Africa TTS d’AfriSpeech. Le résultat est enregistré dans ta bibliothèque privée. Rien n’est publié.","Per leggerlo, questo testo viene inviato a un server esterno che esegue Africa TTS di AfriSpeech. Il risultato si salva nella tua libreria privata. Non viene pubblicato nulla."],
 apagado:["Todavía no está encendido: falta la licencia comercial gratuita de AfriSpeech y el servidor de voz. Sin pagos automáticos.","Not switched on yet: AfriSpeech’s free commercial licence and the voice server are still missing. No automatic payments.","尚未开启：还缺 AfriSpeech 的免费商业许可证和语音服务器。不会自动付款。","لم يُفعّل بعد: ما زالت رخصة AfriSpeech التجارية المجانية وخادم الصوت مفقودين. لا مدفوعات تلقائية.","Belum dinyalakan: lisensi komersial gratis AfriSpeech dan server suara masih belum ada. Tanpa pembayaran otomatis.","Pas encore activé : il manque la licence commerciale gratuite d’AfriSpeech et le serveur vocal. Aucun paiement automatique.","Non ancora acceso: mancano la licenza commerciale gratuita di AfriSpeech e il server vocale. Nessun pagamento automatico."],
 leer:["Leer y guardar","Read and save","朗读并保存","اقرأ واحفظ","Baca dan simpan","Lire et enregistrer","Leggi e salva"],
 escribe:["Escribe primero el texto.","Write the text first.","请先写文本。","اكتب النص أولًا.","Tulis teksnya dulu.","Écris d’abord le texte.","Scrivi prima il testo."],
 enviando:["Leyendo… Puede tardar unos minutos.","Reading… It may take a few minutes.","正在朗读…可能需要几分钟。","جارٍ القراءة… قد يستغرق بضع دقائق.","Membaca… Mungkin perlu beberapa menit.","Lecture… Cela peut prendre quelques minutes.","Lettura… Può richiedere alcuni minuti."],
 listo:["Lectura guardada en tu biblioteca","Reading saved in your library","朗读已保存到你的资料库","حُفظت القراءة في مكتبتك","Bacaan tersimpan di pustakamu","Lecture enregistrée dans ta bibliothèque","Lettura salvata nella tua libreria"],
 fallo:["No se ha podido leer. No se ha guardado nada.","It could not be read. Nothing was saved.","未能朗读。未保存任何内容。","تعذّرت القراءة. لم يُحفظ شيء.","Tidak dapat dibaca. Tidak ada yang disimpan.","Impossible de le lire. Rien n’a été enregistré.","Non è stato possibile leggerlo. Non è stato salvato nulla."],
 suelo:["Esta prueba ya no tiene margen seguro. No se ha enviado nada.","This test no longer has a safe margin. Nothing was sent.","此测试已没有安全余量。未发送任何内容。","لم يعد لهذه التجربة هامش آمن. لم يُرسل شيء.","Uji ini tidak lagi punya margin aman. Tidak ada yang dikirim.","Ce test n’a plus de marge sûre. Rien n’a été envoyé.","Questa prova non ha più margine sicuro. Non è stato inviato nulla."],
 ocupado:["Ya hay una lectura en marcha. Espera a que termine.","A reading is already running. Wait for it to finish.","已有一个朗读在进行中。请等它完成。","هناك قراءة جارية بالفعل. انتظر حتى تنتهي.","Sudah ada bacaan berjalan. Tunggu hingga selesai.","Une lecture est déjà en cours. Attends qu’elle se termine.","C’è già una lettura in corso. Aspetta che finisca."],
 cred:["Voz: Africa TTS de AfriSpeech · CC BY-NC 4.0; uso comercial con licencia gratuita CC BY 4.0 aprobada.","Voice: Africa TTS by AfriSpeech · CC BY-NC 4.0; commercial use with approved free CC BY 4.0 licence.","声音：AfriSpeech 的 Africa TTS · CC BY-NC 4.0；商业使用需获批的免费 CC BY 4.0 许可证。","الصوت: Africa TTS من AfriSpeech · CC BY-NC 4.0؛ الاستخدام التجاري برخصة CC BY 4.0 المجانية المعتمدة.","Suara: Africa TTS oleh AfriSpeech · CC BY-NC 4.0; penggunaan komersial dengan lisensi CC BY 4.0 gratis yang disetujui.","Voix : Africa TTS d’AfriSpeech · CC BY-NC 4.0 ; usage commercial avec licence gratuite CC BY 4.0 approuvée.","Voce: Africa TTS di AfriSpeech · CC BY-NC 4.0; uso commerciale con licenza gratuita CC BY 4.0 approvata."]};
const tx=k=>X[k][(typeof S!=="undefined"?S.lang|0:0)]||X[k][0];
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let puede=null,ocupado=false,texto="",idioma="fak";
const logo=()=>`<svg class="vozlogo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/></svg>`;
const estadoAT=()=>raiz.__AT||(typeof AT!=="undefined"?AT:null);
async function mira(){if(puede)return puede;
 try{const r=await raiz.lyricSB.rpc("voz_puede");puede=r.error?{permitido:false}:r.data}
 catch(e){puede={permitido:false}}
 return puede}
function tarjeta(){const on=puede&&puede.permitido;
 return `<section class="card vozcard" aria-label="${E(tx("tit"))}"><h3>${logo()}<span>${E(tx("tit"))}</span></h3><p class="mut">${E(tx("sub"))}</p><div class="vozgrid"><label>${E(tx("texto"))}<textarea id="voz-texto" rows="4" maxlength="${puede&&puede.max_texto?puede.max_texto:1000}" placeholder="${E(tx("ejemplo"))}" ${ocupado?"disabled":""}>${E(texto)}</textarea></label><label>${E(tx("idioma"))}<select id="voz-idioma" ${ocupado?"disabled":""}>${IDIOMAS.map(([c,n])=>`<option value="${c}"${c===idioma?" selected":""}>${E(n)}</option>`).join("")}</select></label>${on?`<p>${E(tx("aviso"))}</p><button type="button" class="pri" id="voz-leer" ${ocupado?"disabled":""}>${E(ocupado?tx("enviando"):tx("leer"))}</button>`:`<p class="mut">${E(tx("apagado"))}</p>`}<p class="mut vozcred">${E(tx("cred"))}</p></div></section>`}
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function sigue(trabajo){for(let i=0;i<60;i++){
 const r=await raiz.lyricSB.functions.invoke("voz-africa",{body:{accion:"estado",trabajo}});
 const d=r.data||{};if(d.estado==="listo")return true;
 if(d.estado==="fallo"||d.estado==="cancelado"||r.error)return false;
 await espera(6000)}return false}
async function lee(){if(ocupado)return;
 texto=(document.getElementById("voz-texto")||{}).value||"";
 idioma=(document.getElementById("voz-idioma")||{}).value||"fak";
 if(!texto.trim()){if(typeof msg==="function")msg(tx("escribe"));return}
 ocupado=true;if(typeof render==="function")render();
 try{const r=await raiz.lyricSB.functions.invoke("voz-africa",{body:{accion:"crear",texto:texto.trim(),idioma,consentimiento:true,version:VERSION}});
  const d=r.data||{};
  if(r.error||!d.trabajo){if(typeof msgErr==="function")msgErr(d.error==="suelo"||d.error==="tope_usuario"?tx("suelo"):d.error==="ocupado"?tx("ocupado"):tx("fallo"));return}
  const ok=d.estado==="listo"||await sigue(d.trabajo);
  if(ok){if(typeof msgOk==="function")msgOk(tx("listo"));if(raiz.bibliotecaRecarga)bibliotecaRecarga()}
  else if(typeof msgErr==="function")msgErr(tx("fallo"));
 }catch(e){if(typeof msgErr==="function")msgErr(tx("fallo"))}
 finally{ocupado=false;if(typeof render==="function")render()}}
function conecta(){const t=document.getElementById("voz-texto");
 if(t&&!t.dataset.voz){t.dataset.voz="1";t.addEventListener("input",()=>texto=t.value)}
 const s=document.getElementById("voz-idioma");
 if(s&&!s.dataset.voz){s.dataset.voz="1";s.addEventListener("change",()=>idioma=s.value)}
 const b=document.getElementById("voz-leer");
 if(b&&!b.dataset.voz){b.dataset.voz="1";b.addEventListener("click",lee)}}
raiz.vozTab=()=>{const a=estadoAT(),on=!!(a&&a.tab==="voz");
 return `<button type="button" class="voztab${on?" on":""}" role="tab" aria-selected="${on}" data-a="atttab" data-v="voz">${logo()}<span>${E(tx("tab"))}</span></button>`};
raiz.vozCard=()=>{const a=estadoAT();if(!a||a.tab!=="voz")return "";
 if(!puede)mira().then(()=>{if(typeof render==="function")render()});
 setTimeout(conecta,0);return tarjeta()};
if(typeof document!=="undefined"&&!raiz.__vozToque){raiz.__vozToque=true;
 document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-a="atttab"][data-v="voz"]');
  if(!b)return;const a=estadoAT();if(a)a.tab="voz";
  if(typeof render==="function")render()},true)}
raiz.vozAfrica={IDIOMAS,VERSION};
if(typeof module!=="undefined"&&module.exports)module.exports=raiz.vozAfrica;
})();
