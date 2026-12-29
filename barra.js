/* Material de la barra (opcional; de fábrica, nogal): bajo el mismo cristal y el mismo cromo, la madera de la barra pasa a ser terciopelo
   (del color elegido en la vitrina), cuero o negro piano, con los iconos grabados. Las fotos solo se descargan si se elige uno. */
(()=>{const K="lyr-barra",R=document.documentElement,TX={
 t:["Material de la barra","Bar material","导航栏材质","خامة الشريط","Bahan bilah","Matière de la barre"],
 d:["Bajo el cristal, con los iconos grabados. El terciopelo usa el color de tu vitrina.","Under the glass, with engraved icons. Velvet uses your showcase color.","置于玻璃之下，图标为压印效果。天鹅绒使用你展示柜的颜色。","تحت الزجاج بأيقونات محفورة. يأخذ المخمل لون خزانة العرض لديك.","Di bawah kaca, dengan ikon berukir. Beludru memakai warna etalase Anda.","Sous le verre, avec des icônes gravées. Le velours prend la couleur de votre vitrine."],
 nogal:["Nogal","Walnut","胡桃木","خشب الجوز","Kenari","Noyer"],
 terciopelo:["Terciopelo","Velvet","天鹅绒","مخمل","Beludru","Velours"],
 cuero:["Cuero","Leather","皮革","جلد","Kulit","Cuir"],
 piano:["Negro piano","Piano black","钢琴黑","أسود البيانو","Hitam piano","Noir piano"],
 no:["No se ha podido cargar. Prueba con conexión.","Couldn’t load it. Try again online.","无法加载，请联网后重试。","تعذّر التحميل. حاول مع اتصال بالإنترنت.","Gagal memuat. Coba lagi saat daring.","Chargement impossible. Réessayez en ligne."]};
const MT=["nogal","terciopelo","cuero","piano"];let mat="nogal";try{const v=localStorage.getItem(K);if(MT.includes(v))mat=v}catch(e){}
/* el reproductor recibe por dentro un poco del color de la tela: una capa entre la madera y los iconos, siempre detrás del cristal */
const amb=()=>{const b=document.querySelector("#player .lqp");if(b&&!b.querySelector(":scope>.lqamb")){b.insertAdjacentHTML("afterbegin",'<i class="lqamb" aria-hidden="true"></i><i class="lqamb som" aria-hidden="true"></i>')}};
/* la barra no cambia hasta tener las fotos listas: así los iconos nunca faltan. Si no llegan (sin conexión), se queda como estaba */
const FT={},trae=c=>FT[c]||(FT[c]=Promise.all(["tela","sello","lampara"].map(k=>{const i=new Image;i.src=`./tex-${k}${c}-v1.webp`;return i.decode()})).catch(e=>{delete FT[c];throw e}));
const pon=c=>{if((R.dataset.barra||"")===c)return;if(c){amb();R.dataset.barra=c}else delete R.dataset.barra};
const quiere=()=>mat==="nogal"?"":mat==="terciopelo"?texSaved():mat,pinta=av=>{const c=quiere();document.querySelectorAll(".brm").forEach(b=>{b.dataset.vel=texSaved()});if(!c)pon("");else if(R.dataset.barra!==c)trae(c).then(()=>{if(quiere()===c)pon(c)},()=>{if(av&&quiere()===c)msg(barra.txt("no"))})};
addEventListener("online",()=>pinta());
window.barra={mat:()=>mat,pinta,txt:k=>TX[k][L]||TX[k][0],
 card:()=>`<div class="card brm" data-vel="${texSaved()}"><b>${barra.txt("t")}</b><small>${barra.txt("d")}</small><div class="brg" role="group" aria-label="${esc(barra.txt("t"))}">${MT.map(m=>`<button type="button" class="brb" data-a="barra" data-v="${m}" aria-pressed="${m===mat}"><i></i><span>${barra.txt(m)}</span></button>`).join("")}</div></div>`};
A.barra=(id,v)=>{if(!MT.includes(v)||v===mat)return;mat=v;try{v==="nogal"?localStorage.removeItem(K):localStorage.setItem(K,v)}catch(e){}pinta(1);
 document.querySelectorAll(".brb").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===mat))};
pinta();addEventListener("load",()=>{if(mat!=="nogal")amb()},{once:true})})();
