(()=>{"use strict";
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
