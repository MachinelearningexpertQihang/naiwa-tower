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
    s.pl(harp,MA,4,-12,.5,1.6,pan=.2,vol=.42);s.arp(harp,HA,['0 . 1 . . 2','0 . . 1 . .'],4,.34,pan=.25,vol=.5)
    F=s.ev(MA,4,0,.52,.45)+s.ev(MB,12,0,.64,.45)+s.ev(MB,20,0,.76,.5)+s.ev(MA,28,0,.70,.55);s.add(flute(F,s.T),0,-.18,.56,.55);s.add(flute(s.ev('d5 - - - f5 -|e5 - - - g5 -|f5 - - - a5 -|e5 - - - c5 -|f5 - - - a5 -|g5 - - - b5 -|e5 - - - g5 -|d5 - - - - -',20,0,.5,0)+s.ev('d5 - - - f5 -|e5 - - - g5 -|f5 - - - - -|d5 - - - - -|f5 - - - a5 -|e5 - - - - -|g5 - - - e5 -|e5 - - - - -',28,0,.45,0),s.T,.8),0,.35,.30,.65)
    s.arp(harp,HB_,P1,12,.42,pan=.25,vol=.58);s.arp(harp,HB_,P1,20,.50,pan=.25,vol=.60);s.arp(harp,HA,P1,28,.46,pan=.25,vol=.58)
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
    s.add(flute(s.ev('d5 - - - f5 - eb5 -|d5 - - - c5 - - -|bb4 - - - d5 - - -|eb5 - - - d5 - - -',8,0,.5,.2,.12)+s.ev('d5 - eb5 - f5 - eb5 d5|c5 - d5 - a4 - - -|bb4 - c5 - d5 - f5 -|eb5 - - d5 - - a5 -',12,0,.55,.2,.12)+s.ev('a5 - - - f5 - d5 -|f5 - - eb5 d5 - - -|g5 - - f5 a5 - g5 f5|eb5 - - - d5 - - -',16,0,.6,.2,.12)+s.ev('a5 - - bb5 a5 g5 a5 -|c6 - - bb5 a5 - - -|bb5 a5 g5 - f5 eb5 d5 c5|d5 - - - - - - -',20,0,.55,.2,.12),s.T,1.0),0,-.3,.50,.75)
    s.pl(harp,'d5 . . . . . eb5 .|. . d5 . . . . .|. . g5 . f5 . . .|eb5 . . . d5 . . .',0,0,.5,3,pan=.35,vol=1.5,wet=.55)
    s.pl(harp,'d5 - eb5 - f5 - eb5 d5|c5 - d5 - a4 - - -|bb4 - c5 - d5 - f5 -|eb5 - - d5 - - a5 -',12,0,.45,2,pan=.35,vol=1.0,wet=.5);s.pl(harp,'d3 - - - a3 - - -|f3 - - - d3 - - -|g3 - - - d4 - - -|eb3 - - - d3 - - -',12,0,.5,2.5,pan=.3,vol=1.4,wet=.5)
    for b,k,v in((0,50,.9),(4,50,.7),(8,57,.6),(12,50,.8),(14,53,.5),(16,50,.8),(20,57,.7),(22,51,.45),(23,50,.5)):s.add(church(k,v,0),b*s.bar,(-.4 if b%8 else .3),.40,.75)
    for b in range(24):
        if b%4==3:s.add(bellk(86 if b%8==3 else 89,.4,0),b*s.bar+5*s.st,.5,.18,.8)
    danger(s,38,24);return s
def wind(s,vol=.10,x=0):
    n=int(s.T*SR);t=np.arange(n)/SR;z=rng.normal(0,1,n);a=bp(z,250,900,1)*(1+.7*np.sin(2*np.pi*.07*t))+.5*bp(z,900,2600,1)*(1+.9*np.sin(2*np.pi*.043*t+2));s.add(a*.5,0,0,vol,.6,x)
def sweep(s,t,tones,up=1,v=.42,dt=.055,**k):
    for i,m in enumerate(tones if up else tones[::-1]):s.add(harp(m,v*(.6+.5*i/len(tones)),1.6),t+i*dt,**k)
