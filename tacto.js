(function(){
var LS="lyricist-vibra",on=true;try{on=localStorage.getItem(LS)!=="0"}catch(e){}
var TACT=navigator.maxTouchPoints>0&&matchMedia("(pointer:coarse)").matches;
var AND=TACT&&!!navigator.vibrate,IOS=TACT&&!AND&&"switch" in HTMLInputElement.prototype;
var R={tecla:7,toque:10,firme:14,paso:5,ok:[10,55,18],mal:[26,70,26]};
window.hap=function(k){if(!on||!AND||document.hidden)return;try{navigator.vibrate(R[k]||R.toque)}catch(e){}};
window.tacto={hay:AND||IOS,on:function(){return on},set:function(v){on=!!v;try{localStorage.setItem(LS,on?"1":"0")}catch(e){}
  if(!on)document.querySelectorAll("l-h").forEach(function(x){x.remove()});else hap("toque")},teclas:function(){}};
var SEL='button,[role="button"],[role="switch"],[role="tab"],[role="option"],[role="menuitem"],[role="checkbox"],[data-a]',
    NO='label,a[href],summary,select,input,textarea,canvas,iframe,[contenteditable="true"],[role="slider"],[disabled],[aria-disabled="true"]';
function pieza(t){
  if(!t||!t.closest)return null;var b=t.closest(SEL);
  if(!b||t.closest(NO)||b.matches(".scr,.mo,.menu")||(b.type==="submit"&&b.form))return null;
  return b}
if(AND)document.addEventListener("click",function(e){
  if(e.isTrusted&&!e.target.closest("#lkb .keys")&&pieza(e.target))hap("toque")},true);
if(!IOS)return;
var TODO="position:absolute;top:0;left:0;width:100%;height:100%;margin:0;";
customElements.define("l-h",class extends HTMLElement{connectedCallback(){
  if(this.shadowRoot)return;var d=this.hasAttribute("k"),r=this.attachShadow({mode:"open"});
  r.innerHTML="<style>:host{position:absolute;top:0;left:0;right:0;bottom:0;display:block;z-index:9}label{"+TODO+"display:block}input{"+
    (d?TODO:"position:absolute;top:0;left:0;width:1px;height:1px;margin:0;pointer-events:none;")+"opacity:.01}</style>"+
    (d?'<input type="checkbox" switch>':'<label><input type="checkbox" switch></label>');
  if(!d)r.querySelector("input").addEventListener("click",function(e){e.stopPropagation()})}});
window.addEventListener("click",function(e){var p=e.composedPath()[0];
  if(p&&p.tagName==="INPUT"&&p.parentNode&&p.parentNode.tagName==="LABEL"&&p.getRootNode().host&&p.getRootNode().host.tagName==="L-H")e.stopImmediatePropagation()},true);
var cur=null,x0=0,y0=0,qt=0;
function quita(){clearTimeout(qt);if(cur){cur.remove();cur=null}}
document.addEventListener("touchstart",function(e){
  quita();if(!on||e.touches.length!==1)return;
  var t=e.target;if(t.nodeType!==1)t=t.parentElement;
  while(t&&!(t instanceof HTMLElement))t=t.parentElement;
  if(!t||t.closest("l-h")||t.closest("#lkb .keys"))return;var b=pieza(t);if(!b)return;
  var h=document.createElement("l-h");h.setAttribute("aria-hidden","true");
  h.style.cssText="position:absolute!important;display:block!important;z-index:9!important;margin:0!important;padding:0!important;border:0!important;flex:none!important;max-width:none!important;transform:none!important;right:auto;bottom:auto;width:1px;height:1px";
  t.insertBefore(h,t.childElementCount>1?t.lastElementChild:null);
  var q=b.getBoundingClientRect(),r=h.getBoundingClientRect();
  h.style.left=(q.left-r.left)+"px";h.style.top=(q.top-r.top)+"px";h.style.width=q.width+"px";h.style.height=q.height+"px";
  cur=h;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{capture:true,passive:true});
document.addEventListener("touchmove",function(e){if(!cur)return;var p=e.touches[0];
  if(e.touches.length>1||Math.abs(p.clientX-x0)>8||Math.abs(p.clientY-y0)>8)quita()},{capture:true,passive:true});
document.addEventListener("touchcancel",quita,{capture:true,passive:true});
document.addEventListener("touchend",function(){if(cur){clearTimeout(qt);qt=setTimeout(quita,600)}},{capture:true,passive:true});
tacto.teclas=function(box){if(!on||!box)return;box.querySelectorAll("[data-k]").forEach(function(b){
  if(b.lastElementChild&&b.lastElementChild.tagName==="L-H")return;
  var h=document.createElement("l-h");h.setAttribute("k","");h.setAttribute("aria-hidden","true");b.appendChild(h)})};
})();
