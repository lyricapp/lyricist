/* Teclado fijo de Lyricist y paneles-dispositivo del editor.
   Dentro de Lyricist manda este teclado: el del móvil no aparece
   (inputmode=none en editor y buscadores) y nunca coexisten.
   Ligero: se pinta una vez, sin observadores pesados; solo se
   actualizan sugerencias y luces con pausa. Cada luz marca un
   estado real o no está. Todo redondeado, nada se desborda. */
(function(){
"use strict";
var LSR="lyricist-teclado-rimas",LSM="lyricist-rimas-modo";
var rimaMode="c";try{rimaMode=localStorage.getItem(LSM)==="a"?"a":"c"}catch(e){}
var mode="letras",lang="es",may=false,mayLock=false,oct=4,dur="",alt="",target=null,dock=null;
var showRimas=true,showFmt=false;try{showRimas=localStorage.getItem(LSR)!=="0"}catch(e){}
var kbSet={lupa:true,smart:true,sys:false,open:false};
try{var _ks=JSON.parse(localStorage.getItem("lyricist-teclado-ajustes")||"{}");if(_ks.lupa===false)kbSet.lupa=false;if(_ks.smart===false)kbSet.smart=false;if(_ks.sys===true)kbSet.sys=true;if(/^(es|en|fr)$/.test(_ks.lang||""))lang=_ks.lang}catch(e){}
function saveKbSet(){try{localStorage.setItem("lyricist-teclado-ajustes",JSON.stringify({lupa:kbSet.lupa,smart:kbSet.smart,sys:kbSet.sys,lang:lang}))}catch(e){}}
/* Textos del teclado, los mismos en su panel y en Ajustes: es, en, zh, ar, id, fr */
var KT={
 title:["Teclado","Keyboard","键盘","لوحة المفاتيح","Papan ketik","Clavier"],
 sub:["A tu manera, sin salir del verso","Your way, without leaving the verse","随你所好，不离开歌词","على طريقتك، دون مغادرة البيت","Sesukamu, tanpa keluar dari bait","À ta façon, sans quitter le vers"],
 which:["Con qué teclado escribes","Which keyboard you type with","使用哪个键盘","بأي لوحة مفاتيح تكتب","Papan ketik yang kamu pakai","Avec quel clavier tu écris"],
 ours:["Lyricist","Lyricist","Lyricist","Lyricist","Lyricist","Lyricist"],
 oursD:["Rimas, estructura, voz y solfeo junto a las teclas","Rhymes, structure, voice and solfège by the keys","押韵、结构、录音和唱名就在按键旁","القوافي والبنية والصوت والصولفيج بجانب المفاتيح","Rima, struktur, suara, dan solfeggio di dekat tombol","Rimes, structure, voix et solfège près des touches"],
 phone:["El de tu teléfono","Your phone’s","手机自带键盘","لوحة هاتفك","Milik ponselmu","Celui de ton téléphone"],
 phoneD:["Con su autocorrector, su dictado y sus idiomas","With its autocorrect, dictation and languages","带自动更正、听写和多语言","مع التصحيح التلقائي والإملاء واللغات","Dengan koreksi otomatis, dikte, dan bahasanya","Avec sa correction, sa dictée et ses langues"],
 phoneN:["En el editor, Estructura, Rimas y Voz están en sus botones de arriba. El solfeo solo está en el teclado de Lyricist.","In the editor, Structure, Rhymes and Voice stay in the buttons at the top. Solfège is only on the Lyricist keyboard.","在编辑器中，结构、押韵和录音位于顶部按钮。唱名仅在 Lyricist 键盘中提供。","في المحرّر تبقى البنية والقوافي والصوت في الأزرار العلوية. الصولفيج متاح فقط في لوحة Lyricist.","Di editor, Struktur, Rima, dan Suara ada di tombol atas. Solfeggio hanya ada di papan ketik Lyricist.","Dans l’éditeur, Structure, Rimes et Voix restent dans les boutons du haut. Le solfège n’existe que sur le clavier Lyricist."],
 write:["Escritura","Typing","输入","الكتابة","Mengetik","Écriture"],
 lupa:["Lupa","Key preview","按键放大","تكبير المفتاح","Pratinjau tombol","Loupe"],
 lupaD:["La tecla crece sobre tu dedo al pulsar","The key grows above your finger","按下时按键在手指上方放大","يكبر المفتاح فوق إصبعك عند الضغط","Tombol membesar di atas jarimu","La touche grandit au-dessus du doigt"],
 smart:["Pulsación inteligente","Smart touch","智能触键","لمس ذكي","Sentuhan pintar","Frappe intelligente"],
 smartD:["Entre dos teclas, elige la letra más probable","Between two keys, picks the likelier letter","触到两键之间时，选择更可能的字母","بين مفتاحين يختار الحرف الأرجح","Di antara dua tombol, memilih huruf yang lebih mungkin","Entre deux touches, choisit la lettre la plus probable"],
 verse:["Verso","Verse","歌词","البيت","Bait","Vers"],
 rimas:["Rimas","Rhymes","押韵","القوافي","Rima","Rimes"],
 rimasD:["Sugerencias sobre el teclado en el editor","Suggestions above the keyboard in the editor","在编辑器键盘上方显示建议","اقتراحات فوق لوحة المفاتيح في المحرّر","Saran di atas papan ketik di editor","Suggestions au-dessus du clavier dans l’éditeur"],
 lang:["Idioma","Language","语言","اللغة","Bahasa","Langue"],
 order:["Disposición","Layout","布局","التخطيط","Tata letak","Disposition"],
 orderD:["Orden de las letras","Order of the letters","字母顺序","ترتيب الحروف","Urutan huruf","Ordre des lettres"],
 hold:["Mantén pulsada una tecla para ver sus acentos, números y signos; desliza hasta el que quieras y suelta.","Hold a key to see its accents, numbers and symbols; slide to the one you want and let go.","长按按键可查看重音、数字和符号；滑到所需字符后松开。","اضغط مطولًا على مفتاح لرؤية التشكيلات والأرقام والرموز، ثم مرّر إلى ما تريد وارفع إصبعك.","Tahan tombol untuk melihat aksen, angka, dan simbol; geser ke yang kamu mau lalu lepas.","Maintiens une touche pour voir ses accents, chiffres et signes ; glisse vers celui que tu veux et relâche."],
 toPhone:["Usar el teclado del teléfono","Use the phone’s keyboard","使用手机键盘","استخدام لوحة مفاتيح الهاتف","Pakai papan ketik ponsel","Utiliser le clavier du téléphone"],
 toPhoneD:["Para volver: Ajustes, Teclado","To switch back: Settings, Keyboard","恢复方法：设置 → 键盘","للعودة: الإعدادات، لوحة المفاتيح","Untuk kembali: Pengaturan, Papan ketik","Pour revenir : Réglages, Clavier"],
 kEst:["Estructura","Structure","结构","البنية","Struktur","Structure"],
 kVoz:["Voz","Voice","录音","الصوت","Suara","Voix"],
 kSol:["Solfeo","Solfège","唱名","الصولفيج","Solfegio","Solfège"],
 kOcu:["ocultar","hide","收起","إخفاء","tutup","masquer"],
 kOcuA:["Ocultar teclado","Hide keyboard","收起键盘","إخفاء لوحة المفاتيح","Sembunyikan papan ketik","Masquer le clavier"],
 kSet:["Ajustes del teclado","Keyboard settings","键盘设置","إعدادات لوحة المفاتيح","Pengaturan papan ketik","Réglages du clavier"],
 kVer:["verso","line","换行","سطر","baris","vers"],
 kCom:["compás","bar","小节","مازورة","birama","mesure"],
 kRim:["rimas","rhymes","押韵","القوافي","rima","rimes"],
 kMin:["Minimizar rimas","Minimise rhymes","收起押韵","تصغير القوافي","Kecilkan rima","Réduire les rimes"],
 kMod:["Rimas consonantes o asonantes","Perfect or slant rhymes","全韵或近韵","قوافٍ تامة أو ناقصة","Rima sempurna atau tak sempurna","Rimes parfaites ou assonantes"],
 kCon:["conso","full","全韵","تامة","penuh","riche"],
 kAso:["aso","slant","近韵","ناقصة","dekat","asson."],
 kNue:["nueva","new","新词","جديدة","baru","nouveau"],
 kRep:["repetida","repeated","重复","مكررة","berulang","répété"],
 kRpq:["repite {q}","repeats {q}","与 {q} 重复","تكرر {q}","mengulang {q}","répète {q}"],
 kNueA:["«{w}» es nueva en la hoja","“{w}” is new on this sheet","“{w}”在本页是新词","«{w}» جديدة في هذه الورقة","“{w}” baru di lembar ini","« {w} » est nouveau sur cette feuille"],
 kRepA:["«{w}» ya está en la hoja","“{w}” is already on this sheet","“{w}”已在本页出现","«{w}» موجودة في هذه الورقة","“{w}” sudah ada di lembar ini","« {w} » est déjà sur cette feuille"],
 kSil:["sílabas","syllables","个音节","مقاطع","suku kata","syllabes"],
 kMay:["Mayúsculas","Shift","大写","أحرف كبيرة","Huruf besar","Majuscules"],
 kBor:["Borrar","Delete","删除","حذف","Hapus","Effacer"],
 kInt:["Intro","Enter","回车","إدخال","Enter","Entrée"],
 kOct:["Octava","Octave","八度","أوكتاف","Oktaf","Octave"],
 kOcm:["Octava menos","Octave down","降八度","أوكتاف أدنى","Oktaf turun","Octave plus basse"],
 kOcM:["Octava más","Octave up","升八度","أوكتاف أعلى","Oktaf naik","Octave plus haute"],
 close:["Cerrar","Close","关闭","إغلاق","Tutup","Fermer"]};
function kt(k){var i=0;try{i=S.lang|0}catch(e){}return KT[k][i]||KT[k][0]}
function ta(){return document.getElementById("ta")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* Todos los campos donde se escribe en Lyricist usan este teclado:
   editor, título, buscadores (Explorar, invitar a colaborar, etc.),
   perfil, notas, comentarios, correo y código. Solo quedan fuera los
   controles que no son de texto (archivo, color, rango, fecha, hora,
   casilla) y los selectores, que abren su lista propia. */
var TEXT_TYPES={"":1,text:1,search:1,url:1,tel:1,email:1,password:1,number:1};
function isField(el){
  if(!el||!el.matches||el.disabled||el.readOnly)return false;
  if(el.id==="ta"||el.isContentEditable)return true;
  if(el.tagName==="TEXTAREA")return true;
  if(el.tagName==="INPUT")return !!TEXT_TYPES[(el.getAttribute("type")||"").toLowerCase()];
  return false;
}
function isEditor(el){return !!el&&el.id==="ta"}
function isMulti(el){return !!el&&(el.id==="ta"||el.tagName==="TEXTAREA"||el.isContentEditable)}
/* Sin mayúsculas automáticas donde estorban: correo, enlaces,
   usuario, código y buscadores con autocapitalize=none. */
function noCaps(el){
  if(!el)return false;
  if(el._lkbNoCaps!==undefined)return el._lkbNoCaps;
  var ac=(el.getAttribute("autocapitalize")||"").toLowerCase();
  var t=(el.getAttribute("type")||"").toLowerCase();
  return ac==="none"||ac==="off"||t==="email"||t==="url"||t==="password"||
    /username|email|one-time-code/.test(el.getAttribute("autocomplete")||"");
}
function numericField(el){
  if(!el)return false;
  if(el._lkbNum!==undefined)return el._lkbNum;
  var t=(el.getAttribute("type")||"").toLowerCase();
  var im=(el.getAttribute("inputmode")||"").toLowerCase();
  return t==="number"||im==="numeric"||im==="decimal";
}
function fieldText(el){return el.id==="ta"||el.isContentEditable?el.textContent:(el.value||"")}
/* Correo y número no soportan selección en el navegador: ahí se
   escribe al final y se borra el último, sin errores. */
function selRange(el){
  try{
    if(typeof el.selectionStart==="number")return[el.selectionStart,el.selectionEnd||el.selectionStart];
  }catch(e){}
  var n=(el.value||"").length;return[n,n];
}
function setSel(el,pos){try{el.selectionStart=el.selectionEnd=pos}catch(e){}}
function beforeTail(el,n){
  if(!el)return"";
  if(el.id!=="ta"&&!el.isContentEditable)return (el.value||"").slice(Math.max(0,selRange(el)[0]-n),selRange(el)[0]);
  var s=getSelection();
  if(s&&s.rangeCount&&el.contains(s.getRangeAt(0).startContainer)){
    var node=s.getRangeAt(0).startContainer,off=s.getRangeAt(0).startOffset,out="";
    if(node.nodeType===3)out=node.textContent.slice(0,off);
    else out=[].slice.call(node.childNodes,0,off).map(function(x){return x.textContent}).join("");
    var cur=node;
    while(out.length<n&&cur&&cur!==el){
      var prev=cur.previousSibling;
      while(prev&&out.length<n){out=prev.textContent+out;prev=prev.previousSibling}
      cur=cur.parentNode;
    }
    return out.slice(-n);
  }
  return el.textContent.slice(-n);
}
function beforeCursor(el){
  if(el.id==="ta"||el.isContentEditable){
    var s=getSelection();
    if(s&&s.rangeCount&&el.contains(s.getRangeAt(0).startContainer)){
      var r=document.createRange();r.selectNodeContents(el);
      r.setEnd(s.getRangeAt(0).startContainer,s.getRangeAt(0).startOffset);
      return r.toString();
    }
    return el.textContent;
  }
  return (el.value||"").slice(0,selRange(el)[0]);
}
/* el texto y sus marcas se desplazan juntos en .tw, no dentro de #ta */
function scr(x){var p=x&&x.id==="ta"&&x.parentElement;return p&&p.classList.contains("tw")?p:x}
function insert(txt){
  var el=target||ta();if(!el)return;
  if(numericField(el)&&el.id!=="ta")txt=txt.replace(/[^0-9.,-]/g,"");
  if(!txt)return;
  if(el.maxLength&&el.maxLength>0&&el.tagName!=="DIV"){
    var sr=selRange(el);var room=el.maxLength-((el.value||"").length-(sr[1]-sr[0]));
    if(room<=0)return;
    txt=txt.slice(0,room);
  }
  var st0=el.id==="ta"?scr(el).scrollTop:null;
  if(el.id==="ta"||el.isContentEditable){
    if(document.activeElement!==el)el.focus({preventScroll:true});
    var ok=false;
    try{ok=txt==="\n"?document.execCommand("insertLineBreak"):document.execCommand("insertText",false,txt)}catch(e){}
    if(!ok&&el.setRangeText){var a=el.selectionStart||0;el.setRangeText(txt,a,el.selectionEnd||a,"end");
      try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e2){}}
  }else{
    var sr2=selRange(el),a2=sr2[0],b2=sr2[1];
    el.value=(el.value||"").slice(0,a2)+txt+(el.value||"").slice(b2);
    setSel(el,a2+txt.length);
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e3){}
  }
  if(st0!==null&&txt==="\n")scr(el).scrollTop=st0;
  afterType(txt);
  if(st0!==null&&txt==="\n")scr(el).scrollTop=st0;
}
function lastLen(s){
  try{var g=Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(s.slice(-40)));return g.length?g[g.length-1].segment.length:1}
  catch(e){return /[\uDC00-\uDFFF]$/.test(s)&&s.length>1?2:1}
}
function del(){
  var el=target||ta();if(!el)return;
  lastSpace=0;
  if(el.id==="ta"||el.isContentEditable){
    if(document.activeElement!==el)el.focus({preventScroll:true});
    var ok=false;try{ok=document.execCommand("delete")}catch(e){}
    if(!ok&&el.setRangeText){var a=el.selectionStart||0,b=el.selectionEnd||a;
      if(a===b&&a>0)a--;el.setRangeText("",a,b,"end");
      try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e2){}}
  }else{
    var sr3=selRange(el),a2=sr3[0],b2=sr3[1];
    if(a2===b2&&a2>0)a2-=lastLen((el.value||"").slice(0,a2));
    el.value=(el.value||"").slice(0,a2)+(el.value||"").slice(b2);
    setSel(el,a2);
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e3){}
  }
  queueSug();queueLights();
}
/* Mayúsculas inteligentes y doble espacio = punto, como el de iPhone */
var lastSpace=0;
function smartCaps(){
  var el=target||ta();if(!el||mode!=="letras")return;
  if(noCaps(el)){if(may&&!mayLock){may=false;paintKeys()}return}
  var pre=beforeTail(el,24);
  var want=pre===""||/[.!?…]\s$/.test(pre)||/\n\s*$/.test(pre);
  if(want!==may&&!mayLock){may=want;paintKeys()}
}
function afterType(txt){
  var el0=target||ta();
  var elType=el0&&el0.getAttribute?(el0.getAttribute("type")||"").toLowerCase():"";
  if(txt===" "&&el0&&!noCaps(el0)&&!numericField(el0)&&elType!=="search"&&elType!=="tel"){
    var now=Date.now(),tail=beforeTail(el0,16);
    var m=tail.match(/([^\s.,;:!?…])([ \u00a0]{0,2})$/);
    /* Doble toque al espacio = punto, como el de iPhone. No basta
       buscar dos espacios en el texto: al final de la línea el
       editor puede quedarse con uno solo (o ninguno visible), y
       entonces el punto nunca llegaba. Se recuerda el primer
       toque tras una palabra y el segundo, seguido y en el mismo
       sitio, convierte. Una letra entre medias lo cancela: escribir
       rápido "voy a casa y a ti" no crea ningún punto. */
    if(m&&lastSpace&&lastSpace.el===el0&&now-lastSpace.t<800&&
       tail.replace(/[ \u00a0]+$/,"")===lastSpace.tail){
      var n=m[2].length;lastSpace=null;
      while(n--)del();
      insert(". ");return;
    }
    lastSpace=(m&&m[2].length<=1)?
      {t:now,el:el0,tail:tail.replace(/[ \u00a0]+$/,"")}:null;
  }else lastSpace=null;
  if(may&&!mayLock&&/[a-záéíóúñü]/i.test(txt)){may=false;paintKeys()}
  smartCaps();queueSug();queueLights();if(!keepCaret._r)keepCaret._r=requestAnimationFrame(function(){keepCaret._r=0;keepCaret()});
}
function keepCaret(){if(isEditor(target)&&window.caretKeep)caretKeep(null)}

