"""骑手的衣服帽子：全部从奶蛙身体表面往外长一层（tennis/tools/frog.py 的 sdf），所以一定贴身。
python3 tools/rider.py → /tmp/rider_hi.npz；PYTHONPATH=/tmp/bl python3 tools/rider_blender.py → rider.js
每件 = 几块，每块一个材质号：0 主色 1 副色 2 金属 3 白 4 皮/黑 5 镜片 6 毛 7 第三色"""
import sys,os,numpy as np
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path+= [HERE+'/tools',HERE+'/../tennis/tools']
import frog as F
from skimage.measure import marching_cubes
from scipy.ndimage import zoom
sm=F.sm;smax=lambda a,b,k:-sm(-a,-b,k)
MODE='T'   # T 身子（不带胳膊） A 只有胳膊：分开捏，弯胳膊才不会扯破
def arm_(P):
    q=np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1);U=cap(q,(.245,1.345,-.012),F.J['ell'],.150,.128);return sm(U,cap(q,F.J['ell'],(.840,.872,.056),.128,.066),.06)
def sdf(P):return arm_(P) if MODE=='A' else F.sdf(P,0) if MODE=='T' else F.sdf(P)
ell=F.ell;cap=F.cap
def tube(P,pts,r):
    d=9.
    for i,(a,b) in enumerate(zip(pts,pts[1:])):d=np.minimum(d,cap(P,a,b,r if np.isscalar(r) else r[i],r if np.isscalar(r) else r[i+1]))
    return d
def bez(ps,n=9):
    ps=np.array(ps,float);o=[]
    for t in np.linspace(0,1,n):
        q=ps.copy()
        while len(q)>1:q=q[:-1]*(1-t)+q[1:]*t
        o.append(tuple(q[0]))
    return o
# ---- 帽子坐的那个斜面：前面刚好在眼睛上头，往后低下去扣住后脑勺
C=np.array([0,1.86,.062]);NP=np.array([0,1,-.50]);NP=NP/np.linalg.norm(NP);UP=NP;FW=np.array([0,.50,1.])/np.linalg.norm([0,.5,1]);O=np.array([0,1.962,.225])
def fr(P):q=P-O;h=q@UP;w=q@FW+.176;return P[...,0],h,w   # 左右、离斜面多高、前后（0 在头中间）
def dome(P,r=(.224,.232,.238),dy=.0):return ell(P,(0,1.832+dy,.052),r)
band=lambda P,lo,hi,lift,r=(.224,.232,.238),dy=0:(lambda x,h,w:smax(np.abs(dome(P,r,dy)-lift)-.009,np.maximum(lo-h,h-hi),.006))(*fr(P))
def h_helmet():
    d=lambda P:smax(dome(P,(.232,.246,.246)),-fr(P)[1],.012)
    def peak(P):x,h,w=fr(P);e=np.sqrt((x/.205)**2+((w-.120)/.215)**2)-1;return smax(np.abs(h-.012+.10*np.clip(w-.18,0,1)+.9*x*x)-.0085,np.maximum(e*.2,.10-w),.008)
    trim=lambda P:band(P,-.004,.024,.007,(.232,.246,.246))
    btn=lambda P:ell(P,(0,2.082,.048),(.032,.020,.032))
    strap=lambda P:band(P,.052,.082,.006,(.232,.246,.246))
    def gog(P,lens):
        x,h,w=fr(P);b=dome(P,(.232,.246,.246));q=np.sqrt((np.maximum(np.abs(np.abs(x)-.062)-.030,0)/1.)**2+(np.maximum(np.abs(h-.074)-.014,0))**2)-(.030 if not lens else .021);return smax(np.abs(b-(.016 if not lens else .024))-(.014 if not lens else .010),np.maximum(q,.05-w),.006)
    seam=lambda P:smax(np.abs(dome(P,(.232,.246,.246))-.003)-.004,np.maximum(np.minimum(np.abs(P[...,0]),np.minimum(np.abs(P[...,0]*.5+(P[...,2]-.05)*.866),np.abs(P[...,0]*.5-(P[...,2]-.05)*.866)))-.006,-fr(P)[1]),.003)
    chin=lambda P:smax(np.abs(sdf(P)-.006)-.006,np.maximum(np.abs((P[...,2]-.02)+(P[...,1]-1.66)*.55)-.011,np.maximum(fr(P)[1]-.01,1.60-P[...,1])),.004)
    return[(0,d),(1,peak),(1,trim),(1,btn),(4,strap),(4,lambda P:gog(P,0)),(5,lambda P:gog(P,1)),(1,seam)]
