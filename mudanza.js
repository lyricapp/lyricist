/* Mudanza: solo se carga en las direcciones antiguas (lyricapp.github.io y lyricist-go74.vercel.app). Espera a que las letras y los beats de este móvil
   estén guardados en la cuenta (audSync, en index.html) y entonces pasa solo a lyricist.es. Quien la abre desde un icono instalado ve cómo poner el nuevo, porque el móvil no
   deja cambiar la dirección de un icono ya puesto. Nunca borra nada de aquí. */
(function(){
const N="https://lyricist.es/",T={
 t:["Te llevamos a lyricist.es","We’re taking you to lyricist.es","正在带你前往 lyricist.es","ننقلك إلى lyricist.es","Kami antar ke lyricist.es","On t’emmène sur lyricist.es"],
 s:["Guardamos lo que hay en este móvil y pasamos solos. No toques nada.","We’re saving what’s on this phone, then moving by ourselves. No need to touch anything.","正在保存此手机上的内容，随后自动跳转。无需操作。","نحفظ ما على هذا الهاتف ثم ننتقل تلقائيًا. لا تلمس شيئًا.","Kami menyimpan isi ponsel ini lalu pindah otomatis. Tak perlu menyentuh apa pun.","On enregistre ce qu’il y a sur ce téléphone, puis on y va tout seuls. Ne touche à rien."],
 ok:["Todo guardado. Allí entra con esta misma cuenta.","All saved. Sign in there with this same account.","全部已保存。请在那里用同一账户登录。","تم حفظ كل شيء. سجّل الدخول هناك بالحساب نفسه.","Semua tersimpan. Masuk di sana dengan akun yang sama.","Tout est enregistré. Connecte-toi là-bas avec ce même compte."],
 v:["Dirección antigua","Old address","旧地址","العنوان القديم","Alamat lama","Ancienne adresse"],
 l1:["Letras","Lyrics","歌词","الكلمات","Lirik","Paroles"],l2:["Beats","Beats","伴奏","الإيقاعات","Beat","Beats"],
 g1:["Guardadas","Saved","已保存","محفوظة","Tersimpan","Enregistrées"],g2:["Guardados","Saved","已保存","محفوظة","Tersimpan","Enregistrés"],
 pe:["Sin guardar","Not saved","未保存","غير محفوظة","Belum tersimpan","Non enregistré"],
 gu:["Guardando…","Saving…","保存中…","جارٍ الحفظ…","Menyimpan…","Enregistrement…"],de:["{a} de {b}","{a} of {b}","{a}/{b}","{a} من {b}","{a} dari {b}","{a} sur {b}"],
 au:["Automático","Automatic","自动","تلقائي","Otomatis","Automatique"],
 ni:["Pon el icono nuevo","Add the new icon","添加新图标","أضف الأيقونة الجديدة","Pasang ikon baru","Mets la nouvelle icône"],
 ns:["Solo una vez. Tus canciones ya están en tu cuenta.","Just once. Your songs are already in your account.","只需一次。你的歌曲已在账户中。","مرة واحدة فقط. أغانيك موجودة في حسابك.","Cukup sekali. Lagu-lagumu sudah ada di akunmu.","Une seule fois. Tes chansons sont déjà sur ton compte."],
 a1:["Toca Compartir","Tap Share","点按“共享”","اضغط «مشاركة»","Ketuk Bagikan","Touche Partager"],
 a2:["Con lyricist.es abierto en Safari.","With lyricist.es open in Safari.","在 Safari 中打开 lyricist.es。","وlyricist.es مفتوح في Safari.","Saat lyricist.es terbuka di Safari.","Avec lyricist.es ouvert dans Safari."],
 b1:["Abre el menú ⋮","Open the ⋮ menu","打开 ⋮ 菜单","افتح القائمة ⋮","Buka menu ⋮","Ouvre le menu ⋮"],
 b2:["Con lyricist.es abierto en Chrome.","With lyricist.es open in Chrome.","在 Chrome 中打开 lyricist.es。","وlyricist.es مفتوح في Chrome.","Saat lyricist.es terbuka di Chrome.","Avec lyricist.es ouvert dans Chrome."],
 c0:["Añadir","Add","添加","إضافة","Tambah","Ajouter"],
 c1:["Añadir a pantalla de inicio","Add to Home Screen","添加到主屏幕","إضافة إلى الشاشة الرئيسية","Tambah ke Layar Utama","Sur l’écran d’accueil"],
 c2:["Baja un poco en la lista y tócalo.","Scroll down the list and tap it.","在列表中向下滑动并点按。","مرّر القائمة لأسفل واضغط عليه.","Gulir daftar ke bawah lalu ketuk.","Descends un peu dans la liste et touche-le."],
 d1:["Quita el icono antiguo","Remove the old icon","移除旧图标","أزل الأيقونة القديمة","Hapus ikon lama","Retire l’ancienne icône"],
 d2:["Cuando hayas entrado en el nuevo.","Once you’ve signed in on the new one.","在新图标中登录之后。","بعد تسجيل الدخول في الجديدة.","Setelah kamu masuk di yang baru.","Quand tu seras connecté sur la nouvelle."],
 no:["Todavía no se ha guardado todo. No borres esta app: tus audios siguen aquí.","Not everything is saved yet. Don’t delete this app: your audio is still here.","尚未全部保存。请勿删除此应用：你的音频仍在这里。","لم يُحفظ كل شيء بعد. لا تحذف هذا التطبيق: ملفاتك الصوتية ما زالت هنا.","Belum semuanya tersimpan. Jangan hapus aplikasi ini: audiomu masih di sini.","Tout n’est pas encore enregistré. Ne supprime pas cette app : tes audios sont toujours ici."],
 g:["Aquí tienes canciones sin cuenta. Entra con tu cuenta en esta página para llevártelas.","You have songs here without an account. Sign in on this page to take them with you.","这里有未登录时创建的歌曲。请在此页面登录以将其带走。","لديك هنا أغانٍ بلا حساب. سجّل الدخول في هذه الصفحة لتأخذها معك.","Ada lagu tanpa akun di sini. Masuk di halaman ini untuk membawanya.","Tu as ici des chansons sans compte. Connecte-toi sur cette page pour les emporter."],
 go:["Abrir lyricist.es","Open lyricist.es","打开 lyricist.es","افتح lyricist.es","Buka lyricist.es","Ouvrir lyricist.es"],
 re:["Reintentar","Try again","重试","إعادة المحاولة","Coba lagi","Réessayer"],
 x:["Ahora no","Not now","暂不","ليس الآن","Nanti saja","Pas maintenant"]};
const li=()=>{const i=(typeof S!=="undefined"&&S&&S.lang)|0;return i>=0&&i<6?i:0},x=k=>T[k][li()];
/* el enlace con el que se llegó (un reto, un perfil…) viaja también; nunca una llave de sesión */
const cola=/access_token|[?&#]code=|error=/.test(location.search+location.hash)?"":location.search+location.hash;
const algo=()=>!!S&&((S.songs||[]).some(s=>(s.takes||[]).length||(s.sheets||[]).some(h=>String(h.text||"").trim()))||(S.lib||[]).length);
/* ¿Hay en este móvil datos de alguna cuenta o de un visitante? */
const restos=()=>{try{return Object.keys(localStorage).some(k=>{if(k.indexOf("cuaderno-v2")!==0||/:antes-sync$/.test(k))return false;const d=JSON.parse(localStorage.getItem(k)||"null");return!!d&&((d.lib||[]).length||(d.songs||[]).some(s=>(s.takes||[]).length||(s.sheets||[]).some(h=>String(h.text||"").trim())))})}catch(e){return true}};
const conCuenta=()=>!GUEST&&typeof UID!=="undefined"&&!!UID;
const alDia=()=>!!(window.__syncReady&&window.__syncReady())&&(S._mt||0)===(S._sy||0);
/* Visita sin cuenta y sin nada guardado: directa a la dirección nueva, con su enlace */
if(!conCuenta()&&!HAS_SB&&!/access_token|[?&#]code=|error=/.test(location.search+location.hash)&&!algo()&&!restos()){location.replace(N+location.search+location.hash);return}
const st=document.createElement("style");st.textContent=`#mud{position:fixed;inset:0;z-index:2147483000;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bgtop,#2c160b);background-color:var(--mudb);color:var(--fg);text-align:center;font-family:inherit}
#mud>div{box-sizing:border-box;width:100%;max-width:393px;min-height:100%;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 44px) 16px calc(env(safe-area-inset-bottom,0px) + 18px);display:flex;flex-direction:column}
#mud h2{margin:0 0 8px;font-size:1.5rem;font-weight:800;letter-spacing:-.015em;line-height:1.2;color:var(--fg)}#mud p{margin:0 auto;max-width:310px;font-size:.95rem;line-height:1.45;color:var(--mut)}#mud p.al{color:var(--fg)}
#mud .via{position:relative;display:flex;align-items:flex-start;justify-content:space-between;width:290px;margin:34px auto 26px;isolation:isolate}#mud figure{position:relative;margin:0;width:96px}#mud figure img{width:84px;height:84px;border-radius:20px;display:block;margin:0 auto;box-shadow:var(--mqsom)}#mud .vi img{filter:saturate(.35) brightness(.62)}
#mud figcaption{margin-top:11px;font-size:.78rem;white-space:nowrap;color:var(--mut)}#mud .nu figcaption{color:var(--fg);font-weight:600}#mud .nu::before{content:"";position:absolute;left:-30px;top:-36px;width:156px;height:156px;background:url(tex-mqluz-v1.webp) 0 0/100% 100%;z-index:-1}
#mud .hilo{position:absolute;left:98px;right:98px;top:41px;height:3px;border-radius:9px;background:color-mix(in srgb,var(--fg) 16%,transparent);overflow:hidden}#mud .hilo i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#c98544,#ffcf92);transform-origin:0 50%;transition:transform .8s ease}#mud[dir=rtl] .hilo i{transform-origin:100% 50%}
#mud .lis{margin:8px auto 0;width:100%;max-width:300px;text-align:start}#mud .lis div{display:flex;justify-content:space-between;gap:12px;padding:12px 2px;font-size:.95rem}#mud .lis div+div{border-top:1px solid color-mix(in srgb,var(--fg) 12%,transparent)}#mud .lis b{font-weight:600;color:var(--ac);font-variant-numeric:tabular-nums}#mud .lis i{font-style:normal;color:var(--mut)}
#mud ol{list-style:none;margin:20px 0 0;padding:0}#mud li{display:flex;gap:15px;align-items:center;text-align:start;padding:16px 2px}#mud li+li{border-top:1px solid color-mix(in srgb,var(--fg) 12%,transparent)}#mud li b{display:block;font-size:1rem;line-height:1.25}#mud li small{display:block;margin-top:4px;font-size:.85rem;line-height:1.35;color:var(--mut)}
#mud .d{width:92px;height:76px;flex:none;border-radius:17px;background:#120b07;color:#fff0dc;display:grid;place-items:center;position:relative;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,220,180,.13),var(--mqsom)}#mud .d::before{content:"";position:absolute;left:50%;top:50%;width:110px;height:110px;margin:-55px;background:url(tex-mqluz-v1.webp) 0 0/100% 100%;opacity:.75}#mud .d>*{position:relative}#mud .d svg{width:33px;height:33px}
#mud .fi{display:flex;align-items:center;gap:6px;max-width:78px;box-sizing:border-box;font-size:.6rem;font-weight:600;background:rgba(255,240,220,.16);border-radius:8px;padding:7px 8px;white-space:nowrap}#mud .fi svg{width:13px;height:13px;flex:none}#mud .pa{display:flex;gap:9px}#mud .pa span{position:relative;display:block}#mud .pa img{width:33px;height:33px;border-radius:9px;display:block}#mud .pa .vi::after{content:"";position:absolute;inset-inline-end:-5px;top:-5px;width:15px;height:15px;border-radius:50%;background:#e8e2da linear-gradient(#241106,#241106) 50%/7px 2px no-repeat}
#mud .pi{margin-top:auto;padding-top:24px}#mud .p{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;box-sizing:border-box;border:0;border-radius:17px;font-weight:700;font-size:1.03rem;line-height:1.2;font-family:inherit;text-decoration:none;cursor:pointer;color:#2a1405;background:linear-gradient(180deg,#f3c684,#dfa355);box-shadow:inset 0 1px 0 rgba(255,245,225,.65),var(--mqsom)}#mud .x{display:block;text-align:center!important;width:100%;min-height:48px;margin-top:6px;border:0;background:none;box-shadow:none;color:var(--mut);font-weight:500;font-size:.95rem;line-height:1.2;font-family:inherit;cursor:pointer}
:root{--mudb:#2c160b}:root[data-theme=light]{--mudb:#f7ebdb}:root[data-theme=gray]{--mudb:#363b48}`;document.body.appendChild(st);
/* abierta desde un icono: el salto acabaría en una ventana con la dirección a la vista, así que se enseña a poner el nuevo */
const icono=!!navigator.standalone||matchMedia("(display-mode:standalone)").matches,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
const sv=q=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${q}</svg>`,IM='<img src="./icon-192.PNG" alt="">';
const DB={sh:sv('<path d="M12 3.5v11M8.2 7L12 3.2 15.8 7"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v7A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"/>'),me:sv('<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3.4"/>'),ad:sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>')};
const via=f=>`<div class="via" aria-hidden="true"><figure class="vi">${IM}<figcaption>${x("v")}</figcaption></figure><span class="hilo"><i style="transform:scaleX(${f})"></i></span><figure class="nu">${IM}<figcaption>lyricist.es</figcaption></figure></div>`;
const paso=(d,a,b)=>`<li><span class="d" aria-hidden="true">${d}</span><span><b>${a}</b><small>${b}</small></span></li>`;
let el=null,modo="",t0=Date.now(),fuera=false,salto=0,rep=0,tr=0;
const listo=()=>{const m=window.lyricMud||{};return !!(conCuenta()&&m.hecho&&m.ok&&alDia()&&m.cubre&&m.cubre())};
const pinta=m=>{const M=window.lyricMud||{},n=M.faltan||0,to=M.total||0,le=alDia(),k=[m,n,to,le,M.hecho&&M.ok,li()].join();if(modo===k||fuera)return;modo=k;
  if(!el){el=document.createElement("div");el.id="mud";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","mudt");document.body.appendChild(el);
    el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.className==="x"){fuera=true;clearInterval(iv);clearTimeout(salto);el.remove()}else location.reload()})}
  el.dir=li()===3?"rtl":"ltr";const guia=m==="ok"&&icono,fin=m==="ok";
  const be=to||n?`<div><span>${x("l2")}</span><b>${n?x("de").replace("{a}",Math.max(0,to-n)).replace("{b}",Math.max(to,n)):x(M.hecho&&M.ok?"g2":m==="no"?"pe":"gu")}</b></div>`:"";
  const lis=`<div class="lis" aria-live="polite"><div><span>${x("l1")}</span><b>${le?x("g1"):x(m==="no"?"pe":"gu")}</b></div>${be}${m==="no"?"":`<div><span>lyricist.es</span><i>${x("au")}</i></div>`}</div>`;
  el.innerHTML=`<div><h2 id="mudt">${x(guia?"ni":"t")}</h2><p${m==="no"?' class="al"':""} aria-live="polite">${x(guia?"ns":fin?"ok":m)}</p>${guia?`<ol>${paso(ios?DB.sh:DB.me,x(ios?"a1":"b1"),x(ios?"a2":"b2"))}${paso(`<span class="fi">${DB.ad}${x("c0")}</span>`,x("c1"),x("c2"))}${paso(`<span class="pa"><span>${IM}</span><span class="vi">${IM}</span></span>`,x("d1"),x("d2"))}</ol>`:via(fin?1:m==="s"?(to?Math.max(.12,.9*(to-n)/to):.4):.12)+(m==="g"?"":lis)}<div class="pi">${fin?`<a class="p" href="${N+cola.replace(/&/g,"&amp;").replace(/"/g,"%22").replace(/</g,"%3C")}"${guia?' target="_blank" rel="noopener"':""}>${x("go")}</a>`:m==="no"?`<button class="p" type="button">${x("re")}</button>`:""}${fin&&!guia?"":`<button class="x" type="button">${x("x")}</button>`}</div></div>`;
  /* pasa solo, y vuelve a mirar justo antes: si algo ha dejado de estar guardado, no salta */
  clearTimeout(salto);if(fin&&!icono)salto=setTimeout(()=>{if(!fuera&&listo())location.replace(N+cola);else modo=""},1600)};
const mira=()=>{
  const g=document.getElementById("gate");if(g&&!g.classList.contains("gone")&&!conCuenta())return;
  if(!conCuenta()){if(algo())pinta("g");return}
  const m=window.lyricMud||{};
  /* las letras acaban de llegar de la nube y nombran audios que aún no se habían mirado: se revisan antes de dar nada por guardado */
  if(m.hecho&&m.ok&&alDia()&&m.cubre&&!m.cubre()&&rep<4&&Date.now()-tr>2500){rep++;tr=Date.now();m.otra()}
  if(listo())pinta("ok");
  else if((m.hecho&&!m.ok)||Date.now()-t0>180000&&!m.faltan||!navigator.onLine)pinta("no");
  else pinta("s")};
const iv=setInterval(mira,700);
})();
