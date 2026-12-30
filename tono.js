/* Tono de pantalla: cuatro niveles que se ven al momento en toda la app. Una web no puede saber si el móvil está en modo
   «Intenso» o «Natural»: en un Samsung se empieza ya suavizado, se pregunta y decide la persona. */
(function(){
"use strict";
if(typeof document==="undefined"||!window.TONO||!/Android/i.test(navigator.userAgent||""))return;
const X={
 t:["Tono de pantalla","Screen tone","屏幕色调","لون الشاشة","Rona layar","Teinte de l’écran"],
 d:["Si ves la madera muy roja o los colores muy vivos, baja el tono. Tus portadas se guardan igual.","If the wood looks too red or colours too vivid, tone them down. Your covers are saved unchanged.","如果木纹偏红或颜色过艳，可调低色调。你的封面保存时不受影响。","إذا بدا الخشب شديد الحمرة أو الألوان زاهية جدًا فخفّف اللون. تُحفظ أغلفتك كما هي.","Jika kayu tampak terlalu merah atau warna terlalu mencolok, turunkan ronanya. Sampulmu tetap tersimpan apa adanya.","Si le bois paraît trop rouge ou les couleurs trop vives, baisse la teinte. Tes pochettes sont enregistrées sans changement."],
 n0:["Original","Original","原始","الأصلي","Asli","Originale"],
 n1:["Suave","Soft","柔和","ناعم","Lembut","Douce"],
 n2:["Más suave","Softer","更柔和","أنعم","Lebih lembut","Plus douce"],
 n3:["Muy suave","Softest","最柔和","الأنعم","Paling lembut","Très douce"],
 q:["¿Ves los colores muy rojos o muy vivos?","Do colours look too red or too vivid?","颜色看起来偏红或过艳？","هل تبدو الألوان شديدة الحمرة أو الزهو؟","Warna tampak terlalu merah atau mencolok?","Les couleurs te semblent trop rouges ou trop vives ?"],
 a:["Ajustar","Adjust","调整","ضبط","Atur","Régler"]};
const x=k=>{const a=X[k],i=S.lang|0;return a[i]||a[0]},K="lyricist-tono",KP="lyricist-tono-pide",R=document.documentElement;
window.tonoCard=()=>`<div class="card"><b>${x("t")}</b><div class="fsr tnr" role="group" aria-label="${x("t")}">${[0,1,2,3].map(i=>`<button type="button" class="fsb${i===TONO.v?" on":""}" data-a="tono" data-v="${i}" aria-pressed="${i===TONO.v}">${x("n"+i)}</button>`).join("")}</div><p class="mut">${x("d")}</p></div>`;
let q=0;
A.tono=(id,v)=>{v=+v;if(!(v in TONO.N))return;try{localStorage.setItem(K,String(v))}catch(e){}pon(v)};
const pon=v=>{const de=TONO.v;TONO.v=v;
  /* pasa de un tono a otro sin salto */
  clearTimeout(q);if(!RMQ.matches){R.style.filter=TONO.css(de)||"saturate(1) hue-rotate(0deg)";void R.offsetHeight;R.style.transition="filter .4s ease"}
  R.style.filter=TONO.css(v)||(RMQ.matches?"":"saturate(1) hue-rotate(0deg)");
  q=setTimeout(()=>{R.style.transition="";R.style.filter=TONO.css(v)},RMQ.matches?0:460);
  try{const c=getComputedStyle(R).getPropertyValue("--stb").trim();if(c)stbMeta(c)}catch(e){}
  document.querySelectorAll('[data-a="tono"]').forEach(b=>{const on=+b.dataset.v===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})};
A.tonover=()=>{V.sset="disp";A.tab(null,"settings");V.sset="disp";render();setTimeout(()=>{const e=document.querySelector(".tnr");e&&e.scrollIntoView({block:"center",behavior:RMQ.matches?"auto":"smooth"})},350)};
/* En un Samsung se pregunta al rato de estar dentro; si no se elige nada, vuelve a los 30 días */
const samsung=async()=>{const u=navigator.userAgent;if(/SamsungBrowser|\bSM-[A-Z]\d/i.test(u))return true;
  try{const h=await navigator.userAgentData.getHighEntropyValues(["model"]);return/^(SM-|Galaxy)/i.test(h.model||"")}catch(e){return false}};
/* Chrome no dice el modelo hasta que se le pregunta: se apunta para que la próxima vez salga suavizado desde el primer instante */
if(!TONO.sam)samsung().then(s=>{if(!s)return;TONO.sam=true;try{localStorage.setItem("lyricist-sam","1");if(localStorage.getItem(K)===null)pon(2)}catch(e){}});
window.tonoPide=async()=>{try{if(localStorage.getItem(K)!==null||Date.now()-(+localStorage.getItem(KP)||0)<30*864e5||!await samsung())return false;
  if(V.modal||V.name!=="home"||document.hidden||/^(TEXTAREA|INPUT)$/.test((document.activeElement||{}).tagName||"")||GUEST)return false;
  localStorage.setItem(KP,String(Date.now()));msg(x("q"),()=>A.tonover(),x("a"));return true}catch(e){return false}};
let n=0;const iv=setInterval(async()=>{if(await tonoPide()||++n>10)clearInterval(iv)},25000);
})();
