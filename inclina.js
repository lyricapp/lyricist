/* Movimiento 3D (opcional, apagado de fábrica): al inclinar el móvil, la barra y el reproductor giran unos grados y la luz de
   estudio pasa de un lado a otro. La luz es de verdad: se cruzan dos fotos más de cada pieza con el foco a cada lado.
   Nada se guarda ni sale del teléfono. Solo se escribe en pantalla mientras hay movimiento; quieto no gasta. */
(()=>{const K="lyr-giro",DOE=window.DeviceOrientationEvent,hay=!!DOE&&navigator.maxTouchPoints>0,TX={
 t:["Movimiento 3D","3D motion","3D 动态","حركة ثلاثية الأبعاد","Gerak 3D","Mouvement 3D"],
 d:["Inclina el móvil y la barra y el reproductor se mueven y cambian de luz.","Tilt your phone and the bar and player move and catch the light.","倾斜手机，导航栏和播放器会随之移动并变换光影。","أمِل هاتفك فيتحرك الشريط والمشغّل ويتغير ضوؤهما.","Miringkan ponsel: bilah dan pemutar bergerak dan berganti cahaya.","Inclinez le téléphone : la barre et le lecteur bougent et changent de lumière."],
 n:["El móvil no ha dado permiso para usar el movimiento.","Your phone didn’t allow motion access.","手机未允许使用动作传感器。","لم يسمح الهاتف باستخدام الحركة.","Ponsel tidak mengizinkan akses gerak.","Le téléphone n’a pas autorisé l’accès au mouvement."]};
let on=false,viva=false,raf=0,bx=null,by=null,tx=0,ty=0,x=0,y=0,tp=0,P=[];
const guarda=v=>{try{v?localStorage.setItem(K,"1"):localStorage.removeItem(K)}catch(e){}},puesto=()=>{try{return localStorage.getItem(K)==="1"}catch(e){return false}},cap=(v,m)=>v>m?m:v<-m?-m:v;
/* las dos piezas y sus luces; la barra se vuelve a dibujar al cambiar de idioma, por eso se comprueba */
const piezas=()=>{const a=document.querySelector("#player .lqp"),n=document.querySelector("#bar .nav"),c=n&&n.querySelector(".nclip");if(P.length&&P.every(p=>p.e.isConnected&&p.i.isConnected)&&P.length===(!!a+!!c))return P;
 P=[];[[a,a],[n,n]].forEach(([e,h])=>{if(!e||!h)return;const q=k=>{let l=h.querySelector(":scope>.mqluz."+k);if(!l){l=document.createElement("i");l.className="mqluz mq-"+k;l.setAttribute("aria-hidden","true");h.append(l)}return l};P.push({e,c:q("c"),i:q("i"),d:q("d"),m:e===a?[...a.querySelectorAll(":scope>.lqhd,:scope>.lqkeys,:scope>.lqpos")]:[]})});return P};
const pinta=()=>{const B=document.body.classList,mueve=!B.contains("lqmv")&&!B.contains("lqdrag"),giro=mueve&&!RMQ.matches&&(x||y)?`perspective(900px) rotateX(${(-y*3.2).toFixed(2)}deg) rotateY(${(x*4).toFixed(2)}deg)`:"";
 for(const p of piezas()){p.e.style.transform=giro;p.c.style.opacity=(1-Math.abs(x)).toFixed(3);for(const m of p.m)m.style.translate=giro?`${(x*1.6).toFixed(2)}px ${(y*1.2).toFixed(2)}px`:"";p.i.style.opacity=Math.max(0,x).toFixed(3);p.d.style.opacity=Math.max(0,-x).toFixed(3)}if(window.llGiro&&!RMQ.matches)llGiro(x*.7,y*.7);if(window.micGiro&&!RMQ.matches)micGiro(x,y)};
const paso=n=>{raf=0;x+=(tx-x)*.14;y+=(ty-y)*.14;const q=Math.abs(tx-x)+Math.abs(ty-y)<.004;if(q){x=tx;y=ty;if(Math.abs(x)+Math.abs(y)<.006)x=y=0}if(q||RIT.va(n))pinta();if(!q&&viva)raf=requestAnimationFrame(paso)};
const lee=e=>{if(document.hidden||e.gamma==null||e.beta==null)return;let g=e.gamma,b=e.beta;const a=(screen.orientation&&screen.orientation.angle)||window.orientation||0;if(a===90){const t=g;g=b;b=-t}else if(a===-90||a===270){const t=g;g=-b;b=t}
 /* el punto de reposo sigue despacio a la mano: sostener el móvil de lado no deja las piezas torcidas. Un salto (dar la vuelta
    al móvil) se toma como postura nueva */
 const n=e.timeStamp||performance.now(),dt=Math.min(.2,Math.max(0,(n-tp)/1000));tp=n;if(bx===null||Math.abs(g-bx)>70||Math.abs(b-by)>70){bx=g;by=b}const k=1-Math.exp(-dt/5);bx+=(g-bx)*k;by+=(b-by)*k;
 const nx=cap((g-bx)/20,1),ny=cap((b-by)/20,1);if(Math.abs(nx-tx)+Math.abs(ny-ty)<.012)return;tx=nx;ty=ny;if(!raf)raf=requestAnimationFrame(paso)};
const para=()=>{viva=false;removeEventListener("deviceorientation",lee);cancelAnimationFrame(raf);raf=0;x=y=tx=ty=0;bx=null;if(window.micGiro)micGiro(0,0);P.forEach(p=>{p.e.style.transform="";p.m.forEach(m=>m.style.translate="");p.c.remove();p.i.remove();p.d.remove()});P=[];document.documentElement.classList.remove("mqgiro")};
const arranca=()=>{if(viva)return;viva=true;bx=null;document.documentElement.classList.add("mqgiro");addEventListener("deviceorientation",lee);pinta()};
/* iPhone solo da permiso si se pide dentro de un toque, y lo olvida al cerrar la app */
const pide=()=>typeof DOE.requestPermission==="function"?DOE.requestPermission().then(r=>r==="granted"):Promise.resolve(true);
const boton=()=>{document.querySelectorAll('[data-a="giro"]').forEach(b=>{b.classList.toggle("on",on);b.setAttribute("aria-checked",on)})};
window.giro3d={hay,on:()=>on,txt:k=>TX[k][L]||TX[k][0]};
if(!hay)return;on=puesto();
A.giro=()=>{if(on){on=false;guarda(0);para();boton();return}
 pide().then(ok=>{if(ok){on=true;guarda(1);arranca()}else msg(giro3d.txt("n"));boton()},()=>{msg(giro3d.txt("n"));boton()})};
if(on){if(typeof DOE.requestPermission!=="function")arranca();
 else{const f=()=>{removeEventListener("click",f,true);if(on&&!viva)pide().then(ok=>{if(ok&&on)arranca();else if(!ok){on=false;guarda(0);boton()}},()=>{})};addEventListener("click",f,true)}}
new MutationObserver(()=>{if(viva)pinta()}).observe(document.body,{attributes:true,attributeFilter:["class"]})})();
