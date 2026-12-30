"""50 秒，120 拍，一拍半秒，共 100 拍。全部自己写、自己算。→ /tmp/gb/mus.npy (48k 立体声)"""
import os;H=os.path.dirname(os.path.abspath(__file__));P=H+'/../../judge/tools/tunes.py';exec(open(P,encoding='utf8').read().split('def home():')[0].replace('__file__',repr(P)))
s=T(120,26);b_=s.b;MX.update(pz=.34,xy=.2,tim=.55,cl=.16,hrp=.26)
def pz(m,v=1):# 拨弦
    n=int(.55*SR);t=np.arange(n)/SR;x=sum(np.sin(6.283*f(m)*h*t+h)*np.exp(-t*(7+3.2*h))/h**1.1 for h in range(1,8));return (x+flt(rng.normal(0,1,n),'bandpass',(900,3500))*np.exp(-t*170)*.35)*np.minimum(1,t/.002)*v
def xy(m,v=1):n=int(.4*SR);t=np.arange(n)/SR;return(np.sin(6.283*f(m)*t)*np.exp(-t*11)+.4*np.sin(6.283*f(m)*3.93*t)*np.exp(-t*30)+.15*np.sin(6.283*f(m)*9.6*t)*np.exp(-t*60))*v
def ce(m,d=1.6,v=1):n=int(d*SR);t=np.arange(n)/SR;return(np.sin(6.283*f(m)*t)*np.exp(-t*2.6)+.35*np.sin(6.283*f(m)*4*t)*np.exp(-t*7))*np.minimum(1,t/.003)*env(n,.003,9,1,.1)*v
def tim(m,v=1):n=int(1.1*SR);t=np.arange(n)/SR;return(np.sin(6.283*np.cumsum(f(m)*(1+.25*np.exp(-t*40)))/SR)*np.exp(-t*4)+.4*np.sin(6.283*f(m)*1.5*t)*np.exp(-t*6)+rng.normal(0,.2,n)*np.exp(-t*70))*v
P_=lambda q,ns,v=1,pan=0:[s.add('pz',pz(m,v),q,1,pan+(i-1)*.12) for i,m in enumerate(ns)]
br2=lambda m,d,v:brass([m,m-12],d,v);sm=lambda m,d,v:strs([m,m+12],d,v*1.5,.05)
# ── 壁画 0–24 拍：拨弦一二一二，木琴和长笛讲故事，慢慢添人
CH=[(50,[62,65,69]),(43,[62,67,70]),(48,[60,64,67]),(53,[60,65,69]),(46,[62,65,70]),(43,[62,67,70]),(45,[61,64,69])]
for i,(lo,v) in enumerate(CH):
    q=2+i*3 if 0 else i*3+1.5
for b in range(6):
    lo,v=[(38,[62,65,69]),(43,[62,67,70]),(36,[60,64,67]),(41,[60,65,69]),(34,[62,65,70]),(33,[61,64,67,69])][b];q=b*4
    g=.55 if b==0 else .8
    for t,m in((0,lo+12),(2,lo+19 if b!=5 else lo+16)):s.add('pz',pz(m,1.25*g),q+t,1,-.35);s.add('bass',bass(m-(12 if m>47 else 0),.3,.5),q+t,.55*g)
    for t in(1,3):P_(q+t,v,.62*g,.3)
    if b>1:
        for t in(1.5,3.5):P_(q+t,v[-2:],.4*g,.4)
        for t in(1,3):s.add('rim',rim(.5),q+t,.6,.2)
        for t in np.arange(0,4,.5):s.add('shk',shk(.8 if t%1 else .4),q+t,.8,-.3)
    if b>2:s.add('str',strs([x-12 for x in v],4*b_*.98,1,.5),q,.30+.08*(b-3))
M='D5:1 F5:.5 A5:.5 D6:1.5 C6:.5 Bb5:1 A5:.5 G5:.5 Bb5:2 C6:1 G5:.5 E5:.5 G5:1 C6:1 A5:1.5 C6:.5 F6:2 F6:1 D6:.5 Bb5:.5 D6:1 F6:1 E6:1 C#6:1 A5:1'
mel(s,'fl',fl,M,0,.95,.15);mel(s,'xy',lambda m,d,v:xy(m,v),M,0,.75,-.25);mel(s,'cl',lambda m,d,v:ce(m+12,1.4,v),'-:8 G6:1 E6:1 G6:2 F6:2 A6:2 Bb6:2 F6:2 A6:3',0,.7,.4)
# 24–30 墙裂开：槌、鼓、铜管
s.add('tim',tim(38),24,1.1);[s.add('snr',snr(.15+.12*i,1),24.25+i*.125,.9) for i in range(8)]
q=25.24;s.add('kick',kick(1),q,1.4);s.add('crash',crash(1.1),q,1.4);s.add('tim',tim(38,1.2),q,1.4);s.add('br',brass([50,57,62,65,69],1.5,1),q,1.2);s.add('str',strs([62,65,69,74],2.2,1,.01),q,1.0);s.add('bass',bass(26,2,1),q,1.2)
for i,t in enumerate((28,28.5,29,29.25,29.5,29.75)):s.add('tim',tim(33 if i%2 else 38,.6+.09*i),t,1);s.add('snr',snr(.35+.1*i),t,1)
# ── 对质 30–48：低弦顶着走，检方铜管问，证人拨弦答，每一回高半步
def ost(q0,q1,rt,v=.7):
    for i,t in enumerate(np.arange(q0,q1,.5)):s.add('str',strs([rt+(0,0,3,0,7,0,3,2)[i%8],rt+12+(0,0,3,0,7,0,3,2)[i%8]],.16,1,.008),t,v,-.2);s.add('hat',hat(.7 if i%2 else .35),t,.8,.25)