def brim(P,rx,rz,th,curl,off=0,droop=0):
    x,h,w=fr(P);w=w-off;r=np.sqrt((x/rx)**2+(w/rz)**2);z=curl*np.clip(np.abs(x)-.16,0,1)**1.6-droop*np.clip(np.abs(w)-.18,0,1)**1.4;return smax(np.abs(h-.010-z)-th,(r-1)*min(rx,rz),.008)
def h_cowboy():
    def cr(P):
        x,h,w=fr(P);e=smax(np.sqrt((x/(.214-.10*np.clip(h,0,1)))**2+((w)/(.232-.12*np.clip(h,0,1)))**2)*.2-.2,h-.262+.35*w*w*2.0,.05);e=smax(e,-h,.01);g=ell(P,tuple(O+UP*.300-FW*.150),(.040,.075,.21));e=-sm(-e,g,.05)
        for s in(1,-1):e=-sm(-e,ell(P,tuple(O+UP*.225-FW*.02+np.array([.150*s,0,0])),(.055,.085,.085)),.05)
        return e
    bd=lambda P:(lambda x,h,w:smax(np.abs(np.sqrt((x/(.214-.10*np.clip(h,0,1)))**2+(w/(.232-.12*np.clip(h,0,1)))**2)*.2-.2-.004)-.008,np.maximum(.016-h,h-.056),.006))(*fr(P))
    bk=lambda P:smax(np.sqrt(((P-O-UP*.036-FW*.066)[...,0])**2+((P-O-UP*.036-FW*.066)@UP)**2)-.030,np.abs((P-O-UP*.036-FW*.066)@FW)-.010,.004)
    return[(0,lambda P:sm(cr(P),brim(P,.43,.40,.0095,1.35),.03)),(1,bd),(2,bk)]
def h_top():
    def cy(P):x,h,w=fr(P);r=np.sqrt(x*x+w*w*.92);return smax(smax(r-(.205+.10*(h-.15)**2*4),h-.36,.015),-h,.01)
    bd=lambda P:(lambda x,h,w:smax(np.abs(np.sqrt(x*x+w*w*.92)-(.205+.10*(h-.15)**2*4)-.004)-.007,np.maximum(.014-h,h-.080),.005))(*fr(P))
    return[(0,lambda P:sm(cy(P),brim(P,.315,.330,.010,1.2),.025)),(1,bd)]
def h_straw():
    d=lambda P:sm(smax(dome(P,(.226,.262,.240)),-fr(P)[1],.012),brim(P,.46,.46,.0085,.12,0,.25),.03)
    return[(7,d),(0,lambda P:band(P,.012,.062,.006,(.226,.262,.240)))]
def h_santa():
    pts=bez([(0,1.90,.05),(0,2.20,.03),(.10,2.40,-.10),(.32,2.30,-.16),(.40,2.02,-.12)],14)
    def d(P):
        x,h,w=fr(P);e=smax(dome(P,(.222,.236,.236)),-h,.01);e=sm(e,tube(P,pts,list(np.linspace(.205,.045,14))),.05);return e+.0045*np.sin(P[...,1]*48+P[...,0]*30)*np.clip((P[...,1]-2.02)*6,0,1)
    fur=lambda P:(lambda x,h,w:(np.sqrt(np.maximum(np.abs(h-.028)-.018,0)**2+(dome(P,(.222,.236,.236)))**2)-.030)+.006*np.sin(x*95)*np.sin(w*95+h*80))(*fr(P))
    pom=lambda P:ell(P,(.40,1.985,-.115),(.070,.070,.070))+.007*np.sin(P[...,0]*90)*np.sin(P[...,1]*90)*np.sin(P[...,2]*90)
    return[(0,d),(6,fur),(6,pom)]
