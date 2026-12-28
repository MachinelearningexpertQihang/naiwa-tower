"""拼片：叠化、字幕、收黑、片名、上下黑边 → naiwa 11-20video/shenyuan-trailer-60s.mp4；python3 cut.py [p 秒 秒…] 只看图"""
import cv2,numpy as np,subprocess,sys;from PIL import Image,ImageDraw,ImageFont
FT='/home/claude/naiwa-tower/well/tools/f/MaShanZheng-Regular.ttf';W,H=1920,816;FPS=30;N=60*FPS
# 镜头, 开始, 结束, 进来时叠化几秒（0 = 硬切）
C=[('A',0,3.75,0),('D',3.75,6.0,.5),('D2',6.0,9.0,.3),('F',9.0,13.5,.6),('G',13.5,18.0,.5),('M',18.0,20.25,.6),('V',20.25,22.5,.5),('N',22.5,24.75,.5),('N2',24.75,28.5,0),('H',28.5,33.0,.8),('I',33.0,38.3,.6),('J',39.0,43.5,0),('O',43.5,48.0,.5),('q1',48,48.75,0),('q3',48.75,49.5,0),('q4',49.5,50.25,0),('q2',50.25,51,0),('q6',51,51.75,0),('q5',51.75,52.5,0),('Z',52.5,55.5,0),('T',56.0,60,0)]
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
def text(s,size,y,sp=0,dx=0,col=(240,232,210)):
    f=ImageFont.truetype(FT,size);w=[f.getlength(c)+sp for c in s];im=Image.new('L',(W,1080),0);d=ImageDraw.Draw(im);x=(W-sum(w)+sp)/2+dx
    for c,q in zip(s,w):d.text((x,y),c,font=f,fill=255,anchor='lm');x+=q
    m=np.asarray(im);sh=cv2.GaussianBlur(m,(0,0),12);return m.astype(np.float32)/255,np.clip(sh.astype(np.float32)/255*1.5,0,.75),np.array(col,np.float32)
T=[(text('放轻脚步，别被它听见',74,1012),9.7,13.1),(text('巨兽的胳膊，就是桥',74,1012),14.2,17.6),(text('变重沉下去，变轻浮上来',74,1012),23.0,28.0),(text('有的灯，是陷阱',74,1012),33.9,38.0),(text('它学你的动作，让它帮你开路',74,1012),39.7,43.2),(text('深渊之下',240,530),56.3,99)]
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
        if a-x/2<=t<b+(0 if n in('I','Z') else .42):
            s0=a-x/2
            if t<s0:continue
            f=frame(n,int(round((t-s0)*FPS)))
            if n in('N','N2'):f=cv2.resize(f[36:H-36,85:W-85],(W,H),interpolation=cv2.INTER_CUBIC)
            if im is None or x==0:im=f
            else:
                k=sm(0,x,t-s0);im=f if k>=1 else cv2.addWeighted(f,k,im,1-k,0)
    br=sm(0,1.4,t)
    if 38.0<t<39:br=1-sm(38.0,38.4,t)
    if 52.5<=t<53.3:br=sm(52.5,53.3,t)
    if 55.4<t<56:br=0
    if t>=56:br=.42*sm(56,57.4,t)
    if im is None:im=np.zeros((H,W,3),np.uint8)
    if br<1:im=cv2.convertScaleAbs(im,alpha=br)
    o=np.zeros((1080,W,3),np.uint8);o[132:948]=im
    for (m,sh,col),a,b in T:
        al=sm(a,a+.7,t)*(1-sm(b-.6,b,t))
        if al<=0:continue
        ys=np.where(sh.max(1)>.004)[0];s=slice(ys[0],ys[-1]+1);r=o[s].astype(np.float32);r*=(1-sh[s]*al)[...,None];q=(m[s]*al)[...,None];o[s]=(r*(1-q)+col[::-1]*q).astype(np.uint8)
    if t>59:o=cv2.convertScaleAbs(o,alpha=1-sm(59,59.95,t))
    return o
if len(sys.argv)>1:
    for q in sorted(map(float,sys.argv[2:])):
        for i in range(max(0,int(q*30)-20),int(q*30)):
            pass
        cv2.imwrite(f'/tmp/sy/c_{q:05.1f}.jpg',cv2.resize(make(int(q*30)),(960,540)))
else:
    O='/home/claude/naiwa-tower/naiwa 11-20video/shenyuan-trailer-60s.mp4';ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-i','/tmp/sy/music.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','320k','-movflags','+faststart','-t','60','/tmp/sy/_out.mp4'],stdin=subprocess.PIPE)
    for i in range(N):ff.stdin.write(cv2.cvtColor(make(i),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();assert ff.wait()==0;import shutil;shutil.move('/tmp/sy/_out.mp4',O);print(O)
