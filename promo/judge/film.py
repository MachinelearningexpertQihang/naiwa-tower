"""大法官高燃剪辑。python3 film.py p 秒,秒…（看图）| python3 film.py r 起格 止格 出.mp4"""
import sys,os,math,subprocess,functools,cv2,numpy as np;from PIL import Image,ImageDraw,ImageFont
H0=os.path.dirname(os.path.abspath(__file__));exec(open(H0+'/../shenyuan3/collage.py',encoding='utf8').read().split("# (进来")[0])
PA+=[((244,188,34),(38,14,10)),((214,30,38),(255,244,220))]  # 6 黄 7 正红
WORDS='本庭现在开庭被告人站起来说清楚那天晚上你在哪里传证人上一审二审终审退庭肃静证据呢'
W,H=1920,1080;B=.4;FPS=30;J=H0+'/../../judge/';SANS=F+'NotoSansCJK-Black.ttc';QK=FN[3][0]
E=lambda x:0 if x<0 else 1 if x>1 else x*x*(3-2*x);OUT=lambda x,p=3:0 if x<0 else 1-(1-min(1,x))**p
rn=np.random.default_rng(3);NO=[cv2.GaussianBlur(rn.normal(0,1,(H+64,W+64)).astype(np.float32),(0,0),.7)*7 for _ in range(3)]
def pm(im):a=np.asarray(im.convert('RGBA')).astype(np.float32);A=a[...,3:]/255;return np.dstack([a[...,2::-1]*A,a[...,3]]).clip(0,255).astype(np.uint8)
@functools.lru_cache(None)
def lay(v,l):
    p=f'/tmp/jp/h/{v}_{l}.png';p=p if os.path.exists(p) else J+f'art/h/{v}_{l}.webp'
    im=Image.open(p).convert('RGBA').resize((2160,1080),Image.LANCZOS);a=pm(im);b=cv2.copyMakeBorder(a,60,60,60,60,cv2.BORDER_REPLICATE)
    if l=='b':b[...,3]=255
    return b
@functools.lru_cache(None)
def cat(k,m):
    p=f'/tmp/jp/cat/{k}_{m}.png';im=Image.open(p if os.path.exists(p) else f'/tmp/jd/k_{k}_{m}.png').convert('RGBA').resize((1300,1522),Image.LANCZOS)
    a=pm(im)[:1522-117];return cv2.copyMakeBorder(a,4,0,4,4,cv2.BORDER_CONSTANT,value=0)
def over(o,im,M,al=1,li=1,sh=0):
    h,w=im.shape[:2];q=(M@np.float32([[0,0,1],[w,0,1],[0,h,1],[w,h,1]]).T);x0=max(0,int(q[0].min())-2);x1=min(W,int(q[0].max())+3);y0=max(0,int(q[1].min())-2);y1=min(H,int(q[1].max())+3)
    if x1<=x0 or y1<=y0:return
    N=M.copy();N[0,2]-=x0;N[1,2]-=y0;sc=math.hypot(M[0,0],M[1,0]);t=cv2.warpAffine(im,N,(x1-x0,y1-y0),flags=cv2.INTER_AREA if sc<.6 else cv2.INTER_LINEAR).astype(np.float32);A=t[...,3:]/255*al;z=o[y0:y1,x0:x1]
    if sh:N2=N.copy();N2[0,2]+=sh;N2[1,2]+=sh*1.3;s=cv2.GaussianBlur(cv2.warpAffine(im[...,3],N2,(x1-x0,y1-y0)),(0,0),sh).astype(np.float32)/255*.55*al;z=z*(1-s[...,None])
    o[y0:y1,x0:x1]=np.clip(z*(1-A)+t[...,:3]*al*li,0,255).astype(np.uint8)
def mat(im,x,y,sc,ang=0,ax=.5,ay=.5):  # 图的 (ax,ay) 点放到 x,y
    h,w=im.shape[:2];a=math.radians(ang);c,s=math.cos(a)*sc,math.sin(a)*sc;M=np.float32([[c,-s,0],[s,c,0]]);p=M@np.float32([w*ax,h*ay,1]);M[0,2]=x-p[0];M[1,2]=y-p[1];return M
