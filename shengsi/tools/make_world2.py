"""第二章「冰火群岛」岛内大地图（1600×1000）
西边冰原岛：雪地起伏、冰湖、冰崖、雪松林、冰屋村、冰宫；东边火山岛：火山锥、火山口、岩浆河、火山灰地、玄武岩、矿山铁轨、熔炉、温泉
中间一条海峡，海峡中间的小岛上是冰火神龛，两座石桥连起来。
输出 assets/map/world2.png + worlddata2.js（和第一章同样的格式）"""
import numpy as np, json, math, random, base64
from PIL import Image, ImageDraw
from collections import deque
WW,WH=1600,1000;OUT='/home/claude/shengsi/assets/map/'
rng=np.random.default_rng(21);random.seed(21)
def vnoise(shape,cell,seed):
    r=np.random.default_rng(seed);gh,gw=shape[0]//cell+3,shape[1]//cell+3;grid=r.random((gh,gw))
    ys=np.arange(shape[0])/cell;xs=np.arange(shape[1])/cell;y0=ys.astype(int);x0=xs.astype(int);fy=ys-y0;fx=xs-x0;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
    a=grid[y0][:,x0];b=grid[y0][:,x0+1];c=grid[y0+1][:,x0];d=grid[y0+1][:,x0+1]
    return (a*(1-fx)+b*fx)*(1-fy[:,None])+(c*(1-fx)+d*fx)*fy[:,None]
def fbm(cell,seed,oc=4):
    s=0;a=1;t=0
    for i in range(oc):s=s+vnoise((WH,WW),max(2,cell>>i),seed+i)*a;t+=a;a*=.5
    return s/t
def smooth(pts,n=10):
    out=[];P=[pts[0]]+pts+[pts[-1]]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n;t2=t*t;t3=t2*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append(pts[-1]);return out
Y,X=np.mgrid[0:WH,0:WW].astype(np.float32)
n1=fbm(96,101);n2=fbm(24,111,3);n3=fbm(8,121,2)
C=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
ICE=[(480,500,330,300),(360,330,170,130),(600,280,170,120),(300,700,170,130),(560,760,170,120),(680,560,120,160)]
FIRE=[(1150,470,320,290),(1280,330,160,120),(1020,700,170,120),(1300,700,150,110),(980,420,110,140)]
MID=[(820,500,46,40)]
def bl(L,sc=1.5):
    f=np.zeros((WH,WW),np.float32)
    for cx,cy,rx,ry in L:f+=np.clip(1-((X-cx)/rx)**2-((Y-cy)/ry)**2,0,None)**sc
    return f
