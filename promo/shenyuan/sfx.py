"""现场声：风、铁链、菌子的叮、鲸叫、水、骨头、布、石头 → /tmp/sy/sfx.npy"""
import sys,os;sys.path.insert(0,'/home/claude/naiwa-tower/well/tools');from med import *
R=np.random.default_rng(3);N_=int(46.2*SR);D=np.zeros((N_,2));Wt=D.copy()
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
put(wob(nz(14,120,520,2,2),.5,.45),0,.35,-.3);put(wob(nz(14,300,900,2,2),.4,.5),0,.14,.4)
for t in(5.3,6.1,6.9,7.7,8.4):put(creak(.55,38+R.uniform(-6,6)),t,.22,.5,.5)
for q in range(26):
    n=int(.25*SR);x=np.arange(n)/SR;f=R.uniform(1700,3900);put((np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*1.51*x))*np.exp(-x/.035),5.3+q*.13+R.uniform(0,.05),.028,.5,.4)
for q,(t,m) in enumerate(((9.3,81),(9.9,86),(10.5,88),(11.0,93),(11.6,90),(12.2,98))):put(bellk(m,.6,0),t,.20,(-.6,.4,-.2,.6,0,.3)[q],.9)
put(call(3.2,78,132,96),13.9,.85,-.3,.8);put(call(2.6,120,176,110),16.2,.6,.35,.8);put(wob(nz(5,200,1400,.8,1),1.2,.5),13.2,.30,.1)
put(wob(nz(4.6,250,1100,.6,.8),2,.5),17.9,.22,0)
for q in range(34):
    n=int(.12*SR);x=np.arange(n)/SR;f=R.uniform(380,1100);put(np.sin(2*np.pi*f*(x+2.2*x*x))*np.exp(-x/.03),18.1+R.uniform(0,3.8),.05,R.uniform(-.7,.7),.6)
put(nz(4.6,28,110,1,1),22.0,.55,0,.4);[put(creak(L,f),t,.34,p,.7) for t,L,f,p in((22.6,1.1,21,-.3),(23.6,1.4,16,.2),(24.9,.9,24,.4))]
put(nz(4,30,120,1,.5),26.2,.35,0,.4);[put(creak(.35,55),26.6+k*.55,.12,(-1)**k*.5,.6) for k in range(6)]
y=nz(.9,250,2600,.12,.6);put(y,30.0,1.0,.2,.6);put(nz(.5,1200,6000,.02,.45),30.12,.5,.1,.5)
put(nz(.8,500,5000,.01,.7),31.35,.8,.1,.6);put(nz(1.2,90,700,.02,1.1),31.35,.8,0,.6)
put(nz(4.2,26,95,.4,1.5),33.0,.9,0,.3);put(wob(nz(3.6,150,900,.3,1.5),9,.7),33.1,.28,.1,.5)
put(wob(nz(5,120,480,1.5,1.2),.5,.4),40.8,.30,0);[put(nz(.03,1500,6000,.002,.025),42+R.uniform(0,2.6),.10,.05,.3) for _ in range(12)]
h=hall(4.2,5200,9);o=D+fftconvolve(Wt,h,axes=0)[:N_]*.7;np.save('/tmp/sy/sfx.npy',o.astype(np.float32));print('现场声',np.abs(o).max())
