# El aro de luz de los botones de la barra, sin fondo: transparente donde no hay luz.
#   python3 herramientas/aros.py      (tex-aro*-v1.webp, negros y opacos → tex-aro*-v2.webp)
# Con fondo negro opaco solo quedaba bien si el navegador recortaba el aro con la curva de la barra; el del iPhone a veces no lo hace.
# La luz es la misma: alfa a y color S' cumplen a·f(S') = f(S), con f la suma de luz de cada mezcla.
from PIL import Image
import numpy as np,os
K=np.exp(-np.arange(-4,5)**2/2.88);K/=K.sum()
suave=lambda c:np.apply_along_axis(np.convolve,1,np.apply_along_axis(np.convolve,0,c,K,'same'),K,'same')
for n,modo in(('madera','dodge'),('tela','dodge'),('cuero','dodge'),('laca','screen')):
    i=Image.open(f'tex-aro{n}-v1.webp').convert('RGB')
    s=np.stack([suave(np.asarray(c).astype(float)) for c in i.split()],-1)/255
    r=s/(1-s) if modo=='dodge' else s
    m=r.max(-1);a=np.clip((m-.0015)/m.max(),0,1);a=np.round(a*255)/255
    q=np.where(a[...,None]>0,r/np.maximum(a,1/255)[...,None],0)
    c=q/(1+q) if modo=='dodge' else np.clip(q,0,1)
    o=Image.fromarray(np.dstack([np.round(c*255),np.round(a*255)]).astype('uint8'),'RGBA')
    o.save(f'tex-aro{n}-v2.webp',quality=88,alpha_quality=100,method=6)
    b=np.asarray(o).astype(float)/255;f=b[...,:3]/(1-b[...,:3]) if modo=='dodge' else b[...,:3]
    print(n,'error máx de luz',round(float(abs(f*b[...,3:]-r).max()),4),'de',round(float(r.max()),3),os.path.getsize(f'tex-aro{n}-v2.webp')//1024,'KB','transparente',round(float((b[...,3]==0).mean()),2))
