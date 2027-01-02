
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") ?? "mailto:lyricist@example.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const SOMEONE = ["Alguien", "Someone", "有人", "شخص ما", "Seseorang", "Quelqu'un", "Qualcuno"];
const TXT: Record<string, string[]> = {
  pro_si: ["Ya tienes Pro. Tu carné te espera en Lyricist.", "You now have Pro. Your card is waiting in Lyricist.", "你已拥有 Pro，会员卡在 Lyricist 等你。", "لديك برو الآن. بطاقتك تنتظرك في Lyricist.", "Kini kamu punya Pro. Kartumu menunggu di Lyricist.", "Tu as maintenant Pro. Ta carte t’attend dans Lyricist.", "Ora hai Pro. La tua tessera ti aspetta in Lyricist."],
  duel: ["{n} te reta a un duelo: «{r}»", "{n} challenged you to a duel: “{r}”", "{n} 向你发起对决:「{r}」", "{n} يتحداك في مبارزة: «{r}»", "{n} menantangmu duel: “{r}”", "{n} te défie en duel : « {r} »", "{n} ti sfida a un duello: «{r}»"],
  duelacc: ["{n} aceptó tu duelo «{r}». ¡A escribir!", "{n} accepted your duel “{r}”. Time to write!", "{n} 接受了你的对决「{r}」,开始写吧!", "{n} قبل مبارزتك «{r}». حان وقت الكتابة!", "{n} menerima duelmu “{r}”. Saatnya menulis!", "{n} a accepté ton duel « {r} ». À tes couplets !", "{n} ha accettato il tuo duello «{r}». Si scrive!"],
  duelbars: ["{n} escribió sus barras en «{r}»", "{n} dropped their bars in “{r}”", "{n} 在「{r}」中写下了歌词", "{n} كتب أبياته في «{r}»", "{n} menulis baitnya di “{r}”", "{n} a écrit ses couplets dans « {r} »", "{n} ha scritto le sue barre in «{r}»"],
  chain: ["{n} añadió versos a tu cadena «{r}»", "{n} added verses to your chain “{r}”", "{n} 为你的接龙「{r}」加上了歌词", "{n} أضاف أبياتًا إلى سلسلتك «{r}»", "{n} menambahkan bait ke rantaimu “{r}”", "{n} a ajouté des couplets à ta chaîne « {r} »", "{n} ha aggiunto versi alla tua catena «{r}»"],
  opin: ["{n} opinó sobre «{r}»", "{n} shared feedback on “{r}”", "{n} 对「{r}」发表了意见", "{n} أبدى رأيه في «{r}»", "{n} memberi masukan tentang “{r}”", "{n} a donné son avis sur « {r} »", "{n} ha dato un parere su «{r}»"],
  mentor: ["{n} te pide opinión sobre «{r}»", "{n} asks for your feedback on “{r}”", "{n} 请你对「{r}」发表意见", "{n} يطلب رأيك في «{r}»", "{n} meminta masukanmu tentang “{r}”", "{n} te demande ton avis sur « {r} »", "{n} ti chiede un parere su «{r}»"],
  venta: ["{n}: hay novedades en la compra de «{r}»", "{n}: there’s news on the purchase of “{r}”", "{n}:「{r}」的购买有新进展", "{n}: هناك جديد في شراء «{r}»", "{n}: ada kabar baru soal pembelian “{r}”", "{n} : du nouveau sur l’achat de « {r} »", "{n}: ci sono novità sull’acquisto di «{r}»"],
  beat: ["{n} usó tu beat «{r}»", "{n} used your beat “{r}”", "{n} 使用了你的伴奏「{r}」", "{n} استخدم إيقاعك «{r}»", "{n} memakai beat-mu “{r}”", "{n} a utilisé ton beat « {r} »", "{n} ha usato il tuo beat «{r}»"],
  saved: ["{n} guardó «{r}» en su colección", "{n} saved “{r}” to their collection", "{n} 把「{r}」收藏到了自己的收藏夹", "{n} حفظ «{r}» في مجموعته", "{n} menyimpan “{r}” ke koleksinya", "{n} a enregistré « {r} » dans sa collection", "{n} ha salvato «{r}» nella sua raccolta"],
  dedic: ["{n} te dedicó «{r}»", "{n} dedicated “{r}” to you", "{n} 把「{r}」献给了你", "{n} أهدى إليك «{r}»", "{n} mendedikasikan “{r}” untukmu", "{n} t'a dédié « {r} »", "{n} ti ha dedicato «{r}»"],
  like: ["{n} reaccionó a un verso de «{r}»", "{n} reacted to a line in “{r}”", "{n} 对「{r}」中的一句歌词作出了反应", "{n} تفاعل مع بيت من «{r}»", "{n} bereaksi pada bait di “{r}”", "{n} a réagi à un couplet de « {r} »", "{n} ha reagito a un verso di «{r}»"],
  follow: ["{n} empezó a seguirte", "{n} started following you", "{n} 开始关注你了", "{n} بدأ بمتابعتك", "{n} mulai mengikutimu", "{n} a commencé à te suivre", "{n} ha iniziato a seguirti"],
  song: ["{n} publicó «{r}»", "{n} published “{r}”", "{n} 发布了「{r}」", "{n} نشر «{r}»", "{n} menerbitkan “{r}”", "{n} a publié « {r} »", "{n} ha pubblicato «{r}»"],
  ev_invite: ["Lyricist: {n} te invita, en nombre de Lyricist, a organizar un evento. Toca el aviso para abrir tu panel de edición en Ajustes.", "Lyricist: {n} invites you, on behalf of Lyricist, to organise an event. Tap the notice to open your editing panel in Settings.", "Lyricist：{n} 代表 Lyricist 邀请你主办一个活动。点按通知即可在设置中打开你的编辑面板。", "Lyricist: {n} يدعوك، باسم Lyricist، لتنظيم فعالية. اضغط على الإشعار لفتح لوحة التحرير في الإعدادات.", "Lyricist: {n} mengundangmu, atas nama Lyricist, menyelenggarakan acara. Ketuk pemberitahuan untuk membuka panel editmu di Pengaturan.", "Lyricist : {n} t’invite, au nom de Lyricist, à organiser un événement. Touche l’avis pour ouvrir ton panneau d’édition dans Réglages.", "Lyricist: {n} ti invita, a nome di Lyricist, a organizzare un evento. Tocca l’avviso per aprire il tuo pannello di modifica in Impostazioni."],
  ev_invite_cancel: ["Lyricist: la invitación a organizar un evento ha sido cancelada.", "Lyricist: the invitation to organise an event has been cancelled.", "Lyricist：主办活动的邀请已被取消。", "Lyricist: تم إلغاء دعوة تنظيم فعالية.", "Lyricist: undangan menyelenggarakan acara telah dibatalkan.", "Lyricist : l’invitation à organiser un événement a été annulée.", "Lyricist: l’invito a organizzare un evento è stato annullato."],
  ev_stats: ["{n} te ha dado acceso a las estadísticas de un evento: «{r}»", "{n} gave you access to an event’s statistics: “{r}”", "{n} 已让你查看一个活动的统计:「{r}」", "{n} منحك الوصول إلى إحصائيات فعالية: «{r}»", "{n} memberimu akses ke statistik acara: “{r}”", "{n} t’a donné accès aux statistiques d’un événement : « {r} »", "{n} ti ha dato accesso alle statistiche di un evento: «{r}»"],
  eco: ["{n} tiene algo nuevo: «{r}»", "{n} has something new: “{r}”", "{n} 有新作品：「{r}」", "{n} لديه جديد: «{r}»", "{n} punya karya baru: “{r}”", "{n} a du nouveau : « {r} »", "{n} ha qualcosa di nuovo: «{r}»"],
  challenge: ["{n} lanzó un reto: «{r}»", "{n} launched a challenge: “{r}”", "{n} 发起了挑战:「{r}」", "{n} أطلق تحديًا: «{r}»", "{n} meluncurkan tantangan: “{r}”", "{n} a lancé un défi : « {r} »", "{n} ha lanciato una sfida: «{r}»"],
  pc_split: ["{n} te propone tu parte del reparto · «{r}»", "{n} proposes your share of the split · “{r}”", "{n} 向你提议了分成比例 ·「{r}」", "{n} يقترح حصتك من التوزيع · «{r}»", "{n} mengusulkan bagianmu · “{r}”", "{n} te propose ta part de la répartition · « {r} »", "{n} ti propone la tua parte della ripartizione · «{r}»"],
  pc_split_ok: ["{n} ha aceptado: el reparto está completo · «{r}»", "{n} accepted: the split is complete · “{r}”", "{n} 已接受：分成已完成 ·「{r}」", "{n} وافق: اكتمل التوزيع · «{r}»", "{n} menerima: pembagian lengkap · “{r}”", "{n} a accepté : la répartition est complète · « {r} »", "{n} ha accettato: la ripartizione è completa · «{r}»"],
  pc_split_no: ["{n} no acepta su parte del reparto · «{r}»", "{n} declined their share of the split · “{r}”", "{n} 不接受其分成比例 ·「{r}」", "{n} لا يقبل حصته من التوزيع · «{r}»", "{n} menolak bagiannya · “{r}”", "{n} refuse sa part de la répartition · « {r} »", "{n} non accetta la sua parte della ripartizione · «{r}»"],
  pc_left: ["{n} ha salido de vuestra canción · «{r}»", "{n} left your song · “{r}”", "{n} 退出了你们的歌曲 ·「{r}」", "{n} غادر أغنيتكم · «{r}»", "{n} keluar dari lagu kalian · “{r}”", "{n} a quitté votre chanson · « {r} »", "{n} ha lasciato la vostra canzone · «{r}»"],
  pc_removed: ["{n} te ha quitado de una canción compartida · «{r}»", "{n} removed you from a shared song · “{r}”", "{n} 将你移出了一首共享歌曲 ·「{r}」", "{n} أزالك من أغنية مشتركة · «{r}»", "{n} mengeluarkanmu dari lagu bersama · “{r}”", "{n} t'a retiré d'une chanson partagée · « {r} »", "{n} ti ha tolto da una canzone condivisa · «{r}»"],
  pc_perm: ["{n} ha cambiado lo que puedes hacer en vuestra canción · «{r}»", "{n} changed what you can do in your song · “{r}”", "{n} 更改了你在歌曲中的权限 ·「{r}」", "{n} غيّر ما يمكنك فعله في أغنيتكم · «{r}»", "{n} mengubah yang bisa kamu lakukan di lagu kalian · “{r}”", "{n} a modifié ce que tu peux faire dans votre chanson · « {r} »", "{n} ha cambiato ciò che puoi fare nella vostra canzone · «{r}»"],
  pc_invite: ["{n} te invita a colaborar en privado · «{r}»", "{n} invites you to a private collaboration · “{r}”", "{n} 邀请你私密合作 ·「{r}」", "{n} يدعوك لتعاون خاص · «{r}»", "{n} mengundangmu kolaborasi pribadi · “{r}”", "{n} t'invite à une collaboration privée · « {r} »", "{n} ti invita a collaborare in privato · «{r}»"],
  pc_call: ["{n} te está llamando en vuestra canción · «{r}»", "{n} is calling you in your song · “{r}”", "{n} 正在你们的歌曲中呼叫你 ·「{r}」", "{n} يتصل بك في أغنيتكم · «{r}»", "{n} meneleponmu di lagu kalian · “{r}”", "{n} t’appelle dans votre chanson · « {r} »", "{n} ti sta chiamando nella vostra canzone · «{r}»"],
  ll_call: ["{n} te está llamando", "{n} is calling you", "{n} 正在呼叫你", "{n} يتصل بك", "{n} meneleponmu", "{n} t’appelle", "{n} ti sta chiamando"],
  pc_comment: ["{n} ha comentado en vuestra canción · «{r}»", "{n} commented on your song · “{r}”", "{n} 评论了你们的歌曲 ·「{r}」", "{n} علّق على أغنيتكم · «{r}»", "{n} mengomentari lagu kalian · “{r}”", "{n} a commenté votre chanson · « {r} »", "{n} ha commentato nella vostra canzone · «{r}»"],
  pc_accept: ["{n} aceptó colaborar contigo · «{r}»", "{n} accepted your collaboration · “{r}”", "{n} 接受了与你的合作 ·「{r}」", "{n} قبل التعاون معك · «{r}»", "{n} menerima kolaborasimu · “{r}”", "{n} a accepté ta collaboration · « {r} »", "{n} ha accettato di collaborare con te · «{r}»"],
  pc_decline: ["{n} rechazó la colaboración · «{r}»", "{n} declined the collaboration · “{r}”", "{n} 拒绝了合作 ·「{r}」", "{n} رفض التعاون · «{r}»", "{n} menolak kolaborasi · “{r}”", "{n} a refusé la collaboration · « {r} »", "{n} ha rifiutato la collaborazione · «{r}»"],
  pc_publish: ["{n} propone publicar vuestra canción · «{r}»", "{n} proposes publishing your song · “{r}”", "{n} 提议发布你们的歌曲 ·「{r}」", "{n} يقترح نشر أغنيتكم · «{r}»", "{n} mengusulkan menerbitkan lagu kalian · “{r}”", "{n} propose de publier votre chanson · « {r} »", "{n} propone di pubblicare la vostra canzone · «{r}»"],
  pc_published: ["Vuestra canción ya está publicada · «{r}»", "Your song is now published · “{r}”", "你们的歌曲已发布 ·「{r}」", "أغنيتكم منشورة الآن · «{r}»", "Lagu kalian sudah terbit · “{r}”", "Votre chanson est publiée · « {r} »", "La vostra canzone è pubblicata · «{r}»"],
  pc_preject: ["{n} prefiere no publicar por ahora · «{r}»", "{n} prefers not to publish for now · “{r}”", "{n} 暂时不想发布 ·「{r}」", "{n} يفضّل عدم النشر الآن · «{r}»", "{n} memilih belum menerbitkan · “{r}”", "{n} préfère ne pas publier pour l'instant · « {r} »", "{n} preferisce non pubblicare per ora · «{r}»"],
  pc_unpub: ["{n} retiró la canción de público · «{r}»", "{n} removed the song from public · “{r}”", "{n} 已取消歌曲公开 ·「{r}」", "{n} أزال الأغنية من العلن · «{r}»", "{n} menghapus lagu dari publik · “{r}”", "{n} a retiré la chanson du public · « {r} »", "{n} ha tolto la canzone dal pubblico · «{r}»"],
  pc_ended: ["{n} terminó la colaboración · «{r}»", "{n} ended the collaboration · “{r}”", "{n} 结束了合作 ·「{r}」", "{n} أنهى التعاون · «{r}»", "{n} mengakhiri kolaborasi · “{r}”", "{n} a terminé la collaboration · « {r} »", "{n} ha terminato la collaborazione · «{r}»"],
  pc_idea: ["{n} propone otra versión de un verso tuyo · «{r}»", "{n} suggests another version of your line · “{r}”", "{n} 对你的一行提出了另一版本 ·「{r}」", "{n} يقترح نسخة أخرى من سطر لك · «{r}»", "{n} mengusulkan versi lain untuk barismu · “{r}”", "{n} propose une autre version de ton vers · « {r} »", "{n} propone un’altra versione di un tuo verso · «{r}»"],
  pc_idea_ok: ["{n} ha aceptado tu versión del verso · «{r}»", "{n} accepted your version of the line · “{r}”", "{n} 接受了你的版本 ·「{r}」", "{n} قبل نسختك من السطر · «{r}»", "{n} menerima versi barismu · “{r}”", "{n} a accepté ta version du vers · « {r} »", "{n} ha accettato la tua versione del verso · «{r}»"],
  pc_idea_no: ["{n} prefiere dejar el verso como está · «{r}»", "{n} prefers to keep the line as is · “{r}”", "{n} 希望保持原句 ·「{r}」", "{n} يفضّل إبقاء السطر كما هو · «{r}»", "{n} memilih membiarkan baris itu · “{r}”", "{n} préfère laisser le vers tel quel · « {r} »", "{n} preferisce lasciare il verso com’è · «{r}»"],
  pc_voto: ["{n} pide tu voto para un verso · «{r}»", "{n} asks for your vote on a line · “{r}”", "{n} 请你为一行投票 ·「{r}」", "{n} يطلب صوتك على سطر · «{r}»", "{n} meminta suaramu untuk sebuah baris · “{r}”", "{n} demande ton vote sur un vers · « {r} »", "{n} chiede il tuo voto per un verso · «{r}»"],
  pc_voto_si: ["{n} ha dado el último voto: el verso cambia · «{r}»", "{n} cast the last vote: the line changes · “{r}”", "{n} 投出最后一票：这一行已更改 ·「{r}」", "{n} أدلى بالصوت الأخير: تغيّر السطر · «{r}»", "{n} memberi suara terakhir: baris berubah · “{r}”", "{n} a donné le dernier vote : le vers change · « {r} »", "{n} ha dato l’ultimo voto: il verso cambia · «{r}»"],
  pc_voto_no: ["{n} ha dado el último voto: el verso se queda como está · «{r}»", "{n} cast the last vote: the line stays as is · “{r}”", "{n} 投出最后一票：保持原句 ·「{r}」", "{n} أدلى بالصوت الأخير: يبقى السطر كما هو · «{r}»", "{n} memberi suara terakhir: baris tetap · “{r}”", "{n} a donné le dernier vote : le vers reste tel quel · « {r} »", "{n} ha dato l’ultimo voto: il verso resta com’è · «{r}»"],
  pc_task: ["{n} te ha hecho un encargo en vuestra canción · «{r}»", "{n} gave you a task in your song · “{r}”", "{n} 在你们的歌曲中给你分配了任务 ·「{r}」", "{n} أسند إليك مهمة في أغنيتكم · «{r}»", "{n} memberimu tugas di lagu kalian · “{r}”", "{n} t’a confié quelque chose dans votre chanson · « {r} »", "{n} ti ha affidato un compito nella vostra canzone · «{r}»"],
  pc_task_ok: ["{n} ha terminado lo que le encargaste · «{r}»", "{n} finished what you asked for · “{r}”", "{n} 完成了你分配的任务 ·「{r}」", "{n} أنهى ما أسندته إليه · «{r}»", "{n} menyelesaikan tugas darimu · “{r}”", "{n} a terminé ce que tu lui avais confié · « {r} »", "{n} ha finito il compito che hai affidato · «{r}»"],
  report: ["Nueva denuncia en Lyricist: «{r}»", "New report on Lyricist: “{r}”", "Lyricist 收到新举报:「{r}」", "بلاغ جديد في Lyricist: «{r}»", "Laporan baru di Lyricist: “{r}”", "Nouveau signalement sur Lyricist : « {r} »", "Nuova segnalazione su Lyricist: «{r}»"],
};
const IDI: Record<string, string[]> = {
  es: ["{n}, ya hablamos tu idioma", "Ya hablamos tu idioma", "Lyricist ya está en español. Estás en tu casa."],
  en: ["{n}, we speak your language now", "We speak your language now", "Lyricist is now in English. Make yourself at home."],
  zh: ["{n}，我们会说你的语言了", "我们会说你的语言了", "Lyricist 现已支持中文。这里就是你的家。"],
  ar: ["{n}، صرنا نتحدث لغتك", "صرنا نتحدث لغتك", "أصبح Lyricist بالعربية. أنت في بيتك."],
  id: ["{n}, kini kami berbicara bahasamu", "Kini kami berbicara bahasamu", "Lyricist kini hadir dalam Bahasa Indonesia. Anggap rumah sendiri."],
  fr: ["{n}, on parle enfin ta langue", "On parle enfin ta langue", "Lyricist est maintenant en français. Tu es ici chez toi."],
  it: ["{n}, ora parliamo la tua lingua", "Ora parliamo la tua lingua", "Lyricist ora è in italiano. Sei a casa tua."],
};
const BROADCAST = new Set(["song", "challenge", "eco"]);
const GROUP: Record<string, string> = {
  duel: "duelos", duelacc: "duelos", duelbars: "duelos", chain: "duelos", opin: "duelos", mentor: "duelos",
  dedic: "duelos", beat: "duelos", venta: "duelos", song: "sigo", eco: "sigo", challenge: "sigo",
  like: "reac", saved: "reac", follow: "reac",
};
const groupOf = (kind: string) => kind.startsWith("pc_") ? "colab" : GROUP[kind];
const DAY_ARTIST = ["song", "eco", "challenge"];
const DAY_KIND = new Set(["like", "saved", "follow"]);
const PUSH_ENDPOINT = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)(:443)?\/[!-~]+$/;
const NO_TITLE = ["Sin título", "Untitled", "无标题", "بدون عنوان", "Tanpa judul", "Sans titre", "Senza titolo"];

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, " ")
    .replace(/\s+/g, " ").trim().slice(0, max).trim();
}

