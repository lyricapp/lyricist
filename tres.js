(window.JT=window.JT||{}).tres="e9f54da342";
try{(function(){(()=>{"use strict";
const P={
 i:["Da Pro a quien quieras para probar las funciones. Solo tú ves esta página.","Give Pro to anyone you like to try the features. Only you can see this page.","把 Pro 赠予任何人以试用功能。只有你能看到此页面。","امنح برو لمن تشاء لتجربة الميزات. أنت وحدك ترى هذه الصفحة.","Beri Pro kepada siapa saja untuk mencoba fiturnya. Hanya kamu yang melihat halaman ini.","Donne Pro à qui tu veux pour tester les fonctions. Toi seul vois cette page.","Dai Pro a chi vuoi per provare le funzioni. Questa pagina la vedi solo tu."],
 b:["Nombre, @usuario o correo entero","Name, @username or full email","名称、@用户名或完整邮箱","الاسم أو ‎@المستخدم أو البريد كاملًا","Nama, @pengguna, atau email lengkap","Nom, @pseudo ou e-mail complet","Nome, @utente o email completa"],
 d:["Cuánto tiempo","For how long","期限","المدة","Berapa lama","Pendant combien de temps","Per quanto tempo"],
 dn:["{n} días","{n} days","{n} 天","{n} يومًا","{n} hari","{n} jours","{n} giorni"],d0:["Sin límite","No limit","无限期","بلا حد","Tanpa batas","Sans limite","Senza limite"],
 si:["Dar Pro","Give Pro","赠予 Pro","منح برو","Beri Pro","Donner Pro","Dai Pro"],no:["Quitar","Remove","移除","إزالة","Cabut","Retirer","Togli"],
 l:["Tienen Pro ahora","Have Pro now","当前拥有 Pro","لديهم برو الآن","Punya Pro sekarang","Ont Pro en ce moment","Hanno Pro adesso"],
 l0:["Todavía nadie más.","Nobody else yet.","目前没有其他人。","لا أحد غيرك بعد.","Belum ada yang lain.","Personne d’autre pour l’instant.","Ancora nessun altro."],
 v0:["No aparece nadie. Si aún no tiene perfil, escribe su correo entero.","Nobody found. If they have no profile yet, type their full email.","没有找到。如果对方还没有主页，请输入完整邮箱。","لا نتائج. إن لم يكن لديه ملف بعد فاكتب بريده كاملًا.","Tidak ditemukan. Jika belum punya profil, tulis email lengkapnya.","Personne. Si la personne n’a pas encore de profil, écris son e-mail complet.","Nessun risultato. Se non ha ancora un profilo, scrivi la sua email completa."],
 h:["Hasta el {n}","Until {n}","至 {n}","حتى {n}","Sampai {n}","Jusqu’au {n}","Fino al {n}"],sp:["Sin perfil todavía","No profile yet","尚无主页","بلا ملف بعد","Belum ada profil","Pas encore de profil","Ancora senza profilo"],
 ya:["{n} ya tiene Pro. Le llega el aviso con su carné.","{n} now has Pro. They’ll get a notice with their card.","{n} 已拥有 Pro，会收到通知和会员卡。","أصبح لدى {n} برو. سيصله إشعار مع بطاقته.","{n} kini punya Pro. Pemberitahuan dan kartunya dikirim.","{n} a maintenant Pro et reçoit l’avis avec sa carte.","{n} ora ha Pro. Riceve l’avviso con la sua tessera."],
 ad:["{n} vuelve a la cuenta normal.","{n} is back to a normal account.","{n} 已恢复普通账户。","عاد {n} إلى الحساب العادي.","{n} kembali ke akun biasa.","{n} revient au compte normal.","{n} torna all’account normale."],
 e:["No se pudo cargar. Comprueba la conexión.","Couldn’t load. Check your connection.","无法加载，请检查网络。","تعذّر التحميل. تحقّق من الاتصال.","Tidak bisa dimuat. Periksa koneksi.","Chargement impossible. Vérifie la connexion.","Non è stato possibile caricare. Controlla la connessione."],
 n:["Tendrá todo lo de Pro y 2 GB en la nube. Si se lo quitas, conserva sus canciones y grabaciones.","They get everything in Pro and 2 GB in the cloud. If you remove it, they keep their songs and recordings.","对方将获得 Pro 的全部功能和 2 GB 云空间。移除后，歌曲和录音仍会保留。","يحصل على كل مزايا برو و2 غيغابايت سحابية. وإن أزلته يحتفظ بأغانيه وتسجيلاته.","Mendapat semua fitur Pro dan 2 GB di cloud. Jika dicabut, lagu dan rekamannya tetap ada.","Tout ce que Pro comprend et 2 Go dans le cloud. Si tu le retires, ses chansons et enregistrements restent.","Avrà tutto quello di Pro e 2 GB nel cloud. Se lo togli, conserva canzoni e registrazioni."]};
const x=(k,n)=>{const i=S.lang|0,q=P[k][i]||P[k][0];return n==null?q:q.replace("{n}",()=>n)};
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const D=[7,30,0];let dias=30,q="",L=null,R=null,n=0,to=0,oc=0;
const yo=()=>!!(window.lgFounder&&lgFounder()),rpc=async(f,a)=>{const r=await window.lyricSB.rpc(f,a);if(r.error)throw r.error;return r.data||[]};
const nom=g=>String(g.nombre||"").trim()||(g.usuario?"@"+g.usuario:g.correo||x("sp"));
const sub=g=>[g.usuario&&String(g.nombre||"").trim()?"@"+g.usuario:!g.usuario?x("sp"):"",g.pro&&g.hasta?x("h",new Date(g.hasta).toLocaleDateString(LC[S.lang|0]||"es",{day:"numeric",month:"long"})):""].filter(Boolean).join(" · ");
const fila=g=>`<div class="prsf"><span><b><bdi>${E(nom(g))}</bdi></b><small>${E(sub(g))}</small></span>${g.pago?`<i>Pro</i>`:`<button type="button" class="${g.pro?"pill":"pri"}" data-a="prosp" data-v="${E(g.id)}">${x(g.pro?"no":"si")}</button>`}</div>`;
const esp=`<p class="mut grw"><i class="ucw"></i></p>`,cj=(v,z)=>v==="e"?`<p class="mut">${x("e")}</p>`:!v?esp:v.length?v.map(fila).join(""):`<p class="mut">${x(z)}</p>`;
const pinta=()=>{const r=document.getElementById("prsr"),l=document.getElementById("prsl");if(r)r.innerHTML=q.length<2?"":cj(R,"v0");if(l)l.innerHTML=cj(L,"l0")};
const trae=async()=>{try{L=await rpc("pro_lista")}catch(e){if(!Array.isArray(L))L="e"}pinta()};
const busca=async()=>{const k=++n;if(q.length<2){R=null;pinta();return}try{const r=await rpc("pro_busca",{p_q:q});if(k===n)R=r}catch(e){if(k===n)R="e"}if(k===n)pinta()};
window.prosPanel=()=>{if(!yo())return"";q="";R=null;setTimeout(trae,0);
 return`<div class="card bkc"><p>${x("i")}</p><div class="sbx prsb">${ic("search")}<input id="prsq" class="q" type="search" placeholder="${E(x("b"))}" aria-label="${E(x("b"))}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></div><b class="prsd">${x("d")}</b><div class="row grd" role="group" aria-label="${E(x("d"))}">${D.map(d=>`<button type="button" class="pill${d===dias?" on":""}" data-a="prosd" data-v="${d}" aria-pressed="${d===dias}">${d?x("dn",d):x("d0")}</button>`).join("")}</div><div id="prsr" aria-live="polite"></div><p class="mut">${x("n")}</p></div><div class="card bkc"><b>${x("l")}</b><div id="prsl" aria-live="polite">${cj(L,"l0")}</div></div>`};
document.addEventListener("input",e=>{if(e.target.id!=="prsq")return;q=e.target.value.trim();n++;clearTimeout(to);R=null;pinta();to=setTimeout(busca,350)});
document.addEventListener("keydown",e=>{if(e.target.id==="prsq"&&e.key==="Enter"){e.preventDefault();e.target.blur()}});
Object.assign(A,{
 prosd:(id,v)=>{dias=+v;document.querySelectorAll('[data-a="prosd"]').forEach(b=>{const on=+b.dataset.v===dias;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})},
 prosp:async(id,v)=>{if(oc)return;const g=[].concat(Array.isArray(R)?R:[],Array.isArray(L)?L:[]).find(k=>k.id===v);if(!g)return;oc=1;document.querySelectorAll('[data-a="prosp"]').forEach(b=>b.disabled=true);
  try{const antes=!!g.pro,[f]=await rpc("pro_pon",{p_id:v,p_si:!g.pro,p_dias:g.pro||!dias?null:dias});if(!f)throw 0;if(Array.isArray(R))R=R.map(k=>k.id===v?f:k);L=(Array.isArray(L)?L:[]).filter(k=>k.id!==v);if(f.pro)L.unshift(f);if(f.pro&&!antes)window.lyricSB.functions.invoke("send-push",{body:{to_user_id:v,kind:"pro_si",ref_id:null}}).catch(()=>{});msgOk(x(f.pro?"ya":"ad",nom(f)))}catch(e){msgErr(x("e"))}
  oc=0;pinta()}});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{
const P={
 c:["Tu carné","Your card","你的会员卡","بطاقتك","Kartumu","Ta carte","La tua tessera"],
 cs:["Tus carnés","Your cards","你的会员卡","بطاقتاك","Kartu-kartumu","Tes cartes","Le tue tessere"],
 s:["Solo lo ves tú. Tócalo para ver todo lo que tienes.","Only you see it. Tap it to see everything you have.","仅你可见。点一下，查看你拥有的全部功能。","لا يراها سواك. المسها لترى كل ما لديك.","Hanya kamu yang melihatnya. Ketuk untuk melihat semua milikmu.","Toi seul la vois. Touche-la pour voir tout ce que tu as.","La vedi solo tu. Toccala per vedere tutto quello che hai."],
 v:["Ver lo que incluye","See what’s included","查看包含内容","عرض ما تتضمنه","Lihat isinya","Voir ce qu’elle comprend","Vedi cosa include"],
 h:["{n}, ya tienes Pro","{n}, you now have Pro","{n}，你已拥有 Pro","{n}، لديك برو الآن","{n}, kini kamu punya Pro","{n}, tu as maintenant Pro","{n}, ora hai Pro"],
 h0:["Ya tienes Pro","You now have Pro","你已拥有 Pro","لديك برو الآن","Kini kamu punya Pro","Tu as maintenant Pro","Ora hai Pro"],
 r:["Es un regalo de la casa. Disfrútalo en tus canciones.","It’s a gift from the house. Enjoy it in your songs.","这是我们送你的礼物，尽情用在你的歌里吧。","هدية من البيت. استمتع بها في أغانيك.","Ini hadiah dari kami. Nikmati di lagu-lagumu.","C’est un cadeau de la maison. Profites-en dans tes chansons.","È un regalo della casa. Goditelo nelle tue canzoni."],
 f:["Lo tienes hasta el {n}. Después, tus canciones y grabaciones siguen siendo tuyas.","It’s yours until {n}. After that, your songs and recordings stay yours.","有效期至{n}。之后，你的歌曲和录音依然属于你。","هي لك حتى {n}. وبعدها تبقى أغانيك وتسجيلاتك لك.","Milikmu sampai {n}. Setelah itu, lagu dan rekamanmu tetap milikmu.","Tu l’as jusqu’au {n}. Ensuite, tes chansons et enregistrements restent à toi.","È tuo fino al {n}. Dopo, canzoni e registrazioni restano tue."],
 eh:["{n}, este es Elite","{n}, this is Elite","{n}，这就是 Elite","{n}، هذه إيليت","{n}, inilah Elite","{n}, voici Elite","{n}, questo è Elite"],eh0:["Este es Elite","This is Elite","这就是 Elite","هذه إيليت","Inilah Elite","Voici Elite","Questo è Elite"],
 er:["Todo lo de Pro, y el sitio de lo que venga después. Por ahora solo existe en tu cuenta.","Everything in Pro, and the home for what comes next. For now it only exists on your account.","包含 Pro 的全部功能，也是未来新功能的所在。目前只存在于你的账户。","كل ما في برو، ومكان ما سيأتي بعده. حاليًا لا توجد إلا في حسابك.","Semua yang ada di Pro, dan tempat untuk yang berikutnya. Saat ini hanya ada di akunmu.","Tout ce que Pro comprend, et la place de ce qui viendra. Pour l’instant, elle n’existe que sur ton compte.","Tutto quello di Pro, e il posto di ciò che verrà. Per ora esiste solo sul tuo account."],
 g1:["Tu voz","Your voice","你的声音","صوتك","Suaramu","Ta voix","La tua voce"],g2:["Tu mezcla","Your mix","你的混音","مزيجك","Mix-mu","Ton mix","Il tuo mix"],g3:["Tu gente","Your people","你的伙伴","رفاقك","Orang-orangmu","Tes proches","La tua gente"],
 a1:["Varias voces","Several voices","多轨人声","أصوات متعددة","Beberapa vokal","Plusieurs voix","Più voci"],b1:["Dobles, coros y ad-libs: hasta 6 voces sobre el beat.","Doubles, backing vocals and ad-libs: up to 6 voices over the beat.","叠唱、和声与即兴：伴奏上最多 6 轨人声。","مضاعفات وكورال وارتجالات: حتى 6 أصوات فوق الإيقاع.","Dobel, backing vocal, dan ad-lib: hingga 6 vokal di atas beat.","Doublages, chœurs et ad-libs : jusqu’à 6 voix sur le beat.","Doppie, cori e ad-lib: fino a 6 voci sul beat."],
 a2:["Afinación","Voice tuning","音准修正","ضبط النغمة","Penalaan vokal","Justesse","Intonazione"],b2:["Acerca tu voz al tono de la canción.","Brings your voice to the key of the song.","让你的声音贴近歌曲的调。","تقرّب صوتك من مقام الأغنية.","Mendekatkan vokalmu ke nada lagu.","Rapproche ta voix de la tonalité de la chanson.","Avvicina la voce alla tonalità della canzone."],
 a3:["Teléfono y megáfono","Phone and megaphone","电话与扩音器","هاتف ومكبّر","Telepon dan megafon","Téléphone et mégaphone","Telefono e megafono"],b3:["Dos caracteres más para tu voz.","Two more characters for your voice.","为你的声音再添两种质感。","طابعان إضافيان لصوتك.","Dua karakter lagi untuk vokalmu.","Deux caractères de plus pour ta voix.","Due caratteri in più per la tua voce."],
 a4:["Versiones A y B","Versions A and B","A/B 版本","نسختان A وB","Versi A dan B","Versions A et B","Versioni A e B"],b4:["Guarda dos mezclas y compáralas al momento.","Keep two mixes and compare them on the spot.","保存两个混音，随时对比。","احفظ مزيجين وقارنهما فورًا.","Simpan dua mix dan bandingkan seketika.","Garde deux mix et compare-les sur-le-champ.","Tieni due mix e confrontali subito."],
 a5:["WAV y pistas por separado","WAV and separate tracks","WAV 与分轨","WAV ومسارات منفصلة","WAV dan trek terpisah","WAV et pistes séparées","WAV e tracce separate"],b5:["Llévate tu trabajo sin comprimir.","Take your work with you, uncompressed.","无压缩带走你的作品。","خذ عملك دون ضغط.","Bawa karyamu tanpa kompresi.","Emporte ton travail sans compression.","Porta con te il tuo lavoro senza compressione."],
 a6:["Vídeo de tu toma","A video of your take","录音视频","فيديو لتسجيلك","Video dari rekamanmu","Vidéo de ta prise","Video della tua take"],b6:["Con tu letra, listo para compartir.","With your lyrics, ready to share.","配上歌词，随时分享。","مع كلماتك، جاهز للمشاركة.","Dengan lirikmu, siap dibagikan.","Avec tes paroles, prête à partager.","Con il tuo testo, pronto da condividere."],
 a7:["Estilos propios","Your own styles","自定义风格","أنماطك الخاصة","Gaya sendiri","Tes propres styles","Stili tuoi"],b7:["Guarda tu sonido y úsalo en otra canción.","Save your sound and use it in another song.","保存你的声音设置，用到别的歌里。","احفظ صوتك واستخدمه في أغنية أخرى.","Simpan suaramu dan pakai di lagu lain.","Garde ton son et réutilise-le ailleurs.","Salva il tuo suono e usalo in un’altra canzone."],
 a8:["Notas de voz","Voice notes","语音留言","ملاحظات صوتية","Catatan suara","Notes vocales","Note vocali"],b8:["Comenta un verso cantándolo.","Comment on a verse by singing it.","用唱的方式点评一句歌词。","علّق على بيت بغنائه.","Komentari satu baris dengan menyanyikannya.","Commente un vers en le chantant.","Commenta un verso cantandolo."],
 a9:["Llamadas","Calls","通话","مكالمات","Panggilan","Appels","Chiamate"],b9:["Con quienes escribes tus canciones.","With the people you write your songs with.","与一起写歌的人通话。","مع من تكتب معهم أغانيك.","Dengan orang yang menulis lagu bersamamu.","Avec celles et ceux qui écrivent avec toi.","Con chi scrive le canzoni con te."],
 a0:["2 GB en la nube","2 GB in the cloud","2 GB 云空间","2 غيغابايت سحابية","2 GB di cloud","2 Go dans le cloud","2 GB nel cloud"],b0:["Diez veces más sitio para tus grabaciones.","Ten times more room for your recordings.","录音空间扩大十倍。","مساحة أكبر بعشر مرات لتسجيلاتك.","Ruang sepuluh kali lebih besar untuk rekamanmu.","Dix fois plus de place pour tes enregistrements.","Dieci volte più spazio per le tue registrazioni."],
 g4:["Solo en Elite","Only in Elite","Elite 专属","في إيليت فقط","Hanya di Elite","Seulement avec Elite","Solo in Elite"],
 a11:["10 GB en la nube","10 GB in the cloud","10 GB 云空间","10 غيغابايت سحابية","10 GB di cloud","10 Go dans le cloud","10 GB nel cloud"],b11:["Cinco veces más sitio que en Pro.","Five times more room than in Pro.","空间是 Pro 的五倍。","مساحة أكبر بخمس مرات من برو.","Ruang lima kali lebih besar daripada Pro.","Cinq fois plus de place qu’avec Pro.","Cinque volte più spazio che in Pro."],
 a12:["Dosier de artista","Artist dossier","艺人档案","ملف الفنان","Dosir artis","Dossier d’artiste","Dossier d’artista"],b12:["Tu carta de presentación, para enviar con un enlace.","Your introduction, ready to send as a link.","你的名片，一个链接即可发送。","بطاقة تعريفك، ترسلها برابط.","Perkenalan dirimu, siap dikirim lewat tautan.","Ta carte de visite, à envoyer avec un lien.","Il tuo biglietto da visita, da inviare con un link."],
 a13:["Historial completo","Full history","完整历史","السجل الكامل","Riwayat lengkap","Historique complet","Cronologia completa"],b13:["Vuelve a cualquier versión de tu letra y de tu mezcla.","Go back to any version of your lyrics and your mix.","随时回到歌词和混音的任意版本。","عد إلى أي نسخة من كلماتك ومزيجك.","Kembali ke versi mana pun dari lirik dan mix-mu.","Reviens à n’importe quelle version de tes paroles et de ton mix.","Torna a qualsiasi versione del testo e del mix."],
 a14:["Estadísticas","Statistics","数据统计","الإحصاءات","Statistik","Statistiques","Statistiche"],b14:["Qué se escucha y dónde.","What gets played, and where.","哪些作品被播放，来自哪里。","ما الذي يُسمع وأين.","Apa yang didengar, dan di mana.","Ce qu’on écoute, et où.","Cosa si ascolta e dove."],
 y:["A crear","Let’s create","去创作","هيا نبدع","Ayo berkarya","Au travail","A creare"],
 k:["te ha dado Pro. Toca para ver tu carné","gave you Pro. Tap to see your card","已为你开通 Pro，点按查看会员卡","منحك برو. المس لرؤية بطاقتك","memberimu Pro. Ketuk untuk melihat kartumu","t’a donné Pro. Touche pour voir ta carte","ti ha dato Pro. Tocca per vedere la tua tessera"],
 eq:["Te lo ha dado {n}, porque eres parte de su equipo.","{n} gave it to you, because you’re part of their team.","{n} 送给你的，因为你是其团队的一员。","أهداه لك {n} لأنك من فريقه.","{n} memberikannya karena kamu bagian dari timnya.","{n} te l’a donné, parce que tu fais partie de son équipe.","Te l’ha dato {n}, perché fai parte del suo team."],
 sa:["Salir del equipo","Leave the team","退出团队","مغادرة الفريق","Keluar dari tim","Quitter l’équipe","Esci dal team"],sg:["¿Seguro? Dejarás de tener Pro","Sure? You’ll lose Pro","确定？你将失去 Pro","متأكد؟ ستفقد برو","Yakin? Pro-mu akan hilang","Sûr ? Tu n’auras plus Pro","Sicuro? Non avrai più Pro"],
 a15:["Pro para tu equipo","Pro for your team","团队 Pro","برو لفريقك","Pro untuk timmu","Pro pour ton équipe","Pro per il tuo team"],b15:["Regálaselo a dos personas con las que trabajas.","Give it to two people you work with.","送给两位与你合作的人。","أهدِه لشخصين تعمل معهما.","Berikan kepada dua orang yang bekerja denganmu.","Offre-le à deux personnes avec qui tu travailles.","Regalalo a due persone con cui lavori."],
 ne:["No se pudo completar. Comprueba la conexión.","Couldn’t finish. Check your connection.","未能完成，请检查网络。","تعذّر الإكمال. تحقّق من الاتصال.","Tidak bisa diselesaikan. Periksa koneksi.","Impossible de terminer. Vérifie la connexion.","Non è stato possibile completare. Controlla la connessione."],
 z:["Tu Pro terminó. Tus canciones y grabaciones siguen contigo.","Your Pro has ended. Your songs and recordings are still with you.","你的 Pro 已结束，歌曲和录音仍然保留。","انتهى برو لديك. أغانيك وتسجيلاتك باقية معك.","Pro-mu telah berakhir. Lagu dan rekamanmu tetap ada.","Ton Pro est terminé. Tes chansons et enregistrements restent avec toi.","Il tuo Pro è finito. Canzoni e registrazioni restano con te."]};
const G=[["g1",[["1","layers"],["2","wave"],["3","mic"]]],["g2",[["4","redo"],["5","down"],["6","video"],["7","star"]]],["g3",[["8","note"],["9","user"],["0","disk"]]]];
const GE=["g4",[["11","disk"],["12","user"],["13","undo"],["14","wave"],["15","star"]]];
const x=(k,n)=>{const q=P[k],s=q[S.lang|0]||q[0];return n==null?s:s.replace("{n}",()=>n)};
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pro=()=>!!(window.esPro&&esPro()),cu=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"",elite=()=>pro()&&!!(window.lgFounder&&lgFounder());
const mio=()=>{const a=S.artist||{};return String(a.name||"").trim().slice(0,40)||(a.handle?"@"+String(a.handle).replace(/^@/,"").slice(0,30):"")};
const largo=s=>[...s].reduce((a,c)=>a+(/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef\u{1f000}-\u{1faff}]/u.test(c)?1:/[A-ZÑÁÉÍÓÚÜMW@]/.test(c)?.76:/[iljtfr.,' ]/.test(c)?.34:.56),0);
const pieza=(k,q)=>{const n=q||mio()||"Lyricist";return`<span class="pcrn"><img src="tex-carne${k}-v1.webp" srcset="tex-carne${k}p-v1.webp 780w, tex-carne${k}-v1.webp 1560w" sizes="(max-width:430px) 92vw, 400px" width="1560" height="988" alt="" decoding="async" draggable="false"><b style="font-size:${Math.max(3.1,Math.min(7,60/Math.max(1,largo(n)))).toFixed(2)}cqw"><bdi>${E(n)}</bdi></b></span>`};
window.carnePieza=pieza;
let sal=0,tipo="pro",info=null,infoU="",av="";
const ficha=async()=>{const u=cu();if(!u||infoU===u&&info)return;try{const r=await window.lyricSB.from("entitlements").select("plan_until,source").eq("user_id",u).maybeSingle();if(r.error||u!==cu())return;info=r.data||{};if(!r.data||r.data.plan_until&&new Date(r.data.plan_until)<=Date.now()){const d=await window.lyricSB.rpc("equipo_de");if(u!==cu())return;if(d.data)info={eq:String(d.data.nombre||"").trim()||"@"+(d.data.usuario||"")}}infoU=u;const e=document.getElementById("pcrt");if(e)e.innerHTML=texto()}catch(e){}};
const texto=()=>{if(tipo==="elite")return x("er");const q=infoU===cu()&&info||{};if(q.eq)return x("eq",`<bdi>${E(q.eq)}</bdi>`)+`<button type="button" class="pill pcrq" data-a="carnes">${x(sal?"sg":"sa")}</button>`;const r=q.source==="manual"&&!(window.lgFounder&&lgFounder())?x("r"):"";return[r,q.plan_until?E(x("f",new Date(q.plan_until).toLocaleDateString(LC[S.lang|0]||"es",{day:"numeric",month:"long"}))):""].filter(Boolean).join(" ")};
window.carneFila=()=>{if(!pro())return"";const l=elite()?["pro","elite"]:["pro"];return`<p class="pfcap">${x(l.length>1?"cs":"c")}</p><p class="pfexp">${x("s")}</p><div class="pcrw">${l.map(k=>`<button type="button" class="pcrb" data-a="carne" data-v="${k}" aria-label="Lyricist ${k==="pro"?"Pro":"Elite"}. ${E(x("v"))}">${pieza(k)}</button>`).join("")}</div>`};
const hoja=m=>{const n=mio(),h=tipo==="elite"?"eh":"h";
 m.innerHTML=`<div class="sheet pcrs">${pieza(tipo)}<h3>${n?x(h,`<bdi>${E(n)}</bdi>`):x(h+"0")}</h3><p class="pcrt" id="pcrt">${texto()}</p>${(tipo==="elite"?[GE].concat(G.map(([g,l])=>[g,l.filter(q=>q[0]!=="0")])):G).map(([g,l])=>`<section class="pcrg"><h4>${x(g)}</h4>${l.map(([i,c])=>`<div class="pcrf"><span aria-hidden="true">${ic(c)}</span><p><b>${x("a"+i)}</b><small>${x("b"+i)}</small></p></div>`).join("")}</section>`).join("")}<div class="avb"><button type="button" class="pri" data-a="mclose"><span>${x("y")}</span></button></div></div>`;ficha()};
window.IDM=Object.assign(window.IDM||{},{carne:hoja});
const abre=k=>{tipo=k;sal=0;V.modal="carne";modal()};
A.carne=(id,v)=>{if(v==="elite"&&!elite()||!pro())return;info=null;abre(v)};
const K="lyricist-carne",visto=()=>{try{return localStorage.getItem(K)||""}catch(e){return""}},ve=i=>{try{localStorage.setItem(K,i)}catch(e){}};
const libre=()=>{const g=document.getElementById("gate");return(!g||g.classList.contains("gone"))&&!V.modal&&V.name!=="song"&&!playing&&!document.hidden&&!document.querySelector("#acep,#wel,#tch,#tour,.ovc.in,.xov.in")};
const saluda=async()=>{const u=cu();if(!u||av||!window.lyricSB||!pro())return;try{const r=await window.lyricSB.from("notices").select("id").eq("user_id",u).eq("kind","pro_si").gte("created_at",new Date(Date.now()-60*864e5).toISOString()).order("created_at",{ascending:false}).limit(1);const i=!r.error&&r.data&&r.data[0]&&r.data[0].id;if(!i||i===visto()||av)return;av=i;let n=0;const va=()=>{if(u!==cu()||!pro()){av="";return}if(!libre()){if(n++<400)setTimeout(va,1500);else av="";return}ve(i);av="";info=null;abre("pro");window.lyricSB.from("notices").update({read:true}).eq("id",i).eq("user_id",u).then(()=>{},()=>{})};va()}catch(e){av=""}};
A.carnes=async()=>{if(!sal){sal=1;const e=document.getElementById("pcrt");if(e)e.innerHTML=texto();return}sal=0;try{const r=await window.lyricSB.rpc("equipo_sal");if(r.error)throw r.error;info=null;V.modal=false;modal();msg(x("z"));const p=await window.lyricSB.rpc("my_plan");if(!p.error&&typeof p.data==="string"&&window.planPon)planPon(p.data)}catch(e){msgErr(x("ne"))}};
let tm=0;const luego=t=>{clearTimeout(tm);tm=setTimeout(saluda,t)};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)luego(3500)});luego(6000);
const kt=window.ixKindTxt;if(kt)window.ixKindTxt=k=>k==="pro_si"?x("k"):kt(k);
const n2=window.ix2Notice;window.ix2Notice=n=>{if(n&&n.kind==="pro_si"){if(pro()){ve(n.id);info=null;abre("pro")}else msg(x("z"));return true}return n2?n2(n):false};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{
const P={
 t:["Cifras","Figures","数据","أرقامك","Angka","Chiffres","Numeri"],
 s:["Quién te lee, qué suena y en qué verso se paran.","Who reads you, what gets played and the line where they stop.","谁在读你的词、哪首最常播放、读到哪一句停下。","من يقرأ لك، وما الذي يُسمع، وعند أي بيت يتوقفون.","Siapa yang membacamu, apa yang diputar, dan di baris mana mereka berhenti.","Qui te lit, ce qui s’écoute et le vers où l’on s’arrête.","Chi ti legge, cosa si ascolta e in quale verso si fermano."],
 h:["{n}, así va lo tuyo","{n}, here’s how it’s going","{n}，这是你的近况","{n}، هكذا تسير أمورك","{n}, begini perkembanganmu","{n}, voici où tu en es","{n}, ecco come va"],
 h0:["Así va lo tuyo","Here’s how it’s going","这是你的近况","هكذا تسير أمورك","Begini perkembanganmu","Voici où tu en es","Ecco come va"],
 p:["Solo totales. Nunca sabrás quién fue, y nadie más ve esto.","Totals only. You’ll never see who it was, and nobody else sees this.","只有总数。不会显示是谁，也没有其他人能看到。","مجاميع فقط. لن تعرف من كان، ولا يرى هذا أحد غيرك.","Hanya total. Kamu tak akan tahu siapa orangnya, dan tak ada yang lain melihat ini.","Seulement des totaux. Tu ne sauras jamais qui c’était, et personne d’autre ne voit ceci.","Solo totali. Non saprai mai chi è stato, e nessun altro vede questa pagina."],
 no:["El contador de lecturas, escuchas, países y versos está apagado. Empezará de cero el día que lo encendamos.","The counter for reads, plays, countries and lines is off. It will start from zero the day we switch it on.","阅读、播放、国家和诗句的计数器目前关闭。开启当天将从零开始。","عدّاد القراءات والاستماع والبلدان والأبيات متوقف. سيبدأ من الصفر يوم نشغّله.","Penghitung bacaan, pemutaran, negara, dan baris masih mati. Akan mulai dari nol saat kita menyalakannya.","Le compteur de lectures, d’écoutes, de pays et de vers est éteint. Il partira de zéro le jour où on l’allumera.","Il contatore di letture, ascolti, paesi e versi è spento. Partirà da zero il giorno in cui lo accenderemo."],
 d:["{n} días","{n} days","{n} 天","{n} يومًا","{n} hari","{n} jours","{n} giorni"],
 per:["Periodo","Period","时间段","الفترة","Periode","Période","Periodo"],
 abre:["Lecturas","Reads","阅读","قراءات","Bacaan","Lectures","Letture"],
 oye:["Escuchas","Plays","播放","استماع","Pemutaran","Écoutes","Ascolti"],
 sigue:["Seguidores nuevos","New followers","新增粉丝","متابِعون جدد","Pengikut baru","Nouveaux abonnés","Nuovi follower"],
 siente:["Reacciones","Reactions","反应","تفاعلات","Reaksi","Réactions","Reazioni"],
 an:["antes {n}","before {n}","之前 {n}","سابقًا {n}","sebelumnya {n}","avant {n}","prima {n}"],
 tot:["En total","In total","总计","المجموع","Total","Au total","In totale"],
 tb:["Ver los días en una tabla","See the days in a table","以表格查看每天","عرض الأيام في جدول","Lihat per hari dalam tabel","Voir les jours en tableau","Vedi i giorni in una tabella"],
 c0:["Sin movimiento en estos días.","No activity in these days.","这段时间没有动静。","لا حركة في هذه الأيام.","Tak ada aktivitas di hari-hari ini.","Rien de neuf ces jours-ci.","Nessun movimento in questi giorni."],
 m:["Lo más escuchado","Most played","播放最多","الأكثر استماعًا","Paling banyak diputar","Les plus écoutés","I più ascoltati"],
 mc:["Canciones","Songs","歌曲","الأغاني","Lagu","Chansons","Canzoni"],mb:["Beats","Beats","伴奏","الإيقاعات","Beat","Beats","Beat"],
 lx:["{n} lecturas","{n} reads","{n} 次阅读","قراءات: {n}","{n} bacaan","{n} lectures","{n} letture"],
 ux:["{n} usos","{n} uses","{n} 次使用","استخدامات: {n}","{n} pemakaian","{n} utilisations","{n} usi"],
 fx:["{n} favoritos","{n} favourites","{n} 次收藏","مفضلة: {n}","{n} favorit","{n} favoris","{n} preferiti"],
 m0:["Publica una canción o un beat y aquí verás cuál suena más.","Publish a song or a beat and you’ll see here which one gets played most.","发布一首歌或伴奏，这里会显示哪个播放最多。","انشر أغنية أو إيقاعًا وسترى هنا أيها يُسمع أكثر.","Terbitkan lagu atau beat dan di sini terlihat mana yang paling sering diputar.","Publie une chanson ou un beat et tu verras ici ce qui s’écoute le plus.","Pubblica una canzone o un beat e qui vedrai quale si ascolta di più."],
 g:["Desde dónde","Where from","来自哪里","من أين","Dari mana","D’où","Da dove"],
 gs:["Países, último año","Countries, last year","国家，近一年","البلدان، آخر سنة","Negara, setahun terakhir","Pays, dernière année","Paesi, ultimo anno"],
 go:["Otros países","Other countries","其他国家","بلدان أخرى","Negara lain","Autres pays","Altri paesi"],
 g0:["Cuando te lean o te escuchen, aquí saldrá desde qué países.","When people read or play you, the countries will show up here.","有人阅读或播放后，这里会显示来自哪些国家。","عندما يقرؤون لك أو يسمعونك ستظهر البلدان هنا.","Saat ada yang membaca atau memutar karyamu, negaranya muncul di sini.","Quand on te lira ou t’écoutera, les pays apparaîtront ici.","Quando ti leggeranno o ascolteranno, qui compariranno i paesi."],
 v:["Dónde se paran","Where they stop","在哪里停下","أين يتوقفون","Di mana mereka berhenti","Où l’on s’arrête","Dove si fermano"],
 vs:["De cada 100 personas que abren la letra, cuántas llegan a cada verso. Último año.","Out of every 100 people who open the lyrics, how many reach each line. Last year.","每 100 个打开歌词的人中，有多少读到每一句。近一年。","من كل 100 شخص يفتحون الكلمات، كم يصلون إلى كل بيت. آخر سنة.","Dari tiap 100 orang yang membuka lirik, berapa yang sampai ke tiap baris. Setahun terakhir.","Sur 100 personnes qui ouvrent les paroles, combien arrivent à chaque vers. Dernière année.","Su 100 persone che aprono il testo, quante arrivano a ogni verso. Ultimo anno."],
 vq:["Aquí se para más gente","Most people stop here","多数人在此停下","هنا يتوقف أكثر الناس","Paling banyak berhenti di sini","C’est ici qu’on s’arrête le plus","Qui si fermano in più"],
 vf:["Llegan al final {n}","{n} reach the end","{n} 读到最后","{n} يصلون إلى النهاية","{n} sampai akhir","{n} vont jusqu’au bout","{n} arrivano alla fine"],
 v0:["Hacen falta al menos 3 lecturas para enseñártelo sin señalar a nadie.","It takes at least 3 reads to show this without pointing at anyone.","至少需要 3 次阅读，才能在不指向任何人的情况下显示。","يلزم 3 قراءات على الأقل لعرض هذا دون الإشارة إلى أحد.","Butuh minimal 3 bacaan agar bisa ditampilkan tanpa menunjuk siapa pun.","Il faut au moins 3 lectures pour te le montrer sans désigner personne.","Servono almeno 3 letture per mostrartelo senza indicare nessuno."],
 vg:["{n} reacciones en este verso","{n} reactions on this line","这一句有 {n} 个反应","تفاعلات على هذا البيت: {n}","{n} reaksi di baris ini","{n} réactions sur ce vers","{n} reazioni su questo verso"],
 el:["Canción","Song","歌曲","الأغنية","Lagu","Chanson","Canzone"],
 er:["No se han podido cargar tus cifras.","Couldn’t load your figures.","无法加载你的数据。","تعذّر تحميل أرقامك.","Angkamu tidak bisa dimuat.","Impossible de charger tes chiffres.","Non è stato possibile caricare i tuoi numeri."],
 ot:["Intentar otra vez","Try again","重试","حاول مرة أخرى","Coba lagi","Réessayer","Riprova"],
 st:["Sin título","Untitled","无标题","بلا عنوان","Tanpa judul","Sans titre","Senza titolo"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,n)=>{const s=P[k][li()];return n==null?s:s.replace("{n}",()=>n)};
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const loc=()=>LC[li()]||"es",N=n=>(+n||0).toLocaleString(loc()),PC=n=>(n||0).toLocaleString(loc(),{style:"percent",maximumFractionDigits:0});
const cu=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"",elite=()=>!!(window.esPro&&esPro()&&window.lgFounder&&lgFounder());
const fe=(d,o)=>new Date(d+"T12:00:00Z").toLocaleDateString(loc(),Object.assign({timeZone:"UTC"},o));
const Q=["abre","oye","sigue","siente"];
let D=null,du="",at={},dias=30,que="abre",can="",tk=0,mal=0,vi=0;
const dia=i=>new Date(Date.parse(D.hoy+"T12:00:00Z")-(D.dias-1-i)*864e5).toISOString().slice(0,10);
const serie=k=>{const m={};(D.serie||[]).forEach(r=>{if(r[0]===k)m[r[1]]=(m[r[1]]||0)+ +r[2]});return Array.from({length:D.dias},(_,i)=>m[dia(i)]||0)};
const suma=k=>serie(k).reduce((a,b)=>a+b,0);
const tubo=(v,m)=>`<i class="cfst" aria-hidden="true"><i style="width:${v>0?Math.max(5,v/m*100):0}%"></i></i>`;
const barras=(L,cls)=>{const m=Math.max(1,...L.map(q=>q.v));return`<ul class="cfsl${cls||""}">${L.map(q=>`<li><span><b><bdi>${E(q.t)}</bdi></b>${q.s?`<small>${q.s}</small>`:""}</span><em>${N(q.v)}</em>${tubo(q.v,m)}</li>`).join("")}</ul>`};
const tope=m=>{if(m<=4)return 4;const p=Math.pow(10,Math.floor(Math.log10(m)));return[1,2,4,5,8,10].map(q=>q*p).find(q=>q>=m)};
const lee=i=>{const e=document.getElementById("cfsr");if(!e)return;const s=serie(que);e.innerHTML=i==null?`<b>${N(s.reduce((a,b)=>a+b,0))}</b><span>${x(que)} · ${x("d",N(D.dias))}</span>`:`<b>${N(s[i])}</b><span>${E(fe(dia(i),{weekday:"long",day:"numeric",month:"long"}))}</span>`};
const grafica=()=>{const c=document.getElementById("cfsg");if(!c)return;const s=serie(que),w=Math.max(240,c.clientWidth),h=172,l=34,r=10,t=10,b=24,m=tope(Math.max(...s)),X=i=>l+(w-l-r)*(s.length<2?0:i/(s.length-1)),Y=v=>t+(h-t-b)*(1-v/m),p=s.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)).join(""),u=s.length-1,k=[0,Math.round(u/2),u];
 const n0=!s.some(v=>v);
 c.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${E(x(que)+", "+x("d",N(D.dias))+": "+N(suma(que)))}"><defs><linearGradient id="cfsz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cfsm)" stop-opacity=".2"/><stop offset="1" stop-color="var(--cfsm)" stop-opacity="0"/></linearGradient></defs>${(n0?[0]:[0,m/2,m]).map(v=>`<path class="cfsx" d="M${l} ${Y(v).toFixed(1)}H${w-r}"/><text x="${l-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${N(v)}</text>`).join("")}${k.map((i,q)=>`<text x="${X(i).toFixed(1)}" y="${h-5}" text-anchor="${["start","middle","end"][q]}">${E(fe(dia(i),{day:"numeric",month:"short"}))}</text>`).join("")}${n0?"":`<path d="${p}L${X(u)} ${Y(0)}L${l} ${Y(0)}Z" fill="url(#cfsz)"/><path class="cfsa" d="${p}"/><circle class="cfsp" cx="${X(u)}" cy="${Y(s[u])}" r="4.5"/>`}<path class="cfsk" d="M0 ${t}V${h-b}" hidden/><circle class="cfsp cfsq" r="5" hidden/></svg>${n0?`<p class="cfsv">${x("c0")}</p>`:""}`;
 c._f=n0?null:e=>{const o=c.getBoundingClientRect(),i=Math.max(0,Math.min(u,Math.round(((e.clientX-o.left)*(w/o.width)-l)/(w-l-r)*u)));marca(i)};
 const marca=i=>{const a=c.querySelector(".cfsk"),q=c.querySelector(".cfsq");if(i==null){a.setAttribute("hidden","");q.setAttribute("hidden","");c._i=null;lee();return}c._i=i;a.removeAttribute("hidden");q.removeAttribute("hidden");a.setAttribute("transform",`translate(${X(i)} 0)`);q.setAttribute("cx",X(i));q.setAttribute("cy",Y(s[i]));lee(i)};
 c._m=marca;c._u=u;lee()};
const tabla=()=>{const s=Q.map(serie);let f="";for(let i=D.dias-1;i>=0;i--)if(s.some(q=>q[i]))f+=`<tr><th scope="row">${E(fe(dia(i),{day:"numeric",month:"short"}))}</th>${s.map(q=>`<td>${N(q[i])}</td>`).join("")}</tr>`;return f?`<details class="cfsd"><summary>${x("tb")}</summary><div><table><thead><tr><td></td>${Q.map(k=>`<th scope="col">${x(k)}</th>`).join("")}</tr></thead><tbody>${f}</tbody></table></div></details>`:""};
const pais=c=>{if(!c)return x("go");try{return new Intl.DisplayNames([loc()],{type:"region"}).of(c)||c}catch(e){return c}};
const versos=()=>{const L=(D.canciones||[]).filter(c=>c.letra);if(!L.length)return`<p class="cfsv">${x("v0")}</p>`;
 const c=L.find(q=>q.id===can)||L.find(q=>q.versos)||L[0];can=c.id;const sel=L.length>1?`<label class="cfse"><span>${x("el")}</span><select id="cfsc">${L.map(q=>`<option value="${E(q.id)}"${q.id===can?" selected":""}>${E(q.t||x("st"))}</option>`).join("")}</select></label>`:`<p class="cfsn" dir="auto">${E(c.t||x("st"))}</p>`;
 if(!c.versos)return sel+`<p class="cfsv">${x("v0")}</p>`;
 const F=String(c.letra).replace(/\r/g,"").split("\n").map((s,i)=>({s:s.trim(),i,g:/^\s*\[(.+)\]\s*$/.exec(s)})).filter(q=>q.s),V=F.filter(q=>!q.g);if(!V.length)return sel;
 const pa=V.map(()=>0);let tt=0;Object.entries(c.versos).forEach(([k,n])=>{let j=V.findIndex(q=>q.i>=+k);if(j<0)j=V.length-1;pa[j]+= +n;tt+= +n});
 let r=tt;V.forEach((q,j)=>{q.p=r/tt;r-=pa[j];q.q=pa[j]});const u=V.length-1,mx=Math.max(0,...pa.slice(0,u)),J=mx>0?pa.slice(0,u).indexOf(mx):-1;
 return sel+`<p class="cfsf">${x("vf",`<b>${PC(V[u].p)}</b>`)}</p><ol class="cfso">${F.map(q=>q.g?`<li class="cfsh"><bdi>${E(q.g[1])}</bdi></li>`:`<li${J>=0&&q===V[J]?' class="cfsj"':""}><span><bdi>${E(q.s)}</bdi></span><em>${PC(q.p)}</em>${tubo(q.p,1)}${J>=0&&q===V[J]?`<small>${x("vq")}</small>`:""}${c.gusta&&c.gusta[q.i]?`<small>${x("vg",N(c.gusta[q.i]))}</small>`:""}</li>`).join("")}</ol>`};
const cuerpo=()=>{if(mal)return`<p class="cfsv">${x("er")}</p><button type="button" class="pri" data-a="cifrad" data-v="${dias}">${x("ot")}</button>`;
 if(!D)return`<p class="cfsv cfsw"><i class="ucw"></i></p>`;
 const C=(D.canciones||[]).slice().sort((a,b)=>b.oye-a.oye||b.abre-a.abre).slice(0,8),B=(D.beats||[]).slice().sort((a,b)=>b.oye-a.oye||b.usos-a.usos).slice(0,8),G=Object.entries(D.paises||{}).map(([k,v])=>({k,t:pais(k),v:+v})).sort((a,b)=>!a.k-!b.k||b.v-a.v),R=G.slice(0,8),re=G.slice(8).reduce((a,q)=>a+q.v,0);if(re){const o=R.find(q=>!q.k);if(o)o.v+=re;else R.push({k:"",t:x("go"),v:re})}
 return`${D.cuenta?"":`<p class="cfsb">${x("no")}</p>`}<div class="cfsi">${Q.map(k=>{const a=+((D.antes||{})[k]||0);return`<button type="button" class="cfsu" data-a="cifraq" data-v="${k}" aria-pressed="${k===que}"><span>${x(k)}</span><b>${N(suma(k))}</b><small>${x("an",N(a))}</small></button>`}).join("")}</div>
 <div class="cfsc"><div class="cfsr" id="cfsr" aria-live="polite"></div><div class="cfsg" id="cfsg" dir="ltr" tabindex="0"></div>${tabla()}</div>
 <section class="cfss"><h4>${x("m")}</h4>${C.length||B.length?(C.length?`<h5>${x("mc")}</h5>${barras(C.map(c=>({t:c.t||x("st"),v:+c.oye,s:x("lx",N(c.abre))})))}`:"")+(B.length?`<h5>${x("mb")}</h5>${barras(B.map(b=>({t:b.t,v:+b.oye,s:x("ux",N(b.usos))+" · "+x("fx",N(b.favs))})))}`:""):`<p class="cfsv">${x("m0")}</p>`}</section>
 <section class="cfss"><h4>${x("v")}</h4><p class="cfsv">${x("vs")}</p><div id="cfsy">${versos()}</div></section>
 <section class="cfss"><h4>${x("g")}</h4>${R.length?`<h5>${x("gs")}</h5>${barras(R," uno")}`:`<p class="cfsv">${x("g0")}</p>`}</section>`};
const pinta=()=>{const c=document.getElementById("cfsz0");if(!c)return;c.innerHTML=cuerpo();c.removeAttribute("aria-busy");if(D&&!mal){grafica();ata()}};
const ata=()=>{const c=document.getElementById("cfsg"),s=document.getElementById("cfsc");
 if(c&&!c._a){c._a=1;let q=0;c.addEventListener("pointerdown",e=>{q=1;c._f&&c._f(e)});c.addEventListener("pointermove",e=>{if((q||e.pointerType==="mouse")&&c._f)c._f(e)});["pointerup","pointercancel","pointerleave"].forEach(k=>c.addEventListener(k,e=>{q=0;if(k==="pointerleave"&&e.pointerType==="mouse"&&c._m&&c._f)c._m(null)}));
  c.addEventListener("keydown",e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d||!c._f)return;e.preventDefault();c._m(c._i==null?c._u:Math.max(0,Math.min(c._u,c._i+d)))})}
 if(s)s.onchange=()=>{can=s.value;document.getElementById("cfsy").innerHTML=versos();ata()}};
const carga=async()=>{const u=cu(),n=++tk,k=dias;mal=0;if(du!==u){at={};D=null;du=u}const g=at[k];if(g){D=g.d;pinta();if(Date.now()-g.t<12e4)return}
 const c=document.getElementById("cfsz0");if(c&&D)c.setAttribute("aria-busy","true");
 try{const r=await window.lyricSB.rpc("cifras_resumen",{p_dias:k});if(r.error||!r.data)throw 0;if(u!==cu())return;at[k]={d:r.data,t:Date.now()};if(n!==tk)return;D=r.data;if(!D.cuenta&&!vi){vi=1;que="sigue"}}catch(e){if(n!==tk)return;if(!at[k]){mal=1;D=null}}pinta()};
const mio=()=>String((S.artist||{}).name||"").trim().slice(0,40);
const hoja=m=>{const n=mio();m.innerHTML=`<div class="sheet cfsm"><h3>${n?x("h",`<bdi>${E(n)}</bdi>`):x("h0")}</h3><p class="cfsv">${x("p")}</p><div class="cfsp0" role="group" aria-label="${x("per")}">${[7,30,90].map(d=>`<button type="button" data-a="cifrad" data-v="${d}" aria-pressed="${d===dias}">${x("d",N(d))}</button>`).join("")}</div><div id="cfsz0">${D?"":cuerpo()}</div></div>`;carga()};
window.IDM=Object.assign(window.IDM||{},{cifras:hoja});
window.cifraFila=()=>elite()?`<button type="button" class="cfsn0" data-a="cifras"><span><b>${x("t")}</b><small>${x("s")}</small></span><i aria-hidden="true"><i style="height:34%"></i><i style="height:58%"></i><i style="height:46%"></i><i style="height:82%"></i></i></button>`:"";
A.cifras=()=>{if(!elite()||!cu())return;V.modal="cifras";modal()};
A.cifrad=(id,v)=>{dias=[7,30,90].includes(+v)?+v:30;document.querySelectorAll(".cfsp0 button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.v===dias));if(mal){mal=0;pinta()}carga()};
A.cifraq=(id,v)=>{if(!Q.includes(v)||!D)return;que=v;document.querySelectorAll(".cfsu").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v));grafica()};
let rz=0;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(V.modal==="cifras"&&D)grafica()},160)});

