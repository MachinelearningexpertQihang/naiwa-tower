"""星球扩张封面：python3 tools/make_cover.py h|v|i（横 1920×1080、竖 1080×1920、无字图标 1024）[输出.jpg]。标题都在中间安全区里（横裁 4:3、竖裁 3:4 不切字）　大图在 img_hd/（1300 宽），工具函数抄自 shengsi/tools/make_cover.py"""
from PIL import Image,ImageDraw,ImageFilter,ImageFont
import numpy as np,cv2,os,sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));
MODE=sys.argv[1] if len(sys.argv)>1 else 'h'
P=dict(h=dict(W=1920,H=1080,FX=1370,FY=560,OR=[(540,150),(720,215),(1010,320)],nh=1240,ny=44,gal=(1500,-150,560)),
 v=dict(W=1080,H=1920,FX=540,FY=1230,OR=[(400,125),(500,185),(690,275)],nh=1150,ny=752,gal=(560,560,520)),
 i=dict(W=1024,H=1024,FX=512,FY=560,OR=[(400,120),(520,170),(660,230)],nh=1220,ny=78,gal=(560,-60,460)))[MODE]
W,H=P['W'],P['H'];rng=np.random.default_rng(7);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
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

IM=lambda k,h,rot=0:(lambda a:np.asarray(Image.fromarray(fit(a,h).astype('uint8')).rotate(rot,Image.BICUBIC,expand=True)).astype(np.float32))(L(('img_hd/' if os.path.exists(f'img_hd/{k}.webp') else 'img/')+k+'.webp'))
# 深空：左冷右暖
t=xx/W;c=np.stack([10+34*t,12+16*t,40+34*t],-1).astype(np.float32);n=noise(900,620,1);n2=noise(520,420,2);n3=noise(260,220,3)
c=scr(c,np.array([70,60,190])*(np.clip(n*2.4-.75,0,1)**1.5)[...,None]*.95);c=scr(c,np.array([210,70,120])*(np.clip(n2*2.4-.95,0,1)**1.6*np.clip(t*1.4-.2,0,1))[...,None]*.9);c*=(1-.55*np.clip(n3*2.6-1.25,0,1))[...,None]
st=np.zeros((H,W),np.float32)
for _ in range(1500):
    x,y=rng.integers(0,W),rng.integers(0,H);q=rng.random()**7;cv2.circle(st,(int(x),int(y)),1 if q<.55 else 2,float(70+185*q),-1,cv2.LINE_AA)
c=scr(c,(st+blur(st,3)*1.6)[...,None]*np.array([.92,.95,1.05]))
FX,FY=P['FX'],P['FY']
g=IM('milky',P['gal'][2],-14);g[...,3]*=.8;c=scr(c,0*c);G=np.zeros((H,W,3),np.float32);put(G,g,*P['gal'][:2]);c=scr(c,G*.75)
c=scr(c,glow(FX,FY,900,820,(255,150,60),.85));c=scr(c,glow(FX,FY-60,520,520,(255,215,140),.8))
an=np.arctan2(yy-FY,xx-FX);ray=np.clip(np.sin(an*23)+np.sin(an*41+1.3)-.6,0,2)*np.clip(1-np.hypot(xx-FX,yy-FY)/1250,0,1);c=scr(c,np.array([255,190,110])*(blur(ray.astype(np.float32),4)*.2)[...,None])
TL=-13*np.pi/180;OR=P['OR']
def orb(c,front):
    m=np.zeros((H,W),np.float32)
    for a,b in OR:
        p=[]
        for k in range(241):
            th=(0 if front else np.pi)+np.pi*k/240;X,Y=a*np.cos(th),b*np.sin(th);p.append([(FX+X*np.cos(TL)-Y*np.sin(TL))*8,(FY+90+X*np.sin(TL)+Y*np.cos(TL))*8])
        cv2.polylines(m,[np.int32(p)],False,255,3 if front else 2,cv2.LINE_AA,3)
    return scr(c,np.array([255,220,160])*((m/255*.8+blur(m,6)/255*1.1)*(1 if front else .6))[...,None])
def at(o,deg):
    a,b=OR[o];th=deg*np.pi/180;X,Y=a*np.cos(th),b*np.sin(th);return FX+X*np.cos(TL)-Y*np.sin(TL),FY+90+X*np.sin(TL)+Y*np.cos(TL)
