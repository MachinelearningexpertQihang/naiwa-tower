"""主页图和封面（12-24 用户：不要拿盾牌的那个）。python3 tools/make_title.py"""
from PIL import Image,ImageFilter,ImageDraw,ImageChops
import numpy as np,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A='assets/hd/'
def P(k,h,fl=0):
    im=Image.open(A+k+'.webp').convert('RGBA');im=im.crop(im.getchannel('A').getbbox());im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS);im=im.transpose(0) if fl else im;a=np.array(im)
    if k=='nw':n=int(h*.9);q=a[n:];q[...,3]=np.where((q[...,:3].min(-1)>165),0,q[...,3])
    if k=='pt_dragon':n=int(im.width*.07);a[:,-n:,3]=(a[:,-n:,3]*np.linspace(1,0,n)**.8).astype('uint8')
    im=Image.fromarray(a);o=Image.new('RGBA',(im.width+120,im.height+60));o.paste(im,(60,60));return o
def glow(c,x,y,r,col,a):
    m=Image.new('L',(256,256));yy,xx=np.mgrid[0:256,0:256];d=np.clip(1-np.hypot(xx-128,yy-128)/128,0,1)**2*255*a;m=Image.fromarray(d.astype('uint8')).resize((r*2,r*2),Image.BICUBIC);l=Image.new('RGB',c.size);l.paste(Image.new('RGB',(r*2,r*2),col),(x-r,y-r),m);return ImageChops.screen(c,l)
def put(c,im,x,y,dark=0,rim=None):
    """脚底中心在 x,y；dark 压暗；rim 边缘打一圈光"""
    a=im.getchannel('A');px,py=int(x-im.width/2),int(y-im.height)
    if rim:
        g=a.resize(im.size).filter(ImageFilter.GaussianBlur(16)).point(lambda v:int(v*.8));l=Image.new('RGB',c.size);l.paste(Image.new('RGB',im.size,rim),(px,py),g);c=ImageChops.screen(c,l)
    q=im
    if dark:r=im.convert('RGB').point(lambda v:int(v*(1-dark)));q=r.convert('RGBA');q.putalpha(a)
    if rim:  # 内侧轮廓光
        e=ImageChops.subtract(a,ImageChops.offset(a,-5,6)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:int(v*.75));o=ImageChops.screen(q.convert('RGB'),Image.composite(Image.new('RGB',im.size,rim),Image.new('RGB',im.size),e));o=o.convert('RGBA');o.putalpha(a);q=o
    c=c.copy();c.paste(q,(px,py),q);return c
def scene(W,H,dx,hero=None):
    b=Image.open(A+'bg_final.webp').convert('RGB');k=max(W/b.width,H/b.height)*1.02;b=b.resize((round(b.width*k),round(b.height*k)),Image.LANCZOS);cx=int(b.width*.5-dx*W+0);cx=min(max(0,cx),b.width-W);c=b.crop((cx,(b.height-H)//2,cx+W,(b.height-H)//2+H)).point(lambda v:int(v*.86));X=int(W*dx);s=H/720
    c=glow(c,X,int(250*s),int(430*s),(120,80,255),.75)
    c=put(c,P('pt_king',int(560*s)),X-int(330*s),int(640*s),.62,(150,40,70));
    c=put(c,P('pt_dragon',int(735*s)),X+int(18*s),int(770*s),.06,(130,110,255))
    # 地面压暗、雾
    y=np.linspace(0,1,H)[:,None,None];a=np.asarray(c).astype(float);a=a*(1-np.clip((y-.72)/.28,0,1)*.62)+np.array([36,24,58])*np.clip((y-.8)/.2,0,1)*.35;c=Image.fromarray(np.clip(a,0,255).astype('uint8'))
    if hero:
        hx,hh=hero;h=P('nw',int(hh*s));c=glow(c,int(hx*W),int(560*s),int(190*s),(255,170,70),.38);c=put(c,h,hx*W,int(700*s));hn=Image.open(A+'horn.webp').convert('RGBA');hn=hn.crop(hn.getchannel('A').getbbox()).transpose(0);w=int(hh*s*.52);hn=hn.resize((w,int(w*hn.height/hn.width)),Image.LANCZOS).rotate(12,Image.BICUBIC,expand=True);c.paste(hn,(int(hx*W+hh*s*.06),int(700*s-hh*s*.74)),hn)
    return c
c=scene(1280,720,.755);c.save(A+'title.webp',quality=86,method=6)
c=scene(1600,900,.60,(.24,330));c.save('/tmp/w/cover.png');c.save('../naiwa 11-20/naiwa-yongzhe-cover.jpg',quality=93)
c=scene(1600,740,.72,(.43,300));c.save('../hub/cover/h_yongzhe_new.png');print(os.path.getsize(A+'title.webp')//1024,'KB')
