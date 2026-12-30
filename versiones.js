(()=>{
"use strict";
const P={
 h:["Historial de la mezcla","Mix history","混音历史","سجل المزيج","Riwayat mix","Historique du mix","Cronologia del mix"],
 hb:["Historial","History","历史","السجل","Riwayat","Historique","Cronologia"],
 s:["Cada cambio queda guardado. Toca uno para volver a él.","Every change is kept. Tap one to go back to it.","每次更改都会保存。点按即可返回。","يُحفظ كل تغيير. اضغط على واحد للعودة إليه.","Setiap perubahan disimpan. Ketuk salah satu untuk kembali.","Chaque changement est gardé. Touches-en un pour y revenir.","Ogni modifica resta salvata. Toccane una per tornarci."],
 v:["Aún no hay cambios. En cuanto muevas algo, aparecerá aquí.","No changes yet. As soon as you move something, it will show here.","还没有更改。一旦调整，就会显示在这里。","لا تغييرات بعد. ما إن تحرّك شيئًا سيظهر هنا.","Belum ada perubahan. Begitu kamu menggeser sesuatu, akan muncul di sini.","Aucun changement. Dès que tu bouges quelque chose, ça apparaît ici.","Ancora nessuna modifica. Appena sposti qualcosa, apparirà qui."],
 p:["Se guardan todas en tu cuenta, sin caducidad.","All of them are kept in your account, with no expiry.","全部保存在你的账号中，永不过期。","تُحفظ جميعها في حسابك دون انتهاء.","Semuanya disimpan di akunmu, tanpa batas waktu.","Toutes sont gardées dans ton compte, sans expiration.","Tutte restano nel tuo account, senza scadenza."],
 o:["No he podido leer tu cuenta. Estas son las de este dispositivo.","Couldn’t read your account. These are the ones on this device.","无法读取你的账号，以下为本设备上的版本。","تعذّرت قراءة حسابك. هذه نسخ هذا الجهاز.","Tidak bisa membaca akunmu. Ini yang ada di perangkat ini.","Impossible de lire ton compte. Voici celles de cet appareil.","Non riesco a leggere il tuo account. Queste sono quelle di questo dispositivo."],
 m:["Ver anteriores","Show earlier","显示更早","عرض الأقدم","Lihat sebelumnya","Voir les précédentes","Mostra precedenti"],
 n:["Ponle un nombre","Give it a name","起个名字","سمِّها","Beri nama","Donne-lui un nom","Dalle un nome"],
 no:["Nombre guardado","Name saved","名称已保存","حُفظ الاسم","Nama disimpan","Nom enregistré","Nome salvato"],
 ne:["No se ha guardado el nombre. Revisa tu conexión.","The name wasn’t saved. Check your connection.","名称未保存，请检查网络。","لم يُحفظ الاسم. تحقق من اتصالك.","Nama belum tersimpan. Periksa koneksimu.","Le nom n’a pas été enregistré. Vérifie ta connexion.","Il nome non è stato salvato. Controlla la connessione."],
 b1:["1 bloque","1 block","1 个音块","كتلة واحدة","1 blok","1 bloc","1 blocco"],bn:["{n} bloques","{n} blocks","{n} 个音块","{n} كتل","{n} blok","{n} blocs","{n} blocchi"],
 f1:["Falta 1 toma que borraste","1 take you deleted is missing","缺少 1 条已删除的录音","ينقص تسجيل حذفته","1 rekaman yang kamu hapus tidak ada","Il manque 1 prise supprimée","Manca 1 take che hai eliminato"],
 fn:["Faltan {n} tomas que borraste","{n} takes you deleted are missing","缺少 {n} 条已删除的录音","تنقص {n} تسجيلات حذفتها","{n} rekaman yang kamu hapus tidak ada","Il manque {n} prises supprimées","Mancano {n} take che hai eliminato"],
 c:["Cambia","Changes","变化","يتغيّر","Berubah","Change","Cambia"],i:["Igual que ahora","Same as now","与当前相同","مطابق للحالي","Sama seperti sekarang","Identique à maintenant","Uguale ad adesso"],
 cC:["bloques","blocks","音块","الكتل","blok","blocs","blocchi"],cV:["volúmenes","volumes","音量","المستويات","volume","volumes","volumi"],cS:["sonido","sound","音色","الصوت","suara","son","suono"],cP:["pistas","tracks","音轨","المسارات","trek","pistes","tracce"],cR:["velocidad","speed","速度","السرعة","kecepatan","vitesse","velocità"],
 u:["Volver a esta mezcla","Go back to this mix","恢复此混音","العودة إلى هذا المزيج","Kembali ke mix ini","Revenir à ce mix","Torna a questo mix"],ok:["Mezcla recuperada","Mix restored","混音已恢复","استُعيد المزيج","Mix dipulihkan","Mix récupéré","Mix recuperato"],de:["Deshacer","Undo","撤销","تراجع","Urungkan","Annuler","Annulla"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};
const cu=()=>typeof UID!=="undefined"&&UID&&!GUEST?UID:"",elite=()=>!!(cu()&&window.esPro&&esPro()&&window.lgFounder&&lgFounder()),mia=id=>(S.songs||[]).some(s=>s.id===id),kq=()=>NSX+"|~sube",PAG=100;
const mismo=(a,b)=>a.c===b.c&&a.p===b.p&&a.t===b.t;
let va=0,tm=0,ralla=0;
const pide=ms=>{clearTimeout(tm);tm=setTimeout(sube,ms)};
async function sube(){if(va||!elite()||!navigator.onLine||!window.lyricSB)return;va=1;const u=cu(),k=kq();let mas=false;
 try{for(let n=0;n<12;n++){const Q=await histCaja.lee(k)||[];if(!Q.length||cu()!==u)break;
   const b=Q.find(q=>q.b);if(b){const r=await lyricSB.from("versiones").delete().eq("cancion",b.b);if(r.error)throw r.error;await histCaja.cambia(k,L=>L.filter(q=>q.b!==b.b));continue}
   const L=[];let z=0;for(const q of Q){if(L.length&&(L.length>=40||z+q.d.length>3e5))break;L.push(q);z+=q.d.length}
   const r=await lyricSB.rpc("versiones_sube",{p:L});if(r.error&&!/^(22|23)/.test(r.error.code||""))throw r.error;
   await histCaja.cambia(k,A=>A.filter(q=>!L.some(l=>mismo(l,q))));mas=Q.length>L.length}ralla=0}catch(e){ralla++;if(ralla<5)pide(3e4*ralla)}
 va=0;if(mas&&!ralla)pide(500)}
const cola=(k,L)=>histCaja.cambia(k,Q=>{for(const q of L)if(!Q.some(z=>mismo(z,q)))Q.push(q);return Q});
const parte=h=>h.startsWith("m:")?h:"l:"+h,item=(s,h,v)=>({c:s,p:parte(h),t:v.t,d:v.text,...(v.k?{k:true}:{})});
window.verElite=s=>elite()&&(!s||mia(s.id));
window.verSube=(sid,hid,v)=>{if(!elite()||!mia(sid)||!v.text||v.text.length>12e4)return;cola(kq(),[item(sid,hid,v)]).then(()=>pide(4e3))};
window.verBorra=sid=>{if(!elite()||!sid)return;histCaja.cambia(kq(),Q=>Q.filter(q=>q.c!==sid).concat({b:sid})).then(()=>pide(1e3))};
window.verLee=async(sid,hid,antes)=>{if(!elite()||!mia(sid))return null;
 let q=lyricSB.from("versiones").select("t,marca,nombre,dato").eq("cancion",sid).eq("parte",parte(hid));if(antes)q=q.lt("t",antes);
 const r=await q.order("t",{ascending:false}).limit(PAG);if(r.error)throw r.error;
 return{L:r.data.map(v=>({t:+v.t,text:v.dato,k:v.marca?1:0,n:v.nombre||"",nube:1})),mas:r.data.length===PAG}};
window.verSana=(sid,hid,local,nube)=>{if(!elite()||!mia(sid))return;const ya=new Set(nube.L.map(v=>v.t)),fin=nube.mas?Math.min(...ya):0,L=local.filter(v=>v.t>=fin&&!ya.has(v.t)&&v.text&&v.text.length<=12e4).map(v=>item(sid,hid,v));if(L.length)cola(kq(),L).then(()=>pide(1e3))};
window.verPie=k=>x(k||"p");
window.verMas=()=>`<button class="pill hvm" data-a="vrmas">${esc(x("m"))}</button>`;
window.verCampo=v=>`<input class="nt hvi" maxlength="40" value="${esc(v.n||"")}" placeholder="${esc(x("n"))}" aria-label="${esc(x("n"))}" autocomplete="off" enterkeyhint="done" dir="auto">`;
let nom=null;window.verNombrable=(sid,hid,v)=>{nom={sid,hid,v}};
document.addEventListener("change",async e=>{const i=e.target;if(!i.classList||!i.classList.contains("hvi")||!nom)return;const{sid,hid,v}=nom,n=i.value.trim().slice(0,40);if(n===(v.n||""))return;
 try{if(!v.nube){const r=await lyricSB.rpc("versiones_sube",{p:[item(sid,hid,v)]});if(r.error)throw r.error;v.nube=1}
  const r=await lyricSB.rpc("version_nombra",{p_cancion:sid,p_parte:parte(hid),p_t:v.t,p_nombre:n});if(r.error||!r.data)throw r.error||0;v.n=n;msgOk(x("no"))}catch(z){i.value=v.n||"";msgErr(x("ne"))}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("hvi")){e.preventDefault();e.target.blur()}});

let G=null,gt=0,ult={},visto=new Set();
const echa=()=>{clearTimeout(gt);const g=G;G=null;if(!g||ult[g.k]===g.J)return;ult[g.k]=g.J;histCaja.pon(g.s,"m:"+g.b,{t:Date.now(),text:g.J})};
window.mezGuarda=()=>{if(!elite()||!window.mesaFoto)return;const f=mesaFoto();if(!f||!mia(f.s))return;const k=f.s+"|"+f.b;if(G&&G.k!==k)echa();if(!G&&ult[k]===f.J)return;const n=Date.now();G={...f,k,t0:G?G.t0:n};clearTimeout(gt);gt=setTimeout(echa,Math.max(0,Math.min(2e4,G.t0+18e4-n)))};
window.mezAntes=J=>{if(!elite()||!window.mesaFoto)return;const f=mesaFoto();if(!f||!mia(f.s))return;const k=f.s+"|"+f.b;if(visto.has(k))return;visto.add(k);try{const a=JSON.parse(J);if(!a[2])a[2]=JSON.parse(f.J)[2];if(!(a[0].C||[]).length)return;const q=JSON.stringify(a);ult[k]=q;histCaja.pon(f.s,"m:"+f.b,{t:Date.now(),text:q})}catch(e){}};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){echa();clearTimeout(tm);setTimeout(sube,60)}else pide(3e3)});
addEventListener("online",()=>pide(2e3));
{const c0=window.tkCambia;if(c0)window.tkCambia=function(){const r=c0.apply(this,arguments);mezGuarda();return r}}

