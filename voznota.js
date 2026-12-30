/* Notas de voz en los comentarios. El servidor decide quién puede enviarlas (Pro); escucharlas no depende del plan. Suenan en el reproductor.
   Se convierten siempre a MP3 mono: lo que graba un iPhone suena en Android y al revés. */
(function(){
"use strict";
const MAX=60,N=36;let R=null,au=null,sona=null;const mem=new Map();
const mmss=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"),onda=o=>[...(o||"3".repeat(N))].map(c=>`<i style="height:${14+ +c*9.5}%"></i>`).join("");
const b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const caja=()=>document.querySelector(".vce"),calla=()=>{try{typeof playing!=="undefined"&&playing&&pause()}catch(e){}};
window.vozH=m=>`<div class="vco" data-voz="${m.id}"><button data-a="vozplay" data-v="${m.id}" aria-label="${esc(comTx("voz"))}">${ic("play")}</button><span class="vcon">${onda(m.onda)}</span><time>${mmss(m.voz_seg)}</time></div>`;
window.vozMic=e=>{e.innerHTML=`<button data-a="vozrec" aria-label="${esc(comTx("voz"))}">${ic("mic")}</button>`};
/* conversor propio en segundo plano: 40 kbit/s, unos 300 KB por minuto */
async function mp3(f){const src=await(await fetch("./mp3enc.js")).text(),u=URL.createObjectURL(new Blob([src+";onmessage=e=>{const f=e.data,k=new lamejs.Mp3Encoder(1,24000,40),p=[];for(let i=0;i<f.length;i+=1152){const b=new Int16Array(Math.min(1152,f.length-i));for(let j=0;j<b.length;j++)b[j]=Math.max(-32768,Math.min(32767,f[i+j]*32767));p.push(new Uint8Array(k.encodeBuffer(b)))}p.push(new Uint8Array(k.flush()));postMessage(new Blob(p,{type:'audio/mpeg'}))}"],{type:"text/javascript"})),w=new Worker(u);
 try{return await new Promise((ok,no)=>{w.onmessage=e=>ok(e.data);w.onerror=()=>no(new Error("mp3"));w.postMessage(f)})}finally{w.terminate();URL.revokeObjectURL(u)}}
/* de lo grabado a MP3 mono de 24 kHz, con el volumen parejo y los silencios de los bordes fuera */
async function prepara(blob){const C=window.AudioContext||window.webkitAudioContext,c=new C();let b;try{b=await c.decodeAudioData(await blob.arrayBuffer())}finally{c.close().catch(()=>{})}
 const o=new OfflineAudioContext(1,Math.max(1,Math.ceil(b.duration*24000)),24000),q=o.createBufferSource();q.buffer=b;q.connect(o.destination);q.start();const m=await o.startRendering(),d=m.getChannelData(0),W=480;
 let pico=0;for(const v of d)pico=Math.max(pico,Math.abs(v));if(pico<.004)throw new Error("silencio");
 const k=Math.max(.012,pico*.05);let a=0,z=d.length;const alto=i=>{for(let j=i;j<Math.min(d.length,i+W);j++)if(Math.abs(d[j])>k)return true};while(a<z-W&&!alto(a))a+=W;while(z-W>a&&!alto(z-W))z-=W;a=Math.max(0,a-3600);z=Math.min(d.length,z+4800,a+MAX*24000);
 const n=z-a,x=new AudioBuffer({numberOfChannels:1,length:n,sampleRate:24000}),y=x.getChannelData(0),g=Math.min(8,.89/pico);for(let i=0;i<n;i++)y[i]=d[a+i]*g;
 const P=[];for(let i=0;i<N;i++){let s=0,e0=Math.floor(n*i/N),e1=Math.max(e0+1,Math.floor(n*(i+1)/N));for(let j=e0;j<e1;j++)s+=y[j]*y[j];P.push(Math.sqrt(s/(e1-e0)))}const M=Math.max(...P,1e-4);
 return{blob:await mp3(y),seg:Math.max(.1,Math.round(n/2400)/10),onda:P.map(v=>Math.min(9,Math.round(9*Math.sqrt(v/M)))).join("")}}
function para(){if(!R)return;clearInterval(R.t);R.st&&R.st.getTracks().forEach(t=>t.stop());R.ctx&&R.ctx.close().catch(()=>{});R=null}
function limpia(){para();calla0();const c=caja();if(!c)return;c.classList.remove("graba");const o=c.querySelector(".vco");o&&o.remove();vozMic(c.querySelector(".vcvz"));const t=c.querySelector("textarea");t&&t.oninput&&t.oninput()}
const calla0=()=>{if(au){au.pause();au=null}if(sona){const b=document.querySelector(`[data-voz="${sona}"] button`);if(b)b.innerHTML=ic("play");sona=null}};
async function suena(id,url){calla();if(sona===id&&au){if(au.paused){await au.play()}else au.pause();return}calla0();sona=id;const a=au=new Audio(url);mediaOwn(a,comTx("voz"));const p=()=>{const c=document.querySelector(`[data-voz="${id}"]`);if(!c)return;c.querySelector("button").innerHTML=ic(a.paused?"play":"pause");const I=c.querySelectorAll(".vcon i"),k=a.duration?a.currentTime/a.duration*I.length:0;I.forEach((x,i)=>x.classList.toggle("y",i<k))};
 ["play","pause","timeupdate"].forEach(e=>a.addEventListener(e,p));a.addEventListener("ended",()=>{a.currentTime=0;p()});await a.play()}
Object.assign(A,{
 vozrec:async()=>{if(R)return;calla();calla0();const c=caja();R={};const yo=R;try{const st=await micStream("nota");if(R!==yo||!c.isConnected){st.getTracks().forEach(t=>t.stop());return}const r=micRecorder(st,micMime()),ch=[];R.st=st;R.r=r;R.i=Date.now();
   const C=window.AudioContext||window.webkitAudioContext,x=R.ctx=new C(),an=x.createAnalyser();an.fftSize=512;x.createMediaStreamSource(st).connect(an);const D=new Uint8Array(512);
   r.ondataavailable=e=>e.data.size&&ch.push(e.data);r.onstop=async()=>{para();const o=c.querySelector(".vco");try{const v=await prepara(new Blob(ch,{type:r.mimeType}));v.url=URL.createObjectURL(v.blob);yo.v=c._v=v;if(!o)return;o.outerHTML=`<div class="vco" data-voz="previa"><button data-a="vozno" aria-label="${esc(comTx("delB"))}">${ic("trash")}</button><button data-a="vozplay" data-v="previa" aria-label="${esc(comTx("voz"))}">${ic("play")}</button><span class="vcon">${onda(v.onda)}</span><time>${mmss(v.seg)}</time></div>`;c.querySelector(".vcvz").innerHTML=`<button data-a="vozenv" aria-label="${esc(comTx("env"))}">${ic("send")}</button>`}catch(e){limpia();msgErr(pct("trackFail"))}};
   c.classList.add("graba");c.insertAdjacentHTML("afterbegin",`<div class="vco"><span class="vcon">${onda("0".repeat(N))}</span><time>0:00</time></div>`);c.querySelector(".vcvz").innerHTML=`<button data-a="vozfin" aria-label="■">${ic("stop")}</button>`;const I=[...c.querySelectorAll(".vcon i")],T=c.querySelector(".vco time");
   R.t=setInterval(()=>{if(!c.isConnected){try{r.onstop=null;r.stop()}catch(e){}para();return}an.getByteTimeDomainData(D);let m=0;for(const v of D)m=Math.max(m,Math.abs(v-128));for(let i=0;i<I.length-1;i++)I[i].style.height=I[i+1].style.height;I[I.length-1].style.height=Math.min(100,14+m*1.6)+"%";const s=(Date.now()-yo.i)/1000;T.textContent=mmss(s);if(s>=MAX)A.vozfin()},90);r.start()}
  catch(e){limpia();msgErr(e&&e.name==="NotAllowedError"&&t("micNo")!=="micNo"?t("micNo"):pct("errGen"))}},
 vozfin:()=>{if(R&&R.r&&R.r.state!=="inactive")R.r.stop()},
 vozno:()=>limpia(),
 vozenv:async()=>{const c=caja(),v=c&&c._v;if(!v)return;const b=c.querySelector("[data-a=vozenv]");b.disabled=true;if(await comManda({datos:await b64(v.blob),seg:v.seg,onda:v.onda})){c._v=null;limpia()}else b.disabled=false},
 vozplay:async(id,v)=>{try{if(v==="previa"){await suena(v,caja()._v.url);return}let u=mem.get(v);if(!u){const r=await pcCli().from("private_collab_voces").select("datos").eq("comentario_id",v).maybeSingle();if(r.error||!r.data)throw 0;const s=atob(r.data.datos),q=new Uint8Array(s.length);for(let i=0;i<s.length;i++)q[i]=s.charCodeAt(i);u=URL.createObjectURL(new Blob([q],{type:"audio/mpeg"}));mem.set(v,u)}await suena(v,u)}catch(e){msgErr(pct("trackFail"))}}
});
const m0=A.mclose;if(m0)A.mclose=function(){para();if(au&&au.paused)calla0();return m0.apply(this,arguments)};
})();
