"""大法官旧城片：把实景、猫、雾、汽、雨叠起来。python3 film.py p 秒 秒…（看图 /tmp/j3/film.jpg）｜ python3 film.py r 起镜 止镜（一镜一个文件）｜ python3 film.py j（接起来配声）"""
import cv2,numpy as np,json,glob,sys,os,subprocess
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1920,1080,30;J='/tmp/j3/';HERE=os.path.dirname(os.path.abspath(__file__))
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/((b-a) or 1e-6))))
# 镜号, 起, 止, 镜头从哪走到哪（占富余的几成）
SH=[(1,0,9.4,.0,1.0),(2,9.4,19.6,.10,.95),(3,19.6,28.6,.95,.10),(4,28.6,39.0,.0,1.0),(5,39.0,48.0,.75,.25),(6,48.0,56.4,.05,.95),(7,56.4,62.0,0,0)]
CAP=[('一夜之间，金铺被洗劫一空',2.6,7.6),('监控拍下了他的脸',12.4,17.4),('可这张脸，有两个人',22.6,27.4),('你是法官，真相要你自己去找',31.2,37.2),('有人深夜敲门',41.6,46.4),('这一槌，落在谁身上？',50.4,55.4)]
TINT={1:((.86,.90,.86),.10),2:((.62,.74,.80),.0),3:((.70,.76,.74),.04),4:((.80,.86,.84),.14),5:((.44,.54,.62),.0),6:((.50,.55,.53),.05)}  # BGR 乘、往雾里混
FOGC=np.float32([174,182,170])
def rd(f,k=-1):
    a=cv2.imread(f,k);return a
class Shot:
    def __init__(s,n):
        s.n=n;s.j=json.load(open(f'{J}s{n}.json'));s.w=s.j['w'];s.L={}
        for l in 'bnmf':
            p=f'{J}s{n}_{l}.png'
            if os.path.exists(p):
                a=rd(p);a=cv2.resize(a,(s.w,H),interpolation=cv2.INTER_CUBIC) if a.shape[0]!=H else a
                if l=='b':s.L[l]=a[...,:3].astype(np.float32)
                else:
                    al=a[...,3:].astype(np.float32)/255;s.L[l]=(a[...,:3].astype(np.float32)*al,al)
        s.cat={c['n']:c for c in s.j['cats']};s.fr={}
        r=np.random.default_rng(n);q=r.normal(0,1,(68,240)).astype(np.float32);q=cv2.GaussianBlur(q,(0,0),5);q2=cv2.GaussianBlur(r.normal(0,1,(68,240)).astype(np.float32),(0,0),9);s.mist=cv2.resize((q/q.std()+q2/q2.std())*.5,(W*2,H),interpolation=cv2.INTER_CUBIC)
    def frames(s,n):
        if n not in s.fr:
            o=[]
            for f in sorted(glob.glob(f'{J}cat/{n}/*.png')):
                a=rd(f).astype(np.float32);al=a[...,3:]/255;o.append(np.dstack([a[...,:3]*al,al]))
            s.fr[n]=o
        return s.fr[n]
def shift(img,x):
    """从宽图里截 1920，x 可以是小数"""
    a=int(np.floor(x));f=x-a;a=max(0,min(img.shape[1]-W-1,a));c=img[:,a:a+W+1];return c[:,:W]*(1-f)+c[:,1:]*f
def over(o,L,x):o*=1-shift(L[1],x);o+=shift(L[0],x);return o
def shadow(o,x,y,w,h,a):
    x0,x1,y0,y1=int(x-w*1.6),int(x+w*1.6),int(y-h*2),int(y+h*2);X0,X1,Y0,Y1=max(0,x0),min(W,x1),max(0,y0),min(H,y1)
    if X1-X0<4 or Y1-Y0<4:return
    yy,xx=np.mgrid[Y0:Y1,X0:X1].astype(np.float32);k=np.exp(-(((xx-x)/w)**2+((yy-y)/h)**2)*1.6)*a;o[Y0:Y1,X0:X1]*=(1-k)[...,None]
