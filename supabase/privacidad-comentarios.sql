-- Añade a la política de privacidad, en los seis idiomas, los comentarios por verso de las colaboraciones privadas.
-- Solo cambia un texto si sigue siendo exactamente el que se revisó (huella md5); si no son seis, no guarda nada.
do $$
declare n int;
begin
  update public.legal_texts t set body=replace(t.body,v.a,v.b||v.a),updated_at=now()
  from (values
('es','2944870071dfa487cd4fcd60922a75b0','Publicarla requiere que ambos','En cada verso podéis dejaros comentarios: se guardan en la base de datos de Lyricist, solo los veis vosotros dos, cada persona puede borrar los suyos y desaparecen si se borra la colaboración o la cuenta de quien los escribió. '),
('en','6d422d26fb612b85c3d0782649077d17','Publishing it requires both','You can leave each other comments on any line: they are stored in Lyricist’s database, only the two of you see them, each person can delete their own, and they disappear if the collaboration or the account of the person who wrote them is deleted. '),
('zh','ab761137f50ac91f7359f8ae8ee8dde5','发布歌曲需要你们双方同意','你们可以在每一行留下评论：评论保存在 Lyricist 的数据库中，只有你们两人可见，每个人都可以删除自己的评论；如果合作或撰写者的账户被删除，评论也会消失。'),
('ar','ddc62e682f156f041bf2f8e34c6a63e6','يتطلب نشرها موافقتكما','يمكن لكل منكما ترك تعليقات على أي سطر: تُحفظ في قاعدة بيانات Lyricist، ولا يراها سواكما، ويمكن لكل شخص حذف تعليقاته، وتختفي إذا حُذف التعاون أو حساب من كتبها. '),
('id','b358bb374e0b1b4f9ae7145e89c2fe19','Untuk mempublikasikannya, kalian','Kalian bisa saling meninggalkan komentar di setiap baris: komentar disimpan di basis data Lyricist, hanya terlihat oleh kalian berdua, masing-masing bisa menghapus miliknya, dan hilang jika kolaborasi atau akun penulisnya dihapus. '),
('fr','9ae89732c74e438887f8f8e2ddcf0bab','Pour la publier, vous devez','Vous pouvez vous laisser des commentaires sur chaque vers : ils sont enregistrés dans la base de données de Lyricist, vous seuls les voyez, chacun peut supprimer les siens, et ils disparaissent si la collaboration ou le compte de la personne qui les a écrits est supprimé. ')) v(lang,h,a,b)
  where t.key='privacidad' and t.lang=v.lang and md5(t.body)=v.h and position(v.a in t.body)>0;
  get diagnostics n=row_count;
  if n<>6 then raise exception 'esperaba 6 textos y son %',n; end if;
end $$;
