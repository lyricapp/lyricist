-- Política de privacidad, en los seis idiomas: recuento de pasos de «Tu primera canción».
-- Solo cambia un texto si sigue siendo exactamente el que se revisó (huella md5); si no son seis, no guarda nada.
do $$
declare n int;
begin
  update public.legal_texts t set body=replace(replace(t.body,v.a,v.a||v.b),v.d0,v.d1),updated_at=now()
  from (values
('es','814fe30dfc8ea3fa3fffb91d1292811a','sin que Lyricist deje de funcionar.',' Además contamos cuántos móviles llegan a cada paso de la guía «Tu primera canción» y qué beat eligen. Son solo totales por día: no guardan quién eres, tu letra ni tu voz. Se borran a los seis meses y también respetan «No rastrear».','28 de diciembre de 2026','29 de diciembre de 2026'),
('en','cffe575527a6a20fdcb0a0042d68e172','without Lyricist ceasing to work.',' We also count how many phones reach each step of the “Your first song” guide and which beat they pick. These are daily totals only: they don’t record who you are, your lyrics or your voice. They are deleted after six months and also respect “Do Not Track”.','28 December 2026','29 December 2026'),
('zh','fe5ab0a75af7f78b94141c063aa685ac','Lyricist 仍可正常使用。','我们还会统计有多少部手机到达“你的第一首歌”引导的每一步，以及选择了哪个伴奏。这些只是每日总数：不记录你是谁，也不记录你的歌词或声音。数据在六个月后删除，并同样尊重“请勿跟踪”信号。','2026 年 12 月 28 日','2026 年 12 月 29 日'),
('ar','0909f2e15eb8e38ada2dd3fe4226a4cc','دون أن يتوقف Lyricist عن العمل.',' ونحصي أيضًا عدد الهواتف التي تصل إلى كل خطوة من دليل «أغنيتك الأولى» والإيقاع الذي تختاره. هي مجاميع يومية فقط: لا تسجل من أنت ولا كلماتك ولا صوتك. وتُحذف بعد ستة أشهر وتحترم أيضًا إشارة «عدم التتبع».','28 ديسمبر 2026','29 ديسمبر 2026'),
('id','4ce3da47d81ddcd557cd952c66aaaad0','tanpa membuat Lyricist berhenti berfungsi.',' Kami juga menghitung berapa ponsel yang sampai ke tiap langkah panduan “Lagu pertamamu” dan beat mana yang dipilih. Ini hanya total harian: tidak mencatat siapa kamu, lirikmu, atau suaramu. Data dihapus setelah enam bulan dan juga menghormati “Jangan Lacak”.','28 Desember 2026','29 Desember 2026'),
('fr','e207de24b5b25dac3de1aae256ccd919','sans que Lyricist cesse de fonctionner.',' Nous comptons aussi combien de téléphones atteignent chaque étape du guide « Ta première chanson » et quel beat est choisi. Ce sont seulement des totaux par jour : ils n’enregistrent ni qui tu es, ni tes paroles, ni ta voix. Ils sont supprimés après six mois et respectent aussi « Ne pas me suivre ».','28 décembre 2026','29 décembre 2026')) v(lang,h,a,b,d0,d1)
  where t.key='privacidad' and t.lang=v.lang and md5(t.body)=v.h and position(v.a in t.body)>0 and position(v.d0 in t.body)>0;
  get diagnostics n=row_count;
  if n<>6 then raise exception 'esperaba 6 textos y son %',n; end if;
end $$;
