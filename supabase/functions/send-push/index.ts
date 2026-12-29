// Lyricist · Edge Function send-push
// Recibe { to_user_id, kind, ref_id } de un usuario autenticado. Los campos
// antiguos ref y url se ignoran: título y enlace se construyen en el servidor.
// Verifica el evento contra la base de datos (nadie puede inventarse un aviso),
// construye el texto en el servidor en el idioma del destinatario y envía el
// push a sus suscripciones. to_user_id = null difunde a los seguidores del
// emisor (canción nueva, reto nuevo). Limpia suscripciones caducadas (404/410)
// y limita el ritmo con la tabla push_sends.
// kind = "pc" (colaboraciones): no lleva destinatario ni referencia. Los avisos los
// acaba de crear la base de datos dentro de la misma acción; aquí se leen los del
// emisor de los últimos dos minutos y se mandan al móvil de cada destinatario.
// Cada persona elige qué recibe (user_data.data.pushNo, desde Ajustes).
// Secretos necesarios: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT.
// SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase.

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

// Textos por evento e idioma (0 es · 1 en · 2 zh · 3 ar · 4 id · 5 fr).
// {n} = quien actúa, {r} = título o referencia del evento.
const SOMEONE = ["Alguien", "Someone", "有人", "شخص ما", "Seseorang", "Quelqu'un"];
const TXT: Record<string, string[]> = {
  duel: ["{n} te reta a un duelo: «{r}»", "{n} challenged you to a duel: “{r}”", "{n} 向你发起对决:「{r}」", "{n} يتحداك في مبارزة: «{r}»", "{n} menantangmu duel: “{r}”", "{n} te défie en duel : « {r} »"],
  duelacc: ["{n} aceptó tu duelo «{r}». ¡A escribir!", "{n} accepted your duel “{r}”. Time to write!", "{n} 接受了你的对决「{r}」,开始写吧!", "{n} قبل مبارزتك «{r}». حان وقت الكتابة!", "{n} menerima duelmu “{r}”. Saatnya menulis!", "{n} a accepté ton duel « {r} ». À tes couplets !"],
  duelbars: ["{n} escribió sus barras en «{r}»", "{n} dropped their bars in “{r}”", "{n} 在「{r}」中写下了歌词", "{n} كتب أبياته في «{r}»", "{n} menulis baitnya di “{r}”", "{n} a écrit ses couplets dans « {r} »"],
  chain: ["{n} añadió versos a tu cadena «{r}»", "{n} added verses to your chain “{r}”", "{n} 为你的接龙「{r}」加上了歌词", "{n} أضاف أبياتًا إلى سلسلتك «{r}»", "{n} menambahkan bait ke rantaimu “{r}”", "{n} a ajouté des couplets à ta chaîne « {r} »"],
  opin: ["{n} opinó sobre «{r}»", "{n} shared feedback on “{r}”", "{n} 对「{r}」发表了意见", "{n} أبدى رأيه في «{r}»", "{n} memberi masukan tentang “{r}”", "{n} a donné son avis sur « {r} »"],
  mentor: ["{n} te pide opinión sobre «{r}»", "{n} asks for your feedback on “{r}”", "{n} 请你对「{r}」发表意见", "{n} يطلب رأيك في «{r}»", "{n} meminta masukanmu tentang “{r}”", "{n} te demande ton avis sur « {r} »"],
  venta: ["{n}: hay novedades en la compra de «{r}»", "{n}: there’s news on the purchase of “{r}”", "{n}:「{r}」的购买有新进展", "{n}: هناك جديد في شراء «{r}»", "{n}: ada kabar baru soal pembelian “{r}”", "{n} : du nouveau sur l’achat de « {r} »"],
  beat: ["{n} usó tu beat «{r}»", "{n} used your beat “{r}”", "{n} 使用了你的伴奏「{r}」", "{n} استخدم إيقاعك «{r}»", "{n} memakai beat-mu “{r}”", "{n} a utilisé ton beat « {r} »"],
  saved: ["{n} guardó «{r}» en su colección", "{n} saved “{r}” to their collection", "{n} 把「{r}」收藏到了自己的收藏夹", "{n} حفظ «{r}» في مجموعته", "{n} menyimpan “{r}” ke koleksinya", "{n} a enregistré « {r} » dans sa collection"],
  dedic: ["{n} te dedicó «{r}»", "{n} dedicated “{r}” to you", "{n} 把「{r}」献给了你", "{n} أهدى إليك «{r}»", "{n} mendedikasikan “{r}” untukmu", "{n} t'a dédié « {r} »"],
  like: ["{n} reaccionó a un verso de «{r}»", "{n} reacted to a line in “{r}”", "{n} 对「{r}」中的一句歌词作出了反应", "{n} تفاعل مع بيت من «{r}»", "{n} bereaksi pada bait di “{r}”", "{n} a réagi à un couplet de « {r} »"],
  follow: ["{n} empezó a seguirte", "{n} started following you", "{n} 开始关注你了", "{n} بدأ بمتابعتك", "{n} mulai mengikutimu", "{n} a commencé à te suivre"],
  song: ["{n} publicó «{r}»", "{n} published “{r}”", "{n} 发布了「{r}」", "{n} نشر «{r}»", "{n} menerbitkan “{r}”", "{n} a publié « {r} »"],
  ev_invite: ["Lyricist: {n} te invita, en nombre de Lyricist, a organizar un evento. Toca el aviso para abrir tu panel de edición en Ajustes.", "Lyricist: {n} invites you, on behalf of Lyricist, to organise an event. Tap the notice to open your editing panel in Settings.", "Lyricist：{n} 代表 Lyricist 邀请你主办一个活动。点按通知即可在设置中打开你的编辑面板。", "Lyricist: {n} يدعوك، باسم Lyricist، لتنظيم فعالية. اضغط على الإشعار لفتح لوحة التحرير في الإعدادات.", "Lyricist: {n} mengundangmu, atas nama Lyricist, menyelenggarakan acara. Ketuk pemberitahuan untuk membuka panel editmu di Pengaturan.", "Lyricist : {n} t’invite, au nom de Lyricist, à organiser un événement. Touche l’avis pour ouvrir ton panneau d’édition dans Réglages."],
  ev_invite_cancel: ["Lyricist: la invitación a organizar un evento ha sido cancelada.", "Lyricist: the invitation to organise an event has been cancelled.", "Lyricist：主办活动的邀请已被取消。", "Lyricist: تم إلغاء دعوة تنظيم فعالية.", "Lyricist: undangan menyelenggarakan acara telah dibatalkan.", "Lyricist : l’invitation à organiser un événement a été annulée."],
  ev_stats: ["{n} te ha dado acceso a las estadísticas de un evento: «{r}»", "{n} gave you access to an event’s statistics: “{r}”", "{n} 已让你查看一个活动的统计:「{r}」", "{n} منحك الوصول إلى إحصائيات فعالية: «{r}»", "{n} memberimu akses ke statistik acara: “{r}”", "{n} t’a donné accès aux statistiques d’un événement : « {r} »"],
  eco: ["{n} tiene algo nuevo: «{r}»", "{n} has something new: “{r}”", "{n} 有新作品：「{r}」", "{n} لديه جديد: «{r}»", "{n} punya karya baru: “{r}”", "{n} a du nouveau : « {r} »"],
  challenge: ["{n} lanzó un reto: «{r}»", "{n} launched a challenge: “{r}”", "{n} 发起了挑战:「{r}」", "{n} أطلق تحديًا: «{r}»", "{n} meluncurkan tantangan: “{r}”", "{n} a lancé un défi : « {r} »"],
  pc_split: ["{n} te propone tu parte del reparto · «{r}»", "{n} proposes your share of the split · “{r}”", "{n} 向你提议了分成比例 ·「{r}」", "{n} يقترح حصتك من التوزيع · «{r}»", "{n} mengusulkan bagianmu · “{r}”", "{n} te propose ta part de la répartition · « {r} »"],
  pc_split_ok: ["{n} ha aceptado: el reparto está completo · «{r}»", "{n} accepted: the split is complete · “{r}”", "{n} 已接受：分成已完成 ·「{r}」", "{n} وافق: اكتمل التوزيع · «{r}»", "{n} menerima: pembagian lengkap · “{r}”", "{n} a accepté : la répartition est complète · « {r} »"],
  pc_split_no: ["{n} no acepta su parte del reparto · «{r}»", "{n} declined their share of the split · “{r}”", "{n} 不接受其分成比例 ·「{r}」", "{n} لا يقبل حصته من التوزيع · «{r}»", "{n} menolak bagiannya · “{r}”", "{n} refuse sa part de la répartition · « {r} »"],
  pc_left: ["{n} ha salido de vuestra canción · «{r}»", "{n} left your song · “{r}”", "{n} 退出了你们的歌曲 ·「{r}」", "{n} غادر أغنيتكم · «{r}»", "{n} keluar dari lagu kalian · “{r}”", "{n} a quitté votre chanson · « {r} »"],
  pc_removed: ["{n} te ha quitado de una canción compartida · «{r}»", "{n} removed you from a shared song · “{r}”", "{n} 将你移出了一首共享歌曲 ·「{r}」", "{n} أزالك من أغنية مشتركة · «{r}»", "{n} mengeluarkanmu dari lagu bersama · “{r}”", "{n} t'a retiré d'une chanson partagée · « {r} »"],
  pc_perm: ["{n} ha cambiado lo que puedes hacer en vuestra canción · «{r}»", "{n} changed what you can do in your song · “{r}”", "{n} 更改了你在歌曲中的权限 ·「{r}」", "{n} غيّر ما يمكنك فعله في أغنيتكم · «{r}»", "{n} mengubah yang bisa kamu lakukan di lagu kalian · “{r}”", "{n} a modifié ce que tu peux faire dans votre chanson · « {r} »"],
  pc_invite: ["{n} te invita a colaborar en privado · «{r}»", "{n} invites you to a private collaboration · “{r}”", "{n} 邀请你私密合作 ·「{r}」", "{n} يدعوك لتعاون خاص · «{r}»", "{n} mengundangmu kolaborasi pribadi · “{r}”", "{n} t'invite à une collaboration privée · « {r} »"],
  pc_call: ["{n} te está llamando en vuestra canción · «{r}»", "{n} is calling you in your song · “{r}”", "{n} 正在你们的歌曲中呼叫你 ·「{r}」", "{n} يتصل بك في أغنيتكم · «{r}»", "{n} meneleponmu di lagu kalian · “{r}”", "{n} t’appelle dans votre chanson · « {r} »"],
  ll_call: ["{n} te está llamando", "{n} is calling you", "{n} 正在呼叫你", "{n} يتصل بك", "{n} meneleponmu", "{n} t’appelle"],
  pc_comment: ["{n} ha comentado en vuestra canción · «{r}»", "{n} commented on your song · “{r}”", "{n} 评论了你们的歌曲 ·「{r}」", "{n} علّق على أغنيتكم · «{r}»", "{n} mengomentari lagu kalian · “{r}”", "{n} a commenté votre chanson · « {r} »"],
  pc_accept: ["{n} aceptó colaborar contigo · «{r}»", "{n} accepted your collaboration · “{r}”", "{n} 接受了与你的合作 ·「{r}」", "{n} قبل التعاون معك · «{r}»", "{n} menerima kolaborasimu · “{r}”", "{n} a accepté ta collaboration · « {r} »"],
  pc_decline: ["{n} rechazó la colaboración · «{r}»", "{n} declined the collaboration · “{r}”", "{n} 拒绝了合作 ·「{r}」", "{n} رفض التعاون · «{r}»", "{n} menolak kolaborasi · “{r}”", "{n} a refusé la collaboration · « {r} »"],
  pc_publish: ["{n} propone publicar vuestra canción · «{r}»", "{n} proposes publishing your song · “{r}”", "{n} 提议发布你们的歌曲 ·「{r}」", "{n} يقترح نشر أغنيتكم · «{r}»", "{n} mengusulkan menerbitkan lagu kalian · “{r}”", "{n} propose de publier votre chanson · « {r} »"],
  pc_published: ["Vuestra canción ya está publicada · «{r}»", "Your song is now published · “{r}”", "你们的歌曲已发布 ·「{r}」", "أغنيتكم منشورة الآن · «{r}»", "Lagu kalian sudah terbit · “{r}”", "Votre chanson est publiée · « {r} »"],
  pc_preject: ["{n} prefiere no publicar por ahora · «{r}»", "{n} prefers not to publish for now · “{r}”", "{n} 暂时不想发布 ·「{r}」", "{n} يفضّل عدم النشر الآن · «{r}»", "{n} memilih belum menerbitkan · “{r}”", "{n} préfère ne pas publier pour l'instant · « {r} »"],
  pc_unpub: ["{n} retiró la canción de público · «{r}»", "{n} removed the song from public · “{r}”", "{n} 已取消歌曲公开 ·「{r}」", "{n} أزال الأغنية من العلن · «{r}»", "{n} menghapus lagu dari publik · “{r}”", "{n} a retiré la chanson du public · « {r} »"],
  pc_ended: ["{n} terminó la colaboración · «{r}»", "{n} ended the collaboration · “{r}”", "{n} 结束了合作 ·「{r}」", "{n} أنهى التعاون · «{r}»", "{n} mengakhiri kolaborasi · “{r}”", "{n} a terminé la collaboration · « {r} »"],
  pc_idea: ["{n} propone otra versión de un verso tuyo · «{r}»", "{n} suggests another version of your line · “{r}”", "{n} 对你的一行提出了另一版本 ·「{r}」", "{n} يقترح نسخة أخرى من سطر لك · «{r}»", "{n} mengusulkan versi lain untuk barismu · “{r}”", "{n} propose une autre version de ton vers · « {r} »"],
  pc_idea_ok: ["{n} ha aceptado tu versión del verso · «{r}»", "{n} accepted your version of the line · “{r}”", "{n} 接受了你的版本 ·「{r}」", "{n} قبل نسختك من السطر · «{r}»", "{n} menerima versi barismu · “{r}”", "{n} a accepté ta version du vers · « {r} »"],
  pc_idea_no: ["{n} prefiere dejar el verso como está · «{r}»", "{n} prefers to keep the line as is · “{r}”", "{n} 希望保持原句 ·「{r}」", "{n} يفضّل إبقاء السطر كما هو · «{r}»", "{n} memilih membiarkan baris itu · “{r}”", "{n} préfère laisser le vers tel quel · « {r} »"],
  pc_voto: ["{n} pide tu voto para un verso · «{r}»", "{n} asks for your vote on a line · “{r}”", "{n} 请你为一行投票 ·「{r}」", "{n} يطلب صوتك على سطر · «{r}»", "{n} meminta suaramu untuk sebuah baris · “{r}”", "{n} demande ton vote sur un vers · « {r} »"],
  pc_voto_si: ["{n} ha dado el último voto: el verso cambia · «{r}»", "{n} cast the last vote: the line changes · “{r}”", "{n} 投出最后一票：这一行已更改 ·「{r}」", "{n} أدلى بالصوت الأخير: تغيّر السطر · «{r}»", "{n} memberi suara terakhir: baris berubah · “{r}”", "{n} a donné le dernier vote : le vers change · « {r} »"],
  pc_voto_no: ["{n} ha dado el último voto: el verso se queda como está · «{r}»", "{n} cast the last vote: the line stays as is · “{r}”", "{n} 投出最后一票：保持原句 ·「{r}」", "{n} أدلى بالصوت الأخير: يبقى السطر كما هو · «{r}»", "{n} memberi suara terakhir: baris tetap · “{r}”", "{n} a donné le dernier vote : le vers reste tel quel · « {r} »"],
  pc_task: ["{n} te ha hecho un encargo en vuestra canción · «{r}»", "{n} gave you a task in your song · “{r}”", "{n} 在你们的歌曲中给你分配了任务 ·「{r}」", "{n} أسند إليك مهمة في أغنيتكم · «{r}»", "{n} memberimu tugas di lagu kalian · “{r}”", "{n} t’a confié quelque chose dans votre chanson · « {r} »"],
  pc_task_ok: ["{n} ha terminado lo que le encargaste · «{r}»", "{n} finished what you asked for · “{r}”", "{n} 完成了你分配的任务 ·「{r}」", "{n} أنهى ما أسندته إليه · «{r}»", "{n} menyelesaikan tugas darimu · “{r}”", "{n} a terminé ce que tu lui avais confié · « {r} »"],
  report: ["Nueva denuncia en Lyricist: «{r}»", "New report on Lyricist: “{r}”", "Lyricist 收到新举报:「{r}」", "بلاغ جديد في Lyricist: «{r}»", "Laporan baru di Lyricist: “{r}”", "Nouveau signalement sur Lyricist : « {r} »"],
};
const BROADCAST = new Set(["song", "challenge", "eco"]);
// Lo que cada persona puede apagar. Lo que no está aquí (eventos, denuncias) llega siempre.
const GROUP: Record<string, string> = {
  duel: "duelos", duelacc: "duelos", duelbars: "duelos", chain: "duelos", opin: "duelos", mentor: "duelos",
  dedic: "duelos", beat: "duelos", venta: "duelos", song: "sigo", eco: "sigo", challenge: "sigo",
  like: "reac", saved: "reac", follow: "reac",
};
const groupOf = (kind: string) => kind.startsWith("pc_") ? "colab" : GROUP[kind];
// Como mucho uno al día: de cada artista seguido, y de cada clase de reacción
const DAY_ARTIST = ["song", "eco", "challenge"];
const DAY_KIND = new Set(["like", "saved", "follow"]);
const PUSH_ENDPOINT = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)(:443)?\/[!-~]+$/;
const NO_TITLE = ["Sin título", "Untitled", "无标题", "بدون عنوان", "Tanpa judul", "Sans titre"];

