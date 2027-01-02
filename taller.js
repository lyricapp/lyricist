"use strict";
(()=>{
const P={
 nr:["Limpiar voz","Clean voice","净化人声","تنقية الصوت","Bersihkan suara","Nettoyer la voix","Pulisci voce"],
 nrD:["Baja el soplido de fondo y suaviza las eses","Lowers background hiss and softens S sounds","降低底噪，柔化齿音","يخفّض الهسيس ويلطّف حرف السين","Mengurangi desis latar dan melembutkan huruf S","Baisse le souffle et adoucit les « s »","Abbassa il soffio di fondo e addolcisce le esse"],
 pj:["Frases parejas","Even phrases","句句均衡","جُمل متوازنة","Frasa merata","Phrases égales","Frasi uniformi"],
 pjD:["Sube las frases flojas y baja las que se pasan, sin aplastar la voz","Lifts quiet phrases and eases loud ones, without squashing the voice","提升偏轻的乐句，压低过响的乐句，不挤压人声","يرفع الجمل الخافتة ويخفض العالية دون ضغط الصوت","Menaikkan frasa pelan dan menurunkan yang terlalu keras, tanpa menekan suara","Relève les phrases faibles et baisse les trop fortes, sans écraser la voix","Alza le frasi deboli e abbassa quelle troppo forti, senza schiacciare la voce"],
 cp:["Compresor","Compressor","压缩器","الضاغط","Kompresor","Compresseur","Compressore"],cp0:["Libre","Free","自由","حر","Bebas","Libre","Libero"],cp1:["Suave","Gentle","轻柔","لطيف","Lembut","Doux","Delicato"],cp2:["Firme","Firm","有力","حازم","Tegas","Ferme","Deciso"],
 cpD:["Sujeta los golpes y mantiene la voz delante, sin aplastarla","Catches the peaks and keeps the voice up front, without squashing it","控制突出的峰值，让人声始终靠前，不压扁","يضبط القمم ويُبقي الصوت في المقدمة دون سحقه","Menahan puncak dan menjaga suara tetap di depan, tanpa menekannya","Retient les pics et garde la voix devant, sans l’écraser","Trattiene i picchi e tiene la voce davanti, senza schiacciarla"],
 cpH0:["Sin tocar","Untouched","不处理","دون لمس","Tanpa sentuhan","Sans toucher","Senza toccare"],cpH1:["Sujeta suave","Gentle hold","轻柔控制","ضبط لطيف","Menahan lembut","Retient en douceur","Trattiene dolce"],cpH2:["Sujeta firme","Firm hold","有力控制","ضبط حازم","Menahan tegas","Retient fermement","Trattiene deciso"],
 sd:["Eses suaves","Soft S sounds","齿音柔和","سين لطيفة","S lembut","« s » doux","Esse delicate"],rs:["Respiro limpio","Clean breath","句间清净","نَفَس نظيف","Napas bersih","Respiration propre","Respiro pulito"],bs:["Techo de salida","Output ceiling","输出上限","سقف الخرج","Batas keluaran","Plafond de sortie","Tetto di uscita"],
 on:["Activo","Active","开启","مفعّل","Aktif","Actif","Attivo"],afH1:["Ajuste suave","Gentle tuning","轻柔校准","ضبط لطيف","Penalaan lembut","Réglage doux","Regolazione dolce"],afH2:["Ajuste firme","Firm tuning","有力校准","ضبط حازم","Penalaan tegas","Réglage ferme","Regolazione decisa"],
 cpM:["Lo que sujeta","How much it holds","控制量","مقدار الضبط","Seberapa menahan","Ce qu’il retient","Quanto trattiene"],
 nm:["Normalizador","Normalizer","响度标准化","مُعادل مستوى الصوت","Normalisasi loudness","Normalisation","Normalizzazione"],
 nmD:["Deja la mezcla final al nivel de las grandes plataformas de Asia, sin pasarse de pico","Sets the final mix to the level of Asia’s major platforms, without overshooting the peak","让最终混音达到亚洲主流平台的响度，且峰值不超标","يضبط المزيج النهائي على مستوى المنصات الآسيوية الكبرى دون تجاوز الذروة","Menyesuaikan mix akhir ke level platform besar Asia, tanpa melewati puncak","Règle le mix final au niveau des grandes plateformes d’Asie, sans dépasser le pic","Porta il mix finale al livello delle grandi piattaforme asiatiche, senza superare il picco"],
 nm0:["A mano","By hand","手动","يدويًا","Manual","À la main","A mano"],nm1:["Asia","Asia","亚洲","آسيا","Asia","Asie","Asia"],cd:["Cadena de la voz","Voice chain","人声链","سلسلة الصوت","Rantai suara","Chaîne de la voix","Catena della voce"],cdD:["Cada pieza en el orden en que trabaja tu voz","Each piece in the order your voice passes through","按人声经过的顺序排列每一件","كل قطعة بالترتيب الذي يمر به صوتك","Tiap bagian sesuai urutan suara melewatinya","Chaque pièce dans l’ordre où passe ta voix","Ogni pezzo nell’ordine in cui passa la voce"],nrH:["Sin soplido","No hiss","无嘶声","دون هسيس","Tanpa desis","Sans souffle","Senza soffio"],pjH:["Parejas","Even","均衡","متوازنة","Merata","Égales","Uniformi"],huH:["Hace sitio","Makes room","让位","يفسح مكانًا","Memberi ruang","Fait de la place","Fa spazio"],cuH:["A tiempo","In time","对齐","في وقتها","Tepat waktu","Calés","A tempo"],nmM:["Nivel de salida","Output level","输出响度","مستوى الخرج","Level keluaran","Niveau de sortie","Livello di uscita"],
 nmL:["integrado","integrated","综合","متكامل","terintegrasi","intégré","integrato"],nmT:["techo real","true-peak ceiling","真峰值上限","سقف الذروة الحقيقية","batas true peak","plafond true peak","tetto true peak"],
 hu:["El beat hace sitio","Beat makes room","伴奏让位","الإيقاع يفسح المجال","Beat memberi ruang","Le beat fait de la place","Il beat fa spazio"],
 huD:["Mientras cantas se aparta un poco donde va tu voz. Al callar, vuelve entero","While you sing it steps back a little where your voice sits, then returns in full","演唱时伴奏在人声频段稍稍后退，停唱即恢复","أثناء غنائك يتراجع قليلًا حيث يقع صوتك، ثم يعود كاملًا","Saat bernyanyi, beat sedikit mundur di wilayah suaramu, lalu kembali penuh","Pendant que tu chantes, il s’efface un peu là où est ta voix, puis revient en entier","Mentre canti si sposta un po’ dove sta la tua voce. Quando taci, torna intero"],
 cu:["Dobles a tiempo","Doubles in time","叠唱对齐","المضاعفة في وقتها","Dobel tepat waktu","Doublages calés","Doppie a tempo"],
 cuD:["Cada frase de tus dobles y coros entra a la vez que la principal","Each phrase of your doubles and backings lands together with the lead","叠唱与和声的每一句都与主唱同时进入","كل جملة في المضاعفة والكورال تدخل مع الصوت الرئيسي","Setiap frasa dobel dan latar masuk bersama suara utama","Chaque phrase de tes doublages et chœurs entre avec la voix principale","Ogni frase delle tue doppie e dei cori entra insieme alla principale"],
 af:["Afinado","Tuning","音准","ضبط النغمة","Penalaan","Justesse","Intonazione"],af0:["Libre","Free","自由","حر","Bebas","Libre","Libero"],af1:["Suave","Gentle","轻柔","لطيف","Lembut","Doux","Delicato"],af2:["Firme","Firm","有力","حازم","Tegas","Ferme","Deciso"],
 afK:["Sigue la escala del beat: {n}","Follows the beat’s scale: {n}","跟随伴奏音阶：{n}","يتبع سلّم الإيقاع: {n}","Mengikuti tangga nada beat: {n}","Suit la gamme du beat : {n}","Segue la scala del beat: {n}"],
 afC:["El beat no tiene tono: se lleva a la nota más cercana","The beat has no key: snaps to the nearest note","伴奏没有调性：校到最近的音","لا مقام للإيقاع: يُضبط على أقرب نغمة","Beat tanpa kunci: ke nada terdekat","Le beat n’a pas de tonalité : note la plus proche","Il beat non ha tonalità: si porta alla nota più vicina"],
 may:["{n} mayor","{n} major","{n} 大调","{n} كبير","{n} mayor","{n} majeur","{n} maggiore"],men:["{n} menor","{n} minor","{n} 小调","{n} صغير","{n} minor","{n} mineur","{n} minore"],
 tn:["Tono del beat","Beat pitch","伴奏音高","طبقة الإيقاع","Nada beat","Ton du beat","Tonalità del beat"],tnW:["Cambiando el tono…","Changing pitch…","正在变调…","جارٍ تغيير الطبقة…","Mengubah nada…","Changement de ton…","Cambio di tonalità…"],tnO:["Original","Original","原调","الأصلي","Asli","Original","Originale"],
 dn:["Bajar","Lower","降低","خفض","Turunkan","Baisser","Abbassa"],up:["Subir","Raise","升高","رفع","Naikkan","Monter","Alza"],
 ed:["Editar toma","Edit take","编辑录音","تحرير التسجيل","Edit rekaman","Modifier la prise","Modifica take"],
 edD:["Mueve los dos topes para elegir el tramo","Move both handles to choose the section","拖动两端选择片段","حرّك الطرفين لاختيار المقطع","Geser kedua ujung untuk memilih bagian","Déplace les deux bornes pour choisir le passage","Sposta i due estremi per scegliere la parte"],
 ini:["Inicio","Start","起点","البداية","Awal","Début","Inizio"],fin:["Final","End","终点","النهاية","Akhir","Fin","Fine"],
 oir:["Escuchar tramo","Play section","试听片段","استمع للمقطع","Dengar bagian","Écouter le passage","Ascolta la parte"],
 cut:["Quedarme con este tramo","Keep only this section","仅保留此片段","الاحتفاظ بهذا المقطع فقط","Simpan bagian ini saja","Garder ce passage","Tieni questa parte"],
 pun:["Regrabar este tramo","Re-record this section","重录此片段","إعادة تسجيل هذا المقطع","Rekam ulang bagian ini","Réenregistrer ce passage","Riregistra questa parte"],
 punD:["Oirás lo anterior para entrar a tiempo. Mejor con auriculares.","You’ll hear the part before it so you come in on time. Best with headphones.","会先播放前面的部分，方便准时进入。建议戴耳机。","ستسمع ما قبله لتدخل في الوقت المناسب. الأفضل مع السماعات.","Kamu akan mendengar bagian sebelumnya agar masuk tepat waktu. Lebih baik pakai headphone.","Tu entendras ce qui précède pour entrer à temps. Mieux au casque.","Sentirai ciò che viene prima per entrare a tempo. Meglio con le cuffie."],
 keep:["La toma original no se toca: el cambio se guarda como una toma nueva.","The original take stays as it is: the change is saved as a new take.","原录音不变，改动会另存为新录音。","يبقى التسجيل الأصلي كما هو ويُحفظ التغيير كتسجيل جديد.","Rekaman asli tetap utuh: perubahan disimpan sebagai rekaman baru.","La prise d’origine reste intacte : le changement devient une nouvelle prise.","La take originale non si tocca: la modifica si salva come nuova take."],
 pre:["Prepárate…","Get ready…","准备…","استعد…","Bersiap…","Prépare-toi…","Preparati…"],now:["Grabando","Recording","录音中","جارٍ التسجيل","Merekam","Enregistrement","Registrazione"],stop:["Cancelar","Cancel","取消","إلغاء","Batal","Annuler","Annulla"],
 ok:["Guardada como «{n}»","Saved as “{n}”","已存为“{n}”","حُفظ باسم «{n}»","Disimpan sebagai “{n}”","Enregistrée : « {n} »","Salvata come «{n}»"],
 bad:["No se pudo hacer. La toma original sigue intacta.","That didn’t work. The original take is intact.","操作失败，原录音未改动。","تعذّر ذلك. التسجيل الأصلي سليم.","Gagal. Rekaman asli tetap utuh.","Échec. La prise d’origine est intacte.","Non è stato possibile. La take originale resta intatta."],
 sCut:["recorte","trim","剪辑","مقتطع","potongan","coupe","taglio"],sPun:["arreglada","fixed","修正","معدّل","diperbaiki","corrigée","sistemata"],vu:["vuelta","pass","遍","جولة","putaran","tour","giro"],
 lp:["Grabar en bucle","Loop recording","循环录音","تسجيل متكرر","Rekam berulang","Enregistrer en boucle","Registra in loop"],
 lpD:["El tramo se repite y cada vuelta se guarda como una toma","The section repeats and each pass is saved as a take","片段循环播放，每遍存为一条录音","يتكرر المقطع وتُحفظ كل جولة كتسجيل","Bagian diulang dan tiap putaran disimpan sebagai rekaman","Le passage se répète et chaque tour devient une prise","La parte si ripete e ogni giro si salva come una take"],
 lpN:["{n} vueltas guardadas. Elige la mejor.","{n} passes saved. Pick the best one.","已保存 {n} 遍，选出最好的。","حُفظت {n} جولات. اختر الأفضل.","{n} putaran tersimpan. Pilih yang terbaik.","{n} tours enregistrés. Choisis le meilleur.","{n} giri salvati. Scegli il migliore."],
 lp0:["No se ha oído voz en ninguna vuelta completa.","No voice was heard in any full pass.","没有完整的一遍录到人声。","لم يُسمع صوت في أي جولة كاملة.","Tidak ada suara di putaran penuh.","Aucune voix sur un tour complet.","Non si è sentita voce in nessun giro completo."],
 st:["Pistas por separado","Separate tracks","分轨导出","مسارات منفصلة","Trek terpisah","Pistes séparées","Tracce separate"],stD:["El beat y cada voz en su archivo WAV, para seguir en un estudio","The beat and each voice as its own WAV, ready for a studio","伴奏与每轨人声各为一个 WAV，便于在录音室继续","الإيقاع وكل صوت في ملف WAV مستقل لمتابعة العمل في الاستوديو","Beat dan tiap suara jadi WAV sendiri, siap untuk studio","Le beat et chaque voix dans son WAV, prêts pour un studio","Il beat e ogni voce nel suo file WAV, per continuare in studio"],
 stW:["Preparando las pistas…","Preparing the tracks…","正在准备分轨…","جارٍ تجهيز المسارات…","Menyiapkan trek…","Préparation des pistes…","Preparazione delle tracce…"]};
const x=(k,n)=>{const l=S.lang|0,q=P[k][l>=0&&l<7?l:0];return n==null?q:q.replace("{n}",n)};window.tlx=x;

let W=null,wn=0,dspCola=Promise.resolve();const esp=new Map();
function dsp(m){const r=dspCola.then(()=>dspYa(m));dspCola=r.catch(()=>{});return r}
function dspYa(m){return new Promise((ok,no)=>{try{if(!W){W=new Worker("./dsp.js");W.onmessage=e=>{const r=esp.get(e.data.id);esp.delete(e.data.id);r&&(e.data.err?r[1](new Error(e.data.err)):r[0](e.data))};W.onerror=e=>{const l=[...esp.values()];esp.clear();try{W.terminate()}catch(q){}W=null;l.forEach(r=>r[1](new Error("dsp")))}}
 const id=++wn,dur=m.C&&m.C[0]&&m.sr?m.C[0].length/m.sr:0,to=setTimeout(()=>{if(!esp.has(id))return;const l=[...esp.values()];esp.clear();try{W&&W.terminate()}catch(q){}W=null;l.forEach(r=>r[1](new Error("dsp-tiempo")))},Math.min(90000,Math.max(15000,dur*4000+10000)));
 esp.set(id,[v=>{clearTimeout(to);ok(v)},e=>{clearTimeout(to);no(e)}]);W.postMessage({...m,id},m.C.map(a=>a.buffer))}catch(e){no(e)}})}
const copia=b=>Array.from({length:Math.min(2,b.numberOfChannels)},(_,i)=>b.getChannelData(i).slice());
const caja=(C,sr)=>{const b=new AudioBuffer({numberOfChannels:C.length,length:Math.max(1,C[0].length),sampleRate:sr});C.forEach((d,i)=>b.copyToChannel(d,i));return b};
const falla=(q,e)=>{try{window.lyricReport&&lyricReport("audio","dsp:"+q+" "+(e&&e.message||e))}catch(z){}};

const NT=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],SOL=["Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si♭","Si"];
const tono=(k,d)=>{const m=/^([A-G])\s*([#♯b♭]?)\s*(m(?!aj)|min)?/i.exec(keyS(k)||"");if(!m)return null;let n={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()]+(m[2]?/[#♯]/.test(m[2])?1:-1:0);return{n:((n+(d||0))%12+12)%12,m:!!m[3]}};
const tnDe=window.tnDe=id=>{const l=S.lib.find(q=>q.id===id);return l&&l.tn|0||0};
window.keyT=l=>{const n=tnDe(l.id),k=n?tono(l.key,n):null;return k?NT[k.n]+(k.m?"m":""):keyS(l.key)};
const nom=k=>x(k.m?"men":"may",(S.lang===1||S.lang===2||S.lang===4?NT:SOL)[k.n]);
const escala=b=>{const l=S.lib.find(q=>q.id===b),k=l&&tono(l.key,tnDe(b));if(!k)return{esc:null};if(l.dt&&l.dt.k===0&&l.kc!=null&&l.kc<.62)return{esc:null};const e=Array(12).fill(0),d=Array(12).fill(0);(k.m?[0,2,3,5,7,8,10,11]:[0,2,4,5,7,9,11]).forEach(i=>e[(k.n+i)%12]=1);if(k.m)d[(k.n+11)%12]=1;return{esc:e,debil:d}};

const VC=new Map(),NIV=-20,GR=new WeakMap(),CU=new WeakMap();window.vozGr=b=>GR.get(b);window.vozCurvas=b=>CU.get(b);
const vozLista1=async(q,b,beat,mx=MIX(),eb=0)=>{const af=esPro()?mx.af|0:0,esc=af?escala(beat):0,cm=mx.cm|0,key=[q.id,mx.nr|0,mx.pm|0,mx.pj|0,cm,af,af?(esc.esc?esc.esc.join(""):"auto"):"",eb].join("|");
 if(VC.has(key)){const v=VC.get(key);VC.delete(key);VC.set(key,v);return v}
 let r=b,gr=null,cu=null;try{let C=copia(b);const sr=b.sampleRate;if(af&&C.length>1){const m=C[0];for(let i=0;i<m.length;i++)m[i]=(m[i]+C[1][i])/2;C=[m]}
  if(mx.nr||af||mx.pm||mx.pj){const S2=C.slice(1);C=(await dsp({t:"voz",C:[C[0]],sr,nr:mx.nr,pm:mx.pm,pj:mx.pj,af,esc:esc.esc,debil:esc.debil})).C;for(const d of S2)C.push((await dsp({t:"voz",C:[d],sr,nr:mx.nr,pm:mx.pm,pj:mx.pj,af:0})).C[0])}
  if(eb>=0){const q=await dsp({t:"cadena",C,sr,eb,res:!!(mx.pj||cm)});C=q.C;cu={ds:q.ds,rs:q.rs}}
  if(cm){const q=await dsp({t:"comp",C,sr,n:cm});C=q.C;gr=q.gr}
  C=(await dsp({t:"vol",C,sr,meta:NIV})).C;r=caja(C,sr);if(gr)GR.set(r,gr);if(cu)CU.set(r,cu)}catch(e){falla("voz",e);return b}
 VC.set(key,r);while(VC.size>12)VC.delete(VC.keys().next().value);return r};
const VP=new Map();window.vozLista=(q,b,beat,mx,eb)=>{const m=mx||MIX(),af=esPro()?m.af|0:0,esc=af?escala(beat):0,key=[q.id,m.nr|0,m.pm|0,m.pj|0,m.cm|0,af,af?(esc.esc?esc.esc.join(""):"auto"):"",eb==null?0:eb].join("|");if(VP.has(key))return VP.get(key);const p=vozLista1(q,b,beat,mx,eb).finally(()=>VP.delete(key));VP.set(key,p);return p};
const LB=new Map();const beatNivel=async(id,b)=>{const k=id+"|"+tnDe(id)+"|"+b.length;if(!LB.has(k))try{LB.set(k,await dsp({t:"mide",C:copia(b),sr:b.sampleRate}))}catch(e){falla("mide",e);return null}return LB.get(k)};
const SALE=[-20,-19.1,-18.6],SV=new WeakMap();
const vozSale=async(v,f)=>{const m=SALE[f|0];if(!f||!v)return{l:m,pk:-12};const q=SV.get(v)||{},k=f+"|"+(MIX().pm|0)+"|"+(MIX().cm|0);if(q[k]!=null)return q[k];let r={l:m,pk:-12};
 try{const sr=v.sampleRate,d=v.getChannelData(0),n=Math.min(d.length,30*sr);let o=0;if(d.length>n){const P=sr,E=[];for(let i=0;i<d.length;i+=P){let e=0;for(let j=i;j<Math.min(d.length,i+P);j+=16)e+=d[j]*d[j];E.push(e)}let s=0,x0=-1;for(let i=0;i<E.length;i++){s+=E[i];if(i>=30)s-=E[i-30];if(i>=29&&s>x0){x0=s;o=(i-29)*P}}o=Math.min(o,d.length-n)}
  const oc=new OfflineAudioContext(1,n,sr),s=oc.createBufferSource();s.buffer=caja([d.slice(o,o+n)],sr);vchain(s,f,oc,null).out.connect(oc.destination);s.start();const rb=await oc.startRendering(),rd=rb.getChannelData(0);let rp=0;for(let i=0;i<rd.length;i+=2){const a=Math.abs(rd[i]);if(a>rp)rp=a}const l=(await dsp({t:"mide",C:[rd],sr})).lufs;if(l>-60)r={l:Math.max(m-5,Math.min(m+5,l)),pk:20*Math.log10(rp+1e-9)}}catch(e){falla("sale",e)}
 q[k]=r;SV.set(v,q);return r};
window.beatTecho=async(id,b)=>{if(!b)return 1;const q=await beatNivel(id,b);if(!q||q.tp==null)return 1;return Math.min(1,10**((-6.5-20*Math.log10(q.tp+1e-9))/20))};window.vozAltura=async(id,b,f,v)=>{const q=await beatNivel(id,b),s=await vozSale(v,f),bg=await beatTecho(id,b);if(!q||q.lufs==null||q.lufs<-60)return Math.max(.2,Math.min(2.5,10**((-23-s.l)/20),10**((-6.5-s.pk)/20)));return Math.max(.2,Math.min(2.5,10**((q.lufs+20*Math.log10(bg)-3-s.l)/20),10**((-6.5-s.pk)/20)))};
const HU=new WeakMap();window.vozRatos=b=>{let r=HU.get(b);if(r)return r;r=[];const d=b.getChannelData(0),n=Math.round(b.sampleRate*.05);let a=-1,f=0;for(let i=0;i<=d.length;i+=n){let e=0,c=0;for(let j=i;j<Math.min(d.length,i+n);j+=4){e+=d[j]*d[j];c++}const s=i/b.sampleRate;if(c&&e/c>.0004){if(a<0)a=s;f=s+.05}else if(a>=0&&s-f>=.3){r.push([a,f]);a=-1}}if(a>=0)r.push([a,f]);HU.set(b,r);return r};
const HG=[[2400,.6,-3],[380,.8,-1.5]];
window.beatSitio=cx=>{const N=HG.map(([f,q])=>{const b=cx.createBiquadFilter();b.type="peaking";b.frequency.value=f;b.Q.value=q;b.gain.value=0;return b});N[0].connect(N[1]);
 const pon=(R,t0)=>{const J=[];for(const[a,z]of R.slice().sort((p,q)=>p[0]-q[0])){const u=J[J.length-1];if(z<=t0)continue;if(u&&a<u[1]+.35)u[1]=Math.max(u[1],z);else J.push([a,z])}
  N.forEach((n,i)=>{const g=n.gain,v=HG[i][2];g.cancelScheduledValues(t0);if(!J.length||J[0][0]-.06>t0)g.setTargetAtTime(0,t0,.18);for(const[a,z]of J){g.setTargetAtTime(v,Math.max(t0,a-.06),.045);g.setTargetAtTime(0,Math.max(t0,z+.08),.18)}})};
 return{in:N[0],out:N[1],pon}};
const CQ=new Map(),CQp=new Map();const doble1=async(L,D)=>{const sr=D.b.sampleRate,T=[{a:D.a,z:D.z,d:0}],fin=D.s+D.z-D.a;L=L.filter(l=>l.id!==D.id&&l.b.sampleRate===sr&&l.s<fin&&l.s+l.z-l.a>D.s);if(!L.length||D.z-D.a<.4)return T;
 const k=JSON.stringify([D.id,D.k,D.a,D.z,L.map(l=>[l.id,l.k,l.a,l.z,Math.round((l.s-D.s)*1e4)])]);if(CQ.has(k))return CQ.get(k);
 const E=.2,i0=Math.round(D.a*sr),n=Math.round((D.z-D.a)*sr),A=new Float32Array(n+Math.round(2*E*sr)),X=D.b.getChannelData(0).slice(i0,i0+n);
 for(const l of L){const d=l.b.getChannelData(0),o=Math.round((l.s-D.s+E)*sr),p=Math.round(l.a*sr),m=Math.min(d.length-p,Math.round((l.z-l.a)*sr));for(let i=Math.max(0,-o);i<m&&o+i<A.length;i++)A[o+i]+=d[p+i]}
 let r=T;try{r=(await dsp({t:"cuadra",C:[A,X],sr,ext:E})).seg.map(([a,z,d])=>({a:D.a+a,z:Math.min(D.z,D.a+z),d})).filter(q=>q.z-q.a>.02)}catch(e){falla("cuadra",e)}
 if(!r.length)r=T;CQ.set(k,r);while(CQ.size>40)CQ.delete(CQ.keys().next().value);return r};
window.dobleCuadra=(L,D)=>{const k=JSON.stringify([L.map(l=>l.id),D.id,D.a,D.z,D.s]);if(CQp.has(k))return CQp.get(k);const p=doble1(L,D).finally(()=>CQp.delete(k));CQp.set(k,p);return p};
window.dobleListo=(b,Q)=>{if(!Q.some(q=>q.d))return b;const sr=b.sampleRate,C=copia(b).map(d=>{const o=new Float32Array(d.length);for(const q of Q){const i=Math.round(q.a*sr),n=Math.round(q.z*sr)-i,t=i+Math.round(q.d*sr),F=Math.min(Math.round(sr*.008),n>>1);for(let j=0;j<n;j++){if(t+j<0||t+j>=o.length||i+j>=d.length)continue;const w=q.a>0&&j<F?j/F:q.z<b.duration-.02&&n-j<F?(n-j)/F:1;o[t+j]+=d[i+j]*w}}return o});return caja(C,sr)};
window.mezclaNivel=async m=>{const sr=m.sampleRate;if(MIX().nm===0){const l=(await dsp({t:"mide",C:copia(m),sr})).lufs,r=await dsp({t:"vol",C:copia(m),sr,meta:l,maxg:1,te:.86});r.C.forEach((d,i)=>m.copyToChannel(d,i));return m}const r=await dsp({t:"vol",C:copia(m),sr,meta:-14,maxg:16,te:.86});r.C.forEach((d,i)=>m.copyToChannel(d,i));return m};window.techoPista=async m=>{const sr=m.sampleRate,l=(await dsp({t:"mide",C:copia(m),sr})).lufs,r=await dsp({t:"vol",C:copia(m),sr,meta:l,maxg:1,te:.86});r.C.forEach((d,i)=>m.copyToChannel(d,i));return m};

const TN={id:"",n:0,b:null,job:0,tm:0,w:0};
window.tnBuf=async(id,b)=>{const n=tnDe(id);if(!n||!b)return b;if(TN.b&&TN.id===id&&TN.n===n&&TN.l===b.length)return TN.b;
 try{TN.w++;tnPinta();const r=caja((await dsp({t:"tono",C:copia(b),sr:b.sampleRate,sem:n})).C,b.sampleRate);Object.assign(TN,{id,n,b:r,l:b.length});return r}catch(e){falla("tono",e);return b}finally{TN.w--;tnPinta()}};
const tnTx=()=>{const l=cur();if(!l)return"";const n=tnDe(l.id),k=tono(l.key,n);return(n?(n>0?"+":"−")+Math.abs(n):x("tnO"))+(k?" · "+nom(k):"")};
function tnPinta(){const e=document.getElementById("eqt");if(!e)return;const l=cur(),n=l?tnDe(l.id):0;e.hidden=!l||!!l.video;
 if(!e.firstChild)e.innerHTML='<span class="tnl"></span><button class="ib tnb" data-a="tnmas" data-v="-1">−</button><b role="status"></b><button class="ib tnb" data-a="tnmas" data-v="1">+</button>';
 const [q,a,b,c]=e.children,tx=TN.w?x("tnW"):tnTx();q.textContent=x("tn");a.disabled=n<=-6;c.disabled=n>=6;a.setAttribute("aria-label",x("tn")+": "+x("dn"));c.setAttribute("aria-label",x("tn")+": "+x("up"));if(b.textContent!==tx)b.textContent=tx}
window.tnPinta=tnPinta;
async function tnAplica(id){const j=++TN.job,ab=await aget(id);if(!ab||curId!==id||j!==TN.job)return;try{const o=await decAudio(ab),b=await tnBuf(id,o);if(j!==TN.job||curId!==id||TK.rec||TK.cd||stud)return;
 const on=playing;if(on){pos=now();liveOff()}buf=b;peaks=mkPeaks(b);await trSync();pUI()}catch(e){falla("aplica",e)}}

const seg=(a,arr,c)=>`<div class="seg2">${arr.map(([v,l])=>`<button class="${v===c?"on":""}" aria-pressed="${v===c}" data-a="${a}" data-v="${v}">${l}</button>`).join("")}</div>`;
window.vozFilas=b=>{const mx=MIX(),k=(()=>{const l=S.lib.find(q=>q.id===b);return l&&tono(l.key,tnDe(b))})(),cm=mx.cm|0,gr=window.mesaGr?mesaGr():"";
 const puntos=n=>`<span class="cpmf" aria-hidden="true">${"<i></i>".repeat(n)}${"<i class=\"off\"></i>".repeat(4-n)}</span>`;
 const tecla=(a,v,on,t,h,n)=>`<button type="button" class="cpmk${on?" on":""}" aria-pressed="${!!on}" data-a="${a}" data-v="${v}"><b>${t}</b>${puntos(n)}<small>${h}</small></button>`;
 const dos=(a,on,h)=>`<div class="cpmks">${tecla(a,0,!on,x("cp0"),x("cpH0"),0)}${tecla(a,1,!!on,x("on"),x(h),4)}</div>`;
 const met=(id,lb,sc)=>gr?`<div class="cpmm cdmet"><span class="cpmlb">${x(lb)}</span><canvas class="mzgr2 ${id}" aria-hidden="true"></canvas><span class="cpmsc" aria-hidden="true">${sc}</span></div>`:"";
 const placa=(n,tit,desc,on,cuerpo)=>`<div class="cpm placa placa${n}" role="group" aria-label="${tit}"><div class="cpmh"><span class="cpmt"><b>${tit}</b></span><span class="cpmL" aria-hidden="true">L</span><span class="cpml${on?" on":""}" aria-hidden="true"></span></div><p class="cpmd">${desc}</p>${cuerpo}</div>`;
 const comp=placa(3,"LYRICIST-COMP",x("cpD"),!!cm,`<div class="cpmks">${[0,1,2].map(i=>tecla("mixcm",i,i===cm,x("cp"+i),x("cpH"+i),i*2)).join("")}</div>${gr?`<div class="cpmm${cm?"":" off"}"><span class="cpmlb">${x("cpM")}</span>${gr}<span class="cpmsc" aria-hidden="true"><span>0</span><span>6</span><span>12 dB</span></span></div>`:""}${met("mzds2","sd","<span>0</span><span>4</span><span>8 dB</span>")}`);
 const nm=mx.nm===0?0:1;
 const norm=placa(4,x("nm"),x("nmD"),!!nm,`<div class="cpmks">${[0,1].map(i=>tecla("mixnm",i,i===nm,i?x("nm1"):x("nm0"),i?"−14 LUFS · −1 dBTP":x("cpH0"),i*4)).join("")}</div><div class="nrms${nm?"":" off"}"><span><b>−14</b><small>LUFS · ${x("nmL")}</small></span><span><b>−1</b><small>dBTP · ${x("nmT")}</small></span></div><div class="cpmm${nm?"":" off"}"><span class="cpmlb">${x("nmM")}</span><div class="nrmg" aria-hidden="true"><i></i></div><span class="cpmsc" aria-hidden="true"><span>−23</span><span>−16</span><span class="nrmz">−14</span><span>−11 LUFS</span></span></div>${met("mzbs2","bs","<span>−24</span><span>−12</span><span>0 dB</span>")}`);
 const pz=(n,h)=>h?`<section class="cdp cdp${n}"><span class="cdnodo" aria-hidden="true">${n}</span>${h}</section>`:"";
 const af=mx.af|0;
 return `${window.micSon?micSon():""}<div class="cdn"><div class="cdnh"><b>${x("cd")}</b><small>${x("cdD")}</small></div>${pz(1,placa(1,x("nr"),x("nrD"),!!mx.nr,dos("mixnr",mx.nr,"nrH")))}${pz(2,placa(2,x("pj"),x("pjD"),!!mx.pj,dos("mixpj",mx.pj,"pjH")+met("mzrs2","rs","<span>0</span><span>3</span><span>6 dB</span>")))}${pz(3,comp)}${pz(4,norm)}${pz(5,b?placa(5,x("hu"),x("huD"),!!mx.hu,dos("mixhu",mx.hu,"huH")):"")}${pz(6,esPro()?placa(6,x("cu"),x("cuD"),!!mx.cu,dos("mixcu",mx.cu,"cuH")):"")}${pz(7,esPro()?placa(7,x("af"),k?x("afK",nom(k)):x("afC"),!!af,`<div class="cpmks">${[0,1,2].map(i=>tecla("mixaf",i,i===af,x("af"+i),i?x("afH"+i):x("cpH0"),i*2)).join("")}</div>`):"")}</div>`};
const f1=s=>{s=Math.max(0,s);return Math.floor(s/60)+":"+(s%60).toFixed(1).padStart(4,"0")};
const tramo=(id,a,z,D,pk)=>`<div class="trm" id="${id}" dir="ltr" style="--a:${(a/D*100).toFixed(2)}%;--z:${(z/D*100).toFixed(2)}%"><div class="trw"><svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true"><path d="${Array.from({length:80},(_,i)=>{const n=pk&&pk.length?pk[Math.floor(i*pk.length/80)]:.1,h=Math.max(1,n*18);return`M${i*3+1.5} ${(20-h).toFixed(1)}V${(20+h).toFixed(1)}`}).join("")}"/></svg><i></i><input type="range" min="0" max="${D}" step=".05" value="${a}" data-tr="a" aria-label="${x("ini")}"><input type="range" min="0" max="${D}" step=".05" value="${z}" data-tr="z" aria-label="${x("fin")}"></div><div class="trt"><span data-tt="a">${f1(a)}</span><b data-tt="d">${f1(z-a)}</b><span data-tt="z">${f1(z)}</span></div></div>`;
const MINT=.4;
document.addEventListener("input",e=>{const i=e.target,k=i.dataset&&i.dataset.tr;if(!k)return;const w=i.closest(".trm"),[A1,Z1]=w.querySelectorAll("input"),D=+A1.max,mi=Math.min(w.id==="trlp"?2:MINT,D);let a=+A1.value,z=+Z1.value;if(k==="a"&&a>z-mi)a=Math.max(0,z-mi);if(k==="z"&&z<a+mi)z=Math.min(D,a+mi);if(z-a<mi){a=Math.max(0,z-mi);z=Math.min(D,a+mi)}A1.value=a;Z1.value=z;
 w.style.setProperty("--a",(a/D*100).toFixed(2)+"%");w.style.setProperty("--z",(z/D*100).toFixed(2)+"%");w.querySelector('[data-tt=a]').textContent=f1(a);w.querySelector('[data-tt=z]').textContent=f1(z);w.querySelector('[data-tt=d]').textContent=f1(z-a);
 if(w.id==="trlp"){const l=cur();if(l)l.bu={a,b:z}}else{E.a=a;E.z=z}});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.tr&&e.target.closest("#trlp"))save()});

window.lpTramo=()=>{const l=cur();if(!l||!buf||!TK.wb||!MIX().lp)return null;const D=buf.duration;if(l.bu&&l.bu.b<=D+.1&&l.bu.b-l.bu.a>=1.5)return{a:l.bu.a,b:Math.min(D,l.bu.b)};
 const r=abL[curId],L=Math.min(D,60/(+l.bpm||90)*16),a=r&&r.b!=null?r.a:Math.min(pos,Math.max(0,D-L)),b=r&&r.b!=null?r.b:a+L;return l.bu={a:+a.toFixed(2),b:+Math.max(b,Math.min(D,a+2)).toFixed(2)}};
window.lpFila=()=>{if(!TK.wb||!buf)return"";const r=lpTramo();return swR("mixlp",r?0:1,x("lp"),x("lpD"),!!r)+(r?tramo("trlp",r.a,r.b,+buf.duration.toFixed(2),peaks):"")};
window.lpParte=async(blob,s,off,inf)=>{const {a,b}=inf.lp,R=inf.rate||1,lat=(inf.io||0)/1000,B=await decAudio(await blob.arrayBuffer()),sr=B.sampleRate,d=B.getChannelData(0),V=(b-a)/R,t1=(a-off)/R+lat,inf2={...inf};delete inf2.lp;delete inf2.loop;let n=0,mal=0;s.takes=s.takes||[];const num=s.takes.length+1;
 for(let i=0;i<12;i++){const t0=t1+i*V,pre=.25,ini=Math.max(0,t0-pre),fin=Math.min(B.duration,t0+V+.35);if(B.duration-t0<V*.7)break;let e=0,q=0;for(let j=Math.floor(t0*sr);j<fin*sr;j+=3){e+=(d[j]||0)**2;q++}if(Math.sqrt(e/Math.max(1,q))<.0025)continue;
  const c=d.slice(Math.floor(ini*sr),Math.floor(fin*sr)),f=Math.round(sr*.01);for(let j=0;j<f&&j<c.length;j++){c[j]*=j/f;c[c.length-1-j]*=j/f}
  if(await nueva(s,caja([c],sr),t("take")+" "+num+" · "+x("vu")+" "+(i+1),{off:a-(t0-ini)*R+lat*R,...inf2}))n++;else mal++}
 if(mal)throw new Error("sin guardar");
 msg(n?x("lpN",n):x("lp0"));return n};
window.tkNueva=nueva;async function nueva(s,b,name,o){const id=uid(),w=await tkWav(b),ok=await aput("take-"+id,{ab:await w.arrayBuffer(),type:"audio/wav"});if(!ok){msg(t("notsaved"));return null}
 const k={id,name,dur:b.duration,created:Date.now(),off:null,...o,mime:"audio/wav",chosen:false};if(k.off!=null)k.off=Math.round(k.off*1000)/1000;s.takes.push(k);s.updated=Date.now();save();return k}

const E={id:"",a:0,z:0,D:0,pk:null,b:null,ph:"",cx:0,au:null,url:""};window.TLE=E;
const toma=()=>((song()||{}).takes||[]).find(q=>q.id===E.id);
const base=k=>k.name.split(" · ")[0];
const hereda=k=>{const o={};["io","lat","ms","rate","beat","loop","rol","in"].forEach(q=>{if(k[q]!=null)o[q]=k[q]});return o};
window.tkEdita=k=>`<button class="ib sm" data-a="tked" data-id="${k.id}" aria-label="${x("ed")}">${ic("scissors")}</button>`;
function hoja(m){const k=toma();if(!k||!E.b){V.modal="takes";V.tkt="t";modal();return}const w=!!E.ph;
 m.innerHTML=`<div class="sheet tled"><div class="row" style="justify-content:space-between"><button class="ib" data-a="tkedx" aria-label="${t("back")}"${w?" disabled":""}>${ic("back","flip")}</button><b>${x("ed")}</b><button class="ib" data-a="mclose" aria-label="×">${ic("x")}</button></div>
 <p class="mut hn"><b>${esc(k.name)}</b> · ${x("edD")}</p><div${w?" inert":""}>${tramo("tred",E.a,E.z,E.D,E.pk)}</div>
 ${E.ph?`<div class="gbm" id="gbm" data-e="" aria-hidden="true"><i></i></div><p class="mut hn" id="gbt" role="status">${gbx("idle")}</p><div class="tlg"><b id="tlph" role="status">${x(E.ph==="rec"?"now":"pre")}</b><button class="pill" data-a="tkpunx">${x("stop")}</button></div>`
 :`<div class="tlb"><button class="pill" data-a="tkoir">${ic("play")}${x("oir")}</button><button class="pill" data-a="tkcut">${ic("scissors")}${x("cut")}</button><button class="pri" data-a="tkpun">${ic("mic")}${x("pun")}</button></div>${V.mic?micCard(V.mic):""}<p class="mut hn">${x("punD")}</p><p class="mut hn">${x("keep")}</p>`}</div>`;instWire(m)}
window.IDM=Object.assign(window.IDM||{},{tked:hoja});
const trozo=(b,a,z)=>{const sr=b.sampleRate,i=Math.floor(a*sr),j=Math.min(b.length,Math.ceil(z*sr)),f=Math.round(sr*.008);return caja(copia(b).map(d=>{const c=d.slice(i,j);for(let q=0;q<f&&q<c.length;q++){c[q]*=q/f;c[c.length-1-q]*=q/f}return c}),sr)};
const calla=()=>{if(E.au)E.au.pause()};

async function regraba(){const k=toma(),s=song();if(!k||E.ph||TK.rec||TK.cd||TK.ask)return;calla();stopTake();if(playing)pause();const wb=k.off!=null&&!!k.beat&&S.lib.some(l=>l.id===k.beat),R=wb&&k.rate||1,q0=performance.now();TK.ask=1;V.mic="";
 const fin=micWait(z=>{V.mic=z;if(V.modal==="tked")modal()});let st;try{st=await micStream(wb)}catch(e){fin();TK.ask=0;V.mic=await micWhy(e,performance.now()-q0);if(V.modal==="tked")modal();return}fin();V.mic="";
 const id=E.id,{a,z,b}=E,srcs=[];let r=null,cx=null,mal=false;const vivo=()=>V.modal==="tked"&&E.id===id&&E.ph,hasta=async w=>{while(vivo()&&cx.currentTime<w)await tWait(12);return vivo()};
 const cierra=()=>{srcs.forEach(q=>{try{q.stop()}catch(e){}});TK.rec=null;TK.ask=0;gbFin();st.getTracks().forEach(q=>q.stop());setStud(false);E.ph=""};
 if(V.modal!=="tked"){cierra();return}E.ph="pre";modal();
 try{let bt=null;if(wb){bt=k.beat===curId&&buf?buf:await tnBuf(k.beat,await decAudio(await aget(k.beat)));}
  setStud(true,"play-and-record");ensureCtx();cx=ctx;if(!await gbVivo(cx))throw new Error("ctx");gbMide(st,cx);
  const lat=tkLat(k)/1000,lead=Math.min(3,a),l=S.lib.find(q=>q.id===k.beat),p=wb?gbPulso((l&&+l.bpm||0)*R):60/92,cta=lead<1.2,at=cx.currentTime+.3+(cta?4*p:0),t0=at+lead,t1=t0+(z-a);
  if(cta)for(let i=0;i<4;i++)srcs.push(gbTic(cx,at+lead-(4-i)*p<cx.currentTime?cx.currentTime+.05:at+lead-(4-i)*p,!i));
  const pon=(B,cuando,desde,dura,rate,g,hastaV)=>{const o=cx.createBufferSource(),v=cx.createGain();o.buffer=B;o.playbackRate.value=rate;v.gain.value=g;o.connect(v);v.connect(vgn);if(desde<0){cuando+=-desde/rate;desde=0}if(desde<B.duration)o.start(cuando,desde,dura);srcs.push(o)};
  if(bt)pon(bt,at,k.off+(a-lead-lat)*R,(lead+z-a+1)*R,R,1);
  if(lead>.05)pon(b,at,a-lead,lead,1,1);
  const ch=[];r=micRecorder(st,micMime());let c1=0;r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};r.onstart=()=>{c1=cx.currentTime};r.onerror=()=>{mal=true};const para=new Promise(o=>r.onstop=o),io=wb||cx?gbIo(st,cx)/1000:0;
  if(!await hasta(t0-.45)){cierra();return}TK.rec=r;TK.t0=performance.now();TK.tm=0;r.start(250);const c0=cx.currentTime;
  if(!await hasta(t0)){r.state!=="inactive"&&r.stop();cierra();return}E.ph="rec";{const e=document.getElementById("tlph");if(e)e.textContent=x("now")}hap("paso");
  if(!await hasta(t1+io+.25)||mal){r.state!=="inactive"&&r.stop();cierra();if(mal)throw new Error("rec");return}
  r.stop();await Promise.race([para,tWait(3000)]);const N=await decAudio(await new Blob(ch,{type:r.mimeType}).arrayBuffer()),d0=t0-(c1||c0)+io;cierra();
  const nb=await cose(b,N,a,z,d0);const nk=await nueva(s,nb,base(k)+" · "+x("sPun"),{off:k.off,...hereda(k)});if(!nk)throw 0;V.modal="takes";V.tkt="t";modal();msg(x("ok",nk.name))
 }catch(e){falla("regraba",e);cierra();if(V.modal==="tked")modal();msgErr(x("bad"))}}
