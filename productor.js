(function(){
const P={
 t:["Modo productor","Producer mode","制作人模式","وضع المنتج","Mode produser","Mode producteur","Modalità produttore"],
 d:["Cambia la hoja de letras por tu organizador de beats","Swaps the lyric sheet for your beat organiser","用伴奏整理器替换歌词页","يستبدل ورقة الكلمات بمنظّم إيقاعاتك","Mengganti lembar lirik dengan pengatur beat-mu","Remplace la feuille de paroles par ton organiseur de beats","Cambia il foglio dei testi con il tuo archivio di beat"],
 on:["Modo productor activado. Tus letras siguen guardadas.","Producer mode on. Your lyrics are still saved.","制作人模式已开启，你的歌词仍然保存着。","تم تفعيل وضع المنتج. كلماتك ما زالت محفوظة.","Mode produser aktif. Lirikmu tetap tersimpan.","Mode producteur activé. Tes textes restent enregistrés.","Modalità produttore attivata. I tuoi testi restano salvati."],
 off:["Vuelve la hoja, con todas tus letras.","The sheet is back, with all your lyrics.","歌词页已恢复，所有歌词都在。","عادت ورقة الكلمات مع كل نصوصك.","Lembar lirik kembali, dengan semua lirikmu.","La feuille revient, avec tous tes textes.","Torna il foglio, con tutti i tuoi testi."],
 gate:["La hoja está desactivada en Modo productor.","The sheet is off in Producer mode.","制作人模式下歌词页已关闭。","ورقة الكلمات متوقفة في وضع المنتج.","Lembar lirik nonaktif dalam Mode produser.","La feuille est désactivée en Mode producteur.","Il foglio è disattivato in Modalità produttore."],
 back:["Activar la hoja","Turn the sheet on","开启歌词页","تفعيل الورقة","Aktifkan lembar","Activer la feuille","Attiva il foglio"],
 kept:["Tus letras, guardadas","Your lyrics, saved","你的歌词已保存","كلماتك محفوظة","Lirikmu tersimpan","Tes textes, enregistrés","I tuoi testi, salvati"],
 find:["Buscar por nombre, género, tono o BPM","Search by name, genre, key or BPM","按名称、风格、调性或 BPM 搜索","ابحث بالاسم أو النوع أو المقام أو BPM","Cari nama, genre, nada, atau BPM","Chercher par nom, genre, tonalité ou BPM","Cerca per nome, genere, tonalità o BPM"],
 all:["Todos","All","全部","الكل","Semua","Tous","Tutti"],idea:["Ideas","Ideas","灵感","أفكار","Ide","Idées","Idee"],ok:["Terminados","Finished","已完成","مكتملة","Selesai","Terminés","Finiti"],pub:["Publicados","Published","已发布","منشورة","Terbit","Publiés","Pubblicati"],sold:["Vendidos","Sold","已售出","مباعة","Terjual","Vendus","Venduti"],
 idea1:["Idea","Idea","灵感","فكرة","Ide","Idée","Idea"],ok1:["Terminado","Finished","已完成","مكتمل","Selesai","Terminé","Finito"],pub1:["Publicado","Published","已发布","منشور","Terbit","Publié","Pubblicato"],sold1:["Vendido","Sold","已售出","مباع","Terjual","Vendu","Venduto"],
 add:["Añadir beats","Add beats","添加伴奏","إضافة إيقاعات","Tambah beat","Ajouter des beats","Aggiungi beat"],fol:["Carpetas","Folders","文件夹","مجلدات","Folder","Dossiers","Cartelle"],nf:["Nueva carpeta","New folder","新建文件夹","مجلد جديد","Folder baru","Nouveau dossier","Nuova cartella"],
 e1:["Sube tu primer beat","Upload your first beat","上传你的第一首伴奏","ارفع إيقاعك الأول","Unggah beat pertamamu","Ajoute ton premier beat","Carica il tuo primo beat"],
 e2:["Lyricist calcula el BPM y el tono; tú pones la portada.","Lyricist works out the BPM and key; you bring the cover.","Lyricist 会估算 BPM 和调性，封面由你来定。","يقدّر Lyricist الـBPM والمقام، وأنت تختار الغلاف.","Lyricist memperkirakan BPM dan nada; kamu yang pilih sampulnya.","Lyricist estime le BPM et la tonalité ; à toi la pochette.","Lyricist calcola BPM e tonalità; tu metti la copertina."],
 no:["Ningún beat coincide","No beats match","没有匹配的伴奏","لا إيقاعات مطابقة","Tidak ada beat yang cocok","Aucun beat ne correspond","Nessun beat corrisponde"],
 sort:["Ordenar","Sort","排序","ترتيب","Urutkan","Trier","Ordina"],new:["Más recientes","Newest","最新","الأحدث","Terbaru","Plus récents","Più recenti"],az:["Nombre","Name","名称","الاسم","Nama","Nom","Nome"],bpm:["De más lento a más rápido","Slowest to fastest","从慢到快","من الأبطأ إلى الأسرع","Paling lambat ke cepat","Du plus lent au plus rapide","Dal più lento al più veloce"],
 key:["Tono","Key","调性","المقام","Nada","Tonalité","Tonalità"],gen:["Género","Genre","风格","النوع","Genre","Genre","Genere"],mood:["Ánimo","Mood","情绪","المزاج","Suasana","Ambiance","Umore"],tagA:["Añadir etiqueta","Add tag","添加标签","إضافة وسم","Tambah tag","Ajouter un tag","Aggiungi etichetta"],tags:["Etiquetas","Tags","标签","وسوم","Tag","Tags","Etichette"],
 name:["Nombre","Name","名称","الاسم","Nama","Nom","Nome"],note:["Notas","Notes","备注","ملاحظات","Catatan","Notes","Note"],state:["Estado","Status","状态","الحالة","Status","État","Stato"],
 sheet:["Ficha del beat","Beat details","伴奏详情","تفاصيل الإيقاع","Detail beat","Fiche du beat","Scheda del beat"],cov:["Cambiar portada","Change cover","更换封面","تغيير الغلاف","Ganti sampul","Changer la pochette","Cambia copertina"],covA:["Añadir portada","Add cover","添加封面","إضافة غلاف","Tambah sampul","Ajouter une pochette","Aggiungi copertina"],covX:["Quitar","Remove","移除","إزالة","Hapus","Retirer","Togli"],covBad:["No se pudo leer esa imagen","Couldn’t read that image","无法读取该图片","تعذّرت قراءة الصورة","Gambar tidak bisa dibaca","Impossible de lire cette image","Non è stato possibile leggere quell’immagine"],
 put:["Publicar en el Mercado","Publish to the Market","发布到市场","النشر في السوق","Terbitkan di Pasar","Publier au Marché","Pubblica nel Mercato"],see:["Editar en el Mercado","Edit in the Market","在市场中编辑","التعديل في السوق","Edit di Pasar","Modifier au Marché","Modifica nel Mercato"],seeN:["Lo que cambies aquí se queda en tu organizador; lo publicado se edita en el Mercado.","Changes here stay in your organiser; edit what’s published in the Market.","此处的更改只保留在整理器中；已发布的内容请在市场中编辑。","ما تغيّره هنا يبقى في منظّمك، أما المنشور فيُعدّل في السوق.","Perubahan di sini tetap di pengaturmu; yang sudah terbit diedit di Pasar.","Ce que tu changes ici reste dans ton organiseur ; le publié se modifie au Marché.","Ciò che cambi qui resta nel tuo archivio; ciò che è pubblicato si modifica nel Mercato."],
 by:["De","By","来自","من","Dari","De","Di"],byN:["Este beat es de otra persona: puedes ordenarlo, pero no publicarlo.","This beat is someone else’s: you can organise it, but not publish it.","这首伴奏属于他人：可以整理，但不能发布。","هذا الإيقاع لشخص آخر: يمكنك ترتيبه لا نشره.","Beat ini milik orang lain: bisa kamu atur, tapi tidak bisa diterbitkan.","Ce beat est à quelqu’un d’autre : tu peux le classer, pas le publier.","Questo beat è di un’altra persona: puoi ordinarlo, ma non pubblicarlo."],
 uses:["usos","uses","次使用","استخدامات","pemakaian","utilisations","usi"],uses1:["uso","use","次使用","استخدام","pemakaian","utilisation","uso"],del:["Eliminar beat","Delete beat","删除伴奏","حذف الإيقاع","Hapus beat","Supprimer le beat","Elimina beat"],
 rol:["¿Produces? Cambia la hoja por tu organizador de beats.","Do you produce? Swap the sheet for your beat organiser.","你做制作？把歌词页换成伴奏整理器。","هل تنتج؟ استبدل الورقة بمنظّم إيقاعاتك.","Kamu produser? Ganti lembar dengan pengatur beat.","Tu produis ? Remplace la feuille par ton organiseur de beats.","Produci? Cambia il foglio con il tuo archivio di beat."],go:["Activar","Turn on","开启","تفعيل","Aktifkan","Activer","Attiva"],
 rn:["{a} de {b}","{a} of {b}","{a}/{b}","{a} من {b}","{a} dari {b}","{a} sur {b}","{a} di {b}"]};
const x=k=>{const i=S.lang|0;return P[k][i>=0&&i<7?i:0]};
const M={q:"",st:"all",ord:"new",key:"",gen:"",f:false,id:null,srv:new Map(),t:0,u:""};
const LOGO="icon-512.PNG";
window.prodOn=()=>!LST()&&!!(S.artist&&S.artist.prod);

const mine=()=>S.lib.filter(l=>!l.video&&!l.del);
const keyOk=k=>k&&k!=="–"?String(k):"";
const srvOf=l=>l.pubBeat?M.srv.get(l.pubBeat):null;
const live=l=>{const s=srvOf(l);return !!s&&(s.status||"published")==="published"};
const stOf=l=>l.stg==="sold"?"sold":live(l)?"pub":l.stg==="ok"?"ok":"idea";
window.pmSrv=async f=>{if(GUEST||typeof UID==="undefined"||!UID||!window.lyricSB||!navigator.onLine||(!f&&M.u===UID&&Date.now()-M.t<60000))return;const u=UID;if(M.u!==u){M.u=u;M.srv=new Map()}M.t=Date.now();
  try{const {data,error}=await window.lyricSB.from("beats").select("id,status,uses").eq("user_id",u).limit(500);if(error||UID!==u)return;const a=JSON.stringify([...M.srv]);M.srv=new Map((data||[]).map(b=>[b.id,{status:b.status,uses:b.uses||0}]));if(JSON.stringify([...M.srv])!==a&&prodOn()&&(V.name==="beats"||V.name==="artist")&&!V.modal)render()}catch(e){}};
function lista(){const q=M.q.trim().toLowerCase();
  let r=mine().filter(l=>(M.st==="all"||stOf(l)===M.st)&&(!M.key||keyOk(l.key)===M.key)&&(!M.gen||String(l.gen||"").trim().toLowerCase()===M.gen)&&(!q||[l.name,l.gen,keyOk(l.key),l.bpm?Math.round(l.bpm)+" bpm":"",...(l.tags||[]),(S.libFolders.find(f=>f.id===l.folder)||{}).name].join(" ").toLowerCase().includes(q)));
  if(M.ord==="az")r.sort((a,b)=>a.name.localeCompare(b.name));else if(M.ord==="bpm")r.sort((a,b)=>(+a.bpm||999)-(+b.bpm||999));else r.sort((a,b)=>(b.created||0)-(a.created||0));return r}

const cover=l=>`<img src="${esc(l.cov||LOGO)}" alt="" loading="lazy" decoding="async">`;
const card=l=>{const st=stOf(l),on=tpOn("l:"+l.id),s=srvOf(l),n=s&&s.uses||0,f=S.libFolders.find(z=>z.id===l.folder);
  return `<div class="card pmb" data-id="${esc(l.id)}"><span class="bkcv">${cover(l)}<button type="button" class="ib xplay" data-a="play1" data-v="${esc(l.id)}" data-n="${esc(l.name)}" aria-label="${esc(tpLab(on,l.name))}">${ic(on?"pause":"play")}</button></span><button type="button" class="pmm" data-a="pmopen" data-id="${esc(l.id)}" aria-haspopup="dialog"><span class="pmt"><b>${esc(l.name)}</b><em class="pms" data-s="${st}">${x(st+"1")}</em></span><span class="pmd">${[l.bpm?Math.round(l.bpm)+" BPM":"",keyOk(l.key),l.gen].filter(Boolean).map(z=>`<bdi>${esc(z)}</bdi>`).join(" · ")||"—"}</span><span class="pmw" aria-hidden="true">${awave(l)}</span>${l.credit||n||(f&&!V.alf)?`<span class="pmf">${[l.credit?x("by")+" "+(l.credit.name||"@"+l.credit.by):"",f&&!V.alf?f.name:"",n?n+" "+x(n===1?"uses1":"uses"):""].filter(Boolean).map(esc).join(" · ")}</span>`:""}</button></div>`};

const TABS=["all","idea","ok","pub","sold"];
const tabs=()=>{const A0=mine(),n={all:A0.length,idea:0,ok:0,pub:0,sold:0};A0.forEach(l=>n[stOf(l)]++);return `<div class="pmtabs" role="group" aria-label="${x("state")}">${TABS.map(k=>`<button type="button" class="${M.st===k?"on":""}" data-a="pmst" data-v="${k}" aria-pressed="${M.st===k}"><b>${n[k]}</b><span>${x(k)}</span></button>`).join("")}</div>`};
const opts=(v,L)=>L.map(([k,n])=>`<option value="${esc(k)}"${k===v?" selected":""}>${esc(n)}</option>`).join("");
const filt=()=>{const u=f=>[...new Map(mine().map(f).filter(Boolean).map(z=>[z.toLowerCase(),z])).entries()].sort((a,b)=>a[1].localeCompare(b[1])),K=[...new Set(mine().map(l=>keyOk(l.key)).filter(Boolean))].sort(),G=u(l=>String(l.gen||"").trim());
  return `<div class="bkfl pmfl"><select class="bksel" data-pm="ord" aria-label="${x("sort")}">${opts(M.ord,[["new",x("new")],["az",x("az")],["bpm",x("bpm")]])}</select>${K.length?`<select class="bksel${M.key?" on":""}" data-pm="key" aria-label="${x("key")}">${opts(M.key,[["",x("key")],...K.map(k=>[k,k])])}</select>`:""}${G.length?`<select class="bksel${M.gen?" on":""}" data-pm="gen" aria-label="${x("gen")}">${opts(M.gen,[["",x("gen")],...G])}</select>`:""}</div>`};
const cuerpo=()=>{const all=mine();if(!all.length)return `<div class="emc pmem"><div class="emg">${ic("wave")}</div><p><b>${x("e1")}</b></p><p class="mut">${x("e2")}</p><div class="emb"><button class="pill pri" data-a="pmadd">${ic("plus")}${x("add")}</button></div></div>`;
  const L0=lista();return L0.length?L0.map(card).join(""):`<p class="mut pubmsg">${x("no")}</p>`};
const pinta=()=>{const e=document.getElementById("pml");if(e)e.innerHTML=cuerpo()};
function beatsV(){
  const nf=(M.key?1:0)+(M.gen?1:0)+(M.ord!=="new"?1:0);
  if(M.key&&!mine().some(l=>keyOk(l.key)===M.key))M.key="";if(M.gen&&!mine().some(l=>String(l.gen||"").trim().toLowerCase()===M.gen))M.gen="";
  const ap=document.getElementById("app"),foc=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.pm==="q";
  ap.innerHTML=`<div class="gsp on" aria-hidden="true" style="height:${window.__gspH||0}px"></div><div class="gfix on"><div class="hd">${hdTop()}<div class="row sr"><div class="sbx">${ic("search")}<input class="q" data-pm="q" placeholder="${x("find")}" value="${esc(M.q)}" aria-label="${x("find")}" autocapitalize="none" autocorrect="off"><button class="ib fbtn${M.f||nf?" on":""}" data-a="pmfil" aria-expanded="${M.f}" aria-label="${t("filters")}">${ic("filter")}${nf?`<i class="bd">${nf}</i>`:""}</button></div></div></div></div>
  ${mine().length?tabs()+(M.f?filt():""):""}
  ${mine().length||S.libFolders.length?`<div class="pmh"><b>${x("fol")}</b><button class="pill xs" data-a="newafolder">${ic("plus")}${x("nf")}</button></div>${S.libFolders.length?`<div class="pmfo">${S.libFolders.map(f=>{const n=S.lib.filter(l=>l.folder===f.id&&!l.video).length;return `<button type="button" class="pmfc" data-a="afopen" data-v="${esc(f.id)}" style="--fc:${f.color||"#8fb6d8"}"><i></i><b>${esc(f.name)}</b><span>${n}</span></button>`}).join("")}</div>`:""}`:""}
  <div id="pml">${cuerpo()}</div>`;
  if(foc){const q=ap.querySelector('[data-pm="q"]');if(q)try{q.focus({preventScroll:true})}catch(e){}}
  grpSpacer();requestAnimationFrame(()=>grpSpacer());setTimeout(pmSrv,0)}
VIEWS.beats=beatsV;
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.pm;if(k==="q"){M.q=e.target.value;pinta()}});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.pm;if(k==="ord"||k==="key"||k==="gen"){M[k]=e.target.value;render()}});

const beat=()=>S.lib.find(l=>l.id===M.id);
window.pmModal=m=>{const l=beat();if(!l){V.modal=false;m.hidden=true;return}const st=l.stg||"",s=srvOf(l),own=!l.credit;
  m.innerHTML=`<div class="sheet pmsh"><div class="row" style="justify-content:space-between"><b>${x("sheet")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>
  <div class="pmc"><span class="bkcv">${cover(l)}</span><span class="sm1"><label class="fl">${x("name")}<input data-pf="name" maxlength="80" value="${esc(l.name)}"></label><span class="row"><label class="pill xs">${ic("image")}${x(l.cov?"cov":"covA")}<input type="file" accept="image/*" data-pf="cov" hidden></label>${l.cov?`<button type="button" class="pill xs" data-a="pmcx">${x("covX")}</button>`:""}</span></span></div>
  <div class="cap">${x("state")}</div><div class="pmseg" role="group" aria-label="${x("state")}">${[["","idea1"],["ok","ok1"],["sold","sold1"]].map(([v,n])=>`<button type="button" class="${st===v?"on":""}" data-a="pmstg" data-v="${v}" aria-pressed="${st===v}">${x(n)}</button>`).join("")}</div>
  ${dtBox(l.id,l.credit||l.dt&&l.dt.b,l.credit||l.dt&&l.dt.k,`<label class="fl">BPM<input data-pf="bpm" type="number" inputmode="numeric" min="20" max="400" value="${l.bpm?Math.round(l.bpm):""}"></label><label class="fl">${x("key")}<input data-pf="key" maxlength="12" value="${esc(keyOk(l.key))}"></label>`)}<div class="bk2"><label class="fl">${x("gen")}<input data-pf="gen" maxlength="40" value="${esc(l.gen||"")}"></label><label class="fl">${x("mood")}<select data-pf="mood">${opts(l.mood||"",[["","—"],...(window.mkMoods?mkMoods():[])])}</select></label></div>
  <div class="fl">${x("tags")}${campos({at:'data-pf="tags"',v:(l.tags||[]).join(", "),n:5,l:20,sep:", ",add:x("tagA"),lab:x("tags"),mini:1})}</div>
  <label class="fl">${x("fol")}<select data-pf="folder">${opts(l.folder||"",[["","—"],...S.libFolders.map(f=>[f.id,f.name])])}</select></label>
  <label class="fl">${x("note")}<textarea class="nt" rows="3" data-pf="note" maxlength="2000">${esc(l.note||"")}</textarea></label>
  ${own?(s?`<p class="mut">${x("seeN")}</p><button class="pri" data-a="pmmk" data-v="mine">${ic("wave")}${x("see")}</button>`:`<button class="pri" data-a="pmmk" data-v="up">${ic("globe")}${x("put")}</button>`):`<p class="mut">${x("byN")}</p>`}
  <button class="pill dgr pmdel" data-a="pmdel">${ic("trash")}${x("del")}</button></div>`;dtPinta(m)};
const fijar=e=>{const k=e.target.dataset&&e.target.dataset.pf,l=k&&k!=="cov"&&beat();if(!l)return;const v=String(e.target.value||"").trim();
  if(k==="name"){if(v)l.name=v.slice(0,80)}else if(k==="bpm"){const n=Math.round(+v||0);if(n>=20&&n<=400)l.bpm=n;else if(!v)l.bpm=0}
  else if(k==="tags")l.tags=[...new Set(v.split(/[,،，、]/).map(z=>z.trim().replace(/^#+/,"").toLowerCase().slice(0,20)).filter(Boolean))].slice(0,5);
  else l[k]=v;save()};
document.addEventListener("input",fijar);
document.addEventListener("change",async e=>{const k=e.target.dataset&&e.target.dataset.pf;if(!k)return;if(k!=="cov"){fijar(e);return}
  const f=e.target.files[0],l=beat();e.target.value="";if(!f||!l)return;const u=URL.createObjectURL(f);
  try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),w=im.naturalWidth,h=im.naturalHeight,m=Math.min(w,h);if(!m)throw 0;const n=Math.min(384,m),c=document.createElement("canvas");c.width=c.height=n;const g=c.getContext("2d");g.fillStyle="#2a1608";g.fillRect(0,0,n,n);g.imageSmoothingQuality="high";g.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,n,n);
    const d=c.toDataURL("image/jpeg",.8);if(!/^data:image\/jpeg/.test(d))throw 0;l.cov=d;save();if(V.modal==="beat"&&M.id===l.id)modal()}catch(z){msgErr(x("covBad"))}finally{URL.revokeObjectURL(u)}});

const poner=on=>{S.artist.prod=on;save();V.alf=null;V.afH=0;V.lf=null;if(V.modal)V.modal=false;render();msg(x(on?"on":"off"))};
Object.assign(A,{
  pmtog:()=>poner(!S.artist.prod),pmon:()=>poner(true),
  pmst:(id,v)=>{M.st=v;render()},pmfil:()=>{M.f=!M.f;render()},
  pmopen:id=>{M.id=id;V.modal="beat";modal()},
  pmstg:(id,v)=>{const l=beat();if(!l)return;l.stg=v||"";save();document.querySelectorAll(".pmseg button").forEach(b=>{const on=b.dataset.v===(v||"");b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})},
  pmcx:()=>{const l=beat();if(!l)return;delete l.cov;save();modal()},
  pmdel:()=>{const i=M.id;A.mclose();A.ldel(null,i)},
  pmmk:(id,v)=>{const i=M.id;A.mclose();openMarket(v,false,i)},
  pmadd:()=>{V.menu=false;bar();const p=document.createElement("input");p.type="file";p.accept=ACCEPT;p.multiple=true;p.hidden=true;document.body.appendChild(p);
    p.onchange=async()=>{const F=[...p.files];p.remove();const n0=S.lib.length;for(let i=0;i<F.length;i++){if(F.length>1)msgProg(x("rn").replace("{a}",i+1).replace("{b}",F.length));await upload({target:{files:[F[i]]}})}
      if(F.length===1&&S.lib.length===n0+1&&prodOn()&&!V.modal){M.id=S.lib[S.lib.length-1].id;V.modal="beat";modal()}};p.click()}});
{const c0=A.mclose;A.mclose=function(){const b=V.modal==="beat";const r=c0.apply(this,arguments);if(b)render();return r}}
window.pmMenu=()=>`<div class="scr" data-a="menu"></div><div class="menu"><button class="pri" data-a="pmadd">${ic("wave")}${x("add")}</button><button data-a="newafolder">${ic("folder")}${x("nf")}</button><label class="mlbl">${ic("image")}${t("cimg")}<input type="file" accept="image/*" data-c="newcover" hidden></label></div>`;

window.pmCard=()=>LST()?"":`<button type="button" class="card stcard pmsw" data-a="pmtog" role="switch" aria-checked="${prodOn()}"><span class="sti">${ic("wave")}</span><span class="sm1"><b>${x("t")}</b><span class="mut">${x("d")}</span></span><span class="socsw${prodOn()?" on":""}" aria-hidden="true"><i></i></span></button>`;
window.pmStats=()=>{setTimeout(pmSrv,0);const L0=mine(),n=k=>L0.filter(l=>stOf(l)===k).length;return `<div class="pfs"><span><b>${L0.length}</b>Beats</span><span><b>${n("ok")}</b>${x("ok")}</span><span><b>${n("pub")}</b>${x("pub")}</span></div>`};
window.pmRol=(m,on)=>{const si=!prodOn()&&!LST()&&on.some(i=>i>=0&&ROLES[i][6]===3);let e=m.querySelector(".pmro");if(!si){if(e)e.remove();return}if(e)return;e=document.createElement("div");e.className="pmro";e.innerHTML=`<span>${x("rol")}</span><button type="button" class="pill xs" data-a="pmon">${x("go")}</button>`;const g=m.querySelector(".rolg");if(g)g.before(e)};

const cierra=()=>msg(x("gate"),()=>poner(false),x("back"));
{const o0=openSong;openSong=function(){if(prodOn()){cierra();return}return o0.apply(this,arguments)}}
{const n0=A.newsong;A.newsong=function(){if(prodOn()){V.menu=false;bar();cierra();return}return n0.apply(this,arguments)}}
{const r0=render;render=function(){if(prodOn()){if(V.name==="home"||V.name==="song")V.name="beats"}else if(V.name==="beats")V.name="home";return r0.apply(this,arguments)}}
{const t0=A.tab;A.tab=function(id,v,b){if(prodOn()){if(v==="home"){V.alf=null;V.afH=0;if(V.name==="beats"&&!V.menu&&document.getElementById("expv")&&!document.getElementById("expv").hidden)return t0.call(this,id,"beats",b);v="beats"}else if(v==="studio"||v==="web"){V.alf=null;V.afH=0}}return t0.call(this,id,v,b)}}
for(const k of ["afopen","newafolder"]){const f0=A[k];A[k]=function(){if(prodOn())V.afH=1;return f0.apply(this,arguments)}}
for(const k of ["afback","afdel"]){const f0=A[k];A[k]=function(){const h=prodOn()&&V.afH;if(!h)return f0.apply(this,arguments);V.afH=0;V.name="beats";const r=f0.apply(this,arguments);scrollTo(0,0);return r}}
{const r0=libRowG;libRowG=function(l){return prodOn()&&!l.video?card(l):r0(l)}}
window.pmStudio=()=>`${window.mkCard?mkCard():""}${learnCard()}${S.songs.length?`<button class="card stcard" data-a="pmtog"><span class="sti">${ic("note")}</span><span class="sm1"><b>${x("kept")}</b><span class="mut">${S.songs.length} · ${x("back")}</span></span>${ic("next","flip")}</button>`:""}`;
if(prodOn()&&typeof introState!=="undefined")render();
})();