def h_knight():
    R=(.236,.256,.250);d=lambda P:smax(dome(P,R),-fr(P)[1]-.0,.01)
    ng=lambda P:smax(np.abs(sdf(P)-.024)-.009,np.maximum(np.maximum(fr(P)[1]-.02,1.62-P[...,1]),P[...,2]-.035+.25*(1.9-P[...,1])),.008)
    rim=lambda P:band(P,-.004,.030,.010,R);rid=lambda P:smax(np.abs(dome(P,R)-.012)-.014,np.maximum(np.abs(P[...,0])-.014,-fr(P)[1]),.008)
    def plume(P):
        d=9.
        for i in range(7):
            a=(i-3)*.035;d=np.minimum(d,tube(P,bez([(a*.2,2.07,.03),(a*.6,2.30,.02),(a*1.6,2.36,-.20),(a*2.4,2.12,-.36-.03*(i%2)),(a*2.0,1.90,-.40-.05*(i%3))],9),[.020,.034,.042,.046,.046,.040,.032,.020,.004]))
        return d+.004*np.sin(P[...,0]*120+P[...,1]*30)
    vis=lambda P:smax(np.abs(dome(P,R)-.020)-.009,np.maximum(np.maximum(.040-fr(P)[1],fr(P)[1]-.115),.02-fr(P)[2]),.008)
    return[(2,d),(2,ng),(1,rim),(1,rid),(2,vis),(0,plume)]
def h_crown():
    def d(P):
        x,h,w=fr(P);a=np.arctan2(x,w);r=np.sqrt(x*x+w*w);tp=.085+.060*np.abs(np.cos(a*4))**1.5;return smax(np.abs(r-.205-.22*h)-.0085,np.maximum(-.002-h,h-tp),.006)
    rim=lambda P:(lambda x,h,w:np.sqrt((np.sqrt(x*x+w*w)-.207)**2+(h-.012)**2)-.015)(*fr(P))
    def gem(P):
        d=9.
        for i in range(8):a=i/8*6.283;d=np.minimum(d,ell(P,tuple(O-FW*.176+UP*.050+np.array([np.sin(a)*.224,0,0])+FW*np.cos(a)*.224),(.020,.020,.020)))
        return d
    def tip(P):
        d=9.
        for i in range(8):a=i/8*6.283;d=np.minimum(d,ell(P,tuple(O-FW*.176+UP*.156+np.array([np.sin(a)*.240,0,0])+FW*np.cos(a)*.240),(.017,.017,.017)))
        return d
    return[(2,d),(2,rim),(0,gem),(2,tip)]
# ---- 上衣：领口开在肩膀上，头和脖子整个露出来（12-26 用户嫌骑手怪：领子卡到下巴，头成了一颗球）
NK=lambda P:1.490-.16*P[...,2]+.30*np.maximum(np.abs(P[...,0])-.16,0)   # 领口线，horse.js 的 fmat 里抄了一份
ND=lambda P:P[...,1]-NK(P)
def reg(P,hem=.90,nk=0,wr=.800):
    x=np.abs(P[...,0]);y=P[...,1];return np.maximum(np.maximum(.15-x,x-wr),ND(P)) if MODE=='A' else np.maximum(hem-y,ND(P)-nk)
def shl(P,lift,th,rg,k=.010):return smax(np.abs(sdf(P)-lift)-th,rg,k)
def fold(P,a=.006):
    x=np.abs(P[...,0]);y=P[...,1];z=P[...,2];arm=np.exp(-((x-.55)/.10)**2);wa=np.exp(-((y-.95)/.09)**2)*(x<.5);sh=np.exp(-((x-.36)/.07)**2)
    return a*(arm*np.sin(x*88+z*26)+.9*wa*np.sin(x*40+z*36+y*22)+.8*sh*np.sin(y*46+x*52+z*12))
