"""梗图：普通人积累的单词 / 奶蛙积累的单词。python3 tools/meme.py 输出.jpg（鸡腿 '+R+'/tools/leg.png）"""
import numpy as np,cv2,sys,os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W,H=1440,960;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
SF='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc';LF='/usr/share/fonts/truetype/dejavu/DejaVuSerifCondensed-BoldItalic.ttf'
BF=next(p for p in('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc') if os.path.exists(p))
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s);scr=lambda c,l:255-(255-c)*(255-np.clip(l,0,255))/255
def fbm(rng,sx,sy,o=6,wx=0):
    v=np.zeros((H,W),np.float32);t=0
    for i in range(o):
        g=rng.random((int(H/sy*2**i)+3,int(W/sx*2**i)+3)).astype(np.float32);v+=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)*.52**i;t+=.52**i
    return v/t
def sky(seed,gold):
    """乌云：下面厚上面薄，光从中间照出来"""
    r=np.random.default_rng(seed);n=fbm(r,520,300);m=fbm(r,300,190);n=cv2.remap(n,xx+(m-.5)*240,yy+(m-.5)*160,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    d=np.clip((n-.40+.30*np.clip(yy/H-.45,0,1))*3.6,0,1);lit=np.clip((n-cv2.warpAffine(n,np.float32([[1,0,26],[0,1,34]]),(W,H),borderMode=cv2.BORDER_REFLECT))*7+.42,0,1)
    base=np.stack([26+14*yy/H,31+16*yy/H,44+16*yy/H],-1);a,b=(np.array([62,58,62]),np.array([216,196,176])) if not gold else (np.array([104,70,42]),np.array([255,226,170]))
    cl=a+(b-a)*(lit*(.35+.65*yy/H))[...,None];c=base*(1-d[...,None])+cl*d[...,None]
    for _ in range(150):
        x,y=r.integers(0,W),r.integers(0,int(H*.6));c[y:y+2,x:x+2]=np.minimum(255,c[y:y+2,x:x+2]+r.uniform(40,170))
    return c.astype(np.float32)
def L(f):return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
def put(c,s,cx,cy,h,rot=0,rim=None,ds=(-5,-5),tone=None,flip=0,bl=0):
    im=Image.fromarray(s.astype('uint8'));bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox();im=im.crop(bb);
    if flip:im=im.transpose(0)
    im=im.convert('RGBa').resize((round(im.width*h/im.height),round(h)),Image.LANCZOS).convert('RGBA').rotate(rot,Image.BICUBIC,expand=True);s=np.asarray(im).astype(np.float32);w,h=im.size;x,y=int(cx-w/2),int(cy-h/2)
    if tone is not None:s=s.copy();s[...,:3]*=np.array(tone,np.float32)
    if rim is not None:
        A=s[...,3];e=np.clip(A-cv2.warpAffine(A,np.float32([[1,0,-ds[0]],[0,1,-ds[1]]]),(w,h)),0,255);e=blur(e,2.2)[...,None]/255;s=s.copy();s[...,:3]=scr(s[...,:3],np.array(rim,np.float32)*e*1.2)
    if bl:s=blur(s,bl)
    x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h);S=s[y0-y:y1-y,x0-x:x1-x];a=S[...,3:]/255;c[y0:y1,x0:x1]=c[y0:y1,x0:x1]*(1-a)+np.clip(S[...,:3],0,255)*a
def ring(c,cx,cy,rx,ry,rot,seed,w=3.2,part=(0,6.3)):
    """金色光圈：几圈抖动的线 + 火星"""
    r=np.random.default_rng(seed);l=np.zeros((H,W),np.float32);t=np.linspace(*part,400);k=np.radians(rot)
    for j in range(5):
        a=1+r.uniform(-.05,.05)+.018*np.sin(t*r.integers(2,5)+r.uniform(0,6));px=np.cos(t)*rx*a;py=np.sin(t)*ry*a*(1+r.uniform(-.06,.06));P=np.stack([cx+px*np.cos(k)-py*np.sin(k),cy+px*np.sin(k)+py*np.cos(k)],-1);cv2.polylines(l,[np.int32(P*8)],False,float(255 if j<2 else 120),max(1,round(w if j<1 else 1.4)),cv2.LINE_AA,3)
    for _ in range(90):
        u=r.uniform(*part);px,py=np.cos(u)*rx*r.normal(1,.05),np.sin(u)*ry*r.normal(1,.08);cv2.circle(l,(int(cx+px*np.cos(k)-py*np.sin(k)),int(cy+px*np.sin(k)+py*np.cos(k))),int(r.integers(1,3)),float(r.uniform(90,255)),-1,cv2.LINE_AA)
    g=l+blur(l,5)*1.5+blur(l,20)*1.8;c[:]=scr(c,g[...,None]/255*np.array([255,190,92]))
