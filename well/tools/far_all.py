"""每层远景三张叠成一张，越远越淡：python3 tools/far_all.py 渲染目录 层号…"""
import cv2,numpy as np,sys,os
from PIL import Image
D=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__))
# 雾色、天顶色、光团色、光团位置、每层雾多重、暗部压色
P={2:dict(hz=(.29,.31,.35),top=(.18,.20,.26),gl=(.24,.22,.20),at=(.56,.30),f=(.78,.56,.30),mist=.75),
3:dict(hz=(.55,.50,.44),top=(.25,.30,.37),gl=(.38,.27,.15),at=(.66,.42),f=(.80,.58,.30),mist=.95),
4:dict(hz=(.27,.36,.34),top=(.36,.46,.42),gl=(.30,.30,.18),at=(.44,.05),f=(.80,.60,.34),mist=.8),
5:dict(hz=(.40,.41,.46),top=(.17,.18,.25),gl=(.26,.27,.28),at=(.30,.22),f=(.80,.60,.36),mist=.95),
6:dict(hz=(.47,.35,.25),top=(.38,.27,.20),gl=(.36,.22,.08),at=(.52,.50),f=(.80,.58,.30),mist=.55),
7:dict(hz=(.13,.18,.24),top=(.05,.07,.12),gl=(.10,.17,.20),at=(.50,.62),f=(.78,.54,.26),mist=.7)}
B=lambda c:np.float32(c[::-1])
for n in map(int,sys.argv[2:]):
    p=P[n];L=[cv2.imread(f'{D}/far{n}{k}_b.png',-1) for k in(2,1,0)];h,w=L[0].shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);u=Y/h;R=np.random.default_rng(n)
    N=sum(cv2.resize(R.random((2**i*2,2**i*4),np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/2**i for i in range(6))/1.97
    hz=B(p['hz']);gx=np.exp(-((X/w-p['at'][0])/.30)**2-((u-p['at'][1])/.36)**2);G=gx[...,None]*B(p['gl'])
    q=(np.clip(u*1.35,0,1)**.8)[...,None];o=B(p['top'])*(1-q)+hz*q+G;o*=(1+(N-.5)*.55*(1-u*.6))[...,None]          # 天上有一团团的云
    ang=np.arctan2(X/w-p['at'][0],(u-p['at'][1]+.35)*.6);rs=cv2.resize(R.random((1,46),np.float32),(1024,1),interpolation=cv2.INTER_CUBIC)[0];ray=np.interp(ang,np.linspace(-1.6,1.6,1024),rs)*np.exp(-((ang)/.75)**2)*np.clip(u-p['at'][1]+.2,0,1)*np.exp(-u*.9)
    for i,a in enumerate(L):
        c=a[...,:3].astype(np.float32)/255;al=a[...,3:].astype(np.float32)/255;f=p['f'][i];mx=c.max(-1,keepdims=True);lit=np.clip((mx-.70)*4,0,1)*al
        c=c*1.15;g=c.mean(-1,keepdims=True);c=g+(c-g)*.72;fog=hz*(1.08-.25*(1-u))[...,None]+G*.75;c=c*(1-f)+fog*f+lit*c*(1-f*.4)*.6
        glow=cv2.GaussianBlur(cv2.resize(lit*c,(w//4,h//4),interpolation=cv2.INTER_AREA),(0,0),[2.5,4,6][i]);o=o*(1-al)+c*al+cv2.resize(glow,(w,h))*1.6
        o+=(ray*[.10,.08,.05][i])[...,None]*(B(p['gl'])/max(p['gl']))
        m=np.clip((N-.36)*1.9,0,1)*np.clip((u-[.50,.58,.70][i])*2.8,0,1)*p['mist'];o=o*(1-m[...,None]*.8)+(hz*1.08+G*.4)*m[...,None]*.8;N=np.roll(N[:,::-1],w//3,1)
    o*=np.clip(1-.36*(((X/w-.5)/.72)**2+((u-.48)/.85)**2),0,1)[...,None];o+=R.normal(0,.006,(h,w,1)).astype(np.float32)
    x=(np.clip(o,0,1)*255).astype(np.uint8);f=H+f'/../a/far{n}.webp';Image.fromarray(x[...,::-1]).save(f,quality=82,method=5);cv2.imwrite(f'/tmp/far{n}.jpg',x);print(n,os.path.getsize(f)//1024,'KB')
