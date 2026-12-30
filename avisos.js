(function(){
"use strict";
if(typeof document==="undefined"||!window.pushState)return;
const X={
 inv:["¿Te avisamos cuando responda?","Want to know when they reply?","对方回复时通知你？","هل ننبّهك عند الرد؟","Mau diberi tahu saat dibalas?","On te prévient de la réponse ?","Ti avvisiamo quando risponde?"],
 en:["¿Te avisamos cuando haya cambios?","Want to know when something changes?","有变化时通知你？","هل ننبّهك عند أي تغيير؟","Mau diberi tahu saat ada perubahan?","On te prévient des changements ?","Ti avvisiamo quando ci sono novità?"],
 d:["Sabrás al momento si alguien acepta, comenta, vota o propone publicar, aunque tengas Lyricist cerrada.","You’ll know right away if someone accepts, comments, votes or proposes publishing, even with Lyricist closed.","即使关闭 Lyricist，有人接受、评论、投票或提议发布时，你也会立即知道。","ستعرف فورًا إذا قبل أحد أو علّق أو صوّت أو اقترح النشر، حتى وLyricist مغلق.","Kamu langsung tahu saat ada yang menerima, berkomentar, memilih, atau mengusulkan terbit, meski Lyricist ditutup.","Tu sauras tout de suite si quelqu’un accepte, commente, vote ou propose de publier, même avec Lyricist fermé.","Saprai subito se qualcuno accetta, commenta, vota o propone di pubblicare, anche con Lyricist chiusa."],
 di:["En iPhone, los avisos llegan cuando Lyricist está en tu pantalla de inicio. Ponla ahí, ábrela y actívalos en Ajustes.","On iPhone, alerts arrive once Lyricist is on your home screen. Add it, open it and turn them on in Settings.","在 iPhone 上，需先将 Lyricist 添加到主屏幕。添加后打开它，并在设置中开启通知。","على iPhone تصل التنبيهات بعد إضافة Lyricist إلى الشاشة الرئيسية. أضفه وافتحه ثم فعّلها من الإعدادات.","Di iPhone, pemberitahuan tiba setelah Lyricist ada di layar utama. Tambahkan, buka, lalu aktifkan di Pengaturan.","Sur iPhone, les alertes arrivent quand Lyricist est sur ton écran d’accueil. Ajoute-la, ouvre-la et active-les dans Réglages.","Su iPhone gli avvisi arrivano quando Lyricist è nella schermata Home. Mettila lì, aprila e attivali in Impostazioni."],
 si:["Sí, avísame","Yes, notify me","好，通知我","نعم، نبّهني","Ya, beri tahu","Oui, préviens-moi","Sì, avvisami"],
 co:["Cómo ponerla","Show me how","查看方法","كيف أضيفه","Lihat caranya","Voir comment","Come si fa"],
 no:["Ahora no","Not now","暂时不用","ليس الآن","Nanti saja","Pas maintenant","Non ora"],
 q:["Qué quieres recibir","What you want to receive","选择接收内容","ما الذي تريد تلقيه","Yang ingin kamu terima","Ce que tu veux recevoir","Cosa vuoi ricevere"],
 colab:["Colaboraciones","Collaborations","合作","التعاونات","Kolaborasi","Collaborations","Collaborazioni"],
 colabd:["Invitaciones, comentarios, votos, encargos y publicar","Invites, comments, votes, tasks and publishing","邀请、评论、投票、任务与发布","الدعوات والتعليقات والتصويت والمهام والنشر","Undangan, komentar, suara, tugas, dan terbit","Invitations, commentaires, votes, tâches et publication","Inviti, commenti, voti, incarichi e pubblicazione"],
 duelos:["Duelos, opiniones y beats","Duels, feedback and beats","对决、意见与伴奏","المبارزات والآراء والإيقاعات","Duel, masukan, dan beat","Duels, avis et beats","Duelli, pareri e beat"],
 duelosd:["Cuando alguien te reta, te responde o usa tu beat","When someone challenges you, replies or uses your beat","有人挑战你、回复你或使用你的伴奏时","عندما يتحداك أحد أو يرد عليك أو يستخدم إيقاعك","Saat ada yang menantang, membalas, atau memakai beat-mu","Quand on te défie, te répond ou utilise ton beat","Quando qualcuno ti sfida, ti risponde o usa il tuo beat"],
 sigo:["Artistas que sigues","Artists you follow","你关注的艺人","الفنانون الذين تتابعهم","Artis yang kamu ikuti","Artistes que tu suis","Artisti che segui"],
 sigod:["Como mucho un aviso al día de cada artista","At most one alert a day per artist","每位艺人每天最多一条","تنبيه واحد يوميًا كحد أقصى لكل فنان","Maksimal satu pemberitahuan per artis per hari","Une alerte par jour et par artiste au maximum","Al massimo un avviso al giorno per artista"],
 reac:["Reacciones y seguidores","Reactions and followers","反应与关注者","التفاعلات والمتابعون","Reaksi dan pengikut","Réactions et abonnés","Reazioni e follower"],
 reacd:["Todo junto en un solo resumen al día","All together in one daily summary","合并为每天一条汇总","كلها معًا في ملخص يومي واحد","Semua dalam satu ringkasan per hari","Le tout dans un seul résumé par jour","Tutto insieme in un solo riepilogo al giorno"],
 semana:["Resumen de la semana","Weekly summary","每周汇总","ملخص الأسبوع","Ringkasan mingguan","Résumé de la semaine","Riepilogo della settimana"],
 semanad:["Los domingos: canciones nuevas de artistas que aún no sigues","On Sundays: new songs from artists you don’t follow yet","每周日：你尚未关注的艺人的新歌","كل أحد: أغانٍ جديدة لفنانين لا تتابعهم بعد","Setiap Minggu: lagu baru dari artis yang belum kamu ikuti","Le dimanche : nouvelles chansons d’artistes que tu ne suis pas encore","La domenica: canzoni nuove di artisti che non segui ancora"],
 altas:["Personas nuevas","New people","新用户","أشخاص جدد","Orang baru","Nouvelles personnes","Persone nuove"],
 altasd:["Solo para ti: cuántas han llegado hoy","Only for you: how many joined today","仅你可见：今天新增人数","لك وحدك: كم شخصًا انضم اليوم","Hanya untukmu: berapa yang bergabung hari ini","Rien que pour toi : combien sont arrivées aujourd’hui","Solo per te: quante sono arrivate oggi"]};
const x=k=>{const a=X[k],i=S.lang|0;return a[i]||a[0]};
const G=["colab","duelos","sigo","reac","altas"],KEY="lyricist-avisos-pide",DIAS=14;
const no=()=>Array.isArray(S.pushNo)?S.pushNo:[],si=()=>Array.isArray(S.pushSi)?S.pushSi:[];
const jefe=()=>{try{return AD.admin===true}catch(e){return false}};
const act=g=>g==="semana"?si().includes(g):!no().includes(g);
window.avisaQue=()=>`<div class="avq"><b>${x("q")}</b>${["colab","duelos","sigo","reac","semana"].concat(jefe()?["altas"]:[]).map(g=>swR("avisag",g,x(g),x(g+"d"),act(g))).join("")}</div>`;
let mo="inv",ios=false;
window.avisaPide=async m=>{try{
  const st=await pushState();if(st!=="off"&&st!=="ios")return;
  if(Date.now()-(+localStorage.getItem(KEY)||0)<DIAS*864e5)return;
  let n=0;const va=()=>{if(V.modal||document.querySelector(".xov.in")){if(n++<12)setTimeout(va,800);return}
    localStorage.setItem(KEY,String(Date.now()));mo=m==="en"?"en":"inv";ios=st==="ios";V.modal="avisa";modal()};setTimeout(va,1400);
}catch(e){}};
const hoja=m=>{m.innerHTML=`<div class="sheet avp"><span class="avc" aria-hidden="true">${ic("bell")}</span><h3>${x(mo)}</h3><p>${x(ios?"di":"d")}</p><div class="avb"><button type="button" class="pri" data-a="${ios?"avisains":"avisasi"}">${x(ios?"co":"si")}</button><button type="button" class="pill" data-a="mclose">${x("no")}</button></div></div>`};
window.IDM=Object.assign(window.IDM||{},{avisa:hoja});
let yo=0;
Object.assign(A,{
 avisasi:async()=>{if(yo)return;yo=1;try{const r=await pushEnable();V.modal=false;modal();if(r==="on")msgOk(t("pushDone"));else if(r==="denied")msg(t("pushDenied"));window.pushPinta&&pushPinta()}catch(e){msgErr(t("pushErr"))}finally{yo=0}},
 avisains:()=>{V.modal=false;modal();setTimeout(()=>{try{instGo()}catch(e){}},320)},
 avisag:(id,v,b)=>{const on=!act(v);if(v==="semana")S.pushSi=on?["semana"]:[];else if(G.includes(v)){const a=no().filter(g=>G.includes(g));S.pushNo=on?a.filter(g=>g!==v):[...a,v]}else return;save();const q=b||document.querySelector(`[data-a="avisag"][data-v="${v}"]`);if(q){q.classList.toggle("on",on);q.setAttribute("aria-checked",on)}}
});
})();
