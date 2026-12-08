"""第二章（冰火群岛）素材：雪王 v_snowk2、冰龙 v_proto、熔岩奶蛙 v_lava、黑龙 v_bdragon2；四张战斗背景（奶之塔的 bg）"""
import numpy as np, cv2
from PIL import Image
src=open('/home/claude/shengsi/tools/make_sprites.py').read()
exec(src.split('# ---------- 主角')[0])
def unwhite(a,ymin=0,minpx=400):
    rgb=a[...,:3].astype(int);H=a.shape[0]
    lite=(rgb.min(2)>200)&((rgb.max(2)-rgb.min(2))<30)&(a[...,3]>0)
    n,lab,st,_=cv2.connectedComponentsWithStats(lite.astype(np.uint8))
    for i in range(1,n):
        if st[i,4]>=minpx and st[i,1]>=ymin*H:a[lab==i,3]=0
    return a
for k,name,h,col in[('v_snowk2','boss5',150,26),('v_proto','boss6',150,24),('v_lava','boss7',140,26),('v_bdragon2','boss8',160,28)]:
    a=load_clean(k,18 if k=='v_bdragon2' else 10)
    save(pixelize(a,h,colors=col),name)
for f,o in[('ice','snow'),('low2','icepal'),('lava','lava'),('low3','forge')]:
    bg=Image.open('/home/claude/naiwa-tower/bg/'+f+'.jpg').convert('RGB');bw,bh=bg.size
    bg=bg.resize((480,270),Image.Resampling.BOX).quantize(48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB');bg.save(OUT+'/bg/'+o+'.png')
print('ok')