pert=(n1-.5)*.5+(n2-.5)*.16+(n3-.5)*.05
fi=bl(ICE)+pert;ff=bl(FIRE)+pert;fm=bl(MID)*1.4+pert*.4
edge=np.minimum(np.minimum(X,WW-X),np.minimum(Y,WH-Y));drop=np.clip(1-edge/60,0,1)*1.5
fi-=drop;ff-=drop
T=.34;f=np.maximum(np.maximum(fi,ff),fm)
iceK=(fi>=ff)&(fi>=fm);fireK=(ff>fi)&(ff>=fm);midK=~iceK&~fireK
land=f>T
from scipy import ndimage
dist=ndimage.distance_transform_edt(~land);inl=ndimage.distance_transform_edt(land)
# 高度
vol=np.clip(1-np.hypot(X-1180,Y-380)/250,0,1)
h=np.where(fireK,(f-T)*.4+vol**1.3*2.6+n2*.12+(fbm(16,171,3)-.5)*vol*.5,(f-T)*.9+fbm(30,131,3)*.45)
# ---------- 颜色 ----------
deep,sea,shal,shal2=C('#183f52'),C('#22586a'),C('#337f88'),C('#55a69c')
w_=np.clip(dist/70,0,1)[...,None];img=sea*(1-w_)+deep*w_
img=np.where((dist<14)[...,None],shal,img);img=np.where((dist<5)[...,None],shal2,img)
# 冰岛那边的海有浮冰、偏冷；火山那边的海发暗发红
cold=np.clip(1-np.hypot(X-420,Y-500)/600,0,1)[...,None];hot=np.clip(1-np.hypot(X-1180,Y-480)/520,0,1)[...,None]
img=img*(1-cold*.25)+C('#8fb8cc')*cold*.25;img=img*(1-hot*.22)+C('#4a2a2a')*hot*.22
waves=((np.sin(X*.09+n1*30+Y*.02)*np.sin(Y*.6+n2*8))>.93)&(dist>10);img=np.where(waves[...,None],img*1.12+6,img)
floe=(vnoise((WH,WW),7,141)>.9)&(dist>10)&(dist<50)&(cold[...,0]>.35);img=np.where(floe[...,None],C('#e8f2f6'),img)
gn=n2*.6+n3*.4
icec=np.where((gn>.58)[...,None],C('#f6f9fc'),np.where((gn>.44)[...,None],C('#e2edf4'),C('#cddfea')))
icec=np.where((h>.75)[...,None],C('#a9cfe4'),icec)
ash=np.where((gn>.58)[...,None],C('#6e5a52'),np.where((gn>.44)[...,None],C('#5c4a44'),C('#4c3e3a')))
ash=np.where((vol>.35)[...,None],ash*(1-(vol[...,None]-.35)*.9)+C('#3a3034')*(vol[...,None]-.35)*.9,ash)
streak=(np.sin(np.arctan2(Y-380,X-1180)*22+n2*6)>.75)&(vol>.4)&(vol<.85);ash=np.where(streak[...,None],ash*.82,ash)
ash=np.where((vol>.86)[...,None],C('#241818'),ash);ash=np.where((vol>.92)[...,None],C('#d8462a'),ash);ash=np.where((vol>.95)[...,None],C('#ffb04a'),ash)
midc=np.where((gn>.5)[...,None],C('#8a8a7a'),C('#7a7a6c'))
lc=np.where(iceK[...,None],icec,np.where(fireK[...,None],ash,midc))
hh=h*110;gx=np.zeros_like(hh);gy=np.zeros_like(hh);gx[:,1:-1]=hh[:,2:]-hh[:,:-2];gy[1:-1]=hh[2:]-hh[:-2]
shade=np.round(np.clip(-(gx+gy)*.45,-1.3,1.3)*3)/3;lc=lc*(1+shade[...,None]*np.where(fireK,.26,.13)[...,None])
beach=land&(inl<4)
lc=np.where(beach[...,None],np.where(iceK[...,None],C('#dde9f0'),C('#2e2624')),lc)
img=np.where(land[...,None],lc,img)
img=np.where(((~land)&(dist<2))[...,None],C('#eef5f2'),img)
mt=(h>.95)&iceK  # 冰岛高处不能走（冰崖）
volblock=vol>.62  # 火山上半截不能走（除了路）
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8));D=ImageDraw.Draw(im)
walk=np.where(land&~mt&~volblock,255,0).astype(np.uint8);walkim=Image.fromarray(walk);WD=ImageDraw.Draw(walkim)
INK='#1d1a22'
def block(x0,y0,x1,y1):WD.rectangle([x0,y0,x1,y1],fill=0)
# ---------- 冰湖、岩浆河 ----------
LAKE=(470,520,60,36)
D.ellipse([LAKE[0]-LAKE[2]-2,LAKE[1]-LAKE[3]-2,LAKE[0]+LAKE[2]+2,LAKE[1]+LAKE[3]+2],fill='#8fb7cf');D.ellipse([LAKE[0]-LAKE[2],LAKE[1]-LAKE[3],LAKE[0]+LAKE[2],LAKE[1]+LAKE[3]],fill='#b8e0ee')
for k in range(6):
    a=rng.random()*6.28;r=rng.random()*.7;x=LAKE[0]+math.cos(a)*LAKE[2]*r;y=LAKE[1]+math.sin(a)*LAKE[3]*r;D.line([(x,y),(x+rng.integers(-12,12),y+rng.integers(-6,6))],fill='#ffffff')
