import numpy as np,json,wave,re,base64,subprocess,glob,sys
sys.argv=['x','n'];sys.path.insert(0,'.');import film
SR=24000;END=film.END;N=int(END*SR);w=wave.open('/tmp/v/tn2.wav');A=np.frombuffer(w.readframes(9**9),'<i2').astype(float)/32768;V=np.zeros(N);V[:min(N,len(A))]=A[:N];M=np.zeros(N);X=np.zeros(N);R=np.random.RandomState(3)
def dec(b):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=base64.b64decode(b),capture_output=True).stdout,'<f4').astype(float)
P='/home/claude/naiwa-tennis/';sf=open(P+'sfx.js').read();vx=open(P+'vox.js').read();smp=lambda k,s=sf:dec(re.search(r'"?%s"?\s*:\s*"([^"]+)"'%k,s)[1]);IM,PU,BK,WH,LA=smp('impact'),smp('punch'),smp('bigkill'),smp('whoosh0'),smp('laugh1',vx);AN=smp('laugh2',vx)
def add(B,t,x,g):
    i=int(t*SR);
    if 0<=i<N:n=min(len(x),N-i);B[i:i+n]+=x[:n]*g
def k(f=52,d=.35,c=.5):t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*(f*t+f*.5*(1-np.exp(-26*t))/5))*np.exp(-9*t)+R.randn(len(t))*np.exp(-150*t)*c
def hat():t=np.arange(int(.06*SR))/SR;x=R.randn(len(t));return (x-np.convolve(x,np.ones(5)/5,'same'))*np.exp(-70*t)
def snr():t=np.arange(int(.2*SR))/SR;return R.randn(len(t))*np.exp(-22*t)*.7+np.sin(2*np.pi*190*t)*np.exp(-26*t)*.6
def pl(f,d=.35):t=np.arange(int(d*SR))/SR;return (np.sign(np.sin(2*np.pi*f*t))*.35+np.sin(2*np.pi*f*t))*np.exp(-7*t)*np.minimum(1,t/.003)
def bs(f,d=.22):t=np.arange(int(d*SR))/SR;return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-5*t)*np.minimum(1,t/.004)
def ball(q):  # 击球：弦声 + 低音 + 重击采样
    t=np.arange(int(.3*SR))/SR;x=np.sin(2*np.pi*(430*t))*np.exp(-60*t)*.8+np.sin(2*np.pi*118*t)*np.exp(-16*t)*.9+R.randn(len(t))*np.exp(-190*t)*.9;o=np.zeros(int(1.2*SR));o[:len(x)]+=x
    if q>=2:n=min(len(IM),len(o));o[:n]+=IM[:n]*.8
    if q>=3:n=min(len(PU),len(o));o[:n]+=PU[:n]*.9
    return o
b=60/132;ro=[0,0,5,3];SC=[0,3,5,7,10,12];mel=[4,None,3,4,None,5,4,3,2,None,3,2,None,0,2,3]
for i in range(int(END/b*4)):
    t=i*b/4;r=65.4*2**(ro[(i//32)%4]/12);on=t>film.t0[1]-.1;sp=film.t0[6]-.1<t<film.t0[6]+2.7
    if i%8==0:add(M,t,k(),.95 if on else .6)
    if on and not sp:
        if i%8==4:add(M,t,snr(),.45)
        if i%2==0:add(M,t,hat(),.16 if i%4 else .1)
        if i%4!=0:add(M,t,bs(r*(2 if i%8==6 else 1)),.3)
    m=mel[(i//2)%16]
    if i%2==0 and m is not None:add(M,t,pl(261.6*2**((SC[m]+ro[(i//32)%4])/12)),.13)
EV={}
for f in glob.glob('/tmp/tv/ev*.json'):EV.update(json.load(open(f)))
for a,z,n in film.SH:
    if a>0:add(X,a-.12,WH,.35)
    for e in EV.get(n,[]):
        D=film.clip(n).n/30;t=a+e[0]*(z-a)/D
        if t>z:continue
        if e[1]=='hit':add(X,t,ball(e[2]),.75+.12*e[2])
        elif e[1]=='bounce':add(X,t,k(150,.12,.3),.35)
        elif e[1]=='super':add(X,t,BK,.9);add(X,t,k(40,.9),1.3)
        elif e[1]=='charge':add(X,t,smp('sub0'),.5)
    if n[:2]=='U:':add(X,a,smp('place0'),.8)
    if n=='U:champ':add(X,a+.1,smp('levelup'),.8);add(X,a,smp('firew0'),.5)
f=film.t0
add(X,f[1]-.08+4.28*.42,ball(3),.9);add(X,f[1]-.08+4.28*.6,k(70,.5,.1),.9);add(X,f[2]+.2,LA,.35)
for i in range(7):add(X,f[2]-.08+.55+i*.55,pl(660*2**(i/12),.2),.35)
add(X,f[7]+.45,k(45,.8),1.1);add(X,END-1.35,LA,.8);add(X,f[6]+1.3,smp('whoosh1'),.6)
env=np.convolve(abs(V),np.ones(3000)/3000,'same');du=np.clip(env/.05,0,1);fd=np.minimum(1,(END-np.arange(N)/SR)/.5);Z=np.tanh((V*1.0+(M*.36*(1-.6*du)+X*.5*(1-.3*du))*fd)*1.05);w=wave.open('/tmp/tv/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((Z*32000).astype('<i2').tobytes());print('ok',END,{k:len(v) for k,v in EV.items()})
