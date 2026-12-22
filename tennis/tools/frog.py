"""奶蛙 3D 模型：SDF 平滑融合 → marching cubes → 减面 → 骨骼权重 → frogmesh.js"""
import numpy as np,base64,json,os
from skimage.measure import marching_cubes
import fast_simplification
def ell(P,c,r):
    q=(P-np.array(c))/np.array(r);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/np.array(r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);ab=b-a;t=np.clip(((P-a)@ab)/(ab@ab),0,1);return np.linalg.norm(P-(a+t[...,None]*ab),axis=-1)-(ra+(rb-ra)*t)
def sm(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
# 比例按用户 12-22 给的参考图量的（总高 2.0）
from scipy.interpolate import PchipInterpolator as PC
PY=np.array([.572,.61,.67,.75,.85,.97,1.1,1.25,1.4,1.5,1.63,1.72,1.8,1.85,1.9,1.95,1.985,2.0]);PR=np.array([.02,.18,.30,.395,.452,.478,.462,.41,.335,.283,.226,.203,.198,.193,.176,.135,.075,.012])
CY=[.5,.9,1.1,1.4,1.63,1.75,1.85,2.0];CZ=[.02,.035,.015,-.02,-.005,.045,.08,.07];fr=PC(PY,PR,extrapolate=False);fc=PC(CY,CZ)
HW_=lambda y:1+.13*np.clip((y-1.5)/.22,0,1)**2*(3-2*np.clip((y-1.5)/.22,0,1))
def body(P):
    y=P[...,1];r=np.nan_to_num(fr(y),nan=.01)*HW_(y);c=fc(np.clip(y,.5,2));q=np.sqrt(P[...,0]**2+((P[...,2]-c)*1.0)**2)
    d=(q-r)*.8;return np.maximum(d,np.maximum(.572-y,y-2.0))
J={'hip':(0,.80,0),'chest':(0,1.14,0),'head':(0,1.6,.0),'shl':(.29,1.36,-.01),'ell':(.585,1.11,.02),'hal':(.79,.92,.07),'thl':(.2,.66,0),'knl':(.208,.42,.0),'fol':(.216,.15,-.02)}
for a in('sh','el','ha','th','kn','fo'):x,y,z=J[a+'l'];J[a+'r']=(-x,y,z)
def sdf(P):
    d=body(P);d=sm(d,ell(P,(0,1.80,.262),(.135,.05,.112)),.085)
    for s in(1,-1):
        m=lambda q:(q[0]*s,q[1],q[2])
        L=cap(P,m((.185,.70,.0)),m((.208,.42,.0)),.176,.09);L=sm(L,cap(P,m((.208,.42,.0)),m((.216,.15,-.02)),.09,.044),.06)
        F=ell(P,m((.235,.058,.05)),(.092,.06,.155))
        for tx,tz in((-.062,.205),(.004,.235),(.07,.205)):F=sm(F,cap(P,m((.235+tx*.8,.055,.12)),m((.24+tx,.043,tz)),.046,.043),.014)
        L=sm(L,F,.045);d=sm(d,L,.035)
        A=sm(cap(P,m((.27,1.38,-.01)),m(J['ell']),.158,.118),cap(P,m(J['ell']),m(J['hal']),.118,.062),.05)
        H=ell(P,m((.835,.868,.085)),(.068,.07,.05))
        for u,v in(((.862,.862,.12),(.922,.808,.155)),((.862,.84,.09),(.924,.768,.105)),((.845,.825,.055),(.888,.752,.055)),((.82,.90,.12),(.822,.88,.192))):H=sm(H,cap(P,m(u),m(v),.041,.037),.012)
        A=sm(A,H,.03);d=sm(d,A,.06)
    return d
h=.0135;lo=np.array([-1.05,-.03,-.56]);hi=np.array([1.05,2.04,.65]);n=((hi-lo)/h).astype(int)
g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).astype(np.float32)
D=np.concatenate([sdf(x) for x in np.array_split(g,24)]);D=np.maximum(D,-(g[...,1]-.0))
V,F,_,_=marching_cubes(D,0,spacing=(h,)*3);V=V+lo
V,F=fast_simplification.simplify(V.astype(np.float32),F.astype(np.int32),target_count=11500,agg=3)
e=.006;N=np.stack([sdf(V+np.eye(3)[i]*e)-sdf(V-np.eye(3)[i]*e) for i in range(3)],-1);N[V[:,1]<.002]=(0,-1,0);N/=np.linalg.norm(N,axis=1,keepdims=True)
fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);
if (fn*N[F[:,0]]).sum()<0:F=F[:,::-1]
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
x,y,z=V.T;ax=abs(x)
belly=0*x;arm=sst(.725,.80,ax)*(y>.6);leg=1-sst(.06,.40,y);tip=np.maximum(arm,leg*.999)
ao=np.ones(len(V))
for s,w in((.06,.5),(.14,.5)):ao-=w*np.clip((s-sdf(V+N*s))/s,0,1)
nb=[set() for _ in V]
for a_,b_,c_ in F:nb[a_]|={b_,c_};nb[b_]|={a_,c_};nb[c_]|={a_,b_}
for _ in range(6):ao=np.array([.4*ao[i]+.6*ao[list(q)].mean() for i,q in enumerate(nb)])
ao=np.clip(ao*np.clip(.72+.28*sst(-.6,.5,N[:,1]),0,1)+.0,0,1)
# 衣服区域：胸腹 + 手臂到手腕 + 腿到脚踝
cloth=0*x
# 骨骼：0 hip 1 chest 2 head 3 shl 4 ell 5 hal 6 shr 7 elr 8 har 9 thl 10 knl 11 fol 12 thr 13 knr 14 for
B=['hip','chest','head','shl','ell','hal','shr','elr','har','thl','knl','fol','thr','knr','for'];PA=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13]
seg=[('hip',(0,.96,0),.47),('chest',(0,1.42,0),.36),('head',(0,1.88,.05),.22)]
for s in'lr':
    k=1 if s=='l' else-1;seg+=[('sh'+s,J['el'+s],.14),('el'+s,J['ha'+s],.1),('ha'+s,(.92*k,.78,.13),.08)]
