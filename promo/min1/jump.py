"""奶蛙跳动一分钟（竖屏、只有字幕）：python3 jump.py p 秒…（拼图）| r（出片）。先跑 jump_ui.cjs
画面 = 真界面（透明底）叠在各游戏以前录的干净实机上：/tmp/rv/out/*.mp4，网友的游戏是 /tmp/jf/r_*（真网页录的）"""
import cv2,numpy as np,sys,os,glob,subprocess as sp,wave
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));O='/tmp/m1/jump/';RV='/tmp/rv/out/';W,H=1080,1920;FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';YE,WH=(255,214,32),(255,255,255)
cl=lambda x,a=0.,b=1.:max(a,min(b,x));io=lambda x:(lambda x:x*x*(3-2*x))(cl(x));eb=lambda x:1+2.70158*(cl(x)-1)**3+1.70158*(cl(x)-1)**2
class V:
    def __init__(s,f):s.c=cv2.VideoCapture(f);s.i=-1;s.f=None
    def at(s,t):
        i=int(t*30)
        if i<s.i or i>s.i+60:s.c.set(1,i);s.i=i-1
        while s.i<i:
            ok,q=s.c.read()
            if ok:s.f=q
            s.i+=1
        return s.f
VC={}
def clip(f,t):
    if f.startswith('r_'):
        L=VC.setdefault(f,sorted(glob.glob(f'/tmp/jf/{f}/*.jpg')));i=int(t*30);n=len(L);i%=2*n-2;i=i if i<n else 2*n-2-i;a=cv2.imread(L[i]);k=max(W/a.shape[1],H/a.shape[0]);a=cv2.resize(a,(int(a.shape[1]*k+.5),int(a.shape[0]*k+.5)));y=(a.shape[0]-H)//2;x=(a.shape[1]-W)//2;return a[y:y+H,x:x+W].copy()
    a=VC.setdefault(f,V(RV+f+'.mp4')).at(t)
    if a.shape[1]>a.shape[0]:# 横屏的：上下糊开，中间放原画
        b=cv2.GaussianBlur(cv2.resize(a[:,656:1264],(135,240)),(0,0),6);b=cv2.convertScaleAbs(cv2.resize(b,(W,H)),alpha=.45);s=cv2.resize(a,(W,608),interpolation=cv2.INTER_AREA);b[560:1168]=s;return b
    return a.copy()
UC={}
def over(f,n,dy=0):
    if n not in UC:a=cv2.imread(O+f'u_{n}.png',-1);a=a if a.shape[:2]==(H,W) else cv2.resize(a,(W,H));UC[n]=(a[...,:3].copy(),cv2.merge([a[...,3]]*3))
    c,m=UC[n];return cv2.add(cv2.multiply(f,255-m,scale=1/255),cv2.multiply(c,m,scale=1/255))
TC={}
def cap(f,s,y,z=74,a=1.,sc=1.):# 字里 [ ] 之间是黄的
    if a<=0:return f
    if (s,z) not in TC:
        fo=ImageFont.truetype(FB,z,index=2);P=[];hl=0;b=''
        for ch in s+'[':
            if ch in '[]':
                if b:P.append((b,hl))
                b='';hl=ch=='['
            else:b+=ch
        w=int(sum(fo.getlength(p) for p,_ in P));im=Image.new('RGBA',(w+60,int(z*1.5)+40));d=ImageDraw.Draw(im);
        for q in(1,0):
            x=30
            for p,hl in P:d.text((x,20),p,font=fo,fill=YE if hl else WH,**(dict(stroke_width=int(z*.13),stroke_fill=(16,10,14)) if q else {}));x+=fo.getlength(p)
        TC[(s,z)]=np.array(im)[...,[2,1,0,3]]
    q=TC[(s,z)]
    if sc!=1:q=cv2.resize(q,None,fx=sc,fy=sc)
    h,w=q.shape[:2];x=(W-w)//2;y=int(y-h/2);x0=max(0,x);x1=min(W,x+w);r=f[y:y+h,x0:x1].astype(np.float32);m=q[:,x0-x:x1-x,3:]/255*a;f[y:y+h,x0:x1]=(r*(1-m)+q[:,x0-x:x1-x,:3]*m).astype(np.uint8);return f
