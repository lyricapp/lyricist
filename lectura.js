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
