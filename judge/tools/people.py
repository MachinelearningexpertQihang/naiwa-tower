"""剪下来：四周留一圈毛糙的白纸边 → art/p/角色_神情.webp"""
import glob,os,numpy as np,cv2,sys
os.makedirs(os.path.dirname(__file__)+'/../art/p',exist_ok=True)
rng=np.random.default_rng(5);tot=0
for f in sorted(glob.glob('/tmp/jd/t_*.png')):
    a=cv2.imread(f,-1).astype(np.float32);h,w=a.shape[:2];P=30;A=np.zeros((h+P,w+2*P,4),np.float32);A[P:,P:P+w]=a
    al=A[...,3]/255;solid=cv2.GaussianBlur((al>.62).astype(np.float32),(0,0),1);solid=cv2.morphologyEx((solid>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    d=cv2.distanceTransform(1-solid,cv2.DIST_L2,5);n=cv2.resize(rng.random((h//16+2,w//16+2)).astype(np.float32),(w+2*P,h+P),interpolation=cv2.INTER_CUBIC);n2=cv2.resize(rng.random((h//5,w//5)).astype(np.float32),(w+2*P,h+P));e=np.clip(8+n*7+n2*2.5-d,0,1)
    # 白边里面抠出来的胡子也留着
    paper=np.stack([np.full_like(al,232),np.full_like(al,242),np.full_like(al,247)],-1)+((n2-.5)*10)[...,None]
    o=np.zeros_like(A);al2=al*np.clip(e*1.0+0,0,1);o[...,:3]=A[...,:3]*al2[...,None]+paper*(1-al2[...,None]);o[...,3]=e*255
    H=600;o=np.clip(o,0,255).astype(np.uint8);ys,xs=np.where(o[...,3]>9);x0,x1=max(0,xs.min()-2),min(o.shape[1],xs.max()+3)
    # 每张都按同一个画幅，切换神情不跳
    o=cv2.resize(o,(int(o.shape[1]*H/o.shape[0]),H),interpolation=cv2.INTER_AREA)
    q=os.path.dirname(__file__)+'/../art/p/'+os.path.basename(f)[2:-4]+'.webp';cv2.imwrite(q,o,[cv2.IMWRITE_WEBP_QUALITY,84]);tot+=os.path.getsize(q)
print(len(glob.glob('/tmp/jd/t_*.png')),'张',tot//1024,'KB')
