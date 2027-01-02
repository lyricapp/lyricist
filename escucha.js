(()=>{"use strict";
if(typeof PC==="undefined"||typeof document==="undefined"||window.__escMez)return;
window.__escMez=1;
const X={
 ti:["Escuchar mezcla","Listen to the mix","听混音","استمع إلى المزيج","Dengar mix","Écouter le mix","Ascolta il mix"],
 de:["Solo se escucha aquí, en el reproductor. No se abre el mezclador ni se descarga.","It only plays here, in the player. The mixer does not open and nothing downloads.","只能在此播放器中收听。不会打开调音台，也不会下载。","يُسمَع هنا فقط في المشغّل. لا يُفتح الخلاط ولا يُنزَّل شيء.","Hanya diputar di sini, di pemutar. Mixer tidak terbuka dan tidak ada unduhan.","Lecture ici seulement, dans le lecteur. Le mixeur ne s’ouvre pas et rien ne se télécharge.","Si ascolta solo qui, nel lettore. Il mixer non si apre e non si scarica nulla."],
 pe:["Quién puede escucharla","Who can listen","谁可以收听","من يمكنه الاستماع","Siapa yang bisa mendengar","Qui peut l’écouter","Chi può ascoltarlo"],
 co:["Compartir mezcla","Share the mix","分享混音","مشاركة المزيج","Bagikan mix","Partager le mix","Condividi il mix"],
 ac:["Actualizar mezcla","Update the mix","更新混音","تحديث المزيج","Perbarui mix","Mettre à jour le mix","Aggiorna il mix"],
 re:["Retirar mezcla","Remove the mix","撤下混音","إزالة المزيج","Tarik mix","Retirer le mix","Rimuovi il mix"],
 ok:["Mezcla compartida.","Mix shared.","混音已分享。","تمت مشاركة المزيج.","Mix dibagikan.","Mix partagé.","Mix condiviso."],
 qu:["Mezcla retirada.","Mix removed.","混音已撤下。","أُزيل المزيج.","Mix ditarik.","Mix retiré.","Mix rimosso."],
 pr:["Preparando la mezcla…","Preparing the mix…","正在准备混音…","جارٍ تجهيز المزيج…","Menyiapkan mix…","Préparation du mix…","Preparazione del mix…"],
 gz:["Guardando la mezcla…","Saving the mix…","正在保存混音…","جارٍ حفظ المزيج…","Menyimpan mix…","Enregistrement du mix…","Salvataggio del mix…"],
 gv:["Mezcla guardada","Mix saved","混音已保存","حُفظ المزيج","Mix tersimpan","Mix enregistré","Mix salvato"],
 pm:["Activando permisos…","Turning permissions on…","正在开启权限…","جارٍ تفعيل الأذونات…","Mengaktifkan izin…","Activation des permissions…","Attivazione dei permessi…"],
 cg:["Cargando la mezcla…","Loading the mix…","正在加载混音…","جارٍ تحميل المزيج…","Memuat mix…","Chargement du mix…","Caricamento del mix…"],
 ls:["Lista","Ready","已就绪","جاهز","Siap","Prêt","Pronto"],
 ha:["Todavía no hay mezcla en el mezclador de esta canción.","There is no mix in this song’s mixer yet.","这首歌的调音台里还没有混音。","لا يوجد مزيج بعد في خلاط هذه الأغنية.","Belum ada mix di mixer lagu ini.","Il n’y a pas encore de mix dans le mixeur de cette chanson.","Non c’è ancora un mix nel mixer di questa canzone."],
 no:["Todavía no hay mezcla compartida.","No mix shared yet.","尚未分享混音。","لا يوجد مزيج مشترك بعد.","Belum ada mix yang dibagikan.","Aucun mix partagé pour l’instant.","Nessun mix condiviso ancora."],
 er:["No se pudo. Comprueba la conexión e inténtalo otra vez.","It didn’t work. Check your connection and try again.","未能完成。检查网络后重试。","تعذّر ذلك. تحقّق من الاتصال وحاول مجددًا.","Tidak bisa. Periksa koneksi dan coba lagi.","Impossible. Vérifie ta connexion et réessaie.","Non è riuscito. Controlla la connessione e riprova."],
 ep:["No se pudo preparar la mezcla de esta canción. Abre Mezclar, comprueba que los bloques suenan e inténtalo otra vez.","The mix for this song could not be prepared. Open Mix, check the blocks play and try again.","无法准备这首歌的混音。打开混音，确认各块能播放后重试。","تعذّر تجهيز مزيج هذه الأغنية. افتح الخلط وتأكد أن المقاطع تعمل ثم حاول مجددًا.","Mix lagu ini tidak bisa disiapkan. Buka Mix, periksa blok berbunyi lalu coba lagi.","Impossible de préparer le mix de cette chanson. Ouvre Mixer, vérifie que les blocs sonnent et réessaie.","Impossibile preparare il mix di questa canzone. Apri Mix, verifica che i blocchi suonino e riprova."],
 pl:["Reproducir la mezcla","Play the mix","播放混音","تشغيل المزيج","Putar mix","Lire le mix","Riproduci il mix"],
 pa:["Pausar la mezcla","Pause the mix","暂停混音","إيقاف المزيج مؤقتًا","Jeda mix","Mettre le mix en pause","Metti in pausa il mix"],
 fe:["Compartida el","Shared on","分享于","تمت مشاركتها في","Dibagikan pada","Partagé le","Condiviso il"],
 pu:["Escucha como tu público","Hear it like your audience","像听众一样听","اسمع كما يسمع جمهورك","Dengar seperti penontonmu","Écoute comme ton public","Ascolta come il tuo pubblico"],
 mo:["Original","Original","原声","الأصلي","Asli","Original","Originale"],
 mv:["Altavoz móvil","Phone speaker","手机扬声器","مكبر الهاتف","Speaker ponsel","Haut-parleur","Altoparlante"],
 ca:["Coche","Car","汽车","السيارة","Mobil","Voiture","Auto"],
 cl:["Club","Club","夜店","النادي","Klub","Club","Club"],
 mn:["Mono","Mono","单声道","أحادي","Mono","Mono","Mono"],
 bj:["Bajita","Very quiet","很小声","بصوت خافت","Sangat pelan","Tout bas","Pianissimo"],
 bn:["Si la voz se entiende bajita, la mezcla está equilibrada.","If the voice is clear this quiet, the mix is balanced.","如果这么小声歌声仍清楚，混音就是平衡的。","إذا كان الصوت واضحًا بهذا الخفوت، فالمزيج متوازن.","Jika vokal tetap jelas sepelan ini, mix-nya seimbang.","Si la voix reste claire aussi bas, le mix est équilibré.","Se la voce si capisce così piano, il mix è equilibrato."],
 op:["Opciones de escucha","Listening options","收听选项","خيارات الاستماع","Opsi dengar","Options d’écoute","Opzioni di ascolto"],
 si:["Encendida","On","已开启","مفعّلة","Aktif","Activée","Attiva"],
 ap:["Apagada","Off","已关闭","مطفأة","Mati","Éteinte","Spenta"],
 li:["Mezcla lista, sin permiso activo","Mix ready, no active permission","混音已备好，无生效权限","المزيج جاهز، بلا إذن مفعّل","Mix siap, tanpa izin aktif","Mix prêt, sans permission active","Mix pronto, senza permesso attivo"],
 pn:["Invitación pendiente","Invitation pending","邀请待接受","الدعوة معلّقة","Undangan tertunda","Invitation en attente","Invito in attesa"],
 nd:["Aquí no se pudo aplicar el efecto; se escucha el original.","The effect could not be applied here; you hear the original.","此处无法应用效果；正在播放原声。","تعذّر تطبيق التأثير هنا؛ تسمع الأصلي.","Efek tidak dapat diterapkan di sini; kamu mendengar yang asli.","L’effet n’a pas pu s’appliquer ici ; tu entends l’original.","L’effetto non si è potuto applicare qui; ascolti l’originale."],
 av:["Activar escucha","Turn listening on","开启收听","تفعيل الاستماع","Aktifkan dengar","Activer l’écoute","Attiva l’ascolto"],
 dv:["Desactivar escucha","Turn listening off","关闭收听","إيقاف الاستماع","Matikan dengar","Désactiver l’écoute","Disattiva l’ascolto"],
 ea:["Escucha activa.","Listening is on.","收听已开启。","الاستماع مفعّل.","Dengar aktif.","Écoute activée.","Ascolto attivo."],
 ed:["Escucha desactivada.","Listening is off.","收听已关闭。","الاستماع متوقف.","Dengar mati.","Écoute désactivée.","Ascolto disattivato."],
 ad:["Se prepara tu mezcla tal cual está en el mezclador y queda lista para quien tenga permiso. Si cambias la mezcla, desactívala y vuelve a activarla.","Your mix is prepared just as it is in the mixer and becomes ready for whoever has permission. If you change the mix, turn it off and on again.","将按调音台中现有的样子准备你的混音，供有权限的人收听。如果你改动混音，请关闭后重新开启。","يُجهَّز مزيجك كما هو في الخلاط ويصبح جاهزًا لمن لديه إذن. إذا غيّرت المزيج فأوقفه ثم فعّله من جديد.","Mix kamu disiapkan persis seperti di mixer dan siap untuk yang punya izin. Jika kamu mengubah mix, matikan lalu aktifkan lagi.","Ton mix est préparé tel quel dans le mixeur et devient prêt pour qui a la permission. Si tu changes le mix, désactive puis réactive l’écoute.","Il tuo mix viene preparato così com’è nel mixer e diventa pronto per chi ha il permesso. Se cambi il mix, disattiva e riattiva l’ascolto."],
 gt:["Tu colaboración, en corto","Your collaboration, briefly","你的协作，简要说明","تعاونك باختصار","Kolaborasimu, singkatnya","Ta collaboration, en bref","La tua collaborazione, in breve"],
 gi:["Estos son los botones de arriba. Toca fuera de esta tarjeta para cerrarla.","These are the buttons above. Tap outside this card to close it.","这些是上方按钮。点按此卡片外即可关闭。","هذه هي الأزرار في الأعلى. المس خارج هذه البطاقة لإغلاقها.","Ini tombol-tombol di atas. Ketuk di luar kartu ini untuk menutupnya.","Voici les boutons ci-dessus. Touche hors de cette carte pour la fermer.","Questi sono i pulsanti sopra. Tocca fuori da questa scheda per chiuderla."],
 gg:["Las caras son quienes colaboran. Sin color: invitación pendiente. Con color: ya aceptó.","The faces are your collaborators. No colour: invitation pending. In colour: already accepted.","头像是协作者。无色：邀请待接受。有色：已接受。","الوجوه هي المتعاونون. بلا لون: الدعوة معلّقة. بالألوان: قُبلت.","Wajah adalah kolaborator. Tanpa warna: undangan tertunda. Berwarna: sudah diterima.","Les visages sont les collaborateurs. Sans couleur : invitation en attente. En couleur : déjà acceptée.","I volti sono i collaboratori. Senza colore: invito in attesa. A colori: già accettato."],
 gw:["Onda: toca una vez para abrir la escucha de la mezcla compartida. La luz encendida avisa de que la escucha está activa.","Wave: tap once to open listening for the shared mix. The lit light means listening is on.","波形：点按一次打开共享混音的收听。灯亮表示收听已开启。","الموجة: المس مرة واحدة لفتح الاستماع إلى المزيج المشترك. الضوء المضاء يعني أن الاستماع مفعّل.","Gelombang: ketuk sekali untuk membuka dengar mix bersama. Lampu menyala berarti dengar aktif.","Onde : touche une fois pour ouvrir l’écoute du mix partagé. Le voyant allumé signale l’écoute active.","Onda: tocca una volta per aprire l’ascolto del mix condiviso. La luce accesa segnala l’ascolto attivo."],
 gl:["Teléfono: llama a quienes colaboran contigo en esta canción.","Phone: call the people collaborating with you on this song.","电话：呼叫与你协作这首歌的人。","الهاتف: اتصل بمن يتعاونون معك في هذه الأغنية.","Telepon: hubungi orang yang berkolaborasi denganmu di lagu ini.","Téléphone : appelle les personnes qui collaborent avec toi sur cette chanson.","Telefono: chiama chi collabora con te in questa canzone."],
 gp:["Enviar: propone publicar la canción. La otra parte tendrá que aceptarlo.","Send: proposes publishing the song. The other side must accept it.","发送：提议发布歌曲。对方需要接受。","إرسال: يقترح نشر الأغنية. وعلى الطرف الآخر قبوله.","Kirim: mengusulkan menerbitkan lagu. Pihak lain harus menerimanya.","Envoyer : propose de publier la chanson. L’autre partie devra accepter.","Invia: propone di pubblicare la canzone. L’altra parte dovrà accettare."],
 ga:["Aceptar: apruebas publicar la canción.","Accept: you approve publishing the song.","接受：你批准发布歌曲。","قبول: توافق على نشر الأغنية.","Terima: kamu menyetujui penerbitan lagu.","Accepter : tu approuves la publication de la chanson.","Accetta: approvi la pubblicazione della canzone."],
 gr:["Rechazar: no apruebas publicar la canción.","Reject: you do not approve publishing the song.","拒绝：你不批准发布歌曲。","رفض: لا توافق على نشر الأغنية.","Tolak: kamu tidak menyetujui penerbitan lagu.","Refuser : tu n’approuves pas la publication de la chanson.","Rifiuta: non approvi la pubblicazione della canzone."],
 gd:["Retirar: quitas tu propuesta y terminas la colaboración. Tu página vuelve a como estaba antes de invitar.","Withdraw: you remove your proposal and end the collaboration. Your page returns to how it was before you invited.","撤回：撤下提议并结束协作。页面恢复到邀请前的样子。","سحب: تزيل اقتراحك وتنهي التعاون. تعود صفحتك كما كانت قبل الدعوة.","Tarik: kamu membatalkan usulan dan mengakhiri kolaborasi. Halamanmu kembali seperti sebelum mengundang.","Retirer : tu enlèves ta proposition et termines la collaboration. Ta page redevient comme avant l’invitation.","Ritira: rimuovi la proposta e termini la collaborazione. La tua pagina torna com’era prima dell’invito."],
 gu:["Despublicar: la canción deja de estar publicada.","Unpublish: the song stops being published.","取消发布：歌曲不再公开。","إلغاء النشر: تتوقف الأغنية عن كونها منشورة.","Batal terbit: lagu tidak lagi diterbitkan.","Dépublier : la chanson cesse d’être publiée.","Annulla pubblicazione: la canzone non è più pubblicata."],
 go:["Toca para usar esta acción de la colaboración.","Tap to use this collaboration action.","点按使用此协作操作。","المس لاستخدام إجراء التعاون هذا.","Ketuk untuk memakai tindakan kolaborasi ini.","Touche pour utiliser cette action de collaboration.","Tocca per usare questa azione di collaborazione."],
 gc:["Quién colabora","Who is collaborating","谁在协作","من يتعاون","Siapa yang berkolaborasi","Qui collabore","Chi collabora"],
 ge:["Terminar colaboración","End collaboration","结束协作","إنهاء التعاون","Akhiri kolaborasi","Terminer la collaboration","Termina la collaborazione"],
 gf:["Salir: terminas la colaboración y tu página vuelve a como estaba antes de invitar.","Leave: you end the collaboration and your page returns to how it was before you invited.","离开：结束协作，页面恢复到邀请前的样子。","المغادرة: تنهي التعاون وتعود صفحتك كما كانت قبل الدعوة.","Keluar: kamu mengakhiri kolaborasi dan halamanmu kembali seperti sebelum mengundang.","Sortir : tu termines la collaboration et ta page redevient comme avant l’invitation.","Esci: termini la collaborazione e la tua pagina torna com’era prima dell’invito."],
 cs:["Como suena","As it sounds","原样","كما يبدو","Seperti bunyinya","Tel quel","Come suona"],
 cb:["Bloques + beat","Blocks + beat","音块 + 伴奏","المقاطع + الإيقاع","Blok + beat","Blocs + beat","Blocchi + beat"],
 gx:["Entendido","Got it","明白了","فهمت","Mengerti","Compris","Capito"],
 rl:["Permiso listo: podrá escucharla al aceptar.","Permission ready: they will be able to listen once they accept.","权限已备好：接受后即可收听。","الإذن جاهز: سيتمكن من الاستماع عند القبول.","Izin siap: bisa mendengarkan setelah menerima.","Permission prête : pourra l’écouter dès l’acceptation.","Permesso pronto: potrà ascoltarla appena accetta."],
 p1t:["Primera escucha","First listen","第一次收听","الاستماع الأول","Dengar pertama","Première écoute","Primo ascolto"],
 p1d:["Escúchala con calma y cuéntale qué te llega. Tu respuesta queda en la canción.","Listen calmly and tell them what reaches you. Your reply stays in the song.","慢慢听，告诉对方你的感受。你的回复会留在歌曲里。","استمع بهدوء وأخبره بما وصلك. يبقى ردّك في الأغنية.","Dengar dengan tenang dan ceritakan kesanmu. Balasanmu tinggal di lagu.","Écoute calmement et dis ce qui te touche. Ta réponse reste dans la chanson.","Ascolta con calma e racconta cosa ti arriva. La tua risposta resta nella canzone."],
 p1a:["Me gusta así","I like it as it is","我喜欢这样","يعجبني هكذا","Aku suka begini","Ça me plaît ainsi","Mi piace così"],
 p1b:["Tengo una idea","I have an idea","我有个想法","عندي فكرة","Aku punya ide","J’ai une idée","Ho un’idea"],
 p1c:["Quiero proponer otra parte","I want to suggest another part","我想提议另一部分","أريد اقتراح جزء آخر","Aku ingin mengusulkan bagian lain","Je veux proposer une autre partie","Voglio proporre un’altra parte"],
 p1ph:["Si quieres, añade algo más","Add anything else, if you like","想补充的话写在这里","أضف ما تريد إن أحببت","Tambahkan apa pun, jika mau","Ajoute autre chose, si tu veux","Aggiungi altro, se vuoi"],
 p1en:["Enviar mi respuesta","Send my reply","发送我的回复","إرسال ردّي","Kirim balasanku","Envoyer ma réponse","Invia la mia risposta"],
 p1sa:["Escuchar sin responder ahora","Listen without replying now","先听，暂不回复","الاستماع دون ردّ الآن","Dengar tanpa membalas sekarang","Écouter sans répondre maintenant","Ascoltare senza rispondere ora"],
 p1ok:["Respuesta guardada en la canción.","Reply saved in the song.","回复已保存在歌曲中。","حُفظ الردّ في الأغنية.","Balasan tersimpan di lagu.","Réponse enregistrée dans la chanson.","Risposta salvata nella canzone."],
 p1no:["Todavía no se pudo guardar tu respuesta. Sigue aquí: inténtalo otra vez.","Your reply could not be saved yet. It is still here: try again.","回复还未能保存。它仍在这里，请重试。","لم يُحفظ ردّك بعد. ما زال هنا: حاول مجددًا.","Balasanmu belum tersimpan. Masih di sini: coba lagi.","Ta réponse n’a pas encore pu être enregistrée. Elle est toujours là : réessaie.","La tua risposta non è ancora stata salvata. È ancora qui: riprova."],
 aq:["Comentar aquí","Comment here","在此评论","علّق هنا","Komentari di sini","Commenter ici","Commenta qui"],
 aen:["Enviar comentario","Send comment","发送评论","إرسال التعليق","Kirim komentar","Envoyer le commentaire","Invia il commento"],
 aok:["Comentario guardado.","Comment saved.","评论已保存。","حُفظ التعليق.","Komentar tersimpan.","Commentaire enregistré.","Commento salvato."],
 prt:["Comparar versiones","Compare versions","比较版本","مقارنة النسخ","Bandingkan versi","Comparer les versions","Confronta le versioni"],
 prd:["Toca una versión para escucharla en el mismo punto. Se guardan las tres últimas propuestas.","Tap a version to hear it at the same point. The latest three suggestions are kept.","点按版本即可在同一位置收听。保留最近三条提议。","المس نسخة لسماعها عند النقطة نفسها. تُحفظ آخر ثلاثة اقتراحات.","Ketuk versi untuk mendengarnya di titik yang sama. Tiga usulan terakhir disimpan.","Touche une version pour l’écouter au même point. Les trois dernières propositions sont gardées.","Tocca una versione per ascoltarla allo stesso punto. Restano le ultime tre proposte."],
 pra:["Actual","Current","当前","الحالية","Saat ini","Actuelle","Attuale"],
 prq:["Qué cambié","What I changed","我改了什么","ما غيّرته","Yang kuubah","Ce que j’ai changé","Cosa ho cambiato"],
 prph:["Nota corta: qué cambiaste","Short note: what you changed","简短说明：你改了什么","ملاحظة قصيرة: ما غيّرته","Catatan singkat: yang kamu ubah","Note courte : ce que tu as changé","Nota breve: cosa hai cambiato"],
 prm:["Proponer esta mezcla","Suggest this mix","提议这个混音","اقترح هذا المزيج","Usulkan mix ini","Proposer ce mix","Proponi questo mix"],
 prp:["Proponer un audio","Suggest an audio file","提议一个音频","اقترح ملفًا صوتيًا","Usulkan berkas audio","Proposer un audio","Proponi un audio"],
 prok:["Propuesta guardada. Queda entre las tres últimas.","Suggestion saved. It stays among the latest three.","提议已保存，位于最近三条之中。","حُفظ الاقتراح وبقي بين آخر ثلاثة.","Usulan tersimpan, di antara tiga terakhir.","Proposition enregistrée, parmi les trois dernières.","Proposta salvata, tra le ultime tre."],
 prno:["No se pudo guardar la propuesta. No quedó guardada: inténtalo otra vez.","The suggestion could not be saved. Nothing was kept: try again.","提议未能保存，没有留下记录，请重试。","لم يُحفظ الاقتراح ولم يبقَ شيء: حاول مجددًا.","Usulan tidak tersimpan. Tidak ada yang disimpan: coba lagi.","La proposition n’a pas pu être enregistrée. Rien n’est gardé : réessaie.","La proposta non è stata salvata. Non resta nulla: riprova."],
 prmp:["Ese audio debe ser MP3 para proponerlo aquí.","That audio must be MP3 to suggest it here.","该音频必须是 MP3 才能在此提议。","يجب أن يكون الصوت MP3 لاقتراحه هنا.","Audio itu harus MP3 untuk diusulkan di sini.","Cet audio doit être en MP3 pour être proposé ici.","Quell’audio deve essere MP3 per proporlo qui."],
 prx:["Quitar propuesta","Remove suggestion","移除提议","إزالة الاقتراح","Hapus usulan","Retirer la proposition","Togli la proposta"],
 prde:["Propuesta de {q}","Suggestion by {q}","{q} 的提议","اقتراح من {q}","Usulan dari {q}","Proposition de {q}","Proposta di {q}"],
 pa1:["Privada entre vosotros","Private between you","你们之间私密","خاصة بينكما","Pribadi di antara kalian","Privée entre vous","Privata tra voi"],
 pa2:["Sin descarga","No download","不可下载","دون تنزيل","Tanpa unduhan","Sans téléchargement","Senza download"],
 pa2s:["Descarga permitida para ti","Download allowed for you","你可下载","التنزيل مسموح لك","Unduhan diizinkan untukmu","Téléchargement autorisé pour toi","Download consentito per te"],
 pa3:["Publicar requiere acuerdo de ambos","Publishing requires agreement from both sides","发布需双方同意","النشر يتطلب اتفاق الطرفين","Menerbitkan perlu persetujuan kedua pihak","Publier demande l’accord des deux côtés","Pubblicare richiede l’accordo di entrambe le parti"],
 paT:["Nuestro pacto","Our agreement","我们的约定","اتفاقنا","Perjanjian kita","Notre accord","Il nostro accordo"],
 paC:["Acepto el pacto: escucho solo dentro de esta colaboración, sin copiar ni compartir fuera.","I accept the agreement: I listen only inside this collaboration, without copying or sharing outside.","我接受约定：只在本合作内收听，不复制、不外传。","أقبل الاتفاق: أستمع فقط داخل هذا التعاون، دون نسخ أو مشاركة خارجه.","Aku menerima perjanjian: mendengar hanya di kolaborasi ini, tanpa menyalin atau membagikan keluar.","J’accepte l’accord : j’écoute seulement dans cette collaboration, sans copier ni partager dehors.","Accetto l’accordo: ascolto solo in questa collaborazione, senza copiare né condividere fuori."],
 paB:["Aceptar el pacto","Accept the agreement","接受约定","قبول الاتفاق","Terima perjanjian","Accepter l’accord","Accetta l’accordo"],
 paOk:["Pacto aceptado.","Agreement accepted.","约定已接受。","قُبل الاتفاق.","Perjanjian diterima.","Accord accepté.","Accordo accettato."],
 de2:["Puede descargar","Can download","可下载","يمكنه التنزيل","Bisa mengunduh","Peut télécharger","Può scaricare"],
 deB:["Descargar esta versión","Download this version","下载此版本","تنزيل هذه النسخة","Unduh versi ini","Télécharger cette version","Scarica questa versione"],
 csD:["La mezcla tal cual suena, en el mismo punto al cambiar.","The mix just as it sounds, keeping the same point when you switch.","混音原样，切换时保持同一位置。","المزيج كما يبدو، مع بقاء النقطة نفسها عند التبديل.","Mix seperti bunyinya, titik yang sama saat berganti.","Le mix tel quel, au même point quand tu changes.","Il mix come suona, allo stesso punto quando cambi."],
 cbD:["Los bloques sobre el beat, en el mismo punto al cambiar.","The blocks over the beat, keeping the same point when you switch.","音块叠在伴奏上，切换时保持同一位置。","المقاطع فوق الإيقاع، مع بقاء النقطة نفسها عند التبديل.","Blok di atas beat, titik yang sama saat berganti.","Les blocs sur le beat, au même point quand tu changes.","I blocchi sul beat, allo stesso punto quando cambi."],
 seT:["Partes de la canción","Song sections","歌曲段落","أجزاء الأغنية","Bagian lagu","Parties de la chanson","Parti della canzone"],
 seI:["Intro","Intro","前奏","المقدمة","Intro","Intro","Intro"],
 seV:["Verso","Verse","主歌","المقطع","Verse","Couplet","Strofa"],
 seE:["Estribillo","Chorus","副歌","الكورس","Reff","Refrain","Ritornello"],
 seP:["Puente","Bridge","桥段","الجسر","Bridge","Pont","Ponte"],
 seM:["Marcar aquí","Mark here","在此标记","ضع علامة هنا","Tandai di sini","Marquer ici","Segna qui"],
 seMd:["Toca una parte para marcarla en el segundo actual.","Tap a section to mark it at the current second.","点按段落即可标记在当前秒。","المس جزءًا لوضع علامته عند الثانية الحالية.","Ketuk bagian untuk menandainya di detik ini.","Touche une partie pour la marquer à la seconde actuelle.","Tocca una parte per segnarla al secondo attuale."],
 seS:["Sin marca todavía","No mark yet","尚无标记","لا علامة بعد","Belum ada tanda","Pas encore de marque","Nessun segno ancora"],
 seC:["Marcas compartidas con quien colabora.","Marks shared with your collaborators.","标记与协作者共享。","العلامات مشتركة مع المتعاونين.","Tanda dibagikan dengan kolaborator.","Marques partagées avec tes collaborateurs.","Segni condivisi con chi collabora."],
 seL:["Marcas solo en este dispositivo.","Marks only on this device.","标记仅在此设备。","العلامات على هذا الجهاز فقط.","Tanda hanya di perangkat ini.","Marques seulement sur cet appareil.","Segni solo su questo dispositivo."],
 abB:["Repetir esta parte","Repeat this part","重复这一段","كرّر هذا الجزء","Ulangi bagian ini","Répéter cette partie","Ripeti questa parte"],
 abA:["Toca al final de la parte","Tap at the end of the part","在段落结尾点按","المس عند نهاية الجزء","Ketuk di akhir bagian","Touche à la fin de la partie","Tocca alla fine della parte"],
 abOn:["Repitiendo esta parte","Repeating this part","正在重复这一段","تكرار هذا الجزء","Mengulangi bagian ini","Répétition de cette partie","Ripetizione di questa parte"],
 viT:["Escucha en vivo juntos","Listening live together","一起实时收听","الاستماع المباشر معًا","Dengar langsung bersama","Écoute en direct ensemble","Ascolto dal vivo insieme"],
 viH:["Tú llevas la escucha","You lead the listening","由你带领收听","أنت تقود الاستماع","Kamu memimpin dengar","Tu mènes l’écoute","Tu guidi l’ascolto"],
 viG:["Sigue a quien lleva la escucha","Following the listening lead","跟随带领收听的人","تابع من يقود الاستماع","Mengikuti pemimpin dengar","Tu suis la personne qui mène l’écoute","Segui chi guida l’ascolto"],
 viP:["Pausa solo para ti","Paused only for you","仅为你暂停","إيقاف مؤقت لك فقط","Jeda hanya untukmu","Pause seulement pour toi","Pausa solo per te"],
 viV:["Volver con el anfitrión","Back with the host","回到主持人处","العودة مع المضيف","Kembali dengan tuan rumah","Revenir avec l’hôte","Torna con l’ospite"],
 prd2:["Toca una versión para escucharla en el mismo punto. Se guardan las tres últimas propuestas.","Tap a version to hear it at the same point. The latest three suggestions are kept.","点按版本即可在同一位置收听。保留最近三条提议。","المس نسخة لسماعها عند النقطة نفسها. تُحفظ آخر ثلاثة اقتراحات.","Ketuk versi untuk mendengarnya di titik yang sama. Tiga usulan terakhir disimpan.","Touche une version pour l’écouter au même point. Les trois dernières propositions sont gardées.","Tocca una versione per ascoltarla allo stesso punto. Restano le ultime tre proposte."]};
const x=k=>{const l=(typeof S!=="undefined"&&S.lang)|0;return X[k][l>=0&&l<7?l:0]};
const conLimite=(pr,ms)=>Promise.race([pr,new Promise((_,no)=>setTimeout(()=>no(new Error("limite")),ms))]);
const rpc=async(n,a)=>{const r=await conLimite(pcCli().rpc(n,a),25000);if(r.error)throw r.error;return r.data};
let abierto=null,estado=null,au=null,ocupado=false,ocupadoDesde=0,auPath="",auHora=0,auReintento=false,hayEnMezclador=false,prog=null,progFlotTm=0;
let variante="tal",modo="orig",musDest=null,props=[],propsCap=null,fuenteSel=null,comAbierto=false,marcando=false,bucle=null,bucleA=null,vivo=null,latidoTm=0,refrescoTm=0,ctx=null,srcN=null,maestro=null,cadena=[],noProc=false,auCors=false,auEnganchado=false,quiereSonar=false,modoToken=0,respaldoEnCurso=false,recreando=false;
const nombre=(s,u)=>{const m=(s._pc.gente||[]).find(q=>q.uid===u),p=m&&m.p||{};return p.name||(p.handle?"@"+p.handle:"")||"—"};
const pro=()=>!!(window.esPro&&esPro());
const concedeFoto=(miembros,uid)=>((miembros||[]).filter(m=>m.escucha===true&&m.user_id!==uid&&(!m.estado||m.estado==="pending"||m.estado==="active")).map(m=>m.user_id));
const concedeNueva=(miembros,uid)=>((miembros||[]).filter(m=>m.escucha!==false&&m.estado==="active"&&m.user_id!==uid).map(m=>m.user_id));
const bucleSalta=(t,a,b)=>b>a&&t>=b?a:null;
const vivoAcepta=(de,uid,seq,ultimo)=>!!de&&de===uid&&typeof seq==="number"&&seq>(ultimo||0);
window.esc552={concedeFoto,concedeNueva,bucleSalta,vivoAcepta};
const soyInvitante=s=>!!s&&!!s._pc&&typeof UID!=="undefined"&&!!UID&&(s._pc.owner_id===UID||(s._pc.gente||[]).some(m=>m.inv===UID&&m.uid!==s._pc.owner_id&&(m.estado==="pending"||m.estado==="active")));
const viva=s=>!!s&&!!s._pc&&(s._pc.status==="active"||s._pc.status==="pending");
const dentro=s=>viva(s)&&typeof UID!=="undefined"&&!!UID&&(soyInvitante(s)||(s._pc.gente||[]).some(m=>m.uid===UID&&m.estado==="active"));
const puedeVer=s=>{if(!dentro(s))return false;if(pro()||(typeof pcEsc==="function"&&pcEsc(s)))return true;const yo=(s._pc.gente||[]).find(m=>m.uid===UID);return !!(yo&&yo.per==="lee"&&yo.estado==="active"&&yo.acuerdo&&yo.escucha===true)};
const estados=new Map(),pidiendo=new Set(),preCache=new Map(),preEnCurso=new Map(),prePorColab=new Map();
let preBytes=0,preTm=0,preUltimoToque=0,preCorriendo=false,preFirmaVista="",preVistaPendiente="";
const claseOnda=id=>{const e=estados.get(id);return e&&e.hay?(e.puedo||(e.miembros||[]).some(m=>m.escucha)?" on":" lista"):""};
const aceptado=(s,m)=>{const g=(s._pc.gente||[]).find(q=>q.uid===m.user_id)||{};return (m.estado||g.estado)!=="pending"&&m.user_id!==UID};
const gestiona=e=>!!(e&&e.invitante&&(!e.hay||e.mia||e.dueno));
const faltaPermiso=(s,e)=>(e&&e.miembros||[]).some(m=>m.escucha==null&&m.estado==="active"&&m.user_id!==UID);
const escuchaOn=(s,e)=>!!(e&&e.hay);
const botonOnda=(id,txt)=>{const enProg=prog&&prog.id===id&&prog.pct<100,cl=enProg?"":claseOnda(id);setTimeout(()=>pideEstado(id),0);return `<button class="emonda${cl}${enProg?" prog":""}" data-a="escmez" data-emonda="${id}" data-id="${id}"${enProg?` data-pct="${prog.pct}%"`:""} aria-label="${esc(x("ti"))}${enProg?" · "+esc(x(prog.fase))+" "+prog.pct+"%":""}" aria-pressed="${cl===" on"}" title="${esc(x("ti"))}"><i class="empil" aria-hidden="true"></i>${ic("wave")}${txt?`<span>${esc(x("ti"))}</span>`:""}</button>`};
function marcaOnda(id,e){if(!e)return;estados.set(id,Object.assign({},e,{_t:Date.now()}));const enProg=prog&&prog.id===id&&prog.pct<100,cl=enProg?"":claseOnda(id);document.querySelectorAll(`[data-emonda="${id}"]`).forEach(b=>{b.classList.toggle("on",cl===" on");b.classList.toggle("lista",cl===" lista");b.classList.toggle("prog",!!enProg);if(enProg)b.dataset.pct=prog.pct+"%";else b.removeAttribute("data-pct");b.setAttribute("aria-pressed",cl===" on"?"true":"false");b.setAttribute("aria-label",x("ti")+(enProg?" · "+x(prog.fase)+" "+prog.pct+"%":""))})}
const progHtml=()=>prog?`<div class="emprog" data-em="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${prog.pct}" aria-label="${esc(x(prog.fase))}" style="--p:${prog.pct}%"><i class="emring" aria-hidden="true"><b>${prog.pct}%</b></i><span class="emprogtx"><b data-em="progfase">${esc(x(prog.fase))}</b><span class="emtrack" aria-hidden="true"><i></i></span></span><strong data-em="progpct">${prog.pct}%</strong></div>`:"";
function pintaFlotante(){
 clearTimeout(progFlotTm);
 let fl=document.getElementById("emprogflot");
 if(!prog){if(fl)fl.remove();return}
 if(!fl){fl=document.createElement("div");fl.id="emprogflot";fl.className="emprogflot";document.body.appendChild(fl)}
 fl.innerHTML=progHtml();
 if(prog.pct>=100){const id=prog.id,carga=prog.carga;progFlotTm=setTimeout(()=>{const f=document.getElementById("emprogflot");if(f)f.remove();if(carga&&prog&&prog.id===id&&prog.pct>=100)ponProg(null)},900)}
}
function ponProg(id,pct,fase,carga){
 if(pct==null){const viejo=prog;prog=null;clearTimeout(progFlotTm);const fl=document.getElementById("emprogflot");if(fl)fl.remove();document.querySelectorAll("[data-emonda]").forEach(b=>{b.classList.remove("prog");b.removeAttribute("data-pct");b.setAttribute("aria-label",x("ti"))});document.querySelectorAll('[data-em="prog"]').forEach(e=>e.remove());if(viejo)marcaOnda(viejo.id,estados.get(viejo.id));return}
 pct=Math.max(0,Math.min(100,Math.round(pct)));
 if(prog&&prog.id===id&&pct>0&&!!prog.carga===!!carga)pct=Math.max(prog.pct,pct);
 if(prog&&prog.id===id&&prog.pct===pct&&prog.fase===(fase||prog.fase)&&!!prog.carga===!!carga&&pct<100)return;
 prog={id,pct,fase:fase||(prog&&prog.id===id?prog.fase:"pr"),carga:!!carga};
 document.querySelectorAll(`[data-emonda="${id}"]`).forEach(b=>{if(pct<100){b.classList.add("prog");b.classList.remove("on","lista");b.setAttribute("aria-pressed","false");b.dataset.pct=pct+"%";b.setAttribute("aria-label",x("ti")+" · "+x(prog.fase)+" "+pct+"%")}else{b.classList.remove("prog");b.removeAttribute("data-pct");b.setAttribute("aria-label",x("ti"))}});
 pintaFlotante();
 const caja=document.querySelector(carga?'#escmez [data-em="carga"]':"#escmez .emactbox");if(!caja)return;
 let e=caja.querySelector('[data-em="prog"]');
 if(!e){const d=document.createElement("div");d.innerHTML=progHtml();e=d.firstChild;const btn=caja.querySelector('[data-em="activa"]');if(btn)btn.after(e);else caja.appendChild(e)}
 e.style.setProperty("--p",pct+"%");e.setAttribute("aria-valuenow",pct);e.setAttribute("aria-label",x(prog.fase));
 const f=e.querySelector('[data-em="progfase"]');if(f)f.textContent=x(prog.fase);
 const n=e.querySelector('[data-em="progpct"]');if(n)n.textContent=pct+"%";
 const r=e.querySelector(".emring b");if(r)r.textContent=pct+"%";
 const btn=caja.querySelector('[data-em="activa"]');
 if(btn&&pct<100){btn.disabled=true;btn.setAttribute("aria-busy","true");const sp=btn.querySelector("span");if(sp)sp.textContent=x(prog.fase);const em=btn.querySelector("em");if(em)em.textContent=pct+"%"}
 if(pct>=100)marcaOnda(id,estados.get(id));
}
const pctCargado=()=>{if(!au||!(au.duration>0)||!isFinite(au.duration))return 0;let total=0;try{for(let i=0;i<au.buffered.length;i++)total+=Math.max(0,au.buffered.end(i)-au.buffered.start(i))}catch(_){}return Math.max(0,Math.min(100,Math.floor(total/au.duration*100)))};
async function pideEstado(id){const e=estados.get(id);if(pidiendo.has(id)||(e&&Date.now()-e._t<20000))return e;const s=typeof PC!=="undefined"&&PC.get(id);if(!s||!puedeVer(s))return null;pidiendo.add(id);try{const r=await rpc("pc_mezcla_estado",{p_id:id});marcaOnda(id,r);return r}catch(_){return null}finally{pidiendo.delete(id)}}
const genteBarra=s=>{if(typeof UID==="undefined")return"";const vistos=new Set(),otros=(s._pc.gente||[]).filter(m=>m.uid!==UID&&(m.estado==="pending"||m.estado==="active")&&!vistos.has(m.uid)&&vistos.add(m.uid));if(!otros.length)return"";const ver=otros.slice(0,4);return `<span class="emgente" aria-label="${esc(otros.map(m=>nombre(s,m.uid)).join(", "))}">${ver.map(m=>{const p=m.p||{},pen=m.estado==="pending",nm=nombre(s,m.uid),ini=(nm.replace(/^@/,"").trim()[0]||"?").toUpperCase(),col=window.pcColor?pcColor(s,m.letra):"#b3bac2",foto=typeof pcOkPh==="function"&&pcOkPh(p.photo)?p.photo:"";return `<i class="pcgp${pen?" pen":""}" title="${esc(nm)}${pen?" · "+esc(x("pn")):""}" style="--q:${col}">${foto&&typeof avIn==="function"?avIn(foto,p.name||p.handle,ic("user")):`<span class="avin" aria-hidden="true">${esc(ini)}</span>`}</i>`}).join("")}${otros.length>4?`<i class="emmas">+${otros.length-4}</i>`:""}</span>`};
const normT=t=>String(t||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
let pcEspera=null,ultimaCancion="",ultimaCarga=0,ultimoUID=null,pcReintentoTm=0,pcPollTm=0;
function revisaCuenta(){const u=typeof UID!=="undefined"&&UID?String(UID):"";if(ultimoUID===null){ultimoUID=u;return}if(u!==ultimoUID){ultimoUID=u;estados.clear();preCache.clear();preEnCurso.clear();prePorColab.clear();preBytes=0;ultimaCancion="";ultimaCarga=0;try{document.querySelectorAll(".emonda").forEach(b=>b.remove());cierraMenu();cierra();cierraGuia()}catch(_){}}}
function esperaPC(){
 if(typeof PC==="undefined"||!PC.load)return;
 const p=PC._p||(!PC.loaded&&!(PC.mal&&Date.now()-PC.mal<1e4)?PC.load():null);
 if(p&&p.then&&p!==pcEspera){pcEspera=p;p.then(()=>{if(pcEspera===p)pcEspera=null;pintaBarra(true);vigilaPendientes()}).catch(()=>{if(pcEspera===p)pcEspera=null})}
}
function hayPendientesAbierta(){
 if(typeof V==="undefined"||V.name!=="song"||typeof song!=="function"||document.hidden)return false;
 const s=song();if(!s)return false;
 const c=s._pc?s:colabDeOriginal(s,true);
 return !!(c&&viva(c)&&(c._pc.gente||[]).some(m=>m.uid!==UID&&m.estado==="pending"));
}
function vigilaPendientes(){
 if(!hayPendientesAbierta()){clearTimeout(pcPollTm);pcPollTm=0;return}
 if(pcPollTm)return;
 pcPollTm=setTimeout(()=>{pcPollTm=0;if(document.hidden||!hayPendientesAbierta()){vigilaPendientes();return}refrescaPC();vigilaPendientes()},20000);
}
function refrescaPC(){
 if(typeof PC==="undefined"||!PC.load)return;
 if(PC._p){esperaPC();return}
 const ahora=Date.now(),falta=15000-(ahora-ultimaCarga);
 if(falta>0){
  if(!pcReintentoTm)pcReintentoTm=setTimeout(()=>{pcReintentoTm=0;if(!document.hidden)refrescaPC()},falta+60);
  return;
 }
 clearTimeout(pcReintentoTm);pcReintentoTm=0;
 ultimaCarga=ahora;
 try{const p=PC.load(true);if(p&&p.then){pcEspera=p;p.then(()=>{if(pcEspera===p)pcEspera=null;pintaBarra(true);vigilaPendientes()}).catch(()=>{if(pcEspera===p)pcEspera=null})}}catch(_){}
}
function colabDeOriginal(s,sinPro){
 if(!s||s._pc||(!sinPro&&!pro())||typeof PC==="undefined")return null;
 revisaCuenta();esperaPC();
 const claveGente=c=>(c._pc.gente||[]).filter(m=>m.uid!==UID&&(m.estado==="pending"||m.estado==="active"||m.estado==="left"||m.estado==="removed")).map(m=>m.uid).sort().join(",");
 const terminadas=(PC.rows||[]).filter(c=>c._pc&&(c._pc.status==="ended"||c._pc.status==="declined"));
 const filas=(PC.rows||[]).filter(c=>dentro(c)).filter(c=>c._pc.status!=="pending"||(c.info&&String(c.info.origen)===String(s.id))||!terminadas.some(t=>t.id!==c.id&&normT(t.title)===normT(c.title)&&claveGente(t)===claveGente(c)&&(!t.info||!t.info.origen||!c.info||!c.info.origen||String(t.info.origen)===String(c.info.origen))&&(Date.parse(c._pc.at)||c.updated||0)<=(Date.parse(t._pc.at)||t.updated||0)));
 const orden=(a,b)=>((b._pc.status==="active")-(a._pc.status==="active"))||((Date.parse(b._pc.at)||b.updated||0)-(Date.parse(a._pc.at)||a.updated||0));
 const porOrigen=filas.filter(c=>c.info&&String(c.info.origen)===String(s.id)).sort(orden)[0];
 if(porOrigen)return porOrigen;
 const porTitulo=filas.filter(c=>!(c.info&&c.info.origen)&&normT(c.title)===normT(s.title)&&normT(s.title));
 if(!porTitulo.length)return null;
 const grupos=new Map();
 porTitulo.forEach(c=>{const k=(c._pc.gente||[]).filter(m=>m.uid!==UID&&(m.estado==="pending"||m.estado==="active")).map(m=>m.uid).sort().join(",");if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(c)});
 let cand=[...grupos.values()];
 const conActiva=cand.filter(g=>g.some(c=>c._pc.status==="active"));
 if(conActiva.length===1)cand=conActiva;
 else if(cand.length!==1)return null;
 return cand[0].slice().sort(orden)[0]||null;
}
const tiempo=v=>{v=Math.max(0,Math.floor(v||0));return Math.floor(v/60)+":"+String(v%60).padStart(2,"0")};
const fechaMezcla=()=>{const m=estado&&estado.path&&String(estado.path).match(/-(\d{13})\.mp3$/);if(!m)return"";const d=new Date(+m[1]);if(isNaN(d)||d.getTime()>Date.now()+86400000)return"";try{return x("fe")+" "+new Intl.DateTimeFormat(document.documentElement.lang||undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(d)}catch(_){return""}};
function desengancha(){modoToken++;try{if(musDest)musDest.disconnect()}catch(_){}musDest=null;try{if(srcN)srcN.disconnect()}catch(_){}cadena.forEach(n=>{try{n.disconnect()}catch(_){}});cadena=[];try{if(maestro)maestro.disconnect()}catch(_){}srcN=null;maestro=null}
function sueltaCtx(){desengancha();if(ctx){const c=ctx;ctx=null;try{const pr=c.close&&c.close();if(pr&&pr.catch)pr.catch(()=>{})}catch(_){}}modo="orig";noProc=false}
function paraAudio(){desengancha();if(au){const el=au;au.onplay=au.onpause=au.onended=au.ontimeupdate=au.onloadedmetadata=au.onerror=au.onprogress=au.onwaiting=au.onstalled=au.oncanplay=au.onplaying=null;au.pause();au.removeAttribute("src");au.load&&au.load();au=null;if(window.mediaFree)mediaFree(el)}auPath="";auHora=0;auReintento=false;auCors=false;auEnganchado=false;quiereSonar=false}
function cierra(){if(prog&&prog.carga)ponProg(null);paraAudio();sueltaCtx();bucle=null;bucleA=null;marcando=false;clearInterval(latidoTm);latidoTm=0;clearInterval(refrescoTm);refrescoTm=0;const e=document.getElementById("escmez");if(e)e.remove();abierto=null;estado=null}
function creaAudio(url,conCors){const a=new Audio();if(conCors)a.crossOrigin="anonymous";a.preload="auto";a.src=url;if(window.mediaOwn)mediaOwn(a,x("ti"));return a}
function saltaA(a,donde){if(!(donde>0))return;const salta=()=>{try{a.currentTime=Math.min(donde,a.duration||donde)}catch(_){}};if(a.readyState>=1)salta();else a.addEventListener("loadedmetadata",salta,{once:true})}
function aseguraCtx(){
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;try{ctx=new AC()}catch(_){ctx=null;return false}}
 if(ctx.state==="suspended"||ctx.state==="interrupted"){try{const pr=ctx.resume();if(pr&&pr.catch)pr.catch(()=>{})}catch(_){}}
 return true;
}
async function esperaCtx(){
 if(!aseguraCtx())return false;
 if(ctx.state==="running")return true;
 try{await Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,600))])}catch(_){}
 return !!ctx&&ctx.state==="running";
}
function filtro(tipo,frec,q,ganDb){const n=ctx.createBiquadFilter();n.type=tipo;n.frequency.value=frec;if(q)n.Q.value=q;if(ganDb)n.gain.value=ganDb;return n}
function compresor(umbral,ratio){const n=ctx.createDynamicsCompressor();n.threshold.value=umbral;n.knee.value=18;n.ratio.value=ratio;n.attack.value=0.004;n.release.value=0.24;return n}
function ganancia(v){const n=ctx.createGain();n.gain.value=v;return n}
function impulso(seg,decae){const tasa=ctx.sampleRate,largo=Math.floor(tasa*seg),buf=ctx.createBuffer(2,largo,tasa);for(let c=0;c<2;c++){const d=buf.getChannelData(c);let suave=0;for(let i=0;i<largo;i++){const ruido=Math.random()*2-1;suave+=0.32*(ruido-suave);d[i]=suave*Math.pow(1-i/largo,decae)}}return buf}
function aplicaModo(){
 if(!ctx||!srcN||!maestro)return;
 const token=++modoToken;
 try{maestro.gain.cancelScheduledValues(ctx.currentTime);maestro.gain.setTargetAtTime(0.0001,ctx.currentTime,0.012)}catch(_){}
 setTimeout(()=>{
  if(token!==modoToken||!ctx||!srcN||!maestro)return;
  try{srcN.disconnect()}catch(_){}
  cadena.forEach(n=>{try{n.disconnect()}catch(_){}});cadena=[];
  const une=(...ns)=>{cadena.push(...ns);for(let i=0;i<ns.length-1;i++)ns[i].connect(ns[i+1]);return ns[ns.length-1]};
  try{
   if(modo==="movil")une(srcN,filtro("highpass",380,0.7),filtro("peaking",2600,0.9,4),filtro("lowpass",7600,0.7),compresor(-18,4),ganancia(0.9)).connect(maestro);
   else if(modo==="coche")une(srcN,filtro("highpass",32,0.7),filtro("lowshelf",110,0.7,6),filtro("peaking",90,0.8,3),filtro("highshelf",6500,0.7,-2),compresor(-20,3),ganancia(0.8)).connect(maestro);
   else if(modo==="club"){
    const entrada=ganancia(1),salida=ganancia(0.78),conv=ctx.createConvolver(),humedo=ganancia(0.16);
    conv.buffer=impulso(1.7,2.6);
    cadena.push(entrada,salida,conv,humedo);
    srcN.connect(entrada);
    une(entrada,filtro("highpass",30,0.7),filtro("lowshelf",85,0.7,7),compresor(-16,6)).connect(salida);
    entrada.connect(conv);conv.connect(humedo);humedo.connect(salida);salida.connect(maestro);
   }
   else if(modo==="bajita")une(srcN,ganancia(0.126)).connect(maestro);
   else if(modo==="mono"){const m=ganancia(0.95);m.channelCount=1;m.channelCountMode="explicit";m.channelInterpretation="speakers";une(srcN,m).connect(maestro)}
   else srcN.connect(maestro);
  }catch(_){try{srcN.disconnect();srcN.connect(maestro)}catch(__){}}
  try{maestro.gain.setTargetAtTime(1,ctx.currentTime,0.02)}catch(_){}
 },45);
}
function engancha(){
 if(srcN)return true;
 if(!ctx||!au)return false;
 try{
  srcN=ctx.createMediaElementSource(au);auEnganchado=true;
  maestro=ctx.createGain();maestro.gain.value=1;maestro.connect(ctx.destination);
  aplicaModo();return true;
 }catch(_){desengancha();return false}
}
function actualizaModos(e){
 const raiz=e&&e.isConnected?e:document.getElementById("escmez");if(!raiz)return;
 raiz.querySelectorAll('[data-em="modo"]').forEach(btn=>{
  const activo=btn.dataset.m===modo;
  btn.classList.toggle("on",activo);
  btn.setAttribute("aria-pressed",activo?"true":"false");
  btn.disabled=noProc&&btn.dataset.m!=="orig";
 });
 const caja=raiz.querySelector('[data-em="modos"]');if(!caja)return;
 let nota=caja.querySelector('[data-em="modonota"]');
 if((noProc||modo==="bajita")&&!nota){nota=document.createElement("p");nota.className="idn";nota.dataset.em="modonota";caja.appendChild(nota)}
 if(nota){nota.textContent=noProc?x("nd"):(modo==="bajita"?x("bn"):"");nota.style.display=(noProc||modo==="bajita")?"":"none"}
}
function marcaNoProc(e){modo="orig";noProc=true;actualizaModos(e)}
async function respaldo(s,b,e,dondeForzado,sonarForzado){
 if(respaldoEnCurso)return;respaldoEnCurso=true;
 const donde=dondeForzado!=null?dondeForzado:(au?au.currentTime||0:0);
 const sonar=sonarForzado!=null?sonarForzado:(quiereSonar||!!(au&&!au.paused));
 const reusa=!!au&&!auEnganchado;
 marcaNoProc(e);
 try{
  const f=await urlFresca(s),url=f.url,path=f.path;
  if(!abierto||!url)throw 0;
  if(reusa&&au&&!auEnganchado){
   desengancha();au.removeAttribute("crossorigin");try{au.crossOrigin=null}catch(_){}
   auCors=false;au.src=url;auPath=path;auHora=Date.now();auReintento=true;enlaza(s,b,e);saltaA(au,donde);
  }else{
   paraAudio();
   au=creaAudio(url,false);auPath=path;auHora=Date.now();auReintento=true;enlaza(s,b,e);saltaA(au,donde);
  }
  quiereSonar=sonar;
  if(sonar){if(!(prog&&!prog.carga))ponProg(s.id,Math.min(99,pctCargado()),"cg",true);await au.play()}
 }catch(_){quiereSonar=false;if(prog&&prog.carga)ponProg(null);if(abierto)msgErr(x("er"))}
 respaldoEnCurso=false;
}
async function cambioModo(s,b,e,nuevo){
 if(nuevo===modo||(noProc&&nuevo!=="orig"))return;
 if(nuevo!=="orig"&&!aseguraCtx()){marcaNoProc(e);return}
 modo=nuevo;actualizaModos(e);
 if(!au||recreando||respaldoEnCurso)return;
 if(srcN){aseguraCtx();aplicaModo();return}
 if(nuevo==="orig")return;
 recreando=true;
 const elViejo=au;
 try{
  let url=au.src,path=auPath;
  if(!url||Date.now()-auHora>90000){const f=await urlFresca(s);url=f.url;path=f.path}
  if(!abierto)return;
  if(srcN){aplicaModo();return}
  if(modo==="orig"&&au===elViejo&&!auCors)return;
  if(noProc)return;
  const donde=au===elViejo?(au.currentTime||0):0;
  const sonar=quiereSonar||!!(au&&!au.paused);
  paraAudio();
  au=creaAudio(url,true);auCors=true;auPath=path;auHora=Date.now();enlaza(s,b,e);saltaA(au,donde);
  if(sonar&&!(prog&&!prog.carga))ponProg(s.id,0,"cg",true);
  if(!aseguraCtx()||!engancha()){await respaldo(s,b,e,donde,sonar);return}
  aplicaModo();
  if(sonar){quiereSonar=true;await au.play()}
 }catch(_){
  if(au&&au.error&&!noProc)respaldo(s,b,e);
  else{quiereSonar=false;if(abierto&&!noProc)msgErr(x("er"))}
 }finally{recreando=false}
}
async function trae(s){estado=await rpc("pc_mezcla_estado",{p_id:s.id});marcaOnda(s.id,estado);return estado}
function paraPorPermiso(s){quiereSonar=false;if(au)au.pause();paraAudio();if(abierto===s.id)pinta(s)}
function latido(s){
 if(latidoTm)return;
 latidoTm=setInterval(async()=>{
  if(!au||au.paused||abierto!==s.id)return;
  try{
   const e=await trae(s);
   const prop=fuenteSel&&fuenteSel.tipo==="prop";
   if(prop){if(e.acuerdo===false)paraPorPermiso(s)}
   else if(!e.puedo)paraPorPermiso(s);
  }catch(err){if(/pc_mezcla_no/.test(String((err&&err.message)||err)))paraPorPermiso(s)}
 },20000);
 refrescoTm=setInterval(async()=>{
  if(!au||au.paused||abierto!==s.id||Date.now()-auHora<110000)return;
  const a=au,t=a.currentTime||0;
  try{
   const f=await urlFresca(s);
   if(au!==a||abierto!==s.id||auPath!==f.path)return;
   auHora=Date.now();a.src=f.url;
   const salta=()=>{try{a.currentTime=Math.min(t,a.duration||t)}catch(_){}a.play().catch(()=>{})};
   if(a.readyState>=1)salta();else a.addEventListener("loadedmetadata",salta,{once:true});
  }catch(_){}
 },15000);
}
window.escParar=()=>{try{paraAudio();cierra()}catch(_){}};
const seccClave=s=>"lyricist-secciones:"+UID+":"+s.id;
function seccionesDe(s){
 if(estado&&estado.seccionesCap&&Array.isArray(estado.secciones))return estado.secciones;
 try{const v=JSON.parse(localStorage.getItem(seccClave(s))||"[]");return Array.isArray(v)?v:[]}catch(_){return[]}
}
async function guardaSecciones(s,lista){
 if(estado&&estado.seccionesCap){
  estado.secciones=await rpc("pc_mezcla_secciones_poner",{p_id:s.id,p_secciones:lista});
 }else{
  try{localStorage.setItem(seccClave(s),JSON.stringify(lista))}catch(_){}
 }
}
function pinta(s){
 const viejo=document.getElementById("escmez");if(viejo)viejo.remove();
 const e=document.createElement("div");e.id="escmez";
 e.style.cssText="position:fixed;inset:0;z-index:120;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)";
 const miembros=gestiona(estado)?(estado.miembros||[]):[],activa=escuchaOn(s,estado),repara=activa&&faltaPermiso(s,estado);
 const propSel=fuenteSel&&fuenteSel.tipo==="prop"?props.find(q=>q.id===fuenteSel.id):null;
 const hayPlayer=!!((estado&&estado.puedo)||propSel||props.length);
 const conBeat=propSel?!!propSel.path_beat:!!(estado&&estado.pathBeat);
 const puedeProponer=propsCap===true&&s._pc.status==="active"&&typeof pcEsc==="function"&&pcEsc(s);
 const tarjetaProp=q=>{const on=propSel&&propSel.id===q.id;return `<div class="emprop${on?" on":""}"><button class="empropb" data-em="prop" data-v="${q.id}" aria-pressed="${!!on}"><span class="empropq">${ic("wave")}</span><span class="sm1"><b dir="auto">${esc(x("prde").replace("{q}",nombre(s,q.autor)))}</b><small>${esc(fechaCorta(q.created_at))}${q.nombre?" · "+esc(q.nombre):""}</small>${q.nota?`<small dir="auto"><b>${esc(x("prq"))}:</b> ${esc(q.nota)}</small>`:""}</span></button>${q.autor===UID||s._pc.owner_id===UID?`<button class="empropx" data-em="propx" data-v="${q.id}" aria-label="${esc(x("prx"))}" title="${esc(x("prx"))}">${ic("x")}</button>`:""}</div>`};
 const seccionProps=propsCap===true&&(props.length||puedeProponer)?`<div class="emprops"><h4 class="emcap">${esc(x("prt"))}</h4><p class="idn empropd">${esc(x("prd2"))}</p>${estado&&estado.puedo?`<div class="emprop${!propSel?" on":""}"><button class="empropb" data-em="propactual" aria-pressed="${!propSel}"><span class="empropq">${ic("wave")}</span><span class="sm1"><b>${esc(x("pra"))}</b><small>${esc(fechaMezcla())}</small></span></button></div>`:""}${props.map(tarjetaProp).join("")}${puedeProponer?`<div class="emproponer"><input class="empropnota" data-em="propnota" maxlength="280" dir="auto" placeholder="${esc(x("prph"))}" aria-label="${esc(x("prph"))}"><div class="empropacts">${pro()?`<button class="empropbtn" data-em="propmezcla">${ic("wave")}<span>${esc(x("prm"))}</span></button>`:""}<label class="empropbtn emproplbl">${ic("plus")}<span>${esc(x("prp"))}</span><input type="file" data-em="propfichero" accept=".mp3,audio/mpeg" hidden></label></div></div>`:""}</div>`:"";
 const seccionComenta=hayPlayer&&typeof pcCom==="function"&&pcCom(s)?`<div class="emcomenta"><button class="emcombtn" data-em="comentar" aria-expanded="${comAbierto}">${ic("coment")}<span>${esc(x("aq"))}</span><em data-em="comseg" dir="ltr">${au?tiempo(au.currentTime):"0:00"}</em></button>${comAbierto?`<div class="emcomcaja"><textarea data-em="comtxt" rows="2" maxlength="600" dir="auto" aria-label="${esc(x("aq"))}"></textarea><button class="emcomenv" data-em="comenv">${esc(x("aen"))}</button></div>`:""}</div>`:"";
 const acuerdoOk=!estado||estado.acuerdo!==false;
 const pacto=`<section class="empacto" aria-label="${esc(x("paT"))}"><h4 class="emcap">${esc(x("paT"))}</h4><div class="empactofilas"><span>${esc(x("pa1"))}</span><span>${esc(x(estado&&estado.descarga?"pa2s":"pa2"))}</span><span>${esc(x("pa3"))}</span></div>${!acuerdoOk?`<label class="empactoc"><input type="checkbox" data-em="pactoc"><span>${esc(x("paC"))}</span></label><button class="empactob" data-em="pacto" disabled>${esc(x("paB"))}</button>`:""}</section>`;
 const secs=seccionesDe(s),secDe=k=>secs.find(q=>q.k===k);
 const puedeMarcar=gestiona(estado);
 const seccionPartes=hayPlayer?`<div class="empartes"><div class="empartescab"><h4 class="emcap">${esc(x("seT"))}</h4>${puedeMarcar?`<button class="emparteb${marcando?" on":""}" data-em="marcar" aria-pressed="${marcando}">${esc(x("seM"))}</button>`:""}</div><div class="empartegrind">${[["intro","seI"],["verso","seV"],["estribillo","seE"],["puente","seP"]].map(([k,tx])=>{const m=secDe(k);return `<button class="emparte${m?" on":""}" data-em="parte" data-v="${k}" aria-label="${esc(x(tx))}${m?" "+tiempo(m.t):" · "+esc(x("seS"))}"><b>${esc(x(tx))}</b><small dir="ltr">${m?tiempo(m.t):esc(x("seS"))}</small></button>`}).join("")}</div><p class="idn emparten">${esc(marcando?x("seMd"):x(estado&&estado.seccionesCap?"seC":"seL"))}</p><button class="embucle${bucle||bucleA!=null?" on":""}" data-em="bucle" aria-pressed="${!!bucle}">${ic("wave")}<span>${esc(x(bucle?"abOn":bucleA!=null?"abA":"abB"))}</span>${bucle?`<em dir="ltr">${tiempo(bucle[0])}–${tiempo(bucle[1])}</em>`:""}</button></div>`:"";
 const kVivo=window.llamada&&llamada.k&&llamada.k.id===s.id&&!llamada.k.dir?llamada.k:null;
 const carasVivo=kVivo?`<div class="emvivo"><span class="emvivocaras">${[...kVivo.P.values()].map(q=>`<i class="llc emcara" data-s="${q.sid}" style="--q:${window.pcColor?pcColor(s,((s._pc.gente||[]).find(m=>m.uid===q.u)||{}).letra):"#b3bac2"}">${typeof avIn==="function"?avIn(typeof pcOkPh==="function"&&pcOkPh((nombre(s,q.u),((s._pc.gente||[]).find(m=>m.uid===q.u)||{}).p||{}).photo)?(((s._pc.gente||[]).find(m=>m.uid===q.u)||{}).p||{}).photo:"",nombre(s,q.u),ic("user")):ic("user")}</i>`).join("")}</span><span class="emvivotx"><b>${esc(x("viT"))}</b><small>${esc(x(vivo&&vivo.local?"viP":kVivo.de===UID?"viH":"viG"))}</small></span>${vivo&&vivo.local?`<button class="emvivob" data-em="volver">${esc(x("viV"))}</button>`:""}</div>`:"";
 const puedeDescargar=!!(estado&&estado.descargaCap&&(estado.descarga||estado.dueno||(propSel&&propSel.autor===UID)));
 e.innerHTML=`<div class="sheet vcs emsheet" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(x("ti"))}" style="width:min(560px,100%);max-height:88dvh;overflow:auto">
  <div class="vch emcab2"><b>${esc(x("ti"))}</b><button class="ib emx" data-em="x" aria-label="×">${ic("x")}</button></div>
  <p class="idn emdesc">${esc(x("de"))}</p>${pacto}${carasVivo}
  ${fechaMezcla()?`<p class="idn emfecha">${esc(fechaMezcla())}</p>`:""}
  ${gestiona(estado)?`<div class="emactbox"><button class="emact${activa&&!(prog&&prog.id===s.id&&prog.pct<100)?" on":""}" data-em="activa" role="switch" aria-checked="${activa&&!(prog&&prog.id===s.id&&prog.pct<100)}" aria-label="${esc(x(activa&&!repara?"dv":"av"))}"${prog&&prog.id===s.id&&prog.pct<100?' disabled aria-busy="true"':""}><i class="empil${activa&&!(prog&&prog.id===s.id&&prog.pct<100)?" on":""}" aria-hidden="true"></i>${ic("wave")}<span>${esc(prog&&prog.id===s.id&&prog.pct<100?x(prog.fase):x(activa&&!repara?"dv":"av"))}</span><em>${prog&&prog.id===s.id&&prog.pct<100?prog.pct+"%":esc(x(activa?"si":"ap"))}</em></button>${activa?`<button class="emact2" data-em="actualiza">${ic("wave")}<span>${esc(x("ac"))}</span></button>`:""}${prog&&prog.id===s.id&&!prog.carga?progHtml():""}<p class="idn">${esc(x("ad"))}</p></div>`:""}
  ${hayPlayer?`${conBeat?`<div class="emseg" role="group" aria-label="${esc(x("ti"))}">${[["tal","cs"],["beat","cb"]].map(([v,k])=>`<button class="emsegbtn${variante===v?" on":""}" data-em="variante" data-v="${v}" aria-pressed="${variante===v}">${esc(x(k))}</button>`).join("")}</div><p class="idn emsegd">${esc(x(variante==="beat"?"cbD":"csD"))}</p>`:""}<div data-em="carga">${prog&&prog.id===s.id&&prog.carga?progHtml():""}</div><div class="empla">
    <button class="ib emplay" data-em="play" aria-label="${esc(x("pl"))}">${ic("play")}</button>
    <input type="range" min="0" max="1000" value="0" data-em="pos" class="empos" aria-label="${esc(x("ti"))}">
    <span class="mut emtm" data-em="tm" dir="ltr">0:00</span></div>
  <div class="emmodos" data-em="modos">
    <p class="idn emcap"><b>${esc(x("pu"))}</b></p>
    <div class="emmodogrid" role="group" aria-label="${esc(x("pu"))}">${[["orig","mo"],["movil","mv"],["coche","ca"],["club","cl"],["mono","mn"],["bajita","bj"]].map(([m,k])=>`<button class="emmodobtn${modo===m?" on":""}" data-em="modo" data-m="${m}" aria-pressed="${modo===m}"${noProc&&m!=="orig"?" disabled":""}>${esc(x(k))}</button>`).join("")}</div>
    ${(noProc||modo==="bajita")?`<p class="idn" data-em="modonota">${esc(x(noProc?"nd":"bn"))}</p>`:""}
  </div>${seccionPartes}${puedeDescargar?`<button class="emdescarga" data-em="descarga">${ic("send")}<span>${esc(x("deB"))}</span></button>`:""}${seccionComenta}${seccionProps}`:`<p class="idn emvacio">${esc(x("no"))}</p>${seccionProps}`}
  ${miembros.length?`<h4 class="emcap emcap2">${esc(x("pe"))}</h4>${miembros.map(m=>{const g=(s._pc.gente||[]).find(q=>q.uid===m.user_id)||{},pen=(m.estado||g.estado)==="pending",nm=nombre(s,m.user_id),ini=(nm.replace(/^@/,"").trim()[0]||"?").toUpperCase(),col=window.pcColor?pcColor(s,g.letra):"#b3bac2";return `<div class="emmiembro${pen?" pen":""}"><span class="emquien"><i class="pcgp emfoto" style="--q:${col}">${typeof pcOkPh==="function"&&pcOkPh((g.p||{}).photo)&&typeof avIn==="function"?avIn(g.p.photo,(g.p||{}).name||(g.p||{}).handle,ic("user")):`<span class="avin" aria-hidden="true">${esc(ini)}</span>`}</i><span class="emnombre" dir="auto">${esc(nm)}${pen?`<small>${esc(x("pn"))}</small>`:""}${pen&&(m.escucha===true||(m.escucha==null&&estado&&estado.hay))?`<small class="emlisto">${esc(x("rl"))}</small>`:""}</span></span><span class="emsws"><button class="emswitch${m.escucha?" on":""}" role="switch" aria-checked="${!!m.escucha}" aria-label="${esc(x("ti"))}: ${esc(nm)}" data-em="permiso" data-u="${m.user_id}"><i aria-hidden="true"></i></button>${estado&&estado.descargaCap?`<span class="emdescsw"><span>${esc(x("de2"))}</span><button class="emswitch${m.descarga?" on":""}" role="switch" aria-checked="${!!m.descarga}" aria-label="${esc(x("de2"))}: ${esc(nm)}" data-em="descpermiso" data-u="${m.user_id}"><i aria-hidden="true"></i></button></span>`:""}</span></div>`}).join("")}`:""}
 </div>`;
 e.addEventListener("click",ev=>{if(ev.target===e)cierra()});
 e.querySelector('[data-em="x"]').onclick=cierra;
 e.querySelectorAll('[data-em="permiso"]').forEach(b=>b.onclick=async()=>{
  if(ocupado)return;ocupado=true;ocupadoDesde=Date.now();b.disabled=true;
  const m=(estado.miembros||[]).find(q=>q.user_id===b.dataset.u);
  try{await rpc("pc_mezcla_permiso",{p_id:s.id,p_user:b.dataset.u,p_si:!(m&&m.escucha)});await trae(s);pinta(s)}
  catch(_){msgErr(x("er"));b.disabled=false}
  ocupado=false;
 });
 const ba=e.querySelector('[data-em="activa"]');if(ba)ba.onclick=()=>alterna(s,ba);
 const bAct2=e.querySelector('[data-em="actualiza"]');if(bAct2)bAct2.onclick=()=>activaMezcla(s,bAct2,true);
 const cPacto=e.querySelector('[data-em="pactoc"]'),bPacto=e.querySelector('[data-em="pacto"]');
 if(cPacto&&bPacto){cPacto.onchange=()=>{bPacto.disabled=!cPacto.checked};
  bPacto.onclick=async()=>{bPacto.disabled=true;try{await rpc("pc_agree",{p_id:s.id});await trae(s);msgOk(x("paOk"));pinta(s)}catch(_){msgErr(x("er"));bPacto.disabled=false}}}
 e.querySelectorAll('[data-em="descpermiso"]').forEach(b=>b.onclick=async()=>{
  if(ocupado)return;ocupado=true;b.disabled=true;
  const m=(estado.miembros||[]).find(q=>q.user_id===b.dataset.u);
  try{await rpc("pc_descarga_permiso",{p_id:s.id,p_user:b.dataset.u,p_si:!(m&&m.descarga)});await trae(s);pinta(s)}
  catch(_){msgErr(x("er"));b.disabled=false}
  ocupado=false;
 });
 const bDesc=e.querySelector('[data-em="descarga"]');if(bDesc)bDesc.onclick=async()=>{
  bDesc.disabled=true;
  try{
   const f=await urlFresca(s,null,"descargar");
   const a=document.createElement("a");a.href=f.url;a.download=(s.title||"lyricist")+".mp3";a.rel="noopener";
   document.body.appendChild(a);a.click();a.remove();
  }catch(_){msgErr(x("er"))}
  bDesc.disabled=false;
 };
 const bMarcar=e.querySelector('[data-em="marcar"]');if(bMarcar)bMarcar.onclick=()=>{marcando=!marcando;pinta(s)};
 e.querySelectorAll('[data-em="parte"]').forEach(b=>b.onclick=async()=>{
  const k=b.dataset.v,lista=seccionesDe(s).filter(q=>q.k!==k);
  if(marcando){
   if(!au)return;
   lista.push({k,t:Math.round((au.currentTime||0)*10)/10});
   lista.sort((a,b2)=>a.t-b2.t);
   b.disabled=true;
   try{await guardaSecciones(s,lista);marcando=false;pinta(s)}catch(_){msgErr(x("er"));b.disabled=false}
   return;
  }
  const m=seccionesDe(s).find(q=>q.k===k);
  if(m&&au){try{au.currentTime=m.t}catch(_){}if(window.llMezclaDi)llMezclaDi()}
 });
 const bBucle=e.querySelector('[data-em="bucle"]');if(bBucle)bBucle.onclick=()=>{
  if(bucle){bucle=null;bucleA=null;pinta(s);return}
  if(!au)return;
  const t=au.currentTime||0,lista=seccionesDe(s).slice().sort((a,b2)=>a.t-b2.t);
  const dentro=lista.filter(q=>q.t<=t).pop(),sig=lista.find(q=>q.t>t);
  if(bucleA==null&&dentro&&sig&&sig.t>dentro.t+1){bucle=[dentro.t,sig.t];pinta(s);return}
  if(bucleA==null){bucleA=t;pinta(s);return}
  if(t>bucleA+1){bucle=[bucleA,t];bucleA=null;pinta(s)}
 };
 const bVolver=e.querySelector('[data-em="volver"]');if(bVolver)bVolver.onclick=()=>{if(vivo)vivo.local=false;if(window.llMezclaPide)llMezclaPide();pinta(s)};
 const bp=e.querySelector('[data-em="play"]');if(bp){bp.onclick=()=>reproduce(s,bp,e);enlaza(s,bp,e)}
 e.querySelectorAll('[data-em="modo"]').forEach(btn=>btn.onclick=()=>cambioModo(s,bp,e,btn.dataset.m));
 e.querySelectorAll('[data-em="variante"]').forEach(btn=>btn.onclick=()=>{if(variante===btn.dataset.v)return;variante=btn.dataset.v;e.querySelectorAll('[data-em="variante"]').forEach(q=>{const on=q===btn;q.classList.toggle("on",on);q.setAttribute("aria-pressed",on)});if(au&&bp)reproduce(s,bp,e,true,true)});
 e.querySelectorAll('[data-em="prop"]').forEach(b=>b.onclick=()=>{fuenteSel={tipo:"prop",id:b.dataset.v};pinta(s);const bp2=document.querySelector('#escmez [data-em="play"]'),e2=document.getElementById("escmez");if(au&&bp2)reproduce(s,bp2,e2,true,true)});
 const bAct=e.querySelector('[data-em="propactual"]');if(bAct)bAct.onclick=()=>{fuenteSel=null;pinta(s);const bp2=document.querySelector('#escmez [data-em="play"]'),e2=document.getElementById("escmez");if(au&&bp2)reproduce(s,bp2,e2,true,true)};
 e.querySelectorAll('[data-em="propx"]').forEach(b=>b.onclick=async()=>{if(ocupado)return;ocupado=true;b.disabled=true;try{const r=await rpc("pc_propuesta_quitar",{p_prop:b.dataset.v});await borraPropuestas(r&&r.salen);if(fuenteSel&&fuenteSel.id===b.dataset.v)fuenteSel=null;await traeProps(s);pinta(s)}catch(_){msgErr(x("er"));b.disabled=false}ocupado=false});
 const bCom=e.querySelector('[data-em="comentar"]');if(bCom)bCom.onclick=()=>{comAbierto=!comAbierto;pinta(s);const t=document.querySelector('#escmez [data-em="comtxt"]');if(t)t.focus({preventScroll:true})};
 const bEnv=e.querySelector('[data-em="comenv"]');if(bEnv)bEnv.onclick=async()=>{const t=e.querySelector('[data-em="comtxt"]'),txt=(t&&t.value||"").trim();if(!txt||!window.comAnclaPara||!window.comEnviaAncla)return;bEnv.disabled=true;
  try{const q=comAnclaPara(s,propSel?"propuesta":"mezcla",propSel?propSel.id:null,au?au.currentTime||0:0);await comEnviaAncla(s,q,txt);comAbierto=false;msgOk(x("aok"));if(window.comMira)comMira(s,"");pinta(s)}
  catch(_){msgErr(x("er"));bEnv.disabled=false}};
 const bPm=e.querySelector('[data-em="propmezcla"]');if(bPm)bPm.onclick=()=>proponeMezcla(s,e);
 const fProp=e.querySelector('[data-em="propfichero"]');if(fProp)fProp.onchange=()=>{const f=fProp.files&&fProp.files[0];if(f)proponeFichero(s,e,f)};
 document.body.appendChild(e);
 const foco=e.querySelector(".sheet");if(foco)foco.focus({preventScroll:true});
}
function enlaza(s,b,e){
 const pos=e.querySelector('[data-em="pos"]'),tm=e.querySelector('[data-em="tm"]');
 const marca=()=>{if(b.isConnected){const sonando=!!(au&&!au.paused);b.classList.toggle("on",sonando);b.setAttribute("aria-pressed",sonando);b.innerHTML=ic(sonando?"pause":"play");b.setAttribute("aria-label",x(sonando?"pa":"pl"))}};
 const pintaTiempo=()=>{if(!au)return;if(bucle){const salta=bucleSalta(au.currentTime||0,bucle[0],bucle[1]);if(salta!=null){try{au.currentTime=salta}catch(_){}}}if(pos&&au.duration&&document.activeElement!==pos)pos.value=Math.round(au.currentTime/au.duration*1000);if(tm)tm.textContent=tiempo(au.currentTime)+" / "+tiempo(au.duration);if(pos)pos.setAttribute("aria-valuetext",tiempo(au.currentTime)+" / "+tiempo(au.duration))};
 if(au){const el=au;au.onplay=()=>{marca();latido(s);if(window.llMezclaDi)llMezclaDi()};au.onpause=()=>{marca();if(window.llMezclaDi)llMezclaDi()};au.onended=marca;au.ontimeupdate=pintaTiempo;au.onloadedmetadata=()=>{pintaTiempo();if(prog&&prog.carga&&prog.id===s.id)ponProg(s.id,Math.min(99,pctCargado()),"cg",true)};au.onprogress=()=>{if(au===el&&prog&&prog.carga&&prog.id===s.id&&prog.pct<100)ponProg(s.id,Math.min(99,pctCargado()),"cg",true)};au.oncanplay=()=>{if(au===el&&prog&&prog.carga&&prog.id===s.id&&prog.pct<100)ponProg(s.id,Math.max(Math.min(99,pctCargado()),prog.pct),"cg",true)};au.onwaiting=au.onstalled=()=>{if(au===el&&quiereSonar&&!(prog&&!prog.carga))ponProg(s.id,Math.min(99,pctCargado()),"cg",true)};au.onplaying=()=>{marca();if(au===el&&prog&&prog.carga&&prog.id===s.id)ponProg(s.id,100,"ls",true)};au.onerror=()=>{if(au!==el)return;if(!auReintento){auReintento=true;auHora=0;reproduce(s,b,e,true)}else if(auCors||srcN)respaldo(s,b,e);else{if(prog&&prog.carga)ponProg(null);msgErr(x("er"))}};marca();pintaTiempo()}
 if(pos){pos.addEventListener("input",()=>{if(au&&au.duration){au.currentTime=pos.value/1000*au.duration;pintaTiempo()}});pos.addEventListener("change",()=>{pos.blur();if(window.llMezclaDi)llMezclaDi()})}
}
async function urlFresca(s,rutaDirecta,uso){
 const est=await trae(s);
 const prop=fuenteSel&&fuenteSel.tipo==="prop"?props.find(q=>q.id===fuenteSel.id):null;
 if(!rutaDirecta&&!prop&&(!est.puedo||!est.path))throw 0;
 const ruta=rutaDirecta||(prop?(variante==="beat"&&prop.path_beat?prop.path_beat:prop.path):(variante==="beat"&&est.pathBeat?est.pathBeat:est.path));
 if(window.r2Beat&&r2Beat.getUrl){
  try{return{path:ruta,url:await conLimite(r2Beat.getUrl("library",ruta,false,uso||"escuchar"),25000)}}catch(_){}
  try{await conLimite(r2Beat.call({action:"pc-mezcla-mover",path:ruta}),90000);return{path:ruta,url:await conLimite(r2Beat.getUrl("library",ruta,false,uso||"escuchar"),25000)}}catch(_){}
 }
 const r=await pcCli().storage.from("audios").createSignedUrl(ruta,180);
 if(r.error||!r.data||!r.data.signedUrl)throw r.error||0;
 return{path:ruta,url:r.data.signedUrl};
}
async function traeProps(s){
 try{const r=await pcCli().from("private_collab_propuestas").select("id,autor,path,path_beat,nombre,nota,size,duracion,origen,created_at").eq("collab_id",s.id).order("created_at",{ascending:false}).limit(3);
  if(r.error)throw r.error;props=(r.data||[]).filter(q=>pro()||q.origen==="pista");propsCap=true}
 catch(_){props=[];propsCap=false}
 if(fuenteSel&&fuenteSel.tipo==="prop"&&!props.some(q=>q.id===fuenteSel.id))fuenteSel=null;
 return props;
}
async function borraPropuestas(paths){
 const lista=[...new Set((paths||[]).filter(Boolean))];
 for(const q of lista){try{if(window.r2Beat&&r2Beat.call)await r2Beat.call({action:"pc-propuesta-borrar",path:q})}catch(_){}}
}
const fechaCorta=t=>{try{return new Intl.DateTimeFormat(document.documentElement.lang||undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(new Date(t))}catch(_){return""}};
const durDe=blob=>new Promise(ok=>{try{const u=URL.createObjectURL(blob),a=new Audio();a.preload="metadata";a.onloadedmetadata=()=>{const d=isFinite(a.duration)?Math.round(a.duration*10)/10:null;URL.revokeObjectURL(u);ok(d)};a.onerror=()=>{URL.revokeObjectURL(u);ok(null)};a.src=u;setTimeout(()=>ok(null),4000)}catch(_){ok(null)}});
async function borraMezcla(paths){
 const lista=[...new Set((paths||[]).filter(Boolean))];
 if(window.r2Beat&&r2Beat.remove)for(const q of lista){try{await r2Beat.remove("library",q)}catch(_){}}
 try{await pcCli().storage.from("audios").remove(lista)}catch(_){}
}
const preGama=()=>{try{const n=navigator.hardwareConcurrency||4,m=navigator.deviceMemory||0,ahorro=!!(navigator.connection&&navigator.connection.saveData);if(ahorro||n<=2||(m&&m<=2))return"baja";if(n>=6||m>=4)return"alta";return"media"}catch(_){return"media"}};
const preTope=()=>preGama()==="alta"?50331648:preGama()==="media"?25165824:12582912;
const preHash=t=>{let h1=2166136261,h2=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=(Math.imul(h2,33)^c)|0}return t.length+"-"+(h1>>>0).toString(36)+"-"+(h2>>>0).toString(36)};
const preFirma=(fuente,beat,conjunto)=>{try{const lib=typeof S!=="undefined"?(S.lib||[]).find(l=>l&&String(l.id)===String(beat)):null;const mix=typeof window.mixDe==="function"?window.mixDe():null;return preHash(JSON.stringify([fuente.id,beat,conjunto?1:0,fuente.title||"",typeof S!=="undefined"&&S.artist?S.artist.name||"":"",fuente.beats||[],fuente.mesa||null,fuente.takes||[],lib?[lib.id,lib.size,lib.dur,lib.bpm,lib.key,lib.created]:null,mix,typeof curId!=="undefined"?curId:"",window.MESA&&window.MESA.cru?1:0,pro()?1:0]))}catch(_){return""}};
const preFirmaVistaDe=o=>{try{if(!o)return"";const mix=typeof window.mixDe==="function"?window.mixDe():null;return preHash(JSON.stringify([o.id,o.title||"",o.beats||[],o.mesa||null,o.takes||[],mix,typeof curId!=="undefined"?curId:"",window.MESA&&window.MESA.cru?1:0]))}catch(_){return""}};
function preGuarda(clave,blob){
 if(!clave||!blob)return;
 const viejo=preCache.get(clave);if(viejo){preBytes-=viejo.blob.size;preCache.delete(clave)}
 preCache.set(clave,{blob,t:Date.now()});preBytes+=blob.size;
 const tope=preTope();
 while(preBytes>tope&&preCache.size>1){const k=preCache.keys().next().value;if(k===clave)break;preBytes-=preCache.get(k).blob.size;preCache.delete(k)}
}
function preLee(clave){
 const e=clave&&preCache.get(clave);if(!e)return null;
 preCache.delete(clave);preCache.set(clave,e);return e.blob;
}
const preOcupado=()=>document.hidden||ocupado||!!prog||(typeof playing!=="undefined"&&playing)||!!(au&&!au.paused)||!!(window.MESA&&(window.MESA.rec||window.MESA.carga))||!!(window.llamada&&llamada.k)||Date.now()-preUltimoToque<1500;
async function blobMezcla(s,conjunto,desde,hasta,silencioso){
 const habiaEnMezclador=hayEnMezclador;
 hayEnMezclador=false;
 const M=window.MESA;
 if(!M||typeof A==="undefined"||!A.mzexp)return null;
 const actual=typeof song==="function"?song():null;
 const tiene=(o,b)=>!!(o&&b&&o.mesa&&o.mesa[b]&&Array.isArray(o.mesa[b].C)&&o.mesa[b].C.some(c=>(o.takes||[]).some(k=>k.id===c.t)));
 const enlazada=o=>!!o&&(String(o.id)===String(s.id)||(s.info&&String(o.id)===String(s.info.origen))||colabDeOriginal(o,true)===s);
 const candidatas=[];
 if(actual)candidatas.push(actual);
 if(typeof S!=="undefined"&&S.songs)for(const o of S.songs)if(o!==actual)candidatas.push(o);
 if(M.sid&&typeof PC!=="undefined"){const o=PC.get(M.sid);if(o&&!candidatas.includes(o))candidatas.push(o)}
 const enl=candidatas.filter(enlazada);
 const fuente=enl.find(o=>Object.keys(o.mesa||{}).some(b=>tiene(o,b)))||enl[0]||null;
 if(!fuente)return null;
 const enLib=b=>typeof S!=="undefined"&&(S.lib||[]).some(l=>l&&String(l.id)===String(b));
 const candidatos=[...new Set([typeof curId!=="undefined"?curId:"",...(fuente.beats||[]),...Object.keys(fuente.mesa||{})].filter(b=>b&&tiene(fuente,b)))].sort((a,b)=>((fuente.beats||[]).includes(b)&&enLib(b))-((fuente.beats||[]).includes(a)&&enLib(a))||enLib(b)-enLib(a)||(fuente.beats||[]).includes(b)-(fuente.beats||[]).includes(a));
 let beat=candidatos[0]||(fuente.beats||[]).find(b=>b)||"";
 if(typeof aget==="function")for(const b of candidatos){if(b===curId&&typeof buf!=="undefined"&&buf){beat=b;break}try{if(await aget(b)){beat=b;break}}catch(_){}}
 if(fuente===actual&&!tiene(fuente,beat)&&window.mesaHoja){try{mesaHoja()}catch(_){}}
 hayEnMezclador=tiene(fuente,beat);
 const clavePre=hayEnMezclador?preFirma(fuente,beat,conjunto):"";
 if(clavePre){
  const listo=preLee(clavePre);
  if(listo){if(!silencioso)ponProg(s.id,hasta,"gz");return listo}
  const enCurso=preEnCurso.get(clavePre);
  if(enCurso){const b=await enCurso.catch(()=>null);if(b){if(!silencioso)ponProg(s.id,hasta,"gz");return b}}
 }
 if(!clavePre)return renderMezcla(s,conjunto,desde,hasta,silencioso,fuente,beat,clavePre,habiaEnMezclador);
 const pr=renderMezcla(s,conjunto,desde,hasta,silencioso,fuente,beat,clavePre,habiaEnMezclador);
 preEnCurso.set(clavePre,pr);
 try{return await pr}finally{if(preEnCurso.get(clavePre)===pr)preEnCurso.delete(clavePre)}
}
async function renderMezcla(s,conjunto,desde,hasta,silencioso,fuente,beat,clavePre,habiaEnMezclador){
 const M=window.MESA;
 const previo={on:M.on,sid:M.sid,bid:M.bid};
 const cambiar=!(previo.on&&String(previo.sid)===String(fuente.id)&&String(previo.bid)===String(beat));
 if(cambiar){M.on=true;M.sid=fuente.id;M.bid=beat}
 const lista=()=>!!(M.ex&&M.ex.ph==="ok"&&M.ex.b&&!!M.ex.conjunto===!!conjunto&&((M._escSid===fuente.id&&(!M.bid||!beat||String(M.bid)===String(beat)))||M.key===fuente.id+"|"+beat||(previo.on&&String(previo.sid)===String(fuente.id)&&(!previo.bid||!beat||String(previo.bid)===String(beat)))));
 M._escPrep=true;M._escConjunto=!!conjunto;
 try{
  if(M.ex&&M.ex.ph==="ok"&&!lista())M.ex={ph:"",b:null};
  for(let intento=0;intento<2;intento++){
   if(lista()){M._escSid=fuente.id;preGuarda(clavePre,M.ex.b);if(!silencioso)ponProg(s.id,hasta,"gz");return M.ex.b}
   if(!(M.ex&&M.ex.ph)){M._escSid=fuente.id;A.mzexp()}
   if(!silencioso)ponProg(s.id,Math.min(hasta,desde+Math.round((M.ex&&M.ex.pct||0)*(hasta-desde)/100)),"pr");
   const t0=Date.now();
   while(Date.now()-t0<240000){await new Promise(r=>setTimeout(r,150));
    if(lista()){M._escSid=fuente.id;preGuarda(clavePre,M.ex.b);if(!silencioso)ponProg(s.id,hasta,"gz");return M.ex.b}
    if(!silencioso)ponProg(s.id,Math.min(hasta,desde+Math.round((M.ex&&M.ex.pct||0)*(hasta-desde)/100)),"pr");
    if(!M.ex||!M.ex.ph)break}
   if(M.ex&&M.ex.ph==="mix")return null;
  }
  return null;
 }finally{
  if(silencioso)hayEnMezclador=habiaEnMezclador;
  M._escPrep=false;M._escConjunto=false;
  if(cambiar){M.on=previo.on;M.sid=previo.sid;M.bid=previo.bid}
 }
}
function programaPre(s,forzar){
 try{
  if(!s||!viva(s)||!soyInvitante(s)||ocupado||prog)return;
  const actual=typeof song==="function"?song():null;
  const vista=preFirmaVistaDe(actual||s);
  if(!forzar&&vista&&vista===preFirmaVista)return;
  if(preGama()==="baja"&&!forzar)return;
  if(preTm&&vista&&vista===preVistaPendiente)return;
  preVistaPendiente=vista;
  clearTimeout(preTm);
  const espera=preGama()==="alta"?900:1800;
  preTm=setTimeout(()=>correPre(s,vista),espera);
 }catch(_){}
}
async function correPre(s,vista){
 preTm=0;preVistaPendiente="";
 if(preCorriendo)return;
 if(preOcupado()){clearTimeout(preTm);preTm=setTimeout(()=>correPre(s,vista),2500);return}
 const M=window.MESA;
 if(!M||(M.ex&&M.ex.ph==="mix"))return;
 preCorriendo=true;
 try{
  for(const conjunto of[true,false]){
   if(preOcupado()||ocupado||prog)break;
   const b=await blobMezcla(s,conjunto,0,0,true).catch(()=>null);
   if(!b)break;
   if(conjunto===false&&vista){preFirmaVista=vista;prePorColab.set(s.id,{vista,t:Date.now()})}
  }
 }catch(_){}finally{preCorriendo=false}
}
const preListoVista=s=>{try{const e=prePorColab.get(s.id);if(!e)return false;const actual=typeof song==="function"?song():null;return e.vista===preFirmaVistaDe(actual||s)}catch(_){return false}};
["pointerdown","keydown","touchstart","wheel"].forEach(n=>addEventListener(n,()=>{preUltimoToque=Date.now()},{passive:true,capture:true}));
const escupVia=m=>{try{if(window.lyricReport)window.lyricReport("cloud",m)}catch(_){}};
async function subeTrozos(item,blob,pinta,lote,indice){
 escupVia("escup:via-trozos");
 const fallo=code=>Object.assign(new Error("subida"),{code});
 const base=window.SB_URL||"";
 const clave=window.SB_KEY||(typeof SUPABASE_KEY!=="undefined"?SUPABASE_KEY:"");
 if(!base)throw fallo("trozos-base");
 if(!clave)throw fallo("trozos-clave");
 if(!lote)throw fallo("trozos-lote");
 const TAM=524288,total=Math.ceil(blob.size/TAM);
 let confirmados=0;
 for(let n=0;n<total;n++){
  const trozo=blob.slice(n*TAM,Math.min(blob.size,(n+1)*TAM));
  let hecho=false,ultimo=null;
  for(let intento=0;intento<4&&!hecho;intento++){
   try{
    const ses=await pcCli().auth.getSession();
    const token=ses&&ses.data&&ses.data.session&&ses.data.session.access_token;
    if(!token)throw fallo("trozo"+n+"-sesion");
    const ctl=typeof AbortController!=="undefined"?new AbortController():null;
    const tm=ctl?setTimeout(()=>ctl.abort(),60000):0;
    let r;
    try{
     r=await fetch(base+"/functions/v1/beats-r2?action=escucha-trozo&lote="+encodeURIComponent(lote)+"&i="+(item.i!=null?item.i:indice)+"&n="+n+"&total="+total,{
      method:"POST",
      headers:{Authorization:"Bearer "+token,apikey:clave,"Content-Type":"application/octet-stream"},
      body:trozo,signal:ctl?ctl.signal:undefined});
    }finally{if(tm)clearTimeout(tm)}
    const d=await r.json().catch(()=>null);
    if(r.ok&&d&&d.ok){
     confirmados=Math.max(confirmados,Math.min(blob.size,Number(d.confirmados)||(n+1)*TAM));
     pinta(confirmados);hecho=true;
    }else if(r.status>=400&&r.status<500&&r.status!==429){
     throw fallo("trozo"+n+"-"+r.status+(d&&d.error?"-"+String(d.error).replace(/[^\w.-]/g,"").slice(0,16):""));
    }else ultimo=fallo("trozo"+n+"-"+r.status+(d&&d.error?"-"+String(d.error).replace(/[^\w.-]/g,"").slice(0,16):""));
   }catch(e){
    if(e&&/^trozo\d+-4/.test(String(e.code||""))&&!/429/.test(String(e.code||"")))throw e;
    if(e&&/-sesion$/.test(String(e.code||"")))throw e;
    ultimo=e&&e.code?e:fallo("trozo"+n+"-"+(e&&e.name==="AbortError"?"limite":"red"));
   }
   if(!hecho&&intento<3)await new Promise(r=>setTimeout(r,800*Math.pow(2,intento)));
  }
  if(!hecho)throw ultimo||fallo("trozos");
 }
 pinta(blob.size);
 escupVia("escup:trozos-ok");
}
async function subePut(item,blob,pinta,lote,indice){
 const fallo=code=>Object.assign(new Error("subida"),{code});
 const xhrPut=(destino,condicional)=>new Promise((ok,no)=>{
  const xhr=new XMLHttpRequest();
  let cargado=0,ultimo=0,cerrado=false;
  const inicio=Date.now();
  const vigila=setInterval(()=>{
   if(cerrado)return;
   const ahora=Date.now();
   if((!ultimo&&ahora-inicio>15000)||(ultimo&&ahora-ultimo>30000)){
    cerrado=true;clearInterval(vigila);try{xhr.abort()}catch(_){}no(fallo("putstall"));
   }
  },1000);
  const fin=f=>v=>{if(cerrado)return;cerrado=true;clearInterval(vigila);f(v)};
  xhr.open("PUT",destino);
  xhr.setRequestHeader("Content-Type","audio/mpeg");
  if(condicional)xhr.setRequestHeader("If-None-Match","*");
  xhr.timeout=180000;
  xhr.upload.onprogress=e=>{ultimo=Date.now();if(e.lengthComputable&&e.loaded>cargado){cargado=e.loaded;pinta(cargado)}};
  xhr.onload=()=>{if(xhr.status>=200&&xhr.status<300||condicional&&xhr.status===412){pinta(blob.size);fin(ok)()}else fin(no)(fallo("put"+xhr.status))};
  xhr.onerror=()=>fin(no)(fallo("putred"));
  xhr.ontimeout=()=>fin(no)(fallo("putlimite"));
  xhr.onabort=()=>fin(no)(fallo("putstall"));
  xhr.send(blob);
 });
 const fetchPut=(destino,condicional)=>new Promise((ok,no)=>{
  const ctl=typeof AbortController!=="undefined"?new AbortController():null;
  const tm=ctl?setTimeout(()=>ctl.abort(),15000):0;
  const cab={"Content-Type":"audio/mpeg"};
  if(condicional)cab["If-None-Match"]="*";
  fetch(destino,{method:"PUT",headers:cab,body:blob,signal:ctl?ctl.signal:undefined}).then(r=>{
   if(tm)clearTimeout(tm);
   if(r.ok||condicional&&r.status===412){pinta(blob.size);ok()}else no(fallo("put"+r.status));
  }).catch(()=>{if(tm)clearTimeout(tm);no(fallo(ctl&&ctl.signal.aborted?"putstall":"putred"))});
 });
 const red=e=>["putred","putstall","putlimite"].includes(String(e&&e.code||""));
 pinta(0);
 try{
  if(typeof XMLHttpRequest!=="undefined")await xhrPut(item.url,true);
  else await fetchPut(item.url,true);
  escupVia("escup:directo-ok");
 }catch(e){
  if(!red(e))throw e;
  escupVia("escup:directo-fallo-"+String(e.code||"red"));
  await subeTrozos(item,blob,pinta,lote,indice);
 }
 pinta(blob.size);
}
async function subeDos(s,blob,blobBeat,desde,hasta,tipo,origen){
 if(!window.r2Beat||!r2Beat.call)throw 0;
 const total=blob.size+(blobBeat?blobBeat.size:0)||1;
 let ultimo=null;
 for(let intento=0;intento<3;intento++){
  let rutas=[];
  try{
   const lote=crypto.randomUUID?crypto.randomUUID():null;
   if(!lote)throw 0;
   const piezas=[{tipo:"escucha",rol:"principal",sub:tipo||"mezcla",origen:origen||"",collabId:s.id,bytes:blob.size,contentType:"audio/mpeg"}];
   if(blobBeat)piezas.push({tipo:"escucha",rol:"beat",sub:tipo||"mezcla",origen:origen||"",collabId:s.id,de:0,bytes:blobBeat.size,contentType:"audio/mpeg"});
   const d=await conLimite(r2Beat.call({action:"sign-put-batch",lote,items:piezas}),25000);
   const firmados=(d&&d.items||[]).slice().sort((a,b)=>a.i-b.i);
   if(!firmados[0]||!firmados[0].url||!firmados[0].path||(blobBeat&&(!firmados[1]||!firmados[1].url||!firmados[1].path)))throw 0;
   rutas=firmados.map(x=>x.path).filter(Boolean);
   try{
    const cargas=[0,0];
    const pinta=()=>ponProg(s.id,desde+Math.round(Math.min(total,cargas[0]+cargas[1])/total*(hasta-desde)),"gz");
    await subePut(firmados[0],blob,n=>{cargas[0]=Math.max(cargas[0],n);pinta()},lote,0);
    if(blobBeat)await subePut(firmados[1],blobBeat,n=>{cargas[1]=Math.max(cargas[1],n);pinta()},lote,1);
    try{await conLimite(r2Beat.call({action:"complete-batch",lote,fallidas:[]}),60000)}
    catch(_){await conLimite(r2Beat.call({action:"complete-batch",lote,fallidas:[]}),60000)}
   }catch(e){
    try{await conLimite(r2Beat.call({action:"cancel-batch",lote}),10000)}catch(_){}
    throw e;
   }
   ponProg(s.id,hasta,"gz");
   return{path:firmados[0].path,pathBeat:blobBeat?firmados[1].path:null};
  }catch(e){
   ultimo=e;
   try{if(window.lyricReport)window.lyricReport("cloud","escup:try "+String(e&&(e.code||e.message)||"r2").replace(/[^\w.-]/g,"").slice(0,24))}catch(_){}
   if(rutas.length)try{await conLimite(borraMezcla(rutas),10000)}catch(_){}
   const code=String(e&&(e.code||e.message)||"");
   if(code==="quota"||code==="too_big"||code==="bad_type"||code==="bad_path"||code==="forbidden"||code==="not_active"||code==="blocked"||code==="bad_action")break;
   if(intento<2)await new Promise(r=>setTimeout(r,1200*(intento+1)));
  }
 }
 try{if(window.lyricReport)window.lyricReport("cloud","escup:fail "+String(ultimo&&(ultimo.code||ultimo.message)||"r2").replace(/[^\w.-]/g,"").slice(0,24))}catch(_){}
 throw ultimo||0;
}
function fallaProg(s){const pct=prog&&prog.id===s.id?prog.pct:0;ponProg(s.id,pct,"er");setTimeout(()=>{if(prog&&prog.id===s.id&&prog.fase==="er")ponProg(null)},1800)}
async function proponeSube(s,e,blob,blobBeat,nombre,origen){
 if(ocupado)return;ocupado=true;ocupadoDesde=Date.now();
 const notaEl=e&&e.querySelector('[data-em="propnota"]'),nota=(notaEl&&notaEl.value||"").trim().slice(0,280);
 let path=null,pathBeat=null;
 ponProg(s.id,68,"gz");
 try{
  if(blob.size>52428800||(blobBeat&&blobBeat.size>52428800))throw 0;
  const durP=durDe(blob);
  const subida=await subeDos(s,blob,blobBeat,68,90,"prop",origen);
  path=subida.path;pathBeat=subida.pathBeat;
  ponProg(s.id,92,"gz");
  const r=await rpc("pc_propuesta_poner",{p_id:s.id,p_path:path,p_path_beat:pathBeat,p_nombre:nombre||null,p_nota:nota||null,p_size:blob.size,p_duracion:await durP,p_origen:origen});
  await borraPropuestas(r&&r.salen);
  ponProg(s.id,100,"ls");msgOk(x("prok"));
  await traeProps(s);fuenteSel=r&&r.id?{tipo:"prop",id:r.id}:null;
  if(abierto===s.id)pinta(s);
 }catch(_){
  if(path)await borraMezcla([path,pathBeat].filter(Boolean));
  fallaProg(s);msgErr(x("prno"));if(abierto===s.id)pinta(s);
 }finally{ocupado=false}
}
async function proponeMezcla(s,e){
 if(ocupado)return;
 ponProg(s.id,preListoVista(s)?68:0,preListoVista(s)?"gz":"pr");
 try{
  let blob=await blobMezcla(s,false,0,34);
  const blobBeat=await blobMezcla(s,true,34,68);
  if(!blob)blob=blobBeat;
  if(!blob||!blobBeat){fallaProg(s);msgErr(x(hayEnMezclador?"ep":"ha"));return}
  await proponeSube(s,e,blob,blobBeat,null,"mezcla");
 }catch(_){fallaProg(s);msgErr(x("prno"))}
}
async function proponeFichero(s,e,f){
 if(!/\.mp3$/i.test(f.name||"")&&f.type!=="audio/mpeg"){msgErr(x("prmp"));return}
 if(f.size>52428800){msgErr(x("prno"));return}
 ponProg(s.id,60,"gz");
 await proponeSube(s,e,f,null,String(f.name||"").slice(0,160),"pista");
}
async function activaMezcla(s,b,actualizar){
 if(ocupado)return;ocupado=true;ocupadoDesde=Date.now();if(b){b.disabled=true;b.setAttribute("aria-busy","true")}
 ponProg(s.id,preListoVista(s)?68:0,preListoVista(s)?"gz":"pr");
 const fotoPrevia=actualizar?((estado&&estado.miembros)||[]).map(m=>({user_id:m.user_id,escucha:m.escucha,estado:m.estado})):[];
 try{
  let blob=await blobMezcla(s,false,0,34);
  const blobBeat=await blobMezcla(s,true,34,68);
  if(!blob)blob=blobBeat;
  if(!blob||!blobBeat){fallaProg(s);msgErr(x(hayEnMezclador?"ep":"ha"));if(abierto===s.id)pinta(s);return}
  if(blob.size>52428800||blobBeat.size>52428800)throw 0;
  const vieja=estado&&estado.path&&estado.path.indexOf(UID+"/")===0?estado.path:"";
  let path="",pathBeat="";
  ponProg(s.id,68,"gz");
  const subida=await subeDos(s,blob,blobBeat,68,90,"mezcla","");
  path=subida.path;pathBeat=subida.pathBeat;
  ponProg(s.id,92,"gz");
  try{await rpc("pc_mezcla_poner",{p_id:s.id,p_path:path,p_size:blob.size})}
  catch(err){await borraMezcla([path,pathBeat]);throw err}
  if(vieja&&vieja!==path)setTimeout(()=>{conLimite(borraMezcla([vieja,vieja.replace(/\.mp3$/,"-beat.mp3")]),15000).catch(()=>{})},4000);
  ponProg(s.id,94,"gv");
  paraAudio();
  let est=await trae(s),fallo=false;
  ponProg(s.id,95,"pm");
  const conceder=actualizar?concedeFoto(fotoPrevia,UID):concedeNueva(est.miembros,UID);
  let hechos=0;
  await Promise.all(conceder.map(async uid=>{
   const m=(est.miembros||[]).find(q=>q.user_id===uid);
   if(m&&m.escucha!==true){try{await rpc("pc_mezcla_permiso",{p_id:s.id,p_user:uid,p_si:true})}catch(_){fallo=true}}
   hechos++;ponProg(s.id,95+Math.round(hechos/Math.max(1,conceder.length)*3),"pm");
  }));
  est=await trae(s);
  if(fallo||!escuchaOn(s,est)){fallaProg(s);msgErr(x("er"));if(abierto===s.id)pinta(s);return}
  ponProg(s.id,100,"ls");msgOk(x("ea"));
  if(abierto===s.id)pinta(s);
 }catch(_){fallaProg(s);msgErr(x("er"));if(abierto===s.id)pinta(s)}
 finally{ocupado=false;if(b&&b.isConnected){b.disabled=false;b.removeAttribute("aria-busy")}}
}
async function reparaPermiso(s,b,est){
 if(ocupado)return;ocupado=true;ocupadoDesde=Date.now();if(b){b.disabled=true;b.setAttribute("aria-busy","true")}
 ponProg(s.id,95,"pm");
 try{
  const faltan=(est.miembros||[]).filter(m=>m.escucha==null&&m.estado==="active"&&m.user_id!==UID);
  let fallo=false;
  await Promise.all(faltan.map(async m=>{try{await rpc("pc_mezcla_permiso",{p_id:s.id,p_user:m.user_id,p_si:true})}catch(_){fallo=true}}));
  const nuevo=await trae(s);
  if(fallo||faltaPermiso(s,nuevo)){fallaProg(s);msgErr(x("er"));if(abierto===s.id)pinta(s);return}
  ponProg(s.id,100,"ls");msgOk(x("ea"));
  if(abierto===s.id)pinta(s);
 }catch(_){fallaProg(s);msgErr(x("er"));if(abierto===s.id)pinta(s)}
 finally{ocupado=false;if(b&&b.isConnected){b.disabled=false;b.removeAttribute("aria-busy")}}
}
async function desactivaMezcla(s,b){
 if(ocupado)return;ocupado=true;ocupadoDesde=Date.now();ponProg(null);if(b){b.disabled=true;b.setAttribute("aria-busy","true")}
 try{const vieja=await rpc("pc_mezcla_quitar",{p_id:s.id});
  if(vieja&&vieja.indexOf(UID+"/")===0)await borraMezcla([vieja,vieja.replace(/\.mp3$/,"-beat.mp3")]);
  paraAudio();await trae(s);msgOk(x("ed"));if(abierto===s.id)pinta(s)}
 catch(_){msgErr(x("er"))}
 finally{ocupado=false;if(b&&b.isConnected){b.disabled=false;b.removeAttribute("aria-busy")}}
}
async function alterna(s,b){
 if(ocupado)return;
 ponProg(s.id,0,"pr");
 try{const est=await trae(s);if(!gestiona(est)){ponProg(null);return}
  if(est.hay&&faltaPermiso(s,est))await reparaPermiso(s,b,est);
  else if(escuchaOn(s,est))await desactivaMezcla(s,b);else await activaMezcla(s,b)}
 catch(_){fallaProg(s);msgErr(x("er"))}
}
async function reproduce(s,b,e,forzar,quieto){
 let elPlay=null;
 try{
  if(au&&!au.paused&&!forzar){
   quiereSonar=false;
   const k=window.llamada&&llamada.k;
   if(k&&k.id===s.id&&k.de&&k.de!==UID){vivo=Object.assign({},vivo,{local:true});au.pause();pinta(s);return}
   au.pause();return}
  quiereSonar=true;
  const caduca=!au||forzar||Date.now()-auHora>90000;
  if(caduca){
   if(!(prog&&!prog.carga))ponProg(s.id,0,"cg",true);
   const donde=au?au.currentTime||0:0,sonaba=au&&!au.paused;
   const f=await urlFresca(s);
   if(!abierto)return;
   if(!au||auPath!==f.path){
    paraAudio();
    const conCors=modo!=="orig"&&!noProc;
    au=creaAudio(f.url,conCors);auCors=conCors;auPath=f.path;auHora=Date.now();enlaza(s,b,e);
    if(conCors&&(!aseguraCtx()||!engancha())){await respaldo(s,b,e,donde,sonaba||quiereSonar);return}
   }else{au.src=f.url;auPath=f.path;auHora=Date.now();enlaza(s,b,e)}
   saltaA(au,donde);
   if(forzar&&!sonaba&&(donde===0||quieto)){quiereSonar=false;if(prog&&prog.carga)ponProg(null);return}
  }
  if(window.pause&&typeof playing!=="undefined"&&playing)pause();
  if(window.stopTake)stopTake();
  if(srcN&&!(await esperaCtx())){await respaldo(s,b,e,au?au.currentTime||0:0,true);return}
  elPlay=au;
  await au.play();auReintento=false;
 }catch(_){
  if(elPlay&&elPlay!==au)return;
  if((auCors||srcN)&&!noProc&&au&&au.error)respaldo(s,b,e);
  else if(!respaldoEnCurso){quiereSonar=false;if(prog&&prog.carga)ponProg(null);msgErr(x("er"))}
 }
}
const escTag=()=>{try{const ti=(typeof song==="function"&&song()&&song().title)||"",ar=(typeof S!=="undefined"&&S.artist&&S.artist.name)||"";const F=(id,s)=>{if(!s)return[];const u=[1,255,254];for(const c of s){for(let i=0;i<c.length;i++){const v=c.charCodeAt(i);u.push(v&255,v>>8)}}const n=u.length;return[...id].map(c=>c.charCodeAt(0)).concat([n>>>24,n>>16&255,n>>8&255,n&255,0,0],u)};const b=F("TIT2",ti).concat(F("TPE1",ar)),n=b.length;return new Uint8Array([73,68,51,3,0,0,n>>21&127,n>>14&127,n>>7&127,n&127].concat(b))}catch(_){return new Uint8Array(0)}};
const escLame=()=>window.lamejs&&lamejs.Mp3Encoder?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.crossOrigin="anonymous";s.src="./mp3enc.js";s.onload=()=>window.lamejs&&lamejs.Mp3Encoder?ok():no(new Error("lame"));s.onerror=no;document.head.appendChild(s)});
async function escMp3(b){
 if(typeof atMp3==="function"){try{const w=await atMp3(b,320);return new Blob([escTag(),w],{type:"audio/mpeg"})}catch(_){}}
 let buf=b;const OK=[8000,11025,12000,16000,22050,24000,32000,44100,48000];
 if(!OK.includes(buf.sampleRate)){const oc=new OfflineAudioContext(Math.min(2,buf.numberOfChannels),Math.ceil(buf.duration*44100),44100);const src=oc.createBufferSource();src.buffer=buf;src.connect(oc.destination);src.start();buf=await oc.startRendering()}
 await escLame();
 const ch=Math.min(2,buf.numberOfChannels),enc=new lamejs.Mp3Encoder(ch,buf.sampleRate,320);
 const L=buf.getChannelData(0),R=ch>1?buf.getChannelData(1):L,parts=[escTag()],step=1152*32;
 const li=new Int16Array(step),ri=new Int16Array(step);
 for(let o=0;o<buf.length;o+=step){
  const m=Math.min(step,buf.length-o);
  for(let i=0;i<m;i++){let v=L[o+i]*32767;li[i]=v>32767?32767:v<-32768?-32768:v;v=R[o+i]*32767;ri[i]=v>32767?32767:v<-32768?-32768:v}
  const d=enc.encodeBuffer(li.subarray(0,m),ri.subarray(0,m));if(d.length)parts.push(new Uint8Array(d));
  if(window.__mezProg){try{window.__mezProg(Math.min(1,(o+m)/buf.length))}catch(_){}}
  await new Promise(r=>setTimeout(r,0));
 }
 const f=enc.flush();if(f.length)parts.push(new Uint8Array(f));
 return new Blob(parts,{type:"audio/mpeg"});
}
const escInstala=()=>{if(typeof window.mqMp3!=="function"||window.__escMp3)return false;window.__escMp3=1;const mq0=window.mqMp3;window.mqMp3=async b=>{try{return await escMp3(b)}catch(_){return mq0(b)}};return true};
if(!escInstala()){let escN=0;const escT=setInterval(()=>{if(escInstala()||++escN>120)clearInterval(escT)},250)}
window.escMusTrack=()=>{try{if(!ctx||!maestro||!au||au.paused||!abierto)return null;
 if(!musDest){musDest=ctx.createMediaStreamDestination();musDest.channelCount=2;musDest.channelCountMode="explicit";musDest.channelInterpretation="speakers";maestro.connect(musDest)}
 const t=musDest.stream.getAudioTracks()[0];return t&&t.readyState==="live"?t:null}catch(_){return null}};