/* Rimas sin desplazar: foto de scroll/cursor antes de tocar y
   restauración después, también tras los repintados diferidos. */
function snapText(){
  var x=ta();if(!x)return null;
  var a=null,b=null;
  try{var sel=getSelection();
    if(sel&&sel.rangeCount&&x.contains(sel.getRangeAt(0).startContainer)){
      var r=document.createRange();r.selectNodeContents(x);
      r.setEnd(sel.getRangeAt(0).startContainer,sel.getRangeAt(0).startOffset);a=r.toString().length;
      var r2=document.createRange();r2.selectNodeContents(x);
      r2.setEnd(sel.getRangeAt(0).endContainer,sel.getRangeAt(0).endOffset);b=r2.toString().length;
    }}catch(e){}
  return{st:scr(x).scrollTop,a:a,b:b,wy:window.scrollY};
}
function restoreText(sn,keepCursor){
  if(!sn)return;var x=ta();if(!x)return;
  if(scr(x).scrollTop!==sn.st)scr(x).scrollTop=sn.st;
  if(window.scrollY!==sn.wy)window.scrollTo(0,sn.wy);
  if(keepCursor&&sn.a!==null&&document.activeElement===x){
    try{var sel=getSelection(),cur=null;
      if(sel&&sel.rangeCount&&x.contains(sel.getRangeAt(0).startContainer)){
        var r=document.createRange();r.selectNodeContents(x);
        r.setEnd(sel.getRangeAt(0).startContainer,sel.getRangeAt(0).startOffset);cur=r.toString().length;}
      if(cur!==sn.a){
        var walker=document.createTreeWalker(x,NodeFilter.SHOW_TEXT),node,left=sn.a,leftB=sn.b===null?sn.a:sn.b,sn2=null,en=null;
        while(node=walker.nextNode()){
          if(sn2===null&&left<=node.length)sn2=[node,left];
          if(leftB<=node.length){en=[node,leftB];break}
          left-=node.length;leftB-=node.length;
        }
        var rg=document.createRange();
        if(sn2&&en){rg.setStart(sn2[0],sn2[1]);rg.setEnd(en[0],en[1])}
        else{rg.selectNodeContents(x);rg.collapse(false)}
        sel.removeAllRanges();sel.addRange(rg);
        if(scr(x).scrollTop!==sn.st)scr(x).scrollTop=sn.st;
      }}catch(e){}
  }
}
function holdText(sn,keepCursor){
  restoreText(sn,keepCursor);
  requestAnimationFrame(function(){restoreText(sn,keepCursor)});
  setTimeout(function(){restoreText(sn,keepCursor)},90);
  setTimeout(function(){restoreText(sn,keepCursor)},340);
}
var RHYME_BTN='#lkb [data-k="tool"][data-v="texto"],#lkb .fmtwrap button,#p-rhyme button,[data-a="pn"][data-v="rhyme"],#lkb [data-k="tool"][data-v="rhyme"],#lkb [data-k="sug"],#lkb [data-k="hidrimas"],#lkb [data-k="showrimas"],#lkb [data-k="rimamode"]';
var rhymeSnap=null,rhymeInsert=false;
document.addEventListener("pointerdown",function(e){
  var b=e.target.closest&&e.target.closest(RHYME_BTN);if(!b)return;
  /* Sin robar el foco al texto: ahí nacía el salto del cursor. */
  e.preventDefault();
  rhymeSnap=snapText();
  rhymeInsert=b.dataset.a==="rins"||b.dataset.k==="sug";
},true);
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(RHYME_BTN);if(!b)return;
  var sn=rhymeSnap||snapText(),ins=rhymeInsert||b.dataset.a==="rins"||b.dataset.k==="sug";
  rhymeSnap=null;
  /* Tras la acción de la app y sus repintados: mismo sitio siempre.
     Al insertar una rima el cursor avanza, el scroll no. */
  setTimeout(function(){holdText(sn,!ins)},0);
},true);

