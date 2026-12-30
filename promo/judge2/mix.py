"""配乐 + 音效，按画面的秒数放 → /tmp/gb/mix.wav"""
import numpy as np,subprocess,os;from scipy.signal import butter,sosfilt
J=os.path.dirname(os.path.abspath(__file__))+'/../../judge/fx/';SR=48000;N=50*SR;mus=np.load('/tmp/gb/mus.npy').astype(float);mus/=np.abs(mus).max();fx=np.zeros((N,2));R=np.random.default_rng(4);_f={}
def snd(k):
    if k not in _f:_f[k]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',J+k+'.mp3','-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float);_f[k]=_f[k]/(np.abs(_f[k]).max()+1e-9)
    return _f[k]
def put(x,t,g=1,pan=0,rate=1,cut=None):
    if isinstance(x,str):x=snd(x)
    if x.ndim==1:x=np.repeat(x[:,None],2,1)
    if rate!=1:n=int(len(x)/rate);i=np.arange(n)*rate;x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    if cut:x=x[:int(cut*SR)].copy();n=min(len(x),int(.12*SR));x[-n:]*=np.linspace(1,0,n)[:,None]
    i=int(t*SR);n=min(len(x),N-i);fx[i:i+n]+=x[:n]*g*np.array([min(1,1-pan),min(1,1+pan)])
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def wh(d,a=300,b=3800):n=int(d*SR);x=bp(R.normal(0,1,n),a,b);x/=np.abs(x).max();return x*np.sin(np.pi*np.linspace(0,1,n)**1.6)**2
def boom(d=.9,a=120,b=38):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*np.cumsum(b+(a-b)*np.exp(-t*18))/SR)*np.exp(-t*5)
def bed(d,a,b,f=.6):n=int(d*SR);x=bp(R.normal(0,1,n),a,b);x/=np.abs(x).max();e=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(f*SR));return x*e
put('murmur',.2,.16);put('murmur',5,.14)
for t in(1.6,2.1,3.2):put('clue',t,.22,(-.4,0,.4)[int(t)%3],1.2,.4)
for t in(2.2,6.4,10):put(wh(1.3,150,1600),t,.20,.3)
put('gavel',11.98,1.1);put('crack',12.0,.9);put('crack',12.3,.6,.2,1.2);put(boom(1.4),12.62,1.2);put('slam',12.62,1);put('gavel',12.64,.9);put(wh(.7,500,7000),12.6,.7);put('gasp',12.75,.5)
for i in range(12):put('crack',12.8+i*.09,.16*(1-i/14),R.uniform(-.7,.7),R.uniform(1.5,2.4),.2)
put(wh(.5,300,6000),14.6,.7)
for t,k in((15,.35),(17,.3),(18.5,.4),(20,.3),(21.5,.6)):put(wh(.3),t-.14,k)
put('slam',21.62,.8);put(boom(.8),21.6,.8);put('twist',23,.0);put('gasp',23.02,.9);put('slam',23,1);put(boom(1),23,1);put('murmur',23.3,.45,0,1,1.0)
for i,t in enumerate((24,24.9,25.7,26.35,26.9)):put(wh(.4,500,6500),t,.55,(-.5,.5)[i%2]);put('paper',t+.12,.8,(-.3,.3)[i%2],1+.06*i);put('slam',t+.3,.35+.1*i,0,1.3,.2)
put('slam',27.42,1.1);put(boom(.7),27.42,.9)
for t in(28.4,29.3):put(wh(.26,400,7000),t-.12,.9);put('slam',t,.9);put(boom(.8),t,.9);put('gavel',t,.5)
put('uproar',29.35,.45,0,1,.95)
put(bed(9.2,200,900),30.2,.07)
for i in range(19):put('clue',30.6+i/13,.05,(i%5-2)*.2,1.5+.02*i,.15)
put(wh(1.0,150,1500),32.95,.3);put(wh(1.1,200,1400),34.0,.35);put(wh(1.0,150,1500),36.0,.3);put('key',37.4,.12)
for t in(39.6,40.6,41.6,42.6,43.2):put('heart',t,.75,0,1,.8)
put(wh(.7,150,2400),39.85,.6)
put(wh(.2,500,8000),43.94,.8);put('gavel',44.12,1.6);put('slam',44.12,1);put(boom(1.8),44.12,1.4)
for i in range(17):t=44.12+.25+2.35*(i/16)**.72;put('paper',t,.10,(i%5-2)*.2,1.6,.12)
put(boom(1.6),47.1,1.1);put('gavel',47.1,1.1);put('clap',47.3,.35,0,1,2.4)
g=np.ones(N);
x=mus*1.15+fx*.42;w=x.copy();e=np.sqrt(np.convolve((w**2).mean(1),np.ones(9600)/9600,'same'));gain=np.minimum(1.9,.235/(e+.05));gain=np.convolve(gain,np.ones(14400)/14400,'same')
q=(np.arange(N)/SR);soft=np.interp(q,[0,.1,12,12.1,30,30.6,39,39.4,43.9,44.1,50],[.85,.85,.9,1.1,1.1,.68,.68,.66,.66,1.15,1.15]);x=np.tanh(x*(gain*soft)[:,None]*1.35)*.93
a=int(43.5*SR);b=int(43.93*SR);x[a:b]*=.04
x[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR))[:,None]
import wave;f=wave.open('/tmp/gb/mix.wav','wb');f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes());f.close()
r=lambda a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1);print([(k,float(r(*k))) for k in((0,4),(4,12),(12.6,15),(15,24),(24,28.4),(30.5,34),(34,39),(39.5,43),(43.55,43.9),(44.1,47),(47,49.5))],np.abs(x).max())
