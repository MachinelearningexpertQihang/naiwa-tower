"""大海上的岛：一座岛一张透明 PNG（2 倍精度），海水在游戏里实时画（会动）。
每座岛：地形高度图 + 光照明暗 + 沙滩 + 浅水光圈 + 浪花 + 自己的地标（码头、火山、冰宫、古堡……）
输出 assets/sea/<k>.png 和 assets/sea/seadata.js（每座岛的大小，给碰撞和摆放用）"""
import numpy as np, math, random, json, os
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
OUT='/home/claude/shengsi/assets/sea/';os.makedirs(OUT,exist_ok=True)
S=2           # 2 倍精度
PAD=22        # 浅水光圈留的边（逻辑像素）
INK=(29,26,34)
def vnoise(h,w,cell,seed):
    r=np.random.default_rng(seed);gh,gw=h//cell+3,w//cell+3;grid=r.random((gh,gw))
    ys=np.arange(h)/cell;xs=np.arange(w)/cell;y0=ys.astype(int);x0=xs.astype(int);fy=ys-y0;fx=xs-x0;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
    a=grid[y0][:,x0];b=grid[y0][:,x0+1];c=grid[y0+1][:,x0];d=grid[y0+1][:,x0+1]
    return (a*(1-fx)+b*fx)*(1-fy[:,None])+(c*(1-fx)+d*fx)*fy[:,None]
def fbm(h,w,cell,seed,oc=4):
    s=0;a=1;t=0
    for i in range(oc):s=s+vnoise(h,w,max(2,cell>>i),seed+i)*a;t+=a;a*=.5
    return s/t
def C(s):return np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def lerpc(a,b,t):return a*(1-t)+b*t

THEMES={
 'grass':dict(sand='#ecd59c',bands=[(0,'#8cc072'),(.25,'#6fae63'),(.55,'#549353'),(.8,'#8d877a'),(.93,'#b9b2a2')]),
 'sakura':dict(sand='#f0dca6',bands=[(0,'#9ccf7f'),(.3,'#7fbb6c'),(.6,'#63a25e'),(.85,'#8d877a')]),
 'ink':dict(sand='#d8cfb4',bands=[(0,'#8aa48c'),(.2,'#6d8b76'),(.45,'#556f63'),(.7,'#3f5450'),(.86,'#cfd8d2'),(.95,'#f2f4ef')]),
 'ruin':dict(sand='#cfc5a8',bands=[(0,'#8e9a7e'),(.3,'#7b8470'),(.6,'#8a8a84'),(.85,'#a9a79e')]),
 'treasure':dict(sand='#f1d99a',bands=[(0,'#e3c98a'),(.3,'#8cc072'),(.6,'#6aa85f'),(.85,'#8d877a')]),
 'snow':dict(sand='#cdd8de',bands=[(0,'#e6eef3'),(.3,'#f4f8fb'),(.6,'#dce8f0'),(.8,'#c4d8e6'),(.92,'#ffffff')]),
 'glacier':dict(sand='#bcd2de',bands=[(0,'#dbeaf2'),(.3,'#bfe0f2'),(.6,'#9fd0ef'),(.85,'#e8f6ff')]),
 'volcano':dict(sand='#3c3540',bands=[(0,'#5a4c4a'),(.25,'#4a3f45'),(.5,'#3b3239'),(.75,'#5b4b48'),(.9,'#7a5a4a')]),
 'mine':dict(sand='#5b4a44',bands=[(0,'#8a6a50'),(.3,'#76563f'),(.6,'#634633'),(.85,'#8d775f')]),
 'forge':dict(sand='#2e2930',bands=[(0,'#3d3439'),(.3,'#332b31'),(.6,'#2a2329'),(.85,'#4a3a36')]),
 'split':dict(sand='#8a8a90',bands=[(0,'#e6eef3'),(.5,'#c4d8e6')]),
 'circus':dict(sand='#f6d6dc',bands=[(0,'#c9e6a8'),(.4,'#ffd1ea'),(.7,'#f6b6d2')]),
 'castle':dict(sand='#5a4a5e',bands=[(0,'#4a4256'),(.3,'#3a3346'),(.6,'#2e2838'),(.85,'#5a5068')]),
}

