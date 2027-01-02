(function(){
"use strict";
if(typeof document==="undefined")return;
const VERSION="2027-01-02";
const X={
 t:["Pulir con SonicMaster","Polish with SonicMaster","用 SonicMaster 精修","تحسين بـ SonicMaster","Poles dengan SonicMaster","Polir avec SonicMaster","Rifinire con SonicMaster"],
 pide:["Dile qué quieres mejorar","Tell it what to improve","告诉它你想改善什么","قل له ما تريد تحسينه","Katakan apa yang ingin diperbaiki","Dis ce que tu veux améliorer","Digli cosa vuoi migliorare"],
 ejemplo:["Ej.: voz más clara y cálida, menos ruido, como una grabación de estudio","E.g. clearer, warmer voice, less noise, like a studio recording","例如：人声更清晰温暖，噪音更少，像录音棚录音","مثال: صوت أوضح وأدفأ، ضجيج أقل، كتسجيل استوديو","Mis. suara lebih jernih dan hangat, lebih sedikit noise, seperti rekaman studio","Ex. : voix plus claire et chaude, moins de bruit, comme un enregistrement de studio","Es.: voce più chiara e calda, meno rumore, come una registrazione in studio"],
 aviso:["Para pulirlo, este audio y tu instrucción se envían a un servidor externo que ejecuta SonicMaster (AMAAI Lab, SUTD), cuyo modelo de audio usa tecnología de Stability AI bajo su licencia comunitaria. El servidor externo procesa el audio fuera de Lyricist. Al terminar, el resultado se guarda en tu biblioteca privada de Lyricist. Nada se publica y tu audio original no se toca.","To polish it, this audio and your instruction are sent to an external server running SonicMaster (AMAAI Lab, SUTD), whose audio model uses Stability AI technology under its community licence. The external server processes the audio outside Lyricist. When it finishes, the result is saved in your private Lyricist library. Nothing is published and your original audio is untouched.","为进行精修，此音频和你的指令会发送到运行 SonicMaster（AMAAI Lab，SUTD）的外部服务器，其音频模型使用 Stability AI 技术并遵循其社区许可证。外部服务器会在 Lyricist 之外处理音频。完成后，结果会保存到你的 Lyricist 私人资料库。不会发布任何内容，你的原始音频也不会被改动。","لتحسينه، يُرسل هذا الصوت وتعليماتك إلى خادم خارجي يشغّل SonicMaster ‏(AMAAI Lab, SUTD)، ويستخدم نموذجه الصوتي تقنية Stability AI بموجب ترخيصها المجتمعي. يعالج الخادم الخارجي الصوت خارج Lyricist. عند الانتهاء تُحفظ النتيجة في مكتبتك الخاصة في Lyricist. لا يُنشر شيء وصوتك الأصلي لا يُمس.","Untuk memolesnya, audio ini dan instruksimu dikirim ke server eksternal yang menjalankan SonicMaster (AMAAI Lab, SUTD), yang model audionya memakai teknologi Stability AI di bawah lisensi komunitasnya. Server eksternal memproses audio di luar Lyricist. Setelah selesai, hasilnya disimpan di pustaka pribadi Lyricist-mu. Tidak ada yang diterbitkan dan audio aslimu tidak diubah.","Pour le polir, cet audio et ton instruction sont envoyés à un serveur externe qui exécute SonicMaster (AMAAI Lab, SUTD), dont le modèle audio utilise la technologie de Stability AI sous sa licence communautaire. Le serveur externe traite l’audio hors de Lyricist. À la fin, le résultat est enregistré dans ta bibliothèque privée Lyricist. Rien n’est publié et ton audio d’origine n’est pas touché.","Per rifinirlo, questo audio e la tua istruzione vengono inviati a un server esterno che esegue SonicMaster (AMAAI Lab, SUTD), il cui modello audio usa tecnologia Stability AI con la sua licenza community. Il server esterno elabora l’audio fuori da Lyricist. Alla fine il risultato si salva nella tua libreria privata di Lyricist. Non viene pubblicato nulla e il tuo audio originale non viene toccato."],
 acepto:["Entiendo y quiero enviarlo","I understand and want to send it","我明白，并希望发送","أفهم وأريد إرساله","Saya paham dan ingin mengirimnya","Je comprends et je veux l’envoyer","Capisco e voglio inviarlo"],
 no:["Ahora no","Not now","现在不要","ليس الآن","Nanti saja","Pas maintenant","Non ora"],
 escribe:["Escribe primero qué quieres mejorar.","Write what you want to improve first.","请先写下你想改善什么。","اكتب أولًا ما تريد تحسينه.","Tulis dulu apa yang ingin diperbaiki.","Écris d’abord ce que tu veux améliorer.","Scrivi prima cosa vuoi migliorare."],
 enviando:["Enviando y puliendo… Puede tardar unos minutos.","Sending and polishing… It may take a few minutes.","正在发送并精修…可能需要几分钟。","جارٍ الإرسال والتحسين… قد يستغرق بضع دقائق.","Mengirim dan memoles… Mungkin perlu beberapa menit.","Envoi et polissage… Cela peut prendre quelques minutes.","Invio e rifinitura… Può richiedere alcuni minuti."],
 listo:["Resultado guardado en tu biblioteca","Result saved in your library","结果已保存到你的资料库","حُفظت النتيجة في مكتبتك","Hasil tersimpan di pustakamu","Résultat enregistré dans ta bibliothèque","Risultato salvato nella tua libreria"],
 fallo:["No se ha podido pulir. Tu audio sigue como estaba.","It could not be polished. Your audio is unchanged.","未能精修。你的音频保持原样。","تعذّر التحسين. صوتك كما كان.","Tidak dapat dipoles. Audiomu tetap seperti semula.","Impossible de le polir. Ton audio reste inchangé.","Non è stato possibile rifinirlo. Il tuo audio resta com’era."],
 suelo:["Esta prueba interna ya no tiene margen seguro. No se ha enviado nada.","This internal test no longer has a safe margin. Nothing was sent.","此内部测试已没有安全余量。未发送任何内容。","لم يعد لهذه التجربة الداخلية هامش آمن. لم يُرسل شيء.","Uji internal ini tidak lagi punya margin aman. Tidak ada yang dikirim.","Ce test interne n’a plus de marge sûre. Rien n’a été envoyé.","Questa prova interna non ha più margine sicuro. Non è stato inviato nulla."],
 ocupado:["Ya hay un pulido en marcha. Espera a que termine.","A polish is already running. Wait for it to finish.","已有一个精修在进行中。请等它完成。","هناك تحسين جارٍ بالفعل. انتظر حتى ينتهي.","Sudah ada pemolesan berjalan. Tunggu hingga selesai.","Un polissage est déjà en cours. Attends qu’il se termine.","C’è già una rifinitura in corso. Aspetta che finisca."],
 largo:["Este audio es demasiado largo para esta prueba.","This audio is too long for this test.","此音频对本次测试来说太长。","هذا الصوت طويل جدًا لهذه التجربة.","Audio ini terlalu panjang untuk uji ini.","Cet audio est trop long pour ce test.","Questo audio è troppo lungo per questa prova."]};
const tx=k=>X[k][S.lang|0]||X[k][0];
let puede=null,D=null,ocupado=false;
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
window.sonicMira=async()=>{if(puede)return puede;
 try{const r=await window.lyricSB.rpc("sonic_puede");
  puede=r.error?{permitido:false}:r.data}catch(e){puede={permitido:false}}
 return puede};
window.sonicBoton=(clave,segundos)=>puede&&puede.permitido&&clave
 ?`<button type="button" class="pill" data-a="sonabre" data-v="${E(clave)}" data-s="${Math.round(segundos||0)}">${tx("t")}</button>`:"";
const hoja=m=>{if(!D){m.innerHTML="";return}
 m.innerHTML=`<div class="sheet sepsheet"><div class="seph"><button type="button" class="ib" data-a="mclose" aria-label="×">${typeof ic==="function"?ic("x"):"×"}</button><h3>${tx("t")}</h3></div><label class="sonlb" for="sonprompt">${tx("pide")}</label><textarea id="sonprompt" class="sonprompt" rows="3" maxlength="${puede&&puede.max_prompt?puede.max_prompt:500}" placeholder="${E(tx("ejemplo"))}" ${ocupado?"disabled":""}></textarea><p>${tx("aviso")}</p><div class="sepb"><button type="button" class="pri" data-a="sonenvia" ${ocupado?"disabled":""}>${ocupado?tx("enviando"):tx("acepto")}</button><button type="button" class="pill" data-a="mclose">${tx("no")}</button></div></div>`};
window.IDM=Object.assign(window.IDM||{},{sonic:hoja});
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function sigue(trabajo){for(let i=0;i<60;i++){
  const r=await window.lyricSB.functions.invoke("sonic-audio",
   {body:{accion:"estado",trabajo}});
  const d=r.data||{};
  if(d.estado==="listo")return true;
  if(d.estado==="fallo"||d.estado==="cancelado"||r.error)return false;
  await espera(6000)}
 return false}
Object.assign(A,{
 sonabre:async(id,v,b)=>{const p=await sonicMira();if(!p.permitido)return;
  D={clave:v,segundos:+(b&&b.dataset.s)||0};V.modal="sonic";modal()},
 sonenvia:async()=>{if(ocupado||!D)return;
  const prompt=(document.getElementById("sonprompt")||{}).value||"";
  if(!prompt.trim()){msg(tx("escribe"));return}
  if(puede&&puede.max_segundos&&D.segundos>puede.max_segundos){msg(tx("largo"));return}
  ocupado=true;modal();
  const ta=document.getElementById("sonprompt");if(ta)ta.value=prompt;
  try{const r=await window.lyricSB.functions.invoke("sonic-audio",{body:{
    accion:"crear",clave:D.clave,prompt:prompt.trim(),segundos:D.segundos,
    consentimiento:true,version:VERSION}});
   const d=r.data||{};
   if(r.error||!d.trabajo){msgErr(d.error==="suelo"||d.error==="tope_usuario"
     ?tx("suelo"):d.error==="ocupado"?tx("ocupado")
     :d.error==="limite"?tx("largo"):tx("fallo"));return}
   const ok=d.estado==="listo"||await sigue(d.trabajo);
   V.modal=false;modal();
   if(ok)msgOk(tx("listo"));else msgErr(tx("fallo"));
   if(ok&&window.bibliotecaRecarga)bibliotecaRecarga();
  }catch(e){msgErr(tx("fallo"))}
  finally{ocupado=false;if(V.modal==="sonic")modal()}}
});
window.sonicTextos=X;
})();
