(()=>{
const P={
 t:["Dosier","Press kit","艺人资料","الملف الصحفي","Press kit","Dossier de presse","Press kit"],
 s:["Tu página para prensa, salas y promotores, con un solo enlace.","Your page for press, venues and promoters, with a single link.","给媒体、场地和主办方的页面，只需一个链接。","صفحتك للصحافة والقاعات والمنظمين، برابط واحد.","Halamanmu untuk media, venue, dan promotor, cukup satu tautan.","Ta page pour la presse, les salles et les organisateurs, avec un seul lien.","La tua pagina per stampa, locali e promoter, con un solo link."],
 p:["Se abre sin tener cuenta y se puede guardar en PDF.","It opens without an account and can be saved as a PDF.","无需账号即可打开，也可保存为 PDF。","يُفتح دون حساب ويمكن حفظه بصيغة PDF.","Bisa dibuka tanpa akun dan disimpan sebagai PDF.","Elle s’ouvre sans compte et peut s’enregistrer en PDF.","Si apre senza account e si può salvare in PDF."],
 on:["Dosier encendido","Press kit on","开启艺人资料","الملف مفعّل","Press kit aktif","Dossier activé","Press kit attivo"],
 od:["Apagado, el enlace no enseña nada.","When it’s off, the link shows nothing.","关闭时，链接不显示任何内容。","عند إيقافه لا يعرض الرابط شيئًا.","Jika mati, tautan tidak menampilkan apa pun.","Éteint, le lien ne montre rien.","Se è spento, il link non mostra nulla."],
 pr:["Tu perfil está en privado. Hazlo público para que el enlace funcione.","Your profile is private. Make it public for the link to work.","你的主页未公开。公开后链接才有效。","ملفك الشخصي خاص. اجعله عامًا ليعمل الرابط.","Profilmu privat. Jadikan publik agar tautannya berfungsi.","Ton profil est privé. Rends-le public pour que le lien fonctionne.","Il tuo profilo è privato. Rendilo pubblico perché il link funzioni."],
 fo:["Foto de prensa","Press photo","宣传照片","صورة صحفية","Foto pers","Photo de presse","Foto stampa"],
 fp:["Elegir foto","Choose photo","选择照片","اختر صورة","Pilih foto","Choisir une photo","Scegli foto"],
 fc:["Cambiar foto","Change photo","更换照片","غيّر الصورة","Ganti foto","Changer la photo","Cambia foto"],
 fq:["Quitar foto","Remove photo","移除照片","أزل الصورة","Hapus foto","Retirer la photo","Togli foto"],
 fn:["Ocupa toda la portada. Mejor vertical y con buena luz. Sin foto, la portada lleva tu nombre y el sello de Lyricist.","It fills the whole cover. Best upright and well lit. Without a photo, the cover carries your name and the Lyricist seal.","照片铺满整个封面，建议竖幅且光线好。没有照片时，封面显示你的名字和 Lyricist 印章。","تملأ الغلاف كله. الأفضل عمودية وبإضاءة جيدة. من دون صورة يحمل الغلاف اسمك وختم Lyricist.","Memenuhi seluruh sampul. Sebaiknya vertikal dan terang. Tanpa foto, sampul memuat namamu dan segel Lyricist.","Elle occupe toute la couverture. De préférence verticale et bien éclairée. Sans photo, la couverture porte ton nom et le sceau Lyricist.","Occupa tutta la copertina. Meglio verticale e con buona luce. Senza foto, la copertina porta il tuo nome e il sigillo Lyricist."],
 nu:["Tu número de artista","Your artist number","你的艺人编号","رقمك الفني","Nomor artismu","Ton numéro d’artiste","Il tuo numero d’artista"],
 b:["Biografía","Biography","简介","السيرة","Biografi","Biographie","Biografia"],
 bp:["Quién eres y qué haces, como se lo contarías a alguien que no te conoce.","Who you are and what you do, as you’d tell someone who doesn’t know you.","像对陌生人介绍那样，说说你是谁、做什么。","من أنت وماذا تقدّم، كما تحكيه لمن لا يعرفك.","Siapa kamu dan apa karyamu, seperti bercerita ke orang yang belum mengenalmu.","Qui tu es et ce que tu fais, comme tu le dirais à quelqu’un qui ne te connaît pas.","Chi sei e cosa fai, come lo diresti a chi non ti conosce."],
 h:["Trayectoria","Highlights","经历","محطات","Perjalanan","Parcours","Percorso"],
 hp:["Uno por línea, hasta 4: conciertos, premios, lanzamientos.","One per line, up to 4: shows, awards, releases.","每行一条，最多 4 条：演出、奖项、发行。","واحد في كل سطر، حتى 4: حفلات وجوائز وإصدارات.","Satu per baris, maksimal 4: konser, penghargaan, rilisan.","Un par ligne, jusqu’à 4 : concerts, prix, sorties.","Uno per riga, fino a 4: concerti, premi, uscite."],
 c:["Canciones","Songs","歌曲","الأغاني","Lagu","Chansons","Canzoni"],
 cp:["Hasta 5 de las que tienes publicadas.","Up to 5 of your published songs.","最多选择 5 首已发布的歌曲。","حتى 5 من أغانيك المنشورة.","Maksimal 5 dari lagu yang sudah terbit.","Jusqu’à 5 parmi tes chansons publiées.","Fino a 5 tra quelle pubblicate."],
 c0:["Aún no tienes canciones publicadas.","You haven’t published any songs yet.","你还没有发布歌曲。","لم تنشر أغاني بعد.","Belum ada lagu yang terbit.","Tu n’as pas encore publié de chansons.","Non hai ancora canzoni pubblicate."],
 k:["Contacto","Contact","联系方式","التواصل","Kontak","Contact","Contatti"],
 kp:["Lo verá cualquiera que tenga el enlace. Escribe solo lo que quieras compartir.","Anyone with the link will see it. Write only what you want to share.","任何拿到链接的人都能看到，只填写你愿意公开的内容。","سيراه كل من لديه الرابط. اكتب فقط ما تريد مشاركته.","Siapa pun yang punya tautan akan melihatnya. Tulis hanya yang ingin kamu bagikan.","Toute personne ayant le lien le verra. N’écris que ce que tu veux partager.","Lo vedrà chiunque abbia il link. Scrivi solo ciò che vuoi condividere."],
 kn:["Persona de contacto","Contact person","联系人","شخص التواصل","Narahubung","Personne à contacter","Persona di contatto"],
 km:["Correo","Email","邮箱","البريد","Email","E-mail","E-mail"],
 kt:["Teléfono con prefijo","Phone with country code","电话（含国家区号）","الهاتف مع رمز البلد","Telepon dengan kode negara","Téléphone avec indicatif","Telefono con prefisso"],
 wa:["También por WhatsApp","Also on WhatsApp","也可用 WhatsApp","أيضًا عبر WhatsApp","Juga lewat WhatsApp","Aussi sur WhatsApp","Anche su WhatsApp"],
 l:["Idioma de la página","Page language","页面语言","لغة الصفحة","Bahasa halaman","Langue de la page","Lingua della pagina"],
 g:["Guardar","Save","保存","احفظ","Simpan","Enregistrer","Salva"],
 gu:["Guardando","Saving","正在保存","جارٍ الحفظ","Menyimpan","Enregistrement","Salvataggio"],
 ok:["Dosier guardado","Press kit saved","已保存","حُفظ الملف","Press kit tersimpan","Dossier enregistré","Press kit salvato"],
 v:["Ver","View","查看","عرض","Lihat","Voir","Vedi"],
 e:["Enviar enlace","Send link","发送链接","أرسل الرابط","Kirim tautan","Envoyer le lien","Invia link"],
 er:["No se ha podido guardar. Prueba otra vez.","Couldn’t save it. Try again.","无法保存，请重试。","تعذّر الحفظ. حاول مرة أخرى.","Gagal menyimpan. Coba lagi.","Enregistrement impossible. Réessaie.","Non è stato possibile salvare. Riprova."],
 em:["Revisa el correo: falta algo.","Check the email: something’s missing.","请检查邮箱格式。","راجع البريد: ينقصه شيء.","Periksa email: ada yang kurang.","Vérifie l’e-mail : il manque quelque chose.","Controlla l’e-mail: manca qualcosa."],
 et:["Revisa el teléfono. Ejemplo: +34 600 000 000","Check the phone. Example: +34 600 000 000","请检查电话。例如：+34 600 000 000","راجع الهاتف. مثال: ‎+34 600 000 000","Periksa telepon. Contoh: +34 600 000 000","Vérifie le téléphone. Exemple : +34 600 000 000","Controlla il telefono. Esempio: +34 600 000 000"],
 ef:["Esa foto no se ha podido usar. Prueba con otra.","That photo couldn’t be used. Try another one.","无法使用该照片，请换一张。","تعذّر استخدام هذه الصورة. جرّب غيرها.","Foto itu tidak bisa dipakai. Coba yang lain.","Cette photo n’a pas pu être utilisée. Essaie-en une autre.","Non è stato possibile usare la foto. Provane un’altra."],
 ec:["No se ha podido abrir tu dosier.","Couldn’t open your press kit.","无法打开你的资料。","تعذّر فتح ملفك.","Press kit tidak bisa dibuka.","Impossible d’ouvrir ton dossier.","Non è stato possibile aprire il press kit."],
 ot:["Intentar otra vez","Try again","重试","حاول مرة أخرى","Coba lagi","Réessayer","Riprova"],
 st:["Sin título","Untitled","无标题","بلا عنوان","Tanpa judul","Sans titre","Senza titolo"]};
const LN=["Español","English","中文","العربية","Bahasa Indonesia","Français","Italiano"];
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=k=>P[k][li()];
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cu=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"",elite=()=>!!(window.esPro&&esPro()&&window.lgFounder&&lgFounder());
const CAMPOS="numero,activo,bio,foto,foto_w,foto_h,hitos,canciones,contacto,correo,tel,wa,idioma";
let D=null,C=[],du="",blob=null,url="",vieja="",mal=0,tk=0,ocupa=0,hecho=0;
const nuevo=()=>({activo:false,bio:"",foto:"",foto_w:0,foto_h:0,hitos:[],canciones:[],contacto:"",correo:"",tel:"",wa:false,idioma:li()});
const caja=()=>document.getElementById("dsrz"),quita=()=>{if(url)URL.revokeObjectURL(url);url="";blob=null};
const enlace=()=>{const h=String(S.artist.handle||"").replace(/^@/,"").toLowerCase();return h?"https://lyricist.es/dosier/"+encodeURIComponent(h):""};
const verFoto=()=>url||(D.foto?window.imgUrl("portadas/"+D.foto):"");
const carga=async()=>{const u=cu(),n=++tk;mal=0;if(du!==u){D=null;quita();du=u}if(D){pinta();return}
 try{const [a,b]=await Promise.all([window.lyricSB.from("dosier").select(CAMPOS).eq("user_id",u).maybeSingle(),window.lyricSB.from("public_songs").select("song_id,title").eq("user_id",u).order("updated_at",{ascending:false}).limit(60)]);if(a.error||b.error)throw 0;if(n!==tk||u!==cu())return;
  C=b.data||[];D=Object.assign(nuevo(),a.data||{});D.canciones=D.canciones.filter(i=>C.some(c=>c.song_id===i));vieja=D.foto;hecho=a.data?1:0}catch(e){if(n!==tk)return;mal=1}pinta()};
const campo=(k,l,v,o)=>`<label class="fl">${l}<input class="nt" data-dsr="${k}" value="${E(v)}" ${o}></label>`;
const pie=()=>{const e=document.getElementById("dsrp");if(!e)return;const l=enlace(),pub=!!(S.artist&&S.artist.pub),va=hecho&&D.activo&&l&&pub;
 e.innerHTML=`${D.activo&&!pub?`<p class="dsra">${x("pr")}</p>`:""}<button type="button" class="pri" data-a="dosierg"${ocupa?" disabled":""}>${ocupa?x("gu"):x("g")}</button>${va?`<div class="dsrb"><button type="button" class="pill" data-a="dosierv">${x("v")}</button><button type="button" class="pill" data-a="dosiere">${x("e")}</button></div><p class="dsru"><bdi dir="ltr">${E(l.replace("https://",""))}</bdi></p>`:""}${D.numero?`<p class="dsru">${x("nu")} <bdi dir="ltr">${String(D.numero).padStart(6,"0").replace(/(...)/,"$1 ")}</bdi></p>`:""}`};
const retrato=()=>{const e=document.getElementById("dsrf");if(!e)return;const f=verFoto();e.innerHTML=`${f?`<img src="${E(f)}" alt="${x("fo")}">`:""}<div class="dsrb"><button type="button" class="pill" data-a="dosierf">${x(f?"fc":"fp")}</button>${f?`<button type="button" class="pill" data-a="dosierq">${x("fq")}</button>`:""}</div><p class="dsrn">${x("fn")}</p>`};
const lista=()=>{const e=document.getElementById("dsrc");if(!e)return;e.innerHTML=C.length?C.map(c=>{const i=D.canciones.indexOf(c.song_id);return`<button type="button" class="dsri" data-a="dosierc" data-v="${E(c.song_id)}" aria-pressed="${i>=0}"${i<0&&D.canciones.length>=5?" disabled":""}><bdi>${E(c.title||x("st"))}</bdi><i aria-hidden="true">${i>=0?i+1:""}</i></button>`}).join(""):`<p class="dsrn">${x("c0")}</p>`};
const pinta=()=>{const m=caja();if(!m)return;if(mal){m.innerHTML=`<div class="dsrw"><p>${x("ec")}</p><button type="button" class="pri" data-a="dosierr">${x("ot")}</button></div>`;return}
 m.innerHTML=`${swR("dosiero","",x("on"),x("od"),D.activo)}
 <h4>${x("fo")}</h4><div id="dsrf"></div>
 <h4><label for="dsrbio">${x("b")}</label></h4><textarea class="nt" id="dsrbio" data-dsr="bio" maxlength="800" rows="7" dir="auto" placeholder="${E(x("bp"))}">${E(D.bio)}</textarea>
 <h4><label for="dsrhit">${x("h")}</label></h4><textarea class="nt" id="dsrhit" data-dsr="hitos" maxlength="460" rows="4" dir="auto" placeholder="${E(x("hp"))}">${E(D.hitos.join("\n"))}</textarea>
 <h4>${x("c")}</h4><p class="dsrn">${x("cp")}</p><div id="dsrc" role="group" aria-label="${x("c")}"></div>
 <h4>${x("k")}</h4><p class="dsrn">${x("kp")}</p>${campo("contacto",x("kn"),D.contacto,'maxlength="80" dir="auto" autocomplete="off"')}${campo("correo",x("km"),D.correo,'type="email" inputmode="email" maxlength="120" dir="ltr" autocomplete="off" autocapitalize="off"')}${campo("tel",x("kt"),D.tel,'type="tel" inputmode="tel" maxlength="24" dir="ltr" autocomplete="off"')}${swR("dosierw","",x("wa"),"",D.wa)}
 <h4><label for="dsrid">${x("l")}</label></h4><select id="dsrid" data-dsr="idioma">${LN.map((n,i)=>`<option value="${i}"${i===D.idioma?" selected":""}>${n}</option>`).join("")}</select><div id="dsrp"></div>`;retrato();lista();pie()};
const hoja=m=>{m.innerHTML=`<div class="sheet dsrm"><h3>${x("t")}</h3><p class="dsrs">${x("p")}</p><div id="dsrz"></div></div>`;
 m.querySelector(".dsrm").addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.dsr;if(!k||!D)return;const v=e.target.value;D[k]=k==="hitos"?v.split("\n").map(s=>s.trim().slice(0,110)).filter(Boolean).slice(0,4):k==="idioma"?+v:v});carga()};
