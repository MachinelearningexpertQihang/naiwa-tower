"""/tmp/catb/*.png → art/s*.webp（坐着）s*h（笑）u*（拿杆站着）"""
import cv2,glob,os,numpy as np
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));n=0
for f in sorted(glob.glob('/tmp/catb/*.png')):
    a=cv2.imread(f,-1).astype(np.float32);k=a[...,3:]/255;a[...,:3]*=k;b=os.path.basename(f)[:-4];w,h=(456,600) if b[0]=='s' else (456,816);a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);k=a[...,3:]/255;a[...,:3]=np.where(k>.004,a[...,:3]/np.maximum(k,.004),0);a=np.clip(a,0,255).astype(np.uint8);o=f'{H}/art/{b}.webp';cv2.imwrite(o,a,[cv2.IMWRITE_WEBP_QUALITY,82]);n+=os.path.getsize(o)
print(n//1024,'KB')
