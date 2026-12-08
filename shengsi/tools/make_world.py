"""奶蛙·勇者之歌 第一座岛「奶黄岛」大地图生成器
输出：
  assets/map/world.png   1600×1000 底图（地形、海岸、河、路、田、树、房子、地标都画死在里面）
  assets/map/walk.png    400×250 行走网格（每格 4px；255=能走，0=不能走，128=要解锁才能走的沙洲）
  assets/map/world.json  运行时要用的点：地点、NPC、金币、炊烟、浪花、船航线、区域名……
全部用固定随机种子，改了坐标重新跑一遍就行
"""
import numpy as np, json, math, random
from PIL import Image, ImageDraw
WW, WH = 1600, 1000
OUT = '/home/claude/shengsi/assets/map/'
import os; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7); random.seed(7)

# ---------------- 噪声 ----------------
def vnoise(shape, cell, seed):
    r = np.random.default_rng(seed)
    gh, gw = shape[0]//cell+3, shape[1]//cell+3
    grid = r.random((gh, gw))
    ys = np.arange(shape[0])/cell; xs = np.arange(shape[1])/cell
    y0 = ys.astype(int); x0 = xs.astype(int); fy = ys-y0; fx = xs-x0
    fy = fy*fy*(3-2*fy); fx = fx*fx*(3-2*fx)
    a = grid[y0][:, x0]; b = grid[y0][:, x0+1]; c = grid[y0+1][:, x0]; d = grid[y0+1][:, x0+1]
    return (a*(1-fx)+b*fx)*(1-fy[:, None]) + (c*(1-fx)+d*fx)*fy[:, None]
def fbm(cell, seed, oct=4):
    s = 0; amp = 1; tot = 0
    for i in range(oct):
        s = s + vnoise((WH, WW), max(2, cell >> i), seed+i)*amp; tot += amp; amp *= .5
    return s/tot

Y, X = np.mgrid[0:WH, 0:WW].astype(np.float32)
n1 = fbm(96, 1); n2 = fbm(24, 11, 3); n3 = fbm(8, 21, 2)

# ---------------- 岛形 ----------------
BLOBS = [(400,600,250),(650,560,290),(900,520,320),(1150,560,280),(1300,650,200),(820,300,230),(1010,270,200),(640,340,170),
         (320,430,180),(250,640,170),(520,760,190),(800,770,220),(1060,780,200),(1260,800,150),(1390,470,150),(1130,390,200),(1200,300,120),
         (470,250,120),(700,860,120)]
NEG = [(612,940,128),(1190,985,110),(150,760,90),(1480,640,90),(870,120,70)]
ISLETS = [(1470,165,62),(118,880,52),(1520,860,50),(95,250,44),(1000,965,26),(330,955,30)]
f = np.zeros((WH, WW), np.float32)
for cx, cy, r in BLOBS: f += np.clip(1-((X-cx)**2+(Y-cy)**2)/r**2, 0, None)**1.5
for cx, cy, r in NEG:   f -= np.clip(1-((X-cx)**2+(Y-cy)**2)/r**2, 0, None)**1.2*1.4
for cx, cy, r in ISLETS: f += np.clip(1-((X-cx)**2+(Y-cy)**2)/r**2, 0, None)**1.3*1.3
f += (n1-.5)*.55 + (n2-.5)*.18 + (n3-.5)*.05
# 地图边缘一定是海
edge = np.minimum(np.minimum(X, WW-X), np.minimum(Y, WH-Y))
f -= np.clip(1-edge/60, 0, 1)*1.5
LAND_T = .34
land = f > LAND_T