def terrain(k,w,h,theme,blobs,seed,peak=None):
    """返回 (RGBA 图, 陆地 mask, 高度) —— 坐标都是 2 倍精度"""
    W,H=(w+PAD*2)*S,(h+PAD*2)*S
    Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    f=np.zeros((H,W),np.float32)
    for (cx,cy,rx,ry,a) in blobs:
        cx=(cx+PAD)*S;cy=(cy+PAD)*S;rx*=S;ry*=S
        f+=a*np.clip(1-((X-cx)/rx)**2-((Y-cy)/ry)**2,0,None)**1.2
    n1=fbm(H,W,60,seed);n2=fbm(H,W,16,seed+7,3);n3=fbm(H,W,5,seed+13,2)
    f=f+(n1-.5)*.45+(n2-.5)*.14+(n3-.5)*.05
    if peak:  # 尖山（火山锥、墨山）
        for (px,py,pr,ph) in peak:
            d=np.hypot(X-(px+PAD)*S,Y-(py+PAD)*S)/(pr*S);f+=ph*np.clip(1-d,0,None)**1.6
    T=.28
    land=f>T
    land=ndimage.binary_opening(land,iterations=2)
    lab,n=ndimage.label(land)
    if n>1:
        sz=ndimage.sum(land,lab,range(1,n+1));keep=[i+1 for i,s in enumerate(sz) if s>200*S*S]
        land=np.isin(lab,keep)
    dist=ndimage.distance_transform_edt(~land)
    din=ndimage.distance_transform_edt(land)
    hgt=np.clip((f-T)/max(.01,f[land].max()-T if land.any() else 1),0,1)
    th=THEMES[theme]
    # 地面颜色：按高度分带
    col=np.zeros((H,W,3),np.float32);bands=th['bands']
    for i,(t0,c0) in enumerate(bands):
        t1,c1=(bands[i+1] if i+1<len(bands) else (1.01,c0))
        m=(hgt>=t0)&(hgt<t1);u=np.clip((hgt-t0)/max(.001,t1-t0),0,1)[...,None]
        col=np.where(m[...,None],lerpc(C(c0),C(c1),u*.6),col)
    # 沙滩
    beach=(din<4*S)&land
    col=np.where(beach[...,None],C(th['sand']),col)
    # 光照
    gy,gx=np.gradient(ndimage.gaussian_filter(f,2.5))
    sh=np.clip(.5+(-gx-gy)*9*S/2,0,1)
    col=col*(.78+.44*sh[...,None])
    # 细碎纹理
    col=col*(.95+.1*n3[...,None])
    # 描边
    edge=land&(din<=1.2*S)
    col=np.where(edge[...,None],np.array(INK,np.float32),col)
    # 海：浅水光圈 + 白浪
    rgba=np.zeros((H,W,4),np.float32)
    rgba[...,:3]=col;rgba[...,3]=np.where(land,255,0)
    cold=theme in('snow','glacier','split')
    hot=theme in('volcano','forge','mine')
    sw=C('#bfe8dc') if not cold else C('#cfeaf6')
    if hot:sw=C('#8fb8b4')
    a=np.clip(1-dist/(PAD*S*.9),0,1)**1.6*170
    foam=(dist>0)&(dist<2.2*S)
    sea=~land
    rgba[...,:3]=np.where(sea[...,None],sw,rgba[...,:3])
    rgba[...,3]=np.where(sea,a,rgba[...,3])
    rgba[...,:3]=np.where(foam[...,None],C('#ffffff'),rgba[...,:3]);rgba[...,3]=np.where(foam,230,rgba[...,3])
    ring=(dist>5*S)&(dist<6.4*S)&(n2>.5)
    rgba[...,:3]=np.where(ring[...,None],C('#ffffff'),rgba[...,:3]);rgba[...,3]=np.where(ring,np.maximum(rgba[...,3],120),rgba[...,3])
    im=Image.fromarray(np.clip(rgba,0,255).astype(np.uint8),'RGBA')
    return im,land,hgt,f