def finger(f,x,y,a=1,r=52):
    b=f.copy();cv2.circle(b,(int(x),int(y)),r,(255,255,255),-1,cv2.LINE_AA);cv2.circle(b,(int(x),int(y)),r,(60,60,60),3,cv2.LINE_AA);return cv2.addWeighted(b,.55*a,f,1-.55*a,0)
T='AECc2IuFKREHd62h';G2='J9kZUBUc40MCNlvW'
# [秒数, 画面 [(素材,起点,界面,几秒)], 字]
S=[(4.6,[('tennis',.6,T,4.6)],'[刷]到哪款，玩哪款'),(4.6,[('gates2',.4,G2,4.6)],'往上一滑，[换一款]'),(4.8,[('adventure',5.6,'naiwaadventure',4.8)],'不用下载，[点开就玩]'),(4.8,[('r_ski',0,'naiwa-ski',1.6),('r_skate',0,'naiwa-skate-escape',1.6),('r_travel',0,'TravelMilkyFrog',1.6)],'[网友做的]奶蛙游戏也在'),
 (4.6,[('surv2',.6,'suivivor',4.6)],'喜欢的，[点个爱心]'),(4.8,[('brawl',.6,'brawl',4.8)],'[横屏的]也能直接刷'),(5.2,[('find',0,None,5.2)],'一共 [121 款]，想玩什么直接找'),(4.4,[('merge2',.6,'jijile',4.4)],'每一款[都有声音]'),(4.4,[('unbox2',.6,'card-shop',4.4)],'收藏起来，[下次接着玩]'),
 (4.8,[('tennis',9,T,.8),('adventure',22,'naiwaadventure',.8),('gates2',22,G2,.8),('brawl',14,'brawl',.8),('surv2',4.6,'suivivor',.8),('merge2',4.6,'jijile',.8)],'[一款接一款]，停不下来'),(4.8,[('tennis',21,None,4.8)],None)]
ST=[];t=0
for s in S:ST.append(t);t+=s[0]
TOT=t;FL=[]# 平铺：每一屏什么时候开始
for i,s in enumerate(S):
    t=ST[i]
    for c in s[1]:FL.append((t,c,i));t+=c[3]
SW=.34
def page(k,t):
    t0,(f,a,u,d),i=FL[k];x=max(0,t-t0+(.0))
    if f=='find':
        L=VC.setdefault('fl',cv2.imread(O+'find_long.png'));nv=VC.setdefault('fn',cv2.imread(O+'find_nav.png'));y=int(io((x-.5)/4.4)*(L.shape[0]-H-10));q=L[y:y+H].copy();h=nv.shape[0];q[H-h:]=nv;return q
    q=clip(f,a+x)
    if i==2 and x>2.4:# 点开玩：换成游玩时的底栏
        return over(q,'play')
    if i==4 and x>1.9:return heart(over(q,'liked'),x-1.9)
    if u:q=over(q,u)
    if i==2 and 1.7<x<=2.4:q=finger(q,450,1680,cl((x-1.7)*5),int(52-14*io((x-2.15)*8)))
    if i==4 and 1.2<x<=1.9:q=finger(q,970,1240,cl((x-1.2)*5),int(52-14*io((x-1.7)*8)))
    return q
def heart(f,x):
    if x>1.1:return f
    r=np.random.RandomState(3)
    for j in range(9):
        a=r.uniform(-2.6,-.5);v=r.uniform(260,620);px=970+np.cos(a)*v*x;py=1240+np.sin(a)*v*x+420*x*x;z=int(r.uniform(16,34)*(1-x/1.2));
        if z>2:
            for dx in(-.5,.5):cv2.circle(f,(int(px+dx*z),int(py)),int(z*.62),(40,214,255),-1,cv2.LINE_AA)
            cv2.fillConvexPoly(f,np.int32([[px-z*1.05,py+z*.22],[px+z*1.05,py+z*.22],[px,py+z*1.45]]),(40,214,255),cv2.LINE_AA)
    return f
