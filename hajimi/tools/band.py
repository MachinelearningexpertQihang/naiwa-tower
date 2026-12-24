"""乐队：python3 tools/band.py [曲名…] → /tmp/hjm_mus/曲名.wav、mus/曲名.js（mp3 base64，首尾无缝）
电吉他（干声自己过失真和音箱）、贝斯、架子鼓（采样 + 自己合成的底鼓军鼓打底）、电钢、管风琴、羽管电钢、铜管"""
import ctypes as C,numpy as np,sys,os,subprocess,re,base64
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SR=44100;SF=b'/usr/share/sounds/sf2/TimGM6mb.sf2'
F=C.CDLL('libfluidsynth.so.3')
for n in('new_fluid_settings','new_fluid_synth'):getattr(F,n).restype=C.c_void_p
F.new_fluid_synth.argtypes=[C.c_void_p];F.fluid_settings_setnum.argtypes=[C.c_void_p,C.c_char_p,C.c_double];F.fluid_settings_setint.argtypes=[C.c_void_p,C.c_char_p,C.c_int];F.fluid_synth_sfload.argtypes=[C.c_void_p,C.c_char_p,C.c_int]
for n,k in(('noteon',3),('noteoff',2),('cc',3),('program_change',2),('pitch_bend',2)):getattr(F,'fluid_synth_'+n).argtypes=[C.c_void_p]+[C.c_int]*k
F.fluid_synth_write_float.argtypes=[C.c_void_p,C.c_int,C.c_void_p,C.c_int,C.c_int,C.c_void_p,C.c_int,C.c_int]
_s=F.new_fluid_settings();F.fluid_settings_setnum(_s,b'synth.sample-rate',float(SR));F.fluid_settings_setnum(_s,b'synth.gain',.6);F.fluid_settings_setint(_s,b'synth.reverb.active',0);F.fluid_settings_setint(_s,b'synth.chorus.active',0);Y=F.new_fluid_synth(_s);F.fluid_synth_sfload(Y,SF,1)
rng=np.random.default_rng(5);NM={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def pn(s):m=re.match(r'^([a-g])([#b]?)(\d)$',s);return 12*(int(m[3])+1)+NM[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
def seq(t):
    """每小节用 | 隔开，音:几个十六分；. 休止 → (第几格,音,格数)"""
    o=[];p=0
    for bar in t.strip().split('|'):
        q=0
        for x in bar.split():
            n,d=x.split(':');d=float(d)
            if n!='.':o.append((p*16+q,pn(n),d))
            q+=d
        assert abs(q-16)<1e-6,(bar,q);p+=1
    return o
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'m9':(3,7,10,14),'9':(4,7,10,14),'7#9':(4,7,10,15),'M9':(4,7,11,14),'m7b5':(0,3,6,10),'5':(0,7),'sus':(0,5,7,10),'dim':(0,3,6,9),'6':(0,4,7,9)}
def ch(s):m=re.match(r'^([A-G])([#b]?)(.*)$',s);return(NM[m[1].lower()]+{'#':1,'b':-1,'':0}[m[2]])%12,Q[m[3]]
def voi(s,c,k=4):r,q=ch(s);o=[];[o.append(c+((r+i-c+6)%12)-6) for i in q];return sorted(set(o))[:k]
def flt(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'highpass',fs=SR,output='sos'),x,axis=0)
    if hi:x=sosfilt(butter(o,hi,'lowpass',fs=SR,output='sos'),x,axis=0)
    return x