# ---------- 地标小画笔（坐标都按逻辑像素，内部 ×2） ----------
class Pen:
    def __init__(s,im,land):s.im=im;s.d=ImageDraw.Draw(im);s.land=land
    def P(s,x,y):return ((x+PAD)*S,(y+PAD)*S)
    def on(s,x,y):
        X,Y=s.P(x,y);X=int(X);Y=int(Y)
        return 0<=Y<s.land.shape[0] and 0<=X<s.land.shape[1] and s.land[Y,X]
    def ell(s,x,y,rx,ry,fill,ol=INK,w=1):
        a=s.P(x-rx,y-ry);b=s.P(x+rx,y+ry);s.d.ellipse([a,b],fill=fill,outline=ol,width=w*S if ol else 0)
    def rect(s,x,y,w,h,fill,ol=INK):
        a=s.P(x,y);b=s.P(x+w,y+h);s.d.rectangle([a,b],fill=fill,outline=ol,width=S if ol else 0)
    def poly(s,pts,fill,ol=INK):
        s.d.polygon([s.P(*p) for p in pts],fill=fill,outline=ol,width=S if ol else 0)
    def line(s,pts,fill,w=1):s.d.line([s.P(*p) for p in pts],fill=fill,width=int(w*S))
    def shadow(s,x,y,rx,ry=None):
        ry=ry or rx*.45;a=s.P(x-rx,y-ry);b=s.P(x+rx,y+ry)
        ov=Image.new('RGBA',s.im.size,(0,0,0,0));ImageDraw.Draw(ov).ellipse([a,b],fill=(20,15,30,70));s.im.alpha_composite(ov)
    # 常用东西
    def tree(s,x,y,r=5,c='#4f8f4a',hi='#79b866'):
        s.shadow(x+2,y+r*.9,r*.9);s.rect(x-1,y,2,r*.8,'#6b4a2c',None);s.ell(x,y-r*.3,r,r*.9,c);s.ell(x-r*.3,y-r*.6,r*.45,r*.4,hi,None)
    def pine(s,x,y,r=5,c='#2f5e4f',snow=False):
        s.shadow(x+2,y+2,r*.8);s.poly([(x-r,y),(x,y-r*2.4),(x+r,y)],c)
        if snow:s.poly([(x-r*.45,y-r*1.3),(x,y-r*2.4),(x+r*.45,y-r*1.3)],'#f4f8fb',None)
    def palm(s,x,y,r=6):
        s.shadow(x+3,y+1,r*.8);s.line([(x,y),(x+1,y-r*1.4)],'#8a5a3a',1.6)
        for a in(-2.6,-1.9,-1.2,-.5,.2):s.poly([(x+1,y-r*1.4),(x+1+math.cos(a)*r*1.3,y-r*1.4+math.sin(a)*r*.9+r*.4),(x+1+math.cos(a+.3)*r*.9,y-r*1.4+math.sin(a+.3)*r*.6)],'#5aa05a')
    def house(s,x,y,w=9,h=7,roof='#c8553d',wall='#f6ecd6',snow=False):
        s.shadow(x+w*.6,y+h*.2,w*.7,3);s.rect(x-w/2,y-h,w,h,wall);s.poly([(x-w/2-2,y-h),(x,y-h-w*.6),(x+w/2+2,y-h)],'#f4f8fb' if snow else roof);s.rect(x-1,y-h*.5,2,h*.5,'#6b4a2c',None)
    def tent(s,x,y,w=10,c1='#e94f6a',c2='#fff3e6'):
        s.shadow(x+2,y,w*.7,3);s.poly([(x-w/2,y),(x,y-w),(x+w/2,y)],c1)
        for i in range(3):s.poly([(x-w/2+i*w/3,y),(x,y-w),(x-w/2+i*w/3+w/6,y)],c2,None)
    def flag(s,x,y,c='#e94f6a'):s.line([(x,y),(x,y-12)],INK,1);s.poly([(x,y-12),(x+7,y-10),(x,y-8)],c)

