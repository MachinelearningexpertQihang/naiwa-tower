"""星空吞噬封面：python3 tools/make_cover.py → naiwa 11-20/naiwa-devour-cover.jpg（横 1920×1080）、-cover-vertical.jpg（竖 1080×1920）、-icon.jpg（1024 无字）
标题都在裁切安全区里（横裁 4:3、竖裁 3:4 不切字）"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,cv2,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));F=lambda z:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',z,index=2)
I=lambda n:Image.open(f'img/{n}.webp').convert('RGBA')
def fit(a,h):
    a=a.resize((round(a.width*h/a.height),h),Image.LANCZOS);return a.filter(ImageFilter.UnsharpMask(2,60,2)) if h>900 else a
def glow(c,x,y,r,col,a):
    W,H=c.size;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);k=(np.clip(1-np.hypot(xx-x,yy-y)/r,0,1)**2*a)[...,None];b=np.asarray(c).astype(np.float32);return Image.fromarray((255-(255-b)*(255-np.array(col,np.float32)*k)/255).clip(0,255).astype(np.uint8))
def rim(a,col,w=5):
    al=np.asarray(a)[...,3];o=cv2.GaussianBlur(al,(0,0),w);z=np.zeros((*al.shape,4),np.uint8);z[...,:3]=col;z[...,3]=np.clip(o.astype(int)*2,0,255);z=Image.fromarray(z);z.alpha_composite(a);return z
def pad(a,p=40):
    b=Image.new('RGBA',(a.width+2*p,a.height+2*p));b.paste(a,(p,p));return b
def txt(c,x,y,s,z,col,st=(20,8,24),w=.09,an='mm',sh=1):
    l=Image.new('RGBA',c.size);d=ImageDraw.Draw(l);d.text((x,y+z*.07),s,font=F(z),fill=(0,0,0,150),stroke_width=int(z*w),stroke_fill=(0,0,0,150),anchor=an);l=l.filter(ImageFilter.GaussianBlur(z*.05));d=ImageDraw.Draw(l);d.text((x,y),s,font=F(z),fill=col,stroke_width=int(z*w),stroke_fill=st,anchor=an);c.paste(l,(0,0),l)
def make(m):
    W,H=dict(h=(1920,1080),v=(1080,1920),i=(1024,1024))[m];n=Image.open('img/neb1.webp').convert('RGB') if os.path.exists('img/neb1.webp') else Image.new('RGB',(600,760),(8,10,30));s=max(W/n.width,H/n.height);n=n.resize((int(n.width*s)+1,int(n.height*s)+1),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3));c=n.crop((0,0,W,H)).point(lambda v:int(v*.8))
    r=np.random.default_rng(3);d=ImageDraw.Draw(c)
    for _ in range(700):x,y,q=r.integers(0,W),r.integers(0,H),r.random()**6;R=1 if q<.6 else 2.4;d.ellipse((x-R,y-R,x+R,y+R),fill=(200,215,255) if q>.2 else (110,120,160))
    bx,by,bh=dict(h=(1290,640,1240),v=(560,1190,1330),i=(560,560,1130))[m];c=glow(c,bx,by-60,bh*.78,(255,110,30),.95);b=rim(pad(fit(I('k_v_lava'),bh)),(255,120,30),9);c.paste(b,(bx-b.width//2,by-b.height//2),b)
    ex,ey,er=dict(h=(520,870,165),v=(270,1500,170),i=(235,800,150))[m];c=glow(c,ex,ey,er*2.4,(60,150,255),1.);e=fit(I('d_earth'),er*2);c.paste(e,(ex-er,ey-er),e);f=rim(pad(fit(I('nw'),int(er*1.8)),20),(255,240,200),4);c.paste(f,(ex-f.width//2,ey-er-f.height+42),f)
    if m!='i':
        g=Image.new('L',(1,H));g.putdata([int(255*max(0,(y/H-.68)/.32)**1.4*.85) for y in range(H)]);c.paste((4,5,14),(0,0),g.resize((W,H)))
        if m=='h':
            txt(c,300,150,"奶蛙",100,(255,214,60),an='lm');txt(c,300,300,"星空吞噬",196,(255,255,255),an='lm');txt(c,ex+250,ey+120,'10万',84,(255,225,74),an='lm');txt(c,1050,ey+112,'＜',150,(255,90,74),(255,255,255),.07);txt(c,1365,ey+112,'9,999万',128,(255,96,80),(255,255,255),.07)
        else:
            txt(c,W//2,240,'奶蛙',104,(255,214,60));txt(c,W//2,390,'星空吞噬',206,(255,255,255));txt(c,250,1745,'10万',84,(255,225,74));txt(c,455,1740,'＜',140,(255,90,74),(255,255,255),.07);txt(c,745,1740,'9,999万',116,(255,96,80),(255,255,255),.07)
    c.save('../naiwa 11-20/naiwa-devour-'+dict(h='cover',v='cover-vertical',i='icon')[m]+'.jpg',quality=93)
for m in 'hvi':make(m)
