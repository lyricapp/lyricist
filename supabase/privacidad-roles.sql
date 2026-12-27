-- Añade a la política de privacidad, en los seis idiomas, que los roles se ven en el perfil público y en Explorar.
-- Solo cambia un texto si sigue siendo exactamente el que se revisó (huella md5); si no son seis, no guarda nada.
do $$
declare n int;
begin
  update public.legal_texts t set body=replace(t.body,v.a,v.b),updated_at=now()
  from (values
('es','80cadaefdd8a6cebfc24ed305ff0cc2a','y demás campos del perfil.','y demás campos del perfil. Tus roles (hasta tres, por ejemplo «Guitarra») se ven en ese perfil y en Explorar, donde también se puede buscar por ellos. Son opcionales, y puedes cambiarlos o quitarlos cuando quieras.'),
('en','506f3315654cc7139b3750d4c2591404','and the other profile fields.','and the other profile fields. Your roles (up to three, for example “Guitar”) are shown on that profile and in Explore, where people can also search by them. They are optional, and you can change or remove them whenever you want.'),
('zh','9d3f2920614f79cd1e1496614133f6fa','链接及其他主页字段。','链接及其他主页字段。你的角色（最多三个，例如“吉他”）会显示在该主页和“探索”中，别人也可以在“探索”中按角色搜索。角色为选填，你可以随时更改或移除。'),
('ar','ae754e0f4df906f1c2bf39300132a1bd','وسائر حقول الملف.','وسائر حقول الملف. تظهر أدوارك (ثلاثة كحد أقصى، مثل «غيتار») في ذلك الملف وفي «استكشف»، حيث يمكن البحث بها أيضًا. وهي اختيارية، ويمكنك تغييرها أو إزالتها متى شئت.'),
('id','4d298c74229d200ab34b864ba2c08316','dan kolom profil lainnya.','dan kolom profil lainnya. Peranmu (maksimal tiga, misalnya “Gitar”) terlihat di profil itu dan di Jelajahi, tempat orang juga bisa mencari berdasarkan peran. Peran bersifat opsional, dan kamu bisa mengubah atau menghapusnya kapan saja.'),
('fr','642f10b0a7bec9023d9bef9d4f2547df','et autres champs du profil.','et autres champs du profil. Tes rôles (trois au maximum, par exemple « Guitare ») sont visibles sur ce profil et dans Explorer, où l’on peut aussi faire une recherche par rôle. Ils sont facultatifs, et tu peux les changer ou les retirer quand tu veux.')
  ) as v(lang,h,a,b)
  where t.key='privacidad' and t.lang=v.lang and md5(t.body)=v.h;
  get diagnostics n=row_count;
  if n<>6 then raise exception 'Se esperaban 6 textos y encajan %',n; end if;
end $$;
