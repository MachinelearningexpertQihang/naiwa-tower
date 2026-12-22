"""数字门 2 口播片合成：python3 film.py p（预览拼图）| r a|b（出上/下半段）。镜头 /tmp/gv/*.mp4，口播 /tmp/v/g2.*"""
import cv2,numpy as np,json,subprocess,sys,math,glob
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1);W,H=1080,1920;ROOT='/home/claude/naiwa-tower/';T=json.load(open('/tmp/v/g2.json'));END=round(T[-1][1]+1.25,2);FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
cl=lambda x,a=0,b=1:max(a,min(b,x));eo=lambda x:1-(1-cl(x))**3;eb=lambda x:1+2.70158*(cl(x)-1)**3+1.70158*(cl(x)-1)**2
NOSUB=len(sys.argv)>1 and sys.argv[1]=='n';YE=(255,218,60);WH=(255,255,255)
def text(t,sz,fill,st=0,sc=(26,16,20),pad=24):
    f=ImageFont.truetype(FB,sz,index=2);b=f.getbbox(t,stroke_width=st);im=Image.new('RGBA',(b[2]-b[0]+pad*2,b[3]-b[1]+pad*2),(0,0,0,0));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,font=f,fill=fill,stroke_width=st,stroke_fill=sc);a=np.array(im);return a[...,2::-1].copy(),a[...,3].copy()
def put(f,q,cx,cy,s=1,al=1,rot=0):
    im,m=q;h,w=im.shape[:2];M=cv2.getRotationMatrix2D((w/2,h/2),rot,s);R=int(math.hypot(w,h)*s/2)+2 if rot else 0;bw,bh=(2*R,2*R) if rot else (max(2,int(w*s)),max(2,int(h*s)));M[0,2]+=bw/2-w/2;M[1,2]+=bh/2-h/2;o=cv2.warpAffine(im,M,(bw,bh),flags=cv2.INTER_LINEAR);a=cv2.warpAffine(m,M,(bw,bh));x,y=int(cx-bw/2),int(cy-bh/2);x0,y0,x1,y1=max(0,x),max(0,y),min(f.shape[1],x+bw),min(f.shape[0],y+bh)
    if x1<=x0 or y1<=y0 or al<=0:return
    A=(a[y0-y:y1-y,x0-x:x1-x].astype(np.float32)*al/255)[...,None];r=f[y0:y1,x0:x1];f[y0:y1,x0:x1]=(r*(1-A)+o[y0-y:y1-y,x0-x:x1-x]*A).astype(np.uint8)
class Clip:
    def __init__(s,k):s.c=cv2.VideoCapture(f'/tmp/gv/{k}.mp4');s.n=int(s.c.get(7));s.i=-1;s.f=None
    def at(s,t):
        i=int(cl(t*30,0,s.n-1))
        if i<s.i:s.c.set(1,i);s.i=i-1
        while s.i<i:
            q=s.c.read()[1]
            if q is not None:s.f=q
            s.i+=1
        return s.f
C={};clip=lambda k:C.setdefault(k,Clip(k));full=lambda f:cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC)
t=[x[0]-.07 for x in T]
def seq(a,b,L):
    k=(b-a)/sum(d for _,d in L);o=[];x=a
    for n,d in L:o.append((x,x+d*k,n));x+=d*k
    return o
SH=seq(0,t[1],[('ad1',1.8),('ad2',1.6),('ad3',1.7)])+[(t[1],t[2],'fake'),(t[2],t[3],'hero')]+seq(t[3],t[4],[('item',1.45),('g1',.5),('g2',.5),('g3',.55),('g4',1.3)])+seq(t[4],t[5],[('gate',1.9),('flood',2.1)])+[(t[5],t[6],'horde')]+seq(t[6],t[7],[('b0',.58),('b1',.58),('b2',.58),('b3',.58),('b4',.8)])+[(t[7],END,'end')]
SUB=[["刷抖音 刷视频号","你是不是总被","这种小游戏广告骗进去"],["点开来玩","根本不是那个游戏！"],["所以我们","真的把它做出来了！"],["左边打道具","单管炮一路升级","变成黄金大炮！"],["右边穿过门","一只变九只","九只变一大片！"],["可你只顾着升级","红蛙大军","就压到脸上了！"],["四十关 五个大首领","还有无尽模式！"],["奶蛙数字门 2","B站搜 奶蛙游戏厅"]]
S=[]
for (a,b),q in zip(T,SUB):
    n=[len(x.replace(' ',''))+.6 for x in q];x=a
    for i,(w,k) in enumerate(zip(q,n)):d=(b-a)*k/sum(n);S.append((x,x+d,text(w,68,YE if i==len(q)-1 else WH,10)));x+=d
