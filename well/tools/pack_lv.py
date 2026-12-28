"""把渲好的层压成 webp：python3 pack_lv.py 渲染目录 [只打哪几个]"""
import cv2,numpy as np,sys,os,glob,shutil
from PIL import Image
D=sys.argv[1];O=os.environ.get('PO') or os.path.dirname(os.path.abspath(__file__))+'/../a';os.makedirs(O,exist_ok=True);only=sys.argv[2:]
def bleed(a):
    al=a[...,3];im=a[...,:3].astype(np.float32);m=(al>40).astype(np.float32);k=im*m[...,None];o=im.copy();done=m>0
    for s in(3,9,27,81):
        w=cv2.blur(m,(s,s));c=cv2.blur(k,(s,s))/np.maximum(w,1e-5)[...,None];q=(~done)&(w>1e-4);o[q]=c[q];done|=q
    return np.clip(o,0,255).astype(np.uint8)
for f in sorted(glob.glob(D+'/*_b.png')):
    n=os.path.basename(f)[:-6]
    if only and n not in only:continue
    if not os.path.exists(D+f'/{n}_n.png'):continue
    b=cv2.imread(f,-1);a=cv2.imread(D+f'/{n}_a.png',-1);q=cv2.imread(D+f'/{n}_n.png',-1)
    rgb=bleed(b);al=b[...,3]
    if n.startswith('fg'):
        x=np.dstack([rgb,al]);x=cv2.resize(x,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);p=x.astype(np.float32);p[...,:3]*=p[...,3:]/255;p=cv2.GaussianBlur(p,(0,0),3.2);p[...,:3]/=np.maximum(p[...,3:]/255,1e-3);x=np.clip(p,0,255).astype(np.uint8);Image.fromarray(cv2.cvtColor(x,cv2.COLOR_BGRA2RGBA)).save(f'{O}/{n}.webp',quality=80,method=5);continue
    pr=n.startswith('p_');mid=n.endswith('_mid')
    Image.fromarray(cv2.cvtColor(np.dstack([rgb,al]),cv2.COLOR_BGRA2RGBA)).save(f'{O}/{n}_b.webp',quality=88 if pr else 82,method=5,exact=True)
    r=1 if pr else .6;z=lambda i:cv2.resize(bleed(i),None,fx=r,fy=r,interpolation=cv2.INTER_AREA)
    Image.fromarray(cv2.cvtColor(z(a),cv2.COLOR_BGR2RGB)).save(f'{O}/{n}_a.webp',quality=78,method=5);Image.fromarray(cv2.cvtColor(z(q),cv2.COLOR_BGR2RGB)).save(f'{O}/{n}_n.webp',quality=90,method=5)
if os.path.exists(D+'/props.json'):shutil.copy(D+'/props.json',O)
print(sum(os.path.getsize(f) for f in glob.glob(O+'/*'))//1024,'KB')
