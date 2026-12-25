"""游戏封面 1920×1080（12-25）：python3 tools/make_cover.py [输出.jpg]
黑龙用 img/v_kdragon（599×782，右边让画面裁掉）、奶蛙用 promo/adventure/nw.png（2268 高），别再用 assets/hd 里 430 高的小图"""
from PIL import Image,ImageDraw,ImageFilter,ImageFont
import numpy as np,cv2,os,sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));W,H=1920,1080;rng=np.random.default_rng(7);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
L=lambda f:np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
def fit(a,h):
    p=a.copy();p[...,:3]*=p[...,3:]/255;w=round(a.shape[1]*h/a.shape[0]);p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA if h<a.shape[0] else cv2.INTER_CUBIC);p=np.clip(p,0,255);p[...,:3]=np.where(p[...,3:]>1,p[...,:3]*255/np.maximum(p[...,3:],1),0);return np.clip(p,0,255)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
scr=lambda c,l:255-(255-c)*(255-np.clip(l,0,255))/255
def noise(sx,sy,k,o=5):
    v=np.zeros((H,W),np.float32);t=0
    for i in range(o):
        g=rng.random((max(2,int(H/sy*2**i))+2,max(2,int(W/sx*2**i))+2)).astype(np.float32);v+=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)*.5**i;t+=.5**i
    return v/t
glow=lambda x,y,rx,ry,col,a:np.array(col,np.float32)*(np.clip(1-np.hypot((xx-x)/rx,(yy-y)/ry),0,1)**2*a)[...,None]
def put(c,s,x,y,rim=None,rs=5,dirn=(-1,-1)):
    h,w=s.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h);S=s[y0-y:y1-y,x0-x:x1-x].copy();a=S[...,3:]/255
    if rim is not None:
        A=s[...,3];sh=np.zeros_like(A);dx,dy=dirn[0]*rs,dirn[1]*rs;M=np.float32([[1,0,-dx],[0,1,-dy]]);sh=cv2.warpAffine(A,M,(w,h));e=blur(np.clip(A-sh,0,255),1.6)[y0-y:y1-y,x0-x:x1-x,None]/255;S[...,:3]=scr(S[...,:3],np.array(rim,np.float32)*e)
    c[y0:y1,x0:x1]=c[y0:y1,x0:x1]*(1-a)+S[...,:3]*a;return c
