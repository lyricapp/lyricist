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
function ta(){return document.getElementById("ta")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function isField(el){
  if(!el||!el.matches)return false;
  if(el.id==="ta"||el.classList.contains("ti"))return true;
  if(el.matches('input[type="search"],input:not([type]),input.q,[data-i="search"]')){
    var ph=(el.getAttribute("placeholder")||"").toLowerCase();
    return /busc|search/.test(ph)||el.type==="search"||el.classList.contains("q")||el.dataset.i==="search";
  }
  return false;
}
function fieldText(el){return el.id==="ta"||el.isContentEditable?el.textContent:(el.value||"")}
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
  return (el.value||"").slice(0,el.selectionStart||0);
}
function insert(txt){
  var el=target||ta();if(!el)return;
  var st0=el.id==="ta"?el.scrollTop:null;
  if(el.id==="ta"||el.isContentEditable){
    if(document.activeElement!==el)el.focus({preventScroll:true});
    var ok=false;
    try{ok=txt==="\n"?document.execCommand("insertLineBreak"):document.execCommand("insertText",false,txt)}catch(e){}
    if(!ok&&el.setRangeText){var a=el.selectionStart||0;el.setRangeText(txt,a,el.selectionEnd||a,"end");
      try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e2){}}
  }else{
    var a2=el.selectionStart||0,b2=el.selectionEnd||a2;
    el.value=(el.value||"").slice(0,a2)+txt+(el.value||"").slice(b2);
    el.selectionStart=el.selectionEnd=a2+txt.length;
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e3){}
  }
  if(st0!==null&&txt==="\n")el.scrollTop=st0;
  afterType(txt);
  if(st0!==null&&txt==="\n")el.scrollTop=st0;
}
function del(){
  var el=target||ta();if(!el)return;
  if(el.id==="ta"||el.isContentEditable){
    if(document.activeElement!==el)el.focus({preventScroll:true});
    var ok=false;try{ok=document.execCommand("delete")}catch(e){}
    if(!ok&&el.setRangeText){var a=el.selectionStart||0,b=el.selectionEnd||a;
      if(a===b&&a>0)a--;el.setRangeText("",a,b,"end");
      try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e2){}}
  }else{
    var a2=el.selectionStart||0,b2=el.selectionEnd||a2;
    if(a2===b2&&a2>0)a2--;
    el.value=(el.value||"").slice(0,a2)+(el.value||"").slice(b2);
    el.selectionStart=el.selectionEnd=a2;
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e3){}
  }
  queueSug();queueLights();
}
/* Mayúsculas inteligentes y doble espacio = punto, como el de iPhone */
var lastSpace=0;
function smartCaps(){
  var el=target||ta();if(!el||mode!=="letras")return;
  var pre=beforeCursor(el);
  var want=pre===""||/[.!?…]\s$/.test(pre)||/\n\s*$/.test(pre);
  if(want!==may&&!mayLock){may=want;paintKeys()}
}
function afterType(txt){
  if(txt===" "){
    var now=Date.now(),el=target||ta();
    if(now-lastSpace<450&&el&&/\S $/.test(beforeCursor(el))){
      del();del();insert(". ");lastSpace=0;return;
    }
    lastSpace=now;
  }
  if(may&&!mayLock&&/[a-záéíóúñü]/i.test(txt)){may=false;paintKeys()}
  smartCaps();queueSug();queueLights();keepCaret();
}
function keepCaret(){
  try{var s=getSelection();if(s&&s.rangeCount){var r=s.getRangeAt(0).cloneRange();r.collapse(true);
    var rc=r.getBoundingClientRect(),x=ta();
    if(x&&rc.height>=0){var xr=x.getBoundingClientRect();
      if(rc.bottom>xr.bottom-8)x.scrollTop+=rc.bottom-(xr.bottom-24)}}}catch(e){}
}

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
  return{st:x.scrollTop,a:a,b:b,wy:window.scrollY};
}
function restoreText(sn,keepCursor){
  if(!sn)return;var x=ta();if(!x)return;
  if(x.scrollTop!==sn.st)x.scrollTop=sn.st;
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
        if(x.scrollTop!==sn.st)x.scrollTop=sn.st;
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
function paintSug(){
  if(!dock||dock.hidden)return;
  var sn=snapText();
  var box=dock.querySelector(".sugwrap");if(!box)return;
  var inEditor=target&&target.id==="ta";
  if(mode!=="letras"||!inEditor){box.innerHTML="";fitDock();restoreText(sn,false);return}
  if(!showRimas){box.innerHTML='<button class="asa" data-k="showrimas">rimas</button>';fitDock();restoreText(sn,false);return}
  var s=rhymeSugs();
  /* La rima, protagonista y entera: sin repetir consonante/asonante
     en cada píldora (eso ya lo dice el interruptor); las sílabas, si
     caben, solo como superíndice diminuto. */
  var cells=s.map(function(o,i){
    var syl="";try{if(typeof sylLine==="function")syl=sylLine(o.w,"es")}catch(e){}
    return '<button data-k="sug" data-v="'+esc(o.w)+'" class="rpill'+(i===0?" hot":"")+'" aria-label="'+esc(o.w)+(syl?", "+syl+" sílabas":"")+'"><b>'+esc(o.w)+(syl?'<sup>'+esc(syl)+'</sup>':"")+'</b></button>';
  }).join("");
  var gw=s.word||"",gr=(s.repeated&&s.repWord&&s.repWord!==gw.toLowerCase())?s.repWord:"";
  var gstate=s.repeated?(gr?"repite "+gr:"repetida"):"nueva";
  var gtitle=gw?(s.repeated?"Red flag: «"+gw+"» ya se repitió en la hoja"+(gr?", rima con «"+gr+"» ya escrita":"")+" (×"+s.repCount+")":"Green flag: «"+gw+"» es nueva en la hoja"):"";
  var guide='<span class="rguide '+(s.repeated?"red":"green")+'" title="'+esc(gtitle)+'" aria-label="'+esc(gtitle)+'"><i></i><span class="rword"><b>'+esc(gw)+'</b><small>'+esc(gstate)+'</small></span>'+(s.repeated&&s.repCount>1?'<sup aria-label="aparece '+s.repCount+' veces">×'+s.repCount+'</sup>':"")+'</span>'+
    '<button data-k="rimamode" class="rmodekb" role="switch" aria-checked="'+(rimaMode==="a")+'" aria-label="Rimas consonantes o asonantes"><span class="rico" aria-hidden="true">⇄</span><span class="rseg"><span class="'+(rimaMode==="c"?"on":"")+'">conso</span><span class="'+(rimaMode==="a"?"on":"")+'">aso</span></span></button>';
  /* Un solo cierre de rimas: el ⌄ fijo a la derecha de la tira. Sin
     sugerencias, el guión es solo un hueco, nunca otro botón. */
  box.innerHTML='<div class="sugrow"><div class="sug">'+guide+(cells||'<span class="rempty" aria-hidden="true">—</span>')+
    '</div><button data-k="hidrimas" class="rhide" aria-label="Minimizar rimas"><b>⌄</b></button></div>';
  fitDock();restoreText(sn,false);
}
var sugT=0;
function queueSug(){clearTimeout(sugT);sugT=setTimeout(paintSug,120)}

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
var ACC={a:"áàäâ",e:"éèëê",i:"íìïî",o:"óòöô",u:"úùüû",n:"ñ",c:"ç",s:"ß","?":"¿","!":"¡"};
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
           '<button data-k="oct" data-v="-1" aria-label="Octava menos">−</button><button class="on" aria-label="Octava">'+oct+'</button><button data-k="oct" data-v="1" aria-label="Octava más">+</button>'+
           '<button data-k="bar" class="bar">compás</button><button data-k="del" aria-label="Borrar">⌫</button><button data-k="verso" class="verso">verso</button></div>';
  }
  var rows=mode==="letras"?LAYOUTS[lang].concat([["123","☺","ESPACIO",".","verso"]]):mode==="emoji"?[EMOJI.slice(0,8),EMOJI.slice(8,16),EMOJI.slice(16,24),EMOJI.slice(24,32).concat(["⌫"]),["ABC",",","ESPACIO",".","verso"]]:ROWS[mode];
  return rows.map(function(row){
    return '<div class="krow">'+row.map(function(k){
      if(k==="MAY")return '<button data-k="may" class="wide'+(may||mayLock?" on":"")+'" aria-label="Mayúsculas">'+(mayLock?"⇪":"⇧")+'</button>';
      if(k==="⌫")return '<button data-k="del" class="wide" aria-label="Borrar">⌫</button>';
      if(k==="☺")return '<button data-k="layer" data-v="emoji" class="wide" aria-label="Emoji">☺</button>';
      if(k==="123"||k==="ABC"||k==="#+=")return '<button data-k="layer" data-v="'+k+'" class="wide">'+k+'</button>';
      if(k==="ESPACIO")return '<button data-k="space" class="space"><span class="wm2">Lyricist</span></button>';
      if(k==="verso")return '<button data-k="verso" class="verso">verso</button>';
      var ch=may||mayLock?k.toUpperCase():k;
      return '<button data-k="ch" data-v="'+esc(k)+'"'+(k==="ñ"?' class="acc"':"")+'>'+esc(ch)+'</button>';
    }).join("")+'</div>';
  }).join("");
}
function toolsHtml(){
  var t=[["tags","Estructura"],["voz","Voz"],["texto","Texto"],["solfeo","Solfeo"],["lang",lang.toUpperCase()],["hide","⌄ ocultar"]];
  return '<div class="tools">'+t.map(function(x){
    var hot=(x[0]==="solfeo"&&mode==="solfeo")||(x[0]==="texto"&&showFmt);
    return '<button data-k="tool" data-v="'+x[0]+'" class="'+(hot?"on":"")+(x[0]==="hide"?" hidekb":"")+'"'+(x[0]==="hide"?' aria-label="Ocultar teclado"':"")+(x[0]==="texto"?' aria-pressed="'+showFmt+'"':"")+'>'+x[1]+'</button>';
  }).join("")+'</div>';
}
/* Texto vive en el teclado: el botón Texto despliega su sección como
   tira deslizable dentro del dock. Se mueve el nodo real del panel,
   así fuente, tamaño, negrita, color y resaltado siguen siendo los
   de la app, sin perder ninguna función ni desplazar el texto. */
