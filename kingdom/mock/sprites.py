"""样图用的小人：去白边，给国王画王冠和披风 → /tmp/km/sp/"""
import cv2,numpy as np,os
os.makedirs('/tmp/km/sp',exist_ok=True)
def rd(f):return cv2.imread(f,-1)
def clean(a,e):
    # 白边：从透明处往里，30 像素内发白发灰的全吃掉
    al=cv2.erode(np.pad((a[...,3]>120).astype(np.uint8),6),np.ones((9,9),np.uint8))[6:-6,6:-6]>0;d=cv2.distanceTransform(np.pad(al,1).astype(np.uint8),cv2.DIST_L2,5)[1:-1,1:-1];w=(a[...,:3].min(2)>118)&(a[...,:3].max(2).astype(int)-a[...,:3].min(2)<62)&(d<26)
    k=np.ones((3,3),np.uint8);out=(~al).astype(np.uint8)
    for _ in range(34):out=out|(cv2.dilate(out,k)&w.astype(np.uint8))
    a[...,3]=np.where(out>0,0,255).astype(np.uint8);e=2
    # 只留最大的一块
    n,lb,st,_=cv2.connectedComponentsWithStats((a[...,3]>0).astype(np.uint8));k2=1+st[1:,4].argmax();a[...,3]=np.where(lb==k2,a[...,3],0)
    al=a[...,3];k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,)*2);al=cv2.erode(np.pad(al,e),k)[e:-e,e:-e];a[...,3]=cv2.GaussianBlur(al,(0,0),.9);
    # 透明处填上旁边的颜色，缩小时不冒白边
    m=(a[...,3]<200).astype(np.uint8);a[...,:3]=cv2.inpaint(a[...,:3],cv2.dilate(m,np.ones((3,3),np.uint8))&(cv2.distanceTransform(m,cv2.DIST_L2,5)<9).astype(np.uint8),3,cv2.INPAINT_TELEA);return a
for n,e in(('archer',7),('shield',7),('kn',7),('mg',7),('naiwa',6)):cv2.imwrite(f'/tmp/km/sp/{n}.png',clean(rd(f'brawl/img/{n}.webp'),e))
a=rd('promo/adventure/nw.png');H,W=a.shape[:2];P=260;c=np.zeros((H+P,W+500,4),np.float32);c[P:,250:250+W]=a.astype(np.float32);S=2
def poly(pts,col,sh=None):
    global c
    m=np.zeros(c.shape[:2],np.float32);cv2.fillPoly(m,[np.int32(pts)],1,cv2.LINE_AA);return cv2.GaussianBlur(m,(0,0),1.2)
def put(m,col,under=0):
    global c
    col=np.asarray(col,np.float32)
    if col.ndim==1:col=np.broadcast_to(col,c.shape[:2]+(3,))
    al=c[...,3]/255
    if under:n=al+m*(1-al);c[...,:3]=(c[...,:3]*al[...,None]+col*(m*(1-al))[...,None])/np.maximum(n,1e-4)[...,None];c[...,3]=n*255
    else:n=m+al*(1-m);c[...,:3]=(col*m[...,None]+c[...,:3]*(al*(1-m))[...,None])/np.maximum(n,1e-4)[...,None];c[...,3]=n*255
yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]].astype(np.float32)
al=c[...,3]>128;rows=lambda y:np.where(al[y])[0]
hx=rows(P+90);x0,x1=hx.min(),hx.max();y=P+100;cx=(x0+x1)/2;w=(x1-x0)*.62
# 披风，从脖子往后甩
nb=rows(P+620).min();cape=[(nb+120,P+500),(nb-30,P+640),(nb-150,P+1050),(nb-215,P+1500),(nb-60,P+1560),(nb+90,P+1480),(nb+200,P+1000)]
m=poly(cape,0);f=.75+.25*np.sin((xx*.9-yy*.18)/26);col=np.stack([38*f+8,30*f+6,176*f+10],-1);put(m,col,1)
# 王冠
b=y-44;h=190;pt=[(cx-w,b)];
for i in range(5):t=(i+.5)/5;pt+=[(cx-w*1.08+2.16*w*(i+.5)/5,b-h*(1 if i%2==0 else .82))]+([(cx-w+2*w*(i+1)/5,b-h*.42)] if i<4 else [])
pt+=[(cx+w,b),(cx,b+34)];m=poly(pt,0);g=np.clip((xx-cx)/w,-1,1);l=.62+.38*np.cos((g-.35)*1.7)+.10*np.sin(yy/9);put(m,np.stack([70*l,190*l,248*l],-1))
for i in range(5):q=np.zeros(c.shape[:2],np.float32);cv2.circle(q,(int(cx-w*1.08+2.16*w*(i+.5)/5),int(b-h*(1 if i%2==0 else .82))),17,1,-1,cv2.LINE_AA);put(q,(150,225,255))
for i,k in enumerate((-.55,0,.55)):q=np.zeros(c.shape[:2],np.float32);cv2.circle(q,(int(cx+k*w),int(b-34+10*(1-abs(k)))),19,1,-1,cv2.LINE_AA);put(q,((60,40,200),(190,120,40),(60,40,200))[i])
cv2.imwrite('/tmp/km/sp/king.png',np.clip(cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),0,255).astype(np.uint8))

# 纸雕用：外面留一圈白纸边
for n in('king','archer','shield','kn','mg','naiwa'):
    a=cv2.imread(f'/tmp/km/sp/{n}.png',-1);H,W=a.shape[:2];p=int(H*.03);a=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_CONSTANT,value=(0,0,0,0));al=a[...,3:]/255.;k=int(H*.018)*2+1;w=cv2.GaussianBlur(cv2.dilate(a[...,3],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))),(0,0),1.2)
    c=a[...,:3]*al+np.array([236,244,250])*(1-al);cv2.imwrite(f'/tmp/km/sp/{n}_w.png',np.dstack([c,w]).astype(np.uint8))
