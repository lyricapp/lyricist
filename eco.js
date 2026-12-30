/* Ecosistema: las redes del artista reunidas en su perfil público. YouTube lleva nuestro diseño (datos de la función
   eco-youtube); TikTok, Instagram, Spotify, Apple Music y SoundCloud salen en su propio recuadro oficial, sin cargar
   código suyo en la app. El recuadro no se ve hasta que tiene algo que enseñar; si la red no lo deja mostrar
   (cuenta privada, publicación borrada), sale nuestra tarjeta y solo su dueño ve por qué. Las cifras son siempre de cada red: nunca se suman entre ellas. */
(function(){
const X=window.ECOX;if(!X)return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const T={
 kn:["tiene un vídeo nuevo:","has a new video:","有新视频：","لديه فيديو جديد:","punya video baru:","a une nouvelle vidéo :"],
 fd:["Destacado","Featured","精选","مميّز","Unggulan","À la une"],fp:["Destacar","Feature","设为精选","تمييز","Jadikan unggulan","Mettre à la une"],fq:["Quitar destacado","Unfeature","取消精选","إلغاء التمييز","Batalkan unggulan","Retirer de la une"],
 fo:["Es lo primero que verán en tu ecosistema.","It’s the first thing people will see in your ecosystem.","这将是大家在你的全平台首先看到的内容。","سيكون أول ما يرونه في منظومتك.","Inilah yang pertama dilihat orang di ekosistemmu.","C’est la première chose qu’on verra dans ton écosystème."],
 av:["Avisar a seguidores","Notify followers","通知关注者","إشعار المتابعين","Beri tahu pengikut","Prévenir les abonnés"],as:["¿Avisar ya?","Notify now?","现在通知？","إشعار الآن؟","Beri tahu sekarang?","Prévenir maintenant ?"],
 a1:["Avisado a {n} seguidores","{n} followers notified","已通知 {n} 位关注者","تم إشعار {n} من المتابعين","{n} pengikut diberi tahu","{n} abonnés prévenus"],a0:["Todavía no tienes seguidores a quienes avisar.","You don’t have followers to notify yet.","你还没有可通知的关注者。","ليس لديك متابعون لإشعارهم بعد.","Kamu belum punya pengikut untuk diberi tahu.","Tu n’as pas encore d’abonnés à prévenir."],
 ay:["Ya avisaste de este vídeo.","You already notified people about this video.","你已就此视频发过通知。","سبق أن أشعرت بهذا الفيديو.","Video ini sudah pernah diberitahukan.","Tu as déjà prévenu pour cette vidéo."],ae:["Solo un aviso al día. Podrás avisar de este mañana.","One notice a day. You can send this one tomorrow.","每天只能通知一次，明天可再发。","إشعار واحد في اليوم. يمكنك إرسال هذا غدًا.","Hanya satu pemberitahuan per hari. Yang ini bisa besok.","Un seul avis par jour. Tu pourras envoyer celui-ci demain."],af:["No se ha podido avisar. Prueba más tarde.","Couldn’t notify. Try again later.","通知失败，请稍后再试。","تعذر الإشعار. حاول لاحقًا.","Gagal memberi tahu. Coba lagi nanti.","Envoi impossible. Réessaie plus tard."],
 px:["Próximo","Up next","即将到来","القادم","Berikutnya","À venir"],pc:["Concierto","Concert","演出","حفل","Konser","Concert"],pl2:["Lanzamiento","Release","发行","إصدار","Rilisan","Sortie"],
 pi:["Tu próximo concierto o lanzamiento","Your next concert or release","你的下一场演出或发行","حفلك أو إصدارك القادم","Konser atau rilisanmu berikutnya","Ton prochain concert ou ta prochaine sortie"],pj:["Sale arriba en tu ecosistema y se quita solo cuando pasa la fecha.","It shows at the top of your ecosystem and goes away once the date has passed.","显示在你的全平台顶部，日期过后自动消失。","يظهر أعلى منظومتك ويختفي تلقائيًا بعد التاريخ.","Tampil di atas ekosistemmu dan hilang sendiri setelah tanggalnya lewat.","S’affiche en haut de ton écosystème et disparaît une fois la date passée."],
 pn:["Nombre","Name","名称","الاسم","Nama","Nom"],pd:["Fecha","Date","日期","التاريخ","Tanggal","Date"],ph:["Hora (si la hay)","Time (if any)","时间（可选）","الوقت (إن وُجد)","Jam (jika ada)","Heure (s’il y en a une)"],pw:["Lugar","Place","地点","المكان","Tempat","Lieu"],pu:["Enlace a las entradas o a la canción","Link to the tickets or the song","购票或歌曲链接","رابط التذاكر أو الأغنية","Tautan tiket atau lagu","Lien vers les billets ou le morceau"],
 pe:["Entradas","Tickets","购票","التذاكر","Tiket","Billets"],po:["Ver","See","查看","عرض","Lihat","Voir"],px2:["Quitar","Remove","移除","إزالة","Hapus","Retirer"],pm:["Pon al menos el nombre y una fecha que no haya pasado.","Add at least a name and a date that hasn’t passed.","请至少填写名称和未过去的日期。","أضف الاسم وتاريخًا لم يمضِ على الأقل.","Isi setidaknya nama dan tanggal yang belum lewat.","Mets au moins le nom et une date à venir."],
 sh:["Compartir","Share","分享","مشاركة","Bagikan","Partager"],qr:["Código QR","QR code","二维码","رمز QR","Kode QR","Code QR"],qs:["Guardar QR","Save QR","保存二维码","حفظ رمز QR","Simpan QR","Enregistrer le QR"],cp:["Enlace copiado","Link copied","链接已复制","تم نسخ الرابط","Tautan disalin","Lien copié"],
 to:["Toques por red, últimos 30 días","Taps per network, last 30 days","各平台点击，近 30 天","النقرات لكل شبكة، آخر 30 يومًا","Ketukan per jaringan, 30 hari terakhir","Touches par réseau, 30 derniers jours"],tn:["Aún no hay toques. Cuentan las visitas de otras personas, nunca las tuyas ni quién fue.","No taps yet. Visits by other people count, never yours, and never who it was.","暂无点击。只统计他人访问，不含你自己，也不记录是谁。","لا نقرات بعد. تُحتسب زيارات الآخرين فقط، لا زياراتك ولا هوية أحد.","Belum ada ketukan. Yang dihitung kunjungan orang lain, bukan kamu, dan tidak dicatat siapa.","Pas encore de touches. On compte les visites des autres, jamais les tiennes ni qui c’était."],
 t:["Ecosistema","Ecosystem","全平台","المنظومة","Ekosistem","Écosystème"],
 s:["Todo lo que hace {n}, en un sitio.","Everything {n} does, in one place.","{n} 的全部作品，尽在一处。","كل ما يقدّمه {n} في مكان واحد.","Semua karya {n}, di satu tempat.","Tout ce que fait {n}, au même endroit."],
 subs:["suscriptores","subscribers","订阅者","مشترك","subscriber","abonnés"],vis:["visitas","views","次观看","مشاهدة","tayangan","vues"],vid:["vídeos","videos","个视频","فيديو","video","vidéos"],
 dat:["Datos de YouTube","YouTube data","YouTube 数据","بيانات YouTube","Data YouTube","Données YouTube"],
 can:["Abrir canal","Open channel","打开频道","فتح القناة","Buka kanal","Ouvrir la chaîne"],ab:["Abrir {r}","Open {r}","打开 {r}","فتح {r}","Buka {r}","Ouvrir {r}"],
 pl:["Reproducir","Play","播放","تشغيل","Putar","Lire"],
 de:["{a} de {b}","{a} of {b}","{a}/{b}","{a} من {b}","{a} dari {b}","{a} sur {b}"],an:["Anterior","Previous","上一个","السابق","Sebelumnya","Précédent"],si:["Siguiente","Next","下一个","التالي","Berikutnya","Suivant"],
 et:["Tu ecosistema","Your ecosystem","我的全平台","منظومتك","Ekosistemmu","Ton écosystème"],
 en:["Elige qué redes enseñas y en qué orden. Escribe tu @usuario o pega el enlace.","Choose which networks you show and in what order. Type your @username or paste the link.","选择要展示的平台及顺序。输入 @用户名或粘贴链接。","اختر الشبكات التي تعرضها وترتيبها. اكتب @اسم المستخدم أو الصق الرابط.","Pilih jaringan yang ditampilkan dan urutannya. Tulis @username atau tempel tautannya.","Choisis les réseaux à montrer et leur ordre. Écris ton @pseudo ou colle le lien."],
 mx:["Se muestran las seis primeras.","The first six are shown.","显示前六个。","تظهر الست الأولى.","Enam pertama yang ditampilkan.","Les six premiers sont affichés."],
 solo:["se actualiza solo","updates by itself","自动更新","يتحدّث تلقائيًا","diperbarui otomatis","se met à jour tout seul"],
 aqui:["suena en tu perfil","plays on your profile","在主页中播放","يُشغَّل في ملفك","diputar di profilmu","s’écoute sur ton profil"],
 enl:["enlace","link","链接","رابط","tautan","lien"],
 ig:["Elige hasta 3 publicaciones","Choose up to 3 posts","最多选择 3 个帖子","اختر حتى 3 منشورات","Pilih hingga 3 postingan","Choisis jusqu’à 3 publications"],
 igp:["Añadir publicación","Add post","添加帖子","إضافة منشور","Tambah postingan","Ajouter une publication"],
 igm:["Ese enlace no es de una publicación. En Instagram, abre la publicación en el navegador y copia su dirección: instagram.com/p/… o /reel/…","That link isn’t a post. On Instagram, open the post in a browser and copy its address: instagram.com/p/… or /reel/…","该链接不是帖子。请在浏览器中打开帖子并复制地址：instagram.com/p/… 或 /reel/…","هذا الرابط ليس لمنشور. افتح المنشور في المتصفح وانسخ عنوانه: instagram.com/p/… أو /reel/…","Tautan itu bukan postingan. Buka postingan di browser dan salin alamatnya: instagram.com/p/… atau /reel/…","Ce lien n’est pas une publication. Ouvre la publication dans un navigateur et copie son adresse : instagram.com/p/… ou /reel/…"],
 tt:["Elige hasta 3 vídeos","Choose up to 3 videos","最多选择 3 个视频","اختر حتى 3 فيديوهات","Pilih hingga 3 video","Choisis jusqu’à 3 vidéos"],
 ttp:["Añadir vídeo","Add video","添加视频","إضافة فيديو","Tambah video","Ajouter une vidéo"],
 ttm:["Ese enlace no es de un vídeo. En TikTok, abre el vídeo, toca Compartir y copia el enlace.","That link isn’t a video. On TikTok, open the video, tap Share and copy the link.","该链接不是视频。请在 TikTok 中打开视频，点按“分享”并复制链接。","هذا الرابط ليس لفيديو. افتح الفيديو في TikTok واضغط على مشاركة وانسخ الرابط.","Tautan itu bukan video. Di TikTok, buka videonya, ketuk Bagikan, lalu salin tautannya.","Ce lien n’est pas une vidéo. Sur TikTok, ouvre la vidéo, touche Partager et copie le lien."],
 ttb:["Comprobando el vídeo…","Checking the video…","正在检查视频…","جارٍ التحقق من الفيديو…","Memeriksa video…","Vérification de la vidéo…"],
 ttx:["TikTok no deja mostrar ese vídeo. Suele pasar cuando la cuenta o el vídeo están en privado.","TikTok won’t let us show that video. This usually happens when the account or the video is private.","TikTok 不允许显示该视频。通常是因为账户或视频设为私密。","لا يسمح TikTok بعرض هذا الفيديو. يحدث ذلك غالبًا عندما يكون الحساب أو الفيديو خاصًا.","TikTok tidak mengizinkan video itu ditampilkan. Biasanya karena akun atau videonya privat.","TikTok ne permet pas d’afficher cette vidéo. C’est souvent parce que le compte ou la vidéo est privé."],
 ttl:["No hemos podido abrir ese enlace corto. Abre el vídeo en el navegador y copia su dirección completa.","We couldn’t open that short link. Open the video in a browser and copy its full address.","无法打开该短链接。请在浏览器中打开视频并复制完整地址。","لم نتمكن من فتح هذا الرابط المختصر. افتح الفيديو في المتصفح وانسخ عنوانه الكامل.","Kami tidak bisa membuka tautan pendek itu. Buka videonya di browser dan salin alamat lengkapnya.","Nous n’avons pas pu ouvrir ce lien court. Ouvre la vidéo dans un navigateur et copie son adresse complète."],
 ttn:["Si tu cuenta de TikTok es privada, tus vídeos no se verán aquí.","If your TikTok account is private, your videos won’t show here.","如果你的 TikTok 账户是私密的，视频将无法在此显示。","إذا كان حسابك على TikTok خاصًا، فلن تظهر فيديوهاتك هنا.","Jika akun TikTok-mu privat, videomu tidak akan tampil di sini.","Si ton compte TikTok est privé, tes vidéos ne s’afficheront pas ici."],
 ign:["Si tu cuenta de Instagram es privada, o no permites insertar tus publicaciones en otras webs, no se verán aquí.","If your Instagram account is private, or you don’t allow your posts to be embedded on other sites, they won’t show here.","如果你的 Instagram 账户是私密的，或未允许在其他网站嵌入帖子，内容将无法在此显示。","إذا كان حسابك على Instagram خاصًا، أو لا تسمح بتضمين منشوراتك في مواقع أخرى، فلن تظهر هنا.","Jika akun Instagram-mu privat, atau kamu tidak mengizinkan postinganmu disematkan di situs lain, postingan itu tidak akan tampil di sini.","Si ton compte Instagram est privé, ou si tu n’autorises pas l’intégration de tes publications sur d’autres sites, elles ne s’afficheront pas ici."],
 pv:["Cerrado al público","Closed to the public","未对公众开放","مغلق أمام الجمهور","Tertutup untuk umum","Fermé au public"],pvs:["La cuenta de {u} está en privado o ya no muestra esto fuera de {r}.","{u}’s account is private, or no longer shows this outside {r}.","{u} 的账户设为私密，或不再于 {r} 之外展示此内容。","حساب {u} خاص، أو لم يعد يعرض هذا خارج {r}.","Akun {u} privat, atau tidak lagi menampilkan ini di luar {r}.","Le compte de {u} est privé ou ne montre plus ceci ailleurs que sur {r}."],
 nd:["Ahora no se puede ver","Can’t be shown right now","暂时无法显示","لا يمكن عرضه الآن","Belum bisa ditampilkan","Impossible à afficher pour l’instant"],nds:["{r} no ha respondido. Prueba dentro de un rato.","{r} didn’t respond. Try again in a while.","{r} 没有响应，请稍后再试。","لم يستجب {r}. جرّب بعد قليل.","{r} tidak merespons. Coba lagi nanti.","{r} n’a pas répondu. Réessaie dans un moment."],
 own:["Solo tú ves este aviso: {r} no ha dejado mostrar esto. Suele pasar cuando la cuenta está en privado.","Only you see this notice: {r} didn’t let us show this. It usually happens when the account is private.","仅你可见：{r} 未允许显示此内容。通常是因为账户设为私密。","هذا التنبيه يظهر لك وحدك: لم يسمح {r} بعرض هذا. يحدث ذلك غالبًا عندما يكون الحساب خاصًا.","Hanya kamu yang melihat pemberitahuan ini: {r} tidak mengizinkan ini ditampilkan. Biasanya karena akunnya privat.","Toi seul vois cet avis : {r} n’a pas permis d’afficher ceci. C’est souvent parce que le compte est privé."],
 up:["Subir {r}","Move {r} up","上移 {r}","نقل {r} للأعلى","Naikkan {r}","Monter {r}"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<6?i:0},x=(k,o)=>{let v=T[k][li()];for(const q in o||{})v=v.replace("{"+q+"}",()=>o[q]);return v};
const loc=()=>["es","en","zh","ar","id","fr"][li()],nom=k=>(X.SOC.find(s=>s[0]===k)||[])[1]||k;
const num=n=>{try{return new Intl.NumberFormat(loc(),n<1e4?{useGrouping:"always"}:n<1e5?{}:{notation:"compact",maximumFractionDigits:1}).format(n)}catch(e){return String(n)}};
const cor=n=>{try{return new Intl.NumberFormat(loc(),{notation:"compact",maximumFractionDigits:1}).format(n)}catch(e){return String(n)}};
const hace=at=>{const s=(Date.parse(at)-Date.now())/1000,a=Math.abs(s),u=[["year",31557600],["month",2629800],["week",604800],["day",86400],["hour",3600],["minute",60]].find(q=>a>=q[1])||["minute",60];if(isNaN(s))return "";
 try{return new Intl.RelativeTimeFormat(loc(),{numeric:"auto"}).format(Math.round(s/u[1]),u[0])}catch(e){return ""}};
const may=s=>s.charAt(0).toUpperCase()+s.slice(1);
const mmss=s=>{const h=s/3600|0,m=(s/60|0)%60,z=String(s%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+z:m+":"+z};

/* ---------- orden y publicaciones elegidas ---------- */
const BASE=["yt","tt","ig","sp","am","sc","x","fb","web"],DEN=["yt","tt","ig","sp","am","sc"];
const orden=a=>{const o=String(a.socord||"").split(",").filter(k=>BASE.includes(k));return [...new Set(o.concat(BASE))]};
const igCod=u=>{const m=/^https:\/\/(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]{5,40})\/?(?:[?#]|$)/i.exec(X.safeUrl(u).replace(/^http:/,"https:"));return m&&!/instagram\.com\/share\//i.test(u)?(/^reel/i.test(m[1])?"reel":m[1].toLowerCase())+"/"+m[2]:""};
const igL=v=>String(v||"").split("\n").map(s=>s.trim()).filter(Boolean);
const ttCod=u=>(/^https:\/\/(?:www\.|m\.)?tiktok\.com\/@[\w.]{1,30}\/video\/(\d{8,25})\/?(?:[?#]|$)/i.exec(X.safeUrl(u).replace(/^http:/,"https:"))||[])[1]||"";
/* los que da la app de TikTok al compartir: hay que seguirlos hasta el vídeo */
const ttCor=u=>/^https:\/\/(?:v[mt]\.tiktok\.com\/[\w-]+|(?:www\.|m\.)?tiktok\.com\/t\/[\w-]+)\/?(?:[?#]|$)/i.test(X.safeUrl(u).replace(/^http:/,"https:"));
window.ecoOrd=orden;
/* viaja dentro de profiles.trophies: no necesita columna nueva */
window.ecoPay=a=>{const L=(k,f)=>a["socon_"+k]===false?[]:[...new Set(igL(a["soc_"+k+"p"]).map(f).filter(Boolean))].slice(0,3),ig=L("ig",igCod),tt=L("tt",ttCod);
 const pr=proxDe(a),fij=fijDe(a.ecofij);
 return ig.length||tt.length||a.socord||pr||fij?Object.assign({ig,o:a.socord?1:0},tt.length?{tt}:null,pr?{prox:pr}:null,fij?{fij}:null):null};
window.ecoKind=()=>x("kn");
const corta=(v,n)=>String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,n),hoy=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
/* pieza destacada: "yt:código|título", "tt:código" o "ig:p/código" */
const fijDe=v=>{const m=/^(yt:[\w-]{6,20}|tt:\d{8,25}|ig:(?:p|reel|tv)\/[\w-]{5,40})(?:\|(.{0,100}))?$/.exec(String(v||""));return m?m[1]+(m[2]&&m[1].startsWith("yt")?"|"+m[2]:""):""};
/* lo próximo: solo si tiene nombre y su fecha no ha pasado */
const proxV=q=>{if(!q||typeof q!=="object"||!/^\d{4}-\d\d-\d\d$/.test(q.d||"")||isNaN(Date.parse(q.d+"T12:00:00"))||q.d<hoy()||!corta(q.n,80))return null;const u=X.safeUrl(q.u||"");return {t:q.t==="l"?"l":"c",n:corta(q.n,80),d:q.d,h:/^([01]\d|2[0-3]):[0-5]\d$/.test(q.h||"")?q.h:"",l:corta(q.l,80),u:u&&u.length<=300?u:""}};
const proxDe=a=>proxV({t:a.px_t,n:a.px_n,d:a.px_d,h:a.px_h,l:a.px_l,u:a.px_u});
const proxT=q=>{const d=new Date(q.d+"T12:00:00"),f=o=>{try{return new Intl.DateTimeFormat(loc()+(li()===3?"-u-nu-latn":""),o).format(d)}catch(e){return ""}};
 return `<div class="ecopx"><span class="ecofe" aria-hidden="true"><small>${E(f({month:"short"}))}</small><b>${d.getDate()}</b></span><span class="ecopt"><small>${x(q.t==="l"?"pl2":"pc")}</small><b dir="auto">${E(q.n)}</b><span>${E([f({weekday:"long",day:"numeric",month:"long",...(d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})}),q.h,q.l].filter(Boolean).join(" · "))}</span></span>${q.u?`<a class="ecopb" href="${E(q.u)}" target="_blank" rel="noopener noreferrer nofollow">${x(q.t==="l"?"po":"pe")}</a>`:""}</div>`};

/* ---------- editor ---------- */
window.ecoEd=a=>{const O=orden(a),lleno=k=>!!String(a["soc_"+k]||"").trim();let n=0;const prim=O.find(lleno);
 return `<div class="soced ecoed"><p class="mut">${x("en")}</p>${O.map(k=>{const v=a["soc_"+k]||"",on=a["socon_"+k]!==false,N=E(nom(k));if(v&&on)n++;
  return `<div class="ecof"><div class="socr${v?"":" emp"}${on?"":" off"}"><span class="soci">${X.socSvg(k)}</span><label class="ecol"><b>${N}<small>${x(k==="yt"?"solo":DEN.includes(k)&&k!=="ig"&&k!=="tt"?"aqui":"enl")}</small></b><input data-i="art:soc_${k}" value="${E(v)}" dir="ltr" placeholder="${k==="sp"||k==="am"||k==="web"?"https://…":"@"+E(X.px2("socUser"))}" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="url"></label>${v&&k!==prim?`<button type="button" class="ecoup" data-a="ecoup" data-v="${k}" aria-label="${E(x("up",{r:nom(k)}))}">${icn("down")}</button>`:""}<button type="button" class="socsw${on?" on":""}" data-a="socon" data-v="${k}" role="switch" aria-checked="${on}" aria-label="${E(X.px2("socShow"))} ${N}"><i></i></button></div>${k==="ig"&&v&&on?`<div class="ecoig"><span class="mut">${x("ig")}</span>${campos({at:'data-i="art:soc_igp"',v:a.soc_igp,n:3,l:240,sep:"\n",ph:"https://instagram.com/p/…",add:x("igp"),lab:x("ig")})}<p class="mut ecomal" aria-live="polite"${mal(a)?"":" hidden"}>${x("igm")}</p><p class="mut econo">${icn("lock")}<span>${x("ign")}</span></p></div>`:""}${k==="tt"&&v&&on?`<div class="ecoig"><span class="mut">${x("tt")}</span>${campos({at:'data-i="art:soc_ttp"',v:a.soc_ttp,n:3,l:240,sep:"\n",ph:"https://vm.tiktok.com/…",add:x("ttp"),lab:x("tt")})}<p class="mut ecomal ecott" aria-live="polite"${ttAv(a)?"":" hidden"}>${ttAv(a)}</p><p class="mut econo">${icn("lock")}<span>${x("ttn")}</span></p></div>`:""}</div>`}).join("")}${n>6?`<p class="mut">${x("mx")}</p>`:""}</div>${edProx(a)}${n?`<div class="ecoto"></div>`:""}<div class="ecoll"></div>`};
const edProx=a=>{const algo=["n","d","h","l","u"].some(k=>String(a["px_"+k]||"").trim()),c=(k,ty,mx)=>`<label class="fl"><b class="flt">${x({n:"pn",d:"pd",h:"ph",l:"pw",u:"pu"}[k])}</b><input data-i="art:px_${k}" type="${ty}"${mx?` maxlength="${mx}"`:""}${ty==="date"?` min="${hoy()}"`:""}${k==="u"?' dir="ltr" placeholder="https://…" autocapitalize="none" spellcheck="false" inputmode="url"':""} value="${E(a["px_"+k]||"")}"></label>`;
 setTimeout(()=>{toquesPinta();window.lleganPinta&&lleganPinta()},0);
 return `<div class="ecopr"><b class="flt">${x("pi")}</b><p class="mut">${x("pj")}</p><div class="ecosg" role="group">${[["c","pc"],["l","pl2"]].map(q=>`<button type="button" data-a="ecoprt" data-v="${q[0]}" aria-pressed="${(a.px_t==="l"?"l":"c")===q[0]}">${x(q[1])}</button>`).join("")}</div>${c("n","text",80)}<div class="ecod2">${c("d","date")}${c("h","time")}</div>${c("l","text",80)}${c("u","url",300)}<p class="mut ecoprm" aria-live="polite"${algo&&!proxDe(a)?"":" hidden"}>${x("pm")}</p>${algo?`<button type="button" class="pill" data-a="ecoprx">${x("px2")}</button>`:""}</div>`};
/* toques por red: solo los ve su dueño */
let TOQ=null,toqT=0;
const toquesPinta=async()=>{const c=document.querySelector(".ecoto");if(!c||typeof UID==="undefined"||!UID||!X.cli())return;
 if(!TOQ||Date.now()-toqT>3e5){try{const r=await X.cli().from("eco_toques").select("red,n").eq("user_id",UID).gte("dia",new Date(Date.now()-29*864e5).toISOString().slice(0,10));if(r.error)throw r.error;TOQ={};(r.data||[]).forEach(q=>{TOQ[q.red]=(TOQ[q.red]||0)+q.n});toqT=Date.now()}catch(e){return}}
 const d=document.querySelector(".ecoto");if(!d)return;const L=Object.entries(TOQ).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]),m=L.length?L[0][1]:1;
 d.innerHTML=`<b class="flt">${x("to")}</b>${L.length?`<dl>${L.map(q=>`<div><dt>${E(q[0]==="px"?x("px"):nom(q[0]))}</dt><dd><i style="width:${Math.max(3,q[1]/m*100)}%"></i></dd><dd>${E(num(q[1]))}</dd></div>`).join("")}</dl>`:`<p class="mut">${x("tn")}</p>`}`};
const DADO=new Set();
const toque=(p,k)=>{const q=p.handle+":"+k;if(DADO.has(q)||(typeof UID!=="undefined"&&UID===p.user_id))return;DADO.add(q);try{const r=X.cli().rpc("eco_toque",{p_handle:p.handle,p_red:k});r&&r.then&&r.then(()=>{},()=>{})}catch(e){}};
window.ecoTit=()=>x("et");
const icn=(n,c)=>{try{return ic(n,c)}catch(e){return ""}};
const mal=a=>igL(a.soc_igp).some(u=>!igCod(u));
/* TikTok: qué se sabe de cada enlace pegado. "" en marcha · ok · no · luego */
const TTV=new Map();
const ttAv=a=>{const L=igL(a.soc_ttp),e=L.map(u=>ttCod(u)||ttCor(u)?TTV.get(u):"mal");
 return e.includes("mal")?x("ttm"):e.includes("no")?x("ttx"):L.some((u,i)=>e[i]==="luego"&&!ttCod(u))?x("ttl"):e.includes("")?x("ttb"):""};
const ttDi=()=>{const m=document.querySelector(".ecott");if(m){const h=document.querySelector('[data-i="art:soc_ttp"]'),t=ttAv({soc_ttp:h?h.value:""});m.hidden=!t;m.textContent=t}};
const ttMira=v=>igL(v).slice(0,3).forEach(async u=>{if(TTV.has(u)||!(ttCod(u)||ttCor(u)))return;TTV.set(u,"");ttDi();let r="luego",d;
 try{d=(await X.cli().functions.invoke("eco-tiktok",{body:{url:X.safeUrl(u).replace(/^http:/,"https:").split("?")[0]}})).data;if(d&&d.ok&&/^\d{8,25}$/.test(d.id))r="ok";else if(d&&d.error==="no")r="no"}catch(e){}
 if(r==="luego")setTimeout(()=>TTV.delete(u),15000);TTV.set(u,r);
 /* el enlace corto se cambia por el del vídeo, que es el que se guarda */
 if(r==="ok"&&!ttCod(u)){const w="https://www.tiktok.com/@"+(/^[\w.]{1,30}$/.test(d.user)?d.user:"v")+"/video/"+d.id,h=document.querySelector('[data-i="art:soc_ttp"]');TTV.set(w,"ok");
  if(h&&igL(h.value).includes(u)){const n=igL(h.value).map(q=>q===u?w:q).join("\n"),foc=h.parentNode.contains(document.activeElement);window.camposSet(h,n);h.dispatchEvent(new Event("input",{bubbles:true}));if(foc)h.parentNode.querySelector(".cma:not([hidden]),.cmi").focus({preventScroll:true})}}
 ttDi()});
let ttT=0;
document.addEventListener("input",e=>{const i=e.target.dataset&&e.target.dataset.i;if(!i||i.indexOf("art:soc_")!==0)return;
 if(i==="art:soc_igp"){const m=document.querySelector(".ecomal:not(.ecott)");if(m)m.hidden=!mal({soc_igp:e.target.value});return}
 if(i==="art:soc_ttp"){const v=e.target.value;ttDi();clearTimeout(ttT);ttT=setTimeout(()=>ttMira(v),500);return}
 const r=e.target.closest(".socr");if(r)r.classList.toggle("emp",!e.target.value.trim())});
/* al salir del campo aparecen las flechas y, en Instagram, las publicaciones */
document.addEventListener("change",e=>{const i=e.target.dataset&&e.target.dataset.i;if(!i||!/^art:soc_(?!igp|ttp)/.test(i))return;setTimeout(()=>{const f=document.activeElement;if(!f||!/^(INPUT|TEXTAREA)$/.test(f.tagName))render()},60)});
 const pxm=()=>{const m=document.querySelector(".ecoprm"),a=S.artist;if(m)m.hidden=!["n","d","h","l","u"].some(k=>String(a["px_"+k]||"").trim())||!!proxDe(a)};
document.addEventListener("input",e=>{const i=e.target.dataset&&e.target.dataset.i;if(i&&i.indexOf("art:px_")===0)setTimeout(pxm,0)});
const publica=()=>{save();try{window.lyricPubQ&&window.lyricPubQ()}catch(e){}};
Object.assign(A,{ecoprt:(id,v)=>{S.artist.px_t=v;publica();document.querySelectorAll(".ecosg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v))},
 ecoprx:()=>{["t","n","d","h","l","u"].forEach(k=>delete S.artist["px_"+k]);publica();render()},
 ecoup:(id,v)=>{const a=S.artist,O=orden(a),i=O.indexOf(v);let j=i-1;while(j>0&&!String(a["soc_"+O[j]]||"").trim())j--;if(j<0)return;O.splice(i,1);O.splice(j,0,v);a.socord=O.join(",");save();render();
 const b=document.querySelector(`[data-a="ecoup"][data-v="${v}"]`)||document.querySelector(`[data-a="socon"][data-v="${v}"]`);if(b)b.focus({preventScroll:true});try{window.lyricPubQ&&window.lyricPubQ()}catch(e){}}});

/* ---------- perfil público ---------- */
const flecha='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9.5 8H16v6.5"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.2v11.6l9.4-5.8z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const abre=(u,tx)=>`<a class="ecoab" href="${E(u)}" target="_blank" rel="noopener noreferrer nofollow">${E(tx)}${flecha}</a>`;
const marco=(src,t,al,cl)=>`<div class="emarco viene${cl?" "+cl:""}"><iframe src="${E(src)}" title="${E(t)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" allowfullscreen${al?` style="height:${al}px"`:""}></iframe></div>`;
/* el recuadro aparece cuando la red avisa de que ya tiene contenido; las que no avisan, al terminar de cargar */
const llega=f=>{const m=f.closest(".emarco");if(m)m.classList.remove("viene")};
const espera=(c,k,u,own)=>{const f=c.querySelector("iframe"),av=k==="ig"||k==="tt";if(!f)return;f._cae=no=>{if(f.isConnected&&(no||f.closest(".viene")))c.innerHTML=(own?`<p class="econo ecoso" role="status">${icn("lock")}<span>${E(x("own",{r:nom(k)}))}</span></p>`:"")+(av?persi(k,u,no):tarj(k,u))};
 if(av)setTimeout(()=>f._cae(),12000);else f.addEventListener("load",()=>setTimeout(()=>llega(f),120),{once:true})};
/* lo que la red no deja ver: persiana bajada con su candado */
const persi=(k,u,no)=>{const r=nom(k);return`<div class="eper ${k}" role="status"><div class="epla" aria-hidden="true"></div><div class="epba"><b>${E(x(no?"pv":"nd"))}</b><small>${E(x(no?"pvs":"nds",{u:usr(u),r}))}</small></div></div>`};
/* Instagram no avisa de que algo es privado: lo mira el servidor. Si no se sabe, se enseña lo que llegue */
const FUE=new Map();
const igFue=h=>{const g=FUE.get(h);if(g&&Date.now()-g.t<6e5)return g.p;const p=(async()=>{try{const {data,error}=await X.cli().functions.invoke("eco-instagram",{body:{handle:h}});return !error&&data&&Array.isArray(data.fuera)?data.fuera:[]}catch(e){return []}})();FUE.set(h,{t:Date.now(),p});return p};
const usr=u=>{try{const q=decodeURIComponent(new URL(u).pathname).split("/").filter(Boolean);const h=(q[0]||"").replace(/^@/,"");return /^[\w.·-]{2,40}$/.test(h)&&!/^(channel|user|c|artist|intl-\w+|share)$/.test(h)?"@"+h:X.hostOf(u)}catch(e){return X.hostOf(u)}};
const tarj=(k,u)=>`<a class="ecotj" href="${E(u)}" target="_blank" rel="noopener noreferrer nofollow"><span class="ecoic">${X.socSvg(k)}</span><span class="sm1"><b>${E(usr(u))}</b><span class="mut">${E(x("ab",{r:nom(k)}))}</span></span>${flecha}</a>`;
const pie=(k,u,iz)=>`<div class="ecopie"><span>${iz||""}</span>${abre(u,x("ab",{r:nom(k)}))}</div>`;
const scU=u=>(/^https:\/\/(?:www\.|m\.)?soundcloud\.com\/([\w-]{2,60})\/?(?:[?#]|$)/i.exec(u)||[])[1];
const inc=u=>{const h=scU(u);return h?{src:"https://w.soundcloud.com/player/?url="+encodeURIComponent("https://soundcloud.com/"+h)+"&color=%23f0b46a&auto_play=false&visual=true&show_comments=false&hide_related=true",h:340}:X.embedOf(u)};
/* ¿esta red enseña algo dentro, o solo se puede abrir? */
const vive=(k,u,L)=>k==="yt"?!!X.embedOf(u)||/youtube\.com\/(@|channel\/|user\/)/.test(u):k==="tt"||k==="ig"?L[k].length>0:!!inc(u);
const DAT=new Map();
const ytDat=h=>{const g=DAT.get(h);if(g&&Date.now()-g.t<6e5)return g.p;const p=(async()=>{const {data,error}=await X.cli().functions.invoke("eco-youtube",{body:{handle:h}});if(error||!data||!data.ok)throw 0;return data.datos?Object.assign({leido:data.at},data.datos):null})();DAT.set(h,{t:Date.now(),p});p.catch(()=>DAT.delete(h));return p};
const mini=(id,g)=>`https://i.ytimg.com/vi/${id}/${g?"hqdefault":"mqdefault"}.jpg`,vOk=v=>v&&/^[\w-]{6,20}$/.test(v.id);
const panta=v=>{const et=E(x("pl")+": "+v.titulo),cu=`<span class="im"><img src="${mini(v.id,1)}" alt="" decoding="async"></span><span class="pl">${PLAY}</span><span class="tx"><span><b dir="auto">${E(v.titulo)}</b><small>${v.at?E(may(hace(v.at))):""}</small></span>${v.dur?`<i>${mmss(v.dur)}</i>`:""}</span>`;
 return v.inc===false?`<a class="epant" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer" aria-label="${et}">${cu}</a>`:`<button type="button" class="epant" data-yv="${v.id}" aria-label="${et}">${cu}</button>`};
const ytPinta=(c,u,d,p,M)=>{let L=(d.lista||[]).filter(vOk);{const m=/^yt:([\w-]{6,20})(?:\|(.*))?$/.exec(M&&M.fij||"");if(m){const v=L.find(q=>q.id===m[1])||(m[2]?{id:m[1],titulo:m[2]}:null);if(v)L=[v].concat(L.filter(q=>q!==v))}}
 const C=[[d.subs,"subs"],[d.visitas,"vis"],[d.videos,"vid"]].filter(q=>typeof q[0]==="number");
 if(!L.length&&!C.length){c.innerHTML=tarj("yt",u);return}
 c.innerHTML=`<div class="ecov">${L[0]?panta(L[0]):""}</div>${C.length?`<div class="ecif" style="--n:${C.length}">${C.map(q=>`<div><b>${E(num(q[0]))}</b><small>${x(q[1])}</small></div>`).join("")}</div>`:""}${L.length>1?`<div class="emas">${L.slice(1,3).map(v=>v.inc===false?`<a class="em1" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer">${minis(v)}</a>`:`<button type="button" class="em1" data-yv="${v.id}">${minis(v)}</button>`).join("")}</div>`:""}<div class="ecopie"><span>${x("dat")} · ${E(hace(d.leido))}</span>${abre(/^UC[\w-]{22}$/.test(d.id)?"https://www.youtube.com/channel/"+d.id:u,x("can"))}</div>`;if(p&&L[0])mio(c,p,M,"yt:"+L[0].id,L[0].titulo)};
const minis=v=>`<span class="m"><img src="${mini(v.id)}" alt="" loading="lazy" decoding="async"></span><b dir="auto">${E(v.titulo)}</b>${v.visitas!=null?`<small>${E(cor(v.visitas))} ${x("vis")}</small>`:""}`;
const toca=(c,id)=>{const e=X.embedOf("https://youtu.be/"+id),v=c.querySelector(".ecov");if(!e||!v)return;X.sonLibre();v.innerHTML=`<div class="epant vivo">${X.ytFrame(Object.assign({},e,{src:e.src+"?autoplay=1"}))}</div>`;
 const r=v.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)v.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};
/* Instagram dice cuánto mide su recuadro; TikTok, si el vídeo está listo o no se deja ver */
addEventListener("message",e=>{const ig=e.origin==="https://www.instagram.com";if(!ig&&e.origin!=="https://www.tiktok.com")return;let d=e.data;if(typeof d==="string")try{d=JSON.parse(d)}catch(q){return}if(!d)return;
 const f=[...document.querySelectorAll(ig?".emarco.ig iframe":".emarco.tt iframe")].find(q=>q.contentWindow===e.source);if(!f)return;
 if(ig){const h=d.type==="MEASURE"&&d.details&&+d.details.height;if(h>120&&h<2400){f.style.height=Math.ceil(h)+"px";(f._mir||Promise.resolve()).then(()=>llega(f))}}
 else if(d["x-tiktok-player"]){if(d.type==="onPlayerReady")llega(f);else if(d.type==="onPlayerError"&&f._cae)f._cae(1);else if(d.type==="onStateChange"&&d.value===1)X.sonLibre()}});
/* botones que solo ve su dueño, y la marca de destacado */
const suyo=p=>typeof UID!=="undefined"&&!!UID&&UID===p.user_id;
const mio=(c,p,L,z,tit)=>{c.querySelectorAll(":scope>.ecofd,:scope>.ecomi").forEach(q=>q.remove());const f=(L.fij||"").split("|")[0]===z;
 if(f)c.insertAdjacentHTML("afterbegin",`<p class="ecofd"><span>${x("fd")}</span></p>`);if(!suyo(p))return;
 c.insertAdjacentHTML("beforeend",`<div class="ecomi"><button type="button" class="pill" data-fij="${f?"":E(z)}">${x(f?"fq":"fp")}</button><button type="button" class="pill" data-avi="${E(z)}">${x("av")}</button></div>`);
 c.querySelector("[data-fij]").onclick=()=>{const v=f?"":z+(tit?"|"+corta(tit,100):"");S.artist.ecofij=v;L.fij=v;if(p.trophies)p.trophies.eco=Object.assign({},p.trophies.eco,{fij:v});save();X.pub();mio(c,p,L,z,tit);const b=c.querySelector("[data-fij]");b&&b.focus({preventScroll:true});if(v)msgOk(x("fo"))};
 const a=c.querySelector("[data-avi]");let ar=0;a.onclick=async()=>{if(!ar){ar=1;a.textContent=x("as");setTimeout(()=>{ar=0;if(a.isConnected&&!a.disabled)a.textContent=x("av")},5000);return}
  a.disabled=true;try{const r=await X.cli().rpc("eco_avisar",{p_pieza:z});if(r.error)throw r.error;const n=r.data&&r.data.n||0;msgOk(n?x("a1",{n:num(n)}):x("a0"));if(n)try{window.pushPing&&pushPing(null,"eco","",r.data.id)}catch(e){}a.textContent=x("av")}
  catch(e){const m=String(e&&e.message||"");msgErr(x(m==="ya"?"ay":m==="espera"?"ae":"af"));a.disabled=m==="ya";a.textContent=x("av");ar=0}}};
const pinta=(c,k,u,p,L,i)=>{c.dataset.k=k;
 if(k==="yt"){const e=X.embedOf(u);if(e){c.innerHTML=`<div class="epant vivo">${X.ytFrame(e)}</div>`+pie(k,u);return}
  if(!vive(k,u,L)){c.innerHTML=tarj(k,u);return}
  c.innerHTML='<div class="epant espera"></div><div class="ecif espera"></div>';ytDat(p.handle).then(d=>{if(c.isConnected&&c.dataset.k==="yt")d?ytPinta(c,u,d,p,L):c.innerHTML=tarj(k,u)}).catch(()=>{if(c.isConnected&&c.dataset.k==="yt")c.innerHTML=tarj(k,u)});return}
 const own=typeof UID!=="undefined"&&!!UID&&UID===p.user_id,Q=k==="ig"||k==="tt"?L[k]:[];
 if(Q.length){i=Math.max(0,Math.min(Q.length-1,i|0));const nv=Q.length>1?`<span class="econav"><button type="button" data-ig="${i-1}" aria-label="${E(x("an"))}"${i?"":" disabled"}>${icn("next","flip")}</button><span aria-live="polite">${x("de",{a:i+1,b:Q.length})}</span><button type="button" data-ig="${i+1}" aria-label="${E(x("si"))}"${i<Q.length-1?"":" disabled"}>${icn("next","flip")}</button></span>`:"";
  c.innerHTML=`<div class="ecocu">${marco(k==="tt"?"https://www.tiktok.com/player/v1/"+Q[i]+"?controls=1&description=0&music_info=0&rel=0":"https://www.instagram.com/"+Q[i]+"/embed/",nom(k),0,k)}</div>`+pie(k,u,nv);const w=c.querySelector(".ecocu");espera(w,k,u,own);mio(c,p,L,k+":"+Q[i]);
  if(k==="ig"){const f=w.querySelector("iframe"),q=igFue(p.handle).then(l=>{if(l.includes(Q[i]))f._cae(1)});f._mir=Promise.race([q,new Promise(r=>setTimeout(r,3500))])}return}
 const e=(k==="sp"||k==="am"||k==="sc")&&inc(u);c.innerHTML=e?marco(e.src,nom(k),e.h)+pie(k,u):tarj(k,u);if(e)espera(c,k,u,own)};
/* redes que caben aquí; el resto (X, Facebook, web) sigue con su icono en la cabecera */
const redes=p=>{if(p.account_type==="listener")return [];const eco=(p.trophies&&p.trophies.eco)||{},ig=(Array.isArray(eco.ig)?eco.ig:[]).filter(c=>/^(p|reel|tv)\/[\w-]{5,40}$/.test(c)).slice(0,3),tt=(Array.isArray(eco.tt)?eco.tt:[]).filter(c=>/^\d{8,25}$/.test(c)).slice(0,3),M={ig,tt},v=new Set();
 let L=(Array.isArray(p.links)?p.links:[]).map(X.safeUrl).filter(Boolean).map(u=>[X.socOf(u),u]).filter(q=>DEN.includes(q[0])&&!v.has(q[0])&&v.add(q[0]));
 if(!eco.o)L.sort((a,b)=>BASE.indexOf(a[0])-BASE.indexOf(b[0]));
 L=L.filter(q=>vive(q[0],q[1],M)).concat(L.filter(q=>!vive(q[0],q[1],M))); const fij=fijDe(eco.fij),fk=fij.slice(0,2),fc=fij.slice(3).split("|")[0],j=L.findIndex(q=>q[0]===fk&&vive(q[0],q[1],M));
 if(fij&&j>=0&&(fk==="yt"?!X.embedOf(L[j][1]):M[fk].includes(fc))){L.unshift(L.splice(j,1)[0]);M.fij=fij;if(M[fk])M[fk]=[fc].concat(M[fk].filter(q=>q!==fc))}
 return L.some(q=>vive(q[0],q[1],M))?Object.assign(L,M):[]};
window.ecoTiene=(p,u)=>redes(p).some(q=>q[1]===u);
window.ecoPinta=(p,box)=>{if(!box)return;const L=redes(p),pr=p.account_type==="listener"?null:proxV(p.trophies&&p.trophies.eco&&p.trophies.eco.prox);if(!L.length&&!pr){window.ecoIr=0;box.remove();return}
 const cab=`<div class="ecoca"><h3>${x("t")}</h3><span class="ecocb"><button type="button" data-qr="1" aria-expanded="false">${x("qr")}</button><button type="button" data-sh="1">${icn("send")}<span>${x("sh")}</span></button></span></div>`,url=X.linkOf(p.handle)+"&eco=1";
 box.addEventListener("click",async e=>{const q=e.target.closest("[data-qr]"),s=e.target.closest("[data-sh]");if(e.target.closest(".ecopb"))toque(p,"px");
  if(q){const w=box.querySelector(".ecoqr"),ab=!w.firstChild;w.innerHTML="";q.setAttribute("aria-expanded",ab);if(ab){const c=X.qrCanvas(url,8),b=document.createElement("button");c.setAttribute("role","img");c.setAttribute("aria-label",x("qr"));b.type="button";b.className="pill";b.textContent=x("qs");b.onclick=()=>c.toBlob(z=>z&&X.shareBlob(z,"lyricist-"+p.handle+"-ecosistema-qr.png"),"image/png");w.append(c,b)}}
  if(s){try{if(navigator.share){await navigator.share({title:p.name||p.handle,url});return}}catch(z){if(z&&z.name==="AbortError")return}try{await navigator.clipboard.writeText(url);msgOk(x("cp"))}catch(z){msgOk(url)}}});
 if(window.ecoIr){window.ecoIr=0;setTimeout(()=>{if(box.isConnected)box.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})},500)}
 if(!L.length){box.className="eco";box.innerHTML=cab+`<div class="ecoqr"></div>`+proxT(pr);return}
 box.className="eco";box.innerHTML=`${cab}<p class="sub mut">${E(x("s",{n:p.name||p.handle}))}</p><div class="ecoqr"></div>${pr?proxT(pr):""}${L.length>1?`<div class="esel"><div class="esc" role="tablist" aria-label="${x("t")}">${L.map((q,i)=>`<button type="button" class="esr${i?"":" luce"}" role="tab" aria-selected="${!i}" tabindex="${i?-1:0}" data-n="${i}">${X.socSvg(q[0])}<b>${E(nom(q[0]))}</b></button>`).join("")}</div></div>`:""}<div class="ecop" role="tabpanel"></div>`;
 const c=box.querySelector(".ecop"),B=[...box.querySelectorAll(".esr")];let act=0;
 const ve=n=>{if(n===act&&c.innerHTML)return;act=n;B.forEach((b,i)=>{const s=i===n;b.classList.toggle("luce",s);b.setAttribute("aria-selected",s);b.tabIndex=s?0:-1});if(B[n]){const s=B[n].parentNode;if(s.scrollWidth>s.clientWidth)s.scrollTo({left:B[n].offsetLeft-(s.clientWidth-B[n].offsetWidth)/2,behavior:"smooth"})}pinta(c,L[n][0],L[n][1],p,L)};
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b){if(e.target.closest(".ecop a"))toque(p,L[act][0]);return}if(b.dataset.n||b.dataset.yv||b.dataset.ig)toque(p,b.dataset.n?L[+b.dataset.n][0]:L[act][0]);if(b.dataset.n)ve(+b.dataset.n);else if(b.dataset.yv)toca(c,b.dataset.yv);else if(b.dataset.ig)pinta(c,L[act][0],L[act][1],p,L,+b.dataset.ig)});
 box.addEventListener("keydown",e=>{if(!e.target.classList.contains("esr")||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const d=(e.key==="ArrowRight"?1:-1)*(li()===3?-1:1),n=(act+d+L.length)%L.length;ve(n);B[n].focus()});
 /* el contenido se pide cuando la sección está a punto de verse */
 if("IntersectionObserver" in window){const o=new IntersectionObserver(q=>{if(q.some(z=>z.isIntersecting)){o.disconnect();if(!c.innerHTML)ve(act)}},{rootMargin:"300px"});o.observe(box)}else ve(0)};
})();