// Texto seguro para una notificación: sin controles ni marcas que inviertan
// la dirección de lectura, espacios colapsados y longitud acotada.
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

async function exists(table: string, filters: Record<string, string>): Promise<boolean> {
  let q = admin.from(table).select("*", { count: "exact", head: true });
  for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
  const { count, error } = await q;
  return !error && (count ?? 0) > 0;
}

async function row(table: string, cols: string, filters: Record<string, string>) {
  let q = admin.from(table).select(cols);
  for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
  const { data, error } = await q.maybeSingle();
  return error ? null : data;
}

// El evento tiene que existir de verdad y el emisor tiene que ser su autor.
// Devuelve el título leído de la base de datos ("" si el evento no lleva
// título) o null si no se verifica. Nunca se usa texto que mande el cliente.
async function verify(kind: string, sender: string, to: string | null, refId: string | null): Promise<string | null> {
  switch (kind) {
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
      // En la petición a mentor, song_title guarda el texto entero y section
      // el mismo recortado a 40: se lee song_title para no acortar el aviso.
      return r ? clean(r.song_title || r.section, 80) : null;
    }
    case "venta": {
      if (!to || !refId) return null;
      const c = await row("beat_compras", "titulo,comprador,productor", { id: refId });
      if (!c || !((c.comprador === sender && c.productor === to) || (c.productor === sender && c.comprador === to))) return null;
      return clean(c.titulo, 80);
    }
    case "ll_call":
      // Solo si la base de datos ha dejado llamar: hay una llamada que suena ahora, de esta persona a esa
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
      const { data: prof } = await admin.from("profiles").select("handle").eq("user_id", to).maybeSingle();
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
      // Solo Ricardo, tras retirar al invitado: reemplaza el push de
      // invitación (misma etiqueta) aunque no lo haya visto.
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
      // Solo a la cuenta fundadora y solo si la base de datos creó el aviso.
      if (to !== "3bc4c63b-08a4-4867-b89d-1e4f5282556e" || !refId) return null;
      if (!await exists("reports", { id: refId, reporter: sender })) return null;
      const n = await row("notices", "ref,from_handle", { user_id: to, kind: "report", ref_id: refId });
      return n ? clean(n.ref || (n.from_handle ? "@" + n.from_handle : ""), 80) : null;
    }
    default:
      return null;
  }
}

