"""第二、三章的背景、首领小像（用切好的件拼回去，边干净）、小怪。python3 tools/make_ch2.py"""
import cv2,numpy as np,os,json,re
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cut.py'),encoding='utf8').read();exec(src[:src.index('J={}')].replace('__file__',repr(os.path.abspath(__file__))))
Q=lambda n,a,q=86:cv2.imwrite('assets/hd/'+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])
for n in 'lava gears arena low3 castle gate dream sky final'.split():
    a=cv2.imread(I+'bg/'+n+'.jpg');Q('bg_'+n,a,78)
s=open('src/pupdata.js',encoding='utf8').read();J=json.loads(s[s.index('{'):s.rindex('}')+1])
O=dict(default=['armF','body','jaw','armN'],gdragon=['wing','armF','body','jaw','armN'],hat=['wing','armF','body','jaw','armN'],bishop=['wing','armF','body','jaw','armN'],fallen=['wing','armF','body','jaw','armN'])
T=[]
def comp(k):
    D=J[k];im=cv2.imread(f'assets/pup/{k}.webp',-1);C=np.zeros((D['h'],D['w'],4),np.float32)
    for n in O.get(k,O['default']):
        if n not in D['p']:continue
        x,y,w,h,dx,dy=map(int,D['p'][n]);p=im[y:y+h,x:x+w].astype(np.float32);x0,y0=max(0,-dx),max(0,-dy);p=p[y0:,x0:];dx,dy=max(0,dx),max(0,dy);p=p[:C.shape[0]-dy,:C.shape[1]-dx];R_=C[dy:dy+p.shape[0],dx:dx+p.shape[1]];a=p[...,3:]/255.;b=R_[...,3:]/255.;o=a+b*(1-a);R_[...,:3]=(p[...,:3]*a+R_[...,:3]*b*(1-a))/np.maximum(o,1e-4);R_[...,3:]=o*255
    C=np.clip(C,0,255).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats((C[...,3]>30).astype(np.uint8));big=[i for i in range(1,n) if st[i,4]>260];C[...,3]*=np.isin(l,big).astype(np.uint8);ys,xs=np.where(C[...,3]>30);C=C[ys.min():ys.max()+1,xs.min():xs.max()+1];s=430/C.shape[0];return cv2.resize(C,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
P=[(k,comp(k)) for k in 'lava general time plague snake fist dragon hat count bishop witch four fallen king curser pirate gdragon archer shield twinw twinb'.split()];D_=dict(P)
def duo(a,b,ov=.62):
    b=b[:,::-1] if 0 else b;h=430;w=int(a.shape[1]*ov)+b.shape[1];C=np.zeros((h,w,4),np.uint8)
    for im,x in((b[:,::-1],0),(a,w-a.shape[1])):
        R_=C[:im.shape[0],x:x+im.shape[1]];al=im[...,3:]/255.;R_[...,:3]=(im[...,:3]*al+R_[...,:3]*(1-al)).astype(np.uint8);R_[...,3]=np.maximum(R_[...,3],im[...,3])
    return C
D_['duo']=duo(D_['archer'],D_['shield']);D_['twins']=duo(D_['twinw'],D_['twinb'])
for k,a in D_.items():
    if k in('archer','shield','twinw','twinb'):continue
    Q('pt_'+k,a,84);T.append(a)
W=(190,13)
def cutout(n,h,rim):
    a=cv2.imread(I+'img/'+n+'.webp',-1);a=derim(a,*rim);ys,xs=np.where(a[...,3]>30);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];s=h/a.shape[0];return cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
for n,h in dict(sna=200,snb=200,snf=200,v_mhood=230,xsk=180,n4=200).items():a=cutout(n,h,W);Q('m_'+n,a);T.append(a)
for n,h in dict(e_v_shroom=240,e_v_lavafighter_f=250).items():a=cutout(n,h,(0,40,1));Q('m_'+n,a);T.append(a)
def on(a,h=250):
    k=a[...,3:]/255.;v=(a[...,:3]*k+np.array([90,120,60])*(1-k)).astype(np.uint8);s=min(h/a.shape[0],240/a.shape[1]);v=cv2.resize(v,None,fx=s,fy=s);return cv2.copyMakeBorder(v,0,h-v.shape[0],0,240-v.shape[1],cv2.BORDER_CONSTANT)