def peak(x,f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/SR;a=np.sin(w)/2/q;b=[1+a*A,-2*np.cos(w),1-a*A];c=[1+a/A,-2*np.cos(w),1-a/A];return lfilter(np.array(b)/c[0],np.array(c)/c[0],x,axis=0)
class T:
    """一轨：prog 音色号，-1 是鼓"""
    def __init__(s,L,bpm):s.L=L;s.sp=60/bpm/4;s.ev=[]
    def n(s,p,m,d,v=100,late=0,bend=0,hum=.004):t=max(0,p*s.sp+late+rng.normal(0,hum));s.ev.append((t,t+d*s.sp,int(m),int(np.clip(v+rng.normal(0,4),10,127)),bend))
    def go(s,prog,tail=2.5):
        n=int((s.L+tail)*SR);buf=np.zeros((n,2),np.float32);chn=9 if prog<0 else 0;F.fluid_synth_cc(Y,chn,120,0);F.fluid_synth_cc(Y,chn,121,0)
        if prog>=0:F.fluid_synth_program_change(Y,0,prog)
        F.fluid_synth_cc(Y,chn,7,115);q=[];pos=0
        for t,e,m,v,b in s.ev:
            q.append((t,1,m,v));q.append((e,0,m,0))
            if b:
                for i in range(9):q.append((t+i*.011,2,int(8192-abs(b)*4096*(1-i/8)) if b>0 else int(8192+abs(b)*4096*(1-i/8)),0))
        q.sort(key=lambda e:(e[0],e[1]))
        def to(e):
            nonlocal pos
            e=min(n,e)
            if e>pos:p_=buf[pos:e].ctypes.data;F.fluid_synth_write_float(Y,e-pos,p_,0,2,p_,1,2);pos=e
        for t,k,m,v in q:
            to(int(t*SR));(F.fluid_synth_noteon(Y,chn,m,v) if k==1 else F.fluid_synth_noteoff(Y,chn,m) if k==0 else F.fluid_synth_pitch_bend(Y,0,m))
        to(n);F.fluid_synth_pitch_bend(Y,0,8192);return buf.astype(np.float64)
def cab(x):x=flt(x,95,5200,3);x=peak(x,2600,5,1.1);x=peak(x,480,-3,1.);return peak(x,150,2.5,1.)
def amp(x,g,mix=1.):
    x=flt(x.mean(1),130);x=x/(np.abs(x).max()+1e-9);e=np.sqrt(lfilter([.002],[1,-.998],x*x))+.02;x=x/(e**.35);x/=np.abs(x).max()+1e-9;y=np.tanh(x*g+.12)-np.tanh(.12);y=np.tanh(flt(y,90)*1.6);return cab(y)*mix
def wide(a,b,k=.85):return np.stack([a*k+b*(1-k),b*k+a*(1-k)],1)
def shift(x,ms,cent=0):
    n=len(x);i=np.arange(n)*2**(cent/1200)-ms/1000*SR;return np.interp(i,np.arange(n),x,left=0,right=0)
def delay(x,t,fb=.35,m=.25):
    y=x.copy();d=int(t*SR)
    for k in range(1,5):
        z=np.zeros_like(x);z[d*k:]=x[:len(x)-d*k];y+=flt(z,300,3200)*m*fb**(k-1)
    return y
def ir(s,b=5200):n=int(s*SR);q=rng.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*6.9/s)[:,None];q[:int(.008*SR)]=0;return flt(q,250,b)/np.sqrt((q**2).sum())*1.6
def rev(x,s=.9,m=.15,b=5200):
    if x.ndim==1:x=np.stack([x,x],1)
    k=ir(s,b);return x+np.stack([fftconvolve(x[:,i],k[:,i])[:len(x)] for i in(0,1)],1)*m
def wah(x,rate,lo=420,hi=2300):
    """自动哇音：跟着拍子开合"""
    n=len(x);o=np.zeros(n);z1=z2=0.;B=64;t=np.arange(0,n,B)/SR;f=lo*(hi/lo)**(.5-.5*np.cos(2*np.pi*rate*t));L_=B_=0.
    from math import sin,pi
    lp=bp=0.;xs=x.tolist();out=[0.]*n
    for j in range(len(t)):
        g=2*sin(pi*f[j]/SR);a=j*B
        for i in range(a,min(n,a+B)):hp=xs[i]-lp-.32*bp;bp+=g*hp;lp+=g*bp;out[i]=bp
    return np.array(out)
def leslie(x,r=6.4,d=.0011):
    x=x.mean(1);n=len(x);t=np.arange(n);l=np.sin(2*np.pi*r*t/SR);a=np.interp(t-(1+l)*d*SR,t,x,left=0);b=np.interp(t-(1-l)*d*SR,t,x,left=0);return np.stack([a*(1+.25*l),b*(1-.25*l)],1)
