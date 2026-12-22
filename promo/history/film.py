import cv2,numpy as np,json,subprocess,sys,math
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920;T=json.load(open('v58.json'));END=T[-1][1]+1.3;FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';FS='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
rd=lambda p:cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_AREA);L=json.load(open('list.json'));Y={(c,y):rd(f'y/{c}_{y}.jpg') for c,_,y,_,_ in L};home=rd('s/home.jpg');TT=[rd(f's/t{i}.jpg') for i in range(3)]
cl=lambda x,a=0,b=1:max(a,min(b,x));eo=lambda x:1-(1-cl(x))**3;eb=lambda x:1+2.70158*(cl(x)-1)**3+1.70158*(cl(x)-1)**2
CW,CH=846,1504;CX,CY=W//2,60+CH//2
mask=Image.new('L',(CW,CH),0);ImageDraw.Draw(mask).rounded_rectangle((0,0,CW-1,CH-1),46,fill=255);MK=np.array(mask)
def bgof(im):
    s=cv2.resize(im,(54,96),interpolation=cv2.INTER_AREA);s=cv2.GaussianBlur(s,(0,0),7);return cv2.convertScaleAbs(cv2.resize(s,(W,H),interpolation=cv2.INTER_CUBIC),alpha=.42)
BGc={}
def bg(im):
    k=id(im)
    if k not in BGc:BGc[k]=bgof(im)
    return BGc[k]
def warp(f,im,cx,cy,s,mk=None,fx=None,fy=None,rot=0,al=1):
    h,w=im.shape[:2];fx=w/2 if fx is None else fx;fy=h/2 if fy is None else fy;M=cv2.getRotationMatrix2D((fx,fy),rot,s);M[0,2]+=cx-fx;M[1,2]+=cy-fy;o=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR)
    a=cv2.warpAffine(mk if mk is not None else np.full((h,w),255,np.uint8),M,(W,H))
    if al<1:a=cv2.convertScaleAbs(a,alpha=al)
    a3=cv2.merge([a,a,a]);cv2.add(cv2.multiply(f,cv2.bitwise_not(a3),scale=1/255),cv2.multiply(o,a3,scale=1/255),f)
CC={}
def card(im,z=1,fx=.5,fy=.5):
    s=CW/W;k=(id(im),round(z,4),round(fx,3),round(fy,3))
    if z==1:
        if k not in CC:CC[k]=cv2.resize(im,(CW,CH),interpolation=cv2.INTER_AREA)
        return CC[k]
    cw,ch=W/z,H/z;x=cl(fx*W-cw/2,0,W-cw);y=cl(fy*H-ch/2,0,H-ch);return cv2.warpAffine(im,np.float32([[z*s,0,-x*z*s],[0,z*s,-y*z*s]]),(CW,CH),flags=cv2.INTER_AREA)
def text(t,sz,fill,st=0,sc=(20,12,12),font=FB,pad=30):
    f=ImageFont.truetype(font,sz,index=2 if 'Sans' in font else 2);b=f.getbbox(t,stroke_width=st);im=Image.new('RGBA',(b[2]-b[0]+pad*2,b[3]-b[1]+pad*2),(0,0,0,0));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,font=f,fill=fill,stroke_width=st,stroke_fill=sc);a=np.array(im);return a[...,2::-1].copy(),a[...,3].copy()
# 字幕：一句拆成几小段，跟着读的时间走
SUB=[["你是不是经常刷到","这种视频"],["假如你在884年去大唐","能活几天？"],["我一口气把94个年份","全部做完了"],["秦汉 三国 唐宋 元明清","从开国一直看到亡国"],["日本 法国 德国","美国 奥斯曼 印度"],["点一下地图","就知道那年那地方","老百姓过得怎么样"],["想看的话 直接打开游戏","B站搜 奶蛙游戏厅"]]
S=[]
for (a,b),q in zip(T,SUB):
    n=[len(x.replace(' ',''))+1.2 for x in q];x=a
    for t,k in zip(q,n):d=(b-a)*k/sum(n);S.append((x,x+d,text(t,min(92,int(1000/max(7,len(t.replace(' ',''))+t.count(' ')*.4))),(255,255,255) if len(S)%2==0 else (255,222,70),12)));x+=d
