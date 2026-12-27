"""全景的空气：沿视线一段段积雾，坑里有两层云，光从上面斜着进来"""
import cv2,numpy as np,sys,math
D=sys.argv[1];a=cv2.imread(D+'/c.png')[...,:3].astype(np.float32)/255;z=cv2.imread(D+'/z.png',-1)[...,0].astype(np.float32)/65535*400;h,w=z.shape;R=np.random.default_rng(3);Y,X=np.mgrid[0:h,0:w].astype(np.float32)
f=25/36*w;p=math.radians(81-90);yw=math.radians(1);dx=(X-w/2)/f;dz=-(Y-h/2)/f;dy=np.ones_like(dx);n=np.sqrt(dx*dx+1+dz*dz);dx,dy,dz=dx/n,dy/n,dz/n;dy,dz=dy*math.cos(p)-dz*math.sin(p),dy*math.sin(p)+dz*math.cos(p);cx,cy_,cz=-.6,-8.6,3.7
N=sum(cv2.resize(R.random((2**i*3,2**i*3),np.float32),(512,512),interpolation=cv2.INTER_CUBIC)/2**i for i in range(6))/1.97
def ns(x,y,s):return cv2.remap(N,((x/s)%1*511).astype(np.float32),((y/s)%1*511).astype(np.float32),cv2.INTER_LINEAR)
T=np.ones_like(z);acc=np.zeros((h,w,3),np.float32);prev=np.zeros_like(z);far=np.minimum(z,330)
for i in range(44):
    s=far*((i+1)/44)**1.6;ds=s-prev;m=(s+prev)/2;prev=s;x,y,q=cx+dx*m,cy_+dy*m,cz+dz*m;r=np.hypot(x,y-100);inp=np.clip((92-r)/10,0,1)
    k=ns(x+200,y+90,170);k2=ns(x*1+90-q*.6,y+300,120)
    d=.0030+inp*(.0045*np.clip((-q)/90,0,1)+.020*np.exp(-((q+44+9*(k-.5)*2)/5.2)**2)*np.clip((k-.42)*3.4,0,1)+.045*np.exp(-((q+72+12*(k2-.5)*2)/9)**2)*np.clip((k2-.34)*3,0,1)+.05*np.clip((-q-88)/30,0,1))
    li=np.clip(1+q/105,0.06,1.12)[...,None]*(np.float32([.47,.40,.28]))+np.float32([.10,.080,.050]);sh=(.72+.55*np.clip(ns(x*.55+q*.75+400,y*.35+100,150)*2.3-.75,0,1))[...,None];t=np.exp(-d*ds);acc+=(T*(1-t))[...,None]*li*sh;T*=t
o=a*T[...,None]+acc
sky=(z>325)[...,None];s=np.clip(Y/h*2.6,0,1)[...,None];c=np.float32([.50,.42,.30])*(1-s)+np.float32([.62,.55,.42])*s;cl=np.clip((ns(X*1.2,Y*3.2,1500)-.45)*2.2,0,1)[...,None];c=c*(1-.35*cl)+np.float32([.74,.68,.55])*.35*cl;o=np.where(cv2.GaussianBlur(sky.astype(np.float32),(0,0),.8)[...,None]>.5,c*1.04,o)
b=cv2.GaussianBlur(np.maximum(0,o-.80),(0,0),30);o+=b*.8;b=cv2.GaussianBlur(np.maximum(0,o-.85),(0,0),6);o+=b*.4
v=1-.55*(((X/w-.5)/.78)**2+((Y/h-.46)/.80)**2);o*=np.clip(v,0,1)[...,None];l=(o@np.float32([.11,.59,.30]))[...,None];o=l+(o-l)*.96;o=np.clip(o,0,1);o=o+(o*o*(3-2*o)-o)*.50;o+=R.normal(0,.011,(h,w,1)).astype(np.float32);cv2.imwrite(D+'/vista.jpg',(np.clip(o,0,1)*255).astype(np.uint8),[1,93])