const CUENTA=false;
if(!CUENTA)return;
const HK="lyricist-cifras",noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;
const una=k=>{const h=new Date().toISOString().slice(0,10);let r=null;try{r=JSON.parse(localStorage.getItem(HK))}catch(e){}if(!r||r.d!==h)r={d:h,l:[]};if(r.l.includes(k)||r.l.length>200)return false;r.l.push(k);try{localStorage.setItem(HK,JSON.stringify(r))}catch(e){return false}return true};
const manda=(t,u,o,q,v)=>{if(noMide()||!navigator.onLine||!window.lyricSB||!u||!o||u===cu()||!una([t,u,o,q].join(":")))return;try{window.lyricSB.rpc("obra_apunta",{p_tipo:t,p_dueno:u,p_obra:String(o).slice(0,80),p_que:q,p_verso:v==null?null:v}).then(()=>{},()=>{})}catch(e){}};
const suena=()=>{try{return XT&&!XT.paused?XT:null}catch(e){return null}};
const h0=window.ix2LyricHook;window.ix2LyricHook=function(el,s,c){try{if(c&&c.owner&&c.sid&&c.owner!==cu())sigue(el,c)}catch(e){}return h0&&h0.apply(this,arguments)};
const sigue=(el,c)=>{const L=[...el.querySelectorAll(".rxl")],ho=el.querySelector(".publy");let s=0,o=0,v=-1,y=-1,fin=0;
 const mira=()=>{const z=ho.scrollHeight>ho.clientHeight+4&&getComputedStyle(ho).overflowY!=="visible"?ho:el,q=z.scrollTop;if(q===y||!L.length)return;y=q;if(q+z.clientHeight>=z.scrollHeight-24){v=L.length-1;return}const r=z.getBoundingClientRect(),k=r.top+r.height*.6;let a=0,b=L.length-1,j=0;while(a<=b){const n=a+b>>1;if(L[n].getBoundingClientRect().top<=k){j=n;a=n+1}else b=n-1}if(j>v)v=j};
 const acaba=()=>{if(fin||s<3)return;fin=1;manda("c",c.owner,c.sid,"abre",v<0||!L[v]?null:+L[v].dataset.li)};
 const iv=setInterval(()=>{if(!el.isConnected||el.inert){clearInterval(iv);document.removeEventListener("visibilitychange",oc);acaba();return}if(document.hidden)return;s++;if(s>1)mira();if(suena()&&++o===15)manda("c",c.owner,c.sid,"oye")},1000),oc=()=>{if(document.hidden)acaba()};
 document.addEventListener("visibilitychange",oc)};
