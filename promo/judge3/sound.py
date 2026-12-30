"""旧城片的声音：江水、汽笛、电视、雨、敲门，一台旧收音机放一首自己写的老歌，断断续续 → /tmp/j3/mix.wav"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../flat')
from snd import *
D=62.0;m=Mix(D);rng=np.random.default_rng(11);pi2=6.2832
# ---- 老歌（自己写的）：3/4 拍，慢 ----
def voice(f0,d,v=1,gl=0):
    """唱机里那种女声哼唱：锯齿过两个共振峰，带颤音"""
    t=T_(d+.12);vb=1+.011*np.sin(pi2*5.4*t+.6)*np.minimum(1,t/.45);f=f0*(1+gl*np.exp(-t*16))*vb;ph=np.cumsum(f)/SR*pi2;x=sum(np.sin(ph*k)/k**1.25 for k in range(1,15));y=flt(x,'bandpass',(520,980))*1.3+flt(x,'bandpass',(1050,1650))*.7+flt(x,'bandpass',(2500,3300))*.35+x*.18
    e=np.minimum(1,t/.07)*np.minimum(1,np.maximum(0,(d+.12-t)/.16));return y*e*v
def acc(f0,d,v=1):# 手风琴
    t=T_(d);y=0
    for dt in(.997,1.004):ph=pi2*f0*dt*t;y=y+sum(np.sin(ph*k)/k*(1 if k%2 else .55) for k in range(1,9))
    return y*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12)*v
def pluck(f0,d,v=1):t=T_(d);return sum(np.sin(pi2*f0*k*t)/k**1.4*np.exp(-t*(2.2+k*1.1)) for k in range(1,8))*v
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};hz=lambda s:440*2**((N[s[0]]+12*(int(s[-1])+1)+(1 if '#' in s else 0)-69)/12);BT=60/92
# 音, 拍
MEL='E4 2,G4 1,A4 3,C5 1.5,B4 .5,A4 1,G4 3,E4 2,D4 1,E4 1.5,G4 .5,E4 1,D4 3,- 3,E4 2,G4 1,A4 2,C5 1,D5 1.5,E5 .5,D5 1,C5 3,A4 1,C5 1,A4 1,G4 1,E4 1,D4 1,C4 3,- 3,A4 2,C5 1,E5 3,D5 1.5,C5 .5,A4 1,C5 3,G4 2,A4 1,G4 1.5,E4 .5,D4 1,E4 3,- 3,E4 2,G4 1,A4 2,C5 1,B4 1,A4 1,G4 1,A4 3,G4 1,E4 1,D4 1,E4 1.5,D4 .5,A3 1,C4 6'
CH=['C','F','A','C','G','C','G','G','C','F','G','A','F','G','C','C','A','A','F','A','C','G','C','C','C','F','G','A','F','G','C','C'];TR={'C':('C3','E4','G4'),'F':('F2','A3','C4'),'G':('G2','B3','D4'),'A':('A2','C4','E4')}
S=np.zeros(int((len(CH)*3*BT+3)*SR));q=0
for k in MEL.split(','):
    n,b=k.split();b=float(b)
    if n!='-':x=voice(hz(n),b*BT*.98,1,-.03 if b>1 else 0);i=int(q*BT*SR);S[i:i+len(x)]+=x*.5
    q+=b
for i,c in enumerate(CH):
    a,b,d=TR[c];t0=i*3*BT
    for j,(f,v) in enumerate(((a,.62),(b,.26),(d,.26))):
        z=int((t0+j*BT)*SR)
        for w in([a] if j==0 else [b,d]):x=pluck(hz(w),1.3,v);S[z:z+len(x)]+=x
    x=acc(hz(b),3*BT*.98,.055)+acc(hz(d),3*BT*.98,.05);z=int(t0*SR);S[z:z+len(x)]+=x
# 唱片：转速晃、带宽窄、沙沙
t=np.arange(len(S))/SR;w=t+.0016*np.sin(pi2*.55*t)+.0005*np.sin(pi2*6.1*t);S=np.interp(w,t,S);S=flt(flt(S,'highpass',330,3),'lowpass',3100,3);S=np.tanh(S/np.abs(S).max()*2.4)*.5
cr=np.zeros(len(S));
for i in rng.integers(0,len(S)-400,int(len(S)/SR*9)):cr[i:i+60]+=rng.normal(0,1,60)*np.exp(-np.arange(60)/9)*rng.uniform(.1,.6)
S=S+flt(cr,'bandpass',(900,5000))*.35+flt(nz(len(S)/SR+.01)[:len(S)],'bandpass',(1500,5200))*.012
far=verb(st(flt(S,'lowpass',1500)),2.4,.9);near=verb(st(S),.7,.18)
P=S.shape[0]/SR
def song(a,b,off,v,src,fi=1.2,fo=1.2):x=src[int(off*SR):int((off+b-a)*SR)].copy();m.add(x,a,v,fi,fo)
R0=2.0  # 歌从片子第 2 秒开始，一直放，只是隔得远近不同
song(3.0,9.6,1.0,.10,far,2,.8);song(9.6,19.6,7.6,.27,near,.4,.5);song(19.6,28.6,17.6,.07,far,.5,.6);song(28.9,33,26.9,.05,far,1,1.5);song(39.2,48,37.2,.22,near*.6+far[:len(near)]*.4,.6,.6);song(56.0,D,46.0,.40,near,.3,1.6)
# ---- 环境 ----
def river(d):# 水拍石阶
    o=np.zeros((int((d+3)*SR),2));z=flt(nz(d+3),'bandpass',(120,700))*.16;o+=np.stack([z,np.roll(z,900)],1);T=.3
    while T<d:
        L=rng.uniform(1.0,1.9);t=T_(L);e=np.sin(np.minimum(1,t/L)*3.1416)**2*np.exp(-t*1.2);x=flt(nz(L),'bandpass',(rng.uniform(250,420),rng.uniform(1700,3000)))*e*rng.uniform(.35,.9);i=int(T*SR);o[i:i+len(x)]+=st(x,rng.uniform(-.7,.7))
        for _ in range(rng.integers(0,4)):k=T_(.09);f=rng.uniform(420,1100);y=np.sin(pi2*f*(1+k*4)*k)*np.exp(-k*42)*.12;i=int((T+rng.uniform(.2,L))*SR);o[i:i+len(y)]+=st(y,rng.uniform(-.6,.6))
        T+=rng.uniform(.8,1.7)
    return o[:int(d*SR)]
def horn(d=3.4,v=1):
    t=T_(d);e=np.minimum(1,t/.35)*np.minimum(1,np.maximum(0,d-t)/.7);x=0
    for f,a in((116.5,1),(146.8,.8),(174.6,.55)):ph=pi2*np.cumsum(f*(1-.03*np.exp(-t*5)+.002*np.sin(pi2*4*t)))/SR;x=x+a*sum(np.sin(ph*k+k)/k**.95 for k in range(1,12))
    x=flt(x,'lowpass',1300)+flt(nz(d),'bandpass',(300,1200))*.05;return verb(st(x*e*.16*v),4.0,1.3)
def putt(d,v=1):# 船的柴油机
    n=int(d*SR);o=np.zeros(n);T=0
    while T<d-.1:k=T_(.085);x=(np.sin(pi2*62*k)*np.exp(-k*34)+flt(nz(.085),'lowpass',420)*np.exp(-k*52)*.9)*rng.uniform(.8,1.05);i=int(T*SR);o[i:i+len(x)]+=x[:n-i];T+=.131*rng.uniform(.985,1.015)
    return verb(st(flt(o,'lowpass',520)*v),2.2,.5)[:n]
def walla(d,v=1):# 远处说话声，听不清
    o=0
    for i in range(6):
        t=T_(d);f=rng.uniform(150,290);ph=np.cumsum(f*(1+.12*np.sin(pi2*rng.uniform(.5,1.2)*t+i)+.05*np.sin(pi2*3.1*t+i*2)))/SR*pi2;x=sum(np.sin(ph*k)/k for k in range(1,12));g=np.clip(np.sin(pi2*rng.uniform(2.4,3.8)*t+i)*.7+np.sin(pi2*rng.uniform(.2,.5)*t+i*3)*.8,0,1);o=o+flt(x*g,'bandpass',(350,900+i*160))
    return verb(st(o*.05*v),1.6,.8)[:int(d*SR)]
def knock(v=1,f=190):t=T_(.28);return verb(st((np.sin(pi2*f*t*(1+.25*np.exp(-t*60)))*np.exp(-t*34)+flt(nz(.28),'bandpass',(400,2400))*np.exp(-t*85)*.7)*v),.9,.35)
def rainx(d):
    a=flt(nz(d),'bandpass',(500,6500));b=flt(nz(d),'bandpass',(500,6500));o=np.stack([a,b],1)*.13
    for i in rng.integers(0,int((d-.1)*SR),int(d*34)):k=T_(.03);f=rng.uniform(700,2600);o[i:i+len(k)]+=st(np.sin(pi2*f*k)*np.exp(-k*170)*rng.uniform(.05,.3),rng.uniform(-.8,.8))
    return flt(o,'lowpass',5200)
m.add(river(10),0,.55,2,.6);m.add(horn(3.6),.7,.34);m.add(putt(9),.6,.16,2,.8);m.add(walla(9),.6,.22,2,.8)
# 馄饨摊：锅开着、碗筷、电视嗡
bo=flt(nz(10.2),'lowpass',480)*(.6+.4*np.abs(np.sin(pi2*3.3*T_(10.2))));m.add(st(bo),9.5,.16,.4,.4);m.add(walla(10),9.6,.30,.4,.4);t=T_(10);m.add(st(np.sin(pi2*100*t)*.25+flt(nz(10),'bandpass',(3000,7000))*.03+np.sin(pi2*200*t)*.08),9.6,.05,.3,.4)
for T,f in((10.6,2100),(11.1,2500),(14.2,2300),(16.9,2700),(17.3,2050)):k=T_(.5);m.add(verb(st((np.sin(pi2*f*k)+.6*np.sin(pi2*f*2.71*k))*np.exp(-k*16)*.05),.8,.4),T)
# 走廊：灯管嗡、远处脚步、两个哈欠
t=T_(9.2);m.add(st(np.sin(pi2*100*t)*.5+np.sin(pi2*300*t)*.18+np.sin(pi2*500*t)*.06),19.6,.020,.3,.4)
for i in range(11):k=T_(.12);m.add(verb(st((np.sin(pi2*95*k)*np.exp(-k*42)+flt(nz(.12),'bandpass',(900,2600))*np.exp(-k*90)*.4),.75-i*.13),2.6,1.1),20.0+i*.62,.10*(1-abs(i-4)/9))
for dt,p,f0 in((0,-.3,520),(.07,.3,505)):
    t=T_(1.35);f=f0*(1+.32*np.sin(np.minimum(1,t/.55)*1.57)-.55*np.clip((t-.5)/.85,0,1));ph=pi2*np.cumsum(f)/SR;x=flt(sum(np.sin(ph*k)/k**1.3 for k in range(1,9))+nz(1.35)*.25,'bandpass',(500,2400))*np.sin(np.minimum(1,t/1.35)*3.1416)**1.2;m.add(verb(st(x,p),1.8,.6),22.35+dt,.045)
# 旧街：风、远处砸墙、狗、敲三下
m.add(wind(10.6,1,180,900),28.6,.16,.5,.6);m.add(river(10.4),28.6,.10,.6,.6)
for T in(29.8,31.1,32.5,35.2,36.4):m.add(verb(st(flt(knock(1,85)[:,0],'lowpass',700)),3.4,1.6),T,.13)
for i in range(14):k=T_(.07);m.add(st(flt(nz(.07),'bandpass',(500,2600))*np.exp(-k*70)),29.4+i*.46+.02*(i%2),.028)
for i in range(3):m.add(knock(1,210),36.5+i*.36,.30-.02*i)
# 雨夜
m.add(rainx(9.4),38.8,.27,.5,.5)
for i in range(9):k=T_(.05);m.add(verb(st((np.sin(pi2*(2400 if i%2 else 2050)*k)*np.exp(-k*150))),.6,.3),39.4+i*1.0,.035)
for i in range(3):m.add(knock(1,170),41.0+i*.34,.34)
k=T_(.6);m.add(verb(st((np.sin(pi2*1650*k)+.5*np.sin(pi2*4100*k))*np.exp(-k*11)),.8,.3),44.6,.05)
# 空法庭：江水和船从窗外过，最后一声笛
m.add(river(8.8),48,.18,.8,.5);m.add(putt(8.6),48.0,.20,2.2,1);t=T_(8.6);m.add(st(flt(nz(8.6),'lowpass',240)),48,.10,.8,.8);m.add(horn(4.2),54.2,.42);m.add(river(6.4),55.6,.16,.6,2.5)
m.add(knock(1.3,120),56.45,.0)
m.o*=m.env([(0,0),(1.2,1),(60.2,1),(61.9,0)]);m.out('/tmp/j3/mix.wav',-17)
