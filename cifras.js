(()=>{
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
