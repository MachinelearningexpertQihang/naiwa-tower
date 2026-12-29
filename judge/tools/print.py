"""把现场过一遍印刷：压成几层色、暗部上网点、错版一点红 → art/s/名字.webp"""
import cv2,json,os,sys,glob,numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/../art/';os.makedirs(D+'s',exist_ok=True);H=json.load(open(D+'hot.json'));tot=0
for f in sorted(glob.glob('/tmp/jd/s_*.png')):
    n=os.path.basename(f)[2:-4]
    if len(sys.argv)>1 and n not in sys.argv[1].split(','):continue
    a=cv2.imread(f).astype(np.float32)/255;h,w=a.shape[:2];ac=np.array([int(H[n]['c'][i:i+2],16) for i in(5,3,1)],np.float32)/255
    s=cv2.bilateralFilter(a,7,.12,5);L=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY);L=np.clip((L-.05)/.8,0,1)**.9
    q=np.clip(np.floor(L*6+.5)/6,0,1);q=cv2.GaussianBlur(q,(0,0),.7);k=(q+.06)/(L+.06);c=np.clip(s*np.clip(k,.6,1.6)[...,None],0,1)
    g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)[...,None];c=g+(c-g)*1.25
    tint=ac*(.35+q[...,None]*1.0);m=np.clip(1-q*1.5,0,1)[...,None];c=c*(1-m*.6)+tint*.55*m*.6+m*.02
    y,x=np.mgrid[:h,:w];u=(x+y)*.7071/6;v=(x-y)*.7071/6;d=np.hypot(u-np.round(u),v-np.round(v));dot=np.clip((.52-L)*1.05,0,.46);c*=1-.34*np.clip((dot-d)*6,0,1)[...,None]
    e=cv2.Canny((cv2.cvtColor(s,cv2.COLOR_BGR2GRAY)*255).astype(np.uint8),40,110);e=cv2.GaussianBlur(cv2.dilate(e,np.ones((2,2))).astype(np.float32)/255,(0,0),.8);c*=1-.62*e[...,None]
    c=np.dstack([c[...,0],c[...,1],np.roll(c[...,2],2,1)]);c+=np.random.default_rng(1).normal(0,.018,(h,w,1));r=np.hypot((x-w/2)/w,(y-h/2)/h);c*=(1-.5*np.clip(r-.3,0,1)**1.3*2)[...,None]
    o=cv2.resize((np.clip(c,0,1)*255).astype(np.uint8),(1280,640),interpolation=cv2.INTER_AREA);p=D+f's/{n}.webp';cv2.imwrite(p,o,[cv2.IMWRITE_WEBP_QUALITY,74]);tot+=os.path.getsize(p)
print(tot//1024,'KB')
