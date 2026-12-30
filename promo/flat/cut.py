"""拼片：python3 cut.py 片名 p 秒 秒…（看图 → /tmp/ft/片名_c.jpg）｜ python3 cut.py 片名（出成片）
cut_片名.py 里写 DUR、OUT、MUS、CLIPS[(文件,起,止,从第几秒,怎么切进来,切多久)]、CAPS[(字,起,止,大小,y,样式)]"""
import cv2,numpy as np,subprocess,sys,os,importlib.util;from PIL import Image,ImageDraw,ImageFont
H0=os.path.dirname(os.path.abspath(__file__));F=sys.argv[1];sp=importlib.util.spec_from_file_location('c',f'{H0}/cut_{F}.py');M=importlib.util.module_from_spec(sp);sp.loader.exec_module(M)
W,H=1920,1080;sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/max(1e-6,b-a))))
cap={}
def grab(f,k):
    c=cap.get(f)
    if c is None or c[1]>k+1:c=cap[f]=[cv2.VideoCapture(f),0,None]
    if c[1]==k+1 and c[2] is not None:return c[2]
    while c[1]<=k:
        ok,im=c[0].read();c[1]+=1
        if ok:c[2]=im if im.shape[:2]==(H,W) else cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC)
        elif c[2] is None:raise SystemExit('读不出 '+f)
    return c[2]
# 碎墙：从 (cx,cy) 炸开的碎片
def shards(cx,cy,sd=4):
    r=np.random.default_rng(sd);P=[]
    rad=[0,130,300,540,860,1300,2100];n=[1,9,13,17,21,23,23];ring=[[(cx,cy)]]
    for a,k in zip(rad[1:],n[1:]):
        o=r.uniform(0,6.28);ring.append([(cx+a*(1+r.uniform(-.16,.16))*np.cos(o+i/k*6.283),cy+a*(1+r.uniform(-.16,.16))*np.sin(o+i/k*6.283)) for i in range(k)])
    pts=np.float32([p for q in ring for p in q]);s=cv2.Subdiv2D((-4000,-4000,10000,10000));[s.insert((float(x),float(y))) for x,y in pts]
    for t in s.getTriangleList():
        q=t.reshape(3,2)
        if np.abs(q).max()<3900 and q[:,0].max()>0 and q[:,0].min()<W and q[:,1].max()>0 and q[:,1].min()<H:P.append((q,q.mean(0),r.uniform(-1,1),r.uniform(.7,1.4),r.uniform(-1,1)))
    return P
SH={}
def burst(a,b,u,cx,cy):
    """a 的画面碎开飞走，露出 b。u 0..1"""
    k=(cx,cy);S=SH.setdefault(k,shards(cx,cy));o=b.copy()
    if u<=0:return a.copy()
    fl=(1-sm(0,.22,u))*.7
    if fl>0:o=cv2.addWeighted(o,1-fl*.5,np.full_like(o,(225,240,250)),fl*.5,0)
    for q,c,rt,v,w in sorted(S,key=lambda s:-np.hypot(*(s[1]-np.float32(k)))):
        d=c-np.float32(k);L=np.hypot(*d)+1;t0=min(.30,L/4200);t=max(0,(u-t0)/(1-t0))
        if t>=1:continue
        e=t**1.25;mv=d/L*(260+L*.9)*v*e*1.7+np.float32([0,900*t*t]);z=1+e*1.1*v;an=rt*2.2*e
        R=np.float32([[np.cos(an)*z,-np.sin(an)*z],[np.sin(an)*z*(1-.55*e*abs(w)),np.cos(an)*z*(1-.55*e*abs(w))]]);D=(q-c)@R.T+c+mv
        x0,y0=np.floor(D.min(0)).astype(int)-2;x1,y1=np.ceil(D.max(0)).astype(int)+2;X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1)
        if X1-X0<2 or Y1-Y0<2:continue
        m=cv2.getAffineTransform(np.float32(q),np.float32(D-[X0,Y0]));p=cv2.warpAffine(a,m,(X1-X0,Y1-Y0),borderMode=cv2.BORDER_REFLECT);ms=np.zeros((Y1-Y0,X1-X0),np.uint8);D2=np.int32((D-[X0,Y0])*8);cv2.fillConvexPoly(ms,D2,255,cv2.LINE_AA,3);p=cv2.convertScaleAbs(p,alpha=1-.35*e)
        cv2.polylines(p,[D2],True,(150,175,190),max(1,int(3*z)),cv2.LINE_AA,3)
        sh=cv2.GaussianBlur(ms,(0,0),14) if t>0 and u<.5 else None;roi=o[Y0:Y1,X0:X1]
        if sh is not None:roi[:]=(roi*(1-sh[...,None]/255*.35)).astype(np.uint8)
        al=ms.astype(np.float32)[...,None]/255*(1-sm(.72,1,t));roi[:]=(roi*(1-al)+p*al).astype(np.uint8)
    return o