def save(k,im,w,h,meta):
    im.save(OUT+k+'.png',optimize=True);META[k]=dict(w=w,h=h,pad=PAD,**meta)
META={}
rng=random.Random(5)
def scatter(p,n,fn,area,tries=400,cond=None):
    x0,y0,x1,y1=area;got=0
    for _ in range(tries):
        if got>=n:break
        x=rng.uniform(x0,x1);y=rng.uniform(y0,y1)
        if p.on(x,y) and p.on(x,y+3) and (cond is None or cond(x,y)):fn(x,y);got+=1

# ===== 第一章：奶黄海域 =====
def tut():
    w,h=120,84;im,land,hg,f=terrain('tut',w,h,'grass',[(60,44,50,32,1.0),(40,50,22,18,.5)],101);p=Pen(im,land)
    scatter(p,5,lambda x,y:p.palm(x,y,6),(10,10,110,40))
    # 训练场：木桩奶蛙 + 靶子 + 旗
    p.shadow(62,52,10,4);p.rect(55,44,14,8,'#d9b98a');p.ell(62,40,6,6,'#f2d06b');p.ell(60,39,1,1,INK,None);p.ell(64,39,1,1,INK,None)
    p.ell(80,48,6,6,'#fff3e6');p.ell(80,48,4,4,'#e94f6a',None);p.ell(80,48,2,2,'#fff3e6',None);p.line([(80,54),(80,60)],INK,1)
    p.flag(40,50,'#3bb2a0');p.tent(46,62,12,'#3bb2a0','#fff3e6')
    save('tut',im,w,h,{})
def harbor1():
    w,h=210,140;im,land,hg,f=terrain('harbor1',w,h,'grass',[(110,70,95,52,1.0),(60,85,40,35,.6),(160,60,40,30,.5)],202);p=Pen(im,land)
    # 码头（往下伸进海里）
    p.shadow(108,136,14,3);p.rect(100,104,16,40,'#a0703e')
    for yy in range(106,142,4):p.line([(100,yy),(116,yy)],'#6b4a2c',.6)
    p.rect(118,118,10,6,'#a0703e')
    # 小镇
    cols=['#c8553d','#3bb2a0','#e9b44c','#7a5ab0','#c8553d']
    for i,(x,y) in enumerate([(78,80),(94,72),(122,74),(138,82),(108,90),(86,98),(130,98)]):p.house(x,y,10,8,cols[i%5])
    # 灯塔
    p.shadow(176,76,6,3);p.poly([(171,76),(173,46),(179,46),(181,76)],'#fff3e6');p.rect(172,54,8,4,'#e94f6a',None);p.rect(172,64,8,4,'#e94f6a',None);p.rect(171,40,10,6,'#ffd23f');p.poly([(170,40),(176,34),(182,40)],'#e94f6a')
    scatter(p,9,lambda x,y:p.tree(x,y,5),(20,30,200,70))
    for x,y in[(112,112),(104,120)]:p.rect(x,y,5,4,'#c89a5a')
    save('harbor1',im,w,h,{})
def ink():
    w,h=180,150;im,land,hg,f=terrain('ink',w,h,'ink',[(90,80,78,58,1.0)],303,peak=[(80,70,40,1.4),(120,82,30,1.0),(55,95,22,.7)]);p=Pen(im,land)
    # 山顶亭子
    p.shadow(82,58,6,2);p.rect(77,50,10,7,'#c8553d');p.poly([(73,50),(82,42),(91,50)],'#2b2433');p.poly([(75,44),(82,38),(89,44)],'#2b2433')
    scatter(p,10,lambda x,y:p.pine(x,y,4,'#3f5c4e'),(15,90,170,140),cond=lambda x,y:True)
    save('ink',im,w,h,{})
def sakura():
    w,h=160,110;im,land,hg,f=terrain('sakura',w,h,'sakura',[(80,56,70,42,1.0)],404);p=Pen(im,land)
    scatter(p,16,lambda x,y:p.tree(x,y,rng.uniform(5,7),'#f4a6c8','#ffd1ea'),(10,15,150,95))
    for x,y in[(60,70),(100,60),(80,82)]:
        if p.on(x,y):p.ell(x,y,4,3,'#e94f6a');p.ell(x-1,y-1,1,1,'#fff',None)
    save('sakura',im,w,h,{})