window.escMusStream=on=>{if(on&&au&&!au.paused)au.pause()};
window.escVivoEstado=s=>{
 if(!au||abierto!==s.id||!auPath)return null;
 return {path:auPath,variante,p:!au.paused,t:au.currentTime||0,mus:!!(maestro&&!au.paused),prop:fuenteSel&&fuenteSel.tipo==="prop"?fuenteSel.id:null};
};
window.escVivoAplica=async(s,m)=>{
 if(!s||!m)return;
 if(vivo&&vivo.local&&!m.forzar)return;
 vivo={local:false,seq:m.seq};
 if(abierto!==s.id)await abre(s.id);
 if(abierto!==s.id){
  if(s._pc.track_path&&window.pcSaltaPista&&m.p){try{await pcSaltaPista(s.id,s._pc.track_path,m.t||0)}catch(_){}}
  return;
 }
 try{await trae(s);await traeProps(s)}catch(_){}
 if(m.prop&&props.some(q=>q.id===m.prop))fuenteSel={tipo:"prop",id:m.prop};
 else if(!m.prop)fuenteSel=null;
 if(m.variante==="tal"||m.variante==="beat")variante=m.variante;
 pinta(s);
 const e=document.getElementById("escmez"),bp=e&&e.querySelector('[data-em="play"]');
 if(!bp)return;
 const puedo=m.prop?props.some(q=>q.id===m.prop):!!(estado&&estado.puedo);
 if(!puedo){
  if(s._pc.track_path&&window.pcSaltaPista&&m.p){try{await pcSaltaPista(s.id,s._pc.track_path,m.t||0)}catch(_){}}
  return;
 }
 if(!m.p){quiereSonar=false;if(au)au.pause();return}
 if(m.mus&&window.llMusSonando&&llMusSonando()){if(au)au.pause();return}
 await reproduce(s,bp,e,true,true);
 if(au){
  const destino=Math.max(0,(m.t||0)+Math.min(2,(m.rtt||0)/2000));
  if(Math.abs((au.currentTime||0)-destino)>.35){try{au.currentTime=Math.min(destino,au.duration||destino)}catch(_){}}
  quiereSonar=true;
  try{await au.play()}catch(_){}
 }
};
async function abre(id,destino,seg,propId){
 const s=PC.get(id);if(!puedeVer(s))return;
 if(!ocupado&&!(prog&&prog.carga))prog=null;
 abierto=id;comAbierto=false;
 programaPre(s,true);
 try{await trae(s);await traeProps(s);if(abierto!==id)return;
  if(propId&&props.some(q=>q.id===propId))fuenteSel={tipo:"prop",id:propId};
  else if(props.length&&!(estado&&estado.puedo)&&!(fuenteSel&&fuenteSel.tipo==="prop"))fuenteSel={tipo:"prop",id:props[0].id};
  pinta(s);
  if(seg!=null){const e0=document.getElementById("escmez"),bp0=e0&&e0.querySelector('[data-em="play"]');
   if(bp0){await reproduce(s,bp0,e0,true,true);if(au){try{au.currentTime=Math.max(0,Math.min(seg,au.duration||seg))}catch(_){}quiereSonar=true;try{await au.play()}catch(_){}}}}
  const e=document.getElementById("escmez");if(!e)return;
  if(destino==="compartir"){const b=e.querySelector('[data-em="activa"]');if(b){b.scrollIntoView({block:"center"});b.focus({preventScroll:true});return}}
  const z=destino==="gente"?e.querySelector("h4"):destino==="publico"?e.querySelector('[data-em="modos"]'):null;
  if(z)z.scrollIntoView({block:"center"});
 }catch(_){msgErr(x("er"))}
}
window.pcAbrePropuestas=(id,propId)=>abre(id,"propuestas",null,propId||null);
window.pcSaltaA=async(s,an,q)=>{
 if(!s)return;
 if(an&&an.seg!=null&&an.fuente_tipo==="pista"&&s._pc.track_path&&window.pcSaltaPista){
  try{await pcSaltaPista(s.id,s._pc.track_path,an.seg);return}catch(_){}
 }
 if(an&&(an.seg!=null||an.fuente_tipo==="mezcla"||an.fuente_tipo==="propuesta")){
  await abre(s.id,null,an.seg,an.fuente_tipo==="propuesta"?an.fuente_id:null);return;
 }
 if(q&&window.vlIr)vlIr(s,q.hoja,q.i,q.verso);
};
let menuEl=null,menuBtn=null,lpTm=0,lpX=0,lpY=0,lpHecho=0;
function cierraMenu(){if(menuEl)menuEl.remove();menuEl=null;if(menuBtn)menuBtn.setAttribute("aria-expanded","false");menuBtn=null}
async function abreMenu(btn){
 const id=btn.dataset.emonda,s=PC.get(id);if(!s||!puedeVer(s))return;
 cierraMenu();menuBtn=btn;btn.setAttribute("aria-expanded","true");
 const e=await pideEstado(id)||estados.get(id)||{};
 if(menuBtn!==btn)return;
 const enProg=prog&&prog.id===id&&prog.pct<100,cl=enProg?"":claseOnda(id),est=enProg?x(prog.fase)+" "+prog.pct+"%":cl===" on"?x("si"):cl===" lista"?x("li"):x("ap");
 menuEl=document.createElement("div");menuEl.className="emmenu";menuEl.setAttribute("role","menu");menuEl.setAttribute("aria-label",x("op"));
 menuEl.innerHTML=`<p class="emcab"><i class="empil${cl}" aria-hidden="true"></i><b>${esc(x("ti"))}</b><span>${esc(est)}</span></p>${[...(gestiona(e)?[["activa","wave",enProg?x(prog.fase)+" "+prog.pct+"%":x(escuchaOn(s,e)&&!faltaPermiso(s,e)?"dv":"av")]]:[]),["abrir","wave",x("ti")],["gente","user",x("pe")],["publico","play",x("pu")]].map(([d,i,t])=>`<button role="menuitem" data-emop="${d}">${ic(i)}<span>${esc(t)}</span></button>`).join("")}`;
 document.body.appendChild(menuEl);
 const r=btn.getBoundingClientRect(),w=menuEl.offsetWidth,h=menuEl.offsetHeight;
 menuEl.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+"px";
 menuEl.style.top=(r.bottom+h+10<=innerHeight?r.bottom+8:Math.max(8,r.top-h-8))+"px";
 menuEl.querySelectorAll("[data-emop]").forEach(b=>b.onclick=()=>{const d=b.dataset.emop;cierraMenu();if(d==="activa")alterna(s,null);else abre(id,d==="abrir"?null:d)});
 const f=menuEl.querySelector("[data-emop]");if(f)f.focus({preventScroll:true});
}
document.addEventListener("click",e=>{if(menuEl&&!e.target.closest(".emmenu")&&!e.target.closest(".emonda"))cierraMenu()},true);
addEventListener("resize",()=>{cierraMenu();posicionaGuia()});addEventListener("scroll",e=>{if(menuEl&&!(e.target&&e.target.closest&&e.target.closest(".emmenu")))cierraMenu()},true);
const iconoRetirar=()=>`<svg class="i emwdi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"/><path d="M13.5 3.5V9H19"/><path d="M15.8 16.2c-1.9 1.3-4.5.8-5.9-.9"/><path d="M9.6 12.1v3.3h3.3"/></svg>`;
const iconoSalir=()=>`<svg class="i emwdi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h9"/></svg>`;
const botonSalir=s=>dentro(s)?`<button class="emwd emend" data-a="pcxend" data-id="${s.id}" aria-label="${esc(x("ge"))}" title="${esc(x("ge"))}">${iconoSalir()}</button>`:"";
const retiraIcono=h=>h.replace(/<button([^>]*data-a="pcxwd"[^>]*)>([\s\S]*?)<\/button>/,(m,attrs,inner)=>{
 const texto=inner.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()||x("gd");
 let a=attrs.replace(/class="([^"]*)"/,(mm,c)=>`class="${c.split(/\s+/).filter(q=>q&&q!=="pill").concat("emwd").join(" ")}"`);
 if(!/class=/.test(a))a+=' class="emwd"';
 if(!/aria-label=/.test(a))a+=` aria-label="${esc(texto)}"`;
 if(!/title=/.test(a))a+=` title="${esc(texto)}"`;
 return `<button${a}>${iconoRetirar()}</button>`;
});
const bar0=window.pcBar;
if(typeof bar0==="function"){
 window.pcBar=s=>{
  if(!viva(s))return "";
  let h=retiraIcono(bar0(s));
  h=h.replace('<div class="pcbar">','<div class="pcbar emcolab">');
  if(h.indexOf('data-emonda=')>=0)return h;
  const gente=genteBarra(s),pieza=(puedeVer(s)?botonOnda(s.id):"");
  if(gente)h=h.replace(/<span class="pcav">[\s\S]*?<\/span>(?=<span class="sm1">)/,"");
  if(s._pc.status==="pending")h=h.replace(/<span class="pcchip">[^<]*<\/span>/,"");
  if(gente)h=h.indexOf('<span class="sm1">')>=0?h.replace('<span class="sm1">',()=>gente+'<span class="sm1">'):h.replace(/<\/div>\s*$/,()=>gente+"</div>");
  const salir=h.indexOf('data-a="pcxwd"')>=0||h.indexOf('data-a="pcxend"')>=0?"":botonSalir(s);
  if(salir)h=h.indexOf('<span class="pcacts">')>=0?h.replace(/<\/span>\s*<\/div>\s*$/,()=>salir+"</span></div>"):h.replace(/<\/div>\s*$/,()=>salir+"</div>");
  if(!pieza)return h;
  return h.indexOf('<span class="pcacts">')>=0
    ?h.replace('<span class="pcacts">',()=>pieza+'<span class="pcacts">')
    :h.replace(/<\/div>\s*$/,()=>pieza+"</div>");
 };
}
const inv0=window.pcInviteBtn;
if(typeof inv0==="function"){
 window.pcInviteBtn=s=>{
  const h=inv0(s),c=colabDeOriginal(s,true);
  return c&&h.indexOf('data-a="escmez"')<0?botonOnda(c.id)+h:h;
 };
}
const info0=window.pcInfoSec;
if(typeof info0==="function"){
 window.pcInfoSec=s=>{
  const h=info0(s),c=colabDeOriginal(s,true);
  if(!c||!h||h.indexOf('data-a="escmez"')>=0)return h;
  const fila=`<div class="row pcrow2">${botonOnda(c.id,true)}</div>`;
  return /<\/div>\s*$/.test(h)?h.replace(/<\/div>\s*$/,()=>fila+"</div>"):h+fila;
 };
}
if(typeof A!=="undefined"){A.escmez=id=>abre(id);
 const send0=A.pcxsend;
 if(typeof send0==="function"&&!A.__emSend){A.__emSend=1;A.pcxsend=async()=>{
  const X=typeof V!=="undefined"&&V.pcx,ids=X&&X.sel?X.sel.map(p=>p.user_id):[],cid=X&&X.cid,songId=X&&X.songId;
  const r=await send0();
  try{
   if(!ids.length||PC._ov)return r;
   const busca=()=>{const d=cid?PC.get(cid):(PC.rows||[]).filter(c=>viva(c)&&c.info&&String(c.info.origen)===String(songId)&&(c._pc.gente||[]).some(m=>ids.includes(m.uid)&&(m.estado==="pending"||m.estado==="active"))).sort((a,b)=>(Date.parse(b._pc.at)||b.updated||0)-(Date.parse(a._pc.at)||a.updated||0))[0];return d&&viva(d)&&(d._pc.gente||[]).some(m=>ids.includes(m.uid)&&(m.estado==="pending"||m.estado==="active"))?d:null};
   let destino=busca();
   for(let i=0;!destino&&i<3;i++){await new Promise(q=>setTimeout(q,350*(i+1)));if(PC.load)await PC.load(true);destino=busca()}
   if(destino&&typeof openSong==="function"&&!(typeof V!=="undefined"&&V.name==="song"&&V.id===destino.id))openSong(destino.id);
   else if(destino&&typeof render==="function")render();
   ultimaCancion="";ultimaCarga=Date.now();
   pintaBarra(true);setTimeout(()=>pintaBarra(true),0);setTimeout(()=>pintaBarra(true),350);
  }catch(_){}
  return r;
 }}
 const claveGente2=c=>(c._pc.gente||[]).filter(m=>m.uid!==UID).map(m=>m.uid).sort().join(",");
 const originalDe=c=>{
  if(!c||typeof S==="undefined"||!Array.isArray(S.songs))return null;
  const origen=c.info&&c.info.origen;
  if(origen){const o=S.songs.find(q=>String(q.id)===String(origen)&&!q._pc);if(o)return o}
  if(c._pc.owner_id!==UID)return null;
  const cand=S.songs.filter(q=>!q._pc&&normT(q.title)===normT(c.title)&&normT(c.title));
  return cand.length===1?cand[0]:null;
 };
 const limpiaBarra=()=>{try{document.querySelectorAll(".bt>.pcbar").forEach(b=>b.remove());cierraMenu();cierraGuia();cierra()}catch(_){}};
 const end0=A.pcxend2;
 if(typeof end0==="function"&&!A.__emEnd){A.__emEnd=1;A.pcxend2=async(id,v)=>{
  const c=typeof PC!=="undefined"&&PC.get(id);
  const original=c?originalDe(c):null;
  const duplicadas=c?(PC.rows||[]).filter(q=>q.id!==id&&q._pc&&q._pc.status==="pending"&&normT(q.title)===normT(c.title)&&claveGente2(q)===claveGente2(c)&&(!q.info||!q.info.origen||!c.info||!c.info.origen||String(q.info.origen)===String(c.info.origen))&&dentro(q)):[];
  let rutasProp=[];
  try{if(c){await traeProps(c);rutasProp=props.flatMap(q=>[q.path,q.path_beat]).filter(Boolean)}}catch(_){}
  const r=await end0(id,v);
  try{
   if(rutasProp.length)await borraPropuestas(rutasProp);
   let despues=typeof PC!=="undefined"&&PC.get(id);
   if(despues&&viva(despues)&&dentro(despues)&&typeof PC!=="undefined"&&PC.load){await PC.load(true);despues=PC.get(id)}
   const fuera=!despues||!viva(despues)||!dentro(despues);
   for(const q of duplicadas){try{if(typeof pcRpc==="function")await pcRpc("pc_end",{p_id:q.id});else await rpc("pc_end",{p_id:q.id})}catch(_){}}
   if(duplicadas.length&&typeof PC!=="undefined"&&PC.load)await PC.load(true);
   estados.delete(id);duplicadas.forEach(q=>estados.delete(q.id));
   if(!fuera)return r;
   limpiaBarra();
   if(original&&typeof openSong==="function")openSong(original.id);
   else if(typeof render==="function")render();
   limpiaBarra();setTimeout(()=>{limpiaBarra();pintaBarra(true)},0);
  }catch(_){}
  return r;
 }}
 const wd0=A.pcxwd;
 if(typeof wd0==="function"&&!A.__emWd){A.__emWd=1;A.pcxwd=async id=>{
  let c=typeof PC!=="undefined"&&PC.get(id);
  const original=c?originalDe(c):null;
  if(c&&viva(c)&&typeof A.pcxend==="function")return A.pcxend(id);
  if(typeof PC!=="undefined"&&PC.load)await PC.load(true);
  c=typeof PC!=="undefined"&&PC.get(id);
  if(c&&viva(c)&&typeof A.pcxend==="function")return A.pcxend(id);
  estados.delete(id);limpiaBarra();
  if(original&&typeof openSong==="function"&&!(typeof V!=="undefined"&&V.name==="song"&&V.id===original.id))openSong(original.id);
  limpiaBarra();setTimeout(()=>{limpiaBarra();pintaBarra(true)},0);
 }}
 ["pcxquit","pcxquit2","pcxdec"].forEach(k=>{
  const f0=A[k];if(typeof f0!=="function"||A["__em_"+k])return;A["__em_"+k]=1;
  A[k]=async(...a)=>{const r=await f0(...a);try{setTimeout(()=>pintaBarra(true),0)}catch(_){}return r};
 });
}
let pintando=false;
function pintaBarra(refrescada){
 revisaCuenta();
 if(pintando||typeof V==="undefined"||typeof song!=="function")return;
 if(V.name!=="song"){ultimaCancion="";return}
 if(ultimaCancion!==V.id){ultimaCancion=V.id;refrescaPC()}
 const s=song();if(!s)return;
 const bt=document.querySelector(".bt");if(!bt)return;
 pintando=true;
 try{
  const puesta=bt.querySelector(":scope>.pcbar");
  if(s._pc&&typeof PC!=="undefined"&&PC.loaded&&!PC.get(s.id)){if(puesta)puesta.remove();try{cierraMenu();cierraGuia()}catch(_){}return}
  const c=s._pc?s:colabDeOriginal(s,true);
  if(!c||!viva(c)){if(puesta)puesta.remove();try{cierraMenu();cierraGuia()}catch(_){}return}
  programaPre(c,false);
  if(!puesta){
   if(typeof window.pcBar!=="function")return;
   const tmp=document.createElement("div");tmp.innerHTML=window.pcBar(c);
   const bar=tmp.firstElementChild;if(!bar)return;
   bar.dataset.emcolab=c.id;
   if(!s._pc)bar.dataset.emorig=c.id;
   bt.insertBefore(bar,bt.firstChild);return;
  }
  const focoTexto=puesta.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test((document.activeElement&&document.activeElement.tagName)||"");
  if((refrescada||(puesta.dataset.emcolab&&puesta.dataset.emcolab!==c.id))&&typeof window.pcBar==="function"&&!focoTexto){
   const tmp=document.createElement("div");tmp.innerHTML=window.pcBar(c);
   const bar=tmp.firstElementChild;
   if(bar){bar.dataset.emcolab=c.id;if(!s._pc)bar.dataset.emorig=c.id;puesta.replaceWith(bar);return}
  }
  puesta.classList.add("emcolab");
  if(puesta.querySelector(".emgente")){const av=puesta.querySelector(":scope>.pcav");if(av)av.remove()}
  if(c._pc.status==="pending")puesta.querySelectorAll(".pcacts>.pcchip").forEach(q=>q.remove());
  const wd=puesta.querySelector('[data-a="pcxwd"]:not(.emwd)');
  if(wd){const texto=(wd.getAttribute("aria-label")||wd.textContent||"").replace(/\s+/g," ").trim()||x("gd");wd.classList.remove("pill");wd.classList.add("emwd");wd.setAttribute("aria-label",texto);wd.setAttribute("title",texto);wd.innerHTML=iconoRetirar()}
  puesta.dataset.emcolab=c.id;
  if(!s._pc)puesta.dataset.emorig=c.id;
  if(!puesta.querySelector('[data-a="pcxwd"],[data-a="pcxend"]')){const tmp=document.createElement("div");tmp.innerHTML=botonSalir(c);const b=tmp.firstElementChild;if(b){const acts=puesta.querySelector(".pcacts");if(acts)acts.appendChild(b);else puesta.appendChild(b)}}
  const onda=puesta.querySelector("[data-emonda]");
  if(puedeVer(c)&&!onda){
   const tmp=document.createElement("div");
   tmp.innerHTML=(puesta.querySelector(".emgente")?"":genteBarra(c))+botonOnda(c.id);
   const acts=puesta.querySelector(".pcacts");
   while(tmp.firstChild)puesta.insertBefore(tmp.firstChild,acts||null);
  }else if(!puedeVer(c)&&onda)onda.remove();
  if(onda&&!puesta.querySelector(".emgente")){const tmp=document.createElement("div");tmp.innerHTML=genteBarra(c);const sm=puesta.querySelector(":scope>.sm1");while(tmp.firstChild)puesta.insertBefore(tmp.firstChild,sm||onda);if(puesta.querySelector(".emgente")){const av=puesta.querySelector(":scope>.pcav");if(av)av.remove()}}
 }catch(_){}finally{pintando=false}
}
let guiaEl=null,guiaBar=null,guiaEntrada="",guiaTm=0;
const guiaMem=new Map();
const guiaClave=c=>"lyricist-guia-colab-v1:"+UID+":"+c.id;
function guiaVeces(c){try{return Math.min(2,Math.max(0,parseInt(localStorage.getItem(guiaClave(c)),10)||0))}catch(_){return guiaMem.get(guiaClave(c))||0}}
function guiaSuma(c){const n=Math.min(2,guiaVeces(c)+1);guiaMem.set(guiaClave(c),n);try{localStorage.setItem(guiaClave(c),String(n))}catch(_){}}
const aceptadoInvitado=c=>!!c&&!!c._pc&&c._pc.status==="active"&&typeof UID!=="undefined"&&!!UID&&c._pc.owner_id!==UID&&(c._pc.gente||[]).some(m=>m.uid===UID&&m.estado==="active");
function cierraGuia(){clearTimeout(guiaTm);if(guiaBar)guiaBar.classList.remove("emguia-on");if(guiaEl)guiaEl.remove();guiaEl=null;guiaBar=null}
function posicionaGuia(){
 if(!guiaEl||!guiaBar)return;
 if(!guiaBar.isConnected){cierraGuia();return}
 const caja=guiaEl.firstElementChild,r=guiaBar.getBoundingClientRect(),w=Math.min(430,innerWidth-24),izq=Math.max(12,Math.min(r.left,innerWidth-w-12));
 const abajo=innerHeight-r.bottom-24,arriba=r.top-24,vaAbajo=abajo>=220||abajo>=arriba;
 caja.style.width=w+"px";caja.style.left=izq+"px";
 caja.style.setProperty("--gx",Math.max(30,Math.min(r.left+r.width/2-izq,w-30))+"px");
 caja.classList.toggle("arriba",!vaAbajo);
 if(vaAbajo){caja.style.top=(r.bottom+12)+"px";caja.style.maxHeight=Math.max(160,abajo)+"px"}
 else{caja.style.maxHeight=Math.max(160,arriba)+"px";caja.style.top=Math.max(12,r.top-Math.min(caja.offsetHeight,arriba)-12)+"px"}
}
function muestraGuia(c,bar){
 if(guiaEl||guiaVeces(c)>=2||!bar||!bar.isConnected)return;
 const filas=[];
 if(bar.querySelector(".emgente,.pcav"))filas.push({icono:ic("user"),titulo:x("gc"),texto:x("gg")});
 const vistos=new Set();
 bar.querySelectorAll("button").forEach(b=>{
  if(!b.getClientRects().length)return;
  const a=b.dataset.a||"",clave=b.classList.contains("emonda")?"gw":a==="llama"?"gl":a==="pcxprop"?"gp":a==="pcxapp"?"ga":a==="pcxrej"?"gr":a==="pcxwd"?"gd":a==="pcxend"?"gf":a==="pcxunpub"?"gu":"go";
  const titulo=(b.getAttribute("aria-label")||b.getAttribute("title")||b.textContent||"").replace(/\s+/g," ").trim()||x("gt");
  const id=clave+":"+titulo;if(vistos.has(id))return;vistos.add(id);
  const svg=b.querySelector("svg");
  filas.push({icono:svg?svg.outerHTML:ic("user"),titulo,texto:x(clave)});
 });
 if(!filas.length)return;
 guiaBar=bar;bar.classList.add("emguia-on");
 guiaEl=document.createElement("div");guiaEl.className="emguia";
 guiaEl.innerHTML=`<div class="emguiacaja"><i class="emguiaflecha" aria-hidden="true"></i><section class="emguiacard" role="dialog" aria-modal="true" aria-label="${esc(x("gt"))}" tabindex="-1"><h3>${esc(x("gt"))}</h3><p class="emguiaintro">${esc(x("gi"))}</p><div class="emguiafilas">${filas.map(f=>`<div class="emguiafila"><span class="emguiai" aria-hidden="true">${f.icono}</span><span class="emguiat"><b dir="auto">${esc(f.titulo)}</b><p dir="auto">${esc(f.texto)}</p></span></div>`).join("")}</div><button class="emguiacierra" type="button">${esc(x("gx"))}</button></section></div>`;
 document.body.appendChild(guiaEl);
 guiaSuma(c);
 const dentro=e=>e.target.closest&&e.target.closest(".emguiacard");
 guiaEl.addEventListener("pointerdown",e=>{if(!dentro(e)){e.preventDefault();e.stopPropagation()}},true);
 guiaEl.addEventListener("click",e=>{if(!dentro(e)||e.target.closest(".emguiacierra")){e.preventDefault();e.stopPropagation();cierraGuia()}},true);
 ["wheel","touchmove"].forEach(n=>guiaEl.addEventListener(n,e=>{const card=guiaEl&&guiaEl.querySelector(".emguiacard");if(!(dentro(e)&&card&&card.scrollHeight>card.clientHeight+1))e.preventDefault()},{passive:false}));
 posicionaGuia();requestAnimationFrame(posicionaGuia);
 const card=guiaEl.querySelector(".emguiacard");if(card)card.focus({preventScroll:true});
}
const primeraPide=new Map();
const yoDe=c=>c&&(c._pc.gente||[]).find(m=>m.uid===UID);
const primeraClave=c=>"lyricist-primera-escucha:"+UID+":"+c.id;
const primeraLocal=c=>{try{return !!localStorage.getItem(primeraClave(c))}catch(_){return false}};
const marcaPrimeraLocal=c=>{try{localStorage.setItem(primeraClave(c),String(Date.now()))}catch(_){}};
function primeraEstado(c){
 if(!aceptadoInvitado(c))return "no";
 const yo=yoDe(c);if(!yo)return "no";
 if(yo.guia)return "no";
 if(yo.guia===undefined&&primeraLocal(c))return "no";
 if(c._pc.track_path)return "si";
 const e=estados.get(c.id);
 if(e)return e.puedo?"si":"no";
 if(c._pc.mezcla_at&&pro()){const ahora=Date.now();if(ahora-(primeraPide.get(c.id)||0)>20000){primeraPide.set(c.id,ahora);pideEstado(c.id).then(()=>{pintaPrimera();revisaGuia()})}return "espera"}
 return "no";
}
const primeraBloquea=c=>{const e=primeraEstado(c);return e==="si"||e==="espera"};
function quitaPrimera(){const e=document.querySelector(".emprimera");if(e)e.remove()}
async function marcaPrimeraHecha(c){
 const yo=yoDe(c);
 if(yo&&yo.guia!==undefined){try{yo.guia=await rpc("pc_guia_escucha_hecha",{p_id:c.id});return true}catch(err){if(window.comFaltaFn&&comFaltaFn(err)){marcaPrimeraLocal(c);yo.guia=new Date().toISOString();return true}return false}}
 marcaPrimeraLocal(c);if(yo)yo.guia=new Date().toISOString();return true;
}
function pintaPrimera(){
 if(typeof V==="undefined"||V.name!=="song"||typeof song!=="function"){quitaPrimera();return}
 const s=song();if(!s){quitaPrimera();return}
 const c=s._pc?s:colabDeOriginal(s,true);
 const bar=document.querySelector(".bt>.pcbar");
 if(!c||!bar||primeraEstado(c)!=="si"){quitaPrimera();return}
 const puesta=document.querySelector(".emprimera");
 if(puesta&&puesta.dataset.id===c.id)return;
 if(puesta)puesta.remove();
 const yo=yoDe(c),cap=yo.guia!==undefined,perm=typeof pcPerm==="function"?pcPerm(c):"escribe";
 const responde=cap||perm!=="lee";
 const inte=yo.intencion&&typeof pct==="function"?pct("int_"+yo.intencion):"";
 const el=document.createElement("section");el.className="emprimera";el.dataset.id=c.id;el.setAttribute("aria-label",x("p1t"));
 el.innerHTML=`<div class="emprimcab"><span class="emprimi" aria-hidden="true">${ic("wave")}</span><span class="sm1"><b>${esc(x("p1t"))}</b><small>${esc(x("p1d"))}</small></span></div>
  ${inte?`<p class="emprimint">${esc(inte)}</p>`:""}${yo.nota?`<p class="emprimnota" dir="auto">${esc(yo.nota)}</p>`:""}
  <div class="emprimplay">${c._pc.track_path&&typeof pcTrackBtn==="function"?pcTrackBtn(c.id,c._pc.track_path,c._pc.track_name,true,typeof pcCom==="function"&&pcCom(c)):`<button class="emprimmezcla" data-prim="mezcla">${ic("wave")}<span>${esc(x("ti"))}</span></button>`}</div>
  ${responde?`<div class="emprimres" role="group" aria-label="${esc(x("p1t"))}">${[["p1a"],["p1b"],["p1c"]].map(([k])=>`<button class="emprimbtn" data-prim="res" data-v="${k}" aria-pressed="false">${esc(x(k))}</button>`).join("")}</div>
  <textarea class="emprimtxt" data-prim="txt" rows="2" maxlength="480" dir="auto" placeholder="${esc(x("p1ph"))}" aria-label="${esc(x("p1ph"))}"></textarea>
  <button class="emprimenv" data-prim="env" disabled>${esc(x("p1en"))}</button>`:""}
  <button class="emprimsal" data-prim="sal">${esc(x("p1sa"))}</button>`;
 bar.insertAdjacentElement("afterend",el);
 const txt=el.querySelector('[data-prim="txt"]'),env=el.querySelector('[data-prim="env"]');
 const refresca=()=>{if(env)env.disabled=!(el.dataset.sel||(txt&&txt.value.trim()))};
 el.querySelectorAll('[data-prim="res"]').forEach(b=>b.onclick=()=>{el.dataset.sel=b.dataset.v;el.querySelectorAll('[data-prim="res"]').forEach(q=>{const on=q===b;q.classList.toggle("on",on);q.setAttribute("aria-pressed",on)});refresca()});
 if(txt)txt.oninput=refresca;
 const bMez=el.querySelector('[data-prim="mezcla"]');if(bMez)bMez.onclick=()=>abre(c.id);
 const bSal=el.querySelector('[data-prim="sal"]');if(bSal)bSal.onclick=async()=>{bSal.disabled=true;if(await marcaPrimeraHecha(c)){quitaPrimera();revisaGuia()}else{bSal.disabled=false;msgErr(x("p1no"))}};
 if(env)env.onclick=async()=>{
  const sel=el.dataset.sel,extra=(txt&&txt.value||"").trim();
  const texto=((sel?x(sel):"")+(extra?(sel?": ":"")+extra:"")).slice(0,600);
  if(!texto)return;env.disabled=true;
  try{
   const tipo=c._pc.track_path?"pista":"mezcla";
   const seg=tipo==="pista"?(window.pcAudioDe&&pcAudioDe()&&pcAudioDe().id===c.id?pcAudioDe().t:0):(au&&abierto===c.id?au.currentTime||0:0);
   const q=window.comAnclaPara?comAnclaPara(c,tipo,null,seg):{hoja:c.sheets[0].id,i:0,verso:"·",ancla:{seg,seccion:null,fuente_tipo:tipo,fuente_id:null}};
   if(perm==="lee"){
    await rpc("pc_guia_respuesta",{p_id:c.id,p_texto:texto,p_hoja:q.hoja,p_linea:Math.max(0,q.i),p_verso:(q.verso||"·").slice(0,300),p_seg:q.ancla.seg,p_seccion:q.ancla.seccion,p_fuente_tipo:q.ancla.fuente_tipo,p_fuente_id:null});
    if(yo)yo.guia=new Date().toISOString();
   }else{
    await comEnviaAncla(c,q,texto);
    if(sel==="p1c"&&typeof pcEsc==="function"&&pcEsc(c)&&yo&&yo.letra){
     try{await rpc("pc_encargar",{p_id:c.id,p_para:yo.letra,p_texto:texto.slice(0,120)})}catch(_){}
    }
    await marcaPrimeraHecha(c);
   }
   quitaPrimera();msgOk(x("p1ok"));if(window.comMira)comMira(c,"");revisaGuia();
  }catch(_){env.disabled=false;msgErr(x("p1no"))}
 };
}
function revisaGuia(){
 if(typeof V==="undefined"||V.name!=="song"){guiaEntrada="";cierraGuia();return}
 if(guiaEl){const b=document.querySelector(".bt>.pcbar");if(b&&b!==guiaBar){if(guiaBar)guiaBar.classList.remove("emguia-on");guiaBar=b;b.classList.add("emguia-on");posicionaGuia()}return}
 if(typeof song!=="function")return;
 const s=song();if(!s)return;
 const c=s._pc?s:colabDeOriginal(s,true);
 if(!aceptadoInvitado(c))return;
 if(primeraBloquea(c))return;
 const bar=document.querySelector(".bt>.pcbar");if(!bar)return;
 const entrada=UID+":"+V.id+":"+c.id;
 if(guiaEntrada===entrada)return;
 guiaEntrada=entrada;
 if(guiaVeces(c)>=2)return;
 clearTimeout(guiaTm);
 const vid=V.id;
 guiaTm=setTimeout(()=>{if(typeof V!=="undefined"&&V.name==="song"&&V.id===vid&&!guiaEl)muestraGuia(c,document.querySelector(".bt>.pcbar"))},450);
}
const plan0=window.planPon;
if(typeof plan0==="function"&&!window.__emPlan){window.__emPlan=1;window.planPon=p=>{plan0(p);setTimeout(()=>{pintaBarra(true);if(abierto){const s=PC.get(abierto);if(s&&puedeVer(s)){traeProps(s).then(()=>{if(abierto===s.id)pinta(s)})}else cierra()}},0)}}
const raiz=document.getElementById("app")||document.body;
if(raiz&&window.MutationObserver)new MutationObserver(()=>{pintaBarra();pintaPrimera();revisaGuia();vigilaPendientes()}).observe(raiz,{childList:true,subtree:true});
if(window.MutationObserver)new MutationObserver(()=>{if(abierto&&!document.getElementById("escmez"))cierra()}).observe(document.body,{childList:true});
setTimeout(()=>{pintaBarra();pintaPrimera();revisaGuia()},0);
function revisaOcupado(){if(ocupado&&ocupadoDesde&&Date.now()-ocupadoDesde>360000&&!(window.MESA&&MESA.ex&&MESA.ex.ph==="mix")){ocupado=false;ponProg(null);document.querySelectorAll(".emact,[data-em=\"permiso\"]").forEach(b=>{b.disabled=false;b.removeAttribute("aria-busy")})}}
function alVolver(){ultimaCancion="";ultimaCarga=0;revisaOcupado();cierraMenu();setTimeout(()=>{pintaBarra();pintaPrimera();revisaGuia();posicionaGuia();vigilaPendientes()},300)}
document.addEventListener("visibilitychange",()=>{if(document.hidden){cierraMenu()}else alVolver()});
addEventListener("pageshow",alVolver);
if(window.visualViewport){visualViewport.addEventListener("resize",()=>{cierraMenu();posicionaGuia()});visualViewport.addEventListener("scroll",posicionaGuia)}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(guiaEl)cierraGuia();else if(menuEl)cierraMenu();else if(abierto)cierra()}});
})();
