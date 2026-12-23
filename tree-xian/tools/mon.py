"""怪物：python3 tools/mon.py → img/mon.png（3 列 × 11 行，每格 60×52，头朝左）。用一团团椭圆算光影，再加眼睛、腿、触手；颜色跟境界走"""
import os,math,sys
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));W,HH=60,52
H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))
# 每个境界：主色四档 + 副色三档 + 眼睛/发光
PL=[(['#3a2a1c','#7a5430','#b8864a','#f0c888'],['#2c4a2c','#5a8a3c','#a8d060'],'#ffe14a'),(['#3c2230','#8a4844','#c87c58','#ffc890'],['#28406a','#4a80b0','#a0e0ff'],'#7affe0'),(['#3c0c10','#a02414','#f06a18','#ffd050'],['#2a1420','#5a2030','#b04038'],'#ffffff'),(['#1c1450','#4038a0','#7c70e8','#d0c0ff'],['#5a1c70','#b040a8','#ff9ae8'],'#7ae8ff'),(['#0c3444','#1c7480','#48c0b8','#c8fff0'],['#6a2458','#c85090','#ffb8dc'],'#fff0a0'),(['#2c4a30','#5a9048','#a4cc60','#f0ffb0'],['#6a3c28','#b87440','#ffc880'],'#ff6a5a'),(['#141020','#3a3058','#7a68a8','#d0c0f0'],['#6a4810','#c89028','#ffe070'],'#ffe14a'),(['#14306a','#3068c0','#78b8f8','#e8f8ff'],['#5a5080','#a898d8','#f0e0ff'],'#fff6b0'),(['#24080e','#701828','#c03040','#ff9080'],['#4a4038','#a09080','#f4e8d0'],'#ffb020'),(['#3a1c60','#9048c0','#f080d8','#ffe0ff'],['#105a68','#30b8b8','#a8ffe8'],'#ffffff'),(['#8a6a30','#d8b050','#ffe898','#fffdf0'],['#5a7ab8','#a0c8f8','#f0faff'],'#ff7ab0')]
B=[.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34]
def pk(P,t,x,y):
    t=max(0,min(.999,t))*(len(P)-1);i=int(t);return H(P[i+(1 if t-i>.5+(B[(y&3)*4+(x&3)]-.5)*.4 else 0)])
