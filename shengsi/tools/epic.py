"""史诗管弦配乐：python3 tools/epic.py [曲名…]  → assets/mus/曲名.mp3（主层）和 曲名_x.mp3（加层：换形态后叠上）
fluidsynth 按乐器组分开渲染 → 各自摆位、加厅堂混响 → 大鼓和低频自己合成 → 混音 → 首尾接成无缝循环。
谱子：旋律每小节 8 格八分音符（三拍子 6 格），d5 f#4，- 延长，. 休止；和弦一小节一个。"""
import ctypes as C,numpy as np,sys,os,subprocess,re
from scipy.signal import fftconvolve,butter,sosfilt
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SR=44100;SF=b'/usr/share/sounds/sf2/TimGM6mb.sf2'
F=C.CDLL('libfluidsynth.so.3')
for n in('new_fluid_settings','new_fluid_synth'):getattr(F,n).restype=C.c_void_p
F.new_fluid_synth.argtypes=[C.c_void_p];F.fluid_settings_setnum.argtypes=[C.c_void_p,C.c_char_p,C.c_double];F.fluid_settings_setint.argtypes=[C.c_void_p,C.c_char_p,C.c_int];F.fluid_synth_sfload.argtypes=[C.c_void_p,C.c_char_p,C.c_int]
for n,k in(('noteon',3),('noteoff',2),('cc',3),('program_change',2),('bank_select',2),('pitch_bend',2)):getattr(F,'fluid_synth_'+n).argtypes=[C.c_void_p]+[C.c_int]*k
F.fluid_synth_write_float.argtypes=[C.c_void_p,C.c_int,C.c_void_p,C.c_int,C.c_int,C.c_void_p,C.c_int,C.c_int]
F.fluid_settings_setint.restype=C.c_int
def synth():
    s=F.new_fluid_settings();F.fluid_settings_setnum(s,b'synth.sample-rate',float(SR));F.fluid_settings_setnum(s,b'synth.gain',.5);F.fluid_settings_setint(s,b'synth.reverb.active',0);F.fluid_settings_setint(s,b'synth.chorus.active',0);F.fluid_settings_setint(s,b'synth.polyphony',512)
    y=F.new_fluid_synth(s);F.fluid_synth_sfload(y,SF,1);return y
Y=synth()
# ---------- 乐器组：音色号、左右、前后（混响多少）、音量、低切 ----------
P={'vln':(48,-.45,.42,.9,180),'vla':(49,-.15,.42,.8,110),'cel':(48,.35,.36,1.0,50),'cb':(43,.45,.3,1.0,30),'spc':(48,-.3,.28,1.0,120),'pizz':(45,.1,.34,.9,60),'trem':(44,-.2,.45,.8,90),
 'hrn':(60,-.25,.5,1.05,70),'tpt':(56,.25,.42,.8,160),'tbn':(57,.3,.4,.95,50),'tuba':(58,.4,.35,1.0,30),'cho':(52,0,.62,1.0,120),'ooh':(53,0,.62,.9,120),'org':(19,0,.55,.7,30),
 'flt':(73,-.1,.5,.8,200),'oboe':(68,.1,.45,.7,200),'solo':(40,-.12,.5,.8,180),'celo':(42,.2,.45,1.0,60),'harp':(46,.4,.45,.95,60),'bell':(14,.2,.6,.7,120),'glk':(9,-.3,.55,.5,400),'timp':(47,.05,.45,1.1,30),
 'koto':(107,.25,.35,.9,120),'shak':(77,-.15,.55,.85,200),'pno':(0,-.1,.4,.8,40),'hit':(55,0,.45,.55,40),'celt':(8,.3,.5,.7,300),'bsn':(70,.15,.4,.9,60),'kit':(-1,0,.3,.9,30)}
N={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def pn(s):
    m=re.match(r'^([a-g])([#b]?)(-?\d)$',s);assert m,s;return 12*(int(m[3])+1)+N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
def mel(t):
    o=[];b=0
    for bar in t.strip().split('|'):
        k=bar.split();last=None
        for i,x in enumerate(k):
            if x=='-':
                if o:o[-1][2]+=1/len(k)
            elif x=='.':pass
            else:o.append([b+i/len(k),pn(x),1/len(k)])
        b+=1
    return o,b
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'sus':(0,5,7),'dim':(0,3,6),'aug':(0,4,8),'m6':(0,3,7,9),'5':(0,7)}
def chd(s):
    m=re.match(r'^([A-G])([#b]?)([^/]*)(?:/([A-G])([#b]?))?$',s);r=(N[m[1].lower()]+{'#':1,'b':-1,'':0}[m[2]])%12;b=(N[m[4].lower()]+{'#':1,'b':-1,'':0}[m[5]])%12 if m[4] else r;return r,Q[m[3]],b
