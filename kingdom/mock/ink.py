"""3 剪影光影、4 青绿山水：直接画"""
import cv2,numpy as np,math,random
W,H=1920,900;S=lambda n:cv2.imread(f'/tmp/km/sp/{n}.png',-1).astype(np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def noise(w,h,s,seed):n=np.random.default_rng(seed).normal(0,1,(max(2,int(h/s)+3),max(2,int(w/s)+3))).astype(np.float32);return cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)
def fbm(s,seed,o=5):return sum(noise(W,H,s/2**i,seed+i)/2**i for i in range(o))
def ridge(y,a,s,seed,sharp=0):
    x=np.arange(W);v=0
    for i in range(6):
        n=np.random.default_rng(seed*31+i).normal(0,1,int(W/(s/2**i))+4).astype(np.float32);v=v+np.interp(x/(s/2**i),np.arange(len(n)),n)/2**i if sharp else v+cv2.resize(n[None],(W,1),interpolation=cv2.INTER_CUBIC)[0]/2.2**i
    return y-a*(v if not sharp else (1-np.abs(v))*1.1)
def mask(r):return np.clip(yy-r[None]+.5,0,1)
def comp(o,m,c):o*=1-m[...,None];o+=np.asarray(c,np.float32)*m[...,None]
def paste(o,im,x,y,h,flip=0,f=None):
    k=h/im.shape[0];a=cv2.resize(im,(max(2,int(im.shape[1]*k)),int(h)),interpolation=cv2.INTER_AREA);a=a[:,::-1] if flip else a;X=int(x-a.shape[1]/2);Y=int(y-h);al=a[...,3:]/255;c=a[...,:3]
    if f is not None:c=f(c,al)
    r=o[Y:Y+a.shape[0],X:X+a.shape[1]];r*=1-al[:r.shape[0],:r.shape[1]];r+=(c*al)[:r.shape[0],:r.shape[1]]
def shapes(G,snail=1):
    """王厅、墙、塔、铺子的外形，返回遮罩"""
    M=np.zeros((H,W),np.uint8);P=lambda pts:cv2.fillPoly(M,[np.int32(np.array(pts)*16)],255,cv2.LINE_AA,4);R=lambda x,y,w,h:P([(x,y),(x+w,y),(x+w,y+h),(x,y+h)])
    x=810;R(x-190,G-190,380,195);P([(x-245,G-180),(x+245,G-180),(x,G-370)]);R(x-3,G-520,6,160);P([(x+3,G-518),(x+105,G-505),(x+70,G-480),(x+105,G-452),(x+3,G-458)])
    for cx in(150,1740):
        for i in range(-3,5):P([(cx+i*30-13,G+5),(cx+i*30-13,G-165-(i*37%17)),(cx+i*30,G-195-(i*37%17)),(cx+i*30+13,G-165-(i*37%17)),(cx+i*30+13,G+5)])
        R(cx-105,G-130,240,13);R(cx-105,G-60,240,13)
    t=400
    for a in(-1,1):P([(t+a*85-7,G+4),(t+a*85+7,G+4),(t+a*52+6,G-280),(t+a*52-6,G-280)])
    P([(t-80,G-60),(t-74,G-70),(t+64,G-215),(t+58,G-205)]);P([(t+80,G-60),(t+74,G-70),(t-64,G-215),(t-58,G-205)]);R(t-95,G-292,190,14);R(t-90,G-335,180,7);[R(t-90+i*29,G-335,6,45) for i in range(7)];R(t-78,G-440,8,150);R(t+70,G-440,8,150);P([(t-125,G-432),(t+125,G-432),(t,G-520)])
    m=1430;R(m-85,G-150,9,155);R(m+76,G-150,9,155);P([(m-118,G-140),(m+118,G-140),(m+92,G-190),(m-92,G-190)]);R(m-80,G-72,160,9)
    for i in range(3):R(m-52+i*46,G-140,4,55);R(m-64+i*46,G-98,28,12)
    return M.astype(np.float32)/255
def snailm(X,G,k=1):
    M=np.zeros((H,W),np.uint8);p=np.array([(-185,2),(150,2),(178,-20),(192,-60),(196,-112),(174,-142),(136,-134),(120,-96),(98,-66),(40,-56),(-70,-46)])*k+(X,G);cv2.fillPoly(M,[np.int32(p*16)],255,cv2.LINE_AA,4);cv2.circle(M,(int(X-20*k),int(G-104*k)),int(96*k),255,-1,cv2.LINE_AA)
    g=cv2.GaussianBlur(M,(0,0),7*k).astype(np.float32)/255;M=(np.clip((g-.5)*12*k+.5,0,1)*255).astype(np.uint8)
    for q in(0,24):cv2.line(M,(int(X+(156+q)*k),int(G-126*k)),(int(X+(168+q*1.6)*k),int(G-182*k)),255,int(7*k),cv2.LINE_AA);cv2.circle(M,(int(X+(168+q*1.6)*k),int(G-184*k)),int(7*k),255,-1,cv2.LINE_AA)
    return cv2.GaussianBlur(M,(0,0),.8).astype(np.float32)/255
