"""配乐：全部自己写、自己算（没有用任何现成的曲子和采样）。放克底子：贝斯、鼓、电钢琴、刮弦吉他、弦乐、铜管
python3 tools/tunes.py [名字] → mus/名字.mp3 → mus.js"""
import numpy as np,sys,os,subprocess,base64,json
from scipy.signal import butter,sosfilt,fftconvolve
SR=32000;D=os.path.dirname(os.path.abspath(__file__))+'/../';os.makedirs(D+'mus',exist_ok=True);rng=np.random.default_rng(11)
f=lambda m:440*2**((m-69)/12)
def flt(x,k,c,o=2):return sosfilt(butter(o,np.array(c)/(SR/2) if np.ndim(c) else c/(SR/2),k,output='sos'),x)
def env(n,a,d,s=0,r=.03):
    t=np.arange(n)/SR;e=np.minimum(1,t/a)*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d));k=min(n,int(r*SR));e[-k:]*=np.linspace(1,0,k);return e
saw=lambda p:2*(p%1)-1
class T:
    def __init__(s,bpm,bars,beats=4):s.b=60/bpm;s.L=bars*beats*s.b;s.n=int((s.L+4)*SR);s.t={};s.beats=beats
    def add(s,tr,x,beat,v=1,pan=0,sw=0):
        i=int((beat*s.b+sw)*SR);b=s.t.setdefault(tr,np.zeros((s.n,2)));x=x[:s.n-i];b[i:i+len(x),0]+=x*v*np.cos((pan+1)*np.pi/4)*1.2;b[i:i+len(x),1]+=x*v*np.sin((pan+1)*np.pi/4)*1.2
def bass(m,d,v=1,slap=0):
    n=int((d+.06)*SR);t=np.arange(n)/SR;p=f(m)*t;x=np.sin(6.283*p)*.8+.45*np.sin(12.566*p)*np.exp(-t*7)+.35*saw(p)*np.exp(-t*11)+.2*np.sin(18.85*p)*np.exp(-t*14);x=np.tanh(x*1.7)
    if slap:x+=flt(rng.normal(0,1,n),'bandpass',(1400,4200))*np.exp(-t*85)*1.1
    return flt(x,'lowpass',1500)*env(n,.004,.45,.25,.05)*v
def ep(ns,d,v=1):
    n=int((d+.35)*SR);t=np.arange(n)/SR;x=0
    for m in ns:
        w=6.283*f(m)*t;x=x+np.sin(w+1.5*np.exp(-t*5)*np.sin(w)+.9*np.exp(-t*28)*np.sin(w*14))*np.exp(-t*(1.1+m*.012))
    return x/len(ns)**.7*(1+.12*np.sin(6.283*5.2*t))*env(n,.003,9,1,.3)*v