let bt=0;window.cifraBeat=b=>{clearInterval(bt);if(!b||!b.user_id||!/^[0-9a-f-]{36}$/.test(String(b.id)))return;let n=0,z=0;bt=setInterval(()=>{const a=window.lyricAuNow&&lyricAuNow(b.id);if(!a){if(++z>12)clearInterval(bt);return}z=0;if(!a.paused&&++n===15){clearInterval(bt);manda("b",b.user_id,b.id,"oye")}},1000)};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{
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
const verFoto=()=>url||(D.foto?window.lyricSB.storage.from("portadas").getPublicUrl(D.foto).data.publicUrl:"");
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
  ocupa=1;pie();let sube="";try{if(blob){sube=await covUp(blob);D.foto=sube}const r=await window.lyricSB.rpc("dosier_pon",{p:D});if(r.error)throw r.error;D.numero=+r.data||0;if(vieja&&vieja!==D.foto)covRm(vieja);vieja=D.foto;if(blob)quita();hecho=1;msgOk(x("ok"))}catch(e){if(sube){covRm(sube);D.foto=vieja}msgErr(x("er"))}
  ocupa=0;if(caja()){pie();retrato()}}});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{"use strict";
const P={
 t:["Tu equipo","Your team","你的团队","فريقك","Timmu","Ton équipe","Il tuo team"],
 s:["Regala Pro a dos personas con las que trabajas","Give Pro to two people you work with","把 Pro 送给两位与你合作的人","أهدِ برو لشخصين تعمل معهما","Beri Pro kepada dua orang yang bekerja denganmu","Offre Pro à deux personnes avec qui tu travailles","Regala Pro a due persone con cui lavori"],
 i:["Tendrán todo lo de Pro mientras estén aquí. Si quitas a alguien, conserva sus canciones y grabaciones.","They get everything in Pro while they’re here. If you remove someone, they keep their songs and recordings.","在团队期间，对方拥有 Pro 的全部功能。移除后，歌曲和录音仍归对方。","يحصلان على كل مزايا برو ما داما هنا. وإن أزلت أحدهما يحتفظ بأغانيه وتسجيلاته.","Mereka mendapat semua fitur Pro selama di sini. Jika kamu mengeluarkan seseorang, lagu dan rekamannya tetap ada.","Ils ont tout Pro tant qu’ils sont ici. Si tu retires quelqu’un, ses chansons et enregistrements restent.","Avranno tutto quello di Pro finché sono qui. Se togli qualcuno, conserva canzoni e registrazioni."],
 l:["Plaza libre","Free seat","空位","مقعد شاغر","Kursi kosong","Place libre","Posto libero"],
 a:["Elegir a alguien","Choose someone","选择一位","اختر شخصًا","Pilih seseorang","Choisir quelqu’un","Scegli qualcuno"],
 b:["Nombre o @usuario","Name or @username","名称或 @用户名","الاسم أو ‎@المستخدم","Nama atau @pengguna","Nom ou @pseudo","Nome o @utente"],
 v0:["No aparece nadie. Necesita tener el perfil público.","Nobody found. Their profile needs to be public.","没有找到。对方的主页需要公开。","لا نتائج. يجب أن يكون ملفه عامًا.","Tidak ditemukan. Profilnya harus publik.","Personne. Son profil doit être public.","Nessun risultato. Il suo profilo deve essere pubblico."],
 d:["Dar Pro","Give Pro","赠予 Pro","منح برو","Beri Pro","Donner Pro","Dai Pro"],
 q:["Quitar","Remove","移除","إزالة","Keluarkan","Retirer","Togli"],sg:["¿Seguro?","Sure?","确定？","متأكد؟","Yakin?","Sûr ?","Sicuro?"],
 c:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler","Annulla"],
 de:["En tu equipo desde el {n}","On your team since {n}","自 {n} 起在你的团队","في فريقك منذ {n}","Di timmu sejak {n}","Dans ton équipe depuis le {n}","Nel tuo team dal {n}"],
 ya:["{n} ya está en tu equipo. Le llega el aviso con su carné.","{n} is now on your team. They’ll get a notice with their card.","{n} 已加入你的团队，会收到通知和会员卡。","انضم {n} إلى فريقك. سيصله إشعار مع بطاقته.","{n} kini di timmu. Pemberitahuan dan kartunya dikirim.","{n} fait partie de ton équipe et reçoit l’avis avec sa carte.","{n} è nel tuo team. Riceve l’avviso con la sua tessera."],
 ad:["{n} ya no está en tu equipo.","{n} is no longer on your team.","{n} 已不在你的团队。","لم يعد {n} في فريقك.","{n} tidak lagi di timmu.","{n} ne fait plus partie de ton équipe.","{n} non è più nel tuo team."],
 e1:["Esa persona ya tiene Pro.","That person already has Pro.","对方已拥有 Pro。","لدى هذا الشخص برو بالفعل.","Orang itu sudah punya Pro.","Cette personne a déjà Pro.","Questa persona ha già Pro."],
 e2:["Has cambiado de equipo muchas veces este mes. Prueba dentro de unos días.","You’ve changed your team many times this month. Try again in a few days.","本月更换次数过多，请过几天再试。","غيّرت فريقك مرات كثيرة هذا الشهر. حاول بعد أيام.","Timmu sudah sering diganti bulan ini. Coba lagi beberapa hari lagi.","Ton équipe a beaucoup changé ce mois-ci. Réessaie dans quelques jours.","Hai cambiato team molte volte questo mese. Riprova tra qualche giorno."],
 e:["No se pudo cargar. Comprueba la conexión.","Couldn’t load. Check your connection.","无法加载，请检查网络。","تعذّر التحميل. تحقّق من الاتصال.","Tidak bisa dimuat. Periksa koneksi.","Chargement impossible. Vérifie la connexion.","Non è stato possibile caricare. Controlla la connessione."],
 ot:["Reintentar","Try again","重试","إعادة المحاولة","Coba lagi","Réessayer","Riprova"]};
const x=(k,n)=>{const q=P[k],s=q[S.lang|0]||q[0];return n==null?s:s.replace("{n}",()=>n)};
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cu=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"",elite=()=>!!(cu()&&window.esPro&&esPro()&&window.lgFounder&&lgFounder());
const nom=g=>String(g.nombre||g.name||"").trim()||"@"+(g.usuario||g.handle||"");
let L=null,R=null,du="",q="",bus=0,cf="",oc=0,n=0,to=0;
const rpc=async(f,a)=>{const r=await window.lyricSB.rpc(f,a);if(r.error)throw r.error;return r.data};
window.conmigoFila=()=>elite()?`<button type="button" class="cfsn0 cnmn0" data-a="cnm"><span><b>${x("t")}</b><small>${x("s")}</small></span><i aria-hidden="true"><i></i><i></i></i></button>`:"";
const plaza=g=>`<section class="cnmp">${window.carnePieza("pro",nom(g))}<div class="cnmf"><span><b><bdi>${E(nom(g))}</bdi></b><small>${E(x("de",new Date(g.desde).toLocaleDateString(LC[S.lang|0]||"es",{day:"numeric",month:"long"})))}</small></span><button type="button" class="pill${cf===g.id?" on":""}" data-a="cnmq" data-v="${E(g.id)}"${oc?" disabled":""}>${x(cf===g.id?"sg":"q")}</button></div></section>`;
const libre=()=>`<section class="cnmp cnmv">${window.carnePieza("pro",x("l"))}<button type="button" class="pill cnmc" data-a="cnma">${x("a")}</button></section>`;
const res=()=>q.length<2?"":R==="e"?`<p class="mut">${x("e")}</p>`:!R?`<p class="mut grw"><i class="ucw"></i></p>`:R.length?R.map(g=>`<div class="prsf"><span><b><bdi>${E(nom(g))}</bdi></b><small>&lrm;@${E(g.handle)}</small></span><button type="button" class="pri" data-a="cnmd" data-v="${E(g.user_id)}"${oc?" disabled":""}>${x("d")}</button></div>`).join(""):`<p class="mut">${x("v0")}</p>`;
const busq=()=>`<section class="cnmb"><div class="sbx prsb">${ic("search")}<input id="cnmi" class="q" type="search" value="${E(q)}" placeholder="${E(x("b"))}" aria-label="${E(x("b"))}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></div><div id="cnmr" aria-live="polite">${res()}</div><button type="button" class="pill cnmc" data-a="cnmx">${x("c")}</button></section>`;
const cuerpo=()=>L==="e"?`<p class="mut">${x("e")}</p><button type="button" class="pri" data-a="cnm">${x("ot")}</button>`:!L?`<p class="mut grw"><i class="ucw"></i></p>`:bus?L.map(plaza).join("")+busq():L.map(plaza).join("")+Array.from({length:Math.max(0,2-L.length)},libre).join("");
const pinta=()=>{const e=document.getElementById("cnmz");if(e)e.innerHTML=cuerpo()};
window.IDM=Object.assign(window.IDM||{},{cnm:m=>{m.innerHTML=`<div class="sheet cnms"><div class="row zkt"><b class="sm1">${x("t")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div><p class="mut">${x("i")}</p><div id="cnmz">${cuerpo()}</div></div>`}});
const trae=async()=>{const u=cu();try{const r=await rpc("equipo_mio");if(u===cu())L=Array.isArray(r)?r:[]}catch(e){if(u===cu())L="e"}pinta()};
const busca=async()=>{const k=++n,s=q.replace(/[%(),\\*"]/g," ").replace(/^@/,"").trim();if(s.length<2){R=null;return}
 try{const r=await window.lyricSB.from("profiles").select("user_id,handle,name").eq("is_public",true).or(`name.ilike.%${s}%,handle.ilike.%${s}%`).limit(8);if(r.error)throw r.error;if(k!==n)return;const ya=new Set([cu()].concat(L.map(g=>g.id)));R=(r.data||[]).filter(g=>g.handle&&!ya.has(g.user_id))}catch(e){if(k===n)R="e"}
 const e=document.getElementById("cnmr");if(e&&k===n)e.innerHTML=res()};
document.addEventListener("input",e=>{if(e.target.id!=="cnmi")return;q=e.target.value.trim();n++;R=null;clearTimeout(to);const r=document.getElementById("cnmr");if(r)r.innerHTML=res();to=setTimeout(busca,350)});
document.addEventListener("keydown",e=>{if(e.target.id==="cnmi"&&e.key==="Enter"){e.preventDefault();e.target.blur()}});
const pon=async(v,si,g)=>{if(oc||!g)return;oc=1;pinta();try{const r=await rpc("equipo_pon",{p_id:v,p_si:si});L=Array.isArray(r)?r:[];cf="";bus=0;q="";R=null;
  if(si)window.lyricSB.functions.invoke("send-push",{body:{to_user_id:v,kind:"pro_si",ref_id:null}}).catch(()=>{});msgOk(x(si?"ya":"ad",nom(g)))}
 catch(e){const m=String(e&&e.message||"");msgErr(x(/ya_pro/.test(m)?"e1":/cambios/.test(m)?"e2":/no_existe/.test(m)?"v0":"e"));if(/lleno/.test(m))trae()}oc=0;pinta()};
Object.assign(A,{
 cnm:()=>{if(!elite())return;if(du!==cu()||L==="e"){L=null;du=cu()}cf="";bus=0;q="";R=null;V.modal="cnm";modal();trae()},
 cnma:()=>{bus=1;cf="";q="";R=null;pinta();const i=document.getElementById("cnmi");if(i)i.focus({preventScroll:true})},
 cnmx:()=>{bus=0;q="";R=null;n++;pinta()},
 cnmd:(id,v)=>pon(v,true,Array.isArray(R)&&R.find(g=>g.user_id===v)),
 cnmq:(id,v)=>{if(cf!==v){cf=v;pinta();return}pon(v,false,Array.isArray(L)&&L.find(g=>g.id===v))}});
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(()=>{
"use strict";
const P={
 h:["Historial de la mezcla","Mix history","混音历史","سجل المزيج","Riwayat mix","Historique du mix","Cronologia del mix"],
 hb:["Historial","History","历史","السجل","Riwayat","Historique","Cronologia"],
 s:["Cada cambio queda guardado. Toca uno para volver a él.","Every change is kept. Tap one to go back to it.","每次更改都会保存。点按即可返回。","يُحفظ كل تغيير. اضغط على واحد للعودة إليه.","Setiap perubahan disimpan. Ketuk salah satu untuk kembali.","Chaque changement est gardé. Touches-en un pour y revenir.","Ogni modifica resta salvata. Toccane una per tornarci."],
 v:["Aún no hay cambios. En cuanto muevas algo, aparecerá aquí.","No changes yet. As soon as you move something, it will show here.","还没有更改。一旦调整，就会显示在这里。","لا تغييرات بعد. ما إن تحرّك شيئًا سيظهر هنا.","Belum ada perubahan. Begitu kamu menggeser sesuatu, akan muncul di sini.","Aucun changement. Dès que tu bouges quelque chose, ça apparaît ici.","Ancora nessuna modifica. Appena sposti qualcosa, apparirà qui."],
 p:["Se guardan todas en tu cuenta, sin caducidad.","All of them are kept in your account, with no expiry.","全部保存在你的账号中，永不过期。","تُحفظ جميعها في حسابك دون انتهاء.","Semuanya disimpan di akunmu, tanpa batas waktu.","Toutes sont gardées dans ton compte, sans expiration.","Tutte restano nel tuo account, senza scadenza."],
 o:["No he podido leer tu cuenta. Estas son las de este dispositivo.","Couldn’t read your account. These are the ones on this device.","无法读取你的账号，以下为本设备上的版本。","تعذّرت قراءة حسابك. هذه نسخ هذا الجهاز.","Tidak bisa membaca akunmu. Ini yang ada di perangkat ini.","Impossible de lire ton compte. Voici celles de cet appareil.","Non riesco a leggere il tuo account. Queste sono quelle di questo dispositivo."],
 m:["Ver anteriores","Show earlier","显示更早","عرض الأقدم","Lihat sebelumnya","Voir les précédentes","Mostra precedenti"],
 n:["Ponle un nombre","Give it a name","起个名字","سمِّها","Beri nama","Donne-lui un nom","Dalle un nome"],
 no:["Nombre guardado","Name saved","名称已保存","حُفظ الاسم","Nama disimpan","Nom enregistré","Nome salvato"],
 ne:["No se ha guardado el nombre. Revisa tu conexión.","The name wasn’t saved. Check your connection.","名称未保存，请检查网络。","لم يُحفظ الاسم. تحقق من اتصالك.","Nama belum tersimpan. Periksa koneksimu.","Le nom n’a pas été enregistré. Vérifie ta connexion.","Il nome non è stato salvato. Controlla la connessione."],
 b1:["1 bloque","1 block","1 个音块","كتلة واحدة","1 blok","1 bloc","1 blocco"],bn:["{n} bloques","{n} blocks","{n} 个音块","{n} كتل","{n} blok","{n} blocs","{n} blocchi"],
 f1:["Falta 1 toma que borraste","1 take you deleted is missing","缺少 1 条已删除的录音","ينقص تسجيل حذفته","1 rekaman yang kamu hapus tidak ada","Il manque 1 prise supprimée","Manca 1 take che hai eliminato"],
 fn:["Faltan {n} tomas que borraste","{n} takes you deleted are missing","缺少 {n} 条已删除的录音","تنقص {n} تسجيلات حذفتها","{n} rekaman yang kamu hapus tidak ada","Il manque {n} prises supprimées","Mancano {n} take che hai eliminato"],
 c:["Cambia","Changes","变化","يتغيّر","Berubah","Change","Cambia"],i:["Igual que ahora","Same as now","与当前相同","مطابق للحالي","Sama seperti sekarang","Identique à maintenant","Uguale ad adesso"],
 cC:["bloques","blocks","音块","الكتل","blok","blocs","blocchi"],cV:["volúmenes","volumes","音量","المستويات","volume","volumes","volumi"],cS:["sonido","sound","音色","الصوت","suara","son","suono"],cP:["pistas","tracks","音轨","المسارات","trek","pistes","tracce"],cR:["velocidad","speed","速度","السرعة","kecepatan","vitesse","velocità"],
 u:["Volver a esta mezcla","Go back to this mix","恢复此混音","العودة إلى هذا المزيج","Kembali ke mix ini","Revenir à ce mix","Torna a questo mix"],ok:["Mezcla recuperada","Mix restored","混音已恢复","استُعيد المزيج","Mix dipulihkan","Mix récupéré","Mix recuperato"],de:["Deshacer","Undo","撤销","تراجع","Urungkan","Annuler","Annulla"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const cu=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"",elite=()=>!!(cu()&&window.esPro&&esPro()&&window.lgFounder&&lgFounder()),mia=id=>(S.songs||[]).some(s=>s.id===id),kq=()=>NSX+"|~sube",PAG=100;
const mismo=(a,b)=>a.c===b.c&&a.p===b.p&&a.t===b.t;
let va=0,tm=0,ralla=0;
const pide=ms=>{clearTimeout(tm);tm=setTimeout(sube,ms)};
async function sube(){if(va||!elite()||!navigator.onLine||!window.lyricSB)return;va=1;const u=cu(),k=kq();let mas=false;
 try{for(let n=0;n<12;n++){const Q=await histCaja.lee(k)||[];if(!Q.length||cu()!==u)break;
   const b=Q.find(q=>q.b);if(b){const r=await lyricSB.from("versiones").delete().eq("cancion",b.b);if(r.error)throw r.error;await histCaja.cambia(k,L=>L.filter(q=>q.b!==b.b));continue}
   const L=[];let z=0;for(const q of Q){if(L.length&&(L.length>=40||z+q.d.length>3e5))break;L.push(q);z+=q.d.length}
   const r=await lyricSB.rpc("versiones_sube",{p:L});if(r.error&&!/^(22|23)/.test(r.error.code||""))throw r.error;
   await histCaja.cambia(k,A=>A.filter(q=>!L.some(l=>mismo(l,q))));mas=Q.length>L.length}ralla=0}catch(e){ralla++;if(ralla<5)pide(3e4*ralla)}
 va=0;if(mas&&!ralla)pide(500)}
const cola=(k,L)=>histCaja.cambia(k,Q=>{for(const q of L)if(!Q.some(z=>mismo(z,q)))Q.push(q);return Q});
const parte=h=>h.startsWith("m:")?h:"l:"+h,item=(s,h,v)=>({c:s,p:parte(h),t:v.t,d:v.text,...(v.k?{k:true}:{})});
window.verElite=s=>elite()&&(!s||mia(s.id));
window.verSube=(sid,hid,v)=>{if(!elite()||!mia(sid)||!v.text||v.text.length>12e4)return;cola(kq(),[item(sid,hid,v)]).then(()=>pide(4e3))};
window.verBorra=sid=>{if(!elite()||!sid)return;histCaja.cambia(kq(),Q=>Q.filter(q=>q.c!==sid).concat({b:sid})).then(()=>pide(1e3))};
window.verLee=async(sid,hid,antes)=>{if(!elite()||!mia(sid))return null;
 let q=lyricSB.from("versiones").select("t,marca,nombre,dato").eq("cancion",sid).eq("parte",parte(hid));if(antes)q=q.lt("t",antes);
 const r=await q.order("t",{ascending:false}).limit(PAG);if(r.error)throw r.error;
 return{L:r.data.map(v=>({t:+v.t,text:v.dato,k:v.marca?1:0,n:v.nombre||"",nube:1})),mas:r.data.length===PAG}};
window.verSana=(sid,hid,local,nube)=>{if(!elite()||!mia(sid))return;const ya=new Set(nube.L.map(v=>v.t)),fin=nube.mas?Math.min(...ya):0,L=local.filter(v=>v.t>=fin&&!ya.has(v.t)&&v.text&&v.text.length<=12e4).map(v=>item(sid,hid,v));if(L.length)cola(kq(),L).then(()=>pide(1e3))};
window.verPie=k=>x(k||"p");
window.verMas=()=>`<button class="pill hvm" data-a="vrmas">${esc(x("m"))}</button>`;
window.verCampo=v=>`<input class="nt hvi" maxlength="40" value="${esc(v.n||"")}" placeholder="${esc(x("n"))}" aria-label="${esc(x("n"))}" autocomplete="off" enterkeyhint="done" dir="auto">`;
let nom=null;window.verNombrable=(sid,hid,v)=>{nom={sid,hid,v}};
document.addEventListener("change",async e=>{const i=e.target;if(!i.classList||!i.classList.contains("hvi")||!nom)return;const{sid,hid,v}=nom,n=i.value.trim().slice(0,40);if(n===(v.n||""))return;
 try{if(!v.nube){const r=await lyricSB.rpc("versiones_sube",{p:[item(sid,hid,v)]});if(r.error)throw r.error;v.nube=1}
  const r=await lyricSB.rpc("version_nombra",{p_cancion:sid,p_parte:parte(hid),p_t:v.t,p_nombre:n});if(r.error||!r.data)throw r.error||0;v.n=n;msgOk(x("no"))}catch(z){i.value=v.n||"";msgErr(x("ne"))}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("hvi")){e.preventDefault();e.target.blur()}});

let G=null,gt=0,ult={},visto=new Set();
const echa=()=>{clearTimeout(gt);const g=G;G=null;if(!g||ult[g.k]===g.J)return;ult[g.k]=g.J;histCaja.pon(g.s,"m:"+g.b,{t:Date.now(),text:g.J})};
window.mezGuarda=()=>{if(!elite()||!window.mesaFoto)return;const f=mesaFoto();if(!f||!mia(f.s))return;const k=f.s+"|"+f.b;if(G&&G.k!==k)echa();if(!G&&ult[k]===f.J)return;const n=Date.now();G={...f,k,t0:G?G.t0:n};clearTimeout(gt);gt=setTimeout(echa,Math.max(0,Math.min(2e4,G.t0+18e4-n)))};
window.mezAntes=J=>{if(!elite()||!window.mesaFoto)return;const f=mesaFoto();if(!f||!mia(f.s))return;const k=f.s+"|"+f.b;if(visto.has(k))return;visto.add(k);try{const a=JSON.parse(J);if(!a[2])a[2]=JSON.parse(f.J)[2];if(!(a[0].C||[]).length)return;const q=JSON.stringify(a);ult[k]=q;histCaja.pon(f.s,"m:"+f.b,{t:Date.now(),text:q})}catch(e){}};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){echa();clearTimeout(tm);setTimeout(sube,60)}else pide(3e3)});
addEventListener("online",()=>pide(2e3));
{const c0=window.tkCambia;if(c0)window.tkCambia=function(){const r=c0.apply(this,arguments);mezGuarda();return r}}

const canal=(a,l)=>{const q=(a.L||[])[l]||[],D=[1,0,0,l===3?1:0,0,0,0,.5,.5];return D.map((d,i)=>q[i]==null?d:+q[i])},red=v=>Math.round(v*200)/200;
const dif=(A,B)=>{const[a,ab,am]=A,[b,bb,bm]=B,o=[],bl=z=>JSON.stringify((z.C||[]).map(({i,...c})=>Object.keys(c).sort().map(k=>[k,typeof c[k]==="number"?red(c[k]):c[k]])).map(c=>JSON.stringify(c)).sort());
 const ls=[0,1,2,3].concat((a.P||[]).concat(b.P||[]).map(p=>p[0])),N=(i,j)=>ls.some(l=>{const p=canal(a,l).slice(i,j),q=canal(b,l).slice(i,j);return p.some((v,n)=>red(v)!==red(q[n]))});
 if(bl(a)!==bl(b))o.push("cC");if(JSON.stringify(a.P||[])!==JSON.stringify(b.P||[]))o.push("cP");if(N(0,3)||red(ab)!==red(bb))o.push("cV");
 if(N(3,9)||am&&bm&&Object.keys(am).some(k=>k!=="bal"&&red(+am[k]||0)!==red(+bm[k]||0)))o.push("cS");if(red(a.r||1)!==red(b.r||1))o.push("cR");return o};
let vs=[],de="",mas=false,mal=false,hv=null;
const lee=J=>{try{return JSON.parse(J)}catch(e){return null}},donde=()=>window.mesaFoto?mesaFoto():null;
const resumen=(v,ya)=>{const a=lee(v.text);if(!a||!a[0])return null;const C=a[0].C||[],T=new Set(((song()||{}).takes||[]).map(k=>k.id)),f=new Set(C.filter(c=>!T.has(c.t)).map(c=>c.t)).size,d=dif(a,ya);return{t:v.n||(C.length===1?x("b1"):x("bn",C.length)),d:d.length?x("c")+": "+d.map(k=>x(k)).join(", "):x("i"),q:d.length,f:f?f===1?x("f1"):x("fn",f):""}};
const lista=(m,f)=>{const ya=lee(f.J);let g="";const F=vs.map((v,i)=>{const r=resumen(v,ya);if(!r)return"";const d=histDia(v.t),h=d!==g?`<p class="dcap">${esc(g=d)}</p>`:"";return h+`<button class="hvr" data-a="mzhv" data-v="${i}"><time>${esc(histHora(v.t))}</time><span class="sm1"><b dir="auto"${v.n?' class="hvn1"':""}>${esc(r.t)}</b><small class="${r.q?"hvf":""}">${esc(r.f||r.d)}</small></span>${ic("next","flip")}</button>`}).join("");
 const q=m.querySelector(".hvl"),y=q?q.scrollTop:0;m.innerHTML=`<div class="sheet hvs">${histCab(`<button class="ib" data-a="mzhx" aria-label="${t("back")}">${ic("back","flip")}</button>`,x("h"))}<p class="mut">${esc(x("s"))}</p>${F?`<div class="hvl">${F}${mas?verMas():""}</div>`:`<p class="mut hvn">${esc(x("v"))}</p>`}<p class="mut hvp">${esc(x(mal?"o":"p"))}</p></div>`;const z=m.querySelector(".hvl");if(z)z.scrollTop=y};
const hoja=m=>{const f=donde();if(!f||!elite()){V.modal="takes";modal();return}const v=hv!=null?vs[hv]:null;
 if(v){const r=resumen(v,lee(f.J));verNombrable(f.s,"m:"+f.b,v);
  m.innerHTML=`<div class="sheet hvs">${histCab(`<button class="ib" data-a="mzhl" aria-label="${t("back")}">${ic("back","flip")}</button>`,esc(histDia(v.t)+", "+histHora(v.t)))}<div class="hvd"><b>${esc((lee(v.text)[0].C||[]).length===1?x("b1"):x("bn",(lee(v.text)[0].C||[]).length))}</b><p class="mut">${esc(r.d)}</p>${r.f?`<p class="mut">${esc(r.f)}</p>`:""}</div>${verCampo(v)}<div class="hvb"><button class="pri" data-a="mzhu"${r.q?"":" disabled"}>${ic("undo")}${esc(x("u"))}</button></div></div>`;return}
 lista(m,f)};
const abre=async()=>{const f=donde();if(!f)return;const k=f.s+"|"+f.b;echa();if(de!==k){vs=[];mas=mal=false;de=k}
 const sigue=()=>V.modal==="mzhist"&&hv==null&&de===k,L=await histCaja.todo(f.s,"m:"+f.b);if(!sigue())return;vs=junta(L,[]);modal();
 try{const n=await verLee(f.s,"m:"+f.b);if(!n)return;verSana(f.s,"m:"+f.b,L,n);if(!sigue())return;mas=n.mas;mal=false;vs=junta(L,n.L)}catch(e){mal=true;if(!sigue())return}modal()};
const junta=window.verJunta=(A,B)=>{const o=new Map();for(const v of B.concat(A))if(v&&v.text&&!o.has(v.t))o.set(v.t,v);const L=[...o.values()].sort((a,b)=>b.t-a.t);return L.filter((v,i)=>v.n||!i||L[i-1].text!==v.text)};
window.IDM=Object.assign(window.IDM||{},{mzhist:hoja});
window.mesaHist=()=>elite()&&song()&&mia(song().id)?`<button class="pill" data-a="mzhist">${ic("clock")}${esc(x("hb"))}</button>`:"";
Object.assign(A,{mzhist:()=>{if(!elite()||!donde())return;hv=null;V.modal="mzhist";modal();abre()},mzhx:()=>{V.modal="takes";modal()},mzhl:()=>{hv=null;modal()},mzhv:(i,v)=>{hv=+v;modal()},
 mzhu:()=>{const v=vs[hv];if(!v||!window.mesaPone)return;const f=donde();histCaja.pon(f.s,"m:"+f.b,{t:Date.now(),text:f.J,k:1});ult[f.s+"|"+f.b]=f.J;V.modal="takes";V.tkt="m";if(mesaPone(v.text))msgAct(x("ok"),x("de"),()=>A.mzund())},
 vrmas:async(i,v,b)=>{if(b)b.disabled=true;if(V.modal==="ver"){histMas();return}const f=donde();if(!f||!vs.length)return;try{const n=await verLee(f.s,"m:"+f.b,Math.min(...vs.filter(q=>q.nube).map(q=>q.t)));if(!n||V.modal!=="mzhist"||hv!=null)return;mas=n.mas;vs=junta(vs,n.L);modal()}catch(e){mal=true;modal()}}});
setTimeout(()=>pide(1),12e3);
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
var LS="lyricist-vibra",on=true;try{on=localStorage.getItem(LS)!=="0"}catch(e){}
var TACT=navigator.maxTouchPoints>0&&matchMedia("(pointer:coarse)").matches;
var AND=TACT&&!!navigator.vibrate,IOS=TACT&&!AND&&"switch" in HTMLInputElement.prototype;
var R={tecla:7,toque:10,firme:14,paso:5,ok:[10,55,18],mal:[26,70,26]};
window.hap=function(k){if(!on||!AND||document.hidden)return;try{navigator.vibrate(R[k]||R.toque)}catch(e){}};
window.tacto={hay:AND||IOS,on:function(){return on},set:function(v){on=!!v;try{localStorage.setItem(LS,on?"1":"0")}catch(e){}
  if(!on)document.querySelectorAll("l-h").forEach(function(x){x.remove()});else hap("toque")},teclas:function(){}};
var SEL='button,[role="button"],[role="switch"],[role="tab"],[role="option"],[role="menuitem"],[role="checkbox"],[data-a]',
    NO='label,a[href],summary,select,input,textarea,canvas,iframe,[contenteditable="true"],[role="slider"],[disabled],[aria-disabled="true"]';
function pieza(t){
  if(!t||!t.closest)return null;var b=t.closest(SEL);
  if(!b||t.closest(NO)||b.matches(".scr,.mo,.menu")||(b.type==="submit"&&b.form))return null;
  return b}
if(AND)document.addEventListener("click",function(e){
  if(e.isTrusted&&!e.target.closest("#lkb .keys")&&pieza(e.target))hap("toque")},true);
if(!IOS)return;
var TODO="position:absolute;top:0;left:0;width:100%;height:100%;margin:0;";
customElements.define("l-h",class extends HTMLElement{connectedCallback(){
  if(this.shadowRoot)return;var d=this.hasAttribute("k"),r=this.attachShadow({mode:"open"});
  r.innerHTML="<style>:host{position:absolute;top:0;left:0;right:0;bottom:0;display:block;z-index:9}label{"+TODO+"display:block}input{"+
    (d?TODO:"position:absolute;top:0;left:0;width:1px;height:1px;margin:0;pointer-events:none;")+"opacity:.01}</style>"+
    (d?'<input type="checkbox" switch>':'<label><input type="checkbox" switch></label>');
  if(!d)r.querySelector("input").addEventListener("click",function(e){e.stopPropagation()})}});
window.addEventListener("click",function(e){var p=e.composedPath()[0];
  if(p&&p.tagName==="INPUT"&&p.parentNode&&p.parentNode.tagName==="LABEL"&&p.getRootNode().host&&p.getRootNode().host.tagName==="L-H")e.stopImmediatePropagation()},true);
var cur=null,x0=0,y0=0,qt=0;
function quita(){clearTimeout(qt);if(cur){cur.remove();cur=null}}
document.addEventListener("touchstart",function(e){
  quita();if(!on||e.touches.length!==1)return;
  var t=e.target;if(t.nodeType!==1)t=t.parentElement;
  while(t&&!(t instanceof HTMLElement))t=t.parentElement;
  if(!t||t.closest("l-h")||t.closest("#lkb .keys"))return;var b=pieza(t);if(!b)return;
  var h=document.createElement("l-h");h.setAttribute("aria-hidden","true");
  h.style.cssText="position:absolute!important;display:block!important;z-index:9!important;margin:0!important;padding:0!important;border:0!important;flex:none!important;max-width:none!important;transform:none!important;right:auto;bottom:auto;width:1px;height:1px";
  t.insertBefore(h,t.childElementCount>1?t.lastElementChild:null);
  var q=b.getBoundingClientRect(),r=h.getBoundingClientRect();
  h.style.left=(q.left-r.left)+"px";h.style.top=(q.top-r.top)+"px";h.style.width=q.width+"px";h.style.height=q.height+"px";
  cur=h;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{capture:true,passive:true});
document.addEventListener("touchmove",function(e){if(!cur)return;var p=e.touches[0];
  if(e.touches.length>1||Math.abs(p.clientX-x0)>8||Math.abs(p.clientY-y0)>8)quita()},{capture:true,passive:true});
document.addEventListener("touchcancel",quita,{capture:true,passive:true});
document.addEventListener("touchend",function(){if(cur){clearTimeout(qt);qt=setTimeout(quita,600)}},{capture:true,passive:true});
tacto.teclas=function(box){if(!on||!box)return;box.querySelectorAll("[data-k]").forEach(function(b){
  if(b.lastElementChild&&b.lastElementChild.tagName==="L-H")return;
  var h=document.createElement("l-h");h.setAttribute("k","");h.setAttribute("aria-hidden","true");b.appendChild(h)})};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
var LSR="lyricist-teclado-rimas",LSM="lyricist-rimas-modo";
var rimaMode="c";try{rimaMode=localStorage.getItem(LSM)==="a"?"a":"c"}catch(e){}
var mode="letras",lang="es",may=false,mayLock=false,oct=4,dur="",alt="",target=null,dock=null;
var showRimas=true,showFmt=false;try{showRimas=localStorage.getItem(LSR)!=="0"}catch(e){}
var kbSet={lupa:true,smart:true,sys:false,open:false};
try{var _ks=JSON.parse(localStorage.getItem("lyricist-teclado-ajustes")||"{}");if(_ks.lupa===false)kbSet.lupa=false;if(_ks.smart===false)kbSet.smart=false;if(_ks.sys===true)kbSet.sys=true;if(/^(es|en|fr)$/.test(_ks.lang||""))lang=_ks.lang}catch(e){}
function saveKbSet(){try{localStorage.setItem("lyricist-teclado-ajustes",JSON.stringify({lupa:kbSet.lupa,smart:kbSet.smart,sys:kbSet.sys,lang:lang}))}catch(e){}}
var KT={
 title:["Teclado","Keyboard","键盘","لوحة المفاتيح","Papan ketik","Clavier","Tastiera"],
 sub:["A tu manera, sin salir del verso","Your way, without leaving the verse","随你所好，不离开歌词","على طريقتك، دون مغادرة البيت","Sesukamu, tanpa keluar dari bait","À ta façon, sans quitter le vers","A modo tuo, senza uscire dal verso"],
 which:["Con qué teclado escribes","Which keyboard you type with","使用哪个键盘","بأي لوحة مفاتيح تكتب","Papan ketik yang kamu pakai","Avec quel clavier tu écris","Con quale tastiera scrivi"],
 ours:["Lyricist","Lyricist","Lyricist","Lyricist","Lyricist","Lyricist"],
 oursD:["Rimas, estructura, voz y solfeo junto a las teclas","Rhymes, structure, voice and solfège by the keys","押韵、结构、录音和唱名就在按键旁","القوافي والبنية والصوت والصولفيج بجانب المفاتيح","Rima, struktur, suara, dan solfeggio di dekat tombol","Rimes, structure, voix et solfège près des touches","Rime, struttura, voce e solfeggio accanto ai tasti"],
 phone:["El de tu teléfono","Your phone’s","手机自带键盘","لوحة هاتفك","Milik ponselmu","Celui de ton téléphone","Quella del tuo telefono"],
 phoneD:["Con su autocorrector, su dictado y sus idiomas","With its autocorrect, dictation and languages","带自动更正、听写和多语言","مع التصحيح التلقائي والإملاء واللغات","Dengan koreksi otomatis, dikte, dan bahasanya","Avec sa correction, sa dictée et ses langues","Con il suo correttore, la sua dettatura e le sue lingue"],
 phoneN:["En el editor, Estructura, Rimas y Voz están en sus botones de arriba. El solfeo solo está en el teclado de Lyricist.","In the editor, Structure, Rhymes and Voice stay in the buttons at the top. Solfège is only on the Lyricist keyboard.","在编辑器中，结构、押韵和录音位于顶部按钮。唱名仅在 Lyricist 键盘中提供。","في المحرّر تبقى البنية والقوافي والصوت في الأزرار العلوية. الصولفيج متاح فقط في لوحة Lyricist.","Di editor, Struktur, Rima, dan Suara ada di tombol atas. Solfeggio hanya ada di papan ketik Lyricist.","Dans l’éditeur, Structure, Rimes et Voix restent dans les boutons du haut. Le solfège n’existe que sur le clavier Lyricist.","Nell’editor, Struttura, Rime e Voce sono nei loro pulsanti in alto. Il solfeggio è solo nella tastiera di Lyricist."],
 write:["Escritura","Typing","输入","الكتابة","Mengetik","Écriture","Scrittura"],
 lupa:["Lupa","Key preview","按键放大","تكبير المفتاح","Pratinjau tombol","Loupe","Lente"],
 lupaD:["La tecla crece sobre tu dedo al pulsar","The key grows above your finger","按下时按键在手指上方放大","يكبر المفتاح فوق إصبعك عند الضغط","Tombol membesar di atas jarimu","La touche grandit au-dessus du doigt","Il tasto cresce sopra il dito quando premi"],
 smart:["Pulsación inteligente","Smart touch","智能触键","لمس ذكي","Sentuhan pintar","Frappe intelligente","Pressione intelligente"],
 smartD:["Entre dos teclas, elige la letra más probable","Between two keys, picks the likelier letter","触到两键之间时，选择更可能的字母","بين مفتاحين يختار الحرف الأرجح","Di antara dua tombol, memilih huruf yang lebih mungkin","Entre deux touches, choisit la lettre la plus probable","Tra due tasti, sceglie la lettera più probabile"],
 verse:["Verso","Verse","歌词","البيت","Bait","Vers","Verso"],
 rimas:["Rimas","Rhymes","押韵","القوافي","Rima","Rimes","Rime"],
 rimasD:["Sugerencias sobre el teclado en el editor","Suggestions above the keyboard in the editor","在编辑器键盘上方显示建议","اقتراحات فوق لوحة المفاتيح في المحرّر","Saran di atas papan ketik di editor","Suggestions au-dessus du clavier dans l’éditeur","Suggerimenti sopra la tastiera nell’editor"],
 lang:["Idioma","Language","语言","اللغة","Bahasa","Langue","Lingua"],
 order:["Disposición","Layout","布局","التخطيط","Tata letak","Disposition","Disposizione"],
 orderD:["Orden de las letras","Order of the letters","字母顺序","ترتيب الحروف","Urutan huruf","Ordre des lettres","Ordine delle lettere"],
 hold:["Mantén pulsada una tecla para ver sus acentos, números y signos; desliza hasta el que quieras y suelta.","Hold a key to see its accents, numbers and symbols; slide to the one you want and let go.","长按按键可查看重音、数字和符号；滑到所需字符后松开。","اضغط مطولًا على مفتاح لرؤية التشكيلات والأرقام والرموز، ثم مرّر إلى ما تريد وارفع إصبعك.","Tahan tombol untuk melihat aksen, angka, dan simbol; geser ke yang kamu mau lalu lepas.","Maintiens une touche pour voir ses accents, chiffres et signes ; glisse vers celui que tu veux et relâche.","Tieni premuto un tasto per vederne accenti, numeri e segni; scorri fino a quello che vuoi e rilascia."],
 toPhone:["Usar el teclado del teléfono","Use the phone’s keyboard","使用手机键盘","استخدام لوحة مفاتيح الهاتف","Pakai papan ketik ponsel","Utiliser le clavier du téléphone","Usa la tastiera del telefono"],
 toPhoneD:["Para volver: Ajustes, Teclado","To switch back: Settings, Keyboard","恢复方法：设置 → 键盘","للعودة: الإعدادات، لوحة المفاتيح","Untuk kembali: Pengaturan, Papan ketik","Pour revenir : Réglages, Clavier","Per tornare: Impostazioni, Tastiera"],
 kEst:["Estructura","Structure","结构","البنية","Struktur","Structure","Struttura"],
 kVoz:["Voz","Voice","录音","الصوت","Suara","Voix","Voce"],
 kSol:["Solfeo","Solfège","唱名","الصولفيج","Solfegio","Solfège","Solfeggio"],
 kOcu:["ocultar","hide","收起","إخفاء","tutup","masquer","nascondi"],
 kOcuA:["Ocultar teclado","Hide keyboard","收起键盘","إخفاء لوحة المفاتيح","Sembunyikan papan ketik","Masquer le clavier","Nascondi tastiera"],
 kSet:["Ajustes del teclado","Keyboard settings","键盘设置","إعدادات لوحة المفاتيح","Pengaturan papan ketik","Réglages du clavier","Impostazioni della tastiera"],
 kVer:["verso","line","换行","سطر","baris","vers","verso"],
 kCom:["compás","bar","小节","مازورة","birama","mesure","battuta"],
 kRim:["rimas","rhymes","押韵","القوافي","rima","rimes","rime"],
 kMin:["Minimizar rimas","Minimise rhymes","收起押韵","تصغير القوافي","Kecilkan rima","Réduire les rimes","Riduci rime"],
 kMod:["Rimas consonantes o asonantes","Perfect or slant rhymes","全韵或近韵","قوافٍ تامة أو ناقصة","Rima sempurna atau tak sempurna","Rimes parfaites ou assonantes","Rime consonanti o assonanti"],
 kCon:["conso","full","全韵","تامة","penuh","riche","cons"],
 kAso:["aso","slant","近韵","ناقصة","dekat","asson.","ass"],
 kNue:["nueva","new","新词","جديدة","baru","nouveau","nuova"],
 kRep:["repetida","repeated","重复","مكررة","berulang","répété","ripetuta"],
 kRpq:["repite {q}","repeats {q}","与 {q} 重复","تكرر {q}","mengulang {q}","répète {q}","ripete {q}"],
 kNueA:["«{w}» es nueva en la hoja","“{w}” is new on this sheet","“{w}”在本页是新词","«{w}» جديدة في هذه الورقة","“{w}” baru di lembar ini","« {w} » est nouveau sur cette feuille","«{w}» è nuova nel foglio"],
 kRepA:["«{w}» ya está en la hoja","“{w}” is already on this sheet","“{w}”已在本页出现","«{w}» موجودة في هذه الورقة","“{w}” sudah ada di lembar ini","« {w} » est déjà sur cette feuille","«{w}» è già nel foglio"],
 kSil:["sílabas","syllables","个音节","مقاطع","suku kata","syllabes","sillabe"],
 kMay:["Mayúsculas","Shift","大写","أحرف كبيرة","Huruf besar","Majuscules","Maiuscole"],
 kBor:["Borrar","Delete","删除","حذف","Hapus","Effacer","Cancella"],
 kInt:["Intro","Enter","回车","إدخال","Enter","Entrée","Invio"],
 kOct:["Octava","Octave","八度","أوكتاف","Oktaf","Octave","Ottava"],
 kOcm:["Octava menos","Octave down","降八度","أوكتاف أدنى","Oktaf turun","Octave plus basse","Ottava giù"],
 kOcM:["Octava más","Octave up","升八度","أوكتاف أعلى","Oktaf naik","Octave plus haute","Ottava su"],
 close:["Cerrar","Close","关闭","إغلاق","Tutup","Fermer","Chiudi"]};
function kt(k){var i=0;try{i=S.lang|0}catch(e){}return KT[k][i]||KT[k][0]}
function ta(){return document.getElementById("ta")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var TEXT_TYPES={"":1,text:1,search:1,url:1,tel:1,email:1,password:1,number:1};
function isField(el){
  if(!el||!el.matches||el.disabled||el.readOnly)return false;
  if(el.id==="ta"||el.isContentEditable)return true;
  if(el.tagName==="TEXTAREA")return true;
  if(el.tagName==="INPUT")return !!TEXT_TYPES[(el.getAttribute("type")||"").toLowerCase()];
  return false;
}
function isEditor(el){return !!el&&el.id==="ta"}
function isMulti(el){return !!el&&(el.id==="ta"||el.tagName==="TEXTAREA"||el.isContentEditable)}
function noCaps(el){
  if(!el)return false;
  if(el._lkbNoCaps!==undefined)return el._lkbNoCaps;
  var ac=(el.getAttribute("autocapitalize")||"").toLowerCase();
  var t=(el.getAttribute("type")||"").toLowerCase();
  return ac==="none"||ac==="off"||t==="email"||t==="url"||t==="password"||
    /username|email|one-time-code/.test(el.getAttribute("autocomplete")||"");
}
function numericField(el){
  if(!el)return false;
  if(el._lkbNum!==undefined)return el._lkbNum;
  var t=(el.getAttribute("type")||"").toLowerCase();
  var im=(el.getAttribute("inputmode")||"").toLowerCase();
  return t==="number"||im==="numeric"||im==="decimal";
}
function fieldText(el){return el.id==="ta"||el.isContentEditable?el.textContent:(el.value||"")}
function selRange(el){
  try{
    if(typeof el.selectionStart==="number")return[el.selectionStart,el.selectionEnd||el.selectionStart];
  }catch(e){}
  var n=(el.value||"").length;return[n,n];
}
function setSel(el,pos){try{el.selectionStart=el.selectionEnd=pos}catch(e){}}
function beforeTail(el,n){
  if(!el)return"";
  if(el.id!=="ta"&&!el.isContentEditable)return (el.value||"").slice(Math.max(0,selRange(el)[0]-n),selRange(el)[0]);
  var s=getSelection();
  if(s&&s.rangeCount&&el.contains(s.getRangeAt(0).startContainer)){
    var node=s.getRangeAt(0).startContainer,off=s.getRangeAt(0).startOffset,out="";
    if(node.nodeType===3)out=node.textContent.slice(0,off);
    else out=[].slice.call(node.childNodes,0,off).map(function(x){return x.textContent}).join("");
    var cur=node;
    while(out.length<n&&cur&&cur!==el){
      var prev=cur.previousSibling;
      while(prev&&out.length<n){out=prev.textContent+out;prev=prev.previousSibling}
      cur=cur.parentNode;
    }
    return out.slice(-n);
  }
  return el.textContent.slice(-n);
}
function beforeCursor(el){
  if(el.id==="ta"||el.isContentEditable){
    var s=getSelection();
    if(s&&s.rangeCount&&el.contains(s.getRangeAt(0).startContainer)){
      var r=document.createRange();r.selectNodeContents(el);
      r.setEnd(s.getRangeAt(0).startContainer,s.getRangeAt(0).startOffset);
      return r.toString();
    }
    return el.textContent;
  }
  return (el.value||"").slice(0,selRange(el)[0]);
}
function scr(x){var p=x&&x.id==="ta"&&x.parentElement;return p&&p.classList.contains("tw")?p:x}
function insert(txt){
  var el=target||ta();if(!el)return;
  if(numericField(el)&&el.id!=="ta")txt=txt.replace(/[^0-9.,-]/g,"");
  if(!txt)return;
  if(el.maxLength&&el.maxLength>0&&el.tagName!=="DIV"){
    var sr=selRange(el);var room=el.maxLength-((el.value||"").length-(sr[1]-sr[0]));
    if(room<=0)return;
    txt=txt.slice(0,room);
  }
  var st0=el.id==="ta"?scr(el).scrollTop:null;
  if(el.id==="ta"||el.isContentEditable){
    if(document.activeElement!==el)el.focus({preventScroll:true});
    var ok=false;
    try{ok=txt==="\n"?document.execCommand("insertLineBreak"):document.execCommand("insertText",false,txt)}catch(e){}
    if(!ok&&el.setRangeText){var a=el.selectionStart||0;el.setRangeText(txt,a,el.selectionEnd||a,"end");
      try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e2){}}
  }else{
    var sr2=selRange(el),a2=sr2[0],b2=sr2[1];
    el.value=(el.value||"").slice(0,a2)+txt+(el.value||"").slice(b2);
    setSel(el,a2+txt.length);
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e3){}
  }
  if(st0!==null&&txt==="\n")scr(el).scrollTop=st0;
  afterType(txt);
  if(st0!==null&&txt==="\n")scr(el).scrollTop=st0;
}
function lastLen(s){
  try{var g=Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(s.slice(-40)));return g.length?g[g.length-1].segment.length:1}
  catch(e){return /[\uDC00-\uDFFF]$/.test(s)&&s.length>1?2:1}
}
function del(){
  var el=target||ta();if(!el)return;
  lastSpace=0;
  if(el.id==="ta"||el.isContentEditable){
    if(document.activeElement!==el)el.focus({preventScroll:true});
    var ok=false;try{ok=document.execCommand("delete")}catch(e){}
    if(!ok&&el.setRangeText){var a=el.selectionStart||0,b=el.selectionEnd||a;
      if(a===b&&a>0)a--;el.setRangeText("",a,b,"end");
      try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e2){}}
  }else{
    var sr3=selRange(el),a2=sr3[0],b2=sr3[1];
    if(a2===b2&&a2>0)a2-=lastLen((el.value||"").slice(0,a2));
    el.value=(el.value||"").slice(0,a2)+(el.value||"").slice(b2);
    setSel(el,a2);
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e3){}
  }
  queueSug();queueLights();
}
var lastSpace=0;
function smartCaps(){
  var el=target||ta();if(!el||mode!=="letras")return;
  if(noCaps(el)){if(may&&!mayLock){may=false;paintKeys()}return}
  var pre=beforeTail(el,24);
  var want=pre===""||/[.!?…]\s$/.test(pre)||/\n\s*$/.test(pre);
  if(want!==may&&!mayLock){may=want;paintKeys()}
}
function afterType(txt){
  var el0=target||ta();
  var elType=el0&&el0.getAttribute?(el0.getAttribute("type")||"").toLowerCase():"";
  if(txt===" "&&el0&&!noCaps(el0)&&!numericField(el0)&&elType!=="search"&&elType!=="tel"){
    var now=Date.now(),tail=beforeTail(el0,16);
    var m=tail.match(/([^\s.,;:!?…])([ \u00a0]{0,2})$/);
    if(m&&lastSpace&&lastSpace.el===el0&&now-lastSpace.t<800&&
       tail.replace(/[ \u00a0]+$/,"")===lastSpace.tail){
      var n=m[2].length;lastSpace=null;
      while(n--)del();
      insert(". ");return;
    }
    lastSpace=(m&&m[2].length<=1)?
      {t:now,el:el0,tail:tail.replace(/[ \u00a0]+$/,"")}:null;
  }else lastSpace=null;
  if(may&&!mayLock&&/[a-záéíóúñü]/i.test(txt)){may=false;paintKeys()}
  smartCaps();queueSug();queueLights();if(!keepCaret._r)keepCaret._r=requestAnimationFrame(function(){keepCaret._r=0;keepCaret()});
}
function keepCaret(){if(isEditor(target)&&window.caretKeep)caretKeep(null)}

