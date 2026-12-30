"""奶蛙立绘 → art/frogs.webp：全用原图，拆成 身子 / 近腿 / 远腿 / 手 几层来动。腿和胳膊不许再用代码画（用户 12-30 21:09）
原图：promo/adventure/nw.png（奶蛙）、brawl/img/shield.webp（盾卫，腿用奶蛙那双侧身的）"""
import cv2,numpy as np,sys,json
R='/home/claude/naiwa-tower/';HH=440
sys.argv=['x'];src=open(R+'kingdom/mock/sprites.py',encoding='utf8').read();exec(src[src.index('def clean'):src.index("for n,e in(")])
def bl(m,s):return cv2.GaussianBlur(m,(0,0),s)
def pol(sh,p,s=2):m=np.zeros(sh[:2],np.float32);cv2.fillPoly(m,[np.int32(p)],1,cv2.LINE_AA);return bl(m,s)
def spl(p,n=60):
    from scipy.interpolate import PchipInterpolator;x,y=zip(*p);X=np.linspace(x[0],x[-1],n);return list(zip(X,PchipInterpolator(x,y)(X)))
def light(a,rim=9,k=(.90,.86,.86)):     # 压暗一点贴进夜景，右上边一道暖光，左下暗下去
    H,W=a.shape[:2];al=a[...,3]/255.;c=a[...,:3].astype(np.float32)*np.array([k[2],k[1],k[0]],np.float32);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    c*=(.80+.26*np.clip(xx/W*.75+(1-yy/H)*.35,0,1))[...,None]
    s=np.zeros_like(al);d=rim;M=np.float32([[1,0,-d],[0,1,d*.55]]);s=np.clip(al-cv2.warpAffine(al.astype(np.float32),M,(W,H)),0,1);s=bl(s.astype(np.float32),rim*.45)*al
    c=c+(np.array([150,206,255],np.float32)-c)*(s*.55)[...,None];return np.dstack([np.clip(c,0,255),a[...,3].astype(np.float32)])
def lay(a,m):b=a.copy();b[...,3]=a[...,3]*np.clip(m,0,1);return b
P=lambda q:[(x/.7505,900+y/.7505) for x,y in q]
a=cv2.imread(R+'promo/adventure/nw.png',-1);a=light(a,16);H,W=a.shape[:2]
belly=spl([(60,380),(100,435),(140,474),(200,510),(280,537),(400,549),(500,536),(600,506),(665,464),(760,360)])
body=pol(a.shape,P([(-200,-1300)]+[(-200,380)]+belly+[(1100,360),(1100,-1300)]),3)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);sy=(yy-900)*.7505;sx=xx*.7505
near=pol(a.shape,P([(60,420),(300,440),(380,500),(402,549),(402,640),(415,860),(440,1100),(60,1100)]),3)*np.clip((sy-450)/70,0,1)
far=pol(a.shape,P([(404,500),(404,1100),(900,1100),(900,470)]),2)*(sy>470);
near*=1-pol(a.shape,P([(404,548),(404,960),(900,960),(900,400)]),1.5)*(sy<935)
fl=lay(a,far);fl[...,:3]*=(.80*np.where(sy<560,.86,1))[...,None]
hand=pol(a.shape,P([(585,72),(622,46),(662,41),(676,54),(668,72),(645,88),(668,108),(722,126),(729,150),(726,178),(706,196),(699,226),(676,232),(620,212),(588,198),(566,172),(556,120)]),3)
S={}
def add(n,im,box,k):
    x0,y0,x1,y1=box;c=im[y0:y1,x0:x1].copy();al=c[...,3:]/255;p=np.dstack([c[...,:3]*al,al*255]);w,h=int(round((x1-x0)*k)),int(round((y1-y0)*k));p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA);q=np.maximum(p[...,3:]/255,1e-3);S[n]=np.dstack([np.clip(p[...,:3]/q,0,255),p[...,3]])
k=HH/H;Y=lambda s:int(900+s/.7505);X=lambda s:int(s/.7505)
add('b',lay(a,body),(0,0,W,Y(560)),k);add('n',lay(a,near),(X(120),Y(440),X(430),H),k);add('f',fl,(X(395),Y(460),X(770),Y(935)),k);add('h',lay(a,hand),(X(545),Y(30),X(740),Y(242)),k)
s=cv2.imread(R+'brawl/img/shield.webp',-1);s[...,3]=(bl(cv2.erode(cv2.copyMakeBorder((s[...,3]>128).astype(np.uint8),12,12,12,12,cv2.BORDER_CONSTANT),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23)))[12:-12,12:-12].astype(np.float32),1)*255).astype(np.uint8);s=s[2:778];s=light(s,6,(.92,.88,.88));h,w=s.shape[:2];Q=lambda q:[((x-860)/2,378+y/2) for x,y in q]
cut=pol(s.shape,Q([(1062,250),(1092,226),(1125,268),(1200,322),(1290,354),(1372,362),(1402,408),(1470,455),(1562,474),(1640,452),(1760,360),(1860,800),(860,800),(860,420),(1040,420)]),1.2);s=lay(s,1-cut);add('s',s,(0,0,w,640),HH/h)
W0=0;pos={};row=[];x=0
for n,im in S.items():pos[n]=[x,0,im.shape[1],im.shape[0]];x+=im.shape[1]+6
A=np.zeros((max(i.shape[0] for i in S.values()),x,4),np.float32)
for n,im in S.items():q=pos[n];A[:q[3],q[0]:q[0]+q[2]]=im
# 刚来的流浪者：灰一点
G=A.copy();g=(G[...,:3]@np.array([.114,.587,.299]))[...,None];G[...,:3]=g*np.array([1.0,.90,.92])*.72+G[...,:3]*.13
A=np.vstack([A,np.zeros((6,x,4)),G]).astype(np.uint8);cv2.imwrite(R+'kingdom/art/frogs.webp',A,[cv2.IMWRITE_WEBP_QUALITY,93])
print(A.shape,json.dumps(pos),'gy',A.shape[0]//2+3,'near0',X(120)*k,Y(440)*k,'far0',X(395)*k,Y(460)*k,'hand0',X(545)*k,Y(30)*k,'W',W*k,'sW',w*HH/h);b=A[...,3:]/255.;cv2.imwrite('/tmp/kg/at.png',(A[...,:3]*b+np.array([120,70,90])*(1-b)).astype(np.uint8))
