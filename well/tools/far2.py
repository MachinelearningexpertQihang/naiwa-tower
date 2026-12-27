"""把三层菌林远景叠成一张，越远越淡：python3 tools/far2.py 渲染目录"""
import cv2,numpy as np,sys,os
D=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));L=[cv2.imread(f'{D}/far2{k}_b.png',-1) for k in(2,1,0)];h,w=L[0].shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);u=Y/h
R=np.random.default_rng(5);N=sum(cv2.resize(R.random((2**i*3,2**i*3),np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/2**i for i in range(6))/1.97
hz=np.float32([.40,.30,.27]);o=(np.float32([.30,.21,.19])*(1-u)[...,None]+np.float32([.36,.30,.24])*u[...,None])
gx=np.exp(-((X/w-.56)/.34)**2-((u-.30)/.42)**2)[...,None];o+=gx*np.float32([.26,.22,.22])
for i,a in enumerate(L):
    c=a[...,:3].astype(np.float32)/255;al=a[...,3:].astype(np.float32)/255;f=[.74,.52,.27][i];lit=np.clip((c.max(-1,keepdims=True)-.72)*4,0,1)*(c[...,2:3]>c[...,:1]*1.25)
    fog=hz*(.75+.5*(1-u))[...,None]+gx*.10;c=c*(1-f)+fog*f+lit*np.float32([.10,.30,.55])*(1-f*.5);b=cv2.GaussianBlur(lit*np.float32([.10,.34,.70])*al,(0,0),[7,9,12][i]);o=o*(1-al)+c*al+b*1.5
    m=np.clip((N-.42)*2.2,0,1)*np.clip((u-[.55,.62,.72][i])*3.2,0,1);o=o*(1-m[...,None]*.75)+hz*1.05*m[...,None]*.75
o*=np.clip(1-.42*(((X/w-.5)/.72)**2+((u-.45)/.8)**2),0,1)[...,None];cv2.imwrite('/tmp/far2.png',(np.clip(o,0,1)*255).astype(np.uint8));from PIL import Image
Image.open('/tmp/far2.png').save(H+'/../a/far2.webp',quality=82,method=5);print(os.path.getsize(H+'/../a/far2.webp')//1024,'KB')
