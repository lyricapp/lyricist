// Rehace el estilo de arranque (#puertacss, en index.html) después de tocar la puerta en improvements.css:
//   node herramientas/puerta.js
// Saca de las hojas de estilo solo lo que usa la puerta de entrada, con el texto original y en su orden
const {chromium}=require('playwright'),fs=require('fs'),R=require('path').join(__dirname,'..')+'/';
const HOJAS=[['improvements.css',''],['horizontal.css','(orientation:landscape) and (min-width:560px) and (max-height:520px)'],...'teclado productor letra avisos comenta llamada ideas ventas strikes guia eco banner equipo'.split(' ').map(n=>[n+'.css',''])];
function parte(s){s=s.replace(/\/\*[\s\S]*?\*\//g,'');const o=[];let i=0;while(i<s.length){let j=i,q='',p=0;for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c===q)q='';continue}if(c==='"'||c==="'")q=c;else if(c==='(')p++;else if(c===')')p--;else if(!p&&(c==='{'||c===';'))break}
 if(j>=s.length)break;const h=s.slice(i,j).trim();if(s[j]===';'){i=j+1;continue}let n=1,k=j+1;q='';for(;k<s.length&&n;k++){const c=s[k];if(q){if(c==='\\')k++;else if(c===q)q='';continue}if(c==='"'||c==="'")q=c;else if(c==='{')n++;else if(c==='}')n--}
 o.push([h,s.slice(j+1,k-1)]);i=k}return o}
const sel=h=>{const o=[];let p=0,a=0;for(let i=0;i<=h.length;i++){const c=h[i];if(c==='('||c==='[')p++;else if(c===')'||c===']')p--;else if((c===','&&!p)||i===h.length){o.push(h.slice(a,i).trim());a=i+1}}return o};
(async()=>{const b=await chromium.launch(),p=await b.newPage({javaScriptEnabled:true});const H=fs.readFileSync(R+'index.html','utf8');const i=H.indexOf('<div id="gate"'),f=H.indexOf('\n</div>\n',i)+7;const cuerpo=H.slice(i,f);
await p.route('**/*',r=>r.abort());await p.setContent('<!doctype html><html><body>'+cuerpo.replace(/setTimeout\(go,\d+\)/,'0')+'</body></html>',{waitUntil:'commit'});await p.waitForTimeout(500);
await p.evaluate(()=>{const u=document.createElement('div');u.className='uni3';u.innerHTML='<canvas></canvas>'.repeat(4);document.querySelector('.gstars').append(u)});
const T=[];const rec=(rs,hoja)=>rs.map(([h,c])=>{if(/^@(media|supports|layer)/.test(h))return{h,k:rec(parte(c))};if(/^@(-webkit-)?keyframes/.test(h))return{h,c,kf:h.split(/\s+/)[1]};if(h[0]==='@')return{h,c,at:1};const n={h,c,id:T.length};T.push(sel(h));return n});
const A=HOJAS.map(([n,m])=>{const k=rec(parte(fs.readFileSync(R+n,'utf8')));return m?{h:'@media '+m,k}:{h:'',k}});
const cab=rec(parte([...H.slice(0,i).matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')));
const puerta=new Set(await p.evaluate(T=>{const g=document.getElementById('gate'),E=()=>[g,...g.querySelectorAll('*:not(script)')],ok=new Set(),mal=[];const L=T.map(ss=>ss.map(s=>s.replace(/::?(before|after|placeholder|selection|backdrop|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g,'')||'*'));
 for(const th of [null,'dark','light','gray'])for(const st of ['wt','','tot wt','tot','nogl','tot nogl','gl','tot gl','ct','ct cr']){th?document.documentElement.dataset.theme=th:delete document.documentElement.dataset.theme;g.className='gate '+st;const els=E();L.forEach((ss,i)=>{if(ok.has(i))return;for(const s of ss){let r=false;try{r=els.some(e=>e.matches(s))}catch(e){mal.push(s)}if(r){ok.add(i);break}}})}
 return[...ok]},T));
const raiz=new Set(await p.evaluate(T=>T.map((ss,i)=>ss.some(s=>{if(/::?(before|after)/.test(s))return false;const q=s.replace(/\[data-(theme|view)[^\]]*\]/g,'');try{return document.documentElement.matches(q||'*')||document.body.matches(q||'*')}catch(e){return false}})?i:-1).filter(i=>i>=0),T));
/* de html y body solo las variables que la puerta necesita, y lo que se hereda */
const dec=c=>{const o=[];let q='',p=0,a=0;for(let i=0;i<=c.length;i++){const x=c[i];if(q){if(x===q)q='';continue}if(x==='"'||x==="'")q=x;else if(x==='(')p++;else if(x===')')p--;else if((x===';'&&!p)||i===c.length){const d=c.slice(a,i).trim();if(d)o.push(d);a=i+1}}return o};
const vs=c=>[...c.matchAll(/var\(\s*(--[\w-]+)/g)].map(m=>m[1]),pide=new Set(vs(cuerpo)),todas=[];const rco=n=>n.forEach(x=>{if(x.k)rco(x.k);else if(x.id!==undefined){if(puerta.has(x.id))vs(x.c).forEach(v=>pide.add(v));if(raiz.has(x.id)||puerta.has(x.id))todas.push(...dec(x.c).filter(d=>d.startsWith('--')))}else if(x.kf)vs(x.c).forEach(v=>pide.add(v))});rco(cab);rco(A.slice(0,1));rco(A.slice(1));
for(let n=-1;n!==pide.size;){n=pide.size;todas.forEach(d=>{const k=d.slice(0,d.indexOf(':')).trim();if(pide.has(k))vs(d).forEach(v=>pide.add(v))})}
const HER=/^(color|overflow-wrap|font|line-height|letter-spacing|text-|-webkit-text|-webkit-font|direction|word-|visibility|cursor)/;
const ok={has:i=>puerta.has(i)||raiz.has(i),size:puerta.size};
const cuerpoDe=x=>puerta.has(x.id)?x.c.trim():dec(x.c).filter(d=>d.startsWith('--')?pide.has(d.slice(0,d.indexOf(':')).trim()):HER.test(d)).join(';');
let usados='';const pinta=n=>n.map(x=>{if(x.k){const t=pinta(x.k);return t?(x.h?x.h+'{'+t+'}':t):''}if(x.id!==undefined&&ok.has(x.id)){const c=cuerpoDe(x);if(!c)return'';usados+=c+';';return x.h.replace(/\s+/g,' ')+'{'+c.replace(/\s*\n\s*/g,'')+'}'}return''}).join('');
let css=pinta(A);usados+=H.slice(0,i);const ks=[],bus=n=>n.forEach(x=>{if(x.k)bus(x.k);else if(x.kf&&new RegExp('(^|[^\\w-])'+x.kf+'([^\\w-]|$)').test(usados))ks.push(x);else if(x.at&&/^@property/.test(x.h)&&pide.has(x.h.split(/\s+/)[1]))ks.push(x)});bus(A);
css+=ks.map(x=>x.h+'{'+x.c.trim().replace(/\s*\n\s*/g,'')+'}').join('');const m=/(<style id="puertacss">\/\*[^*]*\*\/\n)[\s\S]*?(<\/style>)/;if(!m.test(H)||css.includes('</'))throw new Error('no encuentro #puertacss');fs.writeFileSync(R+'index.html',H.replace(m,(_,a,z)=>a+css+z));
console.log('reglas',ok.size,'de',T.length,'keyframes',ks.length,'KB',css.length/1024|0,'br',require('zlib').brotliCompressSync(css).length/1024|0);await b.close()})()
