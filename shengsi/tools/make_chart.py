"""世界航海图「奶蛙群岛」：1440×840 的大海图（游戏里镜头可以滚动）
- 第一章 奶黄岛：岛内大地图缩小贴上来（形状、山、河、田一模一样）
- 第二章 冰火群岛：冰原岛（雪地起伏、冰川裂缝、雪松、冰屋村、冰宫）+ 火山岛（真正有高度的火山锥、火山口、岩浆河、玄武岩、熔岩神殿）
- 第三章 奶油马戏城：糖果色的岛，大帐篷、摩天轮、过山车轨道、旋转木马、棉花糖树
- 终章 暗夜古堡：悬崖上的哥特古堡、枯树林、墓地，周围的海是暗紫色
- 海：深浅分层、浪线、航线、罗盘、海怪、沉船、礁石
输出 assets/map/chart.png + assets/map/chartdata.js（地点坐标、航线、动画点）"""
import numpy as np, math, random, json
from PIL import Image, ImageDraw
W,H=1440,840;OUT='/home/claude/shengsi/assets/map/'
rng=np.random.default_rng(11);random.seed(11)
def vnoise(shape,cell,seed):
    r=np.random.default_rng(seed);gh,gw=shape[0]//cell+3,shape[1]//cell+3;grid=r.random((gh,gw))
    ys=np.arange(shape[0])/cell;xs=np.arange(shape[1])/cell;y0=ys.astype(int);x0=xs.astype(int);fy=ys-y0;fx=xs-x0;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
    a=grid[y0][:,x0];b=grid[y0][:,x0+1];c=grid[y0+1][:,x0];d=grid[y0+1][:,x0+1]
    return (a*(1-fx)+b*fx)*(1-fy[:,None])+(c*(1-fx)+d*fx)*fy[:,None]
def fbm(cell,seed,oc=4):
    s=0;a=1;t=0
    for i in range(oc):s=s+vnoise((H,W),max(2,cell>>i),seed+i)*a;t+=a;a*=.5
    return s/t
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
n1=fbm(90,3);n2=fbm(22,13,3);n3=fbm(7,23,2)
C=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def blobs(L,sc=1.5):
    f=np.zeros((H,W),np.float32)
    for cx,cy,rx,ry in L:f+=np.clip(1-((X-cx)/rx)**2-((Y-cy)/ry)**2,0,None)**sc
    return f
# ---------- 岛形 ----------
ISLE1=(70,250,560,350)      # 奶黄岛贴图的位置（x,y,w,h）
ICE=[(870,190,170,105),(780,250,90,70),(960,250,80,60),(900,130,90,50)]
FIRE=[(1110,330,115,95),(1180,400,60,45),(1050,390,50,40)]
CIRC=[(1000,640,160,95),(1130,690,70,50),(900,690,70,45)]
CAST=[(1310,140,95,80),(1370,210,45,40)]
SMALL=[(260,110,30,22),(620,140,26,20),(720,520,24,18),(560,720,36,24),(150,700,30,22),(1300,560,30,24),(1250,780,26,18),(700,780,22,16),(1400,420,24,20)]
f_ice=blobs(ICE);f_fire=blobs(FIRE);f_circ=blobs(CIRC);f_cast=blobs(CAST);f_sm=blobs(SMALL,1.2)
pert=(n1-.5)*.5+(n2-.5)*.16+(n3-.5)*.05
fields={'ice':f_ice+pert,'fire':f_fire+pert,'circ':f_circ+pert,'cast':f_cast+pert*1.1,'sm':f_sm*1.2+pert*.6}
T=.32
kind=np.full((H,W),'',dtype=object)
land=np.zeros((H,W),bool);best=np.full((H,W),-9.,np.float32)
for k,f in fields.items():
    m=f>best;best=np.where(m,f,best);kind=np.where(m,k,kind)
