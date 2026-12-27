/* Guía de gestos: enseña una sola vez, sobre la propia app, que el reproductor se desliza y que desde el borde se vuelve atrás.
   Lo visto se guarda en la cuenta (S.hints.gp y S.hints.gb), así que no se repite en otro móvil. */
(()=>{try{
const T={
 up:[["Desliza hacia arriba","Salen más controles: volumen, velocidad y repetir."],["Swipe up","More controls come out: volume, speed and loop."],["向上滑动","显示更多控制：音量、速度和循环。"],["اسحب إلى الأعلى","تظهر عناصر تحكم أخرى: الصوت والسرعة والتكرار."],["Geser ke atas","Muncul kontrol lain: volume, kecepatan, dan ulangi."],["Glisse vers le haut","D’autres commandes apparaissent : volume, vitesse et répétition."]],
 dn:[["Desliza hacia abajo","El reproductor baja y cubre el menú. Hacia arriba, vuelve."],["Swipe down","The player slides over the menu. Swipe up to bring it back."],["向下滑动","播放器会下移并盖住菜单。向上滑动即可恢复。"],["اسحب إلى الأسفل","ينزل المشغّل ويغطي القائمة. اسحب إلى الأعلى ليعود."],["Geser ke bawah","Pemutar turun menutupi menu. Geser ke atas untuk mengembalikannya."],["Glisse vers le bas","Le lecteur descend et couvre le menu. Vers le haut, il revient."]],
 bk:[["Desliza desde el borde","Vuelves atrás. En la pantalla principal, abre el menú."],["Swipe from the edge","You go back. On the main screen, it opens the menu."],["从边缘滑动","返回上一页。在主屏幕上则打开菜单。"],["اسحب من الحافة","تعود إلى الخلف. وفي الشاشة الرئيسية تفتح القائمة."],["Geser dari tepi","Kamu kembali. Di layar utama, menu terbuka."],["Glisse depuis le bord","Tu reviens en arrière. Sur l’écran principal, le menu s’ouvre."]],
 nx:["Siguiente","Next","下一步","التالي","Berikutnya","Suivant"],ok:["Entendido","Got it","知道了","فهمت","Mengerti","Compris"]};
const L_=()=>{const i=S.lang|0;return i>=0&&i<6?i:0},$i=id=>document.getElementById(id),H=()=>S.hints||(S.hints={});
const piece=()=>{const b=document.querySelector("#player .lqp");return b&&!$i("player").hidden&&document.body.classList.contains("lqon")&&!document.body.classList.contains("lqhid")&&b.getClientRects().length?b:null};
let G=null,tm=0;
const pend=()=>{const h=H(),r=[];if(!h.gp&&piece())r.push("up","dn");if(!h.gb)r.push("bk");return r};
/* sin nada más en escena: ni bienvenida, ni avisos, ni hojas, ni teclado, ni un dedo en la pantalla */
const libre=()=>{const g=$i("gate"),c=document.body.classList;return !document.hidden&&(!g||g.classList.contains("gone"))&&!$i("splash")&&introState==="done"&&!sqOn&&!SQ.length&&!sqTourOn&&!sqNotices().some(n=>n.p<5)&&!tBusy()&&!document.querySelector(".ovc.in")&&
  V.name!=="song"&&!V.modal&&!V.drawer&&!V.menu&&!TL.on&&!["nonav","lqmv","lqdrag","kbo","lkb-on","lkb-field"].some(k=>c.contains(k))&&!document.querySelector(".xov.in,.xov:not([hidden]),#pubv,#publ,#nbp,.fpanel")&&
  (GUEST||!window.__syncReady||__syncReady())};
const place=()=>{if(!G)return;const k=G.q[G.i],b=piece(),f=G.f,top=b?b.getBoundingClientRect().top:$i("bar").getBoundingClientRect().top;
  G.el.style.bottom=Math.max(16,innerHeight-top+14)+"px";f.className="gdedo "+k;
  if(k==="bk"){f.style.left="";f.style.top=Math.round(innerHeight*.42)+"px"}
  else if(b){const r=b.getBoundingClientRect();f.style.left=r.left+r.width/2+"px";f.style.top=r.top+r.height/2+"px"}};
const paint=()=>{const k=G.q[G.i],l=L_(),fin=G.i===G.q.length-1,c=G.el.querySelector(".gtx");c.innerHTML=`<b>${T[k][l][0]}</b><p>${T[k][l][1]}</p>`;
  G.el.querySelector(".gpt").innerHTML=G.q.length>1?G.q.map((_,i)=>`<i${i===G.i?' class="on"':""}></i>`).join(""):"";G.el.querySelector("button").textContent=T[fin?"ok":"nx"][l];
  if(!RMQ.matches)c.animate([{opacity:0,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:260,easing:"ease-out"});place()};
const seen=k=>{const h=H();if(k==="bk")h.gb=1;else if(k==="dn")h.gp=1;else return;save()};
const end=()=>{if(!G)return;const g=G;G=null;clearInterval(g.iv);removeEventListener("resize",place);g.f.remove();g.el.classList.remove("in");setTimeout(()=>g.el.remove(),320)};
const next=()=>{if(!G)return;seen(G.q[G.i]);if(++G.i>=G.q.length)end();else paint()};
/* hacer el gesto vale igual que tocar el botón */
const mira=()=>{if(!G)return;if(!G.el.isConnected){const g=G;G=null;clearInterval(g.iv);g.f.remove();return}
  if(document.body.classList.contains("lqdrag"))return;
  const k=G.q[G.i],pl=$i("player");if(k!=="bk"&&!piece()||V.name==="song"||V.modal){end();return}
  if(k==="up"&&pl.classList.contains("open")&&!G.op){G.op=1;setTimeout(()=>{if(G&&G.q[G.i]==="up")next()},900)}
  else if(k==="dn"&&S.prest&&!G.pr){G.pr=1;setTimeout(()=>{if(G&&G.q[G.i]==="dn")next()},900)}
  place()};
const go=()=>{if(G||!libre())return false;const q=pend();if(!q.length)return true;
  sqClearMinor(); /* el consejo del día espera: vuelve otro rato */
  const el=document.createElement("div"),f=document.createElement("div");el.id="guia";el.setAttribute("role","status");if(L_()===3)el.dir="rtl";
  el.innerHTML='<div class="gtx"></div><div class="gpie"><span class="gpt" aria-hidden="true"></span><button type="button"></button></div>';
  f.setAttribute("aria-hidden","true");document.body.append(f,el);G={q,i:0,el,f};G.pr=!!S.prest;el.querySelector("button").onclick=next;
  addEventListener("resize",place);paint();requestAnimationFrame(()=>el.classList.add("in"));G.iv=setInterval(mira,200);return true};
const soon=ms=>{clearTimeout(tm);tm=setTimeout(()=>{if(G||H().gp&&H().gb)return;if(!pend().length)return;if(!go())soon(1500)},ms)};
addEventListener("lyatras",()=>{if(G&&G.q[G.i]==="bk")next()});
/* fit se llama en cada cambio de pantalla y cuando aparece el reproductor */
{const f0=fit;fit=function(){const r=f0.apply(this,arguments);if(!G&&!(H().gp&&H().gb))soon(1600);return r}}
soon(3000);
window.guiaGestos=()=>{const h=H();delete h.gp;delete h.gb;save();soon(400)};
}catch(e){console.error(e)}})();
