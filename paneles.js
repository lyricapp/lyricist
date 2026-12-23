/* Paneles-dispositivo del editor y solfeo como desplegable.
   Sin teclado propio: escribe el teclado del móvil y nada se pelea
   con él ni consume recursos de más. Cada luz marca un estado real
   (sección activa, rima ya usada, hoja abierta) o no está.
   Todo redondeado y dentro de su tarjeta. */
(function(){
"use strict";
var oct=4,dur="",alt="",savedRange=null;
function ta(){return document.getElementById("ta")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* Inserta en el cursor guardado sin robar el foco: el teclado del
   móvil sigue siendo el único y no se abre ni se cierra por esto. */
function insert(txt){
  var x=ta();if(!x)return;
  var r=savedRange;
  if(!r||!x.contains(r.startContainer)){
    r=document.createRange();r.selectNodeContents(x);r.collapse(false);
  }
  r.deleteContents();
  var node=document.createTextNode(txt);
  r.insertNode(node);
  r.setStartAfter(node);r.collapse(true);
  savedRange=r.cloneRange();
  try{x.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:txt}))}catch(e){}
  queueLights();
}
function del(){
  var x=ta();if(!x||!savedRange)return;
  var r=savedRange.cloneRange();
  if(r.collapsed){
    if(r.startOffset>0&&r.startContainer.nodeType===3)r.setStart(r.startContainer,r.startOffset-1);
    else return;
  }
  r.deleteContents();r.collapse(true);savedRange=r.cloneRange();
  try{x.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"deleteContentBackward"}))}catch(e){}
  queueLights();
}

/* ---------- solfeo como desplegable compacto ---------- */
var NOTES=[["Do","C"],["Re","D"],["Mi","E"],["Fa","F"],["Sol","G"],["La","A"],["Si","B"]];
var DUR_ICO={
  redonda:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="14" rx="7" ry="4.6" transform="rotate(-18 12 14)" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  blanca:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  negra:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="17" rx="6" ry="4" transform="rotate(-18 9 17)" fill="currentColor"/><path d="M14.6 15.4V4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  corchea:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8" cy="17" rx="6" ry="4" transform="rotate(-18 8 17)" fill="currentColor"/><path d="M13.6 15.4V4c3.4.6 5.4 2.4 5.6 5.6-1.6-1.8-3.4-2.7-5.6-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  silencio:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4c-4 2.6-6.4 5.4-6.4 8.2 0 2 1.5 3.2 3.4 3.2 2.4 0 4-1.8 4-4 0-1.6-.9-2.8-2.2-3.4L17 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
function solfeoHtml(){
  return '<div class="krow">'+["redonda","blanca","negra","corchea","silencio"].map(function(v){
           return '<button data-k="dur" data-v="'+v+'" class="dur'+(dur===v?" on":"")+'">'+DUR_ICO[v]+'<small>'+v+'</small></button>'}).join("")+'</div>'+
         '<div class="krow">'+NOTES.map(function(n){return '<button data-k="note" data-v="'+n[0]+'" class="note"><b>'+n[0]+'</b><small>'+n[1]+'</small></button>'}).join("")+'</div>'+
         '<div class="krow solrow"><button data-k="alt" data-v="♯" class="'+(alt==="♯"?"on":"")+'">♯</button>'+
         '<button data-k="alt" data-v="♭" class="'+(alt==="♭"?"on":"")+'">♭</button>'+
         '<button data-k="alt" data-v="♮" class="'+(alt==="♮"?"on":"")+'">♮</button>'+
         '<button data-k="oct" data-v="-1" aria-label="Octava menos">−</button><button class="on" aria-label="Octava">'+oct+'</button><button data-k="oct" data-v="1" aria-label="Octava más">+</button>'+
         '<button data-k="bar" class="bar">compás</button><button data-k="del" aria-label="Borrar">⌫</button></div>';
}
function buildSolfeo(bar){
  if(document.getElementById("p-solfeo"))return;
  var b=document.createElement("button");
  b.id="solfeo-toggle";b.className="pill lb";b.type="button";
  b.setAttribute("aria-label","Solfeo");b.setAttribute("aria-pressed","false");
  b.innerHTML='<span aria-hidden="true" style="font-size:1.05rem;line-height:1">♪</span><small class="t">Solfeo</small>';
  bar.appendChild(b);
  var p=document.createElement("div");
  p.className="pnl";p.id="p-solfeo";p.hidden=true;p.innerHTML=solfeoHtml();
  bar.parentElement.appendChild(p);
  b.addEventListener("click",function(){
    var open=p.hidden;
    document.querySelectorAll(".pnl").forEach(function(x){x.hidden=true});
    p.hidden=!open;
    b.classList.toggle("on",open);
    b.setAttribute("aria-pressed",open?"true":"false");
  });
  /* Sin robar el foco al texto: el teclado del móvil manda. */
  p.addEventListener("pointerdown",function(e){e.preventDefault()});
  p.addEventListener("click",function(e){
    var btn=e.target.closest("[data-k]");if(!btn)return;
    var k=btn.dataset.k,v=btn.dataset.v||"";
    if(k==="dur"){dur=dur===v?"":v;p.innerHTML=solfeoHtml()}
    else if(k==="alt"){alt=alt===v?"":v;p.innerHTML=solfeoHtml()}
    else if(k==="oct"){oct=Math.max(1,Math.min(7,oct+(+v)));p.innerHTML=solfeoHtml()}
    else if(k==="note"){
      var x=ta(),pre="";
      if(x&&savedRange&&x.contains(savedRange.startContainer)){
        var r=document.createRange();r.selectNodeContents(x);
        r.setEnd(savedRange.startContainer,savedRange.startOffset);pre=r.toString();
      }
      insert((pre&&!/\s$/.test(pre)?" ":"")+v+alt+oct+(dur?" "+dur:"")+" ");
      alt="";p.innerHTML=solfeoHtml();
    }
    else if(k==="bar")insert("| ");
    else if(k==="del")del();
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

/* ---------- enganche con el editor ---------- */
function hook(){
  var x=ta(),bar=document.querySelector(".stk .pr");
  if(x&&bar)buildSolfeo(bar);
  if(x&&!x._pnl){
    x._pnl=1;
    x.addEventListener("input",queueLights);
  }
  if(x)dressPanels();
}
var mo=new MutationObserver(function(){
  if(ta()&&(!document.getElementById("p-solfeo")||document.querySelector("#p-rhyme .rc:not(:has(.led2))")||document.querySelector("#p-style .fbar:not(:has(.grp))")))hook();
  else queueLights();
});
mo.observe(document.getElementById("app")||document.body,{childList:true,subtree:true});
document.addEventListener("selectionchange",function(){
  var x=ta(),s=getSelection();
  if(x&&s&&s.rangeCount&&x.contains(s.getRangeAt(0).startContainer))
    savedRange=s.getRangeAt(0).cloneRange();
  queueLights();
});
hook();
})();