# 高度：北边山脉（水墨山河）+ 东边小丘
def seg_dist(px, py, ax, ay, bx, by):
    vx, vy = bx-ax, by-ay; t = np.clip(((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy), 0, 1)
    return np.hypot(px-(ax+vx*t), py-(ay+vy*t))
RIDGE = [(520,250),(640,215),(760,250),(880,205),(1000,230),(1120,260),(1220,250)]
rd = np.full((WH, WW), 1e9, np.float32)
for i in range(len(RIDGE)-1): rd = np.minimum(rd, seg_dist(X, Y, *RIDGE[i], *RIDGE[i+1]))
rn = fbm(36, 31, 4); ridged = 1-np.abs(2*rn-1)
h = np.clip(1-rd/125, 0, 1)**1.1*(0.45+ridged*.95)
h += np.clip(1-np.hypot(X-300, Y-410)/90, 0, 1)*.35  # 神龛小山
h += np.clip(1-np.hypot(X-1250, Y-560)/120, 0, 1)*.25  # 雾山
h += (f-LAND_T)*.25 + n2*.12
h = np.where(land, h, 0)

# 区域：风暴湾（西南海湾）、雾林（东）
storm = np.clip(1-np.hypot(X-600, Y-960)/260, 0, 1)**.7
fogz = np.clip(1-np.hypot(X-1260, Y-570)/210, 0, 1)
inkz = np.clip(1-rd/190, 0, 1)

# ---------------- 底色 ----------------
C = lambda s: np.array([int(s[i:i+2], 16) for i in (1, 3, 5)], np.float32)
img = np.zeros((WH, WW, 3), np.float32)
depth = LAND_T - f
deep, sea, shal, shal2 = C('#1d4658'), C('#27606f'), C('#3a8a8c'), C('#5cae9f')
w = np.clip(depth/.5, 0, 1)
water = np.where((depth > .12)[..., None], sea*(1-w[..., None])+deep*w[..., None], np.where((depth > .05)[..., None], shal, shal2))
# 波纹：深水里的横向浪线
waves = ((np.sin(X*.09+n1*30+Y*.02)*np.sin(Y*.6+n2*8)) > .93) & (depth > .08)
water = np.where(waves[..., None], water*1.12+6, water)
# 风暴湾：发暗发灰
sg = np.array([0.6, 0.66, 0.74], np.float32)
water = water*(1-storm[..., None]*.45) + (water.mean(2, keepdims=True)*sg)*storm[..., None]*.45 - storm[..., None]*14
img = water

# 陆地
sand, sand2 = C('#e6d09a'), C('#cdb07a')
g1, g2, g3 = C('#93c36c'), C('#7cb05d'), C('#679a4f')
rock, rock2, snow = C('#8d877a'), C('#6d675f'), C('#f2efe6')
beach = land & (f < LAND_T+.05)
gn = n2*.6 + n3*.4
grass = np.where((gn > .58)[..., None], g1, np.where((gn > .44)[..., None], g2, g3))
# 山体颜色
mt = h > .55
mcol = np.where((h > 1.16)[..., None], snow, np.where((h > .86)[..., None], rock, np.where((h > .66)[..., None], rock2*1.05, C('#7c8a62'))))
lcol = np.where(mt[..., None], mcol, grass)
lcol = np.where(beach[..., None], np.where((n3 > .5)[..., None], sand, sand*.97+sand2*.03), lcol)
# 雾林：灰绿；水墨山：偏青灰
fogcol = lcol*.55 + C('#8f9a8c')*.45
lcol = lcol*(1-fogz[..., None]*.8) + fogcol*fogz[..., None]*.8
inkcol = lcol.mean(2, keepdims=True)*np.array([.92, .98, 1.04])
lcol = lcol*(1-inkz[..., None]*.35) + inkcol*inkz[..., None]*.35
# 风暴湾附近的陆地也暗一点
lcol = lcol*(1-storm[..., None]*.3)
# 地形明暗（光从左上来）
hh = h*90 + f*20
gx = np.zeros_like(hh); gy = np.zeros_like(hh)
gx[:, 1:-1] = hh[:, 2:]-hh[:, :-2]; gy[1:-1] = hh[2:]-hh[:-2]
shade = np.clip(-(gx+gy)*.5, -1.2, 1.2)
q = np.round(shade*3)/3   # 量化成几档，像素画的块面感
lcol = lcol*(1+q[..., None]*np.where(mt, .22, .09)[..., None])
# 山脚的悬崖暗线
cl = mt & ~np.roll(mt, -2, 0)
lcol = np.where(cl[..., None], C('#4d4842'), lcol)
img = np.where(land[..., None], lcol, img)
# 海岸白浪线 + 浅滩沙色
coast = (~land) & (depth < .022)
img = np.where(coast[..., None], C('#e9f2e4')*(1-storm[..., None]*.3), img)

# ---------------- 画笔 ----------------
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
D = ImageDraw.Draw(im)
walk = np.where(land & ~mt & ~beach | (land & beach), 255, 0).astype(np.uint8)  # 先按地形
walkim = Image.fromarray(walk); WD = ImageDraw.Draw(walkim)
INK = '#1d1a22'
def block(x0, y0, x1, y1): WD.rectangle([x0, y0, x1, y1], fill=0)
def allow(xy, width): WD.line(xy, fill=255, width=width)

def smooth(pts, n=10):
    out = []
    P = [pts[0]]+pts+[pts[-1]]
    for i in range(1, len(P)-2):
        p0, p1, p2, p3 = P[i-1], P[i], P[i+1], P[i+2]
        for k in range(n):
            t = k/n; t2 = t*t; t3 = t2*t
            out.append((0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                        0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)))
    out.append(pts[-1]); return out

# ---------------- 湖、河、瀑布 ----------------
LAKE = (930, 410, 44, 30)
D.ellipse([LAKE[0]-LAKE[2]-2, LAKE[1]-LAKE[3]-2, LAKE[0]+LAKE[2]+2, LAKE[1]+LAKE[3]+2], fill='#cdb07a')
D.ellipse([LAKE[0]-LAKE[2], LAKE[1]-LAKE[3], LAKE[0]+LAKE[2], LAKE[1]+LAKE[3]], fill='#3f8fa2')
D.ellipse([LAKE[0]-LAKE[2]+6, LAKE[1]-LAKE[3]+5, LAKE[0]+LAKE[2]-6, LAKE[1]+LAKE[3]-5], fill='#4b9fb0')
WD.ellipse([LAKE[0]-LAKE[2]-3, LAKE[1]-LAKE[3]-3, LAKE[0]+LAKE[2]+3, LAKE[1]+LAKE[3]+3], fill=0)
# 瀑布：从山上落进湖
for i in range(5): D.line([(942+i, 330), (942+i, 382)], fill=['#dff3f5', '#a9dbe2', '#e9f8f8', '#a9dbe2', '#dff3f5'][i])
D.rectangle([936, 378, 952, 384], fill='#f4fbfb')
RIVER = smooth([(930, 440), (950, 500), (925, 560), (965, 620), (1010, 690), (990, 760), (1030, 840), (1060, 915), (1080, 990)], 12)
RIVER2 = smooth([(700, 380), (660, 440), (600, 470), (520, 500), (420, 540), (330, 560), (230, 545), (140, 520), (60, 520)], 12)
for R_, wid in ((RIVER, 9), (RIVER2, 6)):
    D.line(R_, fill='#cdb07a', width=wid+4, joint='curve')
    D.line(R_, fill='#3f8fa2', width=wid, joint='curve')
    D.line(R_, fill='#5aaab8', width=max(2, wid-5), joint='curve')
    WD.line(R_, fill=0, width=wid+3)

