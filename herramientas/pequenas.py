# Copias de las texturas grandes para pantallas de hasta 800 puntos de ancho (clase «pq» en <html>).
# Cada una sale de su original a la medida a la que se enseña ahí, nunca menor: ni se estira ni pierde nitidez.
# Uso: python3 herramientas/pequenas.py   (necesita Pillow; el nombre lleva una «p» antes de la versión)
from PIL import Image
import os
M=['cuero','esmeralda','grafito','marfil','medianoche','piano','terciopelo']
T={**{f'tela{m}-v1':(1024,272) for m in M},**{f'lampara{m}-v1':(1056,264) for m in M},**{f'pano{m}-v1':(1024,174) for m in M},
 'nogal-v2':(1400,656),'luzbarra-v1':(1024,386),'mesamando-v1':(960,720),'mesasuelo-v1':(900,750)}
for n,t in T.items():
    a=f'tex-{n}.webp'
    if not os.path.exists(a):continue
    i=Image.open(a);i=i.convert('RGBA' if i.mode in('RGBA','LA','P') else 'RGB')
    b='p-'.join(a.rsplit('-',1));i.resize(t,Image.LANCZOS,reducing_gap=None).save(b,quality=78 if n.startswith('nogal') else 90,alpha_quality=95,method=6)
    print(b,i.size,'→',t,os.path.getsize(a)//1024,'→',os.path.getsize(b)//1024,'KB')
