-- Política de privacidad, en los seis idiomas: qué avisos elige cada persona, registro de enviados y resúmenes.
-- Solo cambia un texto si sigue siendo exactamente el que se revisó (huella md5); si no son seis, no guarda nada.
do $$
declare n int;
begin
  update public.legal_texts t set body=replace(t.body,v.a,v.b),updated_at=now()
  from (values
('es','6f4b2682652291a9983fc1d71445a09d','al desactivarlas se borra esa suscripción.','al desactivarlas se borra esa suscripción. También guardamos qué avisos quieres recibir y un registro de los enviados, para no repetirlos. Para los resúmenes contamos tu actividad del día y anotamos cuándo se publica cada canción por primera vez.'),
('en','59779a1ef17feda9c9ccb071e1fd9808','when you do, that subscription is deleted.','when you do, that subscription is deleted. We also store which notices you want to receive and a record of those sent, so they are not repeated. For the summaries we count your activity of the day and note when each song is first published.'),
('zh','1efcf2c5ad60fe3a5d2cf1854b6f716f','关闭后该订阅会被删除。','关闭后该订阅会被删除。我们还会保存你希望接收哪些通知以及已发送通知的记录，以免重复发送。为了生成汇总，我们会统计你当天的动态，并记录每首歌曲首次发布的时间。'),
('ar','b7a84656ec590232ce56661cb673d98f','وعندها يُحذف ذلك الاشتراك.','وعندها يُحذف ذلك الاشتراك. ونحفظ أيضًا الإشعارات التي تريد تلقيها وسجلًا بما أُرسل منها حتى لا تتكرر. ومن أجل الملخصات نحصي نشاطك خلال اليوم ونسجل وقت نشر كل أغنية لأول مرة.'),
('id','d658b765fde49bd44811c53e2209e97c','dan saat itu langganannya dihapus.','dan saat itu langganannya dihapus. Kami juga menyimpan pemberitahuan mana yang ingin kamu terima dan catatan yang sudah dikirim agar tidak berulang. Untuk ringkasan, kami menghitung aktivitasmu hari itu dan mencatat kapan setiap lagu pertama kali diterbitkan.'),
('fr','81dd6507ca04a72cf95a8e4d416ef303','et cet abonnement est alors supprimé.','et cet abonnement est alors supprimé. Nous enregistrons aussi les notifications que tu veux recevoir et un registre de celles envoyées, pour ne pas les répéter. Pour les résumés, nous comptons ton activité du jour et notons quand chaque chanson est publiée pour la première fois.')) v(lang,h,a,b)
  where t.key='privacidad' and t.lang=v.lang and md5(t.body)=v.h and position(v.a in t.body)>0;
  get diagnostics n=row_count;
  if n<>6 then raise exception 'esperaba 6 textos y son %',n; end if;
end $$;
