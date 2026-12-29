"""文字拼贴：每个字一张撕下来的旧纸片，跟着鼓点拍上去。CUES 也给 sfx.py 用（纸声）"""
import cv2,numpy as np,math;from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/opentype/noto/';FN=[('/home/claude/naiwa-tower/well/tools/f/MaShanZheng-Regular.ttf',0,1.02),(F+'NotoSerifCJK-Black.ttc',2,.86),(F+'NotoSansCJK-Black.ttc',2,.86),('/tmp/fnt/ZCOOLQingKeHuangYou-Regular.ttf',0,1.0),('/tmp/fnt/ZhiMangXing-Regular.ttf',0,1.05)]
# 纸色, 墨色：旧羊皮、牛皮纸、黑纸白字、褪色蓝、围巾红、白报纸
PA=[((226,210,172),(34,26,20)),((178,138,92),(30,20,12)),((34,33,36),(232,222,196)),((92,116,128),(18,24,30)),((158,40,34),(244,228,196)),((236,230,214),(28,26,26))]
WORDS='别往下看别出声它听得见灯灭了就别回头坑底有只眼睛它在找什么谁先抢了它的东西越往下越像从前'
_c={}
def scrap(ch,size,font,pal,seed):
    k=(ch,size,font,pal,seed)
    if k in _c:return _c[k]
    r=np.random.default_rng(seed*7+ord(ch));fp,ix,fs=FN[font];(pr,pg,pb),ink=PA[pal];M=int(size*.42);w=int(size*r.uniform(1.10,1.28));h=int(size*r.uniform(1.14,1.32));W,H=w+2*M,h+2*M
    def poly(g,rough):
        P=[];c=[(M+g*r.uniform(-1,1),M+g*r.uniform(-1,1)),(M+w+g*r.uniform(-1,1),M+g*r.uniform(-1,1)),(M+w+g*r.uniform(-1,1),M+h+g*r.uniform(-1,1)),(M+g*r.uniform(-1,1),M+h+g*r.uniform(-1,1))]
        for a in range(4):
            (x0,y0),(x1,y1)=c[a],c[(a+1)%4];n=max(8,int(math.hypot(x1-x0,y1-y0)/(size*.028)));q=np.cumsum(r.normal(0,1,n+1));q-=np.linspace(q[0],q[-1],n+1);q=q/(np.abs(q).max()+1e-6)*size*.035+r.normal(0,rough,n+1);nx,ny=(y1-y0),-(x1-x0);L=math.hypot(nx,ny)
            for i in range(n):P.append((x0+(x1-x0)*i/n+nx/L*q[i],y0+(y1-y0)*i/n+ny/L*q[i]))
        return P
    P=poly(size*.07,size*.006);im=Image.new('L',(W*2,H*2),0);ImageDraw.Draw(im).polygon([(x*2,y*2) for x,y in P],fill=255);outer=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    e=max(2,int(size*.022));inn=cv2.erode(outer,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)));sh_=cv2.warpAffine(inn,np.float32([[1,0,r.uniform(-e,e)],[0,1,r.uniform(-e,e)*.8]]),(W,H));inn=np.minimum(sh_,outer);nz=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),size*.012+.6);nz/=nz.std();inn=np.clip(inn+nz*.0,0,1)
    fine=r.normal(0,1,(H,W)).astype(np.float32);fib=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=max(1,size*.03),sigmaY=.7);fib/=fib.std();big=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),size*.16);big/=big.std()
    tx=1+.030*fine+.035*fib+.055*big
    col=np.zeros((H,W,3),np.float32)+np.array([pr,pg,pb],np.float32);col*=tx[...,None]
    # 纸上原来就印着小字
    if size>70 and pal in(0,5,1):
        t=Image.new('L',(W,H),0);d=ImageDraw.Draw(t);q=max(9,int(size*.062));f=ImageFont.truetype(FN[1][0],q,index=2);j=int(r.integers(40))
        for x in range(M,M+w,int(q*1.7)):
            for y in range(M,M+h,int(q*1.12)):d.text((x,y),WORDS[j%len(WORDS)],font=f,fill=255);j+=1
        t=np.asarray(t.rotate(r.uniform(-6,6))).astype(np.float32)/255;col=col*(1-t[...,None]*.20)
    # 折痕
    for _ in range(2):
        a=r.uniform(0,math.pi);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);dd=(xx-W*r.uniform(.35,.65))*math.sin(a)-(yy-H*r.uniform(.35,.65))*math.cos(a);col*=(1+.07*np.tanh(dd/(size*.02))*np.exp(-np.abs(dd)/(size*.30))+.10*np.exp(-(dd/(size*.008+.6))**2))[...,None]
    # 字：油墨印得不匀
    t=Image.new('L',(W,H),0);f=ImageFont.truetype(fp,int(size*fs),index=ix);d=ImageDraw.Draw(t);b=d.textbbox((0,0),ch,font=f);d.text((W/2-(b[0]+b[2])/2,H/2-(b[1]+b[3])/2),ch,font=f,fill=255);t=np.asarray(t.rotate(r.uniform(-5,5),resample=Image.BICUBIC)).astype(np.float32)/255;t*=np.clip(1.02-.16*np.maximum(0,big)-.25*(fine>2.1)-.10*np.maximum(0,fib-1),.4,1);col=col*(1-t[...,None])+np.array(ink,np.float32)*t[...,None]
    rim=np.array([240,234,220],np.float32)*(1+.05*fine)[...,None]*(.86 if pal==2 else .96);col=col*inn[...,None]+rim*(1-inn[...,None])
    ed=cv2.GaussianBlur(outer,(0,0),size*.05);col*=(.72+.28*np.clip((ed-.5)*2,0,1))[...,None];col*=.90
    s=np.clip(col,0,255)[...,::-1];_c[k]=(s*outer[...,None],outer);return _c[k]