def kick(v,n=int(.32*SR),lo=46):t=np.arange(n)/SR;f=lo+150*np.exp(-t*38);return(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*11)+.35*rng.normal(0,1,n)*np.exp(-t*420))*v
def snr(v,n=int(.26*SR)):t=np.arange(n)/SR;z=flt(rng.normal(0,1,n),1400,9500);return(np.sin(2*np.pi*(188*t+22*(1-np.exp(-t*60))/60*6))*np.exp(-t*26)*.8+z*np.exp(-t*19)*.62)*v
def drums(bars,L,bpm,room=.2,hard=1.,sw=0,lo=46):
    """bars：每小节 {k,s,h,o,r,c,t}，16 格字符串，x 重 o 轻"""
    tr=T(L,bpm);sp=tr.sp;n=int((L+2.5)*SR);syn=np.zeros(n);GM={'k':36,'s':38,'h':42,'o':46,'r':51,'c':49,'g':38,'b':53,'l':45,'m':47,'i':50,'p':44,'y':57,'x':37}
    for b,B in enumerate(bars):
        for k,pt in B.items():
            for i,cx in enumerate(pt):
                if cx in'. ':continue
                v={'X':124,'x':108,'o':72,'-':44}[cx];late=sp*sw if i%2 else 0;p=b*16+i
                if k in'hr' and cx=='x' and i%4:v-=16
                tr.n(p,GM[k],1,v,late,hum=.0025)
                if k in'ks' and cx in'xX':
                    q=kick(v/127*.95,lo=lo) if k=='k' else snr(v/127*.8);a=int((p*sp+late)*SR);syn[a:a+len(q)]+=q[:max(0,n-a)]
    x=tr.go(-1);x/=np.abs(x).max()+1e-9;x=flt(x,55);d=x*.95+np.stack([syn,syn],1)*.62*hard;d=rev(d,.55,room,7500);c=np.tanh(d*3.2)*.34;return d*.78+c
def bass(ev,L,bpm,prog=33,dr=1.6):
    t=T(L,bpm);[t.n(*e) for e in ev];x=t.go(prog).mean(1);x/=np.abs(x).max()+1e-9;lo=flt(x,34,260);y=np.tanh(flt(x,180)*dr*2.2);y=peak(flt(y,200,4200),900,5,1.);z=lo*1.05+y*.36;z=np.tanh(z*1.25);return np.stack([z,z],1)
def fold(x,L):
    """尾巴叠回开头：无缝循环"""
    n=int(round(L*SR));y=x[:n].copy();r=x[n:];y[:len(r)]+=r[:n];return y
def master(m,out,rate='112k',lvl=-13.5):
    m=flt(m,38);m=peak(m,3200,1.6,.8);m=peak(m,110,1.0,1.);r=np.sqrt((m**2).mean());m*=10**(lvl/20)/r;m=np.tanh(m*1.12)/np.tanh(1.12);m*=.93/max(.93,np.abs(m).max())
    os.makedirs('/tmp/hjm_mus',exist_ok=True);os.makedirs('mus',exist_ok=True);w=f'/tmp/hjm_mus/{out}';import scipy.io.wavfile as W;W.write(w+'.wav',SR,(m*32000).astype(np.int16));subprocess.run(['ffmpeg','-y','-v','error','-i',w+'.wav','-b:a',rate,'-codec:a','libmp3lame',w+'.mp3'],check=True);b=open(w+'.mp3','rb').read()
    open(f'mus/{out}.js','w').write('(window.__HM=window.__HM||{})["'+out+'"]={n:'+str(len(m))+',d:"'+base64.b64encode(b).decode()+'"};\n');print(out,round(len(m)/SR,1),'秒',len(b)//1024,'KB','峰',round(np.abs(m).max(),2))
def lead(ev,L,bpm,g=9,harm=None,dl=None):
    t=T(L,bpm)
    for p,m,d in ev:t.n(p,m,d*.96,112,bend=.5 if d>=3 and rng.random()<.6 else 0)
    x=t.go(27);n=len(x);v=np.arange(n)/SR;y=amp(x,g);y=np.interp(np.arange(n)-np.sin(2*np.pi*5.4*v)*7,np.arange(n),y);o=np.stack([y,y],1)
    if harm:
        t=T(L,bpm);[t.n(p,m,d*.96,100) for p,m,d in harm];z=amp(t.go(27),g);o=wide(y,z*.8,.72)
    return rev(delay(o,dl or t.sp*3,.4,.24),1.2,.12)
def rhy(ev,L,bpm,g=7):
    """节奏吉他：左右各弹一遍"""
    o=[]
    for k in(0,1):
        t=T(L,bpm);[t.n(*e) for e in ev];o.append(amp(t.go(27 if k else 28),g*(1 if k else .9)))
    return wide(o[0],shift(o[1],9,-5),.95)
def keys(ev,L,bpm,prog):t=T(L,bpm);[t.n(*e) for e in ev];x=t.go(prog);return x/(np.abs(x).max()+1e-9)
