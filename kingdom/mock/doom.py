"""用户定的紫色剪影 + 末世 + 狙击：1 主画面，2 开镜"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from ink import *
from PIL import Image,ImageDraw,ImageFont
DK=np.float32([44,20,30]);F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',s,index=2)
def poly(M,p):cv2.fillPoly(M,[np.int32(np.array(p,np.float32)*16)],255,cv2.LINE_AA,4)
def ln(M,a,b,w):cv2.line(M,(int(a[0]*8),int(a[1]*8)),(int(b[0]*8),int(b[1]*8)),255,max(1,int(w)),cv2.LINE_AA,3)
def city(G,seed,hmin,hmax,step,win=1,vine=1):
    """塌了一半的楼：顶上断口、露钢筋、窗洞透天光、挂藤"""
    q=random.Random(seed);M=np.zeros((H,W),np.uint8);x=-40
    while x<W+40:
        w=q.uniform(.6,1.25)*step;h=q.uniform(hmin,hmax);n=7;s=q.choice((-1,1))*q.uniform(.05,.4);top=[]
        for i in range(n+1):top.append((x+w*i/n,G-h*(1+s*(i/n-.5))+q.uniform(-.05,.05)*h))
        poly(M,[(x,G+4)]+[p for t in zip(top,[(a+w/n*.5,b+q.uniform(-14,14)) for a,b in top]) for p in t][:-1]+[(x+w,G+4)])
        for i in range(4):a=q.choice(top[1:-1]);ln(M,a,(a[0]+q.uniform(-9,9),a[1]-q.uniform(10,34)),2)
        if win:
            cw=w/5.2
            for r in range(int(h/ (cw*1.5))):
                for c in range(4):
                    if q.random()<.62:X=x+cw*(.75+c*1.05);Y=G-h*.86+r*cw*1.45;(Y<G-20) and cv2.rectangle(M,(int(X),int(Y)),(int(X+cw*.6),int(Y+cw*.8)),0,-1)
        if vine:
            for i in range(9):
                a=q.choice(top);X,Y=a[0]+q.uniform(-6,6),a[1];L=q.uniform(20,90)
                for k in range(int(L/5)):X+=q.uniform(-1.6,1.6);cv2.ellipse(M,(int(X),int(Y+k*5)),(q.randint(2,5),q.randint(2,3)),q.uniform(0,180),0,360,255,-1,cv2.LINE_AA)
        x+=w+q.uniform(-.05,.55)*step
    return cv2.GaussianBlur(M,(0,0),.8).astype(np.float32)/255
def wheel(M,cx,cy,r):# 停了很多年的摩天轮
    cv2.circle(M,(cx,cy),r,255,5,cv2.LINE_AA);cv2.circle(M,(cx,cy),int(r*.9),255,2,cv2.LINE_AA)
    for i in range(14):
        a=i/14*6.283+.1;p=(cx+math.cos(a)*r,cy+math.sin(a)*r);ln(M,(cx,cy),p,2)
        if i not in(3,4,9):cv2.ellipse(M,(int(p[0]),int(p[1]+13)),(11,12),0,0,360,255,-1,cv2.LINE_AA)
    ln(M,(cx,cy),(cx-r*.62,cy+r*1.75),9);ln(M,(cx,cy),(cx+r*.62,cy+r*1.75),9)
def sky(G,sx,sy):
    t=np.clip(yy/G,0,1)[...,None];o=np.where(t<.5,np.float32([96,44,38])*(1-t*2)+np.float32([138,84,176])*t*2,np.float32([138,84,176])*(2-t*2)+np.float32([110,176,255])*(t*2-1)).astype(np.float32)
    d=np.hypot(xx-sx,yy-sy);o+=np.float32([90,170,255])*(np.exp(-(d/330)**1.3)*.75)[...,None];comp(o,np.clip(120-d,0,1),(190,236,255));c=np.clip(fbm(420,3)*.5,0,1)*np.exp(-((yy-230)/120)**2);o+=(np.float32([150,170,255])-o)*(c*.35)[...,None]
    r=np.random.default_rng(3)
    for i in range(150):cv2.circle(o,(int(r.integers(0,W)),int(r.beta(1,3)*300)),1,(255,235,240),-1,cv2.LINE_AA)
    return o
def haze(o,y,s,a,c=(150,170,250)):o+=(np.float32(c)-o)*(np.exp(-((yy-y)/s)**2)*a)[...,None]
def zrim(c,al):
    g=al[...,0];e=np.clip(g-np.roll(np.roll(g,3,1),2,0),0,1);l=(c@np.float32([.114,.587,.299]))[...,None]/255;y=((c[...,0]>200)&(c[...,1]<110)&(c[...,2]>200))[...,None];r=np.float32([66,24,48])*(.75+.45*l)+np.float32([235,120,225])*e[...,None];return np.where(y,np.float32([255,190,250]),r)
def rimf(col=(110,180,255),s=3,base=DK):
    def f(c,al):g=al[...,0];e=np.clip(g-np.roll(np.roll(g,-s,1),2,0),0,1);l=(c@np.float32([.114,.587,.299]))[...,None]/255;return base*(.9+.5*l)+c*.10+np.float32(col)*e[...,None]*.95
    return f
def glow(o,x,y,r,c,a):o+=np.float32(c)*(np.exp(-(np.hypot(xx-x,yy-y)/r)**1.4)*a)[...,None]
def zed(n,ang,seed,eye=(0,0)):
    """感染的蛙：身子前倾歪着、皮掉了几块、背上长菌子"""
    a=S(n);h0,w0=a.shape[:2];p=int(h0*.35);a=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_CONSTANT,value=(0,)*4);q=random.Random(seed);h,w=a.shape[:2]
    r0=int(p+h0*(.115 if n=='naiwa' else .13));xs=np.where(a[r0,:,3]>200)[0];cv2.ellipse(a,(int(xs[-1]-(xs[-1]-xs[0])*.38),r0),(int(h0*.026),int(h0*.0085)),14,0,360,(255,40,255,254),-1,cv2.LINE_AA)
    ys=np.arange(h);sh=np.maximum(h-p-ys,0)/h0;sh=(sh**1.6*ang*h0)
    mx=(np.arange(w)[None]-sh[:,None]).astype(np.float32);my=np.repeat(ys[:,None],w,1).astype(np.float32);a=cv2.remap(a,mx,my,cv2.INTER_LINEAR)
    al=a[...,3].copy();
    for i in range(7):# 背上的菌子
        r=np.argwhere(al[int(p+h0*.2):int(p+h0*.6)]>200);yy0=q.randrange(int(p+h0*.16),int(p+h0*.55));xs=np.where(al[yy0]>200)[0]
        if len(xs):X=xs[0];L=q.uniform(.04,.11)*h0;cv2.line(a,(int(X+6),yy0),(int(X-L),int(yy0-L*.7)),(60,40,50,255),5,cv2.LINE_AA);cv2.ellipse(a,(int(X-L),int(yy0-L*.7)),(int(L*.5),int(L*.28)),-30,180,360,(255,150,235,255),-1,cv2.LINE_AA)
    return a
def snailz(o,X,G,k,gold=None):
    """感染的大蜗牛：壳裂了，缝里发光，背上长满菌子"""
    m=snailm(X,G,k)[:, ::-1] if 0 else None;M=snailm(W-X,G,k)[:,::-1];q=random.Random(int(X));A=(M*255).astype(np.uint8).copy();cx,cy,r=X+20*k,G-104*k,96*k;caps=[]
    for i in range(12):
        a=math.radians(-168+i*13.5+q.uniform(-4,4));L=q.uniform(.12,.42)*r;p=(cx+math.cos(a)*r*.97,cy+math.sin(a)*r*.97);e=(p[0]+math.cos(a)*L,p[1]+math.sin(a)*L);ln(A,p,e,5*k);caps.append((e,L,math.degrees(a)+90))
    A=A.copy();[cv2.ellipse(A,(int(e[0]),int(e[1])),(int(L*.5+6*k),int(L*.25+5*k)),d,180,360,255,-1,cv2.LINE_AA) for e,L,d in caps]
    m=A.astype(np.float32)/255;c=gold or (235,120,225);comp(o,m,DK if not gold else (36,64,110))
    e=np.clip(m-np.roll(np.roll(m,3 if 0 else -3,1),3,0),0,1);o+=np.float32(c if gold else (110,180,255))*e[...,None]*.9
    for j in(.72,.46,.22):cv2.ellipse(o,(int(cx),int(cy)),(int(r*j),)*2,0,20,330,tuple(v*.75 for v in c),max(2,int(4*k)),cv2.LINE_AA)
    for i in range(6):# 裂缝
        a=q.uniform(-2.9,.3);p=[cx+math.cos(a)*r*.93,cy+math.sin(a)*r*.93]
        for _ in range(6):a2=a+3.14+q.uniform(-.8,.8);z=[p[0]+math.cos(a2)*r*.11,p[1]+math.sin(a2)*r*.11];cv2.line(o,(int(p[0]),int(p[1])),(int(z[0]),int(z[1])),c,max(1,int(2.4*k)),cv2.LINE_AA);p=z
    for e_,L,d in caps:cv2.ellipse(o,(int(e_[0]),int(e_[1])),(int(L*.5+3*k),int(L*.25+2*k)),d,190,350,c,max(1,int(2*k)),cv2.LINE_AA)
    glow(o,cx,cy,r*1.25,c,.22 if not gold else .5)
def eyes(o,x,y,s,c):
    for q in(-1,1):cv2.ellipse(o,(int(x+q*s*1.25),int(y)),(max(2,int(s)),max(1,int(s*.38))),q*16,0,360,c,-1,cv2.LINE_AA)
def grass(o,G,seed,lo=5,hi=17,n=2600):
    r=np.random.default_rng(seed);L=np.zeros((H,W),np.uint8)
    for i in range(n):x=r.uniform(0,W);l=r.uniform(lo,hi);cv2.line(L,(int(x),G+3),(int(x+r.normal(0,4)),int(G-l)),255,1,cv2.LINE_AA)
    comp(o,L.astype(np.float32)/255,DK)
def rifle(o,x,y,k,rim=(110,180,255)):# 国王的长枪，朝右，自己画的样子
    M=np.zeros((H,W),np.uint8);p=lambda a,b:(x+a*k,y+b*k)
    poly(M,[p(-62,-2),p(-60,17),p(-46,17),p(-22,8),p(18,7),p(30,3),p(30,-6),p(-22,-7)]);poly(M,[p(-14,6),p(-20,24),p(-10,24),p(-4,6)]);ln(M,p(25,-1),p(128,-1),5*k);ln(M,p(118,-1),p(140,-1),9*k);ln(M,p(-14,-17),p(30,-17),8*k);ln(M,p(30,-17),p(38,-17),12*k);ln(M,p(-4,-7),p(-4,-16),4*k);ln(M,p(18,-7),p(18,-16),4*k);ln(M,p(62,0),p(50,30),3*k);ln(M,p(62,0),p(74,30),3*k)
    m=M.astype(np.float32)/255;comp(o,m,DK*.8);e=np.clip(m-np.roll(m,2,0),0,1);o+=np.float32(rim)*e[...,None]*.9
def reflect(o,y0,G):
    h=H-y0;R_=o[y0-h:y0][::-1].copy();a=np.arange(h);w=(np.sin(a*.55+np.sin(a*.13)*3)*np.linspace(1,9,h)).astype(int);R_=cv2.blur(np.stack([np.roll(R_[i],w[i],0) for i in range(h)]),(9,1));k=np.linspace(.82,.45,h)[:,None,None];o[y0:]=R_*k+np.float32([70,40,50])*(1-k);cv2.line(o,(0,y0),(W,y0),(130,150,235),2)
def main():
    G=690;o=sky(G,1330,430);comp(o,city(G,4,190,360,120,0,0),(136,112,214));haze(o,G-90,90,.45);M=np.zeros((H,W),np.uint8);wheel(M,1010,G-245,135);comp(o,M.astype(np.float32)/255,(116,82,170));comp(o,city(G,11,130,300,130,1,1),(108,66,140));haze(o,G-30,70,.45,(120,120,215));M=np.zeros((H,W),np.uint8);[bough(M,x,G,h,s,.8) for x,h,s in((60,330,2),(520,260,5),(860,220,6),(1690,250,9),(1890,320,7))];comp(o,cv2.GaussianBlur(M,(0,0),1).astype(np.float32)/255*.94,(82,44,84))
    # 营地：公交车当墙、水塔当狙击台、铁皮屋
    M=np.zeros((H,W),np.uint8);P=lambda p:poly(M,p);R=lambda x,y,w,h:P([(x,y),(x+w,y),(x+w,y+h),(x,y+h)])
    x=640;[ln(M,(x+a*78,G+4),(x+a*52,G-225),9) for a in(-1,1)];ln(M,(x-72,G-60),(x+58,G-150),5);ln(M,(x+72,G-60),(x-58,G-150),5);R(x-105,G-232,210,12);P([(x-72,G-228),(x+72,G-228),(x+78,G-330),(x-78,G-330)]);R(x-88,G-342,176,12);[ln(M,(x+120,G+4-i*0),(x+120,G-232),4) for i in(1,)];ln(M,(x+100,G+4),(x+100,G-232),4);[ln(M,(x+100,G-i*17),(x+120,G-i*17),3) for i in range(14)]
    x=260;P([(x-150,G+4),(x-150,G-135),(x+130,G-150),(x+130,G+4)]);P([(x-180,G-128),(x+160,G-156),(x+150,G-172),(x-176,G-146)]);R(x+60,G-235,16,80);ln(M,(x-90,G-150),(x-90,G-300),4);cv2.ellipse(M,(x-70,G-262),(34,34),25,20,200,255,-1,cv2.LINE_AA)
    x=1120;P([(x-165,G-22),(x-165,G-128),(x-150,G-142),(x+150,G-142),(x+168,G-120),(x+168,G-22)]);[cv2.circle(M,(x+a,G-16),25,255,-1,cv2.LINE_AA) for a in(-105,105)];[P([(x-160+i*46,G-140),(x-148+i*46,G-184-(i*31%16)),(x-136+i*46,G-140)]) for i in range(7)]
    m=M.astype(np.float32)/255;comp(o,m,DK);e=np.clip(m-np.roll(np.roll(m,-3,1),2,0),0,1);o+=np.float32([90,150,235])*e[...,None]*.55
    for i in range(6):x0=1120-150+i*49;cv2.rectangle(o,(x0,G-122),(x0+38,G-82),(84,52,96) if i in(1,4) else (74,150,235),-1);i%2 or cv2.line(o,(x0,G-122),(x0+38,G-84),DK.tolist(),4,cv2.LINE_AA)
    for x0,w in((170,46),(292,44)):cv2.rectangle(o,(x0,G-108),(x0+w,G-58),(96,196,255),-1);cv2.line(o,(x0+w//2,G-108),(x0+w//2,G-58),DK.tolist(),4)
    f=rimf()
    for n,x,y,h,fl in(('kn',905,G+4,150,1),('mg',420,G+4,142,0),('naiwa',500,G+4,126,1),('shield',820,G+4,146,0)):paste(o,S(n),x,y,h,fl,f)
    paste(o,S('king'),622,G-338,205,0,f);rifle(o,664,G-436,1.05)
    # 子弹线
    a,b=(812,G-437),(1700,G-118);L=np.zeros((H,W),np.uint8);ln(L,a,b,3);t=np.clip((xx-a[0])/(b[0]-a[0]),0,1)**1.6;o+=np.float32([150,215,255])*(cv2.GaussianBlur(L,(0,0),1.2).astype(np.float32)/255*t)[...,None]*1.2;glow(o,a[0]+4,a[1],36,(120,210,255),.9)
    # 怪
    snailz(o,1690,G+5,.92)
    z=zrim
    for n,x,h,ag,s in(('naiwa',1395,150,-.22,1),('kn',1480,158,-.18,2),('naiwa',1868,160,-.26,4),('shield',1800,150,-.2,5)):
        a_=zed(n,-ag,s);k=a_.shape[0]/S(n).shape[0];paste(o,a_,x,G+4+h*.35,h*k,1,z)
    glow(o,1700,G-118,46,(170,220,255),.95);[cv2.line(o,(1700,G-118),(int(1700+math.cos(i*.7)*46),int(G-118+math.sin(i*.7)*46)),(210,240,255),2,cv2.LINE_AA) for i in range(9)]
    comp(o,np.clip(yy-G,0,1)*(yy<G+48),DK);grass(o,G,3)
    for x in(935,1310,385):cv2.line(o,(x,G),(x,G-88),DK.tolist(),6,cv2.LINE_AA);cv2.ellipse(o,(x,G-100),(8,16),0,0,360,(120,214,255),-1,cv2.LINE_AA);glow(o,x,G-100,90,(50,130,255),.6)
    reflect(o,G+48,G);cv2.imwrite('/tmp/km/d1.png',np.clip(o+np.random.default_rng(8).normal(0,2.2,(H,W,1)),0,255).astype(np.uint8))
def scope():
    G=690;o=sky(G,1180,380);comp(o,city(G,21,300,480,190,0,0),(136,112,214));haze(o,G-140,120,.5);comp(o,city(G,27,170,420,210,1,1),(108,66,140));haze(o,G-20,80,.5,(120,120,215))
    M=np.zeros((H,W),np.uint8);poly(M,[(0,G+5)]+[(i*40,G-18-14*math.sin(i*.5)-(i*37%13)) for i in range(49)]+[(W,G+5)]);comp(o,M.astype(np.float32)/255,DK);comp(o,(yy>G-4).astype(np.float32),DK);grass(o,G-14,5,10,34,3200)
    z=zrim
    for n,x,h,ag,s in(('naiwa',600,215,.22,1),('kn',1405,225,.2,6)):a_=zed(n,ag,s);k=a_.shape[0]/S(n).shape[0];paste(o,a_,x,G-4+h*.35,h*k,1,z)
    X=985;snailz(o,X,G-4,1.75,(110,225,255));r=random.Random(4)
    for i in range(46):# 闪光
        a=r.uniform(-3.3,.2);d=r.uniform(120,300);x,y=X+20+math.cos(a)*d,G-190+math.sin(a)*d*.95;s=r.choice((4,5,7,12,17));c=(190,245,255)
        for u,v in((1,0),(0,1)):cv2.fillPoly(o,[np.int32([(x-u*s-v*s*.13,y-v*s-u*s*.13),(x+v*s*.13,y+u*s*.13),(x+u*s+v*s*.13,y+v*s+u*s*.13),(x-v*s*.13,y-u*s*.13)])],c,cv2.LINE_AA)
    cx,cy,R=960,450,418;d=np.hypot(xx-cx,yy-cy);b=cv2.GaussianBlur(o,(0,0),16)*.30;k=np.clip((d-R)/2,0,1)[...,None];o=o*(1-np.clip((d-R*.72)/(R*.28),0,1)[...,None]**2*.45)*(1-k)+b*k
    z=np.clip(o+np.random.default_rng(8).normal(0,2,(H,W,1)),0,255).astype(np.uint8);I=Image.fromarray(z[...,::-1]).convert('RGB');D=ImageDraw.Draw(I,'RGBA');ink=(26,12,34,235);D.ellipse((cx-R,cy-R,cx+R,cy+R),outline=(20,10,28,255),width=12);D.ellipse((cx-R+12,cy-R+12,cx+R-12,cy+R-12),outline=(255,190,130,70),width=2)
    for a,b_ in(((cx-R+10,cy),(cx-34,cy)),((cx+34,cy),(cx+R-10,cy)),((cx,cy-R+10),(cx,cy-34)),((cx,cy+34),(cx,cy+R-10))):D.line((*a,*b_),fill=ink,width=3)
    for i in range(1,7):D.line((cx-14 if i%2 else cx-24,cy+34+i*46,cx+14 if i%2 else cx+24,cy+34+i*46),fill=ink,width=3);D.line((cx-34-i*50,cy-9,cx-34-i*50,cy+9),fill=ink,width=3);D.line((cx+34+i*50,cy-9,cx+34+i*50,cy+9),fill=ink,width=3)
    D.ellipse((cx-4,cy-4,cx+4,cy+4),fill=(255,84,70,255))
    # 左边距离，右边图鉴一条
    D.text((92,366),'1240 米',font=F(62),fill=(255,226,190,255));D.text((94,452),'风往右',font=F(28),fill=(255,190,170,220));D.text((94,496),'还剩 3 发',font=F(28),fill=(255,190,170,220))
    D.text((1446,344),'第一次见到',font=F(26),fill=(255,190,170,230));D.text((1444,380),'鎏金蜗牛',font=F(64),fill=(255,224,120,255))
    for i,c in enumerate(((190,180,205),(120,190,255),(214,140,255),(255,214,96))):D.rounded_rectangle((1448+i*62,480,1498+i*62,492),6,fill=c+(255,))
    D.text((1446,510),'闪光 · 图鉴 38 / 120',font=F(28),fill=(255,226,190,235));I.save('/tmp/km/d2.png')
main();scope()