# ---------------- 农田（风车附近的拼布田） ----------------
fields = []
for i in range(22):
    fx = 600+rng.integers(0, 260); fy = 590+rng.integers(0, 120)
    fw = int(rng.integers(26, 46)); fh = int(rng.integers(18, 30))
    if math.hypot(fx+fw/2-700, fy+fh/2-640) < 34: continue
    fields.append((fx, fy, fw, fh))
CROPS = [('#e2c15a', '#c9a443'), ('#9cc45a', '#7fa847'), ('#a98ad0', '#8a6db5'), ('#9b6b44', '#7f5535'), ('#d9a35a', '#bf8945')]
for (fx, fy, fw, fh) in fields:
    a, b = CROPS[int(rng.integers(0, len(CROPS)))]
    D.rectangle([fx-1, fy-1, fx+fw+1, fy+fh+1], fill='#6b8a4a')
    D.rectangle([fx, fy, fx+fw, fy+fh], fill=a)
    vert = rng.random() < .5
    for k in range(0, fw if vert else fh, 3):
        if vert: D.line([(fx+k, fy), (fx+k, fy+fh)], fill=b)
        else: D.line([(fx, fy+k), (fx+fw, fy+k)], fill=b)

# ---------------- 道路 ----------------
P = {  # 地点（运行时也用）
 'camp': (330, 705), 'shop': (402, 668), 'port': (560, 800), 'sea': (596, 905), 'light': (775, 905),
 'mill': (700, 640), 'ink': (900, 244), 'painter': (735, 425), 'fog': (1262, 560), 'shrine': (292, 392),
 'hid': (1470, 160), 'cross': (520, 615), 'bridge': (1012, 655), 'forest': (470, 470), 'farmhouse': (812, 700)}
ROADS = [
 ['camp', 'shop'], [(330, 705), (430, 720), (500, 760), 'port'], ['port', (585, 850), 'sea'],
 ['camp', (400, 640), 'cross'], ['cross', (610, 640), 'mill'], ['mill', (760, 660), 'farmhouse'], ['farmhouse', (900, 670), 'bridge'], ['bridge', (1110, 640), (1180, 600), 'fog'],
 ['cross', (520, 540), (560, 490), (650, 460), 'painter'], ['painter', (790, 400), (850, 360), (880, 310), 'ink'],
 ['camp', (300, 600), (260, 500), 'shrine'], ['port', (660, 850), (720, 880), 'light'], ['shrine', (380, 470), 'forest'],
 ['fog', (1330, 470), (1380, 330), (1400, 260)]]
roadpts = []
for r in ROADS:
    pts = [P[p] if isinstance(p, str) else p for p in r]
    sp = smooth(pts, 14) if len(pts) > 2 else pts
    roadpts.append(sp)
for sp in roadpts:
    D.line(sp, fill='#9c7646', width=7, joint='curve')
for sp in roadpts:
    D.line(sp, fill='#d0ab72', width=5, joint='curve')
    for i in range(0, len(sp), 3):
        x, y = sp[i]
        if rng.random() < .35: D.point((x+rng.integers(-2, 3), y+rng.integers(-1, 2)), fill='#b89260')
    WD.line(sp, fill=255, width=9)
