import hashlib,json,os,re,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
HZ='(orientation:landscape) and (min-width:560px) and (max-height:520px)'
CSS='improvements horizontal teclado productor letra avisos comenta llamada ideas ventas strikes guia eco banner equipo'.split()
UNO='detecta lectura horizontal iconos productor eco letra comenta ideas llamada avisos tono ventas equipo banner strikes parecido guia'.split()
DOS='pantalla afina graba taller comp micro cabina mesa clip prim inclina barra espacio'.split()
TRES='pros carne cifras dosier conmigo versiones tacto teclado idioma llegan voznota'.split()
lee=lambda f:open(f,encoding='utf-8').read()
def css():
    r=[]
    for f in CSS:
        t=lee(f+'.css').strip()
        r.append('@media '+HZ+'{\n'+t+'\n}' if f=='horizontal' else t)
    return '\n'.join(r)+'\n'
def js(L):
    r=[]
    for f in L:
        t=lee(f+'.js').strip()
        r.append(t if f=='detecta' else 'try{(function(){'+t+'\n}).call(window)}catch(e){setTimeout(()=>{throw e})}')
    return '\n'.join(r)+'\n'
S={'junto.css':css(),'uno.js':js(UNO),'dos.js':js(DOS),'tres.js':js(TRES)}
V,F={},{}
for n,t in S.items():
    h=V[n]=hashlib.sha256(t.encode()).hexdigest()[:10]
    F[n]=(':root{--sello:"'+h+'"}\n' if n.endswith('css') else '(window.JT=window.JT||{}).'+n[:-3]+'="'+h+'";\n')+t
u=lambda n:'./'+n+'?v='+V[n]
sue=lambda L,x:json.dumps(['./'+f+x for f in L],separators=(',',':'))
def pon(t,k,x):
    a,b='<!--'+k+'-->','<!--/'+k+'-->'
    i,j=t.index(a)+len(a),t.index(b)
    return t[:i]+x+t[j:]
h=lee('index.html')
h=pon(h,'c','<link rel="stylesheet" href="'+u('junto.css')+'" onerror=\'this.onerror=null;window.__sc||(window.__sc=1)&&'+sue(CSS,'.css')+'.forEach(f=>{const l=document.createElement("link");l.rel="stylesheet";l.href=f;if(/horizontal/.test(f))l.media="'+HZ+'";this.before(l)})\'>')
h=pon(h,'p',''.join('<link rel="preload" as="script" href="'+u(n)+'" fetchpriority="low">' for n in('uno.js','dos.js','tres.js')))
sin=lambda n,L:'<script src="'+u(n)+'"></script><script>window.JT&&JT.'+n[:-3]+'||'+sue(L,'.js')+'.forEach(f=>document.write(\'<script src="\'+f+\'"><\\/script>\'))</script>'
h=pon(h,'s',sin('uno.js',UNO)+sin('dos.js',DOS)+'<script defer src="'+u('tres.js')+'"></script><script>addEventListener("DOMContentLoaded",()=>{window.JT&&JT.tres||'+sue(TRES,'.js')+'.forEach(f=>{const s=document.createElement("script");s.async=false;s.src=f;document.body.appendChild(s)})})</script>')
w=re.sub(r'const JU=\[[^\]]*\];','const JU='+json.dumps([u(n) for n in S],separators=(',',':'))+';',lee('sw.js'),count=1)
F['index.html'],F['sw.js']=h,w
mal=[n for n,t in F.items() if not os.path.exists(n) or lee(n)!=t]
if '--mira' in sys.argv:
    print('junta: '+('al dia' if not mal else 'FALTA '+' '.join(mal)));sys.exit(bool(mal))
for n in mal:open(n,'w',encoding='utf-8').write(F[n])
print('junta:',' '.join(mal) or 'al dia')