BIG={'g1':('双管炮',WH),'g2':('四管炮',(214,170,255)),'g3':('九管炮',(255,170,80)),'g4':('黄金巨炮',YE),'gate':('×9',(140,200,255)),'flood':('×99',YE),'b0':('赤纹将军',(255,120,100)),'b1':('礼帽先生',(205,160,255)),'b2':('霜晶',(170,230,255)),'b3':('骸骨主教',(235,235,170)),'b4':('奶蛙大魔王',(255,90,110))}
BT={k:text(v[0],{'gate':250,'flood':270,'g4':190}.get(k,150),v[1],20) for k,v in BIG.items()}
# ---- 手机壳里的「广告」 ----
PW,PH=720,1280
def rmask(w,h,r):m=Image.new('L',(w,h),0);ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255);return np.array(m)
def pill(w,h,c,t_,sz,fc=WH):im=Image.new('RGB',(w,h),c);d=ImageDraw.Draw(im);f=ImageFont.truetype(FB,sz,index=2);d.text((w/2,h/2-2),t_,font=f,fill=fc,anchor='mm');return np.array(im)[...,::-1].copy(),rmask(w,h,h//2)
BTN=pill(560,112,(38,200,90),'立即下载',54);TAG=pill(96,48,(70,70,76),'广告',26);AT=[text(x,56,c,9) for x,c in(('99% 的人过不了第 3 关',YE),('根本停不下来！',WH),('我妈都玩到第 500 关了',YE))]
def screen(k,u):
    f=clip(k).at(u).copy();f=cv2.resize(f,(PW,PH));i=int(k[2])-1;put(f,AT[i],PW/2,190,1+.03*math.sin(u*9));put(f,TAG,66,60);put(f,BTN,PW/2,PH-110,1+.045*math.sin(u*11));return f
FR=[cv2.imread(ROOT+f'img/{k}.webp',cv2.IMREAD_UNCHANGED) for k in('naiwa','c1','c2','c3','c4','bx','dm')];FR=[q for q in FR if q is not None and q.shape[2]==4]
def board():
    f=np.full((PH,PW,3),(214,190,150),np.uint8);cv2.rectangle(f,(0,0),(PW,170),(180,130,80),-1);put(f,text('无聊消消乐  第 1 关',46,WH,6),PW/2,96);R=np.random.RandomState(5);n=6;c=108;x0=(PW-n*c)//2
    for j in range(8):
        for i in range(n):
            x,y=x0+i*c,230+j*c;cv2.rectangle(f,(x+4,y+4),(x+c-4,y+c-4),(236,224,206),-1);q=FR[R.randint(len(FR))];s=84/max(q.shape[:2]);q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);put(f,(q[...,:3].copy(),q[...,3].copy()),x+c/2,y+c/2)
    return f