# 桥（路过河的地方）
def bridge(x, y, horiz=True, L=22):
    if horiz:
        D.rectangle([x-L//2, y-5, x+L//2, y+5], fill=INK); D.rectangle([x-L//2+1, y-4, x+L//2-1, y+4], fill='#9a6a3e')
        for k in range(x-L//2+2, x+L//2-1, 3): D.line([(k, y-4), (k, y+4)], fill='#7a5030')
        D.line([(x-L//2, y-5), (x+L//2, y-5)], fill='#5a3a26'); D.line([(x-L//2, y+5), (x+L//2, y+5)], fill='#5a3a26')
    WD.rectangle([x-L//2-2, y-6, x+L//2+2, y+6], fill=255)
bridge(1012, 655, True, 26)
# 其它路和河相交的点自动搭桥
rv = np.zeros((WH, WW), bool)
for R_, wid in ((RIVER, 9), (RIVER2, 6)):
    tmp = Image.new('L', (WW, WH), 0); ImageDraw.Draw(tmp).line(R_, fill=255, width=wid); rv |= np.array(tmp) > 0
for sp in roadpts:
    last = -99
    for i, (x, y) in enumerate(sp):
        xi, yi = int(x), int(y)
        if 0 <= xi < WW and 0 <= yi < WH and rv[yi, xi] and i-last > 12:
            last = i; bridge(xi, yi, True, 20)

# ---------------- 树 ----------------
def tree(x, y, kind):
    if kind == 'pine':
        D.polygon([(x, y-15), (x-6, y-2), (x+6, y-2)], fill=INK)
        D.polygon([(x, y-14), (x-5, y-3), (x+5, y-3)], fill='#2f5e45')
        D.polygon([(x, y-14), (x-2, y-6), (x+1, y-4)], fill='#4a8060')
        D.rectangle([x-1, y-2, x, y], fill='#5a3a26'); block(x-5, y-12, x+5, y)
    elif kind == 'palm':
        D.line([(x, y), (x+2, y-10)], fill='#7a5030', width=2)
        for a in (0, 1.3, 2.6, 3.9, 5.2): D.line([(x+2, y-10), (x+2+math.cos(a)*7, y-10+math.sin(a)*3+2)], fill='#3f7f3a', width=2)
        block(x-3, y-6, x+4, y)
    elif kind == 'dead':
        D.line([(x, y), (x, y-11)], fill='#4a4440', width=2); D.line([(x, y-7), (x-4, y-11)], fill='#4a4440'); D.line([(x, y-9), (x+4, y-13)], fill='#4a4440')
        block(x-2, y-6, x+2, y)
    else:
        r = 5 if kind == 'small' else 7
        col = {'oak': ('#3f7a3c', '#5f9a4e', '#86bb63'), 'small': ('#4a8442', '#6aa556', '#93c46c'), 'fog': ('#556a55', '#6f8470', '#8ea08c'), 'blossom': ('#c06a86', '#e58aa0', '#f6c3cf')}[kind]
        D.rectangle([x-1, y-3, x+1, y], fill='#5a3a26')
        D.ellipse([x-r-1, y-2*r-3, x+r+1, y-1], fill=INK)
        D.ellipse([x-r, y-2*r-2, x+r, y-2], fill=col[0])
        D.ellipse([x-r+1, y-2*r-2, x+r-2, y-4], fill=col[1])
        D.ellipse([x-r+2, y-2*r-1, x-r+2+r, y-2*r-1+r-1], fill=col[2])
        block(x-r+1, y-2*r+2, x+r-1, y)
walkarr0 = np.array(walkim)
roadmask = np.zeros((WH, WW), bool)
tmp = Image.new('L', (WW, WH), 0); TD = ImageDraw.Draw(tmp)
for sp in roadpts: TD.line(sp, fill=255, width=16)
for (fx, fy, fw, fh) in fields: TD.rectangle([fx-4, fy-4, fx+fw+4, fy+fh+4], fill=255)
for k, (x, y) in P.items(): TD.ellipse([x-30, y-26, x+30, y+22], fill=255)
TD.ellipse([LAKE[0]-60, LAKE[1]-44, LAKE[0]+60, LAKE[1]+44], fill=255)
for R_, wid in ((RIVER, 9), (RIVER2, 6)): TD.line(R_, fill=255, width=wid+8)
roadmask = np.array(tmp) > 0
forest_n = fbm(60, 77, 3)
trees = []
for yy in range(10, WH-4, 5):
    for xx in range(4, WW-4, 6):
        x = xx+int(rng.integers(-2, 3)); y = yy+int(rng.integers(-2, 3))
        if not land[y, x] or beach[y, x] or roadmask[y, x]: continue
        hv = h[y, x]; fz = fogz[y, x]; dens = forest_n[y, x]
        if hv > .82: continue
        if fz > .35: kind = 'fog' if rng.random() < .7 else 'dead'; p = .5
        elif hv > .5: kind = 'pine'; p = .5 if dens > .45 else .1
        elif dens > .64: kind = 'oak' if rng.random() < .7 else 'small'; p = .8
        elif dens > .57: kind = 'small'; p = .25
        else: kind = 'small'; p = .012
        if math.hypot(x-560, y-800) < 95 or math.hypot(x-330, y-700) < 50: continue
        if 270 < x < 340 and 360 < y < 430 and rng.random() < .5: kind = 'blossom'; p = .5
        if rng.random() < p: trees.append((y, x, kind))
# 小岛上的椰子树
for cx, cy, r in ISLETS:
    for k in range(int(r/7)):
        a = rng.random()*6.28; d = rng.random()*r*.45
        x = int(cx+math.cos(a)*d); y = int(cy+math.sin(a)*d)
        if land[y, x] and not roadmask[y, x]: trees.append((y, x, 'palm'))
trees.sort()

# ---------------- 房子、地标 ----------------
props = []  # (y, 绘制函数) 按 y 排序后画，近的盖住远的
def house(x, y, roof='#c8323a', w=16, hgt=10, chimney=True):
    def f_():
        D.rectangle([x-w//2-1, y-hgt-1, x+w//2+1, y+1], fill=INK)
        D.rectangle([x-w//2, y-hgt, x+w//2, y], fill='#efe2c4')
        D.rectangle([x-w//2, y-3, x+w//2, y], fill='#d8c8a6')
        D.polygon([(x-w//2-3, y-hgt), (x, y-hgt-9), (x+w//2+3, y-hgt)], fill=INK)
        D.polygon([(x-w//2-1, y-hgt-1), (x, y-hgt-8), (x+w//2+1, y-hgt-1)], fill=roof)
        D.line([(x-w//2-1, y-hgt-1), (x+w//2+1, y-hgt-1)], fill='#1d1a22')
        D.rectangle([x-2, y-6, x+1, y], fill='#6b4a2c'); D.rectangle([x+4, y-7, x+6, y-5], fill='#7fb4d8'); D.rectangle([x-7, y-7, x-5, y-5], fill='#7fb4d8')
        if chimney: D.rectangle([x+w//2-5, y-hgt-8, x+w//2-3, y-hgt-3], fill='#7a4e32')
    props.append((y, f_)); block(x-w//2-3, y-hgt-9, x+w//2+3, y)
SMOKE = []
for (x, y, roof) in [(520, 778, '#c8323a'), (545, 760, '#2d6e74'), (575, 772, '#e9b44c'), (505, 805, '#2d6e74'), (612, 790, '#c8323a'), (530, 832, '#e9b44c'),
                     (590, 822, '#8a5a8a'), (630, 812, '#2d6e74'), (488, 776, '#c8323a')]:
    house(x, y, roof); SMOKE.append((x+4, y-24))
house(812, 700, '#c8323a', 22, 12); SMOKE.append((818, 716-28))   # 农舍
house(845, 704, '#7a4e32', 20, 14, False)  # 谷仓
house(1300, 445, '#6d675f', 14, 9)      # 雾林边的小屋（迷路商人）
SMOKE.append((1304, 426))
house(720, 432, '#2d6e74', 16, 10)      # 画师小屋
SMOKE.append((724, 413))
# 码头：木栈桥伸进风暴湾 + 渔港小码头
def pier(pts, wid=6):
    D.line(pts, fill=INK, width=wid+2); D.line(pts, fill='#8a5a3a', width=wid)
    for i in range(len(pts)-1):
        (ax, ay), (bx, by) = pts[i], pts[i+1]; L = int(math.hypot(bx-ax, by-ay))
        for s in range(0, L, 3):
            t = s/L; D.point((ax+(bx-ax)*t, ay+(by-ay)*t), fill='#6b4a2c')
    WD.line(pts, fill=255, width=wid+2)
pier([(585, 850), (590, 880), (596, 912)], 6)
pier([(500, 830), (482, 862)], 4); pier([(620, 832), (640, 862)], 4); pier([(560, 840), (556, 870)], 4)
# 小船
def boat(x, y, c='#c8323a'):
    D.polygon([(x-7, y), (x+7, y), (x+5, y+3), (x-5, y+3)], fill=INK); D.polygon([(x-6, y), (x+6, y), (x+4, y+2), (x-4, y+2)], fill='#8a5a3a')
    D.line([(x, y), (x, y-9)], fill=INK); D.polygon([(x+1, y-9), (x+1, y-2), (x+6, y-3)], fill='#f3ead6')
for b in [(470, 868, 0), (652, 870, 0), (546, 880, 0)]: boat(b[0], b[1])
# 沉船（风暴湾里）
def wreck(x, y):
    D.polygon([(x-14, y), (x+12, y-3), (x+9, y+4), (x-11, y+5)], fill=INK)
    D.polygon([(x-12, y+1), (x+10, y-2), (x+8, y+3), (x-10, y+4)], fill='#4a3426')
    D.line([(x-2, y), (x+3, y-16)], fill=INK, width=2); D.line([(x-4, y-10), (x+8, y-12)], fill=INK)
    D.polygon([(x+3, y-15), (x+3, y-9), (x+8, y-11)], fill='#9a9488')
for wx, wy in [(560, 952), (668, 960), (630, 925)]: wreck(wx, wy)
# 灯塔
def lighthouse(x, y):
    D.ellipse([x-10, y-3, x+10, y+5], fill='#8d877a')
    D.polygon([(x-5, y), (x-3, y-24), (x+3, y-24), (x+5, y)], fill=INK)
    D.polygon([(x-4, y-1), (x-2, y-23), (x+2, y-23), (x+4, y-1)], fill='#f3ead6')
    for k in (-18, -10): D.rectangle([x-3, y+k, x+3, y+k+3], fill='#c8323a')
    D.rectangle([x-4, y-30, x+4, y-24], fill=INK); D.rectangle([x-3, y-29, x+3, y-25], fill='#ffe27a')
    D.polygon([(x-5, y-30), (x, y-35), (x+5, y-30)], fill='#c8323a')
props.append((905, lambda: lighthouse(775, 905))); block(767, 872, 783, 905)
# 风车（叶片运行时画）
def mill(x, y):
    D.polygon([(x-8, y), (x-5, y-22), (x+5, y-22), (x+8, y)], fill=INK)
    D.polygon([(x-7, y-1), (x-4, y-21), (x+4, y-21), (x+7, y-1)], fill='#efe2c4')
    D.polygon([(x-6, y-21), (x, y-28), (x+6, y-21)], fill='#7a4e32')
    D.rectangle([x-2, y-6, x+1, y-1], fill='#6b4a2c')
props.append((640, lambda: mill(700, 640))); block(692, 612, 708, 640)
# 干草垛、栅栏
for hx, hy in [(760, 690), (775, 695), (640, 700), (880, 620)]:
    props.append((hy, (lambda a, b: lambda: (D.ellipse([a-5, b-7, a+5, b+1], fill=INK), D.ellipse([a-4, b-6, a+4, b], fill='#e2c15a'), D.line([(a-3, b-3), (a+3, b-3)], fill='#c9a443')))(hx, hy)))
# 营地：帐篷 + 篝火（火运行时画）+ 安迪小卖部
def tent(x, y):
    D.polygon([(x-13, y), (x, y-18), (x+13, y)], fill=INK); D.polygon([(x-11, y-1), (x, y-16), (x+11, y-1)], fill='#c8323a')
    D.polygon([(x-3, y-1), (x, y-9), (x+3, y-1)], fill='#3a1e18'); D.line([(x, y-16), (x, y-21)], fill=INK); D.polygon([(x, y-21), (x+5, y-19), (x, y-17)], fill='#e9b44c')
props.append((700, lambda: tent(316, 700))); block(303, 682, 329, 700)
D.ellipse([336, 708, 350, 714], fill='#6b5a4a')
def shop(x, y):
    w = 26
    D.rectangle([x-w//2-1, y-15, x+w//2+1, y+1], fill=INK); D.rectangle([x-w//2, y-14, x+w//2, y], fill='#d9b67a')
    for k in range(x-w//2, x+w//2, 3): D.line([(k, y-14), (k, y)], fill='#c49f63')
    D.polygon([(x-w//2-4, y-14), (x-w//2, y-24), (x+w//2, y-24), (x+w//2+4, y-14)], fill=INK)
    for i, k in enumerate(range(x-w//2-3, x+w//2+3, 4)):
        D.polygon([(k, y-15), (k+1, y-23), (k+4, y-23), (k+4, y-15)], fill='#c8323a' if i % 2 else '#f3ead6')
    D.rectangle([x-4, y-8, x+3, y], fill='#6b4a2c'); D.rectangle([x-11, y-10, x-6, y-5], fill='#ffe9a8'); D.rectangle([x+6, y-10, x+11, y-5], fill='#ffe9a8')
    D.rectangle([x-8, y-30, x+8, y-24], fill=INK); D.rectangle([x-7, y-29, x+7, y-25], fill='#e9b44c')
props.append((668, lambda: shop(402, 668))); block(386, 640, 418, 668)
# 神龛（山丘上的小庙 + 鸟居）
def shrine(x, y):
    D.rectangle([x-9, y-12, x+9, y], fill=INK); D.rectangle([x-8, y-11, x+8, y-1], fill='#e9dcc0')
    D.polygon([(x-13, y-11), (x, y-19), (x+13, y-11)], fill=INK); D.polygon([(x-11, y-12), (x, y-18), (x+11, y-12)], fill='#2d6e74')
    D.rectangle([x-2, y-7, x+1, y-1], fill='#c8323a')
    tx, ty = x, y+16
    D.rectangle([tx-8, ty-12, tx-7, ty], fill='#c8323a'); D.rectangle([tx+7, ty-12, tx+8, ty], fill='#c8323a')
    D.rectangle([tx-11, ty-13, tx+11, ty-12], fill=INK); D.rectangle([tx-9, ty-10, tx+9, ty-9], fill='#c8323a')
props.append((392, lambda: shrine(292, 386))); block(281, 372, 303, 386)
# 宝塔（水墨山顶，Boss 2）
def pagoda(x, y):
    for i, (wd, hy) in enumerate([(22, 0), (18, 9), (14, 17), (10, 24)]):
        yy = y-hy
        D.polygon([(x-wd//2-3, yy-6), (x, yy-11), (x+wd//2+3, yy-6)], fill=INK)
        D.rectangle([x-wd//2+2, yy-6, x+wd//2-2, yy], fill=INK); D.rectangle([x-wd//2+3, yy-5, x+wd//2-3, yy-1], fill='#c8323a')
        D.polygon([(x-wd//2-2, yy-6), (x, yy-10), (x+wd//2+2, yy-6)], fill='#3b3a48')
    D.line([(x, y-34), (x, y-40)], fill=INK); D.rectangle([x-1, y-17, x, y-13], fill='#e9b44c')
props.append((244, lambda: pagoda(900, 244))); block(886, 206, 914, 244)
# 雾山遗迹：断柱、拱门
def ruins(x, y):
    for dx, ht in [(-16, 16), (-8, 22), (8, 12), (16, 20)]:
        D.rectangle([x+dx-3, y-ht, x+dx+3, y], fill=INK); D.rectangle([x+dx-2, y-ht+1, x+dx+2, y-1], fill='#a7a69c')
        D.line([(x+dx-2, y-ht+1), (x+dx-2, y-1)], fill='#c9c8bd')
    D.rectangle([x-10, y-26, x+10, y-22], fill=INK); D.rectangle([x-9, y-25, x+9, y-23], fill='#a7a69c')
    for k in range(6): D.rectangle([x-24+k*9, y+2+rng.integers(0, 4), x-21+k*9, y+4+rng.integers(0, 4)], fill='#8d8b82')
props.append((560, lambda: ruins(1262, 560))); block(1240, 532, 1284, 560)
# 隐藏小岛：沙洲（未解锁时不能走）+ X 记号
SAND = smooth([(1390, 255), (1420, 220), (1445, 195), (1462, 172)], 10)
D.line(SAND, fill='#7fc0ad', width=10); D.line(SAND, fill='#a9d3b6', width=6)
WD.line(SAND, fill=128, width=10)
D.line([(1462, 152), (1470, 160)], fill='#c8323a', width=2); D.line([(1470, 152), (1462, 160)], fill='#c8323a', width=2)
# 海蚀拱、礁石
for rx_, ry_ in [(1520, 840), (1545, 870), (120, 905), (80, 230), (1180, 950), (240, 930), (1430, 700)]:
    D.ellipse([rx_-5, ry_-4, rx_+5, ry_+3], fill=INK); D.ellipse([rx_-4, ry_-3, rx_+4, ry_+2], fill='#7a766c'); D.point((rx_-2, ry_-2), fill='#a9a59a')
# 鲜花点缀（草地）
for i in range(2600):
    x = int(rng.integers(0, WW)); y = int(rng.integers(0, WH))
    if land[y, x] and not beach[y, x] and h[y, x] < .5 and fogz[y, x] < .2 and not roadmask[y, x] and storm[y, x] < .3:
        D.point((x, y), fill=['#f3ead6', '#ffe27a', '#e58aa0', '#c8a6e6'][i % 4])
# 山峰：手绘地图那种带雪顶的三角山
peaks = []
for i in range(60):
    t = rng.random(); k = int(t*(len(RIDGE)-1)); a = RIDGE[k]; b = RIDGE[k+1]; u = t*(len(RIDGE)-1)-k
    x = a[0]+(b[0]-a[0])*u+rng.normal(0, 30); y = a[1]+(b[1]-a[1])*u+rng.normal(0, 26)
    if not land[int(y), int(x)] or math.hypot(x-900, y-244) < 40: continue
    sz = rng.uniform(.7, 1.5)*(1.2 if abs(y-(a[1]+(b[1]-a[1])*u)) < 20 else .8)
    peaks.append((y, x, sz))
def peak(x, y, s):
    W_, H_ = 16*s, 20*s
    D.polygon([(x-W_-1, y+1), (x, y-H_-1), (x+W_+1, y+1)], fill=INK)
    D.polygon([(x-W_, y), (x, y-H_), (x+W_, y)], fill='#8d877a')
    D.polygon([(x, y-H_), (x+W_, y), (x+W_*.15, y)], fill='#6d675f')
    D.polygon([(x-W_*.38, y-H_*.62), (x, y-H_), (x+W_*.38, y-H_*.62), (x+W_*.12, y-H_*.52), (x, y-H_*.66), (x-W_*.14, y-H_*.5)], fill='#f2efe6')
    block(x-W_*.8, y-H_*.7, x+W_*.8, y)
for (y, x, sz) in sorted(peaks): props.append((y, (lambda a, b, c: lambda: peak(a, b, c))(x, y, sz)))
# 先画树再按 y 画房子（房子都在路边空地上，不会被树压）
for (y, x, k) in trees: tree(x, y, k)
for (y, f_) in sorted(props, key=lambda t: t[0]): f_()

# ---------------- 地图装饰：罗盘、海怪、航线虚线 ----------------
def compass(cx, cy):
    D.ellipse([cx-22, cy-22, cx+22, cy+22], outline='#e9dcc0'); D.ellipse([cx-18, cy-18, cx+18, cy+18], outline='#cdbf9e')
    for a, L, c in [(-90, 26, '#c8323a'), (90, 22, '#e9dcc0'), (0, 22, '#e9dcc0'), (180, 22, '#e9dcc0'), (-45, 13, '#cdbf9e'), (45, 13, '#cdbf9e'), (135, 13, '#cdbf9e'), (-135, 13, '#cdbf9e')]:
        r = math.radians(a); p = (cx+math.cos(r)*L, cy+math.sin(r)*L); q1 = (cx+math.cos(r+1.57)*4, cy+math.sin(r+1.57)*4); q2 = (cx-math.cos(r+1.57)*4, cy-math.sin(r+1.57)*4)
        D.polygon([p, q1, (cx, cy), q2], fill=c, outline=INK)
compass(1500, 520)
def seamonster(cx, cy):
    for k, (dx, ht) in enumerate([(-14, 8), (0, 12), (14, 7)]):
        D.arc([cx+dx-7, cy-ht, cx+dx+7, cy+ht], 180, 360, fill='#2d6e74', width=3)
    D.ellipse([cx+20, cy-8, cx+30, cy+2], fill='#2d6e74'); D.point((cx+26, cy-5), fill='#f3ead6')
seamonster(150, 120); seamonster(1350, 940)
for route in [[(60, 380), (40, 600), (90, 820)], [(1540, 320), (1570, 500), (1540, 700)]]:
    sp = smooth(route, 20)
    for i in range(0, len(sp)-1, 3): D.line([sp[i], sp[i+1]], fill='#a9d3c6')

# 路最后再「刷」一遍成能走：路边的树冠、山峰图标不会把路堵死
for sp in roadpts: WD.line(sp, fill=255, width=7)
WD.line(SAND, fill=128, width=10)
# ---------------- 运行时数据 ----------------
# 行走网格：4px 一格，格子里大部分能走才算能走
wa = np.array(walkim).astype(np.float32)
wa = np.where(np.array(walkim) == 128, 128, wa)
cell = 4; gh, gw = WH//cell, WW//cell
g_ = wa[:gh*cell, :gw*cell].reshape(gh, cell, gw, cell)
grid = np.where((g_ == 128).mean((1, 3)) > .3, 128, np.where((g_ == 255).mean((1, 3)) > .6, 255, 0)).astype(np.uint8)
Image.fromarray(grid).save(OUT+'walk.png')
# 浪花闪光点（海岸附近的水）
coastpts = np.argwhere(coast[::3, ::3]); sel = coastpts[rng.choice(len(coastpts), 900, replace=False)]*3
foam = [[int(x), int(y)] for y, x in sel]
deepw = np.argwhere(((~land) & (depth > .1))[::5, ::5]); dsel = deepw[rng.choice(len(deepw), 500, replace=False)]*5
glint = [[int(x), int(y)] for y, x in dsel]
data = {'W': WW, 'H': WH, 'cell': cell, 'P': P, 'smoke': SMOKE, 'foam': foam, 'glint': glint,
        'lake': LAKE, 'fall': [944, 330, 384], 'river': [[round(x), round(y)] for x, y in RIVER[::4]],
        'storm': [600, 960, 260], 'fogc': [1260, 570, 210], 'sand': [[round(x), round(y)] for x, y in SAND]}
json.dump(data, open(OUT+'world.json', 'w'), ensure_ascii=False)
im.save(OUT+'world.png', optimize=True)
im.resize((800, 500), Image.NEAREST).save('/tmp/world_half.png')
print('ok trees', len(trees))

# ---------------- 运行时：地点 / NPC / 金币 / 小鸡 / 锚（都吸附到能走的格子上），输出 worlddata.js ----------------
import base64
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
            gx,gy=cx+dx,cy+dy
            if 0<=gx<gw and 0<=gy<gh and grid[gy,gx]==255:
                d=dx*dx+dy*dy
                if best is None or d<best[0]:best=(d,gx,gy)
    assert best,(x,y)
    return [best[1]*cell+cell//2,best[2]*cell+cell//2]
NODES=[  # k, 名字, 坐标, 类型, 关卡 id, 说明
 ('camp','安迪的营地',P['camp'],'npc','andi','安迪在篝火边等你'),
 ('shop','异世界小卖部',P['shop'],'shop',None,'猫耳店主卖武器和护符，也能换装备'),
 ('sea','风暴海',P['sea'],'level','sea','船长拦在码头，不让你出海'),
 ('rg1','奶泡港·屋顶',(612,768),'level','rg1','在屋顶上一路跑到灯塔那头'),
 ('ink','水墨山河',P['ink'],'level','ink','山顶会打雷，还会泼墨'),
 ('rg2','樱花林·蘑菇小径',P['forest'],'level','rg2','蘑菇会弹人，蜜蜂会扎人'),
 ('shrine','奶蛙神龛',P['shrine'],'level','shrine','不能开枪，只能弹反'),
 ('rock','雾山遗迹',P['fog'],'level','rock','起雾了，只看得见身边'),
 ('cup','宝藏岛',P['hid'],'level','cup','沙洲退潮才走得过去')]
NPCS=[('fisher','渔夫老蛙',(548,812)),('keeper','灯塔守望',(760,900)),('miller','磨坊奶蛙',(684,654)),('wood','樵夫奶蛙',(432,498)),('painter','画师奶蛙',(735,440)),('merchant','迷路的商人',(1300,458)),('monk','神龛老和尚',(268,404))]
COINS=[(205,612),(360,560),(770,330),(1010,452),(890,560),(1160,690),(1380,560),(1330,360),(640,930),(250,780),(1050,860),(520,420)]
CHICKS=[(980,410),(150,520),(1220,820)]
ANCHOR=(1105,905)
out={'W':WW,'H':WH,'cell':cell,'gw':gw,'gh':gh,
 'nodes':[{'k':k,'n':n,'x':snap(*xy)[0],'y':snap(*xy)[1],'type':t,'stage':s,'desc':d} for k,n,xy,t,s,d in NODES],
 'npcs':[{'k':k,'n':n,'x':snap(*xy)[0],'y':snap(*xy)[1]} for k,n,xy in NPCS],
 'coins':[snap(*xy) for xy in COINS],'chicks':[snap(*xy) for xy in CHICKS],'anchor':snap(*ANCHOR),
 'smoke':SMOKE,'foam':foam,'glint':glint,'lake':LAKE,'fall':[944,330,384],'river':[[round(x),round(y)] for x,y in RIVER[::4]],
 'storm':[600,960,260],'fogc':[1260,570,210],'sand':[[round(x),round(y)] for x,y in SAND],'mill':[700,640],'fire':[343,711],'light':[775,870],
 'regions':[['安迪的营地',330,700,70],['奶泡港',560,800,90],['风暴湾',600,930,90],['灯塔岬',775,900,60],['风车田',740,660,110],['樱花山',300,400,80],['蘑菇林',470,480,80],['画师小屋',735,430,50],['仙鹤湖',930,420,70],['水墨山河',900,260,140],['东边大桥',1012,655,50],['雾山遗迹',1262,560,140],['北沙洲',1420,220,70],['宝藏岛',1470,165,60]],
 'walk':rle(grid)}
open(OUT+'worlddata.js','w').write('window.WORLD='+json.dumps(out,ensure_ascii=False)+';')
print('worlddata',len(out['walk'])//1024,'KB nodes',len(out['nodes']))

# ---------- 修补：走不到的地点/NPC/东西，挖一条最短的小路接上 ----------
from collections import deque as _dq
def _reach(g2,thr):
    sx,sy=out['nodes'][0]['x']//cell,out['nodes'][0]['y']//cell;seen=np.zeros_like(g2,bool);q=_dq([(sx,sy)]);seen[sy,sx]=1
    while q:
        x,y=q.popleft()
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if 0<=nx<gw and 0<=ny<gh and not seen[ny,nx] and g2[ny,nx]>=thr:seen[ny,nx]=1;q.append((nx,ny))
    return seen
def _carve(tx,ty,val,thr):
    seen=_reach(grid,thr);tx//=cell;ty//=cell
    if seen[ty,tx]:return
    prev={(tx,ty):None};q=_dq([(tx,ty)]);end=None
    while q:
        x,y=q.popleft()
        if seen[y,x]:end=(x,y);break
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if 0<=nx<gw and 0<=ny<gh and (nx,ny) not in prev:prev[(nx,ny)]=(x,y);q.append((nx,ny))
    c=end;n=0
    while c:
        if grid[c[1],c[0]]<val:grid[c[1],c[0]]=val;n+=1
        c=prev[c]
    print('carved',n,'cells to',tx*cell,ty*cell)
for n in out['nodes']+out['npcs']:
    if n['k']=='cup':continue
    _carve(n['x'],n['y'],255,255)
for c in out['coins']+out['chicks']+[out['anchor']]:_carve(c[0],c[1],255,255)
cupn=[n for n in out['nodes'] if n['k']=='cup'][0];_carve(cupn['x'],cupn['y'],128,128)
out['walk']=rle(grid)
open(OUT+'worlddata.js','w').write('window.WORLD='+json.dumps(out,ensure_ascii=False)+';')
# ---------- 自检：从营地出发，所有地点都要走得到（沙洲当作能走） ----------
from collections import deque
def reach(g2):
    sx,sy=out['nodes'][0]['x']//cell,out['nodes'][0]['y']//cell;seen=np.zeros_like(g2,bool);q=deque([(sx,sy)]);seen[sy,sx]=1
    while q:
        x,y=q.popleft()
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if 0<=nx<gw and 0<=ny<gh and not seen[ny,nx] and g2[ny,nx]>0:seen[ny,nx]=1;q.append((nx,ny))
    return seen
seen=reach(grid)
for sp in roadpts:
    for (x,y) in sp:
        cx_,cy_=int(x)//cell,int(y)//cell
        if 0<=cx_<gw and 0<=cy_<gh and not seen[cy_,cx_]:print('road gap near',int(x),int(y),'grid',grid[cy_,cx_]);break