def shrine():
    w,h=120,90;im,land,hg,f=terrain('shrine',w,h,'grass',[(60,46,48,32,1.0)],505);p=Pen(im,land)
    p.shadow(60,46,14,4);p.rect(50,34,20,12,'#c8553d');p.poly([(45,34),(60,24),(75,34)],'#2b2433');p.rect(57,40,6,6,'#160f1c',None)
    # 鸟居
    p.rect(52,62,2,12,'#e94f6a',None);p.rect(66,62,2,12,'#e94f6a',None);p.rect(49,60,22,3,'#e94f6a');p.line([(60,48),(60,76)],'#d9c9a3',2)
    for x in(46,74):p.rect(x-1,52,3,5,'#ff8fc8')
    scatter(p,6,lambda x,y:p.tree(x,y,5,'#4f8f4a'),(5,10,115,85),cond=lambda x,y:abs(x-60)>20)
    save('shrine',im,w,h,{})
def ruin():
    w,h=180,130;im,land,hg,f=terrain('ruin',w,h,'ruin',[(90,66,78,50,1.0),(140,50,30,26,.5)],606,peak=[(100,60,40,.6)]);p=Pen(im,land)
    for x,y,hh in[(70,70,14),(82,64,18),(110,62,16),(124,72,12),(96,84,10)]:
        p.shadow(x+2,y,4,2);p.rect(x-3,y-hh,6,hh,'#b9b2a2');p.rect(x-4,y-hh-2,8,3,'#d8d2c4')
    p.rect(88,60,24,3,'#d8d2c4')
    scatter(p,7,lambda x,y:p.tree(x,y,4,'#5a6e50'),(10,20,170,120))
    save('ruin',im,w,h,{})
def treasure():
    w,h=160,120;im,land,hg,f=terrain('treasure',w,h,'treasure',[(80,62,68,44,1.0)],707);p=Pen(im,land)
    scatter(p,8,lambda x,y:p.palm(x,y,7),(10,10,150,110))
    # 大茶杯
    p.shadow(84,64,16,4);p.ell(84,62,15,5,'#fff3e6');p.poly([(69,52),(99,52),(95,66),(73,66)],'#fff3e6');p.ell(84,52,15,5,'#e9b4c8');p.ell(84,52,12,3.5,'#8a4a2a',None)
    p.ell(101,58,4,5,None);
    # 宝箱 + X
    p.line([(54,80),(62,88)],'#c8553d',1.6);p.line([(62,80),(54,88)],'#c8553d',1.6)
    p.rect(108,78,10,7,'#a0703e');p.rect(108,78,10,3,'#e9b44c')
    save('treasure',im,w,h,{})
# ===== 第二章：冰火海域 =====
def harbor2():
    w,h=190,130;im,land,hg,f=terrain('harbor2',w,h,'snow',[(95,64,84,48,1.0)],808);p=Pen(im,land)
    p.rect(88,98,14,40,'#8a6a50')
    for yy in range(100,136,4):p.line([(88,yy),(102,yy)],'#5a4434',.6)
    for i,(x,y) in enumerate([(70,70),(86,64),(110,66),(126,74),(98,82),(78,88)]):p.house(x,y,10,8,'#7a5ab0',('#e6dccb'),snow=True)
    p.rect(140,62,8,14,'#5a4434');p.ell(144,56,5,4,'#e8602a',None)  # 铁匠炉
    scatter(p,8,lambda x,y:p.pine(x,y,4,'#2f5e4f',True),(10,20,180,110))
    save('harbor2',im,w,h,{})
