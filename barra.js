/* Material de la barra (opcional; de fábrica, nogal): bajo el mismo cristal y el mismo cromo, la madera de la barra pasa a ser terciopelo
   (del color elegido en la vitrina), cuero o negro piano, con los iconos grabados. Las fotos solo se descargan si se elige uno. */
(()=>{const K="lyr-barra",R=document.documentElement,TX={
 t:["Material de la barra","Bar material","导航栏材质","خامة الشريط","Bahan bilah","Matière de la barre"],
 d:["Bajo el cristal, con los iconos grabados. El terciopelo usa el color de tu vitrina.","Under the glass, with engraved icons. Velvet uses your showcase color.","置于玻璃之下，图标为压印效果。天鹅绒使用你展示柜的颜色。","تحت الزجاج بأيقونات محفورة. يأخذ المخمل لون خزانة العرض لديك.","Di bawah kaca, dengan ikon berukir. Beludru memakai warna etalase Anda.","Sous le verre, avec des icônes gravées. Le velours prend la couleur de votre vitrine."],
 nogal:["Nogal","Walnut","胡桃木","خشب الجوز","Kenari","Noyer"],
 terciopelo:["Terciopelo","Velvet","天鹅绒","مخمل","Beludru","Velours"],
 cuero:["Cuero","Leather","皮革","جلد","Kulit","Cuir"],
 piano:["Negro piano","Piano black","钢琴黑","أسود البيانو","Hitam piano","Noir piano"],
 no:["No se ha podido cargar. Prueba con conexión.","Couldn’t load it. Try again online.","无法加载，请联网后重试。","تعذّر التحميل. حاول مع اتصال بالإنترنت.","Gagal memuat. Coba lagi saat daring.","Chargement impossible. Réessayez en ligne."]};
const MT=["nogal","terciopelo","cuero","piano"];let mat="nogal";try{const v=localStorage.getItem(K);if(MT.includes(v))mat=v}catch(e){}
/* el reproductor recibe por dentro un poco del color de la tela: una capa entre la madera y los iconos, siempre detrás del cristal */
const amb=()=>{const b=document.querySelector("#player .lqp");if(b&&!b.querySelector(":scope>.lqamb")){b.insertAdjacentHTML("afterbegin",'<i class="lqamb" aria-hidden="true"></i><i class="lqamb som" aria-hidden="true"></i>')}};
/* la barra no cambia hasta tener las fotos listas: así los iconos nunca faltan. Si no llegan (sin conexión), se queda como estaba */
const FT={},trae=c=>FT[c]||(FT[c]=Promise.all(["tela","sello","lampara"].map(k=>{const i=new Image;i.src=`./tex-${k}${c}-v1.webp`;return i.decode()})).catch(e=>{delete FT[c];throw e}));
const pon=c=>{if((R.dataset.barra||"")===c)return;if(c){amb();R.dataset.barra=c}else delete R.dataset.barra};
const quiere=()=>mat==="nogal"?"":mat==="terciopelo"?texSaved():mat,pinta=av=>{const c=quiere();document.querySelectorAll(".brm").forEach(b=>{b.dataset.vel=texSaved()});if(!c)pon("");else if(R.dataset.barra!==c)trae(c).then(()=>{if(quiere()===c)pon(c)},()=>{if(av&&quiere()===c)msg(barra.txt("no"))})};
addEventListener("online",()=>pinta());
window.barra={mat:()=>mat,pinta,txt:k=>TX[k][L]||TX[k][0],
 card:()=>`<div class="card brm" data-vel="${texSaved()}"><b>${barra.txt("t")}</b><small>${barra.txt("d")}</small><div class="brg" role="group" aria-label="${esc(barra.txt("t"))}">${MT.map(m=>`<button type="button" class="brb" data-a="barra" data-v="${m}" aria-pressed="${m===mat}"><i></i><span>${barra.txt(m)}</span></button>`).join("")}</div></div>`};
A.barra=(id,v)=>{if(!MT.includes(v)||v===mat)return;mat=v;try{v==="nogal"?localStorage.removeItem(K):localStorage.setItem(K,v)}catch(e){}pinta(1);
 document.querySelectorAll(".brb").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===mat))};
