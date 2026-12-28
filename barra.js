/* Barra de terciopelo (opcional, apagada de fábrica): bajo el mismo cristal y el mismo cromo, la madera de la barra pasa a ser
   terciopelo del color elegido en la vitrina, con los iconos grabados. Las fotos solo se descargan si el modo está puesto. */
(()=>{const K="lyr-barra",R=document.documentElement,TX={
 t:["Barra de terciopelo","Velvet bar","天鹅绒导航栏","شريط مخملي","Bilah beludru","Barre en velours"],
 d:["Terciopelo bajo el cristal, con los iconos grabados. Usa el color de tu vitrina.","Velvet under the glass, with engraved icons. It uses your showcase color.","玻璃下的天鹅绒与压印图标，颜色与你的展示柜一致。","مخمل تحت الزجاج بأيقونات محفورة، بلون خزانة العرض لديك.","Beludru di bawah kaca dengan ikon berukir. Memakai warna etalase Anda.","Du velours sous le verre, avec des icônes gravées, de la couleur de votre vitrine."]};
let on=false;try{on=localStorage.getItem(K)==="terciopelo"}catch(e){}
/* el reproductor recibe por dentro un poco del color de la tela: una capa entre la madera y los iconos, siempre detrás del cristal */
const amb=()=>{const b=document.querySelector("#player .lqp");if(b&&!b.querySelector(":scope>.lqamb")){const i=document.createElement("i");i.className="lqamb";i.setAttribute("aria-hidden","true");b.prepend(i)}};
/* la barra no cambia hasta tener las fotos listas: así los iconos nunca faltan. Si no llegan (sin conexión), se queda como estaba */
const FT={},trae=c=>FT[c]||(FT[c]=Promise.all(["tela","sello","lampara"].map(k=>{const i=new Image;i.src=`./tex-${k}${c}-v1.webp`;return i.decode()})).catch(e=>{delete FT[c];throw e}));
const pon=c=>{if((R.dataset.barra||"")===c)return;if(c){amb();R.dataset.barra=c}else delete R.dataset.barra};
const quiere=()=>on?texSaved():"",pinta=()=>{const c=quiere();if(!c)pon("");else if(R.dataset.barra!==c)trae(c).then(()=>{if(quiere()===c)pon(c)},()=>{})};
addEventListener("online",pinta);
window.barra={on:()=>on,pinta,txt:k=>TX[k][L]||TX[k][0]};
A.barra=()=>{on=!on;try{on?localStorage.setItem(K,"terciopelo"):localStorage.removeItem(K)}catch(e){}pinta();
 document.querySelectorAll('[data-a="barra"]').forEach(b=>{b.classList.toggle("on",on);b.setAttribute("aria-checked",on)})};
pinta();addEventListener("load",()=>{if(on)amb()},{once:true})})();
