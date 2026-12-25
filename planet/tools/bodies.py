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
for k in(sys.argv[1:] or T):T[k]()
