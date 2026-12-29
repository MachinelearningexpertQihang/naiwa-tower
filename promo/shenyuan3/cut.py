"""拼片 → naiwa 11-20video/shenyuan-trailer-45s.mp4；python3 cut.py p 秒 秒… 只看图"""
import cv2,numpy as np,subprocess,sys;from PIL import Image,ImageDraw,ImageFont
FT='/home/claude/naiwa-tower/well/tools/f/MaShanZheng-Regular.ttf';W,H=1920,816;FPS=30;DUR=46;N=DUR*FPS;D='/tmp/sy3/'
# 镜头, 开始, 结束, 叠化, 从镜头里第几秒开始
C=[('E1',0,4.4,0,0),('E2',4.4,6.0,.25,.12),('F1',6.0,7.75,0,0),('F2',7.75,9.25,0,.05),('F3',9.25,10.5,0,.1),('F4',10.5,12.0,0,0),('G',12,15,.12,1.6),('V',15,18,.4,0),('O',18,21,.4,0),
('W1',21,23.7,0,0),('I',23.7,29.0,.8,.45),('F5',29.0,30.8,.5,0),('Y1',32.4,39.0,0,.75)]+[(n,39+i*.375,39+(i+1)*.375,0,.1) for i,n in enumerate(('q1','q3','x1','q5','x4','q6','q4','x3'))]+[('END',42.0,42.0,0,0)]
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
def text(s,size,y,col=(240,232,210)):
    f=ImageFont.truetype(FT,size);w=[f.getlength(c) for c in s];im=Image.new('L',(W,1080),0);d=ImageDraw.Draw(im);x=(W-sum(w))/2
    for c,q in zip(s,w):d.text((x,y),c,font=f,fill=255,anchor='lm');x+=q
    m=np.asarray(im);sh=cv2.GaussianBlur(m,(0,0),12);return m.astype(np.float32)/255,np.clip(sh.astype(np.float32)/255*1.5,0,.75),np.array(col,np.float32)
import collage
cap={}
def frame(n,k):
    c=cap.get(n)
    if c is None or c[1]>k:c=cap[n]=[cv2.VideoCapture(D+n+'.mp4'),0,None]
    while c[1]<=k:
        ok,im=c[0].read();c[1]+=1
        if ok:c[2]=im
        elif c[1]>k+400:break
    return c[2]
rg=np.random.default_rng(5);ST=[(rg.uniform(0,W),rg.uniform(0,2000),rg.uniform(.7,1.6),rg.uniform(50,230),rg.uniform(.10,.34)) for _ in range(90)];BB=[(rg.normal(960,330),rg.uniform(0,900),rg.uniform(2,13)**1.0,rg.uniform(260,900),rg.uniform(0,6)) for _ in range(230)]
def fx(im,t):
    if 5.6<t<12 or 29<t<30.8:                       # 往下掉：细风线往上飞
        k=sm(5.6,6.4,t) if t<12 else .5;sp=1700+260*(t-6 if t<12 else 3);l=np.zeros((H//2,W//2),np.uint8)
        for x,y,v,L,a in ST:
            yy=((y-t*sp*v)%2000)-300;cv2.line(l,(int(x/2),int(yy/2)),(int(x/2),int((yy+L)/2)),int(255*a*k),1,cv2.LINE_AA)
        l=cv2.resize(cv2.GaussianBlur(l,(0,0),.8),(W,H));im=cv2.add(im,cv2.merge([l,l,l]))
    if 21<=t<23.6:                                  # 扎进水里：一大团气泡往上冒
        u=t-21;l=np.zeros((H,W),np.uint8);a=1-sm(1.0,2.5,u)
        for x,y,r,v,p in BB:
            yy=380+y*.75-v*u*1.1+60;xx=x+14*np.sin(u*5+p)
            if -20<yy<H+20:cv2.circle(l,(int(xx),int(yy)),int(r),int(150*a),1 if r>5 else -1,cv2.LINE_AA);r>5 and cv2.circle(l,(int(xx-r*.35),int(yy-r*.35)),max(1,int(r*.22)),int(230*a),-1,cv2.LINE_AA)
        im=cv2.add(im,cv2.merge([l,l,(l*.82).astype(np.uint8)]));w=.8*max(0,1-u/.35)
        if w>0:im=cv2.addWeighted(im,1-w,np.full_like(im,(205,215,190)),w,0)
    return im
def shake(im,t):
    k=0
    for q,a in((6,14),(12,10),(18,8),(18.1,8),(19.4,7),(20.5,7),(27.5,14),(39,10),(40.5,8)):
        if q<=t<q+.6:k=max(k,a*(1-(t-q)/.6)**2)
    if 6<t<12:k=max(k,2.2)
    if k<.3:return im
    i=int(t*30);dx=k*np.sin(i*2.3);dy=k*np.cos(i*3.1);return cv2.warpAffine(im,np.float32([[1.03,0,-W*.015+dx],[0,1.03,-H*.015+dy]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
def make(i):
    t=i/FPS;im=None
    for q,(n,a,b,x,s) in enumerate(C):
        nx=C[q+1][3] if q+1<len(C) else 0
        if n!='END' and a-x/2-1e-6<=t<b+nx/2-1e-6:
            s0=a-x/2;f=frame(n,int(round((t-max(0,s0)+s)*FPS)))
            if im is None or x==0:im=f
            else:k=sm(0,x,t-s0);im=f if k>=1 else cv2.addWeighted(f,k,im,1-k,0)
    if im is None:im=np.zeros((H,W,3),np.uint8)
    im=shake(fx(im,t),t);br=sm(0,1.2,t)
    if 30.35<t<31:br=1-sm(30.35,30.75,t)
    if 38.2<t<39:br=1-sm(38.2,38.75,t)
    if br<1:im=cv2.convertScaleAbs(im,alpha=br)
    o=np.zeros((1080,W,3),np.uint8);o[132:948]=im
    collage.paint(o,t)
    if t>45:o=cv2.convertScaleAbs(o,alpha=1-sm(45,45.95,t))
    return o
if len(sys.argv)>1:
    for q in sorted(map(float,sys.argv[2:])):cv2.imwrite(f'{D}c_{q:05.2f}.jpg',cv2.resize(make(int(round(q*30))),(960,540),interpolation=cv2.INTER_AREA))
else:
    O='/home/claude/naiwa-tower/naiwa 11-20video/shenyuan-trailer-45s.mp4';ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-i',D+'music.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','320k','-movflags','+faststart','-t',str(DUR),D+'_out.mp4'],stdin=subprocess.PIPE)
    for i in range(N):ff.stdin.write(cv2.cvtColor(make(i),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();assert ff.wait()==0;import shutil;shutil.move(D+'_out.mp4',O);print(O)
