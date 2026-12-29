"""曲子 + 音效（照 scene.js 记下来的时刻，音色照 beads/snd.js 自己算一遍）→ 成片"""
import json,re,base64,subprocess,sys,numpy as np;from scipy.signal import butter,sosfilt;from scipy.io import wavfile
SR=44100;N=30*SR;B='/tmp/bd/';R=np.random.default_rng(3);H='/home/claude/naiwa-tower/'
sr,m=wavfile.read('/tmp/w/film.wav');m=m.astype(float)/32768;m=m[int(.25*sr):]
if sr!=SR:
    x=np.arange(int(len(m)*SR/sr))*sr/SR;m=np.stack([np.interp(x,np.arange(len(m)),m[:,c]) for c in(0,1)],1)
m=np.vstack([m,np.zeros((N,2))])[:N];fx=np.zeros((N,2))
def put(y,t,v=1,pan=0):
    i=int(t*SR);y=y[:max(0,N-i)]
    if len(y):fx[i:i+len(y)]+=y[:,None]*v*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.4
T_=lambda d:np.arange(int(d*SR))/SR
def tone(f,d,v,at,tri=0,to=None,a=.004):
    t=T_(d);F=f*(to/f)**(t/d) if to else np.full(len(t),float(f));p=2*np.pi*np.cumsum(F)/SR;y=np.sin(p)
    if tri:y=y-np.sin(3*p)/9+np.sin(5*p)/25
    put(y*np.minimum(1,t/a)*np.exp(-t/d*6)*v,at)
def nz(d,f,q,v,at,to=None):
    t=T_(d);bw=max(.25,1/q/2);y=sosfilt(butter(1,[max(40,f*(1-bw*.6)),min(20000,(to or f)*(1+bw) if to and to>f else f*(1+bw))],'band',fs=SR,output='sos'),R.normal(0,1,len(t)));put(y/y.std()*.3*np.exp(-t/d*5)*np.minimum(1,t/.003)*v,at)
bead=[]
for i in range(7):
    f=1750+i*170;t=T_(.11);dl=.006+R.random()*.008;a=np.exp(-t*150);b=np.where(t>dl,np.exp(-(t-dl)*95),0);bead.append((.55*np.sin(6.283*f*t)*a+.3*np.sin(6.283*f*2.37*t)*np.exp(-t*260)+.42*np.sin(6.283*(620+i*35)*t)*np.exp(-t*70)+.35*np.sin(6.283*f*1.13*t)*b+R.uniform(-1,1,len(t))*.5*np.exp(-t*900))*.8)
def sp(y,r):x=np.arange(int(len(y)/r))*r;return np.interp(x,np.arange(len(y)),y)
mz=lambda k:440*2**((k-69)/12)
def boop(t,k):   # 啵，按 C 大调往上走
    f=mz(60+[0,2,4,7,9,12,14,16,19,21,24,26][k%12]);q=T_(.22);F=f*(1+1.1*np.exp(-q/.018));put(np.sin(2*np.pi*np.cumsum(F)/SR)*np.exp(-q/.055)*np.minimum(1,q/.002),t,.34,.3*(-1)**k)
def boing(t):q=T_(.5);f=190*(1+.55*np.exp(-q/.09)*np.cos(2*np.pi*11*q));put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q/.16)*np.minimum(1,q/.003),t,.42)
pv=json.loads(re.search(r'__PV=(\{.*\})',open(H+'beads/vox.js',encoding='utf8').read(),re.S).group(1))
def vo(k,t,v):y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=base64.b64decode(pv[k]),stdout=subprocess.PIPE).stdout,np.float32);put(y,t,v)
last=-1;n=0;siz=[]
for e in json.load(open(B+'log.json')):
    t,k,*a=e;n+=1
    if k=='bead':
        if t-last<.017:t=last+.017 if t-last>-.05 and last-t<.06 else None
        if t is None:continue
        last=t;put(sp(bead[R.integers(7)],R.uniform(.94,1.09)),t,.30,R.uniform(-.4,.4))
    elif k=='boop':boop(t,a[0])
    elif k=='boing':boing(t)
    elif k=='siz':siz.append((t,a[0]))
    elif k=='paper':nz(.35,1500,.7,.5,t,3200)
    elif k=='rip':nz(.05,R.uniform(1600,3400),1.4,.3,t)
    elif k=='steam':nz(.5,5200,.6,.25,t)
    elif k=='star':tone(mz(79+a[0]*4),.6,.2,t,1);tone(mz(91+a[0]*4),.5,.08,t)
    elif k=='col':[tone(mz(76+(a[0]%5)*2+j),.45,.10,t+i*.06,1) for i,j in enumerate((0,4,7))]
    elif k=='ta':[tone(mz(o+d),1.1 if i==3 else .25,.10,t+w,1) for i,(w,d) in enumerate(((0,0),(.12,0),(.24,5),(.42,12))) for o in(60,64,67)]
    elif k=='coin':tone(1568,.07,.08,t,1);tone(2093,.22,.07,t+.06,1)
    elif k=='door':tone(1318,.9,.12,t);tone(1047,.9,.12,t+.16)
    elif k=='chain':[tone(R.uniform(2600,4200),.12,.05,t+i*.05) for i in range(4)]
if siz:
    q=np.arange(N)/SR;ts=[s[0] for s in siz]+[siz[-1][0]+.05,30];vs=[s[1] for s in siz]+[0,0];env=np.interp(q,ts,vs,left=0);y=sosfilt(butter(2,[3000,6500],'band',fs=SR,output='sos'),R.normal(0,1,N));fx+=(y/y.std()*env*.045)[:,None]
vo('laugh2',9.0,.7);vo('laugh1',16.15,.6);vo('laugh1',26.9,.55)
for c in(10,18,22,26):       # 大豆子哗啦
    for i in range(34):put(sp(bead[R.integers(7)],R.uniform(.38,.7)),c-.28+R.random()**1.2*.5,R.uniform(.2,.5),R.uniform(-.8,.8))
for i in range(28):boop(26.05+i*.022,i%12) if i%3==0 else None
tone(mz(72),1.4,.12,29.5,1);boing(27.75)
g=lambda x:np.sqrt((x**2).mean());m*=.115/g(m);o=m+fx*.85;o=np.tanh(o*1.55)/1.35;o*=np.interp(np.arange(N)/SR,[0,29.4,30],[1,1,0])[:,None]**1.0;o/=max(1,np.abs(o).max()/.93)
wavfile.write(B+'a.wav',SR,(o*32767).astype(np.int16));print('音效',n,'整体',round(20*np.log10(g(o)),1),'音效',round(20*np.log10(g(fx)),1))
O=H+'naiwa 11-20video/naiwa-beads-trailer.mp4';subprocess.run(['ffmpeg','-v','error','-y','-i',B+'v.mp4','-i',B+'a.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-t','30',O],check=True);print(O)
