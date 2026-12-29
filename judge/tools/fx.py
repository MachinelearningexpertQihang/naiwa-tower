"""音效：离线算好（木槌、铜管重击、猫群哗然…），全部自己合成 → fx/*.mp3 → fx.js。python3 tools/fx.py"""
import numpy as np,os,subprocess,base64,wave,json
from scipy.signal import butter,sosfilt,fftconvolve
SR=32000;D=os.path.dirname(os.path.abspath(__file__))+'/../';os.makedirs(D+'fx',exist_ok=True);rng=np.random.default_rng(5);U=rng.uniform
def flt(x,k,c,o=2):return sosfilt(butter(o,np.array(c)/(SR/2) if np.ndim(c) else c/(SR/2),k,output='sos'),x)
t_=lambda d:np.arange(int(d*SR))/SR;nz=lambda n:rng.normal(0,1,n);f=lambda m:440*2**((m-69)/12)
def mix(d,*L):
    x=np.zeros(int(d*SR))
    for at,y,v in L:i=int(at*SR);y=y[:max(0,len(x)-i)];x[i:i+len(y)]+=y*v
    return x
def room(x,s=.7,w=.25,lp=5000):t=t_(s);ir=flt(nz(len(t)),'lowpass',lp)*np.exp(-t*6/s);ir/=np.sqrt((ir**2).sum());y=np.concatenate([x,np.zeros(len(t))]);return y+fftconvolve(y,ir)[:len(y)]*w
def wood(fr=1,d=.6):# 木头打木头：一声脆、几个木腔的共振、桌面的嗡
    t=t_(d);x=sum(a*np.sin(6.283*q*fr*t+p)*np.exp(-t*k) for q,a,k,p in((118,.9,16,0),(231,.7,24,1),(417,.75,34,2),(688,.5,48,.5),(1130,.42,70,1.5),(1890,.3,100,0),(2950,.2,140,2)));return np.tanh((x+nz(len(t))*np.exp(-t*420)*1.3+flt(nz(len(t)),'lowpass',900)*np.exp(-t*26)*.35)*1.5)
def boom(d=1.1,a=150,b=42):t=t_(d);p=np.cumsum(b+(a-b)*np.exp(-t*26))/SR;return np.tanh(np.sin(6.283*p)*np.exp(-t*4.2)*2.2)
def whoosh(d=.35,a=400,b=6000,up=1):
    t=t_(d);n=nz(len(t));y=np.zeros(len(t));B=512;zl=zb=0.;fc=a*(b/a)**((t/d) if up else 1-t/d)
    k=2*np.sin(np.pi*fc/SR)
    for i in range(len(t)):h=n[i]-zl-.7*zb;zb+=k[i]*h;zl+=k[i]*zb;y[i]=zb
    return y*np.sin(np.pi*np.minimum(1,t/d))**1.4
def brass(ns,d,bend=0):
    t=t_(d);x=0
    for m in ns:
        for dt in(-.05,.06):
            p=np.cumsum(f(m+dt)*2**(bend*np.exp(-t*18)/12))/SR
            for h in range(1,12):x=x+np.sin(6.283*h*p+h)/h**.95*(1-np.exp(-t*(95/h)))
    return np.tanh(x/len(ns)*.75)*np.minimum(1,t/.006)*np.exp(-t*2.6)*np.minimum(1,(d-t)/.08)
def cym(d=1.6,k=2.8):t=t_(d);return flt(nz(len(t)),'highpass',4500)*np.exp(-t*k)
def meow(fr,d,o=1.,end=.75,br=.12):# 一声猫叫：声带 + 三道共振，嘴张开再合上
    t=t_(d);q=t/d;p=fr*(.86+.36*np.sin(np.pi*np.minimum(1,q*1.25))**.8)*(1-(1-end)*np.maximum(0,q-.5)*2)*(1+.012*np.sin(6.283*U(5,8)*t));ph=np.cumsum(p)/SR;s=2*(ph%1)-1+br*nz(len(t));op=np.sin(np.pi*np.minimum(1,q*1.15))**.7*o
    y=0;n=240;S=np.zeros(len(t))
    for a,b,g,bw in((430,980,1,130),(1500,2050,.7,220),(2750,3150,.35,300)):
        o1=np.zeros(len(t));z1=z2=0.;F=a+(b-a)*op;r=np.exp(-np.pi*bw/SR);c=2*r*np.cos(6.283*F/SR);gg=(1-r)*2.2
        for i in range(len(t)):v=s[i]*gg+c[i]*z1-r*r*z2;z2=z1;z1=v;o1[i]=v
        S+=o1*g
    e=np.minimum(1,t/.03)*np.minimum(1,(d-t)/(.25*d+.02));S*=e;return S/(np.abs(S).max()+1e-9)
