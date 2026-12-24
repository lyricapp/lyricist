-- Lyricist · Deshacer arreglos 1 y 3 (avisos push)
-- Solo si hiciera falta tras publicar. Restaura push_subscribe anterior
-- (sin comprobación de dirección). El send-push anterior completo va al
-- final, en comentario, tal como estaba en main 986b0bf: para volver,
-- se redespliega esa versión con verify_jwt=true.
-- El grant select de user_blocks a service_role puede quedarse: es inocuo.

create or replace function public.push_subscribe(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not_authenticated';
  end if;
  if p_endpoint is null or char_length(p_endpoint) not between 10 and 2000
     or p_p256dh is null or char_length(p_p256dh) not between 10 and 500
     or p_auth is null or char_length(p_auth) not between 5 and 200 then
    raise exception 'bad_subscription';
  end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values ((select auth.uid()), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set user_id = excluded.user_id,
        p256dh = excluded.p256dh,
        auth = excluded.auth,
        created_at = now();
end;
$$;

revoke all on function public.push_subscribe(text, text, text) from public, anon;
grant execute on function public.push_subscribe(text, text, text) to authenticated;

/* ===== send-push anterior (main 986b0bf) =====
// Lyricist · Edge Function send-push
// Recibe { to_user_id, kind, ref, ref_id, url } de un usuario autenticado.
// Verifica el evento contra la base de datos (nadie puede inventarse un aviso),
// construye el texto en el servidor en el idioma del destinatario y envía el
// push a sus suscripciones. to_user_id = null difunde a los seguidores del
// emisor (canción nueva, reto nuevo). Limpia suscripciones caducadas (404/410)
// y limita el ritmo con la tabla push_sends.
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
  beat: ["{n} usó tu beat «{r}»", "{n} used your beat “{r}”", "{n} 使用了你的伴奏「{r}」", "{n} استخدم إيقاعك «{r}»", "{n} memakai beat-mu “{r}”", "{n} a utilisé ton beat « {r} »"],
  saved: ["{n} guardó «{r}» en su colección", "{n} saved “{r}” to their collection", "{n} 把「{r}」收藏到了自己的收藏夹", "{n} حفظ «{r}» في مجموعته", "{n} menyimpan “{r}” ke koleksinya", "{n} a enregistré « {r} » dans sa collection"],
  dedic: ["{n} te dedicó «{r}»", "{n} dedicated “{r}” to you", "{n} 把「{r}」献给了你", "{n} أهدى إليك «{r}»", "{n} mendedikasikan “{r}” untukmu", "{n} t'a dédié « {r} »"],
  like: ["{n} reaccionó a un verso de «{r}»", "{n} reacted to a line in “{r}”", "{n} 对「{r}」中的一句歌词作出了反应", "{n} تفاعل مع بيت من «{r}»", "{n} bereaksi pada bait di “{r}”", "{n} a réagi à un couplet de « {r} »"],
  follow: ["{n} empezó a seguirte", "{n} started following you", "{n} 开始关注你了", "{n} بدأ بمتابعتك", "{n} mulai mengikutimu", "{n} a commencé à te suivre"],
  song: ["{n} publicó «{r}»", "{n} published “{r}”", "{n} 发布了「{r}」", "{n} نشر «{r}»", "{n} menerbitkan “{r}”", "{n} a publié « {r} »"],
  challenge: ["{n} lanzó un reto: «{r}»", "{n} launched a challenge: “{r}”", "{n} 发起了挑战:「{r}」", "{n} أطلق تحديًا: «{r}»", "{n} meluncurkan tantangan: “{r}”", "{n} a lancé un défi : « {r} »"],
};
const BROADCAST = new Set(["song", "challenge"]);

async function exists(table: string, filters: Record<string, string>): Promise<boolean> {
  let q = admin.from(table).select("*", { count: "exact", head: true });
  for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
  const { count, error } = await q;
  return !error && (count ?? 0) > 0;
}

// El evento tiene que existir de verdad y el emisor tiene que ser su autor.
async function verify(kind: string, sender: string, to: string | null, refId: string | null): Promise<boolean> {
  switch (kind) {
    case "duel":
      return !!to && !!refId && await exists("duels", { id: refId, challenger: sender, opponent: to });
    case "duelacc":
      return !!to && !!refId && await exists("duels", { id: refId, opponent: sender, challenger: to, status: "active" });
    case "duelbars": {
      if (!to || !refId) return false;
      const pair = (await exists("duels", { id: refId, challenger: sender, opponent: to })) ||
        (await exists("duels", { id: refId, opponent: sender, challenger: to }));
      return pair && await exists("duel_bars", { duel_id: refId, user_id: sender });
    }
    case "chain":
      return !!to && !!refId && await exists("chains", { id: refId, user_id: to }) &&
        await exists("chain_verses", { chain_id: refId, user_id: sender });
    case "opin":
      return !!to && !!refId && await exists("opinion_requests", { id: refId, user_id: to }) &&
        await exists("opinion_notes", { request_id: refId, user_id: sender });
    case "mentor":
      return !!to && !!refId && await exists("opinion_requests", { id: refId, mentor_id: to, user_id: sender });
    case "beat":
      return !!to && !!refId && await exists("beats", { id: refId, user_id: to }) &&
        await exists("beat_uses", { beat_id: refId, user_id: sender });
    case "saved":
      return !!to && !!refId && await exists("collection_items", { song_user: to, song_id: refId, coll_owner: sender });
    case "dedic": {
      if (!to || !refId) return false;
      const { data: prof } = await admin.from("profiles").select("handle").eq("user_id", to).maybeSingle();
      if (!prof?.handle) return false;
      return await exists("public_songs", { user_id: sender, song_id: refId, dedicated_to: prof.handle });
    }
    case "like":
      return !!to && !!refId && await exists("reactions", { user_id: sender, target_user: to, song_id: refId });
    case "follow":
      return !!to && await exists("follows", { follower: sender, followee: to });
    case "song":
      return !!refId && await exists("public_songs", { user_id: sender, song_id: refId });
    case "challenge":
      return !!refId && await exists("challenges", { id: refId, created_by: sender });
    default:
      return false;
  }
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
  const ref = body.ref ? String(body.ref).slice(0, 120) : "";
  const refId = body.ref_id ? String(body.ref_id).slice(0, 120) : null;
  const to = body.to_user_id ? String(body.to_user_id) : null;
  const url = typeof body.url === "string" && /^\.\/#n=[a-z]+(:[A-Za-z0-9._%-]+){0,2}$/.test(body.url) ? body.url : "./";
  if (!TXT[kind]) return json({ error: "bad kind" }, 400);
  if (BROADCAST.has(kind) !== (to === null)) return json({ error: "bad target" }, 400);
  if (to && to === sender) return json({ error: "self" }, 400);

  if (!(await verify(kind, sender, to, refId))) return json({ error: "unverified" }, 403);

  // Destinatarios
  let recipients: string[] = [];
  if (to) recipients = [to];
  else {
    const { data: fol } = await admin.from("follows").select("follower").eq("followee", sender).limit(500);
    recipients = (fol ?? []).map((f) => f.follower).filter((id) => id !== sender);
  }
  if (!recipients.length) return json({ sent: 0, recipients: 0 });

  // Ritmo: máximo 60 destinatarios por hora y emisor
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count: recent } = await admin.from("push_sends")
    .select("*", { count: "exact", head: true }).eq("sender", sender).gte("created_at", hourAgo);
  if ((recent ?? 0) >= 60) return json({ error: "rate" }, 429);

  // Nombre del emisor e idiomas de los destinatarios
  const { data: sp } = await admin.from("profiles").select("name,handle").eq("user_id", sender).maybeSingle();
  const { data: langs } = await admin.from("user_data").select("user_id,data").in("user_id", recipients);
  const langOf = new Map<string, number>();
  for (const row of langs ?? []) {
    const l = Number((row.data as { lang?: unknown })?.lang ?? 0);
    langOf.set(row.user_id, Number.isInteger(l) && l >= 0 && l < 6 ? l : 0);
  }

  const fiveMinAgo = new Date(Date.now() - 300_000).toISOString();
  let sent = 0, reached = 0;
  for (const rcpt of recipients) {
    // Dedupe: mismo evento al mismo destinatario en 5 minutos se envía una vez
    let dq = admin.from("push_sends").select("*", { count: "exact", head: true })
      .eq("sender", sender).eq("recipient", rcpt).eq("kind", kind).gte("created_at", fiveMinAgo);
    dq = refId ? dq.eq("ref_id", refId) : dq.is("ref_id", null);
    const { count: dup } = await dq;
    if ((dup ?? 0) > 0) continue;

    const { data: subs } = await admin.from("push_subscriptions")
      .select("id, endpoint, p256dh, auth").eq("user_id", rcpt);
    if (!subs?.length) continue;

    await admin.from("push_sends").insert({ sender, recipient: rcpt, kind, ref_id: refId });

    const lang = langOf.get(rcpt) ?? 0;
    const who = sp?.name?.trim() || (sp?.handle ? "@" + sp.handle : SOMEONE[lang]);
    const text = TXT[kind][lang].replace("{n}", who).replace("{r}", ref);
    const payload = JSON.stringify({ title: "Lyricist", body: text, url, tag: kind + ":" + (refId ?? "") });
    reached++;
    for (const s of subs) {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
          { TTL: 86400 },
        );
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await admin.from("push_subscriptions").delete().eq("id", s.id);
        }
      }
    }
  }
  return json({ sent, recipients: reached });
});
===== fin send-push anterior ===== */
