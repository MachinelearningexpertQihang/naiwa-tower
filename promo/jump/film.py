"""奶蛙跳动商业片 30 秒竖屏：python3 film.py p 秒 秒 …（拼图预览）| r 起帧 止帧 出.mp4
素材：/tmp/jf/s*.mp4 = 以前的宣传片，cov/ = 120 张官方封面，ui_*.png = ui.cjs 截的真界面"""
import cv2,numpy as np,sys,math,subprocess
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1);W,H=1080,1920;R='/home/claude/naiwa-tower/';J='/tmp/jf/';FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
cl=lambda x,a=0.,b=1.:max(a,min(b,x));eo=lambda x:1-(1-cl(x))**3;ei=lambda x:cl(x)**3;io=lambda x:(lambda x:x*x*(3-2*x))(cl(x));eb=lambda x:1+2.70158*(cl(x)-1)**3+1.70158*(cl(x)-1)**2
YE=(255,214,32);WH=(255,255,255);BK=(18,12,14);RS=np.random.RandomState(4)
def text(t,sz,fill=WH,st=0,sc=BK,pad=30,sk=0):
    f=ImageFont.truetype(FB,sz,index=2);b=f.getbbox(t,stroke_width=st);im=Image.new('RGBA',(b[2]-b[0]+pad*2,b[3]-b[1]+pad*2),(0,0,0,0));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,font=f,fill=fill,stroke_width=st,stroke_fill=sc)
    if sk:w,h=im.size;im=im.transform((int(w+h*sk),h),Image.AFFINE,(1,sk,-h*sk,0,1,0),Image.BICUBIC)
    a=np.array(im);return a[...,2::-1].copy(),a[...,3].copy()
def put(f,q,cx,cy,s=1,al=1,rot=0,sx=1,sy=1):
    if al<=0 or s<=0:return
    im,m=q;h,w=im.shape[:2];r=math.radians(rot);c,n=math.cos(r)*s,math.sin(r)*s;A=np.float32([[c*sx,-n*sy,0],[n*sx,c*sy,0]]);bw=int(abs(c*sx)*w+abs(n*sy)*h)+4;bh=int(abs(n*sx)*w+abs(c*sy)*h)+4;A[0,2]=bw/2-A[0,0]*w/2-A[0,1]*h/2;A[1,2]=bh/2-A[1,0]*w/2-A[1,1]*h/2
    x,y=int(cx-bw/2),int(cy-bh/2);x0,y0,x1,y1=max(0,x),max(0,y),min(f.shape[1],x+bw),min(f.shape[0],y+bh)
    if x1<=x0 or y1<=y0:return
    A[0,2]-=x0-x;A[1,2]-=y0-y;z=(x1-x0,y1-y0);o=cv2.warpAffine(im,A,z,flags=cv2.INTER_LINEAR);a=cv2.warpAffine(m,A,z)
    if al<1:a=cv2.convertScaleAbs(a,alpha=al)
    r=f[y0:y1,x0:x1];a3=cv2.merge([a,a,a]);cv2.add(cv2.multiply(r,255-a3,scale=1/255),cv2.multiply(o,a3,scale=1/255),dst=r)
def rgba(p,h=None,flip=0):
    a=cv2.imread(p,-1)
    if h:a=cv2.resize(a,None,fx=h/a.shape[0],fy=h/a.shape[0],interpolation=cv2.INTER_AREA if h<a.shape[0] else cv2.INTER_CUBIC)
    if flip:a=a[:,::-1]
    return a[...,:3].copy(),a[...,3].copy()