def near(pc,c):return c+((pc-c+6)%12)-6
rng=np.random.default_rng(7)
class Song:
    def __init__(s,bpm,beats=4):s.bpm=bpm;s.bt=beats;s.bar=60/bpm*beats;s.E={};s.D=[];s.t=0
    def n(s,p,t,m,d,v,x=0):s.E.setdefault((p,x),[]).append((max(0,t+rng.normal(0,.006)),int(m),d,int(np.clip(v+rng.normal(0,3),12,127))))
    def dr(s,k,t,v=1,x=0):s.D.append((k,max(0,t+rng.normal(0,.004)),v*rng.uniform(.92,1.05),x))
def render(E,L):
    """一组乐器的音符 → 立体声"""
    out={}
    for(p,x),ev in E.items():
        prog=P[p][0];F.fluid_synth_cc(Y,0,120,0);F.fluid_synth_cc(Y,0,121,0);F.fluid_synth_program_change(Y,0,prog);F.fluid_synth_cc(Y,0,7,110);F.fluid_synth_cc(Y,0,11,127)
        q=[]
        for t,m,d,v in ev:q.append((t,1,m,v));q.append((t+d,0,m,0))
        q.sort(key=lambda e:(e[0],e[1]));n=int(L*SR);buf=np.zeros((n,2),np.float32);pos=0
        def to(e):
            nonlocal pos
            e=min(n,e)
            if e>pos:
                p_=buf[pos:e].ctypes.data;F.fluid_synth_write_float(Y,e-pos,p_,0,2,p_,1,2);pos=e
        for t,on,m,v in q:
            to(int(t*SR));(F.fluid_synth_noteon(Y,0,m,v) if on else F.fluid_synth_noteoff(Y,0,m))
        to(n);out[(p,x)]=buf
    return out
# ---------- 打击乐：大鼓、镲、军鼓自己合成 ----------
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def nz(n,lo,hi):x=rng.normal(0,1,n);return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def mk():
    K={}
    def sw(f0,f1,g,d,n):t=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-t/g);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.001,d)
    n=int(1.8*SR);K['big']=sw(140,62,.03,.3,n)*.8+sw(260,125,.02,.16,n)*.8+nz(n,90,700)*env(n,.001,.08)*1.0+nz(n,1500,5500)*env(n,.0005,.018)*.6
    K['mid']=sw(190,98,.02,.2,n)*.9+nz(n,150,900)*env(n,.001,.05)*.7+nz(n,2000,6000)*env(n,.0005,.01)*.3
    K['hi']=sw(330,190,.015,.1,n)*.7+nz(n,300,2000)*env(n,.0008,.03)*.6
    K['sub']=sw(80,40,.12,.6,n)*.45
    K['sn']=nz(n,900,7000)*env(n,.0008,.075)*.8+sw(260,180,.02,.07,n)*.5
    K['cr']=nz(int(3.4*SR),2600,15000)*env(int(3.4*SR),.002,.85)*.55+nz(int(3.4*SR),5000,16000)*env(int(3.4*SR),.001,.2)*.4
    m=int(2.6*SR);t=np.arange(m)/SR;K['sw']=nz(m,2200,14000)*np.clip(t/2.4,0,1)**2.6*(t<2.4)*.6
    K['an']=sum(np.sin(2*np.pi*f*np.arange(n)/SR)*env(n,.0005,d)*a for f,d,a in((830,.35,.5),(1490,.25,.35),(2470,.16,.3),(3720,.1,.2)))+nz(n,3000,9000)*env(n,.0004,.02)*.5
    K['tk']=nz(n,2500,9000)*env(n,.0004,.014)*.5
    return {k:v.astype(np.float32) for k,v in K.items()}
KD=mk();KP={'big':(0,.4,.95),'mid':(-.3,.36,.7),'hi':(.35,.34,.55),'sub':(0,.12,.85),'sn':(.12,.34,.42),'cr':(-.15,.4,.42),'sw':(.1,.35,.4),'an':(.4,.45,.32),'tk':(.3,.2,.3)}
def hall():
    n=int(3.0*SR);t=np.arange(n)/SR;h=np.zeros((n,2));
    for c in(0,1):
        x=rng.normal(0,1,n)*np.exp(-t/.62);lo=sosfilt(butter(2,900,'low',fs=SR,output='sos'),rng.normal(0,1,n))*np.exp(-t/.95)*2.0;x=sosfilt(butter(2,[140,6200],'band',fs=SR,output='sos'),x)+sosfilt(butter(2,130,'high',fs=SR,output='sos'),lo);x*=np.clip(t/.03,0,1);h[:,c]=x
        for k in range(9):h[int(SR*(.011+.0085*k*(1+.13*c))),c]+=.55*.8**k*(1 if k%2 else -1)*6
    return (h/np.sqrt((h**2).sum(0))).astype(np.float32)