const canal=(a,l)=>{const q=(a.L||[])[l]||[],D=[1,0,0,l===3?1:0,0,0,0,.5,.5];return D.map((d,i)=>q[i]==null?d:+q[i])},red=v=>Math.round(v*200)/200;
const dif=(A,B)=>{const[a,ab,am]=A,[b,bb,bm]=B,o=[],bl=z=>JSON.stringify((z.C||[]).map(({i,...c})=>Object.keys(c).sort().map(k=>[k,typeof c[k]==="number"?red(c[k]):c[k]])).map(c=>JSON.stringify(c)).sort());
 const ls=[0,1,2,3].concat((a.P||[]).concat(b.P||[]).map(p=>p[0])),N=(i,j)=>ls.some(l=>{const p=canal(a,l).slice(i,j),q=canal(b,l).slice(i,j);return p.some((v,n)=>red(v)!==red(q[n]))});
 if(bl(a)!==bl(b))o.push("cC");if(JSON.stringify(a.P||[])!==JSON.stringify(b.P||[]))o.push("cP");if(N(0,3)||red(ab)!==red(bb))o.push("cV");
 if(N(3,9)||am&&bm&&Object.keys(am).some(k=>k!=="bal"&&red(+am[k]||0)!==red(+bm[k]||0)))o.push("cS");if(red(a.r||1)!==red(b.r||1))o.push("cR");return o};