# 背景：压暗、偏冷、稍微虚一点
b=np.asarray(Image.open('assets/hd/bg_final.webp').convert('RGB')).astype(np.float32);k=1.22;b=cv2.resize(b,(int(W*k),int(b.shape[0]*W*k/b.shape[1])),interpolation=cv2.INTER_CUBIC);c=b[40:40+H,120:120+W].copy();c=blur(c,2.6);g=c.mean(2,keepdims=True);c=(g*.35+c*.65)*np.array([.60,.66,.92])
c=scr(c,glow(1270,330,900,620,(92,84,220),.95));c=scr(c,glow(1240,250,420,330,(190,190,255),.6))
# 从云里漏下来的光
an=np.arctan2(yy+260,xx-1240);ray=np.clip(np.sin(an*31)+np.sin(an*53+1.3)-.7,0,2)*np.clip(1-np.hypot(xx-1240,yy+260)/1350,0,1);c=scr(c,np.array([120,130,230])*(blur(ray,5)*.34)[...,None])
# 黑龙：右翅膀出画
d=L('../img/v_kdragon.webp');n=int(d.shape[1]*.09);d[:,:n,3]*=np.linspace(0,1,n)**1.1;D=fit(d,1330);sm=blur(D[...,:3],1.3);D[...,:3]=np.clip(D[...,:3]+(D[...,:3]-sm)*.9,0,255);q=D[...,:3]/255;D[...,:3]=255*np.clip(q**1.12*1.22,0,1)*np.array([.93,.93,1.1]);D=np.clip(D,0,255)
dx=W-D.shape[1]+64;dy=-34;A=np.zeros((H,W),np.float32);y0=-dy;A[:H,dx:W]=D[y0:y0+H,:W-dx,3];c=scr(c,np.array([110,90,255])*(blur(A,46)/255*.75)[...,None]);c=put(c,D,dx,dy,(170,190,255),7,(-1,-1))
# 剑刃的反光
c=scr(c,glow(1840,400,190,26,(200,215,255),.0))
# 中间的雾，把龙脚收掉
f1=noise(520,170,1);m=np.clip((yy-700)/330,0,1)**1.3*np.clip(f1*2.3-.45,0,1);c=c*(1-m[...,None]*.9)+np.array([46,44,92])*m[...,None]*.9
# 地面：前面一道暗的石头坡
ed=978+14*np.sin(xx/170)+ (noise(260,900,3)-.5)*90+np.clip((xx-900)/1000,0,1)*60;gm=np.clip((yy-ed)/5,0,1)[...,None];st=noise(60,34,4,6);c=c*(1-gm)+(np.array([20,18,34])+np.array([46,42,70])*(st**2)[...,None]*np.clip(1-(yy-ed)/110,.15,1)[...,None])*gm;rimg=np.exp(-((yy-ed-2)/3.5)**2)*np.exp(-((xx-640)/330)**2);c=scr(c,np.array([255,170,80])*(rimg*.75)[...,None])
# 奶蛙：背后一团暖光
hh=585;hx=470;N=fit(L('../promo/adventure/nw.png'),int(hh/.985));box=np.argwhere(N[...,3]>20);t,l=box.min(0);bt,r=box.max(0);N=N[t:bt+1,l:r+1];N[...,3]=np.clip((blur(N[...,3],.8)-70)*1.6,0,255);hy=1004-N.shape[0]
c=scr(c,glow(hx+130,hy+300,470,420,(255,140,50),.62));sh=np.exp(-((xx-hx-140)/190)**2-((yy-1003)/14)**2);c*=(1-.75*sh)[...,None]
v=np.linspace(0,1,N.shape[0])[:,None,None];u=np.linspace(0,1,N.shape[1])[None,:,None];N[...,:3]*=(.84+.36*u)*(1.1-.32*v)*np.array([1.03,.94,.86]);N=np.clip(N,0,255);c=put(c,N,hx,hy,(170,185,255),5,(1,-1));
# 号角：去掉白边，朝龙斜着举，手盖在上面
hn=L('assets/hd/horn.webp')[:,::-1];hn[...,3]=cv2.erode(hn[...,3],np.ones((5,5)));hw=365;hn=fit(hn,int(hw*hn.shape[0]/hn.shape[1]));p=Image.fromarray(hn.astype('uint8')).rotate(24,Image.BICUBIC,expand=True);hn=np.asarray(p).astype(np.float32);hn[...,3]=np.clip((blur(hn[...,3],.7)-60)*1.5,0,255);nw,nh=N.shape[1],N.shape[0];X,Y=hx+int(nw*.42),hy+int(nh*.06);c=put(c,hn,X,Y,(255,220,150),3,(1,-1))
m=np.zeros(N.shape[:2],np.float32);cv2.ellipse(m,((nw*.80,nh*.50),(nw*.19,nh*.105),14),1,-1);m=blur(m,2);hd=N.copy();hd[...,3]*=m;c=put(c,hd,hx,hy)
mx,my=X+int(hn.shape[1]*.80),Y+int(hn.shape[0]*.27)
c=scr(c,glow(mx,my,230,230,(255,190,90),.8));c=scr(c,glow(mx,my,70,70,(255,245,210),.8))
# 声波：几道弧往龙那边推
for i,R0 in enumerate((118,176)):
    r0=np.hypot(xx-mx+60,yy-my-24);a=np.arctan2(yy-my-24,xx-mx+60);w=np.exp(-((r0-R0)/(2.4+i*.9))**2)*np.exp(-((a+.36)/.42)**2);c=scr(c,np.array([255,205,120])*(w*(.6-.25*i)+blur(w.astype(np.float32),9)*.6)[...,None])
