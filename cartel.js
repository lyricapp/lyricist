/* ===== Compartir con cartel =====
   Al compartir una canción, un perfil, un reto, un duelo o un evento se puede mandar el enlace o una imagen vertical
   para historias, con su código QR. Se dibuja en el dispositivo; ninguna foto se amplía por encima de su tamaño. */
"use strict";
(()=>{
const P={
 h:["Compartir","Share","分享","مشاركة","Bagikan","Partager"],
 en:["Enviar enlace","Send link","发送链接","أرسل الرابط","Kirim tautan","Envoyer le lien"],
 im:["Imagen para historias","Image for stories","快拍图片","صورة للقصص","Gambar untuk story","Image pour stories"],
 cp:["Enlace copiado. Pégalo en el adhesivo de enlace de tu historia.","Link copied. Paste it into your story’s link sticker.","链接已复制，可粘贴到快拍的链接贴纸中。","تم نسخ الرابط. الصقه في ملصق الرابط في قصتك.","Tautan disalin. Tempel di stiker tautan story-mu.","Lien copié. Colle-le dans le sticker lien de ta story."],
 mal:["No se ha podido crear la imagen. El enlace sí se puede enviar.","Could not create the image. You can still send the link.","无法生成图片，仍可发送链接。","تعذّر إنشاء الصورة. ما زال بإمكانك إرسال الرابط.","Gambar gagal dibuat. Tautan tetap bisa dikirim.","Impossible de créer l’image. Tu peux quand même envoyer le lien."],
 k:{cancion:["Canción","Song","歌曲","أغنية","Lagu","Chanson"],perfil:["Artista","Artist","艺人","فنان","Artis","Artiste"],reto:["Reto","Challenge","挑战","تحدٍّ","Tantangan","Défi"],duelo:["Duelo de rimas","Rhyme duel","押韵对决","مبارزة قوافٍ","Duel rima","Duel de rimes"],evento:["Evento","Event","活动","فعالية","Acara","Événement"]},
 q:{cancion:["Escanéalo y lee la letra","Scan to read the lyrics","扫码阅读歌词","امسح واقرأ الكلمات","Pindai dan baca liriknya","Scanne et lis les paroles"],perfil:["Escanéalo y entra en el perfil","Scan to open the profile","扫码查看主页","امسح لفتح الملف","Pindai untuk membuka profil","Scanne pour ouvrir le profil"],reto:["Escanéalo y participa","Scan to join","扫码参与","امسح وشارك","Pindai dan ikut","Scanne et participe"],duelo:["Escanéalo y lee los versos","Scan to read the bars","扫码阅读对决","امسح واقرأ الأبيات","Pindai dan baca baitnya","Scanne et lis les vers"],evento:["Escanéalo y mira los detalles","Scan for details","扫码查看详情","امسح لرؤية التفاصيل","Pindai untuk detailnya","Scanne pour les détails"]}};
const li=()=>{const l=S.lang|0;return l>=0&&l<6?l:0},x=k=>P[k][li()];
const W=1080,H=1920,FT="'L Inter',system-ui,-apple-system,'Segoe UI',sans-serif";
const foto=(u,ms)=>new Promise(ok=>{if(!u)return ok(null);const i=new Image(),t=setTimeout(()=>ok(null),ms||6000);if(/^https?:/.test(u)&&!u.startsWith(location.origin))i.crossOrigin="anonymous";i.onload=()=>{clearTimeout(t);ok(i.naturalWidth?i:null)};i.onerror=()=>{clearTimeout(t);ok(null)};i.src=u});
/* parte el texto en líneas; si no cabe en las que hay, termina en puntos suspensivos */
function lineas(g,s,w,n){s=String(s||"").replace(/\s+/g," ").trim();if(!s)return[];const cjk=/[\u3040-\u30ff\u3400-\u9fff]/.test(s),T=cjk?[...s]:s.split(" "),j=cjk?"":" ",L=[];let c="";
 const parte=q=>{while(g.measureText(q).width>w&&[...q].length>1){let k=[...q],a=k.length;while(a>1&&g.measureText(k.slice(0,a).join("")).width>w)a--;L.push(k.slice(0,a).join(""));q=k.slice(a).join("")}return q};
 for(const p of T){const v=c?c+j+p:p;if(g.measureText(v).width<=w)c=v;else{if(c)L.push(c);c=parte(p)}}if(c)L.push(c);
 if(L.length>n){L.length=n;let u=L[n-1];while(u&&g.measureText(u+"…").width>w)u=[...u].slice(0,-1).join("");L[n-1]=u.trimEnd()+"…"}return L}
const caja=(g,x0,y,w,h,r)=>{g.beginPath();g.moveTo(x0+r,y);g.arcTo(x0+w,y,x0+w,y+h,r);g.arcTo(x0+w,y+h,x0,y+h,r);g.arcTo(x0,y+h,x0,y,r);g.arcTo(x0,y,x0+w,y,r);g.closePath()};
async function dibuja(o){
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),oro=(x0,y0,x1,y1)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,"#ffe3b3");q.addColorStop(.45,"#e0a766");q.addColorStop(1,"#a8683a");return q};
 const svg="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(LWM.W.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="1469" height="460" ').replace(/var\(--wmf,(#\w+)\)/g,"$1"));
 const [cielo,marca,im]=await Promise.all([foto("./tex-cielo-v1.webp"),foto(svg),foto(o.img)]);
 try{await Promise.all([700,600,500].map(p=>document.fonts.load(p+" 40px "+FT,"Aá")))}catch(e){}
 g.fillStyle="#170c06";g.fillRect(0,0,W,H);
 if(cielo){const w=Math.min(W,cielo.naturalWidth),h=Math.min(H,cielo.naturalHeight);g.drawImage(cielo,0,0,w,h,0,0,W,H)}
 /* luz de arriba a la izquierda y pie en sombra */
 let q=g.createRadialGradient(140,60,20,140,60,1300);q.addColorStop(0,"rgba(240,168,96,.42)");q.addColorStop(.5,"rgba(190,104,48,.16)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,W,H);
 q=g.createLinearGradient(0,H*.6,0,H);q.addColorStop(0,"rgba(10,5,2,0)");q.addColorStop(1,"rgba(10,5,2,.6)");g.fillStyle=q;g.fillRect(0,0,W,H);
 if((S.lang|0)===3)g.direction="rtl";g.textAlign="center";g.textBaseline="alphabetic";
 /* medidas: la foto, como mucho a su tamaño real; el conjunto queda centrado dentro de lo que las redes no tapan */
 const red=o.k==="perfil",iw=im?im.naturalWidth:0,ih=im?im.naturalHeight:0,Q=im?240:340,tz=im?78:104,th=im?90:120,dz=im?40:46,dh=im?56:64;
 g.font="700 "+tz+"px "+FT;const T=lineas(g,o.t,W-180,im?2:4);g.font="500 "+dz+"px "+FT;const D=[].concat(o.s||[]).flatMap(l=>lineas(g,l,W-220,im?2:5)).slice(0,im?3:5);
 const fijo=60+T.length*th+(D.length?18+D.length*dh:0)+70+Q+44+76,z0=230,z1=1660,hueco=z1-z0-150-fijo-70,k=im?Math.min(1,(W-240)/iw,Math.min(860,hueco)/ih):0,pw=Math.round(iw*k),ph=Math.round(ih*k);
 const alto=(im?220+ph:250)+fijo;let y=z0+Math.max(0,(z1-z0-alto)/2);
 if(marca){const w=im?380:520,h=w*460/1469;g.drawImage(marca,(W-w)/2,y,w,h)}y+=im?150:210;
 if(im){const a=(W-pw)/2,r=red?Math.min(pw,ph)/2:Math.min(44,pw*.09);g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=70;g.shadowOffsetY=34;g.fillStyle="#120904";caja(g,a-9,y-9,pw+18,ph+18,r+9);g.fill();g.restore();
  g.fillStyle=oro(a,y,a+pw,y+ph);caja(g,a-9,y-9,pw+18,ph+18,r+9);g.fill();g.save();caja(g,a,y,pw,ph,r);g.clip();g.imageSmoothingQuality="high";g.drawImage(im,a,y,pw,ph);g.restore();y+=ph+70}else y+=40;
 g.fillStyle="#f0b46a";g.font="600 32px "+FT;const kk=P.k[o.k][li()];g.fillText(/[a-z]/i.test(kk)?kk.toLocaleUpperCase():kk,W/2,y+30);y+=60;
 g.fillStyle="#fff3e2";g.font="700 "+tz+"px "+FT;for(const l of T){y+=th;g.fillText(l,W/2,y-th*.2)}
 if(D.length){y+=18;g.fillStyle="#e2c5a5";g.font="500 "+dz+"px "+FT;for(const l of D){y+=dh;g.fillText(l,W/2,y-14)}}
 y+=70;const qr=CTH.qr(o.url,8),qa=(W-Q)/2;g.save();g.shadowColor="rgba(0,0,0,.5)";g.shadowBlur=40;g.shadowOffsetY=16;g.fillStyle="#fff";caja(g,qa,y,Q,Q,26);g.fill();g.restore();
 /* cada cuadro del código, a píxel entero: así se lee siempre */
 const n=qr.width/8,m=Math.max(1,Math.floor((Q-4)/n)),s=n*m,ax=Math.round((W-s)/2),ay=Math.round(y+(Q-s)/2),z=CTH.qr(o.url,m);g.imageSmoothingEnabled=false;g.save();caja(g,qa,y,Q,Q,26);g.clip();g.drawImage(z,ax,ay);g.restore();g.imageSmoothingEnabled=true;
 y+=Q+44;g.fillStyle="#fff3e2";g.font="600 34px "+FT;g.fillText(P.q[o.k][li()],W/2,y+22);
 g.fillStyle="#c9a27c";g.font="500 28px "+FT;g.direction="ltr";g.fillText("lyricist.es",W/2,y+66);
 const b=await new Promise(r=>c.toBlob(r,"image/png"));if(!b)throw new Error("cartel");return b}