def crowd(d,n,rise=.12,fr=(300,760),ln=(.3,.8),lp=4200):
    x=np.zeros(int((d+1)*SR));bank=[meow(U(*fr),U(*ln),U(.7,1),U(.6,.95),.25) for _ in range(14)]
    for i in range(n):y=bank[i%14];r=U(.85,1.18);y=np.interp(np.arange(0,len(y),r),np.arange(len(y)),y);k=int(max(0,rng.gamma(1.6,rise))*SR);k=min(k,int(d*SR*.7));x[k:k+len(y)]+=y[:len(x)-k]*U(.25,1)
    return flt(x[:int((d+.6)*SR)],'lowpass',lp)
def fade(x,s):k=int(s*SR);x=x.copy();x[-k:]*=np.linspace(1,0,k);return x
FX={}
FX['gavel']=lambda:room(mix(.7,(0,wood(1),1),(.012,wood(.62),.45)),.5,.22)
FX['gavel2']=lambda:room(mix(1.4,(0,wood(.86),1),(0,boom(.9,190,52),.8),(.02,wood(.5),.6),(0,cym(.9,5),.10)),.9,.32)
FX['stamp']=lambda:room(mix(.5,(0,boom(.35,220,70),.8),(.004,wood(.7,.3),.55),(0,flt(nz(int(.09*SR)),'lowpass',2600)*np.exp(-t_(.09)*45),.8),(.13,whoosh(.12,2500,900,0),.10)),.3,.15)
# 戳穿：抽一口气 → 重击 + 铜管 + 玻璃碎
def crack():
    gl=sum(np.pad(np.sin(6.283*q*t_(.5))*np.exp(-t_(.5)*U(9,20)),(int(k*SR),0))[:int(.9*SR)] if 0 else mix(.9,(k,np.sin(6.283*q*t_(.5))*np.exp(-t_(.5)*U(9,20)),1)) for q,k in((U(2400,6800),U(0,.22)) for _ in range(16)))
    return room(mix(1.8,(0,whoosh(.16,900,7000),.7),(.13,boom(1.1,210,44),1),(.13,wood(.8),.8),(.13,brass([50,57,62,65,69,74],1.1,1.5),.62),(.13,cym(1.5,3),.30),(.14,gl,.05),(.13,flt(nz(int(.25*SR)),'bandpass',(700,5000))*np.exp(-t_(.25)*18),.6)),1.1,.3)
FX['crack']=crack
FX['key']=lambda:room(mix(2.6,(0,whoosh(.28,300,8000),.8),(.26,boom(1.3,240,40),1.1),(.26,brass([45,52,57,60,64,69],.24,2),.6),(.52,boom(.8,180,46),.7),(.52,brass([46,53,58,62,65,70],.24),.6),(.78,boom(1.4,240,38),1.1),(.78,brass([50,57,62,66,69,74,78],1.5,1),.72),(.78,cym(1.8,2.2),.34),(.26,wood(.7),.6),(.78,wood(.6),.7)),1.2,.3)
FX['slam']=lambda:room(mix(1.2,(0,whoosh(.1,800,5000),.4),(.07,boom(.9,180,46),1),(.07,wood(.6),.7),(.07,cym(.8,6),.16)),.8,.28)
FX['twist']=lambda:room(mix(2.6,(0,whoosh(.7,120,5000),.55),(.68,boom(1.6,160,34),1.2),(.68,brass([36,43,48,51,54],1.7),.6),(.68,cym(1.8,2),.28),(.7,sum(np.sin(6.283*f(m)*t_(1.6)*(1+.004*np.sin(6.283*6*t_(1.6))))*np.exp(-t_(1.6)*2) for m in(72,75,78,81)),.05)),1.6,.4)
FX['clue']=lambda:room(mix(1.3,(0,whoosh(.12,2500,7000),.35),*[(.05+i*.06,(np.sin(6.283*f(m)*t_(.8))+.35*np.sin(6.283*f(m)*2.76*t_(.8))*np.exp(-t_(.8)*9)+.2*np.sin(6.283*f(m)*5.4*t_(.8))*np.exp(-t_(.8)*20))*np.exp(-t_(.8)*5.5),.34) for i,m in enumerate((69,74,78,81,86))],(.29,wood(1.6,.2),.18)),.9,.35)
FX['paper']=lambda:mix(.34,*[(U(0,.2),flt(nz(int(.05*SR)),'bandpass',(1800,8500))*np.exp(-t_(.05)*U(50,110)),U(.2,.6)) for _ in range(12)],(0,whoosh(.26,1400,5200),.6))
FX['tear']=lambda:mix(.5,*[(i*.011+U(0,.006),flt(nz(int(.02*SR)),'bandpass',(1500,9000))*np.exp(-t_(.02)*190),U(.35,1)*(1-i/60)) for i in range(38)],(.02,flt(nz(int(.42*SR)),'bandpass',(2500,8500))*np.linspace(.6,.05,int(.42*SR)),.35))
FX['whip']=lambda:room(mix(.55,(0,whoosh(.24,350,7500),1),(.2,flt(nz(int(.1*SR)),'highpass',2500)*np.exp(-t_(.1)*60),.4),(.2,boom(.3,150,60),.5)),.3,.15)
FX['no']=lambda:mix(.42,(0,brass([43,49],.17),.5),(.17,brass([40,46],.24),.55))
# 旁听席：哗然、倒吸一口气、偷笑、嘀咕、鼓掌
FX['uproar']=lambda:fade(room(mix(2.9,(0,crowd(2.2,58,.22,(280,720),(.3,.9)),.30),(0,flt(nz(int(2.6*SR)),'bandpass',(350,1700))*np.exp(-t_(2.6)*1.5)*np.minimum(1,t_(2.6)/.12),.30)),1.1,.4),.9)
FX['gasp']=lambda:fade(room(mix(1.1,(0,flt(nz(int(.5*SR)),'bandpass',(900,4200))*np.sin(np.pi*np.minimum(1,t_(.5)/.5))**.7*np.linspace(.4,1,int(.5*SR)),.6),(.1,crowd(.5,14,.05,(480,860),(.18,.34),5000),.16)),.8,.35),.4)
def giggle():
    L=[]
    for c in range(7):
        fr=U(420,820);s=U(0,.5)
        for i in range(int(U(3,6))):L.append((s+i*U(.105,.13),meow(fr*(1.05-.05*i),.10,.7,.8,.45),U(.1,.22)*(1-i*.1)))
    return fade(room(mix(1.7,*L),.6,.3),.4)
