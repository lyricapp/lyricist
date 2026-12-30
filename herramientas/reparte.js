/* Reparte las reglas cuyo último tramo es «:is(a,b,c)» en una por pieza, con la MISMA prioridad exacta.
   Un :is() con varias piezas obliga al navegador a probar la regla en todos los elementos de la página; con una sola, solo mira los que tienen esa clase.
   Uso: node reparte.js entrada.css salida.css [mínimo de piezas] */
const fs=require('fs'),postcss=require('postcss'),SP=require('postcss-selector-parser'); /* npm i postcss postcss-selector-parser, fuera del repositorio */
const mas=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],may=(a,b)=>a[0]!==b[0]?a[0]>b[0]:a[1]!==b[1]?a[1]>b[1]:a[2]>b[2];
const PE=/^::|^:(before|after|first-line|first-letter)$/i;
function esp(n){ // prioridad de un selector (o de una pieza)
 if(n.type==='selector')return n.nodes.reduce((s,x)=>mas(s,esp(x)),[0,0,0]);
 if(n.type==='id')return[1,0,0];if(n.type==='class'||n.type==='attribute')return[0,1,0];if(n.type==='tag')return[0,0,1];
 if(n.type==='pseudo'){if(PE.test(n.value))return[0,0,1];if(/^:where$/i.test(n.value))return[0,0,0];if(/^:(is|not|has|matches|-webkit-any)$/i.test(n.value))return n.nodes.map(esp).reduce((a,b)=>may(b,a)?b:a,[0,0,0]);if(/^:nth-(last-)?child$/i.test(n.value)&&/ of /.test(String(n)))throw Error('nth of');return[0,1,0]}
 return[0,0,0]}
const relleno=([a,b,c])=>a+b+c?`:not(${c?Array(c).fill('_z').join(' '):''}${'#_z'.repeat(a)}${'._z'.repeat(b)})`:'';
/* las clases por las que puede acabar una pieza: «.a .b» → .b · «.a>:is(.b,.c)» → .b y .c */
function ultimas(it){const N=it.nodes;let i=N.length-1;while(i>=0&&N[i].type!=='combinator')i--;const c=N.slice(i+1),d=c.find(n=>n.type==='id')||c.find(n=>n.type==='class')||c.find(n=>n.type==='tag');if(d)return[String(d).trim()];const p=c.find(n=>n.type==='pseudo'&&/^:is$/i.test(n.value));return p?p.nodes.flatMap(ultimas):['']}
const st={reglas:0,sel:0,sale:0};
function parte(sel){const root=SP().astSync(sel),out=[];
 for(const s of root.nodes){const N=s.nodes;let i=N.length-1;while(i>=0&&N[i].type!=='combinator')i--;const comp=N.slice(i+1),is=comp.filter(n=>n.type==='pseudo'&&/^:is$/i.test(n.value));
  if(is.length!==1||comp.some(n=>n.type==='class'||n.type==='id'||n.type==='tag')||is[0].nodes.length<2){out.push(String(s).trim());continue}
  const L=is[0].nodes,M=esp(is[0]);st.sel++;
  const antes=N.slice(0,i+1).map(String).join('').replace(/^\s+/,''),resto=comp.filter(n=>n!==is[0]).map(String).join('').trim();
  for(const it of L){const t=String(it).trim(),simple=!it.nodes.some(n=>n.type==='combinator'),e=esp(it);let q;
   if(simple&&e.join()===M.join())q=[t+resto];
   else{ /* se deja a la vista la clase del último tramo, que es por donde busca el navegador, y se descuenta de lo que falta */
    const V=[];for(const cl of ultimas(it)){const m=M.slice(),k=/^#/.test(cl)?0:/^\./.test(cl)?1:2;if(cl&&m[k]>0){m[k]--;V.push((k===2?cl:'')+(cl===t?'':`:where(${t})`)+(k===2?'':cl)+relleno(m)+resto)}else{V.length=0;V.push(`:where(${t})${relleno(M)}${resto}`);break}}
    q=V}
   /* un elemento con pseudo-elemento: lo que sobra va antes de él */
   for(const x of q)out.push(antes+x)}}
 return out}
module.exports={parte,esp};
function hoja(y){const R=postcss.parse(y);R.walkRules(r=>{if(r.parent.type==='atrule'&&/keyframes/.test(r.parent.name)||!/:is\(/i.test(r.selector))return;const p=parte(r.selector);if(p.length>SP().astSync(r.selector).nodes.length)r.selector=p.join(',')});return R.toString()}
if(require.main===module){const [,,a,b]=process.argv;const css=fs.readFileSync(a,'utf8');if(/html$/.test(a)){fs.writeFileSync(b,css.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g,(m,x,y,z)=>y.includes(':is(')&&!/puertacss/.test(x)?x+hoja(y)+z:m));console.log(a,st);process.exit()}
 const R=postcss.parse(css);let k=0;
 R.walkRules(r=>{if(r.parent.type==='atrule'&&/keyframes/.test(r.parent.name))return;if(!/:is\(/i.test(r.selector))return;const p=parte(r.selector),v=p.join(',');if(p.length>SP().astSync(r.selector).nodes.length){r.selector=v;k++;st.sale+=p.length}});
 fs.writeFileSync(b,R.toString());console.log(a,'reglas',k,'selectores',st.sel,'→',st.sale,css.length>>10,'→',R.toString().length>>10,'KB')}
