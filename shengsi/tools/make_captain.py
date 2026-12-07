"""第一关 Boss：奶蛙海盗船长（用户给的图）
去白底、去水印 → 拆出三角帽（扔帽子的招式用）→ 摘帽版补出头顶 → 像素化
输出 boss.png / boss_noshield.png（摘帽）/ shield.png（帽子）"""
import sys,numpy as np,cv2
sys.path.insert(0,'/home/claude/shengsi/tools')
from PIL import Image
src=open('/home/claude/shengsi/tools/make_sprites.py').read()
exec(src.split('# ---------- 主角')[0].replace("SRC='/home/claude/naiwa-tower/img/'","SRC=''"))
a=np.array(Image.open('/mnt/user-data/uploads/3e893cfe-image.png').convert('RGB'));H,W=a.shape[:2]
near=(a.min(2)>225)&((a.max(2)-a.min(2))<25)
n,lab=cv2.connectedComponents(near.astype(np.uint8))
edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
fg=~np.isin(lab,list(edge))
fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(fg);fg=lab==1+np.argmax(st[1:,4])
fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
# 腿缝里、脚下面被围住的白底和地面阴影也去掉
lite=(a.min(2)>170)&((a.max(2).astype(int)-a.min(2))<40)
n2,l2,st2,_=cv2.connectedComponentsWithStats(lite.astype(np.uint8))
fg[lite&(np.mgrid[0:H,0:W][0]>1250)]=False
fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0
hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV).astype(int);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
Y,X=np.mgrid[0:H,0:W]
yellow=(h>=12)&(h<=35)&(s>90)&(v>120);green=(h>35)&(h<90)&(s>40)
eye=(((X-570)/60)**2+((Y-300)/50)**2<1)|(((X-460)/30)**2+((Y-300)/45)**2<1)
hd=((yellow|green|eye)&fg&(Y<440)).astype(np.uint8)
hd=cv2.morphologyEx(hd,cv2.MORPH_OPEN,np.ones((13,13),np.uint8))
n,lab=cv2.connectedComponents(hd);keep=set(np.unique(lab[439]))-{0}
head=np.isin(lab,list(keep));head=(cv2.dilate(head.astype(np.uint8),np.ones((5,5),np.uint8))>0)&(yellow|green|eye)
head|=eye
hat=fg&(Y<410)&~head
hat=cv2.morphologyEx(hat.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0
# 远处那只眼睛（帽檐下的深色内衬里）也算帽子底下的东西，摘帽后由光头补上
rgba=np.dstack([a,np.where(fg,255,0).astype(np.uint8)])
# 摘帽版：补一个光头
dome=(((X-612)/178)**2+((Y-372)/130)**2<1)&(Y<420)
body=rgba.copy();body[hat,3]=0
fillm=dome&((body[...,3]==0)|~(yellow|green|eye))&~eye
t=np.clip(((X-612)*.5+(Y-372))/170+.5,0,1)[...,None]
hi=np.array([250,206,96]);lo=np.array([222,160,52])
col=(hi*(1-t)+lo*t)
body[...,:3]=np.where(fillm[...,None],col,body[...,:3]).astype(np.uint8);body[fillm,3]=255
hatI=rgba.copy();hatI[~hat,3]=0
def crop(x,box):return x[box[1]:box[3],box[0]:box[2]]
ys,xs=np.where(fg|fillm);box=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
BH=160;k=BH/(box[3]-box[1])
save(pixelize(crop(rgba,box),BH,colors=28),'boss')
save(pixelize(crop(body,box),BH,colors=28),'boss_noshield')
hy,hx=np.where(hat);hb=(hx.min(),hy.min(),hx.max()+1,hy.max()+1)
save(pixelize(crop(hatI,hb),round((hb[3]-hb[1])*k),colors=12),'shield')
cx=((hb[0]+hb[2])/2-(box[0]+box[2])/2)*k;cy=((hb[1]+hb[3])/2-box[3])*k
print('hat home offset',round(cx,1),round(cy,1))
