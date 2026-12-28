-- Política de privacidad, en los seis idiomas: tres permisos en las colaboraciones y quién puede invitar.
-- Solo cambia un texto si sigue siendo exactamente el que se revisó (huella md5); si no son seis, no guarda nada.
do $$
declare n int;
begin
  update public.legal_texts t set body=replace(replace(t.body,v.a,v.b),v.c,v.d),updated_at=now()
  from (values
('es','bc99dcd4c41339b89bade099e44771b7','Si invitas a otros artistas a trabajar en una canción,','Si invitas a otras personas a una canción,','Cualquier participante puede invitar a más artistas, y todos ven quién está.','Al invitar se elige qué puede hacer cada persona: leer, comentar o escribir. Quien puede escribir también puede invitar, y todos ven quién está.'),
('en','60fa94590e9dedf225cec689f04b0faa','If you invite other artists to work on a song,','If you invite other people to a song,','Anyone taking part can invite more artists, and everyone can see who is in.','When inviting, you choose what each person can do: read, comment or write. Anyone who can write can also invite, and everyone can see who is in.'),
('zh','4bb49bbe909aad7cfc0d2cdb3b5c74d3','如果你邀请其他艺术家一起创作歌曲，','如果你邀请其他人加入一首歌曲，','任何参与者都可以邀请更多艺术家，所有人都能看到成员名单。','邀请时可选择每个人的权限：阅读、评论或写作。可以写作的人也可以邀请他人，所有人都能看到成员名单。'),
('ar','6f4eb8b8c52cd629bc9d9ca3b9177459','إذا دعوت فنانين آخرين للعمل على أغنية،','إذا دعوت أشخاصًا آخرين إلى أغنية،','يمكن لأي مشارك دعوة المزيد من الفنانين، ويرى الجميع من يشارك.','عند الدعوة تختار ما يمكن لكل شخص فعله: القراءة أو التعليق أو الكتابة. ومن يمكنه الكتابة يمكنه أيضًا دعوة آخرين، ويرى الجميع من يشارك.'),
('id','8c62cab9ba9771d8773bdc0c70b3883c','Jika kamu mengundang artis lain untuk mengerjakan sebuah lagu,','Jika kamu mengundang orang lain ke sebuah lagu,','Siapa pun yang ikut bisa mengundang artis lain, dan semua bisa melihat siapa saja yang ada.','Saat mengundang, kamu memilih apa yang bisa dilakukan tiap orang: membaca, berkomentar, atau menulis. Siapa pun yang bisa menulis juga bisa mengundang, dan semua bisa melihat siapa saja yang ada.'),
('fr','01eba12aa5d7dc9384339466fb6188be','Si tu invites d’autres artistes à travailler sur une chanson,','Si tu invites d’autres personnes dans une chanson,','Toute personne qui participe peut inviter d’autres artistes, et tout le monde voit qui est là.','En invitant, tu choisis ce que chaque personne peut faire : lire, commenter ou écrire. Qui peut écrire peut aussi inviter, et tout le monde voit qui est là.')) v(lang,h,a,b,c,d)
  where t.key='privacidad' and t.lang=v.lang and md5(t.body)=v.h and position(v.a in t.body)>0 and position(v.c in t.body)>0;
  get diagnostics n=row_count;
  if n<>6 then raise exception 'esperaba 6 textos y son %',n; end if;
end $$;