collar=lambda P,lo,hi,lift,gap=0:smax(np.abs(F.sdf(P)-lift)-.009,np.maximum(np.maximum(lo-ND(P),ND(P)-hi),np.where(P[...,2]>0,gap-np.abs(P[...,0]),-1)),.007)
cuff=lambda P,a,b,lift:shl(P,lift,.009,np.maximum(a-np.abs(P[...,0]),np.abs(P[...,0])-b),.007)
btn=lambda P,ys,r=.016,x=0:np.min([np.where(P[...,2]>0,np.sqrt((P[...,0]-x)**2+(P[...,1]-y)**2+(np.maximum(np.abs(sdf(P)-.034)-.004,0))**2)-r,9) for y in ys],0)
def t_silk():
    return[(0,lambda P:shl(P,.018+fold(P,.007),.010,reg(P,1.005,0,.775))),(1,lambda P:collar(P,-.040,.022,.028,.0)),(1,lambda P:cuff(P,.762,.803,.022)),
     (3,lambda P:smax(np.abs(sdf(P)-.034)-.006,np.maximum(np.maximum(np.abs(P[...,0])-.046,1.01-P[...,1]),np.maximum(ND(P)+.03,-P[...,2])),.006)),(1,lambda P:shl(P,.026,.009,np.maximum(np.abs(P[...,1]-1.020)-.026,np.abs(P[...,0])-.52)))]
def t_west():
    x=lambda P:np.abs(P[...,0])
    vest=lambda P:shl(P,.036+.4*fold(P),.010,np.maximum(np.maximum(.965-P[...,1],ND(P)-.005),np.maximum(x(P)-.40+.45*np.clip(P[...,1]-1.30,0,1),np.where(P[...,2]>.0,.075+.32*np.clip(P[...,1]-1.02,0,1)*.8-x(P),-1))))
    fringe=lambda P:shl(P,.044,.008,np.maximum(np.maximum(np.abs(P[...,1]-1.165)-.055,x(P)-.415),np.where(P[...,2]>0,.12-x(P),-1))+np.where(P[...,1]<1.19,.010*(np.sin(P[...,0]*150)*np.sin(P[...,2]*150)>.1),0))
    def scarf(P):y=P[...,1];return smax(np.abs(F.sdf(P)-.034-.006*np.sin(y*80+P[...,0]*30))-.014,np.maximum(np.maximum(-.020-ND(P),ND(P)-.075),-9),.01)
    tri=lambda P:smax(np.abs(sdf(P)-.050)-.008,np.maximum(np.where(P[...,2]>0,-1,9),np.maximum(x(P)-.72*(P[...,1]-1.185),ND(P)-.02)),.008)
    knot=lambda P:ell(P,(0,1.462,.335),(.044,.034,.032))
    return[(3,lambda P:shl(P,.014+fold(P),.009,reg(P,.885,0,.79))),(4,vest),(7,fringe),(0,scarf),(0,tri),(0,knot),(3,lambda P:cuff(P,.755,.803,.020)),(2,lambda P:btn(P,(1.02,1.12,1.22),.013,.0)),(4,lambda P:shl(P,.030,.010,np.maximum(np.abs(P[...,1]-.895)-.026,x(P)-.52))),(2,lambda P:smax(np.sqrt(np.maximum(np.abs(P[...,0])-.040,0)**2+np.maximum(np.abs(P[...,1]-.895)-.020,0)**2)-.016,np.maximum(np.abs(sdf(P)-.044)-.010,-P[...,2]),.004))]
