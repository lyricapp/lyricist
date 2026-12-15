const C="lyricist-0.3.9-3";
const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("t")),ms))]);
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(["./","./index.html","./improvements.css","./manifest.webmanifest","./mp3enc.js","./icon-192.PNG","./icon-512.PNG"].map(u=>c.add(u)))))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(wait(fetch(r,{cache:"no-cache"}),5000).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r.mode==="navigate"?"./index.html":r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./index.html"))));
});
