/* Ecosistema: las redes del artista reunidas en su perfil público. YouTube lleva nuestro diseño (datos de la función
   eco-youtube); TikTok, Instagram, Spotify, Apple Music y SoundCloud salen en su propio recuadro oficial, sin cargar
   código suyo en la app. Las cifras son siempre de cada red: nunca se suman entre ellas. */
(function(){
const X=window.ECOX;if(!X)return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const T={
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
window.ecoOrd=orden;
/* viaja dentro de profiles.trophies: no necesita columna nueva */
window.ecoPay=a=>{const ig=a.socon_ig===false?[]:[...new Set(igL(a.soc_igp).map(igCod).filter(Boolean))].slice(0,3);return ig.length||a.socord?{ig,o:a.socord?1:0}:null};

/* ---------- editor ---------- */
window.ecoEd=a=>{const O=orden(a),lleno=k=>!!String(a["soc_"+k]||"").trim();let n=0;const prim=O.find(lleno);
 return `<div class="soced ecoed"><p class="mut">${x("en")}</p>${O.map(k=>{const v=a["soc_"+k]||"",on=a["socon_"+k]!==false,N=E(nom(k));if(v&&on)n++;
  return `<div class="ecof"><div class="socr${v?"":" emp"}${on?"":" off"}"><span class="soci">${X.socSvg(k)}</span><label class="ecol"><b>${N}<small>${x(k==="yt"||k==="tt"?"solo":DEN.includes(k)&&k!=="ig"?"aqui":"enl")}</small></b><input data-i="art:soc_${k}" value="${E(v)}" dir="ltr" placeholder="${k==="sp"||k==="am"||k==="web"?"https://…":"@"+E(X.px2("socUser"))}" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="url"></label>${v&&k!==prim?`<button type="button" class="ecoup" data-a="ecoup" data-v="${k}" aria-label="${E(x("up",{r:nom(k)}))}">${icn("down")}</button>`:""}<button type="button" class="socsw${on?" on":""}" data-a="socon" data-v="${k}" role="switch" aria-checked="${on}" aria-label="${E(X.px2("socShow"))} ${N}"><i></i></button></div>${k==="ig"&&v&&on?`<div class="ecoig"><span class="mut">${x("ig")}</span>${campos({at:'data-i="art:soc_igp"',v:a.soc_igp,n:3,l:240,sep:"\n",ph:"https://instagram.com/p/…",add:x("igp"),lab:x("ig")})}<p class="mut ecomal" aria-live="polite"${mal(a)?"":" hidden"}>${x("igm")}</p></div>`:""}</div>`}).join("")}${n>6?`<p class="mut">${x("mx")}</p>`:""}</div>`};
window.ecoTit=()=>x("et");
const icn=(n,c)=>{try{return ic(n,c)}catch(e){return ""}};
const mal=a=>igL(a.soc_igp).some(u=>!igCod(u));
document.addEventListener("input",e=>{const i=e.target.dataset&&e.target.dataset.i;if(!i||i.indexOf("art:soc_")!==0)return;
 if(i==="art:soc_igp"){const m=document.querySelector(".ecomal");if(m)m.hidden=!mal({soc_igp:e.target.value});return}
 const r=e.target.closest(".socr");if(r)r.classList.toggle("emp",!e.target.value.trim())});
/* al salir del campo aparecen las flechas y, en Instagram, las publicaciones */
document.addEventListener("change",e=>{const i=e.target.dataset&&e.target.dataset.i;if(!i||!/^art:soc_(?!igp)/.test(i))return;setTimeout(()=>{const f=document.activeElement;if(!f||!/^(INPUT|TEXTAREA)$/.test(f.tagName))render()},60)});
Object.assign(A,{ecoup:(id,v)=>{const a=S.artist,O=orden(a),i=O.indexOf(v);let j=i-1;while(j>0&&!String(a["soc_"+O[j]]||"").trim())j--;if(j<0)return;O.splice(i,1);O.splice(j,0,v);a.socord=O.join(",");save();render();
 const b=document.querySelector(`[data-a="ecoup"][data-v="${v}"]`)||document.querySelector(`[data-a="socon"][data-v="${v}"]`);if(b)b.focus({preventScroll:true});try{window.lyricPubQ&&window.lyricPubQ()}catch(e){}}});

/* ---------- perfil público ---------- */
const flecha='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9.5 8H16v6.5"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.2v11.6l9.4-5.8z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const abre=(u,tx)=>`<a class="ecoab" href="${E(u)}" target="_blank" rel="noopener noreferrer nofollow">${E(tx)}${flecha}</a>`;
const marco=(src,t,al,cl)=>`<div class="emarco${cl?" "+cl:""}"><iframe src="${E(src)}" title="${E(t)}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" allowfullscreen style="height:${al}px"></iframe></div>`;
const usr=u=>{try{const q=decodeURIComponent(new URL(u).pathname).split("/").filter(Boolean);const h=(q[0]||"").replace(/^@/,"");return /^[\w.·-]{2,40}$/.test(h)&&!/^(channel|user|c|artist|intl-\w+|share)$/.test(h)?"@"+h:X.hostOf(u)}catch(e){return X.hostOf(u)}};
const tarj=(k,u)=>`<a class="ecotj" href="${E(u)}" target="_blank" rel="noopener noreferrer nofollow"><span class="ecoic">${X.socSvg(k)}</span><span class="sm1"><b>${E(usr(u))}</b><span class="mut">${E(x("ab",{r:nom(k)}))}</span></span>${flecha}</a>`;
const pie=(k,u,iz)=>`<div class="ecopie"><span>${iz||""}</span>${abre(u,x("ab",{r:nom(k)}))}</div>`;
const ttH=u=>(/^https:\/\/(?:www\.|m\.)?tiktok\.com\/@([\w.]{2,30})\/?(?:[?#]|$)/i.exec(u)||[])[1];
const scU=u=>(/^https:\/\/(?:www\.|m\.)?soundcloud\.com\/([\w-]{2,60})\/?(?:[?#]|$)/i.exec(u)||[])[1];
const inc=u=>{const h=scU(u);return h?{src:"https://w.soundcloud.com/player/?url="+encodeURIComponent("https://soundcloud.com/"+h)+"&color=%23f0b46a&auto_play=false&visual=false&show_comments=false",h:380}:X.embedOf(u)};
/* ¿esta red enseña algo dentro, o solo se puede abrir? */
const vive=(k,u,ig)=>k==="yt"?!!X.embedOf(u)||/youtube\.com\/(@|channel\/|user\/)/.test(u):k==="tt"?!!ttH(u):k==="ig"?ig.length>0:!!inc(u);
const DAT=new Map();
const ytDat=h=>{const g=DAT.get(h);if(g&&Date.now()-g.t<6e5)return g.p;const p=(async()=>{const {data,error}=await X.cli().functions.invoke("eco-youtube",{body:{handle:h}});if(error||!data||!data.ok)throw 0;return data.datos?Object.assign({leido:data.at},data.datos):null})();DAT.set(h,{t:Date.now(),p});p.catch(()=>DAT.delete(h));return p};
const mini=(id,g)=>`https://i.ytimg.com/vi/${id}/${g?"hqdefault":"mqdefault"}.jpg`,vOk=v=>v&&/^[\w-]{6,20}$/.test(v.id);
const panta=v=>{const et=E(x("pl")+": "+v.titulo),cu=`<span class="im"><img src="${mini(v.id,1)}" alt="" decoding="async"></span><span class="pl">${PLAY}</span><span class="tx"><span><b dir="auto">${E(v.titulo)}</b><small>${E(may(hace(v.at)))}</small></span>${v.dur?`<i>${mmss(v.dur)}</i>`:""}</span>`;
 return v.inc===false?`<a class="epant" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer" aria-label="${et}">${cu}</a>`:`<button type="button" class="epant" data-yv="${v.id}" aria-label="${et}">${cu}</button>`};
const ytPinta=(c,u,d)=>{const L=(d.lista||[]).filter(vOk),C=[[d.subs,"subs"],[d.visitas,"vis"],[d.videos,"vid"]].filter(q=>typeof q[0]==="number");
 if(!L.length&&!C.length){c.innerHTML=tarj("yt",u);return}
 c.innerHTML=`<div class="ecov">${L[0]?panta(L[0]):""}</div>${C.length?`<div class="ecif" style="--n:${C.length}">${C.map(q=>`<div><b>${E(num(q[0]))}</b><small>${x(q[1])}</small></div>`).join("")}</div>`:""}${L.length>1?`<div class="emas">${L.slice(1,3).map(v=>v.inc===false?`<a class="em1" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer">${minis(v)}</a>`:`<button type="button" class="em1" data-yv="${v.id}">${minis(v)}</button>`).join("")}</div>`:""}<div class="ecopie"><span>${x("dat")} · ${E(hace(d.leido))}</span>${abre(/^UC[\w-]{22}$/.test(d.id)?"https://www.youtube.com/channel/"+d.id:u,x("can"))}</div>`};
const minis=v=>`<span class="m"><img src="${mini(v.id)}" alt="" loading="lazy" decoding="async"></span><b dir="auto">${E(v.titulo)}</b>${v.visitas!=null?`<small>${E(cor(v.visitas))} ${x("vis")}</small>`:""}`;
const toca=(c,id)=>{const e=X.embedOf("https://youtu.be/"+id),v=c.querySelector(".ecov");if(!e||!v)return;X.sonLibre();v.innerHTML=`<div class="epant vivo">${X.ytFrame(Object.assign({},e,{src:e.src+"?autoplay=1"}))}</div>`;
 const r=v.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)v.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};
/* Instagram dice cuánto mide su recuadro */
addEventListener("message",e=>{if(e.origin!=="https://www.instagram.com")return;let d=e.data;if(typeof d==="string")try{d=JSON.parse(d)}catch(q){return}const h=d&&d.type==="MEASURE"&&d.details&&+d.details.height;if(!(h>120&&h<2400))return;
 document.querySelectorAll(".emarco.ig iframe").forEach(f=>{if(f.contentWindow===e.source)f.style.height=Math.ceil(h)+"px"})});
const pinta=(c,k,u,p,ig,i)=>{c.dataset.k=k;
 if(k==="yt"){const e=X.embedOf(u);if(e){c.innerHTML=`<div class="epant vivo">${X.ytFrame(e)}</div>`+pie(k,u);return}
  if(!vive(k,u,ig)){c.innerHTML=tarj(k,u);return}
  c.innerHTML='<div class="epant espera"></div><div class="ecif espera"></div>';ytDat(p.handle).then(d=>{if(c.isConnected&&c.dataset.k==="yt")d?ytPinta(c,u,d):c.innerHTML=tarj(k,u)}).catch(()=>{if(c.isConnected&&c.dataset.k==="yt")c.innerHTML=tarj(k,u)});return}
 if(k==="tt"&&ttH(u)){c.innerHTML=marco("https://www.tiktok.com/embed/@"+ttH(u)+"?lang="+loc(),"TikTok",560)+pie(k,u);return}
 if(k==="ig"&&ig.length){i=Math.max(0,Math.min(ig.length-1,i|0));c.innerHTML=marco("https://www.instagram.com/"+ig[i]+"/embed/captioned/","Instagram",640,"ig")+pie(k,u,ig.length>1?`<span class="econav"><button type="button" data-ig="${i-1}" aria-label="${E(x("an"))}"${i?"":" disabled"}>${icn("next","flip")}</button><span aria-live="polite">${x("de",{a:i+1,b:ig.length})}</span><button type="button" data-ig="${i+1}" aria-label="${E(x("si"))}"${i<ig.length-1?"":" disabled"}>${icn("next","flip")}</button></span>`:"");return}
 const e=(k==="sp"||k==="am"||k==="sc")&&inc(u);c.innerHTML=e?marco(e.src,nom(k),e.h)+pie(k,u):tarj(k,u)};
/* redes que caben aquí; el resto (X, Facebook, web) sigue con su icono en la cabecera */
const redes=p=>{if(p.account_type==="listener")return [];const eco=(p.trophies&&p.trophies.eco)||{},ig=(Array.isArray(eco.ig)?eco.ig:[]).filter(c=>/^(p|reel|tv)\/[\w-]{5,40}$/.test(c)).slice(0,3),v=new Set();
 let L=(Array.isArray(p.links)?p.links:[]).map(X.safeUrl).filter(Boolean).map(u=>[X.socOf(u),u]).filter(q=>DEN.includes(q[0])&&!v.has(q[0])&&v.add(q[0]));
 if(!eco.o)L.sort((a,b)=>BASE.indexOf(a[0])-BASE.indexOf(b[0]));
 L=L.filter(q=>vive(q[0],q[1],ig)).concat(L.filter(q=>!vive(q[0],q[1],ig)));return L.some(q=>vive(q[0],q[1],ig))?Object.assign(L,{ig}):[]};
window.ecoTiene=(p,u)=>redes(p).some(q=>q[1]===u);
window.ecoPinta=(p,box)=>{if(!box)return;const L=redes(p);if(!L.length){box.remove();return}
 box.className="eco";box.innerHTML=`<h3>${x("t")}</h3><p class="sub mut">${E(x("s",{n:p.name||p.handle}))}</p>${L.length>1?`<div class="esel"><div class="esc" role="tablist" aria-label="${x("t")}">${L.map((q,i)=>`<button type="button" class="esr${i?"":" luce"}" role="tab" aria-selected="${!i}" tabindex="${i?-1:0}" data-n="${i}">${X.socSvg(q[0])}<b>${E(nom(q[0]))}</b></button>`).join("")}</div></div>`:""}<div class="ecop" role="tabpanel"></div>`;
 const c=box.querySelector(".ecop"),B=[...box.querySelectorAll(".esr")];let act=0;
 const ve=n=>{if(n===act&&c.innerHTML)return;act=n;B.forEach((b,i)=>{const s=i===n;b.classList.toggle("luce",s);b.setAttribute("aria-selected",s);b.tabIndex=s?0:-1});if(B[n]){const s=B[n].parentNode;if(s.scrollWidth>s.clientWidth)s.scrollTo({left:B[n].offsetLeft-(s.clientWidth-B[n].offsetWidth)/2,behavior:"smooth"})}pinta(c,L[n][0],L[n][1],p,L.ig)};
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.n)ve(+b.dataset.n);else if(b.dataset.yv)toca(c,b.dataset.yv);else if(b.dataset.ig)pinta(c,"ig",L[act][1],p,L.ig,+b.dataset.ig)});
 box.addEventListener("keydown",e=>{if(!e.target.classList.contains("esr")||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const d=(e.key==="ArrowRight"?1:-1)*(li()===3?-1:1),n=(act+d+L.length)%L.length;ve(n);B[n].focus()});
 /* el contenido se pide cuando la sección está a punto de verse */
 if("IntersectionObserver" in window){const o=new IntersectionObserver(q=>{if(q.some(z=>z.isIntersecting)){o.disconnect();if(!c.innerHTML)ve(act)}},{rootMargin:"300px"});o.observe(box)}else ve(0)};
})();