LAVA=[]
for a in (1.2,1.9,2.6,0.4):
    pts=[(1180+math.cos(a)*16,380+math.sin(a)*14)]
    for k in range(12):
        r=26+k*16;pts.append((1180+math.cos(a+math.sin(k*.9)*.12)*r,380+math.sin(a+math.sin(k*.9)*.12)*r*.9))
    pts=[p for p in pts if 0<p[0]<WW and 0<p[1]<WH and land[int(p[1]),int(p[0])]]
    if len(pts)>3:
        sp=smooth(pts,6);LAVA.append(sp)
        D.line(sp,fill='#1d1010',width=8,joint='curve');D.line(sp,fill='#d8462a',width=6,joint='curve');D.line(sp,fill='#ffb04a',width=2,joint='curve');WD.line(sp,fill=0,width=10)
# 火山口：深色口沿 + 岩浆池 + 亮边
D.ellipse([1146,354,1214,402],fill='#1d1414');D.ellipse([1150,357,1210,399],fill='#3a2626');D.ellipse([1156,362,1204,394],fill='#8a2a1a');D.ellipse([1160,365,1200,391],fill='#d8462a');D.ellipse([1166,369,1194,387],fill='#ff8a3a');D.ellipse([1172,373,1188,383],fill='#ffd07a')
D.arc([1146,354,1214,402],200,340,fill='#6a5a5a',width=2)
# 火山灰地上的发光裂缝
for i in range(40):
    x=int(rng.integers(920,1460));y=int(rng.integers(200,820))
    if not(land[y,x] and fireK[y,x]) or vol[y,x]>.8:continue
    pts=[(x,y)];a=rng.random()*6.28
    for k in range(5):a+=rng.normal(0,.6);pts.append((pts[-1][0]+math.cos(a)*6,pts[-1][1]+math.sin(a)*4))
    D.line(pts,fill='#2a1010',width=3);D.line(pts,fill='#e8602a',width=1)
# ---------- 道路 ----------
P={'camp':(300,790),'shop':(390,770),'snow':(330,420),'ice':(590,230),'rg3':(690,620),'shrine':(820,500),'lava':(1110,690),'forge':(1100,452),'rg4':(1340,560),'spa':(1020,560),'smith':(1260,700),'igloo':(420,700)}
ROADS=[['camp','shop'],['camp',(330,700),'igloo'],['igloo',(440,600),(380,500),'snow'],['igloo',(560,640),'rg3'],['snow',(450,340),(520,270),'ice'],
 ['rg3',(760,560),(790,510),'shrine'],['shrine',(860,500),(940,520),'spa'],['spa',(1060,620),'lava'],['lava',(1200,700),'smith'],['smith',(1300,640),'rg4'],['spa',(1080,500),(1130,450),'forge'],['rg4',(1290,470),(1230,420),'forge']]
roadpts=[]
for r in ROADS:
    pts=[P[p] if isinstance(p,str) else p for p in r];sp=smooth(pts,14) if len(pts)>2 else pts;roadpts.append(sp)
for sp in roadpts:
    x0,y0=sp[0];hot_=x0>820
    D.line(sp,fill='#5a4a44' if hot_ else '#9fb6c6',width=7,joint='curve')
for sp in roadpts:
    hot_=sp[0][0]>820 or sp[-1][0]>860
    D.line(sp,fill='#8a7468' if hot_ else '#ffffff',width=5,joint='curve')
    for i in range(0,len(sp),4):
        x,y=sp[i]
        if rng.random()<.3:D.point((x+rng.integers(-2,3),y),fill='#6a5a52' if hot_ else '#cfdfe8')
# 海峡上的两座石桥
def stone_bridge(pts):
    D.line(pts,fill=INK,width=12);D.line(pts,fill='#8d877a',width=10);D.line(pts,fill='#a7a69c',width=4)
    for i in range(len(pts)-1):
        (ax,ay),(bx,by)=pts[i],pts[i+1];L=int(math.hypot(bx-ax,by-ay))
        for s in range(0,L,6):t=s/L;x=ax+(bx-ax)*t;y=ay+(by-ay)*t;D.line([(x,y-5),(x,y+5)],fill='#6d675f')
    WD.line(pts,fill=255,width=12)
