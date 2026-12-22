"""网球口播片合成：python3 film.py p（预览）| r（出片）。镜头 /tmp/tv/*.mp4，配音 /tmp/v/tn2.wav"""
import cv2,numpy as np,json,subprocess,sys,math,os
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920;T=json.load(open('/tmp/v/tn2.json'));END=T[-1][1]+1.25;FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';D=json.load(open('/tmp/tv/dur.json'))
cl=lambda x,a=0,b=1:max(a,min(b,x));eo=lambda x:1-(1-cl(x))**3;eb=lambda x:1+2.70158*(cl(x)-1)**3+1.70158*(cl(x)-1)**2
def text(t,sz,fill,st=0,sc=(16,34,56),pad=30):
    f=ImageFont.truetype(FB,sz,index=2);b=f.getbbox(t,stroke_width=st);im=Image.new('RGBA',(b[2]-b[0]+pad*2,b[3]-b[1]+pad*2),(0,0,0,0));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,font=f,fill=fill,stroke_width=st,stroke_fill=sc);a=np.array(im);return a[...,2::-1].copy(),a[...,3].copy()
def put(f,q,cx,cy,s=1,al=1,rot=0):
    im,m=q;h,w=im.shape[:2];M=cv2.getRotationMatrix2D((w/2,h/2),rot,s);R=int(math.hypot(w,h)*s/2)+2 if rot else 0;bw,bh=(2*R,2*R) if rot else (max(2,int(w*s)),max(2,int(h*s)));M[0,2]+=bw/2-w/2;M[1,2]+=bh/2-h/2;o=cv2.warpAffine(im,M,(bw,bh),flags=cv2.INTER_LINEAR);a=cv2.warpAffine(m,M,(bw,bh));x,y=int(cx-bw/2),int(cy-bh/2);x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+bw),min(H,y+bh)
    if x1<=x0 or y1<=y0:return
    A=(a[y0-y:y1-y,x0-x:x1-x].astype(np.float32)*al/255)[...,None];r=f[y0:y1,x0:x1];f[y0:y1,x0:x1]=(r*(1-A)+o[y0-y:y1-y,x0-x:x1-x]*A).astype(np.uint8)
def rr(p,w=820):
    im=cv2.imread(p);h=int(im.shape[0]*w/im.shape[1]);im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);m=Image.new('L',(w,h),0);ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),54,fill=255);b=Image.new('RGB',(w+24,h+24),(16,34,56));bm=Image.new('L',(w+24,h+24),0);ImageDraw.Draw(bm).rounded_rectangle((0,0,w+23,h+23),64,fill=255);b.paste(Image.fromarray(im[...,::-1]),(12,12),m);return np.array(b)[...,::-1].copy(),np.array(bm)
class Clip:
    def __init__(s,k):s.c=cv2.VideoCapture(f'/tmp/tv/{k}.mp4');s.n=int(s.c.get(7));s.i=-1;s.f=None
    def at(s,t):
        i=int(cl(t*30,0,s.n-1))
        if i<s.i:s.c.set(1,i);s.i=i-1
        while s.i<i:s.f=s.c.read()[1];s.i+=1
        return s.f.copy()
t0=[x[0] for x in T];C={}
clip=lambda k:C.setdefault(k,Clip(k))
# 镜头表：(开始, 结束, 名字, 放映速度)
def seq(a,b,L):
    tot=sum(d for _,d in L);k=(b-a)/tot;o=[];x=a
    for n,d in L:o.append((x,x+d*k,n));x+=d*k
    return o
SH=[(0,t0[1]-.08,'hero'),(t0[1]-.08,t0[2]-.08,'blender'),(t0[2]-.08,t0[3]-.08,'face')]+seq(t0[3]-.08,t0[4]-.08,[('rally',2.17),('drive',1.1),('slice',.95),('smash',1.87)])+seq(t0[4]-.08,t0[5]-.08,[('fire',1.5),('clone',1.4),('ice',1.3),('meteor',1.6)])+seq(t0[5]-.08,t0[6]-.08,[('c0',.5),('c1',.5),('c2',.5),('c3',.5),('c4',.7),('U:lad',1.15),('U:champ',1.05),('U:endless',.95)])+seq(t0[6]-.08,t0[7]-.08,[('shadow',2.9),('U:inv',1.45),('vs',1.3),('U:inv2',2.6)])+[(t0[7]-.08,END,'end')]
SUB=[["这个网球游戏","是我用最新的模型做的"],["奶蛙是拿 Blender","一点点捏出来的","你看这肚子"],["脸也能自己捏","颜色 眼睛 帽子","想多离谱就多离谱"],["但重点是 它真的很好玩","划一下就挥拍","抽球 切球","跳起来 扣杀！"],["能量攒满放大招","球会分身 会结冰","还能变成陨石砸下去"],["从村口的荷塘杯","一路打进世界锦标赛","四档难度 还有无尽擂台"],["还能跟朋友联机","把自己的影子发过去","不用同时在线 他就能跟你打","输了不服？再发回来"],["奶蛙网球","就问你接不接得住","B站搜 奶蛙游戏厅"]]
S=[]
for (a,b),q in zip(T,SUB):
    n=[len(x.replace(' ',''))+1 for x in q];x=a
    for i,(t,k) in enumerate(zip(q,n)):
        d=(b-a)*k/sum(n);w=sum(.55 if ord(c)<128 else 1 for c in t);S.append((x,x+d,text(t,int(min(94,960/max(6,w))),(255,255,255) if i%2==0 else (255,226,74),13)));x+=d