/* ---------- sugerencias de rima, quitables ---------- */
var rhymeKeyCache={};
function rhymeSugs(){
  try{
    if(typeof rhFind!=="function")return[];
    /* La rima sugerida viene de la última palabra escrita del
       documento, no de la selección ni de la línea del cursor. */
    var lines=(ta()?ta().textContent:"").split("\n"),sel="",selLine=-1;
    for(var li=lines.length-1;li>=0&&!sel;li--){
      if(typeof isTag==="function"&&isTag(lines[li]))continue;
      sel=(typeof lastW==="function")?lastW(lines[li]):"";
      if(sel.length<2)sel="";else selLine=li;
    }
    if(!sel)return[];
    var r={sel:sel};
    var lang=(typeof wlang==="function")?wlang():"es";
    /* Asonantes siempre disponibles para el interruptor, sin tocar el ajuste de la app. */
    var prevMode;try{prevMode=S.rmode;S.rmode="a"}catch(e2){}
    var f=rhFind(r.sel,lang);
    try{if(prevMode!==undefined)S.rmode=prevMode}catch(e2){}
    var sel=r.sel.toLowerCase();
    /* La última palabra se compara solo con las últimas palabras de
       los versos anteriores ya escritos, nunca con las rimas
       sugeridas ni con palabras sueltas de mitad de verso. Repetida
       si ella misma o una rima suya ya cerró un verso anterior. */
    var written=[];
    lines.forEach(function(ln){
      if(typeof isTag==="function"&&isTag(ln))return;
      ln.toLowerCase().split(/[^\p{L}]+/u).forEach(function(w){if(w)written.push(w)});
    });
    var counts={};written.forEach(function(w){counts[w]=(counts[w]||0)+1});
    var prior=[];
    for(var pi=0;pi<selLine;pi++){
      if(typeof isTag==="function"&&isTag(lines[pi]))continue;
      var pw=(typeof lastW==="function")?lastW(lines[pi]):"";
      if(pw.length>=2)prior.push(pw.toLowerCase());
    }
    var sk=null;
    try{if(typeof rkey==="function")sk=rkey(sel,lang)}catch(e3){}
    var priorMatches=0,repWord="";
    prior.forEach(function(w){
      var hit=w===sel;
      if(!hit&&sk&&typeof rkey==="function"){
        var k=rhymeKeyCache[w];
        if(k===undefined){try{k=rkey(w,lang)}catch(e4){k=null}rhymeKeyCache[w]=k}
        hit=!!k&&((sk.c&&k.c===sk.c)||(sk.a&&k.a===sk.a));
      }
      if(hit){priorMatches++;if(w===sel||repWord!==sel)repWord=w}
    });
    var repeated=priorMatches>0,repCount=priorMatches+1;
    var out=[],kind=rimaMode==="c"?"consonante":"asonante";
    if(f)(rimaMode==="c"?(f.c||[]):(f.a||[])).forEach(function(w){
      /* Solo rimas no usadas aún en esta hoja; mínimo 30 cuando haya. */
      if(out.length<40&&w.toLowerCase()!==sel&&!counts[w.toLowerCase()]&&!out.some(function(o){return o.w===w}))
        out.push({w:w,kind:kind});
    });
    out.word=r.sel;out.repeated=repeated;out.repCount=repCount;out.repWord=repWord;
    return out;
  }catch(e){return[]}
}
window.kbRimas=function(){try{paintSug()}catch(e){}};
function paintSug(){
  if(!dock||dock.hidden)return;
  var sn=snapText();
  var box=dock.querySelector(".sugwrap");if(!box)return;
  var inEditor=target&&target.id==="ta";
  box.style.display=inEditor?"":"none";
  if(mode!=="letras"||!inEditor){box.innerHTML="";fitDock();restoreText(sn,false);return}
  if(!showRimas){box.innerHTML='<button class="asa" data-k="showrimas">'+kt("kRim")+'</button>';fitDock();restoreText(sn,false);return}
  var s=rhymeSugs();
  /* La rima, protagonista y entera: sin repetir consonante/asonante
     en cada píldora (eso ya lo dice el interruptor); las sílabas, si
     caben, solo como superíndice diminuto. */
  var cells=s.map(function(o,i){
    var syl="";try{if(typeof sylLine==="function")syl=sylLine(o.w,"es")}catch(e){}
    return '<button data-k="sug" data-v="'+esc(o.w)+'" class="rpill'+(i===0?" hot":"")+'" aria-label="'+esc(o.w)+(syl?", "+syl+" "+kt("kSil"):"")+'"><b>'+esc(o.w)+(syl?'<sup>'+esc(syl)+'</sup>':"")+'</b></button>';
  }).join("");
  var gw=s.word||"",gr=(s.repeated&&s.repWord&&s.repWord!==gw.toLowerCase())?s.repWord:"";
  var gstate=s.repeated?(gr?kt("kRpq").replace("{q}",()=>gr):kt("kRep")):kt("kNue");
  var gtitle=gw?kt(s.repeated?"kRepA":"kNueA").replace("{w}",()=>gw)+(s.repeated?(gr?" ("+gr+")":"")+" ×"+s.repCount:""):"";
  var guide='<span class="rguide '+(s.repeated?"red":"green")+'" title="'+esc(gtitle)+'" aria-label="'+esc(gtitle)+'"><i></i><span class="rword"><b>'+esc(gw)+'</b><small>'+esc(gstate)+'</small></span>'+(s.repeated&&s.repCount>1?'<sup>×'+s.repCount+'</sup>':"")+'</span>'+
    '<button data-k="rimamode" class="rmodekb" role="switch" aria-checked="'+(rimaMode==="a")+'" aria-label="'+kt("kMod")+'"><span class="rico" aria-hidden="true">⇄</span><span class="rseg"><span class="'+(rimaMode==="c"?"on":"")+'">'+kt("kCon")+'</span><span class="'+(rimaMode==="a"?"on":"")+'">'+kt("kAso")+'</span></span></button>';
  /* Un solo cierre de rimas: el ⌄ fijo a la derecha de la tira. Sin
     sugerencias, el guión es solo un hueco, nunca otro botón. */
  box.innerHTML='<div class="sugrow"><div class="sug">'+guide+(cells||'<span class="rempty" aria-hidden="true">—</span>')+
    '</div><button data-k="hidrimas" class="rhide" aria-label="'+kt("kMin")+'"><b>⌄</b></button></div>';
  fitDock();restoreText(sn,false);
}
var sugT=0;
function queueSug(){clearTimeout(sugT);sugT=setTimeout(paintSug,420)}

/* ---------- pulsación inteligente, invisible ----------
   Como el teclado del iPhone: las teclas que se ven no cambian,
   pero el campo invisible que recoge la pulsación se adapta tras
   cada letra. Con el prefijo escrito y la palabra anterior se
   estima qué letra es probable (diccionario de la casa ordenado
   por uso, más las palabras propias del texto) y, solo si el dedo
   cae en el borde entre dos teclas, la frontera se desplaza hacia
   la menos probable. En el centro de una tecla nunca se corrige:
   ahí el dedo manda. Sin predicción visible ni palabras nuevas. */
