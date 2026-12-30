# Copias de las texturas grandes para pantallas de hasta 800 puntos de ancho (clase «pq» en <html>).
# Cada una sale de su original a la medida a la que se enseña ahí, nunca menor: ni se estira ni pierde nitidez.
# Uso: python3 herramientas/pequenas.py   (necesita Pillow; el nombre lleva una «p» antes de la versión)
from PIL import Image,ImageFilter
import numpy as np,os
M=['cuero','esmeralda','grafito','marfil','medianoche','piano','terciopelo']
T={**{f'tela{m}-v1':(1024,272) for m in M},**{f'lampara{m}-v1':(1056,264) for m in M},**{f'pano{m}-v1':(1024,174) for m in M},
 'nogal-v2':(1400,656),'luzbarra-v1':(1024,386),'mesamando-v1':(960,720),'mesasuelo-v1':(900,750),
 **{f'mqbar{x}-v2':(754,126) for x in('osc','cla','gri','luzc','luzi','luzd')},**{f'mqrep{x}-v2':(754,284) for x in('osc','cla','gri','luzc','luzi','luzd')},
 **{f'mqrack{x}-v2':(722,112) for x in('osc','cla','gri')},'corona-v1':(960,960),**{f'{x}-v1':(800,800) for x in('estucol','pizarral','call')}}
NOMBRE=lambda a:'p-'.join(a.rsplit('-',1)) if 'pano' not in a else a.replace('-v1','p-v2')
def grano(i):
    a=i.convert('L');return (np.asarray(a).astype(float)-np.asarray(a.filter(ImageFilter.GaussianBlur(3)))).std()
for n,t in T.items():
    a=f'tex-{n}.webp'
    if not os.path.exists(a):continue
    i=Image.open(a);i=i.convert('RGBA' if i.mode in('RGBA','LA','P') else 'RGB').resize(t,Image.LANCZOS)
    b=NOMBRE(a);q=78 if n.startswith(('nogal','corona','estucol','pizarral','call')) else 90
    # el grano fino (estuco, pizarra, paño) es lo primero que se come la compresión: se sube la calidad hasta conservarlo
    while True:
        i.save(b,quality=q,alpha_quality=95,method=6)
        if i.mode=='RGBA' or q>=100 or grano(Image.open(b))>=.8*grano(i):break
        q+=2 if q>=90 else 4
    print(b,'→',t,'calidad',q,os.path.getsize(a)//1024,'→',os.path.getsize(b)//1024,'KB')