def gtr(ns,d,v=1,up=0):# 刮弦
    n=int((d+.03)*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for i,m in enumerate(ns[::-1] if up else ns):
        k=int(i*.006*SR);q=np.zeros(n);P=int(SR/f(m));e=rng.uniform(-1,1,P);e=np.convolve(e,[.5,.5],'same');L=int(np.ceil((n-k)/P));o=[]
        for _ in range(L):o.append(e);e=.985*(e+np.roll(e,1))/2
        if n>k:q[k:]=np.concatenate(o)[:n-k]
        x+=q
    x=flt(x,'highpass',350);return np.tanh(x*.9)*env(n,.001,.14 if d<.2 else .6,0,.02)*v
def wah(x,a=700,b=2300,d=.12):
    t=np.arange(len(x))/SR;y=np.zeros(len(x));H=256;zl=zb=0.
    fc=a+(b-a)*np.exp(-((t-.05)/d)**2);k=2*np.sin(np.pi*np.minimum(fc,5000)/SR);o=np.empty(len(x))
    for i in range(len(x)):
        h=x[i]-zl-.28*zb;zb+=k[i]*h;zl+=k[i]*zb;o[i]=zb
    return o
def strs(ns,d,v=1,a=.12):
    n=int((d+.4)*SR);t=np.arange(n)/SR;x=0
    for m in ns:
        for dt in(-.07,.0,.06):x=x+saw(f(m+dt)*t+rng.random()+.0006*np.sin(6.283*5.4*t+rng.random()*6))
    return flt(flt(x,'lowpass',3400),'highpass',220)/len(ns)**.8*.2*env(n,a,9,1,.4)*v
def brass(ns,d,v=1):
    n=int((d+.08)*SR);t=np.arange(n)/SR;x=0
    for m in ns:
        w=f(m)*(1-.03*np.exp(-t*40))*t
        for h in range(1,11):x=x+np.sin(6.283*h*w)/h**1.05*(1-np.exp(-t*(70/h)))
    return np.tanh(x*.5)*env(n,.012,.5,.55,.06)*v
def kick(v=1):n=int(.34*SR);t=np.arange(n)/SR;return np.tanh((np.sin(6.283*(48*t+9*(1-np.exp(-t*32))/3.2))*np.exp(-t*10)+rng.normal(0,.35,n)*np.exp(-t*260))*1.5)*v
def snr(v=1,g=0):n=int(.24*SR);t=np.arange(n)/SR;return(np.sin(6.283*195*t)*np.exp(-t*28)*.6+flt(rng.normal(0,1,n),'highpass',1500)*np.exp(-t*(34 if g else 17))*.7)*v
def hat(v=1,o=0):n=int((.3 if o else .06)*SR);t=np.arange(n)/SR;return flt(rng.normal(0,1,n),'highpass',7200)*np.exp(-t*(13 if o else 75))*v
def rim(v=1):n=int(.09*SR);t=np.arange(n)/SR;return(np.sin(6.283*1700*t)+np.sin(6.283*820*t))*np.exp(-t*75)*.5*v
def clap(v=1):n=int(.2*SR);t=np.arange(n)/SR;e=sum(np.where(t>=k,np.exp(-(t-k)*(150 if k<.03 else 24)),0) for k in(0,.011,.022,.031));return flt(rng.normal(0,1,n),'bandpass',(900,4200))*e*.7*v
def shk(v=1):n=int(.07*SR);t=np.arange(n)/SR;return flt(rng.normal(0,1,n),'bandpass',(4200,9500))*np.sin(np.pi*np.minimum(1,t/.07))*v
def crash(v=1):n=int(1.8*SR);t=np.arange(n)/SR;return flt(rng.normal(0,1,n),'highpass',4200)*np.exp(-t*2.6)*v
def lead(m,d,v=1,pm=None):# 主奏：带点毛边的风琴
    n=int((d+.05)*SR);t=np.arange(n)/SR;fr=f(m)*np.ones(n)
    if pm is not None:k=np.exp(-t*30);fr=f(m)*(1-k)+f(pm)*k
    p=np.cumsum(fr)/SR+.0022*np.sin(6.283*5.8*t)*np.minimum(1,t/.25);x=np.sin(6.283*p)+.55*np.sin(12.566*p)+.33*np.sin(18.85*p)+.16*np.sin(25.13*p)+.1*saw(p);return np.tanh(x*1.1)*env(n,.008,3,.8,.05)*v
def fl(m,d,v=1):
    n=int((d+.12)*SR);t=np.arange(n)/SR;vb=1+.005*np.sin(6.283*5*t)*np.minimum(1,t/.4);p=np.cumsum(f(m)*vb)/SR;return(np.sin(6.283*p)+.22*np.sin(12.566*p)+.07*np.sin(18.85*p)+flt(rng.normal(0,.05,n),'bandpass',(1500,5000)))*env(n,.05,9,1,.12)*v
def pn(m,d,v=1):
    n=int((d+.9)*SR);t=np.arange(n)/SR;x=0
    for h in range(1,9):x=x+np.sin(6.283*f(m)*h*np.sqrt(1+.0004*h*h)*t+h)*np.exp(-t*(1.2+.5*h+m*.012))/h**1.25
    return x*env(n,.003,9,1,.5)*v*.8
N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def ch(s):# Dm9 G13 Bb^7 A7#9 …… → 低音, 手型
    r=N[s[0]];i=1
    if len(s)>1 and s[1] in'b#':r+=-1 if s[1]=='b' else 1;i=2
    q={'m9':(3,7,10,14),'m7':(3,7,10,12),'13':(4,10,14,21),'^7':(4,7,11,14),'7#9':(4,10,15,19),'7b9':(4,10,13,19),'m6':(3,7,9,14),'9':(4,7,10,14),'sus':(5,10,14,19),'m':(3,7,12,15),'dim':(3,6,9,12)}[s[i:]];b=36+r if r<8 else 24+r
    v=[]
    for k in q:
        m=48+r+k
        while m>71:m-=12
        while m<57:m+=12
        v.append(m)
    return b,sorted(v)
def verb(x,s=1.4,w=.18):
    n=int(s*SR);t=np.arange(n)/SR;ir=np.stack([flt(rng.normal(0,1,n),'lowpass',5200)*np.exp(-t*5/s) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));return np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)*w