# 一间法庭：px 横移，z 推近，猫站中间那层
def hall(v,k=None,m='n',px=0,z=0,cx=960,cy=1085,cs=.62,li=1,jit=(0,0),f=1,cz=None,pan=None,bl=1.0):
    o=np.zeros((H,W,3),np.uint8);base={'wit':-40,'pro':40,'def':-10,'clk':0,'jud':-60,'ttl':40}.get(v,0) if pan is None else pan
    for l in'bcf':
        if l=='f' and k:
            im=cat(k,m);s=cs*(1+(cz if cz is not None else z*1.25));over(o,im,mat(im,cx+px*1.5+jit[0]*1.4,cy+jit[1]*1.4+z*180,s,0,.5,1),1,li)
        if l=='f' and not f:break
        d={'b':.8,'c':1,'f':1.9}[l];zz=bl*(1+z*{'b':.7,'c':.85,'f':1.6}[l]);im=lay(v,l);over(o,im,mat(im,960+(px+base)*d+jit[0],540+jit[1],zz),1,li*(.62 if l!='f' and k else .8))
    return o
def hblur(o,n):n=int(n);return cv2.blur(o,(n|1,1)) if n>2 else o
def zblur(o,k):
    if k<.004:return o
    a=o.astype(np.float32)
    for i in(1,2,3,4):s=1+k*i;a+=cv2.warpAffine(o,mat(o,960,500,s,0,.5,500/1080),(W,H),borderMode=cv2.BORDER_REPLICATE)
    return (a/5).astype(np.uint8)
@functools.lru_cache(None)
def lines(i,ang=None):  # 放射速度线 / 斜着飞的线
    r=np.random.default_rng(50+i);im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    if ang is None:
        for a in np.sort(r.uniform(0,2*math.pi,110)):q=r.uniform(.60,.95);w=r.uniform(.004,.022);R0=(960+math.cos(a)*1000*q,500+math.sin(a)*640*q);d.polygon([R0,(960+math.cos(a-w)*2200,500+math.sin(a-w)*2200),(960+math.cos(a+w)*2200,500+math.sin(a+w)*2200)],fill=int(r.uniform(150,255)))
    else:
        for _ in range(70):y=r.uniform(-300,H+300);x=r.uniform(-400,W);L=r.uniform(300,1400);h=r.uniform(2,9);s=math.tan(ang);d.polygon([(x,y),(x+L,y+L*s),(x+L,y+L*s+h)],fill=int(r.uniform(60,190)))
    return np.asarray(im).astype(np.float32)[...,None]/255
def add(o,m,col,al):return np.clip(o*(1-m*al)+np.float32(col)*m*al,0,255).astype(np.uint8)
@functools.lru_cache(None)
def slash(t,seed=0):  # 红色斜刀 + 白大字
    r=np.random.default_rng(seed+5);im=Image.new('RGBA',(2500,560),(0,0,0,0));d=ImageDraw.Draw(im)
    def band(y0,y1,c,j):
        up=[(x,y0+r.uniform(-j,j)) for x in range(0,2501,46)];dn=[(x,y1+r.uniform(-j,j)) for x in range(2500,-1,-46)];d.polygon(up+dn,fill=c)
    band(62,500,(246,236,214,255),9);band(84,478,(20,8,10,255),7);band(100,462,(208,20,32,255),7)
    for _ in range(46):x=r.uniform(0,2500);y=r.uniform(110,450);d.line([(x,y),(x+r.uniform(80,420),y)],fill=(236,60,54,255),width=int(r.uniform(1,5)))
    f=ImageFont.truetype(SANS,330,index=2);n=len(t);s=360;x0=1250-(n-1)*s/2
    for i,c in enumerate(t):
        g=Image.new('RGBA',(480,480));q=ImageDraw.Draw(g);q.text((240,232),c,font=f,fill=(255,250,236,255),anchor='mm',stroke_width=16,stroke_fill=(18,6,8,255));g=g.transform((480,480),Image.AFFINE,(1,.16,-38,0,1,0),Image.BICUBIC).rotate((-5,4,-3,5)[i%4],resample=Image.BICUBIC);im.alpha_composite(g,(int(x0+i*s-240),40+(-14,12,-6)[i%3]))
    return pm(im)