def cat(o,s,im,x,y,h,flip=0,tint=None,refl=0,light=None,hh=660):
    k=h/hh;m=np.float32([[k*(-1 if flip else 1),0,x-(500*k*(-1 if flip else 1))],[0,k,y-752*k]]);w_=int(1000*k)+4;h_=int(800*k)+4;x0=int(min(m[0,2],m[0,2]+m[0,0]*1000))-1;y0=int(m[1,2])-1;m[0,2]-=x0;m[1,2]-=y0
    src=cv2.GaussianBlur(im,(0,0),max(.01,.42/k)) if k<.9 else im
    q=cv2.warpAffine(src,m,(w_+2,h_+2),flags=cv2.INTER_LINEAR);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+w_+2),min(H,y0+h_+2)
    if X1-X0<2 or Y1-Y0<2:return
    q=q[Y0-y0:Y1-y0,X0-x0:X1-x0];mu,fg=tint or TINT[s.n];c=q[...,:3]*np.float32(mu);l=(c@np.float32([.114,.587,.299]))[...,None];c=l+(c-l)*.86
    if light is not None:# 灯在哪边，那边亮
        xx=(np.arange(X0,X1)-x)/max(1,h);yy=(np.arange(Y0,Y1)-y)/max(1,h);g=np.clip(.62+light[0]*xx[None,:]*1.35-light[1]*yy[:,None]*.35,.16,1.9)[...,None].astype(np.float32);c=c*g*np.float32([.86,1.0,1.08]) if len(light)<3 else c*g
    a=q[...,3:];c=c*(1-fg)+FOGC*a*fg;r=o[Y0:Y1,X0:X1];r*=1-a;r+=c
def loop(F,t,fps=12,ph=0):
    """来回放，两帧之间慢慢化过去"""
    n=len(F);u=(t*fps+ph)%(2*n-2);i=int(u);f=u-i;g=lambda k:F[k if k<n else 2*n-2-k];a,b=g(i),g((i+1)%(2*n-2));return a*(1-f)+b*f
def once(F,t,fps=12):u=min(len(F)-1.001,max(0,t*fps));i=int(u);return F[i]*(1-u+i)+F[i+1]*(u-i)
PF=None
def puff(o,x,y,t,s=1,a=.35,n=9,c=(205,214,210)):
    global PF
    if PF is None:
        r=np.random.default_rng(5);z=cv2.GaussianBlur(r.normal(0,1,(256,256)).astype(np.float32),(0,0),13);z=(z-z.min())/(z.max()-z.min());yy,xx=np.mgrid[-1:1:256j,-1:1:256j];PF=(np.clip(1-np.hypot(xx,yy),0,1)**1.4*np.clip(z*1.9-.45,0,1)).astype(np.float32)
    for i in range(n):
        u=(t*.23+i/n)%1;r=int((26+u*92)*s);cx=int(x+(np.sin(i*2.4+t*.7)*16+np.sin(u*4+i)*24*u)*s+u*18*s);cy=int(y-u*250*s);X0,X1,Y0,Y1=max(0,cx-r),min(W,cx+r),max(0,cy-r),min(H,cy+r)
        if X1-X0<4 or Y1-Y0<4:continue
        m=cv2.getRotationMatrix2D((128,128),i*77+u*50,1);p=cv2.resize(cv2.warpAffine(PF,m,(256,256)),(2*r,2*r))[Y0-cy+r:Y1-cy+r,X0-cx+r:X1-cx+r]*a*max(0,np.sin(min(1,u*1.25)*3.1416))**.8;ro=o[Y0:Y1,X0:X1];ro+=(np.float32(c)-ro)*p[...,None]
def tv(s,t):
    """电视里的监控：低帧率、横条、时间"""
    if not hasattr(s,'tvb'):
        g=np.full((400,520,3),(70,78,70),np.float32);g[250:]*=.7
        for i in range(4):
            x=20+i*128;cv2.rectangle(g,(x,70),(x+110,170),(108,118,108),-1);[cv2.circle(g,(x+18+k*18,118+(k*7)%30),7,(190,205,198),2) for k in range(5)]
        cv2.rectangle(g,(0,300),(520,316),(130,140,132),-1);s.tvb=cv2.GaussianBlur(g,(0,0),1.5)
    g=s.tvb.copy();k=int(t*7)/7;F=s.frames('menx_f');im=loop(F,k,4);x=int(330-min(130,k*24));z=cv2.resize(im,(620,496),interpolation=cv2.INTER_AREA);X0=x-310;yy=400-60-0-420;q=z[max(0,-yy):max(0,-yy)+400-max(0,yy)]
    q=q[:400];x0,x1=max(0,X0),min(520,X0+620);r=g[:q.shape[0],x0:x1];q=q[:,x0-X0:x1-X0];r*=1-q[...,3:];r+=q[...,:3]*.9
    y=(g@np.float32([.114,.587,.299]))[...,None];g=y*np.float32([1.02,1.06,.86])*1.05;g[::3]*=.72;b=int((t*150)%560)-80;g[max(0,b):max(0,b+46)]*=1.25;rs=np.random.default_rng(int(t*15));g+=rs.normal(0,11,g.shape[:2])[...,None]
    im=Image.fromarray(np.clip(g,0,255).astype(np.uint8));d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',30);d.text((16,12),'CAM 02',font=f,fill=(235,240,235));d.text((270,356),'02:17:%02d'%(8+int(t)),font=f,fill=(235,240,235));return np.asarray(im,np.float32)