function snapText(){
  var x=ta();if(!x)return null;
  var a=null,b=null;
  try{var sel=getSelection();
    if(sel&&sel.rangeCount&&x.contains(sel.getRangeAt(0).startContainer)){
      var r=document.createRange();r.selectNodeContents(x);
      r.setEnd(sel.getRangeAt(0).startContainer,sel.getRangeAt(0).startOffset);a=r.toString().length;
      var r2=document.createRange();r2.selectNodeContents(x);
      r2.setEnd(sel.getRangeAt(0).endContainer,sel.getRangeAt(0).endOffset);b=r2.toString().length;
    }}catch(e){}
  return{st:scr(x).scrollTop,a:a,b:b,wy:window.scrollY};
}
function restoreText(sn,keepCursor){
  if(!sn)return;var x=ta();if(!x)return;
  if(scr(x).scrollTop!==sn.st)scr(x).scrollTop=sn.st;
  if(window.scrollY!==sn.wy)window.scrollTo(0,sn.wy);
  if(keepCursor&&sn.a!==null&&document.activeElement===x){
    try{var sel=getSelection(),cur=null;
      if(sel&&sel.rangeCount&&x.contains(sel.getRangeAt(0).startContainer)){
        var r=document.createRange();r.selectNodeContents(x);
        r.setEnd(sel.getRangeAt(0).startContainer,sel.getRangeAt(0).startOffset);cur=r.toString().length;}
      if(cur!==sn.a){
        var walker=document.createTreeWalker(x,NodeFilter.SHOW_TEXT),node,left=sn.a,leftB=sn.b===null?sn.a:sn.b,sn2=null,en=null;
        while(node=walker.nextNode()){
          if(sn2===null&&left<=node.length)sn2=[node,left];
          if(leftB<=node.length){en=[node,leftB];break}
          left-=node.length;leftB-=node.length;
        }
        var rg=document.createRange();
        if(sn2&&en){rg.setStart(sn2[0],sn2[1]);rg.setEnd(en[0],en[1])}
        else{rg.selectNodeContents(x);rg.collapse(false)}
        sel.removeAllRanges();sel.addRange(rg);
        if(scr(x).scrollTop!==sn.st)scr(x).scrollTop=sn.st;
      }}catch(e){}
  }
}
function holdText(sn,keepCursor){
  restoreText(sn,keepCursor);
  requestAnimationFrame(function(){restoreText(sn,keepCursor)});
  setTimeout(function(){restoreText(sn,keepCursor)},90);
  setTimeout(function(){restoreText(sn,keepCursor)},340);
}
var RHYME_BTN='#lkb [data-k="tool"][data-v="texto"],#lkb .fmtwrap button,#p-rhyme button,[data-a="pn"][data-v="rhyme"],#lkb [data-k="tool"][data-v="rhyme"],#lkb [data-k="sug"],#lkb [data-k="hidrimas"],#lkb [data-k="showrimas"],#lkb [data-k="rimamode"]';
var rhymeSnap=null,rhymeInsert=false;
document.addEventListener("pointerdown",function(e){
  var b=e.target.closest&&e.target.closest(RHYME_BTN);if(!b)return;
  e.preventDefault();
  rhymeSnap=snapText();
  rhymeInsert=b.dataset.a==="rins"||b.dataset.k==="sug";
},true);
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(RHYME_BTN);if(!b)return;
  var sn=rhymeSnap||snapText(),ins=rhymeInsert||b.dataset.a==="rins"||b.dataset.k==="sug";
  rhymeSnap=null;
  setTimeout(function(){holdText(sn,!ins)},0);
},true);