function linkFor(kind: string, refId: string | null, handle: string | null): string {
  if (kind.startsWith("pc_")) return "./#n=colab:" + refId + ":" + kind.slice(3);
  switch (kind) {
    case "like": case "follow": case "saved": case "song": case "dedic":
      return handle ? "./#n=prof:" + encodeURIComponent(handle) : "./";
    case "ll_call": return "./#n=llama:" + refId;
    case "eco": return handle ? "./#n=eco:" + encodeURIComponent(handle) : "./";
    case "ev_invite": case "ev_stats": return "./#n=evmine:" + refId;
    case "ev_invite_cancel": return "./";
    case "report": return "./#n=report:" + refId;
    case "challenge": return "./#n=challenge";
    case "chain": return "./#n=chain:" + refId;
    case "opin": case "mentor": return "./#n=opin:" + refId;
    case "beat": return "./#n=beat";
    case "venta": return "./#n=venta:" + refId;
    case "duel": case "duelacc": case "duelbars": return "./#n=duel:" + refId;
    default: return "./";
  }
}

class DbError extends Error {}

async function exists(table: string, filters: Record<string, string>): Promise<boolean> {
  const cols = Object.keys(filters);
  let q = admin.from(table).select(cols[0], { count: "exact", head: true });
  for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
  const { count, error } = await q;
  if (error || count === null) throw new DbError(table);
  return count > 0;
}

