"""隐藏关「宝藏岛」背景：日落海滩（程序画的像素画）"""
import numpy as np, math, random
from PIL import Image, ImageDraw
W,H=480,270;random.seed(3)
im=Image.new('RGB',(W,H));D=ImageDraw.Draw(im)
# 天空：分段色带（像素画不用平滑渐变）
bands=[(0,'#2b2433'),(18,'#3d2b4a'),(36,'#5a3357'),(56,'#7d3d5e'),(76,'#a8485e'),(96,'#cf5f5a'),(114,'#e58a5a'),(130,'#f2b06a'),(144,'#f8cf86')]
for i,(y,c) in enumerate(bands):
    y2=bands[i+1][0] if i+1<len(bands) else 160
    D.rectangle([0,y,W,y2],fill=c)
    # 色带交界处做两行抖动，过渡不生硬
    if i+1<len(bands):
        for x in range(0,W,2):D.point((x+(y2%2),y2-1),fill=bands[i+1][1])
# 太阳：一半沉进海里，带横条
sx,sy,sr=330,160,38
D.ellipse([sx-sr-6,sy-sr-6,sx+sr+6,sy+sr+6],fill='#f6c27a')
D.ellipse([sx-sr,sy-sr,sx+sr,sy+sr],fill='#ffe2a0')
for k in range(4):yy=sy-14+k*7;D.rectangle([sx-sr,yy,sx+sr,yy+1+k//2],fill='#f2b06a')
# 云：扁扁的剪影
def cloud(x,y,w,c):
    for k in range(5):D.ellipse([x+k*w//5-6,y-4-(k%2)*3,x+k*w//5+w//4,y+5],fill=c)
    D.rectangle([x,y,x+w,y+5],fill=c)
cloud(40,50,90,'#6b3554');cloud(200,30,70,'#5a3357');cloud(380,70,80,'#8e4460');cloud(120,100,60,'#b9565c');cloud(410,118,50,'#d5735c')
# 海
D.rectangle([0,160,W,236],fill='#3a4f78')
for y in range(160,236):
    k=(y-160)/76
    c=tuple(int(a*(1-k)+b*k) for a,b in zip((86,92,140),(40,56,92)))
    D.line([(0,y),(W,y)],fill=c)
# 太阳倒影：一道道断开的亮条
for y in range(162,232,3):
    w=int(46*(1-(y-160)/90))+random.randint(-6,6)
    for k in range(3):
        x=sx-w+random.randint(0,w*2);D.line([(x,y),(x+random.randint(4,14),y)],fill=random.choice(['#ffe2a0','#f6c27a','#e58a5a']))
# 远处小岛 + 海盗船剪影
D.polygon([(20,160),(60,146),(100,152),(130,160)],fill='#3b2740')
D.polygon([(150,160),(158,150),(178,150),(186,160)],fill='#2b1f33');D.line([(168,150),(168,126)],fill='#2b1f33',width=2);D.polygon([(169,127),(169,146),(182,144)],fill='#2b1f33')
# 浪花线
for y in (176,192,208,224):
    for x in range(random.randint(0,30),W,random.randint(36,60)):D.line([(x,y),(x+random.randint(6,16),y)],fill='#8fa4c8')
# 左边椰子树
def palm(x,y,h,lean):
    pts=[(x+lean*(k/h)**1.5*h*.5,y-k) for k in range(0,h,2)]
    for i,(px,py) in enumerate(pts):D.rectangle([px-3,py-2,px+3,py],fill='#1d1a22');D.rectangle([px-2,py-2,px+2,py],fill='#6b4a2c' if (i//2)%2 else '#8a5a3a')
    tx,ty=pts[-1]
    for a in (-2.8,-2.2,-1.4,-.7,-.2,.4):
        L=38
        for t in range(0,L):
            u=t/L;px=tx+math.cos(a)*t;py=ty+math.sin(a)*t*.5+u*u*22
            D.rectangle([px-3,py-2,px+3,py+2],fill='#1d1a22')
        for t in range(0,L):
            u=t/L;px=tx+math.cos(a)*t;py=ty+math.sin(a)*t*.5+u*u*22
            D.rectangle([px-2,py-1,px+2,py+1],fill='#3d7a34' if t%4<2 else '#5a9a40')
    D.ellipse([tx-4,ty-1,tx+2,ty+5],fill='#5a3a26')
palm(30,236,110,1.4);palm(70,236,80,.8);palm(455,236,96,-1.2)
im=im.quantize(64,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
im.save('/home/claude/shengsi/assets/bg/beach.png');im.resize((960,540),Image.NEAREST).save('/tmp/beach.png');print('ok')