BD=board();X=np.zeros((620,620,4),np.uint8);[cv2.line(X,p,q,(40,40,235,255),88,cv2.LINE_AA) for p,q in(((90,90),(530,530)),((530,90),(90,530)))];XS=(X[...,:3].copy(),cv2.max(X[...,3],0));NO=text('货不对板',150,(255,80,70),20)
FM=(np.full((PH+44,PW+44,3),(26,22,24),np.uint8),rmask(PW+44,PH+44,92));SM=rmask(PW,PH,72)
def bgof(f):return cv2.convertScaleAbs(cv2.resize(cv2.GaussianBlur(cv2.resize(f,(108,192)),(0,0),4),(W,H)),alpha=.42)
def phone(f,sc,s=1,cx=W/2,cy=830,rot=0):put(f,FM,cx,cy,s,1,rot);put(f,(sc,SM),cx,cy,s,1,rot)
LG=cv2.imread(ROOT+'gates2/img/logo.webp',cv2.IMREAD_UNCHANGED);LG=(LG[...,:3].copy(),LG[...,3].copy());T1=text('奶蛙',230,YE,26,(42,18,22));T2=text('数字门 2',230,WH,26,(42,18,22));q0=text('B站 搜',76,WH);q1=text('奶蛙游戏厅',98,(24,44,66))
def frame(x):
    s=next((q for q in SH if q[0]<=x<q[1]),SH[-1]);a,b,k=s;u=x-a;d=b-a
    if k[:2]=='ad':
        sc=screen(k,u*clip(k).n/30/d);i=SH.index(s);e=eo(u/.2)
        if i>0 and e<1:p=SH[i-1][2];o=screen(p,99);y=int(PH*e);sc=np.vstack([o[y:],sc[:y]])
        f=bgof(clip(k).at(u));phone(f,sc,.9+.1*eb(x/.3) if x<.3 else 1,rot=1.2*math.sin(x*2.2))
        if a==SH[2][0] and d-u<.32:cv2.circle(f,(int(W/2+60),1360),int(60+150*(1-(d-u)/.32)),WH,7,cv2.LINE_AA)
    elif k=='fake':
        f=bgof(BD);v=u-d*.42;sh=(1-cl(v/.25))*26 if v>0 else 0;sc=BD.copy()
        if v>0:g=cv2.cvtColor(sc,cv2.COLOR_BGR2GRAY);sc=cv2.convertScaleAbs(cv2.merge([g,g,g]),alpha=.62)
        z=1+.06*eo(u/.15)-.06;phone(f,sc,z,W/2+sh*math.sin(x*90),830+sh*math.cos(x*77),1.2*math.sin(x*2.2))
        if v>0:put(f,XS,W/2,760,2.6-1.6*eo(v/.13),cl(v/.05),6);
        if v>.16:put(f,NO,W/2,1090,1.9-.9*eo((v-.16)/.13),cl((v-.16)/.05),-6)
        if d-u<.16:z=(1-(d-u)/.16);M=np.float32([[1+z,0,-W/2*z],[0,1+z,-H*.43*z]]);f=cv2.warpAffine(f,M,(W,H));f=cv2.addWeighted(f,1-z*.8,np.full_like(f,255),z*.8,0)
    else:
        c=clip(k);f=full(c.at(u*(c.n/30)/d if k not in('end','flood') else u if k=='end' else .55+u*(c.n/30-.55)/d));z=1+(.16 if k in('hero','g4','flood') else .08)*max(0,1-u/.2)**2
        if z>1.002:f=cv2.warpAffine(f,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H))
        w=.13 if k=='hero' else .07
        if u<w:f=cv2.addWeighted(f,1,np.full_like(f,255),.75*(1-u/w),0)
        if k in BT and u>.03:
            y={'gate':420,'flood':420}.get(k,1330 if k[0]=='b' else 400);y=400 if k[0]=='b' and False else y;put(f,BT[k],W/2,y,1.9-.9*eo((u-.03)/.12),cl((u-.03)/.05),-5)
        if k=='end':
            f=cv2.convertScaleAbs(f,alpha=.9);e=eb(u/.3);put(f,T1,W/2-120,330,.4+.6*e,cl(u/.06));put(f,LG,W/2+270,310,(.4+.6*e)*1.0,cl(u/.06),-6);put(f,T2,W/2,590,.4+.6*eb((u-.12)/.3),cl((u-.12)/.06));u2=x-S[-1][0]+.05
            if u2>0:
                y=int(H-430*eo(u2/.22));cv2.rectangle(f,(0,y),(W,H),(48,30,24),-1);h=74;cy=y+250;x0,x1=110,970
                for xx in(x0+h,x1-h):cv2.circle(f,(xx,cy),h,WH,-1,cv2.LINE_AA)
                cv2.rectangle(f,(x0+h,cy-h),(x1-h,cy+h),WH,-1);put(f,q0,W/2,y+100);cv2.circle(f,(x0+88,cy-7),24,(208,127,31),9,cv2.LINE_AA);cv2.line(f,(x0+105,cy+10),(x0+125,cy+30),(208,127,31),10,cv2.LINE_AA);m=q1[1].copy();m[:,int(m.shape[1]*cl((u2-.15)/.7)):]=0;put(f,(q1[0],m),W/2+40,cy)
    if x<S[-2][0] and not NOSUB:
        for x0,x1,q in S:
            if x0<=x<x1:put(f,q,W/2,1640,.82+.18*eb((x-x0)/.12))
    return f
if __name__=='__main__':
    if sys.argv[1]=='p':
        q=[.4,1.9,2.6,4,5,5.6,6.4,7,7.45,7.7,8.6,10,10.8,11.5,12.2,12.6,13.2,14.2,15,16.2,17,18.4,19,20.5,21.9,22.5,23.1,23.7,24.4,25.2,25.7,26.3,28,29.8];o=[cv2.resize(frame(v),(190,338),interpolation=cv2.INTER_AREA) for v in q if v<END];o+=[np.zeros_like(o[0])]*(36-len(o));cv2.imwrite('/tmp/gv/p.jpg',np.vstack([np.hstack(o[i:i+12]) for i in(0,12,24)]));print(END,[(round(a,2),round(b,2),k) for a,b,k in SH])
    else:
        n=int(END*30);h=n//2;r=range(int(7.55*30),int(22.2*30)) if NOSUB else range(h) if sys.argv[2]=='a' else range(h,n);p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','/tmp/gv/ns.mp4' if NOSUB else f'/tmp/gv/x_{sys.argv[2]}.mp4'],stdin=subprocess.PIPE)
        for i in r:p.stdin.write(frame(i/30).tobytes())
        p.stdin.close();assert p.wait()==0