def beat(q0,q1,h=0):
    for t in np.arange(q0,q1,1):
        i=int(t-q0);s.add('kick',kick(.85),t,1.0) if i%2==0 or h else 0
        if i%2==1:s.add('snr',snr(.75),t,.95);s.add('rim',rim(.8),t,.7)
        if h:s.add('kick',kick(.6),t+.5,.8)
ost(30,37,50,.62);ost(37,43,51,.7);ost(43,48,52,.8);beat(30,43);beat(43,48,1)
for q,r in((30,38),(34,38),(37,39),(40,39),(43,40),(46,40)):s.add('bass',bass(r,1.1,1),q,1);s.add('tim',tim(r,.8),q,.8)
mel(s,'br',br2,'D5:.5 F5:.5 A5:1',30.3,1.0,-.4);P_(34.2,[69,74],1.2,.4);P_(35,[65,69],1.1,.4);P_(35.6,[62,65],.9,.4)
mel(s,'br',br2,'Eb5:.5 Gb5:.5 Bb5:1',37.2,1.05,-.4);P_(40.4,[70,75],1.1,.4);P_(41.4,[66,70],.8,.4);P_(42.3,[63],.6,.4)
mel(s,'br',lambda m,d,v:brass([m,m-5,m-12],d,v),'E5:.5 G5:.5 B5:1.5',43.1,1.1,-.4)
q=46;s.add('crash',crash(1),q,1.2);s.add('br',brass([52,58,64,67,73],1.2,1),q,1.15);s.add('kick',kick(1),q,1.3);s.add('str',strs([76,79,82,85],.9,1,.01),q,1)
# 桌面 48–56.8：每推一份一下，越来越密
HIT=[48,49.8,51.4,52.7,53.8]
for i,q in enumerate(HIT):
    r=38+i*2;s.add('tim',tim(r,1),q,1);s.add('kick',kick(1),q,1.1);s.add('bass',bass(r,.8,1),q,1);s.add('br',brass([r+12,r+19,r+24],.3,1),q+.02,.8,(-.5,.5)[i%2]);m=[r+24,r+27,r+31]
    e=(HIT+[54.7])[i+1]
    for j,t in enumerate(np.arange(q+.5,e-.05,.25)):s.add('pz',pz(m[j%3]+(12 if j%6>2 else 0),.8),t,1,(-.4,.4)[j%2]);s.add('hat',hat(.5),t,.6)
for i,t in enumerate(np.arange(53.9,54.7,.125)):s.add('snr',snr(.25+.1*i,1),t,.9)
q=54.7;s.add('tim',tim(38,1.3),q,1.4);s.add('crash',crash(1),q,1.1);s.add('br',brass([50,56,62,68],.5,1),q,1.1);s.add('str',strs([74,75],2*b_,1,.05),q+.1,.6)
for q,c in((56.8,[50,57,62,65,69,74]),(58.6,[53,60,65,69,72,77])):s.add('br',brass(c,.55,1),q,1.3);s.add('kick',kick(1),q,1.4);s.add('tim',tim(c[0]-12,1.2),q,1.3);s.add('snr',snr(1),q,1);s.add('crash',crash(1),q,1);s.add('str',strs([c[-1],c[-1]+12],.6,1,.01),q,1);s.add('bass',bass(c[0]-12,.6,1),q,1)
# ── 静 60.4–78：一架钢琴，后来大提琴的位置进弦
Q=61;C2=[(41,[57,60,65]),(36,[55,60,64]),(38,[57,62,65]),(34,[58,62,65])]
for b in range(4):
    lo,v=C2[b];q=Q+b*4;s.add('pn',pn(lo+12,2.6,.8),q,.9,-.3)
    for j,t in enumerate((.5,1,1.5,2,2.5,3,3.5)):s.add('pn',pn(v[[0,1,2,1,2,1,0][j]]+0,1.2,.42),q+t,1,-.1)
    if b:s.add('str',strs([lo+12]+v,4*b_*1.02,1,.8),q,.34+.12*b)