def pl(c,k,h,o,deg,rot=0,dim=1,off=(0,0)):
    s=IM(k,h,rot);x,y=at(o,deg);x+=off[0];y+=off[1];dx,dy=FX-x,FY-y;d=np.hypot(dx,dy)+1
    hh,ww=s.shape[:2];Y,X=np.mgrid[0:hh,0:ww];l=((X-ww/2)*dx+(Y-hh/2)*dy)/d/(h/2);s[...,:3]*=np.clip(.82+.42*l,.34,1.28)[...,None]*dim;s=np.clip(s,0,255);return put(c,s,int(x-ww/2),int(y-hh/2),(255,205,140),max(3,h//70),(np.sign(dx)*min(1,abs(dx)/d*1.4),np.sign(dy)*min(1,abs(dy)/d*1.4)))
c=orb(c,0)
BACK=dict(h=[('neptune',74,2,205),('mars',92,1,300),('venus',66,0,236),('uranus',80,2,318)],v=[('neptune',84,1,196),('mars',104,1,318),('venus',64,0,238),('uranus',76,2,232)],i=[('mars',110,0,322),('neptune',90,0,205)])[MODE]
for k,h_,o_,d_ in BACK:c=pl(c,k,h_,o_,d_,dim=.88)
# 奶蛙：撑满画面，下半身出画
N=L('../promo/adventure/nw.png');box=np.argwhere(N[...,3]>20);t0,l0=box.min(0);b0,r0=box.max(0);N=fit(N[t0:b0+1,l0:r0+1],P['nh']);N[...,3]=np.clip((blur(N[...,3],.8)-70)*1.6,0,255);nx,ny=FX-N.shape[1]//2+6,P['ny']
A=np.zeros((H,W),np.float32);A[ny:min(H,ny+N.shape[0]),nx:nx+N.shape[1]]=N[:H-ny,:,3];c=scr(c,np.array([255,190,90])*(blur(A,40)/255*.8)[...,None])
v=np.linspace(0,1,N.shape[0])[:,None,None];N[...,:3]*=(1.08-.26*v)*np.array([1.04,.97,.88]);N=np.clip(N,0,255);c=put(c,N,nx,ny,(255,235,190),6,(-1,-1));c=put(c,N*np.array([1,1,1,0]),nx,ny)
c=orb(c,1)
FRONT=dict(h=[('earth',250,0,122,0),('moon',66,2,76,0),('jupiter',220,1,62,0),('saturn',270,2,150,-8)],v=[('saturn',220,2,70,-8),('jupiter',250,1,30,0),('earth',290,0,140,0),('moon',70,2,120,0)],i=[('earth',330,0,138,0),('jupiter',230,0,30,0)])[MODE]
for k,h_,o_,d_,r_ in FRONT:c=pl(c,k,h_,o_,d_,r_)
em=np.zeros((H,W,3),np.float32)
for _ in range(90):
    x,y=rng.normal(FX,W*.25),rng.normal(FY+60,300);z=rng.random()**4;cv2.circle(em,(int(x*8),int(y*8)),int((1+z*4)*8),[255,205,120],-1,cv2.LINE_AA,3)
c=scr(c,em*.55+blur(em,6)*1.1)
c*=(1-(.42*np.exp(-((xx-560)/560)**2-((yy-330)/270)**2) if MODE=='h' else .45*np.exp(-((xx-540)/620)**2-((yy-430)/250)**2) if MODE=='v' else 0*xx))[...,None];c*=(1-.45*np.clip(np.hypot((xx-W/2)/(W*.62),(yy-H/2)/(H*.66))-.66,0,1))[...,None]
# ---------- 字 ----------
F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',s,index=2)
def word(t,s,x,y,sp=0,wt=0,sk=.12):
    m=Image.new('L',(W,H));q=ImageDraw.Draw(m);X=x
    for ch in t:q.text((X,y),ch,font=F(s),fill=255,stroke_width=wt,stroke_fill=255);X+=s+sp
    return cv2.warpAffine(np.asarray(m).astype(np.float32),np.float32([[1,-sk,sk*(y+s*.6)],[0,1,0]]),(W,H))
def title(c,t,s,x,y,sp):
    m=word(t,s,x,y,sp,3);o=np.clip(blur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29))),1),0,255)/255;sh=blur(np.roll(o,16,0),14);c=c*(1-.6*sh[...,None]);c=c*(1-o[...,None])+np.array([38,16,58])*o[...,None]
    for k in range(9,0,-1):
        a=np.roll(m,k,0)[...,None]/255;c=c*(1-a)+np.array([176-k*4,78-k*2,18])*a
    u=np.clip((yy-y-s*.18)/(s*1.0),0,1)[...,None];col=np.where(u<.52,np.array([255,252,222])*(1-u/.52)+np.array([255,214,86])*u/.52,np.array([255,190,40])*(1-(u-.52)/.48)+np.array([255,232,130])*(u-.52)/.48);a=m[...,None]/255;c=c*(1-a)+col*a
    e=np.clip(m-np.roll(m,4,0),0,255)[...,None]/255;return scr(c,np.array([255,255,240])*e*.9)
def line(c,t,s_,x,y):
    m=word(t,s_,x,y,3,0,.12);o=blur(cv2.dilate(m,np.ones((9,9))),3)[...,None]/255;c=c*(1-o*.75)+np.array([20,12,44])*o*.75;a=m[...,None]/255;return c*(1-a)+np.array([255,240,205])*a
if MODE=='h':c=title(c,'奶蛙',168,252,150,4);c=title(c,'星球扩张',168,252,346,2);c=line(c,'从一颗蛋，长到整个宇宙',44,262,578)
if MODE=='v':c=title(c,'奶蛙',216,320,216,6);c=title(c,'星球扩张',216,98,446,4);c=line(c,'从一颗蛋，长到整个宇宙',54,212,756) if 0 else c
c=np.clip(c+rng.normal(0,1.6,c.shape),0,255);o=sys.argv[2] if len(sys.argv)>2 else '../naiwa 11-20/naiwa-planet-'+dict(h='cover',v='cover-vertical',i='icon')[MODE]+'.jpg';Image.fromarray(c.astype('uint8')).save(o,quality=93,subsampling=0);print(o)
