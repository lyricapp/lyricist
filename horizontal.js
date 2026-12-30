/* Móvil tumbado: al girar se recoloca todo de una vez, y el reproductor se guarda con un toque para ganar alto. El aspecto está en
   horizontal.css; HZ() dice si el móvil está tumbado (index.html). */
(()=>{try{
const B=document.body,pl=document.getElementById("player");
/* espacio que ocupa la pieza: fuera, su alto; guardada o en una canción (va a un lado), nada */
const f0=fit;fit=function(){const r=f0.apply(this,arguments);const h=HZ(),on=h&&!!S.phid&&!pl.hidden&&B.classList.contains("lqon");
  /* la canción a la vista (no Explorar por encima): el reproductor va en la columna de los mandos */
  /* escuchando una canción pública: igual, bajo lo que suena */
  const pu=h&&B.classList.contains("xpov")&&!!document.querySelector("#publ:not([inert])");if(B.classList.contains("hzl")!==pu)B.classList.toggle("hzl",pu);
  /* si suena el recuadro de una plataforma, sus mandos ya están a la vista: el nuestro no lo pisa */
  const ex=pu&&!!(XT&&XT._ext)&&!!document.querySelector("#publ .pldk:not([hidden]) iframe");if(B.classList.contains("hzx")!==ex)B.classList.toggle("hzx",ex);
  const ed=h&&(pu||V.name==="song"&&!B.classList.contains("exon")||B.classList.contains("pmod"));if(B.classList.contains("edl")!==ed)B.classList.toggle("edl",ed);
  if(B.classList.contains("hzh")!==on)B.classList.toggle("hzh",on);
  if(h){const v=B.classList.contains("lqon")&&!on&&!ed?pl.offsetHeight+12:0,e=document.documentElement.style,a=document.getElementById("app").style;
    if(fit.$pz!==v||e.getPropertyValue("--pd")!==v+"px"){fit.$pz=v;e.setProperty("--pd",v+"px")}
    const p=v+22+"px";if(a.paddingBottom!==p)a.paddingBottom=p}
  return r};
const guarda=v=>{S.phid=v;if(v)S.prest=false;save();fit();try{hap("paso")}catch(e){}};
document.addEventListener("click",e=>{if(!HZ()||!e.target.closest)return;const o=e.target.closest("#lqhide"),t=!o&&e.target.closest("#lqtab");if(!o&&!t)return;
  e.preventDefault();e.stopImmediatePropagation();guarda(!!o)},true);
const apa=()=>{const q=HZ()&&V.name==="song"&&/^(style|tags|rhyme|sheets)$/.test(V.pn||"");if(B.classList.contains("hzp")!==q)B.classList.toggle("hzp",q);
  const c=HZ()&&V.name==="song"&&!!document.querySelector("#hl .bt>.pcbar");if(B.classList.contains("hzc")!==c)B.classList.toggle("hzc",c)};
{const p0=A.pn;A.pn=function(){const r=p0.apply(this,arguments);apa();return r};const r0=render;render=function(){const r=r0.apply(this,arguments);apa();return r}}
/* girar: barra, reproductor y cabecera cambian de sitio juntos, con un fundido corto; la hoja no pierde el verso por el que iba */
const gira=()=>{const tw=document.querySelector(".paper .tw"),k=tw&&tw.scrollHeight>tw.clientHeight?tw.scrollTop/(tw.scrollHeight-tw.clientHeight):null;
  try{bar()}catch(e){}try{fit()}catch(e){}apa();dispatchEvent(new Event("resize"));
  requestAnimationFrame(()=>{try{fit()}catch(e){}if(k!=null&&tw.isConnected)tw.scrollTop=k*(tw.scrollHeight-tw.clientHeight)});
  if(!RMQ.matches)["#bar","#player","#app"].forEach(q=>{const e=document.querySelector(q);if(e&&e.animate)e.animate([{opacity:0},{opacity:1}],{duration:260,easing:"ease-out"})})};
HZQ.addEventListener?HZQ.addEventListener("change",gira):HZQ.addListener(gira);
let ex="";new MutationObserver(()=>{const e=B.classList.contains("exon")+"|"+B.classList.contains("pmod")+"|"+B.classList.contains("xpov");if(e===ex)return;ex=e;if(HZ())fit()}).observe(B,{attributes:true,attributeFilter:["class"]});
if(HZ())gira();
/* al abrir una plataforma, a la vista desde arriba */
document.addEventListener("click",e=>{if(HZ()&&e.target.closest&&e.target.closest("#publ .plr[data-pl]"))document.getElementById("publ").scrollTo({top:0,behavior:RMQ.matches?"auto":"smooth"})});
/* ---- Atril ----
   La letra sola y en grande, para cantar leyendo. Con beat, avanza al paso de la canción: del primer verso al último en lo que
   dura. Sin beat, a un paso tranquilo. El dedo manda siempre: al soltar sigue desde donde se deja. El tamaño, con dos dedos. */
const TX={n:["Atril","Prompter","提词器","الملقّن","Prompter","Prompteur"],no:["Escribe algo y aquí podrás cantarlo en grande.","Write something and sing it big here.","先写点歌词，就能在这里放大演唱。","اكتب شيئًا لتغنّيه هنا بخط كبير.","Tulis sesuatu, lalu nyanyikan di sini dengan huruf besar.","Écris quelque chose et chante-le ici en grand."],
 v:["Velocidad","Speed","速度","السرعة","Kecepatan","Vitesse"],cd:["Cambiar a deslizante","Switch to slider","切换为滑块","التبديل إلى شريط التمرير","Ganti ke penggeser","Passer au curseur"],cb:["Cambiar a botones","Switch to buttons","切换为按钮","التبديل إلى الأزرار","Ganti ke tombol","Passer aux boutons"],
 pi:["Colorear la letra","Colour the lyrics","给歌词上色","تلوين الكلمات","Warnai lirik","Colorer les paroles"],li:["Listo","Done","完成","تم","Selesai","Terminé"],
 pa:["Toca un verso o desliza sobre unas palabras","Tap a line or slide across words","点一行，或在词上滑动","المس سطرًا أو مرّر على كلمات","Ketuk baris atau geser pada kata","Touche un vers ou glisse sur des mots"],
 fu:["Mi fuente","My font","我的字体","خطي","Font saya","Ma police"],ri:["Rimas","Rhymes","押韵","القوافي","Rima","Rimes"],pp:["Por partes","By section","按段落","حسب الأجزاء","Per bagian","Par parties"],
 vo:["Voces","Voices","声部","الأصوات","Suara","Voix"],qu:["Quitar","Clear","清除","مسح","Hapus","Effacer"],de:["Deshacer","Undo","撤销","تراجع","Urungkan","Annuler"],co:["Color","Colour","颜色","لون","Warna","Couleur"],
 p:["Reproducir o pausar","Play or pause","播放或暂停","تشغيل أو إيقاف مؤقت","Putar atau jeda","Lecture ou pause"]},x=k=>TX[k][S.lang|0]||TX[k][0];
/* Colores del Atril: son tuyos y solo para cantar; no tocan la hoja ni lo publicado. Se guardan por hoja en S.km junto al texto con el
   que se pintaron: si luego cambias la letra, se recolocan solos. m: [desde, hasta, color]. */
const KMN=["tChorus","tVerse","tBridge","tIntro",0,0,0],KMC=["#f0a13c","#5f9fe0","#a884e6","#62b57c","#e87a9d","#35b3ab","#c9a94e"],
 KMR=[/estribillo|\bcoro\b|chorus|hook|refr[aá]in|reff|副歌|لازمة/i,/estrofa|verso|verse|couplet|bait|主歌|مقطع/i,/puente|bridge|pont|pre|桥|جسر/i,/intro|outro|inter|尾奏|前奏|مقدمة|ختام/i],
 kmLee=(id,tx)=>{const e=(S.km||{})[id];if(!e||!Array.isArray(e.m)||typeof e.t!=="string")return[];const m=e.m.filter(r=>Array.isArray(r)&&r[1]>r[0]&&KMC[r[2]]).map(r=>({a:r[0],b:r[1],k:r[2]}));
  return(e.t===tx?m:fmtMove(m,e.t,tx)).filter(r=>r.b>r.a&&r.a>=0&&r.b<=tx.length)},
 kmPon=(id,tx,m)=>{const K=Object.assign({},S.km);if(m.length)K[id]={t:tx,m:m.map(r=>[r.a,r.b,r.k]),at:Date.now()};else delete K[id];
  const v=Object.keys(K);if(v.length>80)v.sort((a,b)=>(K[a].at||0)-(K[b].at||0)).slice(0,v.length-80).forEach(k=>delete K[k]);S.km=K;save()},
 /* pinta de a a b con k (null borra) */
 kmSet=(m,a,b,k)=>{const o=[];m.forEach(r=>{if(r.b<=a||r.a>=b)o.push(r);else{if(r.a<a)o.push({a:r.a,b:a,k:r.k});if(r.b>b)o.push({a:b,b:r.b,k:r.k})}});if(k!=null)o.push({a,b,k});o.sort((x,y)=>x.a-y.a);
  const z=[];o.forEach(r=>{const u=z[z.length-1];if(u&&u.k===r.k&&u.b===r.a)u.b=r.b;else z.push(r)});return z};
/* La letra como se canta: con la fuente y el formato de tu hoja, la rima de cada verso marcada con su color y tus colores debajo.
   Un verso pintado entero se une al siguiente del mismo color en una sola franja.
   Letra compartida (D): se lee como un dúo. Lo tuyo a un lado; lo de cada otra persona al opuesto, con su color, su hilo y su púa donde
   empieza su turno. */
function atLetra(h,tx,M,D){const st=h.style||{},fu=S.atu!==0,ri=S.atr!==0,F=fu?h.fmt||[]:[],me=ri?rmeta(tx):[],L=[];let o=0;
  tx.split("\n").forEach((ln,i)=>{const q=ln.trim(),a=o+(ln.length-ln.trimStart().length);L.push({q,a,b:a+q.length,i});o+=ln.length+1});
  const trozo=(l)=>{const w=me[l.i]&&me[l.i].c>=0&&l.q.match(/(\p{L}[\p{L}'’]*)[^\p{L}]*$/u),ra=w?l.a+w.index:-1,rb=w?ra+w[1].length:-1,en=M.some(r=>r.a<=l.a&&r.b>=l.b);let s="",pos=0;
    const parte=(a,b)=>{const c=new Set([a,b]);F.forEach(r=>{c.add(r.a);c.add(r.b)});if(!en)M.forEach(r=>{c.add(r.a);c.add(r.b)});const C=[...c].filter(x=>x>=a&&x<=b).sort((x,y)=>x-y);let z="";
      for(let i=0;i<C.length-1;i++){const f=F.find(r=>r.a<=C[i]&&r.b>=C[i+1]),k=en?null:M.find(r=>r.a<=C[i]&&r.b>=C[i+1]);let y=esc(tx.slice(C[i],C[i+1]));const mr=k&&k.a!==C[i],ms=k&&k.b!==C[i+1];
        if(f)y=`<span style="${esc(runCss(Object.assign({},f,{z:0}),true)+(f.z&&st.size?"font-size:"+Math.max(.6,Math.min(1.6,f.z/st.size)).toFixed(2)+"em;":""))}">${y}</span>`;
        if(k)y=`<span class="fk${mr?" sa":""}${ms?" sz":""}" style="--fc:${KMC[k.k]}">${y}</span>`;z+=y}return z};
    /* cada palabra, una pieza: así se pinta deslizando el dedo */
    for(const m of l.q.matchAll(/\S+/gu)){const a=l.a+m.index,b=a+m[0].length;if(m.index>pos)s+=parte(l.a+pos,a);
      s+=`<span class="w" data-a="${a}" data-b="${b}">`+(ra>=a&&ra<b?parte(a,ra)+`<mark style="--c:${RH[me[l.i].c]}">${parte(ra,Math.min(b,rb))}</mark>`+(rb<b?parte(rb,b):""):parte(a,b))+"</span>";pos=m.index+m[0].length}
    return s};
  let s="",ab=null,sec=0,ul="";
  L.forEach(l=>{const k=l.q&&(M.find(r=>r.a<=l.a&&r.b>=l.b)||{}).k;if(ab!=null&&ab!==k){s+="</div>";ab=null}
    if(!l.q){s+="<hr>";return}
    if(isTag(l.q)){s+=`<p class="sec" dir="auto" data-a="${l.a}" data-b="${l.b}"${k!=null?` style="--ac:${KMC[k]}"`:""}>${esc(l.q.slice(1,-1).trim())}</p>`;if(k!=null)sec=1;else sec=2;ab=null;return}
    if(k!=null&&ab==null){s+=`<div class="fj" style="--fc:${KMC[k]}">${KMN[k]&&!sec?`<small>${esc(t(KMN[k]))}</small>`:""}`;ab=k}sec=0;
    const q=D&&D.au[l.i],c=q&&q!=="-"?D.de(q):null;
    if(c){const ini=q!==ul;ul=q;s+=`<p class="v du${c.lado?" ot":""}${ini?" ini":""}" data-q="${esc(q)}" dir="auto" style="--q:${c.col}" data-a="${l.a}" data-b="${l.b}">${ini?`<i class="pu" role="img" aria-label="${esc(c.nm)}"><i>${c.av()}</i></i>${c.mi?"":`<small dir="auto">${esc(c.nm)}</small>`}`:""}<span class="tx">${trozo(l)}</span></p>`}
    else s+=`<p class="v" dir="auto" data-a="${l.a}" data-b="${l.b}">${trozo(l)}</p>`});
  return s+(ab!=null?"</div>":"")}
const abre=()=>{if(document.getElementById("atril"))return;const s=song(),h=sheet(),tx=h.text||"",R=tx.split("\n").map(q=>q.trim());
  if(!R.some(q=>q&&!isTag(q))){msg(x("n")+": "+x("no"));return}
  const el=document.createElement("div");el.id="atril";el.className="xov";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",x("n"));if((S.lang|0)===3)el.dir="rtl";
  el.innerHTML=`<div class="lzar" aria-hidden="true"><i></i></div><div class="ats"><div class="atx"></div></div>
<p class="ath" aria-live="polite">${esc(x("pa"))}</p><button type="button" class="ib atw" aria-pressed="false" aria-label="${esc(x("pi"))}"></button>
<div class="ato"><button type="button" class="tgn" data-o="u">${esc(x("fu"))}</button><button type="button" class="tgn" data-o="r">${esc(x("ri"))}</button><button type="button" class="tgn" data-o="v">${esc(x("vo"))}</button><button type="button" class="tgn" data-o="p">${esc(x("pp"))}</button><button type="button" class="tgn" data-o="d" aria-label="${esc(x("de"))}">${ic("undo")}</button></div>
<div class="atm"><div class="atc" role="radiogroup" aria-label="${esc(x("pi"))}">${KMC.map((c,i)=>`<button type="button" role="radio" data-k="${i}" style="--fc:${c}" aria-label="${esc(KMN[i]?t(KMN[i]):x("co")+" "+(i+1))}"><i></i>${KMN[i]?`<small>${esc(t(KMN[i]))}</small>`:""}</button>`).join("")}<button type="button" role="radio" data-k="-1"><i class="go"></i><small>${esc(x("qu"))}</small></button></div><button type="button" class="xovx" aria-label="${esc(t("back"))}">${ic("x")}</button><button type="button" class="atf" data-d="1" aria-label="${esc(t("kFast"))}">${ic("plus")}</button><button type="button" class="atv"><b></b><i aria-hidden="true"></i></button><button type="button" class="atf" data-d="-1" aria-label="${esc(t("kSlow"))}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><div class="atr" role="slider" tabindex="0" aria-label="${esc(x("v"))}" aria-valuemin="0.5" aria-valuemax="2"><i class="atl"><s></s></i><i class="atk"></i></div><button type="button" class="atp" aria-label="${esc(x("p"))}">${ic("play")}</button></div>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
  const sc=el.querySelector(".ats"),ax=el.querySelector(".atx"),bp=el.querySelector(".atp"),at=el.querySelector(".atm"),out=el.querySelector(".atv"),rl=el.querySelector(".atr"),kn=rl.querySelector(".atk"),lz=rl.querySelector("s"),beat=()=>s.beats.findIndex(b=>b&&S.lib.some(l=>l.id===b)),mio=()=>!!curId&&s.beats.includes(curId);
  /* voces si hay algún verso ajeno. Tu lado es el de siempre; si no has escrito, ese lado es de quien empieza */
  const D=(()=>{if(!s._pc||!window.autDe)return null;const au=autDe(s,h,tx),V=[...new Set(R.map((q,i)=>q&&!isTag(q)?au[i]:"-").filter(q=>q&&q!=="-"))];if(!V.some(q=>q!==pcYo(s)))return null;
    const C={};V.forEach(q=>C[q]=autCara(s,q));const A=V.find(q=>C[q].mi)||V[0];V.forEach(q=>C[q].lado=q!==A);return{au,de:q=>C[q]}})();
  let P=[],M=kmLee(h.id,tx),pin=false,pk=0,Hi=[];
  /* la letra con su fuente, sus rimas y sus colores. Se rehace sin que se mueva lo que estás leyendo. */
  const pinta=()=>{const c=sc.scrollTop+sc.clientHeight*.5,r=P.find(p=>p.offsetTop+p.offsetHeight>c),d=r?r.offsetTop-sc.scrollTop:0,i=P.indexOf(r),st=h.style||{},fu=S.atu!==0;
    ax.style.fontFamily=fu?FONTS[st.font]||"":"";ax.style.fontWeight=fu?st.bold?"700":"500":"";ax.style.color=fu&&st.color||"";ax.style.textAlign=fu&&st.al||"";
    const du=D&&S.ata!==0?D:null;ax.classList.toggle("duo",!!du);ax.innerHTML=atLetra(h,tx,M,du);P=[...ax.querySelectorAll("p.v")];on=-1;if(i>=0&&P[i]){sc.scrollTop=P[i].offsetTop-d;y=sc.scrollTop}};
  let solo=false,y=0,t0=0,dedo=0,lt=now(),on=-1,raf=0,pint=null,ini=0;
  const va=()=>beat()>=0?playing&&mio():solo,
   vel=()=>{const m=P[P.length-1].offsetTop-P[0].offsetTop,d=mio()&&dur()||P.length*4;return m/Math.max(12,d)*(s.ksp||1)},
   rot=()=>{const n=(s.ksp||1).toFixed(2).replace(/0$/,"")+"×";if(out.firstChild.textContent!==n){out.firstChild.textContent=n;rl.setAttribute("aria-valuenow",s.ksp||1);rl.setAttribute("aria-valuetext",n)}el.querySelector('[data-d="1"]').disabled=(s.ksp||1)>=2;el.querySelector('[data-d="-1"]').disabled=(s.ksp||1)<=.5},
   luz=()=>{const c=sc.scrollTop+sc.clientHeight*.5;let i=P.findIndex(p=>p.offsetTop+p.offsetHeight>c);if(i<0)i=P.length-1;if(i!==on){if(P[on])P[on].classList.remove("va");P[i].classList.add("va");on=i;
     /* cambio de voz: la púa de quien entra se enciende un verso antes, y si te toca a ti, un toque en la mano */
     if(D){const n=P[i+1]&&P[i+1].matches(".ini")?P[i+1]:null,q=P[i].dataset.q;P.forEach(p=>{if(p.dataset.q){p.classList.toggle("prox",p===n);if(p.matches(".ini")){let j=P.indexOf(p),z=0;for(;j<P.length&&P[j].dataset.q===p.dataset.q;j++)if(j===i)z=1;p.classList.toggle("turno",!!z)}}});
       if(n&&va()&&!n.matches(".ot"))try{hap("firme")}catch(e){}}}},
   paso=ts=>{if(!el.isConnected||el.inert)return;raf=requestAnimationFrame(paso);const dt=t0?Math.min(.1,(ts-t0)/1000):0;t0=ts;const v=va();
    if(v!==pint){pint=v;bp.innerHTML=ic(v?"pause":"play");bp.setAttribute("aria-pressed",v)}
    const tm=now();if(mio()&&playing&&tm<lt-.5&&tm<1.5&&!dedo){sc.scrollTo({top:0,behavior:"smooth"});ini=ts+700}lt=tm;
    if(Math.abs(sc.scrollTop-y)>1.5)y=sc.scrollTop;
    if(v&&!pin&&!dedo&&ts>ini){y=Math.min(sc.scrollHeight-sc.clientHeight,y+vel()*dt);sc.scrollTop=y}
    luz()};
  pinta();rot();raf=requestAnimationFrame(paso);
  /* pintar: un toque, el verso; en el título, la parte entera; deslizando de lado, solo esas palabras */
  const bw=el.querySelector(".atw"),PIN='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5c-4 1.6-8.4 5.6-10.6 9.2l2.4 2.4c3.6-2.2 7.6-6.6 8.2-11.6z"/><path d="M9.4 13.6c-2.3-.3-4 1.2-4.2 3.3-.1 1.5-.8 2.5-2 3.1 3.2 1.1 8.6.4 8.7-3.9"/></svg>',
   ops=()=>{el.querySelectorAll("[data-o]").forEach(b=>{const k=b.dataset.o,v=k==="u"?S.atu!==0:k==="r"?S.atr!==0:k==="v"?S.ata!==0:null;if(k==="v")b.hidden=!D;if(v!==null){b.setAttribute("aria-pressed",v);b.classList.toggle("on",v)}else if(k==="p")b.hidden=!R.some(q=>isTag(q));else b.disabled=!Hi.length});
     el.querySelectorAll(".atc [data-k]").forEach(b=>{const v=+b.dataset.k===pk;b.setAttribute("aria-checked",v);b.classList.toggle("on",v)})},
   pinModo=v=>{pin=v;el.classList.toggle("pi",v);bw.innerHTML=v?ic("check"):PIN;bw.setAttribute("aria-pressed",v);bw.setAttribute("aria-label",x(v?"li":"pi"));ops();if(!v&&S.atd)modo()},
   cambia=m=>{Hi.push(M);if(Hi.length>40)Hi.shift();M=m;kmPon(h.id,tx,M);pinta();ops();try{hap("paso")}catch(e){}},
   lineas=(a,b)=>{let o=0;return tx.split("\n").map(q=>{const i=o+(q.length-q.trimStart().length),e=i+q.trim().length;o+=q.length+1;return[i,e,q.trim()]}).filter(q=>q[2]&&q[0]<b&&q[1]>a)},
   parte=a=>{const L=lineas(0,tx.length+1),i=L.findIndex(q=>q[0]===a);let j=i+1;while(j<L.length&&!isTag(L[j][2]))j++;return L.slice(i,j)},
   llena=(m,L,k)=>L.reduce((z,q)=>kmSet(z,q[0],q[1],k),m),
   toca=(L)=>{const k=pk<0?null:pk,ya=k!=null&&L.every(q=>M.some(r=>r.k===k&&r.a<=q[0]&&r.b>=q[1]));cambia(llena(M,L,ya?null:k))};
  bw.onclick=()=>pinModo(!pin);
  el.querySelector(".atc").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){pk=+b.dataset.k;ops()}});
  el.querySelector(".ato").addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled)return;const k=b.dataset.o;
    if(k==="u"){S.atu=S.atu===0?1:0;save();pinta()}else if(k==="r"){S.atr=S.atr===0?1:0;save();pinta()}
    else if(k==="v"){S.ata=S.ata===0?1:0;save();pinta()}
    else if(k==="d"){M=Hi.pop();kmPon(h.id,tx,M);pinta()}
    else{let otro=4;const V={};cambia(lineas(0,tx.length+1).filter(q=>isTag(q[2])).reduce((m,q)=>{const n=q[2].slice(1,-1).replace(/\s+\d+:\d\d$/,"").replace(/\s*\d+$/,"").trim().toLowerCase();let c=[2,0,1,3].find(i=>KMR[i].test(n));if(c===undefined)c=V[n]!==undefined?V[n]:V[n]=4+(otro++-4)%3;return llena(m,parte(q[0]),c)},M))}
    ops()});
  let ge=null;const pal=e=>{const z=document.elementFromPoint(e.clientX,e.clientY);return z&&sc.contains(z)?z.closest(".w"):null},
   marca=()=>{const a=Math.min(ge.a,ge.z),b=Math.max(ge.b,ge.y);ax.querySelectorAll(".w").forEach(w=>w.classList.toggle("pv",+w.dataset.a>=a&&+w.dataset.b<=b))};
  sc.addEventListener("pointerdown",e=>{if(!pin||ge||e.button>0)return;ge={id:e.pointerId,x:e.clientX,y0:e.clientY,p:e.target.closest("p"),w:pal(e),m:0};ax.style.setProperty("--fp",pk<0?"#8885":KMC[pk])});
  sc.addEventListener("pointermove",e=>{if(!ge||e.pointerId!==ge.id)return;const dx=Math.abs(e.clientX-ge.x),dy=Math.abs(e.clientY-ge.y0);
    if(!ge.m){if(dy>10&&dy>dx){ge=null;return}if(dx<9)return;const w=ge.w||pal(e);if(!w)return;ge.m=1;ge.a=ge.z=+w.dataset.a;ge.b=ge.y=+w.dataset.b;try{sc.setPointerCapture(e.pointerId)}catch(z){}}
    const w=pal(e);if(w){ge.z=+w.dataset.a;ge.y=+w.dataset.b}marca()});
  sc.addEventListener("pointerup",e=>{if(!ge||e.pointerId!==ge.id)return;const g=ge;ge=null;
    if(g.m){const a=Math.min(g.a,g.z),b=Math.max(g.b,g.y);cambia(lineas(a,b).filter(q=>!isTag(q[2])).reduce((m,q)=>kmSet(m,Math.max(a,q[0]),Math.min(b,q[1]),pk<0?null:pk),M))}
    else if(g.p&&g.p.isConnected){const a=+g.p.dataset.a;toca(g.p.matches(".sec")?parte(a):lineas(a,a+1))}});
  sc.addEventListener("pointercancel",()=>{if(ge){ge=null;ax.querySelectorAll(".pv").forEach(w=>w.classList.remove("pv"))}});
  sc.addEventListener("touchstart",()=>{dedo=1},{passive:true});["touchend","touchcancel"].forEach(k=>sc.addEventListener(k,e=>{if(!e.touches.length){dedo=0;ini=performance.now()+250}},{passive:true}));
  el.querySelectorAll(".atf").forEach(b=>b.onclick=()=>{s.ksp=Math.round(Math.max(.5,Math.min(2,(s.ksp||1)+b.dataset.d*.25))*100)/100;save();rot();try{hap("paso")}catch(e){}});
  /* el deslizante: 1× en el centro, la mitad y el doble en los extremos. El mando pesa: sigue al dedo amortiguado, sin rebote, se
     asienta en las marcas (cada 0,25) y al soltar se queda en el 0,05 más cercano. Dos toques lo devuelven a 1×. */
  const pq=v=>(Math.log2(v)+1)/2,qv=q=>Math.pow(2,q*2-1),MA=[.5,.75,1,1.25,1.5,1.75,2].map(pq);
  let q=pq(s.ksp||1),me=q,vq=0,mv=0,tq0=0,ag=null,rk=null,ul=0;
  const mide=()=>{const w=rl.clientWidth,h=rl.clientHeight,ve=h>w;rk={ve,l:(ve?h-kn.offsetHeight:w-kn.offsetWidth),g:ve?-1:getComputedStyle(rl).direction==="rtl"?-1:1}},
   pone=()=>{if(!rk||rk.l<=0)return;const o=(rk.g<0?1-q:q)-.5,p=o*rk.l;kn.style.transform=rk.ve?`translateY(${p}px)`:`translateX(${p}px)`;lz.style.transform=rk.ve?`translateY(${o*50}%) scaleY(${Math.abs(o)})`:`translateX(${o*50}%) scaleX(${Math.abs(o)})`},
   muesca=(a,b)=>MA.some(m=>(a<m)!==(b<m)),
   anda=ts=>{const dt=tq0?Math.min(.032,(ts-tq0)/1000):.016;tq0=ts;const a=q;if(RMQ.matches){q=me;vq=0}else for(let i=0;i<4;i++){vq+=((me-q)*190-vq*28)*dt/4;q+=vq*dt/4}
     q=Math.max(0,Math.min(1,q));const quieto=Math.abs(me-q)<.0008&&Math.abs(vq)<.004;if(quieto){q=me;vq=0}
     if(muesca(a,q))try{hap("paso")}catch(e){}
     s.ksp=Math.round(qv(q)*(quieto&&!ag?20:100))/(quieto&&!ag?20:100);pone();rot();
     if(quieto&&!ag){mv=0;save()}else if(quieto)mv=0;else mv=requestAnimationFrame(anda)},
   va2=p=>{me=Math.max(0,Math.min(1,p));if(!mv){tq0=0;mv=requestAnimationFrame(anda)}},
   iman=p=>{const m=MA.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a);return Math.abs(m-p)<.014?m:p},
   fino=p=>pq(Math.max(.5,Math.min(2,Math.round(qv(Math.max(0,Math.min(1,p)))*20)/20))),
   dedoEn=e=>{const r=rl.getBoundingClientRect(),k=rk.ve?(e.clientY-r.top-kn.offsetHeight/2)/rk.l:(e.clientX-r.left-kn.offsetWidth/2)/rk.l;return rk.g<0?1-k:k};
  rl.addEventListener("pointerdown",e=>{if(ag||e.button>0)return;mide();const p=dedoEn(e),cerca=Math.abs(p-q)*rk.l<30;ag={id:e.pointerId,d:cerca?q-p:0,x:e.clientX,y:e.clientY,m:0};try{rl.setPointerCapture(e.pointerId)}catch(z){}rl.classList.add("ag");if(!cerca)va2(iman(p))});
  rl.addEventListener("pointermove",e=>{if(!ag||e.pointerId!==ag.id)return;if(Math.hypot(e.clientX-ag.x,e.clientY-ag.y)>6)ag.m=1;if(ag.m)va2(iman(dedoEn(e)+ag.d))});
  ["pointerup","pointercancel","lostpointercapture"].forEach(k=>rl.addEventListener(k,e=>{if(!ag||e.pointerId!==ag.id)return;const m=ag.m;ag=null;rl.classList.remove("ag");const h=performance.now();
    if(k==="pointerup"&&!m&&h-ul<330){ul=0;va2(pq(1))}else{ul=m?0:h;va2(fino(me))}}));
  rl.addEventListener("keydown",e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(!d&&e.key!=="Home"&&e.key!=="End")return;e.preventDefault();e.stopPropagation();va2(d?fino(pq(Math.max(.5,Math.min(2,Math.round((qv(me)+d*.05)*20)/20)))):e.key==="Home"?0:1)});
  const modo=()=>{const d=!!S.atd;at.classList.toggle("ds",d);out.setAttribute("aria-label",x(d?"cb":"cd"));if(d){q=me=pq(s.ksp||1);vq=0;mide();pone()}};
  out.onclick=()=>{S.atd=S.atd?0:1;cancelAnimationFrame(mv);mv=0;ag=null;s.ksp=Math.round((s.ksp||1)*20)/20;save();modo();rot();if(!RMQ.matches)at.querySelectorAll(".atf,.atr,.atv").forEach(b=>b.animate&&b.animate([{opacity:0},{opacity:1}],{duration:240,easing:"ease-out"}))};
  modo();if(window.ResizeObserver)new ResizeObserver(()=>{if(S.atd){mide();pone()}}).observe(rl);
  bp.onclick=()=>{const i=beat();if(i<0){solo=!solo;return}if(mio())A.play();else A.beat(s.id,i)};
  el.querySelector(".xovx").onclick=()=>{cancelAnimationFrame(raf);scrOut(el)};
  pinModo(false);bp.focus({preventScroll:true})};
/* la puerta: en hojas de letra, de pie y tumbado (improvements.css) */
const v0=VIEWS.song;VIEWS.song=function(){const r=v0.apply(this,arguments);try{const p=document.querySelector("#app>.paper");if(p&&sheet().type!=="score"&&!p.querySelector(".atb")){p.classList.add("catb");
  p.insertAdjacentHTML("beforeend",`<button type="button" class="tgn atb" hidden>${ic("expand")}<span>${esc(x("n"))}</span></button>`);p.lastElementChild.onclick=abre;const at=p.lastElementChild;requestAnimationFrame(()=>{if(at.offsetWidth)p.style.setProperty("--atb",at.offsetWidth+20+"px")})}}catch(e){console.error(e)}return r};
if(V.name==="song")VIEWS.song();
}catch(e){console.error(e)}})();
