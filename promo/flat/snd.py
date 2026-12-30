"""几样共用的声音：读曲子、墙裂、炸开、风、落水、环境声、总音量"""
import numpy as np,subprocess,os
from scipy.signal import butter,sosfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;rng=np.random.default_rng(3);ROOT=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../..')
def load(f,ch=2):r=subprocess.run(['ffmpeg','-v','error','-i',f if f[0]=='/' else ROOT+'/'+f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;a=np.frombuffer(r,np.float32).astype(np.float64);return a.reshape(-1,ch).copy()
def flt(x,k,c,o=2):return sosfilt(butter(o,np.array(c)/(SR/2) if np.ndim(c) else c/(SR/2),k,output='sos'),x,axis=0)
def T_(d):return np.arange(int(d*SR))/SR
def st(x,p=0):return np.stack([x*np.sqrt(.5*(1-p)),x*np.sqrt(.5*(1+p))],1)*1.414
def nz(d):return rng.normal(0,1,int(d*SR))
def verb(x,s=1.8,w=.25):
    n=int(s*SR);ir=rng.normal(0,1,(n,2))*np.exp(-T_(s)*4.2/s)[:,None];ir=flt(ir,'lowpass',4200);m=len(x)+n;N=1<<int(np.ceil(np.log2(m)));y=np.fft.irfft(np.fft.rfft(x,N,axis=0)*np.fft.rfft(ir,N,axis=0),N,axis=0)[:m];y/=np.sqrt((ir**2).sum(0));o=np.zeros((m,2));o[:len(x)]=x;return o+y*w
def boom(v=1):t=T_(2.6);return verb(st((np.sin(6.283*(38*t+26*(1-np.exp(-t*14))/6))*np.exp(-t*2.2)*1.1+flt(nz(2.6),'lowpass',900)*np.exp(-t*7)*.5)*v),2.2,.35)
def debris(d=1.6,v=1):# 碎石子落地
    o=np.zeros((int((d+1)*SR),2))
    for _ in range(46):
        q=rng.uniform(0,1)**1.7*d;k=rng.uniform(.03,.12);t=T_(k);f=rng.uniform(500,2600);s=(flt(nz(k),'bandpass',(f*.6,min(f*1.8,9000)))*np.exp(-t*60)+np.sin(6.283*f*t)*np.exp(-t*90)*.4)*rng.uniform(.2,1)*(1-q/d*.6);i=int(q*SR);o[i:i+len(s)]+=st(s,rng.uniform(-.8,.8))
    return verb(o*v,1.4,.3)
def crackle(d,v=1):# 裂缝爬
    o=np.zeros((int((d+.4)*SR),2))
    for i in range(int(d*26)):
        q=d*(i/(d*26))**.7*rng.uniform(.93,1);t=T_(.05);s=flt(nz(.05),'bandpass',(1100,6000))*np.exp(-t*130)*rng.uniform(.2,1);j=int(q*SR);o[j:j+len(s)]+=st(s,rng.uniform(-.6,.6))
    return verb(o*v,1.2,.3)
def wind(d,v=1,lo=300,hi=1500):
    x=nz(d);t=T_(d);m=.55+.45*np.sin(6.283*.31*t+1)*np.sin(6.283*.17*t);a=flt(x,'bandpass',(lo,hi))*m;b=flt(nz(d),'bandpass',(lo*.7,hi*.8))*(1-m*.5);return np.stack([a+b*.4,b+a*.4],1)*v
def splash(v=1):t=T_(1.8);a=flt(nz(1.8),'bandpass',(250,5200))*np.exp(-t*4.5)*np.minimum(1,t/.006);b=np.sin(6.283*(70*t+40*np.exp(-t*20)))*np.exp(-t*9)*.7;return verb(st((a+b)*v),1.6,.3)
class Mix:
    def __init__(s,d):s.n=int(d*SR);s.o=np.zeros((s.n,2));s.d=d
    def add(s,x,t,v=1,fi=0,fo=0):
        x=x*v;n=len(x)
        if fi:k=int(fi*SR);x[:k]*=np.linspace(0,1,k)[:,None]**1.5
        if fo:k=int(fo*SR);x[-k:]*=np.linspace(1,0,k)[:,None]**1.5
        i=int(t*SR);a=max(0,-i);b=min(n,s.n-i)
        if b>a:s.o[i+a:i+b]+=x[a:b]
    def env(s,P):t=np.arange(s.n)/SR;return np.interp(t,[p[0] for p in P],[p[1] for p in P])[:,None]
    def out(s,f,lufs=-15):
        x=flt(s.o,'highpass',32);r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode();I=float(r.rsplit('I:',1)[1].split('LUFS')[0]);x*=10**((lufs-I)/20)
        W=int(.004*SR);l=np.minimum(1,.93/maximum_filter1d(np.abs(x).max(1)+1e-9,2*W+1));l=uniform_filter1d(-maximum_filter1d(-l,W),W);x*=l[:,None];subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s16le',f],input=x.astype(np.float32).tobytes());print(f,'原',round(I,1),'最多压',round(20*np.log10(l.min()),1),'dB')