def bough(M,x,y,h,seed,sc=1):
    """剪影树：枝子一层层分叉，梢上点叶子"""
    q=random.Random(seed)
    def br(x,y,a,l,w,d):
        x2=x+math.cos(a)*l;y2=y+math.sin(a)*l;cv2.line(M,(int(x*8),int(y*8)),(int(x2*8),int(y2*8)),255,max(1,int(w)),cv2.LINE_AA,3)
        if d==0:
            for _ in range(5):cv2.ellipse(M,(int(x2+q.gauss(0,l*.42)),int(y2+q.gauss(0,l*.3))),(int(q.uniform(3,8)*sc),int(q.uniform(2,4.5)*sc)),q.uniform(0,180),0,360,255,-1,cv2.LINE_AA)
            return
        for _ in range(3 if d>1 else 3):br(x2,y2,a+q.uniform(-.62,.62),l*q.uniform(.62,.84),w*.64,d-1)
    br(x,y,-1.57+q.uniform(-.07,.07),h*.30,h*.030,6)
def sil():
    G=640;t=np.clip(yy/G,0,1)[...,None];sky=np.where(t<.5,np.float32([96,44,38])*(1-t*2)+np.float32([138,84,176])*t*2,np.float32([138,84,176])*(2-t*2)+np.float32([110,176,255])*(t*2-1));o=sky.astype(np.float32)
    d=np.hypot(xx-1240,yy-405);o+=np.float32([90,170,255])*(np.exp(-(d/330)**1.3)*.75)[...,None];comp(o,np.clip(128-d,0,1),(190,236,255));c=np.clip(fbm(420,3)*.5,0,1)*np.exp(-((yy-250)/120)**2);o+=(np.float32([150,170,255])-o)*(c*.35)[...,None]
    rng=np.random.default_rng(3)
    for i in range(150):x,y=rng.integers(0,W),int(rng.beta(1,3)*330);cv2.circle(o,(int(x),y),1,(255,235,240),-1,cv2.LINE_AA)
    for i,(y,a,s,col) in enumerate(((470,34,330,(128,122,214)),(520,30,250,(112,84,166)),(575,22,190,(94,58,118)))):
        comp(o,mask(ridge(y,a,s,i+5,1 if i<2 else 0)),col);f=np.exp(-((yy-(y+70))/60)**2)*.42;o+=(np.float32([150,170,250])-o)*f[...,None]
    M=np.zeros((H,W),np.uint8);[bough(M,60+i*150+random.Random(i).uniform(-30,30),G,random.Random(i+9).uniform(330,470),i,.8) for i in range(13)];m=cv2.GaussianBlur(M,(0,0),1.4).astype(np.float32)/255;comp(o,m*.93,(84,44,80));o+=(np.float32([120,110,205])-o)*(np.exp(-((yy-G)/80)**2)*.4)[...,None]
    dk=np.float32([44,20,30]);mm=shapes(G);comp(o,mm,dk)
    # 窗和门亮着
    for x,y,w,h in((810-42,G-110,84,112),(810-150,G-120,48,58),(810+102,G-120,48,58)):cv2.rectangle(o,(x,y),(x+w,y+h),(96,196,255),-1);cv2.line(o,(x+w//2,y),(x+w//2,y+h),dk.tolist(),5);cv2.line(o,(x,y+h//2),(x+w,y+h//2),dk.tolist(),5)
    KX=1165;SN=1;
    for r in(66,42,20):0 and cv2.ellipse(o,(1090,G-100),(r,r),0,-150,60,(96,70,190),4,cv2.LINE_AA)
    def rim(c,al):
        g=al[...,0];e=np.clip(g-np.roll(np.roll(g,-3,1),2,0),0,1);l=(c@np.float32([.114,.587,.299]))[...,None]/255;return dk*(.9+.5*l)+c*.10+np.float32([110,180,255])*e[...,None]*.95
    paste(o,S('king'),KX-18,G-112,250,0,rim);comp(o,snailm(KX,G+4,1.0),dk);[cv2.ellipse(o,(KX-20,G-100),(q,q),0,-150,60,(96,70,190),4,cv2.LINE_AA) for q in(66,42,20)];cv2.ellipse(o,(KX-20,G-100),(95,95),0,-88,20,(120,170,245),3,cv2.LINE_AA)
    for n,x,y,h,fl in(('archer',400,G-290,140,1),('shield',1600,G+4,150,0),('kn',555,G+4,155,1),('mg',690,G+4,145,0),('naiwa',1395,G+4,130,1)):paste(o,S(n),x,y,h,fl,rim)
    comp(o,np.clip(yy-(G+np.interp(np.arange(W),np.arange(0,W,8),rng.normal(0,1.3,W//8)))[None],0,1)*(yy<G+58),dk)
    L=np.zeros((H,W),np.uint8)
    for i in range(2600):x=rng.uniform(0,W);l=rng.uniform(5,17);cv2.line(L,(int(x),G+3),(int(x+rng.normal(0,4)),int(G-l)),255,1,cv2.LINE_AA)
    comp(o,L.astype(np.float32)/255,dk)
    for x in(255,1640,1010,1535):
        cv2.line(o,(x,G),(x,G-95),dk.tolist(),6,cv2.LINE_AA);cv2.ellipse(o,(x,G-108),(8,17),0,0,360,(120,214,255),-1,cv2.LINE_AA);o+=np.float32([50,130,255])*(np.exp(-(np.hypot(xx-x,yy-G+108)/95)**1.4)*.62)[...,None]
    for x,y in((1800,560),(1852,505),(1885,585)):
        for k in(-1,1):cv2.ellipse(o,(x+k*9,y),(7,3),k*18,0,360,(255,140,240),-1,cv2.LINE_AA)
    # 水面倒影
    y0=G+58;R_=o[y0-(H-y0):y0][::-1].copy();h=H-y0;w=(np.sin(np.arange(h)*.55+np.sin(np.arange(h)*.13)*3)*np.linspace(1,9,h)).astype(int);R_=np.stack([np.roll(R_[i],w[i],0) for i in range(h)]);R_=cv2.blur(R_,(9,1));k=np.linspace(.82,.45,h)[:,None,None];o[y0:]=R_*k+np.float32([70,40,50])*(1-k);cv2.line(o,(0,y0),(W,y0),(130,150,235),2)
    n=np.random.default_rng(8).normal(0,2.4,(H,W,1));cv2.imwrite('/tmp/km/o3.png',np.clip(o+n,0,255).astype(np.uint8))
def shan():
    G=655;rng=np.random.default_rng(2);silk=np.float32([128,176,206])+np.float32([10,12,12])*(fbm(500,2)*.6)[...,None];o=silk.copy();th=(np.sin(xx*2.1)+np.sin(yy*2.1))*1.6;o+=th[...,None]
    cy=np.exp(-((yy-250)/230)**2)*np.clip(fbm(520,6)*.35+.5,0,1);o+=(np.float32([168,206,226])-o)*(cy*.6)[...,None]
    d=np.hypot(xx-1500,yy-150);comp(o,np.clip(56-d,0,1)*.92,(52,62,196))
    def mount(x,b,w,h,seed,dark=1.):
        """一座山：石青顶、石绿腰、赭石脚，勾金线"""
        q=np.random.default_rng(seed);X=np.arange(W);u=np.clip(np.abs(X-x)/w,0,1);n=np.interp(X/26,np.arange(W//26+3),q.normal(0,1,W//26+3))*.055+np.interp(X/90,np.arange(W//90+3),q.normal(0,1,W//90+3))*.07;top=b-h*np.clip((1-u**1.55)*(1+n),0,2)*(u<1);m=np.clip(yy-top[None],0,1)*(u<1)[None]*(yy<b);t=np.clip((yy-top[None])/np.maximum(b-top[None],1),0,1)
        qing,lv,zhe=np.float32([158,92,26]),np.float32([128,150,58]),np.float32([112,156,186]);t3=t[...,None];c=np.where(t3<.42,qing*(1-t3/.42)+lv*(t3/.42),lv*(1-(t3-.42)/.58)+zhe*((t3-.42)/.58));f=noise(W,H,60,seed)*.10+noise(W,H,18,seed+1)*.05;st=np.sin((xx-x)*.05+(yy-top[None])*.055*np.sign(xx-x)+noise(W,H,46,seed+2)*2.0);c=c*(dark+f+.07*st)[...,None];comp(o,m,(0,0,0));o[:]+=c*m[...,None]
        for k,(dy,a,wd) in enumerate(((0,.95,2),(34,.42,1),(74,.30,1),(122,.2,1))):
            P=np.stack([X,top+dy*(1+n*2)],1)[(u<1)&(top+dy<b-14)]
            if len(P)>8:
                L=np.zeros((H,W),np.uint8);cv2.polylines(L,[np.int32(P*8)],False,255,wd,cv2.LINE_AA,3);comp(o,L.astype(np.float32)/255*a,(92,188,226) if k==0 else (70,110,60))
        fo=np.exp(-((yy-b)/46)**2)*np.exp(-((xx-x)/(w*1.15))**4)*.8;o[:]+=(np.float32([172,208,228])-o)*fo[...,None]
    for a in((180,520,330,330,1,1.05),(1680,530,360,300,2,1.05),(620,560,300,400,3,1),(1180,560,330,350,4,1),(1500,600,240,230,5,.95),(330,605,250,240,6,.95),(860,612,250,215,7,.95)):mount(*a)
    # 祥云
    def cloud(x,y,s):
        for k,(dx,dy,r) in enumerate(((-92,10,24),(-55,-6,34),(0,-18,42),(52,-4,32),(92,10,22))):
            c=(int(x+dx*s),int(y+dy*s));cv2.circle(o,c,int(r*s),(206,230,240),-1,cv2.LINE_AA)
        cv2.ellipse(o,(int(x),int(y+18*s)),(int(130*s),int(15*s)),0,0,360,(206,230,240),-1,cv2.LINE_AA)
        for dx,dy,r in((-92,10,24),(-55,-6,34),(0,-18,42),(52,-4,32),(92,10,22)):
            for j in(1,.66,.36):cv2.ellipse(o,(int(x+dx*s),int(y+dy*s)),(int(r*s*j),)*2,0,170,400 if j<1 else 370,(84,150,190),2,cv2.LINE_AA)
    cloud(420,215,1.0);cloud(1010,150,.8);cloud(1780,270,.9);cloud(1330,300,.62)
    # 坡岸
    r=ridge(G-6,5,300,21);m=np.clip(yy-r[None],0,1)*(yy<G+66);t=np.clip((yy-r[None])/70,0,1)[...,None];c=(np.float32([106,142,74])*(1-t)+np.float32([96,140,176])*t)*(1+noise(W,H,22,40)*.05)[...,None];o*=1-m[...,None];o+=c*m[...,None]
    P=np.stack([np.arange(W),r],1);cv2.polylines(o,[np.int32(P)],False,(80,176,214),2,cv2.LINE_AA)
    # 松
    def pine(x,y,h,seed):
        q=random.Random(seed);pts=[(x,y)];a=x
        for i in range(1,7):a+=q.uniform(-.055,.055)*h;pts.append((a,y-h*i/6))
        for i in range(6):cv2.line(o,(int(pts[i][0]),int(pts[i][1])),(int(pts[i+1][0]),int(pts[i+1][1])),(44,62,92),int(h*.034*(1-i/8))+2,cv2.LINE_AA)
        for i in range(2,7):
            for s in((-1,1) if i<6 else (0,)):
                l=h*q.uniform(.14,.24)*(1.15-i*.08);X=pts[i][0]+s*l;Y=pts[i][1]-h*q.uniform(0,.05);cv2.line(o,(int(pts[i][0]),int(pts[i][1])),(int(X),int(Y)),(44,62,92),3,cv2.LINE_AA)
                for w_,cc in((1,(66,84,28)),(.82,(108,128,42)),(.5,(136,162,66))):cv2.ellipse(o,(int(X),int(Y-3*(1-w_)*8)),(int(h*.145*w_),int(h*.052*w_)),0,0,360,cc,-1,cv2.LINE_AA)
                for j in range(15):aa=math.radians(180+j*12.8);cv2.line(o,(int(X),int(Y+4)),(int(X+math.cos(aa)*h*.142),int(Y+math.sin(aa)*h*.054)),(58,78,24),1,cv2.LINE_AA)
    for i,(x,h) in enumerate(((262,330),(560,260),(1235,280),(1560,300),(1860,350),(40,300))):pine(x,G,h,i+3)
    # 房子：白墙、朱柱、青瓦
    M=shapes(G);x=810;B=lambda a,b,c,d,col:cv2.rectangle(o,(int(a),int(b)),(int(c),int(d)),col,-1,cv2.LINE_AA);ink=(40,46,58)
    t_=400;mm=M.copy();mm[:,x-260:x+260]=0;mm[:G-436,250:560]=0;mm[G-192:G-138,1300:1560]=0;comp(o,mm,(62,92,132));e=cv2.morphologyEx((mm*255).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)).astype(np.float32)/255;comp(o,e*.8,ink)
    def roof(cx,y,w,h):
        n=40;top=[(cx-w*.42+w*.84*i/n,y-h) for i in range(n+1)];bot=[(cx+w-2*w*i/n,y-h*.26*abs(2*i/n-1)**3) for i in range(n+1)];cv2.fillPoly(o,[np.int32(top+bot)],(98,82,50),cv2.LINE_AA)
        for i in range(27):a=i/26;cv2.line(o,(int(cx-w*.42+w*.84*a),int(y-h)),(int(cx-w+2*w*a),int(y-h*.26*abs(2*a-1)**3)),(132,120,78),2,cv2.LINE_AA)
        cv2.line(o,(int(cx-w*.46),int(y-h)),(int(cx+w*.46),int(y-h)),ink,9,cv2.LINE_AA);cv2.polylines(o,[np.int32(bot)],False,(84,186,226),3,cv2.LINE_AA)
    B(x-185,G-165,x+185,G+2,(196,222,234));[B(x+q-7,G-165,x+q+7,G+2,(44,54,176)) for q in(-185,-92,92,185)];B(x-48,G-122,x+48,G+2,(50,70,96));[B(x+q-30,G-120,x+q+30,G-54,(120,196,226)) for q in(-138,138)]
    for q in(-138,138):
        for k in range(-2,3):cv2.line(o,(x+q+k*12,G-120),(x+q+k*12,G-54),(44,54,140),2)
    B(x-198,G-182,x+198,G-160,(120,110,40));roof(x,G-180,262,86);B(x-92,G-292,x+92,G-262,(44,54,176));roof(x,G-288,150,66);cv2.line(o,(x,G-352),(x,G-500),ink,4,cv2.LINE_AA);cv2.fillPoly(o,[np.int32([(x+2,G-498),(x+110,G-486),(x+72,G-462),(x+110,G-436),(x+2,G-440)])],(44,54,190),cv2.LINE_AA);roof(t_,G-430,130,62);roof(1430,G-138,128,46)
    # 蜗牛
    def flat(c,al):# 人物：压平明暗，勾墨线
        a=cv2.bilateralFilter(c.astype(np.uint8),9,38,9).astype(np.float32);a=np.round(a/36)*36*.55+a*.45;g=al[...,0];e=np.clip(cv2.dilate(g,np.ones((3,3)))-cv2.erode(g,np.ones((3,3))),0,1)[...,None];return (a*.93+np.float32([10,14,18]))*(1-e*.8)+np.float32(ink)*e*.8
    paste(o,S('king'),1147,G-112,250,0,flat)
    sm=snailm(1165,G+4,1.0);comp(o,sm,(104,160,204));e=cv2.morphologyEx((sm*255).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)).astype(np.float32)/255;comp(o,e,ink)
    for r_,cc in((94,(52,70,172)),(70,(84,150,214)),(47,(52,70,172)),(24,(84,186,226))):cv2.circle(o,(1145,G-100),r_,cc,-1,cv2.LINE_AA);cv2.circle(o,(1145,G-100),r_,ink,2,cv2.LINE_AA)
    for n,xx_,y,h,fl in(('archer',400,G-290,140,1),('shield',1600,G+4,150,0),('kn',555,G+4,155,1),('mg',690,G+4,145,0),('naiwa',1395,G+4,130,1)):paste(o,S(n),xx_,y,h,fl,flat)
    # 水：鳞纹
    y0=G+66;m=yy>=y0;o[y0:]=np.float32([150,170,140])*.55+o[y0:]*.0+np.float32([112,150,112])*.45
    for j in range(9):
        r_=30;yb=y0+22+j*20
        for i in range(-1,W//44+2):
            cx=int(i*44+(j%2)*22)
            for k,cc in((1,(96,128,72)),(.68,(120,154,98)),(.36,(96,128,72))):cv2.ellipse(o,(cx,yb),(int(23*k),int(17*k)),0,180,360,cc,2,cv2.LINE_AA)
    cv2.line(o,(0,y0),(W,y0),(76,100,130),3,cv2.LINE_AA);cv2.rectangle(o,(1836,800),(1888,868),(48,52,184),-1)
    from PIL import Image,ImageDraw,ImageFont
    z=np.clip(o*(1+noise(W,H,5,77)*.012)[...,None]+th[...,None],0,255).astype(np.uint8);I=Image.fromarray(z[...,::-1]);D=ImageDraw.Draw(I);f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',25,index=2);D.text((1849,803),'奶',font=f,fill=(238,220,190));D.text((1849,833),'蛙',font=f,fill=(238,220,190));I.save('/tmp/km/o4.png')
if __name__=="__main__":sil();shan()