window.IDM=Object.assign(window.IDM||{},{dosier:hoja});
window.dosierFila=()=>elite()?`<button type="button" class="cfsn0 dsrn0" data-a="dosier"><span><b>${x("t")}</b><small>${x("s")}</small></span><i aria-hidden="true"><i></i></i></button>`:"";
const talla=async f=>{const u=URL.createObjectURL(f);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)throw 0;
  const c=document.createElement("canvas"),g=c.getContext("2d");for(const m of [2400,2000,1600,1280,960]){const k=Math.min(1,m/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);
   for(const q of [.86,.78]){const b=await new Promise(r=>c.toBlob(r,"image/jpeg",q));if(b&&b.type==="image/jpeg"&&b.size<=524288)return{b,w:c.width,h:c.height}}}throw 0}finally{URL.revokeObjectURL(u)}};
const cambia=b=>{const v=b.getAttribute("aria-checked")!=="true";b.setAttribute("aria-checked",v);b.classList.toggle("on",v);return v};
Object.assign(A,{
 dosier:()=>{if(!elite())return;V.modal="dosier";modal()},
 dosierr:()=>carga(),
 dosiero:(i,v,b)=>{D.activo=cambia(b);pie()},
 dosierw:(i,v,b)=>{D.wa=cambia(b)},
 dosierc:(i,v)=>{const q=D.canciones.indexOf(v);if(q>=0)D.canciones.splice(q,1);else if(D.canciones.length<5)D.canciones.push(v);lista();const b=[...document.querySelectorAll(".dsri")].find(e=>e.dataset.v===v);if(b)b.focus({preventScroll:true})},
 dosierf:()=>pickFile("image/*",async f=>{try{const r=await talla(f);quita();blob=r.b;url=URL.createObjectURL(r.b);D.foto_w=r.w;D.foto_h=r.h;retrato()}catch(e){msgErr(x("ef"))}}),
 dosierq:()=>{quita();D.foto="";D.foto_w=D.foto_h=0;retrato()},
 dosierv:()=>{open(enlace(),"_blank","noopener")},
 dosiere:()=>enlaceManda(enlace(),(S.artist.name||"Lyricist")+" · "+x("t")),
 dosierg:async()=>{if(ocupa||!D)return;const m=D.correo.trim(),t=D.tel.trim();if(m&&!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(m))return msgErr(x("em"));if(t&&!/^\+?[0-9 ().-]{6,23}$/.test(t))return msgErr(x("et"));
  ocupa=1;pie();let sube="";try{const fotoNueva=blob?D.foto:undefined;if(blob)D.foto=vieja;const r=await window.lyricSB.rpc("dosier_pon",{p:D});if(r.error)throw r.error;D.numero=+r.data||0;if(blob){const hechos=await window.imgSubeLote([{destino:"dosier",blob}]);sube=hechos[0].path;D.foto=sube}else if(vieja&&vieja!==D.foto)covRm(vieja);vieja=D.foto;if(blob)quita();hecho=1;msgOk(x("ok"))}catch(e){if(sube)covRm(sube);D.foto=vieja;msgErr(x("er"))}
  ocupa=0;if(caja()){pie();retrato()}}});
})();