def snow():
    w,h=200,140;im,land,hg,f=terrain('snow',w,h,'snow',[(100,70,88,54,1.0)],909,peak=[(130,60,36,.5)]);p=Pen(im,land)
    scatter(p,16,lambda x,y:p.pine(x,y,rng.uniform(4,6),'#2f5e4f',True),(10,10,190,130))
    for x,y in[(70,80),(84,86)]:p.shadow(x+2,y+1,6,2);p.ell(x,y-3,6,5,'#f4f8fb');p.rect(x-2,y-3,4,3,'#9fb6c4',None)
    p.ell(132,56,9,7,'#dff3ff');p.ell(132,48,6,6,'#f4f8fb');p.ell(130,47,1,1,INK,None);p.ell(134,47,1,1,INK,None)   # 大雪人（雪王的地盘）
    save('snow',im,w,h,{})
def glacier():
    w,h=170,110;im,land,hg,f=terrain('glacier',w,h,'glacier',[(85,56,76,42,1.0)],1010,peak=[(70,50,40,.6)]);p=Pen(im,land)
    for i in range(14):
        x=rng.uniform(20,150);y=rng.uniform(20,90)
        if p.on(x,y+4):s=rng.uniform(3,6);p.poly([(x-s,y+4),(x,y-s*1.8),(x+s,y+4)],'#bfe4ff');p.poly([(x-s*.3,y),(x,y-s*1.8),(x+s*.2,y)],'#ffffff',None)
    for i in range(6):
        x=rng.uniform(40,130);y=rng.uniform(50,90)
        if p.on(x,y):p.ell(x,y,1.6,2.2,'#2b2433');p.ell(x,y+.4,1,1.4,'#f6f9fc',None)
    save('glacier',im,w,h,{})
def icepal():
    w,h=180,140;im,land,hg,f=terrain('icepal',w,h,'snow',[(90,74,80,52,1.0)],1111);p=Pen(im,land)
    p.shadow(92,82,30,6)
    for x,hh,wd in[(70,28,10),(84,40,10),(96,50,12),(110,38,10),(122,26,10)]:
        p.poly([(x-wd/2,82),(x-wd/2,82-hh),(x,82-hh-12),(x+wd/2,82-hh),(x+wd/2,82)],'#bfe4ff');p.poly([(x-wd/4,82-hh+4),(x,82-hh-10),(x+wd/6,82-hh+4)],'#ffffff',None)
    p.rect(90,70,12,12,'#7fc6ef');p.ell(96,70,6,6,'#7fc6ef')
    scatter(p,8,lambda x,y:p.pine(x,y,4,'#2f5e4f',True),(10,10,170,130),cond=lambda x,y:abs(x-96)>40 or y>95)
    save('icepal',im,w,h,{})
def volcano():
    w,h=210,170;im,land,hg,f=terrain('volcano',w,h,'volcano',[(105,90,92,64,1.0)],1212,peak=[(105,80,60,1.8)]);p=Pen(im,land)
    # 火山口 + 岩浆河
    p.ell(105,72,14,9,'#2a2329');p.ell(105,73,11,6,'#e8602a',None);p.ell(103,72,6,3,'#ffd07a',None)
    for path in[[(105,80),(98,96),(92,112),(80,128)],[(108,80),(118,98),(124,114),(140,132)]]:
        p.line(path,'#e8602a',3.2);p.line(path,'#ffb04a',1.2)
    save('volcano',im,w,h,{})
def mine():
    w,h=160,120;im,land,hg,f=terrain('mine',w,h,'mine',[(80,62,70,46,1.0)],1313,peak=[(70,50,34,.8)]);p=Pen(im,land)
    p.ell(70,58,10,8,INK);p.ell(70,60,8,6,'#160f1c',None);p.rect(60,50,20,3,'#8a5a3a')
    pts=[(70,66),(80,76),(96,80),(112,74),(124,86)]
    p.line(pts,'#5a3a26',3);p.line(pts,'#8d877a',1)
    for x,y in[(98,79),(116,77)]:p.rect(x-4,y-5,8,5,'#6b4a2c')
    for i in range(4):
        x=rng.uniform(30,130);y=rng.uniform(30,100)
        if p.on(x,y):p.ell(x,y,2,1.4,'#e8602a',None)
    save('mine',im,w,h,{})