async function row(table: string, cols: string, filters: Record<string, string>) {
  let q = admin.from(table).select(cols);
  for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
  const { data, error } = await q.maybeSingle();
  if (error) throw new DbError(table);
  return data;
}

function trozos<T>(lista: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < lista.length; i += n) out.push(lista.slice(i, i + n));
  return out;
}

async function enParalelo<T>(
  lista: T[], limite: number, fn: (x: T) => Promise<void>,
): Promise<void> {
  let i = 0;
  await Promise.all(Array.from(
    { length: Math.min(limite, lista.length) },
    async () => {
      while (i < lista.length) await fn(lista[i++]);
    },
  ));
}

type Sub = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string };

async function subsDe(usuarios: string[]): Promise<Map<string, Sub[]>> {
  const mapa = new Map<string, Sub[]>();
  for (const grupo of trozos([...new Set(usuarios)], 100)) {
    const { data, error } = await admin.from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth").in("user_id", grupo);
    if (error) throw new DbError("push_subscriptions");
    for (const sub of (data ?? []) as Sub[]) {
      const lista = mapa.get(sub.user_id) ?? [];
      lista.push(sub);
      mapa.set(sub.user_id, lista);
    }
  }
  return mapa;
}

async function insertSends(
  filas: { sender: string; recipient: string; kind: string; ref_id: string | null }[],
): Promise<boolean[]> {
  const ok = filas.map(() => true);
  for (let i = 0; i < filas.length; i += 100) {
    const grupo = filas.slice(i, i + 100);
    const { error } = await admin.from("push_sends").insert(grupo);
    if (!error) continue;
    for (let j = 0; j < grupo.length; j++) {
      const { error: e2 } = await admin.from("push_sends").insert(grupo[j]);
      ok[i + j] = !e2;
    }
  }
  return ok;
}

