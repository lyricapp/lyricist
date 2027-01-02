const C="lyricist-0.4.0-607";
const F="lyricist-fijos",FIJO=/\/(fonts-v\d+\.css|tex-[a-z0-9]+-v\d+\.webp|(fcov|fuentes)\/[a-z0-9-]+-v\d+\.woff2)$/;
const deCopia=new Set();
const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("t")),ms))]);
const SI=["./index.html","./improvements.css","./teclado.css","./teclado.js","./tacto.js","./barra.js","./lectura.js","./horizontal.js","./horizontal.css","./graba.js","./taller.js","./comp.js","./cartel.js","./dsp.js","./techo.js","./cabina.js","./pantalla.js","./micro.js","./mesa.js","./espacio.js","./clip.js","./prim.js","./pros.js","./carne.js","./cifras.js","./dosier.js","./conmigo.js","./versiones.js","./voznota.js","./productor.css","./productor.js","./eco.css","./eco.js","./banner.css","./banner.js","./equipo.css","./equipo.js","./idioma.js","./llegan.js","./letra.js","./proteccion.js","./letra.css","./comenta.js","./llamada.js","./red.js","./comunidad.js","./comunidad.css","./separa.js","./separa.css","./sonic.js","./sonic.css","./tonalidad.js","./tonalidad.css","./voz.js","./voz.css","./vad.js","./ideas.js","./escucha.js","./ideas.css","./rimas.js","./prim-ondas-v1.js","./avisos.js","./tono.js","./avisos.css","./ventas.js","./ventas.css","./comenta.css","./llamada.css","./strikes.css","./strikes.js","./parecido.js","./guia.css","./guia.js","./detecta.js","./iconos.js","./afina.js","./inclina.js","./manifest.webmanifest","./retofinal.css"];
const YA=["./icon.svg","./apple-touch-icon.png","./tex-vidriocanto-v3.webp","./tex-arcohoja-v1.webp","./tex-arcohojaluz-v1.webp","./tex-arcopie-v1.webp","./tex-arcopieluz-v1.webp","./tex-arcotumb-v1.webp","./tex-arcotumbluz-v1.webp","./tex-grabacuerpo-v1.webp","./tex-grabaluz-v1.webp","./tex-mesamando-v1.webp","./tex-lentes-v1.webp","./tex-lentelarga-v1.webp","./tex-lentelargaluz-v1.webp","./tex-mesafader-v1.webp","./tex-microfrente-v1.webp","./tex-microluz-v1.webp","./tex-microsombra-v1.webp","./tex-microhalo-v1.webp","./tex-vidriofino-v1.webp","./mp3enc.js","./umami-loader.js","./que-es-lyricist.html","./icon-192.PNG","./icon-512.PNG"];
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
async function trae(c,u,veces,ya){if(await c.match(u))return;if(ya){const m=await caches.match(u,{ignoreSearch:true});if(m){await c.put(u,m);return}}for(let i=0;;i++){try{const r=await fetch(u,{cache:"no-cache"});if(!r.ok)throw 0;await c.put(u,r);return}catch(e){if(i+1>=veces)throw e;await pausa(700*(i+1)*(i+1))}}}
async function enTandas(c,us,veces,n,ya){const r=new Array(us.length);let i=0;await Promise.all(Array.from({length:Math.min(n,us.length)},async()=>{while(i<us.length){const j=i++;try{await trae(c,us[j],veces,ya);r[j]={status:"fulfilled"}}catch(e){r[j]={status:"rejected"}}}}));return r}
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{
  const antes=(await caches.keys()).some(k=>k!==C&&k!==F&&k.indexOf("lyricist-")===0),c=await caches.open(C);
  const r=await enTandas(c,SI,4,6);
  if(antes&&r[0].status==="rejected")throw new Error("incompleta");
  await enTandas(c,YA,2,4,1);
})())});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==F&&k.indexOf("lyricist-")===0).map(k=>caches.delete(k)))).then(()=>caches.open(F)).then(c=>Promise.all(["./fonts-v1.css","./fonts-v2.css"].map(u=>c.delete(u)))).catch(()=>{}).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const fijo=FIJO.test(u.pathname);
  if(fijo||/\/(icon-\d+\.PNG|mp3enc\.js)$/.test(u.pathname)||/\.(webp|png|svg|jpe?g|gif|ico)$/i.test(u.pathname)){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(fijo?F:C).then(c=>c.put(r,cp))}return res})));
    return;
  }
  const appNav=r.mode==="navigate"&&(u.pathname==="/"||/\/index\.html$/.test(u.pathname));
  const red=fetch(r,{cache:"no-cache"}).then(res=>{if(res&&res.status===200){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(appNav?"./index.html":r,cp)).catch(()=>{}))}return res});
  const copia=()=>appNav?caches.match("./index.html"):caches.match(r,{ignoreSearch:true});
  e.waitUntil(red.catch(()=>{}));
  e.respondWith((async()=>{
    if(!appNav&&deCopia.has(e.clientId)){const m=await copia();if(m)return m}
    try{const res=await wait(red,3500);if(res.status<500&&res.status!==404)return res}catch(_){}
    let m=await copia();
    if(!m&&/\.(js|css)$/.test(u.pathname))for(let i=0;i<4&&!m;i++){try{const res=await(i?fetch(r,{cache:"no-cache"}):red);if(res.status<500&&res.status!==404){if(i&&res.status===200){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,cp)).catch(()=>{}))}return res}}catch(_){}await pausa(600*(i+1)*(i+1));m=await copia()}if(m&&appNav&&e.resultingClientId){if(deCopia.size>20)deCopia.clear();deCopia.add(e.resultingClientId)}
    return m||red;
  })());
});
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){}
  const url=(d&&typeof d.url==="string"&&d.url.indexOf("./")===0)?d.url:"./";
  e.waitUntil(self.registration.showNotification((d&&d.title)||"Lyricist",{
    body:(d&&d.body)||"",
    icon:"./icon-192.PNG",
    badge:"./icon-192.PNG",
    tag:(d&&d.tag)||"lyricist",
    renotify:false,
    silent:(h=>h>=22||h<9)(new Date().getHours()),
    data:{url:url},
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