land=best>T
# 奶黄岛那块：贴图的陆地范围也算陆地（用贴图的 alpha）
src=Image.open(OUT+'world.png').convert('RGB').resize((ISLE1[2],ISLE1[3]),Image.LANCZOS)
sa=np.array(src).astype(int);r_,g_,b_=sa[...,0],sa[...,1],sa[...,2]
isle1_land=~((b_>r_+8)&(b_>=g_-30)&(r_<120))
L1=np.zeros((H,W),bool);L1[ISLE1[1]:ISLE1[1]+ISLE1[3],ISLE1[0]:ISLE1[0]+ISLE1[2]]=isle1_land
land|=L1
# 距离陆地多远（浅水带）
from scipy import ndimage
dist=ndimage.distance_transform_edt(~land)
# ---------- 海 ----------
deep,sea,shal,shal2=C('#1b4255'),C('#255c6d'),C('#35838a'),C('#58a99d')
w_=np.clip(dist/90,0,1)[...,None]
img=sea*(1-w_)+deep*w_
img=np.where((dist<16)[...,None],shal,img);img=np.where((dist<6)[...,None],shal2,img)
waves=((np.sin(X*.07+n1*28+Y*.02)*np.sin(Y*.5+n2*7))>.94)&(dist>14)
img=np.where(waves[...,None],img*1.12+6,img)
# 古堡附近的海：暗紫
dk=np.clip(1-np.hypot(X-1330,Y-160)/300,0,1)[...,None]**.8
img=img*(1-dk*.6)+C('#2a2442')*dk*.6
img=np.where(((dist>0)&(dist<2.5))[...,None],C('#e9f2e4')*(1-dk*.5)+C('#8a7aa8')*dk*.5,img)
# ---------- 各岛地表（带高度明暗） ----------
h=np.zeros((H,W),np.float32)
hv=best-T
# 火山：中心一个高锥
vol=np.clip(1-np.hypot(X-1110,Y-320)/120,0,1)
h=np.where(kind=='fire',hv*.6+vol**1.4*1.6+n2*.08,h)
h=np.where(kind=='ice',hv*.9+fbm(30,41,3)*.35,h)
h=np.where(kind=='circ',hv*.4+n2*.05,h)
h=np.where(kind=='cast',hv*.9+fbm(20,51,3)*.4,h)
h=np.where(kind=='sm',hv*.5,h)
gx=np.zeros_like(h);gy=np.zeros_like(h);hh=h*120;gx[:,1:-1]=hh[:,2:]-hh[:,:-2];gy[1:-1]=hh[2:]-hh[:-2]
shade=np.round(np.clip(-(gx+gy)*.45,-1.3,1.3)*3)/3
beach=land&(dist==0)&(ndimage.distance_transform_edt(land)<4)
lc=np.zeros((H,W,3),np.float32)
gn=n2*.6+n3*.4
def pick3(a,b,c,n,t1=.58,t2=.44):return np.where((n>t1)[...,None],a,np.where((n>t2)[...,None],b,c))
lc=np.where((kind=='ice')[...,None],pick3(C('#f6f8fb'),C('#dfeaf2'),C('#c6dbe8'),gn),lc)
lc=np.where((kind=='fire')[...,None],pick3(C('#7a5a4e'),C('#674a40'),C('#54403a'),gn),lc)
lc=np.where((kind=='circ')[...,None],pick3(C('#b9e3a8'),C('#a5d895'),C('#f3c6d2'),gn,.62,.36),lc)
lc=np.where((kind=='cast')[...,None],pick3(C('#5a5066'),C('#4c4458'),C('#3e374a'),gn),lc)
lc=np.where((kind=='sm')[...,None],pick3(C('#93c36c'),C('#7cb05d'),C('#679a4f'),gn),lc)
# 火山：坡上是灰黑火山岩，顶上火山口
lc=np.where(((kind=='fire')&(vol>.45))[...,None],C('#4a3a38')+(vol[...,None]-.45)*40,lc)
lc=np.where(((kind=='fire')&(vol>.86))[...,None],C('#2a1a1a'),lc)
lc=np.where(((kind=='fire')&(vol>.92))[...,None],C('#d8462a'),lc)
# 冰岛高处：冰川蓝
lc=np.where(((kind=='ice')&(h>.55))[...,None],C('#a9cfe4'),lc)
lc=lc*(1+shade[...,None]*np.where(kind=='circ',.06,.13)[...,None])
lc=np.where(beach[...,None],np.where((kind=='ice')[...,None],C('#e3eef4'),np.where((kind=='fire')[...,None],C('#3b302e'),np.where((kind=='cast')[...,None],C('#6b6276'),C('#e6d09a')))),lc)
img=np.where((land&~L1)[...,None],lc,img)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8));D=ImageDraw.Draw(im)
# 奶黄岛贴上（加一圈墨色岸线）
mask=Image.fromarray((isle1_land*255).astype(np.uint8))
ink=Image.new('RGB',src.size,(29,26,34))
for dx,dy in((-1,0),(1,0),(0,-1),(0,1)):im.paste(ink,(ISLE1[0]+dx,ISLE1[1]+dy),mask)
im.paste(src,(ISLE1[0],ISLE1[1]),mask)
D=ImageDraw.Draw(im);INK='#1d1a22'
def smooth(pts,n=10):
    out=[];P=[pts[0]]+pts+[pts[-1]]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n;t2=t*t;t3=t2*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append(pts[-1]);return out