T=[on(x) for x in T]
while len(T)%8:T.append(T[0]*0)
cv2.imwrite('/tmp/yz/ch2.jpg',np.vstack([np.hstack(T[i:i+8]) for i in range(0,len(T),8)]));os.system('du -sh assets/hd assets/pup')
# 被围的奶泡港：现成的乌云 + 算出来的夜海 + 远处烧着的港口和黑船
def port():
    W,H,hz=1600,899,470;s=cv2.imread(I+'bg/low4.jpg')[0:330,0:560];s=cv2.imread(I+'bg/final.jpg')[0:300,0:620];s=cv2.GaussianBlur(s,(0,0),1);s=cv2.resize(s,(W,hz),interpolation=cv2.INTER_CUBIC).astype(np.float32);a=np.zeros((H,W,3),np.float32);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    a[:hz]=s*1.25+np.array([26,14,8]);d=np.exp(-((xx-1050)/420)**2-((yy-hz)/150)**2)[...,None];a[:hz]+=(d*np.array([30,95,190]))[:hz]
    rs=np.random.RandomState(4);n=np.zeros((H-hz,W),np.float32);z=(np.arange(H-hz)+6)/float(H-hz)
    big=cv2.GaussianBlur(rs.rand(1400,2400).astype(np.float32),(0,0),2.2);big=(big-big.mean())/big.std()
    v=np.arange(H-hz,dtype=np.float32);mv=np.repeat((900/(v+14)*26)[:,None],W,1)%1390;mu=((xx[:H-hz]-800)*(60/(v[:,None]+40))+1200)%2390;n=cv2.remap(big,mu.astype(np.float32),mv.astype(np.float32),cv2.INTER_LINEAR);n=cv2.GaussianBlur(n,(0,0),1.3,sigmaY=.7)
    sea=np.array([58,38,20])*(1-z[:,None,None]*.45)+n[...,None]*np.array([17,13,9])*(.4+z[:,None,None]);g=np.exp(-((xx[:H-hz]-1050)/(150+v[:,None]*.5))**2)*np.exp(-v[:,None]/330);sea+=(np.clip(n+.35,0,2)*g)[...,None]*np.array([22,88,190]);a[hz:]=sea
    a=np.clip(a,0,255).astype(np.uint8);o=a.copy()
    P=lambda pts,c:cv2.fillPoly(o,[np.array(pts,np.int32)],c,cv2.LINE_AA)
    x=820;pts=[(x-60,hz+6)]
    for i in range(16):w=18+rs.randint(22);h=16+rs.randint(34);pts+=[(x,hz-h),(x+w//2,hz-h-14),(x+w,hz-h)];x+=w
    pts+=[(x+80,hz+6)];P(pts,(16,14,20));P([(1010,hz),(1016,hz-128),(1034,hz-128),(1040,hz)],(16,14,20));cv2.circle(o,(1025,hz-140),11,(120,214,255),-1,cv2.LINE_AA)
    for bx,k in((250,1.5),(470,1.0),(690,.72),(1330,1.05),(1500,1.7)):
        y=hz+int(26*k);P([(bx-90*k,y-22*k),(bx+90*k,y-26*k),(bx+66*k,y+8*k),(bx-64*k,y+8*k)],(12,10,14))
        for m,q in((-36,.8),(22,1)):P([(bx+m*k-3,y-20*k),(bx+m*k-3,y-170*k*q),(bx+m*k+3,y-170*k*q),(bx+m*k+3,y-20*k)],(12,10,14));t=np.linspace(0,1,9);L=[(bx+m*k-34*k-9*k*np.sin(3.14*u),y-(150*q-(150*q-44)*u)*k) for u in t];R_=[(bx+m*k+36*k+13*k*np.sin(3.14*u),y-(150*q-(150*q-40)*u)*k) for u in t];P(L+R_[::-1],(20,14,26));cv2.polylines(o,[np.array(R_ if bx<1050 else L,np.int32)],False,(46,84,150),max(1,int(2*k)),cv2.LINE_AA)
        cv2.circle(o,(int(bx+70*k),int(y-34*k)),max(2,int(4*k)),(90,180,255),-1,cv2.LINE_AA)
    sm=np.zeros((H,W),np.float32)
    for i in range(70):u=rs.rand();cv2.circle(sm,(int(930+rs.randn()*60+u*330),int(hz-30-u*330)),int(20+u*70),float(.10),-1)
    sm=cv2.GaussianBlur(sm,(0,0),24)[...,None]*1.0;o=o*(1-np.clip(sm,0,.8))+np.array([22,20,26])*np.clip(sm,0,.8)
    gl=np.zeros((H,W,3),np.float32)
    for fx in(860,930,1000,1090,1160):cv2.circle(gl,(fx,hz-24),20,(40,130,255),-1)
    cv2.circle(gl,(1025,hz-140),14,(120,214,255),-1);o=o+cv2.GaussianBlur(gl,(0,0),22)*1.2
    Q('bg_port',np.clip(o,0,255).astype(np.uint8),80);cv2.imwrite('/tmp/yz/port.jpg',cv2.resize(np.clip(o,0,255).astype(np.uint8),(1100,618)))
port()