FX['giggle']=giggle
FX['murmur']=lambda:fade(room(flt(crowd(2.4,44,.9,(170,360),(.14,.4)),'lowpass',1500)*.3,.9,.4),1)
FX['clap']=lambda:fade(room(mix(2.6,*[(max(0,U(0,.25)+i*.12+U(-.03,.03)),flt(nz(int(.05*SR)),'bandpass',(U(700,1100),U(2400,3800)))*np.exp(-t_(.05)*U(70,120)),U(.2,.8)*max(.15,1-i*.045)) for i in range(19) for _ in range(9)]),.9,.4),.9)
FX['heart']=lambda:mix(1.0,(0,flt(boom(.3,80,44),'lowpass',400),1),(.26,flt(boom(.3,70,40),'lowpass',360),.7))
FX['win']=lambda:room(mix(2.8,*[(i*.09,brass([m,m+4,m+7],.16),.35) for i,m in enumerate((62,62,62))],(.36,brass([57,62,66,69,74,78],1.9),.7),(.36,cym(2,1.8),.3),(.36,boom(1,170,50),.8),*[(.5+i*.07,np.sin(6.283*f(m)*t_(.7))*np.exp(-t_(.7)*6),.13) for i,m in enumerate((74,78,81,86,90,93,98))]),1.2,.35)
FX['sigh']=lambda:room(mix(1.8,(0,sum(np.sin(6.283*f(m)*t_(1.7))*np.exp(-t_(1.7)*2.2)/(1+i) for i,m in enumerate((57,64,69,72))),.5)),1.2,.4)
VOL=dict(paper=-22,tear=-20,giggle=-21,murmur=-23,gasp=-20,clue=-19,heart=-18,clap=-20,sigh=-21,whip=-19,no=-20,uproar=-17.5)
import sys;O={}
for k in FX:
    p=D+f'fx/{k}.mp3'
    if len(sys.argv)<2 or k in sys.argv[1:]:
        x=FX[k]();x=flt(x,'highpass',55);x=x+.3*flt(x,'bandpass',(800,3600));a=np.abs(x);n=int(.05*SR);r=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same').max());x=np.tanh(x/r*10**((VOL.get(k,-14)+3)/20)*1.15);w=wave.open('/tmp/fx.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes());w.close();subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/fx.wav','-b:a','64k',p],check=True);print(k,round(len(x)/SR,2),'秒 峰',round(float(np.abs(x).max()),2))
    O[k]=base64.b64encode(open(p,'rb').read()).decode()
open(D+'fx.js','w').write('window.__FX='+json.dumps(O));print(os.path.getsize(D+'fx.js')//1024,'KB')
