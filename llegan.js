/* De qué red llega la gente. Cada artista ve cuántas visitas recibe su perfil desde cada sitio y copia un enlace propio para cada red;
   el dueño ve el total de la app. Solo se suma uno por día y dispositivo: nunca se guarda quién. Con «No rastrear» no se cuenta nada. */
(function(){
"use strict";
const X=window.ECOX;if(!X||typeof S==="undefined")return;
const T={
 t:["Llegan a tu perfil desde…, últimos 30 días","People reach your profile from…, last 30 days","访客来自……，近 30 天","يصلون إلى ملفك من…، آخر 30 يومًا","Datang ke profilmu dari…, 30 hari terakhir","On arrive sur ton profil depuis…, 30 derniers jours"],
 v:["Aún nadie. Pon en cada red su enlace y aquí verás cuál te trae más gente.","Nobody yet. Put each network’s own link in its bio and you’ll see here which one brings you more people.","暂无访客。在每个平台放上专属链接，这里会显示哪个平台带来更多人。","لا أحد بعد. ضع في كل شبكة رابطها الخاص وسترى هنا أيها يجلب لك أشخاصًا أكثر.","Belum ada. Pasang tautan khusus di tiap jaringan dan lihat di sini mana yang paling banyak membawa orang.","Personne pour l’instant. Mets dans chaque réseau son propre lien et tu verras ici lequel t’amène le plus de monde."],
 e:["Tu enlace para cada red","Your link for each network","各平台专属链接","رابطك لكل شبكة","Tautanmu untuk tiap jaringan","Ton lien pour chaque réseau"],
 h:["Toca una y pega el enlace en tu biografía. Todos llevan a tu perfil.","Tap one and paste the link in your bio. They all lead to your profile.","点按一个并将链接粘贴到你的简介中。所有链接都指向你的主页。","اضغط على واحدة وألصق الرابط في نبذتك. كلها تقود إلى ملفك.","Ketuk salah satu lalu tempel tautannya di biomu. Semuanya menuju profilmu.","Touches-en un et colle le lien dans ta bio. Ils mènent tous à ton profil."],
 c:["Enlace para {n} copiado","Link for {n} copied","已复制 {n} 的链接","تم نسخ رابط {n}","Tautan untuk {n} disalin","Lien pour {n} copié"],
 g:["De dónde llega la gente","Where people come from","访客来源","من أين يأتي الناس","Dari mana orang datang","D’où viennent les gens"],
 gv:["Aún no hay datos.","No figures yet.","暂无数据。","لا توجد أرقام بعد.","Belum ada data.","Pas encore de chiffres."],
 ge:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible."],
 bu:["Buscadores","Search engines","搜索引擎","محركات البحث","Mesin pencari","Moteurs de recherche"],ia:["Asistentes de IA","AI assistants","AI 助手","مساعدو الذكاء الاصطناعي","Asisten AI","Assistants IA"],ot:["Otras webs","Other sites","其他网站","مواقع أخرى","Situs lain","Autres sites"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<6?i:0},x=(k,o)=>T[k][li()].replace("{n}",()=>o||"");
const NOM={ig:"Instagram",tt:"TikTok",yt:"YouTube",wa:"WhatsApp",fb:"Facebook",x:"X",sp:"Spotify",sc:"SoundCloud",am:"Apple Music",tg:"Telegram"},nom=k=>NOM[k]||x(T[k]?k:"ot");
const HOST=[["ig",/(^|\.)instagram\.com$/],["tt",/(^|\.)tiktok\.com$/],["yt",/(^|\.)(youtube\.com|youtu\.be)$/],["wa",/(^|\.)(whatsapp\.com|wa\.me)$/],["fb",/(^|\.)(facebook\.com|fb\.com|fb\.me)$/],["x",/^(t\.co|(.*\.)?(x|twitter)\.com)$/],["sp",/(^|\.)spotify\.com$/],["sc",/(^|\.)soundcloud\.com$/],["am",/^music\.apple\.com$/],["tg",/(^|\.)(t\.me|telegram\.(org|me))$/],
 ["ia",/^(chatgpt\.com|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|(www\.)?perplexity\.ai)$/],["bu",/(^|\.)(google\.[a-z.]{2,6}|bing\.com|duckduckgo\.com|ecosia\.org|yahoo\.com|baidu\.com|yandex\.[a-z]{2,3})$/]];
const APP=[["ig",/Instagram|Barcelona/i],["tt",/TikTok|musical_ly|BytedanceWebview/i],["fb",/FBAN|FBAV/i],["wa",/WhatsApp/i],["tg",/Telegram/i]];
/* manda el enlace; si no dice nada, la página de la que viene; si tampoco, la app que lo ha abierto */
const de=()=>{const q=new URLSearchParams(location.search),d=(q.get("de")||"").toLowerCase();if(NOM[d])return d;
 /* r: de dónde venía quien ha pasado por el enlace corto */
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
/* en el editor del ecosistema, debajo de los toques */
let D=null,at=0;
window.lleganPinta=async()=>{const c=document.querySelector(".ecoll");if(!c||!S.artist||!S.artist.handle||!S.artist.pub)return;
 const pinta=()=>{const d=document.querySelector(".ecoll");if(!d)return;const L=orden(D||{});
  d.innerHTML=`<b class="flt">${x("e")}</b><p class="mut">${x("h")}</p><div class="ecoen">${["ig","tt","yt","wa"].map(k=>`<button type="button" class="pill" data-a="llcopia" data-v="${k}">${NOM[k]}</button>`).join("")}</div>${D?`<div class="ecoto"><b class="flt">${x("t")}</b>${L.length?barras(L):`<p class="mut">${x("v")}</p>`}</div>`:""}`};
 pinta();if(typeof UID==="undefined"||!UID||!X.cli()||D&&Date.now()-at<3e5)return;
 try{const r=await X.cli().from("llegadas").select("de,n").eq("user_id",UID).gte("dia",new Date(Date.now()-29*864e5).toISOString().slice(0,10));if(r.error)return;D={};(r.data||[]).forEach(q=>D[q.de]=(D[q.de]||0)+q.n);at=Date.now();pinta()}catch(e){}};
A.llcopia=async(id,v)=>{if(!NOM[v])return;const u=X.linkOf(S.artist.handle,"eco=1&de="+v);try{await navigator.clipboard.writeText(u);msgOk(x("c",NOM[v]))}catch(e){msg(u)}};
/* para el dueño: el total de la app, junto al recuento de la guía */
let G=null;const cg=()=>G==="e"?`<p class="mut">${x("ge")}</p>`:!G?`<p class="mut grw"><i class="ucw"></i></p>`:orden(G).length?barras(orden(G)):`<p class="mut">${x("gv")}</p>`;
const pp=window.primPanel;if(pp)window.primPanel=()=>{const h=pp();if(!h)return h;setTimeout(async()=>{try{const r=await X.cli().rpc("llegada_resumen");if(r.error)throw 0;G={};(r.data||[]).forEach(q=>G[q.de]=+q.n)}catch(e){if(!G)G="e"}const c=document.getElementById("llx");if(c)c.innerHTML=cg()},0);
 return h+`<div class="card bkc"><b>${x("g")}</b><div id="llx" class="ecoto" aria-live="polite">${cg()}</div></div>`};
})();