var probCache={},dictNorm={};
function normW(w){return w.toLowerCase().replace(/[áàäâ]/g,"a").replace(/[éèëê]/g,"e").replace(/[íìïî]/g,"i").replace(/[óòöô]/g,"o").replace(/[úùüû]/g,"u").replace(/ç/g,"c")}
function nextProbs(){
  var el=target||ta();if(!el)return null;
  var pre=beforeTail(el,160);
  var toks=normW(pre).match(/[a-zñ']+/g)||[];
  var endsWord=/[a-zñ']$/i.test(pre);
  var prefix=endsWord?(toks[toks.length-1]||""):"";
  var prev=endsWord?(toks[toks.length-2]||""):(toks[toks.length-1]||"");
  var key=lang+"|"+prev+"|"+prefix;
  if(probCache[key])return probCache[key];
  var probs={},total=0;
  function add(ch,w){if(ch&&/[a-zñ']/.test(ch)){probs[ch]=(probs[ch]||0)+w;total+=w}}
  var dict=dictNorm[lang];
  if(!dict){
    dict=[];
    try{if(typeof RWL!=="undefined"&&RWL[lang])dict=RWL[lang].map(normW)}catch(e){}
    dictNorm[lang]=dict;
  }
  for(var i=0;i<dict.length;i++){
    var w=dict[i],wt=1/Math.pow(i+24,.72);
    if(prefix){
      if(w.length>prefix.length&&w.indexOf(prefix)===0)add(w[prefix.length],wt);
    }else add(w[0],wt*.35);
  }
  /* Vocabulario propio: lo que ya escribió en este texto pesa más,
     y la palabra que suele seguir a la anterior, todavía más. */
  var own=normW(fieldText(el).slice(-6000)).match(/[a-zñ']+/g)||[];
  for(var j=0;j<own.length;j++){
    var ow=own[j];
    if(prefix){
      if(ow.length>prefix.length&&ow.indexOf(prefix)===0)add(ow[prefix.length],.9);
    }else{
      add(ow[0],.12);
      if(prev&&j>0&&own[j-1]===prev)add(ow[0],2.4);
    }
  }
  if(!total){
    /* Palabra inventada: manda la alternancia vocal/consonante. */
    var last=prefix.slice(-1),vowel="aeiou".indexOf(last)>=0;
    "abcdefghijklmnopqrstuvwxyzñ".split("").forEach(function(c){
      add(c,("aeiou".indexOf(c)>=0)!==vowel?1:.18);
    });
    if(last==="q"){add("u",9)} if(last==="g"){add("u",2)}
  }
  Object.keys(probs).forEach(function(c){probs[c]/=total});
  if(Object.keys(probCache).length>240)probCache={};
  probCache[key]=probs;
  return probs;
}
/* Tecla que corresponde al dedo. El punto que da el iPhone queda algo por encima
   de donde se cree tocar: sin corregirlo, el borde superior de una tecla y el
   hueco entre filas los ganaba la fila de arriba. La frontera sube un poco y
   los huecos dejan de ser zona muerta. Se mide en el momento, sin fotos viejas. */
function keyAt(e){
  var t=e.target;if(!t.closest||t.closest(".accpop,.fmtwrap,.sugwrap"))return t.closest?t.closest("[data-k]"):null;
  var b0=t.closest("[data-k]"),box=dock.querySelector(".keys");if(!box)return b0;
  var rows=[].slice.call(box.querySelectorAll(".krow")).filter(function(r){return r.offsetHeight});
  if(!rows.length)return b0;
  var tools=t.closest(".tools");
  if(!tools&&!t.closest(".keys")&&t!==dock)return b0;
  var h=rows[0].getBoundingClientRect().height,y=e.clientY+Math.min(9,h*.18),best=null,bd=1e9;
  (tools||t===dock?[dock.querySelector(".tools")].concat(rows):rows).forEach(function(r){
    if(!r||!r.offsetHeight)return;var q=r.getBoundingClientRect(),d=y<q.top?q.top-y:y>q.bottom?y-q.bottom:0;
    if(d<bd){bd=d;best=r}});
  if(!best||bd>14)return b0;
  if(best.classList.contains("tools")&&b0)return b0;
  var key=null,kd=1e9;
  [].forEach.call(best.querySelectorAll("[data-k]"),function(c){
    var q=c.getBoundingClientRect();if(!q.width)return;
    var d=e.clientX<q.left?q.left-e.clientX:e.clientX>q.right?e.clientX-q.right:0;if(d<kd){kd=d;key=c}});
  return key||b0;
}
function resolveKey(e,b){
  if(!kbSet.smart||mode!=="letras"||!b||b.dataset.k!=="ch")return b;
  var el=target||ta();
  if(!el||noCaps(el)||numericField(el))return b;
  var r=b.getBoundingClientRect();
  /* La fila tocada manda siempre: el campo invisible solo desplaza
     la frontera lateral entre vecinas de la misma fila, nunca salta
     a la fila de arriba ni a la de abajo. Y solo cerca del borde
     izquierdo o derecho; en el resto de la tecla, el dedo manda.
     Sin posiciones guardadas: se miden en el momento, porque el
     dock se mueve al abrir rimas o ajustes y una foto vieja de las
     teclas elegía la fila equivocada. */
  var dx=e.clientX-(r.left+r.width/2);
  if(Math.abs(dx)<r.width*.32)return b;
  var row=b.closest(".krow");if(!row)return b;
  var probs=nextProbs();if(!probs)return b;
  var p0=probs[normW(b.dataset.v)]||0,best=b,bestScore=1e9;
  [].forEach.call(row.querySelectorAll('[data-k="ch"]'),function(k){
    var kr=k.getBoundingClientRect();
    if(Math.abs(kr.top-r.top)>2)return; /* misma fila, sin excepción */
    var cx=kr.left+kr.width/2;
    var dist=Math.abs(e.clientX-cx);
    if(dist>kr.width*1.15)return;
    var p=probs[normW(k.dataset.v)]||0;
    var odds=Math.max(-2.2,Math.min(2.2,Math.log((p+.004)/(p0+.004))));
    var score=dist-kr.width*.17*odds;
    if(score<bestScore){bestScore=score;best=k}
  });
  return best;
}
/* Lupa elegante sobre la tecla pulsada: flota, no desplaza nada.
   Vive fuera del dock, fija en pantalla: dentro, cualquier
   repintado del teclado (paint al recuperar el foco al insertar,
   abrir ajustes, cambiar de capa) la desprendía en ese mismo
   toque y la lupa no se veía; al siguiente toque volvía. De ahí
   el «cada dos toques». Fuera del dock ningún repintado la toca,
   y tampoco la recorta el desplazamiento interno del teclado. */
var loupeEl=null,loupeAt=0,loupeHideT=0,loupeGen=0;
function showLoupe(b){
  clearTimeout(loupeHideT);loupeGen++;
  if(!kbSet.lupa||!b||!dock){hideLoupe();return}
  var label=b.dataset.k==="space"?"␣":b.dataset.k==="del"?"⌫":b.dataset.k==="may"?(mayLock?"⇪":"⇧"):
    b.dataset.k==="ch"?(may||mayLock?b.dataset.v.toUpperCase():b.dataset.v):
    b.dataset.k==="note"?b.dataset.v+alt+oct:
    b.dataset.k==="dur"?b.dataset.v:
    b.dataset.k==="alt"?b.dataset.v:
    b.dataset.k==="oct"?(b.dataset.v==="-1"?"−":"+"):
    b.dataset.k==="octshow"?String(oct):
    b.dataset.k==="bar"?"|":(b.textContent||"").trim();
  if(!label)return;
  if(!loupeEl){loupeEl=document.createElement("div");loupeEl.className="kbloupe";
    loupeEl.setAttribute("aria-hidden","true")}
  if(loupeEl.parentNode!==document.body)document.body.appendChild(loupeEl);
  loupeEl.textContent=label;
  /* Sobre la tecla tocada, medido en el momento en coordenadas de
     pantalla: ni una fila más arriba, sin contar desplazamientos. */
  var br=b.getBoundingClientRect();
  var w=loupeEl.offsetWidth,h=loupeEl.offsetHeight;
  loupeEl.style.left=Math.max(6,Math.min(br.left+br.width/2-w/2,window.innerWidth-w-6))+"px";
  loupeEl.style.top=Math.max(6,br.top-h-8)+"px";
  /* Visible al instante, sin fundido de entrada: la clase .on no
     transiciona la opacidad, así un toque rápido la ve entera. */
  loupeEl.classList.add("on");loupeAt=Date.now();
}
function hideLoupe(){
  if(!loupeEl)return;
  /* Cada toque se ve: si el dedo soltó enseguida, la lupa aguanta
     un mínimo antes de irse. El temporizador lleva la generación
     de su toque: uno viejo nunca apaga la lupa de un toque nuevo. */
  var gen=loupeGen,left=260-(Date.now()-loupeAt);
  clearTimeout(loupeHideT);
  if(left>0&&loupeEl.classList.contains("on")){
    loupeHideT=setTimeout(function(){
      if(loupeEl&&gen===loupeGen)loupeEl.classList.remove("on");
    },left);
  }else loupeEl.classList.remove("on");
}

/* ---------- capas del teclado ---------- */
var LAYOUTS={
 es:[["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l","ñ"],["MAY","z","x","c","v","b","n","m","⌫"]],
 en:[["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l","'"],["MAY","z","x","c","v","b","n","m","⌫"]],
 fr:[["a","z","e","r","t","y","u","i","o","p"],["q","s","d","f","g","h","j","k","l","m"],["MAY","w","x","c","v","b","n","'","⌫"]]};
var EMOJI=["😀","😂","🥰","😍","😎","🤔","😢","😭","😡","🥳","❤️","🔥","✨","⭐","🎵","🎶","🎤","🎸","🎹","🥁","👍","👏","🙏","💪","👀","💯","🌙","☀️","🌊","🦁","👑","💎"];
var ROWS={
 letras:null,
 nums:[["1","2","3","4","5","6","7","8","9","0"],
       ["-","/",":",";","(",")","€","&","@","\""],
       ["#+=",".",",","?","!","'","⌫"],
       ["ABC",",","ESPACIO",".","verso"]],
 syms:[["[","]","{","}","#","%","^","*","+","="],
       ["_","\\","|","~","<",">","$","£","¥","•"],
       ["123",".",",","?","!","'","⌫"],
       ["ABC",",","ESPACIO",".","verso"]]};
var ACC={a:"áàäâãª",e:"éèêëē€",i:"íìïîī",o:"óòöôõº",u:"úüùûū",n:"ñń",c:"çćč",s:"ßśš",y:"ýÿ",z:"žźż",l:"ł",g:"ğ",r:"ř",t:"ť",d:"ď"};
var ACCFR={a:"àâæáä",e:"éèêëē€",i:"îïíì",o:"ôœóòö",u:"ùûüú",c:"çćč",y:"ÿý"};
/* número o signo de cada tecla de letras, por su sitio, como en los teclados del móvil */
var POSV=[["1","2","3","4","5","6","7","8","9","0"],["@","#","$","_","&","-","+","(",")","/"],["*",'"',"'",":",";","!¡","?¿"]];
var SYMV={"0":"°º⁰","1":"½⅓¼¹ª","2":"²⅔","3":"³¾","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹",
 "-":"–—•·","/":"\\÷|",":":";…",";":":…","(":"[{<«",")":"]}>»","€":"$£¥¢","&":"§+","@":"©®™",'"':"“”«»„",
 ",":";·","?":"¿‽","!":"¡","'":"’‘`´","[":"({","]":")}","{":"[(","}":"])","#":"♯♭♮№","%":"‰","^":"↑↓←→","*":"×★†","+":"±","=":"≠≈∞",
 "_":"—–","\\":"/","|":"¦","~":"≈","<":"«≤‹",">":"»≥›","$":"€£¥¢","£":"€$¥","¥":"€$£","•":"·°★"};
var TONES=["\uD83C\uDFFB","\uD83C\uDFFC","\uD83C\uDFFD","\uD83C\uDFFE","\uD83C\uDFFF"];
function accOf(b){
  var v=b.dataset.v,out=[],el=target||ta(),t=el&&el.getAttribute?(el.getAttribute("type")||"").toLowerCase():"";
  if(mode==="emoji"&&/^(👍|👏|🙏|💪)$/.test(v))return TONES.map(function(x){return v+x});
  if(b.classList.contains("acc")&&v==="@")return[".","_","-",".com",".es"];
  if(v===".")out=Array.from(mode==="letras"||mode==="emoji"?",?!¿¡:…":"…·•");
  else if(mode==="letras"){
    out=Array.from((lang==="fr"&&ACCFR[v])||ACC[v]||"");
    if(v==="'")out=["’","‘"];
    LAYOUTS[lang].forEach(function(r,i){var p=r.indexOf(v)-(i===2?1:0);if(r.indexOf(v)>=0&&POSV[i][p])out=out.concat(Array.from(POSV[i][p]))});
  }else out=Array.from(SYMV[v]||"");
  if(el&&el.id!=="ta"&&numericField(el))out=out.filter(function(c){return /[0-9.,-]/.test(c)});
  return out.filter(function(c,i){return out.indexOf(c)===i&&c!==v});
}
function upAcc(c){return c==="ß"?"ẞ":c.length===1&&c.toUpperCase().length===1?c.toUpperCase():c}
var NOTES=[["Do","C"],["Re","D"],["Mi","E"],["Fa","F"],["Sol","G"],["La","A"],["Si","B"]];
var DUR_ICO={
  redonda:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="14" rx="7" ry="4.6" transform="rotate(-18 12 14)" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  blanca:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  negra:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="currentColor"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  corchea:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8" cy="17" rx="6" ry="4" transform="rotate(-18 8 17)" fill="currentColor"/><path d="M13.6 15.4V4c3.4.6 5.4 2.4 5.6 5.6-1.6-1.8-3.4-2.7-5.6-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  silencio:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4c-4 2.6-6.4 5.4-6.4 8.2 0 2 1.5 3.2 3.4 3.2 2.4 0 4-1.8 4-4 0-1.6-.9-2.8-2.2-3.4L17 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
function keysHtml(){
  if(mode==="solfeo"){
    return '<div class="krow">'+["redonda","blanca","negra","corchea","silencio"].map(function(v){
             return '<button data-k="dur" data-v="'+v+'" class="dur'+(dur===v?" on":"")+'">'+DUR_ICO[v]+'<small>'+v+'</small></button>'}).join("")+'</div>'+
           '<div class="krow">'+NOTES.map(function(n){return '<button data-k="note" data-v="'+n[0]+'" class="note"><b>'+n[0]+'</b><small>'+n[1]+'</small></button>'}).join("")+'</div>'+
           '<div class="krow solrow"><button data-k="alt" data-v="♯" class="'+(alt==="♯"?"on":"")+'">♯</button>'+
           '<button data-k="alt" data-v="♭" class="'+(alt==="♭"?"on":"")+'">♭</button>'+
           '<button data-k="alt" data-v="♮" class="'+(alt==="♮"?"on":"")+'">♮</button>'+
           '<button data-k="oct" data-v="-1" aria-label="'+kt("kOcm")+'">−</button><button data-k="octshow" class="on" aria-label="'+kt("kOct")+'">'+oct+'</button><button data-k="oct" data-v="1" aria-label="'+kt("kOcM")+'">+</button>'+
           '<button data-k="bar" class="bar">'+kt("kCom")+'</button><button data-k="del" aria-label="'+kt("kBor")+'">⌫</button><button data-k="verso" class="verso">'+kt("kVer")+'</button></div>';
  }
  var rows=mode==="letras"?LAYOUTS[lang].concat([["123","☺","ESPACIO",".","verso"]]):mode==="emoji"?[EMOJI.slice(0,8),EMOJI.slice(8,16),EMOJI.slice(16,24),EMOJI.slice(24,32).concat(["⌫"]),["ABC",",","ESPACIO",".","verso"]]:ROWS[mode];
  return rows.map(function(row){
    return '<div class="krow">'+row.map(function(k){
      if(k==="MAY")return '<button data-k="may" class="wide'+(may||mayLock?" on":"")+'" aria-label="'+kt("kMay")+'">'+(mayLock?"⇪":"⇧")+'</button>';
      if(k==="⌫")return '<button data-k="del" class="wide" aria-label="'+kt("kBor")+'">⌫</button>';
      if(k==="☺")return '<button data-k="layer" data-v="emoji" class="wide" aria-label="Emoji">☺</button>';
      if(k==="123"||k==="ABC"||k==="#+=")return '<button data-k="layer" data-v="'+k+'" class="wide">'+k+'</button>';
      if(k==="ESPACIO")return '<button data-k="space" class="space"><span class="wm2">Lyricist</span></button>';
      if(k==="verso")return isMulti(target)?'<button data-k="verso" class="verso">'+kt("kVer")+'</button>'
                                            :'<button data-k="enter" class="verso" aria-label="'+kt("kInt")+'">↵</button>';
      if(k==="."&&target&&/^(email|url)$/.test((target.getAttribute("type")||"").toLowerCase()))
        return '<button data-k="ch" data-v="@" class="acc">@</button>';
      var ch=may||mayLock?k.toUpperCase():k;
      return '<button data-k="ch" data-v="'+esc(k)+'"'+(k==="ñ"?' class="acc"':"")+'>'+esc(ch)+'</button>';
    }).join("")+'</div>';
  }).join("");
}
var KBICO='<svg class="i kbico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
function toolsHtml(){
  /* En el editor, sus herramientas. En cualquier otro campo, solo
     idioma y ocultar: nada que apunte a paneles que no están. */
  var t=isEditor(target)?[["tags",kt("kEst")],["voz",kt("kVoz")],["solfeo",kt("kSol")],["lang",lang.toUpperCase()],["kbset",KBICO],["hide","⌄ "+kt("kOcu")]]
                        :[["lang",lang.toUpperCase()],["kbset",KBICO],["hide","⌄ "+kt("kOcu")]];
  return '<div class="tools">'+t.map(function(x){
    var hot=(x[0]==="solfeo"&&mode==="solfeo")||(x[0]==="texto"&&showFmt)||(x[0]==="kbset"&&kbSet.open);
    return '<button data-k="tool" data-v="'+x[0]+'" class="'+(hot?"on":"")+(x[0]==="hide"?" hidekb":"")+'"'+(x[0]==="hide"?' aria-label="'+kt("kOcuA")+'"':x[0]==="kbset"?' aria-label="'+kt("kSet")+'" aria-expanded="'+kbSet.open+'"':"")+(x[0]==="texto"?' aria-pressed="'+showFmt+'"':"")+'>'+x[1]+'</button>';
  }).join("")+'</div>';
}
/* Texto vive en el teclado: el botón Texto despliega su sección como
   tira deslizable dentro del dock. Se mueve el nodo real del panel,
   así fuente, tamaño, negrita, color y resaltado siguen siendo los
   de la app, sin perder ninguna función ni desplazar el texto. */
function paintFmt(){
  /* Texto vuelve arriba, donde estaba: su botón y su panel viven en
     la barra superior del editor, no en el teclado. */
  showFmt=false;
  if(dock){var wrap=dock.querySelector(".fmtwrap");if(wrap)wrap.hidden=true}
  fitDock();
}
var PHICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6.4" y="2.8" width="11.2" height="18.4" rx="2.8"/><path d="M9.4 14h.01M12 14h.01M14.6 14h.01M10 17.4h4"/></svg>';
/* cambia de teclado sin recargar: los campos recuperan lo que traían y el foco se suelta para que abra el bueno */
function setSys(v){
  v=!!v;if(kbSet.sys===v)return;
  kbSet.sys=v;kbSet.open=false;kbScroll0=null;kbScrollEl=null;saveKbSet();
  document.documentElement.classList.toggle("kbsys",v);
  var a=document.activeElement;if(isField(a))a.blur();
  if(v&&dock&&!dock.hidden)hideDockSuave();
  document.querySelectorAll("input,textarea,[contenteditable]").forEach(function(el){if(el._lkb)dress(el)});
}
document.documentElement.classList.toggle("kbsys",kbSet.sys);
function setPanel(){
  function kb(c){var h="";[10,9,7].forEach(function(n,i){h+="<span>"+Array(n+1).join("<i></i>")+"</span>"});return '<span class="kbpv '+c+'" aria-hidden="true">'+h+'<span><i class="sp"></i></span></span>'}
  function op(v,l,d,c){var on=kbSet.sys===(v==="1");return '<button class="kbop'+(on?" on":"")+'" role="radio" aria-checked="'+on+'" data-a="kbsel" data-v="'+v+'">'+kb(c)+'<b>'+kt(l)+'</b><small>'+kt(d)+'</small></button>'}
  function row(k,l,d,on){return '<div class="kbln"><span><b>'+kt(l)+'</b><small>'+kt(d)+'</small></span><button class="exsw'+(on?" on":"")+'" role="switch" aria-checked="'+on+'" aria-label="'+kt(l)+'" data-a="kbopt" data-v="'+k+'"><i></i></button></div>'}
  var h='<div class="card"><b id="kbwh">'+kt("which")+'</b><div class="kbops" role="radiogroup" aria-labelledby="kbwh">'+op("0","ours","oursD","ly")+op("1","phone","phoneD","ph")+'</div>'+(kbSet.sys?'<p class="mut kbnt">'+kt("phoneN")+'</p>':"")+'</div>';
  if(kbSet.sys)return h;
  return h+'<div class="card"><b>'+kt("write")+'</b>'+row("lupa","lupa","lupaD",kbSet.lupa)+row("smart","smart","smartD",kbSet.smart)+row("rimas","rimas","rimasD",showRimas)+'<p class="mut kbnt">'+kt("hold")+'</p></div>'+
    '<div class="card"><b>'+kt("order")+'</b><small class="mut kbod">'+kt("orderD")+'</small><div class="row">'+[["es","Español"],["en","English"],["fr","Français"]].map(function(x){return '<button class="pill'+(lang===x[0]?" on":"")+'" data-a="kbord" data-v="'+x[0]+'" aria-pressed="'+(lang===x[0])+'">'+x[1]+'</button>'}).join("")+'</div></div>';
}
function setOpt(k){
  if(k==="rimas"){showRimas=!showRimas;try{localStorage.setItem(LSR,showRimas?"1":"0")}catch(e){}return showRimas}
  kbSet[k]=!kbSet[k];saveKbSet();return kbSet[k];
}
function setLang(v){lang=v;saveKbSet();if(mode==="solfeo")mode="letras";probCache={}}
window.lyricKb={panel:setPanel,name:function(){return kt(kbSet.sys?"phone":"ours")},sys:function(){return kbSet.sys},set:setSys,hide:function(){if(dock&&!dock.hidden)hideDockSuave()}};
try{
  Object.assign(A,{kbsel:function(id,v){setSys(v==="1");render()},
    kbopt:function(id,v,b){var on=setOpt(v);if(b){b.classList.toggle("on",on);b.setAttribute("aria-checked",on)}},
    kbord:function(id,v){setLang(v);render()}});
  if(V.name==="settings")render();
}catch(e){}
function kbSetHtml(){
  if(!kbSet.open)return '<div class="kbset" hidden></div>';
  var ico={
    lupa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5.2" y="3.4" width="13.6" height="13.6" rx="4.6"/><path d="M9.4 20.2h5.2M12 17v3.2"/></svg>',
    smart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.5 15.5c3.2-6.8 12.8-6.8 15 0"/><circle cx="12" cy="16.8" r="1.7"/><path d="M12 5.2v2.1M5.8 8l1.5 1.5M18.2 8l-1.5 1.5"/></svg>',
    rimas:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4.5"/><circle cx="16" cy="12" r="4.5"/></svg>',
    lang:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M3.8 12h16.4M12 3.8c2.4 2.3 3.6 5 3.6 8.2s-1.2 5.9-3.6 8.2c-2.4-2.3-3.6-5-3.6-8.2s1.2-5.9 3.6-8.2z"/></svg>'};
  function sw(k,label,desc,on){
    return '<button class="kbrow'+(on?" on":"")+'" data-k="kbsw" data-v="'+k+'" role="switch" aria-checked="'+on+'" aria-label="'+label+'">'+
      '<span class="kbtile" aria-hidden="true">'+ico[k]+'<i class="kbled"></i></span>'+
      '<span class="kbtx"><b>'+label+'</b><small>'+desc+'</small></span>'+
      '<i class="kbsw'+(on?" on":"")+'" aria-hidden="true"><i></i></i></button>';
  }
  var langs=[["es","ES"],["en","EN"],["fr","FR"]].map(function(x){
    return '<button data-k="kblang" data-v="'+x[0]+'" class="'+(lang===x[0]?"on":"")+'" aria-pressed="'+(lang===x[0])+'">'+x[1]+'<i class="kbled"></i></button>';
  }).join("");
  return '<section class="kbset" role="group" aria-label="'+kt("title")+'">'+
    '<header class="kbhead"><span class="kbtile main" aria-hidden="true">'+KBICO+'</span>'+
    '<span class="kbtx"><b>'+kt("title")+'</b><small>'+kt("sub")+'</small></span>'+
    '<button class="kbclose" data-k="kbclose" aria-label="'+kt("close")+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>'+
    '<div class="kbgroup"><span class="kblab">'+kt("write")+'</span>'+
    sw("lupa",kt("lupa"),kt("lupaD"),kbSet.lupa)+
    sw("smart",kt("smart"),kt("smartD"),kbSet.smart)+'</div>'+
    '<div class="kbgroup"><span class="kblab">'+kt("verse")+'</span>'+
    sw("rimas",kt("rimas"),kt("rimasD"),showRimas)+'</div>'+
    '<div class="kbgroup"><span class="kblab">'+kt("which")+'</span>'+
    '<button class="kbrow" data-k="kbphone"><span class="kbtile" aria-hidden="true">'+PHICO+'</span><span class="kbtx"><b>'+kt("toPhone")+'</b><small>'+kt("toPhoneD")+'</small></span></button></div>'+
    '<div class="kbgroup"><span class="kblab">'+kt("lang")+'</span>'+
    '<div class="kbrow langrow"><span class="kbtile" aria-hidden="true">'+ico.lang+'</span>'+
    '<span class="kbtx"><b>'+kt("order")+'</b><small>'+kt("orderD")+'</small></span>'+
    '<span class="kbseg" role="group" aria-label="'+kt("order")+'">'+langs+'</span></div></div></section>';
}
function fitDock(){if(!dock)return;var k=dock.querySelector(".keys");if(k)dock.style.setProperty("--kr",k.children.length);if(!dock.hidden)document.documentElement.style.setProperty("--lkbh",dock.offsetHeight+"px");if(window.shKb)shKb()}
/* cambia la letra sin arrancar de la tecla el interruptor que la hace vibrar */
function letra(b,x){var n=b.firstChild;if(n&&n.nodeType===3)n.nodeValue=x;else b.insertBefore(document.createTextNode(x),n)}
function vibraTeclas(){if(window.tacto&&dock)tacto.teclas(dock.querySelector(".keys"))}
function paintKeys(){
  if(!dock)return;
  /* Mayúsculas sin repintar el teclado: solo cambian las letras.
     Repintar todo en cada tecla era latencia visible. */
  if(mode==="letras"){
    var done=false;
    dock.querySelectorAll('.keys [data-k="ch"]').forEach(function(b){
      var v=b.dataset.v;if(v&&v.length===1&&/[a-zñç]/i.test(v)){letra(b,may||mayLock?v.toUpperCase():v);done=true}
    });
    var mb=dock.querySelector('.keys [data-k="may"]');
    if(mb){letra(mb,mayLock?"⇪":"⇧");mb.classList.toggle("on",may||mayLock)}
    if(done)return;
  }
  if(mode==="solfeo"&&dock.querySelector('.keys [data-k="note"]')){
    /* Solfeo sin repintar: solo luces y octava en su sitio.
       Repintar las teclas en cada toque desprendía la tecla bajo
       el dedo y el siguiente toque se perdía o caía en otra fila. */
    dock.querySelectorAll('.keys [data-k="dur"]').forEach(function(b){b.classList.toggle("on",dur===b.dataset.v)});
    dock.querySelectorAll('.keys [data-k="alt"]').forEach(function(b){b.classList.toggle("on",alt===b.dataset.v)});
    var ob=dock.querySelector('.keys [data-k="octshow"]');if(ob)letra(ob,String(oct));
    return;
  }
  var box=dock.querySelector(".keys");if(box)box.innerHTML=keysHtml();vibraTeclas();
  var tools=dock.querySelector(".tools");
  if(tools)tools.outerHTML=toolsHtml();
}
function paint(){
  if(!dock)return;
  dock.classList.toggle("ajs",kbSet.open);
  dock.innerHTML='<div class="sugwrap"></div>'+toolsHtml()+kbSetHtml()+'<div class="fmtwrap" hidden></div><div class="keys">'+keysHtml()+'</div>';
  paintSug();paintFmt();fitDock();vibraTeclas();
}
var kbOpenT=0,kbScroll0=null,kbScrollEl=null;
function kbHoldScroll(el,st){
  if(!el||st===null||st===undefined)return;
  if(el.scrollTop!==st)el.scrollTop=st;
  requestAnimationFrame(function(){if(document.contains(el)&&el.scrollTop!==st)el.scrollTop=st});
}
function showDock(v){
  if(kbSet.sys)v=false;
  if(!dock){if(!v)return;build()}
  var wasHidden=dock.hidden,x=ta(),sc=x?scr(x):null;
  if(v){
    /* Foto del scroll antes de mostrar: invocar el teclado no mueve
       el texto ni un píxel; solo escribir lleva el cursor a la vista. */
    if(wasHidden&&kbScroll0===null&&sc){kbScrollEl=sc;kbScroll0=sc.scrollTop}
    dock.hidden=false;
    document.body.classList.toggle("lkb-on",isEditor(target));
    document.body.classList.toggle("lkb-field",!isEditor(target));
    paint();fitDock();
    if(wasHidden){
      kbHoldScroll(kbScrollEl,kbScroll0);kbScroll0=null;kbScrollEl=null;
      if(isEditor(target)&&sc){
        /* tumbado: si no quedan tres líneas, se recogen herramientas y beats */
        if(window.kbTop&&kbTop()-sc.getBoundingClientRect().top<96)document.body.classList.add("kbslim");
        setTimeout(function(){if(window.caretKeep)caretKeep(null,true)},320);
      }
      clearTimeout(kbOpenT);
      if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){
        dock.style.transform="";dock.style.transition="";
      }else{
        /* Entra deslizando desde abajo, sin tocar la geometría de la
           hoja: nada se recoloca, solo el teclado se posa encima. */
        dock.style.transition="none";
        dock.style.transform="translateY(105%)";
        void dock.offsetHeight;
        dock.style.transition="transform .28s cubic-bezier(.22,1,.36,1)";
        dock.style.transform="translateY(0)";
        kbOpenT=setTimeout(function(){dock.style.transform="";dock.style.transition=""},300);
      }
    }
  }else{
    var st=sc?sc.scrollTop:null;
    clearTimeout(kbOpenT);
    dock.hidden=true;
    document.body.classList.remove("lkb-on","lkb-field","kbslim");
    document.documentElement.style.removeProperty("--lkbh");
    if(window.shKb)shKb();
    dock.style.transform="";dock.style.transition="";
    /* Cerrar tampoco recoloca: si el desenfoque movió el scroll,
       vuelve exactamente al punto en el que estaba al cerrar. */
    kbHoldScroll(sc,st);
  }
}
function hideDockSuave(){
  if(!dock||dock.hidden){showDock(false);return}
  clearTimeout(kbOpenT);
  dock.style.transition="transform .24s cubic-bezier(.22,1,.36,1)";
  dock.style.transform="translateY(110%)";
  setTimeout(function(){showDock(false);
    if(document.activeElement)document.activeElement.blur()},240);
}
var pressT=0,repT=0,longFired=false,resolvedBtn=null,resolvedAt=0,downDone=false,downChar="";
var kbDrag=null,kbDraggedAt=0;
/* Foto del texto antes de la tecla: si el toque acaba siendo un deslizamiento,
   vuelve exactamente como estaba, tambien lo seleccionado y su formato. */
function dragSnap(){
  var x=ta();if(!x||!isEditor(target))return null;
  try{return{t:x.textContent,f:JSON.stringify(sheet().fmt||[]),a:x.selectionStart,b:x.selectionEnd}}catch(e){return null}
}
function dragBack(sn){
  var x=ta();if(!sn||!x||!isEditor(target))return false;
  if(x.textContent===sn.t)return true;
  try{textChanged(sn.t);sheet().fmt=JSON.parse(sn.f);edRender([sn.a,sn.b]);lm();grow();return x.textContent===sn.t}catch(e){return false}
}
function pressSolfeo(k,v){
  if(k==="dur"){dur=dur===v?"":v;paintKeys();return true}
  if(k==="alt"){alt=alt===v?"":v;paintKeys();return true}
  if(k==="oct"){oct=Math.max(1,Math.min(7,oct+(+v)));paintKeys();return true}
  if(k==="note"){var pre=beforeCursor(target||ta());
    insert((pre&&!/\s$/.test(pre)?" ":"")+v+alt+oct+(dur?" "+dur:"")+" ");
    alt="";paintKeys();return true}
  if(k==="bar"){insert("| ");return true}
  return k==="octshow";
}
function clearPress(){clearTimeout(pressT);clearInterval(repT)}
/* ---- Espacio mantenido: el teclado pasa a mover el cursor, como en el del iPhone ----
   El espacio que entró al tocar se retira: el gesto era mover, no escribir. */
var CUR=null,ULTXY=null;
function campoFoto(){var el=target||ta();if(!el||isEditor(el))return null;return{el:el,v:el.value,r:selRange(el)}}
function cursorEntra(sn,cf){
  var el=target||ta();if(!el||!ULTXY)return;
  longFired=true;kbDrag=null;hideLoupe();lastSpace=0;
  if(isEditor(el))dragBack(sn);
  else if(cf&&cf.el===el&&el.value!==cf.v){el.value=cf.v;
    try{el.setSelectionRange(cf.r[0],cf.r[1])}catch(e){}
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e2){}}
  CUR={id:ULTXY.id,x:ULTXY.x,y:ULTXY.y,el:el};dock.classList.add("curs");if(window.hap)hap("firme")}
function cursorSale(){CUR=null;if(dock)dock.classList.remove("curs")}
/* un paso: letra (izquierda o derecha, también en árabe) o renglón */
function cursorPaso(dir,por){
  var el=CUR.el;
  if(isEditor(el)){
    var s=getSelection();if(document.activeElement!==el)el.focus({preventScroll:true});
    if(!s||!s.rangeCount||!s.modify)return false;
    if(!s.isCollapsed){if(dir==="left"||dir==="up")s.collapseToStart();else s.collapseToEnd()}
    var n0=s.focusNode,o0=s.focusOffset;
    s.modify("move",dir==="up"?"backward":dir==="down"?"forward":dir,por);
    return s.focusNode!==n0||s.focusOffset!==o0}
  if(por!=="character")return false;
  var v=el.value||"",r=selRange(el),p=r[0],ade=(dir==="right")!==(getComputedStyle(el).direction==="rtl"),n;
  if(ade){var g=v.slice(p,p+40),l=g.length;try{var it=new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(g)[Symbol.iterator]().next();l=it.done?0:it.value.segment.length}catch(e){l=g?1:0}n=p+l}
  else n=p?p-lastLen(v.slice(0,p)):0;
  if(n===p)return false;setSel(el,n);return true}
function cursorMueve(e){
  if(e.pointerId!==CUR.id)return;
  var dx=e.clientX-CUR.x,dy=e.clientY-CUR.y,hubo=false,n=0,PX=9,PY=24;
  while(Math.abs(dx)>=PX&&n++<12){var d=dx>0?"right":"left";if(cursorPaso(d,"character"))hubo=true;CUR.x+=dx>0?PX:-PX;dx=e.clientX-CUR.x}
  n=0;while(Math.abs(dy)>=PY&&n++<6){if(cursorPaso(dy>0?"down":"up","line"))hubo=true;CUR.y+=dy>0?PY:-PY;dy=e.clientY-CUR.y}
  if(hubo){if(window.hap)hap("paso");if(isEditor(CUR.el)&&window.caretKeep)caretKeep(null,true)}}
/* tecla cuyo interruptor (iPhone) recibe el dedo, y qué se hizo ya al apoyarlo */
var PUL=new WeakMap(),ULT=null;
function pulsada(e){var t=e.target;return t&&t.tagName==="L-H"&&t.hasAttribute("k")?t.parentNode:null}
function build(){
  if(dock)return;
  dock=document.createElement("div");dock.id="lkb";dock.hidden=true;
  dock.setAttribute("role","group");dock.setAttribute("aria-label","Teclado de Lyricist");
  document.body.appendChild(dock);
  dock.addEventListener("pointerdown",function(e){
    /* Fuente y color personalizado necesitan su gesto nativo. */
    if(e.target.closest&&e.target.closest(".fmtwrap select,.fmtwrap input,.fmtwrap label"))return;
    e.preventDefault();
    var kbBase=0;
    try{var kbM=new DOMMatrixReadOnly(getComputedStyle(dock).transform);kbBase=Math.max(0,kbM.m42)}catch(err){}
    clearTimeout(kbOpenT);if(CUR)return;
    ULTXY={id:e.pointerId,x:e.clientX,y:e.clientY};var cf=campoFoto();
    kbDrag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,on:false,undo:false,snap:dragSnap(),base:kbBase,dy0:0};
    var b=keyAt(e);if(!b)return;
    var pul=pulsada(e),pf=null;if(pul){pf={pd:Date.now()};PUL.set(pul,pf);ULT=pf}
    /* El campo invisible decide la tecla; la lupa y la luz van a
       la elegida, para que lo que se ve sea lo que se escribe. */
    b=resolveKey(e,b);resolvedBtn=b;resolvedAt=Date.now();if(pf)pf.res=b;
    if(window.hap&&b.closest(".keys"))hap("tecla");
    if(b.closest(".keys")){b.classList.add("hitpress");showLoupe(b)}
    longFired=false;clearPress();downDone=false;downChar="";
    /* Respuesta inmediata: la letra entra al tocar, no al soltar.
       Esperar al click era la latencia que se sentía. */
    var dk=b.dataset.k,dv=b.dataset.v||"";
    if(dk==="ch"){downChar=may||mayLock?dv.toUpperCase():dv;insert(downChar);downDone=true}
    else if(dk==="space"){insert(" ");downDone=true}
    else if(dk==="verso"){insert("\n");downDone=true}
    else if(dk==="del"){del();downDone=true}
    else if(dk==="may"&&!e.repeat){if(mayLock){mayLock=false;may=false}else may=!may;paintKeys();downDone=true}
    else if(mode==="solfeo"&&pressSolfeo(dk,dv))downDone=true;
    if(pf)pf.hecha=downDone;
    if(kbDrag)kbDrag.undo=downDone&&(dk==="ch"||dk==="space"||dk==="verso");
    if(b.dataset.k==="del"){
      pressT=setTimeout(function(){longFired=true;repT=setInterval(del,60)},420);
    }else if(b.dataset.k==="ch"&&accOf(b).length){
      pressT=setTimeout(function(){longFired=true;accX0=e.clientX;accMv=false;showAcc(b)},380);
    }else if(b.dataset.k==="space"){
      var sn=kbDrag&&kbDrag.snap;
      pressT=setTimeout(function(){cursorEntra(sn,cf)},420);
    }else if(b.dataset.k==="may"){
      pressT=setTimeout(function(){longFired=true;mayLock=true;may=false;paintKeys()},420);
    }
  });
  ["pointerup","pointercancel"].forEach(function(ev){
    dock.addEventListener(ev,function(e){if(CUR&&e.pointerId===CUR.id)cursorSale();clearPress();hideLoupe();
      dock.querySelectorAll(".hitpress").forEach(function(x){x.classList.remove("hitpress")})});
  });
  /* Salir del dock con el dedo puesto no apaga la lupa: en el
     iPhone ese aviso llega también al repintarse lo que hay bajo
     el dedo, y apagaba la lupa a mitad de toque. Solo cancela la
     pulsación larga; la lupa se va al soltar. */
  /* Deslizar el teclado hacia abajo lo oculta, siguiendo el dedo;
     si no llega, vuelve suave a su sitio. La letra que entró al
     tocar se retira: el gesto era esconder, no escribir. */
  dock.addEventListener("pointermove",function(e){
    if(CUR){cursorMueve(e);return}
    if(ULTXY&&ULTXY.id===e.pointerId){ULTXY.x=e.clientX;ULTXY.y=e.clientY}
    if(longFired&&dock.querySelector(".accpop")){
      var ac=accAt(e);
      dock.querySelectorAll(".accpop button").forEach(function(x){x.classList.toggle("sel",x===ac)});
      return;
    }
    if(!kbDrag||e.pointerId!==kbDrag.id)return;
    var dx=e.clientX-kbDrag.x,dy=e.clientY-kbDrag.y;
    if(!kbDrag.on){
      if(dy<14||dy<Math.abs(dx)*1.4)return;
      kbDrag.on=true;kbDrag.dy0=dy;clearPress();hideLoupe();hideAcc();
      dock.querySelectorAll(".hitpress").forEach(function(x){x.classList.remove("hitpress")});
      if(!dragBack(kbDrag.snap)&&kbDrag.undo)del();
      kbDrag.undo=false;downDone=false;downChar="";
      dock.style.transition="none";
    }
    dock.style.transform="translateY("+Math.max(0,kbDrag.base+dy-kbDrag.dy0)+"px)";
  });
  function kbDragEnd(e){
    if(!kbDrag||e.pointerId!==kbDrag.id)return;
    var d=kbDrag;kbDrag=null;
    if(!d.on)return;
    kbDraggedAt=Date.now();
    var dy=e.clientY-d.y,v=dy/Math.max(1,e.timeStamp-d.t);
    if(e.type!=="pointercancel"&&(dy>64||(dy>28&&v>.45))){
      dock.style.transition="transform .2s cubic-bezier(.22,1,.36,1)";
      dock.style.transform="translateY(110%)";
      setTimeout(function(){showDock(false);dock.style.transform="";dock.style.transition="";
        if(document.activeElement)document.activeElement.blur()},200);
    }else{
      dock.style.transition="transform .24s cubic-bezier(.22,1,.36,1)";
      dock.style.transform="translateY(0)";
      setTimeout(function(){dock.style.transform="";dock.style.transition=""},250);
    }
  }
  dock.addEventListener("pointerup",function(e){var ac=longFired&&accAt(e);if(ac)pickAcc(ac)});
  dock.addEventListener("pointerup",kbDragEnd);
  dock.addEventListener("pointercancel",kbDragEnd);
  dock.addEventListener("pointerleave",function(){clearPress()});
  /* Respaldo táctil para Safari iOS: si un aviso de puntero se
     pierde, el toque real enciende la lupa igual, en cada toque.
     Es idempotente con pointerdown (misma tecla, mismo sitio) y
     no inserta nada: la letra sigue entrando una sola vez. */
  dock.addEventListener("touchstart",function(e){
    var b=resolvedBtn&&Date.now()-resolvedAt<900?resolvedBtn:e.target.closest&&e.target.closest("[data-k]");
    if(b&&b.closest(".keys"))showLoupe(b);
  },{passive:true});
  ["touchend","touchcancel"].forEach(function(ev){
    dock.addEventListener(ev,function(){hideLoupe()},{passive:true});
  });
  dock.addEventListener("click",function(e){
    /* Con vibración en el iPhone cada tecla da su propio clic al soltarla, también con dos pulgares a la
       vez: se responde por la tecla de ese dedo y no por la última tocada, o se repetirían letras. */
    var pul=pulsada(e),suya=null;
    if(pul){var pf=PUL.get(pul);
      if(pf&&Date.now()-pf.pd<6e4){suya=pf.res||pul;var hecha=pf.hecha||pf.fin;pf.fin=true;
        if(hecha){if(ULT===pf)longFired=false;return}}
      else suya=pul}
    if(Date.now()-kbDraggedAt<400)return;
    var pop=e.target.closest(".accpop button");
    if(pop&&!longFired){pickAcc(pop);return}
    /* soltar la pulsación larga no cierra los acentos que acaba de abrir */
    if(longFired){longFired=false;return}
    hideAcc();
    /* manda siempre la tecla elegida al tocar, aunque el dedo cayera en otra o en un hueco */
    var b=suya||(resolvedBtn&&Date.now()-resolvedAt<900?resolvedBtn:e.target.closest("[data-k]"));
    if(!suya||b===resolvedBtn)resolvedBtn=null;if(!b)return;
    var k=b.dataset.k,v=b.dataset.v||"";
    if(!suya&&downDone&&(k==="ch"||k==="space"||k==="verso"||k==="del"||k==="may"||
       k==="dur"||k==="alt"||k==="oct"||k==="octshow"||k==="note"||k==="bar")){downDone=false;return}
    if(k==="ch"){var ch=may||mayLock?v.toUpperCase():v;insert(ch)}
    else if(k==="sug"){var pre2=beforeCursor(target||ta());insert((pre2&&!/\s$/.test(pre2)?" ":"")+v+" ")}
    else if(k==="space")insert(" ");
    else if(k==="verso")insert("\n");
    else if(k==="enter"){
      var fe=target;
      if(fe){["keydown","keyup"].forEach(function(ev){
        try{fe.dispatchEvent(new KeyboardEvent(ev,{key:"Enter",code:"Enter",bubbles:true,cancelable:true}))}catch(e2){}
      })}
    }
    else if(k==="del")del();
    else if(k==="may"){if(mayLock){mayLock=false;may=false}else may=!may;paintKeys()}
    else if(k==="layer"){mode=v==="123"?"nums":v==="#+="?"syms":v==="emoji"?"emoji":"letras";paint()}
    else if(k==="hidrimas"){showRimas=false;try{localStorage.setItem(LSR,"0")}catch(e2){}paintSug()}
    else if(k==="showrimas"){showRimas=true;try{localStorage.setItem(LSR,"1")}catch(e2){}paintSug()}
    else if(k==="rimamode"){rimaMode=rimaMode==="c"?"a":"c";try{localStorage.setItem(LSM,rimaMode)}catch(e2){}paintSug()}
    else if(k==="kbsw"){
      var on=setOpt(v);
      b.classList.toggle("on",on);b.setAttribute("aria-checked",on);
      var swi=b.querySelector(".kbsw");if(swi)swi.classList.toggle("on",on);
      if(v==="rimas")paintSug();
    }
    else if(k==="kbclose"){kbSet.open=false;paint()}
    else if(k==="kblang"&&v){setLang(v);paint()}
    else if(k==="kbphone")setSys(true);
    else if(k==="dur"||k==="alt"||k==="oct"||k==="octshow"||k==="note"||k==="bar")pressSolfeo(k,v);
    else if(k==="tool"){
      if(v==="hide"){hideDockSuave()}
      else if(v==="solfeo"){mode=mode==="solfeo"?"letras":"solfeo";paint()}
      else if(v==="kbset"){kbSet.open=!kbSet.open;paint()}
      else if(v==="lang"){setLang(lang==="es"?"en":lang==="en"?"fr":"es");paint()}
      else if(v==="texto"){showFmt=!showFmt;paintFmt();paintKeys()}
      else if(v==="voz"){var tb=document.querySelector('[data-a="takes"]');if(tb)tb.click()}
      else{var pb=document.querySelector('[data-a="pn"][data-v="'+v+'"]');if(pb)pb.click();queueLights()}
    }
  });
}
/* Acento bajo el dedo: se elige deslizando hasta él y soltando, como en iOS, o tocándolo después */
function accAt(e){
  var p=dock.querySelector(".accpop");if(!p)return null;
  var x=document.elementFromPoint(e.clientX,e.clientY),hit=x&&x.closest?x.closest(".accpop button"):null;
  if(hit)return hit;
  if(Math.abs(e.clientX-accX0)>8)accMv=true;
  var q=p.getBoundingClientRect();
  if(!accMv||e.clientY<q.top-40||e.clientY>q.bottom+70||e.clientX<q.left-30||e.clientX>q.right+30)return null;
  var best=null,bd=1e9;
  p.querySelectorAll("button").forEach(function(b){var r=b.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2));if(d<bd){bd=d;best=b}});
  return best;
}
var accX0=0,accMv=false;
function pickAcc(b){var v=b.dataset.v;if(downChar)del();insert(v);downChar="";hideAcc();if(document.activeElement!==target&&target&&target.focus&&!isEditor(target))target.focus({preventScroll:true})}
function showAcc(b){
  hideAcc();hideLoupe();kbDrag=null;
  /* la mayúscula ya se gastó al entrar la letra: manda la que se escribió */
  var up=may||mayLock||downChar!==downChar.toLowerCase();
  var opts=accOf(b);if(!opts.length)return;
  var pop=document.createElement("div");pop.className="accpop";
  pop.innerHTML=opts.map(function(c){
    var ch=up?upAcc(c):c;
    return '<button data-v="'+esc(ch)+'">'+esc(ch)+'</button>';
  }).join("");
  dock.appendChild(pop);
  var dr=dock.getBoundingClientRect(),br=b.getBoundingClientRect();
  pop.style.left=Math.max(6,Math.min(br.left-dr.left+br.width/2-pop.offsetWidth/2,dr.width-pop.offsetWidth-6))+"px";
  pop.style.top=(br.top-dr.top+dock.scrollTop-pop.offsetHeight-6)+"px";
  pop.style.bottom="auto";
}
function hideAcc(){var p=dock&&dock.querySelector(".accpop");if(p)p.remove()}

/* ---------- paneles-dispositivo: luces con sentido ---------- */
function addLed(el){if(el&&!el.querySelector(".led2")){var i=document.createElement("i");i.className="led2";el.appendChild(i)}}
function activeSection(){
  var x=ta();if(!x)return"";
  var upTo=beforeCursor(x).split("\n"),cur="";
  upTo.forEach(function(ln){var m=ln.match(/^\[(.+?)(?:\s+\d+:\d\d)?\]\s*$/);if(m)cur=m[1].trim().toLowerCase()});
  return cur;
}
function lights(){
  var cur=activeSection();
  document.querySelectorAll("#p-tags .tgb").forEach(function(b){
    addLed(b);
    var lab=(b.textContent||"").trim().toLowerCase();
    b.classList.toggle("on",!!cur&&lab.indexOf(cur)===0);
  });
  var x=ta(),used={};
  if(x)x.textContent.toLowerCase().split(/[^\p{L}]+/u).forEach(function(w){used[w]=1});
  document.querySelectorAll("#p-rhyme .rc").forEach(function(b){
    addLed(b);
    b.classList.toggle("lit",!!used[(b.dataset.v||"").toLowerCase()]);
  });
  document.querySelectorAll("#p-sheets .sht").forEach(function(b){addLed(b)});
}
var lightT=0;
function queueLights(){clearTimeout(lightT);lightT=setTimeout(lights,700)}
function dressPanels(){
  try{
    if(typeof song==="function"){
      var s=song();
      document.querySelectorAll("#p-sheets .sht[data-v]").forEach(function(el){
        var sh=s.sheets[+el.dataset.v];if(!sh||el.querySelector(".first"))return;
        var first=(sh.text||"").trim()?"con escritura":"en blanco";
        var sp=document.createElement("span");sp.className="first";sp.textContent=first;
        el.appendChild(sp);
      });
    }
  }catch(e){}
  lights();
}

/* ---------- enganche ligero, sin observadores pesados ---------- */
function dress(el){
  function put(k,v){if(v===null||v===undefined)el.removeAttribute(k);else el.setAttribute(k,v)}
  if(kbSet.sys){put("inputmode",el._lkbIm);put("autocomplete",el._lkbAc);return}
  put("inputmode","none");
  if(!/one-time-code|email|username/.test(el._lkbAc||""))put("autocomplete","off");
}
function arm(el){
  if(!el||el._lkb)return;
  el._lkb=1;
  /* La naturaleza del campo se lee ANTES de poner inputmode=none,
     que es lo que impide que el teclado del iPhone aparezca. */
  el._lkbNoCaps=noCaps(el);
  el._lkbNum=numericField(el);
  el._lkbIm=el.getAttribute("inputmode");el._lkbAc=el.getAttribute("autocomplete");
  dress(el);
  el.addEventListener("focus",function(){focusField(el)});
  el.addEventListener("input",function(){queueSug();queueLights()});
}
function focusField(el){
  arm(el);target=el;
  if(kbSet.sys)return;
  /* Cada campo abre en su capa: código en números, resto en letras;
     solfeo solo vive en el editor. */
  if(numericField(el))mode="nums";
  else if(mode==="solfeo"&&!isEditor(el))mode="letras";
  else if(mode==="nums"&&!numericField(el))mode="letras";
  if(noCaps(el)){may=false;mayLock=false}
  showDock(true);smartCaps();queueSug();
}
function armAll(root){
  (root||document).querySelectorAll("input,textarea,[contenteditable]").forEach(function(el){
    if(isField(el))arm(el);
  });
}
function hook(){
  var x=ta();
  if(x){
    arm(x);
    document.querySelectorAll(".stk .ti").forEach(arm);
    if(!target)target=x;
    if(dock&&dock.hidden&&document.activeElement===x)showDock(true);
    dressPanels();
  }else if(dock&&!dock.hidden&&!(target&&document.contains(target)&&isField(target))){
    showDock(false);
  }
  var accs=document.querySelectorAll("details.acc[open]");
  if(accs.length>1&&!document.body._accTidy){document.body._accTidy=1;accs.forEach(function(d,i){if(i>0)d.removeAttribute("open")})}
  armAll(document);
  /* Si el campo se fue (capa cerrada), el teclado se retira con él. */
  if(dock&&!dock.hidden&&target&&!document.contains(target))showDock(false);
}
/* Armar ANTES del foco: si inputmode llega en focusin, iOS ya decidió
   abrir su teclado y coexisten. En pointerdown aún no hay foco. */
document.addEventListener("pointerdown",function(e){
  if(isField(e.target)){
    arm(e.target);
    if(!kbSet.sys&&isEditor(e.target)&&(!dock||dock.hidden)){
      var sc0=scr(e.target);kbScrollEl=sc0;kbScroll0=sc0.scrollTop;
    }
  }
},true);
document.addEventListener("focusin",function(e){
  if(isField(e.target))focusField(e.target);
  else if(e.target.closest&&e.target.closest("#lkb .fmtwrap")){/* fuente/color de Texto: el teclado se queda */}
  else if(e.target.matches&&e.target.matches("input,textarea,select,[contenteditable]")){
    /* Campo ajeno (cuenta, etc.): el nuestro se retira, nunca juntos */
    if(dock&&!dock.hidden)showDock(false);
  }
});
document.addEventListener("selectionchange",function(){
  if(target&&target.id==="ta"){queueSug();queueLights()}
});
/* Campos que nacen en capas (invitar a colaborar enfoca a los
   340 ms): se arman al aparecer, antes de ese foco, para que el
   teclado del iPhone ni asome. Solo mira nodos nuevos con campos. */
try{
  var moT=0;
  new MutationObserver(function(muts){
    var hit=false;
    for(var i=0;i<muts.length&&!hit;i++){
      var added=muts[i].addedNodes;
      for(var j=0;j<added.length;j++){
        var n=added[j];
        if(n.nodeType!==1)continue;
        if(isField(n)||(n.querySelector&&n.querySelector("input,textarea,[contenteditable]"))){hit=true;break}
      }
    }
    if(hit){clearTimeout(moT);moT=setTimeout(function(){armAll(document)},0)}
  }).observe(document.body,{childList:true,subtree:true});
}catch(e){}
setInterval(hook,1400);
hook();
})();