async function enviaLote(
  tareas: { sub: Sub; payload: string; opciones: Record<string, unknown> }[],
): Promise<number> {
  let sent = 0;
  const muertas: string[] = [];
  await enParalelo(tareas, 15, async (t) => {
    if (!PUSH_ENDPOINT.test(t.sub.endpoint)) return;
    try {
      await webpush.sendNotification(
        { endpoint: t.sub.endpoint, keys: { p256dh: t.sub.p256dh, auth: t.sub.auth } },
        t.payload,
        t.opciones,
      );
      sent++;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) muertas.push(t.sub.id);
      else console.error("aviso rechazado", new URL(t.sub.endpoint).host, motivo(e));
    }
  });
  for (const grupo of trozos(muertas, 100)) {
    await admin.from("push_subscriptions").delete().in("id", grupo);
  }
  return sent;
}

async function verify(kind: string, sender: string, to: string | null, refId: string | null): Promise<string | null> {
  switch (kind) {
    case "pro_si": {
      if (!to || sender !== "3bc4c63b-08a4-4867-b89d-1e4f5282556e") return null;
      return await exists("notices", { user_id: to, kind: "pro_si", from_user: sender }) ? "" : null;
    }
    case "duel": {
      if (!to || !refId) return null;
      const d = await row("duels", "title", { id: refId, challenger: sender, opponent: to });
      return d ? clean(d.title, 80) : null;
    }
    case "duelacc": {
      if (!to || !refId) return null;
      const d = await row("duels", "title", { id: refId, opponent: sender, challenger: to, status: "active" });
      return d ? clean(d.title, 80) : null;
    }
    case "duelbars": {
      if (!to || !refId) return null;
      const d = await row("duels", "title,challenger,opponent", { id: refId });
      if (!d || !((d.challenger === sender && d.opponent === to) || (d.challenger === to && d.opponent === sender))) return null;
      return await exists("duel_bars", { duel_id: refId, user_id: sender }) ? clean(d.title, 80) : null;
    }
    case "chain": {
      if (!to || !refId) return null;
      const c = await row("chains", "title", { id: refId, user_id: to });
      if (!c) return null;
      return await exists("chain_verses", { chain_id: refId, user_id: sender }) ? clean(c.title, 80) : null;
    }
    case "opin": {
      if (!to || !refId) return null;
      const r = await row("opinion_requests", "section,song_title", { id: refId, user_id: to });
      if (!r) return null;
      return await exists("opinion_notes", { request_id: refId, user_id: sender })
        ? clean(r.section || r.song_title, 80) : null;
    }
    case "mentor": {
      if (!to || !refId) return null;
      const r = await row("opinion_requests", "section,song_title", { id: refId, mentor_id: to, user_id: sender });
      return r ? clean(r.song_title || r.section, 80) : null;
    }
    case "venta": {
      if (!to || !refId) return null;
      const c = await row("beat_compras", "titulo,comprador,productor", { id: refId });
      if (!c || !((c.comprador === sender && c.productor === to) || (c.productor === sender && c.comprador === to))) return null;
      return clean(c.titulo, 80);
    }
    case "ll_call":
      if (!to || !refId) return null;
      return await exists("llamada_gente", { llamada_id: refId, user_id: to, por: sender, estado: "suena" }) ? "" : null;
    case "beat": {
      if (!to || !refId) return null;
      const b = await row("beats", "title", { id: refId, user_id: to });
      if (!b) return null;
      return await exists("beat_uses", { beat_id: refId, user_id: sender }) ? clean(b.title, 80) : null;
    }
    case "saved": {
      if (!to || !refId) return null;
      if (!await exists("collection_items", { song_user: to, song_id: refId, coll_owner: sender })) return null;
      const s = await row("public_songs", "title", { user_id: to, song_id: refId });
      return s ? clean(s.title, 80) : null;
    }
    case "dedic": {
      if (!to || !refId) return null;
      const { data: prof, error: profErr } = await admin.from("profiles").select("handle").eq("user_id", to).maybeSingle();
      if (profErr) throw new DbError("profiles");
      if (!prof?.handle) return null;
      const s = await row("public_songs", "title", { user_id: sender, song_id: refId, dedicated_to: prof.handle });
      return s ? clean(s.title, 80) : null;
    }
    case "like": {
      if (!to || !refId) return null;
      if (!await exists("reactions", { user_id: sender, target_user: to, song_id: refId })) return null;
      const s = await row("public_songs", "title", { user_id: to, song_id: refId });
      return s ? clean(s.title, 80) : null;
    }
    case "follow":
      return !!to && await exists("follows", { follower: sender, followee: to }) ? "" : null;
    case "song": {
      if (!refId) return null;
      const s = await row("public_songs", "title", { user_id: sender, song_id: refId });
      return s ? clean(s.title, 80) : null;
    }
    case "eco": {
      if (!refId) return null;
      const a = await row("eco_avisos", "titulo", { id: refId, user_id: sender });
      return a ? clean(a.titulo, 80) : null;
    }
    case "ev_invite": {
      if (!to || !refId) return null;
      const ok = await exists("evento_gestores", { evento_id: refId, user_id: to }) &&
        sender === "3bc4c63b-08a4-4867-b89d-1e4f5282556e";
      return ok ? "" : null;
    }
    case "ev_invite_cancel": {
      if (!to || !refId) return null;
      if (sender !== "3bc4c63b-08a4-4867-b89d-1e4f5282556e") return null;
      if (await exists("evento_gestores", { evento_id: refId, user_id: to })) return null;
      const e = await row("eventos", "titulo", { id: refId });
      return e ? "" : null;
    }
    case "ev_stats": {
      if (!to || !refId) return null;
      const ok = await exists("evento_stats_acceso", { evento_id: refId, user_id: to }) &&
        sender === "3bc4c63b-08a4-4867-b89d-1e4f5282556e";
      if (!ok) return null;
      const e = await row("eventos", "titulo", { id: refId });
      return e ? clean(e.titulo, 80) : "";
    }
    case "challenge": {
      if (!refId) return null;
      const c = await row("challenges", "title", { id: refId, created_by: sender });
      return c ? clean(c.title, 80) : null;
    }
    case "report": {
      if (to !== "3bc4c63b-08a4-4867-b89d-1e4f5282556e" || !refId) return null;
      if (!await exists("reports", { id: refId, reporter: sender })) return null;
      const n = await row("notices", "ref,from_handle", { user_id: to, kind: "report", ref_id: refId });
      return n ? clean(n.ref || (n.from_handle ? "@" + n.from_handle : ""), 80) : null;
    }
    default:
      return null;
  }
}

