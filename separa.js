(function(){
"use strict";
if(typeof document==="undefined")return;
const VERSION="2027-01-02";
const PARTES=["vocal","drum","bass","electric_guitar","acoustic_piano"];
const X={
 t:["Separar partes","Separate parts","分离声部","فصل الأجزاء","Pisahkan bagian","Séparer les parties","Separa le parti"],
 vocal:["Voz","Vocals","人声","الغناء","Vokal","Voix","Voce"],
 drum:["Batería","Drums","鼓","الطبول","Drum","Batterie","Batteria"],
 bass:["Bajo","Bass","贝斯","الباس","Bass","Basse","Basso"],
 electric_guitar:["Guitarra eléctrica","Electric guitar","电吉他","الغيتار الكهربائي","Gitar listrik","Guitare électrique","Chitarra elettrica"],
 acoustic_piano:["Piano","Piano","钢琴","البيانو","Piano","Piano","Pianoforte"],
 resto:["El resto llega también como parte extra.","The rest also comes back as an extra part.","其余部分也会作为额外声部返回。","يعود الباقي أيضًا كجزء إضافي.","Sisanya juga kembali sebagai bagian tambahan.","Le reste revient aussi comme partie supplémentaire.","Il resto torna anche come parte extra."],
 aviso:["Para separarlo, este audio se envía a Gaudio Lab, un servicio externo de audio. Gaudio Lab guarda los archivos enviados hasta 3 días y los enlaces de descarga valen 48 horas. Al terminar, las partes se guardan en tu biblioteca privada de Lyricist. Nada se publica.","To separate it, this audio is sent to Gaudio Lab, an external audio service. Gaudio Lab stores sent files for up to 3 days and download links last 48 hours. When it finishes, the parts are saved in your private Lyricist library. Nothing is published.","为进行分离，此音频会发送到外部音频服务 Gaudio Lab。Gaudio Lab 会将发送的文件保存最多 3 天，下载链接有效期为 48 小时。完成后，各声部会保存到你的 Lyricist 私人资料库。不会发布任何内容。","لفصله، يُرسل هذا الصوت إلى Gaudio Lab، خدمة صوت خارجية. تحفظ Gaudio Lab الملفات المرسلة حتى 3 أيام وروابط التنزيل صالحة 48 ساعة. عند الانتهاء تُحفظ الأجزاء في مكتبتك الخاصة في Lyricist. لا يُنشر شيء.","Untuk memisahkannya, audio ini dikirim ke Gaudio Lab, layanan audio eksternal. Gaudio Lab menyimpan file terkirim hingga 3 hari dan tautan unduhan berlaku 48 jam. Setelah selesai, bagiannya disimpan di pustaka pribadi Lyricist-mu. Tidak ada yang diterbitkan.","Pour le séparer, cet audio est envoyé à Gaudio Lab, un service audio externe. Gaudio Lab conserve les fichiers envoyés jusqu’à 3 jours et les liens de téléchargement valent 48 heures. À la fin, les parties sont enregistrées dans ta bibliothèque privée Lyricist. Rien n’est publié.","Per separarlo, questo audio viene inviato a Gaudio Lab, un servizio audio esterno. Gaudio Lab conserva i file inviati fino a 3 giorni e i link di download valgono 48 ore. Alla fine le parti si salvano nella tua libreria privata di Lyricist. Non viene pubblicato nulla."],
 acepto:["Entiendo y quiero enviarlo","I understand and want to send it","我明白，并希望发送","أفهم وأريد إرساله","Saya paham dan ingin mengirimnya","Je comprends et je veux l’envoyer","Capisco e voglio inviarlo"],
 no:["Ahora no","Not now","现在不要","ليس الآن","Nanti saja","Pas maintenant","Non ora"],
 elige:["Elige al menos una parte.","Choose at least one part.","请至少选择一个声部。","اختر جزءًا واحدًا على الأقل.","Pilih setidaknya satu bagian.","Choisis au moins une partie.","Scegli almeno una parte."],
 enviando:["Enviando y separando… Puede tardar unos minutos.","Sending and separating… It may take a few minutes.","正在发送并分离…可能需要几分钟。","جارٍ الإرسال والفصل… قد يستغرق بضع دقائق.","Mengirim dan memisahkan… Mungkin perlu beberapa menit.","Envoi et séparation… Cela peut prendre quelques minutes.","Invio e separazione… Può richiedere alcuni minuti."],
 listo:["Partes guardadas en tu biblioteca","Parts saved in your library","声部已保存到你的资料库","حُفظت الأجزاء في مكتبتك","Bagian tersimpan di pustakamu","Parties enregistrées dans ta bibliothèque","Parti salvate nella tua libreria"],
 fallo:["No se ha podido separar. Tu audio sigue como estaba.","It could not be separated. Your audio is unchanged.","未能分离。你的音频保持原样。","تعذّر الفصل. صوتك كما كان.","Tidak dapat dipisahkan. Audiomu tetap seperti semula.","Impossible de le séparer. Ton audio reste inchangé.","Non è stato possibile separarlo. Il tuo audio resta com’era."],
 suelo:["Esta prueba interna ya no tiene margen seguro. No se ha enviado nada.","This internal test no longer has a safe margin. Nothing was sent.","此内部测试已没有安全余量。未发送任何内容。","لم يعد لهذه التجربة الداخلية هامش آمن. لم يُرسل شيء.","Uji internal ini tidak lagi punya margin aman. Tidak ada yang dikirim.","Ce test interne n’a plus de marge sûre. Rien n’a été envoyé.","Questa prova interna non ha più margine sicuro. Non è stato inviato nulla."],
 largo:["Este audio es demasiado largo para esta prueba.","This audio is too long for this test.","此音频对本次测试来说太长。","هذا الصوت طويل جدًا لهذه التجربة.","Audio ini terlalu panjang untuk uji ini.","Cet audio est trop long pour ce test.","Questo audio è troppo lungo per questa prova."]};
const tx=k=>X[k][S.lang|0]||X[k][0];
let puede=null,D=null,ocupado=false;
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
window.separaMira=async()=>{if(puede)return puede;
 try{const r=await window.lyricSB.rpc("separa_puede");
  puede=r.error?{permitido:false}:r.data}catch(e){puede={permitido:false}}
 return puede};
window.separaBoton=(clave,segundos)=>puede&&puede.permitido&&clave
 ?`<button type="button" class="pill" data-a="sepabre" data-v="${E(clave)}" data-s="${Math.round(segundos||0)}">${tx("t")}</button>`:"";
const hoja=m=>{if(!D){m.innerHTML="";return}
 m.innerHTML=`<div class="sheet sepsheet"><div class="seph"><button type="button" class="ib" data-a="mclose" aria-label="×">${typeof ic==="function"?ic("x"):"×"}</button><h3>${tx("t")}</h3></div><div class="sepp">${PARTES.map(p=>`<label class="sepc"><input type="checkbox" data-sepparte="${p}"${p==="vocal"?" checked":""}><span>${tx(p)}</span></label>`).join("")}</div><p class="mut">${tx("resto")}</p><p>${tx("aviso")}</p><div class="sepb"><button type="button" class="pri" data-a="sepenvia" ${ocupado?"disabled":""}>${ocupado?tx("enviando"):tx("acepto")}</button><button type="button" class="pill" data-a="mclose">${tx("no")}</button></div></div>`};
window.IDM=Object.assign(window.IDM||{},{separa:hoja});
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function sigue(trabajo){for(let i=0;i<40;i++){
  const r=await window.lyricSB.functions.invoke("separa-audio",
   {body:{accion:"estado",trabajo}});
  const d=r.data||{};
  if(d.estado==="listo")return true;
  if(d.estado==="fallo"||d.estado==="cancelado"||r.error)return false;
  await espera(6000)}
 return false}
Object.assign(A,{
 sepabre:async(id,v,b)=>{const p=await separaMira();if(!p.permitido)return;
  D={clave:v,segundos:+(b&&b.dataset.s)||0};V.modal="separa";modal()},
 sepenvia:async()=>{if(ocupado||!D)return;
  const partes=[...document.querySelectorAll("[data-sepparte]:checked")]
   .map(x=>x.dataset.sepparte);
  if(!partes.length){msg(tx("elige"));return}
  if(puede&&puede.max_segundos&&D.segundos>puede.max_segundos){msg(tx("largo"));return}
  ocupado=true;modal();
  try{const r=await window.lyricSB.functions.invoke("separa-audio",{body:{
    accion:"crear",clave:D.clave,partes,segundos:D.segundos,
    consentimiento:true,version:VERSION}});
   const d=r.data||{};
   if(r.error||!d.trabajo){msgErr(d.error==="suelo"||d.error==="tope_usuario"
     ?tx("suelo"):d.error==="limite"?tx("largo"):tx("fallo"));return}
   const ok=d.estado==="listo"||await sigue(d.trabajo);
   V.modal=false;modal();
   if(ok)msgOk(tx("listo"));else msgErr(tx("fallo"));
   if(ok&&window.bibliotecaRecarga)bibliotecaRecarga();
  }catch(e){msgErr(tx("fallo"))}
  finally{ocupado=false;if(V.modal==="separa")modal()}}
});
window.separaTextos=X;
})();