let vs=[],de="",mas=false,mal=false,hv=null;
const lee=J=>{try{return JSON.parse(J)}catch(e){return null}},donde=()=>window.mesaFoto?mesaFoto():null;
const resumen=(v,ya)=>{const a=lee(v.text);if(!a||!a[0])return null;const C=a[0].C||[],T=new Set(((song()||{}).takes||[]).map(k=>k.id)),f=new Set(C.filter(c=>!T.has(c.t)).map(c=>c.t)).size,d=dif(a,ya);return{t:v.n||(C.length===1?x("b1"):x("bn",C.length)),d:d.length?x("c")+": "+d.map(k=>x(k)).join(", "):x("i"),q:d.length,f:f?f===1?x("f1"):x("fn",f):""}};
const lista=(m,f)=>{const ya=lee(f.J);let g="";const F=vs.map((v,i)=>{const r=resumen(v,ya);if(!r)return"";const d=histDia(v.t),h=d!==g?`<p class="dcap">${esc(g=d)}</p>`:"";return h+`<button class="hvr" data-a="mzhv" data-v="${i}"><time>${esc(histHora(v.t))}</time><span class="sm1"><b dir="auto"${v.n?' class="hvn1"':""}>${esc(r.t)}</b><small class="${r.q?"hvf":""}">${esc(r.f||r.d)}</small></span>${ic("next","flip")}</button>`}).join("");
 const q=m.querySelector(".hvl"),y=q?q.scrollTop:0;m.innerHTML=`<div class="sheet hvs">${histCab(`<button class="ib" data-a="mzhx" aria-label="${t("back")}">${ic("back","flip")}</button>`,x("h"))}<p class="mut">${esc(x("s"))}</p>${F?`<div class="hvl">${F}${mas?verMas():""}</div>`:`<p class="mut hvn">${esc(x("v"))}</p>`}<p class="mut hvp">${esc(x(mal?"o":"p"))}</p></div>`;const z=m.querySelector(".hvl");if(z)z.scrollTop=y};
