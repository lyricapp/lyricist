const C="lyricist-0.4.0-425";
/* Archivos con versión en el nombre (fuentes/…-v1.woff2, tex-…-v1.webp): su contenido no cambia nunca,
   así que se conservan al publicar. Si uno cambia, debe estrenar nombre (v2). */
const F="lyricist-fijos",FIJO=/\/(fonts-v\d+\.css|tex-[a-z0-9]+-v\d+\.webp|(fcov|fuentes)\/[a-z0-9-]+-v\d+\.woff2)$/;
const deCopia=new Set();
const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("t")),ms))]);
/* Piezas sin las que la app queda a medias (SI) y las que pueden llegar después (YA).
   Una versión nueva solo sustituye a la anterior cuando tiene todas las SI: si la red se corta a mitad, sigue la
   copia buena de antes y la próxima vez se baja solo lo que falte. */
const SI=["./index.html","./improvements.css","./teclado.css","./teclado.js","./tacto.js","./barra.js","./lectura.js","./horizontal.js","./horizontal.css","./graba.js","./taller.js","./comp.js","./cartel.js","./dsp.js","./cabina.js","./pantalla.js","./micro.js","./mesa.js","./espacio.js","./clip.js","./prim.js","./voznota.js","./productor.css","./productor.js","./eco.css","./eco.js","./banner.css","./banner.js","./equipo.css","./equipo.js","./idioma.js","./llegan.js","./letra.js","./letra.css","./comenta.js","./llamada.js","./ideas.js","./ideas.css","./rimas.js","./prim-ondas-v1.js","./avisos.js","./tono.js","./avisos.css","./ventas.js","./ventas.css","./comenta.css","./llamada.css","./strikes.css","./strikes.js","./parecido.js","./guia.css","./guia.js","./detecta.js","./iconos.js","./afina.js","./inclina.js","./manifest.webmanifest","./retofinal.css"];
const YA=["./icon.svg","./apple-touch-icon.png","./tex-vidriocanto-v3.webp","./tex-arcohoja-v1.webp","./tex-arcohojaluz-v1.webp","./tex-arcopie-v1.webp","./tex-arcopieluz-v1.webp","./tex-arcotumb-v1.webp","./tex-arcotumbluz-v1.webp","./tex-grabacuerpo-v1.webp","./tex-grabaluz-v1.webp","./tex-mesamando-v1.webp","./tex-mesafader-v1.webp","./tex-microfrente-v1.webp","./tex-microluz-v1.webp","./tex-microsombra-v1.webp","./tex-microhalo-v1.webp","./tex-vidriofino-v1.webp","./mp3enc.js","./umami-loader.js","./que-es-lyricist.html","./icon-192.PNG","./icon-512.PNG"];
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function trae(c,u,veces){if(await c.match(u))return;for(let i=0;;i++){try{const r=await fetch(u,{cache:"no-cache"});if(!r.ok)throw 0;await c.put(u,r);return}catch(e){if(i+1>=veces)throw e;await pausa(700*(i+1)*(i+1))}}}
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{
  const antes=(await caches.keys()).some(k=>k!==C&&k!==F&&k.indexOf("lyricist-")===0),c=await caches.open(C);
  const r=await Promise.allSettled(SI.map(u=>trae(c,u,4)));
  if(antes&&r.some(x=>x.status==="rejected"))throw new Error("incompleta");
  await Promise.allSettled(YA.map(u=>trae(c,u,2)));
  try{const f=await caches.open(F);if(!await f.match("./fonts-v2.css"))await f.add("./fonts-v2.css")}catch(_){}
})())});
/* Al activar una versión nueva solo se retiran las cachés antiguas de
   Lyricist. Los datos del usuario (IndexedDB y localStorage) no se tocan
   nunca: una actualización no debe perder audios ni canciones. */
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==F&&k.indexOf("lyricist-")===0).map(k=>caches.delete(k)))).then(()=>caches.open(F)).then(c=>Promise.all(["./fonts-v1.css","./fonts-v2.css"].map(u=>c.delete(u)))).catch(()=>{}).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  /* Archivos que no cambian (tipografías, iconos, codificador MP3): primero la copia guardada */
  const fijo=FIJO.test(u.pathname);
  if(fijo||/\/(icon-\d+\.PNG|mp3enc\.js)$/.test(u.pathname)){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(fijo?F:C).then(c=>c.put(r,cp))}return res})));
    return;
  }
  /* Solo la navegación a la app («/» o index.html) se guarda como cáscara de
     la app. Otras páginas (p. ej. privacidad.html) se guardan con su propia
     dirección: si se guardaran como index.html, al abrir la app sin conexión
     podría servirse la página de privacidad en lugar de Lyricist. */
  const appNav=r.mode==="navigate"&&(u.pathname==="/"||/\/index\.html$/.test(u.pathname));
  /* Lo último de la red. Si tarda más de 3,5 s se abre la copia guardada; si no hay copia, se sigue esperando:
     una red lenta no es un fallo, y dar el archivo por perdido dejaba la app a medias. Lo que llega tarde se guarda. */
  const red=fetch(r,{cache:"no-cache"}).then(res=>{if(res&&res.status===200){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(appNav?"./index.html":r,cp)).catch(()=>{}))}return res});
  const copia=()=>appNav?caches.match("./index.html"):caches.match(r,{ignoreSearch:true});
  e.waitUntil(red.catch(()=>{}));
  e.respondWith((async()=>{
    /* si la página salió de la copia, sus piezas también: así nunca se mezclan dos versiones */
    if(!appNav&&deCopia.has(e.clientId)){const m=await copia();if(m)return m}
    try{const res=await wait(red,3500);if(res.status<500)return res}catch(_){}
    let m=await copia();
    /* sin copia y sin red: una pieza de la app se vuelve a pedir antes de darla por perdida */
    if(!m&&/\.(js|css)$/.test(u.pathname))for(let i=0;i<4&&!m;i++){try{const res=await(i?fetch(r,{cache:"no-cache"}):red);if(res.status<500){if(i&&res.status===200){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,cp)).catch(()=>{}))}return res}}catch(_){}await pausa(600*(i+1)*(i+1));m=await copia()}if(m&&appNav&&e.resultingClientId){if(deCopia.size>20)deCopia.clear();deCopia.add(e.resultingClientId)}
    return m||red;
  })());
});
/* Notificaciones push: muestra el aviso y, al tocarlo, abre Lyricist en la
   pantalla del evento (enlace profundo ./#n=... que la app enruta al abrir). */
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){}
  const url=(d&&typeof d.url==="string"&&d.url.indexOf("./")===0)?d.url:"./";
  e.waitUntil(self.registration.showNotification((d&&d.title)||"Lyricist",{
    body:(d&&d.body)||"",
    icon:"./icon-192.PNG",
    badge:"./icon-192.PNG",
    tag:(d&&d.tag)||"lyricist",
    renotify:false,
    /* de noche (22:00 a 9:00, hora del móvil) llega sin sonido ni vibración, donde el sistema lo permite */
    silent:(h=>h>=22||h<9)(new Date().getHours()),
    data:{url:url},
    /* una llamada insiste y se queda en pantalla hasta que se atiende */
    ...(d&&d.llama?{requireInteraction:true,renotify:true,vibrate:[300,200,300,200,300]}:{})
  }).then(()=>d&&d.llama?clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage({t:"llama"}))):0));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||"./";
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if("focus" in c){try{c.navigate(url)}catch(_){}return c.focus()}}
    return clients.openWindow(url);
  }));
});
/* Si el navegador rota la suscripción, se renueva con la misma clave y la app
   vuelve a guardarla en el servidor al recibir el mensaje. */
self.addEventListener("pushsubscriptionchange",e=>{
  e.waitUntil((async()=>{
    try{
      const key=e.oldSubscription&&e.oldSubscription.options&&e.oldSubscription.options.applicationServerKey;
      if(key)await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    }catch(_){}
    const cs=await clients.matchAll({type:"window",includeUncontrolled:true});
    cs.forEach(c=>{try{c.postMessage({t:"push-sub-changed"})}catch(_){}});
  })());
});