# ---------- 冰火群岛 ----------
# 冰川裂缝
for i in range(14):
    x=int(rng.integers(760,1000));y=int(rng.integers(140,280))
    if not (land[y,x] and kind[y,x]=='ice'):continue
    pts=[(x,y)];a=rng.random()*6.28
    for k in range(4):a+=rng.normal(0,.5);pts.append((pts[-1][0]+math.cos(a)*7,pts[-1][1]+math.sin(a)*4))
    D.line(pts,fill='#8fb7cf',width=1)
# 冰湖
D.ellipse([846,196,900,222],fill='#9fd3e6');D.ellipse([850,198,896,220],fill='#c4e8f2');D.arc([856,202,884,214],200,320,fill='#ffffff')
def pine_snow(x,y,s=1):
    D.polygon([(x,y-13*s),(x-6*s,y-1),(x+6*s,y-1)],fill=INK);D.polygon([(x,y-12*s),(x-5*s,y-2),(x+5*s,y-2)],fill='#2f5e4f')
    D.polygon([(x,y-12*s),(x-3*s,y-7*s),(x+3*s,y-7*s)],fill='#f6f8fb');D.line([(x-4*s,y-3),(x+1,y-5)],fill='#e8f0f6');D.rectangle([x-1,y-1,x,y+1],fill='#5a3a26')
def igloo(x,y):
    D.pieslice([x-9,y-9,x+9,y+9],180,360,fill=INK);D.pieslice([x-8,y-8,x+8,y+8],180,360,fill='#f6f8fb')
    for k in (-4,-1):D.arc([x-8+0,y-8-k*0,x+8,y+8],180,360,fill='#cfe0ea')
    D.line([(x-8,y-3),(x+8,y-3)],fill='#cfe0ea');D.line([(x-6,y-6),(x+6,y-6)],fill='#cfe0ea');D.pieslice([x-3,y-4,x+3,y+2],180,360,fill='#3b4a5a')
