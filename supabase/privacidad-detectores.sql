-- Añade a la política de privacidad, en los seis idiomas, la comparación automática de letras y beats. Aplicar junto con migracion-detectores.sql.
-- Solo cambia un texto si sigue siendo exactamente el que se revisó (huella md5); si no son seis, no guarda nada.
do $$
declare n int;
begin
  create temp table nuevo on commit drop as select t.*, replace(t.body, v.a, v.b) nb from public.legal_texts t join (values
('es','421cc1fa3784bac1cdc4d836fd3573f6','De los beats que publicas guardamos una huella técnica para detectar copias.','De los beats que subes al mercado y de las letras que publicas guardamos una huella técnica, que se compara automáticamente con lo publicado por otras personas para detectar copias. Si algo coincide, lo revisa una persona: el sistema solo avisa, nunca decide. La huella se borra con la obra.'),
('en','e8d7b4a0e1be818e342952c47d24a905','For the beats you publish we keep a technical fingerprint to detect copies.','For the beats you upload to the market and the lyrics you publish we keep a technical fingerprint, which is automatically compared with what other people have published to detect copies. If something matches, a person reviews it: the system only flags it, it never decides. The fingerprint is deleted with the work.'),
('zh','73b6df855a0a2428a0c1b2889a2ae2c4','对于你发布的伴奏，我们会保存一个技术指纹以识别复制品。','对于你上传到市场的伴奏和发布的歌词，我们会保存一个技术指纹，并自动与其他人已发布的内容比对，以识别复制品。如有重合，将由人工审核：系统只作提示，从不作决定。指纹会随作品一并删除。'),
('ar','dd41c3edc1c2a3ad018ae8d054990ec8','ونحفظ للإيقاعات التي تنشرها بصمة تقنية لاكتشاف النسخ.','ونحفظ للإيقاعات التي ترفعها إلى السوق وللكلمات التي تنشرها بصمة تقنية تُقارَن تلقائيًا بما نشره الآخرون لاكتشاف النسخ. وإذا ظهر تطابق راجعه شخص: فالنظام ينبّه فقط ولا يقرر أبدًا. وتُحذف البصمة مع العمل.'),
('id','e5e6c532e536e9b6b70eef85068fb4fc','Untuk beat yang kamu terbitkan, kami menyimpan sidik teknis guna mendeteksi salinan.','Untuk beat yang kamu unggah ke pasar dan lirik yang kamu terbitkan, kami menyimpan sidik teknis yang dibandingkan secara otomatis dengan karya terbitan orang lain guna mendeteksi salinan. Jika ada yang cocok, seseorang akan meninjaunya: sistem hanya memberi tahu, tidak pernah memutuskan. Sidik itu dihapus bersama karyanya.'),
('fr','ae25d87957f9f9819cd2bb857f89ed07','Pour les beats que tu publies, nous gardons une empreinte technique afin de détecter les copies.','Pour les beats que tu envoies au marché et les paroles que tu publies, nous gardons une empreinte technique, comparée automatiquement à ce que d’autres personnes ont publié afin de détecter les copies. Si quelque chose correspond, une personne l’examine : le système signale, il ne décide jamais. L’empreinte est supprimée avec l’œuvre.')
  ) v(l,h,a,b) on t.lang = v.l where t.key = 'privacidad' and md5(t.body) = v.h;
  select count(*) into n from nuevo where nb <> body;
  if n <> 6 then raise exception 'cambiarían % textos, no 6', n; end if;
  insert into public.legal_texts_history(key,lang,title,body,updated_at,updated_by) select key,lang,title,body,updated_at,updated_by from nuevo;
  update public.legal_texts t set body = nuevo.nb, updated_at = now() from nuevo where t.key = nuevo.key and t.lang = nuevo.lang;
end $$;
