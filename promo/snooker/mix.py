"""台球 30 秒片：配乐（120 拍，跟着剪点走，全现算）+ 游戏里的撞球声（按 e镜号.json 的时刻放）→ naiwa 11-20video/hajimi-snooker-trailer.mp4"""
import json,re,base64,subprocess,os,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='/tmp/sf/';SR=48000;N=30*SR;R=np.random.default_rng(4);LEN=[90,135,135,150,180,105,105];ST=np.cumsum([0]+LEN)/30
E={k:json.load(open(f'{O}e{k}.json')) for k in range(1,8)}
def ev(k,t):return [ST[k-1]+e[0]/30 for e in E[k] if e[1]==t]
BRK=[ST[0]+e[0]/30 for e in E[1] if e[1]=='b'][0];POT=ev(6,'p')[0];print('炸球',BRK,'黑球进',POT,'剪点',ST)
T=lambda d:np.arange(int(d*SR))/SR;f_=lambda m:440*2**((m-69)/12)
def fl(x,a,b=None,k=2):return sosfilt(butter(k,[a,b] if b else a,'band' if b else 'low',fs=SR,output='sos'),x,axis=0)
def hp(x,a):return sosfilt(butter(2,a,'high',fs=SR,output='sos'),x,axis=0)
M=np.zeros((N+SR*4,2));RV=np.zeros_like(M)
def put(x,t,v=1,p=0,r=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    y=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*v*1.3;n=min(len(y),len(M)-i);M[i:i+n]+=y[:n];RV[i:i+n]+=y[:n]*r
def env(t,a,d,rel=.02,L=None):return np.minimum(1,t/a)*np.exp(-t/d)*np.clip((t[-1]-t)/rel,0,1)
def saw(f,t,n=14):return sum(np.sin(2*np.pi*f*k*t+k)/k for k in range(1,n) if f*k<9000)
def bass(m,d):t=T(d+.05);f=f_(m);x=np.sin(2*np.pi*f*t)*1.1+.55*np.sin(4*np.pi*f*t)*np.exp(-t/.25)+.35*np.sin(6*np.pi*f*t)*np.exp(-t/.09)+.25*fl(R.normal(0,1,len(t)),1800)*np.exp(-t/.008);return np.tanh(x*1.2)*env(t,.004,.55,.04)
def ep(m,d):t=T(d+.35);f=f_(m);x=np.sin(2*np.pi*f*t+1.5*np.sin(2*np.pi*f*t)*np.exp(-t/.35)+.5*np.sin(2*np.pi*f*14*t)*np.exp(-t/.03));return x*env(t,.003,.5,.12)*(1+.12*np.sin(2*np.pi*5.2*t))
def brass(m,d,b=1):
    t=T(d+.08);f=f_(m)*(1+.004*np.sin(2*np.pi*5.4*t)*np.clip((t-.18)*5,0,1))*(1-.03*np.exp(-t/.022));ph=2*np.pi*np.cumsum(f)/SR;x=0
    for k in range(1,16):
        if f_(m)*k<11000:x=x+np.sin(ph*k)/k**.75*np.clip(1-k*(.035+.05*np.exp(-t/.05))/b,0,1)
    return x*np.minimum(1,t/.018)*np.clip((d+.08-t)/.07,0,1)*(.7+.3*np.exp(-t/.12))
def gtr(m,d):
    n=int(SR/f_(m));b=fl(R.normal(0,1,n),6500);L=int((d+.05)*SR);y=np.zeros(L);y[:n]=b[:L][:n]
    # 拨弦：一圈一圈衰减
    k=n
    while k<L:q=min(n,L-k);p=y[k-n:k-n+q];y[k:k+q]=.5*(p+np.r_[y[k-n-1] if k-n>0 else 0,p[:-1]])*.996;k+=n
    t=np.arange(L)/SR;return hp(y,250)*np.clip((L/SR-t)/.03,0,1)
def kick(v=1):t=T(.34);return (np.sin(2*np.pi*(52*t+11*(1-np.exp(-t/.028))))*np.exp(-t/.13)+.4*np.exp(-t/.004)*R.normal(0,1,len(t)))*v
def snare():t=T(.26);return .75*np.sin(2*np.pi*190*t+3*np.exp(-t/.02))*np.exp(-t/.06)+hp(R.normal(0,1,len(t)),1500)*np.exp(-t/.085)*.7
def clap():t=T(.24);x=fl(R.normal(0,1,len(t)),900,4200);e=sum(np.where(t>=o,np.exp(-(t-o)/.009),0) for o in(0,.011,.023))+.5*np.where(t>.03,np.exp(-(t-.03)/.07),0);return x*e*1.2
def hat(o=0):t=T(.30 if o else .07);return .7*fl(hp(R.normal(0,1,len(t)),7000),13500)*np.exp(-t/(.11 if o else .02))
def crash(d=2.4):t=T(d);return .5*fl(hp(R.normal(0,1,len(t)),3400),12000)*np.exp(-t/.42)*np.minimum(1,t/.003)
def boom():t=T(1.6);return np.sin(2*np.pi*(38*t+9*(1-np.exp(-t/.07))))*np.exp(-t/.5)
def rise(d):t=T(d);x=R.normal(0,1,len(t));return hp(fl(x,6000),900)*(t/d)**2.6+.3*np.sin(2*np.pi*np.cumsum(120*2**(2.2*t/d))/SR)*(t/d)**2
B=.5
def stab(ms,t,d=.18,v=.13):
    for i,m in enumerate(ms):put(brass(m,d,1.2),t+R.uniform(0,.006),v,[-.45,-.15,.2,.5][i%4],.35)
def keys(ms,t,d,v=.08):
    for i,m in enumerate(ms):put(ep(m,d),t+i*.004,v,-.3+.2*i,.25)
def chick(ms,t,v=.10):
    for i,m in enumerate(ms):put(gtr(m,.07),t+i*.007,v,.55,.1)
# 一小段鼓：t0 起 n 个八分
def drums(t0,n,full=1):
    for i in range(n):
        t=t0+i*B/2;put(hat(i%4==3 and full),t+(.02 if i%2 else 0),.16 if i%2 else .10,.3,.05)
        if i%4==0 or full and i%8 in(3,):put(kick(),t+(.02 if i%2 else 0),.80)
        if i%4==2:put(snare(),t,.42,0,.18);full and put(clap(),t,.24,.1,.3)
# 低音 + 和弦：根音走 Am7 D9 的骚气来回
CH={'Am':(33,(60,64,67,71)),'D':(38,(60,64,66,69)),'F':(29,(57,60,64,67)),'E':(28,(56,59,62,67)),'C':(36,(60,64,67,71)),'G':(31,(59,62,65,69)),'Bm':(35,(59,62,66,69)),'Em':(40,(59,62,67,71))}
def groove(c,t0,beats=4):
    r,ms=CH[c]
    for k,(o,iv,d) in enumerate(((0,0,.32),(.75,12,.10),(1,0,.14),(1.5,7,.2),(2,0,.3),(2.75,10,.1),(3,12,.16),(3.5,7,.18))):
        if o<beats:put(bass(r+iv+(12 if r<33 else 0),d),t0+o*B,.34)
    for o in(.5,1.5,2.5,3.5):
        if o<beats:chick(ms,t0+o*B+.02)
    for o in(0,1.75,3):
        if o<beats:keys(ms,t0+o*B,.25)
def lead(L,t0,v=.17,oc=0):
    for o,m,d in L:put(brass(m+oc,d*B,1.35),t0+o*B,v,-.08,.4);put(brass(m+oc-12,d*B,1),t0+o*B,v*.5,.2,.3)
# ① 0–3 瞄准：心跳低音、指针一样的镲；杆一碰，全体砸下来
for i in range(3):put(kick(.7),i*.5,.5);put(bass(33,.22),i*.5,.24)
for i in range(6):put(hat(),i*.25,.09,.4,.2)
keys((57,60,64,71),0,1.2,.07);put(rise(BRK-.12),.0,.16,0,.3)
put(boom(),BRK,.75);put(crash(),BRK,.30,0,.4);stab((57,64,69,72),BRK,.55,.17);put(kick(),BRK,.9)
stab((57,64,69,72),2.25,.12);stab((59,66,71,74),2.5,.12);stab((60,67,72,76),2.75,.16)
# ② 3–7.5 教学：轻快，留地方给字
A=ST[1];put(crash(),A,.20,.2,.3);drums(A,18,0);groove('Am',A);groove('D',A+2);groove('Am',A+4,1)
for o,m,d in((.0,81,.4),(.5,84,.4),(1.5,88,.7),(3,86,.4),(3.5,84,.4),(4.5,81,.4),(5,78,.4),(6,81,.9),(7.5,84,.4),(8,86,.4),(8.5,88,.4)):put(ep(m,d*B),A+o*B,.15,.25,.5)
# ③ 7.5–12 招式：主旋律上来
A=ST[2];put(crash(),A,.24,-.2,.3);drums(A,18);groove('Am',A);groove('C',A+2);groove('D',A+4,1)
lead(((0,69,.45),(.5,72,.45),(1,76,.9),(2.5,74,.4),(3,72,.9),(4,76,.45),(4.5,79,.45),(5,81,.9),(6.5,79,.4),(7,76,.9),(8,78,.9)),A)
# ④ 12–17 五间房：一间一个和弦往上走
A=ST[3];drums(A,20)
for k,(c,up) in enumerate((('Am',0),('C',0),('D',0),('F',12),('G',12))):
    t=A+k;put(crash(1.2),t,.17,(-1)**k*.4,.3);groove(c,t,2);ms=[m+up for m in CH[c][1]];stab([m for m in ms],t,.30,.13);stab([m for m in ms],t+.75,.10,.11);lead(((0,(69,72,74,77,79)[k],.7),(1,(72,76,78,81,83)[k],.7)),t,.15)
# ⑤ 17–23 清台：每进一颗往上一级
A=ST[4];put(crash(),A,.28,0,.3);put(boom(),A,.35);drums(A,24);
for k,c in enumerate(('Am','D','F')):groove(c,A+k*2)
for i in range(24):put(ep((69,72,76,79)[i%4]+(0,2,3)[i//8],.16),A+i*.25,.09,-.5+(i%4)*.33,.45)
lead(((0,81,.9),(1.5,79,.4),(2,76,1.4),(4,78,.9),(5.5,81,.4),(6,86,1.4),(8,84,.9),(9.5,81,.4),(10,84,.7),(11,88,.9)),A,.15)
P5=[t for t in ev(5,'p')]
for k,t in enumerate(P5):put(ep(81+(0,2,3,5,7)[min(k,4)],.5),t,.20,.3,.7);put(ep(88+(0,2,3,5,7)[min(k,4)],.5),t+.06,.13,-.3,.7)
put(rise(1.2),ST[5]-1.2,.12,0,.3)
# ⑥ 23– 黑球：全停，只剩心跳；进了再炸
A=ST[5];i=0
while A+i*.5<POT-.1:put(kick(.8),A+i*.5,.55);put(bass(28 if i%2 else 33,.3),A+i*.5,.22);put(hat(),A+i*.5+.25,.08,.4,.4);i+=1
keys((57,60,64,71),A,1.4,.08);put(rise(POT-A),A,.13,0,.4)
put(boom(),POT,.8);put(crash(3),POT,.34,0,.4);stab((57,64,69,73),POT,.9,.17);stab((69,73,76,81),POT,.9,.12);put(kick(),POT,.9)
q=np.arange(POT+.5,ST[6]-.01,.25)
for k,t in enumerate(q):put(snare(),t,.10+.22*k/max(1,len(q)),0,.2)
# ⑦ 26.5–30 片名：大调收尾
A=ST[6];put(crash(3),A,.32,0,.4);put(boom(),A,.6);drums(A,10);groove('F',A,2);groove('G',A+1,2);put(bass(33,.6),A+2,.4)
lead(((0,81,.7),(1,84,.7),(2,83,.4),(2.5,86,.4),(3,88,.9),(4,93,2.4)),A,.17)
for t,ms in((A,(60,65,69,72)),(A+1,(62,67,71,74)),(A+2,(61,64,69,73))):stab(ms,t,.3 if t<A+2 else 1.1,.14)
put(crash(3),A+2,.3,0,.5);put(boom(),A+2,.5);put(kick(),A+2.5,.0)
# 混响
L=int(1.5*SR);ir=R.normal(0,1,(L,2))*np.exp(-np.arange(L)/SR/.32)[:,None];ir=hp(fl(ir,5200),220);ir/=np.sqrt((ir**2).sum(0))
W=np.stack([fftconvolve(RV[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);mus=(M+W*.55)[:N];mus=hp(mus,32)
# 音效
PP=dict(re.findall(r'"(\w+)": "([A-Za-z0-9+/=]{300,})"',open('../../snooker/snd.js').read()));X={}
for k,v in PP.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ar','48000','-ac','1','-'],input=base64.b64decode(v),capture_output=True).stdout,np.float32);i=np.argmax(np.abs(x)>.012);X[k]=x[max(0,i-60):]
S=np.zeros((N+SR*5,2))
def sfx(k,t,v,p=0):x=X[k];i=int(t*SR);n=min(len(x),len(S)-i);S[i:i+n]+=np.stack([x[:n]*(1-max(0,p)*.5),x[:n]*(1+min(0,p)*.5)],1)*v
last={}
for k in E:
    for e in E[k]:
        t=ST[k-1]+e[0]/30+R.uniform(0,.02);c,v=e[1],e[2]
        if c=='q':sfx('q',ST[k-1]+e[0]/30,.9)
        elif c=='b' and v>.12:
            if t-last.get('b',-1)<.018:continue
            last['b']=t;sfx(f'b{R.integers(4)}',t,min(1.25,(v/3)**.7),R.uniform(-.5,.5))
        elif c=='c' and v>.25:sfx(f'c{R.integers(2)}',t,min(.7,v/3.4),R.uniform(-.4,.4))
        elif c=='p':sfx(f'p{R.integers(2)}',t,1.0)
sfx('clap',ST[4]-.6,.5);sfx('cheer',POT+.12,.95);sfx('clap2',ST[6]+.2,.45)
S=S[:N];rm=lambda a:np.sqrt((a**2).mean());mus*=.12/rm(mus)
duck=np.ones(N)
for t in(BRK,POT):i=int(t*SR);n=int(.25*SR);duck[i-int(.09*SR):i]=.12
y=mus*duck[:,None]+S*.62;y=np.tanh(y*1.15);y[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None];y.astype(np.float32).tofile(O+'mix.f32');print('音乐',rm(mus),'音效',rm(S*.62),'峰',abs(y).max())
open(O+'c.txt','w').write('\n'.join(f'file v{i}.mp4' for i in range(1,8)));os.makedirs('../../naiwa 11-20video',exist_ok=True);o='../../naiwa 11-20video/hajimi-snooker-trailer.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',O+'c.txt','-f','f32le','-ar','48000','-ac','2','-i',O+'mix.f32','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14.5:TP=-2:LRA=11,alimiter=limit=.80:level=0','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',o],check=True)
print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0',o],capture_output=True,text=True).stdout)
