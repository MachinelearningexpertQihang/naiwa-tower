"""画天体贴图：python3 tools/bodies.py → img/*.webp（全是程序生成，没用任何人的照片）"""
import numpy as np,cv2,os,sys
from scipy.ndimage import map_coordinates,gaussian_filter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));N=560;R=N*.47
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);X=(xx-N/2+.5)/R;Y=(yy-N/2+.5)/R
class Ns:
    def __init__(s,k):s.g=np.random.default_rng(k).random((32,32,32)).astype(np.float32)
    def n(s,x,y,z):return map_coordinates(s.g,[x%32,y%32,z%32],order=1,mode='grid-wrap')
    def f(s,x,y,z,o=6,l=2.03,g=.5):
        v=0;a=1;t=0
        for i in range(o):v=v+a*s.n(x+i*7.3,y+i*3.1,z+i*5.7);t+=a;a*=g;x,y,z=x*l,y*l,z*l
        return v/t
def ramp(v,st):
    p=[a for a,_ in st];c=np.array([[int(h[i:i+2],16) for i in(1,3,5)] for _,h in st],float);return np.stack([np.interp(v,p,c[:,i]) for i in range(3)],-1)
def save(n,rgb,a,q=88):
    im=np.dstack([np.clip(rgb,0,255)[...,::-1],np.clip(a,0,1)*255]).astype(np.uint8);cv2.imwrite(f'img/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,im.shape,os.path.getsize(f'img/{n}.webp')>>10,'KB',flush=True)
def ball(tilt=.35,rx=None,ry=None):
    rx=X if rx is None else rx;ry=Y if ry is None else ry
    r2=rx**2+ry**2;z=np.sqrt(np.clip(1-r2,0,1));c,s=np.cos(tilt),np.sin(tilt);return rx*c-ry*s,rx*s+ry*c,z,np.clip((1-np.sqrt(r2))*R+.5,0,1)
def light(nx,ny,nz,amb=.13,k=1.1):
    L=np.array([-.55,-.45,.7]);L/=np.linalg.norm(L);return amb+k*np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1)**.85
def bump(h,k):
    gx=cv2.Sobel(h.astype(np.float32),-1,1,0,ksize=3);gy=cv2.Sobel(h.astype(np.float32),-1,0,1,ksize=3);return -gx*k,-gy*k
def craters(seed,n,lo,hi,x,y,z):
    r=np.random.default_rng(seed);h=np.zeros_like(x)
    for _ in range(n):
        v=r.normal(size=3);v[2]=abs(v[2]);v/=np.linalg.norm(v);s=lo*(hi/lo)**(r.random()**2.2);d=np.sqrt((x-v[0])**2+(y-v[1])**2+(z-v[2])**2)/s
        h+=s*np.where(d<1,(d**2-1)*.9+.25*d**6,.25*np.exp(-(d-1)*4))*(d<3)
    return h
def rock(name,seed,st,cr=(120,.03,.25),dis=0,bk=2.2,ns=2.2,el=1.,amb=.12):
    n=Ns(seed);ang=np.arctan2(Y,X)
    if dis:
        rr=1-dis+dis*2*(n.f(np.cos(ang)*1.1+9,np.sin(ang)*1.1+9,np.full_like(X,4.),4)-.5)*1.7;rr=np.minimum(rr,.99);sx,sy=X/rr,Y/rr/el
    else:sx,sy=X,Y
    x,y,z,a=ball(.3,sx,sy);h=n.f(x*ns+8,y*ns+8,z*ns+8,7)*.35+craters(seed+1,*cr,x,y,z);bx,by=bump(h,bk*3);nx,ny,nz=sx+bx,sy+by,z;l=np.sqrt(nx**2+ny**2+nz**2)+1e-6
    v=n.f(x*1.6+3,y*1.6+3,z*1.6+3,6);save(name,ramp(v,st)*light(nx/l,ny/l,nz/l,amb)[...,None],a)
def planet(name,col,a=None,atm=None,h=None,bk=0,sp=None,do=1):
    x,y,z,al=ball();nx,ny,nz=X,Y,z
    if h is not None:bx,by=bump(h,bk);nx,ny=X+bx,Y+by;l=np.sqrt(nx**2+ny**2+nz**2)+1e-6;nx,ny,nz=nx/l,ny/l,nz/l
    c=col*light(nx,ny,nz)[...,None]
    if atm:
        f=(1-z)**2.6*light(X,Y,z,.0,1.2);c=c+np.array(atm)*f[...,None]
    if do:save(name,c,al)
    return c,al
def gas(name,seed,st,fr,tw,atm,spot=None,do=1):
    n=Ns(seed);x,y,z,al=ball(.12);w=n.f(x*2+5,y*5+5,z*2+5,5)-.5;w2=n.f(x*6+w*6,y*16,z*6,5)-.5;v=n.f(np.full_like(x,3.),(y+w*tw+w2*tw*.5)*fr+9,np.full_like(x,2.),4)+w2*.16;v=np.clip((v-.5)*1.9+.5,0,1);c=ramp(v,st)
    if spot:
        d=np.sqrt(((x-spot[0])/spot[2])**2+((y-spot[1])/spot[3])**2);sw=n.f(x*8+d*2,y*8-d*2,z*8,4);k=np.clip(1.35-d,0,1)**.6;c=c*(1-k[...,None])+np.array(spot[4])*(.8+.4*sw)[...,None]*k[...,None]
    return planet(name,c,atm=atm,do=do)
def star(name,seed,st,glow,sc=9,lim=.55,big=0):
    k=.72;rx,ry=X/k,Y/k;x,y,z,al=ball(.3,rx,ry);n=Ns(seed);g=n.f(x*sc+5,y*sc+5,z*sc+5,5);b=n.f(x*1.7+2,y*1.7+2,z*1.7+2,4);v=np.clip(.5+(g-.5)*1.5+(b-.5)*(1.8 if big else .8),0,1);c=ramp(v,st)*((1-lim)+lim*z**.6)[...,None]
    r=np.sqrt(X**2+Y**2);an=np.arctan2(Y,X);fl=n.f(np.cos(an)*3+8,np.sin(an)*3+8,r*2,5);e=np.clip((r-k)/(1-k),0,1);gl=((1-e)**3.2*.75+(1-e)**9*.5)*(.55+.9*fl);gc=np.array(glow,float);al2=np.clip(al+gl*(1-al),0,1);al2*=np.clip((1.02-r)*12,0,1);save(name,c*al[...,None]+gc*(1-al)[...,None],al2)
def pts(n,f,seed,blur=1.0):
    r=np.random.default_rng(seed);x,y,s,c=f(r,n);im=np.zeros((N,N,3),np.float32);i=((y*R)+N/2).astype(int);j=((x*R)+N/2).astype(int);m=(i>1)&(j>1)&(i<N-2)&(j<N-2);np.add.at(im,(i[m],j[m]),(c*s[:,None])[m]);return cv2.GaussianBlur(im,(0,0),blur)
def lum(name,im,gain=1.,q=86):
    """发光的东西：亮度当透明度"""
    r=np.sqrt(X**2+Y**2);im=255*(1-np.exp(-im*gain/255))*np.clip((1.03-r)*7,0,1)[...,None];a=im.max(-1)/255;save(name,im/np.maximum(a,.004)[...,None],a**.9,q)
def galaxy(seed,arms,tilt,rot,n=260000,core=1.,bar=.25,wind=3.4,hue=((255,214,150),(150,185,255),(255,120,160))):
    def f(r,n):
        rad=np.abs(r.exponential(.27,n));rad=rad[:n];k=r.integers(0,arms,n);th=k*2*np.pi/arms+wind*np.log(rad+.09)+r.normal(0,.26,n)/(rad+.55)+0
        d=r.random(n)<.24;th=np.where(d,r.random(n)*6.283,th);x,y=rad*np.cos(th),rad*np.sin(th);b=r.random(n)<.13;x=np.where(b,r.normal(0,bar,n),x);y=np.where(b,r.normal(0,.055,n),y);co=r.random(n)<.12;q=np.abs(r.normal(0,.085,n));t=r.random(n)*6.283;x=np.where(co,q*np.cos(t),x);y=np.where(co,q*np.sin(t),y)
        w=np.clip(1-rad*1.9,0,1)[:,None];w=np.where((b|co)[:,None],1,w);c=np.array(hue[0])*w+np.array(hue[1])*(1-w);p=(r.random(n)<.03)&(rad>.2)&~d;c=np.where(p[:,None],np.array(hue[2]),c);s=np.where(p,3.2,r.random(n)**5*5+.35);y=y*tilt;cr,sr=np.cos(rot),np.sin(rot);return x*cr-y*sr,x*sr+y*cr,s*np.where(rad<.3,.42,1),c
    a=pts(n,f,seed,.75);return a+cv2.GaussianBlur(a,(0,0),9)*.45*core+cv2.GaussianBlur(a,(0,0),30)*.4