function paintFmt(){
  if(!dock)return;
  var wrap=dock.querySelector(".fmtwrap");if(!wrap)return;
  wrap.hidden=!showFmt;
  if(showFmt){
    var p=document.getElementById("p-style");
    if(p){p.hidden=false;if(p.parentElement!==wrap)wrap.appendChild(p)}
    else if(typeof fmtBar==="function")wrap.innerHTML='<div class="pnl" id="p-style">'+fmtBar()+'</div>';
    dressPanels();
  }
  fitDock();
}
function fitDock(){if(dock&&!dock.hidden)document.documentElement.style.setProperty("--lkbh",dock.offsetHeight+"px")}
function paintKeys(){
  if(!dock)return;
  var box=dock.querySelector(".keys");if(box)box.innerHTML=keysHtml();
  var tools=dock.querySelector(".tools");
  if(tools)tools.outerHTML=toolsHtml();
}
function paint(){
  if(!dock)return;
  dock.innerHTML='<div class="sugwrap"></div>'+toolsHtml()+'<div class="fmtwrap" hidden></div><div class="keys">'+keysHtml()+'</div>';
  paintSug();paintFmt();fitDock();
}
function showDock(v){
  if(!dock)build();
  dock.hidden=!v;
  document.body.classList.toggle("lkb-on",v&&!!ta());
  if(v){paint();requestAnimationFrame(fitDock)}
  else document.documentElement.style.removeProperty("--lkbh");
}
var pressT=0,repT=0,longFired=false;
function clearPress(){clearTimeout(pressT);clearInterval(repT)}
function build(){
  if(dock)return;
  dock=document.createElement("div");dock.id="lkb";dock.hidden=true;
  dock.setAttribute("role","group");dock.setAttribute("aria-label","Teclado de Lyricist");
  document.body.appendChild(dock);
  dock.addEventListener("pointerdown",function(e){
    /* Fuente y color personalizado necesitan su gesto nativo. */
    if(e.target.closest&&e.target.closest(".fmtwrap select,.fmtwrap input,.fmtwrap label"))return;
    e.preventDefault();
    var b=e.target.closest("[data-k]");if(!b)return;
    longFired=false;clearPress();
    if(b.dataset.k==="del"){
      pressT=setTimeout(function(){longFired=true;repT=setInterval(del,60)},420);
    }else if(b.dataset.k==="ch"&&ACC[b.dataset.v]){
      pressT=setTimeout(function(){longFired=true;showAcc(b)},380);
    }else if(b.dataset.k==="may"){
      pressT=setTimeout(function(){longFired=true;mayLock=true;may=false;paintKeys()},420);
    }
  });
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
    dock.addEventListener(ev,clearPress);
  });
  dock.addEventListener("click",function(e){
    var pop=e.target.closest(".accpop button");
    if(pop){insert(pop.dataset.v);hideAcc();return}
    hideAcc();
    if(longFired){longFired=false;return}
    var b=e.target.closest("[data-k]");if(!b)return;
    var k=b.dataset.k,v=b.dataset.v||"";
    if(k==="ch"){var ch=may||mayLock?v.toUpperCase():v;insert(ch)}
    else if(k==="sug"){var pre2=beforeCursor(target||ta());insert((pre2&&!/\s$/.test(pre2)?" ":"")+v+" ")}
    else if(k==="space")insert(" ");
    else if(k==="verso")insert("\n");
    else if(k==="del")del();
    else if(k==="may"){if(mayLock){mayLock=false;may=false}else may=!may;paintKeys()}
    else if(k==="layer"){mode=v==="123"?"nums":v==="#+="?"syms":v==="emoji"?"emoji":"letras";paint()}
    else if(k==="hidrimas"){showRimas=false;try{localStorage.setItem(LSR,"0")}catch(e2){}paintSug()}
    else if(k==="showrimas"){showRimas=true;try{localStorage.setItem(LSR,"1")}catch(e2){}paintSug()}
    else if(k==="rimamode"){rimaMode=rimaMode==="c"?"a":"c";try{localStorage.setItem(LSM,rimaMode)}catch(e2){}paintSug()}
    else if(k==="dur"){dur=dur===v?"":v;paintKeys()}
    else if(k==="alt"){alt=alt===v?"":v;paintKeys()}
    else if(k==="oct"){oct=Math.max(1,Math.min(7,oct+(+v)));paintKeys()}
    else if(k==="note"){var pre=beforeCursor(target||ta());insert((pre&&!/\s$/.test(pre)?" ":"")+v+alt+oct+(dur?" "+dur:"")+" ");alt="";paintKeys()}
    else if(k==="bar")insert("| ");
    else if(k==="tool"){
      if(v==="hide"){showDock(false);if(document.activeElement)document.activeElement.blur()}
      else if(v==="solfeo"){mode=mode==="solfeo"?"letras":"solfeo";paint()}
      else if(v==="lang"){lang=lang==="es"?"en":lang==="en"?"fr":"es";if(mode==="solfeo")mode="letras";paint()}
      else if(v==="texto"){showFmt=!showFmt;paintFmt();paintKeys()}
      else if(v==="voz"){var tb=document.querySelector('[data-a="takes"]');if(tb)tb.click()}
      else{var pb=document.querySelector('[data-a="pn"][data-v="'+v+'"]');if(pb)pb.click();queueLights()}
    }
  });
}
function showAcc(b){
  hideAcc();
  var opts=ACC[b.dataset.v];if(!opts)return;
  var pop=document.createElement("div");pop.className="accpop";
  pop.innerHTML=opts.split("").map(function(c){
    var ch=may||mayLock?c.toUpperCase():c;
    return '<button data-v="'+esc(ch)+'">'+esc(ch)+'</button>';
  }).join("");
  dock.appendChild(pop);
  var dr=dock.getBoundingClientRect(),br=b.getBoundingClientRect();
  pop.style.left=Math.max(6,Math.min(br.left-dr.left-10,dr.width-pop.offsetWidth-6))+"px";
  pop.style.bottom=(dr.bottom-br.top+6)+"px";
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
function queueLights(){clearTimeout(lightT);lightT=setTimeout(lights,240)}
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
  var fb=document.querySelector("#p-style .fbar");
  if(fb&&!fb.querySelector(".grp")){
    var rows=[].slice.call(fb.querySelectorAll(":scope > .pr"));
    if(rows.length>=2){
      var names=["Fuente","Párrafo"];
      rows.slice(0,2).forEach(function(r,i){
        var g=document.createElement("div");g.className="grp";
        fb.insertBefore(g,r);g.appendChild(r);
        var l=document.createElement("span");l.className="glab";l.textContent=names[i];g.appendChild(l);
      });
    }
  }
  lights();
}

