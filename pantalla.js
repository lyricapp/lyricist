/* ===== Pantallas de equipo: puntos de luz =====
   <led-t>88</led-t> escribe su texto con una letra de 5×7 puntos. Es vectorial y toma el color del texto, así que sirve en
   cualquier tamaño y tema. Solo para lo que de verdad es la pantalla de un aparato.
   g="27x11": rejilla entera, con los puntos apagados a la vista · x="2": letra al doble · esc="-12": escala de afinación (de −50 a 50)
   golpe="1/4": los golpes del compás. Si falta una letra (o este archivo), se lee el texto normal. */
"use strict";
(()=>{
if(!window.customElements||customElements.get("led-t"))return;
const G={};const pon=(s,w)=>s.trim().split(/\s+/).forEach(q=>{const c=q[0],h=q.slice(1);G[c]={w,f:h.match(/../g).map(v=>parseInt(v,16))}});
pon("00e11111111110e 1040c040404040e 20e11010204081f 31f02040201110e 402060a121f0202 51f101e0101110e 60608101e11110e 71f010204080808 80e11110e11110e 90e11110f01020c A0e11111f111111 B1e11111e11111e C0e11101010110e D1e11111111111e E1f10101e10101f F1f10101e101010 G0e11101711110e L1010101010101f M111b1515111111 R1e11111e141211 S0f10100e01011e a00000e010f110f e00000e111f100e m00001a15151515 o00000e1111110e ♯0a0a1f0a1f0a0a #0a0a1f0a1f0a0a b10101e1111111e d01010f1111110f u0000111111110f t04041f04040403 s00000f100e011e +0004041f040400 %18190204081303 ∞00000a150a0000",5);
pon("i02000602020207 l06020202020207 ♭04040406050506 –00000007000000 −00000007000000 -00000007000000 /01010202020404",3);pon(":00000100010000 .00000000000001",1);G[" "]={w:2,f:[0,0,0,0,0,0,0]};
window.LEDG=G;const R=.4,pt=(x,y)=>`M${x+.5-R} ${y+.5}a${R} ${R} 0 1 0 ${2*R} 0a${R} ${R} 0 1 0 ${-2*R} 0`;let nid=0;const CSS="<style>:host{display:inline-block;line-height:0;direction:ltr}svg{display:block;width:calc(var(--c)*var(--ld,2px));height:calc(var(--f)*var(--ld,2px));fill:currentColor;overflow:visible}path{stroke:currentColor;stroke-width:var(--lg,0)}</style>";
class Led extends HTMLElement{
 static get observedAttributes(){return["esc","golpe","g","x"]}
 constructor(){super();this.attachShadow({mode:"open"})}
 connectedCallback(){if(!this.o){this.o=new MutationObserver(()=>this.pinta())}this.o.observe(this,{childList:true,characterData:true,subtree:true});this.pinta()}
 disconnectedCallback(){this.o&&this.o.disconnect()}
 attributeChangedCallback(){if(this.isConnected)this.pinta()}
 pinta(){const t=this.textContent.trim(),e=this.getAttribute("esc"),b=this.getAttribute("golpe"),k=[t,e,b].join("|");if(k===this.k)return;this.k=k;const S=this.shadowRoot,L=[...t].map(c=>G[c]);
  this.setAttribute("role","img");this.setAttribute("aria-label",t);
  if(L.some(q=>!q)){let s=S.querySelector("slot");if(!s){S.innerHTML="<style>:host{display:inline-block}</style><slot></slot>";this.sv=null}return}
  const m=+this.getAttribute("x")||1,w=(L.reduce((a,q)=>a+q.w+1,0)-1)*m,g=(this.getAttribute("g")||"").split("x").map(Number),C=g[0]||Math.max(1,w),F=g[1]||7*m,abajo=e!=null||b!=null?5:0;
  let x=Math.round((C-w)/2),y0=Math.floor((F-abajo-7*m)/2),d="";
  for(const q of L){for(let j=0;j<7;j++)for(let i=0;i<q.w;i++)if(q.f[j]>>(q.w-1-i)&1)for(let u=0;u<m;u++)for(let v=0;v<m;v++)d+=pt(x+i*m+u,y0+j*m+v);x+=(q.w+1)*m}
  let me="";const y=F-4;
  if(e!=null){const md=C>>1,M=md-2;for(let s=-5;s<=5;s++)me+=pt(md+Math.round(s/5*M),F-2);me+=pt(md,F-3);if(e!==""){const p=Math.round(Math.max(-50,Math.min(50,+e))/50*M),z=Math.sign(p);for(let i=0;i<=Math.abs(p);i++)d+=pt(md+z*i,y-1)+pt(md+z*i,y);d+=pt(md+p,y-2)}}
  if(b!=null){const[n,T]=b.split("/").map(Number),A=Math.min(7,Math.floor((C-4)/T)-2),x0=Math.round((C-T*(A+2)+2)/2);for(let i=0;i<T;i++)for(let u=0;u<A;u++){const o=pt(x0+i*(A+2)+u,y)+(i===0||i===n-1?pt(x0+i*(A+2)+u,y+1):"");if(i===n-1)d+=o;else me+=o}}
  let v=this.sv;if(!v||v.C!==C||v.F!==F){const id="p"+ ++nid;S.innerHTML=CSS+`<svg viewBox="0 0 ${C} ${F}" aria-hidden="true" style="--c:${C};--f:${F}">${g[0]?`<defs><pattern id="${id}" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r="${R}"/></pattern></defs><rect width="${C}" height="${F}" fill="url(#${id})" opacity=".085"/>`:""}<path opacity=".34"/><path/></svg>`;const P=S.querySelectorAll("path");v=this.sv={C,F,m:P[0],d:P[1]}}
  v.m.setAttribute("d",me);v.d.setAttribute("d",d)}}
customElements.define("led-t",Led);
})();