def word(c,cx,cy,t,z,rot,zs,gap=1.15):
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im);f=ImageFont.truetype(LF,z);g=ImageFont.truetype(SF,zs[1]);d.text((cx,cy),t,255,f,anchor='mm');d.text((cx,cy+z*.5+zs[1]*gap*.62),zs[0],255,g,anchor='mm');im=im.rotate(rot,Image.BICUBIC,center=(cx,cy));m=np.asarray(im).astype(np.float32)
    dk=np.clip(blur(m,30)*2.6,0,215)[...,None]/255;c[:]=c*(1-dk*.72);gl=blur(m,7)*1.1+blur(m,24)*1.7;c[:]=scr(c,gl[...,None]/255*np.array([255,150,40]));a=m[...,None]/255;c[:]=c*(1-a)+np.array([255,241,205])*a
def tag(c,t,x=34,y=None,z=96):
    im=Image.fromarray(np.clip(c,0,255).astype('uint8'));d=ImageDraw.Draw(im);f=ImageFont.truetype(BF,z);b=d.textbbox((0,0),t,f);w=b[2]-b[0];y=y or H-34-z*1.42;d.rounded_rectangle((x,y,x+w+84,y+z*1.42),24,(238,12,24));d.text((x+42,y+z*.71),t,(255,255,255),f,anchor='lm');return np.asarray(im)
# ---------- 上：普通人 ----------
a=sky(4,0);a=scr(a,(np.clip(1-np.hypot((xx-720)/620,(yy-330)/470),0,1)**2)[...,None]*np.array([96,80,60]))
ring(a,350,215,330,150,-6,1);ring(a,1095,215,320,150,8,2)
put(a,L(R+'/art/i5.webp'),720,640,760,0,(255,214,150),(-6,5),(.80,.76,.74))
ring(a,720,560,690,215,3,3,4,(.15,3.0))
word(a,335,170,'abandon:',108,6,('放弃',78));word(a,1100,170,'ability:',108,-6 if 0 else 6,('能力',78));word(a,270,455,'able:',104,-7,('能够的',74));word(a,1185,455,'abandon:',100,8,('还是放弃',74))
A=tag(a,'普通人积累的单词')
# ---------- 下：奶蛙封神 ----------
b=sky(11,1);cx,cy=430,300;an=np.arctan2(yy-cy,xx-cx);rd=np.hypot(xx-cx,yy-cy);r=np.random.default_rng(5);ray=np.interp(an,np.linspace(-np.pi,np.pi,361),np.convolve(np.tile(r.random(360)**2.2,3),np.ones(3)/3,'same')[360:721].astype(np.float32)).astype(np.float32)
b=scr(b,((ray*1.5+.25)*np.clip(1-rd/900,0,1)**1.3)[...,None]*np.array([255,190,96]));b=scr(b,(np.clip(1-rd/460,0,1)**1.4)[...,None]*np.array([255,226,150])*1.2)
for q,w in((330,9),(296,3),(372,3)):
    l=np.zeros((H,W),np.float32);cv2.circle(l,(cx,cy),q,255.,w,cv2.LINE_AA);b=scr(b,(l+blur(l,9)*2)[...,None]/255*np.array([255,206,110]))
leg=L(R+'/tools/leg.png');leg[...,:3]=np.clip(leg[...,:3]*np.array([1.12,1.05,.95]),0,255)
put(b,leg,70,240,210,25,(255,230,160),bl=2.5);put(b,leg,800,105,170,-40,(255,230,160),bl=3,flip=1)
put(b,L(R+'/art/m3.webp'),425,600,860,0,(255,240,190),(7,7),(1.06,1.0,.93))
# 皇冠
im=Image.new('RGBA',(520,320));d=ImageDraw.Draw(im);d.polygon([(30,270),(10,70),(130,170),(260,14),(390,170),(510,70),(490,270)],(255,204,64,255),(140,70,10,255));d.rectangle((30,250,490,300),(236,160,34,255),(140,70,10,255))
for x,y,k in((10,66,20),(260,18,24),(510,66,20)):d.ellipse((x-k,y-k,x+k,y+k),(255,238,170,255),(140,70,10,255))
for x,k in((110,(214,40,46)),(260,(48,130,220)),(410,(214,40,46))):d.ellipse((x-19,256,x+19,294),k+(255,),(140,70,10,255))
put(b,np.asarray(im).astype(np.float32),412,166,128,-9,(255,250,220),(4,4))
put(b,leg,255,770,430,8,(255,236,170),(6,6));put(b,leg,900,790,370,-14,(255,236,170),(6,6),flip=1)
l=np.zeros((H,W),np.float32);r=np.random.default_rng(9)
for _ in range(260):
    u=r.uniform(0,6.28);q=r.uniform(330,900);x,y=cx+np.cos(u)*q,cy+np.sin(u)*q;k=r.uniform(3,26);cv2.line(l,(int(x),int(y)),(int(x+np.cos(u)*k),int(y+np.sin(u)*k)),float(r.uniform(90,255)),int(r.integers(1,3)),cv2.LINE_AA)
b=scr(b,(l+blur(l,4)*1.4)[...,None]/255*np.array([255,200,110]))
ring(b,1080,500,310,46,-7,8,5,(.35,2.8));word(b,1068,290,'craving:',150,7,('突然就是好想吃炸鸡',68),1.5)
B=tag(b,'奶蛙积累的单词')
o=np.vstack([A,np.full((8,W,3),235,np.uint8),B]);Image.fromarray(o).save(sys.argv[1],quality=94,subsampling=0)
