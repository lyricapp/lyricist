/* Leer y cantar sin tocar el móvil: la pantalla no se apaga, y la letra se agranda con dos dedos. */
(()=>{try{
/* ---- Pantalla encendida ----
   Solo mientras hace falta: grabando, con la letra propia y su beat sonando, o leyendo una canción
   pública (que puede sonar en un reproductor de fuera, del que no siempre sabemos si suena).
   Leyendo sin sonido se suelta a los 10 minutos sin tocar, para no gastar batería por olvido. */
const RATO=6e5;let wl=null,pide=0,espera=0,toque=Date.now();
const suena=()=>{try{return !!playing||!!(XT&&!XT.paused)}catch(e){return false}};
const hace=()=>{if(document.hidden)return false;
  try{if(TK.rec||TK.cd)return true}catch(e){}
  if(document.querySelector("#publ .publy,#atril"))return suena()||Date.now()-toque<RATO;
  return suena()&&(document.body.dataset.view==="song"||V.name==="song"||!!document.querySelector(".lyr.big"))};
async function mira(){
  if(!navigator.wakeLock)return;const q=hace();
  if(!q){if(wl){const w=wl;wl=null;try{await w.release()}catch(e){}}return}
  if(wl||pide||Date.now()<espera)return;pide=1;
  try{const w=await navigator.wakeLock.request("screen");
    /* el sistema la suelta solo al salir de la app; al volver se vuelve a pedir */
    w.addEventListener("release",()=>{if(wl===w)wl=null});
    if(hace())wl=w;else w.release().catch(()=>{})}
  catch(e){espera=Date.now()+8000}pide=0}
setInterval(()=>{if(!document.hidden)mira()},2000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){espera=0;toque=Date.now();mira()}});
document.addEventListener("pointerdown",()=>{toque=Date.now()},{capture:true,passive:true});
document.addEventListener("scroll",()=>{toque=Date.now()},{capture:true,passive:true});
document.addEventListener("click",()=>setTimeout(mira,60),true);
window.pantalla=()=>!!wl;

/* ---- Pellizcar ----
   En la canción pública y en el karaoke cambia el tamaño de lectura de este móvil; en el editor, el
   tamaño de esa hoja, igual que los botones de Texto. El verso bajo los dedos no se mueve de su sitio. */
const LS="lyricist-letra",MIN=.8,MAX=2,R=document.documentElement;
/* hojas antiguas o de copias sin tamaño guardado: el mínimo de la app */
const solo=()=>{const x=document.getElementById("ta");return!!x&&x.classList.contains("ro")};
/* quien no escribe en una colaboración solo cambia lo que ve en este móvil */
window.ROZ={};
const hoja=()=>Math.max(16,solo()&&ROZ[sheet().id]||+sheet().style.size||16);
const lim=(x,a,b)=>Math.min(b,Math.max(a,x));
let z=1;try{z=lim(+localStorage.getItem(LS)||1,MIN,MAX)}catch(e){}
const pon=v=>{z=v;R.style.setProperty("--lz",v.toFixed(3))};if(z!==1)pon(z);
let g=null,et=0,ro=null;
const rotulo=x=>{if(!ro){ro=document.createElement("div");ro.className="lzr";ro.setAttribute("aria-hidden","true")}
  if(!ro.isConnected)document.body.appendChild(ro);ro.textContent=x;void ro.offsetWidth;ro.classList.add("in");clearTimeout(et);et=setTimeout(()=>ro.classList.remove("in"),700)};
const d2=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
const rueda=e=>{for(e=e&&e.parentElement;e&&e!==document.body;e=e.parentElement)if(e.scrollHeight>e.clientHeight+2&&/auto|scroll/.test(getComputedStyle(e).overflowY))return e;return null};
document.addEventListener("touchstart",e=>{
  if(e.touches.length!==2){g=null;return}
  const a=e.touches[0].target,q=a&&a.closest?a:a&&a.parentElement,b=e.touches[1].target;
  const k=q&&q.closest(".publy,.krk.kfull,.lyr.big,.atx,#ta");
  if(!k||!k.contains(b))return;
  const d=d2(e.touches);if(d<30)return;
  const ed=k.id==="ta",y=(e.touches[0].clientY+e.touches[1].clientY)/2;
  g={k,ed,d,z0:ed?hoja():z,on:0,y,sc:ed?k.parentElement:k.matches(".ksta")?k:rueda(k),cab:0};
  if(k.matches(".lyr"))try{if(kd&&kd.moved)TL.on=false;kd=null;const s=KAR[k.dataset.sid];if(s)s.dg=0}catch(x){}
  const r=k.getBoundingClientRect();g.f=(y-r.top)/Math.max(1,r.height);
  /* el verso exacto bajo los dedos, si lo hay */
  const p=document.elementFromPoint((e.touches[0].clientX+e.touches[1].clientX)/2,y),v=p&&p.closest("p,b,.ln,#ta>*");
  if(v&&k.contains(v)&&v!==k){const u=v.getBoundingClientRect();g.v=v;g.f=(y-u.top)/Math.max(1,u.height)}
},{capture:true,passive:true});
document.addEventListener("touchmove",e=>{
  if(!g||e.touches.length!==2)return;const r=d2(e.touches)/g.d;
  if(!g.on){if(Math.abs(r-1)<.06)return;g.on=1;g.d*=r;return}
  const v=g.ed?Math.round(lim(g.z0*r,16,36)):Math.round(lim(g.z0*r,MIN,MAX)*50)/50;
  if(v===(g.ed?hoja():z))return;
  if(g.ed){if(solo())ROZ[sheet().id]=v;else{sheet().style.size=v;g.cab=1}styleTA();rotulo(v)}else{pon(v);rotulo(Math.round(v*100)+" %")}
  if(!g.ed&&v===1||v===(g.ed?36:MAX)||v===(g.ed?16:MIN))hap("paso");
  if(g.k.matches(".lyr"))g.k._mk=g.k._p=g.k._y=null;
  if(g.k.matches(".krk")&&!g.k.matches(".ksta")){const i=[...g.k.children].find(x=>x.tagName==="I"),y=i&&(i.querySelector(".lk1")||i.firstElementChild);
    /* el verso que se canta sigue en el centro */
    if(y)i.style.transform=`translateY(${-(y.offsetTop+y.offsetHeight/2)}px)`}
  const o=g.v&&g.v.isConnected?g.v:g.k,q=o.getBoundingClientRect(),dy=q.top+q.height*g.f-g.y;
  if(g.sc&&Math.abs(dy)>.5&&!g.k.matches(".lyr,.krk:not(.ksta)"))g.sc.scrollTop+=dy;
},{capture:true,passive:true});
["touchend","touchcancel"].forEach(n=>document.addEventListener(n,()=>{if(!g)return;const h=g;g=null;if(!h.on)return;
  if(h.ed){if(h.cab){touch();try{edStateQ()}catch(e){}}}else try{localStorage.setItem(LS,String(z))}catch(e){}
},{capture:true,passive:true}));
}catch(e){console.error(e)}})();
/* ---- La letra avanza sola ----
   En una canción pública, la hoja se mueve al paso de lo que suena: nuestro reproductor o el de la plataforma. Si la plataforma no
   dice por dónde va (YouTube en iPhone), a paso de lectura. El dedo manda: al soltar sigue desde ahí, y de cada corrección aprende
   el paso. Con karaoke marcado no hace falta: ya va verso a verso. */