MX=dict(bass=.62,ep=.26,gtr=.24,str=.42,br=.2,kick=.75,snr=.42,hat=.2,rim=.3,lead=.2,fl=.26,pn=.3,crash=.16,shk=.2)
def out(s,name,vol=-15.5,sc=.25):
    m=np.zeros((s.n,2));wet=np.zeros((s.n,2))
    kd=np.ones(s.n)
    if 'kick' in s.t and sc:
        k=np.abs(s.t['kick'][:,0]);w=int(.09*SR);e=np.convolve(k,np.ones(w)/w,'full')[:s.n];kd=1-sc*np.minimum(1,e/(e.max()+1e-9)*1.6)
    for k,x in s.t.items():
        g=MX[k]*(1 if k in('kick','snr','hat','rim') else kd[:,None]);m+=x*g;wet+=x*g*dict(bass=0,kick=.02,snr=.3,hat=.1,ep=.5,gtr=.3,str=.8,br=.6,rim=.5,lead=.7,fl=1,pn=.8,crash=.5,shk=.2)[k]
    m+=verb(wet);L=int(s.L*SR);m[:s.n-L]+=m[L:];m=m[:L];m=flt(m.T,'highpass',45).T
    # 手机喇叭：低频少一点，中频顶一点
    m=m+.25*flt(m.T,'bandpass',(700,3200)).T;r=np.sqrt((m**2).mean());m=np.tanh(m/r*10**(vol/20)*1.25)/1.02
    x=np.concatenate([m[-int(.15*SR):],m,m[:int(.4*SR)]]);p=f'/tmp/{name}.wav'
    import wave;w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ac','2','-b:a','72k',D+f'mus/{name}.mp3'],check=True);J=json.load(open(D+'mus/len.json')) if os.path.exists(D+'mus/len.json') else {};J[name]=round(L/SR,5);json.dump(J,open(D+'mus/len.json','w'));print(name,round(s.L,1),'秒',os.path.getsize(D+f'mus/{name}.mp3')//1024,'KB')
def funk(s,bars,ch_,o):
    B=s.beats;sw=.018
    for b in range(bars):
        c0=ch_[b%len(ch_)].split();q=b*B;fill=b%8==7
        for h in range(2):
            c=c0[h] if len(c0)>h else c0[0];lo,v=ch(c);z=q+h*2
            if h and len(c0)<2:
                bp=o.get('b2',[(0,0,.4),(.75,0,.2),(1.5,10,.2),(1.75,12,.22)])
            else:bp=o.get('b1',[(0,0,.45),(.75,0,.2),(1,12,.18),(1.5,7,.3)])
            for t,i,d in bp:s.add('bass',bass(lo+i,d*s.b*1.6,1,i==12),z+t,1,0,sw if t%.5 else 0)
            for t,d,vv in o.get('ep',[(.5,.5,.9),(1.25,.6,.7)]):s.add('ep',ep(v,d*s.b,vv),z+t,1,-.25,sw if t%.5 else 0)
            if o.get('gtr') and b>=o.get('gin',0):
                for t in np.arange(0,2,.25):
                    on=(int(t*4)+b)%8 in(2,3,6);g=gtr([x+12 for x in v[-3:]],.11,1 if on else .32,int(t*4)%2);s.add('gtr',wah(g) if on else g*.7,z+t,1,.45,sw if (t*4)%2 else 0)
        if o.get('dr',1):
            for t in o.get('k',[0,.75,2.5]):s.add('kick',kick(),q+t,1)
            for t in(1,3):s.add('snr',snr() if not o.get('soft') else rim(),q+t,1);o.get('clap') and s.add('snr',clap(.7),q+t,1)
            for t in(1.75,2.25,3.75):s.add('snr',snr(.17,1),q+t,1,0,sw)
            for t in np.arange(0,4,.25):s.add('hat',hat(.9 if (t*2)%2==1 else .45,t==3.5 and b%2),q+t,1,.2,sw if (t*4)%2 else 0)
            if fill:[s.add('snr',snr(.35+.12*i),q+3+i*.25,1) for i in range(4)]
            if b%8==0:s.add('crash',crash(),q,1,-.2)