def frame(t):
    k=max(j for j in range(len(FL)) if FL[j][0]<=t+1e-6);f=page(k,t);n=FL[k+1][0] if k+1<len(FL) else 1e9;i=FL[k][2]
    if n-t<SW and FL[k+1][1][0]!='find' and FL[k][1][0]!='find' and FL[k+1][2]!=len(S)-1:
        e=io(1-(n-t)/SW);g=page(k+1,n);y=int(H*e);f=np.vstack([f[y:],g[:y]])[:H].copy();f=finger(f,600,1350-760*e,1-e*.6)
    x=t-ST[i];s=S[i]
    if s[2]:f=cap(f.copy(),s[2],300 if FL[k][1][0]!='find' else 1500,76 if FL[k][1][0]!='find' else 66,cl(x*7)*cl((s[0]-x)*7),.6+.4*eb(x*4.5))
    else:
        d=cl(x*3);b=cv2.GaussianBlur(f,(0,0),9);f=cv2.addWeighted(f,1-d,cv2.convertScaleAbs(b,alpha=.34),d,0);f=cap(f,'[奶蛙跳动]',760,196,cl((x-.2)*5),.6+.4*eb((x-.2)*3));f=cap(f,'121 款奶蛙小游戏，刷着玩',960,66,cl((x-.7)*4))
        a=cl((x-1.2)*4)
        if a>0:b=f.copy();cv2.rectangle(b,(215,1055),(865,1185),(255,255,255),-1);cv2.circle(b,(215,1120),65,(255,255,255),-1,cv2.LINE_AA);cv2.circle(b,(865,1120),65,(255,255,255),-1,cv2.LINE_AA);p=Image.fromarray(b[...,::-1]);q=ImageDraw.Draw(p);fo=ImageFont.truetype(FB,62,index=2);q.text((250,1072),'B站 搜',font=fo,fill=(226,62,42));q.text((480,1072),'奶蛙游戏厅',font=fo,fill=(30,24,30));f=cv2.addWeighted(np.array(p)[...,::-1].copy(),a,f,1-a,0)
    return f
if sys.argv[1]=='p':
    cv2.imwrite(O+'pv.jpg',np.hstack([cv2.resize(frame(float(s)),(270,480),interpolation=cv2.INTER_AREA) for s in sys.argv[2:]]))
else:
    N=int(TOT*30);out=D+'/../../naiwa 11-20video/naiwa-jump-1min.mp4';p=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','7000k','-bufsize','14000k','-pix_fmt','yuv420p',O+'v.mp4'],stdin=sp.PIPE)
    for i in range(N):p.stdin.write(frame(i/30).tobytes())
    p.stdin.close();p.wait();sr=44100;n=int(TOT*sr);X=np.zeros((n+sr*3,2),np.float32)
    def wav(f):
        w=wave.open(f);a=np.frombuffer(w.readframes(1<<30),np.int16).reshape(-1,w.getnchannels()).astype(np.float32)/32768;a=a if a.shape[1]==2 else np.repeat(a,2,1)
        if w.getframerate()!=sr:j=np.arange(int(len(a)*sr/w.getframerate()))*w.getframerate()/sr;a=np.stack([np.interp(j,np.arange(len(a)),a[:,c]) for c in(0,1)],1)
        return a.astype(np.float32)
    for t0,(f,a,u,d),i in FL:
        q=RV+f+'.wav'
        if not os.path.exists(q):continue
        s=wav(q)[int(a*sr):int((a+d)*sr)].copy()
        if len(s)<100:continue
        s*=min(3,.15/(np.sqrt((s**2).mean())+1e-6));k=int(.06*sr);s[:k]*=np.linspace(0,1,k)[:,None];s[-k:]*=np.linspace(1,0,k)[:,None];o=int(t0*sr);X[o:o+len(s)]+=s*(.35 if i==len(S)-1 else .8)
    M=np.fromfile('/tmp/hv/m.f32',np.float32).reshape(-1,2)[:n];M=M*.085/np.sqrt((M**2).mean());X[:len(M)]+=M
    r=np.random.RandomState(1)# 滑动的「唰」
    for j in range(1,len(FL)):
        m=int(.3*sr);z=r.randn(m);z=np.convolve(z,np.ones(9)/9,'same')*np.sin(np.linspace(0,np.pi,m))**2*.16;o=int((FL[j][0]-.3)*sr);X[o:o+m]+=z[:,None]
    Y=np.tanh(X[:n]*1.05);q=int(1.2*sr);Y[-q:]*=np.linspace(1,0,q)[:,None];w=wave.open(O+'mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((Y*32000).astype('<i2').tobytes());w.close()
    sp.run(['ffmpeg','-v','error','-y','-i',O+'v.mp4','-i',O+'mix.wav','-c:v','copy','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],check=True);print('jump',round(TOT,1),'秒',os.path.getsize(out)>>20,'MB')