const cose=window.tlCose=async(b,n,a,z,d0)=>{const sr=b.sampleRate,F=.012,o=new OfflineAudioContext(b.numberOfChannels,b.length,sr),v=o.createGain(),w=o.createGain(),p=o.createBufferSource(),q=o.createBufferSource(),z2=Math.min(z,b.duration);p.buffer=b;q.buffer=n;p.connect(v);q.connect(w);v.connect(o.destination);w.connect(o.destination);
 const ra=(g,x0,x1,t)=>{g.setValueAtTime(x0,Math.max(0,t));g.linearRampToValueAtTime(x1,Math.max(0,t)+F)};v.gain.setValueAtTime(1,0);w.gain.setValueAtTime(0,0);ra(v.gain,1,0,a);ra(w.gain,0,1,a);if(z2<b.duration-.03){ra(v.gain,0,1,z2-F);ra(w.gain,1,0,z2-F)}
 p.start(0);const e=d0-a;if(e>=0)q.start(0,e);else q.start(-e);return o.startRendering()};

let stw=false;
window.stFila=()=>esPro()?`<div class="gbc stf"><span class="sm1"><b>${x("st")}</b><span class="mut" id="stt" role="status">${x(stw?"stW":"stD")}</span></span><button class="ib" id="stb" data-a="pistas" aria-label="${x("st")}"${stw?" disabled":""}>${ic("share")}</button></div>`:"";
Object.assign(A,{
 ...Object.fromEntries(["pj","hu","cu"].map(k=>["mix"+k,(id,v)=>{MIX()[k]=+v;save();modal();tkCambia()}])),
 mixcm:(id,v)=>{MIX().cm=+v;save();modal();tkCambia()},
 mixnm:(id,v)=>{MIX().nm=+v;save();modal()},
 mixnr:(id,v)=>{MIX().nr=+v;save();modal();tkCambia()},
 mixaf:(id,v)=>{if(!esPro())return;MIX().af=+v;save();modal();tkCambia()},
 mixlp:(id,v)=>{MIX().lp=+v;save();modal()},
 tnmas:(id,v)=>{const l=cur();if(!l||TK.rec||TK.cd)return;l.tn=Math.max(-6,Math.min(6,(l.tn|0)+ +v));if(!l.tn)delete l.tn;save();tnPinta();document.querySelectorAll('.mt em').forEach(e=>{const c=e.closest('[data-id]');if(!c||c.dataset.id===l.id)(e.querySelector('led-t')||e).textContent=keyT(l)});pUI();clearTimeout(TN.tm);TN.job++;const i=l.id;TN.tm=setTimeout(()=>tnAplica(i),450)},
 tked:async id=>{if(TK.rec||TK.cd||TK.ask)return;const k=(song().takes||[]).find(q=>q.id===id);if(!k)return;try{const b=await tkDec(id);if(!b)throw 0;if(V.modal!=="takes")return;stopTake();const D=Math.floor(b.duration*20)/20;Object.assign(E,{id,b,D,a:0,z:D,pk:mkPeaks(b),ph:""});V.mic="";V.modal="tked";modal()}catch(e){msgErr(t("takeGone"))}},
 tkedx:()=>{if(E.ph)return;V.modal="takes";V.tkt="t";modal()},
 tkpunx:()=>{E.ph="";setTimeout(()=>{if(V.modal==="tked")modal()},60)},
 tkoir:async()=>{const k=toma();if(!k)return;if(!E.au){E.au=new Audio();mediaOwn(E.au,"")}const au=E.au;if(!au.paused&&au._k===E.id+E.a+E.z){au.pause();return}const w=await tkWav(trozo(E.b,E.a,E.z));if(E.url)URL.revokeObjectURL(E.url);E.url=URL.createObjectURL(w);au._k=E.id+E.a+E.z;const s=song();au._nm=k.name+" · "+f1(E.a)+"–"+f1(E.z);au._xt={name:au._nm,cover:covG(s)};au._pk=mkPeaks(trozo(E.b,E.a,E.z));audSes("playback");au.src=E.url;au.play().catch(()=>{})},
 tkcut:async()=>{const k=toma(),s=song();if(!k||E.a<.03&&E.z>E.D-.03)return;calla();const R=k.rate||1,o=hereda(k);if(k.off==null&&k.in!=null)o.in=k.in+E.a;try{const nk=await nueva(s,trozo(E.b,E.a,E.z),base(k)+" · "+x("sCut"),{off:k.off==null?null:k.off+E.a*R,...o});if(!nk)return;V.modal="takes";V.tkt="t";modal();msg(x("ok",nk.name))}catch(e){falla("recorte",e);msgErr(x("bad"))}},
 tkpun:()=>regraba(),
 pistas:async()=>{if(stw||!esPro())return;stw=true;const pinta=()=>{const a=document.getElementById("stt"),b=document.getElementById("stb");if(a)a.textContent=x(stw?"stW":"stD");if(b)b.disabled=stw};pinta();
  try{const L=await mqPistas();if(L){const n=safeN(song().title||"Lyricist"),F=[];for(const p of L){F.push({n:n+" - "+safeN(p.n)+".wav",d:new Uint8Array(await(await tkWav(p.b)).arrayBuffer())});p.b=null}await saveFile(n+" - "+safeN(x("st"))+".zip",zipMake(F))}}catch(e){falla("pistas",e);msgErr(t("maqNo"))}stw=false;pinta()}
});
})();