def glow(f,x,y,rad,c,a=1.):
    if a<=0:return
    s=8;g=np.zeros((H//s,W//s,3),np.uint8);cv2.circle(g,(int(x/s),int(y/s)),max(1,int(rad/s*.55)),tuple(int(v*a) for v in c),-1);g=cv2.GaussianBlur(g,(0,0),max(1,rad/s*.3));cv2.add(f,cv2.resize(g,(f.shape[1],f.shape[0])),dst=f)
def rays(t,c1,c2,n=14,cx=W/2,cy=H*.5):
    s=4;f=np.zeros((H//s,W//s,3),np.uint8);f[:]=c1
    for i in range(n):a=t*.35+i*2*math.pi/n;b=a+math.pi/n;L=700;cv2.fillConvexPoly(f,np.int32([[cx/s,cy/s],[cx/s+L*math.cos(a),cy/s+L*math.sin(a)],[cx/s+L*math.cos(b),cy/s+L*math.sin(b)]]),c2,cv2.LINE_AA)
    return cv2.resize(cv2.GaussianBlur(f,(0,0),1),(W,H))
def shake(f,k,t):
    if k<.5:return f
    return cv2.warpAffine(f,np.float32([[1.03,0,-.015*W+k*math.sin(t*83)],[0,1.03,-.015*H+k*math.cos(t*71)]]),(W,H),borderMode=cv2.BORDER_REFLECT)
white=lambda f,a:cv2.addWeighted(f,1-cl(a),np.full_like(f,255),cl(a),0) if a>.01 else f
class Clip:
    def __init__(s,k):s.c=cv2.VideoCapture(f'{J}s{k}.mp4');s.i=-9;s.f=None
    def at(s,t):
        i=int(t*30)
        if i<s.i or i>s.i+40:s.c.set(1,i);s.i=i-1
        while s.i<i:
            q=s.c.read()[1]
            if q is not None:s.f=q
            s.i+=1
        return s.f
import glob
class Seq:
    def __init__(s,n):s.F=sorted(glob.glob(f'{J}r_{n}/*.jpg'));s.M={}
    def at(s,t):
        n=len(s.F);i=int(t*30);z=1
        if n<20:z=1+.10*t;i=int(t*8)
        i=i%(2*n-2);i=i if i<n else 2*n-2-i
        if i not in s.M:s.M[i]=cv2.imread(s.F[i])
        f=s.M[i]
        if z>1:h,w=f.shape[:2];f=cv2.warpAffine(f,np.float32([[z,0,w/2*(1-z)],[0,z,h*.5*(1-z)]]),(w,h))
        return f
C={k:Clip(k) for k in range(7)};C.update({k:Seq(k) for k in('ski','soft','skate','bad','travel')});PW,PH=780,1560
VIG=np.ones((PH,1),np.float32)
for y in range(PH):VIG[y]=1-max(.62*cl((190-y)/130),.80*cl((y-900)/560))
VIG=cv2.merge([np.repeat((VIG*255).astype(np.uint8),PW,1)]*3)
# 画面裁法：网球要补掉自带字幕；横屏的取中间
def grab(k,t):
    n=k[0] if isinstance(k,tuple) else k
    f=C[n].at(t)
    if n==3:
        h=f.shape[0];y0,y1=int(h*.785),int(h*.862);f=f.copy();a=cv2.GaussianBlur(f[y0-8:y0-7],(151,1),0)[0].astype(np.float32);b=cv2.GaussianBlur(f[y1+7:y1+8],(151,1),0)[0].astype(np.float32);u=np.linspace(0,1,y1-y0)[:,None,None];f[y0:y1]=(a*(1-u)+b*u).astype(np.uint8)
    if n==5:f=f[0:1080,698:1212]
    if n==6:f=f[60:1000,700:1170]
    if n in(0,4,'soft','bad'): # 横屏的：中间一条完整画面，上下是它自己的虚化
        if n in(0,4):f=f[70:1010] if n==0 else f[40:1040]
        b=cv2.resize(cv2.GaussianBlur(cv2.resize(f,(39,78)),(0,0),4),(PW,PH),interpolation=cv2.INTER_CUBIC);b=cv2.convertScaleAbs(b,alpha=.6);w=f.shape[1];f=f[:,int(w*.09):int(w*.91)];h=int(f.shape[0]*PW/f.shape[1]);b[660-h//2:660-h//2+h]=cv2.resize(f,(PW,h),interpolation=cv2.INTER_AREA if w>PW else cv2.INTER_CUBIC);return b
    s=max(PW/f.shape[1],PH/f.shape[0]);f=cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC);x=(f.shape[1]-PW)//2;return f[:PH,x:x+PW]
UI={}
def ui(k):
    if k not in UI:
        a=cv2.imread(f'{J}ui_{k}.png',-1);b,m=a[...,:3].copy(),a[...,3].copy();UI[k]=(b,m)
    return UI[k]
TOP,NAV=130,1456
def over(f,k,y0,y1,dy=0,al=1):
    b,m=ui(k);a,z=max(0,y0-dy),min(PH,y1-dy)
    if z<=a:return
    r=f[a:z];q=m[a+dy:z+dy];q=cv2.merge([q,q,q])
    if al<1:q=cv2.convertScaleAbs(q,alpha=al)
    cv2.add(cv2.multiply(r,255-q,scale=1/255),cv2.multiply(b[a+dy:z+dy],q,scale=1/255),dst=r)
A_=dict(ten='AECc2IuFKREHd62h',bra='brawl',adv='naiwaadventure',zhu='zhua-nai-wa',tow='nai-wa-zhi-ta',sur='suivivor',mer='jijile',ski='naiwa-ski',soft='naiwa-softbody',skate='naiwa-skate-escape',bad='naiwa-badminton',trav='TravelMilkyFrog')
# 刷的顺序：(界面, 片源, 片源起点, 这一屏开始滑进来的时刻)
NW=rgba(R+'promo/brawl/nw.png')
F=[('nw',None,0,0),('ten',3,24.0,5.0),('ski','ski',0,6.0),('skate','skate',0,7.0),('bad','bad',0,8.5),('soft','soft',0,9.0),('bra',0,8.6,9.5),('zhu',2,14.6,9.8),('trav','travel',0,10.05),('sur',5,10.0,10.3),('mer',6,14.0,10.5),('tow',4,7.0,10.7),('adv',1,10.35,10.9)]
TAP=11.75;LIKE=7.55
PLAY=[('adv',1,11.25,TAP),('ski','ski',.2,13.5),('zhu',2,15.0,14.5)]
def nwpage(t):
    f=cv2.resize(rays(t,(20,150,250),(60,205,255)),(PW,PH));put(f,NW,PW/2,1010,.86,1,2*math.sin(t*26));return f
def page(i,t):
    k,s,o,t0=F[i]
    if k=='nw':return nwpage(t)
    return cv2.multiply(grab(s,o+max(0,t-t0)),VIG,scale=1/255)
def screen(t,pages=F):
    """手机里：上下滑的信息流；返回画面和滑动速度"""
    if t>=TAP+.15:
        i=max(j for j in range(len(PLAY)) if j==0 or t>=PLAY[j][3]);k,s,o,t0=PLAY[i];f=grab(s,min(12.72,o+max(0,t-t0)*.8) if i==0 else o+max(0,t-t0)).copy();v=0
        if i and t<t0+.24:
            u=io((t-t0)/.24);p=PLAY[i-1];g=grab(p[1],min(12.72,p[2]+(t-p[3])*.8) if i==1 else p[2]+t-p[3]);y=int(PH*u);f=np.vstack([g[y:],f[:y]]);v=1-abs(2*u-1)
        if v>.05:f=cv2.blur(f,(1,int(90*v)+1))
        f[NAV:]=0;over(f,'play',NAV,PH);a=1-cl((t-TAP-.15)/.2)
        if a>0:over(f,'naiwaadventure',TOP,NAV,-int(260*(1-a)),a);over(f,'naiwaadventure',NAV,PH,0,a)
        return f
    i=max(j for j in range(len(F)) if j==0 or t>=F[j][3]);d=min(.3,(F[i+1][3]-F[i][3])*.7 if i+1<len(F) else .3);u=io((t-F[i][3])/d) if i else 1
    if u<1:
        y=int(PH*u);a,b=page(i-1,t),page(i,t)
        for g,j in((a,i-1),(b,i)):
            if F[j][0]!='nw':over(g,'liked' if F[j][0]=='skate' and t>LIKE+.12 else A_[F[j][0]],TOP,NAV)
        f=np.vstack([a[y:],b[:y]]);v=(1-abs(2*u-1))*.3/d
        if v>.05:f=cv2.blur(f,(1,int(70*v)+1))
    else:
        f=page(i,t).copy()
        if F[i][0]!='nw':over(f,'liked' if F[i][0]=='skate' and t>LIKE+.12 else A_[F[i][0]],TOP,NAV)
    k=A_.get(F[i][0],'brawl')
    if i:f[NAV:]=0;over(f,k,0,TOP);over(f,k,NAV,PH)
    else:
        a=cl((t-4.5)/.3)
        if a>0:f[NAV:]=(f[NAV:]*(1-a)).astype(np.uint8);over(f,k,0,TOP,0,a);over(f,k,NAV,PH,0,a)
    return f
def mkheart(c):
    k=np.zeros((600,600),np.uint8);u=np.linspace(0,2*math.pi,200);P=np.stack([300+15.5*16*np.sin(u)**3,280-15.5*(13*np.cos(u)-5*np.cos(2*u)-2*np.cos(3*u)-np.cos(4*u))],1).astype(np.int32);a=np.zeros((600,600,3),np.uint8);a[:]=(16,10,20);cv2.fillPoly(k,[P],255);m=cv2.dilate(k,np.ones((37,37)));a[k>0]=c;cv2.ellipse(a,(190,190),(50,34),-35,0,360,(255,255,255),-1,cv2.LINE_AA);return cv2.resize(a,(200,200),interpolation=cv2.INTER_AREA),cv2.resize(cv2.GaussianBlur(m,(5,5),0),(200,200),interpolation=cv2.INTER_AREA)
HEART=[mkheart(c) for c in((32,214,255),(106,220,127),(120,235,255))]
def rm(w,h,r):m=Image.new('L',(w,h),0);ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255);return np.array(m)
B=22;FR=np.zeros((PH+2*B,PW+2*B,3),np.uint8);FR[:]=(30,26,26);FM=rm(PW+2*B,PH+2*B,96);SM=rm(PW,PH,78);ed=cv2.subtract(FM,cv2.erode(FM,np.ones((7,7))));FR[ed>90]=(150,140,135);HOLE=cv2.merge([SM]*3)
def phone(f,sc,cx,cy,s=1,rot=0,tilt=0):
    g=FR.copy();r=g[B:B+PH,B:B+PW];cv2.add(cv2.multiply(r,255-HOLE,scale=1/255),cv2.multiply(sc,HOLE,scale=1/255),dst=r);h,w=g.shape[:2];c,n=math.cos(math.radians(rot)),math.sin(math.radians(rot));P=[]
    for x,y in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)):
        a=math.radians(tilt);X,Z=x*math.cos(a),x*math.sin(a);k=s*2600/(2600+Z);X,Y=X*k,y*k;P.append((cx+X*c-Y*n,cy+X*n+Y*c))
    M=cv2.getPerspectiveTransform(np.float32([(0,0),(w,0),(w,h),(0,h)]),np.float32(P));o=cv2.warpPerspective(g,M,(W,H),flags=cv2.INTER_AREA);a=cv2.warpPerspective(FM,M,(W,H));a=cv2.merge([a]*3);sh=cv2.resize(cv2.GaussianBlur(cv2.resize(a,(135,240)),(0,0),6),(W,H));f=cv2.subtract(f,cv2.convertScaleAbs(np.roll(sh,40,0),alpha=.45));return cv2.add(cv2.multiply(f,255-a,scale=1/255),cv2.multiply(o,a,scale=1/255)),M
# 触点：发光的圆点，划的时候拖一条光尾（用户 12-23 00:25：画的手太怪，会劝退人，不要手）
def mkdot():
    y,x=np.mgrid[-150:150,-150:150].astype(np.float32);d=np.sqrt(x*x+y*y);a=np.clip(66-d,0,1)*.80+np.clip(1-abs(d-84)/5,0,1)*.9+np.exp(-np.clip(d-66,0,None)/26)*.30*(d>66);c=np.zeros((300,300,3),np.float32);c[:]=(120,226,255);c[d<67]=(255,255,255);return c.astype(np.uint8),(np.clip(a,0,1)*255).astype(np.uint8)
DOT=mkdot()
def finger(f,x,y,al=1,s=1.,tail=None):
    if al<=0:return
    if tail is not None and abs(tail[1]-y)>12:
        o=np.zeros((H//4,W//4,3),np.uint8);n=22
        for k in range(n):q=k/(n-1);cv2.circle(o,(int((tail[0]+(x-tail[0])*q)/4),int((tail[1]+(y-tail[1])*q)/4)),max(1,int((6+58*q)*s/4)),tuple(int(v*q*q*al*.75) for v in(70,205,255)),-1,cv2.LINE_AA)
        cv2.add(f,cv2.resize(cv2.GaussianBlur(o,(0,0),2.5),(W,H)),dst=f)
    put(f,DOT,x,y,s,al)
at=lambda M,x,y:cv2.perspectiveTransform(np.float32([[[x+B,y+B]]]),M)[0,0]
TX={}
def slam(f,key,t,t0,t1,cx,cy,sz,c=YE,st=22,rot=-4,sk=.12):
    if not t0<=t<t1:return
    if key not in TX:TX[key]=text(key,sz,c,st,sk=sk)
    u=t-t0;o=cl((t1-t)/.1);j=(1-cl((u-.1)/.25))*10 if u>.1 else 0;w=TX[key][0].shape[1];s=min(1,1040/w)*(2.3-1.3*eo(u/.12))*(1+.03*u)*(1+.4*(1-o));put(f,TX[key],cx+j*math.sin(t*95),cy+j*math.cos(t*77),s,cl(u/.05)*o,rot)
def bgblur(sc,t):
    q=cv2.resize(sc,(68,121));q=cv2.GaussianBlur(q,(0,0),7);return cv2.convertScaleAbs(cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC),alpha=.62)
# —— 封面墙 ——
COV=[cv2.imread(f'{J}cov/{i:03d}.webp') for i in range(120)];OD=RS.permutation(120);CW,CH=250,188;GC,GR=8,15;SM1=rm(240,180,18);WALL=np.zeros((GR*CH,GC*CW,3),np.uint8);WALL[:]=(16,12,12);T24=[]
for n in range(120):
    q=cv2.resize(COV[OD[n]],(240,180),interpolation=cv2.INTER_AREA);x,y=(n%GC)*CW+5,(n//GC)*CH+4;a=SM1[...,None]/255.;WALL[y:y+180,x:x+240]=(q*a+WALL[y:y+180,x:x+240]*(1-a)).astype(np.uint8);T24.append(cv2.resize(q,(28,21),interpolation=cv2.INTER_AREA))
BIGW=np.vstack([WALL,WALL]);BIGW=np.hstack([BIGW,BIGW]);MIP=[BIGW]
for _ in range(2):MIP.append(cv2.pyrDown(MIP[-1]))
def wall(cx,cy,z,rot):
    L=0 if z>.6 else 1 if z>.33 else 2;k=2**L;r=math.radians(rot);c,n=math.cos(r)*z*k,math.sin(r)*z*k;x,y=cx/k,cy/k;return cv2.warpAffine(MIP[L],np.float32([[c,-n,W/2-c*x+n*y],[n,c,H/2-n*x-c*y]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
# —— 120 张封面拼成一只奶蛙 ——
tw,th=28,21;FHh=1500;_n=rgba(R+'promo/brawl/nw.png',FHh);fw=_n[0].shape[1];MO=[]
for j in range(FHh//th):
    for i in range(fw//tw):
        a=_n[1][j*th:(j+1)*th,i*tw:(i+1)*tw].mean()
        if a>110:c=_n[0][j*th:(j+1)*th,i*tw:(i+1)*tw].reshape(-1,3).mean(0);MO.append((i,j,c))
Mi=np.zeros((FHh,fw,3),np.uint8);Ma=np.zeros((FHh,fw),np.uint8);TL=[]
for n,(i,j,c) in enumerate(MO):
    q=T24[(n*7)%120].astype(np.float32);g=q.mean((0,1));q=np.clip((q-g)*.55+c,0,255);q=(q*.9+c*.1).astype(np.uint8);TL.append(q);Mi[j*th:j*th+th-1,i*tw:i*tw+tw-1]=q[:th-1,:tw-1];Ma[j*th:j*th+th-1,i*tw:i*tw+tw-1]=255
RD=RS.rand(len(MO),4);MX=W/2-fw/2;MY=1060-FHh/2
def tiles(f,fn):
    for n,(i,j,c) in enumerate(MO):
        x,y,s=fn(n,MX+i*tw+tw/2,MY+j*th+th/2);q=TL[n]
        if s!=1:q=cv2.resize(q,(max(2,int(tw*s)),max(2,int(th*s))))
        h,w=q.shape[:2];x,y=int(x-w/2),int(y-h/2);x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
        if x1>x0 and y1>y0:f[y0:y1,x0:x1]=q[y0-y:y1-y,x0-x:x1-x]
KG=rgba(R+'brawl/img/king.webp',1120);HT=rgba(R+'brawl/img/hat.webp',1120,1);CR=[rgba(R+f'brawl/img/{k}.webp',560,i%2) for i,k in enumerate(('kungfu','coco','rainbow','kn','ninja','archer'))]
SHD=[(RS.rand()*W,RS.rand()*H,RS.randn(),RS.rand()) for _ in range(46)]
def shards(f,u,c=(40,34,34)):
    for x,y,r,q in SHD:
        dx,dy=x-W/2,y-H*.5;L=math.hypot(dx,dy)+1;k=1+u*5.2;px,py=W/2+dx*k,H*.5+dy*k+900*u*u;z=(60+q*150)*(1+u*1.6);a=r*3+u*9*r;P=[[px+z*math.cos(a+o)*m,py+z*math.sin(a+o)*m] for o,m in((0,1),(2.2,.8),(3.9,.7))];cv2.fillConvexPoly(f,np.int32(P),tuple(int(v*(.5+q)) for v in c),cv2.LINE_AA);cv2.polylines(f,[np.int32(P)],1,(150,190,220),2,cv2.LINE_AA)
LOGO=[text('奶蛙',330,YE,34,(20,14,10),sk=.1),text('跳动',330,WH,34,(20,14,10),sk=.1)];SR_=text('B站 搜',64,WH);SN_=text('奶蛙跳动',84,(24,26,36));CP=text('游戏归各自作者所有',34,(190,190,196));MARK=rgba(R+'jump/img/logo.webp',300)
SW=[(F[i][3]) for i in range(1,len(F))]+[13.5,14.5]
def swfinger(f,M,t,low=0):
    """每次翻页时手指从下往上带一下"""
    n=[s for s in SW if s-.22<=t<s+.42]
    if not n:return
    s=n[-1];g=min([abs(s-q) for q in SW if q!=s]);d=.2 if g>.5 else .13;u=(t-s+d*.35)/(d*1.7)
    if s in(13.5,14.5):y0,y1=1500,980
    else:y0,y1=1120,430
    e=eo(u);y=y0+(y1-y0)*e;x,yy=at(M,390,y);q=at(M,390,y0+(y1-y0)*eo(u-.55));al=cl((t-s+.2)/.09)*(1-cl((u-.95)/.55));finger(f,x,yy,al,1,q)
def frame(t):
    if t<2.5: # 黑场，手指按住
        f=np.zeros((H,W,3),np.uint8);sc=np.zeros((PH,PW,3),np.uint8);b=max(math.exp(-((t-h)*9)**2) if t<h else math.exp(-(t-h)*4) for h in(.25,1.05,1.75));sc[:]=(10,8,8);pr=cl((t-.55)/.15);up=ei((t-2.2)/.3)
        y=int(PH*up)
        if y:sc[PH-y:]=(255,255,255)
        z=1+.05*io(t/2.2)+.12*up;j=(2+10*cl((t-1.5)/.7))*(t>.7);f,M=phone(f,sc,W/2+j*math.sin(t*90)*.4,1010+j*math.cos(t*77)*.4,.98*z,2*math.sin(t*1.3));x0,y0=at(M,430,1010-560*up);glow(f,W/2,1010,900,(70,130,190),.10+.22*b)
        if pr:
            glow(f,x0,y0,260+160*b,(40,190,255),.55*pr+.4*b)
            for k in range(3):
                r=((t-.6)*1.1+k/3)%1
                if t>.6:o=np.zeros_like(f);cv2.circle(o,(int(x0),int(y0)),int(60+r*330),tuple(int(v*(1-r)*.7) for v in(70,205,255)),5,cv2.LINE_AA);f=cv2.add(f,o)
        slam(f,'别划走',t,.95,2.3,W/2,560,230,WH,0,0,0)
        finger(f,x0,y0,pr,(1.9-.9*eo(pr))*(1+.12*b),at(M,430,1010) if up>0 else None);return white(f,cl((t-2.38)/.12))
    if t<4.6: # 炸开，奶蛙大笑
        u=t-2.5;f=rays(t,(18,140,245),(70,214,255));glow(f,W/2,900,800,(120,220,255),.6);s=2.3-1.05*eo(u/.22)+.05*u;q=4*math.sin(t*34)*math.exp(-u*.6);put(f,NW,W/2+20,1500-60*abs(math.sin(t*17)),s*.92,1,q,1+.03*math.sin(t*34),1-.03*math.sin(t*34))
        if u<.9:shards(f,u)
        slam(f,'我做了个',t,2.85,3.4,W/2,360,220,WH,26);slam(f,'只能玩',t,3.4,4.62,W/2-30,250,210,WH,26);slam(f,'奶蛙游戏',t,3.55,4.62,W/2,480,265,YE,30);slam(f,'的某音',t,3.95,4.62,W/2+20,1620,300,WH,32,4)
        f=shake(f,34*math.exp(-u*5)+16*math.exp(-abs(t-3.95)*9)*(t>3.95),t);f=white(f,1-u/.16)
        if t>4.35:
            k=eo((t-4.35)/.25);g=bgblur(nwpage(t),t);g,_=phone(g,cv2.resize(f,(PW,PH)),W/2,1085-125*(1-k),1.4-.42*k,-3*k,0);f=g
        return f
    if t<15.5: # 手机里一直刷
        sc=screen(t);f=bgblur(sc,t);bt=(t*2)%1;s=.98+.018*math.exp(-bt*6);rot=-3+2.2*math.sin(t*1.7);tl=13*math.sin(t*1.15+.6);cy=1085
        v=[x for x in SW if x<=t]
        if v and t<11.5:k=math.exp(-(t-v[-1])*8);cy-=46*k;s*=1+.03*k;rot+=2.5*k*(1 if len(v)%2 else -1)
        if 9.4<t<10.9:s*=1+.08*io((t-9.4)/1.2);tl*=1.6
        if t>TAP:s*=1.06
        if t>=10.9 and t<TAP:s*=1.08-.08*eo((t-10.9)/.25)+.05*io((t-11.2)/.5)
        f,M=phone(f,sc,W/2,cy,s,rot,tl)
        if (t<TAP-.6 or t>12.9) and not LIKE-.4<t<LIKE+.78:swfinger(f,M,t)
        if LIKE-.4<t<LIKE+.78: # 双击冒爱心
            x,y=at(M,390,660);dn=max(math.exp(-((t-LIKE+.12)*22)**2),math.exp(-((t-LIKE-.06)*22)**2));p=eo((t-LIKE+.4)/.2);o=ei((t-LIKE-.45)/.32);finger(f,x,y,max(.0,dn) if t<LIKE+.2 else (1-cl((t-LIKE-.06)/.25))*.9,1.25-.3*dn);v=t-LIKE
            if v>0:
                put(f,MARK,x+14*math.sin(v*22),y-150-190*eo(v/.8),(.5+.9*eb(v/.22))*(1+.25*v),1-cl((v-.6)/.3),-12+24*v)
                for k in range(16):
                    a=-math.pi/2+(k-7.5)*.23;r=(320+k*67%260)*eo(v/.7);put(f,HEART[k%3],x+r*math.cos(a)*1.0,y-80+r*math.sin(a)+260*v*v,(.35+(k*37%10)*.07)*eb(v/.18),1-cl((v-.55)/.35),(k*53%60)-30)
                if v<.35:cv2.circle(f,(int(x),int(y)),int(40+380*eo(v/.35)),(110,225,255),max(1,int(16*(1-v/.35))),cv2.LINE_AA)
        if TAP-.75<t<TAP+.4: # 点「开始玩」
            x,y=at(M,360,1400);p=cl((t-TAP+.55)/.4);p=eo(p);o=ei((t-TAP-.1)/.3);finger(f,x,y,p*(1-cl((t-TAP-.08)/.2)),1.5-.5*cl((t-TAP+.14)/.12))
            if t>TAP:u=(t-TAP)/.4;cv2.circle(f,(int(x),int(y)),int(40+520*eo(u)),(110,225,255),max(1,int(22*(1-u))),cv2.LINE_AA);glow(f,x,y,420,(90,220,255),1-u)
        T3=lambda k,a,b,z,c:slam(f,k,t,a,b,W/2,165,z,c,26,-3)
        T3('往上一划',5.0,5.97,215,WH);T3('换一个游戏',6.0,6.97,190,YE);T3('双击，喜欢！',7.2,8.45,190,WH);T3('网友做的也有',8.5,9.45,170,YE);T3('根本停不下来',9.5,10.97,170,WH);T3('不用下载',11.0,TAP,215,WH);T3('点了就玩！',TAP+.05,13.45,200,YE);T3('不好玩？',13.5,14.45,215,WH);T3('划走！',14.5,15.5,250,YE)
        e=max([math.exp(-(t-x)*10) for x in SW+[TAP] if x<=t] or [0]);f=shake(f,(9 if t<9.4 else 14)*e,t)
        if t<4.75:f=white(f,.0)
        if t>15.25:z=1+1.2*ei((t-15.25)/.25);f=cv2.warpAffine(f,np.float32([[z,0,W/2*(1-z)],[0,z,1000*(1-z)]]),(W,H));f=white(f,ei((t-15.25)/.25)*.8)
        return f
    if t<20.6: # 封面墙 → 拼成奶蛙
        u=t-15.5;z=2.9*math.pow(.36/2.9,io(u/1.7)) if u<1.7 else .36-.02*(u-1.7);cx,cy=1500+120*math.sin(u*.8),2100-60*u;f=wall(cx,cy,z,-14+9*io(u/2));dk=io((t-17.0)/.4)*.52+io((t-18.4)/.4)*.33
        if u<1.7:v=abs(math.log(.36/2.9))*(6*u/1.7*(1-u/1.7))/1.7;f=cv2.addWeighted(f,.6,cv2.warpAffine(f,np.float32([[1+.03*v,0,-.015*v*W],[0,1+.03*v,-.015*v*H]]),(W,H)),.4,0)
        f=cv2.convertScaleAbs(f,alpha=1-dk);n=int(120*io((t-15.7)/1.3))
        if t<17.0 and n:k='%d'%n;TX.setdefault('n'+k,text(k,420,YE,40));put(f,TX['n'+k],W/2,900,1+.05*math.sin(t*60))
        if 17.0<=t<18.6:slam(f,'120 款',t,17.0,18.55,W/2,900,400,YE,40,-5)
        if t>=18.4:
            a=cl((t-18.4)/.15);glow(f,W/2,1060,900,(50,170,240),.5*a)
            if t<19.5:
                def mv(n,x,y):
                    r=RD[n];p=io((t-18.4-r[0]*.45)/.55);ox=(n*37%W);oy=(n*91%H);an=(1-p)*(2+r[1]*2.5);dx,dy=(ox-x)*(1-p),(oy-y)*(1-p);return x+dx*math.cos(an)-dy*math.sin(an),y+dx*math.sin(an)+dy*math.cos(an),1+(1-p)*1.8*r[2]
                tiles(f,mv)
            else:
                w=t-19.5;q=.05*math.exp(-((w*2)%1)*4);lg=math.sin(t*36)*(w>.0);put(f,(Mi,Ma),W/2,1060+FHh*q/2,1,1,1.6*lg,1+q,1-q)
                slam(f,'全是奶蛙',t,19.5,20.6,W/2,215,250,WH,28)
        f=shake(f,26*math.exp(-(t-17)*6)*(t>=17)+24*math.exp(-(t-19.5)*7)*(t>=19.5),t);f=white(f,1-u/.12) if u<.12 else f;return white(f,.8*math.exp(-(t-17)*14)) if t>=17 and t<17.3 else white(f,.7*math.exp(-(t-19.5)*14)) if 19.5<=t<19.8 else f
    if t<24.5: # 对冲
        u=t-20.6;hit=23.5;f=np.zeros((H,W,3),np.uint8);g=np.zeros((H//4,W//4,3),np.uint8);cv2.fillPoly(g,[np.int32([[0,0],[W//4,0],[0,H//4+90]])],(150,30,70));cv2.fillPoly(g,[np.int32([[W//4,0],[W//4,H//4],[0,H//4],[0,H//4-0]])],(24,18,150));f=cv2.resize(cv2.GaussianBlur(g,(0,0),3),(W,H))
        for k in range(26):
            y=(k*173+t*2600*(1 if k%2 else -1))%2300-150;x=(k*397)%W;cv2.line(f,(int(x),int(y)),(int(x-60),int(y+260)),(190,120,255) if x<W/2 else (110,120,255),3,cv2.LINE_AA)
        A,Bb=eb((t-20.85)/.3),eb((t-21.6)/.3);c=ei((t-23.0)/.5);af=cl((t-hit)/.12)
        P_=eo((t-hit)/.3)*(t>hit);hx,hy=-460+745*A+130*c-170*P_,640+150*c-90*P_;kx,ky=1540-745*Bb-130*c+170*P_,1330-150*c+90*P_;br=8*math.sin(t*19)
        if t>21.55:put(f,KG,kx,ky+br,.92,1,-6-14*c+14*af)
        if t>20.8:put(f,HT,hx,hy-br,.88,1,6+14*c-14*af)
        slam(f,'礼帽先生',t,21.0,21.6,W/2+60,1420,210,(214,160,255),26);slam(f,'奶蛙大魔王',t,21.75,22.4,W/2,1735,200,(255,96,84),26)
        slam(f,'今晚',t,22.45,23.45,W/2,1700,300,WH,34,-6)
        if t>=hit:
            v=t-hit;glow(f,W/2,980,1200,(200,235,255),1.2*math.exp(-v*4))
            for k in range(40):a=k*2.4;r=(300+k%7*150)*eo(v/.4)+120*v;x,y=W/2+r*math.cos(a),980+r*math.sin(a);cv2.line(f,(int(x),int(y)),(int(x+70*math.cos(a)),int(y+70*math.sin(a))),(120,230,255),7,cv2.LINE_AA)
            slam(f,'别想睡了',t,hit+.05,24.5,W/2,1660,275,YE,34,-6)
        f=shake(f,46*math.exp(-(t-hit)*5)*(t>=hit)+18*math.exp(-abs(t-21.05)*8)*(t>21.05)+18*math.exp(-abs(t-21.8)*8)*(t>21.8),t)
        if u<.55:
            s0=u;o=f.copy()
            tiles(o,lambda n,x,y:(W/2+(x-W/2)*(1+s0*7*(0.4+RD[n][0])),1000+(y-1000)*(1+s0*7*(.4+RD[n][1]))+900*s0*s0,1+s0*5*RD[n][2]));f=o
        f=white(f,1.1*math.exp(-(t-hit)*11)) if t>=hit else f;return white(f,ei((t-24.25)/.25))
    # 片名：手机还在刷
    u=t-24.5;f=rays(t,(14,14,18),(24,34,44),14,W/2,1150);glow(f,W/2,1120,760,(30,150,220),.55);bt=u*2;src=[F[j] for j in(2,1,3,4,7,6,8,12)]
    def pg(i):
        k,s,o,_=src[i%len(src)];g=cv2.multiply(grab(s,o+.2+(t*1.0)%.6),VIG,scale=1/255);over(g,A_[k],TOP,NAV);return g
    per=.75;i=int(u/per);q=io((u-i*per)/.26);g=pg(i)
    if i and q<1:p=pg(i-1);y=int(PH*q);g=np.vstack([p[y:],g[:y]]);v=1-abs(2*q-1);g=cv2.blur(g,(1,int(70*v)+1))
    k=A_[src[i%len(src)][0]];g[NAV:]=0;over(g,k,0,TOP);over(g,k,NAV,PH);hop=lambda ph:abs(math.sin((u*2+ph)*math.pi))
    for n,(x,y,s) in enumerate(((70,1080,.95),(1010,1080,.95),(120,1500,1.1),(970,1500,1.1))):
        e=eb((u-.35-n*.06)/.3);h=hop(n*.5);put(f,CR[n],x+(1-e)*(-500 if x<W/2 else 500),y-110*h,s,1,(7 if x<W/2 else -7)*(h-.5),1+.05*(1-h),1-.06*(1-h))
    e=eb((u-.12)/.32);f,M=phone(f,g,W/2,1185+900*(1-e),.60*(1+.02*math.exp(-((u*2)%1)*6)),3*math.sin(t*1.9),9*math.sin(t*1.4))
    if i:
        w=(u-i*per)/.26
        if w<1.5:x,y=at(M,390,1150-760*eo(w));finger(f,x,y,1-cl((w-.95)/.5),.7,at(M,390,1150-760*eo(w-.5)))
    z=.2+.8*eb(u/.25);j=(1-cl(u/.4))*16;put(f,LOGO[0],285+j*math.sin(t*90),330,z*.80,cl(u/.05),-5);put(f,LOGO[1],785-j*math.sin(t*80),355,z*.80*(1 if u>.12 else 0),1,-5)
    w=eb((u-1.0)/.3)
    if u>1.0:
        y=int(1790+260*(1-w));cv2.rectangle(f,(110,y-68),(970,y+68),(255,255,255),-1);cv2.circle(f,(110,y),68,(255,255,255),-1,cv2.LINE_AA);cv2.circle(f,(970,y),68,(255,255,255),-1,cv2.LINE_AA);cv2.circle(f,(480-64,y-6),24,(60,50,44),9,cv2.LINE_AA);cv2.line(f,(480-46,y+12),(480-28,y+30),(60,50,44),11,cv2.LINE_AA);r=(0,161,251)[::-1];cv2.rectangle(f,(110,y-68),(345,y+68),(32,214,255),-1);cv2.circle(f,(110,y),68,(32,214,255),-1,cv2.LINE_AA);TX.setdefault('sr',text('B站 搜',64,(30,22,10)));put(f,TX['sr'],215,y);put(f,SN_,700,y);put(f,CP,W/2,1893,.9,cl((u-1.4)/.3))
    f=shake(f,30*math.exp(-u*6),t);f=white(f,1-u/.2) if u<.2 else f
    return cv2.convertScaleAbs(f,alpha=cl((30-t)/.3)) if t>29.7 else f
if __name__=='__main__':
    if sys.argv[1]=='p':
        L=[cv2.resize(frame(float(x)),(270,480),interpolation=cv2.INTER_AREA) for x in sys.argv[2:]]
        while len(L)%8:L.append(L[0]*0)
        cv2.imwrite(J+'pv.jpg',np.vstack([np.hstack(L[i:i+8]) for i in range(0,len(L),8)]),[1,88])
    else:
        a,b=int(sys.argv[2]),int(sys.argv[3]);p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',sys.argv[4]],stdin=subprocess.PIPE)
        for i in range(a,b):p.stdin.write(frame(i/30).tobytes())
        p.stdin.close();p.wait()
