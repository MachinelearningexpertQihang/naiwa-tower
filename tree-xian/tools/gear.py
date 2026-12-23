"""法宝图标：python3 tools/gear.py → img/gear.png（8 列品级 × 6 行：斧冠袍靴镯玉，每格 24×24）。品级越高：配色、镶嵌、翅膀、光"""
import os,math
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# 暗、中、亮、高光、点缀
C=[['#5a3c22','#8a6036','#b48850','#d8b47c','#6a8a3a'],['#2e5a48','#4a8a68','#78b88c','#b8e8c0','#d89a3a'],['#4a5a78','#7a90b4','#b4c8e0','#f0f8ff','#4aa8ff'],['#2a2440','#4a3c78','#7a64b8','#b8a4f0','#e0b040'],['#8a4a10','#d08a1c','#f4bc3c','#fff0a0','#e0483a'],['#7a1420','#c02a2c','#f05a3c','#ffb888','#ffd84a'],['#9a7a18','#e0b830','#ffe46a','#fffbd8','#5ad0ff'],['#6a2a8a','#c04ab0','#ff8ac8','#fff0ff','#6affe0']]
S=24
def new():
    im=Image.new('RGBA',(S,S));return im,ImageDraw.Draw(im)
def fin(im,q):
    a=im.load();o=im.copy();b=o.load()
    for y in range(S):
        for x in range(S):
            if a[x,y][3]==0 and any(0<=x+i<S and 0<=y+j<S and a[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):b[x,y]=(24,16,34,255)
    if q>=6: # 神、圣：四周星点
        p=b;c=tuple(int(C[q][3][i:i+2],16) for i in(1,3,5))+(255,)
        for x,y in((1,3),(22,5),(2,19),(21,20)):
            if p[x,y][3]==0:
                for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1)):
                    if 0<=x+i<S and 0<=y+j<S and p[x+i,y+j][3]==0:p[x+i,y+j]=c
    return o
def mir(d,f):f(lambda x:x);f(lambda x:23-x)
def ax(q):
    im,d=new();k,m,l,h,g=C[q];w='#7a4c2a' if q<3 else k
    d.line((4,21,14,6),fill=w,width=3);d.line((4,20,13,6),fill='#b07a44' if q<3 else m,width=1)
    d.polygon([(10,5),(14,2),(21,3),(22,8),(20,14),(16,11),(13,9)],fill=m);d.polygon([(12,5),(15,3),(20,4),(20,8),(16,8)],fill=l);d.line((22,4,22,9),fill=h);d.line((22,9,20,14),fill=h);d.line((21,4,21,9),fill=h)
    if q>=2:d.rectangle((13,6,15,8),fill=g);d.point((13,6),fill=h)
    if q>=3:d.polygon([(10,6),(6,3),(7,8)],fill=l)
    if q>=4:d.polygon([(6,3),(4,1),(8,3)],fill=h);d.rectangle((3,20,5,22),fill=g)
    if q>=5:d.line((15,4,19,9),fill=k);d.line((18,4,20,7),fill=k)
    return fin(im,q)
def hd(q):
    im,d=new();k,m,l,h,g=C[q]
    if q==0:
        d.ellipse((7,8,16,17),fill='#2a2230');d.ellipse((9,3,14,9),fill='#3a3044');d.line((3,9,20,5),fill=l,width=2);d.point((3,9),fill=h);d.rectangle((19,4,21,6),fill=g);return fin(im,q)
    d.rectangle((4,15,19,19),fill=m);d.rectangle((4,15,19,16),fill=l);d.rectangle((4,19,19,20),fill=k)
    if q<3:
        d.polygon([(6,15),(7,8),(12,5),(16,8),(17,15)],fill=m);d.polygon([(8,14),(9,9),(12,7),(12,14)],fill=l)
        d.rectangle((3,10,20,11),fill=h if q==2 else k)
    else:
        n=[(4,15),(3,6),(7,11),(9,4),(11,10),(12,10),(14,4),(16,11),(20,6),(19,15)];d.polygon(n,fill=m);d.polygon([(5,14),(5,9),(8,13),(9,7),(11,13),(12,14)],fill=l)
        for x,y in((3,5),(9,3),(14,3),(20,5)):d.rectangle((x,y,x+(1 if x in(9,14) else 0),y+1),fill=g)
        if q>=5:
            for f in(lambda x:x,lambda x:23-x):d.line((f(3),14,f(1),10),fill=h);d.line((f(1),10,f(2),7),fill=h)
            d.rectangle((11,1,12,9),fill=h);d.rectangle((10,3,13,5),fill=g)
    d.rectangle((10,16,13,18),fill=g);d.point((10,16),fill='#ffffff')
    for x in(6,16):d.rectangle((x,17,x+1,18),fill=h)
    if q>=4:
        for x in(5,18):d.line((x,21,x,23),fill=g)
    return fin(im,q)