T={}
def t(f):T[f.__name__]=f;return f
@t
def ryugu():rock('ryugu',11,[(0,'#3c3834'),(.5,'#6b645c'),(1,'#a49a8c')],(170,.02,.16),.13,3)
@t
def halley():rock('halley',15,[(0,'#2c2a30'),(.5,'#55525c'),(1,'#9aa0ac')],(90,.03,.22),.34,3,el=.62)
@t
def phobos():rock('phobos',19,[(0,'#54463c'),(.5,'#83715f'),(1,'#b7a48c')],(150,.03,.42),.2,2.6,el=.84)
@t
def ceres():rock('ceres',23,[(0,'#4a4a4e'),(.5,'#77777a'),(1,'#b4b4b4')],(230,.015,.2),0,2)
@t
def pluto():
    n=Ns(27);x,y,z,_=ball(.1);v=n.f(x*2+4,y*2+4,z*2+4,7);c=ramp(v,[(.3,'#5a3a2a'),(.45,'#a87c58'),(.6,'#dcc2a0'),(.75,'#f1e4d0')]);hx,hy=(x-.12)/.42,(y-.22)/-.40+.1;e=(hx**2+hy**2-1)**3-hx**2*hy**3+(v-.5)*.9;k=np.clip(-e*5+.4,0,1)[...,None];c=c*(1-k)+np.array([246,232,212])*k;planet('pluto',c,atm=(90,130,190),h=v+craters(5,70,.02,.1,x,y,z)*.7*(1-k[...,0]),bk=2.4)
@t
def moon():
    n=Ns(31);x,y,z,_=ball();v=n.f(x*1.25+7,y*1.25+2,z*1.25+4,6);m=np.clip((v-.5)*9+.4,0,1);h=craters(33,330,.012,.17,x,y,z);c=ramp(m,[(0,'#dcdad4'),(1,'#7d7c7e')])*(.88+.24*n.f(x*7,y*7,z*7,5))[...,None];planet('moon',c,h=h*(1-.65*m)+v*.05,bk=5)
@t
def mercury():rock('mercury',35,[(0,'#6d6259'),(.5,'#9a8d80'),(1,'#d8ccbb')],(360,.012,.15),0,2)
@t
def mars():
    n=Ns(41);x,y,z,_=ball(.42);v=n.f(x*1.7+5,y*1.7+5,z*1.7+5,7);c=ramp(v,[(.28,'#4b261a'),(.44,'#9c4a26'),(.56,'#cf6f38'),(.72,'#f0ac70')]);k=np.clip((-y-.86+(v-.5)*.35)*22,0,1)[...,None];k2=np.clip((y-.93+(v-.5)*.3)*22,0,1)[...,None];k=np.maximum(k,k2);c=c*(1-k)+np.array([250,244,238])*k;planet('mars',c,atm=(190,120,90),h=v+craters(6,130,.012,.08,x,y,z)*.5,bk=2.6)