def fall():
    """坐吊桶往下：人声、大鼓、钟全上，片名出来的那一下"""
    s=S(72,6,24,4.4,4600);s.arp(harp,HB_+'|'+HA+'|'+HB_,P1,0,.6,pan=.25,vol=.62)
    s.add(flute(s.ev(MB,0,0,.8,.4)+s.ev(MA,8,0,.8,.4)+s.ev(MB,16,0,.9,.4),s.T),0,-.15,.58,.5)
    lo='d3 - - - - -|c3 - - g3 - -|d3 - - - - -|a2 - - e3 - -|f3 - - - - -|g3 - - d3 - -|c3 - - - - -|d3 - - - - -';hi='a4 - - - f4 -|g4 - - - e4 -|a4 - - - f4 -|e4 - - - - -|a4 - - - c5 -|b4 - - - g4 -|g4 - - - e4 -|a4 - - - - -'
    s.add(voice(s.ev(lo,0,0,.9)+s.ev(lo,8,0,.7)+s.ev(lo,16,0,1),s.T,'oh',1,6),0,0,.30,.7);s.add(voice(s.ev(lo,0,7,.8)+s.ev(lo,16,7,.9),s.T,'oh',1,5),0,0,.20,.7);s.add(voice(s.ev(hi,0,0,.8)+s.ev(hi,8,0,.55)+s.ev(hi,16,0,.95),s.T,'ah',0,6),0,0,.24,.75)
    s.pl(lute,MB,16,-12,.6,1.4,pan=-.35,vol=.8);s.add(gurdy([(0,38,s.L,.6)],s.T,None,1.2),0,.1,.26,.4)
    for b in range(24):
        s.add(fdrum(.95,'b'),b*s.bar,0,.9,.35);s.add(fdrum(.6,'d'),b*s.bar+3*s.st,-.2,.7,.35)
        if b%2:[s.add(fdrum(.5,'t'),b*s.bar+q*s.st,.25,.6,.35) for q in(4,5)]
        if b%4==0:s.add(church([50,57,53,55,50,57][b//4],.9,0),b*s.bar,-.3,.34,.7)
    return s
def ear():
    """石廊：它在听。低音竖琴一下一下，远处的钟，手摇琴几乎听不见"""
    s=S(58,8,20,5,2800);s.add(gurdy([(0,40,s.L,.5)],s.T,None,.4,.8),0,-.2,.20,.55)
    s.arp(harp,'e2 b2 e3 g3|e2 b2 f3 a3|d2 a2 d3 f3|e2 b2 e3 g3',['0 . . 1 . . 2 .','0 . . . 3 . . .'],0,.5,3,pan=.2,vol=.62,wet=.45);s.k=[]
    for b0 in(4,12):s.arp(harp,'e2 b2 e3 g3|c3 g3 c4 e4|d2 a2 d3 f3|e2 b2 e3 g3|a2 e3 a3 c4|f2 c3 f3 a3|d2 a2 f3 b3|e2 b2 e3 g3',['0 . . 1 . . 2 .','0 . . 1 . 3 . .'],b0,.5,3,pan=.2,vol=.62,wet=.45)
    s.pl(harp,'b4 - - - e5 - - -|g5 - - f5 e5 - - -|f5 - - d5 a4 - - -|b4 - - - - - - -|c5 - - e5 a5 - - -|a5 - g5 - f5 - e5 -|d5 - - f5 b4 - - -|e5 - - - - - - -',4,-12,.4,2.4,pan=.35,vol=.45,wet=.55)
    s.add(flute(s.ev('e4 - - - - - g4 -|b4 - - - a4 g4 - -|f4 - - - a4 - - -|e4 - - - - - - -|a4 - - c5 e5 - - -|f5 - e5 - c5 - - -|d5 - - - b4 - - -|e4 - - - - - - -',4,0,.5,.2)+s.ev('b4 - - - e5 - - -|g5 - - f5 e5 - - -|f5 - - d5 a4 - - -|b4 - - - - - - -|c5 - - e5 a5 - - -|a5 - g5 - f5 - e5 -|d5 - - f5 b4 - - -|e5 - - - - - - -',12,0,.5,.3),s.T,.9),0,-.25,.52,.7)
    for b,k in((0,52),(3,59),(8,52),(11,57),(16,52),(19,59)):s.add(church(k,.7,0),b*s.bar+4*s.st,.35,.30,.8)
    danger(s,40,20,11);return s
def spore():
    """菌林：竖琴绕圈，小铃铛从菌盖上往下掉"""
    s=S(76,6,32,3.6,5200);C1='g3 d4 g4 b4|f3 c4 f4 a4|e3 b3 e4 g4|g3 d4 g4 b4|c3 g3 c4 e4|d3 a3 d4 f4|f3 c4 f4 a4|g3 d4 g4 d5';P=['0 2 3 1 3 2','0 1 3 2 3 1']
    for b in(0,8,16,24):s.arp(harp,C1,P,b,.42 if b<16 else .5,pan=.2,vol=.62)
    M1='d5 - g5 - a5 b5|c6 - a5 - f5 -|g5 - - e5 b4 -|d5 - - - - -|e5 - g5 - c6 -|b5 - a5 - f5 d5|c5 - f5 - a5 -|g5 - - - - -';M2='b5 - d6 - c6 b5|a5 - c6 - a5 f5|g5 - b5 - e5 -|g5 - a5 b5 d6 -|e6 - d6 - c6 g5|a5 - d6 - a5 f5|c6 - a5 - f5 e5|g5 - - - - -'
    s.add(flute(s.ev(M1,1-1,0,.5,.5)+s.ev(M2,8,0,.6,.5)+s.ev(M1,16,0,.62,.5)+s.ev(M2,24,0,.62,.6),s.T),0,-.2,.50,.55)
    r=np.random.default_rng(4);T=[79,81,83,86,88,91,93]
    for b in range(32):
        for q in range(6):
            if r.random()<.30:s.add(bellk(int(r.choice(T)),.35+.3*r.random(),0),b*s.bar+q*s.st,r.uniform(-.7,.7),.34,.65)
    s.add(voice(s.ev('d4 - - - - -|c4 - - - - -|b3 - - - - -|d4 - - - - -|e4 - - - - -|f4 - - - - -|f4 - - - - -|g4 - - - - -',16,0,.5)+s.ev('d4 - - - - -|c4 - - - - -|b3 - - - - -|d4 - - - - -|e4 - - - - -|f4 - - - - -|f4 - - - - -|d4 - - - - -',24,0,.45),s.T,'oo'),0,0,.15,.85);danger(s,43,32,12);return s
def gale():
    """风喉：一支笛子站在很高的地方吹，竖琴像风一样往上扫"""
    s=S(60,8,24,5.6,4600);wind(s,.12);s.add(gurdy([(0,45,s.L,.5)],s.T,None,.35,.6),0,.1,.20,.55)
    A='a5 - - - e6 - - d6|c6 - b5 - a5 - - -|g5 - - a5 c6 - b5 g5|a5 - - - - - - -|a5 - - - e6 - - g6|f6 - e6 - d6 - b5 -|c6 - - b5 a5 - g5 -|a5 - - - - - - -';B='e6 - - - d6 e6 c6 -|b5 - - g5 a5 - - -|f5 - a5 - c6 - - e6|d6 - - - - - - -|e6 - - f6 e6 d6 c6 -|b5 - c6 - d6 - g5 -|a5 - - e5 g5 - - -|a5 - - - - - - -'
    s.add(flute(s.ev(A,2,0,.62,.7,.12)+s.ev(B,10,0,.72,.7,.12)+s.ev(A,18-0,0,.66,.8,.12)[:0]+s.ev(A,18,0,.64,.8,.12)[:18],s.T,1.0),0,-.1,.58,.7)
    G=[(57,60,64,69,72,76,81,84),(53,57,60,65,69,72,77,81),(55,59,62,67,71,74,79,83),(57,62,64,69,74,76,81,86)]
    for b in range(24):
        if b%2==1:sweep(s,b*s.bar+4*s.st,G[(b//2)%4],1,.40,.07,pan=.3,vol=.62,wet=.55)
        s.add(harp([45,41,43,45][(b//2)%4],.6,4),b*s.bar,.1,.7,.45)
        if b%8==0:s.add(church(57,.6,0),b*s.bar,-.4,.24,.85)
    danger(s,45,24,13);return s
def leaf():
    """叶盘：鲁特琴和竖琴，全游戏最温柔的一层"""
    s=S(70,6,32,3.4,4800);C1='f3 c4 f4 a4|c3 g3 e4 g4|d3 a3 d4 f4|a2 e3 c4 e4|bb2 f3 bb3 d4|f3 c4 f4 a4|g3 d4 g4 b4|c3 g3 c4 e4';M1='a4 - c5 - f5 -|e5 - - d5 c5 -|d5 - f5 - a5 g5|e5 - - - - -|d5 - f5 - g5 -|a5 - g5 f5 c5 -|b4 - d5 - g5 f5|e5 - - - - -';M2='f5 - a5 - c6 -|b5 - g5 - e5 -|f5 - - a5 d6 -|c6 - - b5 a5 -|bb5 - a5 - f5 d5|c5 - f5 - a5 -|g5 - f5 e5 d5 -|c5 - - - - -'
    for b in(0,8,16,24):s.arp(lute,C1,['0 . 1 2 3 2','0 . 2 1 3 .'],b,.42,1.8,pan=-.3,vol=.72)
    s.pl(lute,M1,0,0,.58,1.6,pan=-.2,vol=.75)
    s.pl(harp,M1,8,-12,.45,1.8,pan=.25,vol=.45);s.pl(harp,M2,16,-12,.45,1.8,pan=.25,vol=.45);s.pl(harp,'c5 - e5 - g5 -|g4 - c5 - e5 -',30,0,.4,1.8,pan=.3,vol=.5)
    s.pl(lute,M1,24,0,.55,1.6,pan=-.2,vol=.8);s.arp(harp,C1,['0 . . 3 . 2'],24,.36,2.4,pan=.3,vol=.55)
    s.add(flute(s.ev(M1,8,0,.58,.5)+s.ev(M2,16,0,.64,.5)+s.ev(M1,24,0,.56,.6),s.T,.8),0,-.05,.54,.55)
    s.add(voice(s.ev('f4 - - - - -|g4 - - - - -|a4 - - - - -|g4 - - - - -|f4 - - - - -|a4 - - - - -|g4 - - - - -|e4 - - - - -',16,0,.5)+s.ev('c4 - - - - -|c4 - - - - -|d4 - - - - -|e4 - - - - -|d4 - - - - -|c4 - - - - -|d4 - - - - -|e4 - - - - -',24,0,.45),s.T,'oo'),0,0,.16,.85);danger(s,41,32,14);return s
def bone():
    """骨海：只剩竖琴单音和人声。主题想起一半，又断了"""
    s=S(50,8,16,6,3000)
    s.pl(harp,'d5 - - - a5 - - -|- - - - g5 . . .|a5 - - - . . . .|c6 - b5 - . . . .|a5 - - g5 - - . .|. . f5 - e5 - - -|d5 - - - . . . .|. . . . a4 - - -|d5 - - - a5 - - -|a5 - - c6 . . . .|d6 - - - . . c6 -|a5 - - - . . . .|b5 - - - g5 - - -|. . a5 - - - . .|f5 - - e5 . . . .|d5 - - - - - - -',0,0,.55,3.5,pan=.2,vol=1.0,wet=.55)
    s.pl(harp,'d3 - - - - - - -|. . . . a3 - - -|f3 - - - - - - -|. . . . . . . .|c3 - - - g3 - - -|. . . . . . . .|bb2 - - - - - - -|a2 - - - - - - -|d3 - - - a3 - - -|. . . . . . . .|f3 - - - - - - -|c3 - - - - - - -|g3 - - - - - - -|a2 - - - e3 - - -|bb2 - - - - - - -|d3 - - - - - - -',0,0,.5,4,pan=.1,vol=.8,wet=.5)
    s.add(flute(s.ev('. . . . . . . .|. . . . . . . .|. . . . f5 - e5 -|d5 - - - - - - -|. . . . e5 - - -|d5 - - - c5 - - -|bb4 - - - - d5 - -|e5 - - - - - - -|f5 - - - - - e5 -|d5 - - - f5 - - -|a5 - - - - - g5 -|e5 - - - c5 - - -|d5 - - - - - g5 -|e5 - - - c5 - - -|d5 - - - - - - -|- - - - . . . .',0,0,.55,.25,.12),s.T,1.0),0,-.2,.50,.8)
    s.add(voice(s.ev('. . . . . . . .|. . . . d4 - - -|f4 - - - e4 - - -|- - . . . . . .|e4 - - - g4 - - -|f4 - - - - - . .|f4 - - - d4 - - -|e4 - - - - - . .|. . . . . . . .|a4 - - - g4 - - -|f4 - - - - - - -|g4 - - - e4 - - -|d4 - - - - - . .|e4 - - - c4 - - -|d4 - - - - - - -|- - - - . . . .',0,0,.6,0,.3),s.T,'oo',0,4),0,0,.28,.9)
    s.add(voice(s.ev('d3 - - - - - - -|- - - - . . . .|c3 - - - - - - -|- - - - - - . .|d3 - - - - - - -|- - - - - - . .|bb2 - - - - - - -|a2 - - - - - - -',8,0,.5,0,.3),s.T,'oo',1,4),0,0,.17,.9)
    danger(s,38,16,15,.8);return s
def mute():
    """往上走，声音一样样没了：一把竖琴，一个人哼"""
    s=S(58,6,20,5,3600);s.pl(harp,MA,2,-12,.45,2.4,pan=.2,vol=.55,wet=.5);s.add(flute(s.ev(MA,2,0,.55,.4,.08)+s.ev(MB,10,0,.40,.4,.08),s.T,.9),0,-.15,.42,.75);s.arp(harp,'d3 a3 d4 f4|d3 a3 d4 e4',['0 . 1 . 2 .'],0,.38,3,pan=.1,vol=.6,wet=.45);s.arp(harp,HA+'|'+HB_,['0 . . 1 . .','0 . . . 2 .'],2,.4,3,pan=.1,vol=.6,wet=.45)
    s.pl(harp,'d3 - - a3 - -|d3 - - - - -',18,0,.4,3,pan=.1,vol=.6,wet=.5);s.add(voice(s.ev(MB,10,-12,.6,0,.12),s.T,'oo',0,2),0,0,.40,.85);return s
def flee():
    """追：手鼓狂奔，手摇琴咬着跑，人声喊"""
    s=S(198,6,48,2.4,4600);R=['d3 d4 a3 d4 d3 a3','d3 d4 a3 d4 c4 a3'];C1=[38,38,36,38,41,43,45,38]
    M1='d5 - a5 - g5 f5|e5 - f5 d5 - -|c5 - e5 - g5 e5|d5 - - a4 - -|f5 - a5 - c6 a5|b5 - g5 d6 - b5|a5 - e5 - c#5 e5|d5 - - - - -';M2='d6 - - a5 - d6|f6 - e6 d6 - -|e6 - - c6 - g5|a5 - - d6 - -|c6 - a5 f5 - a5|b5 - d6 g6 - f6|e6 - c#6 a5 - e5|d5 - - - - -'
    for b0 in range(0,48,8):
        for b in range(8):
            rt=C1[b]
            for q,k in enumerate((0,12,7,12,0,7)):s.add(lute(rt+k,.5+(q%3==0)*.25,s.st*1.2),(b0+b)*s.bar+q*s.st,-.35,.52,.25)
    s.add(gurdy(s.ev(M1,0,-12,.8)+s.ev(M1,8,0,.85)+s.ev(M2,16,-12,.9)+s.ev(M1,24,-12,.8)+s.ev(M2,32,0,.8)+s.ev(M1,40,0,.9),s.T,[(b*s.bar+q*s.st,.6+.4*(q==0),s.st*.8) for b in range(48) for q in(0,3)],3),0,.2,.44,.25)
    s.add(flute(s.ev(M1,8,0,.7,.2)+s.ev(M2,16,0,.75,.2)+s.ev(M1,24,0,.75,.2)+s.ev(M2,32,0,.8,.2)+s.ev(M2,40,0,.8,.2),s.T),0,-.2,.66,.35);s.add(gurdy([(0,38,s.L,.7)],s.T,None,2),0,0,.34,.3)
    v='d3 - - - - -|d3 - - - - -|c3 - - - - -|d3 - - - - -|f3 - - - - -|g3 - - - - -|a3 - - - - -|d3 - - - - -';s.add(voice(s.ev(v,16,0,.9)+s.ev(v,32,0,1)+s.ev(v,40,0,1),s.T,'oh',1,6),0,0,.32,.5);s.add(voice(s.ev(v,16,19,.8)+s.ev(v,32,19,.9)+s.ev(v,40,19,.9),s.T,'ah',0,5),0,0,.24,.5)
    for b in range(48):
        s.add(fdrum(1,'b'),b*s.bar,0,1.0,.22);s.add(fdrum(.75,'d'),b*s.bar+3*s.st,-.15,.85,.25)
        for q in(1,2,4,5):s.add(fdrum(.55 if q in(2,5) else .35,'t'),b*s.bar+q*s.st,.3*(-1)**q,.75,.25)
        if b%16==0:s.add(church(50,.9,0),b*s.bar,-.3,.36,.5)
    danger(s,38,48,16);return s
def climb():
    """蛾子在底下追，往上爬：鼓越来越急，调子越来越高"""
    s=S(132,8,40,2.8,4600);K=[0]*16+[2]*12+[5]*12;C1=[38,38,36,41];M1='d5 - a5 - g5 f5 e5 -|f5 - g5 a5 - - e5 -|c5 - e5 g5 f5 - e5 -|f5 - d5 - a4 - - -';M2='d6 - c6 a5 d6 - f6 -|e6 - d6 c6 a5 - - -|g5 - c6 - e6 - d6 c6|a5 - f5 - d5 - - -'
    G=[];F=[];Vm=[];Vh=[]
    for b0 in range(0,40,4):
        k=K[b0];up=(b0//4)%2
        for b in range(4):
            r=C1[b]+k
            for q,z in enumerate((0,7,12,7,0,7,14,12)):s.add(harp(r+z+12,.42+.2*(q%4==0),s.st*1.6),(b0+b)*s.bar+q*s.st,.3,.62,.3)
        G+=s.ev(M2 if up else M1,b0,k-12,.8);
        F+=s.ev(M2 if up else M1,b0,k if k<5 or not up else k-12,.75,.2)
        if b0>=16:Vm+=s.ev('d3 - - - - - - -|d3 - - - - - - -|c3 - - - - - - -|f3 - - - - - - -',b0,k,.9);Vh+=s.ev('a4 - - - f4 - - -|a4 - - - - - - -|g4 - - - e4 - - -|a4 - - - - - - -',b0,k,.8)
    s.add(gurdy(G,s.T,None,2.6),0,-.2,.34,.3);s.add(flute(F,s.T),0,-.1,.62,.35);s.add(voice(Vm,s.T,'oh',1,6),0,0,.30,.55);s.add(voice(Vh,s.T,'ah',0,5),0,0,.24,.6)
    for b in range(40):
        s.add(fdrum(1,'b'),b*s.bar,0,.95,.25);s.add(fdrum(.7,'d'),b*s.bar+3*s.st,-.15,.8,.25);s.add(fdrum(.8,'d'),b*s.bar+6*s.st,.1,.8,.25)
        for q in range(8):
            if b>=8 or q%2:s.add(fdrum(.45 if q%2 else .3,'t'),b*s.bar+q*s.st,.3*(-1)**q,.65,.25)
        if b in(0,16,28):s.add(church(50+K[b],.9,0),b*s.bar,-.3,.36,.55)
    danger(s,38,40,17);return s
def last():
    """坑底，东西一样样还回来：竖琴、长笛、鲁特琴、鼓、人声、钟，最后全在一起"""
    s=S(72,6,40,4.4,5000);NA='d5 - a5 - - g5|f#5 - - - g5 a5|b5 - a5 - g5 e5|d5 - - - - -|d5 - a5 - - b5|a5 - c6 - d6 -|c6 - a5 b5 g5 -|a5 - - - - -';NB='d6 - - e6 f#6 -|g6 - f#6 e6 d6 -|e6 - - d6 b5 -|a5 - - - - -|b5 - c6 d6 g6 -|f#6 - e6 - d6 a5|b5 - a5 - e5 g5|d5 - - - - -'
    CA_='d3 a3 d4 f#4|d3 a3 d4 a4|g3 d4 g4 b4|d3 a3 d4 f#4|d3 a3 f#4 a4|a2 e3 c4 e4|c3 g3 e4 g4|a2 e3 a3 c#4';CB_='d3 a3 f#4 a4|g3 d4 g4 b4|e3 b3 e4 g4|a2 e3 a3 c#4|g3 d4 g4 b4|d3 a3 d4 a4|g3 d4 b3 e4|d3 a3 d4 f#4'
    s.pl(harp,'d5 - a5 - - g5|f5 - e5 - d5 -',0,-12,.5,2.4,pan=.2,vol=.85,wet=.5);s.arp(harp,'d3 a3 d4 a4|d3 a3 d4 a4',['0 . . 1 . .'],0,.4,3,pan=.1,vol=.6);s.arp(harp,CA_,P1,2,.44,pan=.25,vol=.6);s.pl(harp,'d5 - a5 - - g5|f#5 - - - g5 a5',2,-12,.55,1.8,pan=.2,vol=.7)
    Fl=s.ev(NA,2,0,.7,.4)[3:];Fl+=s.ev(NB,10,0,.85,.4)+s.ev(NA,18,0,.8,.5)+s.ev(NB,26,0,.9,.5);s.add(flute(Fl,s.T),0,-.18,.58,.5)
    for b,c in((10,CB_),(18,CA_),(26,CB_)):s.arp(harp,c,P1,b,.55,pan=.25,vol=.62);s.arp(lute,c,['0 1 2 3 2 1'],b,.45,1.5,pan=-.35,vol=.62)
    s.arp(lute,'|'.join(CA_.split('|')[4:]),['0 . 1 2 3 2'],6,.45,1.6,pan=-.35,vol=.7);s.pl(lute,NB,26,-12,.6,1.4,pan=-.3,vol=.8)
    hi='a4 - - - - -|b4 - - - - -|g4 - - - - -|a4 - - - - -|b4 - - - d5 -|a4 - - - - -|g4 - - - e4 -|f#4 - - - - -';lo='d3 - - - - -|g3 - - - - -|e3 - - - - -|a2 - - - - -|g3 - - - - -|d3 - - - - -|g3 - - - - -|d3 - - - - -';ha='f#4 - - - - -|a4 - - - - -|b4 - - - - -|a4 - - - - -|a4 - - - - -|c5 - - - - -|c5 - - - b4 -|a4 - - - - -';la='d3 - - - - -|d3 - - - - -|g3 - - - - -|d3 - - - - -|d3 - - - - -|a2 - - - - -|c3 - - - - -|a2 - - - - -'
    s.add(voice(s.ev(hi,10,0,.8)+s.ev(ha,18,0,.75)+s.ev(hi,26,0,1),s.T,'ah',0,6),0,0,.28,.75);s.add(voice(s.ev(lo,10,0,.85)+s.ev(la,18,0,.8)+s.ev(lo,26,0,1),s.T,'oh',1,6),0,0,.30,.7);s.add(gurdy([(10*s.bar,38,24*s.bar,.55)],s.T,None,1.2),0,.1,.20,.4)
    for b in range(6,34):
        s.add(fdrum(.5 if b<10 else .9,'d' if b<10 else 'b'),b*s.bar,0,.85,.35)
        if b>=10:s.add(fdrum(.55,'d'),b*s.bar+3*s.st,-.2,.6,.35);[s.add(fdrum(.45,'t'),b*s.bar+q*s.st,.25,.5,.35) for q in((4,5) if b%2 else (4,))]
    for b,k in((10,62),(14,57),(18,62),(22,57),(26,62),(28,64),(30,67),(32,62)):s.add(church(k,.85,0),b*s.bar,-.3,.32,.7)
    for b in range(10,34):
        if b%2==0:s.add(bellk([86,88,90,93][b//2%4],.4,0),b*s.bar+2*s.st,.5,.22,.7)
    s.pl(harp,'d5 - a5 - - b5|a5 - f#5 - d5 -|g4 - b4 - d5 -|d5 - - - - -|a4 - - - - -|d4 - - - - -',34,-12,.5,2.6,pan=.2,vol=.85,wet=.5);s.arp(harp,'d3 a3 d4 f#4|d3 a3 d4 a4|g2 d3 g3 b3|d3 a3 d4 f#4|d3 a3 d4 f#4|d3 a3 d4 a4',['0 . 1 . 2 .'],34,.4,3,pan=.1,vol=.6);return s
def town():
    """坑边镇：傍晚，一把鲁特琴在屋檐底下弹，笛子跟着哼。暖，但每句都往下落"""
    s=S(72,6,32,3,4600);C1='d3 a3 d4 f4|c3 g3 c4 e4|bb2 f3 bb3 d4|a2 e3 a3 c#4|d3 a3 d4 f4|f3 c4 f4 a4|g3 d4 g4 bb4|a2 e3 a3 e4'
    M1='a4 - d5 - e5 f5|e5 - c5 - g4 -|f4 - bb4 - d5 -|c#5 - - - a4 -|d5 - f5 - a5 g5|f5 - e5 - c5 -|d5 - bb4 - g4 -|a4 - - - - -';M2='a5 - - g5 f5 e5|g5 - e5 - c5 -|f5 - d5 - bb4 -|e5 - - - - -|d5 e5 f5 - a5 -|c6 - a5 - f5 -|bb5 - g5 - d5 -|c#5 - - d5 - -'
    for b in(0,8,16,24):s.arp(lute,C1,['0 . 2 1 3 .','0 . 1 2 3 2'],b,.42,1.7,pan=-.3,vol=.74)
    s.pl(lute,M1,0,0,.52,1.5,pan=-.2,vol=.72);s.pl(harp,M1,16,-12,.42,1.9,pan=.3,vol=.5);s.pl(harp,'d5 - a5 - f5 -|- - e5 - c5 -|d5 - f5 - bb5 -|a5 - - - - -',24,0,.36,1.9,pan=.3,vol=.45)
    s.add(flute(s.ev(M1,8,0,.58,.5,.1)+s.ev(M2,16,0,.64,.6,.1)+s.ev(M1,24,0,.54,.7,.1),s.T,.9),0,.05,.56,.6)
    s.add(voice(s.ev('d4 - - - - -|c4 - - - - -|d4 - - - - -|c#4 - - - - -|d4 - - - - -|f4 - - - - -|g4 - - - - -|e4 - - - - -',24,0,.42),s.T,'oo'),0,0,.13,.85)
    for b,k in((7,57),(15,50),(23,57),(31,50)):s.add(church(k,.55,0),b*s.bar,-.45,.22,.9)
    danger(s,38,32,16,.6);return s
def sea():
    """深海：很慢。竖琴像从水面上漏下来的，笛子很远，底下一直有个很大的东西在哼"""
    s=S(44,8,20,7,2600);wind(s,.05);s.add(gurdy([(0,38,s.L,.5)],s.T,None,.25,.4),0,0,.20,.8)
    s.arp(harp,'d3 a3 e4 f4|bb2 f3 d4 a4|g2 d3 bb3 a4|a2 e3 c4 g4|d3 a3 f4 c5|bb2 f3 d4 e5|f2 c3 a3 g4|a2 e3 b3 d4',['0 . . 1 . 2 . 3','0 . 1 . . 3 . .'],0,.38,4.2,pan=.2,vol=.62,wet=.75);s.k=[]
    for b0 in(8,16):s.arp(harp,'d3 a3 e4 f4|bb2 f3 d4 a4|g2 d3 bb3 a4|a2 e3 c4 g4',['0 . . 1 . 2 . 3','0 . 1 . . 3 . .'],b0,.36,4.2,pan=.2,vol=.60,wet=.75)
    for b0 in(12,):s.arp(harp,'d3 a3 f4 c5|bb2 f3 d4 e5|f2 c3 a3 g4|a2 e3 b3 d4',['0 . 2 . 3 . 1 .'],b0,.38,4.2,pan=-.2,vol=.60,wet=.75)
    s.add(flute(s.ev('. . . . . . . .|. . . . a5 - - -|- - f5 - e5 - - -|- - - - - - . .|d5 - - - - - a5 -|- - - - g5 - f5 -|e5 - - - - - - -|- - - - . . . .|f5 - - - - - e5 -|d5 - - - - - - -|bb4 - - - d5 - - -|c5 - - - - - - -|a5 - - - - - c6 -|- - - - bb5 - a5 -|g5 - - - f5 - - -|e5 - - - - - - -|d5 - - - - - - -|- - - - . . . .',2,0,.56,.7,.16),s.T,1.2),0,-.15,.54,.95)
    s.add(voice(s.ev('d3 - - - - - - -|- - - - - - - -|c3 - - - - - - -|- - - - - - - -|d3 - - - - - - -|- - - - - - - -|bb2 - - - - - - -|a2 - - - - - - -|d3 - - - - - - -|- - - - - - - -|f3 - - - - - - -|- - - - - - - -|g3 - - - - - - -|- - - - - - - -|a3 - - - - - - -|- - - - - - - -',4,0,.55,0,.4),s.T,'oo',1,4),0,0,.24,.95)
    r=np.random.default_rng(8)
    for b in range(20):
        if r.random()<.6:s.add(bellk(int(r.choice([81,84,86,89,93])),.25+.2*r.random(),0),b*s.bar+int(r.integers(0,8))*s.st,r.uniform(-.8,.8),.26,.95)
    danger(s,38,20,17,.7);return s
def home():
    """往上走：两支笛子，一支问一支答，后来叠在一起。竖琴一直往上爬，镇上那支曲子的头两句藏在里头"""
    s=S(80,6,40,3.4,4900);A_='d3 a3 d4 f4|c3 g3 e4 g4|bb2 f3 d4 f4|f3 c4 f4 a4|g3 d4 g4 bb4|d3 a3 f4 a4|c3 g3 e4 g4|d3 a3 d4 f4';B_='f3 c4 f4 a4|c3 g3 e4 g4|d3 a3 f4 a4|bb2 f3 d4 f4|f3 c4 a4 c5|g3 d4 bb4 d5|c3 g3 e4 g4|d3 a3 d4 f#4'
    P=['0 1 2 3 2 1','0 2 1 3 1 2'];Q='a4 - d5 - e5 f5|e5 - c5 - - -|. . . . . .|. . . . . .|d5 - g5 - a5 bb5|a5 - f5 - - -|. . . . . .|. . . . . .';W='. . . . . .|. . . g4 a4 c5|d5 - f5 - e5 d5|c5 - - a4 - -|. . . . . .|. . . a4 d5 f5|g5 - e5 - c5 e5|d5 - - - - -'
    N1='a5 - - c6 a5 f5|g5 - e5 - g5 -|f5 - a5 - d6 -|d6 - bb5 - - -|c6 - a5 - f5 a5|bb5 - - g5 bb5 d6|c6 - g5 - e5 -|d5 - - - - -';N2='f5 - - a5 f5 c5|e5 - c5 - e5 -|d5 - f5 - a5 -|bb5 - f5 - - -|a5 - f5 - c5 f5|g5 - - d5 g5 bb5|g5 - e5 - c5 -|a4 - - - - -'
    for b,c in((0,A_),(8,A_),(16,B_),(24,B_)):s.arp(harp,c,P,b,.44+.03*(b//8),1.7,pan=.22,vol=.66)
    for b,c in((8,A_),(16,B_),(24,B_)):s.arp(lute,c,['0 . 2 . 3 2'],b,.42,1.5,pan=-.32,vol=.60)
    s.arp(harp,A_,['0 . 1 2 . 3'],32,.40,2.4,pan=.2,vol=.62)
    s.add(flute(s.ev(Q,8,0,.62,.5,.1)+s.ev(N1,16,0,.78,.45)+s.ev(N1,24,0,.84,.45)+s.ev(Q,32,0,.52,.7,.1),s.T),0,-.28,.56,.5)
    s.add(flute(s.ev(W,8,0,.60,.5,.1)+s.ev(N2,24,0,.74,.45)+s.ev(W,32,0,.52,.7,.1),s.T,.8),0,.30,.50,.5)
    s.add(voice(s.ev('f4 - - - - -|g4 - - - - -|a4 - - - - -|f4 - - - - -|a4 - - - - -|bb4 - - - - -|g4 - - - - -|f#4 - - - - -',24,0,.8),s.T,'ah',0,6),0,0,.26,.75);s.add(voice(s.ev('f3 - - - - -|c3 - - - - -|d3 - - - - -|bb2 - - - - -|f3 - - - - -|g3 - - - - -|c3 - - - - -|d3 - - - - -',16,0,.7)+s.ev('f3 - - - - -|c3 - - - - -|d3 - - - - -|bb2 - - - - -|f3 - - - - -|g3 - - - - -|c3 - - - - -|d3 - - - - -',24,0,.85),s.T,'oh',1,6),0,0,.26,.7)
    for b in range(12,32):
        s.add(fdrum(.55 if b<16 else .8,'d' if b<16 else 'b'),b*s.bar,0,.75,.35);s.add(fdrum(.45,'d'),b*s.bar+3*s.st,-.2,.5,.35)
        if b>=16:[s.add(fdrum(.38,'t'),b*s.bar+q*s.st,.25,.42,.35) for q in((2,5) if b%2 else (5,))]
    for b,k in((16,65),(20,62),(24,65),(28,65),(31,62)):s.add(church(k,.6,0),b*s.bar,-.35,.22,.8)
    danger(s,38,40,19,.7);return s
SONGS={k:globals()[k] for k in 'rim fall ear flee mute spore climb gale leaf bone city last town sea home'.split()}
if __name__=='__main__':
    J=json.load(open(O+'len.json')) if os.path.exists(O+'len.json') else {}
    for n in sys.argv[1:] or SONGS:
        L,F=SONGS[n]().out(n);J[n]=round(L,5);json.dump(J,open(O+'len.json','w'))