def t_armor():
    x=lambda P:np.abs(P[...,0])
    ch=lambda P:shl(P,.034+.030*np.exp(-(P[...,0]/.05)**2)*(P[...,2]>0)*np.clip((P[...,1]-.95)*3,0,1),.011,np.maximum(np.maximum(.985-P[...,1],ND(P)-.004),x(P)-.375))
    fl=lambda P:np.min([shl(P,.040+.010*i,.009,np.maximum(np.abs(P[...,1]-(.972-.048*i))-.030,x(P)-.52)) for i in range(3)],0)
    def pa(P):
        q=np.stack([x(P),P[...,1],P[...,2]],-1);d=9.
        for i in range(3):d=np.minimum(d,smax(np.abs(ell(q,(.325+.045*i,1.345-.028*i,-.006),(.175-.012*i,.175-.012*i,.195-.014*i)))-.008,np.maximum(-(q[...,1]-1.27+.045*i-.30*(.36-q[...,0])),.0-q[...,0]+.17),.006))
        return d
    arm=lambda P:shl(P,.018+.008*np.abs(np.sin((x(P)-.42)*26)),.009,np.maximum(.44-x(P),x(P)-.79))
    return[(4,lambda P:shl(P,.010,.008,reg(P,.88,0,.79))),(2,ch),(2,fl),(2,pa),(2,arm),(1,lambda P:collar(P,-.030,.050,.036)),(1,lambda P:cuff(P,.750,.800,.030)),(0,lambda P:smax(ell(P,(0,1.215,.460),(.085,.095,.07)),np.abs(sdf(P)-.060)-.014,.006)),(1,lambda P:shl(P,.052,.007,np.maximum(np.maximum(np.abs(np.abs(P[...,0])-.20-.10*(1.3-P[...,1]))-.010,.99-P[...,1]),np.maximum(ND(P)+.05,-P[...,2]))))]
def t_tux():
    x=lambda P:np.abs(P[...,0]);v=lambda P:.50*np.clip(P[...,1]-1.00,0,1)
    coat=lambda P:shl(P,.026+.5*fold(P),.010,(np.maximum(np.maximum(.15-x(P),x(P)-.775),ND(P)) if MODE=='A' else np.maximum(np.maximum(np.where(P[...,2]>0,.885,.80)-P[...,1],ND(P)),np.where(P[...,2]>0,v(P)-x(P),-1))))
    lap=lambda P:shl(P,.046,.008,np.maximum(np.maximum(1.015-P[...,1],ND(P)-.004),np.maximum(np.where(P[...,2]>0,-1,9),np.maximum(v(P)-.004-x(P),x(P)-v(P)-.105*np.sin(np.clip((P[...,1]-1.00)/.42,0,1)*3.14)**.6))))
    bow=lambda P:np.minimum(np.minimum(ell(P,(.066,1.455,.318),(.064,.042,.026)),ell(P,(-.066,1.455,.318),(.064,.042,.026))),ell(P,(0,1.455,.328),(.022,.026,.028)))
    return[(3,lambda P:shl(P,.012,.008,reg(P,.885,0,.80))),(0,coat),(1,lap),(4,bow),(3,lambda P:collar(P,-.035,.030,.026,.03)),(3,lambda P:cuff(P,.770,.806,.018)),(2,lambda P:np.minimum(btn(P,(.955,1.02),.014,.055),btn(P,(.955,1.02),.014,-.055))),(4,lambda P:btn(P,(1.10,1.19,1.28),.010))]
def t_puff():
    def q(P):x=np.abs(P[...,0]);t=(x-.42)*1.25 if MODE=='A' else 1.5-P[...,1];return .014+.030*np.abs(np.sin(t*24))**.55
    return[(0,lambda P:shl(P,q(P),.012,reg(P,.985,0,.765))),(1,lambda P:smax(np.abs(F.sdf(P)-.040)-.018,np.maximum(np.maximum(-.035-ND(P),ND(P)-.050),np.where(P[...,2]>0,.014-np.abs(P[...,0]),-1)),.012)),(4,lambda P:cuff(P,.758,.804,.022)),(2,lambda P:shl(P,.046,.008,np.maximum(np.abs(P[...,0])-.009,np.maximum(np.maximum(1.0-P[...,1],ND(P)-.0),-P[...,2])),.004)),(4,lambda P:shl(P,.026,.010,np.maximum(np.abs(P[...,1]-1.000)-.024,np.abs(P[...,0])-.52))),(1,lambda P:shl(P,.050,.007,np.maximum(np.sqrt((P[...,0]-.17)**2+(P[...,1]-1.32)**2)-.052,-P[...,2]),.004))]
