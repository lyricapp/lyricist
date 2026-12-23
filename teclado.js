/* Teclado propio de Lyricist y paneles-dispositivo del editor.
   Opción activable: con la tecla iPhone se vuelve al teclado del sistema.
   Cada luz marca un estado real (sección activa, rima ya usada, hoja
   abierta) o no está. Todo redondeado y dentro de su tarjeta. */
(function(){
"use strict";
var LS="lyricist-teclado",LSR="lyricist-teclado-rimas",LSV="lyricist-teclado-vibra";
var vib="media";try{vib=localStorage.getItem(LSV)||"media"}catch(e){}
function buzz(){try{if(vib!=="no"&&navigator.vibrate)navigator.vibrate(vib==="suave"?6:vib==="fuerte"?22:12)}catch(e){}}
var on=false,mode="letras",may=false,acc=false,oct=4,dur="",alt="";
try{on=localStorage.getItem(LS)==="1"}catch(e){}
var showRimas=true;try{showRimas=localStorage.getItem(LSR)!=="0"}catch(e){}
var dock=null,sugT=0;
function ta(){return document.getElementById("ta")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function saveOn(){try{localStorage.setItem(LS,on?"1":"0")}catch(e){}}
function focusTa(){var x=ta();if(x&&document.activeElement!==x)x.focus({preventScroll:true})}
function insert(txt){
  var x=ta();if(!x)return;focusTa();
  var ok=false;
  try{ok=txt==="\n"?document.execCommand("insertLineBreak"):document.execCommand("insertText",false,txt)}catch(e){}
  if(!ok&&x.setRangeText){var a=x.selectionStart||0,b=x.selectionEnd||a;x.setRangeText(txt,a,b,"end");
    try{x.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e2){}}
  queueSug();queueLights();keepCaret();
}
function keepCaret(){try{var s=getSelection();if(s&&s.rangeCount){var r=s.getRangeAt(0).cloneRange();r.collapse(true);var rc=r.getBoundingClientRect(),x=ta();if(x&&rc.height>=0){var xr=x.getBoundingClientRect();if(rc.bottom>xr.bottom-8)x.scrollTop+=rc.bottom-(xr.bottom-24);else if(rc.top<xr.top+8)x.scrollTop-=xr.top+24-rc.top}}}catch(e){}}
function del(){var x=ta();if(!x)return;focusTa();var ok=false;
  try{ok=document.execCommand("delete")}catch(e){}
  if(!ok&&x.setRangeText){var a=x.selectionStart||0,b=x.selectionEnd||a;
    if(a===b&&a>0)a--;x.setRangeText("",a,b,"end");
    try{x.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e2){}}
  queueSug();queueLights()}

/* ---------- sugerencias de rima (autocorrector de compositor) ---------- */
function rhymeSugs(){
  try{
    if(typeof rsrc!=="function"||typeof rhFind!=="function")return[];
    var r=rsrc();if(!r.sel)return[];
    var lang=(typeof wlang==="function")?wlang():"es";
    var f=rhFind(r.sel,lang);if(!f)return[];
    var used={};(ta()?ta().textContent:"").toLowerCase().split(/[^\p{L}]+/u).forEach(function(w){used[w]=1});
    var out=[];
    (f.own||[]).concat(f.c||[],f.a||[]).forEach(function(w){
      if(out.length<4&&w.toLowerCase()!==r.sel.toLowerCase()&&!out.some(function(o){return o.w===w}))
        out.push({w:w,used:!!used[w.toLowerCase()]});
    });
    return out;
  }catch(e){return[]}
}
function paintSug(){
  if(!dock)return;
  var box=dock.querySelector(".sugwrap");if(!box)return;
  document.body.classList.toggle("lkb-norimas",!showRimas||mode!=="letras");
  if(mode!=="letras"){box.innerHTML="";return}
  if(!showRimas){box.innerHTML='<button class="asa" data-k="showrimas">rimas</button>';return}
  var s=rhymeSugs();
  var cells=s.map(function(o,i){
    var syl="";try{if(typeof sylLine==="function")syl=sylLine(o.w,"es")+" síl."}catch(e){}
    return '<button data-k="sug" data-v="'+esc(o.w)+'" class="'+(i===0?"hot":"")+'"><b>'+esc(o.w)+'</b><small>'+(o.used?"ya usada":esc(syl||"rima"))+'</small></button>';
  }).join("");
  box.innerHTML='<div class="sug">'+(cells||'<button data-k="hidrimas"><b>—</b><small>sin rima aún</small></button>')+
    '<button data-k="hidrimas" style="flex:0 0 44px" aria-label="Quitar sugerencias"><b>⌄</b><small>quitar</small></button></div>';
}
function queueSug(){clearTimeout(sugT);sugT=setTimeout(paintSug,140)}

/* ---------- construcción del teclado ---------- */
var ROWS=[["q","w","e","r","t","y","u","i","o","p"],
          ["a","s","d","f","g","h","j","k","l","ñ"],
          ["MAY","z","x","c","v","b","n","m","⌫"],
          ["áéí",",","ESPACIO",".","verso"]];
var NOTES=[["Do","C"],["Re","D"],["Mi","E"],["Fa","F"],["Sol","G"],["La","A"],["Si","B"]];
function keysHtml(){
  if(mode==="solfeo"){
    var durIco={
      redonda:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="14" rx="7" ry="4.6" transform="rotate(-18 12 14)" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
      blanca:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
      negra:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="currentColor"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
      corchea:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8" cy="17" rx="6" ry="4" transform="rotate(-18 8 17)" fill="currentColor"/><path d="M13.6 15.4V4c3.4.6 5.4 2.4 5.6 5.6-1.6-1.8-3.4-2.7-5.6-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      silencio:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4c-4 2.6-6.4 5.4-6.4 8.2 0 2 1.5 3.2 3.4 3.2 2.4 0 4-1.8 4-4 0-1.6-.9-2.8-2.2-3.4L17 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
    return '<div class="krow">'+["redonda","blanca","negra","corchea","silencio"].map(function(v){
             return '<button data-k="dur" data-v="'+v+'" class="dur'+(dur===v?" on":"")+'">'+durIco[v]+'<small>'+v+'</small></button>'}).join("")+'</div>'+
           '<div class="krow">'+NOTES.map(function(n){return '<button data-k="note" data-v="'+n[0]+'" class="note"><b>'+n[0]+'</b><small>'+n[1]+'</small></button>'}).join("")+'</div>'+
           '<div class="krow solrow"><button data-k="alt" data-v="♯" class="'+(alt==="♯"?"on":"")+'">♯</button>'+
           '<button data-k="alt" data-v="♭" class="'+(alt==="♭"?"on":"")+'">♭</button>'+
           '<button data-k="alt" data-v="♮" class="'+(alt==="♮"?"on":"")+'">♮</button>'+
           '<button data-k="oct" data-v="-1" aria-label="Octava menos">−</button><button data-k="octv" class="on" aria-label="Octava">'+oct+'</button><button data-k="oct" data-v="1" aria-label="Octava más">+</button>'+
           '<button data-k="bar" class="bar">compás</button><button data-k="del" aria-label="Borrar">⌫</button><button data-k="verso" class="verso">verso</button></div>';
  }
  return ROWS.map(function(row){
    return '<div class="krow">'+row.map(function(k){
      if(k==="MAY")return '<button data-k="may" class="wide'+(may?" on":"")+'">MAY</button>';
      if(k==="⌫")return '<button data-k="del" class="wide" aria-label="Borrar">⌫</button>';
      if(k==="áéí")return '<button data-k="acc" class="acc'+(acc?" on":"")+'">á é í</button>';
      if(k==="ESPACIO")return '<button data-k="space" class="space"><span class="wm2">Lyricist</span></button>';
      if(k==="verso")return '<button data-k="verso" class="verso">verso</button>';
      var ch=acc&&"aeiou".indexOf(k)>-1?"áéíóú"["aeiou".indexOf(k)]:k;
      if(may)ch=ch.toUpperCase();
      return '<button data-k="ch" data-v="'+esc(ch)+'"'+(k==="ñ"?' class="acc"':"")+'>'+esc(ch)+'</button>';
    }).join("")+'</div>';
  }).join("");
}
function toolsHtml(){
  var t=[["tags","Estructura"],["rhyme","Rimas"],["voz","Voz"],["solfeo","Solfeo"],["iphone","iPhone"]];
  return '<div class="tools">'+t.map(function(x){
    var hot=(x[0]==="solfeo"&&mode==="solfeo");
    return '<button data-k="tool" data-v="'+x[0]+'" class="'+(hot?"on":"")+'">'+x[1]+'</button>';
  }).join("")+'</div>';
}
function fitDock(){if(dock&&!dock.hidden)document.documentElement.style.setProperty("--lkbh",dock.offsetHeight+"px")}
function paint(){
  if(!dock)return;
  dock.innerHTML='<div class="sugwrap"></div>'+toolsHtml()+'<div class="keys">'+keysHtml()+'</div>';
  paintSug();fitDock();
}
function setOn(v){
  on=v;saveOn();
  var x=ta();
  document.body.classList.toggle("lkb-on",on&&!!x);
  if(dock)dock.hidden=!(on&&x);
  if(x){
    if(on){x.setAttribute("inputmode","none");x.setAttribute("autocomplete","off")}
    else x.removeAttribute("inputmode");
  }
  var b=document.getElementById("lkb-toggle");
  if(b){b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false")}
  if(on){paint();requestAnimationFrame(fitDock)}else document.documentElement.style.removeProperty("--lkbh");
}
function build(){
  if(dock)return;
  dock=document.createElement("div");dock.id="lkb";dock.hidden=true;
  dock.setAttribute("role","group");dock.setAttribute("aria-label","Teclado de Lyricist");
  document.body.appendChild(dock);
  dock.addEventListener("pointerdown",function(e){e.preventDefault()});
  dock.addEventListener("click",function(e){
    var b=e.target.closest("[data-k]");if(!b)return;
    var k=b.dataset.k,v=b.dataset.v||"";buzz();
    if(k==="ch"){insert(v);if(acc){acc=false;paint()}if(may){may=false;paint()}}
    else if(k==="sug"){insert(v+" ")}
    else if(k==="space")insert(" ");
    else if(k==="verso")insert("\n");
    else if(k==="del")del();
    else if(k==="may"){may=!may;paint()}
    else if(k==="acc"){acc=!acc;paint()}
    else if(k==="hidrimas"){showRimas=false;try{localStorage.setItem(LSR,"0")}catch(e2){}paintSug()}
    else if(k==="showrimas"){showRimas=true;try{localStorage.setItem(LSR,"1")}catch(e2){}paintSug()}
    else if(k==="back"){mode="letras";paint()}
    else if(k==="dur"){dur=dur===v?"":v;paint()}
    else if(k==="alt"){alt=alt===v?"":v;paint()}
    else if(k==="oct"){oct=Math.max(1,Math.min(7,oct+(+v)));paint()}
    else if(k==="note"){var x2=ta(),pre=x2?x2.textContent.slice(0,x2.selectionStart||0):"";insert((pre&&!/\s$/.test(pre)?" ":"")+v+alt+oct+(dur?" "+dur:"")+" ");alt="";paint()}
    else if(k==="bar")insert("| ");
    else if(k==="tool"){
      if(v==="iphone"){setOn(false);var x=ta();if(x)x.focus()}
      else if(v==="solfeo"){mode=mode==="solfeo"?"letras":"solfeo";paint()}
      else if(v==="voz"){var tb=document.querySelector('[data-a="takes"]');if(tb)tb.click()}
      else{var pb=document.querySelector('[data-a="pn"][data-v="'+v+'"]');if(pb)pb.click();queueLights()}
    }
  });
}

/* ---------- paneles-dispositivo: luces con sentido ---------- */
function addLed(el){if(el&&!el.querySelector(".led2")){var i=document.createElement("i");i.className="led2";el.appendChild(i)}}
function activeSection(){
  var x=ta();if(!x)return"";
  var upTo=x.textContent.slice(0,x.selectionStart||0).split("\n"),cur="";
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
function queueLights(){clearTimeout(lightT);lightT=setTimeout(lights,120)}
function dressPanels(){
  /* Hojas: primera línea de cada hoja, como un cuaderno */
  try{
    if(typeof song==="function"){
      var s=song();
      document.querySelectorAll("#p-sheets .sht[data-v]").forEach(function(el){
        var sh=s.sheets[+el.dataset.v];if(!sh||el.querySelector(".first"))return;
        var first=(sh.text||"").split("\n").filter(function(l){return l.trim()&&l.trim()[0]!=="["})[0]||"en blanco";
        var sp=document.createElement("span");sp.className="first";sp.textContent=first;
        el.appendChild(sp);
      });
    }
  }catch(e){}
  /* Texto: cinta de Word, grupos Fuente y Párrafo dentro de su tarjeta */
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


/* Ajustes del teclado: vibración, persistente */
function dressSettings(){
  var sel=document.querySelector('select[data-c="lang"]');
  if(!sel||document.getElementById("lkb-set"))return;
  var card=sel.closest(".card")||sel.parentElement;
  var d=document.createElement("div");d.className="card lkb-set";d.id="lkb-set";
  function seg(name,opts,cur){return '<div class="row" role="group" aria-label="'+name+'">'+opts.map(function(o){return '<button class="pill'+(cur===o[0]?" on":"")+'" data-lkbset="'+name+'" data-v="'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'}
  d.innerHTML="<h3>Teclado de Lyricist</h3>"+
    '<p class="mut">Vibración al teclear</p>'+seg("vib",[["no","No"],["suave","Suave"],["media","Media"],["fuerte","Fuerte"]],vib);
  card.parentElement.insertBefore(d,card.nextSibling);
  d.addEventListener("click",function(e){
    var b=e.target.closest("[data-lkbset]");if(!b)return;
    if(b.dataset.lkbset==="vib"){vib=b.dataset.v;try{localStorage.setItem(LSV,vib)}catch(e2){}buzz()}
    d.remove();dressSettings();
  });
}
/* ---------- enganche con el editor ---------- */
function hook(){
  var x=ta();
  var bar=document.querySelector(".stk .pr");
  if(x&&bar&&!document.getElementById("lkb-toggle")){
    var b=document.createElement("button");
    b.id="lkb-toggle";b.className="pill lb";b.type="button";
    b.setAttribute("aria-label","Teclado de Lyricist");
    b.innerHTML='<span aria-hidden="true" style="font-size:1.05rem;line-height:1">⌨</span><small class="t">Teclado</small>';
    b.addEventListener("click",function(){setOn(!on);if(on)focusTa()});
    bar.appendChild(b);
  }
  if(x&&!x._lkb){
    x._lkb=1;
    x.addEventListener("focus",function(){if(on){build();setOn(true);queueSug()}});
    x.addEventListener("input",function(){queueSug();queueLights()});
  }
  if(x){build();setOn(on);dressPanels()}
  else{document.body.classList.remove("lkb-on");if(dock)dock.hidden=true}
}
var mo=new MutationObserver(function(){if(ta()&&(!document.getElementById("lkb-toggle")||document.querySelector("#p-rhyme .rc:not(:has(.led2))")||document.querySelector("#p-style .fbar:not(:has(.grp))")))hook();else queueLights()});
setInterval(dressSettings,1200);dressSettings();
mo.observe(document.getElementById("app")||document.body,{childList:true,subtree:true});
document.addEventListener("selectionchange",function(){if(on)queueSug();queueLights()});
hook();
})();
