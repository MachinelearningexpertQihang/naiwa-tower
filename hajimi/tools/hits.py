"""打击音效：python3 tools/hits.py → hits.js。轻、中、重、暴击各四个，每个由「脆响 + 肉感 + 低频」三层叠出来"""
import numpy as np,subprocess,base64,json,re
from scipy.signal import butter,sosfilt
SR=44100;rng=np.random.default_rng(11);os_=__import__('os');os_.chdir(os_.path.dirname(os_.path.dirname(os_.path.abspath(__file__))))
P=dict(re.findall(r'"([\w]+)":"([A-Za-z0-9+/=]{800,})"',open('../marble/sfx.js',encoding='utf8').read()))
def load(k):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=base64.b64decode(P[k]),capture_output=True).stdout,np.float32).astype(float);return x/(np.abs(x).max()+1e-9)
def f(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'highpass',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lowpass',fs=SR,output='sos'),x)
    return x
def pit(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def ns(d,k,lo,hi):n=int(d*SR);return f(rng.normal(0,1,n),lo,hi)*np.exp(-np.arange(n)/SR*k)
def sub(d,a,b,k):t=np.arange(int(d*SR))/SR;q=b+(a-b)*np.exp(-t*30);return np.sin(2*np.pi*np.cumsum(q)/SR)*np.exp(-t*k)
def mixd(L):
    n=max(int(o*SR)+len(x) for x,o,g in L);y=np.zeros(n)
    for x,o,g in L:a=int(o*SR);y[a:a+len(x)]+=x*g
    return y
def clap(b=1.):
    """手掌拍脸：三下极短的噪声挤在一起，再加一声空气炸开"""
    return mixd([(ns(.012,260,900*b,9000),0,.8),(ns(.012,240,1100*b,9000),.006,.7),(ns(.13,38,750*b,6500),.011,1.),(ns(.05,90,3500,12000),.011,.5)])
def fin(x,dr=1.6,tail=0):
    x=x/np.abs(x).max();x=np.tanh(x*dr)/np.tanh(dr)
    if tail:
        n=int(tail*SR);k=rng.normal(0,1,n)*np.exp(-np.arange(n)/SR*7/tail);k=f(k,300,4200);from scipy.signal import fftconvolve as c;w=c(x,k);x=np.pad(x,(0,len(w)-len(x)))+w/np.abs(w).max()*.20
    e=np.ones(len(x));q=min(len(x),900);e[-q:]=np.linspace(1,0,q);return x*e*.93
O={};pk=[load(k) for k in('punch0','punch1','punch2')];ph=[load('punchH0'),load('punchH1')];th=[load('thud0'),load('thud1')];gl=load('glass0');im=load('impact')
for i in range(4):
    b=.88+.09*i
    O['hs%d'%i]=fin(mixd([(clap(b),0,1.),(pit(pk[i%3],1.3+.08*i),.004,.55),(sub(.07,260,120,40),.008,.5)]),1.8)
    O['hm%d'%i]=fin(mixd([(clap(b*.85),0,1.),(pit(pk[i%3],1.0+.06*i),.004,.95),(pit(ph[i%2],1.1),.006,.5),(sub(.16,210,72,20),.006,.95)]),2.2,.10)
    O['hl%d'%i]=fin(mixd([(clap(b*.7),0,1.),(clap(b*.6),.030,.55),(pit(ph[i%2],.82+.05*i),.002,1.1),(pit(im,.8),.006,.55),(sub(.42,190,42,8.5),.004,1.35),(ns(.30,13,200,1500),.012,.4)]),2.8,.32)
for i in range(2):
    O['hx%d'%i]=fin(mixd([(ns(.055,8,1500,9000)*np.linspace(0,1,int(.055*SR)),0,.35),(clap(.6),.055,1.1),(clap(.55),.092,.7),(pit(ph[i],.68),.055,1.2),(pit(gl,1.25-.2*i),.075,.45),(sub(.75,230,36,5.),.055,1.6),(ns(.55,8,120,1100),.07,.55)]),3.2,.6)
t=np.arange(int(.9*SR))/SR
"""铁皮 / 平底锅：Duang"""
O['duang']=fin(sum(np.sin(2*np.pi*fq*(1+.012*np.sin(2*np.pi*9*t)*np.exp(-t*3))*t)*np.exp(-t*k)*g for fq,k,g in((196,4,1),(523,6,.8),(811,8,.6),(1274,11,.5),(2093,16,.35)))+np.pad(clap(.9),(0,len(t)-len(clap(.9)))) *.9,1.7,.3)
O['guard']=fin(mixd([(ns(.09,40,2200,11000),0,.7),(pit(th[0],1.5),0,.8),(sub(.09,420,240,34),0,.5)]),1.6)
for i in range(2):
    n=int(.24*SR);q=np.arange(n)/SR;e=np.sin(np.pi*np.minimum(1,q/.24))**2;x=rng.normal(0,1,n);y=np.zeros(n);lo=0.;bp=0.
    for a in range(0,n,64):
        g=2*np.sin(np.pi*(500+2600*np.sin(np.pi*a/n)*(1+.2*i))/SR)
        for j in range(a,min(n,a+64)):hp=x[j]-lo-.6*bp;bp+=g*hp;lo+=g*bp;y[j]=bp
    O['sw%d'%i]=fin(y*e,1.2)
o={}
for k,x in O.items():
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','80k','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout;o[k]=base64.b64encode(r).decode()
open('hits.js','w').write('/* 打击音效，tools/hits.py 生成 */\nwindow.__HT='+json.dumps(o)+';\n');print(len(o),sum(map(len,o.values()))//1024,'KB')