BIG={'fire':('奶爆重击',(255,120,50)),'clone':('分身球',(214,150,255)),'ice':('冰冻球',(150,232,255)),'meteor':('巨蛙陨石',(255,190,70)),'c0':('荷塘杯',(120,180,255)),'c1':('草地公开赛',(150,230,110)),'c2':('红土大师赛',(255,150,100)),'c3':('冰原邀请赛',(170,225,255)),'c4':('世界锦标赛',(255,222,70)),'drive':('抽球',(255,255,255)),'slice':('切球',(130,205,255)),'smash':('扣杀！',(255,222,70))}
BT={k:text(v[0],min(230,int(960/len(v[0]))),v[1],18) for k,v in BIG.items()}
CL=text('Claude Opus 5.6',112,(255,255,255),16);BL=text('Blender 建模',120,(255,160,58),16);UI={k:rr(f'/tmp/tv/u_{k}.jpg') for k in('champ','endless','inv','inv2')}
lad=[cv2.imread(f'/tmp/tv/u_lad{i}.jpg') for i in(0,1)];q0=text('B站 搜',84,(255,255,255));q1=text('奶蛙游戏厅',104,(24,44,66));TT=text('奶蛙网球',190,(255,255,255),22)
def frame(t):
    s=next((x for x in SH if x[0]<=t<x[1]),SH[-1]);a,b,k=s;u=t-a;d=b-a
    if k[:2]=='U:':
        n=k[2:];base=clip('c4' if n in('lad','champ') else 'c3' if n=='endless' else 'shadow' if n=='inv' else 'vs').at(.4+u*.2);f=cv2.resize(cv2.GaussianBlur(cv2.resize(base,(135,240)),(0,0),4),(W,H));f=cv2.convertScaleAbs(f,alpha=.55);e=eb(u/.28)
        if n=='lad':
            y=eo((u-.25)/.75);A=lad[0];B=lad[1];full=np.vstack([A[:1700],B[700:]]) if False else None;im=cv2.addWeighted(A,1-cl((y-.45)/.1),B,cl((y-.45)/.1),0);im2=(cv2.resize(im,(820,int(im.shape[0]*820/im.shape[1])),interpolation=cv2.INTER_AREA));mm=np.zeros(im2.shape[:2],np.uint8);cv2.rectangle(mm,(0,0),(im2.shape[1],im2.shape[0]),255,-1);put(f,(im2,mm),W/2,840-30*y,.6+.4*e)
        else:put(f,UI[n],W/2,840,.6+.4*e+.02*u,1,(1-e)*8*(1 if n!='inv2' else -1))
    else:
        c=clip(k);tt=u*(c.n/30)/d if k!='end' else u
        if k=='blender' and tt>3.5:tt=7.0-tt
        f=c.at(tt)
        z=1+.07*max(0,1-u/.2);f=f if z<1.002 else cv2.warpAffine(f,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H))
    if u<.1 and a>0:f=cv2.addWeighted(f,1,np.full_like(f,255),.55*(1-u/.1),0)
    if k in BT and u>.05:put(f,BT[k],W/2,360,.5+.5*eb((u-.05)/.2),1,-4)
    if k=='hero' and t>2.0:put(f,CL,W/2,330,.6+.4*eb((t-2.0)/.3),cl((t-2.0)/.1))
    if k=='blender' and u>.35 and u<2.7:put(f,BL,W/2,330,.6+.4*eb((u-.35)/.3),cl((2.7-u)/.15))
    if k=='end':
        put(f,TT,W/2,330,.5+.5*eb(u/.35));u2=t-S[-1][0]+.05
        if u2>0:
            y=int(H-470*eo(u2/.25));cv2.rectangle(f,(0,y),(W,H),(112,70,18),-1);x0,x1,h=100,980,78;cy=y+270
            for xx in(x0+h,x1-h):cv2.circle(f,(xx,cy),h,(255,255,255),-1,cv2.LINE_AA)
            cv2.rectangle(f,(x0+h,cy-h),(x1-h,cy+h),(255,255,255),-1);put(f,q0,W/2,y+112);cv2.circle(f,(x0+92,cy-7),25,(208,127,31),9,cv2.LINE_AA);cv2.line(f,(x0+110,cy+11),(x0+130,cy+31),(208,127,31),10,cv2.LINE_AA);m=q1[1].copy();m[:,int(m.shape[1]*cl((u2-.2)/.6)):]=0;put(f,(q1[0],m),W/2+40,cy)
    if t<S[-1][0]:
        for x0,x1,q in S:
            if x0<=t<x1:put(f,q,W/2,1560,.75+.25*eb((t-x0)/.15))
    return f
if __name__=='__main__':
    if sys.argv[1]=='p':
        q=[1,3.2,5.6,7.2,8.7,10,11.5,13,15,16.6,17.6,18.9,20.5,21.8,23.2,24.6,26,28.2,29.3,30.2,31,32.6,34.9,36.3,38.5,40.6,43.6,45];o=[cv2.resize(frame(t),(180,320),interpolation=cv2.INTER_AREA) for t in q if t<END];o+=[np.zeros_like(o[0])]*(28-len(o));cv2.imwrite('/tmp/tv/p.jpg',np.vstack([np.hstack(o[:14]),np.hstack(o[14:])]));print(END,SH)
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',f'/tmp/tv/x_{sys.argv[2]}.mp4'],stdin=subprocess.PIPE)
        n=int(END*30);h=n//2
        for i in (range(h) if sys.argv[2]=='a' else range(h,n)):p.stdin.write(frame(i/30).tobytes())
        p.stdin.close();assert p.wait()==0
