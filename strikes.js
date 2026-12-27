/* Strikes: tres avisos por publicar o vender obras ajenas o por hacer trampas. Los pone una persona desde una denuncia
   (supabase/migracion-strikes.sql); aquí se explican, se leen y se responden. */
(function(){
const T={
 t:["Strikes","Strikes","违规警告","الإنذارات","Strike","Strikes"],
 de:["{n} de 3","{n} of 3","{n}/3","{n} من 3","{n} dari 3","{n} sur 3"],
 n:["Publicar o vender como tuyo algo ajeno lleva a perder la cuenta: tres strikes.","Publishing or selling someone else’s work as yours can cost you your account: three strikes.","将他人作品当作自己的发布或出售，累计三次警告将失去账户。","نشر عمل غيرك أو بيعه على أنه لك قد يُفقدك حسابك: ثلاثة إنذارات.","Menerbitkan atau menjual karya orang lain sebagai milikmu bisa membuatmu kehilangan akun: tiga strike.","Publier ou vendre l’œuvre d’autrui comme la tienne peut te coûter ton compte : trois strikes."],
 i:["Recibes un strike si publicas o vendes como tuyo un beat, una letra o una canción de otra persona, o si haces trampas para ganar méritos. Siempre lo decide una persona, nunca un sistema automático.","You get a strike if you publish or sell someone else’s beat, lyrics or song as yours, or cheat to earn merits. A person always decides, never an automatic system.","如果你将他人的伴奏、歌词或歌曲当作自己的发布或出售，或作弊获取积分，就会收到警告。始终由人工决定，绝不自动处理。","تتلقى إنذارًا إذا نشرت أو بعت إيقاعًا أو كلمات أو أغنية لغيرك على أنها لك، أو غششت لكسب النقاط. القرار دائمًا لإنسان، لا لنظام آلي.","Kamu mendapat strike jika menerbitkan atau menjual beat, lirik, atau lagu orang lain sebagai milikmu, atau curang demi poin. Selalu diputuskan oleh manusia, bukan sistem otomatis.","Tu reçois un strike si tu publies ou vends comme tien le beat, les paroles ou la chanson d’autrui, ou si tu triches pour gagner des mérites. C’est toujours une personne qui décide, jamais un système automatique."],
 r1:["Se retira la obra.","The work is taken down.","作品被下架。","يُزال العمل.","Karya diturunkan.","L’œuvre est retirée."],
 r2:["Además, 30 días sin publicar.","Plus 30 days without publishing.","并且 30 天内不能发布。","إضافةً إلى 30 يومًا دون نشر.","Ditambah 30 hari tidak bisa menerbitkan.","En plus, 30 jours sans publier."],
 r3:["Se elimina la cuenta, pasados 14 días para responder.","The account is deleted, after 14 days to reply.","给予 14 天申诉期后删除账户。","يُحذف الحساب بعد مهلة 14 يومًا للرد.","Akun dihapus, setelah 14 hari untuk menanggapi.","Le compte est supprimé, après 14 jours pour répondre."],
 ajena:["Obra ajena publicada como propia","Someone else’s work published as your own","将他人作品当作自己的发布","عمل لشخص آخر نُشر على أنه لك","Karya orang lain diterbitkan sebagai milik sendiri","Œuvre d’autrui publiée comme la tienne"],
 venta:["Venta de una obra ajena","Selling someone else’s work","出售他人作品","بيع عمل لشخص آخر","Menjual karya orang lain","Vente de l’œuvre d’autrui"],
 trampa:["Trampas para ganar méritos","Cheating to earn merits","作弊获取积分","غش لكسب النقاط","Curang demi poin","Triche pour gagner des mérites"],
 off:["Retirado: ya no cuenta","Withdrawn: it no longer counts","已撤销，不再计入","سُحب: لم يعد يُحتسب","Dicabut: tidak lagi dihitung","Retiré : il ne compte plus"],
 q:["Si no estás de acuerdo, responde en 14 días. Lo volveremos a revisar.","If you disagree, reply within 14 days. We’ll review it again.","如有异议，请在 14 天内回复，我们会重新审核。","إن لم توافق فأجب خلال 14 يومًا. سنراجعه مجددًا.","Jika tidak setuju, tanggapi dalam 14 hari. Kami akan meninjaunya lagi.","Si tu n’es pas d’accord, réponds sous 14 jours. Nous le réexaminerons."],
 ph:["Explica por qué la obra es tuya o qué permiso tienes","Explain why the work is yours or what permission you have","说明作品为何属于你，或你获得了什么许可","اشرح لماذا العمل لك أو ما الإذن الذي لديك","Jelaskan mengapa karya itu milikmu atau izin apa yang kamu punya","Explique pourquoi l’œuvre est à toi ou quelle autorisation tu as"],
 go:["Enviar respuesta","Send reply","发送回复","إرسال الرد","Kirim tanggapan","Envoyer la réponse"],
 sent:["Respuesta enviada","Reply sent","回复已发送","أُرسل الرد","Tanggapan terkirim","Réponse envoyée"],
 mine:["Tu respuesta","Your reply","你的回复","ردك","Tanggapanmu","Ta réponse"],
 k:["te ha puesto un strike","gave you a strike","向你发出了警告","وجّه إليك إنذارًا","memberimu strike","t’a mis un strike"],
 k0:["ha retirado un strike","withdrew a strike","撤销了一次警告","سحب إنذارًا","mencabut strike","a retiré un strike"],
 kr:["ha respondido a un strike","replied to a strike","回复了警告","ردّ على إنذار","menanggapi strike","a répondu à un strike"],
 put:["Poner strike","Give a strike","发出警告","توجيه إنذار","Beri strike","Mettre un strike"],
 why:["Motivo","Reason","原因","السبب","Alasan","Motif"],
 nph:["Qué ha pasado y cómo lo has comprobado. Lo leerá la persona.","What happened and how you checked it. The person will read it.","发生了什么、你如何核实。对方会看到。","ما حدث وكيف تحققت منه. سيقرؤه الشخص.","Apa yang terjadi dan bagaimana kamu memeriksanya. Orangnya akan membacanya.","Ce qui s’est passé et comment tu l’as vérifié. La personne le lira."],
 act:["Strikes en vigor: {n} de 3","Active strikes: {n} of 3","有效警告：{n}/3","الإنذارات السارية: {n} من 3","Strike aktif: {n} dari 3","Strikes en vigueur : {n} sur 3"],
 rem:["Retirar strike","Withdraw strike","撤销警告","سحب الإنذار","Cabut strike","Retirer le strike"],
 cl:["Eliminar la cuenta","Delete the account","删除该账户","حذف الحساب","Hapus akun","Supprimer le compte"],
 cl2:["Se borra todo y no se puede deshacer","Everything is erased and can’t be undone","将全部删除且无法恢复","سيُمحى كل شيء ولا يمكن التراجع","Semua terhapus dan tak bisa dibatalkan","Tout est effacé, sans retour possible"],
 done:["Hecho","Done","已完成","تم","Selesai","C’est fait"],sure:["¿Seguro? Toca otra vez","Sure? Tap again","确定吗？再点一次","متأكد؟ المس مرة أخرى","Yakin? Ketuk lagi","Sûr ? Touche encore"],
 e:["No se pudo completar. Prueba otra vez.","Couldn’t finish. Try again.","未能完成，请重试。","تعذّر الإتمام. حاول مجددًا.","Gagal. Coba lagi.","Impossible pour l’instant. Réessaie."],
 e24:["Ya tiene un strike de hoy. Lo descubierto a la vez cuenta como uno.","They already have a strike today. Works found together count as one.","今天已有一次警告。同时发现的计为一次。","لديه إنذار اليوم. ما يُكتشف معًا يُحتسب واحدًا.","Sudah ada strike hari ini. Temuan bersamaan dihitung satu.","Un strike a déjà été mis aujourd’hui. Ce qui est découvert ensemble compte pour un."],
 en:["Escribe el motivo (10 letras o más)","Write the reason (10 letters or more)","请填写原因（至少 10 个字）","اكتب السبب (10 أحرف على الأقل)","Tulis alasannya (minimal 10 huruf)","Écris le motif (10 lettres ou plus)"],
 aj:["Ese audio ya lo publicó otra persona. Si es tuyo, escríbenos desde Ajustes, en Ayuda.","Someone else already published that audio. If it’s yours, write to us from Settings, under Help.","该音频已由他人发布。如果是你的作品，请在设置的帮助中联系我们。","نشر شخص آخر هذا الصوت من قبل. إن كان لك فراسلنا من الإعدادات، قسم المساعدة.","Audio itu sudah diterbitkan orang lain. Jika milikmu, hubungi kami lewat Bantuan di Pengaturan.","Cet audio a déjà été publié par quelqu’un d’autre. S’il est à toi, écris-nous depuis Réglages, dans Aide."],
 re:["Esta obra se retiró con un strike y no se puede volver a publicar.","This work was taken down with a strike and can’t be published again.","该作品因警告被下架，不能再次发布。","أُزيل هذا العمل بإنذار ولا يمكن نشره مجددًا.","Karya ini diturunkan karena strike dan tidak bisa diterbitkan lagi.","Cette œuvre a été retirée avec un strike et ne peut plus être publiée."],
 sa:["Ahora no puedes publicar por tus strikes. Míralos en Ajustes, en Cuenta.","You can’t publish right now because of your strikes. See them in Settings, under Account.","由于警告，你目前无法发布。请在设置的账户中查看。","لا يمكنك النشر الآن بسبب إنذاراتك. اطّلع عليها في الإعدادات، قسم الحساب.","Kamu belum bisa menerbitkan karena strike. Lihat di Pengaturan, bagian Akun.","Tu ne peux pas publier pour l’instant à cause de tes strikes. Vois-les dans Réglages, dans Compte."]
};
const x=(k,o)=>{const i=(S.lang|0)>=0&&(S.lang|0)<6?S.lang|0:0;let s=T[k][i];if(o)for(const z in o)s=s.replace("{"+z+"}",o[z]);return s};
const c=()=>window.lyricSB,FU="3bc4c63b-08a4-4867-b89d-1e4f5282556e",COL="id,numero,motivo,obra,nota,at,retirado_at,respuesta,respuesta_at";
const fecha=d=>{try{return new Date(d).toLocaleDateString(["es","en","zh","ar","id","fr"][S.lang|0]||"es",{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}};
const puntos=n=>`<span class="stkp" aria-hidden="true">${[1,2,3].map(i=>`<i${i<=n?' class="on"':""}></i>`).join("")}</span>`;
/* frase corta donde se publica */
window.stkNote=()=>`<p class="mut stkn">${esc(x("n"))}</p>`;
/* lo que responde el servidor al publicar, en claro. "" si no es cosa de strikes */
window.stkErr=e=>{const m=String((e&&(e.message||e.code))||e||"");return /beat_ajeno/.test(m)?x("aj"):/retirada/.test(m)?x("re"):/sancion/.test(m)?x("sa"):""};
const uno=(s,ab)=>`<div class="stk1${s.retirado_at?" off":""}"><b>${esc(x(s.motivo))}</b><span class="mut">${esc([s.obra,fecha(s.at)].filter(Boolean).join(" · "))}</span><p>${esc(s.nota)}</p>${s.retirado_at?`<p class="mut">${esc(x("off"))}</p>`:s.respuesta?`<p class="mut">${esc(x("mine"))}: ${esc(s.respuesta)}</p>`:Date.now()-Date.parse(s.at)<12096e5?`<p class="mut">${esc(x("q"))}</p><textarea class="nt" rows="3" maxlength="1000" placeholder="${esc(x("ph"))}" aria-label="${esc(x("ph"))}"></textarea><div class="row"><button type="button" class="pill xs" data-stkr="${esc(s.id)}">${esc(x("go"))}</button></div><p class="mut stkm" aria-live="polite"></p>`:""}</div>`;
const une=box=>box.querySelectorAll("[data-stkr]").forEach(b=>b.onclick=async ev=>{ev.stopPropagation();const w=b.closest(".stk1"),ta=w.querySelector("textarea"),v=ta.value.trim();if(!v){ta.focus();return}b.disabled=true;
  try{const r=await c().rpc("responder_strike",{p_id:b.dataset.stkr,p_texto:v.slice(0,1000)});if(r.error||!r.data)throw 0;ta.remove();b.parentElement.remove();w.querySelector(".stkm").textContent=x("sent")}catch(e){b.disabled=false;w.querySelector(".stkm").textContent=x("e")}});
/* Ajustes, Cuenta */
window.stkCard=()=>{setTimeout(carga,0);
  return `<div class="card bkc stkc"><div class="bkh"><span class="sic" style="--c:#c9793f">${ic("flag")}</span><b>${esc(x("t"))}</b><span class="stkh"></span></div><p class="mut bkl">${esc(x("i"))}</p><ol class="stkl">${["r1","r2","r3"].map(k=>`<li>${esc(x(k))}</li>`).join("")}</ol><div class="stkv"></div></div>`};
async function carga(){const card=document.querySelector(".stkc");if(!card||GUEST||typeof UID==="undefined"||!UID||!c())return;
  try{const r=await c().from("strikes").select(COL).eq("user_id",UID).order("at",{ascending:false}).limit(20);if(r.error||!card.isConnected)return;const L=r.data||[],n=L.filter(s=>!s.retirado_at).length;
    card.querySelector(".stkh").innerHTML=puntos(n)+`<span class="mut">${esc(x("de",{n}))}</span>`;const v=card.querySelector(".stkv");v.innerHTML=L.map(s=>uno(s)).join("");une(v)}catch(e){}}
/* campana */
window.stkKind=k=>k==="strike"?x("k"):k==="strike_no"?x("k0"):k==="strike_r"?x("kr"):"";
window.stkNt=async n=>{const r=await c().from("strikes").select(COL).eq("id",n.ref_id).maybeSingle();if(r.error)throw r.error;const s=r.data;if(!s)return"";
  if(n.kind!=="strike_r")return uno(s)+(n.kind==="strike"&&!s.retirado_at?`<p class="mut">${esc(x("r"+s.numero))}</p>`:"");
  return `<div class="stk1"><b>${esc(x(s.motivo))}</b><span class="mut">${esc([s.obra,fecha(s.at)].filter(Boolean).join(" · "))}</span><p>${esc(s.nota)}</p><p class="ntex">${esc(s.respuesta||"").replace(/\n/g,"<br>")}</p>${s.retirado_at?`<p class="mut">${esc(x("off"))}</p>`:`<div class="row"><button type="button" class="pill xs" data-stkq="${esc(s.id)}">${esc(x("rem"))}</button></div><p class="mut stkm" aria-live="polite"></p>`}</div>`};
/* denuncia abierta por la cuenta fundadora */
window.stkRep=async n=>{const r=await c().rpc("ver_strikes",{p_report:n.ref_id}),d=!r.error&&r.data&&r.data[0];if(!d)return"";n.stk=d;const ya=d.de_denuncia&&!d.retirado;
  return `<div class="stkf"><div class="stkh">${puntos(d.activos)}<span class="mut">${esc(x("act",{n:d.activos}))}</span></div>${ya?`<div class="row"><button type="button" class="pill xs" data-stkq="${esc(d.de_denuncia)}">${esc(x("rem"))}</button></div>`:d.activos<3?`<label class="fl">${esc(x("why"))}<select>${["ajena","venta","trampa"].map(k=>`<option value="${k}">${esc(x(k))}</option>`).join("")}</select></label><textarea class="nt" rows="3" maxlength="600" placeholder="${esc(x("nph"))}" aria-label="${esc(x("nph"))}"></textarea><div class="row"><button type="button" class="pill xs dgr" data-stkp>${esc(x("put"))}</button></div>`:""}${d.cerrable?`<p class="mut">${esc(x("cl2"))}</p><div class="row"><button type="button" class="pill xs dgr" data-stkx>${esc(x("cl"))}</button></div>`:""}<p class="mut stkm" aria-live="polite"></p></div>`};
window.stkWire=(box,n,fin)=>{une(box);const m=t=>{const e=box.querySelector(".stkm");if(e)e.textContent=t};
  const dos=(b,f)=>{if(!b)return;const lb=b.textContent;b.onclick=async ev=>{ev.stopPropagation();if(!b.dataset.c){b.dataset.c=1;b.textContent=x("sure");setTimeout(()=>{if(b.isConnected&&b.dataset.c){delete b.dataset.c;b.textContent=lb}},4000);return}
    delete b.dataset.c;b.textContent=lb;b.disabled=true;try{await f();b.closest(".row").remove();m(x("done"));fin&&fin()}catch(e){b.disabled=false;m(typeof e==="string"?e:/muy_seguido/.test((e&&e.message)||"")?x("e24"):x("e"))}}};
  dos(box.querySelector("[data-stkp]"),async()=>{const nt=box.querySelector(".stkf textarea").value.trim();if(nt.length<10)throw x("en");const r=await c().rpc("poner_strike",{p_report:n.ref_id,p_motivo:box.querySelector(".stkf select").value,p_nota:nt});if(r.error)throw r.error});
  dos(box.querySelector("[data-stkq]"),async()=>{const r=await c().rpc("quitar_strike",{p_id:box.querySelector("[data-stkq]").dataset.stkq});if(r.error||!r.data)throw r.error||0});
  dos(box.querySelector("[data-stkx]"),async()=>{if(!n.rp||!n.rp.persona)throw 0;const r=await c().functions.invoke("delete-account",{body:{usuario:n.rp.persona}});if(r.error||!r.data||!r.data.ok)throw 0})};
})();
