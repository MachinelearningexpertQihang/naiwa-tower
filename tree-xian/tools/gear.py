"""法宝图标：python3 tools/gear.py → img/gear.png（22 列 = 11 境界 ×〔普通、天品以上〕，7 行 = 斧冠袍靴镯玉翼，每格 24×24）
每个部位一个轮廓，每个境界一种「料子」（行星地表、太阳火、星云、法则玻璃、山河、虚空），再加各自的零件"""
import os,math
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));S=24
H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))
def hs(x,y,s=0):
    n=(x*374761393+y*668265263+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return((n^(n>>16))&0xffffffff)/4294967296
def ns(x,y,s):
    i,j=math.floor(x),math.floor(y);u,v=x-i,y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);L=lambda a,b,t:a+(b-a)*t
    return L(L(hs(i,j,s),hs(i+1,j,s),u),L(hs(i,j+1,s),hs(i+1,j+1,s),u),v)
def pk(P,t,x,y):
    t=max(0,min(.999,t))*(len(P)-1);i=int(t);B=[.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34][(y&3)*4+(x&3)];return H(P[i+(1 if t-i>B else 0)])
# 料子：给 (x,y,明暗0~1,是否高品) 返回颜色
def m0(x,y,l,g):return pk(['#2e4a5a','#4a7a8a','#86b8c0','#d8f4f0'] if g else ['#5a3c22','#8a6036','#b48850','#e0c088'],l,x,y)
def m1(x,y,l,g):
    n=ns(x/5,y/2.2,3);P=['#2a5a78','#4aa0b0','#8ae0b8','#e8fff0'] if g else ['#5a3428','#a05c38','#d8945a','#ffd8a0'];c=pk(P,l*.6+n*.45,x,y)
    return H('#6a3c2c') if not g and hs(x//2,y//2,5)<.1 else c
def m2(x,y,l,g):
    n=ns(x/3.2,y/3.2,7);return pk(['#8a1408','#e04a10','#ff9a20','#ffe060','#fffbe0'] if g else ['#5a0c08','#b02a0c','#f06a14','#ffb030','#fff0a0'],l*.55+n*.55,x,y)
def m3(x,y,l,g):
    if hs(x,y,11)<.09:return(255,255,255)
    n=ns(x/4,y/4,9);return pk(['#060410','#140c30','#30186a','#7038c0','#e080ff'] if g else ['#0c1040','#1c2a78','#4058c8','#a070f0','#ffb0f0'],l*.35+n*.62,x,y)
def m4(x,y,l,g):
    if (x+y*2)%7==0 or (x-y*2)%7==0:return H('#ffd0f0' if g else '#9affee')
    return pk(['#3a1848','#8a3088','#e070c0','#ffd8f0'] if g else ['#0c3a48','#1a7080','#3ab8b8','#c0fff0'],l,x,y)
def m5(x,y,l,g):
    if y<8:return pk(['#f0a070','#ffd8a0'] if g else ['#78c0e8','#d8f4ff'],l,x,y)
    h=12+math.sin(x*.9)*2
    if y<h:return H('#ffffff') if y<h-3 else H('#6a7ab0')
    if abs(x-12-math.sin(y*.7)*3)<1.3:return H('#5ad0ff')
    return pk(['#8a3a5a','#e070a0','#ffc0d8'] if g else ['#2a6a3a','#58a848','#b8e070'],l*.8+hs(x,y,3)*.25,x,y)
def m6(x,y,l,g):
    if hs(x,y,17)<.04:return H('#ffe890')
    return pk(['#ffffff','#fff0c0','#ffd860','#c08a20'][::-1] if g else ['#000000','#08040f','#1a1030','#3a2860'],l*.9,x,y)
def m7(x,y,l,g): # 天河：一条条流光
    n=math.sin(x*.55+y*.9+math.sin(y*.5)*1.6);return pk(['#3a5ab0','#8ac8ff','#e8faff','#fff4b0'] if g else ['#142c6a','#3068c0','#80c0ff','#f0faff'],l*.5+n*.22+.2,x,y) if hs(x,y,5)>.05 else (255,255,255)
def m8(x,y,l,g): # 龙骸：黑红鳞片
    k=(x+(y//3%2)*2)%4;return pk(['#6a1018','#c02030','#ff6a50','#ffd0a0'] if g else ['#1c1014','#4a1c24','#8a3038','#d86858'],l*.8+(.18 if k==0 else 0)-(.14 if y%3==2 else 0),x,y)
def m9(x,y,l,g): # 万象：彩色的泡
    n=ns(x/4,y/4,21);h=(n*2+x*.03+y*.05+(.4 if g else 0))%1;P=['#ff7ad8','#b07aff','#6ad0ff','#7affd0','#fff0a0','#ff9ac0'];c=H(P[int(h*6)%6]);q=.45+l*.75;return tuple(min(255,int(v*q+30)) for v in c)
def m10(x,y,l,g): # 神国：白玉金边
    return pk(['#e0a030','#ffd860','#fff4b8','#ffffff'] if g else ['#a8a0c8','#d8d4f0','#ffffff','#ffffff'],l+(.1 if (x+y)%6==0 else 0),x,y)
M=[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,m10];EDGE=['#1c1420','#1c1420','#4a0a08','#0a0828','#06202a','#1a2030','#ffc83c','#0c1840','#14060a','#2a1450','#c88a20'];HI=[['#d89a3a','#4aa8ff'],['#7ad8ff','#a0ffd0'],['#fff0a0','#ffffff'],['#ff9af0','#8ae8ff'],['#ff8ae0','#fff0a0'],['#ffe14a','#ffffff'],['#ffd23f','#ff7ae0'],['#fff0a0','#8affff'],['#f4e8d0','#ffc040'],['#ffffff','#7affe0'],['#ffc83c','#ff8ac8']]
def img():im=Image.new('RGBA',(S,S));return im,ImageDraw.Draw(im)
def fill(mask,r,g,light):
    im,d=img();a=mask.load();b=im.load()
    for y in range(S):
        for x in range(S):
            if a[x,y]:b[x,y]=M[r](x,y,light(x,y),g)+(255,)
    return im,d
def out(im,r):
    a=im.load();o=im.copy();b=o.load();e=H(EDGE[r])+(255,)
    for y in range(S):
        for x in range(S):
            if a[x,y][3]==0 and any(0<=x+i<S and 0<=y+j<S and a[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):b[x,y]=e
    return o
def msk(f):
    m=Image.new('L',(S,S));f(ImageDraw.Draw(m));return m
def spark(im,P,c):
    b=im.load();c=H(c)+(255,)
    for x,y in P:
        for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1)):
            if 0<=x+i<S and 0<=y+j<S and (b[x+i,y+j][3]==0 or(i==0 and j==0)):b[x+i,y+j]=c
def ball(d,x,y,r,cols):
    for i,c in enumerate(cols):
        q=r*(1-i/len(cols));d.ellipse((x-q-i*.3,y-q-i*.3,x+q-i*.3,y+q-i*.3),fill=c)
def ax(r,g):
    shp=[[(10,5),(14,2),(21,3),(22,8),(20,14),(16,11),(13,9)],[(8,4),(13,1),(20,1),(23,6),(22,13),(18,16),(15,11),(11,9)],[(9,6),(12,1),(14,4),(18,0),(18,4),(23,3),(20,8),(23,12),(18,12),(17,17),(14,11),(11,9)],[(7,5),(13,0),(21,2),(23,9),(20,17),(18,11),(13,9)],[(9,4),(16,0),(23,5),(23,12),(17,16),(16,10),(12,9)],[(8,3),(14,1),(22,4),(23,11),(19,16),(16,11),(11,9)],[(6,5),(12,0),(20,1),(23,8),(21,18),(17,12),(12,10)],[(7,6),(11,1),(17,0),(23,3),(21,8),(23,14),(16,15),(15,10),(11,10)],[(5,8),(9,2),(13,5),(17,0),(19,5),(23,6),(21,12),(22,18),(16,13),(12,12)],[(8,4),(14,0),(21,1),(23,8),(20,16),(15,14),(13,9)],[(4,4),(11,3),(16,0),(22,2),(23,9),(19,17),(16,12),(11,11)]][r]
    im,d=img();hn=['#7a4c2a','#5a4a58','#4a1410','#c0c8f0','#2a8890','#6a4a28','#ffd23f','#c8dcff','#e8dcc8','#c080ff','#ffd860'][r];d.line((3,21,14,6),fill=hn,width=3 if r not in(3,4) else 2)
    if r==3:
        for i in range(0,16,3):d.point((3+i*.73,21-i),fill='#4a60d0')
    if r==5:
        for x,y in((4,17),(8,16),(7,12)):d.rectangle((x,y,x+2,y+1),fill='#6ac04a')
    if r==4:
        for i in range(4):d.point((2+i*3,20-i*4),fill='#ff8ae0')
    k,_=fill(msk(lambda q:q.polygon(shp,fill=255)),r,g,lambda x,y:.25+(x-8)/17+(0 if y<9 else -.12));im.alpha_composite(k);d=ImageDraw.Draw(im)
    if r==1 and g:d.line((14,2,19,14),fill='#0c1030',width=1);ball(d,19,6,3,['#c8d0e8','#f0f4ff'])
    if r==1 and not g:
        for x,y in((14,5),(19,8)):d.ellipse((x-1,y-1,x+1,y+1),fill='#6a3c2c')
    im=out(im,r)
    if r>=2:spark(im,[(2,3)]+([(21,21),(5,10)] if g else []),HI[r][0])
    if r in(6,7,9,10):
        d=ImageDraw.Draw(im);d.arc((8,-1,25,18),300,80,fill={6:'#ffffff',7:'#8affff',9:'#ffb0f0',10:'#ffe070'}[r])
    return im
def hd(r,g):
    im,d=img()
    if r==0:
        k,d2=fill(msk(lambda q:(q.polygon([(6,15),(7,8),(12,4),(16,8),(17,15)],fill=255),q.rectangle((3,14,20,19),fill=255))),r,g,lambda x,y:.75-(x-6)/22);d2.rectangle((3,10,20,11),fill='#f0f8ff' if g else '#5a3c22');d2.rectangle((10,15,13,18),fill=HI[0][g]);im=out(k,r)
        if g:ImageDraw.Draw(im).ellipse((14,0,22,4),fill='#ffffff')
        return im
    if r==1: # 小行星 + 光环
        k,_=fill(msk(lambda q:q.ellipse((6,6,17,18),fill=255)),r,g,lambda x,y:.9-(x+y-12)/20);im=out(k,r);d=ImageDraw.Draw(im)
        for i in range(2 if g else 1):
            b=(0,8-i*4,23,16+i*3);d.arc(b,0,180,fill='#ffe0a0' if i==0 else '#a0ffe0',width=2);d.arc(b,180,215,fill='#c89858');d.arc(b,325,360,fill='#c89858')
        spark(im,[(3,3)],'#ffffff');return im
    if r==2: # 日冕：一圈火
        for i in range(24 if g else 16):
            a=i/(24 if g else 16)*6.283;l=11 if i%2==0 else 8;d.line((12,12,12+math.cos(a)*l,12+math.sin(a)*l),fill='#ff8a18' if i%2 else '#ffd040',width=2)
        k,_=fill(msk(lambda q:q.ellipse((4,4,19,19),fill=255)),r,g,lambda x,y:.95-math.hypot(x-12,y-12)/12);im.alpha_composite(k);d=ImageDraw.Draw(im);d.ellipse((7,7,16,16),fill=(0,0,0,0));d.ellipse((7,7,16,16),outline='#fff6c0');return out(im,r)
    if r==3: # 旋涡星系
        for arm in(0,1) if not g else(0,1,2):
            for i in range(46):
                t=i/46;a=t*5.2+arm*6.283/(3 if g else 2);q=1.5+t*10;x,y=12+math.cos(a)*q*1.05,12+math.sin(a)*q*.62;c='#ffffff' if t<.2 else '#ffc0f8' if t<.5 else '#8a80ff' if t<.8 else '#4a58d0';d.rectangle((x,y,x+(1 if t<.75 else 0),y+(1 if t<.6 else 0)),fill=c)
        d.ellipse((9,9,14,14),fill='#ffffff');d.ellipse((10,10,13,13),fill='#fff0a0');im=out(im,r)
        if g:ImageDraw.Draw(im).line((12,0,12,8),fill='#a0f0ff',width=2);ImageDraw.Draw(im).line((12,15,12,23),fill='#a0f0ff',width=2)
        return im
    pts=[(3,18),(2,6),(7,11),(9,3),(12,9),(15,3),(17,11),(22,6),(21,18)]
    k,d2=fill(msk(lambda q:(q.polygon(pts,fill=255),q.rectangle((3,17,20,20),fill=255))),r,g,lambda x,y:.9-(x-3)/24-(y-8)/40)
    for x,y in((2,5),(9,2),(15,2),(22,5)):
        x=min(21,x);c=HI[r][(x>10)^g] if r!=5 else ['#ff7a6a','#7ae0ff','#ffe14a','#a0f070'][[2,9,15,21].index(x)];d2.rectangle((x-1,y-1,x+1,y+1),fill=c);d2.point((x-1,y-1),fill='#ffffff')
    d2.rectangle((10,16,13,19),fill=HI[r][g]);im=out(k,r)
    if r==6:
        d=ImageDraw.Draw(im);d.ellipse((7,8,16,16),fill='#000000');d.arc((4,9,19,15),0,360,fill='#ffd860');d.line((3,12,20,12),fill='#ffffff')
        if g:spark(im,[(1,2),(22,2),(12,1)],'#ffe890')
    elif g:spark(im,[(12,5)],'#ffffff')
    d=ImageDraw.Draw(im)
    if r==7:d.arc((1,0,22,9),0,360,fill='#a0e0ff');d.arc((2,1,21,8),200,20,fill='#ffffff')
    if r==8:d.polygon([(1,12),(0,3),(5,9)],fill='#f4e8d0');d.polygon([(22,12),(23,3),(18,9)],fill='#f4e8d0')
    if r==9:
        for x,y,c in((4,3,'#8affe8'),(12,1,'#ffb0f0'),(19,4,'#a0c0ff')):d.ellipse((x-2,y-2,x+2,y+2),outline=c);d.point((x-1,y-1),fill='#ffffff')
    if r==10:d.ellipse((3,0,20,5),outline='#ffd860');d.line((11,0,12,0),fill='#ffffff')
    return im
def bd(r,g):
    k,d=fill(msk(lambda q:q.polygon([(8,2),(15,2),(22,8),(20,14),(17,12),(19,22),(4,22),(6,12),(3,14),(1,8)],fill=255)),r,g,lambda x,y:.85-(x-4)/26)
    c=HI[r][g];d.line((8,2,12,9),fill=c,width=1);d.line((15,2,11,9),fill=c,width=1)
    if r!=5:d.rectangle((6,12,17,13),fill=c);d.rectangle((10,12,13,14),fill='#ffffff')
    if r==2:
        for x in range(4,20,3):d.polygon([(x,22),(x+1,17-(x%2)*2),(x+2,22)],fill='#ffe060')
    if r==1:
        for x in range(4,20):d.point((x,20+(x%3==0)),fill='#ffffff' if not g else '#c0a0ff')
        if g:
            for i,cc in enumerate(('#7affc0','#a0a0ff','#ff9ae0')):d.line((7+i*4,15,6+i*4,21),fill=cc)
    if r==4:d.rectangle((8,16,10,21),fill='#fff0a0');d.rectangle((13,17,15,21),fill='#ffd0a0');d.point((9,18),fill='#8a3060');d.point((14,19),fill='#8a3060')
    if r==5 and g:
        for x,y in((3,9),(5,7),(4,12)):d.point((x,y),fill='#ff70a0')
        for x,y in((20,9),(18,7),(19,12)):d.point((x,y),fill='#ffffff')
    im=out(k,r)
    if r==6:d=ImageDraw.Draw(im);d.arc((5,8,18,19),0,360,fill='#ffd860' if not g else '#ff9ae0')
    if g:spark(im,[(2,3),(21,19)],c)
    return im
def ft(r,g):
    k,d=fill(msk(lambda q:(q.polygon([(6,2),(14,2),(14,12),(21,15),(22,20),(6,20)],fill=255))),r,g,lambda x,y:.9-(x-6)/22);c=HI[r][g]
    d.rectangle((6,2,14,3),fill=c);d.rectangle((6,10,14,11),fill=c);im,q=img()
    if r==0:
        d.rectangle((6,19,22,20),fill='#3a2a24')
        if g:
            for i in range(3):d.line((6,6+i*2,0,3+i*3),fill='#e8fcff')
    if r==1:q.polygon([(2,21),(8,19),(13,22),(22,19),(23,23),(1,23)],fill='#8a5a3a');q.line((12,19,9,23),fill='#ffb060' if g else '#3a2018');q.line((17,20,19,23),fill='#ffb060' if g else '#3a2018')
    if r==2:
        for x in range(4,23,3):q.polygon([(x-1,20),(x+1,23+(x%2)),(x+3,20)],fill='#ffd040' if x%2 else '#ff7a18')
        if g:
            for x in range(0,6,2):q.line((x,14+x,6,12+x),fill='#ffe890')
    if r==3:
        for i in range(3):q.arc((0-i,16-i*2,23+i,23+i),20,160,fill=['#8ae8ff','#6a80ff','#a060ff'][i])
        if g:q.ellipse((1,17,22,23),fill='#120828');q.ellipse((1,17,22,23),outline='#ff9af0');q.ellipse((6,19,17,22),outline='#8ae8ff')
    if r==4:
        for i in range(3):q.rectangle((1+i*7,21-i,6+i*7,22-i),fill=['#ffb0d8','#a0f0c0','#ffd070'][i])
    if r==5:q.rectangle((1,20,22,23),fill='#3aa8e0');q.line((2,21,8,21),fill='#ffffff');q.rectangle((13,20,22,23),fill='#6ab048');q.point((16,20),fill='#ffe14a');q.point((20,21),fill='#ffe14a')
    if r==6:
        for x,y in((2,21),(7,22),(12,21),(17,22),(21,20)):q.polygon([(x-2,y),(x,y-2),(x+2,y+1)],fill='#8a80b0' if not g else '#ffe890')
    im.alpha_composite(k);im=out(im,r)
    if g:spark(im,[(19,5),(2,9)],c)
    return im
def hn(r,g):
    m=msk(lambda q:(q.ellipse((2,4,21,20),fill=255),q.ellipse((7,8,16,16),fill=0)))
    k,d=fill(m,r,g,lambda x,y:.95-(y-4)/22-(x-4)/50);c=HI[r][g];im=out(k,r);d=ImageDraw.Draw(im)
    if r==0:d.rectangle((9,2,14,7),fill=EDGE[0]);d.rectangle((10,3,13,6),fill=c);d.point((10,3),fill='#ffffff')
    if r==1:
        ball(d,19,5,4,['#1c1420','#98a0c0','#d8e0f4','#ffffff'])
        if g:ball(d,4,19,4,['#1c1420','#c07848','#ffb878','#ffe8c0'])
    if r==2:
        for x,y in((5,7),(17,7),(5,16),(17,16),(11,18)):d.ellipse((x-1,y-1,x+1,y+1),fill='#3a0808')
        if g:
            for i in range(8):
                a=i/8*6.283;d.line((12+math.cos(a)*9,12+math.sin(a)*8,12+math.cos(a+.3)*12,12+math.sin(a+.3)*11),fill='#8ae8ff')
    if r==3:
        if g:
            for x,y in((3,12),(20,12)):ball(d,x,y,4,['#ffc060','#000000']);d.arc((x-5,y-2,x+5,y+2),0,360,fill='#fff0c0')
        else:
            for i in range(3):d.arc((-2+i,1+i*2,25-i,23-i*2),200+i*8,250,fill='#a0f0ff');d.arc((-2+i,1+i*2,25-i,23-i*2),20,70,fill='#a0f0ff')
    if r==4:
        for i in range(12):
            a=i/12*6.283;d.point((12+math.cos(a)*8,12+math.sin(a)*6.4),fill='#ffffff')
        d.line((12,12,12,7),fill='#fff0a0');d.line((12,12,15,13),fill='#ff8ae0')
        if g:spark(im,[(12,12)],'#ffffff')
    if r==5:ball(d,4,12,4,['#c84a10','#ffb020','#fff0a0']);ball(d,19,12,4,['#4a58a0','#c0d0ff','#ffffff']);d.ellipse((18,9,22,13),fill='#28306a' if g else '#7a88c8')
    if r==6:
        d.arc((2,4,21,20),0,360,fill='#ffd860');d.arc((7,8,16,16),0,360,fill='#ffd860')
        if g:d.polygon([(10,2),(15,1),(16,6),(11,7)],fill='#ffe890');d.point((12,4),fill='#c02020');d.line((16,4,19,6),fill='#ff5a7a')
    if g and r not in(3,6):spark(im,[(12,1) if r else (2,3)],c)
    return im
def rg(r,g):
    if r==0:
        k,d=fill(msk(lambda q:q.rounded_rectangle((5,4,18,18),4 if g else 2,fill=255)),r,1,lambda x,y:.9-(x+y-9)/26);d.rectangle((9,9,14,13),fill='#2e4a5a');d.line((11,0,11,4),fill='#d89a3a',width=2)
        for x in(9,11,13):d.line((x,19,x,22),fill='#d89a3a')
        if g:d.rectangle((10,10,13,12),fill='#ffd84a')
        return out(k,r)
    R=[0,9,8,7,9,9,6,8,8,9,8][r];im,d=img()
    if r==2: # 寂灭的核：外壳冷了，裂缝里还亮着
        if g:
            for i in range(14):
                a=i/14*6.283;l=11.5 if i%2 else 9.5;d.line((12,12,12+math.cos(a)*l,12+math.sin(a)*l),fill=['#ff7ae0','#7ae8ff','#ffd040'][i%3])
        ball(d,12,12,R,['#1a0a10','#3a1c20','#5a3430'] if not g else ['#ff6a18','#ffc040','#ffffff'])
        for p in([(5,10),(9,12),(11,8),(15,10),(19,8)],[(9,12),(10,16),(14,19)],[(15,10),(16,15)]):d.line(p,fill='#ff9a20' if not g else '#ffffff')
        d.point((9,12),fill='#ffffff');d.point((15,10),fill='#ffffff');im=out(im,r);return im
    if r==3: # 中子星 / 脉冲星
        for i in range(3):d.arc((2-i,5+i,21+i,18-i),0,360,fill=['#4a58d0','#8a80ff','#ff9af0'][i])
        if g:d.line((3,1,20,22),fill='#a0f0ff',width=3);d.line((3,1,20,22),fill='#ffffff')
        ball(d,12,12,R-2,['#5a80ff','#b0d8ff','#ffffff','#ffffff']);return out(im,r)
    if r==4:
        if g:
            k,d=fill(msk(lambda q:q.polygon([(12,1),(21,8),(18,21),(6,21),(3,8)],fill=255)),r,0,lambda x,y:.8-(x-3)/24);d.line([(13,3),(9,10),(14,11),(9,20)],fill='#ffffff',width=2);d.line([(14,3),(10,10),(15,11),(10,20)],fill='#b080ff');return out(k,r)
        k,d=fill(msk(lambda q:(q.ellipse((3,4,12,13),fill=255),q.ellipse((11,4,20,13),fill=255),q.polygon([(3,10),(20,10),(12,21)],fill=255))),r,1,lambda x,y:.9-(x-3)/24);d.line([(5,8),(9,11),(12,8),(15,12),(18,9)],fill='#ffffff');return out(k,r)
    if r==6:
        if g:
            for i in range(16):
                a=i/16*6.283;l=12 if i%2 else 8;d.line((12,12,12+math.cos(a)*l,12+math.sin(a)*l),fill=['#ffffff','#ffe890','#ffb0e0','#a0e8ff'][i%4])
            ball(d,12,12,5,['#ffe890','#ffffff']);return im
        for i in range(60):
            a=i/60*6.283;d.point((12+math.cos(a)*11,12+math.sin(a)*4),fill='#ffd860');d.point((12+math.cos(a)*9.5,12+math.sin(a)*3),fill='#ff9a40')
        ball(d,12,12,R,['#ffffff','#000000','#000000','#000000','#000000','#000000']);d.arc((1,8,22,16),20,160,fill='#fff0c0',width=2);return im
    k,d=fill(msk(lambda q:q.ellipse((12-R,12-R,12+R,12+R),fill=255)),r,g if r!=1 else 0,lambda x,y:1-math.hypot(x-9,y-8)/15)
    if r==1: # 地核：剥开的半球，里面一层层发光
        d.pieslice((3,3,21,21),300,60,fill='#7a2010');d.pieslice((6,6,18,18),300,60,fill='#f06a18');d.pieslice((8,8,16,16),0,360,fill='#ffc040');d.ellipse((10,10,14,14),fill='#fff8d0')
        if g:
            for p in((2,2,-1),(21,3,1),(22,20,1)):d.point(p[:2],fill='#ffc040')
    if r==5:
        d.arc((2,2,21,21),200,290,fill='#ffffff')
        if g:d.line((8,9,10,10),fill='#1a2030');d.line((14,10,16,9),fill='#1a2030');d.ellipse((11,13,13,16),fill='#1a2030')
        else:d.line((12,3,12,0),fill='#4a9a3a',width=2);d.polygon([(13,1),(18,0),(15,4)],fill='#8ae05a')
    if r==7:
        for i in range(3):d.arc((5,7+i*3,19,13+i*3),190,350,fill='#ffffff')
    if r==8:d.ellipse((9,8,11,11),fill='#ffc040');d.ellipse((14,8,16,11),fill='#ffc040');d.line((9,15,15,15),fill='#14060a');d.line((10,14,10,16),fill='#14060a');d.line((13,14,13,16),fill='#14060a')
    if r==9:d.arc((4,4,19,19),200,280,fill='#ffffff',width=2);d.ellipse((13,14,15,16),fill='#ffffff')
    if r==10:d.ellipse((8,8,15,15),fill='#ffe890');d.ellipse((10,10,13,13),fill='#ffffff')
    im=out(k,r)
    if g:spark(im,[(2,20),(21,3)],HI[r][0])
    return im
def wg(r,g): # 右半边的翅膀，左边镜像用
    F=[[(1,14,17,2),(1,15,22,7),(1,16,22,13),(2,18,18,18),(2,19,12,22)],[(1,13,20,1),(1,15,23,7),(2,17,21,14),(2,19,15,20)],[(1,14,15,0),(1,14,21,3),(1,15,23,9),(2,17,21,15),(2,19,15,20),(2,20,9,23)],[(1,14,19,2),(1,16,23,9),(2,18,22,16),(2,20,15,22)],[(1,12,18,1),(1,14,23,8),(1,17,23,15),(2,20,17,21)],[(1,14,13,0),(1,14,19,1),(1,15,23,6),(2,17,23,12),(2,18,20,18),(2,20,14,22)],[(1,12,20,0),(1,14,23,6),(1,16,23,13),(2,18,19,19),(2,20,11,23)],[(1,14,14,0),(1,14,21,2),(1,15,23,8),(1,17,22,14),(2,19,17,20)],[(1,12,16,0),(1,13,23,3),(1,16,22,10),(1,19,17,17),(2,21,10,23)],[(1,13,17,1),(1,14,23,6),(1,15,20,11),(2,19,18,17),(2,20,14,22)],[(1,12,13,0),(1,13,20,0),(1,14,23,5),(1,16,23,11),(2,18,20,17),(2,20,13,22)]][r]
    def f(q):
        for x0,y0,x1,y1 in F:
            n=22;w=3.4 if r!=4 else 2.4
            for i in range(n+1):
                t=i/n;x=x0+(x1-x0)*t;y=y0+(y1-y0)*t-math.sin(t*3.1)*2;k=w*math.sin(min(1,t*1.15+.12)*3.0)**.6 if t<.97 else 0;q.ellipse((x-k*.8,y-k*.8,x+k*.8,y+k*.8),fill=255)
    k,d=fill(msk(f),r,g,lambda x,y:.35+x/34+(.16 if (x+y)%5<2 else 0));c=HI[r][g]
    for x0,y0,x1,y1 in F[::2]:d.line((x0+3,y0-1,x1-4,y1+1),fill=c)
    im=out(k,r)
    if g:spark(im,[(22,3),(5,4)],c)
    return im
sh=Image.new('RGBA',(S*22,S*7))
for y,f in enumerate((ax,hd,bd,ft,hn,rg,wg)):
    for r in range(11):
        for g in(0,1):sh.paste(f(r,g),((r*2+g)*S,y*S))
sh.save('img/gear.png');v=Image.new('RGBA',sh.size,'#241c3a');v.alpha_composite(sh);v.resize((S*22*5,S*7*5),0).save('/tmp/gear.png')

v.crop((S*14,0,S*22,S*7)).resize((S*8*7,S*7*7),0).save("/tmp/gear2.png")