# ---- 裤子 + 靴子
def lg(P,a,b):return np.maximum(np.maximum(a-P[...,1],P[...,1]-b),np.abs(P[...,0])-.52)
wr=lambda P:.0025*np.sin(P[...,1]*90+P[...,2]*40)*np.exp(-((P[...,1]-.50)/.08)**2)
p_all=lambda:[(0,lambda P:shl(P,.012+wr(P)-.017*np.clip((P[...,1]-.86)/.06,0,1),.009,lg(P,.335,1.02))),(1,lambda P:shl(P,.018,.010,lg(P,-1,.375))),(2,lambda P:shl(P,.027,.009,lg(P,.352,.392))),(3,lambda P:shl(P,.030,.012,lg(P,-.02,.022)))]
ITEMS={'h_helmet':h_helmet(),'h_cowboy':h_cowboy(),'h_top':h_top(),'h_straw':h_straw(),'h_santa':h_santa(),'h_knight':h_knight(),'h_crown':h_crown(),'t_silk':t_silk(),'t_west':t_west(),'t_armor':t_armor(),'t_tux':t_tux(),'t_puff':t_puff(),'p_all':p_all()}
# 哪几块要带袖子：TA 身子袖子各一份，A 只有袖子
ARM={'t_silk':{0:'TA',2:'A'},'t_west':{0:'TA',6:'A'},'t_armor':{0:'TA',3:'A',4:'A',6:'A'},'t_tux':{0:'TA',1:'TA',5:'A'},'t_puff':{0:'TA',2:'A'}}
BX={'h':((-.52,1.52,-.62),(.56,2.50,.56)),'t':((-.90,.74,-.62),(.90,1.66,.62)),'p':((-.56,-.08,-.60),(.56,1.08,.60))}
def grid(f,lo,hi,h,m=4):
    n=[int(np.ceil((b-a)/h/m))*m+1 for a,b in zip(lo,hi)];C=[np.arange(0,k,m) for k in n];G=np.stack(np.meshgrid(*C,indexing='ij'),-1);Dc=np.asarray(f(G*h+np.array(lo)),np.float32);D=zoom(Dc,[k/len(c) for k,c in zip(n,C)],order=1,mode='nearest').astype(np.float32);near=np.argwhere(np.abs(D)<h*m*1.7)
    for i in range(0,len(near),200000):q=near[i:i+200000];D[q[:,0],q[:,1],q[:,2]]=f(q*h+np.array(lo))
    if D.min()>=0:return None
    v,fc,_,_=marching_cubes(D,0,spacing=(h,)*3);return v+np.array(lo),fc
if __name__=='__main__':
    only=sys.argv[1:];o=dict(np.load('/tmp/rider_hi.npz')) if only and os.path.exists('/tmp/rider_hi.npz') else {}
    for n,ps in ITEMS.items():
        if only and n not in only:continue
        for k in [k for k in o if k.startswith(n+'|')]:del o[k]
        c=0
        jobs=[(i,mid,f,m) for i,(mid,f) in enumerate(ps) for m in ARM.get(n,{}).get(i,'T' if n[0]!='h' else 'S')]
        for i,mid,f,MODE in jobs:
            i=i*2+(MODE=='A');globals()['MODE']=MODE
            r=grid(f,*BX[n[0]],.0072 if n[0]=='h' else .0085)
            if r is None:print('空',n,i);continue
            if n[0]!='h':   # 只留外面那层：里外两层一弯胳膊就会穿出来
                V,Fc=r;c0=V[Fc].mean(1);fn=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9;e=.006;gr=np.stack([sdf(c0+np.eye(3)[a]*e)-sdf(c0-np.eye(3)[a]*e) for a in range(3)],1);gr/=np.linalg.norm(gr,axis=1,keepdims=True)+1e-9
                if (fn*gr).sum(1).mean()<0:fn=-fn
                Fc=Fc[((fn*gr).sum(1)>-.7)|((c0[:,1]<.70)&(c0[:,1]>.45))];u,inv=np.unique(Fc,return_inverse=True);r=(V[u],inv.reshape(-1,3))
            o[f'{n}|{i}|{mid}|V']=r[0].astype(np.float32);o[f'{n}|{i}|{mid}|F']=r[1].astype(np.int32);c+=len(r[1])
        print(n,len(ps),'块',c,flush=True)
    np.savez('/tmp/rider_hi.npz',**o)
