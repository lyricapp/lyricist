/* Guía de gestos: enseña una vez cada 30 días, sobre la propia app, que el reproductor se desliza y que desde el borde se vuelve atrás.
   Lo visto se guarda en la cuenta (S.hints.gp y S.hints.gb), con su fecha, así que cuenta igual en otro móvil. */
(()=>{try{
const T={
 up:[["Desliza hacia arriba","Salen más controles: volumen, velocidad y repetir."],["Swipe up","More controls come out: volume, speed and loop."],["向上滑动","显示更多控制：音量、速度和循环。"],["اسحب إلى الأعلى","تظهر عناصر تحكم أخرى: الصوت والسرعة والتكرار."],["Geser ke atas","Muncul kontrol lain: volume, kecepatan, dan ulangi."],["Glisse vers le haut","D’autres commandes apparaissent : volume, vitesse et répétition."]],
 dn:[["Desliza hacia abajo","El reproductor baja y cubre el menú. Hacia arriba, vuelve."],["Swipe down","The player slides over the menu. Swipe up to bring it back."],["向下滑动","播放器会下移并盖住菜单。向上滑动即可恢复。"],["اسحب إلى الأسفل","ينزل المشغّل ويغطي القائمة. اسحب إلى الأعلى ليعود."],["Geser ke bawah","Pemutar turun menutupi menu. Geser ke atas untuk mengembalikannya."],["Glisse vers le bas","Le lecteur descend et couvre le menu. Vers le haut, il revient."]],
 bk:[["Desliza desde el borde","Vuelves atrás. En la pantalla principal, abre el menú."],["Swipe from the edge","You go back. On the main screen, it opens the menu."],["从边缘滑动","返回上一页。在主屏幕上则打开菜单。"],["اسحب من الحافة","تعود إلى الخلف. وفي الشاشة الرئيسية تفتح القائمة."],["Geser dari tepi","Kamu kembali. Di layar utama, menu terbuka."],["Glisse depuis le bord","Tu reviens en arrière. Sur l’écran principal, le menu s’ouvre."]],
 nx:["Siguiente","Next","下一步","التالي","Berikutnya","Suivant"],ok:["Entendido","Got it","知道了","فهمت","Mengerti","Compris"]};
const L_=()=>{const i=S.lang|0;return i>=0&&i<6?i:0},$i=id=>document.getElementById(id),H=()=>S.hints||(S.hints={});
const piece=()=>{const b=document.querySelector("#player .lqp");return b&&!$i("player").hidden&&document.body.classList.contains("lqon")&&!document.body.classList.contains("lqhid")&&b.getClientRects().length?b:null};
let G=null,tm=0;
const pend=()=>{const r=[];if(!visto("gp")&&piece())r.push("up","dn");if(!visto("gb"))r.push("bk");return r};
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
const seen=k=>{const h=H();if(k==="bk")h.gb=Date.now();else if(k==="dn")h.gp=Date.now();else return;save()};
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
const soon=ms=>{clearTimeout(tm);tm=setTimeout(()=>{if(G||visto("gp")&&visto("gb"))return;if(!pend().length)return;if(!go())soon(1500)},ms)};
addEventListener("lyatras",()=>{if(G&&G.q[G.i]==="bk")next()});
/* fit se llama en cada cambio de pantalla y cuando aparece el reproductor */
{const f0=fit;fit=function(){const r=f0.apply(this,arguments);if(!G&&!(visto("gp")&&visto("gb")))soon(1600);return r}}
soon(3000);
window.guiaGestos=()=>{const h=H();delete h.gp;delete h.gb;save();soon(400)};
}catch(e){console.error(e)}})();
/* Ajustes > Reproductor: la guía dibujada. Un móvil pequeño por gesto, con el dedo haciéndolo, y las teclas con su nombre. */
(()=>{try{
const T={
 k:["Sus botones","Its buttons","按钮说明","أزراره","Tombolnya","Ses boutons"],g:["Sus gestos","Its gestures","手势说明","إيماءاته","Gesturnya","Ses gestes"],
 rep:["Repetir","Loop","循环","تكرار","Ulangi","Répéter"],prev:["Anterior","Previous","上一首","السابق","Sebelumnya","Précédent"],play:["Tocar o parar","Play or pause","播放或暂停","تشغيل أو إيقاف","Putar atau jeda","Lire ou pause"],
 next:["Siguiente","Next","下一首","التالي","Berikutnya","Suivant"],more:["Más controles","More controls","更多控制","عناصر أخرى","Kontrol lain","Plus de contrôles"],hide:["Ocultar","Hide","隐藏","إخفاء","Sembunyikan","Masquer"],
 wv:[["Toca la onda","Saltas a ese punto de la canción. También puedes arrastrar."],["Tap the wave","You jump to that point of the song. You can drag too."],["点按波形","跳到歌曲的那个位置，也可以拖动。"],["المس الموجة","تنتقل إلى تلك النقطة من الأغنية. ويمكنك السحب أيضًا."],["Ketuk gelombang","Lompat ke titik itu. Bisa juga digeser."],["Touche l’onde","Tu vas à ce moment de la chanson. Tu peux aussi glisser."]],
 up:[["Desliza hacia arriba","Salen velocidad, volumen y ecualizador."],["Swipe up","Speed, volume and equaliser come out."],["向上滑动","显示速度、音量和均衡器。"],["اسحب إلى الأعلى","تظهر السرعة والصوت والمعادل."],["Geser ke atas","Muncul kecepatan, volume, dan ekualiser."],["Glisse vers le haut","Vitesse, volume et égaliseur apparaissent."]],
 dn:[["Desliza hacia abajo","Se posa sobre el menú. Hacia arriba, vuelve."],["Swipe down","It rests over the menu. Swipe up to undo."],["向下滑动","停在菜单上方，向上滑即可恢复。"],["اسحب إلى الأسفل","يستقر فوق القائمة. اسحب للأعلى ليعود."],["Geser ke bawah","Menutupi menu. Geser ke atas untuk kembali."],["Glisse vers le bas","Il se pose sur le menu. Vers le haut, il revient."]],
 hi:[["Toca la flecha","Se esconde y deja una pestaña."],["Tap the arrow","It hides and leaves a tab."],["点按箭头","播放器隐藏，只留一个标签。"],["المس السهم","يختفي ويترك لسانًا صغيرًا."],["Ketuk panah","Tersembunyi dan menyisakan tab."],["Touche la flèche","Il se cache et laisse un onglet."]],
 sh:[["Toca la pestaña","El reproductor vuelve a salir."],["Tap the tab","The player comes back."],["点按标签","播放器重新出现。"],["المس اللسان","يعود المشغّل للظهور."],["Ketuk tab","Pemutar muncul lagi."],["Touche l’onglet","Le lecteur revient."]]};
const HI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5.5l6 6 6-6M5 18.5h14"/></svg>',
 W='<svg class="rgw" viewBox="0 0 120 20" preserveAspectRatio="none" fill="none" stroke-linecap="round"><path d="M0 10Q10-4 20 10T40 10T60 10T80 10T100 10T120 10" stroke="#ff8a4a"/><path d="M0 10Q8 22 18 10T38 10T58 10T78 10T98 10T120 10" stroke="#f3cf7a"/><path d="M0 10Q12 2 24 10T48 10T72 10T96 10T120 10" stroke="#e86a9a"/></svg>';
window.repGuia=()=>{const i=S.lang|0,L=i>=0&&i<6?i:0,I=window.lqIc||{},key=(k,g)=>`<div class="rgk"><i>${g||""}</i><span>${T[k][L]}</span></div>`,
 pl=`<div class="rgp"><b></b><u>${HI}</u>${W}<s></s><em><i></i><i></i><i></i><i></i><i></i></em></div>`,
 mv=k=>`<figure class="rgf"><div class="rgm g-${k}" aria-hidden="true"><i class="rgln"></i><i class="rgln"></i><div class="rgc"><div class="rgd"><i></i><i></i><i></i><i></i><p></p></div>${pl}<div class="rgt"></div><div class="rgb"><i></i><i></i><i></i><i></i><i></i></div></div><span class="rgx"></span></div><figcaption><b>${T[k][L][0]}</b><span class="mut">${T[k][L][1]}</span></figcaption></figure>`;
 return `<div class="card rgcard"><b>${T.g[L]}</b><div class="rgg">${["up","dn","hi","sh"].map(mv).join("")}</div>
 <figure class="rgf rgwide"><div class="rgm g-wv" aria-hidden="true"><div class="rgc">${pl}</div><span class="rgx"></span></div><figcaption><b>${T.wv[L][0]}</b><span class="mut">${T.wv[L][1]}</span></figcaption></figure></div>
 <div class="card rgcard"><b>${T.k[L]}</b><div class="rgks">${key("play",I.play)}${key("prev",I.prev)}${key("next",I.next)}${key("rep",I.loop)}${key("more",I.more)}${key("hide",HI)}</div></div>`}
}catch(e){console.error("guia-rep",e)}})();
/* Nadie te mueve de sitio: al redibujar la misma pantalla (borrar, deshacer, un cambio que llega de la nube) se conserva
   la altura de la página, la de cada hoja de la letra y la de las ventanas con lista. */
