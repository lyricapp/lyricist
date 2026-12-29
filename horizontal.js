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
 p:["Reproducir o pausar","Play or pause","播放或暂停","تشغيل أو إيقاف مؤقت","Putar atau jeda","Lecture ou pause"]},x=k=>TX[k][S.lang|0]||TX[k][0];
const abre=()=>{if(document.getElementById("atril"))return;const s=song(),h=sheet(),R=(h.text||"").split("\n").map(q=>q.trim());
  if(!R.some(q=>q&&!isTag(q))){msg(x("n")+": "+x("no"));return}
  const el=document.createElement("div");el.id="atril";el.className="xov";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",x("n"));if((S.lang|0)===3)el.dir="rtl";
  el.innerHTML=`<div class="ats"><div class="atx">${R.map(q=>!q?"<hr>":isTag(q)?`<p class="sec" dir="auto">${esc(q.slice(1,-1))}</p>`:`<p class="v" dir="auto">${esc(q)}</p>`).join("")}</div></div>
<div class="atm"><button type="button" class="xovx" aria-label="${esc(t("back"))}">${ic("x")}</button><button type="button" class="atf" data-d="1" aria-label="${esc(t("kFast"))}">${ic("plus")}</button><button type="button" class="atv"><b></b><i aria-hidden="true"></i></button><button type="button" class="atf" data-d="-1" aria-label="${esc(t("kSlow"))}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><div class="atr" role="slider" tabindex="0" aria-label="${esc(x("v"))}" aria-valuemin="0.5" aria-valuemax="2"><i class="atl"><s></s></i><i class="atk"></i></div><button type="button" class="atp" aria-label="${esc(x("p"))}">${ic("play")}</button></div>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
  const sc=el.querySelector(".ats"),P=[...el.querySelectorAll("p.v")],bp=el.querySelector(".atp"),at=el.querySelector(".atm"),out=el.querySelector(".atv"),rl=el.querySelector(".atr"),kn=rl.querySelector(".atk"),lz=rl.querySelector("s"),beat=()=>s.beats.findIndex(b=>b&&S.lib.some(l=>l.id===b)),mio=()=>!!curId&&s.beats.includes(curId);
  let solo=false,y=0,t0=0,dedo=0,lt=now(),on=-1,raf=0,pint=null,ini=0;
  const va=()=>beat()>=0?playing&&mio():solo,
   vel=()=>{const m=P[P.length-1].offsetTop-P[0].offsetTop,d=mio()&&dur()||P.length*4;return m/Math.max(12,d)*(s.ksp||1)},
   rot=()=>{const n=(s.ksp||1).toFixed(2).replace(/0$/,"")+"×";if(out.firstChild.textContent!==n){out.firstChild.textContent=n;rl.setAttribute("aria-valuenow",s.ksp||1);rl.setAttribute("aria-valuetext",n)}el.querySelector('[data-d="1"]').disabled=(s.ksp||1)>=2;el.querySelector('[data-d="-1"]').disabled=(s.ksp||1)<=.5},
   luz=()=>{const c=sc.scrollTop+sc.clientHeight*.5;let i=P.findIndex(p=>p.offsetTop+p.offsetHeight>c);if(i<0)i=P.length-1;if(i!==on){if(P[on])P[on].classList.remove("va");P[i].classList.add("va");on=i}},
   paso=ts=>{if(!el.isConnected||el.inert)return;raf=requestAnimationFrame(paso);const dt=t0?Math.min(.1,(ts-t0)/1000):0;t0=ts;const v=va();
    if(v!==pint){pint=v;bp.innerHTML=ic(v?"pause":"play");bp.setAttribute("aria-pressed",v)}
    const tm=now();if(mio()&&playing&&tm<lt-.5&&tm<1.5&&!dedo){sc.scrollTo({top:0,behavior:"smooth"});ini=ts+700}lt=tm;
    if(Math.abs(sc.scrollTop-y)>1.5)y=sc.scrollTop;
    if(v&&!dedo&&ts>ini){y=Math.min(sc.scrollHeight-sc.clientHeight,y+vel()*dt);sc.scrollTop=y}
    luz()};
  rot();raf=requestAnimationFrame(paso);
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
  bp.focus({preventScroll:true})};
/* la puerta: en hojas de letra, de pie y tumbado (improvements.css) */
const v0=VIEWS.song;VIEWS.song=function(){const r=v0.apply(this,arguments);try{const p=document.querySelector("#app>.paper");if(p&&sheet().type!=="score"&&!p.querySelector(".atb")){p.classList.add("catb");
  p.insertAdjacentHTML("beforeend",`<button type="button" class="tgn atb" hidden>${ic("expand")}<span>${esc(x("n"))}</span></button>`);p.lastElementChild.onclick=abre;const at=p.lastElementChild;requestAnimationFrame(()=>{if(at.offsetWidth)p.style.setProperty("--atb",at.offsetWidth+20+"px")})}}catch(e){console.error(e)}return r};
if(V.name==="song")VIEWS.song();
}catch(e){console.error(e)}})();
