-- Privacidad: tomas de voz y portadas pasan a Cloudflare R2, y el límite de espacio se consulta en la app.
-- Cambia solo esas tres frases en cada idioma; si alguna no está tal cual, no guarda nada. Se aplica al publicar la 423.
do $t$ declare r record; n int; begin
 for r in select * from (values
  ('es','Tus tomas de voz se copian automáticamente a un almacenamiento privado de Supabase en la Unión Europea (Irlanda), y la imagen de portada que prepares en el diseñador de portadas también se guarda en Supabase.','Tus tomas de voz y las imágenes de portada que prepares también se copian automáticamente a ese almacenamiento privado de Cloudflare R2.'),
  ('es','Cada cuenta tiene 500 MB en total en la nube, sumando Cloudflare R2 y Supabase; al llegar a ese límite no se suben audios nuevos a la nube.','Cada cuenta tiene un límite de espacio en la nube, que puedes ver en la app; al llegar a ese límite no se suben audios nuevos a la nube.'),
  ('es','la base de datos, tus tomas de voz, la imagen de portada y las notificaciones','la base de datos y las notificaciones'),
  ('en','Your voice takes are automatically copied to private Supabase storage in the European Union (Ireland), and the cover image you prepare in the cover designer is also saved in Supabase.','Your voice takes and the cover images you prepare are also copied automatically to that private Cloudflare R2 storage.'),
  ('en','Each account has 500 MB in total in the cloud, adding Cloudflare R2 and Supabase together; once you reach that limit, no new audio is uploaded to the cloud.','Each account has a cloud space limit, which you can see in the app; once you reach that limit, no new audio is uploaded to the cloud.'),
  ('en','the database, your voice takes, the cover image and notifications','the database and notifications'),
  ('fr','Tes prises de voix sont copiées automatiquement dans un stockage privé Supabase dans l’Union européenne (Irlande), et l’image de pochette que tu prépares dans le créateur de pochettes est aussi enregistrée dans Supabase.','Tes prises de voix et les images de pochette que tu prépares sont aussi copiées automatiquement dans ce stockage privé Cloudflare R2.'),
  ('fr','Chaque compte dispose de 500 Mo au total dans le cloud, Cloudflare R2 et Supabase compris ; une fois cette limite atteinte, aucun nouvel audio n’est envoyé dans le cloud.','Chaque compte a une limite d’espace dans le cloud, que tu peux voir dans l’appli ; une fois cette limite atteinte, aucun nouvel audio n’est envoyé dans le cloud.'),
  ('fr','la base de données, tes prises de voix, l’image de pochette et les notifications','la base de données et les notifications'),
  ('id','Rekaman suaramu otomatis disalin ke penyimpanan privat Supabase di Uni Eropa (Irlandia), dan gambar sampul yang kamu buat di perancang sampul juga disimpan di Supabase.','Rekaman suaramu dan gambar sampul yang kamu buat juga otomatis disalin ke penyimpanan privat Cloudflare R2 tersebut.'),
  ('id','Setiap akun memiliki total 500 MB di cloud, gabungan Cloudflare R2 dan Supabase; setelah batas itu tercapai, audio baru tidak diunggah ke cloud.','Setiap akun memiliki batas ruang di cloud, yang bisa kamu lihat di aplikasi; setelah batas itu tercapai, audio baru tidak diunggah ke cloud.'),
  ('id','basis data, rekaman suaramu, gambar sampul, dan notifikasi','basis data, dan notifikasi'),
  ('zh','你的人声录音会自动复制到位于欧盟（爱尔兰）的 Supabase 私有存储中，你在封面设计器中制作的封面图片也保存在 Supabase。','你的人声录音和你制作的封面图片也会自动复制到该 Cloudflare R2 私有存储中。'),
  ('zh','每个账户的云端空间合计为 500 MB，包括 Cloudflare R2 和 Supabase；达到上限后，新音频将不再上传到云端。','每个账户都有云端空间上限，可在应用中查看；达到上限后，新音频将不再上传到云端。'),
  ('zh','用于登录、数据库、你的人声录音、封面图片和通知','用于登录、数据库和通知'),
  ('ar','تُنسخ تسجيلات صوتك تلقائيًا إلى تخزين خاص في Supabase داخل الاتحاد الأوروبي (أيرلندا)، وتُحفظ صورة الغلاف التي تعدّها في مصمم الأغلفة في Supabase أيضًا.','تُنسخ تسجيلات صوتك وصور الأغلفة التي تعدّها تلقائيًا أيضًا إلى ذلك التخزين الخاص في Cloudflare R2.'),
  ('ar','لكل حساب 500 MB إجمالًا في السحابة، تشمل Cloudflare R2 وSupabase معًا؛ وعند بلوغ هذا الحد لا تُرفع تسجيلات جديدة إلى السحابة.','لكل حساب حد لمساحة السحابة يمكنك رؤيته في التطبيق؛ وعند بلوغ هذا الحد لا تُرفع تسجيلات جديدة إلى السحابة.'),
  ('ar','لتسجيل الدخول وقاعدة البيانات وتسجيلات صوتك وصورة الغلاف والإشعارات','لتسجيل الدخول وقاعدة البيانات والإشعارات')
 ) v(l,a,b) loop
  update public.legal_texts set body=replace(body,r.a,r.b), updated_at=now() where key='privacidad' and lang=r.l and position(r.a in body)>0;
  get diagnostics n=row_count; if n<>1 then raise exception 'texto distinto: % %', r.l, left(r.a,50); end if;
 end loop;
end $t$;
