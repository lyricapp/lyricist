/* Reto de prueba: recorre la final entera sin servidor. Solo lo abre la cuenta administradora; no guarda ni envía nada.
   Imita las reglas de supabase/migracion-final-retos.sql con personas y letras inventadas. */
(function(){
const GENTE=[["amara","Amara Diallo"],["leo","Leo Marín"],["yuki","Yuki Tanaka"],["sofia","Sofía Reyes"],["karim","Karim Haddad"],["lena","Lena Vogt"]].map(([h,n])=>({h,n}));
/* título, autoría, letra, votos ya dados, cuentas nuevas entre ellos, notas de dos personas del jurado, escritura */
const V=[
["Luces de barrio","Nia Okafor","nia","Farola que tiembla, portal sin pintar,\naquí aprendí a caer y a no preguntar.\nMi madre en la ventana contando los pasos,\nyo contando rimas, recogiendo pedazos.",6,0,[[9,8,8],[9,8,9]],[412,0,1380,null]],
["Media luz","Bruno Costa","bruno","Déjame a media luz, que entera me quema,\nllevo el corazón debajo del tema.\nSi digo tu nombre se corta el sonido,\nguardo en un compás lo que no te he pedido.",6,1,[[8,9,9],[8,9,8]],[365,48,1020,12]],
["Lo que no te dije","Inés Vidal","ines","Lo que no te dije me pesa en la boca,\nes una moneda que nadie me toca.\nLa gasto en canciones, la pierdo en el bar,\nmañana la busco y vuelve a sonar.",5,0,[[8,7,8],[8,8,7]],[298,0,900,40]],
["Sin mapa","Tomás Luna","tomas","Salí sin un mapa, sin plan ni maleta,\ncon dos acordes y una libreta.\nQuien busca el camino se pierde en la señal,\nyo sigo el latido, que nunca va mal.",4,0,[[7,7,8],[7,8,8]],[340,0,760,3]],
["Ruido blanco","Aiko Mori","aiko","Ruido blanco en la sala, silencio en el pecho,\ndibujo ventanas donde había techo.\nNo quiero la fama, la fama es un eco,\nquiero una verdad que me quepa en el hueco.",7,5,[[6,6,7],[7,6,6]],[9,402,50,0]],
["Agosto","Dara Singh","dara","Agosto se queda pegado a la piel,\nsabe a sal y a cable, a cerveza y a miel.\nBailamos bajito por no despertar\nal año que espera detrás del portal.",3,0,[[7,8,7],[8,7,7]],[310,0,840,null]],
["Dos paradas","Olu Ade","olu","Me quedan dos paradas para ser valiente,\nensayo en el vidrio delante de gente.\nSe abren las puertas, me tiembla la voz,\ndigo «me llamo» y ya somos dos.",2,0,[[8,8,8],[8,8,7]],[355,0,1100,null]],
["La última ronda","Marta Gil","marta","La última ronda la paga el que canta,\ntengo un par de versos cruzando la garganta.\nBrindo por los que nunca salieron en el cartel\ny cargan el bombo como quien carga la piel.",1,0,[[7,7,7],[7,6,7]],[330,0,970,8]]
].map((x,i)=>({id:"demo-"+i,t:x[0],n:x[1],h:x[2],l:x[3],v:x[4],nue:x[5],notas:x[6],pr:x[7],i}));
const D=864e5,mal=k=>{throw new Error(k)},yo=()=>({h:String((S.artist||{}).handle||"tu").toLowerCase(),n:(S.artist||{}).name||"Tú"});
let E;const nace=()=>{E={f:"escribir",t:Date.now(),resp:null,ju:[],mis:[],notas:{},fuera:{},fin:null}};nace();
const med=(z,k)=>z.reduce((a,b)=>a+b[k],0)/z.length,r1=x=>Math.round(x*10)/10,votos=v=>v.v+(E.mis.includes(v.id)?1:0);
/* pasan las 5 más votadas y las empatadas en el corte */
const cinco=()=>{const L=V.slice().sort((a,b)=>votos(b)-votos(a)),c=votos(L[4]);return V.filter(v=>votos(v)>=c&&votos(v)>0)};
const cuenta=()=>{const F=cinco(),todas=F.every(v=>E.notas[v.id]);return F.map(v=>{const n=v.notas.concat(todas?[E.notas[v.id]]:[]);return{v,m:r1((med(n,0)+med(n,1)+med(n,2))/3),le:r1(med(n,0)),o:r1(med(n,1)),b:r1(med(n,2)),x:votos(v),fuera:E.fuera[v.id]||null}})
  .sort((a,b)=>!!a.fuera-!!b.fuera||b.m-a.m||b.le-a.le||b.o-a.o||b.x-a.x||a.v.i-b.v.i)};
const quien=h=>{h=String(h).trim().replace(/^@/,"").toLowerCase();return h===yo().h?yo():V.some(v=>v.h===h)?mal("rf_participa"):GENTE.find(g=>g.h===h)||mal("rf_no_esta")};
const F={
 rf_estado(){const a=E.f,iso=d=>new Date(E.t+d).toISOString(),mia=E.resp&&E.resp.h===yo().h;
  E.ju.forEach(j=>{if(j.ok==null&&Date.now()-j.at>400)j.ok=true});
  const o={fase:a,admin:true,escribir:iso(a==="escribir"?2*D:-1e3),votar:a==="escribir"?null:iso(3*D),jurado:a==="jurado"?iso(2*D):null,premio:a==="fin"?iso(2*D):null,premiado:false,
   resp:mia?true:null,juez:a==="jurado"?true:null,lista_abierta:a==="escribir"||a==="espera",puede_votar:true,mis_votos:E.mis.slice(),responsable:E.resp&&{n:E.resp.n,h:E.resp.h,ok:true},jueces:(a==="escribir"||a==="espera"?E.ju:E.ju.filter(j=>j.ok)).map(j=>({n:j.n,h:j.h,ok:j.ok}))};
  if(a==="jurado")o.finalistas=cinco().map(v=>({id:v.id,t:v.t,l:v.l,mi:E.notas[v.id]||null}));
  if(a==="fin"){let p=0;o.finalistas=cuenta().map(z=>({id:z.v.id,t:z.v.t,n:z.v.n,h:z.v.h,p:z.fuera?null:++p,m:z.m,le:z.le,o:z.o,b:z.b,v:z.x,fuera:z.fuera,nuevos:z.v.nue,pr:z.v.pr}))}
  return o},
 rf_votables(){return V.map(v=>({id:v.id,title:v.t,lyrics:v.l})).sort((a,b)=>(a.id.slice(-1)*5+3)%8-(b.id.slice(-1)*5+3)%8)},
 rf_votar(a){const i=E.mis.indexOf(a.p_entry);if(!a.p_si){if(i>=0)E.mis.splice(i,1)}else if(i<0){if(E.mis.length>2)mal("rf_tope");E.mis.push(a.p_entry)}return E.mis.slice()},
 /* si la persona responsable es inventada, elige ella al jurado, como pasaría de verdad */
 rf_designar(a){E.resp=quien(a.p_handle);E.ju=E.resp.h===yo().h?[]:GENTE.filter(g=>g.h!==E.resp.h).slice(0,3).map(g=>({...g,ok:null,at:Date.now()}))},
 rf_jurado(a){const h=a.p_handle;if(!a.p_si){E.ju=E.ju.filter(j=>j.h!==h);return}const g=quien(h);if(E.ju.some(j=>j.h===g.h))return;if(E.ju.length>4)mal("rf_tope");E.ju.push({...g,ok:g.h===yo().h?true:null,at:Date.now()})},
 rf_puntuar(a){E.notas[a.p_entry]=[a.p_letra,a.p_orig,a.p_beat]},
 rf_fuera(a){if(a.p_motivo)E.fuera[a.p_entry]=a.p_motivo;else delete E.fuera[a.p_entry]}
};
window.rfDemo=async(f,a)=>{await new Promise(z=>setTimeout(z,120));return F[f](a)};
const QUE={escribir:["Designa a la persona responsable. Si te pones a ti, eliges tú al jurado; si eliges a otra, lo elige ella.","Cerrar la escritura y votar"],votar:["Vota como una persona más. El resto de votos ya están dados.","Terminar la votación"],espera:["Faltan personas en el jurado, así que la final espera.","Completar el jurado"],jurado:["Aquí puntúas como jurado. Otras dos personas ya han puntuado. Si no puntúas a todas, tus notas no cuentan.","Terminar y ver el resultado"],fin:["Esto lo ve todo el mundo, menos las pistas y «Dejar fuera», que son solo tuyas. Fíjate en «Ruido blanco».","Empezar otra vez"]};
window.rfDemoBarra=(el,e,carga)=>{const q=QUE[e.fase],c=document.createElement("div");c.className="card rfdm";
 c.innerHTML=`<b>Reto de prueba</b><p class="mut rfd">Solo está en este móvil y nada se guarda. ${q[0]}</p>${e.fase==="escribir"?`<div class="rfdp">${[yo()].concat(GENTE).map(g=>`<button type="button" class="pill xs" data-dp="${g.h.replace(/[^\w.-]/g,"")}">&lrm;@${g.h.replace(/[^\w.-]/g,"")}</button>`).join("")}</div>`:""}<button type="button" class="pill rfds">${q[1]}</button>`;
 const hz=matchMedia("(orientation:landscape) and (min-width:560px) and (max-height:520px)").matches;
 if(hz&&e.fase==="jurado")el.querySelector(".rfde").append(c);else if(hz&&e.fase==="fin")el.querySelector(".rfiz").append(c);else el.querySelector(".rfas").after(c);
 c.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{const i=el.querySelector(E.resp&&E.resp.h===yo().h?"#rfjur":"#rfres")||el.querySelector("#rfres");if(!i)return;i.value="@"+b.dataset.dp;const z=el.querySelector(`[data-ir="${i.id}"]`);z.click()});
 c.querySelector(".rfds").onclick=()=>{E.t=Date.now();E.ju.forEach(j=>j.ok=true);const s=E.f;
  if(s==="fin"){nace();el.querySelector("#rtx").click();setTimeout(()=>rfAbre("demo","Reto de prueba"),420);return}
  if(s==="espera")GENTE.forEach(g=>{if(E.ju.length<3&&!E.ju.some(j=>j.h===g.h)&&!(E.resp&&E.resp.h===g.h))E.ju.push({...g,ok:true,at:0})});
  E.f=s==="escribir"?"votar":s==="votar"?(E.ju.length<3?"espera":"jurado"):s==="espera"?"jurado":"fin";el.scrollTop=0;carga()}};
})();