var rhymeKeyCache={};
function rhymeSugs(){
  try{
    if(typeof rhFind!=="function")return[];
    var lines=(ta()?ta().textContent:"").split("\n"),sel="",selLine=-1;
    for(var li=lines.length-1;li>=0&&!sel;li--){
      if(typeof isTag==="function"&&isTag(lines[li]))continue;
      sel=(typeof lastW==="function")?lastW(lines[li]):"";
      if(sel.length<2)sel="";else selLine=li;
    }
    if(!sel)return[];
    var r={sel:sel};
    var lang=(typeof wlang==="function")?wlang():"es";
    var prevMode;try{prevMode=S.rmode;S.rmode="a"}catch(e2){}
    var f=rhFind(r.sel,lang);
    try{if(prevMode!==undefined)S.rmode=prevMode}catch(e2){}
    var sel=r.sel.toLowerCase();
    var written=[];
    lines.forEach(function(ln){
      if(typeof isTag==="function"&&isTag(ln))return;
      ln.toLowerCase().split(/[^\p{L}]+/u).forEach(function(w){if(w)written.push(w)});
    });
    var counts={};written.forEach(function(w){counts[w]=(counts[w]||0)+1});
    var prior=[];
    for(var pi=0;pi<selLine;pi++){
      if(typeof isTag==="function"&&isTag(lines[pi]))continue;
      var pw=(typeof lastW==="function")?lastW(lines[pi]):"";
      if(pw.length>=2)prior.push(pw.toLowerCase());
    }
    var sk=null;
    try{if(typeof rkey==="function")sk=rkey(sel,lang)}catch(e3){}
    var priorMatches=0,repWord="";
    prior.forEach(function(w){
      var hit=w===sel;
      if(!hit&&sk&&typeof rkey==="function"){
        var k=rhymeKeyCache[w];
        if(k===undefined){try{k=rkey(w,lang)}catch(e4){k=null}rhymeKeyCache[w]=k}
        hit=!!k&&((sk.c&&k.c===sk.c)||(sk.a&&k.a===sk.a));
      }
      if(hit){priorMatches++;if(w===sel||repWord!==sel)repWord=w}
    });
    var repeated=priorMatches>0,repCount=priorMatches+1;
    var out=[],kind=rimaMode==="c"?"consonante":"asonante";
    if(f)(rimaMode==="c"?(f.c||[]):(f.a||[])).forEach(function(w){
      if(out.length<40&&w.toLowerCase()!==sel&&!counts[w.toLowerCase()]&&!out.some(function(o){return o.w===w}))
        out.push({w:w,kind:kind});
    });
    out.word=r.sel;out.repeated=repeated;out.repCount=repCount;out.repWord=repWord;
    return out;
  }catch(e){return[]}
}
window.kbRimas=function(){try{paintSug()}catch(e){}};
function paintSug(){
  if(!dock||dock.hidden)return;
  var sn=snapText();
  var box=dock.querySelector(".sugwrap");if(!box)return;
  var inEditor=target&&target.id==="ta";
  box.style.display=inEditor?"":"none";
  if(mode!=="letras"||!inEditor){box.innerHTML="";fitDock();restoreText(sn,false);return}
  if(!showRimas){box.innerHTML='<button class="asa" data-k="showrimas">'+kt("kRim")+'</button>';fitDock();restoreText(sn,false);return}
  var s=rhymeSugs();
  var cells=s.map(function(o,i){
    var syl="";try{if(typeof sylLine==="function")syl=sylLine(o.w,"es")}catch(e){}
    return '<button data-k="sug" data-v="'+esc(o.w)+'" class="rpill'+(i===0?" hot":"")+'" aria-label="'+esc(o.w)+(syl?", "+syl+" "+kt("kSil"):"")+'"><b>'+esc(o.w)+(syl?'<sup>'+esc(syl)+'</sup>':"")+'</b></button>';
  }).join("");
  var gw=s.word||"",gr=(s.repeated&&s.repWord&&s.repWord!==gw.toLowerCase())?s.repWord:"";
  var gstate=s.repeated?(gr?kt("kRpq").replace("{q}",()=>gr):kt("kRep")):kt("kNue");
  var gtitle=gw?kt(s.repeated?"kRepA":"kNueA").replace("{w}",()=>gw)+(s.repeated?(gr?" ("+gr+")":"")+" ×"+s.repCount:""):"";
  var guide='<span class="rguide '+(s.repeated?"red":"green")+'" title="'+esc(gtitle)+'" aria-label="'+esc(gtitle)+'"><i></i><span class="rword"><b>'+esc(gw)+'</b><small>'+esc(gstate)+'</small></span>'+(s.repeated&&s.repCount>1?'<sup>×'+s.repCount+'</sup>':"")+'</span>'+
    '<button data-k="rimamode" class="rmodekb" role="switch" aria-checked="'+(rimaMode==="a")+'" aria-label="'+kt("kMod")+'"><span class="rico" aria-hidden="true">⇄</span><span class="rseg"><span class="'+(rimaMode==="c"?"on":"")+'">'+kt("kCon")+'</span><span class="'+(rimaMode==="a"?"on":"")+'">'+kt("kAso")+'</span></span></button>';
  box.innerHTML='<div class="sugrow"><div class="sug">'+guide+(cells||'<span class="rempty" aria-hidden="true">—</span>')+
    '</div><button data-k="hidrimas" class="rhide" aria-label="'+kt("kMin")+'"><b>⌄</b></button></div>';
  fitDock();restoreText(sn,false);
}
var sugT=0;
function queueSug(){clearTimeout(sugT);sugT=setTimeout(paintSug,420)}

