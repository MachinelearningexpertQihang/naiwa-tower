"""大远景加空气：按真实距离起雾、积云、挡得住的光柱、光晕。python3 tools/vast_fog.py 目录 层号…"""
import cv2,numpy as np,sys,json,os
from PIL import Image
D=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__))
# hz 远处的雾色 top 天顶 bot 底下 sun 光色 d 雾多浓 lo 贴地云多厚
P={2:dict(hz=(.30,.31,.46),top=(.16,.17,.30),bot=(.13,.20,.26),sun=(.70,.64,.86),d=185,lo=.8,sat=1.0),
3:dict(hz=(.60,.48,.36),top=(.27,.34,.45),bot=(.40,.42,.46),sun=(.92,.68,.40),d=225,lo=1.1,sat=.95),
4:dict(hz=(.34,.44,.32),top=(.42,.50,.30),bot=(.07,.17,.15),sun=(.80,.80,.50),d=235,lo=.5,sat=.95),
5:dict(hz=(.38,.42,.52),top=(.13,.15,.23),bot=(.17,.19,.26),sun=(.86,.92,1.0),d=190,lo=1.0,sat=.8),
6:dict(hz=(.62,.38,.18),top=(.30,.18,.11),bot=(.26,.15,.09),sun=(1.0,.74,.38),d=185,lo=.7,sat=1.0),
8:dict(hz=(.055,.17,.23),top=(.07,.20,.27),bot=(.012,.035,.055),sun=(.36,.74,.84),d=175,lo=.6,sat=1.0),
7:dict(hz=(.17,.26,.35),top=(.30,.44,.54),bot=(.04,.06,.10),sun=(.66,.88,1.0),d=230,lo=.9,sat=.9)}
B=lambda c:np.float32(c[::-1])
for n in map(int,sys.argv[2:]):
    p=P[n];I=json.load(open(f'{D}/v{n}.json'));a=cv2.imread(f'{D}/c{n}.png',-1).astype(np.float32)/(65535 if cv2.imread(f'{D}/c{n}.png',-1).dtype==np.uint16 else 255);h,w=a.shape[:2];zi=cv2.imread(f'{D}/z{n}.png',-1).astype(np.float32)/65535;al=a[...,3:];z=np.where(al[...,0]>.02,zi[...,2]/np.maximum(zi[...,3],1e-3)*500,900.);z=np.clip(z,1,900)
    R=np.random.default_rng(n);Y,X=np.mgrid[0:h,0:w].astype(np.float32);u=Y/h;v=X/w;sx,sy=I['sun'][0],1-I['sun'][1]
    def nz(sx_,sy_,o=6,s=0):return sum(cv2.resize(R.random((max(2,int(2**i*sy_)),max(2,int(2**i*sx_))),np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/2**i for i in range(o))/(2-2/2**o)
    rs=np.hypot((v-sx)*1.78,u-sy);g=np.exp(-(rs/.40)**2)*.30+np.exp(-(rs/.13)**2)*.26
    hz=B(p['hz']);q=np.clip(u/max(.05,min(.95,sy)),0,1)[...,None]**1.2;dn=np.clip((u-sy)/(1-sy+1e-3),0,1)[...,None];sky=B(p['top'])*(1-q)+hz*q;sky=sky*(1-dn)+B(p['bot'])*dn*.6+hz*dn*.4 if n!=7 else sky*(1-dn)+B(p['bot'])*dn
    N1=nz(3,5);cl=np.clip((N1-.46)*3.2,0,1)*np.clip(1.3-u*1.3,0,1);air=sky*(1-.30*cl[...,None])+B(p['sun'])*(g*(.72+.5*(N1-.5)))[...,None]                                   # 天和光
    f=1-np.exp(-(z/p['d'])**1.35);f=np.clip(f,0,.965)
    N2=nz(4,9);N3=nz(5,14);low=np.clip((u-.52)*2.4,0,1)*np.clip((N2-.34)*2.6,0,1)*np.clip((z-40)/120,0,1)*p['lo'];f=np.clip(1-(1-f)*(1-np.clip(low,0,.94)),0,1)                 # 低处一团团的云，盖住脚
    c=a[...,:3];l=c.max(-1,keepdims=True);em=np.clip((l-.80)*5,0,1)*(cv2.erode(al,np.ones((3,3)))[...,None]>.98);gr=c.mean(-1,keepdims=True);c=gr+(c-gr)*p['sat'];c=c*1.05
    fc=air*(1-.10*N3[...,None]);o=c*(1-f[...,None])+fc*f[...,None];o=o*al+air*(1-al);o+=em*c*(1-f[...,None]*.55)*.8
    # 光柱：把「没被挡住的天」从太阳往外拖
    s=4;m=cv2.resize((np.clip((z-250)/300,0,1)*(1-al[...,0]*.55)*g*2.2+em[...,0]*.0).astype(np.float32),(w//s,h//s),interpolation=cv2.INTER_AREA);acc=np.zeros_like(m);W_=0;hs,ws=m.shape;yy,xx=np.mgrid[0:hs,0:ws].astype(np.float32);cx,cy=sx*ws,sy*hs
    for i in range(70):t=1-i/70*.86;k=.968**i;acc+=cv2.remap(m,cx+(xx-cx)*t,cy+(yy-cy)*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*k;W_+=k
    acc=cv2.resize(cv2.GaussianBlur(acc/W_,(0,0),1.6),(w,h),interpolation=cv2.INTER_CUBIC);o+=B(p['sun'])*(acc*1.05*(.6+.8*N2))[...,None]
    b=np.maximum(0,o-.80);sm=cv2.resize(b,(w//4,h//4),interpolation=cv2.INTER_AREA)
    for sg,k in((2.5,.35),(9,.25),(30,.22)):o+=cv2.resize(cv2.GaussianBlur(sm,(0,0),sg*w/2200),(w,h))*k
    bl=cv2.resize(cv2.GaussianBlur(cv2.resize((em*c).astype(np.float32),(w//2,h//2),interpolation=cv2.INTER_AREA),(0,0),4*w/2200),(w,h));o+=bl*1.3
    o=o/(1+np.maximum(0,o-.70)*.75);o=np.clip(o,0,1);o=o+(o*o*(3-2*o)-o)*.45;o*=np.clip(1.04-.42*(((v-.5)/.75)**2+((u-.48)/.82)**2),0,1.04)[...,None];o+=R.normal(0,.007,(h,w,1)).astype(np.float32)
    x=(np.clip(o,0,1)*255).astype(np.uint8);cv2.imwrite(f'/tmp/vast{n}.jpg',x,[1,92])
    if len(sys.argv)>2 and w>1500:Image.fromarray(x[...,::-1]).save(H+f'/../a/far{n}.webp',quality=80,method=5);print(n,os.path.getsize(H+f'/../a/far{n}.webp')//1024,'KB')
