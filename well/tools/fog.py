"""雾、光柱、浮尘、颗粒：python3 fog.py 目录"""
import cv2,numpy as np,sys
D=sys.argv[1];a=cv2.imread(D+'/c.png')[...,:3].astype(np.float32)/255;z=cv2.imread(D+'/z.png',-1)[...,0].astype(np.float32)/65535*45;h,w=z.shape;Y,X=np.mgrid[0:h,0:w].astype(np.float32);R=np.random.default_rng(3)
f=1-np.exp(-np.maximum(0,z-12.5)/15);n=sum(cv2.resize(R.random((3*2**i,5*2**i),np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/2**i for i in range(5))/1.94
f=np.clip(f*(.72+.55*n),0,1)[...,None];up=np.clip(1-Y/h,0,1)[...,None];col=np.float32([.33,.29,.20])*(.22+.95*up**1.4)+np.float32([.12,.10,.06]);o=a*(1-f*.86)+col*f*.95
# 上面照下来的光柱
g=np.zeros((h,w),np.float32)
for cx,k,s,p in((.62,.10,.050,.34),(.70,.15,.030,.22),(.52,.04,.028,.20)):
    c=cx*w+(Y-0)*(k-.12)*.9;g+=p*np.exp(-((X-c)/(s*w*(1+Y/h*.9)))**2)
g*=np.clip(1.05-Y/h,0,1)**.8*np.clip((z-11)/9,0.12,1);o+=(g[...,None]*np.float32([.92,.88,.66]))
b=cv2.GaussianBlur(np.maximum(0,o-.62),(0,0),26);o+=b*1.3;b=cv2.GaussianBlur(np.maximum(0,o-.8),(0,0),7);o+=b*.5
for _ in range(240):
    x,y=R.integers(0,w),R.integers(0,h);r=R.choice([1,1,1,2]);q=.10+.4*R.random();p=o[max(0,y-r):y+r+1,max(0,x-r):x+r+1];p+=q*np.float32([.7,.75,.7])*(.25+g[y,x]*2)
o=cv2.GaussianBlur(o,(0,0),.6);v=1-.62*(((X/w-.52)/.72)**2+((Y/h-.5)/.72)**2);o*=np.clip(v,0,1)[...,None];l=(o@np.float32([.11,.59,.30]))[...,None];o=l+(o-l)*.92;o+=R.normal(0,.013,(h,w,1)).astype(np.float32);cv2.imwrite(D+'/well.jpg',(np.clip(o,0,1)*255).astype(np.uint8),[1,93])
