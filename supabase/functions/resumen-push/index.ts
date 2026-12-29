// Lyricist · Edge Function resumen-push
// La llama pg_cron una vez al día (19:00, hora de España), nunca la app. La clave va en
// x-resumen y la comprueba la base de datos (Vault), que cuenta lo del día y apunta cada
// resumen para no repetirlo. Aquí solo se escribe el texto en el idioma de cada persona
// y se envía. Desplegar con verify_jwt = false: la puerta es la clave.
// Secretos: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (los mismos de send-push).

import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") ?? "mailto:lyricist@example.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

// 0 es · 1 en · 2 zh · 3 ar · 4 id · 5 fr. Con etiqueta y número no hay plurales que fallen.
const T: Record<string, { t: string[]; p: string[][]; url: string }> = {
  dia: {
    t: ["Tu día en Lyricist", "Your day on Lyricist", "你今天的 Lyricist", "يومك في Lyricist", "Harimu di Lyricist", "Ta journée sur Lyricist"],
    p: [
      ["Reacciones", "Reactions", "反应", "التفاعلات", "Reaksi", "Réactions"],
      ["Guardados", "Saves", "收藏", "مرات الحفظ", "Disimpan", "Enregistrements"],
      ["Seguidores nuevos", "New followers", "新关注者", "متابعون جدد", "Pengikut baru", "Nouveaux abonnés"],
    ],
    url: "./#n=campana",
  },
  altas: {
    t: ["Personas nuevas en Lyricist", "New people on Lyricist", "Lyricist 新用户", "أشخاص جدد في Lyricist", "Orang baru di Lyricist", "Nouvelles personnes sur Lyricist"],
    p: [
      ["Hoy", "Today", "今天", "اليوم", "Hari ini", "Aujourd’hui"],
      ["Artistas", "Artists", "艺人", "فنانون", "Artis", "Artistes"],
      ["Oyentes", "Listeners", "听众", "مستمعون", "Pendengar", "Auditeurs"],
      ["Sin perfil todavía", "No profile yet", "尚无主页", "بلا ملف بعد", "Belum ada profil", "Pas encore de profil"],
    ],
    url: "./",
  },
  semana: {
    t: ["Esta semana en Lyricist", "This week on Lyricist", "本周 Lyricist", "هذا الأسبوع في Lyricist", "Minggu ini di Lyricist", "Cette semaine sur Lyricist"],
    p: [
      ["Canciones nuevas", "New songs", "新歌", "أغانٍ جديدة", "Lagu baru", "Nouvelles chansons"],
      ["Artistas por descubrir", "Artists to discover", "待发现的艺人", "فنانون لتكتشفهم", "Artis untuk ditemukan", "Artistes à découvrir"],
    ],
    url: "./#n=explorar",
  },
};
const PUSH_ENDPOINT = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)(:443)?\/[!-~]+$/;

// Motivo del rechazo, sin la dirección ni nada de la persona: estado y la palabra que devuelve el servicio.
const motivo = (e: unknown) => {
  const x = e as { statusCode?: number; body?: string; message?: string };
  const m = String(x.body || x.message || "").match(/"(?:reason|message|error)"\s*:\s*"([^"]{1,60})"/);
  return (x.statusCode ?? 0) + " " + (m ? m[1] : "sin motivo").replace(/https?:\S+/g, "");
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const clave = req.headers.get("x-resumen") ?? "";
  if (!/^[0-9a-f]{64}$/.test(clave)) return json({ error: "unauthorized" }, 401);
  const { data, error } = await admin.rpc("resumen_push_tomar", { p_clave: clave });
  if (error) {
    if (error.message === "clave") return json({ error: "unauthorized" }, 401);
    console.error("resumen_push_tomar", error.code);
    return json({ error: "db" }, 500);
  }
  let sent = 0, failed = 0;
  for (const r of data ?? []) {
    const k = T[r.tipo];
    if (!k) continue;
    const l = r.lang >= 0 && r.lang < 6 ? r.lang : 0;
    const body = [r.a, r.b, r.c, r.d].map((n: number, i: number) => n > 0 && k.p[i] ? k.p[i][l] + ": " + n : "").filter(Boolean).join(" · ");
    if (!body) continue;
    const { data: subs } = await admin.from("push_subscriptions").select("id, endpoint, p256dh, auth").eq("user_id", r.user_id);
    for (const s of subs ?? []) {
      if (!PUSH_ENDPOINT.test(s.endpoint)) continue;
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ title: k.t[l], body, url: k.url, tag: "resumen-" + r.tipo }),
          { TTL: 43200, topic: "resumen-" + r.tipo },
        );
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) await admin.from("push_subscriptions").delete().eq("id", s.id);
        else {
          failed++;
          console.error("aviso rechazado", new URL(s.endpoint).host, motivo(e));
        }
      }
    }
  }
  return json({ resumenes: (data ?? []).length, sent, failed });
});