def mel(s,tr,fn,seq,st,v=1,pan=0,oct_=0):# "D5:1 F5:.5 -:1"
    t=st;pm=None
    for w in seq.split():
        n,d=w.split(':');d=float(d)
        if n!='-':
            m=N[n[0]]+(1 if '#' in n else -1 if 'b' in n else 0)+12*(int(n[-1])+1)+oct_;x=fn(m,d*s.b*.93,v,pm) if fn is lead else fn(m,d*s.b*.95,v);s.add(tr,x,t,1,pan);pm=m
        t+=d
    return t
def home():
    s=T(112,24);C=['Dm9','G13','Bb^7 A7#9','Dm9','Dm9','G13','Bb^7 A7b9','Dm9'];funk(s,24,C,dict(gtr=1,clap=1))
    A='-:.5 A4:.5 D5:.5 F5:1 E5:.5 D5:1 E5:1.5 D5:.5 B4:1 G4:1 F5:1 E5:.5 D5:.5 C#5:1 G5:1 F5:2.5 -:1.5';B='-:.5 A5:.5 G5:.5 F5:1 D5:.5 F5:1 E5:1 D5:.5 E5:.5 G5:1 B4:1 D5:.75 F5:.75 A5:.5 Bb5:.75 A5:.75 G5:.5 D5:3 -:1'
    mel(s,'lead',lead,A,0);mel(s,'lead',lead,B,16);mel(s,'br',lambda m,d,v:brass([m,m-5],d,v),A,32,.9);mel(s,'br',lambda m,d,v:brass([m,m-4],d,v),B,48,.9)
    for b in range(16,24):
        c=C[b%8].split()[0];_,v=ch(c);s.add('str',strs([x+12 for x in v],4*s.b),b*4,.8);mel(s,'fl',fl,['D6:.5 C6:.5 A5:1 F5:.5 A5:1.5','B5:1 A5:.5 G5:1.5 D5:1','D6:1.5 C6:.5 C#6:2','A5:3 -:1'][b%4],b*4,.9,.2)
    for b in(3,7,11,15,23):[s.add('br',brass([62,65,69,72],.1,.9),b*4+t,1,.3) for t in(2.5,3.25)]
    out(s,'home')
def walk():
    s=T(88,24);C=['Em9','A13','C^7','B7#9','Em9','A13','F#m7 B7b9','Em9'];funk(s,24,C,dict(gtr=1,gin=8,soft=1,b1=[(0,0,.7),(1.25,7,.2),(1.5,10,.35)],b2=[(0,12,.3),(.75,10,.2),(1.25,7,.4)],k=[0,1.5,2.75],ep=[(.5,1,.8)]))
    P=['B5:1.5 G5:.5 E5:2','F#5:1 E5:.5 C#5:.5 A4:2','G5:1.5 E5:.5 B5:2','A5:1 G5:.5 F#5:.5 D#5:2','E5:.5 G5:.5 B5:1 D6:2','C#6:1.5 B5:.5 A5:2','A5:.5 G5:.5 E5:1 F#5:1 D#5:1','E5:3 -:1']
    for b in range(24):
        if b%16<8 or b>=16:mel(s,'fl',fl,P[b%8],b*4,.95,.1)
        else:mel(s,'pn',pn,P[(b+4)%8],b*4,.8,-.3,-12)
    out(s,'walk',-17)