st1=text('人间地狱',230,(214,30,30),14,(255,240,220),FS);CN=[l for l in L if l[0]=='cn' and l[2]<1950]
ER=[('秦汉',[-260,-221,-207,-200,-119,-3,22,57,109,194]),('三国两晋',[208,281,311,494,549]),('隋唐',[609,618,630,742,756,819,884,947]),('宋',[993,1082,1120,1127,1141,1232,1275]),('元明清',[1307,1351,1421,1556,1588,1641,1644,1650,1760,1862,1878,1900])];FL=[(e,y) for e,ys in ER for y in ys];ET={e:text(e,210,(255,255,255),16,(120,20,16),FS) for e,_ in ER}
CO=[('jp',1923,'日本'),('fr',1793,'法国'),('de',1631,'德国'),('us',1863,'美国'),('tr',1453,'奥斯曼'),('in',1857,'印度')];CT={c:text(n,210,(255,255,255),16,(120,20,16),FS) for c,_,n in CO}
grid=np.zeros((H,W,3),np.uint8);AL=[Y[(l[0],l[2])] for l in L];rng=np.random.RandomState(4);od=rng.permutation(94);cells=[]
for i in range(100):cells.append(cv2.resize(AL[od[i]] if i<94 else home,(104,186),interpolation=cv2.INTER_AREA))
i44=int(np.where(od==[k for k,l in enumerate(L) if l[0]=='cn' and l[2]==884][0])[0][0]);cells[44],cells[i44]=cells[i44],cells[44]
NUM={n:text(str(n),520,(255,222,70),26,(60,14,10)) for n in range(0,95)};NL=text('个年份',150,(255,255,255),16,(60,14,10));q0=text('B站 搜',84,(255,255,255),0);q1=text('奶蛙游戏厅',104,(40,26,20),0);nm=text('奶蛙讲历史',150,(255,255,255),14,(120,20,16),FS)
SFX=[]
def frame(t):
    i=max(k for k in range(7) if t>=T[k][0]-.1 or k==0);a,b=T[i];u=t-a+.1;D=(T[i+1][0] if i<6 else END)-a
    if i==0:
        V=[Y[('cn',756)],Y[('jp',1467)],Y[('fr',1348)],Y[('cn',1644)]];p=sum(eo((u-x)/.32) for x in(.6,1.2,1.8));n=int(p);f=bg(V[min(3,round(p))]).copy()
        for k in(n,n+1):
            if k<4:warp(f,card(V[k]),CX,CY+(k-p)*(CH+40),1,MK)
        if p-n>.05:f=cv2.blur(f,(1,int(1+60*(p-n)*(1-(p-n))*4)))
    elif i==1:
        im=Y[('cn',884)];z=1+.55*eo((u-.15)/.5)-.12*eo((u-1.9)/.5)+.02*u;fy=.10+.22*eo((u-1.6)/.6);f=bg(im).copy();warp(f,card(im,z,.52,fy),CX+(1-eo(u/.3))*W,CY,1,MK)
        if u>2.35:k=eo((u-2.35)/.14);sh=int(16*max(0,1-(u-2.5)/.25)) if u>2.5 else 0;warp(f,st1[0],CX+rng.randint(-sh,sh+1),940+rng.randint(-sh,sh+1),3-2*k,st1[1],rot=9,al=k)
    elif i==2:
        f=np.zeros((H,W,3),np.uint8);f[:]=(22,14,16);k=eo(u/1.0);s=8.2*(1/8.2)**k;c0=(4*108+54,4*192+96)
        fx,fy=c0[0]+(W/2-c0[0])*k,c0[1]+(H/2-c0[1])*k;g=np.zeros((H,W,3),np.uint8);g[:]=(22,14,16)
        for j,c in enumerate(cells):
            r=math.hypot(j%10-4,(j//10-4))*.05
            if j==44 or u>.1+r:g[(j//10)*192+3:(j//10)*192+189,(j%10)*108+2:(j%10)*108+106]=c
        f=cv2.warpAffine(g,np.float32([[s,0,W/2-fx*s],[0,s,H/2-fy*s]]),(W,H),flags=cv2.INTER_LINEAR,borderValue=(22,14,16))
        if u>.8:n=int(94*eo((u-.8)/1.3));f=cv2.convertScaleAbs(f,alpha=1-.45*cl((u-.8)/.3));warp(f,NUM[n][0],CX,760,1+.12*max(0,1-abs(u-2.1)/.12),NUM[n][1]);warp(f,NL[0],CX,1120,1,NL[1])
    elif i==3:
        x=cl(u/(D-.05))*len(FL)*.9999;j=int(x);e,y=FL[j];im=Y[('cn',y)];f=bg(im).copy();warp(f,card(im),CX,CY,1.02-.02*(x-j),MK);t0=next(q for q in range(len(FL)) if FL[q][0]==e);k=eb((x-t0)/1.4);warp(f,ET[e][0],CX,1010,.5+.5*k,ET[e][1])
    elif i==4:
        x=cl(u/(D-.02))*6*.9999;j=int(x);c,y,_=CO[j];im=Y[(c,y)];f=bg(im).copy();v=eo((x-j)/.35)
        if j and v<1:warp(f,card(Y[CO[j-1][:2]]),CX-v*W,CY,1,MK)
        warp(f,card(im,1+.05*(x-j),.5,.3),CX+(1-v)*W if j else CX,CY,1,MK);warp(f,CT[c][0],CX,1010,.5+.5*eb((x-j)/.4),CT[c][1])
        if 0<v<.9 and j:f=cv2.blur(f,(int(1+50*(1-v)),1))
    elif i==5:
        P=[(.58,.3305),(.652,.345),(.669,.453)];s=[.35,1.75,3.25];j=sum(u>=q+.12 for q in s)-1;im=TT[max(0,j)] if j>=0 else TT[2];z=1.28+.03*u;f=bg(im).copy();fx,fy=.55,.36;C=card(im,z,fx,fy);warp(f,C,CX,CY,1,MK)
        for q,(px,py) in zip(s,P):
            d=u-q
            cw,ch=W/z,H/z;ox=cl(fx*W-cw/2,0,W-cw);oy=cl(fy*H-ch/2,0,H-ch);X=int((CX-CW/2)+(px*W-ox)*z*CW/W);Yy=int((CY-CH/2)+(py*H-oy)*z*CW/W)
            if -.3<d<.45:
                if d>0:cv2.circle(f,(X,Yy),int(30+150*eo(d/.45)),(80,220,255),max(1,int(12*(1-d/.45))),cv2.LINE_AA)
                o=f.copy();cv2.circle(o,(X,Yy),int(46-12*math.exp(-abs(d)*14)),(255,255,255),-1,cv2.LINE_AA);aa=.75*cl((d+.3)/.15)*cl((.45-d)/.15);f=cv2.addWeighted(o,aa,f,1-aa,0)
    else:
        f=home.copy();z=1.10-.06*eo(u/1.2);f=cv2.warpAffine(home,np.float32([[z,0,W/2*(1-z)],[0,z,H*.3*(1-z)]]),(W,H))
        if u<.25:f=cv2.addWeighted(f,1,np.full_like(f,255),.7*(1-u/.25),0)
        u2=t-S[-1][0]
        if u2>0:
            k=eb(u2/.35);w=int(880*k)
            if w>60:
                cv2.rectangle(f,(0,1480),(W,H),(28,20,150),-1);x0,x1=CX-w//2,CX+w//2;hh=78
                for xx in(x0+hh,x1-hh):cv2.circle(f,(xx,1735),hh,(240,250,255),-1,cv2.LINE_AA)
                cv2.rectangle(f,(x0+hh,1735-hh),(x1-hh,1735+hh),(240,250,255),-1);warp(f,q0[0],CX,1580,1,q0[1],al=cl(k))
                cv2.circle(f,(x0+92,1728),25,(40,30,200),9,cv2.LINE_AA);cv2.line(f,(x0+110,1746),(x0+130,1766),(40,30,200),10,cv2.LINE_AA);r=cl((u2-.25)/.6);m=q1[1].copy();m[:,int(m.shape[1]*r):]=0;warp(f,q1[0],CX+40,1735,1,m)
    if t<S[-1][0]:
        for x0,x1,(im,m) in S:
            if x0<=t<x1:
                k=eb((t-x0)/.16);yy=1735 if i!=6 else 1735;
                if i==6:cv2.rectangle(f,(0,1620),(W,1850),(28,20,150),-1)
                warp(f,im,CX,yy,.7+.3*k,m)
    return f
if __name__=='__main__':
    if sys.argv[1]=='p':
        q=[.5,1.0,3.2,4.0,5.6,6.6,7.6,9.2,10.2,12,13.5,14.6,15.9,17.6,18.9,20.6,22.6,24.3,26.2,28.6];o=[cv2.resize(frame(t),(270,480),interpolation=cv2.INTER_AREA) for t in q];cv2.imwrite('p.jpg',np.vstack([np.hstack(o[:10]),np.hstack(o[10:])]));print([(round(a,2),round(b,2)) for a,b,_ in S],END)
    else:
        a,b,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','t_'+o],stdin=subprocess.PIPE)
        for i in range(a,b):p.stdin.write(frame(i/30).tobytes())
        p.stdin.close();assert p.wait()==0;import os;os.rename('t_'+o,o)
