"""把现有的奶蛙原图切成能动的零件：去白边 → 按关节切开 → 切掉的地方补好 → 拼成一张图集。python3 tools/cut.py
P：每个零件 [多边形, 羽化像素]。body 是剩下的部分。fill：零件挪开后身体上要补画的范围（其余变透明）"""
import cv2,numpy as np,json,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));I='../'
D={
'nw':dict(src='promo/adventure/nw.png',s=720/2268,rim=0,parts=dict(
 legF=([(560,1400),(890,1400),(890,1540),(845,1740),(715,1960),(1000,2010),(1020,2150),(540,2125),(530,2030),(612,1980),(585,1760),(552,1620)],0),
 legN=([(178,1380),(540,1380),(532,1640),(470,1850),(345,2050),(560,2130),(575,2268),(150,2268),(180,2090),(248,2030),(205,1740)],0),
 armF=([(985,800),(1122,850),(1122,1100),(1080,1190),(1035,1180),(1036,1090),(1025,960),(1045,930)],2),
 armN=([(190,690),(300,610),(430,620),(484,690),(478,842),(530,850),(765,985),(890,945),(985,1050),(985,1165),(925,1215),(780,1165),(560,1140),(380,1080),(255,1000),(188,850)],3),
 jaw=([(735,244),(866,244),(845,275),(800,345),(760,330),(733,280)],3)),
 fill=dict(armF=[(880,760),(972,790),(1012,880),(1038,980),(1054,1080),(1060,1210),(880,1250)],armN='all',jaw='all'),bodycut=[(0,0),(1122,0),(1122,1420),(886,1540),(720,1612),(530,1640),(330,1590),(178,1556),(0,1400)]),
'keeper':dict(src='img/v_seakeeper.webp',s=1.25,rim=1,parts=dict(
 legF=([(236,400),(322,400),(322,480),(300,530),(372,580),(372,600),(248,600),(256,565),(278,535),(250,490),(236,450)],0),
 legN=([(88,400),(186,400),(178,462),(168,500),(166,535),(192,552),(186,566),(112,582),(40,580),(44,556),(128,530),(100,490),(90,450)],0),
 shield=([(392,196),(412,194),(432,222),(448,262),(440,345),(420,410),(388,446),(350,468),(322,452),(300,420),(290,365),(291,310),(304,262),(330,225),(360,205)],1),
 armN=([(20,300),(28,262),(55,252),(80,262),(86,290),(114,294),(126,330),(122,352),(110,374),(90,362),(60,350),(30,330)],1.5),
 jaw=([(137,101),(170,99),(210,99),(243,102),(262,120),(258,160),(225,182),(180,186),(148,170),(136,130)],6)),
 fill=dict(shield=[(270,190),(345,205),(332,260),(318,320),(306,380),(300,430),(270,440)],armN=[(74,230),(140,230),(140,400),(78,372)],jaw='all'),bodycut=[(0,0),(460,0),(460,430),(320,430),(240,452),(190,460),(150,450),(90,425),(0,400)]),
'proto':dict(src='img/v_proto.webp',s=1.25,rim=2,parts=dict(
 wing=([(318,150),(345,138),(370,150),(440,268),(400,262),(385,254),(350,232),(338,205)],1),
 armN=([(262,178),(300,166),(322,190),(331,232),(322,268),(298,296),(240,314),(180,326),(140,342),(118,332),(108,312),(110,292),(128,266),(150,266),(180,274),(243,240),(250,205)],2),
 jaw=([(142,80),(176,79),(192,88),(190,112),(165,114),(150,100)],3)),
 fill=dict(wing=[(300,130),(344,190),(356,240),(300,260)],armN='all',jaw='all'),bodycut=None)}
def derim(a,c0=150,n=60):
    """去掉贴纸白边和外圈深色描边：从透明处往里吃，只吃近白、灰和最外几像素，最多 26 像素"""
    h,w=a.shape[:2];rgb=a[...,:3].astype(int);out=a[...,3]<40;mn,mx=rgb.min(2),rgb.max(2);pale=(mn>c0)&(mx-mn<40);cur=out.copy();k=np.ones((3,3),np.uint8)
    cur=np.pad(cur,1,constant_values=True)
    P=np.pad(pale,1,constant_values=False)
    for i in range(n):
        g=cv2.dilate(cur.astype(np.uint8),k)>0;cur=cur|(g&(P if i>=6 else True))if i<6 else cur|(g&P)
    cur=cur[1:-1,1:-1];al=np.where(cur,0,255).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats((al>0).astype(np.uint8));al[(l>0)&(st[l,4]<120)]=0
    al=cv2.GaussianBlur(cv2.erode(al,np.ones((2,2),np.uint8)),(0,0),.8);b=a.copy();b[...,3]=np.minimum(a[...,3],al);return b
