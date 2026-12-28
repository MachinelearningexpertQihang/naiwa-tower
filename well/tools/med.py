"""深渊之下的配乐（中世纪民谣版）：python3 tools/med.py [曲名…] → mus/曲名.mp3（平时）+ 曲名_x.mp3（怪物靠近时叠上）+ len.json
乐器全是自己算的，不用音色库：竖琴、鲁特琴 = 拨弦模型；木笛 = 一口气连着吹，带气声、倚音；手摇琴 = 轮子擦弦的长低音加蜂鸣；手鼓、教堂钟、人声。
谱子：一小节几格由拍号定（3/4 是 6 格八分音符），d5 f#5，- 延长，. 休止。"""
import numpy as np,re,os,sys,json,subprocess
from scipy.signal import lfilter,butter,sosfilt,fftconvolve
SR=44100;H=os.path.dirname(os.path.abspath(__file__));O=H+'/../mus/';rng=np.random.default_rng(5)
N={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11};pn=lambda s:(lambda m:12*(int(m[3])+1)+N[m[1]]+{'#':1,'b':-1,'':0}[m[2]])(re.match(r'^([a-g])([#b]?)(-?\d)$',s))
hz=lambda m:440*2**((m-69)/12)
bp=lambda x,lo,hi,n=2:sosfilt(butter(n,[lo,min(hi,20000)],'band',fs=SR,output='sos'),x)
lp=lambda x,f,n=2:sosfilt(butter(n,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,n=2:sosfilt(butter(n,f,'high',fs=SR,output='sos'),x)
def notes(t):
    """→ [(第几格, 音, 几格)]"""
    o=[];b=0
    for bar in t.strip().split('|'):
        for x in bar.split():
            if x=='-':
                if o:o[-1][2]+=1
            elif x!='.':o.append([b,pn(x),1])
            b+=1
    return o
# ---------- 拨弦：一段噪声在弦里来回跑，越跑越暗 ----------
def pluck(m,v,dur,t60,pos,bright,body):
    f=hz(m);n=int(SR*min(dur+.9,t60*1.1));P=SR/f;x=np.zeros(n);k=int(P)+1
    e=rng.uniform(-1,1,k);e=lp(np.concatenate([e]*3),min(16000,bright*(.45+.75*v)*(1+f/900)),1)[k:2*k];e-=e.mean();x[:k]=e;c=int(P*pos);y=x.copy();y[c:]-=x[:n-c]*.92      # 在哪儿拨
    g=10**(-3/(t60*f));d=P-.5;i=int(d);fr=d-i                                                       # 小数延迟 + 两点平均
    a=np.zeros(i+3);a[0]=1;s=.5+.42*min(1,f/1500)*0;h=np.convolve([1-fr,fr],[1-s,s])*g;a[i:i+3]-=h;y=lfilter([1],a,y)
    r=y*.75
    for q,w,b_ in body:r+=bp(y,q*.86,q*1.16,1)*b_
    r*=np.minimum(1,np.arange(n)/(.0015*SR));off=int(dur*SR)
    if off<n:r[off:]*=np.exp(-np.arange(n-off)/(.35*SR))
    return r*v/(np.abs(r).max()+1e-6)
HB=((110,0,.7),(196,0,.8),(330,0,.5),(620,0,.3));LB=((130,0,.8),(240,0,.9),(480,0,.7),(1100,0,.4))
harp=lambda m,v,d:pluck(m,v,max(d,1.2),np.interp(m,[36,60,84,96],[5.5,4.2,2.4,1.5]),.36,3600,HB)
def lute(m,v,d):
    a=pluck(m,v,max(d,.7),np.interp(m,[36,60,84],[2.8,2.0,1.2]),.14,5200,LB);b=pluck(m+(12 if m<52 else .05),v*.6,max(d,.7),1.8,.16,5200,LB);n=int(.011*SR);o=np.zeros(max(len(a),len(b)+n));o[:len(a)]+=a;o[n:n+len(b)]+=b*.55;return o
def bellk(m,v,d):   # 小铃铛
    f=hz(m);n=int(1.8*SR);t=np.arange(n)/SR;return v*sum(np.sin(2*np.pi*f*r*t+k)*a*np.exp(-t/q) for k,(r,a,q) in enumerate(((1,1,.55),(2.76,.35,.22),(5.4,.16,.09),(1.004,.5,.6))))*np.minimum(1,t/.001)*.6
def church(m,v,d):
    f=hz(m);n=int(7*SR);t=np.arange(n)/SR;return v*sum(np.sin(2*np.pi*f*r*(1+.0004*k)*t+k)*a*np.exp(-t/q) for k,(r,a,q) in enumerate(((.5,.6,3.6),(1,.9,2.6),(1.19,.7,2.0),(1.5,.4,1.6),(2,.8,1.5),(2.51,.3,.9),(2.66,.25,.8),(3.01,.3,.7),(4.1,.22,.45),(5.4,.15,.25))))*np.minimum(1,t/.002)*.42
# ---------- 一条线：笛子、手摇琴、人声都是一口气连着的 ----------
def line(ev,L,port=.028):
    """音符 → 频率曲线、音量曲线、起音时刻"""
    n=int(L*SR);p=np.zeros(n);g=np.zeros(n);on=[];last=None
    for t,m,d,v in ev:
        i,j=int(t*SR),min(n,int((t+d)*SR))
        if i>=n:continue
        p[i:]=m;k=int(port*SR)
        if last is not None and t-last[1]<.06 and k:e=min(n,i+k);w=np.linspace(0,1,e-i);p[i:e]=last[0]*(1-w)+m*w
        g[i:j]=v;on.append((i,j,m,v));last=(m,t+d)
    if on:p[:on[0][0]]=on[0][2]
    return p,g,on
def smooth(g,a,r):   # 起得快、收得慢
    A=lp(g,1/(2*np.pi*a),1);R=lp(g,1/(2*np.pi*r),1);return np.where(g>1e-4,np.minimum(A,R*1.0+A*.0) if 0 else A,np.minimum(R,1))
def flute(ev,L,breath=.6,ch=1):
    """木笛：起音有一下气，长音才慢慢颤，气声跟着音高走"""
    p,g,on=line(ev,L);n=len(p);t=np.arange(n)/SR;vib=np.zeros(n);dip=np.ones(n);cf=np.zeros(n)
    for i,j,m,v in on:
        q=np.arange(j-i)/SR;vib[i:j]=np.clip((q-.32)/.7,0,1);k=min(j-i,int(.05*SR));dip[i:i+k]*=np.linspace(.55,1,k);k=int(.05*SR);e=min(n,i+k);cf[i:e]+=np.exp(-np.arange(e-i)/(.012*SR))*v
    w=5.0+.25*np.sin(2*np.pi*.13*t);V=np.sin(2*np.pi*np.cumsum(w)/SR);dr=lp(rng.normal(0,1,n),2,1);dr/=dr.std()+1e-9
    f=hz(p+vib*V*.13+dr*.035-.35*cf*0);ph=2*np.pi*np.cumsum(f)/SR;G=smooth(g*dip,.022,.05)*(1+.13*vib*V+.05*dr);b=np.interp(p,[60,72,84,96],[.62,.42,.22,.10])*(.6+.6*g)
    y=np.sin(ph)+b*np.sin(2*ph+.4)+b*.55*np.sin(3*ph+1)+b*b*.45*np.sin(4*ph)+b*b*.25*np.sin(5*ph+2)
    z=rng.normal(0,1,n);air=np.zeros(n)
    for lo,hi,a in((500,1500,.5),(1500,4200,.8),(4200,9000,.35)):air+=bp(z,lo,hi,1)*a
    air=air*(1+.8*np.sin(ph))*.5;return y*G*.5+breath*(air*G*.085+bp(z,900,5200,1)*lp(cf,300,1)*.22*ch)
def saw(ph,f,K=26):
    y=np.zeros(len(ph));fm=np.maximum(f,20)
    for k in range(1,K+1):
        if (k*fm.min())>9000:break
        y+=np.sin(k*ph)/k*(k*fm<9500)
    return y
def body(x,F):
    y=x*.12
    for f,w,a in F:y=y+bp(x,f*(1-w),f*(1+w),1)*a
    return y
GB=((290,.18,1.1),(520,.16,.9),(980,.18,.8),(1900,.2,.55),(3100,.2,.3))
def gurdy(ev,L,buzz=None,wheel=2.2,rough=1):
    """手摇琴：轮子一圈一圈擦，音量跟着轮子起伏；buzz = 蜂鸣的时刻"""
    p,g,on=line(ev,L,.012);n=len(p);t=np.arange(n)/SR;dr=lp(rng.normal(0,1,n),3,1);dr/=dr.std()+1e-9;f=hz(p+dr*.03+.04*np.sin(2*np.pi*wheel*t));ph=2*np.pi*np.cumsum(f)/SR;w=1+.16*np.sin(2*np.pi*wheel*t)+.08*np.sin(4*np.pi*wheel*t+1)
    y=saw(ph,f)+.6*saw(ph*1.0037+1,f)+rough*.10*bp(rng.normal(0,1,n),700,6000,1)*(1+np.sin(ph));y=body(y,GB)*smooth(g,.05,.10)*w*.5
    if buzz:
        e=np.zeros(n)
        for q,v,d in buzz:i=int(q*SR);k=int(d*SR);j=min(n,i+k);e[i:j]=np.maximum(e[i:j],v*np.exp(-np.arange(j-i)/(k*.45)))
        r=np.tanh(6*saw(ph,f,40))*e;y+=body(bp(r,1100,7000,1),((1500,.3,.8),(2700,.3,1.0),(4300,.3,.6)))*.32
    return y
FO={'oo':((310,.16,1.5),(820,.12,.40),(2300,.10,.10)),'ah':((660,.14,1.2),(1120,.12,.75),(2550,.10,.28),(3300,.1,.15)),'oh':((430,.15,1.4),(840,.12,.7),(2450,.10,.18))}
def voice(ev,L,vow='oo',men=0,k=5,air=.014):
    """几个人一起唱，各自有一点点不准、不齐"""
    n=int(L*SR);o=np.zeros((n,2))
    for q in range(k):
        E=[(max(0,t+rng.uniform(-.03,.05)),m,d,v) for t,m,d,v in ev];p,g,on=line(E,L,.09);t=np.arange(n)/SR;dr=lp(rng.normal(0,1,n),2,1);dr/=dr.std()+1e-9;w=rng.uniform(4.6,5.9);f=hz(p+rng.uniform(-.09,.09)+dr*.06+.16*np.sin(2*np.pi*w*t+q)*(1-.4*men));ph=2*np.pi*np.cumsum(f)/SR+q
        y=saw(ph,f,34)+air*rng.normal(0,1,n)*3;y=body(y,FO[vow])*smooth(g,.16,.22);s=(q/(k-1)-.5)*1.3 if k>1 else 0;o[:,0]+=y*np.cos((s+1)*np.pi/4);o[:,1]+=y*np.sin((s+1)*np.pi/4)
    return o*(.9/k**.5)
def fdrum(v,k='d'):
    """手鼓：d 掌心打中间，t 指尖打边，r 指头滚，b 大鼓"""
    n=int((1.4 if k=='b' else .6)*SR);t=np.arange(n)/SR
    if k=='b':f=52+46*np.exp(-t/.03);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.42)+.5*np.sin(2*np.pi*np.cumsum(f*1.59)/SR)*np.exp(-t/.16)+bp(rng.normal(0,1,n),80,900)*np.exp(-t/.05)*1.2
    elif k=='d':f=84+50*np.exp(-t/.018);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.17)+.35*np.sin(2*np.pi*np.cumsum(f*1.6)/SR)*np.exp(-t/.07)+bp(rng.normal(0,1,n),200,1800)*np.exp(-t/.018)*.9
    else:y=(np.sin(2*np.pi*310*t)*.4+np.sin(2*np.pi*505*t)*.25)*np.exp(-t/.05)+bp(rng.normal(0,1,n),900,6500)*np.exp(-t/(.016 if k=='t' else .010))*.9
    return y*v