HALL=hall()
def pan(b,p):
    g=np.array([np.cos((p+1)*np.pi/4),np.sin((p+1)*np.pi/4)])*1.41
    if b.ndim==1:return b[:,None]*g
    m=b.mean(1);return .45*b+.55*m[:,None]*g
def mix(s,L):
    """→ 主层, 加层"""
    T=[np.zeros((int(L*SR),2),np.float32) for _ in(0,1)];W=[np.zeros_like(T[0]) for _ in(0,1)]
    for(p,x),b in render(s.E,L).items():
        _,pn_,wet,g,lo=P[p];b=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),b,axis=0)
        if p in('hrn','tpt','tbn','tuba'):b=np.tanh(b*2.2)/1.7+b*.25
        b=pan(b,pn_).astype(np.float32)*g;T[x]+=b*(1-wet*.45);W[x]+=b*wet
    for k,t,v,x in s.D:
        pn_,wet,g=KP[k];q=pan(KD[k],pn_)*g*v*.55;i=int(t*SR);
        if k=='sw':i-=int(2.4*SR)
        a=max(0,i);e=min(len(T[x]),i+len(q))
        if e>a:T[x][a:e]+=q[a-i:e-i];W[x][a:e]+=q[a-i:e-i]*wet
    return [t+fftconvolve(w,HALL,axes=0)[:len(t)]*.62 for t,w in zip(T,W)]
exec(open('tools/epic_songs.py',encoding='utf8').read())
def out(name):
    s,bars=SONGS[name]();L=s.bar*bars;tail=3.2;A=mix(s,L+tail);n=int(round(L*SR));res=[]
    for a in A:
        a=a.copy();a[:len(a)-n]+=a[n:];res.append(a[:n])   # 混响尾巴折回开头，循环没有缝
    # 母带：给手机喇叭听的。压超低频、提中高频、安静段抬起来
    def eq(x):
        x=np.concatenate([x[-SR:],x]);F_=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR)+1e-3
        db=-9/(1+(f/85)**3)-24/(1+(f/32)**6)+2.5*np.exp(-np.log2(f/1400)**2/1.2)+8.5/(1+(2600/f)**1.7)-10/(1+(11500/f)**6)
        return np.fft.irfft(F_*10**(db/20)[:,None],len(x),axis=0)[SR:].astype(np.float32)
    res=[eq(x) for x in res];w=int(1.6*SR);e=np.concatenate([res[0]]*3).mean(1)**2;c_=np.cumsum(np.insert(e,0,0));m=np.sqrt((c_[n+w//2:2*n+w//2]-c_[n-w//2:2*n-w//2])/w+1e-9);gr=(m/m.max())**-.5;gr=np.minimum(gr,3.4)[:,None];res=[x*gr for x in res]
    g=.0;ref=res[0]+res[1]*.8;k=.15/np.sqrt((ref**2).mean());os.makedirs('assets/mus',exist_ok=True)
    for a,suf,br in((res[0],'',80),(res[1],'_x',40)):
        if suf and np.abs(a).max()<1e-5:continue
        a=a*k;a=np.where(np.abs(a)>.7,np.sign(a)*(.7+.28*np.tanh((np.abs(a)-.7)/.28)),a);pad=int(.12*SR);b=np.concatenate([a[-pad:],a,a[:pad]]).astype(np.float32)
        f=f'assets/mus/{name}{suf}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',*(['-ac','1'] if suf else []),'-c:a','libmp3lame','-b:a',f'{br}k',f],input=b.tobytes(),check=True)
    print(name,f'{L:.3f} 秒',os.path.getsize(f'assets/mus/{name}.mp3')//1024,'KB','峰值 %.2f'%np.abs(res[0]*k).max(),'加层响度 %.2f'%(np.sqrt((res[1]**2).mean())/np.sqrt((res[0]**2).mean())),flush=True);return L
if __name__=='__main__':
    import json
    for n in sys.argv[1:] or SONGS:json.dump(round(out(n),5),open(f'assets/mus/{n}.len','w'))