def case():
    s=T(76,16);C=['Dm9','Bb^7','Gm7','A7b9','Dm9','Bb^7','Em7 A7b9','Dm9']
    for b in range(16):
        q=b*4;c=C[b%8].split()
        for h in range(2):lo,v=ch(c[h] if len(c)>h else c[0]);s.add('bass',bass(lo,1.8*s.b,.8),q+h*2);s.add('str',strs(v,2*s.b,1,.35),q+h*2,.7)
        _,v=ch(c[0]);[s.add('pn',pn(v[i%4]+12*(i//4),.5*s.b,.7),q+i*.5,1,-.2+.06*i) for i in range(8)]
        for t in range(4):s.add('rim',rim(.35),q+t,1,.4)
        if b>=8:mel(s,'fl',fl,['A5:3 F5:1','D5:2 F5:2','Bb5:3 A5:1','G5:2 E5:2','F5:1 A5:1 D6:2','C6:1.5 Bb5:.5 A5:2','G5:2 C#5:2','D5:3 -:1'][b%8],q,.8)
    out(s,'case',-18.5,0)
def verdict():
    s=T(126,24);C=['Cm9','Cm9','Ab^7','G7#9','Cm9','F13','Ab^7 G7b9','Cm9'];funk(s,24,C,dict(gtr=1,clap=1,b1=[(0,0,.3),(.5,0,.2),(1,12,.2),(1.5,10,.2),(1.75,7,.2)],b2=[(0,0,.3),(.5,7,.2),(1,10,.2),(1.5,12,.3)],k=[0,.75,2,2.75]))
    P=['C5:.5 Eb5:.5 G5:.5 C6:1.5 Bb5:1','G5:1 F5:.5 Eb5:.5 G5:2','Ab5:1.5 G5:.5 C6:2','B5:1 G5:.5 F5:.5 D5:2','Eb5:.5 G5:.5 C6:1 D6:.5 Eb6:1.5','D6:1 C6:.5 A5:.5 F5:2','C6:1 Ab5:1 B5:1 D6:1','C6:3 -:1']
    for b in range(24):
        _,v=ch(C[b%8].split()[0]);s.add('str',strs([x+12 for x in v[:3]],4*s.b,1,.06),b*4,.75)
        if b>=8:mel(s,'br',lambda m,d,v:brass([m,m-12],d,v),P[b%8],b*4,.9);b>=16 and mel(s,'str',lambda m,d,v:strs([m,m+12],d,v*1.6,.03),P[b%8],b*4,1,.3)
        for i in range(16):s.add('str',strs([ch(C[b%8].split()[0])[0]+24+(12 if i%4==3 else 0)],.1,.9,.006),b*4+i*.25,.7,-.4)
    out(s,'verdict',-15)
def truth():
    s=T(60,16);C=['Am9','F^7','Dm7','E7b9','Am9','F^7','Bm7 E7b9','Am9'];P=['E5:2 C5:1 A4:1','C5:3 A4:1','F5:2 D5:1 A4:1','G#4:3 B4:1','E5:1 A5:2 G5:1','E5:2 C5:2','D5:1 F5:1 E5:1 B4:1','A4:4']
    for b in range(16):
        q=b*4;c=C[b%8].split();lo,v=ch(c[0]);[s.add('pn',pn(x,1.4*s.b,.55),q+i*.5,1,-.3+.15*i) for i,x in enumerate([lo+12]+v[:3])];mel(s,'pn',pn,P[b%8],q,1,.1);s.add('str',strs(v,4*s.b,1,1.2),q,.28+.03*(b//4))
        if b>=8:mel(s,'fl',fl,P[b%8],q,.55,.3,12)
    out(s,'truth',-19,0)
# ---------- 2.1：庭审分三天，戳穿、对质、反转、难过各有各的 ----------
def dayrun(s,C,P,n0,n1,tr,fn,**k):
    for b in range(n0,n1):mel(s,tr,fn,P[b%len(P)],b*4,**k)
def court1():# 第一天：稳，指头敲桌子的感觉，慢慢加人
    s=T(98,32);C=['Am9','Am9','F^7','E7#9','Am9','D13','Bm7 E7b9','Am9','F^7','G13','Em9','Am9','F^7','D13','Bm7','E7b9'];funk(s,32,C,dict(soft=1,b1=[(0,0,.5),(1,7,.2),(1.5,10,.3)],b2=[(0,0,.3),(.5,12,.2),(1,10,.2),(1.5,7,.3)],k=[0,1.75,2.5],ep=[(0,.9,.8),(1.5,.4,.6)]))
    P=['A4:.5 C5:.5 E5:1 -:.5 D5:.5 C5:1','B4:1.5 C5:.5 A4:2','A4:.5 C5:.5 F5:1 E5:1 C5:1','D5:1 C5:.5 B4:.5 G#4:2','E5:.5 G5:.5 A5:1 -:.5 G5:.5 E5:1','F#5:1.5 E5:.5 D5:2','D5:.5 F5:.5 A5:1 G#5:1 E5:1','A5:3 -:1','C5:.5 E5:.5 A5:1.5 G5:.5 E5:1','D5:1.5 E5:.5 B4:2','G5:1 F#5:.5 E5:.5 B5:2','A5:1 G5:.5 E5:.5 C5:2','F5:.5 A5:.5 C6:1 B5:.5 A5:.5 E5:1','F#5:1 A5:1 D6:2','D6:.5 C6:.5 B5:1 A5:1 F5:1','G#5:2 B5:1 -:1']
    dayrun(s,C,P,8,16,'pn',pn,v=.85,pan=-.15);dayrun(s,C,P,16,24,'fl',fl,v=.8,pan=.2);dayrun(s,C,P,24,32,'pn',pn,v=.85,pan=-.15)
    for b in range(32):
        if b>=16:_,v=ch(C[b%16].split()[0]);s.add('str',strs(v,4*s.b,1,.4),b*4,.5)
        for t in range(4):s.add('shk',shk(.6),b*4+t+.5,1,-.4)
    out(s,'court1',-17)
def court2():# 第二天：紧，贝斯一直往前拱
    s=T(112,32);C=['Dm9','Dm9','Bb^7','A7#9','Gm7','C13','Em7 A7b9','Dm9','Bb^7','C13','Am9','Dm9','Gm7','Bb^7','Em7','A7b9'];funk(s,32,C,dict(gtr=1,gin=8,b1=[(0,0,.2),(.5,0,.2),(1,0,.2),(1.5,12,.2)],b2=[(0,0,.2),(.5,0,.2),(1,10,.2),(1.5,7,.2)],k=[0,1.5,2,2.75],ep=[(.5,.3,.9),(1.75,.3,.7)]))
    P=['D5:.5 D5:.5 F5:.5 A5:1 G5:.5 F5:1','E5:1 F5:.5 E5:.5 D5:2','D5:.5 F5:.5 Bb5:1 A5:1 F5:1','G5:1 E5:.5 C#5:.5 A4:2','Bb5:.5 A5:.5 G5:1 D5:.5 F5:.5 G5:1','E5:1.5 G5:.5 C6:2','Bb5:1 G5:1 C#5:1 E5:1','D5:3 -:1','F5:.5 A5:.5 D6:1.5 C6:.5 Bb5:1','C6:1 G5:1 E5:2','E5:.5 A5:.5 C6:1 B5:1 G5:1','A5:1.5 F5:.5 D5:2','G5:.5 Bb5:.5 D6:1 F6:1 D6:1','D6:1.5 C6:.5 Bb5:2','B5:1 G5:1 E5:1 D5:1','C#5:1 E5:1 G5:1 -:1']
    dayrun(s,C,P,8,16,'lead',lead,v=.8);dayrun(s,C,P,16,24,'pn',pn,v=.9,pan=-.1);dayrun(s,C,P,24,32,'lead',lead,v=.8)
    for b in range(32):
        r=ch(C[b%16].split()[0])[0]+24
        for i in range(8):s.add('str',strs([r+(12 if i in(3,6) else 0)],.16,.8,.006),b*4+i*.5,.6 if b>=8 else .35,-.35)
        if b>=16:_,v=ch(C[b%16].split()[0]);s.add('str',strs([x+12 for x in v[:3]],4*s.b,1,.2),b*4,.45)
        if b%8==7:[s.add('br',brass([57,61,64,67],.12,.9),b*4+t,1,.3) for t in(2.5,3.25)]
    out(s,'court2',-16)
def court3():# 第三天：最燃，铜管顶主旋律
    s=T(128,32);C=['Em9','Em9','C^7','B7#9','Em9','A13','C^7 B7b9','Em9','C^7','D13','Bm7','Em9','Am9','C^7','F#m7','B7b9'];funk(s,32,C,dict(gtr=1,clap=1,b1=[(0,0,.2),(.5,0,.2),(1,12,.2),(1.5,10,.2),(1.75,7,.15)],b2=[(0,0,.2),(.5,7,.2),(1,10,.2),(1.5,12,.3)],k=[0,.75,2,2.5]))
    P=['E5:.5 G5:.5 B5:.5 E6:1.5 D6:1','B5:1 A5:.5 G5:.5 B5:2','C6:1.5 B5:.5 E6:2','D#6:1 B5:.5 A5:.5 F#5:2','G5:.5 B5:.5 E6:1 F#6:.5 G6:1.5','E6:1 C#6:.5 A5:.5 G5:2','E6:1 C6:1 D#6:1 F#6:1','E6:3 -:1','G5:.5 C6:.5 E6:1.5 D6:.5 C6:1','D6:1 A5:1 F#5:2','F#5:.5 B5:.5 D6:1 C#6:1 A5:1','B5:1.5 G5:.5 E5:2','C6:.5 E6:.5 A6:1 G6:1 E6:1','G6:1.5 E6:.5 C6:2','C#6:1 E6:1 A5:1 F#5:1','D#6:1 F#6:1 A6:1 -:1']
    dayrun(s,C,P,0,8,'br',lambda m,d,v:brass([m-12,m-24],d,v),v=.8);dayrun(s,C,P,8,16,'lead',lead,v=.85);dayrun(s,C,P,16,32,'br',lambda m,d,v:brass([m,m-12],d,v),v=.8);dayrun(s,C,P,16,32,'str',lambda m,d,v:strs([m,m+12],d,v*1.5,.03),pan=.3)
    for b in range(32):
        c=C[b%16].split()[0];_,v=ch(c);s.add('str',strs([x+12 for x in v[:3]],4*s.b,1,.06),b*4,.6)
        for i in range(16):s.add('str',strs([ch(c)[0]+24+(12 if i%4==3 else 0)],.1,.9,.006),b*4+i*.25,.6,-.4)
    out(s,'court3',-15)
def push():# 戳穿要紧的那句：曲子当场切过来，一路追到底
    s=T(150,24);C=['Dm9','Dm9','Bb^7','C13','Dm9','F^7','Gm7','A7#9'];funk(s,24,C,dict(gtr=1,clap=1,b1=[(0,0,.18),(.5,0,.18),(1,0,.18),(1.5,12,.18)],b2=[(0,0,.18),(.5,0,.18),(1,10,.18),(1.5,12,.18)],k=[0,.5,2,2.5],ep=[(0,.3,.9),(1.5,.3,.9)]))
    P=['D5:1 A5:1.5 G5:.5 F5:1','E5:.5 F5:.5 G5:1 A5:2','Bb5:1.5 A5:.5 D6:2','C6:1 G5:1 E5:1 G5:1','D6:1.5 C6:.5 A5:1 F5:1','A5:1 C6:1 F6:2','F6:1 D6:1 Bb5:1 G5:1','A5:1 C#6:1 E6:1.5 -:.5']
    dayrun(s,C,P,0,24,'br',lambda m,d,v:brass([m,m-5],d,v),v=.9);dayrun(s,C,P,8,24,'str',lambda m,d,v:strs([m+12,m],d,v*1.7,.02),pan=.25);dayrun(s,C,P,16,24,'lead',lead,v=.7,pan=-.2)
    for b in range(24):
        r=ch(C[b%8])[0]+24
        for i in range(16):s.add('str',strs([r+(0,0,12,0,7,0,12,0)[i%8]],.09,1,.005),b*4+i*.25,.7,-.4)
        for t in(0,1,2,3):s.add('kick',kick(.7),b*4+t,1)
    out(s,'push',-14)
def duel():# 对质：两边一人一句，左右耳朵来回
    s=T(120,16);C=['Gm7','Gm7','Eb^7','D7#9','Cm9','F13','Am7 D7b9','Gm7'];funk(s,16,C,dict(gtr=1,b1=[(0,0,.2),(.75,0,.15),(1,12,.2),(1.5,10,.2)],b2=[(0,0,.2),(.5,7,.2),(1.25,10,.2),(1.5,12,.2)],k=[0,.75,1.5,2.5],clap=1))
    for b in range(0,16,2):
        L=['G5:.5 Bb5:.5 D6:1 C6:.5 Bb5:.5 G5:1','G5:.5 G5:.5 Bb5:1 A5:1 G5:1','C6:.5 Eb6:.5 D6:1 C6:1 G5:1','C6:1 A5:1 F#5:1 D5:1'][b//2%4];Q=['D5:.5 F5:.5 G5:1 F5:.5 D5:.5 C5:1','D5:1 F#5:.5 A5:.5 C6:2','A4:.5 C5:.5 F5:1 Eb5:1 C5:1','G4:.5 Bb4:.5 D5:1 G5:2'][b//2%4]
        mel(s,'br',lambda m,d,v:brass([m,m-12],d,v),L,b*4,.9,-.7);mel(s,'lead',lead,Q,b*4+4,1,.7)
    out(s,'duel',-15)
def twist():# 大反转：心跳 + 往上爬的弦
    s=T(84,8);C=['Cm9','Ab^7','Fm7','G7b9']*2
    for b in range(8):
        lo,v=ch(C[b]);q=b*4
        for t in(0,.35,2,2.35):s.add('kick',kick(.9 if t%1==0 else .55),q+t,1)
        s.add('bass',bass(lo,3.6*s.b,.9),q);s.add('str',strs(v,4*s.b,1,.6),q,.7);s.add('str',strs([x+12 for x in v[1:]],4*s.b,1,1.4),q,.2+.07*b,.3)
        for i in range(16):s.add('str',strs([(72,75,79,80)[i%4]+(b%4==3)*-1],.12,1,.01),q+i*.25,.18+.05*b,-.5)
        mel(s,'pn',pn,['G5:2 Eb5:1 C5:1','C6:3 Ab5:1','F5:2 Ab5:2','B5:3 -:1'][b%4],q,.8)
    out(s,'twist',-16,0)
def sad():# 难过：一架钢琴，后头一点弦
    s=T(66,16);C=['F^7','C^7','Dm9','Am9','Bb^7','F^7','Gm7','C9']*2;P=['A5:2 G5:1 F5:1','E5:3 G5:1','F5:1.5 E5:.5 D5:2','C5:3 E5:1','D5:1 F5:1 A5:2','G5:1.5 F5:.5 C5:2','Bb4:1 D5:1 G5:1 F5:1','E5:3 -:1']
    for b in range(16):
        q=b*4;lo,v=ch(C[b]);[s.add('pn',pn(x,1.5*s.b,.5),q+i*.5,1,-.3+.1*i) for i,x in enumerate([lo+12,v[0],v[1],v[2],v[3],v[2],v[1],v[2]])];mel(s,'pn',pn,P[b%8],q,1,.1);s.add('str',strs(v,4*s.b,1,1.1),q,.22+.02*b)
        if b>=8:mel(s,'fl',fl,P[b%8],q,.45,.3)
    out(s,'sad',-18.5,0)
A=dict(home=home,court1=court1,court2=court2,court3=court3,push=push,duel=duel,twist=twist,sad=sad,walk=walk,case=case,verdict=verdict,truth=truth)
for k in(sys.argv[1:] or A):A[k]()
J=json.load(open(D+'mus/len.json'));open(D+'mus.js','w').write('window.__MUS={len:'+json.dumps(J)+','+','.join(k+':"'+base64.b64encode(open(D+f'mus/{k}.mp3','rb').read()).decode()+'"' for k in A)+'}')