LAND=[[(-9,37),(-9,43),(-2,43),(-2,48),(3,51),(8,54),(8,57),(12,54),(20,55),(22,59),(30,60),(22,61),(24,65.5),(18,61),(12,56),(5,59),(10,64),(20,70),(30,71),(41,67),(45,68),(60,69),(70,73),(80,73),(105,78),(115,74),(140,73),(160,70),(180,69),(179,64),(170,60),(163,58),(157,51),(155,58),(162,62),(150,59),(140,55),(141,52),(135,44),(129,41),(129,36),(126,34.5),(125,39),(121,40),(118,39),(122,37),(119,35),(122,31),(120,27),(117,23.5),(111,21),(108,21),(109,13),(106,9),(102,13),(100,13),(100,8),(104,1.5),(101,3),(98,9),(98,15),(94,17),(91,22),(87,21),(80,15),(80,10),(77,8),(73,17),(72,21),(67,25),(57,26),(54,27),(50,30),(48,30),(51,25),(56,25),(60,22),(52,16),(43,13),(38,21),(34,28),(35,32),(36,36),(27,37),(27,41),(41,41),(37,46),(31,46),(28,42),(23,40),(23,37),(19,41),(13,45),(18,40),(16,38),(9,44),(3,43),(0,39),(-5,36)],
[(-6,35),(10,37),(11,33),(20,31),(32,31),(37,21),(43,12),(51,12),(41,-2),(40,-15),(35,-24),(28,-33),(18,-34),(12,-17),(13,-6),(9,4),(-8,4.5),(-17,14),(-16,22),(-10,30)],
[(114,-22),(114,-34),(118,-35),(130,-32),(138,-35),(146,-39),(153,-30),(153,-25),(146,-19),(142,-11),(140,-17),(136,-12),(131,-12),(122,-18)],
[(130,32),(136,33.6),(141,35.5),(142,40),(145,43),(142,45.4),(140,42),(139,38),(133,35.5)],[(120,23),(120.8,22),(122,25),(121,25.2)],[(108.7,19.5),(110,18.3),(111,20),(109.5,20)],[(95,5.5),(104,-2),(106,-6),(102,-4)],[(109,1),(111,-3),(116,-4),(119,5),(117,7)],[(105,-6),(114,-7.4),(114,-8.6),(106,-7.6)],[(119,-5),(121,-3),(123,-5),(121,0),(125,1.5),(120,1)],[(131,-1),(141,-3),(150,-10),(141,-9),(134,-4)],[(120,18),(122,18),(124,12),(126,7),(122,7),(121,13)],[(80,9.5),(82,7),(80,6)],[(44,-16),(50,-13),(47,-25),(44,-24)],[(142,54),(143,50),(142,46)]]
@t
def earth():
    """真的海岸线（手描的粗轮廓 + 噪声揉一揉），正对着亚洲"""
    W=2048;m=np.zeros((W//2,W),np.uint8);f=lambda p:np.array([[(a+180)/360*W,(90-b)/180*W/2] for a,b in p],np.int32)
    for p in LAND:cv2.fillPoly(m,[f(p)],255)
    cv2.fillPoly(m,[f([(47,47),(53,46),(54,37),(50,37),(50,42)])],0);m[int((90+72)/180*W/2):]=255;m=cv2.GaussianBlur(m,(0,0),2.2).astype(np.float32)/255
    n=Ns(44);a=np.radians(-12);rx,ry=X*np.cos(a)-Y*np.sin(a),X*np.sin(a)+Y*np.cos(a);z=np.sqrt(np.clip(1-rx**2-ry**2,0,1));al=np.clip((1-np.sqrt(X**2+Y**2))*R+.5,0,1);la0,lo0=np.radians(18),np.radians(108);y3=-ry*np.cos(la0)+z*np.sin(la0);z3=z*np.cos(la0)+ry*np.sin(la0);la=np.arcsin(np.clip(y3,-1,1));lo=lo0+np.arctan2(rx,z3);x,y,zz=np.cos(la)*np.cos(lo),np.sin(la),np.cos(la)*np.sin(lo)
    u=((np.degrees(lo)+180)%360)/360*W;v=(90-np.degrees(la))/180*W/2;v1=n.f(x*9+4,y*9+4,zz*9+4,6)-.5;w=n.f(x*3+1,y*3+1,zz*3+1,6);lm=map_coordinates(m,[np.clip(v+v1*22,0,W//2-1),(u+v1*24)%W],order=1,mode='nearest');land=np.clip((lm-.5)*5+.5,0,1);near=np.clip(lm*2.4,0,1);dl=np.degrees(la);dg=np.degrees(lo)
    sea=ramp(near*.8+(w-.3)*.35,[(0,'#052a6a'),(.5,'#0e56a8'),(1,'#45b4d4')]);dry=np.exp(-((dl-23)/11)**2)*np.clip((78-dg)/14,0,1)+np.exp(-(((dl-41)/6)**2+((dg-94)/17)**2))*1.1+np.exp(-(((dl+25)/8)**2+((dg-130)/14)**2))*1.2;cold=np.clip((np.abs(dl)-52)/16,0,1);tib=np.exp(-(((dl-33)/5)**2+((dg-88)/10)**2))
    g=ramp(np.clip(w*1.1-.1+dry*.62+tib*.35,0,1),[(.25,'#236b30'),(.42,'#4f9440'),(.56,'#9aa757'),(.72,'#d8bc7c'),(1,'#ecd9a4')]);sn=np.clip(cold*1.1+(w-.5)+tib*.35-.35,0,1)[...,None];g=g*(1-sn)+np.array([240,246,250])*sn;c=sea*(1-land[...,None])+g*land[...,None]
    q=n.f(x*2.6+w*1.6,y*5+w,zz*2.6+3,7);cl=np.clip((q-.555)*6,0,1)[...,None]*.85;c=c*(1-cl)+np.array([255,255,255])*cl;planet('earth',c*1.1,atm=(110,185,255),h=cv2.GaussianBlur((w*land*.5+q*.3).astype(np.float32),(0,0),1.2),bk=1.2)
@t
def neptune():gas('neptune',47,[(0,'#1d3fae'),(.5,'#3f78e0'),(.85,'#73b0f5'),(1,'#d4ecff')],3.2,.10,(110,170,255),(.25,.2,.2,.1,(28,52,140)))
@t
def jupiter():gas('jupiter',51,[(0,'#8a4f32'),(.25,'#c08a5c'),(.45,'#ecd9b6'),(.6,'#d9a876'),(.8,'#f6ecd8'),(1,'#b0683e')],8,.085,(200,170,130),(.3,.36,.27,.14,(206,84,48)))
@t
def saturn():
    global X,Y,R;W=N;k=.46;X0,Y0=X,Y;X,Y=X0/k,Y0/k;R*=k;c,a=gas('x',55,[(0,'#b8925c'),(.4,'#dfc48c'),(.7,'#f3e2b4'),(1,'#cda768')],7,.03,(210,180,120),do=0);X,Y=X0,Y0;R/=k
    ro=-.36;u=X*np.cos(ro)-Y*np.sin(ro);v=(X*np.sin(ro)+Y*np.cos(ro))/.3;d=np.sqrt(u**2+v**2);n=Ns(56);b=n.f(d*26,np.full_like(d,2.),np.full_like(d,3.),4);al=np.where((d>.56)&(d<.985),np.clip(.25+b*1.05,0,1),0)*np.clip((d-.56)*40,0,1)*np.clip((.985-d)*60,0,1);al*=np.where((d>.83)&(d<.862),.08,1);rc=ramp(b,[(.3,'#8d7656'),(.6,'#e2cda2'),(.8,'#fff2d2')])
    sh=((X*.62+Y*.5)>0)&(np.abs(X*.5-Y*.62)*1.27<k*.97)&(np.sqrt(X**2+Y**2)>k*.9);rc=rc*np.where(sh,.22,1.)[...,None];fr=(v>0);A=a.copy();C=c.copy()
    o=al*np.where(fr,1,0);bk=al*(1-np.where(fr,1,0));C=C*a[...,None]+rc*(1-a)[...,None]*(bk>0)[...,None];A=a+bk*(1-a);C2=np.where(A[...,None]>0,C,0);col=rc*o[...,None]+C2*(1-o)[...,None];save('saturn',col,o+A*(1-o))
@t
def proxima():star('proxima',61,[(0,'#7c1408'),(.4,'#d4401c'),(.7,'#ff7a3a'),(1,'#ffc48a')],(255,90,40),7)
@t
def sun():star('sun',63,[(0,'#e06a08'),(.4,'#ffab1e'),(.7,'#ffd95a'),(1,'#fffbe0')],(255,170,50),13,.42)
@t
def sirius():star('sirius',65,[(0,'#8fb8ff'),(.4,'#c4dcff'),(.7,'#eef5ff'),(1,'#ffffff')],(130,180,255),12,.3)
@t
def betel():star('betel',67,[(0,'#8a1c06'),(.35,'#d84a12'),(.65,'#ff8a34'),(1,'#ffd99a')],(255,80,30),4,.5,1)
@t
def solar():
    im=np.zeros((N,N,3),np.float32);tl=.42;cx,cy=N/2,N/2
    for i,(d,c,s) in enumerate([(.075,'#b7a48c',2),(.115,'#f0d090',3),(.16,'#5aa8ff',3),(.215,'#ff7a48',3),(.37,'#e8b888',7),(.55,'#f0d898',6),(.76,'#9ae4e8',5),(.965,'#4a7cff',5)]):
        c=[int(c[j:j+2],16) for j in(1,3,5)];cv2.ellipse(im,((cx,cy),(2*d*R,2*d*R*tl),-14),[v*.62 for v in c],1 if i<4 else 2,cv2.LINE_AA);t=i*2.3+.6;u,v=d*R*np.cos(t),d*R*np.sin(t)*tl;a=np.radians(-14);p=(int(cx+u*np.cos(a)-v*np.sin(a)),int(cy+u*np.sin(a)+v*np.cos(a)));cv2.circle(im,p,s,[v*1.7 for v in c],-1,cv2.LINE_AA)
    g=cv2.GaussianBlur(im,(0,0),5);r=np.hypot(xx-cx,yy-cy);im=im*1.4+g*.9+np.array([255,205,110])*(np.exp(-(r/7)**2)*4+np.exp(-r/20)*1.1)[...,None];lum('solar',im,1.2)
@t
def pollux():star('pollux',69,[(0,'#d8801c'),(.4,'#ffb648'),(.7,'#ffdc94'),(1,'#fff6dc')],(255,170,70),9,.42)
@t
def alde():star('alde',70,[(0,'#b8420c'),(.4,'#f2782a'),(.7,'#ffac5c'),(1,'#ffe2b0')],(255,110,40),6,.48,1)
@t
def amal():rock('amal',25,[(0,'#5a2a1e'),(.5,'#94503a'),(1,'#cf8f72')],(130,.03,.35),.22,3,el=.72)
@t
def vesta():rock('vesta',26,[(0,'#5c5a56'),(.5,'#94908a'),(1,'#d4cfc4')],(210,.02,.24),.07,2.4,el=.9)
@t
def oort():
    r=np.sqrt(X**2+Y**2);n=Ns(73);v=n.f(X*3+3,Y*3+3,X*0,6);sh=np.exp(-((r-.8)/.13)**2)*.9+np.exp(-((r-.55)/.3)**2)*.35;s=pts(9000,lambda q,k:(lambda t,d:(d*np.cos(t),d*np.sin(t),q.random(k)**5*46+4,np.tile([170,205,255],(k,1))))(q.random(k)*6.283,np.clip(q.normal(.74,.16,k),0,.98)),74,.9);im=np.array([70,120,210])*(sh*v*1.25)[...,None]+s+np.array([255,215,140])*(np.exp(-(r/.012)**2)*5+np.exp(-r/.035)*.9)[...,None];lum('oort',im,1.1)
@t
def sloan():
    n=Ns(105);m=np.exp(-((Y+.35*X**2-.1+(n.f(X*2+3,Y*2+3,X*0,4)-.5)*.5)/.3)**2)*np.clip((1.02-np.abs(X))*4,0,1);lum('sloan',web(106,4,m,(120,130,255),(255,210,180),1.7),1.15)
@t
def orion():
    n=Ns(71);w=n.f(X*2+5,Y*2+5,X*0+1,5);v=n.f(X*2.2+w*3+4,Y*2.2+w*3+4,X*0+3,8,g=.56);v2=n.f(X*2+w*4+14,Y*2+w*4+1,X*0+8,8,g=.56);r=np.sqrt(X**2+Y**2);e=np.clip(1.05-r*1.02+(w-.5)*1.7,0,1)**1.5;im=np.array([255,70,120])*(np.clip((v-.36)*3,0,2)**1.6)[...,None]+np.array([60,150,255])*(np.clip((v2-.42)*3,0,2)**1.7)[...,None]+np.array([255,205,160])*(np.exp(-(((X+.05)**2+(Y+.05)**2)/.045))*1.6*v)[...,None];s=pts(260,lambda q,k:(q.normal(0,.42,k),q.normal(0,.42,k),q.random(k)**7*110+3,np.tile([220,232,255],(k,1))),72,1.3);lum('orion',im*e[...,None]*1.15+s*2.2,1.15)
@t
def omega():
    def f(r,n):
        q=np.abs(r.normal(0,1,n))**1.25*.24;t=r.random(n)*6.283;c=np.where(r.random((n,1))<.22,[[255,170,100]],[[255,240,214]]);return q*np.cos(t),q*np.sin(t),r.random(n)**9*46+.7,c.astype(float)
    a=pts(26000,f,75,.8);lum('omega',a*1.5+cv2.GaussianBlur(a,(0,0),12)*.8,1)
@t
def lmc():
    def f(r,n):
        x,y=r.normal(0,.36,n),r.normal(0,.26,n);b=r.random(n)<.4;x=np.where(b,r.normal(0,.3,n),x);y=np.where(b,x*.35+r.normal(0,.06,n),y);c=np.where(b[:,None],[[255,224,184]],[[160,190,255]]).astype(float);return x,y,(r.random(n)**6*6+.4)*np.where(b,.35,1),c
    a=pts(150000,f,77,.8);n=Ns(78);v=n.f(X*4+3,Y*4+3,X*0,6);a=a*(.35+1.5*v)[...,None]
    s=pts(150,lambda q,k:(q.normal(-.05,.34,k),q.normal(-.05,.24,k),q.random(k)**3*900+100,np.tile([255,80,140],(k,1))),79,3.4);lum('lmc',a+cv2.GaussianBlur(a,(0,0),14)*.7+s*.9,1)
@t
def milky():lum('milky',galaxy(81,4,.62,-.35),.95)
@t
def andro():lum('andro',galaxy(85,2,.3,-.62,core=1.35,bar=.1,wind=4.2,hue=((255,206,150),(176,190,240),(255,130,150))),1.15)
@t
def local():
    im=np.zeros((N,N,3),np.float32);r=np.random.default_rng(91)
    def put(g,x,y,k):
        s=int(N*k);m=cv2.resize(g,(s,s),interpolation=cv2.INTER_AREA);a,b=int(N/2+y*R-s/2),int(N/2+x*R-s/2);im[a:a+s,b:b+s]+=m
    put(galaxy(81,4,.62,-.35,120000),-.38,.3,.36);put(galaxy(85,2,.3,-.62,120000,bar=.1),.36,-.3,.46);put(galaxy(92,2,.7,.5,60000),.5,.12,.17)
    d=pts(54,lambda q,k:(q.normal(0,.42,k),q.normal(0,.42,k),q.random(k)**2*1700+240,np.tile([205,215,255],(k,1))),93,3.2);im+=d;g=np.exp(-(X**2+Y**2)/.35);im+=np.array([60,70,170])[None,None]*g[...,None]*.42;lum('local',im,1.05)
def web(seed,sc,mask,c1,c2,gn):
    n=Ns(seed);z=np.sqrt(np.clip(1-X**2-Y**2,0,1));im=0
    for q,dz in enumerate((0,.5,1.1)):
        w=n.f(X*sc+q*5,Y*sc+q*3,z*sc*.6+dz,4)-.5;a=n.f(X*sc*1.3+w*2+q*9,Y*sc*1.3+w*2,z*sc+dz,5);b=n.f(X*sc*1.3+w*2+q*4+13,Y*sc*1.3+w*2+7,z*sc+dz,5);f=np.exp(-np.abs(a-.5)*46)+np.exp(-np.abs(b-.5)*46)+3.4*np.exp(-(np.abs(a-.5)+np.abs(b-.5))*34);im=im+f*(1-.25*q)
    im=im*mask;return np.array(c1)*im[...,None]*.62+np.array(c2)*(np.clip(im-.9,0,9)**1.4)[...,None]*gn
@t
def virgo():
    n=Ns(95);r=np.sqrt(X**2+(Y*1.5)**2);m=np.clip(1.15-r*1.25+(n.f(X*2+3,Y*2+3,X*0,4)-.5)*1.6,0,1);im=web(96,1.7,m,(110,120,255),(255,225,190),1.5);s=pts(2200,lambda q,k:(q.normal(0,.36,k),q.normal(0,.22,k),q.random(k)**8*170+7,np.tile([255,232,205],(k,1))),97,1.2);lum('virgo',im*1.0+s*1.0,1)
@t
def lani():
    n=Ns(101);r=np.sqrt(X**2+Y**2);m=np.clip(1.2-r*1.25+(n.f(X*1.6+3,Y*1.6+3,X*0,4)-.5)*1.5,0,1);im=web(102,2.7,m,(60,170,235),(255,240,205),1.7);im+=np.array([255,150,70])*(np.exp(-((X+.12)**2+(Y-.06)**2)/.05)*.8)[...,None];lum('lani',im,1.1)
@t
def cosmos():
    x,y,z,al=ball();im=web(111,7.5,np.ones_like(X)*al,(90,110,235),(255,220,180),1.3)*(.35+.75*z)[...,None];n=Ns(113);t=n.f(x*9,y*9,z*9,4);rim=(1-z)**3*al;c=im*1.0+ramp(np.clip((t-.5)*2.4+.5,0,1),[(0,'#1b3cff'),(.5,'#38e0a0'),(.75,'#ffd040'),(1,'#ff4a2a')])*rim[...,None]*.85+np.array([10,10,36]);save('cosmos',255*(1-np.exp(-c/200)),al)
@t
def hole():
    """黑洞：圆盘 + 上面弯过来的那圈光"""
    r=np.sqrt(X**2+Y**2);n=Ns(121);u,v=X,Y/.24;d=np.sqrt(u**2+v**2);an=np.arctan2(v,u);w=n.f(d*7+an*1.4+5,an*1.2+9,d*0+2,6);disk=np.exp(-((d-.62)/.2)**2)*(.35+1.3*w)*(d>.36)*(1.25-.5*X);ring=np.exp(-((r-.345)/.028)**2)*1.5+np.exp(-((r-.4)/.075)**2)*.75*(.5+w);sh=1/(1+np.exp((r-.315)*90));front=(Y>0)|(d<.36)
    im=(ring*(1-sh))+np.where(Y>.0,disk,disk*(1-1/(1+np.exp((r-.34)*60))));c=ramp(np.clip(im,0,1.5)/1.5,[(0,'#5a1206'),(.3,'#ff6a1e'),(.6,'#ffc46a'),(1,'#fffbe8')]);a=np.clip(im*1.25,0,1);a=np.maximum(a,sh);c=c*(1-(sh*(1-np.clip(np.where(Y>0,disk,0)*1.6,0,1)))[...,None]);save('hole',c,a*np.clip((1.02-r)*12,0,1))
def neb(name,seed,cs,W=600,H=760):
    y,x=np.mgrid[0:H,0:W].astype(np.float32)/300;n=Ns(seed);w=n.f(x*1.2+3,y*1.2+3,x*0+1,5)-.5;o=0
    for i,(c,k,th) in enumerate(cs):
        v=n.f(x*k+w*3+i*7,y*k+w*3+i*3,x*0+i*2.7,8,g=.56);o=o+np.array([int(c[j:j+2],16) for j in(1,3,5)])*(np.clip((v-th)*3.2,0,2)**1.5)[...,None]
    dk=np.clip((n.f(x*2.1+w*4+9,y*2.1+w*4,x*0+6,7)-.42)*3.4,0,1);o=o*(.25+.75*dk)[...,None];r=np.random.default_rng(seed)
    st=np.zeros((H,W),np.float32);m=900;st[r.integers(0,H,m),r.integers(0,W,m)]=r.random(m)**6*900+50;st=cv2.GaussianBlur(st,(0,0),.75);o=o+st[...,None]*np.array([.95,.97,1.]);cv2.imwrite(f'img/{name}.webp',np.clip(255*(1-np.exp(-o/115)),0,255)[...,::-1].astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80]);print(name,os.path.getsize(f'img/{name}.webp')>>10,'KB')
@t
def nebs():neb('neb0',131,[('#2456c8',1.1,.45),('#1a8aa8',1.7,.5)]);neb('neb1',133,[('#c8501e',1.1,.45),('#a02058',1.6,.48),('#ffb05a',2.4,.58)]);neb('neb2',137,[('#b0308a',1.1,.46),('#3a4ae0',1.5,.46),('#ff8ab0',2.4,.6)]);neb('neb3',139,[('#5a30d0',1.2,.45),('#1878b0',1.7,.48),('#c080ff',2.6,.6)])
# ---------- 0.3：再加七十来样 ----------
def moonlike(name,seed,st,cr=(260,.012,.14),k=1.2,atm=None,fn=None,bk=2.):
    n=Ns(seed);x,y,z,_=ball(.25);v=n.f(x*k+5,y*k+5,z*k+5,7);c=ramp(v,st);h=craters(seed+1,*cr,x,y,z)*.8+v*.25
    if fn:c,h=fn(n,x,y,z,v,c,h)
    planet(name,c,atm=atm,h=h,bk=bk)
@t
def rocks():
    rock('bennu',201,[(0,'#26262a'),(.5,'#4a4a50'),(1,'#7e7e86')],(260,.015,.07),.08,3.4);rock('c67',203,[(0,'#2e2a28'),(.5,'#5a524c'),(1,'#9c9084')],(70,.04,.3),.42,3,el=.7);rock('eros',205,[(0,'#5a4028'),(.5,'#94704a'),(1,'#d0ac7c')],(130,.03,.4),.2,2.6,el=.42);rock('arrok',207,[(0,'#5a2418'),(.5,'#96442c'),(1,'#cc7c58')],(40,.04,.2),.12,2,el=.5);rock('haumea',209,[(0,'#8a8c96'),(.5,'#c4c6ce'),(1,'#f4f6fa')],(90,.02,.12),.03,1.6,el=.6)
@t
def moons():
    def big(n,x,y,z,v,c,h):
        d=np.sqrt((x+.34)**2+(y+.12)**2+(z-.93)**2)/.36;return c,h+.36*np.where(d<1,(d**2-1)*.8+.45*np.exp(-(d/.16)**2),.3*np.exp(-(d-1)*6))
    moonlike('mimas',211,[(.3,'#8c8c90'),(.5,'#b8b8bc'),(.7,'#e0e0e2')],(300,.015,.13),fn=big)
    def ice(n,x,y,z,v,c,h):
        k=0
        for i in range(5):w=n.f(x*1.5+i*4,y*1.5+i,z*1.5,5);k=np.maximum(k,np.exp(-np.abs(w-.5)*(70+i*30)))
        k=k*np.clip((y+.1)*2+.6,0,1);return c*(1-k[...,None]*.6)+np.array([70,170,215])*k[...,None]*.6,h*.25
    moonlike('ence',213,[(.3,'#d8e8f0'),(.5,'#f0f8fc'),(.7,'#ffffff')],(60,.012,.05),atm=(120,200,240),fn=ice)
    moonlike('charon',215,[(.3,'#6c6866'),(.5,'#96928e'),(.7,'#c0bcb6')],(200,.015,.12),fn=lambda n,x,y,z,v,c,h:(c*(1-(q:=np.clip((-y-.55+(v-.5))*4,0,1)[...,None])*.6)+np.array([140,62,44])*q*.6,h))
    moonlike('iape',217,[(.3,'#b8b0a0'),(.5,'#dcd6c8'),(.7,'#f6f2e8')],(260,.015,.17),fn=lambda n,x,y,z,v,c,h:(c*(1-(q:=np.clip((-x-.05+(v-.5)*1.6)*7,0,1)[...,None])*.84),h+.12*np.exp(-(y/.03)**2)))
    moonlike('eris',219,[(.3,'#a8a8a8'),(.5,'#d8d6d2'),(.7,'#fbf8f2')],(110,.012,.09));moonlike('triton',221,[(.3,'#b48a84'),(.5,'#dcc0b4'),(.7,'#f4e6da')],(30,.01,.05),k=2.6,atm=(150,190,230),fn=lambda n,x,y,z,v,c,h:(c*(.72+.5*n.f(x*14,y*14,z*14,3))[...,None],n.f(x*11,y*11,z*11,3)*.16))
    def lines(n,x,y,z,v,c,h):
        k=0
        for i in range(8):w=n.f(x*1.1+i*3.7,y*1.1+i*1.9,z*1.1+i,3);k=np.maximum(k,np.exp(-np.abs(w-.5)*150)*(1 if i<4 else .6))
        return c*(1-k[...,None]*.75)+np.array([146,74,44])*k[...,None]*.75,h*.12-k*.03
    moonlike('europa',223,[(.3,'#b89c7c'),(.5,'#e2d4bc'),(.7,'#f8f2e6')],(14,.01,.03),k=1.8,fn=lines)
    def vol(n,x,y,z,v,c,h):
        r=np.random.default_rng(5);k=0;o=0
        for _ in range(38):
            a=r.normal(size=3);a[2]=abs(a[2]);a/=np.linalg.norm(a);d=np.sqrt((x-a[0])**2+(y-a[1])**2+(z-a[2])**2)/(.03+.08*r.random());k=np.maximum(k,np.exp(-d**2));o=np.maximum(o,np.exp(-(d-1.8)**2*3)*.7)
        c=c*(1-o[...,None])+np.array([220,96,30])*o[...,None];return c*(1-k[...,None])+np.array([52,22,14])*k[...,None],h*.1
    moonlike('io',225,[(.3,'#b8862c'),(.45,'#e8c84c'),(.6,'#f8ec9c'),(.75,'#dce0b8')],(4,.01,.02),k=2.6,fn=vol)
    moonlike('callisto',227,[(.3,'#3a322c'),(.5,'#5e5248'),(.7,'#8a7c6c')],(700,.008,.09),fn=lambda n,x,y,z,v,c,h:(c+np.clip(n.f(x*24,y*24,z*24,2)-.62,0,1)[...,None]*560,h))
    n=Ns(229);x,y,z,_=ball();v=n.f(x*1.2+4,y*1.2,z*1.2,5);planet('titan',ramp(v,[(.3,'#c07a20'),(.5,'#e0a03c'),(.7,'#f0c068')]),atm=(150,130,255))
    moonlike('ganymede',231,[(.36,'#5c5046'),(.48,'#7e7062'),(.52,'#b0a494'),(.7,'#d0c8bc')],(260,.01,.08),k=1.5)
    n=Ns(233);x,y,z,_=ball(.1);w=n.f(x*1.4,y*3,z*1.4,5);v=n.f(x*1.2+w*2,y*4+w*2.4+np.abs(x)*1.6,z*1.2,6);planet('venus',ramp(v,[(.3,'#b07830'),(.48,'#e0b870'),(.62,'#f6e2b0'),(.75,'#fffaea')]),atm=(255,220,150))
@t
def exos():
    n=Ns(241);x,y,z,_=ball();v=n.f(x*3,y*3,z*3,7);k=np.exp(-np.abs(v-.5)*34);save('cnc55',ramp(n.f(x*2+7,y*2,z*2,6),[(.3,'#120a0c'),(.6,'#3c1c18'),(.8,'#5a2a1e')])*light(X,Y,z,.25)[...,None]+np.array([255,110,24])*(k**1.4)[...,None]+np.array([255,230,140])*(k**6)[...,None],_)
    gas('k218',243,[(0,'#2c5a8c'),(.5,'#5a9cc4'),(.8,'#a8dce4'),(1,'#f0ffff')],3,.2,(140,220,255));gas('uranus',245,[(0,'#74c4cc'),(.5,'#98dce0'),(1,'#c8f4f4')],1.4,.03,(170,240,255));gas('hd189',247,[(0,'#0c2c90'),(.4,'#1e58c8'),(.7,'#5a9cf0'),(1,'#e8f6ff')],6,.24,(80,150,255));gas('wasp17',249,[(0,'#8a5a78'),(.5,'#c89cb0'),(.8,'#f0d4d0'),(1,'#fff6ee')],4,.18,(255,190,200))
@t
def stars2():
    B1=[(0,'#7ea8ff'),(.4,'#b8d2ff'),(.7,'#e6f0ff'),(1,'#ffffff')];Y=[(0,'#e88a1c'),(.4,'#ffc044'),(.7,'#ffe48c'),(1,'#fffbe4')];O=[(0,'#c04a10'),(.4,'#f07c2c'),(.7,'#ffb060'),(1,'#ffe6b8')];Rd=[(0,'#701004'),(.35,'#c03410'),(.65,'#f87430'),(1,'#ffd098')];W=[(0,'#e8d8a8'),(.4,'#fff2d0'),(1,'#ffffff')]
    for a in [('neutron',301,B1,(120,170,255),20,.2,0),('wd',303,[(0,'#c8dcff'),(.5,'#eef4ff'),(1,'#ffffff')],(170,200,255),16,.15,0),('barnard',305,[(0,'#5c0c08'),(.4,'#a82c18'),(.7,'#e06030'),(1,'#ffb080')],(255,70,40),8,.55,0),('acen',307,Y,(255,200,90),14,.42,0),('altair',309,W,(255,240,200),12,.3,0),('vega',311,B1,(110,160,255),10,.35,0),('capella',313,Y,(255,190,80),9,.45,0),('arct',315,O,(255,140,50),7,.5,1),('polaris',317,W,(255,236,190),8,.4,1),('canop',319,W,(255,250,225),7,.35,1),('rigel',321,B1,(90,140,255),6,.4,1),('deneb',323,B1,(140,180,255),5,.38,1),('anta',325,Rd,(255,70,30),4.4,.5,1),('mucep',327,[(0,'#5a0808'),(.35,'#a01c14'),(.65,'#e04c2c'),(1,'#ffb488')],(255,50,40),3.6,.52,1),('vy',329,Rd,(255,90,30),3.2,.5,1),('woh',331,[(0,'#6a0c10'),(.35,'#b42c1c'),(.65,'#f0683c'),(1,'#ffc89c')],(255,60,60),2.9,.55,1),('st218',333,[(0,'#4a0404'),(.35,'#981810'),(.65,'#e05020'),(1,'#ffc070')],(255,50,20),2.5,.55,1)]:star(a[0],a[1],a[2],a[3],a[4],a[5],a[6])
def bh(name,seed,cs,tl,thick=.2,jet=0):
    r=np.sqrt(X**2+Y**2);n=Ns(seed);v=Y/tl;d=np.sqrt(X**2+v**2);an=np.arctan2(v,X);w=n.f(d*8+an*1.4+5,an*1.2+9,d*0+2,6);disk=np.exp(-((d-.6)/thick)**2)*(.35+1.3*w)*(d>.36)*(1.3-.55*X);ring=np.exp(-((r-.345)/.026)**2)*1.5+np.exp(-((r-.4)/.075)**2)*.75*(.5+w);sh=1/(1+np.exp((r-.315)*90));im=ring*(1-sh)+np.where(Y>0,disk,disk*(1-1/(1+np.exp((r-.34)*60))))
    c=ramp(np.clip(im,0,1.5)/1.5,cs);a=np.maximum(np.clip(im*1.25,0,1),sh);c=c*(1-(sh*(1-np.clip(np.where(Y>0,disk,0)*1.6,0,1)))[...,None])
    if jet:
        j=np.exp(-(X/(.03+.05*np.abs(Y)))**2)*np.clip(np.abs(Y)-.3,0,1)**.3*(np.abs(Y)>.3)*np.clip(1.02-np.abs(Y),0,1)**.6*(.6+.8*n.f(X*4,Y*9,X*0,4));c=c+np.array([120,170,255])*j[...,None];a=np.maximum(a,np.clip(j,0,1))
    save(name,c,a*np.clip((1.02-r)*12,0,1))
@t
def holes():
    bh('cyg',341,[(0,'#0a1a5a'),(.3,'#2c6cff'),(.6,'#a0d0ff'),(1,'#ffffff')],.2,.17);bh('sgra',343,[(0,'#4a1a04'),(.3,'#e07010'),(.6,'#ffb040'),(1,'#fff4c8')],.62,.16);bh('m87bh',345,[(0,'#5a0c04'),(.3,'#e84a10'),(.6,'#ffa038'),(1,'#fff0b0')],.8,.14,1);bh('ton',347,[(0,'#3a0a5a'),(.3,'#c040e0'),(.6,'#ffa8d8'),(1,'#ffffff')],.3,.24,1)
def rings(name,L,tl=.42,core=1,ro=-14):
    im=np.zeros((N,N,3),np.float32)
    for d,c,w in L:cv2.ellipse(im,((N/2,N/2),(2*d*R,2*d*R*tl),ro),[float(v) for v in c],w,cv2.LINE_AA)
    g=cv2.GaussianBlur(im,(0,0),7);r=np.hypot(xx-N/2,yy-N/2);return im*1.2+g*1.4+np.array([255,205,110])*(np.exp(-(r/8)**2)*4+np.exp(-r/22)*1.1)[...,None]*core
@t
def orbits():
    im=rings('e',[(.38,(150,130,110),1),(.7,(230,190,120),1),(.96,(80,170,255),4)]);a=np.radians(-14);u,v=.96*R*np.cos(.7),.96*R*np.sin(.7)*.42;cv2.circle(im,(int(N/2+u*np.cos(a)-v*np.sin(a)),int(N/2+u*np.sin(a)+v*np.cos(a))),9,(110,200,255),-1,cv2.LINE_AA);lum('eorb',im,1.2)
    s=pts(16000,lambda q,k:(lambda t,d:(lambda u,v:(u*.97+v*.24,-u*.24+v*.97))(d*np.cos(t),d*np.sin(t)*.4)+(q.random(k)**4*70+8,np.where(q.random((k,1))<.3,[[255,190,140]],[[150,195,255]]).astype(float)))(q.random(k)*6.283,np.clip(q.normal(.82,.08,k),0,.99)),361,.8);lum('kuiper',s*1.1+rings('k',[(.2,(230,190,140),1),(.36,(230,215,150),1),(.5,(150,225,230),1),(.62,(80,130,255),2)],.4)*.8,1.2)
    n=Ns(363);x2=X+.22;q=1/(1+np.exp(-x2*9));r=np.sqrt((x2*(1.12*(1-q)+.76*q))**2+Y**2);v=n.f(X*4,Y*4,X*0,6);sh=np.exp(-((r-.76)/.05)**2)*1.1+np.exp(-((r-.66)/.16)**2)*.4+np.clip(.7-r,0,1)*.22;lum('helio',np.array([90,140,255])*(sh*(.5+v))[...,None]+np.array([255,120,90])*(np.exp(-((r-.83)/.05)**2)*.8*v*(1-q))[...,None]+np.array([255,220,150])*(np.exp(-(((X+.2)**2+Y**2)/.0012))*4)[...,None],1.2)
def cloudy(name,seed,cs,mask,stn=200,sc=2.2,dark=.7,gn=1.25,sb=1.2):
    n=Ns(seed);w=n.f(X*2+5,Y*2+5,X*0+1,5);im=0
    for i,(c,th,k) in enumerate(cs):v=n.f(X*sc+w*3+i*7+4,Y*sc+w*3+i*3+4,X*0+i*3,8,g=.56);im=im+np.array(c,float)*(np.clip((v-th+.13)*4.2,0,2.4)**1.5*k*1.35)[...,None]
    dk=np.clip((n.f(X*3+w*4+9,Y*3+w*4,X*0+6,7)-.42)*3.4,0,1);m=mask(np.sqrt(X**2+Y**2),n,w);s=pts(stn,lambda q,k:(q.normal(0,.42,k),q.normal(0,.42,k),q.random(k)**7*120+3,np.tile([225,235,255],(k,1))),seed+1,sb);lum(name,im*(1-dark+dark*dk)[...,None]*np.clip(m*1.25,0,2)[...,None]+s*.9,gn)
blob=lambda r,n,w:np.clip(1.08-r*1.05+(w-.5)*1.7,0,1)**1.4
@t
def nebulae():
    shell=lambda a,b,q=0:(lambda r,n,w:np.exp(-((r*(1+(w-.5)*q)-a)/b)**2)*2+np.clip(a-r,0,1)*.35)
    im=0;n=Ns(371);r=np.sqrt((X*.92)**2+(Y*1.22)**2);v=n.f(X*5,Y*5,X*0,6);o=lambda a,b:np.exp(-((r-a)/b)**2)*(.55+.9*v);im=np.array([255,70,50])*(o(.84,.1)*1.2)[...,None]+np.array([255,190,70])*(o(.68,.1)*1.3)[...,None]+np.array([90,230,190])*(o(.5,.13)*1.0)[...,None]+np.array([60,110,220])*(np.exp(-(r/.42)**2)*.5)[...,None]+np.array([240,250,255])*(np.exp(-(r/.014)**2)*5)[...,None];lum('ring',im,1.2)
    r=np.sqrt(X**2+(Y*1.12)**2);an=np.arctan2(Y,X);sp=.7+.5*n.f(an*7+9,r*2,X*0,3);im=np.array([255,80,50])*(np.exp(-((r-.78)/.14)**2)*sp*1.5)[...,None]+np.array([255,170,90])*(np.exp(-((r-.6)/.1)**2)*sp)[...,None]+np.array([60,200,225])*(np.exp(-(r/.5)**4)*(.6+.5*v))[...,None]+np.array([255,255,255])*(np.exp(-(r/.013)**2)*5)[...,None];lum('helix',im,1.15)
    # 创生之柱
    n=Ns(375);w=n.f(X*3+4,Y*3+4,X*0,6)-.5;q=0
    for cx,tp,wd in((-.38,-.82,.17),(.02,-.5,.15),(.36,-.2,.13)):
        c=cx+.12*np.sin(Y*2.4+cx*5)+w*.16;e=np.clip(1-np.abs(X-c)/(wd*(.75+.5*np.clip(Y-tp,0,2))),0,1)*np.clip((Y-tp+w*.3)*7,0,1);q=np.maximum(q,e)
    r=np.sqrt(X**2+Y**2);im=np.array([40,130,140])*(np.clip(n.f(X*1.6,Y*1.6,X*0+5,6)-.3,0,1)*1.3*(1-np.clip(q*4,0,1)))[...,None]+np.array([255,170,80])*(np.exp(-((q-.16)/.14)**2)*(q>0)*(1.1+w*2))[...,None]+np.array([120,60,30])*(np.clip(q,0,1)*(1+w*2))[...,None];lum('pillar',im*np.clip(1.15-r,0,1)[...,None]**.5+pts(120,lambda q,k:(q.normal(0,.5,k),q.normal(0,.5,k),q.random(k)**6*160+5,np.tile([255,225,210],(k,1))),376,1.2)*1.6,1.3)
    n=Ns(377);w=n.f(X*2+3,Y*2+3,X*0,6)-.5;r=np.sqrt(X**2+(Y*1.35)**2)*(1+w*.6);k=0
    for i in range(6):f=n.f(X*4+i*5+w*3,Y*4+i*2+w*3,X*0+i,6);k=k+np.exp(-np.abs(f-.5)*60)
    m=np.clip((.86-r)*5,0,1);lum('crab',(np.array([255,90,40])*(k*.55)[...,None]+np.array([120,230,150])*(np.clip(k-1.3,0,3)*.5)[...,None]+np.array([90,150,255])*(np.exp(-(r/.5)**2)*.8)[...,None])*m[...,None],1.2)
    n=Ns(379);im=np.zeros((N,N,3),np.float32)
    for x,y,b in((-.05,.02,1.3),(.42,.1,1.1),(-.3,-.12,1),(-.4,.22,.95),(-.12,-.36,.9),(.1,-.3,.7),(-.55,-.02,.7),(.5,-.12,.6)):
        r=np.hypot(X-x,Y-y);im+=np.array([150,190,255])*((np.exp(-(r/.02)**2)*7+np.exp(-r/.05)*1.3+np.exp(-(r/.24)**2)*.65*n.f(X*3+w*2,Y*16+w*3,X*0,5))*b+(np.exp(-np.abs(X-x)/.12-np.abs(Y-y)/.004)+np.exp(-np.abs(Y-y)/.12-np.abs(X-x)/.004))*b)[...,None]
    lum('pleiad',im+pts(420,lambda q,k:(q.normal(0,.36,k),q.normal(0,.36,k),q.random(k)**6*200+8,np.tile([190,215,255],(k,1))),380,.9)*1.4,1.1)
    cloudy('lagoon',381,[((255,60,90),.38,1.1),((255,150,120),.48,1.1),((90,150,255),.52,.8)],blob,240);cloudy('rosette',383,[((255,50,60),.34,1.3),((255,120,130),.5,1)],lambda r,n,w:np.exp(-((r*(1+(w-.5)*.6)-.58)/.24)**2)*1.5,260);cloudy('eagle',385,[((255,90,60),.38,1.1),((70,190,170),.44,1.),((255,200,110),.54,1.1)],blob,300)
    cloudy('carina',387,[((255,80,50),.38,1.1),((60,150,220),.44,1.),((255,210,140),.52,1.4)],lambda r,n,w:blob(r*.92,n,w)*1.2,420,3.);cloudy('taran',389,[((255,60,110),.42,1.1),((80,220,210),.46,1.1),((255,230,200),.54,1.6)],lambda r,n,w:blob(r*.95,n,w)*(1+np.exp(-(r/.25)**2)*2),700,3.6)
    cloudy('bubble',391,[((90,120,255),.34,1.),((255,120,90),.5,1.1)],lambda r,n,w:np.exp(-((r*(1+(w-.5)*.45)-.78)/.1)**2)*2.2+.12,500,3)
    n=Ns(393);r=np.sqrt(X**2+Y**2);w=n.f(X*3,Y*3,X*0,6);y0=.26*np.sin(X*6.2)*(1-.25*X)-X*.12;d=np.abs(Y-y0+(w-.5)*.22);lum('radc',(np.array([255,120,90])*np.exp(-(d/.07)**2)[...,None]*1.2+np.array([90,130,255])*np.exp(-(d/.17)**2)[...,None]*.8)*(w*1.7)[...,None]*np.clip((.97-np.abs(X))*6,0,1)[...,None]+pts(900,lambda q,k:(lambda x:(x,.26*np.sin(x*6.2)*(1-.25*x)-x*.12+q.normal(0,.06,k)))(q.uniform(-.93,.93,k))+(q.random(k)**6*180+8,np.tile([200,220,255],(k,1))),394,1.)*1.2,1.2)
@t
def clusters():
    def glob(name,seed,n,sg,c1,c2):
        def f(r,n):q=np.abs(r.normal(0,1,n))**1.35*sg;t=r.random(n)*6.283;return q*np.cos(t),q*np.sin(t),r.random(n)**9*46+.7,np.where(r.random((n,1))<.3,[c1],[c2]).astype(float)
        a=pts(n,f,seed,.8);lum(name,a*1.5+cv2.GaussianBlur(a,(0,0),12)*.8,1)
    glob('tuc47',401,24000,.2,(255,150,80),(255,232,190))
@t
def gals():
    def el(name,seed,q,c,k=1.,rot=0,sat=300):
        cr,sr=np.cos(rot),np.sin(rot);u,v=X*cr+Y*sr,(-X*sr+Y*cr)/q;r=np.sqrt(u**2+v**2);im=np.array(c,float)*(np.exp(-7.67*(np.maximum(r,.004)/.42)**.25+5.7)*k)[...,None]*np.clip((1-r)*3,0,1)[...,None];return im+pts(sat,lambda g,n:(g.normal(0,.4,n),g.normal(0,.4*q,n),g.random(n)**6*160+20,np.tile([255,235,205],(n,1))),seed,1.1)
    a=pts(60000,lambda r,n:(lambda x,y:(x*.8-y*.6,x*.6+y*.8))(r.normal(0,.36,n),r.normal(0,.12,n))+(r.random(n)**6*6+.4,np.tile([255,214,170],(n,1))),411,.9);lum('sag',a*1.4+cv2.GaussianBlur(a,(0,0),16)*.9,1)
    n=Ns(413);a=pts(110000,lambda r,n:(lambda x,y:(x*.75-y*.66,x*.66+y*.75))(r.normal(0,.36,n),r.normal(0,.19,n))+(r.random(n)**6*6+.4,np.where(r.random((n,1))<.3,[[255,220,190]],[[150,190,255]]).astype(float)),414,.8);a=a*(.35+1.5*n.f(X*4,Y*4,X*0,6))[...,None];lum('smc',a+cv2.GaussianBlur(a,(0,0),14)*.7+pts(70,lambda q,k:(q.normal(.05,.26,k),q.normal(0,.24,k),q.random(k)**3*800+100,np.tile([255,80,140],(k,1))),415,3.2)*.9,1)
    n=Ns(417);u,v=X*.86+Y*.5,(-X*.5+Y*.86);w=n.f(X*4,Y*4,X*0,6);im=np.array([200,215,255])*(np.exp(-(u/.5)**2-(v/.085)**2)*1.5*(.5+w))[...,None]+np.array([255,70,50])*(np.exp(-(u/(.1+np.abs(v)*.35))**2)*np.exp(-np.abs(v)/.34)*np.clip(n.f(X*7,Y*7,X*0+3,6)-.28,0,1)*2.8)[...,None];lum('m82',im,1.2)
    lum('m33',galaxy(421,2,.66,.4,core=.5,bar=.05,wind=2.8,hue=((255,232,190),(140,185,255),(255,90,140))),1.05);a=galaxy(423,2,.9,.2,core=1.1,bar=.05,wind=3.9,hue=((255,214,150),(150,190,255),(255,90,130)));m=cv2.resize(el('x',424,.9,(255,205,140),1.),(150,150));a[36:186,380:530]+=m*1.3;lum('m51',a*np.clip((1.02-np.sqrt((X*.95)**2+Y**2))*5,0,1)[...,None],1.05)
    r=np.sqrt(X**2+(Y*1.25)**2);n=Ns(427);an=np.arctan2(Y*1.25,X);im=np.array([120,170,255])*(np.exp(-((r-.8)/.09)**2)*(.5+1.5*n.f(X*7,Y*7,X*0,5)))[...,None]+np.array([255,205,140])*(np.exp(-(r/.16)**2)*1.4+np.exp(-((r-.22)/.04)**2)*.8)[...,None]+np.array([200,190,220])*(np.exp(-np.abs(np.sin(an*4.5+r*3))*7)*np.exp(-((r-.5)/.2)**2)*.45)[...,None]+pts(260,lambda q,k:(lambda t:(.8*np.cos(t)+q.normal(0,.05,k),.64*np.sin(t)+q.normal(0,.05,k)))(q.random(k)*6.283)+(q.random(k)**3*500+60,np.tile([255,110,170],(k,1))),428,2.);lum('cartw',im,1.1)
    lum('m101',galaxy(431,5,.94,.1,core=.6,bar=.04,wind=2.6,hue=((255,226,170),(130,175,255),(255,90,150))),1.05);lum('malin',galaxy(433,3,.8,.6,n=150000,core=.9,bar=.05,wind=4.6,hue=((255,210,150),(110,130,220),(200,120,220)))*.8+np.array([60,70,160])*(np.exp(-(X**2+Y**2)/.4)*.35)[...,None],1.05);lum('ic1101',el('i',435,.62,(255,200,130),1.35,.4,500),1.1)
    r=np.sqrt(X**2+Y**2);n=Ns(437);g=cv2.resize(galaxy(81,4,.62,-.35,90000),(56,56),interpolation=cv2.INTER_AREA)
    im=np.array([150,90,255])*(np.exp(-(r/.62)**2)*.85*(.6+.7*n.f(X*3,Y*3,X*0,5))+np.exp(-((r-.93)/.035)**2)*.5)[...,None];im[252:308,252:308]+=g*3;im+=pts(130,lambda q,k:(q.normal(0,.34,k),q.normal(0,.34,k),q.random(k)**4*500+60,np.tile([190,160,255],(k,1))),438,2.6);lum('dmh',im,1.1)
    g=cv2.resize(galaxy(85,2,.3,-.62,90000,bar=.1),(70,70),interpolation=cv2.INTER_AREA);im=np.array([80,170,255])*(np.exp(-(r/.6)**2)*.7*(.4+1.1*n.f(X*2.6+5,Y*2.6,X*0,6))+np.exp(-((r-.5)/.05)**2)*.3)[...,None]+np.array([255,110,170])*(np.exp(-((r-.8)/.14)**2)*.7*n.f(X*4,Y*4,X*0+4,6))[...,None];im[245:315,245:315]+=g*3;lum('m31h',im,1.1)
    def radio(name,seed,c,rot):
        n=Ns(seed);cr,sr=np.cos(rot),np.sin(rot);u,v=X*cr+Y*sr,-X*sr+Y*cr;w=n.f(X*3,Y*3,X*0,6);a=np.abs(u);lobe=np.exp(-(((a-.68)/.25)**2+(v/(.2+.1*w))**2))*(.4+1.3*w);jet=np.exp(-(v/.014)**2)*np.clip(1-a*1.5,0,1);lum(name,np.array(c)*lobe[...,None]*1.5+np.array([255,210,180])*(np.exp(-(((a-.9)/.05)**2+(v/.06)**2))*.7+jet)[...,None]+np.array([255,240,210])*(np.exp(-((u**2+v**2)/.0012))*4)[...,None],1.2)
    radio('alcy',441,(255,110,60),.55);radio('porph',443,(120,130,255),-1.05)
    def clus(name,seed,k,sg,gc):
        im=np.array(gc)*(np.exp(-(r/.5)**2)*.6)[...,None];q=np.random.default_rng(seed);im=im+pts(k,lambda g,n:(g.normal(0,sg,n),g.normal(0,sg,n),g.random(n)**4*1100+60,np.where(g.random((n,1))<.7,[[255,214,160]],[[170,195,255]]).astype(float)),seed,2.);
        for _ in range(9):s=int(q.integers(26,70));x,y=q.normal(0,.22,2)*R+N/2;x,y=int(x),int(y);im[y-s//2:y-s//2+s,x-s//2:x-s//2+s]+=cv2.resize(el('x',seed+_,q.uniform(.5,1),(255,210,150),1.2,q.random()*3,10),(s,s),interpolation=cv2.INTER_AREA)*2
        lum(name,im,1.05)
    clus('virgoc',445,300,.3,(90,60,150));clus('coma',447,900,.26,(140,60,170))
@t
def walls():
    r=np.sqrt(X**2+Y**2);n=Ns(451);w=n.f(X*2+3,Y*2+3,X*0,5)-.5
    lum('bootes',web(453,3.4,np.clip((r*(1+w*.3)-.6)*5,0,1)*np.clip((1.02-r)*6,0,1),(110,130,255),(255,215,180),1.6)+pts(14,lambda q,k:(q.normal(0,.25,k),q.normal(0,.25,k),q.random(k)*300+80,np.tile([255,225,190],(k,1))),454,1.6),1.2)
    lum('hoo',web(455,4.4,np.exp(-((r*(1+w*.2)-.8)/.12)**2)*1.5+.08,(80,190,230),(255,240,200),1.6),1.15);lum('bring',web(457,5,np.exp(-((r*(1+w*.12)-.82)/.07)**2)*2.2,(150,120,255),(255,210,190),1.7),1.25)
    d=np.abs(np.hypot(X,Y-1.25)-1.3+w*.12);lum('garc',web(459,5,np.exp(-(d/.09)**2)*2.2*np.clip((.97-np.abs(X))*5,0,1),(255,130,170),(255,235,205),1.7),1.25);lum('hlqg',web(461,2.6,np.clip(1.1-np.sqrt((X*.95)**2+(Y*1.7+X*.3)**2)*1.15+w*1.4,0,1),(200,90,240),(255,220,255),1.4)+pts(73,lambda q,k:(q.normal(0,.42,k),q.normal(0,.2,k),q.random(k)*1500+500,np.tile([215,190,255],(k,1))),462,2.2),1.1)
    lum('grb',web(463,6,np.exp(-((np.sqrt(X**2+(Y*1.15)**2)*(1+w*.1)-.84)/.05)**2)*1.6,(90,120,220),(200,220,255),1.4)+pts(9,lambda q,k:(lambda t:(.84*np.cos(t),.73*np.sin(t)))(np.arange(k)/k*6.283+q.normal(0,.15,k))+(np.full(k,9000.),np.tile([160,220,255],(k,1))),464,4.5),1.2);lum('herc',web(465,5.4,np.clip(1.15-np.sqrt((X*.92)**2+(Y*1.25+.2*np.sin(X*4))**2)*1.15+w*1.3,0,1),(255,150,90),(255,245,215),1.7),1.15)
@t
def late():
    n=Ns(471);r=np.sqrt(X**2+Y**2);an=np.arctan2(Y,X);v=n.f(X*6,Y*6,X*0,6);im=0
    for (a,q,ro,c,w) in((.86,.62,.5,(80,200,190),.05),(.66,.55,-.5,(255,110,90),.06),(.5,.8,.2,(120,235,190),.05),(.33,.7,1.2,(255,190,120),.05),(.95,.93,0,(60,110,200),.03)):
        u,z=X*np.cos(ro)+Y*np.sin(ro),(-X*np.sin(ro)+Y*np.cos(ro))/q;d=np.sqrt(u**2+z**2);im=im+np.array(c,float)*((np.exp(-((d-a)/w)**2)*1.5+np.clip(a-d,0,1)*.35)*(.5+v))[...,None]
    lum('cateye',im+np.array([240,250,255])*(np.exp(-(r/.02)**2)*6)[...,None],1.05)
    n=Ns(473);v=n.f(X*4,Y*4,X*0,5);s=pts(5200,lambda q,k:(lambda t,d:(d*np.cos(t),d*np.sin(t)*.72))(q.random(k)*6.283,np.clip(q.normal(.72,.17,k),0,.98))+(q.random(k)**5*50+4,np.where(q.random((k,1))<.25,[[255,205,160]],[[150,200,255]]).astype(float)),474,.9);d=np.sqrt(X**2+(Y/.72)**2);lum('oort0',np.array([60,90,190])*(np.exp(-((d-.72)/.2)**2)*v*1.1)[...,None]+s+np.array([255,215,140])*(np.exp(-(r/.02)**2)*6+np.exp(-r/.07)*.9)[...,None],1.1)
@t
def late2():
    def tri(r,n,w):
        a=np.arctan2(Y+.02,X);q=np.minimum.reduce([np.abs(np.angle(np.exp(1j*(a-t-(w-.5)*1.6)))) for t in(.5,2.6,4.7)]);return np.clip(1.02-r*1.15+(w-.5)*.9,0,1)**1.1*(1-.93*np.exp(-(q*np.maximum(r,.12)/.055)**2))*1.6
    cloudy('trifid',481,[((255,70,120),.30,1.2),((255,140,160),.44,1.)],tri,160)
    n=Ns(483);w=n.f(X*2+5,Y*2+5,X*0+1,5)-.5;m=np.clip(1-np.hypot((X+.12+w*.5)/.62,(Y+.18+w*.6)/.6),0,1)**.6+np.clip(1-np.hypot((X-.18+w*.4)/.24,(Y-.45+w*.3)/.42),0,1)**.6*.9;v=n.f(X*3+w*2,Y*3+w*2,X*0+4,7);lum('namer',np.array([255,64,58])*(m*v*1.9)[...,None]+np.array([255,170,120])*(m*np.clip(v-.5,0,1)*4)[...,None]+pts(260,lambda q,k:(q.normal(0,.45,k),q.normal(0,.45,k),q.random(k)**7*120+4,np.tile([220,230,255],(k,1))),484,1.1),1.2)
    def two(q,k):
        c=q.random(k)<.5;d=np.abs(q.normal(0,.19,k));t=q.random(k)*6.283;return np.where(c,-.4,.4)+d*np.cos(t),np.where(c,.1,-.1)+d*np.sin(t),q.random(k)**5*520+18,np.where(q.random((k,1))<.1,[[255,170,110]],[[190,212,255]]).astype(float)
    a=pts(700,two,485,1.5);lum('dclus',a+cv2.GaussianBlur(a,(0,0),16)*1.6+np.array([60,80,180])*((np.exp(-((X+.4)**2+(Y-.1)**2)/.09)+np.exp(-((X-.4)**2+(Y+.1)**2)/.09))*.5)[...,None],1.1)
for k in(sys.argv[1:] or T):T[k]()