window.cartelDibuja=dibuja;
window.cartelAbre=o=>{
 const v=document.getElementById("ctl");if(v)v.remove();const el=document.createElement("div");el.id="ctl";el.className="ovc ctl";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",x("h"));if((S.lang|0)===3)el.dir="rtl";
 el.innerHTML=`<div class="ovh"><b>${x("h")}</b><button class="ib sm" id="ctlx" aria-label="${t("close")}">${ic("x")}</button></div><div class="ctlp" aria-hidden="true"></div><div class="ctlb"><button type="button" class="pill" data-ct="l">${ic("send")}<span>${x("en")}</span></button><button type="button" class="pri" data-ct="i" disabled>${ic("image")}<span>${x("im")}</span></button></div>`;
 const vuelve=document.activeElement,velo=document.createElement("div");velo.className="ctlv";document.body.append(velo,el);requestAnimationFrame(()=>{velo.classList.add("in");el.classList.add("in")});
 let u="",blob=null,fuera=false;const cierra=()=>{if(fuera)return;fuera=true;el.classList.remove("in");velo.classList.remove("in");setTimeout(()=>{el.remove();velo.remove();if(u)URL.revokeObjectURL(u)},350);if(vuelve&&vuelve.isConnected)vuelve.focus({preventScroll:true})};
 el.querySelector("#ctlx").onclick=cierra;velo.onclick=cierra;el.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();cierra()}});el.querySelector("#ctlx").focus({preventScroll:true});
 el.querySelector('[data-ct="l"]').onclick=async()=>{await CTH.manda(o.url,o.ti||o.t);cierra()};
 const bi=el.querySelector('[data-ct="i"]');bi.onclick=async()=>{if(!blob)return;bi.disabled=true;/* copia y compartir salen del mismo toque: el teléfono solo los permite recién tocado */
  let ya=Promise.resolve(false);try{ya=navigator.clipboard.writeText(o.url).then(()=>true,()=>false)}catch(e){}
  const n=String(o.t||"").replace(/[^\p{L}\p{N} ._-]/gu,"").trim().slice(0,60);await CTH.blob(blob,"lyricist"+(n?" - "+n:"")+".png");bi.disabled=false;cierra();if(await Promise.race([ya,new Promise(r=>setTimeout(()=>r(false),400))]))msgOk(x("cp"))};
 dibuja(o).then(b=>{if(fuera)return;blob=b;u=URL.createObjectURL(b);const i=new Image();i.alt="";i.onload=()=>i.classList.add("in");i.src=u;el.querySelector(".ctlp").append(i);bi.disabled=false}).catch(()=>{if(fuera)return;el.querySelector(".ctlp").remove();bi.remove();msg(x("mal"))})};
})();
