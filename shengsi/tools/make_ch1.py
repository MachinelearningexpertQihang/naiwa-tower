"""第一章的背景、首领小像、小怪、雪球、荷叶：全部从现有原图裁。python3 tools/make_ch1.py"""
import cv2,numpy as np,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cut.py'),encoding='utf8').read();exec(src[:src.index('J={}')].replace('__file__',repr(os.path.abspath(__file__))))
Q=lambda n,a,q=88:cv2.imwrite('assets/hd/'+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])
for n,(x0,y0,x1,y1) in dict(swamp=(0,0,1600,899),teaarena=(330,90,1270,618),ice=(0,0,1600,899),low4=(180,10,1400,695),low0=None or(0,0,0,0),low2=(0,0,0,0),forest=(0,0,0,0)).items():
    f=I+'bg/'+n+'.jpg';a=cv2.imread(f)
    if x1:a=a[y0:y1,x0:x1]
    a=cv2.resize(a,(1600,int(a.shape[0]*1600/a.shape[1])),interpolation=cv2.INTER_CUBIC)
    if n=='teaarena':a=np.clip(a.astype(int)+(a.astype(int)-cv2.GaussianBlur(a,(0,0),2)),0,255).astype(np.uint8)
    Q('bg_'+n,a,80)
def cutout(n,h,rim,poly=None):
    a=cv2.imread(I+'img/'+n+'.webp',-1);a=derim(a,*rim)
    if poly:a[...,3]=(a[...,3].astype(int)*pm(a.shape[:2],poly,1)//255).astype(np.uint8)
    ys,xs=np.where(a[...,3]>30);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];s=h/a.shape[0];return cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
W=(190,13)
for n in 'v_brock v_pot v_champ v_snowk2 xch v_bthunder v_seakeeper'.split():
    Q('pt_'+n,cutout(n,430,(225,13) if n=='v_snowk2' else (150,59) if n in('v_brock','v_seakeeper') else W,[(0,0),(477,0),(477,300),(395,330),(400,380),(402,425),(378,432),(392,452),(446,474),(440,482),(350,484),(312,474),(308,440),(314,396),(302,397),(297,408),(270,429),(256,420),(244,404),(228,397),(182,400),(184,432),(168,462),(174,488),(76,488),(72,478),(116,454),(104,385),(110,340),(100,290),(0,290)] if n=='v_brock' else None),86)
Q('pt_e_v_sage',cutout('e_v_sage',430,(0,40,1)),86)
for n,h in dict(kn_dark=300,xcs=190,imp=260,xcf=190,xsw=280,xsp=430,an=330).items():Q('m_'+n,cutout(n,h,W),86)
b=cv2.imread(I+'img/v_snowk2.webp',-1);c=b[70:172,332:434].copy();m=np.zeros(c.shape[:2],np.uint8);cv2.circle(m,(52,51),45,255,-1,cv2.LINE_AA);c[...,3]=m;Q('snowball',cv2.resize(c,(200,200),interpolation=cv2.INTER_CUBIC),88)
b=cv2.imread(I+'img/e_v_sage.webp',-1);c=b[60:360,215:375].copy();m=pm(c.shape[:2],[(20,3),(80,15),(120,60),(150,120),(150,200),(130,260),(95,300),(75,300),(80,250),(60,150),(20,60)],2);c[...,3]=np.minimum(c[...,3],m)
L=np.hstack([c[:,::-1],c]);L=cv2.resize(L,(420,150),interpolation=cv2.INTER_AREA);
yy,xx=np.mgrid[0:150,0:420];tex=cv2.resize(b[110:260,250:360,:3],(420,150),interpolation=cv2.INTER_CUBIC).astype(float);e=((xx-210)/206.)**2+((yy-62)/58.)**2;ang=np.arctan2(yy-62,(xx-210)*.28);ray=.88+.16*np.cos(ang*18);t=tex*ray[...,None]*(1.15-.35*np.clip(e,0,1))[...,None];rim_=(e>.86)&(e<1);t[rim_]=t[rim_]*.6+np.array([90,190,120])*.4
al=np.clip((1-e)*30,0,1)*255;side=((xx-210)/206.)**2+((yy-76)/60.)**2;und=(side<1)&(e>=1)&(yy>62);t[und]=tex[und]*.35;al[und]=255;Q('lily',np.dstack([np.clip(t,0,255),al]).astype(np.uint8),90)
os.system('du -sh assets/hd')
S=[cv2.imread(f'assets/hd/{n}.webp',-1) for n in ['pt_v_brock','pt_e_v_sage','pt_v_pot','pt_v_champ','pt_v_snowk2','pt_xch','pt_v_bthunder','m_kn_dark','m_xcs','m_imp','m_xcf','m_xsw','snowball','lily']]
def on(a,h=260):
    k=a[...,3:]/255.;v=(a[...,:3]*k+np.array([90,120,60])*(1-k)).astype(np.uint8);s=h/max(a.shape[0],1);v=cv2.resize(v,(int(a.shape[1]*s),h)) if a.shape[1]*s<300 else cv2.resize(v,(300,int(300*a.shape[0]/a.shape[1])));return cv2.copyMakeBorder(v,0,h-v.shape[0],0,4,cv2.BORDER_CONSTANT)
r=[np.hstack([on(x) for x in S[:7]]),np.hstack([on(x) for x in S[7:]])];w=max(x.shape[1] for x in r);cv2.imwrite('/tmp/yz/ch1.jpg',np.vstack([cv2.copyMakeBorder(x,0,0,0,w-x.shape[1],cv2.BORDER_CONSTANT) for x in r]))