def rot(im,a,W,H,ang,sc,x,y):M=cv2.getRotationMatrix2D((im.shape[1]/2,im.shape[0]/2),ang,sc);M[0,2]+=x-im.shape[1]/2;M[1,2]+=y-im.shape[0]/2;return M
def stick(o,k,x,y,ang,sc,al=1,lift=0,light=1):
    im,a=k;h,w=a.shape;R=int(math.hypot(w,h)*sc/2)+40;x0,y0,x1,y1=max(0,int(x)-R),max(0,int(y)-R),min(1920,int(x)+R),min(1080,int(y)+R)
    if x1<=x0 or y1<=y0 or al<=0:return
    M=rot(im,a,w,h,ang,sc,x-x0,y-y0);S=(x1-x0,y1-y0);A=cv2.warpAffine(a,M,S,flags=cv2.INTER_AREA if sc<.7 else cv2.INTER_LINEAR)*al;I=cv2.warpAffine(im,M,S,flags=cv2.INTER_LINEAR)*al*light
    g=8+lift*50;M2=M.copy();M2[0,2]+=6+lift*30;M2[1,2]+=12+lift*60;sh=cv2.GaussianBlur(cv2.warpAffine(a,M2,S),(0,0),g)*al*(.72-.3*lift);z=o[y0:y1,x0:x1].astype(np.float32);z*=(1-sh)[...,None];z=z*(1-A[...,None])+I;o[y0:y1,x0:x1]=np.clip(z,0,255).astype(np.uint8)
# (进来, 走, 字, x, y, 大小, 歪几度, 字体, 纸, 怎么走)
C=[]
def g(t0,dt,out,L,ex):
    for i,(c,*a) in enumerate(L):C.append((t0+i*dt,out,c,*a,ex))