def split():
    w,h=130,96;im,land,hg,f=terrain('split',w,h,'split',[(65,50,54,36,1.0)],1414);p=Pen(im,land)
    # 右半边烧成黑色玄武岩 + 岩浆缝
    a=np.array(im).astype(np.float32);H_,W_=a.shape[:2];Xg=np.arange(W_)[None,:].repeat(H_,0)
    right=(Xg>(65+PAD)*S+np.sin(np.arange(H_)[:,None]/9)*8)&land&(a[...,3]>250)
    a[...,:3]=np.where(right[...,None],a[...,:3]*np.array([.32,.27,.3]),a[...,:3]);im=Image.fromarray(a.astype(np.uint8),'RGBA');p=Pen(im,land)
    p.line([(70,30),(80,50),(76,70)],'#e8602a',1.4)
    p.shadow(65,52,12,3);p.rect(57,40,16,12,'#6a5a78');p.poly([(53,40),(65,30),(77,40)],'#2b2433')
    for x,c in[(48,'#7fc6ef'),(82,'#e8602a')]:p.rect(x-2,44,4,6,c);p.ell(x,43,2,2,'#fff3c4',None)
    save('split',im,w,h,{})
def forge():
    w,h=200,160;im,land,hg,f=terrain('forge',w,h,'forge',[(100,82,86,58,1.0)],1515,peak=[(100,70,40,.6)]);p=Pen(im,land)
    # 岩浆护城河
    p.ell(100,80,44,24,None,'#e8602a',2)
    p.shadow(100,84,30,6)
    p.rect(76,58,48,26,'#2a2329');p.rect(70,48,12,36,'#2a2329');p.rect(118,48,12,36,'#2a2329')
    for x in(70,118):p.poly([(x-2,48),(x+6,36),(x+14,48)],'#3d2a2a')
    p.rect(92,40,16,18,'#2a2329');p.poly([(90,40),(100,26),(110,40)],'#3d2a2a')
    for x,y in[(84,66),(112,66),(100,48)]:p.rect(x-2,y,4,5,'#ffb04a',None)
    p.rect(95,72,10,12,'#e8602a',None)
    save('forge',im,w,h,{})
# ===== 以后的章节（锁着，雾里只露个影子） =====
def circus():
    w,h=220,150;im,land,hg,f=terrain('circus',w,h,'circus',[(110,76,96,58,1.0)],1616);p=Pen(im,land)
    p.tent(100,86,40,'#e94f6a','#fff3e6');p.tent(140,90,22,'#3bb2a0','#fff3e6');p.ell(70,70,16,16,None,'#7a5ab0',2)
    for a in range(0,360,45):p.line([(70,70),(70+16*math.cos(math.radians(a)),70+16*math.sin(math.radians(a)))],'#7a5ab0',.6)
    save('circus',im,w,h,{})
def castle():
    w,h=200,160;im,land,hg,f=terrain('castle',w,h,'castle',[(100,84,86,58,1.0)],1717,peak=[(100,70,40,.9)]);p=Pen(im,land)
    p.rect(80,52,40,30,'#1d1a22');
    for x,hh in[(78,44),(100,58),(122,40)]:p.rect(x-5,82-hh,10,hh,'#1d1a22');p.poly([(x-7,82-hh),(x,82-hh-14),(x+7,82-hh)],'#2b2433')
    for x,y in[(100,40),(90,64),(110,64)]:p.rect(x-1,y,3,4,'#ffd07a',None)
    for i in range(8):
        x=rng.uniform(20,180);y=rng.uniform(90,140)
        if p.on(x,y):p.line([(x,y),(x,y-7)],'#3a3346',1);p.line([(x,y-5),(x-3,y-8)],'#3a3346',.6);p.line([(x,y-4),(x+3,y-7)],'#3a3346',.6)
    save('castle',im,w,h,{})
for fn in(tut,harbor1,ink,sakura,shrine,ruin,treasure,harbor2,snow,glacier,icepal,volcano,mine,split,forge,circus,castle):fn();print(fn.__name__)
open(OUT+'seadata.js','w').write('window.SEAIMG='+json.dumps(META)+';')
