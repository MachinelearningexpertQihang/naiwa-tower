"""拼片：叠化、字幕、收黑、片名、上下黑边 → naiwa 11-20video/shenyuan-trailer.mp4；python3 cut.py [p 秒 秒…] 只看图"""
import cv2,numpy as np,subprocess,sys;from PIL import Image,ImageDraw,ImageFont
FT='/home/claude/naiwa-tower/well/tools/f/MaShanZheng-Regular.ttf';W,H=1920,816;FPS=30;N=45*FPS
# 镜头, 开始, 结束, 进来时叠化几秒（0 = 硬切）
C=[('A',0,5.2,0),('B',5.2,8.8,.6),('C',8.8,13.3,.7),('D',13.3,18.0,.7),('E',18.0,22.0,.7),('F',22.0,26.4,.7),('G',26.4,30.0,.7),('H1',30.0,31.33,0),('H2',31.33,33.0,0),('I1',33.0,37.0,0),('I2',37.0,45.0,.7)]
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
def text(s,size,y,sp=0,dx=0,col=(240,232,210)):
    f=ImageFont.truetype(FT,size);w=[f.getlength(c)+sp for c in s];im=Image.new('L',(W,1080),0);d=ImageDraw.Draw(im);x=(W-sum(w)+sp)/2+dx
    for c,q in zip(s,w):d.text((x,y),c,font=f,fill=255,anchor='lm');x+=q
    m=np.asarray(im);sh=cv2.GaussianBlur(m,(0,0),12);return m.astype(np.float32)/255,np.clip(sh.astype(np.float32)/255*1.5,0,.75),np.array(col,np.float32)
T=[(text('一座七层的深渊',66,850),5.7,8.4),(text('每一层，都有巨物',66,850),14.0,17.4),(text('躲开它们',66,850,0,400),30.15,32.3),(text('深渊之下',210,455),41.3,99),(text('B站 搜 群星游戏厅',58,815),42.0,99)]
cap={}
def frame(n,k):
    c=cap.get(n)
    if c is None or c[1]>k:c=cap[n]=[cv2.VideoCapture(f'/tmp/sy/{n}.mp4'),0,None]
    while c[1]<=k:
        ok,im=c[0].read();c[1]+=1
        if ok:c[2]=im
    return c[2]
yy,xx=np.mgrid[0:H//4,0:W//4].astype(np.float32);LP=[None]
def lamp(im):
    s=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA).astype(np.int32);m=((s[...,2]>190)&(s[...,2]-s[...,0]>70)).astype(np.float32);m[:80]=0
    if m.sum()>6:p=np.array([(xx*m).sum()/m.sum(),(yy*m).sum()/m.sum()]);LP[0]=p if LP[0] is None else LP[0]*.93+p*.07
    return LP[0]
def make(i):
    t=i/FPS;im=None
    for n,a,b,x in C:
        if a-x/2<=t<b+.36 or (n==C[-1][0] and t>=a-x/2):
            s0=a-x/2
            if t<s0:continue
            f=frame(n,int(round((t-s0)*FPS)))
            if im is None or x==0:im=f
            else:
                k=sm(0,x,t-s0);im=f if k>=1 else cv2.addWeighted(f,k,im,1-k,0)
    br=sm(0,1.6,t)
    if 32.35<t<33:br=1-sm(32.35,32.85,t)
    if 33<=t<33.5:br=sm(32.95,33.45,t)
    if t>36.7:
        p=lamp(im)
        if t>39.6 and p is not None:
            u=sm(39.6,42.6,t);R=560*(1-u)+30*u;d=np.sqrt((xx-p[0])**2+((yy-p[1])*1.05)**2);m=np.clip(1-(d-R*.45)/(R*.9),0,1);m=m*m*(3-2*m)
            m*=1-.12*u*(1+np.sin(t*7)*.5);im=cv2.multiply(im,cv2.merge([cv2.resize(m,(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)]*3),dtype=cv2.CV_8U)
    if br<1:im=cv2.convertScaleAbs(im,alpha=br)
    o=np.zeros((1080,W,3),np.uint8);o[132:948]=im
    for (m,sh,col),a,b in T:
        al=sm(a,a+.7,t)*(1-sm(b-.6,b,t))
        if al<=0:continue
        ys=np.where(sh.max(1)>.004)[0];s=slice(ys[0],ys[-1]+1);r=o[s].astype(np.float32);r*=(1-sh[s]*al)[...,None];q=(m[s]*al)[...,None];o[s]=(r*(1-q)+col[::-1]*q).astype(np.uint8)
    if t>44.3:o=cv2.convertScaleAbs(o,alpha=1-sm(44.3,44.97,t))
    return o
if len(sys.argv)>1:
    for q in sorted(map(float,sys.argv[2:])):
        for i in range(max(0,int(q*30)-20),int(q*30)):
            if q>37:make(i)
        cv2.imwrite(f'/tmp/sy/c_{q:05.1f}.jpg',cv2.resize(make(int(q*30)),(960,540)))
else:
    O='/home/claude/naiwa-tower/naiwa 11-20video/shenyuan-trailer.mp4';ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-i','/tmp/sy/music.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','320k','-movflags','+faststart','-t','45','/tmp/sy/_out.mp4'],stdin=subprocess.PIPE)
    for i in range(N):ff.stdin.write(cv2.cvtColor(make(i),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();assert ff.wait()==0;import shutil;shutil.move('/tmp/sy/_out.mp4',O);print(O)