/* ---------- enganche ligero, sin observadores pesados ---------- */
function arm(el){
  if(!el||el._lkb)return;
  el._lkb=1;
  el.setAttribute("inputmode","none");
  el.setAttribute("autocomplete","off");
  el.addEventListener("focus",function(){target=el;showDock(true);smartCaps();queueSug()});
  el.addEventListener("input",function(){queueSug();queueLights()});
}
function hook(){
  var x=ta();
  if(x){
    arm(x);
    document.querySelectorAll(".stk .ti").forEach(arm);
    if(!target)target=x;
    if(dock&&dock.hidden&&document.activeElement===x)showDock(true);
    dressPanels();
    /* Si el editor se repintó, Texto vuelve a la tira del teclado. */
    if(showFmt&&dock&&!dock.hidden){var fp=document.getElementById("p-style"),fw=dock.querySelector(".fmtwrap");
      if(fp&&fw&&fp.parentElement!==fw)paintFmt()}
  }else if(dock&&!dock.hidden&&!(target&&document.contains(target)&&isField(target))){
    showDock(false);
  }
  var accs=document.querySelectorAll("details.acc[open]");
  if(accs.length>1&&!document.body._accTidy){document.body._accTidy=1;accs.forEach(function(d,i){if(i>0)d.removeAttribute("open")})}
  document.querySelectorAll('input[type="search"],input:not([type])').forEach(function(el){
    if(isField(el))arm(el);
  });
}
/* Armar ANTES del foco: si inputmode llega en focusin, iOS ya decidió
   abrir su teclado y coexisten. En pointerdown aún no hay foco. */
document.addEventListener("pointerdown",function(e){
  if(isField(e.target))arm(e.target);
},true);
document.addEventListener("focusin",function(e){
  if(isField(e.target)){arm(e.target);target=e.target;showDock(true);smartCaps();queueSug()}
  else if(e.target.closest&&e.target.closest("#lkb .fmtwrap")){/* fuente/color de Texto: el teclado se queda */}
  else if(e.target.matches&&e.target.matches("input,textarea,select,[contenteditable]")){
    /* Campo ajeno (cuenta, etc.): el nuestro se retira, nunca juntos */
    if(dock&&!dock.hidden)showDock(false);
  }
});
document.addEventListener("selectionchange",function(){
  if(target&&target.id==="ta"){queueSug();queueLights()}
});
setInterval(hook,1400);
hook();
})();
