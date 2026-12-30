"use strict";
(()=>{
const P={
 t:["Tu primera canción","Your first song","你的第一首歌","أغنيتك الأولى","Lagu pertamamu","Ta première chanson","La tua prima canzone"],
 d:["Elige un beat, escribe cuatro versos, grábalos y llévate tu vídeo. Unos tres minutos.","Pick a beat, write four lines, record them and take your video with you. About three minutes.","选伴奏、写四句、录下来，带走你的视频。大约三分钟。","اختر إيقاعًا، واكتب أربعة أسطر، وسجّلها، وخذ الفيديو معك. نحو ثلاث دقائق.","Pilih beat, tulis empat baris, rekam, lalu bawa videomu. Sekitar tiga menit.","Choisis un beat, écris quatre vers, enregistre-les et repars avec ta vidéo. Environ trois minutes.","Scegli un beat, scrivi quattro versi, registrali e portati via il tuo video. Circa tre minuti."],
 d0:["Elige un beat, escribe cuatro versos, grábalos y llévate tu canción. Unos tres minutos.","Pick a beat, write four lines, record them and take your song with you. About three minutes.","选伴奏、写四句、录下来，带走你的歌。大约三分钟。","اختر إيقاعًا، واكتب أربعة أسطر، وسجّلها، وخذ أغنيتك معك. نحو ثلاث دقائق.","Pilih beat, tulis empat baris, rekam, lalu bawa lagumu. Sekitar tiga menit.","Choisis un beat, écris quatre vers, enregistre-les et repars avec ta chanson. Environ trois minutes.","Scegli un beat, scrivi quattro versi, registrali e portati via la tua canzone. Circa tre minuti."],
 q40:["Ya puedes escucharla entera y guardarla","You can now hear it whole and save it","现在可以完整试听并保存","يمكنك الآن سماعها كاملة وحفظها","Kini bisa didengar utuh dan disimpan","Tu peux l’écouter en entier et la garder","Ora puoi ascoltarla tutta e salvarla"],
 n30:["Siguiente: tu canción","Next: your song","下一步：你的歌","التالي: أغنيتك","Berikutnya: lagumu","Suite : ta chanson","Avanti: la tua canzone"],
 go:["Empezar","Start","开始","ابدأ","Mulai","Commencer","Inizia"],bl:["Canción en blanco","Blank song","空白歌曲","أغنية فارغة","Lagu kosong","Chanson vierge","Canzone vuota"],
 sg:["Seguir","Continue","继续","متابعة","Lanjutkan","Continuer","Continua"],ce:["Cerrar","Close","关闭","إغلاق","Tutup","Fermer","Chiudi"],
 q2:["Te falta escribir los versos","You still have to write the lines","还差写歌词","بقي أن تكتب الأسطر","Tinggal menulis barisnya","Il te reste à écrire les vers","Ti manca scrivere i versi"],
 q3:["Te falta grabar tu voz","You still have to record your voice","还差录音","بقي أن تسجّل صوتك","Tinggal merekam suaramu","Il te reste à enregistrer ta voix","Ti manca registrare la voce"],
 q4:["Te falta crear el vídeo","You still have to create the video","还差制作视频","بقي أن تنشئ الفيديو","Tinggal membuat videonya","Il te reste à créer la vidéo","Ti manca creare il video"],
 qv:["Ya tienes letra y beat. Te falta tu voz.","You have lyrics and a beat. Only your voice is missing.","词和伴奏都有了，只差你的声音。","لديك الكلمات والإيقاع. لم يبقَ سوى صوتك.","Lirik dan beat sudah ada. Tinggal suaramu.","Tu as les paroles et le beat. Il ne manque que ta voix.","Hai già testo e beat. Manca la tua voce."],
 pa:["Paso {n} de {m}","Step {n} of {m}","第 {n} 步，共 {m} 步","الخطوة {n} من {m}","Langkah {n} dari {m}","Étape {n} sur {m}","Passo {n} di {m}"],
 t1:["Elige un beat","Pick a beat","选一个伴奏","اختر إيقاعًا","Pilih beat","Choisis un beat","Scegli un beat"],
 d1:["Escúchalos y quédate con el que te mueva la cabeza.","Listen and keep the one that makes you nod.","听一听，选那个让你点头的。","استمع واختر ما يحرّك رأسك.","Dengarkan dan ambil yang bikin kamu mengangguk.","Écoute-les et garde celui qui te fait bouger la tête.","Ascoltali e tieni quello che ti fa muovere la testa."],
 el:["Elegir","Pick","选择","اختر","Pilih","Choisir","Scegli"],mi:["Usar un beat mío","Use my own beat","使用我的伴奏","استخدم إيقاعي","Pakai beat-ku","Utiliser mon beat","Usa un mio beat"],
 ej:["Beat de ejemplo","Sample beat","示例伴奏","إيقاع تجريبي","Contoh beat","Beat d’exemple","Beat di esempio"],
 us:["Beats de Lyricist. Úsalos gratis en tus canciones, también comercialmente. No se pueden revender ni registrar como propios.","Beats by Lyricist. Use them free in your songs, commercially too. They can’t be resold or registered as your own.","Lyricist 原创伴奏。可免费用于你的歌曲，包括商业用途。不得转售或登记为自己的作品。","إيقاعات من Lyricist. استخدمها مجانًا في أغانيك، حتى تجاريًا. لا يجوز إعادة بيعها أو تسجيلها باسمك.","Beat milik Lyricist. Gratis untuk lagumu, juga untuk komersial. Tidak boleh dijual ulang atau didaftarkan sebagai milikmu.","Des beats de Lyricist. Utilise-les gratuitement dans tes chansons, même à des fins commerciales. Interdit de les revendre ou de les déposer à ton nom.","Beat di Lyricist. Usali gratis nelle tue canzoni, anche a scopo commerciale. Non si possono rivendere né registrare come propri."],
 no:["No se pudo cargar el beat. Revisa la conexión.","The beat couldn’t load. Check your connection.","伴奏加载失败，请检查网络。","تعذّر تحميل الإيقاع. تحقق من الاتصال.","Beat gagal dimuat. Periksa koneksimu.","Le beat n’a pas pu se charger. Vérifie ta connexion.","Non è stato possibile caricare il beat. Controlla la connessione."],
 t2:["Escribe cuatro versos","Write four lines","写四句歌词","اكتب أربعة أسطر","Tulis empat baris","Écris quatre vers","Scrivi quattro versi"],
 d2:["Contesta con tus palabras. No hace falta que rime.","Answer in your own words. It doesn’t have to rhyme.","用自己的话回答，不必押韵。","أجب بكلماتك. لا يلزم أن تكون مقفّاة.","Jawab dengan kata-katamu. Tidak harus berima.","Réponds avec tes mots. Pas besoin que ça rime.","Rispondi con parole tue. Non serve che faccia rima."],
 v:[["¿Dónde estás?","¿Qué se oye?","¿En quién piensas?","¿Qué le dirías?"],["Where are you?","What can you hear?","Who’s on your mind?","What would you tell them?"],["你在哪里？","你听见了什么？","你在想谁？","你想对TA说什么？"],["أين أنت؟","ماذا تسمع؟","بمن تفكّر؟","ماذا ستقول له؟"],["Kamu di mana?","Apa yang terdengar?","Siapa yang kamu pikirkan?","Apa yang mau kamu katakan?"],["Où es-tu ?","Qu’est-ce qu’on entend ?","À qui penses-tu ?","Que lui dirais-tu ?"],["Dove sei?","Cosa si sente?","A chi pensi?","Cosa gli diresti?"]],
 e:[["Son las tres y sigo en la cocina","La nevera canta más que la radio","Guardo tu taza por si un día subes","Dile a la noche que me dé más tiempo"],["It’s three a.m. and I’m still in the kitchen","The fridge hums louder than the radio","I keep your cup in case you ever come up","Tell the night to lend me some more time"],["凌晨三点我还在厨房","冰箱的声音盖过了收音机","你的杯子我还留着","告诉夜晚再借我一点时间"],["الثالثة ليلًا وما زلت في المطبخ","الثلاجة تغنّي أعلى من الراديو","أحتفظ بكوبك لعلّك تصعد يومًا","قل لليل أن يمنحني وقتًا أكثر"],["Jam tiga pagi dan aku masih di dapur","Kulkas bernyanyi lebih keras dari radio","Cangkirmu kusimpan, siapa tahu kau datang","Bilang pada malam, beri aku waktu lagi"],["Trois heures du matin, je suis encore en cuisine","Le frigo chante plus fort que la radio","Je garde ta tasse au cas où tu monterais","Dis à la nuit de me laisser du temps"],["Sono le tre e sono ancora in cucina","Il frigo canta più della radio","Tengo la tua tazza se un giorno sali","Di’ alla notte che mi dia più tempo"]],
 n2:["Siguiente: grabar","Next: record","下一步：录音","التالي: التسجيل","Berikutnya: rekam","Suite : enregistrer","Avanti: registra"],
 f1:["Te falta un verso","One line to go","还差一句","بقي سطر واحد","Kurang satu baris","Il manque un vers","Ti manca un verso"],fn:["Te faltan {n} versos","{n} lines to go","还差 {n} 句","بقي {n} أسطر","Kurang {n} baris","Il manque {n} vers","Ti mancano {n} versi"],
 t3:["Grábalo","Record it","录下来","سجّلها","Rekam","Enregistre-la","Registralo"],
 d3:["Toca el micro. El beat arranca y cada verso se ilumina cuando te toca. Con auriculares queda mejor.","Tap the mic. The beat starts and each line lights up when it’s your turn. Headphones work best.","点按麦克风。伴奏响起，轮到哪句哪句就亮。戴耳机效果更好。","اضغط الميكروفون. يبدأ الإيقاع ويضيء كل سطر عندما يحين دورك. الأفضل بسماعات.","Ketuk mikrofon. Beat mulai dan tiap baris menyala saat giliranmu. Lebih bagus pakai headphone.","Touche le micro. Le beat démarre et chaque vers s’allume quand c’est à toi. Mieux avec un casque.","Tocca il microfono. Il beat parte e ogni verso si illumina quando tocca a te. Con le cuffie viene meglio."],
 d3b:["Escúchate. Si no te convence, toca el micro y repite.","Listen back. Not happy? Tap the mic and go again.","听一听。不满意就再点麦克风重录。","استمع لنفسك. إن لم يعجبك، اضغط الميكروفون وأعد.","Dengarkan. Kurang puas? Ketuk mikrofon dan ulangi.","Écoute-toi. Pas convaincu ? Touche le micro et recommence.","Ascoltati. Se non ti convince, tocca il microfono e ripeti."],
 n3:["Siguiente: tu vídeo","Next: your video","下一步：你的视频","التالي: الفيديو","Berikutnya: videomu","Suite : ta vidéo","Avanti: il tuo video"],
 t4:["Tu vídeo","Your video","你的视频","الفيديو الخاص بك","Videomu","Ta vidéo","Il tuo video"],
 fi:["Ya tienes tu primera canción","You’ve got your first song","你的第一首歌完成了","أصبحت لديك أغنيتك الأولى","Lagu pertamamu sudah jadi","Tu as ta première chanson","Hai la tua prima canzone"],
 ab:["Abrir mi canción","Open my song","打开我的歌","افتح أغنيتي","Buka laguku","Ouvrir ma chanson","Apri la mia canzone"]};
const li=()=>{const i=S.lang|0;return i>=0&&i<7?i:0},x=(k,n)=>{const q=P[k][li()];return n==null?q:q.replace("{n}",n).replace("{m}",pasos())};
const pasos=()=>esPro()?4:3,xv=k=>x(esPro()?k:k+"0");
const B=[["reggaeton",["Reggaetón","Reggaeton","雷鬼顿","ريغيتون","Reggaeton","Reggaeton","Reggaeton"],94,"C",16],["hiphop",["Hip hop","Hip hop","嘻哈","هيب هوب","Hip hop","Hip-hop","Hip hop"],92,"F",16],["trap",["Trap","Trap","Trap","تراب","Trap","Trap","Trap"],132,"G",32],["afrobeat",["Afrobeat","Afrobeat","非洲节拍","أفروبيت","Afrobeat","Afrobeat","Afrobeat"],104,"D",16]].map(([id,g,bpm,key,en])=>({id,f:"prim-"+id+"-v1.mp3",g,bpm,key,en,n:8}));
const gn=b=>b.g[li()],nom=b=>x("ej")+" · "+gn(b);
const G={on:"",p:0,au:null,b:"",job:0,ca:"",id:0};window.PRIM=G;
const de=()=>S.songs.find(s=>s.id===(S.prim||{}).s),lin=s=>s.sheets[0].text.split("\n").map(q=>q.trim()).filter(q=>q&&!isTag(q)),beatDe=s=>(s.beats||[]).find(b=>b&&S.lib.some(l=>l.id===b));
const paso=s=>!s||!beatDe(s)?1:lin(s).length<4?2:!(s.takes||[]).some(k=>k.off!=null||k.beat)?3:4;
const cab=(p,d)=>`<div class="uch"><div class="ucg" role="img" aria-label="${x("pa",p)}">${Array.from({length:pasos()},(_,i)=>i+1).map(i=>`<i${i<=p?' class="on"':""}></i>`).join("")}</div><button class="ib" data-a="mclose" aria-label="${x("ce")}">${ic("x")}</button></div><h3 class="uct">${x("t"+p)}</h3>${d?`<p class="ucd">${d}</p>`:""}`;

const RK="lyricist-guia",rl=()=>{try{const r=JSON.parse(localStorage.getItem(RK));if(r&&Array.isArray(r.r)&&Array.isArray(r.q))return r}catch(e){}return{r:[],q:[]}},rs=r=>{try{localStorage.setItem(RK,JSON.stringify(r))}catch(e){}};
const noMide=()=>navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true||!!(window.lgFounder&&lgFounder());
let env=false;const manda=async()=>{const q=rl().q,c=window.lyricSB;if(env||!q.length||!c||!navigator.onLine||noMide())return;env=true;
 try{const e=await c.rpc("guia_contar",{p_pasos:q});if(!e.error){const r=rl();r.q=r.q.filter(k=>!q.includes(k));rs(r)}}catch(e){}env=false};
const cuenta=(n,b)=>{if(noMide())return;const r=rl(),k=[];for(let i=1;i<=n;i++)k.push(""+i);if(b&&!r.r.some(q=>q[0]==="b"))k.push("b-"+b);const f=k.filter(q=>!r.r.includes(q));if(!f.length)return;r.r.push(...f);r.q.push(...f);rs(r);manda()};
setTimeout(manda,9000);

const suelta=()=>{const a=G.au;G.au=null;G.b="";if(a){a.pause();if(XT===a)xEnd();a.removeAttribute("src");a.load()}};
const iconos=()=>document.querySelectorAll("#modal [data-a=primoye]").forEach(b=>{const on=!!G.au&&G.b===b.dataset.v&&!G.au.paused;b.innerHTML=ic(on?"pause":"play");b.setAttribute("aria-pressed",on);b.closest(".ucb").classList.toggle("on",G.b===b.dataset.v)});
let onP=null;const onda=id=>(onP||(onP=new Promise(ok=>{const s=document.createElement("script");s.src="./prim-ondas-v1.js";s.onload=()=>ok();s.onerror=()=>{s.remove();onP=null;ok()};document.head.append(s)}))).then(()=>(window.primOndas||{})[id]||"");
const uno=()=>cab(1,x("d1"))+`<div class="ucl">${B.map(b=>`<div class="ucb" data-bk="prim-${b.id}"><span class="slot" aria-hidden="true"><i></i></span><button class="ib" data-a="primoye" data-v="${b.id}" aria-label="${t("play")||"▶"}: ${gn(b)}">${ic("play")}</button><span class="sm1"><b>${gn(b)}</b><span class="mut">${x("ej")}<i class="ucq"> · ${b.bpm} BPM</i></span></span><button class="pill" data-a="primel" data-v="${b.id}"${G.ca?" disabled":""}>${G.ca===b.id?`<i class="ucw"></i>`:""}${x("el")}</button></div>`).join("")}</div><p class="ucn2">${x("us")}</p><button class="pill ucm" data-a="primmio"${G.ca?" disabled":""}>${ic("plus")}${x("mi")}</button>`;
async function monta(l,n,en){const s=de()||{id:uid(),title:x("t"),folder:"",color:"",beats:[null,null,null],sheets:[newSheet()],created:Date.now(),updated:Date.now()};
 if(!S.songs.includes(s))S.songs.push(s);s.beats[0]=l.id;s.lt=s.lt||{};delete s.lt[l.id];if(n)s.lt[l.id]={n,m:[[0,en,""]]};
 S.prim={s:s.id};G.on=s.id;const lb=S.lib.find(q=>q.id===l.id);cuenta(2,(lb&&lb.credit&&lb.credit.prim)||"propio");save();suelta();openSong(s.id);await loadTrack(l.id,true,false);G.p=2;V.modal="prim";modal();if(!loop){G.lp=1;setLoop(true)}try{start()}catch(e){}}

const val=()=>[0,1,2,3].map(i=>{const e=document.getElementById("prv"+i);return e?e.value.replace(/\s+/g," ").trim():""});
const titulo=q=>{if(!q)return x("t");if(q.length<=36)return q;const c=q.slice(0,36),i=c.lastIndexOf(" ");return (i>12?c.slice(0,i):c).replace(/[,;:.\s]+$/,"")};
const faltan=v=>v.filter(q=>!q).length;
const bot2=n=>n?(n===1?x("f1"):x("fn",n)):x("n2");
const dos=()=>{const s=de(),L=lin(s),v=G.v&&G.v.s===s.id?G.v.v:[0,1,2,3].map(i=>L[i]||"");
 return cab(2,x("d2"))+`<div class="ucv">${v.map((q,i)=>`<label><span>${P.v[li()][i]}</span><input id="prv${i}" data-prv="${i}" dir="auto" maxlength="90" autocomplete="off" enterkeyhint="${i<3?"next":"done"}" placeholder="${esc(P.e[li()][i])}" value="${esc(q)}"></label>`).join("")}</div>
 <button class="pri ucn${faltan(v)?" esp":""}" data-a="primgraba"><span>${bot2(faltan(v))}</span></button>`};
const guarda=()=>{const s=de();if(!s||!document.getElementById("prv0"))return;const v=val(),h=s.sheets[0],R=lin(s).slice(4),tx=v.filter(Boolean).concat(R).join("\n");G.v={s:s.id,v};
 if(G.ti===undefined||s.title===G.ti||s.title===x("t"))s.title=G.ti=titulo(v.find(Boolean)||"");if(h.text!==tx)h.text=tx;
 Object.values(s.lt||{}).forEach(d=>{if(d.m.length===1)d.m[0]=[0,d.m[0][1],v.filter(Boolean)[0]||""]});s.updated=Date.now();clearTimeout(G.tg);G.tg=setTimeout(save,400);
 const n=faltan(v),b=document.querySelector("#modal .ucn");if(b){b.classList.toggle("esp",!!n);const q=b.firstElementChild;if(q.textContent!==bot2(n))q.textContent=bot2(n)}};
document.addEventListener("input",e=>{if(e.target.id&&/^prv/.test(e.target.id))guarda()});
document.addEventListener("keydown",e=>{const q=e.target;if(e.key!=="Enter"||!q.id||!/^prv/.test(q.id))return;e.preventDefault();const n=q.dataset.prv!=null&&+q.dataset.prv<3?document.getElementById("prv"+(+q.dataset.prv+1)):null;n?n.focus():q.blur()});

window.IDM=Object.assign(window.IDM||{},{prim:m=>{const p=G.p===2&&de()?2:1;m.innerHTML=`<div class="sheet prim" aria-label="${x("t")}">${p===1?uno():dos()}</div>`;instWire(m);if(p===1){iconos();cuenta(1)}}});

const guiada=()=>G.on&&V.name==="song"&&V.id===G.on&&de();
const c0=window.cabHoja;window.cabHoja=m=>{const g=guiada();if(g){V.tkt="g";if(!TK.wb&&!TK.rec&&!TK.cd)TK.wb=true}c0(m);if(!g)return;
 const h=m.querySelector(".sheet.cab");if(!h)return;h.classList.add("prim");if(TK.rec||TK.cd)return;const k=h.querySelector(".zku");
 h.querySelector(".zkt").outerHTML=cab(3,x(k?"d3b":"d3"));const r=h.querySelector(".rmode");if(r)r.remove();const z=h.querySelector("#zkh");if(z&&k)z.remove();
 const id=k&&k.querySelector("[data-id]").dataset.id;if(id)cuenta(4);if(id)k.insertAdjacentHTML("afterend",`<button class="pri ucn" data-a="primvid" data-v="${id}"><span>${xv("n3")}</span></button>`)};
const f0=IDM.clip;IDM.clip=m=>{f0(m);if(!guiada())return;const h=m.querySelector(".sheet.clip");if(!h)return;h.classList.add("prim");h.firstElementChild.outerHTML=cab(4);
 const z=h.querySelector(".clz");if(!h.querySelector("[data-a=clipsh]"))return;const pr=S.prim;if(!pr.f){pr.f=Date.now();save();cuenta(5)}
 h.querySelector(".uct").textContent=x("fi");z.insertAdjacentHTML("beforeend",`<button class="pill" data-a="primfin">${x("ab")}</button>`)};
const m0=modal;modal=function(){m0.apply(this,arguments);if(V.modal!=="prim"){if(G.au)suelta();if(G.lp){G.lp=0;setLoop(false)}G.v=null}if(!V.modal)G.on="";
 const n=V.modal==="prim"&&V.name!=="song",c=document.body.classList;if(n!==!!G.nn){G.nn=n;if(n)c.add("nonav");else if(V.name!=="song"&&!HZ())c.remove("nonav");xSync()}};

const abre=p=>{const s=de();G.on=s?s.id:"";if(p<3){G.p=p;V.modal="prim";modal()}else if(p===3){if(playing)pause();const d=(s.lt||{})[curId],l=S.lib.find(q=>q.id===curId);try{seekTo(d&&d.m.length&&d.m[0][0]===0&&l&&l.bpm?Math.max(0,d.m[0][1]-8*60/l.bpm):0)}catch(e){}A.takes();const k=(s.takes||[]).slice(-1)[0];if(k){CAB.nu=k.id;modal()}}
 else{const k=[...s.takes].reverse().find(q=>q.off!=null||q.beat);esPro()?A.clip(k.id):acaba(k.id)}};
const acaba=id=>{const r=S.prim;if(!r.f){r.f=Date.now();save();cuenta(5)}G.on="";A.maq(id)};
const nueva=()=>{G.on="";G.p=1;G.ca="";V.modal="prim";modal()};
Object.assign(A,{
 prim:async()=>{if(TK.rec||TK.cd)return;const s=de();if(!s||S.prim.f){nueva();return}const p=paso(s);if(p===1){nueva();return}
  openSong(s.id);const b=beatDe(s);if(curId!==b||!buf)await loadTrack(b,true,false);abre(p)},
 primx:()=>{(S.prim=S.prim||{}).x=Date.now();save();res()},
 primvoz:async id=>{if(TK.rec||TK.cd)return;const s=S.songs.find(q=>q.id===id);if(!s)return;const b=beatDe(s);openSong(id);if(b&&(curId!==b||!buf))await loadTrack(b,true,false);if(V.name!=="song"||V.id!==id||V.modal)return;if(playing)pause();TK.wb=true;A.takes()},
 primoye:(id,v)=>{const b=B.find(q=>q.id===v);if(G.b===v&&G.au){G.au.paused?G.au.play().catch(()=>{}):G.au.pause();return}suelta();
  const a=new Audio("./"+b.f);G.au=a;G.b=v;mediaOwn(a,nom(b));a._xt={name:nom(b),bpm:b.bpm,key:b.key,cover:typeof LOGO!=="undefined"?LOGO:"icon-512.PNG"};
  a._step=d=>A.primoye("",B[(B.indexOf(b)+d+B.length)%B.length].id);["play","pause","ended"].forEach(e=>a.addEventListener(e,()=>{if(G.au===a)iconos()}));
  if(window.beatLate)beatLate(a,{id:"prim-"+v,onda:()=>onda(v),suya:()=>G.au===a});
  a.play().catch(e=>{if(G.au!==a||e&&e.name==="AbortError")return;suelta();iconos();msgErr(x("no"))});iconos()},
 primel:async(id,v)=>{if(G.ca)return;const b=B.find(q=>q.id===v),j=++G.job;if(G.au&&G.b!==v){suelta()}G.ca=v;modal();
  try{let l=S.lib.find(q=>q.credit&&q.credit.prim===v&&!MISS.has(q.id));if(!l||!await aget(l.id)){const r=await fetch("./"+b.f);if(!r.ok)throw 0;const ab=await r.arrayBuffer(),k=ab.slice(0),d=await decAudio(ab),n=uid();const ok=await aput(n,k);if(j!==G.job||V.modal!=="prim"){adel(n);G.ca="";return}
    l={id:n,folder:"",name:nom(b)+" (prod. Lyricist)",bpm:b.bpm,key:b.key,dur:d.duration,pk:mkPeaks(d).filter((_,i)=>i%5===0).map(q=>+q.toFixed(2)),video:false,mime:"audio/mpeg",marks:[],color:"",created:Date.now(),credit:{by:"",name:"Lyricist",prim:v}};S.lib.push(l);if(!ok)msg(t("notsaved"))}
   G.ca="";await monta(l,b.n,+(b.en*60/b.bpm).toFixed(2))}catch(e){console.warn("prim",e);G.ca="";if(V.modal==="prim")modal();msgErr(x("no"))}},
 primmio:()=>pickFile(ACCEPT,async f=>{const n=S.lib.length;suelta();G.ca="-";modal();await upload({target:{files:[f]}});G.ca="";if(S.lib.length>n&&V.modal==="prim")await monta(S.lib[S.lib.length-1],0,0);else if(V.modal==="prim")modal()}),
 primgraba:()=>{guarda();const v=val(),i=v.findIndex(q=>!q);if(i>=0){document.getElementById("prv"+i).focus();return}if(document.activeElement)document.activeElement.blur();save();cuenta(3);render();abre(3)},
 primvid:(id,v)=>{if(esPro()){A.clip(v);return}acaba(v)},
 primfin:()=>A.mclose()});
const cb=A.clipb;A.clipb=()=>guiada()?abre(3):cb();
const dg=A.dgo;A.dgo=function(id,v){const r=dg.apply(this,arguments);if(v==="prim")setTimeout(()=>A.prim(),320);return r};

const apto=()=>!LST()&&!(window.prodOn&&prodOn());
window.primVacia=()=>apto()?`<div class="ucc"><b>${x("t")}</b><p>${xv("d")}</p><div class="emb"><button class="pri" data-a="prim">${x("go")}</button><button class="pill" data-a="newsong">${x("bl")}</button></div></div>`:"";
const aviso=(a,id,tit,q,bt)=>`<div class="ucs"><button class="ucsb" data-a="${a}" data-id="${id}"><span class="sm1"><b>${esc(tit)}</b><span class="mut">${q}</span></span><span class="ucgo">${bt}${ic("next","flip")}</span></button><button class="ib" data-a="primx" aria-label="${x("ce")}">${ic("x")}</button></div>`;
const sinVoz=()=>S.songs.some(s=>(s.takes||[]).length)?null:S.songs.filter(s=>!s.pcDe&&!s._pc&&(+((s.info||{}).status)||0)<3&&beatDe(s)&&(s.sheets||[]).some(h=>(h.text||"").split("\n").filter(q=>q.trim()&&!isTag(q.trim())).length>=4)).sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
window.primSigue=()=>{const q=S.prim||{},s=de();if(!apto()||q.x&&Date.now()-q.x<2592e5)return"";const p=s&&!q.f?paso(s):1;
 if(p>1)return aviso("prim",s.id,s.title,p===4?xv("q4"):x("q"+p),x("sg"));const v=sinVoz();return v?aviso("primvoz",v.id,v.title||t("untitled"),x("qv"),t("rec")):""};
window.primNom=()=>apto()?x("t"):"";
let esp=0;window.primEspera=()=>esp>0;
const w0=welEnd;welEnd=function(done){const v=!!WLC;w0.apply(this,arguments);if(!v||!done||S.songs.length)return;clearInterval(esp);let n=0;
 esp=setInterval(()=>{const fin=()=>{clearInterval(esp);esp=0};if(++n>400||S.songs.length||LST())return fin();
  if(!GUEST&&!S.acctType||document.querySelector("#wel,#tch,#tour,.ovc.in")||V.modal||V.name!=="home")return;fin();if(apto()&&!(window.enlaceVuelve&&enlaceVuelve()))A.prim()},300)};

const Q={
 i:["Móviles que llegan a cada paso de «Tu primera canción».","Phones that reach each step of “Your first song”.","到达“你的第一首歌”每一步的手机数。","الهواتف التي تصل إلى كل خطوة من «أغنيتك الأولى».","Ponsel yang sampai ke tiap langkah “Lagu pertamamu”.","Téléphones qui atteignent chaque étape de « Ta première chanson ».","Telefoni che arrivano a ogni passo di «La tua prima canzone»."],
 p1:["Ven la guía","See the guide","看到引导","يرون الدليل","Melihat panduan","Voient le guide","Vedono la guida"],p2:["Eligen beat","Pick a beat","选择伴奏","يختارون إيقاعًا","Memilih beat","Choisissent un beat","Scelgono un beat"],p3:["Escriben los versos","Write the lines","写好歌词","يكتبون الأسطر","Menulis baris","Écrivent les vers","Scrivono i versi"],p4:["Graban su voz","Record their voice","录制人声","يسجلون صوتهم","Merekam suara","Enregistrent leur voix","Registrano la voce"],p5:["Terminan el vídeo","Finish the video","完成视频","ينهون الفيديو","Menyelesaikan video","Terminent la vidéo","Finiscono il video"],
 d:["{n} días","{n} days","{n} 天","{n} يومًا","{n} hari","{n} jours","{n} giorni"],
 c:["Donde más gente se queda","Where most people stop","最多人停下的地方","حيث يتوقف أكثر الناس","Tempat paling banyak berhenti","Là où le plus de gens s’arrêtent","Dove si ferma più gente"],
 ca:["{a}: solo {b} de {n}","{a}: only {b} of {n}","{a}：{n} 人中仅 {b} 人","{a}: {b} فقط من {n}","{a}: hanya {b} dari {n}","{a} : seulement {b} sur {n}","{a}: solo {b} su {n}"],
 b:["Beat que eligen","Beat they pick","选择的伴奏","الإيقاع الذي يختارونه","Beat yang dipilih","Beat choisi","Beat che scelgono"],bp:["Un beat suyo","Their own beat","自己的伴奏","إيقاع خاص بهم","Beat sendiri","Leur propre beat","Un loro beat"],
 v:["Aún no hay datos. Empezarán a salir cuando alguien abra la guía.","No figures yet. They’ll show up once someone opens the guide.","暂无数据。有人打开引导后就会显示。","لا توجد أرقام بعد. ستظهر عندما يفتح أحدهم الدليل.","Belum ada data. Akan muncul saat ada yang membuka panduan.","Pas encore de chiffres. Ils apparaîtront quand quelqu’un ouvrira le guide.","Ancora nessun dato. Inizieranno ad apparire quando qualcuno aprirà la guida."],
 po:["Con menos de 20 móviles, tómalo solo como una pista.","With fewer than 20 phones, treat this only as a hint.","少于 20 部手机时，仅供参考。","مع أقل من 20 هاتفًا، اعتبرها مجرد إشارة.","Dengan kurang dari 20 ponsel, anggap ini hanya petunjuk.","Avec moins de 20 téléphones, ce n’est qu’un indice.","Con meno di 20 telefoni, prendilo solo come un indizio."],
 e:["No se ha podido cargar.","Couldn’t load.","无法加载。","تعذّر التحميل.","Tidak bisa dimuat.","Chargement impossible.","Non è stato possibile caricare."],re:["Reintentar","Try again","重试","إعادة المحاولة","Coba lagi","Réessayer","Riprova"],
 n:["Solo totales: no se guarda quién es nadie. Tu cuenta no cuenta, ni quien pide que no se le mida.","Totals only: nobody is identified. Your account isn’t counted, nor anyone who asks not to be measured.","仅为总数，不记录任何人的身份。不计入你的账户，也不计入要求不被统计的人。","مجاميع فقط: لا يُسجَّل من يكون أي شخص. لا يُحتسب حسابك ولا من يطلب عدم قياسه.","Hanya total: tidak mencatat siapa pun. Akunmu tidak dihitung, begitu juga yang meminta tidak diukur.","Seulement des totaux : personne n’est identifié. Ton compte n’est pas compté, ni ceux qui refusent la mesure.","Solo totali: non si salva chi è nessuno. Il tuo account non conta, né chi chiede di non essere misurato."]};
const y=(k,o)=>Q[k][li()].replace(/\{(\w)\}/g,(m,c)=>o&&o[c]!=null?o[c]:m),R={d:30,D:{},e:0,j:0};
const trae=async()=>{const d=R.d,j=++R.j;R.e=0;try{const r=await window.lyricSB.rpc("guia_resumen",{p_dias:d});if(r.error)throw r.error;const o={};(r.data||[]).forEach(q=>o[q.paso]=+q.n);R.D[d]=o}catch(e){if(j===R.j)R.e=1}
 if(j===R.j){const c=document.getElementById("grc");if(c)c.innerHTML=cuerpo()}};
const num=n=>n.toLocaleString(typeof LC!=="undefined"?LC[L]:undefined),barra=(l,n,max,s)=>`<div class="grf"><span class="grl">${l}</span><span class="grn"><b>${num(n)}</b>${s?`<small>${s}</small>`:""}</span><span class="grb"><i style="width:${max?Math.round(n/max*1000)/10:0}%"></i></span></div>`;
const cuerpo=()=>{const o=R.D[R.d];if(R.e&&!o)return`<p class="mut">${y("e")}</p><button class="pill" data-a="primrec" data-v="${R.d}">${y("re")}</button>`;if(!o)return`<p class="mut grw"><i class="ucw"></i></p>`;
 const v=[1,2,3,4,5].map(i=>o[i]||0),t0=v[0];if(!t0)return`<p class="mut">${y("v")}</p>`;
 let pe=-1,mx=0;for(let i=1;i<5;i++){const q=v[i-1]-v[i];if(q>mx){mx=q;pe=i}}
 const bs=[...B.map(b=>[gn(b),o["b-"+b.id]||0]),[y("bp"),o["b-propio"]||0]].sort((a,b)=>b[1]-a[1]),bt=bs.reduce((a,b)=>a+b[1],0);
 return (pe>0?`<div class="grc"><span>${y("c")}</span><b>${y("ca",{a:y("p"+(pe+1)),b:num(v[pe]),n:num(v[pe-1])})}</b></div>`:"")+v.map((n,i)=>barra(y("p"+(i+1)),n,t0,Math.round(n/t0*100)+" %")).join("")+(t0<20?`<p class="mut">${y("po")}</p>`:"")+(bt?`<p class="grh">${y("b")}</p>`+bs.map(([l,n])=>barra(l,n,bs[0][1],"")).join(""):"")};
window.primPanel=()=>{if(!(window.lgFounder&&lgFounder()))return"";setTimeout(trae,0);
 return`<div class="card bkc"><p>${y("i")}</p><div class="row grd" role="group">${[7,30,180].map(d=>`<button class="pill${d===R.d?" on":""}" data-a="primrec" data-v="${d}" aria-pressed="${d===R.d}">${y("d",{n:num(d)})}</button>`).join("")}</div><div id="grc" class="grx" aria-live="polite">${cuerpo()}</div><p class="mut grp0">${y("n")}</p></div>`};
A.primrec=(id,v)=>{R.d=+v;document.querySelectorAll(".grd .pill").forEach(b=>{const on=b.dataset.v===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});const c=document.getElementById("grc");R.e=0;if(c)c.innerHTML=cuerpo();trae()};
})();