def ice_palace(x,y):
    for dx,ht,w in((-16,22,8),(16,22,8),(-6,30,8),(6,30,8),(0,38,9)):
        D.rectangle([x+dx-w//2-1,y-ht-1,x+dx+w//2+1,y],fill=INK);D.rectangle([x+dx-w//2,y-ht,x+dx+w//2,y],fill='#cfe6f2');D.rectangle([x+dx-w//2,y-ht,x+dx-w//2+2,y],fill='#ffffff')
        D.polygon([(x+dx-w//2-2,y-ht),(x+dx,y-ht-10),(x+dx+w//2+2,y-ht)],fill=INK);D.polygon([(x+dx-w//2,y-ht),(x+dx,y-ht-8),(x+dx+w//2,y-ht)],fill='#7fb6d6')
        D.rectangle([x+dx-1,y-ht+6,x+dx+1,y-ht+10],fill='#2d6e9a')
    D.rectangle([x-20,y-8,x+20,y],fill='#cfe6f2');D.rectangle([x-3,y-8,x+3,y],fill='#3b4a6a')
trees=[]
for i in range(900):
    x=int(rng.integers(740,1030));y=int(rng.integers(110,300))
    if land[y,x] and kind[y,x]=='ice' and not beach[y,x] and h[y,x]<.5 and n1[y,x]>.5:trees.append((y,x))
for (y,x) in sorted(trees)[:160]:pine_snow(x,y,.9)
for x,y in((800,262),(816,270),(790,276),(830,258)):igloo(x,y)
ice_palace(900,150)
# 火山：岩浆河 + 玄武岩 + 熔岩神殿
for a in (.6,2.0,3.3,4.6):
    pts=[(1110+math.cos(a)*10,320+math.sin(a)*8)]
    for k in range(9):
        r=14+k*11;pts.append((1110+math.cos(a+math.sin(k)*.15)*r,320+math.sin(a+math.sin(k)*.15)*r*.85))
    pts=[p for p in pts if land[int(p[1]),int(p[0])]]
    if len(pts)>2:D.line(pts,fill='#2a1a1a',width=5,joint='curve');D.line(pts,fill='#e8602a',width=3,joint='curve');D.line(pts,fill='#ffc04a',width=1,joint='curve')
for i in range(60):
    x=int(rng.integers(1030,1240));y=int(rng.integers(260,440))
    if land[y,x] and kind[y,x]=='fire' and vol[y,x]<.5:
        D.rectangle([x-2,y-5,x+2,y],fill=INK);D.rectangle([x-1,y-4,x+1,y],fill='#3a3440');D.point((x-1,y-4),fill='#6a6070')
def lava_temple(x,y):
    D.rectangle([x-16,y-4,x+16,y],fill=INK);D.rectangle([x-15,y-3,x+15,y],fill='#5a3a30')
    D.rectangle([x-12,y-14,x+12,y-4],fill=INK);D.rectangle([x-11,y-13,x+11,y-4],fill='#7a4a3a')
    for k in (-8,-3,2,7):D.rectangle([x+k,y-12,x+k+2,y-5],fill='#4a2a22')
    D.polygon([(x-15,y-14),(x,y-24),(x+15,y-14)],fill=INK);D.polygon([(x-13,y-15),(x,y-23),(x+13,y-15)],fill='#c8323a');D.rectangle([x-2,y-9,x+2,y-4],fill='#ffb04a')
lava_temple(1180,405)
# ---------- 奶油马戏城 ----------
def bigtop(x,y,s=1,c1='#c8323a',c2='#f6efe0'):
    w=int(16*s);hgt=int(10*s)
    D.rectangle([x-w-1,y-hgt-1,x+w+1,y+1],fill=INK)
    for k in range(-w,w,3):D.rectangle([x+k,y-hgt,x+k+2,y],fill=c1 if (k//3)%2 else c2)
    D.polygon([(x-w-3,y-hgt),(x,y-hgt-int(14*s)),(x+w+3,y-hgt)],fill=INK)
    n=6
    for k in range(n):
        a0=-w-2+k*(2*w+4)/n;a1=a0+(2*w+4)/n
        D.polygon([(a0+x,y-hgt-1),(x,y-hgt-int(13*s)),(a1+x,y-hgt-1)],fill=c1 if k%2 else c2)
    D.line([(x,y-hgt-int(14*s)),(x,y-hgt-int(20*s))],fill=INK);D.polygon([(x,y-hgt-int(20*s)),(x+6,y-hgt-int(18*s)),(x,y-hgt-int(16*s))],fill='#e9b44c')
    D.rectangle([x-3,y-6,x+3,y],fill='#3a1e28')
def ferris(x,y,r=22):
    D.line([(x-10,y+r),(x,y),(x+10,y+r)],fill=INK,width=2)
    D.ellipse([x-r-1,y-r-1,x+r+1,y+r+1],outline=INK,width=3);D.ellipse([x-r,y-r,x+r,y+r],outline='#f6efe0',width=1)
    for k in range(8):
        a=k*math.pi/4;D.line([(x,y),(x+math.cos(a)*r,y+math.sin(a)*r)],fill='#f6efe0')
        cx,cy=x+math.cos(a)*r,y+math.sin(a)*r;D.rectangle([cx-3,cy,cx+3,cy+5],fill=INK);D.rectangle([cx-2,cy+1,cx+2,cy+4],fill=['#c8323a','#2d6e74','#e9b44c','#e58aa0'][k%4])
    D.ellipse([x-3,y-3,x+3,y+3],fill='#e9b44c')
def carousel(x,y):
    D.ellipse([x-12,y-4,x+12,y+4],fill=INK);D.ellipse([x-11,y-3,x+11,y+3],fill='#f3c6d2')
    for k in (-8,-3,3,8):D.line([(x+k,y-1),(x+k,y-12)],fill='#e9b44c')
    D.polygon([(x-14,y-12),(x,y-22),(x+14,y-12)],fill=INK)
    for k in range(5):D.polygon([(x-13+k*5.2,y-12),(x,y-21),(x-13+(k+1)*5.2,y-12)],fill='#2d6e74' if k%2 else '#f6efe0')
def candytree(x,y,c):
    D.rectangle([x-1,y-4,x+1,y],fill='#8a5a3a');D.ellipse([x-6,y-14,x+6,y-3],fill=INK);D.ellipse([x-5,y-13,x+5,y-4],fill=c);D.ellipse([x-3,y-12,x+1,y-9],fill='#ffffff')
coaster=smooth([(900,660),(930,620),(960,650),(990,600),(1030,640),(1070,610),(1100,660),(1060,690),(990,700),(930,700),(900,660)],12)
for i in range(0,len(coaster),4):
    x,y=coaster[i];D.line([(x,y),(x,y+10)],fill='#8a5a3a')
D.line(coaster,fill=INK,width=4);D.line(coaster,fill='#c8323a',width=2)
for (y,x,c) in sorted([(int(rng.integers(600,740)),int(rng.integers(860,1180)),random.choice(['#f3a6c0','#a8e0d0','#f6d68a','#c8a6e6'])) for _ in range(160)]):
    if land[y,x] and kind[y,x]=='circ' and not beach[y,x] and min(abs(x-1000),abs(y-640))>18:candytree(x,y,c)
bigtop(1000,650,1.5);bigtop(1080,700,1,'#2d6e74');bigtop(940,705,.9,'#e9b44c');ferris(1140,650);carousel(1040,725)
# ---------- 暗夜古堡 ----------
def deadtree(x,y):
    D.line([(x,y),(x,y-10)],fill='#1d1a22',width=2);D.line([(x,y-6),(x-4,y-10)],fill='#1d1a22');D.line([(x,y-8),(x+4,y-12)],fill='#1d1a22')
def grave(x,y):D.rectangle([x-2,y-5,x+2,y],fill=INK);D.rectangle([x-1,y-4,x+1,y],fill='#8a8296')
def castle(x,y):
    D.polygon([(x-40,y+6),(x-30,y-6),(x+30,y-6),(x+44,y+6)],fill='#2b2433')
    for dx,ht,w in((-26,34,10),(26,34,10),(-12,46,10),(12,40,10),(0,62,12)):
        X0,X1=x+dx-w//2,x+dx+w//2
        D.rectangle([X0-1,y-ht-1,X1+1,y],fill=INK);D.rectangle([X0,y-ht,X1,y],fill='#4c4458');D.rectangle([X0,y-ht,X0+2,y],fill='#6a6078')
        D.polygon([(X0-3,y-ht),(x+dx,y-ht-16),(X1+3,y-ht)],fill=INK);D.polygon([(X0-1,y-ht-1),(x+dx,y-ht-14),(X1+1,y-ht-1)],fill='#5a2a4a')
        for wy in range(y-ht+8,y-6,10):D.rectangle([x+dx-1,wy,x+dx+1,wy+3],fill='#ffd07a')
    D.rectangle([x-30,y-20,x+30,y],fill=INK);D.rectangle([x-29,y-19,x+29,y],fill='#4c4458')
    for k in range(-28,30,6):D.rectangle([x+k,y-23,x+k+3,y-19],fill='#4c4458')
    D.pieslice([x-6,y-12,x+6,y+6],180,360,fill='#1d1a22')
for i in range(70):
    x=int(rng.integers(1220,1420));y=int(rng.integers(80,250))
    if land[y,x] and kind[y,x]=='cast' and abs(x-1310)+abs(y-150)>40:(deadtree if i%3 else grave)(x,y)
castle(1310,150)
# ---------- 海上装饰 ----------
def compass(cx,cy,R=30):
    D.ellipse([cx-R,cy-R,cx+R,cy+R],outline='#e9dcc0');D.ellipse([cx-R+5,cy-R+5,cx+R-5,cy+R-5],outline='#cdbf9e')
    for a,L,c in[(-90,R+6,'#c8323a'),(90,R,'#e9dcc0'),(0,R,'#e9dcc0'),(180,R,'#e9dcc0'),(-45,R*.55,'#cdbf9e'),(45,R*.55,'#cdbf9e'),(135,R*.55,'#cdbf9e'),(-135,R*.55,'#cdbf9e')]:
        r=math.radians(a);p=(cx+math.cos(r)*L,cy+math.sin(r)*L);q1=(cx+math.cos(r+1.57)*5,cy+math.sin(r+1.57)*5);q2=(cx-math.cos(r+1.57)*5,cy-math.sin(r+1.57)*5)
        D.polygon([p,q1,(cx,cy),q2],fill=c,outline=INK)
    D.text((cx-3,cy-R-18),'N',fill='#e9dcc0')
compass(90,780)
def seamonster(cx,cy,s=1):
    for k,(dx,ht) in enumerate([(-16,9),(0,14),(16,8)]):D.arc([cx+dx*s-8*s,cy-ht*s,cx+dx*s+8*s,cy+ht*s],180,360,fill='#1d4a5a',width=4);D.arc([cx+dx*s-8*s,cy-ht*s,cx+dx*s+8*s,cy+ht*s],180,360,fill='#2d7a7a',width=2)
    D.ellipse([cx+24*s,cy-10*s,cx+36*s,cy+1*s],fill='#2d7a7a',outline=INK);D.point((cx+31*s,cy-6*s),fill='#f3ead6')
seamonster(660,60);seamonster(1180,520,1.2);seamonster(420,800)
def wreck(x,y):
    D.polygon([(x-14,y),(x+12,y-3),(x+9,y+4),(x-11,y+5)],fill=INK);D.polygon([(x-12,y+1),(x+10,y-2),(x+8,y+3),(x-10,y+4)],fill='#4a3426')
    D.line([(x-2,y),(x+3,y-16)],fill=INK,width=2);D.polygon([(x+3,y-15),(x+3,y-9),(x+8,y-11)],fill='#9a9488')
wreck(700,420);wreck(1260,600)
for rx,ry in[(680,600),(820,470),(1220,260),(760,360),(1380,340)]:D.ellipse([rx-5,ry-4,rx+5,ry+3],fill=INK);D.ellipse([rx-4,ry-3,rx+4,ry+2],fill='#7a766c')
# ---------- 地点、航线（运行时用） ----------
NODES=[{'k':'isle1','x':350,'y':420,'dock':[650,380]},{'k':'isle2','x':960,'y':260,'dock':[760,300]},{'k':'isle3','x':1010,'y':660,'dock':[1000,560]},{'k':'isle4','x':1310,'y':160,'dock':[1250,250]}]
ROUTES=[['isle1','isle2',[[690,360],[720,320]]],['isle2','isle3',[[1000,470],[1010,520]]],['isle3','isle4',[[1180,560],[1240,420],[1250,320]]]]
for a,b,pts in ROUTES:
    na=[n for n in NODES if n['k']==a][0];nb=[n for n in NODES if n['k']==b][0]
    sp=smooth([tuple(na['dock'])]+[tuple(p) for p in pts]+[tuple(nb['dock'])],14)
    for i in range(0,len(sp)-1,3):D.line([sp[i],sp[i+1]],fill='#e9dcc0',width=2)
    for i in range(1,len(sp)-1,3):D.line([sp[i],sp[i+1]],fill='#1d1a22',width=1)
im.save(OUT+'chart.png',optimize=True);im.resize((720,420),Image.LANCZOS).save('/tmp/chart_half.png')
coast=np.argwhere(((dist>0)&(dist<3))[::4,::4]);sel=coast[rng.choice(len(coast),700,replace=False)]*4
data={'W':W,'H':H,'nodes':NODES,'routes':ROUTES,'foam':[[int(x),int(y)] for y,x in sel],'volcano':[1110,312],'castle':[1310,110],'ferris':[1140,650],'isle1':list(ISLE1)}
open(OUT+'chartdata.js','w').write('window.CHARTD='+json.dumps(data)+';')
print('ok')
