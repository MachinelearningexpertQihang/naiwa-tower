"""奶蛙游戏厅 75 秒横屏：python3 film.py p 秒… → /tmp/hv/pv.jpg；python3 film.py r [段…]；配乐 music.py，合成 mix.py
素材：勇者之歌 /tmp/yf，哈基米 /tmp/hf2（NC=1），大乱斗/网球/数字门2/冒险队/讲历史 /tmp/rv/out，弹珠 /tmp/mf2，修仙传 /tmp/mid_treexian2_nc，星球扩张 /tmp/pf/v.mp4"""
import sys,os,json;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from kit import *
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');O='/tmp/hv/';os.makedirs(O,exist_ok=True);RV='/tmp/rv/out/'
cov={}
def C(k,h=None):
    if (k,h) not in cov:
        a=cv2.cvtColor(np.asarray(Image.open(R+f'hub/cover/h_{k}.webp').convert('RGB')),cv2.COLOR_RGB2BGR);cov[k,h]=a if h is None else cv2.resize(a,(round(1600*h/740),h),interpolation=cv2.INTER_AREA)
    return cov[k,h]
ALL='yongzhe hajimi brawl gates2 tennis adventure marble treexian history survivor tower unbox persona merge lottery cash gates poker pusher zhua pool jump'.split()
_wall=None
def wall(off,z=1.):
    """斜着的封面墙，三个方向交替跑"""
    global _wall
    h,g=250,22;w=round(1600*h/740);st=w+g
    if _wall is None:
        _wall=[]
        for r in range(6):
            L=[ALL[(r*7+j*3)%22] for j in range(8)];s=np.full((h+g,st*8,3),14,np.uint8)
            for j,k in enumerate(L):
                q=C(k,h).copy();m=np.zeros((h,w),np.uint8);cv2.rectangle(m,(18,0),(w-19,h),255,-1);cv2.rectangle(m,(0,18),(w,h-19),255,-1);[cv2.circle(m,p,18,255,-1) for p in((18,18),(w-19,18),(18,h-19),(w-19,h-19))];q[m==0]=14;s[g//2:g//2+h,j*st+g//2:j*st+g//2+w]=q
            _wall.append(s)
    big=np.full((6*(h+g),2700,3),14,np.uint8)
    for r,s in enumerate(_wall):
        x=int((off*(1 if r%2 else -1)*(1+.12*r)+r*170)%s.shape[1]);d=np.concatenate([s,s],1)[:,x:x+2700];big[r*(h+g):(r+1)*(h+g)]=d
    M=cv2.getRotationMatrix2D((1350,816),-9,1.02*z);M[0,2]+=960-1350;M[1,2]+=540-816;return cv2.warpAffine(big,M,(W,H),flags=cv2.INTER_LINEAR,borderValue=(14,14,14))
def tag(c,name,t,cap=None,ct=.35,pos='l'):
    """左下角：黄块游戏名 + 一句大字"""
    dim(c,760,H,.28);x=eo(t/.22);n=word(name,46,BK,slab=YL,pad=16);y=H-190 if cap else H-110;put(c,n,96+n.shape[1]/2-(1-x)*500,y,1,x)
    if cap and t>ct:
        w=word(cap,92,WH,st=9,dep=5);put(c,w,84+w.shape[1]/2,H-92,pop(t-ct,.45),min(1,(t-ct)*12))
    return c
def seq(L):
    """[(文件,起,长,速度)…] 接成一串帧"""
    o=[];t=0
    for p,a,d,*s in L:
        k=round((t+d)*30+1e-6)-len(o);t+=d;o+=clip(p,a,k/30,*(s or [1.]))
    return o
Y=lambda i,a,d:(f'/tmp/yf/v{i}.mp4',a,d)
def game(L,name,cap,ct=.35,zoom=None):
    def g(n):
        A=seq(L);assert len(A)==n,(name,len(A),n)
        for i,f in enumerate(A):
            c=f.copy() if f.shape[:2]==(H,W) else cv2.resize(f,(W,H))
            if zoom:
                q=zoom(i/n);M=np.float32([[q,0,(1-q)*W*.45],[0,q,(1-q)*H*.6]]);c=cv2.warpAffine(c,M,(W,H))
            yield wipe(tag(c,name,i/30,cap,ct),i)
    return g
def tri(P,caps):
    """三台竖屏并排，斜边，一拍进来一台"""
    def g(n):
        V=[seq(L) for L,_ in P];X=[0,640,1280];sl=46
        ms=[]
        for k in range(3):
            m=np.zeros((H,W),np.uint8);x0=X[k]-(400 if k==0 else 0);x1=X[k]+640+(400 if k==2 else 0);cv2.fillPoly(m,[np.int32([[x0+sl/2,0],[x1+sl/2,0],[x1-sl/2,H],[x0-sl/2,H]])],255,cv2.LINE_AA);ms.append(cv2.merge([m]*3))
        for i in range(n):
            t=i/30;c=np.full((H,W,3),(24,14,18),np.uint8)
            for k in range(3):
                u=t-k*.5
                if u<0:continue
                f=V[k][min(len(V[k])-1,i)];z=700/f.shape[1];q=cv2.resize(f,(700,round(f.shape[0]*z)),interpolation=cv2.INTER_AREA);dy=(q.shape[0]-H)//2;q=q[dy:dy+H];L=np.zeros((H,W,3),np.uint8);x=X[k]-30;a,b=max(0,x),min(W,x+700);L[:,a:b]=q[:,a-x:b-x]
                off=int((1-eo(u/.25))*H*(1 if k%2 else -1));m=ms[k]
                if off:M=np.float32([[1,0,0],[0,1,off]]);L=cv2.warpAffine(L,M,(W,H));m=cv2.warpAffine(m,M,(W,H))
                c=np.where(m>127,L,c)
            dim(c,740,H,.25)
            for k in range(3):
                u=t-k*.5
                if u<.12:continue
                if k:cv2.line(c,(X[k]+sl//2,0),(X[k]-sl//2,H),YL[::-1],6,cv2.LINE_AA)
                nm=word(P[k][1],38,BK,slab=YL,pad=13);put(c,nm,X[k]+320-10,H-196,pop(u-.12,.3));w=word(caps[k],84,WH,st=8,dep=5);put(c,w,X[k]+320-14,H-100,pop(u-.2,.5) if u>.2 else 0)
            yield wipe(c,i)
    return g
def intro(n):
    lg=cut(R+'hub/logo.webp',300);T=word('奶蛙游戏厅',230,YL,st=16,stc=(24,12,40),dep=12,sp=4)
    for i in range(n):
        t=i/30;v=2600*np.exp(-t*1.1)*1.0;off=2600/1.1*(1-np.exp(-t*1.1))*1.6+t*120;c=wall(off,1.25-.2*eo(t/2));ks=int(v/26*np.clip(1.2-t,0,1))|1
        if ks>3:c=cv2.blur(c,(ks,1))
        if t<.3:c=(c*(t/.3)).astype(np.uint8)
        if t>1.9:
            u=t-1.9;c=cv2.convertScaleAbs(c,alpha=1-.62*eo(u/.2));sh=int(16*np.exp(-u*9)*np.cos(u*60));put(c,lg,430+sh,520,pop(u,.8));put(c,T,1150+sh,540,1+1.6*np.exp(-u*16))
            if u<.1:c=cv2.addWeighted(c,.4,np.full_like(c,255),.6,0)
        yield c
FAST=[('jump','奶蛙跳动'),('persona','奶蛙人格测试'),('lottery','奶蛙彩票店'),('gates','数字门'),('cash','凑大钱'),('poker','奶蛙牌'),('zhua','抓奶蛙'),('pool','奶蛙池')]
def fast(n):
    for i in range(n):
        t=i/30;k=i//15
        if k<8:
            u=(i%15)/30;q=C(FAST[k][0]);z=H/740*(1.02+.10*np.exp(-u*9)+u*.05);cx=1600*.72 if FAST[k][0] not in('gates','pool','jump') else 1600*.66;M=np.float32([[z,0,W*.66-cx*z],[0,z,H/2-370*z]]);x1=1600*z+M[0,2]
            if x1<W:M[0,2]+=W-x1+2
            c=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);g=np.clip(np.linspace(.25,1.35,W),0,1)[None,:,None];c=(c*g).astype(np.uint8);s=230 if len(FAST[k][1])<5 else 176 if len(FAST[k][1])<6 else 150;w=word(FAST[k][1],s,WH if k%2 else YL,st=14,dep=9);put(c,w,90+w.shape[1]/2,H/2,1+.5*np.exp(-u*18),min(1,u*20+.4))
            if i%15==0:c=cv2.addWeighted(c,.55,np.full_like(c,255),.45,0)
        else:
            u=t-4;c=cv2.convertScaleAbs(wall(900*u+300,1.02),alpha=.42);put(c,word('二十多款',190,YL,st=14,dep=9),W/2,430,1+.9*np.exp(-u*16))
            if u>.5:put(c,word('点开就玩',190,WH,st=14,dep=9),W/2,680,1+.9*np.exp(-(u-.5)*16))
        yield c
CH=['sh:shield','mg','kn','kungfu','king','naiwa','hat','vamp','rainbow','coco','ninja']
def outro(n):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);an=np.arctan2(yy-620,xx-960);d=np.hypot(xx-960,yy-620);S=[(k,cut(R+f'brawl/img/{k}.webp')) for k in 'ninja general kn mg kungfu naiwa king hat rainbow coco frost'.split()];lg=cut(R+'hub/logo.webp',150)
    ht=[380,430,390,400,440,560,520,470,430,400,400];xs=np.linspace(110,1810,11)
    S=[(k,cv2.resize(s,(round(s.shape[1]*h/s.shape[0]),h),interpolation=cv2.INTER_AREA)) for (k,s),h in zip(S,ht)]
    for i in range(n):
        t=i/30;ray=.5+.5*np.sign(np.sin(an*12+t*.35));k=np.clip(1.15-d/1500,.2,1)[...,None];c=((np.array([120,34,74])*(1-ray[...,None]*.28)+np.array([60,40,40])*np.clip(1-d/620,0,1)[...,None])*k).clip(0,255).astype(np.uint8)
        for j in sorted(range(11),key=lambda j:ht[j]):
            u=t-.05*abs(j-5)
            if u<0:continue
            b=abs(np.sin(np.pi*(t*2+j*.5)))*26*(t<4.1)*1.;s=S[j][1];put(c,s,xs[j],1092-s.shape[0]/2-b+(1-eo(u/.3))*600)
        if t>.5:put(c,word('三连一次，永久解锁',104,WH,st=11,dep=7),W/2,150,pop(t-.5,.6),min(1,(t-.5)*12))
        if t>2:
            u=t-2;a=word('B站 搜',84,BK,slab=YL,pad=22);b=word('奶蛙游戏厅',112,BK,slab=WH,pad=22);w=a.shape[1]+b.shape[1]-60;e=eo(u/.2);put(c,a,W/2-w/2+a.shape[1]/2-(1-e)*400,335,1,e);put(c,b,W/2+w/2-b.shape[1]/2+(1-e)*400,335,1+.05*np.exp(-((t%1)*8)) if u>.3 else 1,e)
        if t>6.4:c=cv2.convertScaleAbs(c,alpha=max(0,1-(t-6.4)/.55))
        yield wipe(c,i)
rv=lambda g,a,d,s=1.:(RV+g+'.mp4',a,d,s);tx=lambda i,d:(f'/tmp/mid_treexian2_nc/{i}.mp4',.05,d)
import glob
def planet(n):
    A=clip('/tmp/pf/v.mp4',.4,n/30,(26.0-.4)*30/n);J=json.load(open('/tmp/pf/ev.json'))['len']
    for i,f in enumerate(A):
        c=f.copy();s=J[min(len(J)-1,int((.4+i*(26.0-.4)/n)*30))];w=word(s,104,WH,st=10,dep=5,sk=0);put(c,w,70+w.shape[1]/2,120);yield wipe(tag(c,'奶蛙星球扩张',i/30,'从一颗蛋，长到整个宇宙',.5),i)
Y2=lambda i,a,d:(f'/tmp/yf2/v{i}.mp4',a,d)
FIRE=[Y2(10,0,1),Y(15,0,1),Y2(20,.45,1),Y2(11,0,.5),Y(16,0,.5)]+[Y(24+k,0,(7+k%2)/30) for k in range(8)] # 勇者之歌只要打得最猛的（用户 12-25 11:18）
def wide(L,name,cap,z,y0):
    """旧横屏片子：去掉上下黑边和烧在底下的旧字"""
    def g(n):
        A=seq(L);assert len(A)==n,(name,len(A),n)
        for i,f in enumerate(A):
            q=z+.05*i/n;M=np.float32([[q,0,(1-q)*W/2],[0,q,-y0*q]]);yield wipe(tag(cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_CUBIC),name,i/30,cap,.3),i)
    return g