g(1.45,.30,4.42,[('你',1130,250,150,-7,1,0),('敢',1285,315,165,5,2,2),('往',1425,475,160,-4,0,5),('下',1625,655,265,6,0,4),('看',1555,915,165,-6,1,1),('吗',1745,930,135,7,2,0)],'cut')
for t,c,x,y,s,a,f,p in((6.0,'一',360,215,210,-6,0,0),(7.75,'跃',500,430,250,7,1,2),(9.25,'而',345,640,190,-5,2,1),(10.5,'下',490,865,290,5,0,4)):C.append((t,11.98,c,x,y,s,a,f,p,'cut'))
g(12.35,.17,15.05,[('探',215,250,150,-6,2,5),('索',375,290,140,5,1,1),('无',535,240,135,-3,0,2),('尽',705,290,145,7,1,0),('的',860,255,100,-8,1,3)],'fall');g(13.5,.75,15.05,[('深',360,520,260,-5,0,2),('渊',665,545,280,6,1,4)],'fall')
g(21.75,.22,25.0,[('潜',250,330,205,-8,1,3),('入',470,400,165,6,0,5),('深',300,635,225,5,2,2),('海',545,690,240,-6,0,3)],'float')
g(33.9,.24,36.35,[('它',235,330,270,-7,1,2),('是',330,650,185,8,2,0),('谁',1660,400,330,6,0,4),('？',1700,760,240,-9,1,5)],'blow')
Q=[('它',1450,470,430,-7,1,0),('在',470,440,400,6,2,2),('找',1450,500,460,-5,0,4),('什',930,400,400,8,1,5),('么',1450,450,400,-8,2,1),('？',1450,470,470,9,0,2)]
for i,q in enumerate(Q):C.append((39+i*.375,39+(i+1)*.375,*q,'cut'))
for i,(c,x,y,s,a,f,p) in enumerate((('它',385,520,215,-6,1,0),('在',610,570,190,5,2,2),('找',850,505,260,-5,0,4),('什',1110,565,205,7,1,5),('么',1330,520,190,-6,2,1),('？',1550,560,235,8,0,2))):C.append((41.25+i*.02,41.98,c,x,y,s,a,f,p,'cut'))
g(42.4,.0,99,[('深',430,535,330,-5,0,0),('渊',785,560,310,4,1,2),('之',1105,530,225,-7,0,1),('下',1455,555,350,5,0,4)],'cut')
CUES=sorted({(round(c[0],3),c[5]) for c in C})
rg=np.random.default_rng(8);RING=[]
for i in range(210):
    a=rg.uniform(0,2*math.pi);q=rg.uniform(1.0,1.62);RING.append((960+math.cos(a)*790*q,545+math.sin(a)*300*q,int(rg.integers(34,74)),-math.degrees(math.atan2(math.sin(a)*300,math.cos(a)*790))+90*(math.sin(a)<0)-90*(math.sin(a)>=0)+rg.uniform(-14,14),int(rg.integers(0,5)),int(rg.choice([0,1,1,2,4,5,3])),WORDS[i%len(WORDS)],43.05+(q-1)*1.2+rg.uniform(0,.35)))
RING.sort(key=lambda r:-math.hypot((r[0]-960)/790,(r[1]-545)/300))
def paint(o,t):
    J=int(t*8)
    if t>=43:
        for i,(x,y,s,a,f,p,c,t0) in enumerate(RING):
            u=(t-t0)/.16
            if u<=0:continue
            z=1+.7*max(0,1-u)**2;b=np.random.default_rng(i*31+J);stick(o,scrap(c,s,f,p,i),x+b.normal(0,.6),y+b.normal(0,.6),a+b.normal(0,.5),z,min(1,u*2),0,.60)
    for n,(t0,t1,c,x,y,s,a,f,p,ex) in enumerate(C):
        if t<t0-1e-4:continue
        d=t-t0;u=d/.13;z=1+(.75 if t0!=42.4 else 1.6)*max(0,1-u)**2-.05*math.exp(-((d-.17)/.05)**2);r=np.random.default_rng(n*17+J);dx,dy,da=r.normal(0,1.3),r.normal(0,1.3),r.normal(0,.55);al=min(1,.35+u);li=max(0,1-u);x_,y_=x,y
        if ex=='float':dx+=14*math.sin(t*1.5+n*1.7);dy+=18*math.sin(t*1.1+n*2.3)-d*9;da+=4*math.sin(t*1.2+n)
        e=t-t1
        if e>=0:
            if ex=='cut':continue
            if ex=='fall':e-=n%7*.035;e=max(0,e);dy+=2600*e*e;dx+=(n%3-1)*180*e;da+=(n%2*2-1)*150*e
            if ex=='float':dy-=520*e*e+60*e;da+=40*e*(n%2*2-1);al*=max(0,1-e/.8)
            if ex=='blow':k=e*e*3800;q=math.hypot(x-960,y-540);dx+=(x-960)/q*k;dy+=(y-540)/q*k;da+=(n%2*2-1)*260*e;z*=1+e*1.4
            if e>1.2:continue
        stick(o,scrap(c,s,f,p,n),x_+dx,y_+dy,a+da+(1-min(1,u))*(n%2*2-1)*16,z,al,li)
