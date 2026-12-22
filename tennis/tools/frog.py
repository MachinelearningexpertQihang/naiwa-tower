"""奶蛙 3D 模型（12-22 按用户参考图的轮廓量出来的）
第一步 python3 tools/frog.py        → /tmp/frog_hi.npz（高精度外形）
第二步 python3 tools/frog_blender.py → Blender：减面、展 UV、烘暗部和法线 → frogmesh.js"""
import numpy as np
from skimage.measure import marching_cubes
from scipy.interpolate import PchipInterpolator as PC
def ell(P,c,r):
    q=(P-np.array(c))/np.array(r);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/np.array(r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);ab=b-a;t=np.clip(((P-a)@ab)/(ab@ab),0,1);return np.linalg.norm(P-(a+t[...,None]*ab),axis=-1)-(ra+(rb-ra)*t)
def sm(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def sub(a,b,k):return -sm(-a,b,k)
# 半径和前后偏移：从参考图左右轮廓反推（相机与奶蛙朝向夹角约 52 度）
PY=[.565,.585,.62,.68,.75,.81,.87,.94,1.0,1.1,1.2,1.3,1.36,1.42,1.5,1.55,1.6,1.65,1.7,1.76,1.8,1.84,1.87,1.895,1.92,1.947,1.974,1.992,2.0]
PR=[.02,.14,.265,.36,.415,.44,.464,.476,.476,.456,.421,.372,.345,.317,.281,.260,.242,.230,.2245,.2215,.2185,.2135,.206,.191,.172,.145,.103,.055,.012]
CY=[.5,.9,1.05,1.2,1.36,1.5,1.6,1.68,1.75,1.8,1.86,1.92,2.0];CZ=[.0,.03,.03,.02,.0,-.022,-.014,.012,.05,.072,.088,.094,.096]
fr=PC(PY,PR,extrapolate=False);fc=PC(CY,CZ)
def body(P):
    y=P[...,1];r=np.nan_to_num(fr(y),nan=.01);c=fc(np.clip(y,.5,2));q=np.sqrt(P[...,0]**2+(P[...,2]-c)**2);return np.maximum((q-r)*.8,np.maximum(.566-y,y-2.0))
J={'hip':(0,.80,0),'chest':(0,1.14,0),'head':(0,1.6,.0),'shl':(.27,1.34,-.01),'ell':(.565,1.10,.02),'hal':(.850,.862,.06),'thl':(.185,.66,.0),'knl':(.200,.42,.012),'fol':(.212,.17,-.03)}
for a in('sh','el','ha','th','kn','fo'):x,y,z=J[a+'l'];J[a+'r']=(-x,y,z)
def mouth(P):
    # 嘴：沿脸面的一道细缝，嘴唇上沿微微探出来
    x=P[...,0];z=P[...,2]-.072;a=np.arctan2(x,np.maximum(z,1e-3));yy=1.786+.004*np.cos(a*3.2);w=np.clip((.47-abs(a))/.1,0,1)
    r=np.sqrt(x**2+z**2);return r,a,yy,w
def sdf(P,arms=1):
    d=body(P)
    # 上唇：很薄的一条檐，往下收进脖子
    d=sm(d,ell(P,(0,1.803,.196),(.128,.026,.118)),.045)
    r,a,yy,w=mouth(P);g=np.sqrt(((P[...,1]-yy))**2+np.maximum(0,.25-r)**2*.0+np.maximum(0,.262-r)**2)-(.0075*w-.02*(1-w));front=P[...,2]>.1
    d=np.where(front,sub(d,g,.007),d)
    A=None
    for s in(1,-1):
        m=lambda q:(q[0]*s,q[1],q[2])
        # 腿：上粗下细的圆锥
        L=cap(P,m((.185,.72,.012)),m((.200,.40,.012)),.186,.112);L=np.minimum(L,cap(P,m((.200,.42,.012)),m((.212,.165,-.035)),.1163,.038))
        F=ell(P,m((.226,.062,.01)),(.078,.058,.125));F=sm(F,cap(P,m((.212,.16,-.035)),m((.218,.075,-.045)),.042,.05),.04)
        T=None
        for tx,tz,rr in((-.066,.182,.050),(.006,.214,.053),(.076,.180,.047)):
            t=cap(P,m((.228+tx*.75,.056,.06)),m((.238+tx,.047,tz)),.052,rr);T=t if T is None else sm(T,t,.007)
        F=sm(F,T,.03);L=sm(L,F,.03);d=sm(d,L,.022)
        if arms:
            U=cap(P,m((.245,1.345,-.012)),m(J['ell']),.150,.128);U=sm(U,cap(P,m(J['ell']),m((.830,.879,.055)),.128,.066),.06)
            H=ell(P,m((.880,.835,.066)),(.062,.066,.062))
            e=np.array([.72,-.66,.2]);e/=np.linalg.norm(e);T=None
            for off,ln,rr in((.048,.098,.034),(-.004,.112,.036),(-.054,.092,.033)):
                b0=np.array([.887,.827,.066+off]);t=cap(P,m(tuple(b0)),m(tuple(b0+e*ln)),rr,rr*.98);T=t if T is None else sm(T,t,.006)
            t=cap(P,m((.877,.852,.11)),m((.900,.852,.182)),.035,.033);T=sm(T,t,.006)
            H=sm(H,T,.018);U=sm(U,H,.03);A=U if A is None else np.minimum(A,U);d=sm(d,U,.045)
    return d
if __name__=='__main__':
    h=.0095;lo=np.array([-1.12,-.03,-.56]);hi=np.array([1.12,2.03,.56]);n=((hi-lo)/h).astype(int);D=np.empty(n,np.float32);ax=[lo[i]+np.arange(n[i])*h for i in range(3)]
    for i in range(0,n[0],8):
        g=np.stack(np.meshgrid(ax[0][i:i+8],ax[1],ax[2],indexing='ij'),-1).astype(np.float32);D[i:i+8]=np.maximum(sdf(g),-g[...,1])
    V,F,_,_=marching_cubes(D,0,spacing=(h,)*3);V+=lo;np.savez('/tmp/frog_hi.npz',V=V.astype(np.float32),F=F.astype(np.int32));print(len(V),len(F))