FN=lambda z,i=2,f='Serif',w='Bold':ImageFont.truetype(f'/usr/share/fonts/opentype/noto/Noto{f}CJK-{w}.ttc',z,index=i)
TX={}
def text(o,t,z,y,k,sp=8,w='SemiBold',sh=.75):
    key=(t,z,y)
    if key not in TX:
        try:f=FN(z,w=w)
        except OSError:f=FN(z)
        im=Image.new('L',(W,H));d=ImageDraw.Draw(im);L=[f.getlength(c)+sp for c in t];x=W/2-(sum(L)-sp)/2
        for c,l in zip(t,L):d.text((x,y),c,font=f,fill=255,anchor='lm');x+=l
        m=np.asarray(im,np.float32)/255;g=np.clip(cv2.GaussianBlur(m,(0,0),10)*1.6,0,1)*sh;TX[key]=(m[...,None],g[...,None])
    m,g=TX[key];o*=1-g*k;o+=(np.float32([222,232,232])-o)*m*k
CACHE={}
yy_,xx_=np.mgrid[0:H,0:W].astype(np.float32);VIG=(1-.34*np.clip(np.hypot((xx_-W/2)/(W/2),(yy_-H/2)/(H/2))-.45,0,1)**1.6)[...,None]
GR=[np.random.default_rng(i).normal(0,1,(H//2+40,W//2+40)).astype(np.float32) for i in range(6)];GR=[cv2.resize(cv2.GaussianBlur(g,(0,0),.7),(W+80,H+80)) for g in GR]
def rain(s,o,t,X):
    P={k:(v[0]-X,v[1]) for k,v in s.j['pt'].items()};x0,y0=map(int,P['w0']);x1,y1=map(int,P['w1'])
    if not hasattr(s,'rm'):s.rng=[np.random.default_rng(i) for i in(1,2,3)];s.rm=1
    L=np.zeros((y1-y0,x1-x0),np.float32);h,w=L.shape;r=np.random.default_rng(9)
    for i in range(230):
        z=r.uniform(.35,1);v=(900+500*z);y=(r.uniform(0,h*1.6)+t*v)%(h*1.5)-h*.25;x=r.uniform(-40,w)+y*.07;l=26+44*z;cv2.line(L,(int(x*8),int(y*8)),(int((x+l*.07)*8),int((y+l)*8)),.10+.20*z,1,cv2.LINE_AA,3)
    # 玻璃上往下爬的水珠
    for i in range(46):
        x=r.uniform(0,w);sp=r.uniform(10,46);y=(r.uniform(0,h)+t*sp+18*np.sin(t*.8+i))%h;cv2.line(L,(int(x),int(max(0,y-r.uniform(20,90)))),(int(x),int(y)),.13,1,cv2.LINE_AA);cv2.circle(L,(int(x),int(y)),2,.4,-1,cv2.LINE_AA)
    for a,b in(('b0','b1'),('b2','b3')):L[:,max(0,int(P[a][0])-x0-3):int(P[b][0])-x0+4]=0
    L[int(P['b0'][1])-y0-3:int(P['b1'][1])-y0+4]=0;L=cv2.GaussianBlur(L,(0,0),.8);ro=o[y0:y1,x0:x1];ro+=(np.float32([200,190,165])-ro)*L[...,None]*.8
def make(T):
    n,a,b,p0,p1=next(q for q in SH if q[1]<=T<q[2] or q[0]==7);t=T-a;d=b-a
    if n==7:
        o=np.full((H,W,3),(9,10,9),np.float32);k=sm(1.0,2.4,t)*sm(5.6,5.0,t);text(o,'哈基米大法官',150,480,k,26,'Black');k=sm(2.0,3.2,t)*sm(5.6,5.0,t);text(o,'B站 搜 群星游戏厅',50,640,k,10);o=o+GR[int(T*24)%6][:H,:W,None]*2.2;return np.clip(o,0,255).astype(np.uint8)
    if n not in CACHE:CACHE.clear();CACHE[n]=Shot(n)
    s=CACHE[n];u=t/d;u=u+(.0 if 1 else 0);sp=s.w-W;X=sp*(p0+(p1-p0)*(u*.86+sm(0,1,u)*.14));mid=sp/2;C_=lambda k:(s.cat[k]['x']-X,s.cat[k]['y'],s.cat[k]['h'])
    far=mid+(X-mid)*(.90 if 'n' in s.L else 1);o=shift(s.L['b'],far).copy()
    if 'm' in s.L:
        dx=-(t*(34 if n==1 else 78)-(60 if n==1 else 330));m=s.L['m'];pad=700
        if not hasattr(s,'mp'):s.mp=tuple(np.pad(q,((0,0),(pad,pad),(0,0))) for q in m)
        over(o,s.mp,pad+far-(-dx)+0)
    if n in(1,4,6):# 江上的雾，慢慢走
        q=np.clip(np.roll(s.mist,-int(t*16),1)[:,:W]*.5+.35,0,1)*(np.clip(1-np.abs(yy_-520)/430,0,1))*(.30 if n!=4 else .22);o+=(FOGC-o)*q[...,None]
    if 'n' in s.L:over(o,s.L['n'],X)
    PT=lambda k:(s.j['pt'][k][0]-X,s.j['pt'][k][1])
    if n==1:
        for i,k in enumerate(['p3','p7','p1','p5','p9','p2','p6','p4','p8']):x,y,h=C_(k);shadow(o,x,y+2,h*.40,h*.075,.5);cat(o,s,loop(s.frames(k),t,5,i*3),x,y+4,h)
    if n==2:
        (x0,y0),(x1,y1)=PT('tv0'),PT('tv1');q=cv2.resize(tv(s,t),(int(x1-x0),int(y1-y0)),interpolation=cv2.INTER_AREA);X0,Y0=int(x0),int(y0);hh,ww=q.shape[:2];r=np.hypot((np.mgrid[0:hh,0:ww][1]-ww/2)/(ww/2),(np.mgrid[0:hh,0:ww][0]-hh/2)/(hh/2));q=q*(1.12-.35*np.clip(r-.3,0,1))[...,None];l,rg=max(0,X0),min(W,X0+ww);o[Y0:Y0+hh,l:rg]=q[:,l-X0:rg-X0]
        fl=1+.02*np.sin(t*41)*np.sin(t*7.3);gl=np.exp(-(((xx_-(x0+x1)/2)/300)**2+((yy_-(y0+y1)/2)/230)**2))*.07*(1+.3*np.sin(t*23)*np.sin(t*9));o+=(np.float32([210,205,175])*gl[...,None]);o*=fl
        for i,k in enumerate(['p10','p5','p2','p7']):x,y,h=C_(k);shadow(o,x,y,h*.24,h*.04,.55);cat(o,s,loop(s.frames('p4' if k=='p7' else k),t,5,i*4),x,y+3,h,light=(.0,.5,1))
        x,y,h=C_('menx_u');shadow(o,x,y,h*.24,h*.04,.55);cat(o,s,once(s.frames('menx_u'),t-3.4,12) if t>3.4 else s.frames('menx_u')[0]*1,x,y+3,h,light=(.15,.5,1))
        x,y=PT('pot');puff(o,x,y,t,1.25,.42,12);x,y=PT('bowl');puff(o,x,y,t+3,.42,.30,6);x,y=PT('bowl2');puff(o,x,y,t+7,.4,.26,6)
    if n==3:
        for k,f in(('menx_y',0),('menh_y',0)):x,y,h=C_(k);shadow(o,x,y+1,h*.36,h*.05,.6);F=s.frames(k);tt=t-1.6;cat(o,s,loop(F[:7],t,5,3) if tt<0 else once(F,tt,12),x,y+4,h)
    if n==4:
        x0,y0,h=C_('w0');x1,y1,_=C_('w1');e=min(1,t/7.4);x=x0+(x1-x0)*e;y=y0+(y1-y0)*e;hh=h*(1-.10*e)
        shadow(o,x,y+1,hh*.62,hh*.07,.42)
        if t<7.4:F=s.frames('me_w');cat(o,s,F[int(t*20)%len(F)],x,y+2,hh*1.0,hh=600)
        else:cat(o,s,loop(s.frames('me_k'),t,5),x,y+2,hh*1.08,flip=0)
    if n==5:
        rain(s,o,t,X);fl=1+.012*np.sin(t*3.1)+.012*np.sin(t*17)*np.sin(t*2.3);o*=fl
        for k,l in(('menh_r',(.75,.5)),('me_l',(-.75,.5))):x,y,h=C_(k);shadow(o,x,y,h*.24,h*.04,.7);cat(o,s,loop(s.frames(k),t,5,5 if k=='me_l' else 0),x,y+3,h,light=l)
        x,y=PT('cup');puff(o,x,y,t+5,.40,.34,7,(150,185,205))
        x,y=PT('lamp');o+=np.float32([60,110,150])*(np.exp(-(((xx_-x)/420)**2+((yy_-y)/330)**2))*.30)[...,None]
    if n==6:
        for i,k in enumerate(['menx_b2','menh_b2']):x,y,h=C_(k);shadow(o,x,y+1,h*.36,h*.05,.6);cat(o,s,loop(s.frames(k),t,5,i*7),x,y+4,h,light=(0,.7,1))
    if 'f' in s.L:
        if not hasattr(s,'fp'):s.fp=tuple(np.pad(q,((0,0),(400,400),(0,0)),mode='edge') for q in s.L['f'])
        over(o,s.fp,400+mid+(X-mid)*(1.55 if n in(1,4) else 1.0 if n==6 else 1.22))
    # 调色：灰绿、暗部抬一点、高光发黄，颗粒
    z=o/255;l=(z@np.float32([.114,.587,.299]))[...,None];z=l+(z-l)*(.92 if n!=5 else 1.02);z=z+(z*z*(3-2*z)-z)*.42;z=z*np.float32([.965,1.0,.985])+np.float32([.014,.018,.012])*(1-z)**2;o=z*255*VIG*{1:1.10,2:1.15,3:1.20,4:1.10,5:1.10,6:1.15}[n]
    gi=int(T*24);rr=np.random.default_rng(gi);ox,oy=rr.integers(0,70,2);o=o+GR[gi%6][oy:oy+H,ox:ox+W,None]*(3.6+2.4*(1-np.clip(l,0,1)))
    for c,a_,b_ in CAP:
        if a_<=T<b_:text(o,c,56,952,sm(a_,a_+.7,T)*sm(b_,b_-.6,T),7)
    o*=sm(0,.5 if n>1 else 1.8,t)*sm(d,d-(.45 if n<6 else .9),t);return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='p':
        q=[cv2.resize(make(float(x)),(960,540),interpolation=cv2.INTER_AREA) for x in sys.argv[2:]]
        while len(q)%2:q.append(q[0]*0)
        cv2.imwrite(J+'film.jpg',np.vstack([np.hstack(q[i:i+2]) for i in range(0,len(q),2)]))
    elif sys.argv[1]=='r':
        for n,a,b,_,_ in SH:
            if not int(sys.argv[2])<=n<=int(sys.argv[3]):continue
            f=f'{J}o{n}.mp4';ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-crf','18','-maxrate','16M','-bufsize','28M','-preset','veryfast','-pix_fmt','yuv420p',f+'.t.mp4'],stdin=subprocess.PIPE)
            for i in range(round(a*30),round(b*30)):ff.stdin.write(make(i/30+1e-4).tobytes())
            ff.stdin.close();assert ff.wait()==0;os.rename(f+'.t.mp4',f);print('好',n,flush=True)
    else:
        open(J+'l.txt','w').write(''.join(f"file '{J}o{q[0]}.mp4'\n" for q in SH));out=os.path.normpath(HERE+'/../../naiwa 11-20video/hajimi-judge-oldtown-60s.mp4')
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',J+'l.txt','-i',J+'mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',out],check=True);print(out,os.path.getsize(out)>>20,'MB')
