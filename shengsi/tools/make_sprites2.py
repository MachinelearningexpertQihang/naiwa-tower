"""第三关、隐藏关的像素素材：岩甲守卫（v_brock）、茶杯精（v_cup）、雾山遗迹背景"""
import numpy as np, cv2
from PIL import Image
src=open('/home/claude/shengsi/tools/make_sprites.py').read()
exec(src.split('# ---------- 主角')[0])
def unwhite(a,ymin=0,minpx=400):
    rgb=a[...,:3].astype(int);H=a.shape[0]
    lite=(rgb.min(2)>185)&((rgb.max(2)-rgb.min(2))<45)&(a[...,3]>0)
    n,lab,st,_=cv2.connectedComponentsWithStats(lite.astype(np.uint8))
    for i in range(1,n):
        if st[i,4]>=minpx and st[i,1]+st[i,3]>ymin*H:a[lab==i,3]=0
    a[...,3]=cv2.morphologyEx(a[...,3],cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    return a
rk=unwhite(load_clean('v_brock',10),.7,150);save(pixelize(rk,150,colors=26),'boss3')
cp=unwhite(load_clean('v_cup',10),0,800);save(pixelize(cp,120,colors=22),'boss4')
bg=Image.open('/mnt/user-data/uploads/6a90f5f7-image.png').convert('RGB')
bw,bh=bg.size;bg=bg.crop((0,0,bw,int(bh*.92))).resize((480,270),Image.Resampling.BOX).quantize(40,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
bg.save(OUT+'/bg/fog.png');print('fog bg ok')
