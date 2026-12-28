"""现场声：风、铁链、菌子的叮、鲸叫、水、骨头、布、石头 → /tmp/sy/sfx.npy"""
import sys,os;sys.path.insert(0,'/home/claude/naiwa-tower/well/tools');from med import *
R=np.random.default_rng(3);N_=int(61*SR);D=np.zeros((N_,2));Wt=D.copy()
def put(y,t,v,pan=0,wet=.5):
    i=int(t*SR);y=y[:max(0,N_-i)];b=y[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.4*v;D[i:i+len(y)]+=b*(1-wet*.5);Wt[i:i+len(y)]+=b*wet
def nz(L,lo,hi,a=.3,r=.6):
    n=int(L*SR);t=np.arange(n)/SR;y=bp(R.normal(0,1,n),lo,hi);y/=y.std();return y*np.minimum(1,t/a)*np.minimum(1,(L-t)/r)*.2
def wob(y,f,d):n=len(y);w=lp(R.normal(0,1,n),f,1);w/=w.std();return y*np.clip(1+d*w,0,3)
def creak(L,f):
    n=int(L*SR);t=np.arange(n)/SR;p=np.zeros(n);k=0.
    while k<L-.02:p[int(k*SR)]=R.uniform(.5,1);k+=1/(f*(1+.5*np.sin(k*4+f))*R.uniform(.8,1.2))
    return (bp(p,300,520,1)+bp(p,900,1500,1)*.8+bp(p,2300,2900,1)*.4)*np.sin(np.pi*np.clip(t/L,0,1))**.7*6
def call(L,a,b,c):
    n=int(L*SR);t=np.arange(n)/SR;u=t/L;f=np.interp(u,[0,.35,.7,1],[a,b,b*.96,c])*(1+.012*np.sin(2*np.pi*4.2*t)*u);ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*k+k)/k**1.25 for k in range(1,9));y=bp(y,90,420,1)+bp(y,500,900,1)*.6;return y*np.sin(np.pi*u)**.8*.35

def ting(t,f,v,p):
    n=int(.25*SR);x=np.arange(n)/SR;put((np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*1.51*x))*np.exp(-x/.035),t,v,p,.4)
def bubs(t0,t1,k,v=.05):
    for q in range(k):n=int(.12*SR);x=np.arange(n)/SR;f=R.uniform(380,1100);put(np.sin(2*np.pi*f*(x+2.2*x*x))*np.exp(-x/.03),t0+R.uniform(0,t1-t0),v,R.uniform(-.7,.7),.6)
def rattle(t0,t1,k,v):
    for q in range(k):n=int(.09*SR);x=np.arange(n)/SR;f=R.uniform(700,2200);put((np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.7*x))*np.exp(-x/.012),t0+(t1-t0)*R.random()**.8,v*R.uniform(.5,1),R.uniform(-.8,.8),.5)
# 坑边镇的风、吊桶的绳子、石蛙转眼
put(wob(nz(9.4,120,520,1.5,1.5),.5,.45),0,.35,-.3);put(wob(nz(9.4,300,900,1.5,1.5),.4,.5),0,.14,.4)
for t in(3.9,4.6,5.3,5.8):put(creak(.55,38+R.uniform(-6,6)),t,.24,.4,.5)
put(nz(2.6,28,120,.5,1),6.1,.55,0,.4);[put(creak(L,f),t,.30,p,.7) for t,L,f,p in((6.4,1.1,20,-.3),(7.5,1.2,15,.2))]
# 独眼：水滴、脚步、眼皮
for t in(9.3,10.5,11.9,12.9):ting(t,R.uniform(1300,1900),.06,R.uniform(-.6,.6))
for k in range(8):put(nz(.09,700,3200,.004,.08),9.3+k*.52,.13,-.1+.05*k,.3)
put(nz(.7,60,420,.1,.5),10.2,.45,.1,.5);put(nz(.5,60,420,.08,.4),12.4,.35,.1,.5)
# 巨猿的喘气
put(wob(nz(3,40,170,1,1.4),3,.5),13.8,.75,.2,.5);put(call(2.6,46,62,44),15.6,.55,.1,.8)
for q in range(20):ting(18+q*.12+R.uniform(0,.05),R.uniform(1700,3900),.025,.5*(-1)**q)
put(wob(nz(2.8,200,1400,.4,.7),1.2,.5),20.1,.35,.1);put(call(2.4,120,176,110),20.4,.75,-.2,.8)
# 沉下去、翻湖
put(nz(.6,300,4200,.01,.5),22.7,.5,0,.4);bubs(22.9,24.7,16,.06);put(nz(2,30,130,.02,1.8),24.75,.8,0,.4);put(wob(nz(3.9,180,2200,.5,1.0),1.5,.5),24.8,.65,0,.4);put(nz(.7,400,5000,.02,.6),27.1,.45,.1,.4)
# 深海
put(nz(10.4,28,110,1.2,.5),28.5,.45,0,.3);put(wob(nz(8.2,90,330,1.5,.6),.4,.5),28.6,.30,0,.4);bubs(28.8,36.4,34,.045);put(call(4.0,52,78,48),29.8,1.0,.4,.8);put(call(3,98,140,84),33.6,.30,.5,.95)
for t in(34.2,35.1,35.9):ting(t,1180,.06,.3)
put(nz(.5,90,1400,.004,.45),36.75,1.3,.15,.5);rattle(36.75,36.95,10,.5);bubs(36.9,38.4,30,.09)
# 骨架、巨人
rattle(39,40.4,40,.20);put(creak(1.1,26),40.9,.5,.3,.6);put(nz(1,40,700,.01,.9),43.03,1.1,.3,.5);rattle(43.03,43.6,24,.3)
for t in(44.1,45.9,47.3):put(nz(1.1,28,160,.01,1),t,.95,0,.5)
rattle(44.2,48,16,.08)
for k in range(6):put(nz(.5,400,5200,.28,.18),47.72+k*.75,.42,.5*(-1)**k,.4)
put(nz(.4,90,1400,.004,.35),52.3,.7,.1,.5)
# 巨眼睁开
put(nz(2.6,26,95,.4,.6),52.9,.75,0,.3);put(creak(1.7,13),53.3,.55,0,.8);put(wob(nz(4,120,480,1.5,1.5),.5,.4),56,.22,0)
h=hall(4.2,5200,9);o=D+fftconvolve(Wt,h,axes=0)[:N_]*.7;np.save('/tmp/sy/sfx.npy',o.astype(np.float32));print('现场声',np.abs(o).max())