mel(s,'pn',lambda m,d,v:pn(m,max(d,1.2),v),'A5:1.5 C6:.5 F6:2 E6:1 C6:1 G5:2 A5:1.5 D6:.5 F6:2 D6:1 C6:.5 Bb5:.5 C6:2',Q,1.05,.15);mel(s,'fl',fl,'-:8 F5:2 A5:2 Bb5:1.5 C6:.5 D6:2',Q,.6,.3);mel(s,'cl',lambda m,d,v:ce(m,2,v),'-:4 G6:4 F6:4 D6:2 F6:2',Q,.5,.4)
s.add('str',strs([53,60,65,69],1.0,1,.05),77,.4)
# ── 犹豫 78.4–88：心跳、钟，一根绷紧的弦；最后一秒全空
for i,q in enumerate(range(79,87,2)):s.add('kick',kick(.8),q,1.1);s.add('kick',kick(.5),q+.5,.9)
for i,q in enumerate(np.arange(79,87.4,1)):s.add('rim',rim(.9),q,.9,(-.5,.5)[i%2])
s.add('str',strs([74,75],7*b_,1,3),79.5,.42);s.add('str',strs([50,56],6.5*b_,1,2),80,.45)
for t in np.arange(81.4,83,.25):s.add('pz',pz(50+int((t-81.4)*4)*2,.7),t,1,0)
# ── 收尾 88.24：槌落，全部回来，D 大调
E0=88.24;F=lambda q:E0+q
s.add('kick',kick(1),E0,1.6);s.add('crash',crash(1.2),E0,1.5);s.add('tim',tim(38,1.4),E0,1.5);s.add('br',brass([50,57,62,66,69,74],1.6,1),E0,1.1);s.add('str',strs([62,66,69,74,78],1.8,1,.01),E0,1)
od=[8,7,9,2,13,14,3,12,15,6,10,1,4,11,16,0,5];sc=[62,64,66,69,71,74,76,78,81,83,86,88,90,93,95,98,102]
for i in range(17):at=(.25+2.35*(i/16)**.72)*2;s.add('cl',ce(sc[i],1.2,1),F(at),1.3,(i%5-2)*.2);s.add('xy',xy(sc[i],1),F(at),1,(i%5-2)*-.2)
for i,(lo,v) in enumerate([(38,[62,66,69]),(43,[62,67,71]),(45,[64,69,73])]):
    q=F(i*2);s.add('bass',bass(lo,.9,1),q,1);s.add('str',strs(v+[v[0]+12],2*b_,1,.05),q,.6+.12*i)
    for t in(0,1):s.add('kick',kick(.9),q+t,1);s.add('snr',snr(.7),q+t+.5,.85)
    for t in np.arange(0,2,.25):s.add('hat',hat(.6 if t%.5 else .3),q+t,.8);s.add('pz',pz(v[int(t*4)%3]+12,.7),q+t,.9,.3)
mel(s,'br',br2,'D5:.5 F#5:.5 A5:1 B5:.5 A5:.5 G5:1 A5:1 C#6:.9',E0,.95,-.2);mel(s,'str',sm,'D6:.5 F#6:.5 A6:1 B6:.5 A6:.5 G6:1 A6:1 C#7:.9',E0,.6,.3)
q=94.2;s.add('kick',kick(1),q,1.6);s.add('crash',crash(1.2),q,1.5);s.add('tim',tim(38,1.4),q,1.5);s.add('br',brass([50,57,62,66,69,74,78],2.1,1),q,1.2);s.add('str',strs([50,62,69,74,78,81],2.6,1,.01),q,1.2);s.add('bass',bass(26,2.6,1),q,1.3);s.add('pn',pn(38,2.6,1),q,1.2);[s.add('cl',ce(m,2,1),q+i*.25,1.1,(-.3,.3)[i%2]) for i,m in enumerate((74,78,81,86,90,93))]
s.add('tim',tim(38,.8),98.2,.9);P_(98.2,[62,69,74],1);
WET=dict(bass=0,kick=.02,snr=.35,hat=.1,str=.8,br=.65,rim=.6,fl=1,pn=.9,crash=.5,shk=.2,pz=.6,xy=.8,tim=.5,cl=1.1,hrp=.8)
m=np.zeros((s.n,2));w=np.zeros((s.n,2))
for k,x in s.t.items():m+=x*MX[k];w+=x*MX[k]*WET[k]
m+=verb(w,1.8,.22);m=flt(m.T,'highpass',38).T;m=m+.2*flt(m.T,'bandpass',(900,4000)).T
from scipy.signal import resample_poly
m=resample_poly(m,3,2,axis=0)[:50*48000]
# 槌停在半空那一秒：全空
a,b=int(43.45*48000),int(44.12*48000);m[a:a+4800]*=np.linspace(1,0,4800)[:,None];m[a+4800:b]=0
np.save('/tmp/gb/mus.npy',m.astype(np.float32))
R=lambda a,b:round(20*np.log10(np.sqrt((m[int(a*48000):int(b*48000)]**2).mean())+1e-9),1);print({k:R(*k) for k in((0,4),(4,12),(12.6,15),(15,24),(24,28.4),(30.5,34),(34,39),(39.5,43),(44.2,47),(47,50))},np.abs(m).max())
