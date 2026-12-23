"""像素素材：python3 tools/art.py → img/icons.png（8 列品质 × 6 行部位，每格 16×16）、img/f_*.png 角色"""
import os
from PIL import Image,ImageDraw,ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
K='#1c1626'
def tile(fn):
    im=Image.new('RGBA',(16,16));d=ImageDraw.Draw(im);fn(d,im)
    # 自动描一圈深色边
    o=im.copy();a=im.load();b=o.load()
    for y in range(16):
        for x in range(16):
            if a[x,y][3]==0 and any(0<=x+i<16 and 0<=y+j<16 and a[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):b[x,y]=(28,22,38,255)
    return o
R=lambda d,c,*b:d.rectangle(b,fill=c)
E=lambda d,c,*b:d.ellipse(b,fill=c)
L=lambda d,c,*b,w=1:d.line(b,fill=c,width=w)
P=lambda d,c,*b:d.polygon(b,fill=c)
def pts(d,c,*p):
    for x,y in p:d.point((x,y),fill=c)
def stick(d,c='#a86a34',h='#d09050'):L(d,c,3,13,10,6,w=2);L(d,h,3,12,9,6)
def ax0(d,i):L(d,'#ffd84a',3,13,9,7,w=2);P(d,'#ff6a5a',7,3,13,2,14,8,10,9);pts(d,'#ffb0a0',(9,4),(10,4))
def ax1(d,i):R(d,'#5a78c8',4,2,12,5);R(d,'#7f9cf0',4,2,12,3);L(d,'#c8ccd8',5,6,11,13);L(d,'#c8ccd8',11,6,5,13);R(d,'#c8ccd8',4,9,12,9)
def ax2(d,i):L(d,'#4a3a34',2,13,7,8,w=2);E(d,'#5a6070',6,2,14,10);E(d,'#3a4050',7,3,13,9);pts(d,'#a0a8b8',(8,4),(9,4),(8,5))
def ax3(d,i):stick(d,'#c83a30','#f06a50');P(d,'#c8d0dc',7,2,13,3,14,9,9,8);L(d,'#ffffff',14,4,14,8);R(d,'#e04838',8,4,10,6)
def ax4(d,i):L(d,'#6ab04a',2,14,9,7,w=1);L(d,'#8ad060',2,13,8,7);pts(d,'#3a7a2a',(4,11),(6,9));P(d,'#dfe6f0',8,2,14,1,14,8,11,9,8,6);L(d,'#fff',13,2,13,7)
def ax5(d,i):L(d,'#7a1a2a',3,14,9,7,w=2);L(d,'#ff4a4a',7,4,12,9,w=2);L(d,'#ff4a4a',7,4,8,1);L(d,'#ff4a4a',10,6,13,2);L(d,'#ff4a4a',12,9,15,7);pts(d,'#ffd0a0',(8,1),(13,2),(15,7))
def ax6(d,i):R(d,'#ff8a2a',2,8,7,13);R(d,'#ffb060',2,8,7,9);P(d,'#d0d6e0',7,8,14,3,15,5,8,12);pts(d,'#6a7080',(9,8),(11,7),(13,5),(10,9),(12,8));R(d,'#3a3040',3,11,5,12)
def ax7(d,i):L(d,'#8a4ae0',3,14,10,6,w=2);P(d,'#ffe14a',6,2,13,1,15,9,10,9);L(d,'#fff8c0',14,2,15,8);pts(d,'#ff7ae0',(2,3),(4,5),(12,12));pts(d,'#7ae8ff',(3,7),(13,13),(5,1));pts(d,'#c89a10',(8,4),(9,5),(10,6))
def hd0(d,i):E(d,'#8fdcf0',2,3,14,13);R(d,'#00000000',1,11,15,15);R(d,'#5ab8d8',2,10,14,11);pts(d,'#e0faff',(5,5),(6,4),(9,6),(11,8));pts(d,'#5ab8d8',(4,8),(8,8),(12,6))
def hd1(d,i):E(d,'#b8c0cc',1,5,15,14);R(d,'#00000000',0,11,15,15);R(d,'#8890a0',1,10,15,11);R(d,'#3a3040',7,3,9,4);pts(d,'#fff',(4,8),(5,7),(6,7))
def hd2(d,i):R(d,'#c89058',3,4,13,13);P(d,'#e0b078',3,4,1,2,7,2,8,4);P(d,'#b07840',13,4,15,2,9,2,8,4);R(d,K,5,8,6,9);R(d,K,10,8,11,9);L(d,'#a87040',8,10,8,13)
def hd3(d,i):E(d,'#f4f6fa',3,5,13,15);R(d,'#00000000',2,12,14,15);R(d,'#c8d0e0',3,11,13,12);d.ellipse((4,1,12,4),outline='#ffe14a');P(d,'#fff',2,8,0,5,3,6);P(d,'#fff',14,8,15,5,13,6)
def hd4(d,i):E(d,'#3aa04a',2,3,14,14);R(d,'#00000000',1,11,15,15);[L(d,'#1f6a30',x,4+abs(x-8)//2,x,10) for x in(4,6,8,10,12)];R(d,'#f0ffe0',2,10,14,10);R(d,'#ff5a6a',3,11,13,11)
def hd5(d,i):R(d,'#3a4050',5,1,11,14);E(d,'#ff4a4a',6,2,10,5);E(d,'#ffd23a',6,6,10,9);E(d,'#4ae06a',6,10,10,13);pts(d,'#fff',(7,3),(7,7),(7,11))
def hd6(d,i):E(d,'#f0d8b0',3,5,13,14);R(d,'#00000000',2,12,14,15);E(d,'#ff9f43',6,1,10,5);[pts(d,'#a86a34',(x,7)) for x in(6,8,10)];[pts(d,'#a86a34',(x,9)) for x in(6,8,10)]
def hd7(d,i):E(d,'#fff4c0',2,4,14,14);R(d,'#ffd84a',2,9,14,13);R(d,'#ffffff',2,8,14,8);R(d,'#ff7ae0',6,10,10,12);pts(d,'#7ae8ff',(7,11),(9,11));pts(d,'#fff',(1,2),(14,2),(8,1),(0,8),(15,8));R(d,'#c89a10',7,3,9,3)
def shirt(d,c,h,s):P(d,c,5,2,11,2,15,5,13,8,12,7,12,14,4,14,4,7,3,8,1,5);R(d,h,5,3,6,6);R(d,s,4,13,12,14)
def bd0(d,i):R(d,'#4a8ae0',3,4,13,8);R(d,'#4a8ae0',3,8,7,13);R(d,'#4a8ae0',9,8,13,13);R(d,'#fff',3,4,13,5);pts(d,'#ffe14a',(5,8),(11,8),(4,11),(12,11),(8,7))
def bd1(d,i):shirt(d,'#d84a5a','#f07a80','#a83040');R(d,'#a83040',7,2,9,4)
def bd2(d,i):R(d,'#d8d0c0',3,2,13,14);R(d,'#f0ead8',3,2,5,14);R(d,'#fff',7,5,12,9);L(d,K,8,6,11,6);L(d,K,8,8,10,8);R(d,'#ff9a2e',3,11,13,12)
def bd3(d,i):P(d,'#ffd84a',6,1,10,1,14,14,2,14);L(d,'#ffee90',6,3,4,13);L(d,'#c89a10',8,4,8,14);pts(d,'#c89a10',(10,7),(11,11))
def bd4(d,i):shirt(d,'#4aa06a','#7ad090','#ffd0a0');[pts(d,'#ffd0a0',(x,7),(x+1,8)) for x in(5,7,9,11)];[pts(d,'#ff6a5a',(x,10)) for x in(5,7,9,11)]
def bd5(d,i):shirt(d,'#ffc91f','#ffe480','#c89a10');R(d,'#1c1626',7,3,8,14);R(d,'#f0f4ff',4,9,12,10)
def bd6(d,i):shirt(d,'#c8b060','#e8d890','#8a7430');[L(d,'#8a7430',4,y,12,y) for y in(5,8,11)];[L(d,'#a89048',x,3,x,13) for x in(6,10)]
def bd7(d,i):P(d,'#3a3a9a',5,1,11,1,15,14,1,14);P(d,'#5a4ac8',5,1,8,1,7,14,1,14);pts(d,'#fff',(5,5),(9,4),(4,10),(11,9),(8,12),(13,12));pts(d,'#ffe14a',(7,7),(10,6),(6,12));pts(d,'#ff7ae0',(12,11),(3,12))
def ft0(d,i):P(d,'#f0f0f0',5,2,9,2,9,8,14,11,13,14,6,13,5,9);R(d,'#ff6a5a',5,3,9,4);pts(d,'#c8c8d0',(7,12),(9,12));pts(d,K,(12,12))
def ft1(d,i):E(d,'#4aa8ff',1,8,7,14);E(d,'#4aa8ff',9,8,15,14);L(d,'#ff6a5a',4,8,2,11);L(d,'#ff6a5a',4,8,6,11);L(d,'#ff6a5a',12,8,10,11);L(d,'#ff6a5a',12,8,14,11)
def ft2(d,i):P(d,'#ffd23a',4,2,9,2,9,8,14,10,14,13,4,13);R(d,'#c89a10',4,12,14,13);R(d,'#fff0a0',5,3,5,9)
def ft3(d,i):P(d,'#f4f4fa',4,2,9,2,9,7,14,9,14,11,4,11);R(d,'#ff7ab0',4,10,14,11);E(d,'#4ac8e0',3,12,6,15);E(d,'#4ac8e0',11,12,14,15);R(d,'#ff7ab0',4,4,8,5)
def ft4(d,i):E(d,'#5ac05a',2,6,14,14);P(d,'#5ac05a',3,7,5,2,8,7);P(d,'#ffd84a',8,6,10,3,12,7);R(d,'#fff',11,12,13,13);R(d,K,11,8,12,9);pts(d,'#8ae08a',(4,8),(5,8))
def ft5(d,i):P(d,'#ff6a5a',4,1,9,1,9,5,14,7,14,8,4,8);[L(d,'#c8d0dc',5,y,13,y+1) for y in(9,11,13)];R(d,'#6a7080',4,14,14,14)
def ft6(d,i):R(d,'#3a4050',2,8,14,10);E(d,'#ff8a2a',1,8,6,14);E(d,'#4ac8ff',10,8,15,14);E(d,K,3,10,4,12);E(d,K,12,10,13,12);pts(d,'#ffe14a',(1,6),(3,5),(0,9));pts(d,'#c0f0ff',(13,5),(15,6))
def ft7(d,i):
    for x,y in((0,8),(8,9)):E(d,'#fff',x,y,x+4,y+4);E(d,'#fff',x+2,y-2,x+6,y+4);E(d,'#d8ecff',x+1,y+2,x+7,y+5)
    pts(d,'#ffe14a',(3,2),(11,3),(7,1))
def ov(d,c,h):R(d,c,5,8,11,14);E(d,c,4,3,12,11);R(d,c,3,1,4,7);R(d,c,6,0,7,6);R(d,c,9,1,10,6);R(d,c,12,3,13,8);R(d,h,5,8,5,13)
def hn0(d,i):P(d,'#e8f0f8',4,4,12,4,14,14,2,14);L(d,'#e8f0f8',5,4,6,1);L(d,'#e8f0f8',11,4,10,1);R(d,'#ff5a5a',6,8,10,10);pts(d,'#fff',(4,6),(4,8))
def hn1(d,i):ov(d,'#ffb03a','#ffd880')
def hn2(d,i):E(d,'#d84a4a',4,1,12,10);E(d,'#d84a4a',1,6,6,11);R(d,'#d84a4a',5,8,12,12);R(d,'#fff',5,12,12,14);[pts(d,'#fff',(x,5)) for x in(6,8,10)]
def hn3(d,i):E(d,'#e83a3a',2,1,13,11);E(d,'#ff7a6a',4,2,8,5);E(d,'#c02a2a',1,5,5,9);R(d,'#fff',5,11,11,14);R(d,'#c02a2a',5,11,11,11)
def hn4(d,i):P(d,'#ff5a3a',3,1,7,0,8,6,5,8,2,6);P(d,'#ff5a3a',13,1,10,0,9,6,12,8,14,6);R(d,'#e04020',6,7,11,11);R(d,'#ff8a5a',7,12,10,14);pts(d,'#ffd0a0',(4,2),(12,2),(5,4),(11,4))
def hn5(d,i):R(d,'#8a94a8',5,8,11,14);R(d,'#c8d4e4',4,5,12,8);[R(d,'#c8d4e4',x,1,x+1,5) for x in(4,7,10)];R(d,'#c8d4e4',12,5,14,6);E(d,'#4ae0ff',7,9,9,11);[pts(d,K,(x,3)) for x in(4,7,10)]
def hn6(d,i):R(d,'#2a2a3a',4,3,12,13);[L(d,'#e8d090',4,y,12,y) for y in(4,6,10,12)];R(d,'#e8484a',6,7,10,9);pts(d,'#ffe14a',(8,8))
def hn7(d,i):ov(d,'#ffe14a','#fff8c0');pts(d,'#ff7ae0',(1,2),(14,1),(1,12));pts(d,'#7ae8ff',(15,11),(2,9),(14,14));E(d,'#ff9a2e',7,9,9,11)
def rg0(d,i):d.ellipse((3,3,13,13),outline='#e0905a',width=2);pts(d,'#ffd0a0',(5,4),(6,3))
def rg1(d,i):R(d,'#4a78e0',3,4,13,13);R(d,'#fff',4,6,7,10);R(d,'#ffc91f',5,7,6,9);L(d,'#c8d8ff',9,7,12,7);L(d,'#c8d8ff',9,9,12,9);R(d,'#c8ccd8',7,2,9,3)
def rg2(d,i):d.ellipse((5,0,11,6),outline='#c8d0dc',width=1);L(d,'#c8d0dc',8,6,8,8);E(d,'#ffc91f',4,8,12,15);pts(d,K,(6,11),(10,11));L(d,K,7,13,9,13)
def rg3(d,i):E(d,'#fff4e8',3,2,13,14);E(d,'#ffb82a',6,6,11,11);pts(d,'#fff',(7,7),(5,4))
def rg4(d,i):R(d,'#f0f0f4',5,1,11,15);R(d,'#a8d8c0',6,2,10,5);R(d,'#ff6a5a',6,7,7,8);R(d,'#4aa8ff',9,7,10,8);[R(d,'#a8acb8',x,y,x+1,y) for x in(6,9) for y in(10,12)]
def rg5(d,i):R(d,'#e84a3a',2,3,14,13);R(d,'#ffe14a',3,4,13,4);R(d,'#ffe14a',3,12,13,12);P(d,'#ffe14a',5,10,6,7,10,7,11,10);R(d,K,6,10,7,10);R(d,K,9,10,10,10)
def rg6(d,i):R(d,'#a86a34',7,8,9,12);E(d,'#4ac05a',3,1,13,9);E(d,'#8ae07a',4,2,8,5);R(d,'#e0d0b0',4,12,12,14);pts(d,K,(7,9),(9,9));pts(d,'#ffe14a',(5,6),(10,3),(11,6))
def rg7(d,i):E(d,'#ffc91f',4,1,12,8);E(d,'#ffd84a',3,5,13,14);E(d,'#fff0c0',5,7,11,13);R(d,K,6,4,6,5);R(d,K,10,4,10,5);R(d,'#e84ae0',3,14,13,15);pts(d,'#ff7ae0',(1,2),(14,3));pts(d,'#7ae8ff',(1,9),(15,8))
S=['ax','hd','bd','ft','hn','rg'];sheet=Image.new('RGBA',(128,96))
for r,s in enumerate(S):
    for q in range(8):sheet.paste(tile(globals()[f'{s}{q}']),(q*16,r*16))
sheet.save('img/icons.png')
# 角色：缩到像素大小、收颜色、去掉原图白边、描深边
def spr(src,out,h,cols=18,flip=0):
    im=Image.open(src).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox())
    if 'nw.png' not in src:   # 贴纸白边：往里收几个像素
        a=im.getchannel('A')
        for _ in range(4):a=a.filter(ImageFilter.MinFilter(3))
        im.putalpha(a);im=im.crop(a.point(lambda v:255 if v>60 else 0).getbbox())
    if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
    w=max(1,round(im.width*h/im.height));pm=Image.new('RGBA',im.size);pm.paste(im,(0,0),im)
    sm=im.resize((w,h),Image.BOX);a=sm.getchannel('A').point(lambda v:255 if v>120 else 0)
    from PIL import ImageEnhance
    rgb=ImageEnhance.Contrast(ImageEnhance.Color(sm.convert('RGB')).enhance(1.25)).enhance(1.12).quantize(cols,method=Image.MEDIANCUT,dither=0).convert('RGB')
    o=Image.new('RGBA',(w+2,h+2));t=rgb.convert('RGBA');t.putalpha(a);o.paste(t,(1,1),t);b=o.copy();p=o.load();q=b.load()
    for y in range(h+2):
        for x in range(w+2):
            if p[x,y][3]==0 and any(0<=x+i<w+2 and 0<=y+j<h+2 and p[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):q[x,y]=(40,26,30,255)
    b.save(out);return b
F=[spr('../promo/brawl/nw.png','img/f_nw.png',54,22)]
for k,h in dict(ck=26,ct=24,dg=26,ms=26,hr=30,eg=20,m6=32,an=26).items():F.append(spr(f'../img/{k}.webp',f'img/f_{k}.png',h,16))
v=Image.new('RGBA',(360,170),'#7a86b8');v.paste(sheet,(4,4),sheet);x=140
for f in F[:1]:v.paste(f,(x,4),f)
x=4
for f in F[1:]:v.paste(f,(x,120),f);x+=f.width+4
v.resize((1440,680),0).save('/tmp/art.png')
