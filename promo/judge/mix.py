"""配乐 + 游戏里的音效，按画面时间放。→ /tmp/jp/mix.wav"""
import numpy as np,subprocess,sys;from scipy.signal import butter,sosfilt
sys.argv=['x','n'];exec(open('film.py',encoding='utf8').read().split("if __name__")[0].replace('__file__',"'"+__import__('os').path.abspath('film.py')+"'"))
SR=48000;N=int(31.4*SR);mus=np.load('/tmp/jp/mus.npy').astype(np.float64)[:N];mus/=np.abs(mus).max();fx=np.zeros((N,2));R=np.random.default_rng(4);_f={}
def snd(k):
    if k not in _f:_f[k]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',J+f'fx/{k}.mp3','-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64);_f[k]=_f[k]/(np.abs(_f[k]).max()+1e-9)
    return _f[k]
def put(x,t,g=1,pan=0,rate=1,cut=None):
    if isinstance(x,str):x=snd(x)
    if x.ndim==1:x=np.repeat(x[:,None],2,1)
    if rate!=1:n=int(len(x)/rate);i=np.arange(n)*rate;x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    if cut:x=x[:int(cut*SR)].copy();n=min(len(x),int(.08*SR));x[-n:]*=np.linspace(1,0,n)[:,None]
    i=max(0,int(t*SR));n=min(len(x),N-i)
    if n>0:fx[i:i+n]+=x[:n]*g*np.array([min(1,1-pan),min(1,1+pan)])
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def whoosh(d,a=300,b=3800):n=int(d*SR);x=bp(R.normal(0,1,n),a,b);x/=np.abs(x).max();e=np.sin(np.pi*np.linspace(0,1,n)**1.6)**2;return x*e
def boom(d=.9,f0=120,f1=38):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*18))/SR)*np.exp(-t*5)
def thud():n=int(.16*SR);t=np.arange(n)/SR;return (bp(R.normal(0,1,n),500,5000)*np.exp(-t*60)*.5+np.sin(2*np.pi*(95*t+60*(1-np.exp(-t*50))/50))*np.exp(-t*24))
# 每张纸拍上去
for a,b,c,x,y,s,*_ in C:g=min(1,s/330);put(thud(),a+.05,.30+.45*g,(x-960)/1500);put('tear',a-.02,.12+.14*g,(x-960)/1500,R.uniform(1.2,1.5),.22)
put('gavel',.0,1.3);put(boom(1.4),0,.9);put('murmur',.25,.55);put(whoosh(1.0),1.15,.55,-.3);put(whoosh(1.3,150,2600),1.75,.6,.2);put('gavel2',2*.8,.0)
put(boom(.8),1.6,.7);put(boom(.8),2.0,.7)
for i in range(8):put(whoosh(.26),(8+i)*B-.13,.6,(-.5,.5)[i%2]);
for i,k in((2,'gasp'),(4,'gasp'),(7,'gasp')):put(k,(8+i)*B,.32,0,1,.4)
for t in(16,18,20,22):put('heart',t*B,.7,0,1,.8)
put('paper',6.75,.6);put('no',8.05,.0)
put(whoosh(.8,200,5200),9.65,.9,.5);put('slam',10.4,1.2);put(boom(1),10.4,1);put('gasp',10.42,.7);put(whoosh(.7,500,7000),10.6,.8)
for i,h in enumerate(HIT):
    t=h[0]*B;put(boom(.9),t,1.0);put(whoosh(.24),t-.14,.7,(-.4,.4)[i%2])
    if i%2==0:put('crack',t,1.0);put('gavel',t+.02,.7);put('whip',t-.05,.5)
    else:put('slam',t,.8);put(('gasp','uproar','no')[i//2],t,(.7,1.0,.6)[i//2],0,1,.95)
put('key',28*B,.7);put('uproar',40*B,.55,0,1,1.6)
for t in(40,41,42):put('slam',t*B,.9);put(boom(.9),t*B,1)
for i in range(4):put('slam',(43+i/4)*B,.5,0,1.1+.1*i,.1)
put('whip',44*B,1.0);put('tear',44*B,.7)
for i in range(8):put('whip',(44+i)*B-.03,.42,(-.6,.6)[i%2],1.1);put(thud(),(44+i)*B,.7,(-.6,.6)[i%2])
for i in range(6):t=(52+i)*B;put('paper',t+.02,.55,(-.3,.3)[i%2],1.1);put('clue',t,.42,0,1+.06*i,.4);put(whoosh(.2,900,7000),t+.24,.4,.4);put('stamp',t+.37,.45,.4,1.1,.2)
for i,q in enumerate(HITS):h=min(1,i/22);put('gavel',q*B,.75+.35*h,.05,1+.012*i,.45);put(thud(),q*B,.5+.4*h);h>.8 and put(boom(.5),q*B,.8)
put('murmur',62*B,.5);put('uproar',66*B,.7,0,1,1.55);put(whoosh(1.5,300,7000),26.5,.6)
put('gavel',E1,1.6);put('slam',E1,.9);put(boom(1.8),E1,1.3)
for i in range(7):put('stamp',73.5*B+i*.09,.5,-.3+.1*i,1.1,.2)
# 28.0–28.4 真静下来
e=np.ones(N);i0,i1=int(28.0*SR),int(E1*SR);e[i0:i1]=0;n=int(.03*SR);e[i0:i0+n]=np.linspace(1,0,n);fx*=e[:,None]
lv=np.maximum.reduceat(np.abs(fx).max(1),np.arange(0,N,480));lv=np.repeat(lv,480)[:N];lv=sosfilt(butter(1,9,fs=SR,output='sos'),lv);dk=1-.42*np.clip(lv/1.6,0,1)
m=mus*1.0*dk[:,None]+fx*.42;m=np.tanh(m*1.5)/np.tanh(1.5);f=int(.4*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
import wave;w=wave.open('/tmp/jp/raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m*.92,-1,1)*32767).astype('<i2').tobytes());w.close()
subprocess.run('ffmpeg -y -v error -i /tmp/jp/raw.wav -af loudnorm=I=-13:TP=-2:LRA=9,aresample=192000,alimiter=limit=0.8:level=0,aresample=48000 /tmp/jp/mix.wav',shell=True)
r=[np.sqrt((m[int(t*SR):int((t+1.6)*SR)]**2).mean()) for t in np.arange(0,30,1.6)];print(' '.join(f'{20*np.log10(x+1e-9):.0f}' for x in r))