def bd(q):
    im,d=new();k,m,l,h,g=C[q]
    d.polygon([(8,2),(15,2),(22,8),(20,14),(17,12),(18,22),(5,22),(6,12),(3,14),(1,8)],fill=m)
    d.polygon([(8,3),(10,3),(8,21),(6,21),(7,10),(4,12),(3,8)],fill=l)
    d.line((8,2,12,9),fill=h,width=2);d.line((15,2,11,9),fill=h,width=2);d.line((11,9,11,22),fill=k)
    d.rectangle((6,12,17,14),fill=k if q<2 else g);d.rectangle((10,12,13,14),fill=h)
    d.line((1,8,3,14),fill=h);d.line((22,8,20,14),fill=k);d.line((5,22,18,22),fill=g if q else k)
    if q==0:d.rectangle((14,17,16,19),fill=g)
    if q>=2:
        for x,y in((14,17),(8,17)):d.arc((x-2,y-2,x+2,y+2),180,360,fill=h)
    if q==3:
        for y in(16,18,20):
            for x in range(7,17,3):d.point((x+(y//2)%2,y),fill=h)
    if q>=4:
        for f in(lambda x:x,lambda x:23-x):d.polygon([(f(7),3),(f(3),1),(f(1),5),(f(4),6)],fill=g)
    if q>=5:
        for x,y in((8,17),(14,19),(15,16),(9,20)):d.point((x,y),fill='#ffffff')
    return fin(im,q)
def ft(q):
    im,d=new();k,m,l,h,g=C[q]
    if q==0:
        for ox,oy in((1,3),(9,9)):
            d.polygon([(ox,oy+4),(ox+9,oy+4),(ox+12,oy+8),(ox+2,oy+9)],fill=m);d.line((ox+1,oy+5,ox+9,oy+5),fill=l);d.line((ox+3,oy+4,ox+6,oy+1),fill=k,width=2);d.line((ox+6,oy+1,ox+9,oy+6),fill=k,width=2)
        return fin(im,q)
    d.polygon([(6,2),(14,2),(14,12),(21,15),(22,19),(6,19)],fill=m);d.polygon([(7,3),(9,3),(9,17),(7,17)],fill=l);d.line((14,13,20,16),fill=h);d.rectangle((5,19,22,21),fill=k)
    d.rectangle((6,2,14,4),fill=h if q>1 else l);d.rectangle((6,10,14,11),fill=g)
    if q>=2:d.polygon([(20,15),(23,12),(23,18)],fill=l)
    if q>=3:
        for i in range(3 if q<5 else 4):d.polygon([(6,7+i*2),(1,3+i*3),(2,7+i*3)],fill=h if i%2==0 else g)
    if q>=5:
        for x in(3,10,17):d.ellipse((x,20,x+5,23),fill=h)
    return fin(im,q)
def hn(q):
    im,d=new();k,m,l,h,g=C[q]
    d.ellipse((2,5,21,21),fill=k);d.ellipse((2,4,21,19),fill=m);d.arc((3,5,20,18),150,300,fill=h,width=2);d.arc((3,5,20,18),20,120,fill=l,width=1);d.ellipse((6,8,17,16),fill=(0,0,0,0))
    if q==0:
        for a in range(0,360,45):d.point((int(11.5+9*math.cos(a/57.3)),int(12+7*math.sin(a/57.3))),fill=g)
    else:
        d.rectangle((9,2,14,7),fill=h if q>1 else l);d.rectangle((10,3,13,6),fill=g);d.point((10,3),fill='#ffffff')
    if q>=3:
        for x,y in((2,11),(20,11)):d.rectangle((x,y,x+1,y+2),fill=g)
    if q>=4:d.rectangle((10,17,13,20),fill=g);d.point((10,17),fill='#ffffff')
    if q>=5:
        for f in(lambda x:x,lambda x:23-x):d.polygon([(f(9),4),(f(5),0),(f(6),5)],fill=h)
    return fin(im,q)
def rg(q):
    im,d=new();k,m,l,h,g=C[q]
    d.line((11,0,11,4),fill=g,width=2)
    if q%3==0:d.ellipse((4,4,19,18),fill=m);d.ellipse((5,5,15,13),fill=l);d.ellipse((9,9,14,13),fill=k if q else m)
    elif q%3==1:d.rounded_rectangle((5,4,18,18),3,fill=m);d.rectangle((7,6,12,16),fill=l);d.rectangle((9,9,14,13),fill=k)
    else:d.polygon([(11,3),(19,9),(16,18),(7,18),(4,9)],fill=m);d.polygon([(11,4),(11,17),(7,16),(5,9)],fill=l);d.ellipse((9,8,14,13),fill=k)
    d.line((7,7,9,5),fill=h)
    if q>=2:d.rectangle((10,10,13,12),fill=g);d.point((10,10),fill='#ffffff')
    if q>=4:
        for f in(lambda x:x,lambda x:23-x):d.line((f(4),8,f(1),5),fill=h);d.line((f(1),5,f(3),3),fill=h)
    for x in(9,11,13):d.line((x,19,x,22 if x==11 else 21),fill=g)
    return fin(im,q)
sh=Image.new('RGBA',(S*8,S*6))
for r,f in enumerate((ax,hd,bd,ft,hn,rg)):
    for q in range(8):sh.paste(f(q),(q*S,r*S))
sh.save('img/gear.png');v=Image.new('RGBA',sh.size,'#322850');v.paste(sh,(0,0),sh);v.resize((S*8*5,S*6*5),0).save('/tmp/gear.png')
