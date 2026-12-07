"""奶蛙·生死斗：把现有高清素材转成游戏用的像素精灵
- 去掉贴纸白边（腐蚀透明通道 + 去掉近白像素）
- 按目标像素高度缩小（区域平均），每张图单独做调色板量化
- 加 1px 深色外描边
- 深海守卫：盾牌拆成单独一张，身体上盾牌的位置用修补填上（扔盾的招式要用）
- 背景：裁掉右下角水印，压到 480×270
输出到 assets/sp/*.png 和 assets/bg/*.png
"""
import numpy as np, cv2, os
from PIL import Image
SRC='/home/claude/naiwa-tower/img/'
OUT='/home/claude/shengsi/assets'
os.makedirs(OUT+'/sp',exist_ok=True);os.makedirs(OUT+'/bg',exist_ok=True)
INK=(22,16,26)

def load_clean(k,erode=9):
    a=np.array(Image.open(SRC+k+'.webp').convert('RGBA'))
    al=(a[...,3]>40).astype(np.uint8)
    # 贴纸白边：先把透明边往里腐蚀，再去掉剩下贴着边的近白像素
    ker=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    al2=cv2.erode(al,ker,iterations=erode)
    rim=(al>0)&(al2==0)
    white=(a[...,:3].min(2)>200)
    near=cv2.dilate(rim.astype(np.uint8),ker,iterations=3)>0
    keep=(al2>0)&~(white&near)
    a[...,3]=np.where(keep,255,0)
    ys,xs=np.where(keep);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    return a

def pixelize(a,h,colors=20,outline=True,sat=1.12,shade=True):
    H,W=a.shape[:2];w=max(1,round(W*h/H))
    rgb=a[...,:3].astype(np.float32);al=a[...,3:4].astype(np.float32)/255
    # 预乘后区域平均，边缘不发灰
    pm=np.concatenate([rgb*al,al*255],2)
    sm=cv2.resize(pm,(w,h),interpolation=cv2.INTER_AREA)
    A=sm[...,3]/255;C=np.where(A[...,None]>0.01,sm[...,:3]/np.maximum(A[...,None],1e-3),0)
    mask=A>0.5
    # 饱和度、对比度拉一点，像素风更利落
    hsv=cv2.cvtColor(np.clip(C,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[...,1]=np.clip(hsv[...,1]*sat,0,255);C=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
    img=Image.fromarray(C).quantize(colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    out=np.dstack([np.array(img),np.where(mask,255,0).astype(np.uint8)])
    if outline:
        m=out[...,3]>0;pad=np.pad(m,1)
        e=np.zeros_like(pad)
        for dy,dx in [(0,1),(0,-1),(1,0),(-1,0)]:e|=np.roll(np.roll(pad,dy,0),dx,1)
        e&=~pad;o=np.zeros((pad.shape[0],pad.shape[1],4),np.uint8);o[1:-1,1:-1]=out;o[e]=INK+(255,);out=o
    return out

def save(a,name):Image.fromarray(a).save(f'{OUT}/sp/{name}.png');print(name,a.shape[1],'x',a.shape[0])

# ---------- 主角：奶蛙 ----------
hero=load_clean('xs',8)
save(pixelize(hero,30,colors=14),'hero')

# ---------- 深海守卫：身体 + 盾 ----------
sk=load_clean('v_seakeeper',10)
H,W=sk.shape[:2]
# 盾牌位置（原图坐标里大概是右侧竖椭圆，按裁切后的比例算）
cx,cy,rx,ry,ang=int(W*.80),int(H*.545),int(W*.185),int(H*.235),12
sm=np.zeros((H,W),np.uint8);cv2.ellipse(sm,(cx,cy),(rx,ry),ang,0,360,255,-1)
shield=sk.copy();shield[...,3]=np.where(sm>0,shield[...,3],0)
ys,xs=np.where(shield[...,3]>0);shield=shield[ys.min():ys.max()+1,xs.min():xs.max()+1]
body=sk.copy()
# 盾牌那块用周围颜色修补（只修身体内部，外面直接透明）
hole=(sm>0)
inner=cv2.erode(sk[...,3],np.ones((25,25),np.uint8))
fill=hole&(cv2.dilate((sk[...,3]>0).astype(np.uint8),np.ones((3,3),np.uint8))>0)
bgr=cv2.cvtColor(body[...,:3],cv2.COLOR_RGB2BGR)
inp=cv2.inpaint(bgr,(hole*255).astype(np.uint8),9,cv2.INPAINT_TELEA)
body[...,:3]=np.where(hole[...,None],cv2.cvtColor(inp,cv2.COLOR_BGR2RGB),body[...,:3])
# 盾牌右边超出身体的部分去掉（拿走盾以后那里本来是空的）
x_cut=int(W*.70)
right=np.zeros((H,W),bool);right[:,x_cut:]=True
body[...,3]=np.where(hole&right,0,body[...,3])
BH=150
save(pixelize(sk,BH,colors=26),'boss')
save(pixelize(body,BH,colors=26),'boss_noshield')
save(pixelize(shield,round(BH*shield.shape[0]/H),colors=14),'shield')

# ---------- 背景：风暴海 ----------
bg=Image.open('/mnt/user-data/uploads/89161a98-image.png').convert('RGB')
bw,bh=bg.size;bg=bg.crop((0,0,bw,int(bh*.9)))           # 裁掉右下角水印
bg=bg.resize((480,270),Image.Resampling.BOX)
bg=bg.quantize(48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
bg.save(OUT+'/bg/storm.png');print('bg ok')

# ---------- 第二关：雷霆奶蛙 + 水墨山河 ----------
th=load_clean('v_bthunder',10)
save(pixelize(th,140,colors=22),'boss2')
bg=Image.open('/mnt/user-data/uploads/2dc4e601-image.jpg').convert('RGB')
bw,bh=bg.size;bg=bg.crop((0,0,bw,int(bh*.9)))
bg=bg.resize((480,270),Image.Resampling.BOX).quantize(40,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
bg.save(OUT+'/bg/ink.png');print('bg2 ok')