class Sp:
    def __init__(s,r):s.im=Image.new('RGBA',(W,HH));s.d=ImageDraw.Draw(s.im);s.A,s.B,s.E=PL[r];s.r=r
    def bl(s,L): # L: (x,y,rx,ry,主0/副1) 后面的盖前面的边
        b=s.im.load()
        for y in range(HH):
            for x in range(W):
                z=-9;n=None
                for (cx,cy,rx,ry,m) in L:
                    u,v=(x-cx)/rx,(y-cy)/ry;q=1-u*u-v*v
                    if q>0 and math.sqrt(q)*min(rx,ry)>z:z=math.sqrt(q)*min(rx,ry);n=(u,v,math.sqrt(q),m)
                if n:b[x,y]=pk(s.B if n[3] else s.A,.42-n[0]*.22-n[1]*.42+n[2]*.16,x,y)+(255,)
        return s
    def ln(s,P,c,w=2):s.d.line(P,fill=c,width=w);return s
    def eye(s,x,y,r=2,c=None):
        s.d.ellipse((x-r,y-r,x+r,y+r),fill='#140c1c');s.d.rectangle((x-r+1,y-r+1,x+r-1,y+r-1),fill=c or s.E);s.d.point((x-r+1,y-r+1),fill='#ffffff');return s
    def out(s):
        a=s.im.load();o=s.im.copy();b=o.load()
        for y in range(HH):
            for x in range(W):
                if a[x,y][3]==0 and any(0<=x+i<W and 0<=y+j<HH and a[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):b[x,y]=(20,12,28,255)
        return o
def worm(s):
    s.bl([(8+i*6.2,30-math.sin(i*.9)*9,6.5+(i<2)*2.5,7+(i<2)*2.5,i%2) for i in range(7,-1,-1)])
    s.d.ellipse((1,24,10,36),fill='#1a0c14')
    for i in range(6):a=i/6*6.28;s.d.line((5+math.cos(a)*5,30+math.sin(a)*6,5+math.cos(a)*2,30+math.sin(a)*2),fill='#fff4e0')
    s.eye(13,20,2);s.eye(17,18,1)
def beetle(s):
    for i in range(3):
        for d in(0,1):s.ln([(24+i*8,32),(18+i*11-d*2,40),(15+i*13,48)],s.A[0],2)
    s.bl([(36,26,18,14,0),(14,28,9,8,1)]);s.ln([(36,13),(38,39)],s.A[0],1);s.ln([(8,24),(3,18),(6,14)],s.B[2],2);s.ln([(10,22),(8,14),(13,10)],s.B[2],2)
    for x,y in((30,20),(44,22),(32,31),(46,31)):s.d.ellipse((x-2,y-2,x+2,y+2),fill=s.E)
    s.eye(10,27,2)
def drone(s):
    s.ln([(30,12),(30,3)],s.B[0],2);s.d.ellipse((27,1,33,5),fill=s.E);s.ln([(12,22),(2,16)],s.B[1],3);s.ln([(48,22),(58,16)],s.B[1],3);s.d.line((0,13,8,13),fill=s.B[2]);s.d.line((52,13,59,13),fill=s.B[2]);s.bl([(30,25,18,14,0),(30,34,12,6,1)]);s.d.ellipse((13,17,31,33),fill='#140c1c');s.d.ellipse((16,20,28,30),fill=s.E);s.d.ellipse((19,22,24,27),fill='#ffffff')
    for x in(22,30,38):s.ln([(x,38),(x-2,46)],s.B[1],2)
    s.d.line((36,17,44,21),fill=s.A[0]);s.d.point((43,28),fill=s.E)
def walker(s):
    for x,k in((14,-9),(24,-4),(38,4),(48,9)):s.ln([(30+(x-30)*.4,24),(x+k*.8,15),(x+k*1.4,48)],s.B[1],3);s.ln([(x+k*.8,15),(x+k*1.4,48)],s.B[2],1)
    s.bl([(30,24,15,11,0),(20,27,8,6,1)])
    for i,(x,y) in enumerate(((15,26),(20,23),(19,29),(25,27))):s.eye(x,y,1 if i else 2)
def beast(s):
    s.ln([(50,24),(57,16),(55,8)],s.A[1],4)
    for x in(20,28,42,49):s.ln([(x,32),(x-1,48)],s.A[1],5);s.d.rectangle((x-5,46,x+1,49),fill=s.A[2])
    s.bl([(38,26,17,11,0),(24,24,11,11,0),(13,20,10,9,0),(8,24,6,4,1)])
    for x in(30,37,44):s.ln([(x,16),(x+2,24)],s.A[0],2)
    s.d.polygon([(9,13),(8,5),(14,11)],fill=s.A[2]);s.d.polygon([(17,12),(20,4),(22,13)],fill=s.A[2]);s.eye(12,18,2);s.ln([(3,26),(5,30)],'#ffffff',1);s.ln([(8,27),(9,31)],'#ffffff',1)
def fox(s):
    n=9 if s.r==4 else 3
    for i in range(n):
        a=-.5+i*(1.5/n);L=[]
        for t in range(12):q=t/11;L.append((42+math.cos(a)*q*18-math.sin(q*3)*3,30-math.sin(a+.6)*q*27,1.5+4.5*math.sin(min(1,q*1.1)*2.6),1.5+4.5*math.sin(min(1,q*1.1)*2.6),1 if q>.75 else 0))
        s.bl(L)
    for x in(20,26,37,42):s.ln([(x,36),(x-1,48)],s.A[1],3)
    s.bl([(33,32,13,8,0),(20,28,8,9,0),(13,21,8,7,0),(7,24,5,3,1)]);s.d.polygon([(8,16),(8,5),(14,14)],fill=s.A[2]);s.d.polygon([(15,14),(20,5),(20,17)],fill=s.A[2]);s.eye(11,20,1);s.d.point((3,23),fill='#140c1c')
def bird(s):
    s.d.polygon([(26,24),(38,2),(56,8),(48,14),(54,18),(42,20),(44,28)],fill=s.A[1]);s.d.polygon([(26,24),(38,2),(44,8),(36,22)],fill=s.A[2]);s.d.polygon([(40,30),(58,34),(50,38),(56,44),(38,38)],fill=s.A[1]);s.bl([(28,30,14,9,0),(14,22,8,8,0)]);s.d.polygon([(8,20),(0,24),(8,26)],fill=s.B[2]);s.eye(13,20,2);s.ln([(24,38),(22,48)],s.B[2],2);s.ln([(30,38),(30,48)],s.B[2],2)
def dragon(s):
    P=[(56-i*2.4,26+math.sin(i*.42)*13) for i in range(19)];s.bl([(x,y,3+i*.24,3.4+i*.24,0) for i,(x,y) in enumerate(P)])
    for i in range(1,17,2):x,y=P[i];s.d.polygon([(x-2,y-4-i*.2),(x+1,y-10-i*.2),(x+3,y-3)],fill=s.B[2])
    if s.r==8:
        for i in range(2,18):x,y=P[i];s.d.line((x,y-4,x,y+5),fill=s.B[2])
    s.bl([(12,20,10,8,0),(5,24,6,4,1)]);s.ln([(14,13),(20,4),(18,1)],s.B[2],2);s.ln([(18,14),(26,7)],s.B[2],2);s.ln([(2,25),(0,34)],s.B[2],1);s.ln([(8,27),(8,36)],s.B[2],1);s.eye(11,18,2)
def squid(s):
    for i in range(7):
        x=14+i*5;P=[(x+math.sin(t*.9+i)*3.4,28+t*3.2) for t in range(8)];s.ln(P,s.A[1+i%2],3);s.ln(P[4:],s.B[2],1)
    s.bl([(30,18,20,15,0),(30,28,18,5,1)])
    for x,y in((22,10),(36,8),(42,18),(29,14)):s.d.ellipse((x-2,y-2,x+2,y+2),fill=s.B[2])
    s.eye(19,22,3);s.eye(30,23,2)
def ghost(s):
    s.bl([(30,18,14,13,0),(30,30,17,14,0),(16,34,6,4,1),(46,30,6,4,1)]);
    for i in range(6):x=15+i*6;s.d.polygon([(x-3,42),(x,51 if i%2 else 47),(x+3,42)],fill=s.A[1])
    s.d.ellipse((17,9,33,27),fill='#140c1c');s.d.rectangle((20,16,22,19),fill=s.E);s.d.rectangle((27,16,29,19),fill=s.E);s.ln([(14,12),(30,3),(45,12)],s.B[2],2);s.d.rectangle((28,1,32,5),fill=s.B[1]);s.ln([(10,44),(10,14)],s.B[1],2);s.d.polygon([(10,14),(3,8),(10,4),(17,8)],fill=s.B[2])
def golem(s):
    for P,c in(([(20,50),(16,30),(26,28),(28,50)],1),([(36,50),(34,28),(44,30),(43,50)],1),([(14,34),(12,12),(30,4),(48,12),(46,36),(30,42)],2),([(14,34),(12,12),(30,4),(28,24)],3),([(4,38),(4,18),(12,14),(14,34)],2),([(48,14),(56,20),(56,40),(47,34)],1),([(30,4),(48,12),(40,20),(28,24)],2),([(28,24),(40,20),(46,36),(30,42)],1)):s.d.polygon(P,fill=s.A[c])
    for P in([(12,12),(28,24)],[(28,24),(30,42)],[(28,24),(48,12)]):s.ln(P,s.A[3],1)
    s.d.polygon([(40,4),(44,-2),(48,8)],fill=s.B[2]);s.eye(20,20,2);s.eye(33,19,2);s.d.rectangle((22,30,34,32),fill='#140c1c')
def titan(s):
    s.d.polygon([(34,16),(58,2),(54,22),(38,28)],fill=s.B[1]) if s.r==10 else None
    if s.r==10:
        for i in range(4):s.ln([(38,18+i*3),(57-i*2,5+i*6)],s.B[2],1)
    for x in(19,35):s.d.rectangle((x,36,x+8,49),fill=s.B[1]);s.d.rectangle((x-2,47,x+9,50),fill=s.B[0])
    s.bl([(29,28,15,13,0),(29,12,9,8,0),(12,24,6,7,1),(46,24,6,7,1)]);s.ln([(11,28),(7,42)],s.B[1],4);s.ln([(47,28),(50,42)],s.B[1],4);s.d.rectangle((21,10,33,13),fill='#140c1c');s.d.rectangle((23,11,26,12),fill=s.E);s.d.ellipse((24,24,34,33),fill='#140c1c');s.d.ellipse((26,26,32,31),fill=s.E)
    for y in(20,36):s.d.line((19,y,39,y),fill=s.A[0])
def eye(s):
    for i in range(10):
        a=i/10*6.28;s.ln([(30+math.cos(a)*18,26+math.sin(a)*17),(30+math.cos(a+.2)*27,26+math.sin(a+.2)*24)],s.A[1+i%2],3)
    s.bl([(30,26,21,20,0)]);s.d.ellipse((11,13,41,39),fill='#fff6f0');s.d.ellipse((13,16,33,36),fill=s.B[1]);s.d.ellipse((15,18,31,34),fill=s.B[2]);s.d.ellipse((19,20,26,32),fill='#140c1c');s.d.rectangle((20,21,22,24),fill='#ffffff')
    for x,y in((38,18),(39,32),(36,37)):s.ln([(x,y),(x-5,y+(1 if y<26 else -2))],'#e06070',1)
def whale(s):
    s.d.polygon([(48,24),(59,10),(56,24),(59,38)],fill=s.A[1]);s.bl([(24,26,23,16,0),(42,25,12,8,0),(20,34,17,7,1)]);s.d.polygon([(26,36),(36,48),(38,34)],fill=s.A[1])
    for i in range(5):s.d.line((5+i*5,33+i%2,7+i*6,39),fill=s.B[0])
    s.eye(9,24,2)
    for x,y in((20,15),(30,14),(26,20),(38,20),(16,20),(44,24),(34,26)):s.d.point((x,y),fill='#ffffff');s.d.point((x+1,y),fill=s.E)
K=[['worm','fox','beast'],['beetle','drone','worm'],['bird','walker','dragon'],['squid','ghost','walker'],['golem','titan','fox'],['worm','ghost','beast'],['drone','eye','beetle'],['ghost','golem','whale'],['walker','beast','dragon'],['beetle','eye','squid'],['titan','ghost','worm']]
sh=Image.new('RGBA',(W*3,HH*11))
for r,L in enumerate(K):
    for i,k in enumerate(L):s=Sp(r);globals()[k](s);sh.paste(s.out(),(i*W,r*HH))
sh.save('img/mon.png');v=Image.new('RGBA',(W*11,HH*3),'#2c2846')
for r in range(11):
    for i in range(3):p=sh.crop((i*W,r*HH,i*W+W,r*HH+HH));v.paste(p,(r*W,i*HH),p)
v.resize((W*11*3,HH*9),0).save('/tmp/mon.png')
