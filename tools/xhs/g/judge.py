import glob,io
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as PP
exec(open(XH+'/g/_net.py',encoding='utf8').read())
def go(s):
    s.ori='landscape';net(s)
def enc(f):
    im=Image.open(f);p='/art/p/' in f;k=.66 if p else 1;im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);b=io.BytesIO();im.save(b,'webp',quality=52 if p else 70,alpha_quality=50,method=6);n=os.path.getsize(f)
    if b.tell()<n:open(f,'wb').write(b.getvalue())
def xhs(s):
    with PP(2) as q:list(q.map(enc,glob.glob(s.D+'/art/**/*.webp',recursive=True)))
SH=dict(a=[(r'^mus',20,'opus',3000),(r'^(fx|vox)',28,24000,2000)],f=1)
