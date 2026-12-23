"""糊的角色重做成清楚的：去旧描边 → 高质量放大 → 轮廓抹平 → 重描一圈干净白边。python3 brawl/tools/crisp.py"""
import cv2,numpy as np,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));K=np.ones((3,3),np.uint8);H=1000
def strip(a,n=40,extra=2):
    b,g,r=[a[...,i].astype(int) for i in range(3)];mn=np.minimum(np.minimum(r,g),b);mx=np.maximum(np.maximum(r,g),b);rim=((mn>172)&(mx-mn<40))|((r>g+22)&(b>g+34))
    out=np.pad((a[...,3]<90)|((r>g+55)&(b>g+70)),1,constant_values=True);R=np.pad(rim,1)
    for i in range(n):
        q=cv2.dilate(out.astype(np.uint8),K)>0;out=q if i<extra else out|(q&R)
    al=np.where(out[1:-1,1:-1],0,255).astype(np.uint8);m,l,st,_=cv2.connectedComponentsWithStats((al>0).astype(np.uint8));al[(l>0)&(st[l,4]<400)]=0;return al
def up(a,al,h,sharp=.55):
    s=h/a.shape[0];w=round(a.shape[1]*s);rgb=a[...,:3].astype(np.float32)
    # 边上的颜色先往外抹，放大时不会带进旧描边
    m=cv2.erode(al,K);ip=cv2.inpaint(a[...,:3],((m<255)&(cv2.dilate(al,np.ones((13,13),np.uint8))>0)).astype(np.uint8)*255,4,cv2.INPAINT_TELEA)
    big=cv2.resize(ip,(w,h),interpolation=cv2.INTER_LANCZOS4).astype(np.float32);bl=cv2.GaussianBlur(big,(0,0),1.6);big=np.clip(big+(big-bl)*sharp,0,255)
    A=cv2.resize(al,(w,h),interpolation=cv2.INTER_CUBIC);A=cv2.GaussianBlur(A,(0,0),2.4).astype(np.float32);A=np.clip((A-108)/40,0,1);return big,A
def outline(big,A,wd=9,pad=16):
    big=cv2.copyMakeBorder(big,pad,pad,pad,pad,cv2.BORDER_REPLICATE);A=cv2.copyMakeBorder(A,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0)
    d=cv2.distanceTransform((A<.5).astype(np.uint8),cv2.DIST_L2,5);d=cv2.GaussianBlur(d,(0,0),1.6);W=np.clip(wd+.5-d,0,1);D=np.clip(wd+3-d,0,1)
    c=np.array([62,30,44],np.float32)*np.ones_like(big);c=c*(1-W[...,None])+255*W[...,None];c=c*(1-A[...,None])+big*A[...,None];al=np.maximum(D,A);return np.dstack([c,al*255]).astype(np.uint8)
def save(n,o):
    ys,xs=np.where(o[...,3]>8);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];s=960/o.shape[0];o=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);cv2.imwrite(f'brawl/img/{n}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,90]);print(n,o.shape,os.path.getsize(f'brawl/img/{n}.webp')//1024,'KB');return o
O=[]
for n,src in(('bishop','img/e_v_bishop.webp'),('general','img/e_v_general_f.webp')):
    a=cv2.imread(src,-1);al=strip(a);O.append(save(n,outline(*up(a,al,H))))
a=cv2.imread('shengsi/assets/sp/hero_hd.webp',-1);al=strip(a,12,8);big,A=up(a,al,H,.7);h,w=big.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32)
hsv=cv2.cvtColor(big.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32);hue,sat,val=hsv[...,0],hsv[...,1],hsv[...,2]
skin=np.clip((sat-70)/50,0,1)*np.clip(1-np.abs(hue-24)/9,0,1)**.5*np.clip((val-90)/60,0,1);skin=cv2.GaussianBlur(np.clip(skin*1.6,0,1),(0,0),1)
eye=np.zeros((h,w),np.float32);t=((hue>31)|(sat<70)|(val<110))&(Y<h*.24)&(A>.9);m,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(t.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)))
for i in range(1,m):
    x,y,ww,hh,ar=st[i]
    if ar>300 and ww<w*.3 and y>h*.03:cv2.ellipse(eye,(int(x+ww/2),int(y+hh/2)),(int(ww/2)+3,int(hh/2)+3),0,0,360,1,-1)
keep=np.maximum(cv2.GaussianBlur(eye,(0,0),1.6),np.where(Y<h*.3,1-skin,0))
u=np.clip((Y+(X-w/2)*-.18)/h,0,1);xs=[0,.17,.34,.5,.66,.82,1];cs=np.array([[70,214,255],[92,226,150],[232,214,70],[255,150,84],[238,104,176],[190,110,255],[150,96,255]],np.float32);C=np.dstack([np.interp(u,xs,cs[:,i]) for i in range(3)]).astype(np.float32)
sh=val/np.maximum(cv2.GaussianBlur(val*A,(0,0),90)/np.maximum(cv2.GaussianBlur(A,(0,0),90),.05),1);lum=np.clip(.30+.70*(val/np.percentile(val[A>.9],92)),0,1.12)*np.clip(sh,.7,1.12);R=C*lum[...,None];hi=np.clip((val-np.percentile(val[A>.9],80))/40,0,1)*.22*(255-sat)/200;R=R+(255-R)*np.clip(hi,0,.3)[...,None]
O.append(save('rainbow',outline(np.clip(R*(1-keep[...,None])+big*keep[...,None],0,255),A)))
def V(o):k=o[...,3:]/255.;return (np.full(o.shape[:2]+(3,),(70,110,60),np.uint8)*(1-k)+o[...,:3]*k).astype(np.uint8)
cv2.imwrite('/tmp/yz/new3.png',np.hstack([V(o) for o in O]))