TW=os.path.join(R,'promo/naiwa-tower-6.4-trailer.mp4');PU=os.path.join(R,'promo/naiwa-pusher-trailer.mp4')
SC=[(4,intro),
(6,game(FIRE,'奶蛙勇者之歌','27 个首领',.4)),
(8,game([('/tmp/hf2/v0.mp4',.1,2.5),('/tmp/hf2/v6.mp4',.1,1.5),('/tmp/hf2/v7.mp4',.9,2),('/tmp/hf2/v12.mp4',1.2,2)],'哈基米大乱斗','3D 猫打架')),
(6,game([rv('brawl2',.3,2.5),rv('brawl2',3.2,1.75),rv('brawl2',6.2,1.75)],'奶蛙大乱斗','15 只奶蛙',zoom=lambda u:1.04+.05*u)),
(8,planet),
(8,tri([([rv('gates2',5.6,3),rv('gates2',16.6,5)],'奶蛙数字门 2'),([rv('tennis',5.0,3),rv('tennis',19.6,5)],'奶蛙网球'),([rv('adventure',7,3),rv('adventure',17,5)],'奶蛙冒险队')],['挡大军','打网球','守塔'])),
(8,tri([([('/tmp/mf2/v1.mp4',.1,3.2),('/tmp/mf2/v2.mp4',0,1.6),('/tmp/mf2/v6.mp4',0,1.6),('/tmp/mf2/v2.mp4',0,1.6)],'奶蛙弹珠赛跑'),([tx(3,1.2),tx(4,1.2),tx(5,1.2),tx(7,1.2),tx(9,1.2),tx(5,1.2),tx(4,.8)],'奶蛙星空修仙传'),([rv('history',3.0,8,.48)],'奶蛙讲历史')],['赛跑','修仙','看历史'])),
(4,wide([(TW,7.3,2.1),(TW,14.6,1.2),(TW,8.6,.7)],'奶蛙之塔','卡牌爬塔',1.39,96)),
(4,wide([(PU,7.4,1),(PU,14.9,1.5),(PU,17.4,1.5)],'奶蛙推币机','推金币',1.27,115)),
(6,tri([([rv('surv2',0,3),rv('surv2',3.3,3)],'奶蛙幸存者'),([rv('merge2',.2,6)],'奶蛙挤挤乐'),([rv('unbox2',.2,6)],'奶蛙卡牌铺')],['割草','合成','打牌'])),
(6,fast),(7,outro)]
if __name__=='__main__':
    T0=np.cumsum([0]+[d for d,_ in SC]);assert T0[-1]==75,T0
    if sys.argv[1]=='p':
        I=[]
        for x in map(float,sys.argv[2:]):
            k=int(np.searchsorted(T0,x,'right')-1);d,f=SC[k];q=int((x-T0[k])*30)
            for i,c in enumerate(f(d*30)):
                if i==q:I.append(cv2.resize(c,(640,360),interpolation=cv2.INTER_AREA));cv2.imwrite(O+'one.jpg',c);break
        while len(I)%3:I.append(I[0]*0)
        cv2.imwrite(O+'pv.jpg',np.vstack([np.hstack(I[i:i+3]) for i in range(0,len(I),3)]))
    else:
        import time
        for k in(map(int,sys.argv[2:]) if len(sys.argv)>2 else range(len(SC))):
            a=time.time();d,f=SC[k];write(O+f's{k}.mp4',f(d*30),d*30);print(k,f'{time.time()-a:.0f} 秒',flush=True)