def pm(shape,pts,f):
    m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[np.int32(np.round(np.array(pts)))],255,cv2.LINE_AA);return cv2.GaussianBlur(m,(0,0),f) if f else m
J={}
for n,c in D.items():
    a=cv2.imread(I+c['src'],-1)
    if a.shape[2]==3 or a[...,3].min()>250:
        rgb=a[...,:3];h,w=rgb.shape[:2];m=np.zeros((h+2,w+2),np.uint8);q=rgb.copy()
        for p in((0,0),(w-1,0),(0,h-1),(w-1,h-1)):cv2.floodFill(q,m,p,0,(6,6,6),(6,6,6),4|cv2.FLOODFILL_MASK_ONLY|(255<<8))
        a=np.dstack([rgb,cv2.GaussianBlur(cv2.erode(255-m[1:-1,1:-1],np.ones((3,3))),(0,0),1)])
    s=c['s']
    if c['rim']:a=derim(a,*((150,60) if c['rim']==1 else (222,17)))
    a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC);h,w=a.shape[:2];S=lambda p:[(x*s,y*s) for x,y in p]
    body=a.copy();P={}
    for k,(p,f) in c['parts'].items():
        m=pm((h,w),S(p),f);q=a.copy();q[...,3]=(a[...,3].astype(int)*m//255).astype(np.uint8);P[k]=q
        if k in c['fill']:
            hard=cv2.dilate(pm((h,w),S(p),0),np.ones((5,5),np.uint8));miss=((hard>0)|(body[...,3]<200)).astype(np.uint8)*255;f2=c['fill'][k]
            fill=np.where(hard>0,255,0).astype(np.uint8) if f2=='all' else (np.minimum(hard,pm((h,w),S(f2),0)));reg=cv2.dilate(hard,np.ones((9,9),np.uint8));ip=cv2.inpaint(body[...,:3],np.where(hard>0,255,np.where(body[...,3]<160,255,0)).astype(np.uint8),7,cv2.INPAINT_TELEA);ip=np.clip(ip.astype(int)+(np.random.RandomState(1).normal(0,3 if n!='nw' else .8,(h,w,1))),0,255).astype(np.uint8)
            if k=='jaw':continue
            if n!='nw':# 补的地方要有皮肤纹理：从下面的肚皮借细节
                sh=(0,int((95 if n=='proto' else 60)*s)) if k!='shield' else (int(-70*s),0);src=body[...,:3].astype(np.float32);src=np.where((body[...,3:]>200)&(hard[...,None]==0),src,ip.astype(np.float32));d=src-cv2.GaussianBlur(src,(0,0),14);d=np.roll(d,(-sh[1],-sh[0]),(0,1));ip=np.clip(cv2.GaussianBlur(ip,(0,0),6)+d,0,255).astype(np.uint8)
            t=(hard>0);body[...,:3][t]=ip[t];inside=(a[...,3]>30)
            body[...,3]=np.where(t,np.minimum(fill,255) if f2!='all' else np.where(inside,255,0),body[...,3]).astype(np.uint8)
    if c['bodycut']:body[...,3]=(body[...,3].astype(int)*pm((h,w),S(c['bodycut']),1.2)//255).astype(np.uint8)
    P['body']=body;R={};X=Y=rh=0;W=1024;L=[]
    for k,q in sorted(P.items(),key=lambda t:-t[1].shape[0]):
        ys,xs=np.where(q[...,3]>4);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;L.append((k,q[y0:y1,x0:x1],x0,y0))
    L.sort(key=lambda t:-t[1].shape[0])
    for k,q,x0,y0 in L:
        if X+q.shape[1]+4>W:X=0;Y+=rh+4;rh=0
        R[k]=[int(X),int(Y),int(q.shape[1]),int(q.shape[0]),int(x0),int(y0)];X+=q.shape[1]+4;rh=max(rh,q.shape[0])
    A=np.zeros((Y+rh,W,4),np.uint8)
    for k,q,_,_ in L:r=R[k];A[r[1]:r[1]+r[3],r[0]:r[0]+r[2]]=q
    cv2.imwrite(f'assets/pup/{n}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,90]);J[n]=dict(w=w,h=h,s=s,W=W,H=A.shape[0],p=R);print(n,A.shape,os.path.getsize(f'assets/pup/{n}.webp')//1024,'KB')
    v=np.full((A.shape[0],W,3),(130,60,150),np.uint8);k=A[...,3:]/255.;cv2.imwrite(f'/tmp/yz/cut_{n}.png',(v*(1-k)+A[...,:3]*k).astype(np.uint8))
open('src/pupdata.js','w').write('/* tools/cut.py 生成，别手改 */\nconst PUPD='+json.dumps(J,separators=(',',':'))+';\n')
