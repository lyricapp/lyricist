/* Mudanza: solo se carga en la dirección antigua (lyricapp.github.io). Espera a que las letras y los beats de este móvil
   estén guardados en la cuenta (audSync, en index.html) y entonces lleva a lyricist.es. Nunca borra nada de aquí. */
(function(){
const N="https://lyricist.es/",T={
 t:["Lyricist ahora vive en lyricist.es","Lyricist now lives at lyricist.es","Lyricist 已搬到 lyricist.es","انتقل Lyricist إلى lyricist.es","Lyricist kini ada di lyricist.es","Lyricist est maintenant sur lyricist.es"],
 s:["Guardando en tu cuenta lo que hay en este móvil…","Saving what’s on this phone to your account…","正在将此手机上的内容保存到你的账户…","جارٍ حفظ ما على هذا الهاتف في حسابك…","Menyimpan isi ponsel ini ke akunmu…","Enregistrement du contenu de ce téléphone sur ton compte…"],
 n:["Audios por subir: {n}","Audio files left: {n}","待上传音频：{n}","ملفات صوتية متبقية: {n}","Audio tersisa: {n}","Audios restants : {n}"],
 ok:["Tus letras y tus beats están guardados. Entra allí con esta misma cuenta y los tendrás todos.","Your lyrics and beats are saved. Sign in there with this same account and you’ll have them all.","你的歌词和伴奏已保存。在那里用同一账户登录即可全部找到。","كلماتك وإيقاعاتك محفوظة. سجّل الدخول هناك بالحساب نفسه وستجدها كلها.","Lirik dan beat-mu sudah tersimpan. Masuk di sana dengan akun yang sama dan semuanya ada.","Tes textes et tes beats sont enregistrés. Connecte-toi là-bas avec ce même compte et tu retrouveras tout."],
 no:["Todavía no se ha guardado todo. No borres esta app: tus audios siguen aquí.","Not everything is saved yet. Don’t delete this app: your audio is still here.","尚未全部保存。请勿删除此应用：你的音频仍在这里。","لم يُحفظ كل شيء بعد. لا تحذف هذا التطبيق: ملفاتك الصوتية ما زالت هنا.","Belum semuanya tersimpan. Jangan hapus aplikasi ini: audiomu masih di sini.","Tout n’est pas encore enregistré. Ne supprime pas cette app : tes audios sont toujours ici."],
 g:["Aquí tienes canciones sin cuenta. Entra con tu cuenta en esta página para llevártelas.","You have songs here without an account. Sign in on this page to take them with you.","这里有未登录时创建的歌曲。请在此页面登录以将其带走。","لديك هنا أغانٍ بلا حساب. سجّل الدخول في هذه الصفحة لتأخذها معك.","Ada lagu tanpa akun di sini. Masuk di halaman ini untuk membawanya.","Tu as ici des chansons sans compte. Connecte-toi sur cette page pour les emporter."],
 i:["En el iPhone: abre lyricist.es en Safari, toca Compartir y «Añadir a pantalla de inicio».","On iPhone: open lyricist.es in Safari, tap Share and “Add to Home Screen”.","在 iPhone 上：用 Safari 打开 lyricist.es，点按“共享”，再点“添加到主屏幕”。","على iPhone: افتح lyricist.es في Safari، ثم اضغط «مشاركة» و«إضافة إلى الشاشة الرئيسية».","Di iPhone: buka lyricist.es di Safari, ketuk Bagikan lalu “Tambah ke Layar Utama”.","Sur iPhone : ouvre lyricist.es dans Safari, touche Partager puis « Sur l’écran d’accueil »."],
 go:["Ir a lyricist.es","Go to lyricist.es","前往 lyricist.es","الانتقال إلى lyricist.es","Buka lyricist.es","Aller sur lyricist.es"],
 re:["Reintentar","Try again","重试","إعادة المحاولة","Coba lagi","Réessayer"],
 x:["Ahora no","Not now","暂不","ليس الآن","Nanti saja","Pas maintenant"]};
const li=()=>{const i=(typeof S!=="undefined"&&S&&S.lang)|0;return i>=0&&i<6?i:0},x=k=>T[k][li()];
const algo=()=>!!S&&((S.songs||[]).some(s=>(s.takes||[]).length||(s.sheets||[]).some(h=>String(h.text||"").trim()))||(S.lib||[]).length);
/* ¿Hay en este móvil datos de alguna cuenta o de un visitante? */
const restos=()=>{try{return Object.keys(localStorage).some(k=>{if(k.indexOf("cuaderno-v2")!==0||/:antes-sync$/.test(k))return false;const d=JSON.parse(localStorage.getItem(k)||"null");return!!d&&((d.lib||[]).length||(d.songs||[]).some(s=>(s.takes||[]).length||(s.sheets||[]).some(h=>String(h.text||"").trim())))})}catch(e){return true}};
const conCuenta=()=>!GUEST&&typeof UID!=="undefined"&&!!UID;
const alDia=()=>!!(window.__syncReady&&window.__syncReady())&&(S._mt||0)===(S._sy||0);
/* Visita sin cuenta y sin nada guardado: directa a la dirección nueva, con su enlace */
if(!conCuenta()&&!HAS_SB&&!/access_token|[?&#]code=|error=/.test(location.search+location.hash)&&!algo()&&!restos()){location.replace(N+location.search+location.hash);return}
const st=document.createElement("style");st.textContent=`#mud{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(14,6,2,.86)}
#mud>div{width:100%;max-width:360px;box-sizing:border-box;padding:26px 22px 18px;border-radius:26px;background:linear-gradient(168deg,#704526,#5f3315 82%);box-shadow:inset 0 0 0 1px rgba(240,180,106,.34),0 24px 44px -20px rgba(20,8,2,.8);color:#fff1de;text-align:center;font-family:inherit}
#mud h2{margin:0 0 10px;font-size:1.25rem;line-height:1.3;color:#fff1de}#mud p{margin:0 0 12px;font-size:.95rem;line-height:1.5;color:#f3dfc8}#mud p.n{font-variant-numeric:tabular-nums;color:#f0b46a}
#mud a,#mud button{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;box-sizing:border-box;border:0;border-radius:14px;font:600 1rem/1.2 inherit;font-family:inherit;text-decoration:none;cursor:pointer;margin-top:8px}
#mud a,#mud .p{background:#e9b56c;color:#2a1405}#mud .x{background:none;color:#f3dfc8}#mud :active{filter:brightness(.92)}`;document.head.appendChild(st);
let el=null,modo="",reint=0,t0=Date.now(),fuera=false;
const pinta=m=>{const n=(window.lyricMud||{}).faltan||0,k=m+n+li();if(modo===k||fuera)return;modo=k;
  if(!el){el=document.createElement("div");el.id="mud";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","mudt");document.body.appendChild(el);
    el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.className==="x"){fuera=true;clearInterval(iv);el.remove()}else location.reload()})}
  el.dir=li()===3?"rtl":"ltr";
  el.innerHTML=`<div><h2 id="mudt">${x("t")}</h2><p aria-live="polite">${x(m==="ok"?"ok":m==="s"?"s":m==="g"?"g":"no")}</p>${n&&m!=="g"?`<p class="n">${x("n").replace("{n}",n)}</p>`:""}${m==="ok"&&navigator.standalone?`<p>${x("i")}</p>`:""}${m==="ok"?`<a href="${N}">${x("go")}</a>`:m==="no"?`<button class="p" type="button">${x("re")}</button>`:""}<button class="x" type="button">${x("x")}</button></div>`};
const mira=()=>{
  const g=document.getElementById("gate");if(g&&!g.classList.contains("gone")&&!conCuenta())return;
  if(!conCuenta()){if(algo())pinta("g");return}
  const m=window.lyricMud||{};
  if(m.hecho&&m.ok&&alDia())pinta("ok");
  else if((m.hecho&&!m.ok)||Date.now()-t0>180000&&!m.faltan||!navigator.onLine)pinta("no");
  else pinta("s")};
const iv=setInterval(mira,700);
})();