(()=>{try{
const K="lyricist-sigue",i=()=>{const l=S.lang|0;return l>=0&&l<6?l:0};
const T={a:["La letra avanza sola","Lyrics scroll by themselves","歌词自动滚动","الكلمات تتقدّم وحدها","Lirik bergulir sendiri","Les paroles avancent toutes seules"],
 b:["La letra avanza con la canción. Muévela con el dedo y seguirá desde ahí.","Lyrics move with the song. Drag them and they’ll carry on from there.","歌词随歌曲滚动。用手指拖动，它会从那里继续。","تتقدّم الكلمات مع الأغنية. حرّكها بإصبعك وستتابع من هناك.","Lirik bergerak mengikuti lagu. Geser dengan jari dan akan lanjut dari situ.","Les paroles suivent la chanson. Déplace-les du doigt et elles reprendront de là."]};
const svg='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 11h9M4 16h6M17.5 11v8.5M14.5 16.5l3 3 3-3"/></svg>';
const h0=window.ix2LyricHook;window.ix2LyricHook=function(el,s){try{monta(el,s)}catch(e){console.error(e)}return h0&&h0.apply(this,arguments)};
function monta(el,s){
  const top=el.querySelector(".pubtop"),hoja=el.querySelector(".publy");if(!top||!hoja||hoja.querySelectorAll("p:not(.pubgap)").length<6)return;
  const b=document.createElement("button");b.type="button";b.className="ib sgb";b.innerHTML=svg;b.setAttribute("aria-label",T.a[i()]);b.setAttribute("aria-pressed","false");top.appendChild(b);
  let on=false,toco=false,raf=0,ts0=0,dedo=0,libre=0,mano=0,sc=null,P=[],y=0,ve=0,puesto=0,m0=null,t0=0,an=null,quieto=0;
  const media=()=>{try{return XT||null}catch(e){return null}},fuera=()=>!!el.querySelector(".pldk[data-t]");
  const pos=e=>e.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop;
  /* qué se mueve: la hoja (tumbado), la página entera (en pie) o el karaoke sin tiempos */
  const busca=()=>{const k=el.querySelector(".krk.ksta:not([hidden])");const n=k||(HZ()?hoja:el);if(n===sc&&P[0]&&P[0].isConnected)return;
    sc=n;P=[...(k?k.querySelectorAll("b"):hoja.querySelectorAll("p:not(.pubgap)"))];y=ve=puesto=sc.scrollTop;an=null;m0=null};
  const tramo=()=>Math.max(1,pos(P[P.length-1])-pos(P[0]));
  /* una muestra de 30 segundos no marca el paso de la canción entera */
  const largo=a=>a&&a.duration>P.length*1.2&&!(a._ext&&a.duration<32&&P.length>8)?a.duration:0;
  const lee=()=>{const r=sc.getBoundingClientRect(),v=el.querySelector(".pldk.fijo:not(.libre):not([hidden])");let z=0,f=r.height;
    if(sc===el){z=top.getBoundingClientRect().bottom-r.top;if(v)z=Math.max(z,v.offsetHeight)}const p=document.getElementById("player").getBoundingClientRect();
    if(document.body.classList.contains("xpov")&&!HZ())f=Math.min(f,p.top-r.top);return z+(f-z)*.4};
  let sab=0;/* paso aprendido: veces el que tocaría */
  const paso=a=>tramo()/(largo(a)||P.length*3.6)*(sab||1);
  const lim=v=>Math.max(0,Math.min(sc.scrollHeight-sc.clientHeight,v));
  const situa=a=>{y=largo(a)?lim(pos(P[0])+tramo()*Math.min(1,a.currentTime/a.duration)*(sab||1)-lee()):sc.scrollTop;ve=puesto=sc.scrollTop;an=null};
  const va=ts=>{raf=0;if(!on||!el.isConnected||el.inert)return;raf=requestAnimationFrame(va);const dt=ts0?Math.min(.1,(ts-ts0)/1000):0;ts0=ts;busca();
    const a=media(),x=sc.scrollTop;
    if(mano||dedo||ts<libre||Math.abs(x-puesto)>2){mano=1;/* la mueve la persona: se espera a que pare, inercia incluida */
      if(Math.abs(x-puesto)>.5){puesto=x;quieto=ts}if(dedo||ts<libre||ts-quieto<220)return;
      const t=a?a.currentTime:ts/1000;if(an&&t-an.t>12&&x>an.y+20)sab=Math.max(.4,Math.min(2.5,(sab||1)*(.4+.6*(x-an.y)/Math.max(20,y-an.y))));
      an={t,y:x};y=ve=puesto=x;t0=t;mano=0;return}
    let d=0;if(a){if(m0!==a){m0=a;t0=a.currentTime;situa(a);return}const t=a.currentTime;d=t-t0;t0=t;if(a.paused&&Math.abs(d)<.3)d=0}
    else{m0=null;if(toco||fuera())d=dt}
    if(!an)an={t:a?t0:ts/1000,y};
    if(d){y=lim(y+d*paso(a))}
    if(Math.abs(y-ve)<.05)return;
    ve=Math.abs(y-ve)>4&&RMQ.matches?y:ve+(y-ve)*Math.min(1,dt*(Math.abs(y-ve)>40?4:8));sc.scrollTop=ve;puesto=sc.scrollTop};
  const pon=(v,mano)=>{on=v;toco=v&&!!mano;b.classList.toggle("on",v);b.setAttribute("aria-pressed",v);if(raf){cancelAnimationFrame(raf);raf=0}if(!v)return;ts0=mano=0;sc=null;busca();raf=requestAnimationFrame(va)};
  b.onclick=()=>{pon(!on,true);try{localStorage.setItem(K,on?"1":"0")}catch(e){}try{hap("paso")}catch(e){}if(on&&!b._d){b._d=1;msg(T.b[i()])}};
  el.addEventListener("touchstart",e=>{if(sc&&sc.contains(e.target)&&!e.target.closest(".sgb"))dedo=1},{passive:true});
  ["touchend","touchcancel"].forEach(k=>el.addEventListener(k,e=>{if(!e.touches.length&&dedo){dedo=0;libre=performance.now()+260;quieto=performance.now()}},{passive:true}));
  el.addEventListener("wheel",()=>{libre=performance.now()+260;quieto=performance.now()},{passive:true});
  try{if(localStorage.getItem(K)==="1")pon(true)}catch(e){}
}
}catch(e){console.error(e)}})();