(()=>{try{
const Y={},H={};let k0="",h0="",m0="";
const key=()=>[V.name,V.sset,V.lf,V.alf,!!V.stats,!!V.learn,!!V.tools,V.name==="song"?V.id:""].map(x=>x||"").join("|"),
 hoja=()=>{const t=document.getElementById("ta");return t&&t.parentElement},sid=()=>{try{return V.name==="song"&&sheet()?sheet().id:""}catch(e){return""}},
 mk=()=>{const b=document.querySelector("#modal .sheet b");return V.modal&&b?V.modal+"|"+b.textContent:""},ms=()=>[...document.querySelectorAll("#modal .sheet,#modal .fsc")];
const r0=render;render=function(){const y=scrollY,s=hoja();if(s&&h0)H[h0]=s.scrollTop;if(k0)Y[k0]=y;
 const r=r0.apply(this,arguments),k=key();
 if(k===k0){if(Math.abs(scrollY-y)>1)scrollTo(0,y)}
 h0=sid();const n=hoja();if(!h0)for(const i in H)delete H[i];else if(n&&k===k0&&H[h0]&&Math.abs(n.scrollTop-H[h0])>1)n.scrollTop=H[h0];
 k0=k;return r};
const q0=modal;modal=function(){const a=m0,p=a?ms().map(e=>e.scrollTop):0,r=q0.apply(this,arguments);m0=mk();if(p&&a===m0)ms().forEach((e,i)=>{if(p[i]&&Math.abs(e.scrollTop-p[i])>1)e.scrollTop=p[i]});return r};
/* borrar una carpeta estando dentro: se vuelve al punto desde el que se abrió */
for(const[a,c]of[["fdel","lf"],["afdel","alf"]]){const f0=A[a];A[a]=function(id){const d=!!V[c],r=f0.apply(this,arguments);if(d&&!V[c])scrollTo(0,Y[key()]||0);return r}}
}catch(e){console.error("sitio",e)}})();