var probCache={},dictNorm={};
function normW(w){return w.toLowerCase().replace(/[áàäâ]/g,"a").replace(/[éèëê]/g,"e").replace(/[íìïî]/g,"i").replace(/[óòöô]/g,"o").replace(/[úùüû]/g,"u").replace(/ç/g,"c")}
function nextProbs(){
  var el=target||ta();if(!el)return null;
  var pre=beforeTail(el,160);
  var toks=normW(pre).match(/[a-zñ']+/g)||[];
  var endsWord=/[a-zñ']$/i.test(pre);
  var prefix=endsWord?(toks[toks.length-1]||""):"";
  var prev=endsWord?(toks[toks.length-2]||""):(toks[toks.length-1]||"");
  var key=lang+"|"+prev+"|"+prefix;
  if(probCache[key])return probCache[key];
  var probs={},total=0;
  function add(ch,w){if(ch&&/[a-zñ']/.test(ch)){probs[ch]=(probs[ch]||0)+w;total+=w}}
  var dict=dictNorm[lang];
  if(!dict){
    dict=[];
    try{if(typeof RWL!=="undefined"&&RWL[lang])dict=RWL[lang].map(normW)}catch(e){}
    dictNorm[lang]=dict;
  }
  for(var i=0;i<dict.length;i++){
    var w=dict[i],wt=1/Math.pow(i+24,.72);
    if(prefix){
      if(w.length>prefix.length&&w.indexOf(prefix)===0)add(w[prefix.length],wt);
    }else add(w[0],wt*.35);
  }
  var own=normW(fieldText(el).slice(-6000)).match(/[a-zñ']+/g)||[];
  for(var j=0;j<own.length;j++){
    var ow=own[j];
    if(prefix){
      if(ow.length>prefix.length&&ow.indexOf(prefix)===0)add(ow[prefix.length],.9);
    }else{
      add(ow[0],.12);
      if(prev&&j>0&&own[j-1]===prev)add(ow[0],2.4);
    }
  }
  if(!total){
    var last=prefix.slice(-1),vowel="aeiou".indexOf(last)>=0;
    "abcdefghijklmnopqrstuvwxyzñ".split("").forEach(function(c){
      add(c,("aeiou".indexOf(c)>=0)!==vowel?1:.18);
    });
    if(last==="q"){add("u",9)} if(last==="g"){add("u",2)}
  }
  Object.keys(probs).forEach(function(c){probs[c]/=total});
  if(Object.keys(probCache).length>240)probCache={};
  probCache[key]=probs;
  return probs;
}
function keyAt(e){
  var t=e.target;if(!t.closest||t.closest(".accpop,.fmtwrap,.sugwrap"))return t.closest?t.closest("[data-k]"):null;
  var b0=t.closest("[data-k]"),box=dock.querySelector(".keys");if(!box)return b0;
  var rows=[].slice.call(box.querySelectorAll(".krow")).filter(function(r){return r.offsetHeight});
  if(!rows.length)return b0;
  var tools=t.closest(".tools");
  if(!tools&&!t.closest(".keys")&&t!==dock)return b0;
  var h=rows[0].getBoundingClientRect().height,y=e.clientY+Math.min(9,h*.18),best=null,bd=1e9;
  (tools||t===dock?[dock.querySelector(".tools")].concat(rows):rows).forEach(function(r){
    if(!r||!r.offsetHeight)return;var q=r.getBoundingClientRect(),d=y<q.top?q.top-y:y>q.bottom?y-q.bottom:0;
    if(d<bd){bd=d;best=r}});
  if(!best||bd>14)return b0;
  if(best.classList.contains("tools")&&b0)return b0;
  var key=null,kd=1e9;
  [].forEach.call(best.querySelectorAll("[data-k]"),function(c){
    var q=c.getBoundingClientRect();if(!q.width)return;
    var d=e.clientX<q.left?q.left-e.clientX:e.clientX>q.right?e.clientX-q.right:0;if(d<kd){kd=d;key=c}});
  return key||b0;
}
function resolveKey(e,b){
  if(!kbSet.smart||mode!=="letras"||!b||b.dataset.k!=="ch")return b;
  var el=target||ta();
  if(!el||noCaps(el)||numericField(el))return b;
  var r=b.getBoundingClientRect();
  var dx=e.clientX-(r.left+r.width/2);
  if(Math.abs(dx)<r.width*.32)return b;
  var row=b.closest(".krow");if(!row)return b;
  var probs=nextProbs();if(!probs)return b;
  var p0=probs[normW(b.dataset.v)]||0,best=b,bestScore=1e9;
  [].forEach.call(row.querySelectorAll('[data-k="ch"]'),function(k){
    var kr=k.getBoundingClientRect();
    if(Math.abs(kr.top-r.top)>2)return;
    var cx=kr.left+kr.width/2;
    var dist=Math.abs(e.clientX-cx);
    if(dist>kr.width*1.15)return;
    var p=probs[normW(k.dataset.v)]||0;
    var odds=Math.max(-2.2,Math.min(2.2,Math.log((p+.004)/(p0+.004))));
    var score=dist-kr.width*.17*odds;
    if(score<bestScore){bestScore=score;best=k}
  });
  return best;
}
var loupeEl=null,loupeAt=0,loupeHideT=0,loupeGen=0;
function showLoupe(b){
  clearTimeout(loupeHideT);loupeGen++;
  if(!kbSet.lupa||!b||!dock){hideLoupe();return}
  var label=b.dataset.k==="space"?"␣":b.dataset.k==="del"?"⌫":b.dataset.k==="may"?(mayLock?"⇪":"⇧"):
    b.dataset.k==="ch"?(may||mayLock?b.dataset.v.toUpperCase():b.dataset.v):
    b.dataset.k==="note"?b.dataset.v+alt+oct:
    b.dataset.k==="dur"?b.dataset.v:
    b.dataset.k==="alt"?b.dataset.v:
    b.dataset.k==="oct"?(b.dataset.v==="-1"?"−":"+"):
    b.dataset.k==="octshow"?String(oct):
    b.dataset.k==="bar"?"|":(b.textContent||"").trim();
  if(!label)return;
  if(!loupeEl){loupeEl=document.createElement("div");loupeEl.className="kbloupe";
    loupeEl.setAttribute("aria-hidden","true")}
  if(loupeEl.parentNode!==document.body)document.body.appendChild(loupeEl);
  loupeEl.textContent=label;
  var br=b.getBoundingClientRect();
  var w=loupeEl.offsetWidth,h=loupeEl.offsetHeight;
  loupeEl.style.left=Math.max(6,Math.min(br.left+br.width/2-w/2,window.innerWidth-w-6))+"px";
  loupeEl.style.top=Math.max(6,br.top-h-8)+"px";
  loupeEl.classList.add("on");loupeAt=Date.now();
}
function hideLoupe(){
  if(!loupeEl)return;
  var gen=loupeGen,left=260-(Date.now()-loupeAt);
  clearTimeout(loupeHideT);
  if(left>0&&loupeEl.classList.contains("on")){
    loupeHideT=setTimeout(function(){
      if(loupeEl&&gen===loupeGen)loupeEl.classList.remove("on");
    },left);
  }else loupeEl.classList.remove("on");
}

var LAYOUTS={
 es:[["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l","ñ"],["MAY","z","x","c","v","b","n","m","⌫"]],
 en:[["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l","'"],["MAY","z","x","c","v","b","n","m","⌫"]],
 fr:[["a","z","e","r","t","y","u","i","o","p"],["q","s","d","f","g","h","j","k","l","m"],["MAY","w","x","c","v","b","n","'","⌫"]]};
var EMOJI=["😀","😂","🥰","😍","😎","🤔","😢","😭","😡","🥳","❤️","🔥","✨","⭐","🎵","🎶","🎤","🎸","🎹","🥁","👍","👏","🙏","💪","👀","💯","🌙","☀️","🌊","🦁","👑","💎"];
var ROWS={
 letras:null,
 nums:[["1","2","3","4","5","6","7","8","9","0"],
       ["-","/",":",";","(",")","€","&","@","\""],
       ["#+=",".",",","?","!","'","⌫"],
       ["ABC",",","ESPACIO",".","verso"]],
 syms:[["[","]","{","}","#","%","^","*","+","="],
       ["_","\\","|","~","<",">","$","£","¥","•"],
       ["123",".",",","?","!","'","⌫"],
       ["ABC",",","ESPACIO",".","verso"]]};
var ACC={a:"áàäâãª",e:"éèêëē€",i:"íìïîī",o:"óòöôõº",u:"úüùûū",n:"ñń",c:"çćč",s:"ßśš",y:"ýÿ",z:"žźż",l:"ł",g:"ğ",r:"ř",t:"ť",d:"ď"};
var ACCFR={a:"àâæáä",e:"éèêëē€",i:"îïíì",o:"ôœóòö",u:"ùûüú",c:"çćč",y:"ÿý"};
var POSV=[["1","2","3","4","5","6","7","8","9","0"],["@","#","$","_","&","-","+","(",")","/"],["*",'"',"'",":",";","!¡","?¿"]];
var SYMV={"0":"°º⁰","1":"½⅓¼¹ª","2":"²⅔","3":"³¾","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹",
 "-":"–—•·","/":"\\÷|",":":";…",";":":…","(":"[{<«",")":"]}>»","€":"$£¥¢","&":"§+","@":"©®™",'"':"“”«»„",
 ",":";·","?":"¿‽","!":"¡","'":"’‘`´","[":"({","]":")}","{":"[(","}":"])","#":"♯♭♮№","%":"‰","^":"↑↓←→","*":"×★†","+":"±","=":"≠≈∞",
 "_":"—–","\\":"/","|":"¦","~":"≈","<":"«≤‹",">":"»≥›","$":"€£¥¢","£":"€$¥","¥":"€$£","•":"·°★"};
var TONES=["\uD83C\uDFFB","\uD83C\uDFFC","\uD83C\uDFFD","\uD83C\uDFFE","\uD83C\uDFFF"];
function accOf(b){
  var v=b.dataset.v,out=[],el=target||ta(),t=el&&el.getAttribute?(el.getAttribute("type")||"").toLowerCase():"";
  if(mode==="emoji"&&/^(👍|👏|🙏|💪)$/.test(v))return TONES.map(function(x){return v+x});
  if(b.classList.contains("acc")&&v==="@")return[".","_","-",".com",".es"];
  if(v===".")out=Array.from(mode==="letras"||mode==="emoji"?",?!¿¡:…":"…·•");
  else if(mode==="letras"){
    out=Array.from((lang==="fr"&&ACCFR[v])||ACC[v]||"");
    if(v==="'")out=["’","‘"];
    LAYOUTS[lang].forEach(function(r,i){var p=r.indexOf(v)-(i===2?1:0);if(r.indexOf(v)>=0&&POSV[i][p])out=out.concat(Array.from(POSV[i][p]))});
  }else out=Array.from(SYMV[v]||"");
  if(el&&el.id!=="ta"&&numericField(el))out=out.filter(function(c){return /[0-9.,-]/.test(c)});
  return out.filter(function(c,i){return out.indexOf(c)===i&&c!==v});
}
function upAcc(c){return c==="ß"?"ẞ":c.length===1&&c.toUpperCase().length===1?c.toUpperCase():c}
var NOTES=[["Do","C"],["Re","D"],["Mi","E"],["Fa","F"],["Sol","G"],["La","A"],["Si","B"]];
var DUR_ICO={
  redonda:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="14" rx="7" ry="4.6" transform="rotate(-18 12 14)" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  blanca:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  negra:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="currentColor"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  corchea:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8" cy="17" rx="6" ry="4" transform="rotate(-18 8 17)" fill="currentColor"/><path d="M13.6 15.4V4c3.4.6 5.4 2.4 5.6 5.6-1.6-1.8-3.4-2.7-5.6-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  silencio:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4c-4 2.6-6.4 5.4-6.4 8.2 0 2 1.5 3.2 3.4 3.2 2.4 0 4-1.8 4-4 0-1.6-.9-2.8-2.2-3.4L17 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
function keysHtml(){
  if(mode==="solfeo"){
    return '<div class="krow">'+["redonda","blanca","negra","corchea","silencio"].map(function(v){
             return '<button data-k="dur" data-v="'+v+'" class="dur'+(dur===v?" on":"")+'">'+DUR_ICO[v]+'<small>'+v+'</small></button>'}).join("")+'</div>'+
           '<div class="krow">'+NOTES.map(function(n){return '<button data-k="note" data-v="'+n[0]+'" class="note"><b>'+n[0]+'</b><small>'+n[1]+'</small></button>'}).join("")+'</div>'+
           '<div class="krow solrow"><button data-k="alt" data-v="♯" class="'+(alt==="♯"?"on":"")+'">♯</button>'+
           '<button data-k="alt" data-v="♭" class="'+(alt==="♭"?"on":"")+'">♭</button>'+
           '<button data-k="alt" data-v="♮" class="'+(alt==="♮"?"on":"")+'">♮</button>'+
           '<button data-k="oct" data-v="-1" aria-label="'+kt("kOcm")+'">−</button><button data-k="octshow" class="on" aria-label="'+kt("kOct")+'">'+oct+'</button><button data-k="oct" data-v="1" aria-label="'+kt("kOcM")+'">+</button>'+
           '<button data-k="bar" class="bar">'+kt("kCom")+'</button><button data-k="del" aria-label="'+kt("kBor")+'">⌫</button><button data-k="verso" class="verso">'+kt("kVer")+'</button></div>';
  }
  var rows=mode==="letras"?LAYOUTS[lang].concat([["123","☺","ESPACIO",".","verso"]]):mode==="emoji"?[EMOJI.slice(0,8),EMOJI.slice(8,16),EMOJI.slice(16,24),EMOJI.slice(24,32).concat(["⌫"]),["ABC",",","ESPACIO",".","verso"]]:ROWS[mode];
  return rows.map(function(row){
    return '<div class="krow">'+row.map(function(k){
      if(k==="MAY")return '<button data-k="may" class="wide'+(may||mayLock?" on":"")+'" aria-label="'+kt("kMay")+'">'+(mayLock?"⇪":"⇧")+'</button>';
      if(k==="⌫")return '<button data-k="del" class="wide" aria-label="'+kt("kBor")+'">⌫</button>';
      if(k==="☺")return '<button data-k="layer" data-v="emoji" class="wide" aria-label="Emoji">☺</button>';
      if(k==="123"||k==="ABC"||k==="#+=")return '<button data-k="layer" data-v="'+k+'" class="wide">'+k+'</button>';
      if(k==="ESPACIO")return '<button data-k="space" class="space"><span class="wm2">Lyricist</span></button>';
      if(k==="verso")return isMulti(target)?'<button data-k="verso" class="verso">'+kt("kVer")+'</button>'
                                            :'<button data-k="enter" class="verso" aria-label="'+kt("kInt")+'">↵</button>';
      if(k==="."&&target&&/^(email|url)$/.test((target.getAttribute("type")||"").toLowerCase()))
        return '<button data-k="ch" data-v="@" class="acc">@</button>';
      var ch=may||mayLock?k.toUpperCase():k;
      return '<button data-k="ch" data-v="'+esc(k)+'"'+(k==="ñ"?' class="acc"':"")+'>'+esc(ch)+'</button>';
    }).join("")+'</div>';
  }).join("");
}
var KBICO='<svg class="i kbico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
function toolsHtml(){
  var t=isEditor(target)?[["tags",kt("kEst")],["voz",kt("kVoz")],["solfeo",kt("kSol")],["lang",lang.toUpperCase()],["kbset",KBICO],["hide","⌄ "+kt("kOcu")]]
                        :[["lang",lang.toUpperCase()],["kbset",KBICO],["hide","⌄ "+kt("kOcu")]];
  return '<div class="tools">'+t.map(function(x){
    var hot=(x[0]==="solfeo"&&mode==="solfeo")||(x[0]==="texto"&&showFmt)||(x[0]==="kbset"&&kbSet.open);
    return '<button data-k="tool" data-v="'+x[0]+'" class="'+(hot?"on":"")+(x[0]==="hide"?" hidekb":"")+'"'+(x[0]==="hide"?' aria-label="'+kt("kOcuA")+'"':x[0]==="kbset"?' aria-label="'+kt("kSet")+'" aria-expanded="'+kbSet.open+'"':"")+(x[0]==="texto"?' aria-pressed="'+showFmt+'"':"")+'>'+x[1]+'</button>';
  }).join("")+'</div>';
}
function paintFmt(){
  showFmt=false;
  if(dock){var wrap=dock.querySelector(".fmtwrap");if(wrap)wrap.hidden=true}
  fitDock();
}
var PHICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6.4" y="2.8" width="11.2" height="18.4" rx="2.8"/><path d="M9.4 14h.01M12 14h.01M14.6 14h.01M10 17.4h4"/></svg>';
function setSys(v){
  v=!!v;if(kbSet.sys===v)return;
  kbSet.sys=v;kbSet.open=false;kbScroll0=null;kbScrollEl=null;saveKbSet();
  document.documentElement.classList.toggle("kbsys",v);
  var a=document.activeElement;if(isField(a))a.blur();
  if(v&&dock&&!dock.hidden)hideDockSuave();
  document.querySelectorAll("input,textarea,[contenteditable]").forEach(function(el){if(el._lkb)dress(el)});
}
document.documentElement.classList.toggle("kbsys",kbSet.sys);
function setPanel(){
  function kb(c){var h="";[10,9,7].forEach(function(n,i){h+="<span>"+Array(n+1).join("<i></i>")+"</span>"});return '<span class="kbpv '+c+'" aria-hidden="true">'+h+'<span><i class="sp"></i></span></span>'}
  function op(v,l,d,c){var on=kbSet.sys===(v==="1");return '<button class="kbop'+(on?" on":"")+'" role="radio" aria-checked="'+on+'" data-a="kbsel" data-v="'+v+'">'+kb(c)+'<b>'+kt(l)+'</b><small>'+kt(d)+'</small></button>'}
  function row(k,l,d,on){return '<div class="kbln"><span><b>'+kt(l)+'</b><small>'+kt(d)+'</small></span><button class="exsw'+(on?" on":"")+'" role="switch" aria-checked="'+on+'" aria-label="'+kt(l)+'" data-a="kbopt" data-v="'+k+'"><i></i></button></div>'}
  var h='<div class="card"><b id="kbwh">'+kt("which")+'</b><div class="kbops" role="radiogroup" aria-labelledby="kbwh">'+op("0","ours","oursD","ly")+op("1","phone","phoneD","ph")+'</div>'+(kbSet.sys?'<p class="mut kbnt">'+kt("phoneN")+'</p>':"")+'</div>';
  if(kbSet.sys)return h;
  return h+'<div class="card"><b>'+kt("write")+'</b>'+row("lupa","lupa","lupaD",kbSet.lupa)+row("smart","smart","smartD",kbSet.smart)+row("rimas","rimas","rimasD",showRimas)+'<p class="mut kbnt">'+kt("hold")+'</p></div>'+
    '<div class="card"><b>'+kt("order")+'</b><small class="mut kbod">'+kt("orderD")+'</small><div class="row">'+[["es","Español"],["en","English"],["fr","Français"]].map(function(x){return '<button class="pill'+(lang===x[0]?" on":"")+'" data-a="kbord" data-v="'+x[0]+'" aria-pressed="'+(lang===x[0])+'">'+x[1]+'</button>'}).join("")+'</div></div>';
}
function setOpt(k){
  if(k==="rimas"){showRimas=!showRimas;try{localStorage.setItem(LSR,showRimas?"1":"0")}catch(e){}return showRimas}
  kbSet[k]=!kbSet[k];saveKbSet();return kbSet[k];
}
function setLang(v){lang=v;saveKbSet();if(mode==="solfeo")mode="letras";probCache={}}
window.lyricKb={panel:setPanel,name:function(){return kt(kbSet.sys?"phone":"ours")},sys:function(){return kbSet.sys},set:setSys,hide:function(){if(dock&&!dock.hidden)hideDockSuave()}};
try{
  Object.assign(A,{kbsel:function(id,v){setSys(v==="1");render()},
    kbopt:function(id,v,b){var on=setOpt(v);if(b){b.classList.toggle("on",on);b.setAttribute("aria-checked",on)}},
    kbord:function(id,v){setLang(v);render()}});
  if(V.name==="settings")render();
}catch(e){}
function kbSetHtml(){
  if(!kbSet.open)return '<div class="kbset" hidden></div>';
  var ico={
    lupa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5.2" y="3.4" width="13.6" height="13.6" rx="4.6"/><path d="M9.4 20.2h5.2M12 17v3.2"/></svg>',
    smart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.5 15.5c3.2-6.8 12.8-6.8 15 0"/><circle cx="12" cy="16.8" r="1.7"/><path d="M12 5.2v2.1M5.8 8l1.5 1.5M18.2 8l-1.5 1.5"/></svg>',
    rimas:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4.5"/><circle cx="16" cy="12" r="4.5"/></svg>',
    lang:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M3.8 12h16.4M12 3.8c2.4 2.3 3.6 5 3.6 8.2s-1.2 5.9-3.6 8.2c-2.4-2.3-3.6-5-3.6-8.2s1.2-5.9 3.6-8.2z"/></svg>'};
  function sw(k,label,desc,on){
    return '<button class="kbrow'+(on?" on":"")+'" data-k="kbsw" data-v="'+k+'" role="switch" aria-checked="'+on+'" aria-label="'+label+'">'+
      '<span class="kbtile" aria-hidden="true">'+ico[k]+'<i class="kbled"></i></span>'+
      '<span class="kbtx"><b>'+label+'</b><small>'+desc+'</small></span>'+
      '<i class="kbsw'+(on?" on":"")+'" aria-hidden="true"><i></i></i></button>';
  }
  var langs=[["es","ES"],["en","EN"],["fr","FR"]].map(function(x){
    return '<button data-k="kblang" data-v="'+x[0]+'" class="'+(lang===x[0]?"on":"")+'" aria-pressed="'+(lang===x[0])+'">'+x[1]+'<i class="kbled"></i></button>';
  }).join("");
  return '<section class="kbset" role="group" aria-label="'+kt("title")+'">'+
    '<header class="kbhead"><span class="kbtile main" aria-hidden="true">'+KBICO+'</span>'+
    '<span class="kbtx"><b>'+kt("title")+'</b><small>'+kt("sub")+'</small></span>'+
    '<button class="kbclose" data-k="kbclose" aria-label="'+kt("close")+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>'+
    '<div class="kbgroup"><span class="kblab">'+kt("write")+'</span>'+
    sw("lupa",kt("lupa"),kt("lupaD"),kbSet.lupa)+
    sw("smart",kt("smart"),kt("smartD"),kbSet.smart)+'</div>'+
    '<div class="kbgroup"><span class="kblab">'+kt("verse")+'</span>'+
    sw("rimas",kt("rimas"),kt("rimasD"),showRimas)+'</div>'+
    '<div class="kbgroup"><span class="kblab">'+kt("which")+'</span>'+
    '<button class="kbrow" data-k="kbphone"><span class="kbtile" aria-hidden="true">'+PHICO+'</span><span class="kbtx"><b>'+kt("toPhone")+'</b><small>'+kt("toPhoneD")+'</small></span></button></div>'+
    '<div class="kbgroup"><span class="kblab">'+kt("lang")+'</span>'+
    '<div class="kbrow langrow"><span class="kbtile" aria-hidden="true">'+ico.lang+'</span>'+
    '<span class="kbtx"><b>'+kt("order")+'</b><small>'+kt("orderD")+'</small></span>'+
    '<span class="kbseg" role="group" aria-label="'+kt("order")+'">'+langs+'</span></div></div></section>';
}
function fitDock(){if(!dock)return;var k=dock.querySelector(".keys");if(k)dock.style.setProperty("--kr",k.children.length);if(!dock.hidden)document.documentElement.style.setProperty("--lkbh",dock.offsetHeight+"px");if(window.shKb)shKb();if(window.cola)cola()}
function letra(b,x){var n=b.firstChild;if(n&&n.nodeType===3)n.nodeValue=x;else b.insertBefore(document.createTextNode(x),n)}
function vibraTeclas(){if(window.tacto&&dock)tacto.teclas(dock.querySelector(".keys"))}
function paintKeys(){
  if(!dock)return;
  if(mode==="letras"){
    var done=false;
    dock.querySelectorAll('.keys [data-k="ch"]').forEach(function(b){
      var v=b.dataset.v;if(v&&v.length===1&&/[a-zñç]/i.test(v)){letra(b,may||mayLock?v.toUpperCase():v);done=true}
    });
    var mb=dock.querySelector('.keys [data-k="may"]');
    if(mb){letra(mb,mayLock?"⇪":"⇧");mb.classList.toggle("on",may||mayLock)}
    if(done)return;
  }
  if(mode==="solfeo"&&dock.querySelector('.keys [data-k="note"]')){
    dock.querySelectorAll('.keys [data-k="dur"]').forEach(function(b){b.classList.toggle("on",dur===b.dataset.v)});
    dock.querySelectorAll('.keys [data-k="alt"]').forEach(function(b){b.classList.toggle("on",alt===b.dataset.v)});
    var ob=dock.querySelector('.keys [data-k="octshow"]');if(ob)letra(ob,String(oct));
    return;
  }
  var box=dock.querySelector(".keys");if(box)box.innerHTML=keysHtml();vibraTeclas();
  var tools=dock.querySelector(".tools");
  if(tools)tools.outerHTML=toolsHtml();
}
function paint(){
  if(!dock)return;
  dock.classList.toggle("ajs",kbSet.open);
  dock.innerHTML='<div class="sugwrap"></div>'+toolsHtml()+kbSetHtml()+'<div class="fmtwrap" hidden></div><div class="keys">'+keysHtml()+'</div>';
  paintSug();paintFmt();fitDock();vibraTeclas();
}
var kbOpenT=0,kbScroll0=null,kbScrollEl=null;
function kbHoldScroll(el,st){
  if(!el||st===null||st===undefined)return;
  if(el.scrollTop!==st)el.scrollTop=st;
  requestAnimationFrame(function(){if(document.contains(el)&&el.scrollTop!==st)el.scrollTop=st});
}
function showDock(v){
  if(kbSet.sys)v=false;
  if(!dock){if(!v)return;build()}
  var wasHidden=dock.hidden,x=ta(),sc=x?scr(x):null;
  if(v){
    if(wasHidden&&kbScroll0===null&&sc){kbScrollEl=sc;kbScroll0=sc.scrollTop}
    dock.hidden=false;
    document.body.classList.toggle("lkb-on",isEditor(target));
    document.body.classList.toggle("lkb-field",!isEditor(target));
    paint();fitDock();
    if(wasHidden){
      kbHoldScroll(kbScrollEl,kbScroll0);kbScroll0=null;kbScrollEl=null;
      if(isEditor(target)&&sc){
        if(window.kbTop&&kbTop()-sc.getBoundingClientRect().top<96)document.body.classList.add("kbslim");
        setTimeout(function(){if(window.caretKeep)caretKeep(null,true)},320);
      }
      clearTimeout(kbOpenT);
      if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){
        dock.style.transform="";dock.style.transition="";
      }else{
        dock.style.transition="none";
        dock.style.transform="translateY(105%)";
        void dock.offsetHeight;
        dock.style.transition="transform .28s cubic-bezier(.22,1,.36,1)";
        dock.style.transform="translateY(0)";
        kbOpenT=setTimeout(function(){dock.style.transform="";dock.style.transition=""},300);
      }
    }
  }else{
    var st=sc?sc.scrollTop:null;
    clearTimeout(kbOpenT);
    dock.hidden=true;
    document.body.classList.remove("lkb-on","lkb-field","kbslim");
    document.documentElement.style.removeProperty("--lkbh");
    if(window.shKb)shKb();
    dock.style.transform="";dock.style.transition="";
    kbHoldScroll(sc,st);
    if(window.cola)setTimeout(cola,40);
  }
}
function hideDockSuave(){
  if(!dock||dock.hidden){showDock(false);return}
  clearTimeout(kbOpenT);
  dock.style.transition="transform .24s cubic-bezier(.22,1,.36,1)";
  dock.style.transform="translateY(110%)";
  setTimeout(function(){showDock(false);
    if(document.activeElement)document.activeElement.blur()},240);
}
var pressT=0,repT=0,longFired=false,resolvedBtn=null,resolvedAt=0,downDone=false,downChar="";
var kbDrag=null,kbDraggedAt=0;
function dragSnap(){
  var x=ta();if(!x||!isEditor(target))return null;
  try{return{t:x.textContent,f:JSON.stringify(sheet().fmt||[]),a:x.selectionStart,b:x.selectionEnd}}catch(e){return null}
}
function dragBack(sn){
  var x=ta();if(!sn||!x||!isEditor(target))return false;
  if(x.textContent===sn.t)return true;
  try{textChanged(sn.t);sheet().fmt=JSON.parse(sn.f);edRender([sn.a,sn.b]);lm();grow();return x.textContent===sn.t}catch(e){return false}
}
function pressSolfeo(k,v){
  if(k==="dur"){dur=dur===v?"":v;paintKeys();return true}
  if(k==="alt"){alt=alt===v?"":v;paintKeys();return true}
  if(k==="oct"){oct=Math.max(1,Math.min(7,oct+(+v)));paintKeys();return true}
  if(k==="note"){var pre=beforeCursor(target||ta());
    insert((pre&&!/\s$/.test(pre)?" ":"")+v+alt+oct+(dur?" "+dur:"")+" ");
    alt="";paintKeys();return true}
  if(k==="bar"){insert("| ");return true}
  return k==="octshow";
}
function clearPress(){clearTimeout(pressT);clearInterval(repT)}
var CUR=null,ULTXY=null;
function campoFoto(){var el=target||ta();if(!el||isEditor(el))return null;return{el:el,v:el.value,r:selRange(el)}}
function cursorEntra(sn,cf){
  var el=target||ta();if(!el||!ULTXY)return;
  longFired=true;kbDrag=null;hideLoupe();lastSpace=0;
  if(isEditor(el))dragBack(sn);
  else if(cf&&cf.el===el&&el.value!==cf.v){el.value=cf.v;
    try{el.setSelectionRange(cf.r[0],cf.r[1])}catch(e){}
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e2){}}
  CUR={id:ULTXY.id,x:ULTXY.x,y:ULTXY.y,el:el};dock.classList.add("curs");if(window.hap)hap("firme")}
function cursorSale(){CUR=null;if(dock)dock.classList.remove("curs")}
function cursorPaso(dir,por){
  var el=CUR.el;
  if(isEditor(el)){
    var s=getSelection();if(document.activeElement!==el)el.focus({preventScroll:true});
    if(!s||!s.rangeCount||!s.modify)return false;
    if(!s.isCollapsed){if(dir==="left"||dir==="up")s.collapseToStart();else s.collapseToEnd()}
    var n0=s.focusNode,o0=s.focusOffset;
    s.modify("move",dir==="up"?"backward":dir==="down"?"forward":dir,por);
    return s.focusNode!==n0||s.focusOffset!==o0}
  if(por!=="character")return false;
  var v=el.value||"",r=selRange(el),p=r[0],ade=(dir==="right")!==(getComputedStyle(el).direction==="rtl"),n;
  if(ade){var g=v.slice(p,p+40),l=g.length;try{var it=new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(g)[Symbol.iterator]().next();l=it.done?0:it.value.segment.length}catch(e){l=g?1:0}n=p+l}
  else n=p?p-lastLen(v.slice(0,p)):0;
  if(n===p)return false;setSel(el,n);return true}
function cursorMueve(e){
  if(e.pointerId!==CUR.id)return;
  var dx=e.clientX-CUR.x,dy=e.clientY-CUR.y,hubo=false,n=0,PX=9,PY=24;
  while(Math.abs(dx)>=PX&&n++<12){var d=dx>0?"right":"left";if(cursorPaso(d,"character"))hubo=true;CUR.x+=dx>0?PX:-PX;dx=e.clientX-CUR.x}
  n=0;while(Math.abs(dy)>=PY&&n++<6){if(cursorPaso(dy>0?"down":"up","line"))hubo=true;CUR.y+=dy>0?PY:-PY;dy=e.clientY-CUR.y}
  if(hubo){if(window.hap)hap("paso");if(isEditor(CUR.el)&&window.caretKeep)caretKeep(null,true)}}
var PUL=new WeakMap(),ULT=null;
function pulsada(e){var t=e.target;return t&&t.tagName==="L-H"&&t.hasAttribute("k")?t.parentNode:null}
function build(){
  if(dock)return;
  dock=document.createElement("div");dock.id="lkb";dock.hidden=true;
  dock.setAttribute("role","group");dock.setAttribute("aria-label","Teclado de Lyricist");
  document.body.appendChild(dock);
  dock.addEventListener("pointerdown",function(e){
    if(e.target.closest&&e.target.closest(".fmtwrap select,.fmtwrap input,.fmtwrap label"))return;
    e.preventDefault();
    var kbBase=0;
    try{var kbM=new DOMMatrixReadOnly(getComputedStyle(dock).transform);kbBase=Math.max(0,kbM.m42)}catch(err){}
    clearTimeout(kbOpenT);if(CUR)return;
    ULTXY={id:e.pointerId,x:e.clientX,y:e.clientY};var cf=campoFoto();
    kbDrag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,on:false,undo:false,snap:dragSnap(),base:kbBase,dy0:0};
    var b=keyAt(e);if(!b)return;
    var pul=pulsada(e),pf=null;if(pul){pf={pd:Date.now()};PUL.set(pul,pf);ULT=pf}
    b=resolveKey(e,b);resolvedBtn=b;resolvedAt=Date.now();if(pf)pf.res=b;
    if(window.hap&&b.closest(".keys"))hap("tecla");
    if(b.closest(".keys")){b.classList.add("hitpress");showLoupe(b)}
    longFired=false;clearPress();downDone=false;downChar="";
    var dk=b.dataset.k,dv=b.dataset.v||"";
    if(dk==="ch"){downChar=may||mayLock?dv.toUpperCase():dv;insert(downChar);downDone=true}
    else if(dk==="space"){insert(" ");downDone=true}
    else if(dk==="verso"){insert("\n");downDone=true}
    else if(dk==="del"){del();downDone=true}
    else if(dk==="may"&&!e.repeat){if(mayLock){mayLock=false;may=false}else may=!may;paintKeys();downDone=true}
    else if(mode==="solfeo"&&pressSolfeo(dk,dv))downDone=true;
    if(pf)pf.hecha=downDone;
    if(kbDrag)kbDrag.undo=downDone&&(dk==="ch"||dk==="space"||dk==="verso");
    if(b.dataset.k==="del"){
      pressT=setTimeout(function(){longFired=true;repT=setInterval(del,60)},420);
    }else if(b.dataset.k==="ch"&&accOf(b).length){
      pressT=setTimeout(function(){longFired=true;accX0=e.clientX;accMv=false;showAcc(b)},380);
    }else if(b.dataset.k==="space"){
      var sn=kbDrag&&kbDrag.snap;
      pressT=setTimeout(function(){cursorEntra(sn,cf)},420);
    }else if(b.dataset.k==="may"){
      pressT=setTimeout(function(){longFired=true;mayLock=true;may=false;paintKeys()},420);
    }
  });
  ["pointerup","pointercancel"].forEach(function(ev){
    dock.addEventListener(ev,function(e){if(CUR&&e.pointerId===CUR.id)cursorSale();clearPress();hideLoupe();
      dock.querySelectorAll(".hitpress").forEach(function(x){x.classList.remove("hitpress")})});
  });
  dock.addEventListener("pointermove",function(e){
    if(CUR){cursorMueve(e);return}
    if(ULTXY&&ULTXY.id===e.pointerId){ULTXY.x=e.clientX;ULTXY.y=e.clientY}
    if(longFired&&dock.querySelector(".accpop")){
      var ac=accAt(e);
      dock.querySelectorAll(".accpop button").forEach(function(x){x.classList.toggle("sel",x===ac)});
      return;
    }
    if(!kbDrag||e.pointerId!==kbDrag.id)return;
    var dx=e.clientX-kbDrag.x,dy=e.clientY-kbDrag.y;
    if(!kbDrag.on){
      if(dy<14||dy<Math.abs(dx)*1.4)return;
      kbDrag.on=true;kbDrag.dy0=dy;clearPress();hideLoupe();hideAcc();
      dock.querySelectorAll(".hitpress").forEach(function(x){x.classList.remove("hitpress")});
      if(!dragBack(kbDrag.snap)&&kbDrag.undo)del();
      kbDrag.undo=false;downDone=false;downChar="";
      dock.style.transition="none";
    }
    dock.style.transform="translateY("+Math.max(0,kbDrag.base+dy-kbDrag.dy0)+"px)";
  });
  function kbDragEnd(e){
    if(!kbDrag||e.pointerId!==kbDrag.id)return;
    var d=kbDrag;kbDrag=null;
    if(!d.on)return;
    kbDraggedAt=Date.now();
    var dy=e.clientY-d.y,v=dy/Math.max(1,e.timeStamp-d.t);
    if(e.type!=="pointercancel"&&(dy>64||(dy>28&&v>.45))){
      dock.style.transition="transform .2s cubic-bezier(.22,1,.36,1)";
      dock.style.transform="translateY(110%)";
      setTimeout(function(){showDock(false);dock.style.transform="";dock.style.transition="";
        if(document.activeElement)document.activeElement.blur()},200);
    }else{
      dock.style.transition="transform .24s cubic-bezier(.22,1,.36,1)";
      dock.style.transform="translateY(0)";
      setTimeout(function(){dock.style.transform="";dock.style.transition=""},250);
    }
  }
  dock.addEventListener("pointerup",function(e){var ac=longFired&&accAt(e);if(ac)pickAcc(ac)});
  dock.addEventListener("pointerup",kbDragEnd);
  dock.addEventListener("pointercancel",kbDragEnd);
  dock.addEventListener("pointerleave",function(){clearPress()});
  dock.addEventListener("touchstart",function(e){
    var b=resolvedBtn&&Date.now()-resolvedAt<900?resolvedBtn:e.target.closest&&e.target.closest("[data-k]");
    if(b&&b.closest(".keys"))showLoupe(b);
  },{passive:true});
  ["touchend","touchcancel"].forEach(function(ev){
    dock.addEventListener(ev,function(){hideLoupe()},{passive:true});
  });
  dock.addEventListener("click",function(e){
    var pul=pulsada(e),suya=null;
    if(pul){var pf=PUL.get(pul);
      if(pf&&Date.now()-pf.pd<6e4){suya=pf.res||pul;var hecha=pf.hecha||pf.fin;pf.fin=true;
        if(hecha){if(ULT===pf)longFired=false;return}}
      else suya=pul}
    if(Date.now()-kbDraggedAt<400)return;
    var pop=e.target.closest(".accpop button");
    if(pop&&!longFired){pickAcc(pop);return}
    if(longFired){longFired=false;return}
    hideAcc();
    var b=suya||(resolvedBtn&&Date.now()-resolvedAt<900?resolvedBtn:e.target.closest("[data-k]"));
    if(!suya||b===resolvedBtn)resolvedBtn=null;if(!b)return;
    var k=b.dataset.k,v=b.dataset.v||"";
    if(!suya&&downDone&&(k==="ch"||k==="space"||k==="verso"||k==="del"||k==="may"||
       k==="dur"||k==="alt"||k==="oct"||k==="octshow"||k==="note"||k==="bar")){downDone=false;return}
    if(k==="ch"){var ch=may||mayLock?v.toUpperCase():v;insert(ch)}
    else if(k==="sug"){var pre2=beforeCursor(target||ta());insert((pre2&&!/\s$/.test(pre2)?" ":"")+v+" ")}
    else if(k==="space")insert(" ");
    else if(k==="verso")insert("\n");
    else if(k==="enter"){
      var fe=target;
      if(fe){["keydown","keyup"].forEach(function(ev){
        try{fe.dispatchEvent(new KeyboardEvent(ev,{key:"Enter",code:"Enter",bubbles:true,cancelable:true}))}catch(e2){}
      })}
    }
    else if(k==="del")del();
    else if(k==="may"){if(mayLock){mayLock=false;may=false}else may=!may;paintKeys()}
    else if(k==="layer"){mode=v==="123"?"nums":v==="#+="?"syms":v==="emoji"?"emoji":"letras";paint()}
    else if(k==="hidrimas"){showRimas=false;try{localStorage.setItem(LSR,"0")}catch(e2){}paintSug()}
    else if(k==="showrimas"){showRimas=true;try{localStorage.setItem(LSR,"1")}catch(e2){}paintSug()}
    else if(k==="rimamode"){rimaMode=rimaMode==="c"?"a":"c";try{localStorage.setItem(LSM,rimaMode)}catch(e2){}paintSug()}
    else if(k==="kbsw"){
      var on=setOpt(v);
      b.classList.toggle("on",on);b.setAttribute("aria-checked",on);
      var swi=b.querySelector(".kbsw");if(swi)swi.classList.toggle("on",on);
      if(v==="rimas")paintSug();
    }
    else if(k==="kbclose"){kbSet.open=false;paint()}
    else if(k==="kblang"&&v){setLang(v);paint()}
    else if(k==="kbphone")setSys(true);
    else if(k==="dur"||k==="alt"||k==="oct"||k==="octshow"||k==="note"||k==="bar")pressSolfeo(k,v);
    else if(k==="tool"){
      if(v==="hide"){hideDockSuave()}
      else if(v==="solfeo"){mode=mode==="solfeo"?"letras":"solfeo";paint()}
      else if(v==="kbset"){kbSet.open=!kbSet.open;paint()}
      else if(v==="lang"){setLang(lang==="es"?"en":lang==="en"?"fr":"es");paint()}
      else if(v==="texto"){showFmt=!showFmt;paintFmt();paintKeys()}
      else if(v==="voz"){var tb=document.querySelector('[data-a="takes"]');if(tb)tb.click()}
      else{var pb=document.querySelector('[data-a="pn"][data-v="'+v+'"]');if(pb)pb.click();queueLights()}
    }
  });
}
function accAt(e){
  var p=dock.querySelector(".accpop");if(!p)return null;
  var x=document.elementFromPoint(e.clientX,e.clientY),hit=x&&x.closest?x.closest(".accpop button"):null;
  if(hit)return hit;
  if(Math.abs(e.clientX-accX0)>8)accMv=true;
  var q=p.getBoundingClientRect();
  if(!accMv||e.clientY<q.top-40||e.clientY>q.bottom+70||e.clientX<q.left-30||e.clientX>q.right+30)return null;
  var best=null,bd=1e9;
  p.querySelectorAll("button").forEach(function(b){var r=b.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2));if(d<bd){bd=d;best=b}});
  return best;
}
var accX0=0,accMv=false;
function pickAcc(b){var v=b.dataset.v;if(downChar)del();insert(v);downChar="";hideAcc();if(document.activeElement!==target&&target&&target.focus&&!isEditor(target))target.focus({preventScroll:true})}
function showAcc(b){
  hideAcc();hideLoupe();kbDrag=null;
  var up=may||mayLock||downChar!==downChar.toLowerCase();
  var opts=accOf(b);if(!opts.length)return;
  var pop=document.createElement("div");pop.className="accpop";
  pop.innerHTML=opts.map(function(c){
    var ch=up?upAcc(c):c;
    return '<button data-v="'+esc(ch)+'">'+esc(ch)+'</button>';
  }).join("");
  dock.appendChild(pop);
  var dr=dock.getBoundingClientRect(),br=b.getBoundingClientRect();
  pop.style.left=Math.max(6,Math.min(br.left-dr.left+br.width/2-pop.offsetWidth/2,dr.width-pop.offsetWidth-6))+"px";
  pop.style.top=(br.top-dr.top+dock.scrollTop-pop.offsetHeight-6)+"px";
  pop.style.bottom="auto";
}
function hideAcc(){var p=dock&&dock.querySelector(".accpop");if(p)p.remove()}

function addLed(el){if(el&&!el.querySelector(".led2")){var i=document.createElement("i");i.className="led2";el.appendChild(i)}}
function activeSection(){
  var x=ta();if(!x)return"";
  var upTo=beforeCursor(x).split("\n"),cur="";
  upTo.forEach(function(ln){var m=ln.match(/^\[(.+?)(?:\s+\d+:\d\d)?\]\s*$/);if(m)cur=m[1].trim().toLowerCase()});
  return cur;
}
function lights(){
  var cur=activeSection();
  document.querySelectorAll("#p-tags .tgb").forEach(function(b){
    addLed(b);
    var lab=(b.textContent||"").trim().toLowerCase();
    b.classList.toggle("on",!!cur&&lab.indexOf(cur)===0);
  });
  var x=ta(),used={};
  if(x)x.textContent.toLowerCase().split(/[^\p{L}]+/u).forEach(function(w){used[w]=1});
  document.querySelectorAll("#p-rhyme .rc").forEach(function(b){
    addLed(b);
    b.classList.toggle("lit",!!used[(b.dataset.v||"").toLowerCase()]);
  });
  document.querySelectorAll("#p-sheets .sht").forEach(function(b){addLed(b)});
}
var lightT=0;
function queueLights(){clearTimeout(lightT);lightT=setTimeout(lights,700)}
function dressPanels(){
  try{
    if(typeof song==="function"){
      var s=song();
      document.querySelectorAll("#p-sheets .sht[data-v]").forEach(function(el){
        var sh=s.sheets[+el.dataset.v];if(!sh||el.querySelector(".first"))return;
        var first=(sh.text||"").trim()?"con escritura":"en blanco";
        var sp=document.createElement("span");sp.className="first";sp.textContent=first;
        el.appendChild(sp);
      });
    }
  }catch(e){}
  lights();
}

function dress(el){
  function put(k,v){if(v===null||v===undefined)el.removeAttribute(k);else el.setAttribute(k,v)}
  if(kbSet.sys){put("inputmode",el._lkbIm);put("autocomplete",el._lkbAc);return}
  put("inputmode","none");
  if(!/one-time-code|email|username/.test(el._lkbAc||""))put("autocomplete","off");
}
function arm(el){
  if(!el||el._lkb)return;
  el._lkb=1;
  el._lkbNoCaps=noCaps(el);
  el._lkbNum=numericField(el);
  el._lkbIm=el.getAttribute("inputmode");el._lkbAc=el.getAttribute("autocomplete");
  dress(el);
  el.addEventListener("focus",function(){focusField(el)});
  el.addEventListener("input",function(){queueSug();queueLights()});
}
function focusField(el){
  arm(el);target=el;
  if(kbSet.sys)return;
  if(numericField(el))mode="nums";
  else if(mode==="solfeo"&&!isEditor(el))mode="letras";
  else if(mode==="nums"&&!numericField(el))mode="letras";
  if(noCaps(el)){may=false;mayLock=false}
  showDock(true);smartCaps();queueSug();
}
function armAll(root){
  (root||document).querySelectorAll("input,textarea,[contenteditable]").forEach(function(el){
    if(isField(el))arm(el);
  });
}
function hook(){
  var x=ta();
  if(x){
    arm(x);
    document.querySelectorAll(".stk .ti").forEach(arm);
    if(!target)target=x;
    if(dock&&dock.hidden&&document.activeElement===x)showDock(true);
    dressPanels();
  }else if(dock&&!dock.hidden&&!(target&&document.contains(target)&&isField(target))){
    showDock(false);
  }
  armAll(document);
  if(dock&&!dock.hidden&&target&&!document.contains(target))showDock(false);
}
document.addEventListener("pointerdown",function(e){
  if(isField(e.target)){
    arm(e.target);
    if(!kbSet.sys&&isEditor(e.target)&&(!dock||dock.hidden)){
      var sc0=scr(e.target);kbScrollEl=sc0;kbScroll0=sc0.scrollTop;
    }
  }
},true);
document.addEventListener("focusin",function(e){
  if(isField(e.target))focusField(e.target);
  else if(e.target.closest&&e.target.closest("#lkb .fmtwrap")){}
  else if(e.target.matches&&e.target.matches("input,textarea,select,[contenteditable]")){
    if(dock&&!dock.hidden)showDock(false);
  }
});
document.addEventListener("selectionchange",function(){
  if(target&&target.id==="ta"){queueSug();queueLights()}
});
try{
  var moT=0;
  new MutationObserver(function(muts){
    var hit=false;
    for(var i=0;i<muts.length&&!hit;i++){
      var added=muts[i].addedNodes;
      for(var j=0;j<added.length;j++){
        var n=added[j];
        if(n.nodeType!==1)continue;
        if(isField(n)||(n.querySelector&&n.querySelector("input,textarea,[contenteditable]"))){hit=true;break}
      }
    }
    if(hit){clearTimeout(moT);moT=setTimeout(function(){armAll(document)},0)}
  }).observe(document.body,{childList:true,subtree:true});
}catch(e){}
setInterval(hook,1400);
hook();
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
if(typeof document==="undefined")return;
const X={
 hn:["{n}, ya hablamos tu idioma","{n}, we speak your language now","{n}，我们会说你的语言了","{n}، صرنا نتحدث لغتك","{n}, kini kami berbicara bahasamu","{n}, on parle enfin ta langue","{n}, ora parliamo la tua lingua"],
 h0:["Ya hablamos tu idioma","We speak your language now","我们会说你的语言了","صرنا نتحدث لغتك","Kini kami berbicara bahasamu","On parle enfin ta langue","Ora parliamo la tua lingua"],
 hb:["Lyricist ya está en tu idioma, de principio a fin. Estás en tu casa.","Lyricist is now in your language, from start to finish. Make yourself at home.","Lyricist 现已全面支持你的语言。这里就是你的家。","أصبح Lyricist بلغتك من البداية إلى النهاية. أنت في بيتك.","Lyricist kini hadir dalam bahasamu, dari awal sampai akhir. Anggap rumah sendiri.","Lyricist est maintenant dans ta langue, du début à la fin. Tu es ici chez toi.","Lyricist ora è nella tua lingua, dall’inizio alla fine. Sei a casa tua."],
 hs:["Tus canciones siguen donde las dejaste.","Your songs are right where you left them.","你的歌曲都还在原处。","أغانيك في مكانها كما تركتها.","Lagu-lagumu tetap di tempatnya.","Tes chansons sont là où tu les as laissées.","Le tue canzoni sono dove le hai lasciate."],
 hc:["Cambiar a {l}","Switch to {l}","切换到{l}","التبديل إلى {l}","Ganti ke {l}","Passer en {l}","Passa all’italiano"],
 hv:["Vamos","Let’s go","走吧","هيا بنا","Ayo","C’est parti","Andiamo"],
 sa:["Pedirlo y avisarme","Request it and notify me","申请并通知我","اطلبها ونبّهني","Minta dan beri tahu aku","Demander et me prévenir","Chiedila e avvisami"],
 so:["Solo pedirlo","Just request it","仅申请","اطلبها فقط","Minta saja","Demander seulement","Solo chiederla"],
 pa:["Si solo lo pides, contamos el idioma y no quién. Si quieres que te avisemos, lo guardamos con tu cuenta hasta que esté listo.","If you just request it, we count the language, not who asked. If you want us to notify you, we keep it with your account until it’s ready.","仅申请时，我们只统计语言，不记录是谁。若需通知，我们会将其与你的账号一起保存，直到上线。","إن اكتفيت بالطلب نعدّ اللغة لا من طلبها. وإن أردت أن ننبّهك نحفظها مع حسابك حتى تصبح جاهزة.","Jika hanya meminta, kami menghitung bahasanya, bukan siapa yang meminta. Jika ingin diberi tahu, kami menyimpannya di akunmu sampai siap.","Si tu la demandes seulement, on compte la langue, pas la personne. Si tu veux être prévenu, on la garde avec ton compte jusqu’à ce qu’elle soit prête.","Se la chiedi soltanto, contiamo la lingua e non chi la chiede. Se vuoi che ti avvisiamo, la salviamo con il tuo account finché non è pronta."],
 av:["Te avisaremos en cuanto esté: {l}.","We’ll tell you as soon as it’s ready: {l}.","上线后会立即通知你：{l}。","سننبّهك فور جاهزيتها: {l}.","Kami akan memberitahumu begitu siap: {l}.","On te préviendra dès que c’est prêt : {l}.","Ti avviseremo appena è pronta: {l}."],
 aq:["Ya no me avises","Don’t notify me anymore","不再通知我","لا تنبّهني بعد الآن","Jangan beri tahu lagi","Ne plus me prévenir","Non avvisarmi più"],
 aw:["Hecho: no te avisaremos.","Done: we won’t notify you.","好的，不会再通知你。","تم: لن ننبّهك.","Selesai: kami tidak akan memberitahumu.","C’est fait : on ne te préviendra pas.","Fatto: non ti avviseremo."],
 ae:["No se ha podido guardar. Prueba otra vez.","Couldn’t save it. Try again.","无法保存，请重试。","تعذّر الحفظ. حاول مجددًا.","Gagal menyimpan. Coba lagi.","Impossible d’enregistrer. Réessaie.","Non è stato possibile salvare. Riprova."],
 ks:["ya habla tu idioma:","now speaks your language:","现已支持你的语言：","أصبح يتحدث لغتك:","kini berbicara bahasamu:","parle maintenant ta langue :","ora parla la tua lingua:"],
 t:["¿Quieres Lyricist en {l}?","Want Lyricist in {l}?","想要{l}版 Lyricist 吗？","هل تريد Lyricist بـ{l}؟","Mau Lyricist dalam {l}?","Tu veux Lyricist en {l} ?","Vuoi Lyricist in {l}?"],
 d:["Todavía no hablamos tu idioma. Pídelo y lo prepararemos para una próxima versión. Cuando esté, Lyricist se abrirá solo en él.","We don’t speak your language yet. Ask for it and we’ll work on it for an upcoming version. Once it’s ready, Lyricist will open in it by itself.","我们还没有你的语言。提出请求，我们会为后续版本准备。完成后，Lyricist 会自动以该语言打开。","لا نتحدث لغتك بعد. اطلبها وسنعمل عليها لنسخة قادمة. وعندما تصبح جاهزة سيفتح Lyricist بها تلقائيًا.","Kami belum berbicara bahasamu. Mintalah dan kami akan menyiapkannya untuk versi mendatang. Setelah siap, Lyricist akan terbuka dalam bahasa itu.","Nous ne parlons pas encore ta langue. Demande-la et nous la préparerons pour une prochaine version. Une fois prête, Lyricist s’ouvrira tout seul dans cette langue.","Non parliamo ancora la tua lingua. Chiedila e la prepareremo per una prossima versione. Quando sarà pronta, Lyricist si aprirà da solo in quella lingua."],
 si:["Pedir {l}","Request {l}","请求{l}","اطلب {l}","Minta {l}","Demander {l}","Chiedi {l}"],no:["Ahora no","Not now","暂时不用","ليس الآن","Nanti saja","Pas maintenant","Non ora"],
 p:["Solo contamos el idioma, no quién lo pide.","We only count the language, not who asks.","我们只统计语言，不记录是谁请求。","نحصي اللغة فقط، لا من يطلبها.","Kami hanya menghitung bahasanya, bukan siapa yang meminta.","Nous comptons seulement la langue, pas qui la demande.","Contiamo solo la lingua, non chi la chiede."],
 ok:["Pedido: {l}. Gracias por ayudarnos a crecer.","Requested: {l}. Thank you for helping us grow.","已请求：{l}。谢谢你帮助我们成长。","تم الطلب: {l}. شكرًا لمساعدتنا على النمو.","Diminta: {l}. Terima kasih sudah membantu kami tumbuh.","Demandé : {l}. Merci de nous aider à grandir.","Richiesta: {l}. Grazie per aiutarci a crescere."],
 f:["¿Falta tu idioma? Pídelo","Is your language missing? Request it","没有你的语言？提出请求","لغتك غير موجودة؟ اطلبها","Bahasamu belum ada? Minta","Il manque ta langue ? Demande-la","Manca la tua lingua? Chiedila"],
 e:["¿Qué idioma echas en falta?","Which language are you missing?","你想要哪种语言？","ما اللغة التي تنقصك؟","Bahasa apa yang belum ada?","Quelle langue te manque ?","Quale lingua ti manca?"],
 sin:["Sin conexión. Puedes seguir escribiendo: se guarda en este dispositivo.","You’re offline. Keep writing: it’s saved on this device.","已离线。可以继续写，内容会保存在此设备上。","لا يوجد اتصال. واصل الكتابة: يُحفظ كل شيء على هذا الجهاز.","Tidak ada koneksi. Tetap menulis: tersimpan di perangkat ini.","Hors connexion. Continue d’écrire : tout est enregistré sur cet appareil.","Senza connessione. Puoi continuare a scrivere: si salva su questo dispositivo."],
 sig:["Sin conexión. Como invitado, nada se guarda al cerrar.","You’re offline. As a guest, nothing is kept when you close.","已离线。访客模式下，关闭后不会保留任何内容。","لا يوجد اتصال. بصفتك ضيفًا لا يُحفظ شيء عند الإغلاق.","Tidak ada koneksi. Sebagai tamu, tidak ada yang tersimpan saat ditutup.","Hors connexion. En invité, rien n’est conservé à la fermeture.","Senza connessione. Come ospite, alla chiusura non si salva nulla."],
 con:["Conexión recuperada.","You’re back online.","已恢复连接。","عاد الاتصال.","Koneksi kembali.","Connexion rétablie.","Connessione ripristinata."],
 nv:["Hay mejoras nuevas en Lyricist.","There are new improvements in Lyricist.","Lyricist 有新的改进。","هناك تحسينات جديدة في Lyricist.","Ada peningkatan baru di Lyricist.","Il y a des nouveautés dans Lyricist.","Ci sono nuovi miglioramenti in Lyricist."],
 ac:["Actualizar","Update","更新","تحديث","Perbarui","Mettre à jour","Aggiorna"],
 pt:["Idiomas que faltan","Missing languages","缺少的语言","اللغات الناقصة","Bahasa yang belum ada","Langues manquantes","Lingue che mancano"],
 pv:["Nadie ha llegado todavía con un idioma que no tengamos.","Nobody has arrived yet with a language we don’t have.","目前还没有人使用我们未支持的语言。","لم يصل أحد بعد بلغة لا نملكها.","Belum ada yang datang dengan bahasa yang belum kami punya.","Personne n’est encore arrivé avec une langue que nous n’avons pas.","Nessuno è ancora arrivato con una lingua che non abbiamo."],
 pn:["{p} lo han pedido · {a} móviles lo usan","{p} requested it · {a} phones use it","{p} 人请求 · {a} 部手机使用","طلبها {p} · يستخدمها {a} هاتفًا","{p} meminta · {a} ponsel memakainya","{p} demandes · {a} téléphones l’utilisent","{p} l’hanno chiesta · {a} telefoni la usano"],
 pe:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible.","Non è stato possibile caricare."],
 k:["piden Lyricist en otro idioma:","are asking for another language:","请求其他语言：","يطلبون لغة أخرى:","meminta bahasa lain:","demandent une autre langue :","chiedono Lyricist in un’altra lingua:"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,o,i)=>{let s=X[k][i==null?li():i];for(const q in o||{})s=s.replace("{"+q+"}",()=>o[q]);return s};
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SI=["es","ca","gl","eu","en","zh","ar","id","in","fr","it"];
const YA={es:0,en:1,zh:2,ar:3,id:4,in:4,fr:5,it:6};
const LISTA=["pt","de","it","ru","tr","ja","ko","hi","bn","ur","fa","he","vi","th","ms","fil","pl","uk","ro","nl","el","cs","hu","bg","sr","hr","sv","da","nb","fi","ca","gl","eu","sw","ha","yo","ig","am","wo","ln","so","zu","ta","te","mr","pa"];
const cod=l=>{const c=String(l||"").toLowerCase().split(/[-_]/)[0];return /^[a-z]{2,3}$/.test(c)?(c==="iw"?"he":c==="no"||c==="nn"?"nb":c==="tl"?"fil":c):""};
const nombre=(c,en)=>{try{const n=new Intl.DisplayNames([en||c],{type:"language",fallback:"none"}).of(c);if(n)return n.charAt(0).toLocaleUpperCase(c)+n.slice(1)}catch(e){}return c.toUpperCase()};
const falta=()=>{const a=(navigator.languages&&navigator.languages.length?[...navigator.languages]:[navigator.language]).map(cod).filter(Boolean);return a.length&&!a.some(c=>SI.includes(c))?a[0]:""};

const K="lyricist-idioma",lee=()=>{let r=null;try{r=JSON.parse(localStorage.getItem(K))}catch(e){}r=r&&typeof r==="object"?r:{};r.v=r.v||[];r.p=r.p||[];r.q=r.q||[];r.h=r.h||[];r.a=r.a||[];return r},pon=r=>{try{localStorage.setItem(K,JSON.stringify(r))}catch(e){}};
const noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;
let env=0;const manda=async()=>{const c=window.lyricSB,q=lee().q.slice(0,6);if(env||!q.length||!c||!navigator.onLine)return;env=1;
 try{for(const z of q){const e=await c.rpc("idioma_apunta",{p_codigo:z.slice(2),p_pide:z[0]==="p"});if(e.error)break;const r=lee();r.q=r.q.filter(k=>k!==z);pon(r)}}catch(e){}env=0};
const apunta=(c,pide)=>{const r=lee(),l=pide?r.p:r.v;if(l.includes(c))return;l.push(c);r.q.push((pide?"p-":"v-")+c);pon(r);manda()};

let F="",lib=false,ec="";const miCta=()=>!GUEST&&typeof UID!=="undefined"&&!!UID&&!!window.lyricSB;
const mio=()=>{const a=S.artist||{};return String(a.name||"").trim().slice(0,40)||(a.handle?"@"+String(a.handle).replace(/^@/,"").slice(0,30):"")};
const globo='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.4 3.9 5.3 3.9 8.6s-1.3 6.2-3.9 8.6c-2.6-2.4-3.9-5.3-3.9-8.6s1.3-6.2 3.9-8.6z"/></svg>';
const hoja=m=>{const n=F?nombre(F):"",o=E(n);
 m.innerHTML=`<div class="sheet avp idc"><span class="avc" aria-hidden="true">${globo}</span><h3>${lib?x("e"):x("t",{l:`<bdi lang="${F}">${o}</bdi>`})}</h3>${lib?`<label class="fl idl"><select id="idsel" aria-label="${x("e")}">${LISTA.filter(c=>!SI.includes(c)||["ca","gl","eu"].includes(c)).map(c=>[c,nombre(c)]).sort((a,b)=>a[1].localeCompare(b[1])).map(([c,q])=>`<option value="${c}"${c===F?" selected":""}>${E(q)}</option>`).join("")}</select></label>`:`<p>${x("d")}</p>`}<div class="avb">${miCta()?lee().a.includes(F)?`<button type="button" class="pri" data-a="idquita"><span>${x("aq")}</span></button>`:`<button type="button" class="pri" data-a="idavisa"><span>${x("sa")}</span></button><button type="button" class="pill" data-a="idpide"><span>${x("so")}</span></button>`:`<button type="button" class="pri" data-a="idpide"><span>${x("si",{l:`<bdi>${o}</bdi>`})}</span></button>`}<button type="button" class="pill" data-a="mclose">${x("no")}</button></div><p class="idn">${x(miCta()?"pa":"p")}</p></div>`};
const casa=m=>{const i=YA[ec],n=mio(),l=E(nombre(ec)),ya=(S.lang|0)===i;
 m.innerHTML=`<div class="sheet avp idc" lang="${ec}" dir="${i===3?"rtl":"ltr"}"><span class="avc" aria-hidden="true">${globo}</span><h3>${n?x("hn",{n:`<bdi>${E(n)}</bdi>`},i):x("h0",null,i)}</h3><p>${x("hb",null,i)}${GUEST?"":" "+x("hs",null,i)}</p><div class="avb"><button type="button" class="pri" data-a="idcambia"><span>${ya?x("hv",null,i):x("hc",{l:`<bdi>${l}</bdi>`},i)}</span></button>${ya?"":`<button type="button" class="pill" data-a="mclose">${x("no",null,i)}</button>`}</div></div>`};
window.IDM=Object.assign(window.IDM||{},{idioma:hoja,idcasa:casa});
document.addEventListener("change",e=>{if(e.target.id!=="idsel")return;F=e.target.value;modal()});
let en=0;const guardaAv=async si=>{if(en||!F)return false;en=1;try{const e=await window.lyricSB.rpc("idioma_avisame",{p_codigo:F,p_si:si});if(e.error)throw 0;const q=lee();q.a=q.a.filter(k=>k!==F);if(si)q.a.push(F);pon(q);return true}catch(e){msgErr(x("ae"));return false}finally{en=0}};
Object.assign(A,{
 idavisa:async()=>{const c=F;if(!await guardaAv(true))return;apunta(c,true);V.modal=false;modal();msgOk(x("av",{l:nombre(c)}));window.avisaPide&&avisaPide("en")},
 idquita:async()=>{if(!await guardaAv(false))return;V.modal=false;modal();msgOk(x("aw"))},
 idcambia:()=>{const i=YA[ec],q=lee();q.h.push(ec);pon(q);V.modal=false;modal();if((S.lang|0)===i)return;S.langEl=1;S.lang=i;langPon(S);if(!GUEST)langGuarda();save();applyLang();render()},
 idpide:()=>{const c=F;if(!c)return;apunta(c,true);V.modal=false;modal();msgOk(x("ok",{l:nombre(c)}))},
 idabre:()=>{lib=true;F=falta()||"pt";if(!LISTA.includes(F))LISTA.push(F);V.modal="idioma";modal()}});
window.idiFalta=()=>`<button type="button" class="pill idf" data-a="idabre">${x("f")}</button>`;

const libre=()=>{const g=document.getElementById("gate");return(!g||g.classList.contains("gone"))&&!V.modal&&V.name!=="song"&&!playing&&!document.hidden&&!document.querySelector("#acep,#wel,#tch,#tour,.ovc.in,.xov.in")};
const abreCasa=(c,ya)=>{let n=0;const va=()=>{if(!ya&&!libre()){if(n++<200)setTimeout(va,1500);return}ec=c;V.modal="idcasa";modal();
  const o=setInterval(()=>{if(V.modal==="idcasa")return;clearInterval(o);const q=lee();q.z=Date.now();if((S.lang|0)===YA[ec]&&!q.h.includes(ec))q.h.push(ec);pon(q)},400)};setTimeout(va,ya?0:2500)};
const estrena=async()=>{const K2="lyricist-estrena";try{if(typeof AD==="undefined"||AD.admin!==true||Date.now()-(+localStorage.getItem(K2)||0)<864e5)return;const e=await window.lyricSB.rpc("idioma_estrena",{p_idiomas:Object.fromEntries(Object.keys(YA).map(k=>[k,nombre(k)]))});if(e.error)return;localStorage.setItem(K2,String(Date.now()));if(e.data>0)await window.lyricSB.functions.invoke("send-push",{body:{to_user_id:null,kind:"idioma_si",ref_id:null}})}catch(e){}};
const mira=()=>{const c=falta(),r=lee();
 const h=r.p.concat(r.v).find(q=>q in YA&&!r.h.includes(q));if(h){if(Date.now()-(r.z||0)>30*864e5){abreCasa(h);return}}
 if(!c)return;if(!noMide())apunta(c,false);if(r.p.includes(c)||Date.now()-(r.x||0)<30*864e5)return;
 let n=0;const va=()=>{if(!libre()){if(n++<200)setTimeout(va,1500);return}lib=false;F=c;V.modal="idioma";modal();
  const o=setInterval(()=>{if(V.modal==="idioma")return;clearInterval(o);const q=lee();q.x=Date.now();pon(q)},400)};setTimeout(va,5000)};
const ini=()=>{const g=document.getElementById("gate");if(g&&!g.classList.contains("gone")){setTimeout(ini,1500);return}mira();setTimeout(manda,6000);setTimeout(estrena,15000)};setTimeout(ini,1500);

let to=0,caida=false;const den=()=>{const g=document.getElementById("gate");return!g||g.classList.contains("gone")};
const cae=()=>{clearTimeout(to);to=setTimeout(()=>{if(navigator.onLine||caida||!den())return;caida=true;msg(x(GUEST?"sig":"sin"))},4000)};
addEventListener("offline",cae);if(!navigator.onLine)setTimeout(cae,2500);
addEventListener("online",()=>{clearTimeout(to);if(caida){caida=false;if(den())msgOk(x("con"))}setTimeout(manda,3000)});

window.mejoraLista=()=>{const k="lyricist-mejora";try{if(GUEST||Date.now()-(+localStorage.getItem(k)||0)<864e5)return;localStorage.setItem(k,String(Date.now()))}catch(e){return}
 msg(x("nv"),()=>{try{save()}catch(e){}Promise.resolve(window.lyricSyncFlush&&window.lyricSyncFlush()).catch(()=>{}).then(()=>location.reload())},x("ac"))};

const kt=window.ixKindTxt;if(kt)window.ixKindTxt=k=>k==="idioma"?x("k"):k==="idioma_si"?x("ks"):kt(k);
const n2=window.ix2Notice;window.ix2Notice=n=>{if(n&&n.kind==="idioma"){V.sset="primc";A.settings?A.settings():A.tab(null,"settings");return true}if(n&&n.kind==="idioma_si"){const c=String(n.ref||"").split(" · ").pop();if(c in YA)abreCasa(c,true);return true}return n2?n2(n):false};
const pp=window.primPanel;let D=null;
const cuerpo=()=>D==="e"?`<p class="mut">${x("pe")}</p>`:!D?`<p class="mut grw"><i class="ucw"></i></p>`:!D.length?`<p class="mut">${x("pv")}</p>`:D.map(q=>`<div class="idrw"><b>${E(nombre(q.codigo,LC[li()]))}</b><span>${x("pn",{p:q.pedidos,a:q.vistos})}</span></div>`).join("");
if(pp)window.primPanel=()=>{const h=pp();if(!h)return h;setTimeout(async()=>{try{const r=await window.lyricSB.rpc("idioma_resumen");if(r.error)throw 0;D=r.data||[]}catch(e){if(!Array.isArray(D))D="e"}const c=document.getElementById("idx");if(c)c.innerHTML=cuerpo()},0);
 return h+`<div class="card bkc"><b>${x("pt")}</b><div id="idx" aria-live="polite">${cuerpo()}</div></div>`};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
const X=window.ECOX;if(!X||typeof S==="undefined")return;
const T={
 t:["Llegan a tu perfil desde…, últimos 30 días","People reach your profile from…, last 30 days","访客来自……，近 30 天","يصلون إلى ملفك من…، آخر 30 يومًا","Datang ke profilmu dari…, 30 hari terakhir","On arrive sur ton profil depuis…, 30 derniers jours","Arrivano al tuo profilo da…, ultimi 30 giorni"],
 v:["Aún nadie. Pon en cada red su enlace y aquí verás cuál te trae más gente.","Nobody yet. Put each network’s own link in its bio and you’ll see here which one brings you more people.","暂无访客。在每个平台放上专属链接，这里会显示哪个平台带来更多人。","لا أحد بعد. ضع في كل شبكة رابطها الخاص وسترى هنا أيها يجلب لك أشخاصًا أكثر.","Belum ada. Pasang tautan khusus di tiap jaringan dan lihat di sini mana yang paling banyak membawa orang.","Personne pour l’instant. Mets dans chaque réseau son propre lien et tu verras ici lequel t’amène le plus de monde.","Ancora nessuno. Metti in ogni social il suo link e qui vedrai quale ti porta più gente."],
 e:["Tu enlace para cada red","Your link for each network","各平台专属链接","رابطك لكل شبكة","Tautanmu untuk tiap jaringan","Ton lien pour chaque réseau","Il tuo link per ogni social"],
 h:["Toca una y pega el enlace en tu biografía. Todos llevan a tu perfil.","Tap one and paste the link in your bio. They all lead to your profile.","点按一个并将链接粘贴到你的简介中。所有链接都指向你的主页。","اضغط على واحدة وألصق الرابط في نبذتك. كلها تقود إلى ملفك.","Ketuk salah satu lalu tempel tautannya di biomu. Semuanya menuju profilmu.","Touches-en un et colle le lien dans ta bio. Ils mènent tous à ton profil.","Toccane uno e incolla il link nella tua bio. Portano tutti al tuo profilo."],
 c:["Enlace para {n} copiado","Link for {n} copied","已复制 {n} 的链接","تم نسخ رابط {n}","Tautan untuk {n} disalin","Lien pour {n} copié","Link per {n} copiato"],
 g:["De dónde llega la gente","Where people come from","访客来源","من أين يأتي الناس","Dari mana orang datang","D’où viennent les gens","Da dove arriva la gente"],
 gv:["Aún no hay datos.","No figures yet.","暂无数据。","لا توجد أرقام بعد.","Belum ada data.","Pas encore de chiffres.","Ancora nessun dato."],
 ge:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible.","Non è stato possibile caricare."],
 bu:["Buscadores","Search engines","搜索引擎","محركات البحث","Mesin pencari","Moteurs de recherche","Motori di ricerca"],ia:["Asistentes de IA","AI assistants","AI 助手","مساعدو الذكاء الاصطناعي","Asisten AI","Assistants IA","Assistenti IA"],ot:["Otras webs","Other sites","其他网站","مواقع أخرى","Situs lain","Autres sites","Altri siti"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,o)=>T[k][li()].replace("{n}",()=>o||"");
const NOM={ig:"Instagram",tt:"TikTok",yt:"YouTube",wa:"WhatsApp",fb:"Facebook",x:"X",sp:"Spotify",sc:"SoundCloud",am:"Apple Music",tg:"Telegram"},nom=k=>NOM[k]||x(T[k]?k:"ot");
const HOST=[["ig",/(^|\.)instagram\.com$/],["tt",/(^|\.)tiktok\.com$/],["yt",/(^|\.)(youtube\.com|youtu\.be)$/],["wa",/(^|\.)(whatsapp\.com|wa\.me)$/],["fb",/(^|\.)(facebook\.com|fb\.com|fb\.me)$/],["x",/^(t\.co|(.*\.)?(x|twitter)\.com)$/],["sp",/(^|\.)spotify\.com$/],["sc",/(^|\.)soundcloud\.com$/],["am",/^music\.apple\.com$/],["tg",/(^|\.)(t\.me|telegram\.(org|me))$/],
 ["ia",/^(chatgpt\.com|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|(www\.)?perplexity\.ai)$/],["bu",/(^|\.)(google\.[a-z.]{2,6}|bing\.com|duckduckgo\.com|ecosia\.org|yahoo\.com|baidu\.com|yandex\.[a-z]{2,3})$/]];
const APP=[["ig",/Instagram|Barcelona/i],["tt",/TikTok|musical_ly|BytedanceWebview/i],["fb",/FBAN|FBAV/i],["wa",/WhatsApp/i],["tg",/Telegram/i]];
const de=()=>{const q=new URLSearchParams(location.search),d=(q.get("de")||"").toLowerCase();if(NOM[d])return d;
 let h=(q.get("r")||"").toLowerCase().slice(0,80);if(!h)try{h=document.referrer?new URL(document.referrer).hostname.toLowerCase():""}catch(e){}
 if(h&&h!==location.hostname&&!/(^|\.)(lyricist\.es|supabase\.co|vercel\.app)$|^accounts\.google\./.test(h)){const m=HOST.find(r=>r[1].test(h));return m?m[0]:"ot"}
 if(h&&!q.get("a"))return"";const a=APP.find(r=>r[1].test(navigator.userAgent||""));return a?a[0]:""};
const noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;
const cuenta=()=>{const d=de();if(!d||noMide()||!navigator.onLine||!X.cli())return;const a=(new URLSearchParams(location.search).get("a")||"").toLowerCase().slice(0,40),K="lyricist-llegan",hoy=new Date().toISOString().slice(0,10);
 let r=null;try{r=JSON.parse(localStorage.getItem(K))}catch(e){}if(!r||r.d!==hoy)r={d:hoy,l:[]};const id=d+":"+a;if(r.l.includes(id)||r.l.length>30)return;r.l.push(id);try{localStorage.setItem(K,JSON.stringify(r))}catch(e){return}
 try{X.cli().rpc("llegada_apunta",{p_de:d,p_handle:a||null}).then(()=>{},()=>{})}catch(e){}};
setTimeout(cuenta,4000);

const barras=L=>{const m=L[0][1];return`<dl>${L.map(q=>`<div><dt>${nom(q[0])}</dt><dd><i style="width:${Math.max(3,q[1]/m*100)}%"></i></dd><dd>${q[1].toLocaleString()}</dd></div>`).join("")}</dl>`};
const orden=o=>Object.entries(o).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]);
let D=null,at=0;
window.lleganPinta=async()=>{const c=document.querySelector(".ecoll");if(!c||!S.artist||!S.artist.handle||!S.artist.pub)return;
 const pinta=()=>{const d=document.querySelector(".ecoll");if(!d)return;const L=orden(D||{});
  d.innerHTML=`<b class="flt">${x("e")}</b><p class="mut">${x("h")}</p><div class="ecoen">${["ig","tt","yt","wa"].map(k=>`<button type="button" class="pill" data-a="llcopia" data-v="${k}">${NOM[k]}</button>`).join("")}</div>${D?`<div class="ecoto"><b class="flt">${x("t")}</b>${L.length?barras(L):`<p class="mut">${x("v")}</p>`}</div>`:""}`};
 pinta();if(typeof UID==="undefined"||!UID||!X.cli()||D&&Date.now()-at<3e5)return;
 try{const r=await X.cli().from("llegadas").select("de,n").eq("user_id",UID).gte("dia",new Date(Date.now()-29*864e5).toISOString().slice(0,10));if(r.error)return;D={};(r.data||[]).forEach(q=>D[q.de]=(D[q.de]||0)+q.n);at=Date.now();pinta()}catch(e){}};
A.llcopia=async(id,v)=>{if(!NOM[v])return;const u=X.linkOf(S.artist.handle,"eco=1&de="+v);try{await navigator.clipboard.writeText(u);msgOk(x("c",NOM[v]))}catch(e){msg(u)}};
let G=null;const cg=()=>G==="e"?`<p class="mut">${x("ge")}</p>`:!G?`<p class="mut grw"><i class="ucw"></i></p>`:orden(G).length?barras(orden(G)):`<p class="mut">${x("gv")}</p>`;
const pp=window.primPanel;if(pp)window.primPanel=()=>{const h=pp();if(!h)return h;setTimeout(async()=>{try{const r=await X.cli().rpc("llegada_resumen");if(r.error)throw 0;G={};(r.data||[]).forEach(q=>G[q.de]=+q.n)}catch(e){if(!G)G="e"}const c=document.getElementById("llx");if(c)c.innerHTML=cg()},0);
 return h+`<div class="card bkc"><b>${x("g")}</b><div id="llx" class="ecoto" aria-live="polite">${cg()}</div></div>`};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
try{(function(){(function(){
"use strict";
const MAX=60,N=36;let R=null,au=null,sona=null;const mem=new Map();
const mmss=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"),onda=o=>[...(o||"3".repeat(N))].map(c=>`<i style="height:${14+ +c*9.5}%"></i>`).join("");
const b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const caja=()=>document.querySelector(".vce"),calla=()=>{try{typeof playing!=="undefined"&&playing&&pause()}catch(e){}};
window.vozH=m=>`<div class="vco" data-voz="${m.id}"><button data-a="vozplay" data-v="${m.id}" aria-label="${esc(comTx("voz"))}">${ic("play")}</button><span class="vcon">${onda(m.onda)}</span><time>${mmss(m.voz_seg)}</time></div>`;
window.vozMic=e=>{e.innerHTML=`<button data-a="vozrec" aria-label="${esc(comTx("voz"))}">${ic("mic")}</button>`};
async function mp3(f){const src=await(await fetch("./mp3enc.js")).text(),u=URL.createObjectURL(new Blob([src+";onmessage=e=>{const f=e.data,k=new lamejs.Mp3Encoder(1,24000,40),p=[];for(let i=0;i<f.length;i+=1152){const b=new Int16Array(Math.min(1152,f.length-i));for(let j=0;j<b.length;j++)b[j]=Math.max(-32768,Math.min(32767,f[i+j]*32767));p.push(new Uint8Array(k.encodeBuffer(b)))}p.push(new Uint8Array(k.flush()));postMessage(new Blob(p,{type:'audio/mpeg'}))}"],{type:"text/javascript"})),w=new Worker(u);
 try{return await new Promise((ok,no)=>{w.onmessage=e=>ok(e.data);w.onerror=()=>no(new Error("mp3"));w.postMessage(f)})}finally{w.terminate();URL.revokeObjectURL(u)}}
async function prepara(blob){const C=window.AudioContext||window.webkitAudioContext,c=new C();let b;try{b=await c.decodeAudioData(await blob.arrayBuffer())}finally{c.close().catch(()=>{})}
 const o=new OfflineAudioContext(1,Math.max(1,Math.ceil(b.duration*24000)),24000),q=o.createBufferSource();q.buffer=b;q.connect(o.destination);q.start();const m=await o.startRendering(),d=m.getChannelData(0),W=480;
 let pico=0;for(const v of d)pico=Math.max(pico,Math.abs(v));if(pico<.004)throw new Error("silencio");
 const k=Math.max(.012,pico*.05);let a=0,z=d.length;const alto=i=>{for(let j=i;j<Math.min(d.length,i+W);j++)if(Math.abs(d[j])>k)return true};while(a<z-W&&!alto(a))a+=W;while(z-W>a&&!alto(z-W))z-=W;a=Math.max(0,a-3600);z=Math.min(d.length,z+4800,a+MAX*24000);
 const n=z-a,x=new AudioBuffer({numberOfChannels:1,length:n,sampleRate:24000}),y=x.getChannelData(0),g=Math.min(8,.89/pico);for(let i=0;i<n;i++)y[i]=d[a+i]*g;
 const P=[];for(let i=0;i<N;i++){let s=0,e0=Math.floor(n*i/N),e1=Math.max(e0+1,Math.floor(n*(i+1)/N));for(let j=e0;j<e1;j++)s+=y[j]*y[j];P.push(Math.sqrt(s/(e1-e0)))}const M=Math.max(...P,1e-4);
 return{blob:await mp3(y),seg:Math.max(.1,Math.round(n/2400)/10),onda:P.map(v=>Math.min(9,Math.round(9*Math.sqrt(v/M)))).join("")}}
function para(){if(!R)return;clearInterval(R.t);R.st&&R.st.getTracks().forEach(t=>t.stop());R.ctx&&R.ctx.close().catch(()=>{});R=null}
function limpia(){para();calla0();const c=caja();if(!c)return;c.classList.remove("graba");const o=c.querySelector(".vco");o&&o.remove();vozMic(c.querySelector(".vcvz"));const t=c.querySelector("textarea");t&&t.oninput&&t.oninput()}
const calla0=()=>{if(au){au.pause();au=null}if(sona){const b=document.querySelector(`[data-voz="${sona}"] button`);if(b)b.innerHTML=ic("play");sona=null}};
async function suena(id,url){calla();if(sona===id&&au){if(au.paused){await au.play()}else au.pause();return}calla0();sona=id;const a=au=new Audio(url);mediaOwn(a,comTx("voz"));const p=()=>{const c=document.querySelector(`[data-voz="${id}"]`);if(!c)return;c.querySelector("button").innerHTML=ic(a.paused?"play":"pause");const I=c.querySelectorAll(".vcon i"),k=a.duration?a.currentTime/a.duration*I.length:0;I.forEach((x,i)=>x.classList.toggle("y",i<k))};
 ["play","pause","timeupdate"].forEach(e=>a.addEventListener(e,p));a.addEventListener("ended",()=>{a.currentTime=0;p()});await a.play()}
Object.assign(A,{
 vozrec:async()=>{if(R)return;calla();calla0();const c=caja();R={};const yo=R;try{const st=await micStream("nota");if(R!==yo||!c.isConnected){st.getTracks().forEach(t=>t.stop());return}const r=micRecorder(st,micMime()),ch=[];R.st=st;R.r=r;R.i=Date.now();
   const C=window.AudioContext||window.webkitAudioContext,x=R.ctx=new C(),an=x.createAnalyser();an.fftSize=512;x.createMediaStreamSource(st).connect(an);const D=new Uint8Array(512);
   r.ondataavailable=e=>e.data.size&&ch.push(e.data);r.onstop=async()=>{para();const o=c.querySelector(".vco");try{const v=await prepara(new Blob(ch,{type:r.mimeType}));v.url=URL.createObjectURL(v.blob);yo.v=c._v=v;if(!o)return;o.outerHTML=`<div class="vco" data-voz="previa"><button data-a="vozno" aria-label="${esc(comTx("delB"))}">${ic("trash")}</button><button data-a="vozplay" data-v="previa" aria-label="${esc(comTx("voz"))}">${ic("play")}</button><span class="vcon">${onda(v.onda)}</span><time>${mmss(v.seg)}</time></div>`;c.querySelector(".vcvz").innerHTML=`<button data-a="vozenv" aria-label="${esc(comTx("env"))}">${ic("send")}</button>`}catch(e){limpia();msgErr(pct("trackFail"))}};
   c.classList.add("graba");c.insertAdjacentHTML("afterbegin",`<div class="vco"><span class="vcon">${onda("0".repeat(N))}</span><time>0:00</time></div>`);c.querySelector(".vcvz").innerHTML=`<button data-a="vozfin" aria-label="■">${ic("stop")}</button>`;const I=[...c.querySelectorAll(".vcon i")],T=c.querySelector(".vco time");
   R.t=setInterval(()=>{if(!c.isConnected){try{r.onstop=null;r.stop()}catch(e){}para();return}an.getByteTimeDomainData(D);let m=0;for(const v of D)m=Math.max(m,Math.abs(v-128));for(let i=0;i<I.length-1;i++)I[i].style.height=I[i+1].style.height;I[I.length-1].style.height=Math.min(100,14+m*1.6)+"%";const s=(Date.now()-yo.i)/1000;T.textContent=mmss(s);if(s>=MAX)A.vozfin()},90);r.start()}
  catch(e){limpia();msgErr(e&&e.name==="NotAllowedError"&&t("micNo")!=="micNo"?t("micNo"):pct("errGen"))}},
 vozfin:()=>{if(R&&R.r&&R.r.state!=="inactive")R.r.stop()},
 vozno:()=>limpia(),
 vozenv:async()=>{const c=caja(),v=c&&c._v;if(!v)return;const b=c.querySelector("[data-a=vozenv]");b.disabled=true;if(await comManda({datos:await b64(v.blob),seg:v.seg,onda:v.onda})){c._v=null;limpia()}else b.disabled=false},
 vozplay:async(id,v)=>{try{if(v==="previa"){await suena(v,caja()._v.url);return}let u=mem.get(v);if(!u){const r=await pcCli().from("private_collab_voces").select("datos").eq("comentario_id",v).maybeSingle();if(r.error||!r.data)throw 0;const s=atob(r.data.datos),q=new Uint8Array(s.length);for(let i=0;i<s.length;i++)q[i]=s.charCodeAt(i);u=URL.createObjectURL(new Blob([q],{type:"audio/mpeg"}));mem.set(v,u)}await suena(v,u)}catch(e){msgErr(pct("trackFail"))}}
});
const m0=A.mclose;if(m0)A.mclose=function(){para();if(au&&au.paused)calla0();return m0.apply(this,arguments)};
})();
}).call(window)}catch(e){setTimeout(()=>{throw e})}