const motivo = (e: unknown) => {
  const x = e as { statusCode?: number; body?: string; message?: string };
  const m = String(x.body || x.message || "").match(/"(?:reason|message|error)"\s*:\s*"([^"]{1,60})"/);
  return (x.statusCode ?? 0) + " " + (m ? m[1] : "sin motivo").replace(/https?:\S+/g, "");
};

async function estrena(sender: string): Promise<Response> {
  if (sender !== "3bc4c63b-08a4-4867-b89d-1e4f5282556e") return json({ error: "forbidden" }, 403);
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { data: ns, error } = await admin.from("notices").select("id,user_id,ref")
    .eq("kind", "idioma_si").gte("created_at", since).order("created_at", { ascending: true }).limit(500);
  if (error) return json({ error: "db" }, 500);
  const avisos = (ns ?? []).filter((n) => {
    const cod = String(n.ref ?? "").split(" · ").pop() ?? "";
    return Object.hasOwn(IDI, cod);
  });
  if (!avisos.length) return json({ sent: 0, recipients: 0 });
  const yaEnviados = new Set<string>();
  for (const grupo of trozos(avisos.map((n) => n.id), 100)) {
    const { data, error: e2 } = await admin.from("push_sends")
      .select("ref_id").eq("kind", "idioma_si").in("ref_id", grupo);
    if (e2) return json({ error: "db" }, 500);
    for (const r of data ?? []) yaEnviados.add(String(r.ref_id));
  }
  const pendientes = avisos.filter((n) => !yaEnviados.has(String(n.id)));
  let subs: Map<string, Sub[]>;
  try {
    subs = await subsDe(pendientes.map((n) => n.user_id));
  } catch {
    return json({ error: "db" }, 500);
  }
  const conSubs = pendientes.filter((n) => subs.get(n.user_id)?.length);
  if (!conSubs.length) return json({ sent: 0, recipients: 0 });
  const insertados = await insertSends(conSubs.map((n) => ({
    sender, recipient: n.user_id, kind: "idioma_si", ref_id: n.id,
  })));
  const listos = conSubs.filter((_, i) => insertados[i]);
  if (!listos.length) return json({ sent: 0, recipients: 0 });
  const perfiles = new Map<string, { name: string; handle: string }>();
  for (const grupo of trozos(listos.map((n) => n.user_id), 100)) {
    const { data, error: e4 } = await admin.from("profiles")
      .select("user_id,name,handle").in("user_id", grupo);
    if (e4) return json({ error: "db" }, 500);
    for (const p of data ?? []) perfiles.set(p.user_id, p);
  }
  const tareas: { sub: Sub; payload: string; opciones: Record<string, unknown> }[] = [];
  for (const n of listos) {
    const cod = String(n.ref ?? "").split(" · ").pop() ?? "";
    const tx = IDI[cod];
    const p = perfiles.get(n.user_id);
    const who = clean(p?.name, 40) || (p?.handle ? "@" + clean(p.handle, 30) : "");
    const payload = JSON.stringify({ title: who ? tx[0].replace("{n}", () => who) : tx[1], body: tx[2], url: "./#n=campana", tag: "idioma_si:" + cod });
    for (const sub of subs.get(n.user_id) ?? []) {
      tareas.push({
        sub, payload,
        opciones: { TTL: 259200, topic: ("idioma_si-" + cod).slice(0, 32).padEnd(32, "-") },
      });
    }
  }
  const sent = await enviaLote(tareas);
  return json({ sent, recipients: listos.length });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const sender = user.id;

  const body = await req.json().catch(() => ({}));
  const kind = String(body.kind ?? "");
  const refId = body.ref_id ? String(body.ref_id).slice(0, 120) : null;
  const to = body.to_user_id ? String(body.to_user_id) : null;
  if (kind === "idioma_si") return await estrena(sender);
  const colab = kind === "pc";
  if (!colab && (!TXT[kind] || kind.startsWith("pc_"))) return json({ error: "bad kind" }, 400);
  if ((colab || BROADCAST.has(kind)) !== (to === null)) return json({ error: "bad target" }, 400);
  if (to && to === sender) return json({ error: "self" }, 400);

  type Job = { to: string; kind: string; ref: string | null; title: string };
  let jobs: Job[] = [];
  let title: string | null = "";
  if (colab) {
    const since = new Date(Date.now() - 120_000).toISOString();
    const { data: ns, error: nErr } = await admin.from("notices").select("user_id,kind,ref,ref_id")
      .eq("from_user", sender).like("kind", "pc\\_%").gte("created_at", since)
      .order("created_at", { ascending: false }).limit(60);
    if (nErr) return json({ sent: 0, recipients: 0 });
    const seen = new Set<string>();
    for (const n of ns ?? []) {
      const key = n.user_id + n.kind + n.ref_id;
      if (!TXT[n.kind] || n.user_id === sender || seen.has(key)) continue;
      seen.add(key);
      jobs.push({ to: n.user_id, kind: n.kind, ref: n.ref_id ? String(n.ref_id) : null, title: clean(n.ref, 80) });
    }
  } else {
    try {
      title = await verify(kind, sender, to, refId);
    } catch (e) {
      if (e instanceof DbError) return json({ error: "db" }, 500);
      throw e;
    }
    if (title === null) return json({ error: "unverified" }, 403);
  }

  let recipients: string[] = [];
  if (colab) recipients = [...new Set(jobs.map((j) => j.to))];
  else if (to) recipients = [to];
  else {
    const { data: fol, error: folErr } = await admin.from("follows").select("follower").eq("followee", sender).limit(500);
    if (folErr) return json({ error: "db" }, 500);
    recipients = (fol ?? []).map((f) => f.follower).filter((id) => id !== sender);
  }
  if (!recipients.length) return json({ sent: 0, recipients: 0 });

  const blockedIds = new Set<string>();
  for (let i = 0; i < recipients.length; i += 100) {
    const group = recipients.slice(i, i + 100);
    const { data: blocks, error: blockErr } = await admin.from("user_blocks")
      .select("blocker,blocked")
      .or(`and(blocker.eq.${sender},blocked.in.(${group.join(",")})),and(blocked.eq.${sender},blocker.in.(${group.join(",")}))`);
    if (blockErr) return json({ sent: 0, recipients: 0 });
    for (const b of blocks ?? []) blockedIds.add(b.blocker === sender ? b.blocked : b.blocker);
  }
  recipients = recipients.filter((id) => !blockedIds.has(id));
  if (!recipients.length) return json({ sent: 0, recipients: 0 });
  jobs = colab
    ? jobs.filter((j) => !blockedIds.has(j.to))
    : recipients.map((id) => ({ to: id, kind, ref: refId, title: title ?? "" }));

  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count: recent, error: recentErr } = await admin.from("push_sends")
    .select("id", { count: "exact", head: true }).eq("sender", sender).gte("created_at", hourAgo);
  if (recentErr || recent === null) return json({ error: "db" }, 500);
  if (recent >= (colab ? 200 : 60)) return json({ error: "rate" }, 429);

  const { data: sp, error: spErr } = await admin.from("profiles").select("name,handle").eq("user_id", sender).maybeSingle();
  if (spErr) return json({ error: "db" }, 500);
  const langs: { user_id: string; lang?: unknown; no?: unknown }[] = [];
  for (const grupo of trozos(recipients, 100)) {
    const { data, error: langErr } = await admin.from("user_data")
      .select("user_id,lang:data->lang,no:data->pushNo").in("user_id", grupo);
    if (langErr) return json({ error: "db" }, 500);
    langs.push(...((data ?? []) as typeof langs));
  }
  const langOf = new Map<string, number>();
  const offOf = new Map<string, string[]>();
  for (const row of langs) {
    const l = Number((row as { lang?: unknown }).lang ?? 0);
    const no = (row as { no?: unknown }).no;
    if (Array.isArray(no)) offOf.set(row.user_id, no.map(String));
    langOf.set(row.user_id, Number.isInteger(l) && l >= 0 && l < 7 ? l : 0);
  }

  const fiveMinAgo = new Date(Date.now() - 300_000).toISOString();
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const dupSet = new Set<string>();
  {
    const { data, error: dupErr } = await admin.from("push_sends")
      .select("recipient,kind,ref_id").eq("sender", sender)
      .gte("created_at", fiveMinAgo).limit(1000);
    if (dupErr) return json({ error: "db" }, 500);
    for (const r of data ?? []) {
      dupSet.add(`${r.recipient}|${r.kind}|${r.ref_id ?? ""}`);
    }
  }
  const diaSet = new Set<string>();
  if (DAY_ARTIST.includes(kind)) {
    const { data, error: diaErr } = await admin.from("push_sends")
      .select("recipient").eq("sender", sender).in("kind", DAY_ARTIST)
      .gte("created_at", dayAgo).limit(1000);
    if (diaErr) return json({ error: "db" }, 500);
    for (const r of data ?? []) diaSet.add(r.recipient);
  } else if (DAY_KIND.has(kind)) {
    for (const grupo of trozos(recipients, 100)) {
      const { data, error: diaErr } = await admin.from("push_sends")
        .select("recipient").eq("kind", kind).in("recipient", grupo)
        .gte("created_at", dayAgo).limit(1000);
      if (diaErr) return json({ error: "db" }, 500);
      for (const r of data ?? []) diaSet.add(r.recipient);
    }
  }
  let subs: Map<string, Sub[]>;
  try {
    subs = await subsDe(recipients);
  } catch {
    return json({ error: "db" }, 500);
  }
  const elegidos = jobs.filter((j) => {
    const group = groupOf(j.kind);
    if (group && offOf.get(j.to)?.includes(group)) return false;
    if (dupSet.has(`${j.to}|${j.kind}|${j.ref ?? ""}`)) return false;
    if ((DAY_ARTIST.includes(j.kind) || DAY_KIND.has(j.kind)) &&
      diaSet.has(j.to)) return false;
    return !!subs.get(j.to)?.length;
  });
  const insertados = await insertSends(elegidos.map((j) => ({
    sender, recipient: j.to, kind: j.kind, ref_id: j.ref,
  })));
  const listos = elegidos.filter((_, i) => insertados[i]);
  const tareas: { sub: Sub; payload: string; opciones: Record<string, unknown> }[] = [];
  for (const { to: rcpt, kind, ref: refId, title } of listos) {
    const lang = langOf.get(rcpt) ?? 0;
    const who = clean(sp?.name, 60) || (sp?.handle ? "@" + clean(sp.handle, 59) : SOMEONE[lang]);
    const shownTitle = title || NO_TITLE[lang];
    const text = TXT[kind][lang].replace("{n}", () => who).replace("{r}", () => shownTitle);
    const url = linkFor(kind, refId, sp?.handle ?? null);
    const tag = (kind === "ev_invite_cancel" ? "ev_invite" : kind) + ":" + (refId ?? "");
    const llama = kind === "ll_call" || kind === "pc_call";
    const payload = JSON.stringify({ title: "Lyricist", body: text, url, tag, ...(llama ? { llama: 1 } : {}) });
    for (const sub of subs.get(rcpt) ?? []) {
      tareas.push({
        sub, payload,
        opciones: {
          TTL: llama ? 45 : 86400,
          ...(llama ? { urgency: "high" as const } : {}),
          topic: tag.replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 32).padEnd(32, "-"),
        },
      });
    }
  }
  const sent = await enviaLote(tareas);
  const reached = listos.length;
  return json({ sent, recipients: reached });
});