// Motivo del rechazo, sin la dirección ni nada de la persona: estado y la palabra que devuelve el servicio.
const motivo = (e: unknown) => {
  const x = e as { statusCode?: number; body?: string; message?: string };
  const m = String(x.body || x.message || "").match(/"(?:reason|message|error)"\s*:\s*"([^"]{1,60})"/);
  return (x.statusCode ?? 0) + " " + (m ? m[1] : "sin motivo").replace(/https?:\S+/g, "");
};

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
  // body.ref y body.url de clientes antiguos se ignoran sin dar error.
  const refId = body.ref_id ? String(body.ref_id).slice(0, 120) : null;
  const to = body.to_user_id ? String(body.to_user_id) : null;
  const colab = kind === "pc";
  if (!colab && (!TXT[kind] || kind.startsWith("pc_"))) return json({ error: "bad kind" }, 400);
  if ((colab || BROADCAST.has(kind)) !== (to === null)) return json({ error: "bad target" }, 400);
  if (to && to === sender) return json({ error: "self" }, 400);

  // Cada envío: a quién, de qué clase, sobre qué y con qué título (siempre leído de la base de datos)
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
    title = await verify(kind, sender, to, refId);
    if (title === null) return json({ error: "unverified" }, 403);
  }

  // Destinatarios
  let recipients: string[] = [];
  if (colab) recipients = [...new Set(jobs.map((j) => j.to))];
  else if (to) recipients = [to];
  else {
    const { data: fol } = await admin.from("follows").select("follower").eq("followee", sender).limit(500);
    recipients = (fol ?? []).map((f) => f.follower).filter((id) => id !== sender);
  }
  if (!recipients.length) return json({ sent: 0, recipients: 0 });

  // Bloqueo en cualquier dirección: no se envía, tampoco en difusión.
  // Se consulta en grupos de 100 destinatarios: con 500, las dos listas
  // in.(...) harían una dirección de unos 37 KB que puede ser rechazada.
  // Si cualquier grupo falla, no se envía nada (puerta cerrada).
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

  // Ritmo: máximo 60 destinatarios por hora y emisor (200 entre quienes ya colaboran)
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count: recent } = await admin.from("push_sends")
    .select("*", { count: "exact", head: true }).eq("sender", sender).gte("created_at", hourAgo);
  if ((recent ?? 0) >= (colab ? 200 : 60)) return json({ error: "rate" }, 429);

  // Nombre del emisor e idiomas de los destinatarios
  const { data: sp } = await admin.from("profiles").select("name,handle").eq("user_id", sender).maybeSingle();
  const { data: langs } = await admin.from("user_data").select("user_id,lang:data->lang,no:data->pushNo").in("user_id", recipients);
  const langOf = new Map<string, number>();
  const offOf = new Map<string, string[]>();
  for (const row of langs ?? []) {
    const l = Number((row as { lang?: unknown }).lang ?? 0);
    const no = (row as { no?: unknown }).no;
    if (Array.isArray(no)) offOf.set(row.user_id, no.map(String));
    langOf.set(row.user_id, Number.isInteger(l) && l >= 0 && l < 6 ? l : 0);
  }

  const fiveMinAgo = new Date(Date.now() - 300_000).toISOString();
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  let sent = 0, reached = 0;
  for (const { to: rcpt, kind, ref: refId, title } of jobs) {
    const group = groupOf(kind);
    if (group && offOf.get(rcpt)?.includes(group)) continue;
    // Dedupe: mismo evento al mismo destinatario en 5 minutos se envía una vez
    let dq = admin.from("push_sends").select("*", { count: "exact", head: true })
      .eq("sender", sender).eq("recipient", rcpt).eq("kind", kind).gte("created_at", fiveMinAgo);
    dq = refId ? dq.eq("ref_id", refId) : dq.is("ref_id", null);
    const { count: dup } = await dq;
    if ((dup ?? 0) > 0) continue;
    if (DAY_ARTIST.includes(kind) || DAY_KIND.has(kind)) {
      let yq = admin.from("push_sends").select("*", { count: "exact", head: true })
        .eq("recipient", rcpt).gte("created_at", dayAgo);
      yq = DAY_KIND.has(kind) ? yq.eq("kind", kind) : yq.eq("sender", sender).in("kind", DAY_ARTIST);
      const { count: today } = await yq;
      if ((today ?? 0) > 0) continue;
    }

    const { data: subs } = await admin.from("push_subscriptions")
      .select("id, endpoint, p256dh, auth").eq("user_id", rcpt);
    if (!subs?.length) continue;

    await admin.from("push_sends").insert({ sender, recipient: rcpt, kind, ref_id: refId });

    const lang = langOf.get(rcpt) ?? 0;
    const who = clean(sp?.name, 60) || (sp?.handle ? "@" + clean(sp.handle, 59) : SOMEONE[lang]);
    const shownTitle = title || NO_TITLE[lang];
    const text = TXT[kind][lang].replace("{n}", () => who).replace("{r}", () => shownTitle);
    const url = linkFor(kind, refId, sp?.handle ?? null);
    const tag = (kind === "ev_invite_cancel" ? "ev_invite" : kind) + ":" + (refId ?? "");
    const llama = kind === "ll_call" || kind === "pc_call"; // una llamada no sirve de nada un minuto tarde
    const payload = JSON.stringify({ title: "Lyricist", body: text, url, tag, ...(llama ? { llama: 1 } : {}) });
    reached++;
    for (const s of subs) {
      if (!PUSH_ENDPOINT.test(s.endpoint)) continue;
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
          { TTL: llama ? 45 : 86400, ...(llama ? { urgency: "high" as const } : {}), topic: tag.replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 32) },
        );
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await admin.from("push_subscriptions").delete().eq("id", s.id);
        } else console.error("aviso rechazado", new URL(s.endpoint).host, motivo(e));
      }
    }
  }
  return json({ sent, recipients: reached });
});