for s in'lr':
    k=1 if s=='l' else-1;seg+=[('th'+s,J['kn'+s],.17),('kn'+s,J['fo'+s],.11),('fo'+s,(.24*k,.04,.2),.1)]
W=[]
for a,b,r in seg:
    a=np.array(J[a]);b=np.array(b);t=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1);W.append(np.linalg.norm(V-(a+t[:,None]*(b-a)),axis=1)/r)
W=np.array(W).T;W=1/(W**5+.02)
side=np.sign(x)
for i,s in((3,1),(4,1),(5,1),(9,1),(10,1),(11,1),(6,-1),(7,-1),(8,-1),(12,-1),(13,-1),(14,-1)):W[side!=s,i]*=.0 if i not in(9,12) else .15
# 手臂不影响大肚子
for i in(4,5,7,8):W[:,i]*=sst(.36,.5,ax)
for i in(0,1,2,9,10,11,12,13,14):W[:,i]*=1-sst(.5,.6,ax)
ix=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,ix,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
o={'n':len(V),'p':b(np.round(V*10000),'<i2'),'m':b(np.round(N*127),'i1'),'c':b(np.round(np.stack([belly,tip,ao,cloth],1)*255),'u1'),'j':b(ix,'u1'),'w':b(w8,'u1'),'i':b(F,'<u2'),'bones':[[q,PA[k],*J[q]] for k,q in enumerate(B)]}
open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/frogmesh.js','w').write('window.FROGMESH='+json.dumps(o,separators=(',',':'))+';')
print(len(V),len(F),os.path.getsize('frogmesh.js'))