FT={'mao':H0+'/../../well/tools/f/MaShanZheng-Regular.ttf','song':('/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc',2),'songb':('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',2),'hei':('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',2),'heib':('/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc',2)}
TC={}
def text(s,z,y,st,x=960):
    k=(s,z,y,json_(st),x)
    if k in TC:return TC[k]
    f=FT[st.get('f','mao')];f=ImageFont.truetype(f,z) if isinstance(f,str) else ImageFont.truetype(f[0],z,index=f[1]);sp=st.get('sp',0);w=[f.getlength(c)+sp for c in s];im=Image.new('L',(W,H));ot=Image.new('L',(W,H));d=ImageDraw.Draw(im);d2=ImageDraw.Draw(ot);X=x-(sum(w)-sp)/2 if st.get('al','c')=='c' else x
    for c,q in zip(s,w):
        d.text((X,y),c,font=f,fill=255,anchor='lm');d2.text((X,y),c,font=f,fill=255,anchor='lm',stroke_width=st.get('ow',0),stroke_fill=255);X+=q
    m=np.asarray(im,np.float32)/255;sh=np.clip(cv2.GaussianBlur(np.asarray(ot),(0,0),st.get('sb',14)).astype(np.float32)/255*st.get('sk',1.6),0,.8);o=np.asarray(ot,np.float32)/255 if st.get('ow') else None
    ys=np.where(sh.max(1)>.004)[0];a,b=ys[0],ys[-1]+1;TC[k]=(a,b,m[a:b,:,None],sh[a:b,:,None],None if o is None else o[a:b,:,None],np.float32(st.get('c',(210,232,240))),np.float32(st.get('oc',(20,20,26))));return TC[k]
import json;json_=lambda s:json.dumps(s,sort_keys=True)
def caps(o,t):
    for c in M.CAPS:
        s,a,b,z,y,st=c[:6]
        if not a<=t<b:continue
        k=sm(0,st.get('fi',.5),t-a)*sm(0,st.get('fo',.4),b-t);dy=int((1-sm(0,.6,t-a))*st.get('up',14));p,q,m,sh,ol,cc,oc=text(s,z,y,st,st.get('x',960));p2=min(H,p+dy);q2=min(H,q+dy);n=q2-p2;r=o[p2:q2].astype(np.float32);r*=1-sh[:n]*k
        if ol is not None:r=r*(1-ol[:n]*k)+oc*ol[:n]*k
        r=r*(1-m[:n]*k)+cc*m[:n]*k;o[p2:q2]=np.clip(r,0,255).astype(np.uint8)
def make(i):
    t=i/30;im=None
    for f,a,b,s,tr,d in M.CLIPS:
        if not a-1e-6<=t<b-1e-6:continue
        n=grab(f,max(0,int(round((t-a+s)*30))))
        if im is None or tr=='cut' or t-a>=d:im=n
        elif tr=='fade':im=cv2.addWeighted(n,sm(0,d,t-a),im,1-sm(0,d,t-a),0)
        elif isinstance(tr,tuple) and tr[0]=='burst':im=burst(im,n,(t-a)/d,tr[1],tr[2])
        elif tr=='white':u=(t-a)/d;im=cv2.addWeighted(n if u>.4 else im,1-max(0,1-abs(u-.4)/.4),np.full_like(n,245),max(0,1-abs(u-.4)/.4),0)
    im=np.zeros((H,W,3),np.uint8) if im is None else im.copy()
    im=getattr(M,'fx',lambda im,t:im)(im,t)
    k=getattr(M,'bright',lambda t:1)(t)
    if k<1:im=cv2.convertScaleAbs(im,alpha=max(0,k))
    caps(im,t);return im
if len(sys.argv)>2:
    q=[cv2.resize(make(int(round(float(x)*30))),(640,360),interpolation=cv2.INTER_AREA) for x in sorted(sys.argv[3:],key=float)]
    while len(q)%4:q.append(q[0]*0)
    cv2.imwrite(f'/tmp/ft/{F}_c.jpg',np.vstack([np.hstack(q[j:j+4]) for j in range(0,len(q),4)]))
else:
    O='/tmp/ft/'+F+'_out.mp4';ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-i',M.MUS,'-map','0:v','-map','1:a','-c:v','libx264','-crf','18','-maxrate','14M','-bufsize','24M','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-t',str(M.DUR),O],stdin=subprocess.PIPE)
    for i in range(int(M.DUR*30)):ff.stdin.write(make(i).tobytes())
    ff.stdin.close();assert ff.wait()==0;import shutil;out=os.path.normpath(f'{H0}/../../naiwa 11-20video/{M.OUT}');shutil.move(O,out);print(out,os.path.getsize(out)>>20,'MB')
