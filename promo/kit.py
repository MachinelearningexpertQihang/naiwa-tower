"""横屏合成小工具：大字、贴图、取视频帧、写片段。画面 1920×1080 BGR uint8"""
import cv2,numpy as np,subprocess,os
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1920,1080,30;YL=(255,206,42);BK=(18,14,24);WH=(255,255,255)
FN='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';_f={}
def F(s):
    if s not in _f:_f[s]=ImageFont.truetype(FN,s,index=2)
    return _f[s]
_w={}
def word(t,s,fill=WH,st=0,stc=BK,slab=None,pad=0,sk=.14,sp=0,dep=0):
    """→ BGRA 预乘。slab：底下斜切色块；dep：立体厚度"""
    k=(t,s,fill,st,stc,slab,pad,sk,sp,dep)
    if k in _w:return _w[k]
    f=F(s);w=sum(f.getlength(c)+sp for c in t)-sp;m=st+pad+dep+8;ww,hh=int(w+m*2+s*.4),int(s*1.24+m*2);im=Image.new('RGBA',(ww,hh),(0,0,0,0));d=ImageDraw.Draw(im)
    if slab:d.rectangle((8,m-pad*.45+s*.08,w+m*2-8,hh-m+pad*.45-s*.02),fill=slab+(255,))
    for q in range(dep,-1,-1):
        x=m;c=stc if q else fill
        for ch in t:
            if st or q:d.text((x,m-s*.12+q),ch,font=f,fill=stc+(255,),stroke_width=st,stroke_fill=stc+(255,))
            x+=f.getlength(ch)+sp
    x=m
    for ch in t:d.text((x,m-s*.12),ch,font=f,fill=fill+(255,));x+=f.getlength(ch)+sp
    a=np.asarray(im).astype(np.float32);a=cv2.warpAffine(a*np.concatenate([np.repeat(a[...,3:]/255,3,2),np.ones_like(a[...,3:])],2),np.float32([[1,-sk,sk*hh],[0,1,0]]),(int(ww+sk*hh),hh));a=a[...,[2,1,0,3]].astype(np.uint8);_w[k]=a;return a
def put(c,s,cx,cy,z=1.,a=1.,rot=0,add=False):
    """s 预乘 BGRA，中心放在 cx,cy"""
    if a<=.01 or z<=.01:return c
    h,w=s.shape[:2]
    if abs(z-1)>.002 or rot:
        M=cv2.getRotationMatrix2D((w/2,h/2),rot,z);nw,nh=int(w*z*(1+abs(rot)/60)+4),int(h*z*(1+abs(rot)/20*w/h/4)+4);M[0,2]+=nw/2-w/2;M[1,2]+=nh/2-h/2;s=cv2.warpAffine(s,M,(nw,nh),flags=cv2.INTER_AREA if z<.6 else cv2.INTER_LINEAR);h,w=nh,nw
    x,y=int(round(cx-w/2)),int(round(cy-h/2));x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0:return c
    S=s[y0-y:y1-y,x0-x:x1-x];A=(S[...,3].astype(np.uint16)*int(a*256))>>8;R=c[y0:y1,x0:x1];ia=(255-A)[...,None].astype(np.uint16);R[:]=np.minimum(255,(R.astype(np.uint16)*ia+127)//255+((S[...,:3].astype(np.uint16)*int(a*256))>>8)).astype(np.uint8);return c
def cut(path,h=None):
    a=np.asarray(Image.open(path).convert('RGBA'));a=a[...,[2,1,0,3]].astype(np.float32);a[...,:3]*=a[...,3:]/255
    if h:a=cv2.resize(a,(round(a.shape[1]*h/a.shape[0]),h),interpolation=cv2.INTER_AREA)
    return a.astype(np.uint8)
def clip(path,t0,d,sp=1.):
    """读一段出来"""
    v=cv2.VideoCapture(path);n=round(d*FPS);want=[int(t0*FPS+i*sp) for i in range(n)];v.set(cv2.CAP_PROP_POS_FRAMES,want[0]);k=want[0]-1;o=[];fr=None
    for q in want:
        while k<q:
            ok,f=v.read()
            if not ok:break
            fr=f;k+=1
        o.append(fr)
    return o
def dim(c,y0,y1,k):
    """底部压暗给字"""
    g=np.linspace(1,k,y1-y0)[:,None,None];c[y0:y1]=(c[y0:y1]*g).astype(np.uint8);return c
pop=lambda u,o=.7:1+o*np.exp(-u*13)*np.cos(u*15) if u>=0 else 0
eo=lambda u:1-(1-min(1,max(0,u)))**3
def wipe(c,i,col=YL,n=9):
    """转场：斜的色带扫过去"""
    if i>=n:return c
    u=i/n;x=-500+u*(W+1500)
    for off,cl in((0,col),(260,BK)):
        p=np.int32([[x-off-240+200,0],[x-off+200,0],[x-off-0,H],[x-off-240,H]]);cv2.fillPoly(c,[p],cl[::-1],cv2.LINE_AA)
    if x<W:cv2.fillPoly(c,[np.int32([[x+190,0],[W+9,0],[W+9,H],[x-10,H]])],BK[::-1])
    return c
def write(path,frames,n):
    t=path[:-4]+'.t.mp4';p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_range=tv:out_color_matrix=bt709','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','30000',t],stdin=subprocess.PIPE);k=0
    for f in frames:p.stdin.write(cv2.cvtColor(f,cv2.COLOR_BGR2RGB).tobytes());k+=1
    p.stdin.close();assert p.wait()==0 and k==n,(path,k,n);os.replace(t,path)