# ---------- 冰岛装饰 ----------
def pine(x,y,s=1):
    D.polygon([(x,y-14*s),(x-6*s,y-1),(x+6*s,y-1)],fill=INK);D.polygon([(x,y-13*s),(x-5*s,y-2),(x+5*s,y-2)],fill='#2f5e4f')
    D.polygon([(x,y-13*s),(x-3*s,y-8*s),(x+3*s,y-8*s)],fill='#f6f8fb');D.line([(x-4*s,y-3),(x+2,y-5*s)],fill='#e8f0f6');D.rectangle([x-1,y-1,x,y+1],fill='#5a3a26');block(x-5,y-12,x+5,y)
def igloo(x,y):
    D.pieslice([x-10,y-10,x+10,y+10],180,360,fill=INK);D.pieslice([x-9,y-9,x+9,y+9],180,360,fill='#f6f8fb')
    D.line([(x-9,y-3),(x+9,y-3)],fill='#cfe0ea');D.line([(x-7,y-6),(x+7,y-6)],fill='#cfe0ea');D.line([(x-3,y-9),(x-3,y-6)],fill='#cfe0ea');D.line([(x+4,y-9),(x+4,y-6)],fill='#cfe0ea')
    D.pieslice([x-3,y-5,x+3,y+2],180,360,fill='#3b4a5a');block(x-10,y-10,x+10,y)
def snowman(x,y):D.ellipse([x-5,y-9,x+5,y],fill=INK);D.ellipse([x-4,y-8,x+4,y-1],fill='#fff');D.ellipse([x-3,y-14,x+3,y-8],fill=INK);D.ellipse([x-2,y-13,x+2,y-9],fill='#fff');D.point((x+2,y-11),fill='#e5612f');block(x-5,y-14,x+5,y)
def ice_palace(x,y):
    for dx,ht,w in((-26,30,10),(26,30,10),(-12,44,10),(12,44,10),(0,60,12)):
        X0,X1=x+dx-w//2,x+dx+w//2
        D.rectangle([X0-1,y-ht-1,X1+1,y],fill=INK);D.rectangle([X0,y-ht,X1,y],fill='#cfe6f2');D.rectangle([X0,y-ht,X0+2,y],fill='#ffffff');D.rectangle([X1-2,y-ht,X1,y],fill='#9fc6dc')
        D.polygon([(X0-3,y-ht),(x+dx,y-ht-16),(X1+3,y-ht)],fill=INK);D.polygon([(X0-1,y-ht-1),(x+dx,y-ht-14),(X1+1,y-ht-1)],fill='#7fb6d6')
        for wy in range(y-ht+8,y-8,11):D.rectangle([x+dx-1,wy,x+dx+1,wy+4],fill='#2d6e9a')
    D.rectangle([x-32,y-14,x+32,y],fill=INK);D.rectangle([x-31,y-13,x+31,y],fill='#dbeef6')
    for k in range(-30,32,6):D.rectangle([x+k,y-17,x+k+3,y-13],fill='#dbeef6')
    D.pieslice([x-6,y-12,x+6,y+4],180,360,fill='#3b4a6a');block(x-34,y-60,x+34,y)