# 火星和飘着的灰
em=np.zeros((H,W,3),np.float32)
for _ in range(170):
    x=rng.normal(700,420);y=H-rng.random()**.75*940;z=rng.random()**3;w=.35+rng.random()*.65;a=rng.normal(.95,.25);l=2+z*13;cv2.line(em,(int(x*8),int(y*8)),(int((x+np.cos(a)*l)*8),int((y-np.sin(a)*l)*8)),[255*w,(120+70*z)*w,40*w],1+int(z*2.4),cv2.LINE_AA,3)
em=blur(em,.8)*1.25
c=scr(c,np.clip(em+blur(em,7)*1.9,0,255))
f2=noise(620,120,2);m=np.clip((yy-960)/120,0,1)*np.clip(f2*2.1-.5,0,1)*.6;c=c*(1-m[...,None])+np.array([40,36,74])*m[...,None]
# 左上压暗给字，四角压暗
c*=(1-.52*np.exp(-((xx-420)/560)**2-((yy-250)/250)**2))[...,None];c*=(1-.5*np.clip(np.hypot((xx-W/2)/(W*.62),(yy-H/2)/(H*.66))-.62,0,1))[...,None]
# ---------- 字 ----------
F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',s,index=2)
def word(t,s,x,y,sp=0,wt=0):
    m=Image.new('L',(W,H));q=ImageDraw.Draw(m)
    for ch in t:q.text((x,y),ch,font=F(s),fill=255,stroke_width=wt,stroke_fill=255);x+=s+sp
    return np.asarray(m).astype(np.float32),x
def gold(c,m,y0,y1,dep=7):
    a=m/255;o=np.clip(blur(cv2.dilate(m,np.ones((dep*2+1,)*2)),2)/255*1.4,0,1);c=c*(1-.72*blur(cv2.dilate(m,np.ones((25,25))),16)[...,None]/255);c=scr(c,np.array([255,130,40])*(blur(m,30)/255*.5)[...,None]);c=c*(1-o[...,None])+np.array([26,12,10])*o[...,None]
    t=np.clip((yy-y0)/(y1-y0),0,1);P=[0,.42,.5,.56,1];C=np.array([[255,250,222],[250,206,112],[150,84,28],[236,176,78],[255,236,176]],np.float32);col=np.stack([np.interp(t,P,C[:,i]) for i in range(3)],-1).astype(np.float32)
    h=blur(m,3.2);gx=cv2.Sobel(h,-1,1,0,ksize=3);gy=cv2.Sobel(h,-1,0,1,ksize=3);col=col*(1+np.clip((gx*.5+gy)/230,-.45,.6))[...,None]+(noise(7,7,9,2)-.5)[...,None]*26;return c*(1-a[...,None])+np.clip(col,0,255)*a[...,None]
m,ex=word('勇者之歌',214,92,100,2,3)
# 斜着一刀：字上一条细口子，像被剑划过
ln=(yy-(300-(xx-92)*.16));cut=np.exp(-(ln/2.6)**2);m=m*(1-np.clip(cut*1.5,0,1));c=gold(c,m,150,360)
lm=np.exp(-(ln/1.6)**2)*np.clip(1-np.abs((xx-530)/540),0,1)**.8;c=scr(c,np.array([255,226,170])*(lm*.95+blur(lm.astype(np.float32),10)*.9)[...,None])
m2,e2=word('奶蛙',62,104,54,10,1);c=gold(c,m2,72,130,4)
bar=np.zeros((H,W),np.float32);cv2.line(bar,(int(e2)+14,98),(940,98),255,2,cv2.LINE_AA);bar*=np.clip((960-xx)/600,0,1);c=scr(c,np.array([240,190,100])*(bar/255)[...,None])
c=np.clip(c+(rng.random((H,W,1))-.5)*5,0,255).astype('uint8');o=sys.argv[1] if len(sys.argv)>1 else '../naiwa 11-20/naiwa-yongzhe-cover-v2.jpg';Image.fromarray(c).save(o,quality=94);print(o,os.path.getsize(o)//1024,'KB')