# ---------- 石头大厅的回声 ----------
def hall(sec,dark,seed=1):
    r=np.random.default_rng(seed);n=int(sec*1.25*SR);t=np.arange(n)/SR;h=np.zeros((n,2));T=sec/6.9
    for c in(0,1):
        for lo,hi,k,a in((150,500,1.15,1.0),(500,1500,1.0,1.0),(1500,dark,.62,.75),(dark,dark*2.2,.30,.35)):h[:,c]+=bp(r.normal(0,1,n),lo,hi)*np.exp(-t/(T*k))*a
        h[:,c]*=np.clip(t/.022,0,1)
        for q in range(12):h[int(SR*(.013+.0097*q*(1+.17*c)+.004*r.random())),c]+=(1 if q%2 else -1)*7*.82**q
    return h/np.sqrt((h**2).sum(0))
# ---------- 一首曲子 ----------
class S:
    def __init__(s,bpm,grid,bars,sec=3.4,dark=3800):s.st=30/bpm;s.g=grid;s.bar=s.st*grid;s.L=s.bar*bars;s.T=s.L+7;s.d=[];s.k=[];s.sec=sec;s.dark=dark
    def add(s,y,t=0,pan=0,vol=1,wet=.35,x=0):
        i=int(max(0,t)*SR)
        if y.ndim==1:y=y[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.41
        s.d.append((i,y*vol,wet,x))
    def hum(s,v,a=.12):return v*(1+rng.normal(0,a))
    def pl(s,fn,tune,b0=0,tr=0,v=.6,ring=1,**k):
        for q,m,d in notes(tune):s.add(fn(m+tr,np.clip(s.hum(v)*(1.12 if q%s.g==0 else 1),.1,1),d*s.st*ring),b0*s.bar+q*s.st+rng.normal(0,.007)+.004,**k)
    def arp(s,fn,ch,pat,b0=0,v=.4,ring=2.2,**k):
        """和弦一小节一个：'d3 a3 d4 f4'；pat 每格弹第几个音，. 不弹"""
        for i,c in enumerate(ch.split('|')):
            T=[pn(a) for a in c.split()]
            for q,z in enumerate((pat[i%len(pat)] if isinstance(pat,list) else pat).split()):
                if z=='.':continue
                for a in z.split('+'):s.add(fn(T[int(a)%len(T)],np.clip(s.hum(v)*(1.15 if q==0 else .9),.05,1),s.st*ring*(1.6 if q==0 else 1)),(b0+i)*s.bar+q*s.st+rng.normal(0,.008)+.004,**k)
    def ev(s,tune,b0=0,tr=0,v=.7,orn=0,gap=.04):
        """给连着吹的乐器：换音前吹一下倚音，乐句末尾换口气"""
        o=[]
        for q,m,d in notes(tune):
            t=b0*s.bar+q*s.st;l=d*s.st;vv=v*(1+rng.normal(0,.06))
            if orn and d>=2 and rng.random()<orn:o.append((t,m+tr+(2 if (m%12) not in(4,11) else 1),.055,vv*.8));o.append((t+.055,m+tr,l-.055-gap*(d>=3),vv))
            else:o.append((t,m+tr,l-gap*(d>=3),vv))
        return o
    def out(s,name,kb=72,push=1):
        n=int(round(s.L*SR));R=[]
        h=hall(s.sec,s.dark)
        for X in(0,1):
            D=np.zeros((int(s.T*SR),2));W=D.copy()
            for i,y,w,x in s.d:
                if x!=X:continue
                j=min(len(D),i+len(y))
                if j>i:D[i:j]+=y[:j-i]*(1-w*.45);W[i:j]+=y[:j-i]*w
            a=D+fftconvolve(W,h,axes=0)[:len(D)]*.75;a[:len(a)-n]+=a[n:];R.append(a[:n])     # 回声尾巴折回开头，循环没有缝
        def eq(x):
            x=np.concatenate([x[-SR:],x]);F=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR)+1e-3;db=-7/(1+(f/80)**3)-24/(1+(f/32)**6)+2.0*np.exp(-np.log2(f/1500)**2/1.4)+3.5/(1+(3000/f)**1.7)-8/(1+(12500/f)**6);return np.fft.irfft(F*10**(db/20)[:,None],len(x),axis=0)[SR:]
        R=[eq(x) for x in R];w=int(2.5*SR);e=np.concatenate([R[0]]*3).mean(1)**2;c=np.cumsum(np.insert(e,0,0));m=np.sqrt((c[n+w//2:2*n+w//2]-c[n-w//2:2*n-w//2])/w+1e-9);gr=np.minimum((m/m.max())**-.35,2.2)[:,None];R=[x*gr for x in R]
        k=.135*push/np.sqrt((R[0]**2).mean());os.makedirs(O,exist_ok=True);kx=k if np.abs(R[1]).max()>1e-6 else 0
        if kx:kx=.125/np.sqrt((R[1]**2).mean())
        F=[]
        for a,suf,q,br in((R[0],'',k,kb),(R[1],'_x',kx,40)):
            f=O+name+suf+'.mp3'
            if not q:
                if os.path.exists(f):os.remove(f)
                continue
            a=a*q;a=np.where(np.abs(a)>.7,np.sign(a)*(.7+.28*np.tanh((np.abs(a)-.7)/.28)),a);pad=int(.12*SR);b=np.concatenate([a[-pad:],a,a[:pad]]).astype(np.float32);F.append(a)
            subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',*(['-ac','1'] if suf else []),'-c:a','libmp3lame','-b:a',f'{br}k',f],input=b.tobytes(),check=True)
        print(name,f'{s.L:.1f} 秒',os.path.getsize(O+name+'.mp3')//1024,'KB 峰值 %.2f'%np.abs(F[0]).max(),flush=True);return s.L,F
# ---------- 主题：先往上够一下，再慢慢落回来（D 多利亚） ----------
MA='d5 - a5 - - g5|a5 - - - c6 b5|a5 - g5 - f5 e5|d5 - - - - -|d5 - a5 - - g5|a5 - c6 - d6 -|c6 - a5 b5 g5 -|a5 - - - - -'
MB='d6 - - c6 a5 -|c6 - b5 a5 g5 -|a5 - - g5 f5 -|e5 - - - - -|f5 - g5 a5 c6 -|b5 - a5 - g5 e5|f5 - e5 - c5 -|d5 - - - - -'
HA='d3 a3 d4 f4|d3 a3 e4 a4|f3 c4 f4 a4|d3 a3 d4 a4|d3 a3 d4 f4|a2 e3 c4 e4|c3 g3 e4 g4|a2 e3 a3 e4'
HB_='d3 a3 f4 a4|c3 g3 e4 g4|d3 a3 d4 f4|a2 e3 a3 e4|f3 c4 a4 c5|g3 d4 g4 b4|c3 g3 c4 e4|d3 a3 d4 a4'
P1=['0 . 1 2 3 2','0 1 2 3 2 1','0 . 2 3 1 .','0 1 2 3 . 2']
def danger(s,root,bars,seed=9,dens=1):
    """怪物靠近：手摇琴压在最低，蜂鸣一阵一阵；手鼓越敲越密；高处两个贴得很近的音"""
    r=np.random.default_rng(seed);T=s.L;E=[(0,root,T,.8)];bz=[]
    for b in range(bars):
        den=(b%8)/8
        for q in range(s.g):
            t=b*s.bar+q*s.st
            if q==0 or q%3==0 or r.random()<den*.6:bz.append((t,.5+.5*(q==0),s.st*.8))
            if q in(0,3):s.add(fdrum(.9 if q==0 else .65,'b' if q==0 and b%2==0 else 'd'),t,0,1.15,.3,1)
            elif r.random()<.25+den*.6:s.add(fdrum(.5,'t'),t,.3,.9,.3,1)
            if r.random()<den*.75*dens:s.add(fdrum(.38,'t'),t+s.st/2,-.3,.8,.3,1)
    s.add(gurdy(E,s.T,bz,2.7,1.6),0,0,1.0,.3,1);s.add(gurdy([(0,root+7,T,.5)],s.T,None,2.3),0,-.4,.55,.3,1)
    e=[]
    for b in range(0,bars,2):e+=[(b*s.bar,root+24+(1 if b%4 else 0),s.bar*1.9,.5)]
    s.add(gurdy(e,s.T,None,3.4,2),0,.45,.35,.6,1)
def rim():
    """坑边：竖琴先一个人弹，长笛进来，后半段人声和鼓在底下托着"""
    s=S(66,6,36,3.8,4200);v=.55
    s.arp(harp,'d3 a3 d4 e4|d3 a3 d4 f4|c3 g3 e4 g4|d3 a3 d4 a4',P1,0,.42,pan=.25,vol=.62)
    s.pl(harp,MA,4,-12,.62,1.6,pan=.2,vol=.72);s.arp(harp,HA,['0 . 1 . . 2','0 . . 1 . .'],4,.34,pan=.25,vol=.5)
    F=s.ev(MA,12,0,.62,.45)+s.ev(MB,20,0,.76,.5)+s.ev(MA,28,0,.70,.55);s.add(flute(F,s.T),0,-.18,.50,.55)
    s.arp(harp,HA,P1,12,.42,pan=.25,vol=.58);s.arp(harp,HB_,P1,20,.50,pan=.25,vol=.60);s.arp(harp,HA,P1,28,.46,pan=.25,vol=.58)
    s.pl(lute,'a4 - d5 - c5 -|g4 - e5 - c5 -|f4 - a4 - d5 -|e4 - a4 - c5 b4|a4 - c5 - f5 -|g4 - b4 - d5 -|a4 - g4 - e4 -|f4 - a4 - - -',20,-12,.5,1.4,pan=-.35,vol=.95)
    s.add(voice(s.ev('d4 - - - - -|c4 - - - - -|d4 - - - - -|e4 - - - - -|f4 - - - - -|g4 - - - - -|e4 - - - - -|d4 - - - - -',20,0,.55)+s.ev('d4 - - - - -|e4 - - - - -|f4 - - - - -|d4 - - - - -|f4 - - - - -|e4 - - - - -|g4 - - - - -|e4 - - - - -',28,0,.5),s.T,'oo'),0,0,.17,.85)
    s.add(voice(s.ev('a3 - - - - -|g3 - - - - -|a3 - - - - -|a3 - - - - -|c4 - - - - -|b3 - - - - -|g3 - - - - -|a3 - - - - -',20,0,.5),s.T,'oo',1),0,0,.13,.85)
    for b in range(20,36):
        s.add(fdrum(.55,'d'),b*s.bar,-.1,.42,.45)
        if b%2:s.add(fdrum(.35,'t'),b*s.bar+4*s.st,.2,.3,.45)
    for b,m in((0,62),(12,57),(20,62),(28,57)):s.add(church(m,.5,0),b*s.bar,-.4,.26,.8)
    return s
def city():
    """倒城：废教堂。男声圣咏平行五度，手摇琴托底，钟，竖琴只剩几个音"""
    s=S(60,8,24,5.2,3200)
    A='d3 - - - eb3 d3 c3 d3|f3 - - eb3 d3 - - -|g3 - - f3 a3 - g3 f3|eb3 - - - d3 - - -';B='a3 - - bb3 a3 g3 a3 -|c4 - - bb3 a3 - - -|bb3 a3 g3 - f3 eb3 d3 c3|d3 - - - - - - -'
    s.add(gurdy([(0,38,s.L,.6)],s.T,None,.55,.7),0,-.1,.34,.5);s.add(gurdy([(4*s.bar,45,s.L-4*s.bar,.45)],s.T,None,.7,.6),0,.25,.24,.5)
    m=s.ev(A,4,0,.75,0,.18)+s.ev(B,8,0,.85,0,.18)+s.ev(A,16,0,.8,0,.18)+s.ev(B,20,0,.9,0,.18);s.add(voice(m,s.T,'oh',1,6,.010),0,0,.56,.8)
    f=[(t,q+7,d,v*.8) for t,q,d,v in m if t>=8*s.bar];s.add(voice(f,s.T,'oh',1,5,.010),0,0,.40,.85)
    hi='a4 - - - - - bb4 a4|g4 - - - a4 - - -|bb4 - - - a4 - g4 -|a4 - - - - - - -';s.add(voice(s.ev(hi,20,0,.5,0,.1),s.T,'ah',0,4,.025),0,0,.40,.9)
    s.pl(harp,'d5 . . . . . eb5 .|. . d5 . . . . .|. . g5 . f5 . . .|eb5 . . . d5 . . .',0,0,.5,3,pan=.35,vol=1.5,wet=.55)
    s.pl(harp,'d5 - eb5 - f5 - eb5 d5|c5 - d5 - a4 - - -|bb4 - c5 - d5 - f5 -|eb5 - - d5 - - a5 -',12,0,.55,2,pan=.35,vol=1.7,wet=.5);s.pl(harp,'d3 - - - a3 - - -|f3 - - - d3 - - -|g3 - - - d4 - - -|eb3 - - - d3 - - -',12,0,.5,2.5,pan=.3,vol=1.4,wet=.5)
    for b,k,v in((0,50,.9),(4,50,.7),(8,57,.6),(12,50,.8),(14,53,.5),(16,50,.8),(20,57,.7),(22,51,.45),(23,50,.5)):s.add(church(k,v,0),b*s.bar,(-.4 if b%8 else .3),.40,.75)
    for b in range(24):
        if b%4==3:s.add(bellk(86 if b%8==3 else 89,.4,0),b*s.bar+5*s.st,.5,.18,.8)
    danger(s,38,24);return s
SONGS={'rim':rim,'city':city}
if __name__=='__main__':
    J=json.load(open(O+'len.json')) if os.path.exists(O+'len.json') else {}
    for n in sys.argv[1:] or SONGS:
        L,F=SONGS[n]().out(n);J[n]=round(L,5);json.dump(J,open(O+'len.json','w'))