def aurora_stone(x,y):
    for dx in(-10,0,10):D.rectangle([x+dx-2,y-12-abs(dx)//2,x+dx+2,y],fill=INK);D.rectangle([x+dx-1,y-11-abs(dx)//2,x+dx+1,y],fill='#9fe0d0')
    block(x-12,y-14,x+12,y)
def tent(x,y):
    D.polygon([(x-13,y),(x,y-18),(x+13,y)],fill=INK);D.polygon([(x-11,y-1),(x,y-16),(x+11,y-1)],fill='#c8323a');D.polygon([(x-3,y-1),(x,y-9),(x+3,y-1)],fill='#3a1e18');block(x-13,y-18,x+13,y)
def shop(x,y):
    w=26;D.rectangle([x-w//2-1,y-15,x+w//2+1,y+1],fill=INK);D.rectangle([x-w//2,y-14,x+w//2,y],fill='#cfe0ea')
    D.polygon([(x-w//2-4,y-14),(x-w//2,y-24),(x+w//2,y-24),(x+w//2+4,y-14)],fill=INK)
    for i,k in enumerate(range(x-w//2-3,x+w//2+3,4)):D.polygon([(k,y-15),(k+1,y-23),(k+4,y-23),(k+4,y-15)],fill='#c8323a' if i%2 else '#f3ead6')
    D.rectangle([x-4,y-8,x+3,y],fill='#6b4a2c');D.rectangle([x-11,y-10,x-6,y-5],fill='#ffe9a8');D.rectangle([x+6,y-10,x+11,y-5],fill='#ffe9a8');block(x-16,y-26,x+16,y)
# ---------- 火山装饰 ----------
def basalt(x,y):D.rectangle([x-2,y-6,x+2,y],fill=INK);D.rectangle([x-1,y-5,x+1,y],fill='#3a3440');D.point((x-1,y-5),fill='#6a6070');block(x-2,y-6,x+2,y)
def deadpine(x,y):D.line([(x,y),(x,y-10)],fill='#2a2220',width=2);D.line([(x,y-5),(x-4,y-9)],fill='#2a2220');D.line([(x,y-7),(x+3,y-11)],fill='#2a2220');block(x-2,y-8,x+2,y)
def forge(x,y):
    D.rectangle([x-24,y-6,x+24,y],fill=INK);D.rectangle([x-23,y-5,x+23,y],fill='#5a3a30')
    D.rectangle([x-18,y-22,x+18,y-6],fill=INK);D.rectangle([x-17,y-21,x+17,y-6],fill='#7a4a3a')
    for k in(-13,-6,1,8):D.rectangle([x+k,y-19,x+k+3,y-8],fill='#4a2a22')
    D.polygon([(x-22,y-22),(x,y-36),(x+22,y-22)],fill=INK);D.polygon([(x-20,y-23),(x,y-34),(x+20,y-23)],fill='#8a2a22')
    D.rectangle([x+10,y-44,x+16,y-28],fill=INK);D.rectangle([x+11,y-43,x+15,y-28],fill='#5a3a30');D.rectangle([x-3,y-14,x+3,y-6],fill='#ffb04a');block(x-24,y-44,x+24,y)
def smithy(x,y):
    D.rectangle([x-12,y-14,x+12,y],fill=INK);D.rectangle([x-11,y-13,x+11,y],fill='#6a5a52');D.polygon([(x-15,y-14),(x,y-24),(x+15,y-14)],fill=INK);D.polygon([(x-13,y-15),(x,y-22),(x+13,y-15)],fill='#3b3a48')
    D.rectangle([x+6,y-28,x+10,y-18],fill=INK);D.rectangle([x-3,y-8,x+3,y],fill='#ffb04a');D.rectangle([x+14,y-6,x+20,y],fill='#3b3a48');block(x-15,y-28,x+20,y)
def spa(x,y):
    D.ellipse([x-20,y-8,x+20,y+8],fill=INK);D.ellipse([x-18,y-7,x+18,y+7],fill='#7fd0d0');D.ellipse([x-12,y-4,x+8,y+3],fill='#a8e8e0')
    D.rectangle([x-26,y-18,x-14,y-6],fill=INK);D.rectangle([x-25,y-17,x-15,y-6],fill='#a8743e');D.polygon([(x-28,y-18),(x-20,y-24),(x-12,y-18)],fill='#c8323a');block(x-28,y-24,x+20,y+8)
def mine(x,y):
    D.pieslice([x-14,y-20,x+14,y+8],180,360,fill=INK);D.pieslice([x-12,y-18,x+12,y+6],180,360,fill='#1d1010');D.rectangle([x-14,y-7,x-10,y],fill='#8a5a3a');D.rectangle([x+10,y-7,x+14,y],fill='#8a5a3a');D.rectangle([x-14,y-9,x+14,y-6],fill='#8a5a3a')
    block(x-14,y-18,x+14,y-4)
RAIL=smooth([(1346,548),(1320,510),(1290,480),(1250,450)],12)
D.line(RAIL,fill='#5a3a26',width=6);D.line(RAIL,fill='#8d877a',width=1)
for i in range(0,len(RAIL),3):x,y=RAIL[i];D.line([(x-3,y-3),(x+3,y+3)],fill='#3a2a20')
# 树、石头
roadmask=np.zeros((WH,WW),bool);tmp=Image.new('L',(WW,WH),0);TD=ImageDraw.Draw(tmp)
for sp in roadpts:TD.line(sp,fill=255,width=16)
for k,(x,y) in P.items():TD.ellipse([x-34,y-30,x+34,y+22],fill=255)
TD.ellipse([LAKE[0]-74,LAKE[1]-50,LAKE[0]+74,LAKE[1]+50],fill=255)
for sp in LAVA:TD.line(sp,fill=255,width=20)
roadmask=np.array(tmp)>0
fn=fbm(60,151,3);items=[]
for yy in range(10,WH-4,6):
    for xx in range(4,WW-4,7):
        x=xx+int(rng.integers(-2,3));y=yy+int(rng.integers(-2,3))
        if not land[y,x] or beach[y,x] or roadmask[y,x] or mt[y,x]:continue
        if iceK[y,x] and fn[y,x]>.56 and rng.random()<.7:items.append((y,x,'pine'))
        elif iceK[y,x] and rng.random()<.01:items.append((y,x,'snowman'))
        elif fireK[y,x] and vol[y,x]<.55 and rng.random()<(.12 if fn[y,x]>.6 else .015):items.append((y,x,'basalt' if rng.random()<.6 else 'deadpine'))
items.sort()
for y,x,k in items:{'pine':pine,'snowman':snowman,'basalt':basalt,'deadpine':deadpine}[k](x,y)
props=[(790,lambda:tent(286,786)),(770,lambda:shop(390,770)),(230,lambda:ice_palace(590,230)),(420,lambda:aurora_stone(330,420)),(452,lambda:forge(1100,452)),(700,lambda:smithy(1262,700)),(560,lambda:spa(1020,560)),(560,lambda:mine(1340,560))]
for x,y in[(400,690),(440,706),(420,722),(390,712),(450,684)]:props.append((y,(lambda a,b:lambda:igloo(a,b))(x,y)))
for y,fn_ in sorted(props,key=lambda t:t[0]):fn_()
# 神龛小岛（冰火交界）：一半蓝一半红的小庙
def shrine2(x,y):
    D.rectangle([x-10,y-12,x+10,y],fill=INK);D.rectangle([x-9,y-11,x,y-1],fill='#cfe6f2');D.rectangle([x,y-11,x+9,y-1],fill='#e8b08a')
    D.polygon([(x-14,y-11),(x,y-20),(x+14,y-11)],fill=INK);D.polygon([(x-12,y-12),(x,y-19),(x,y-12)],fill='#2d6e9a');D.polygon([(x,y-19),(x+12,y-12),(x,y-12)],fill='#c8323a')
    D.rectangle([x-2,y-7,x+1,y-1],fill='#e9b44c');block(x-14,y-20,x+14,y)
shrine2(820,492)
stone_bridge([(720,520),(770,505),(800,500)]);stone_bridge([(840,500),(880,505),(930,520)])
# 船坞（到达点）
D.line([(250,800),(222,836)],fill=INK,width=8);D.line([(250,800),(222,836)],fill='#8a5a3a',width=6);WD.line([(250,800),(222,836)],fill=255,width=8)
# 路最后刷一遍能走
for sp in roadpts:WD.line(sp,fill=255,width=7)
# ---------- 运行时数据 ----------
cell=4;gh,gw=WH//cell,WW//cell
wa=np.array(walkim).astype(np.float32)
g_=wa[:gh*cell,:gw*cell].reshape(gh,cell,gw,cell)
grid=np.where((g_==255).mean((1,3))>.6,255,0).astype(np.uint8)
def rle(gr):
    f=gr.flatten();out=[];i=0;n=len(f)
    while i<n:
        v=f[i];j=i
        while j<n and f[j]==v:j+=1
        out.append({0:'x',128:'y',255:'z'}[int(v)]+format(j-i,'x'));i=j
    return ''.join(out)
def snap(x,y,r=40):
    cx,cy=int(x//cell),int(y//cell);best=None
    for dy in range(-r//cell,r//cell+1):
        for dx in range(-r//cell,r//cell+1):
            gx_,gy_=cx+dx,cy+dy
            if 0<=gx_<gw and 0<=gy_<gh and grid[gy_,gx_]==255:
                d=dx*dx+dy*dy
                if best is None or d<best[0]:best=(d,gx_,gy_)
    if not best:return snap(x+(800-x)*.1,y+(500-y)*.1,r)
    return [best[1]*cell+cell//2,best[2]*cell+cell//2]
NODES=[('camp','冰火渡口',P['camp'],'npc','andi','安迪也跟着坐船来了'),('shop','异世界小卖部·分店',P['shop'],'shop',None,'猫耳店主的分店，有新货'),
 ('snow','极光雪原',P['snow'],'level','snow','冰面会打滑，雪球越滚越大'),('ice','冰宫',(590,248),'level','icedrag','被寒气打中会冻住'),('rg3','冰川滑道',P['rg3'],'level','rg3','一路打滑往下冲'),
 ('shrine','冰火神龛',(820,505),'level','shrine2','空中连续弹反，不能落地'),('lava','岩浆峡谷',P['lava'],'level','lava','岩浆一直在往上涨'),('rg4','火山矿车',(1340,575),'level','rg4','矿车自己往前冲，跳轨道'),
 ('forge','火山熔炉',(1100,462),'level','forge','冰火两种样子来回变的黑龙')]
NPCS=[('snowman','雪人奶蛙',(360,740)),('icefish','冰钓老蛙',(530,560)),('spa','温泉老板',(1050,580)),('smith','铁匠奶蛙',(1240,718)),('station','矿车站长',(1310,590)),('wizard','神龛巫师',(806,520))]
COINS=[(250,560),(470,300),(700,380),(640,780),(520,860),(960,640),(1080,780),(1360,740),(1440,430),(1000,300),(760,700),(330,880)]
out={'W':WW,'H':WH,'cell':cell,'gw':gw,'gh':gh,
 'nodes':[{'k':k,'n':n,'x':snap(*xy)[0],'y':snap(*xy)[1],'type':t,'stage':s,'desc':d} for k,n,xy,t,s,d in NODES],
 'npcs':[{'k':k,'n':n,'x':snap(*xy)[0],'y':snap(*xy)[1]} for k,n,xy in NPCS],'coins':[snap(*xy) for xy in COINS],
 'smoke':[[1192,358],[1270,672],[1180,365]],'lavaPts':[[round(x),round(y)] for sp in LAVA for (x,y) in sp[::3]],'volcano':[1180,370],'aurora':[330,380],'lake':list(LAKE),
 'regions':[['冰火渡口',300,780,70],['冰屋村',420,700,60],['极光雪原',330,420,110],['冰湖',470,520,70],['冰宫',590,240,90],['冰川滑道',690,620,60],['冰火神龛',820,500,50],['温泉',1020,560,50],['火山熔炉',1100,452,70],['火山口',1180,380,60],['岩浆峡谷',1110,690,90],['铁匠铺',1262,700,50],['矿山',1340,560,60]],
 'coinKey':'m2_'}
# 走不到的地方挖通
def reach(thr=255):
    sx,sy=out['nodes'][0]['x']//cell,out['nodes'][0]['y']//cell;seen=np.zeros_like(grid,bool);q=deque([(sx,sy)]);seen[sy,sx]=1
    while q:
        x,y=q.popleft()
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if 0<=nx<gw and 0<=ny<gh and not seen[ny,nx] and grid[ny,nx]>=thr:seen[ny,nx]=1;q.append((nx,ny))
    return seen
def carve(tx,ty):
    seen=reach();tx//=cell;ty//=cell
    if seen[ty,tx]:return
    prev={(tx,ty):None};q=deque([(tx,ty)]);end=None
    while q:
        x,y=q.popleft()
        if seen[y,x]:end=(x,y);break
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if 0<=nx<gw and 0<=ny<gh and (nx,ny) not in prev:prev[(nx,ny)]=(x,y);q.append((nx,ny))
    c=end;n=0
    while c:
        if grid[c[1],c[0]]<255:grid[c[1],c[0]]=255;n+=1
        c=prev[c]
    print('carved',n,'to',tx*cell,ty*cell)
for n in out['nodes']+out['npcs']:carve(n['x'],n['y'])
for c in out['coins']:carve(*c)
out['walk']=rle(grid)
open(OUT+'worlddata2.js','w').write('window.WORLD2='+json.dumps(out,ensure_ascii=False)+';')
im.save(OUT+'world2.png',optimize=True);im.resize((800,500),Image.NEAREST).save('/tmp/world2_half.png');print('ok',len(items))