const hoja=m=>{const f=donde();if(!f||!elite()){V.modal="takes";modal();return}const v=hv!=null?vs[hv]:null;
 if(v){const r=resumen(v,lee(f.J));verNombrable(f.s,"m:"+f.b,v);
  m.innerHTML=`<div class="sheet hvs">${histCab(`<button class="ib" data-a="mzhl" aria-label="${t("back")}">${ic("back","flip")}</button>`,esc(histDia(v.t)+", "+histHora(v.t)))}<div class="hvd"><b>${esc((lee(v.text)[0].C||[]).length===1?x("b1"):x("bn",(lee(v.text)[0].C||[]).length))}</b><p class="mut">${esc(r.d)}</p>${r.f?`<p class="mut">${esc(r.f)}</p>`:""}</div>${verCampo(v)}<div class="hvb"><button class="pri" data-a="mzhu"${r.q?"":" disabled"}>${ic("undo")}${esc(x("u"))}</button></div></div>`;return}
 lista(m,f)};
const abre=async()=>{const f=donde();if(!f)return;const k=f.s+"|"+f.b;echa();if(de!==k){vs=[];mas=mal=false;de=k}
 const sigue=()=>V.modal==="mzhist"&&hv==null&&de===k,L=await histCaja.todo(f.s,"m:"+f.b);if(!sigue())return;vs=junta(L,[]);modal();
 try{const n=await verLee(f.s,"m:"+f.b);if(!n)return;verSana(f.s,"m:"+f.b,L,n);if(!sigue())return;mas=n.mas;mal=false;vs=junta(L,n.L)}catch(e){mal=true;if(!sigue())return}modal()};
const junta=window.verJunta=(A,B)=>{const o=new Map();for(const v of B.concat(A))if(v&&v.text&&!o.has(v.t))o.set(v.t,v);const L=[...o.values()].sort((a,b)=>b.t-a.t);return L.filter((v,i)=>v.n||!i||L[i-1].text!==v.text)};
window.IDM=Object.assign(window.IDM||{},{mzhist:hoja});
window.mesaHist=()=>elite()&&song()&&mia(song().id)?`<button class="pill" data-a="mzhist">${ic("clock")}${esc(x("hb"))}</button>`:"";
Object.assign(A,{mzhist:()=>{if(!elite()||!donde())return;hv=null;V.modal="mzhist";modal();abre()},mzhx:()=>{V.modal="takes";modal()},mzhl:()=>{hv=null;modal()},mzhv:(i,v)=>{hv=+v;modal()},
 mzhu:()=>{const v=vs[hv];if(!v||!window.mesaPone)return;const f=donde();histCaja.pon(f.s,"m:"+f.b,{t:Date.now(),text:f.J,k:1});ult[f.s+"|"+f.b]=f.J;V.modal="takes";V.tkt="m";if(mesaPone(v.text))msgAct(x("ok"),x("de"),()=>A.mzund())},
 vrmas:async(i,v,b)=>{if(b)b.disabled=true;if(V.modal==="ver"){histMas();return}const f=donde();if(!f||!vs.length)return;try{const n=await verLee(f.s,"m:"+f.b,Math.min(...vs.filter(q=>q.nube).map(q=>q.t)));if(!n||V.modal!=="mzhist"||hv!=null)return;mas=n.mas;vs=junta(vs,n.L);modal()}catch(e){mal=true;modal()}}});
setTimeout(()=>pide(1),12e3);
})();