@functools.lru_cache(None)
def burst(t,seed=0,col=(255,214,40),sz=230,w=1000,h=560):  # 黄色爆炸框
    r=np.random.default_rng(seed+9);im=Image.new('RGBA',(w+80,h+80));d=ImageDraw.Draw(im);n=17;P=[]
    for i in range(n*2):a=(i+r.uniform(-.25,.25))/(n*2)*2*math.pi;q=r.uniform(.9,1.03) if i%2 else r.uniform(.62,.74);P.append((w/2+40+math.cos(a)*w/2*q,h/2+40+math.sin(a)*h/2*q))
    g=lambda k:[(w/2+40+(x-w/2-40)*k,h/2+40+(y-h/2-40)*k) for x,y in P]
    d.polygon(g(1.0),fill=(24,8,8,255));d.polygon(g(.955),fill=(255,250,235,255));d.polygon(g(.915),fill=col+(255,));f=ImageFont.truetype(SANS,sz,index=2);d.text((w/2+40,h/2+30),t,font=f,fill=(30,10,8,255),anchor='mm');return pm(im)
@functools.lru_cache(None)
def paper(t,sub='',sz=110,w=1100,h=250,seed=1,col=(244,236,216),ink=(30,24,22),red=False):  # 一张撕下来的纸条
    r=np.random.default_rng(seed);im=Image.new('RGBA',(w+60,h+60));d=ImageDraw.Draw(im);P=[]
    for (x0,y0),(x1,y1) in zip([(30,30),(w+30,38),(w+22,h+30),(36,h+22)],[(w+30,38),(w+22,h+30),(36,h+22),(30,30)]):
        n=int(math.hypot(x1-x0,y1-y0)/9);P+=[(x0+(x1-x0)*i/n+r.normal(0,2.6),y0+(y1-y0)*i/n+r.normal(0,2.6)) for i in range(n)]
    d.polygon(P,fill=(255,252,244,255));c=(w/2+30,h/2+30);d.polygon([(c[0]+(x-c[0])*(1-14/w),c[1]+(y-c[1])*(1-14/h)) for x,y in P],fill=col+(255,))
    a=np.asarray(im).astype(np.float32);nz=cv2.GaussianBlur(r.normal(0,1,a.shape[:2]).astype(np.float32),(0,0),14);a[...,:3]*=(1+.05*nz/nz.std()*.6+.02*r.normal(0,1,a.shape[:2]))[...,None];im=Image.fromarray(a.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    f=ImageFont.truetype(SANS,sz,index=2);d.text((c[0],c[1]+(-sz*.26 if sub else -sz*.06)),t,font=f,fill=ink+(255,),anchor='mm')
    if sub:d.text((c[0],c[1]+sz*.66),sub,font=ImageFont.truetype(SANS,int(sz*.36),index=2),fill=(150,40,36,255),anchor='mm')
    return pm(im)
def pop(q,n=.13):return 2.1-1.1*OUT(q/n,3) if q<n else 1+.02*math.sin((q-n)*20)*math.exp(-(q-n)*9)   # 从镜头这边拍下去
# —— 拼贴字：(进, 出, 字, x, y, 大小, 歪, 字体, 纸)
C=[]
def row(b0,db,out,txt,x0,dx,y,s,seed=0,fo=(1,2,3),pa=(0,7,5,2,6),jy=16):
    r=np.random.default_rng(seed+77)
    for i,c in enumerate(txt):C.append((b0*B+i*db*B,out*B,c,x0+i*dx,y+(jy if i%2 else -jy)*r.uniform(.5,1.2),s*r.uniform(.94,1.1),r.uniform(3,8)*(1 if i%2 else -1),fo[(i+seed)%len(fo)],pa[(i*2+seed)%len(pa)]))
C+=[(4*B,8*B,'开',330,430,430,-6,1,7),(5*B,8*B,'庭',1590,450,450,6,2,0)]
row(8,.5,12,'十二个案子',480,240,905,215,0);row(12,.5,16,'没有一个简单的',300,220,905,196,2)
row(20,1,24,'他在说谎',0,0,0,0)
C=C[:-4];C+=[(20*B,24*B,'他',250,250,280,-6,1,0),(21*B,24*B,'在',500,330,240,5,2,2),(22*B,24*B,'说',300,690,330,-4,3,7),(23*B,24*B,'谎',640,770,370,7,1,6)]
C+=[(40*B,44*B,'戳',400,835,400,-7,1,6),(41*B,44*B,'穿',960,865,400,4,2,2),(42*B,44*B,'他',1520,830,430,7,1,7)]
row(44.5,.5,52,'当面对质',600,240,940,205,1);row(52.5,.5,58,'自己去查',330,225,175,205,3)
row(58.5,.5,70,'判几年',190,205,930,190,4);row(60.5,.5,70,'你敲',1420,225,930,215,1,pa=(7,6))
E1=71*B;C+=[(E1+i*.035,99,c,275+i*274,(735,772,728,766,732,770)[i],s,a,f_,p) for i,(c,s,a,f_,p) in enumerate((('哈',285,-6,1,0),('基',262,5,2,2),('米',290,-4,3,7),('大',300,6,1,6),('法',268,-5,2,5),('官',300,5,1,7)))]
TAG='这个案子你来判';C+=[(73.5*B+i*.09,99,c,560+i*133+(70 if i>3 else 0),985+(5 if i%2 else -5),104,(3 if i%2 else -4),(1,2)[i%2],(0,2,5,0,7,7,7)[i]) for i,c in enumerate(TAG)]
CUES=sorted({(round(c[0],3),c[5]) for c in C})
def letters(o,t):
    for i,(a,b,c,x,y,s,an,fo,p) in enumerate(C):
        if not(a-.001<=t<b):continue
        q=t-a;k=pop(q);j=1.5*math.sin(t*9+i*2);big=1+min(.05,q*.012);stick(o,scrap(c,int(s),fo,p,i),x+j*.4+(960-x)*0,y,an+j*.25+(1-OUT(q/.13))*14,k*big,OUT(q/.05,1),lift=max(0,1-q/.13)*.8,light=1.35 if q<.05 else 1.03)
S1=[('wit','ba','a'),('pro','he','a'),('clk','pang','x'),('def','duan','a'),('wit','su','x'),('pro','xiong','a'),('def','guo9','a'),('wit','shu','x')]
HIT=[(28,'慢着','lu','a','pro'),(30,'啊？','ba','x','wit'),(32,'不对吧','fang','a','def'),(34,'哗！',None,None,None),(36,'站不住','lu','a','def'),(38,'胡说！','pang','a','wit')]
QUICK=[('ba','x','wit'),('su','x','clk'),('shu','x','wit'),('bo','x','pro'),('duan','x','def'),('ba','a','wit'),('kang','x','clk'),('he','x','wit')]
SC=[('street','路灯','坏了三年'),('mahjong','麻将馆','账本少一页'),('ward','病房','床号对不上'),('garage','车库','刹车是好的'),('bank','银行','卡不是他的'),('archive','档案室','这页被人撕过')]
HITS=[58,59,60,61,62,62.5,63,63.5,64,64.25,64.5,64.75,65,65.25,65.5,65.75]+[66+i*.25 for i in range(8)]+[68,68.5,69,69.5]
YR=[1,3,3,5,7,10,12,15,20,25,30,40,50,80,99,180,365,500,999,2000,5000,9999,20000,50000,99999,99999,99999,99999]
@functools.lru_cache(None)
def num(n):
    im=Image.new('RGBA',(1500,560));d=ImageDraw.Draw(im);f=ImageFont.truetype(SANS,380 if n<1e4 else 330,index=2);g=ImageFont.truetype(SANS,150,index=2);w=d.textlength(str(n),font=f);x=750-(w+170)/2;d.text((x,280),str(n),font=f,fill=(255,216,44,255),anchor='lm',stroke_width=20,stroke_fill=(26,8,10,255));d.text((x+w+30,345),'年',font=g,fill=(255,248,232,255),anchor='lm',stroke_width=14,stroke_fill=(26,8,10,255));return pm(im)
GAV=pm(Image.open(J+'art/gavel.webp').convert('RGBA').resize((1092,813),Image.LANCZOS))
def shot(p):return cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_CUBIC)
def near(d,i):
    while i>0 and not os.path.exists(f'/tmp/jp/{d}/{i:03d}.jpg'):i-=1
    return f'/tmp/jp/{d}/{i:03d}.jpg'