pinta();addEventListener("load",()=>{if(mat!=="nogal")amb()},{once:true})})();
/* Pulsación: el material cede al apoyar el dedo, no al soltarlo. Si el dedo se aleja del botón o la pantalla se desplaza, vuelve a su
   sitio sin elegir nada. Un toque muy rápido se ve igual: la huella dura al menos 120 ms.
   --hf (0 a 1) es la fuerza y decide la profundidad; --hr (0 a 1) es lo que ocupa la yema y decide el rango. Donde la pantalla mide la
   fuerza, manda ella. Donde no, cuenta cuánto se ensancha la yema al apretar y, si tampoco se sabe, el tiempo que se mantiene el dedo.
   Al soltar, la huella se queda como se dejó. Solo se escribe en la huella y en su botón, una vez por fotograma */
(()=>{let q=null,raf=0;const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const pinta=()=>{raf=0;const o=q;if(!o)return;const f=o.f.toFixed(2),r=o.g.toFixed(2);if(o.pf!==f||o.pr!==r){o.pf=f;o.pr=r;[o.l,o.b].forEach(n=>{n.style.setProperty("--hf",f);n.style.setProperty("--hr",r)})}
  /* si no llegan lecturas (sin sensor, o con el dedo quieto, que algunos navegadores no avisan), cede despacio mientras se mantiene */
  if(o.f<o.tope){if(performance.now()-o.u>90)o.f=Math.min(o.tope,o.f+.02);pide()}};
const pide=()=>{if(!raf)raf=requestAnimationFrame(pinta)};
/* 0, 0,5 y 1 fijos son lo que responden las pantallas que no miden: solo se cree una fuerza intermedia o una que cambie */
const lee=(fz,rad)=>{const o=q;if(!o)return;
  if(fz>0){if(o.f0==null)o.f0=fz;if(fz!==o.f0||fz<1&&fz!==.5)o.real=true;if(o.real&&fz!==o.fz){o.fz=fz;o.u=performance.now();o.f=lim((fz-.06)/.55);o.tope=lim(o.f+.3)}}
  if(rad>1){if(!o.r0)o.r0=rad;o.g=lim((rad-9)/20,.15);if(!o.real&&rad>o.r0*1.06)o.f=Math.max(o.f,lim(.5+(rad/o.r0-1)*1.3))}
  if(o.real&&!(rad>1))o.g=lim(.3+o.f*.7);pide()};
const otras=(l,si)=>document.querySelectorAll("#bar .nlit").forEach(n=>{n.classList.toggle("cede",si&&(n!==l||!!V.menu))});
const fin=()=>{if(!q)return;const o=q;q=null;setTimeout(()=>{if(q&&q.b===o.b)return;o.b.classList.remove("pulsa");o.l.classList.remove("pulsa");setTimeout(()=>{if(!q)otras(o.l,!!V.menu)},90)},Math.max(0,120-(performance.now()-o.t)))};
document.addEventListener("pointerdown",e=>{if(e.button||!e.isPrimary)return;const b=e.target.closest&&e.target.closest("#bar .nav>:is(.nb1,.plus)"),l=b&&b._l;if(!l)return;fin();q={b,l,t:performance.now(),r:b.getBoundingClientRect(),u:0,f:.5,g:.5,tope:.85};b.classList.add("pulsa");l.classList.add("pulsa");otras(l,true);
  lee(e.pointerType==="mouse"?0:e.pressure,e.pointerType==="touch"?Math.max(e.width,e.height)/2:0)},{passive:true});
document.addEventListener("pointermove",e=>{if(!q||!e.isPrimary)return;const r=q.r,m=12;if(e.clientX<r.left-m||e.clientX>r.right+m||e.clientY<r.top-m||e.clientY>r.bottom+m)return fin();
  if(e.pointerType!=="mouse")lee(e.pressure,e.pointerType==="touch"?Math.max(e.width,e.height)/2:0)},{passive:true});
/* Safari da la fuerza y el tamaño de la yema en los eventos táctiles */
["touchstart","touchmove","touchforcechange"].forEach(k=>document.addEventListener(k,e=>{const t=q&&e.touches[0];if(t)lee(t.force||0,Math.max(t.radiusX||0,t.radiusY||0))},{passive:true}));
["pointerup","pointercancel","blur"].forEach(k=>addEventListener(k,fin,{passive:true,capture:true}))})();
