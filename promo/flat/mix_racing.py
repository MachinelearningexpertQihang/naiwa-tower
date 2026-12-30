from snd import *
import json,re,base64,glob
m=Mix(37.0);x=load('/tmp/ft/m_racing_race.wav');off=21.82-12.2;x=x[int(off*SR):][:m.n].copy()
lo=flt(x,'lowpass',1600);e=m.env([(0,0),(11.4,0),(12.2,1),(60,1)]);x=x*e+lo*(1-e);x*=m.env([(0,0),(.6,.95),(12.1,.95),(12.2,1),(33.5,1),(35.6,.7),(36.9,0)]);m.add(x,0)
m.add(crackle(1.1),11.1,.07);m.add(boom(),12.2,.28);m.add(debris(1.3),12.25,.12)
# 马蹄：照取景时记下的时刻，一声一声放
def hoof(p,v):
    k=T_(.16);return st((np.sin(6.283*(88*p)*k*(1+.5*np.exp(-k*60)))*np.exp(-k*42)+flt(nz(.16),'bandpass',(300,1900))*np.exp(-k*70)*.5)*v)
def cheer(d):
    a=0
    for i in range(5):a=a+flt(nz(d),'bandpass',(500+i*260,900+i*380))*(1+.35*np.sin(6.283*rng.uniform(.3,1.1)*T_(d)+i))
    return np.stack([a,np.roll(a,700)],1)
B=.4545;b=lambda n:12.2+n*B
for f,t0,d in(('2',b(0),8*B),('3',b(8),11*B),('5',b(26),7*B),('7',b(33),11*B)):
    p=f'/tmp/rl/e{f}.json'
    if not os.path.exists(p):print('没有',p);continue
    for i,s,k,a in json.load(open(p)):
        t=i/30
        if t<d and s=='SF' and k=='hoof':m.add(hoof(a[1],a[0]),t0+t,.30)
m.add(cheer(5.6),b(33),.055,1.2,1.0);m.add(cheer(3.7),b(0),.030,.3,.6)
m.out('/tmp/ft/racing.wav')