def sh(q,a,s=1):e=a*math.exp(-q*9);return (e*math.sin(q*95*s),e*math.cos(q*83*s+1))
def frame(n):
    t=n/FPS;b=t/B+1e-6;fl=0
    if b<8:
        o=shot(near('fly',n));q=t
        if n<3:o=(o*(0,.05,.5)[n]).astype(np.uint8)
        fl=.5*math.exp(-(n-3)/3) if n>=3 else 0
        for a in(4,5):
            if b>=a:q=(b-a)*B;dx=sh(q,14);o=cv2.warpAffine(o,mat(o,960+dx[0],540+dx[1],1.02),(W,H))
    elif b<16:
        i=int(b-8);q=(b-8-i)*B;v,k,m=S1[i];d=1 if i%2 else -1;s=1-OUT(q/.17,3);z=.05+.03*q/B+.10*math.exp(-q*12)
        o=hall(v,k,m,px=d*s*700,z=z,cx=960,cs=.60,bl=1.02,li=1.1);o=hblur(o,s*260);fl=.22*math.exp(-q*22)
    elif b<20:
        q=(b-16)*B;z=.02+.05*q/1.6;o=hall('wit','ba','n',px=-20+14*q,z=z,cx=960,cs=.62,li=.62)
        im=paper('我们就是去喝茶。','证人 · 疤脸',120,1180,290,4);k=q-.35
        if k>0:over(o,im,mat(im,960,905,pop(k)*1.0,-2.5),OUT(k/.06,1),1,14)
        fl=.0
    elif b<24:
        q=(b-20)*B;o=hall('pro','lu','n',px=30-22*q,z=.16+.05*q,cx=1330,cs=.70,li=.66);ph=(b%1)*B;o=zblur(o,.012*math.exp(-ph*10))
    elif b<28:
        q=(b-24)*B;c=(b-26)*B;hit=c>0;o=hall('wit','ba','x' if hit else 'n',z=.10+.10*q+(.16*math.exp(-c*7) if hit else 0),cx=960,cs=.66,li=.6 if not hit else .9,jit=sh(c,40) if hit else (0,0))
        im=paper('脖子上五个指印','证 据',118,1120,330,9,(250,214,70),(40,12,10))
        if not hit:u=max(0,(q-.12)/.68);e=u**2.4;over(o,im,mat(im,2300+(960-2300)*e,-200+(770+200)*e,2.6-1.55*e,-34+(720+31)*0+31*e+(1-e)*-300),1,1.1,22) if u>0 else 0
        else:over(o,im,mat(im,960,770,1.05+.12*math.exp(-c*14),-3),1,1.1,14);o=add(o,lines(n//2%4),(255,255,255),.75*math.exp(-c*3));o=zblur(o,.03*math.exp(-c*9));fl=.7*math.exp(-c*14)
        if b>27:u=(b-27);o=(o*(1-.75*u*u)).astype(np.uint8)
    elif b<40:
        i=int((b-28)//2);a,tx,k,m,v=HIT[i];q=(b-a)*B
        if k is None:
            o=shot(near('rush',min(29,int(q*FPS*.95))));j=sh(q,26);o=cv2.warpAffine(o,mat(o,960+j[0],540+j[1],1.05),(W,H))
        else:
            sl=i%2==0;o=hall(v,k,m,px=(1-OUT(q/.13))*(500 if i%4==0 else -500),z=.20+.16*math.exp(-q*8)+.04*q,cx=960,cy=1120,cs=.72,li=1.05,jit=sh(q,34));o=zblur(o,.05*math.exp(-q*8))
        o=add(o,lines(n//2%4),(255,255,255) if i%2 else (255,240,210),.55*math.exp(-q*1.2))
        if i%2==0:im=slash(tx,i);e=OUT(q/.10,3);an=-9 if i%4==0 else 8;dr=(q*60)*(1 if i%4==0 else -1);over(o,im,mat(im,960+(1-e)*(-2600 if i%4==0 else 2600)+dr,800,1.0+.25*math.exp(-q*16),an))
        else:im=burst(tx,i,sz=300 if len(tx)<3 else 210);over(o,im,mat(im,(1590,960,400)[i//2],(250,800,270)[i//2],pop(q,.1)*(.82+.03*math.sin(t*50)),(7,-4,-8)[i//2]+1.5*math.sin(t*44)))
        fl=.75*math.exp(-q*20)
    elif b<44:
        if b<43:i=int((b-40)*2)%8;q=((b-40)*2%1)*B/2
        else:i=6+int((b-43)*4)%4%2;q=((b-43)*4%1)*B/4
        k,m,v=QUICK[i];o=hall(v,k,m,z=.22+.10*math.exp(-q*12),cx=960,cy=1060,cs=.76,li=1.0);w=(b-40)*B;ph=(b%1)*B;j=sh(ph,30);o=cv2.warpAffine(o,mat(o,960+j[0],540+j[1],1.05,(1.5 if i%2 else -1.5)),(W,H));o=add(o,lines(n//2%4),(30,60,255),.5);fl=.5*math.exp(-ph*20) if b<43 else 0
    elif b<52:
        q=(b-44)*B;s=int(b-44)%2;ph=(b%1)*B;L=hall('def','yan','a' if s==0 else 'e',px=-20+8*q,z=.14+(.07*math.exp(-ph*9) if s==0 else 0),cx=610,cy=1150,cs=.66,li=1.08 if s==0 else .42);R_=hall('pro','he','a' if s==1 else 'n',px=20-8*q,z=.14+(.07*math.exp(-ph*9) if s==1 else 0),cx=1310,cy=1150,cs=.66,li=1.08 if s==1 else .42)
        c=960+(90 if s==0 else -90)*OUT(ph/.12);e=OUT(q/.16);dy=(1-e)*1200;m=np.zeros((H,W),np.uint8);sl=170;cv2.fillPoly(m,[np.int32([[0,0],[c+sl,0],[c-sl,H],[0,H]])],255);L=np.roll(L,0,0);o=np.where(m[...,None]>0,L,R_)
        if q<.2:o=np.where(np.arange(H)[:,None,None]<H*e,o,(o*.0).astype(np.uint8))
        cv2.fillPoly(o,[np.int32([[c+sl-15,0],[c+sl+15,0],[c-sl+15,H],[c-sl-15,H]])],(236,250,255),cv2.LINE_AA);cv2.fillPoly(o,[np.int32([[c+sl-6,0],[c+sl+6,0],[c-sl+6,H],[c-sl-6,H]])],(32,20,210),cv2.LINE_AA)
        i=int(b-44)
        if i<8:tx=('是你','是他','你撒谎','你心虚','你看见了','我没看见','说！','我说……')[i];im=burst(tx,20+i,(255,214,40) if s==0 else (250,244,230),{2:205,3:160,4:122,5:112}[min(5,len(tx))],780,430);over(o,im,mat(im,290 if s==0 else 1625,190,.82*pop(ph,.09),-7 if s==0 else 6))
        fl=.5*math.exp(-q*16)
    elif b<58:
        i=int(b-52);q=(b-52-i)*B;v,nm,cl=SC[i];g=cv2.imread('/tmp/jp/s/'+v+'.png');k=1.0+.05*q+.12*math.exp(-q*13);d=(1,-1)[i%2]*(1-OUT(q/.12))*500;o=cv2.warpAffine(g,mat(g,960+d,560,1080/640*1.0*k,(1.2,-1.2)[i%2]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);o=hblur(o,abs(d)*.5)
        # 卷宗在右下，线索一张张进去
        im=paper('卷 宗','',120,640,460,30,(196,150,84),(60,26,12));over(o,im,mat(im,1560,935,1+.06*math.exp(-q*14),-6),1,1,20)
        for j in range(i+1):
            c=paper(SC[j][2],SC[j][1],128,1000,330,40+j,((244,236,216),(250,214,70))[j%2]);u=(b-52-j)*B;s_=pop(u);e=OUT((u-.24)/.16,2) if u>.24 else 0;over(o,c,mat(c,860+(1500+j*24-860)*e,600+(800-j*17-600)*e,s_*(1-.55*e),(-5,6)[j%2]*(1-e)+(j*7-18)*e),1,1,16)
        fl=.35*math.exp(-q*22)
    elif b<70:
        i=max(j for j,x in enumerate(HITS) if x<=b+1e-6);q=(b-HITS[i])*B;nx=(HITS[i+1]-HITS[i])*B if i+1<len(HITS) else .2;y=YR[i];hot=min(1,i/22);jt=sh(q,10+34*hot)
        fc=('n','n','e','a')[0 if i<4 else 2 if i<10 else 3];v='jud'
        o=hall('ttl','lu',fc,z=.03+.12*hot+.05*math.exp(-q*12),cx=960,cy=985,cs=.52,li=.70+.3*math.exp(-q*10),jit=jt,pan=-250);
        # 两边一格格换旁听的脸
        FA=['fang','ba','he','su','wuye','kang','pang','shu'];km='n' if i<6 else 'e' if i<13 else 'x'
        for s in(0,1):k=FA[(i//2*2+s)%8] if i<16 else FA[(i*2+s)%8];im=cat(k,km);e=1+.10*math.exp(-q*12)+.12*hot;over(o,im,mat(im,(250,1670)[s]+jt[0]*2,(1210,1210)[s]+60*hot,.60*e,0,.5,1),1,.95)
        if hot>.4:o=add(o,lines(n//2%4),(255,255,255),.6*(hot-.4))
        o=add(o,np.ones((1,1,1),np.float32),(20,0,150),.20*hot)
        im=num(y);over(o,im,mat(im,960+jt[0]*2.2,205+jt[1],(.78+.34*hot)*(1+.28*math.exp(-q*16)),1.6*math.sin(i*2.4)*(1+hot)))
        # 槌：抬起来 → 砸下去
        up=1-OUT(q/.05,1) if q<.05 else OUT((q-.05)/max(.04,nx-.09),2)*min(1,nx/.3+.25);im=GAV;over(o,im,mat(im,1190,985,.56,6-30*up,.93,.93),1,1.05,10)
        fl=(.16+.12*hot)*math.exp(-q*34)
    else:
        q=t-E1;p='/tmp/jp/end.jpg';o=shot(p if os.path.exists(p) else near('fly',95));k=1.0+.012*(t-28)
        if q<0:o=cv2.warpAffine(o,mat(o,960,540,k),(W,H));o=(o*.42).astype(np.uint8)
        else:j=sh(q,30);o=cv2.warpAffine(o,mat(o,960+j[0],540+j[1]-40*OUT(q/.4),k+.05+.06*math.exp(-q*6)),(W,H));o=zblur(o,.04*math.exp(-q*8));g=np.linspace(0,1,H,dtype=np.float32)[:,None,None];o=(o*(1-.45*np.clip((g-.5)*2.4,0,1))).astype(np.uint8);fl=.85*math.exp(-q*9)
    # 统一调一层：暗角、颗粒、闪白
    o=o.astype(np.float32);o*=VG;o=o+NO[n%3][n*7%60:n*7%60+H,n*13%60:n*13%60+W,None]
    if fl>.02:o=o*(1-fl)+255*fl*np.float32([.86,.95,1])
    o=np.clip(o,0,255).astype(np.uint8).copy();letters(o,t)
    if t>31.0:o=(o*max(0,1-(t-31.0)/.35)).astype(np.uint8)
    return o
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);VG=(1.04-.42*np.clip(((xx/W-.5)**2*1.5+(yy/H-.5)**2*1.7)*1.5,0,1)**1.2)[...,None]
if __name__=='__main__':
    if sys.argv[1]=='p':
        L=[float(x) for x in sys.argv[2].split(',')];T=[]
        for x in L:g=frame(round(x*FPS));cv2.imwrite(f'/tmp/jp/p_{x}.jpg',g);T.append(cv2.resize(g,(640,360),interpolation=cv2.INTER_AREA))
        while len(T)%3:T.append(T[0]*0)
        cv2.imwrite('/tmp/jp/sheet.jpg',np.vstack([np.hstack(T[i:i+3]) for i in range(0,len(T),3)]),[1,90])
    else:
        a,z,f=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];tmp=f.replace('.mp4','_t.mp4');P=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-crf','21','-maxrate','18M','-bufsize','30M','-preset','fast','-threads','1','-pix_fmt','yuv420p','-g','30',tmp],stdin=subprocess.PIPE)
        for n in range(a,z):P.stdin.write(frame(n).tobytes());n%60==0 and print(n,flush=True)
        P.stdin.close();P.wait()==0 and os.rename(tmp,f);print('好',f)
