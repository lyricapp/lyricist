(()=>{"use strict";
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
