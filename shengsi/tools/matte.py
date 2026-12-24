"""12-24 用户给的三张图（白底或破透明底）抠干净 → img/v_pirate.webp、v_gdragon.webp、v_kdragon.webp。python3 tools/matte.py 海盗图 绿龙图 黑龙图"""
import sys,cv2,numpy as np,os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/')
def keep(al,mn=400):
    n,l,s,_=cv2.connectedComponentsWithStats((al>20).astype(np.uint8));al[(l>0)&(s[l,4]<mn)]=0;return al
def biggest(al):
    n,l,s,_=cv2.connectedComponentsWithStats((al>20).astype(np.uint8));k=1+np.argmax(s[1:,4]);al[l!=k]=0;return al
def white(f,lo,crop,seeds=()):
    a=cv2.imread(f)[:crop];h,w=a.shape[:2];q=a.astype(int);mn=q.min(2);sat=q.max(2)-mn
    bg=((mn>lo)&(sat<34)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(bg,connectivity=4)
    edge=set(np.unique(np.r_[l[0],l[:,0],l[:,-1],l[-1]]))|{l[y,x] for x,y in seeds};edge.discard(0)
    B=np.isin(l,list(edge)).astype(np.uint8)
    return a,B
def finish(a,B,name,e=2,H=760):
    fg=biggest(np.where(B>0,0,255).astype(np.uint8));fg=cv2.erode(fg,np.ones((3,3),np.uint8),iterations=e);al=cv2.GaussianBlur(fg,(0,0),1.1)
    # 边上一圈的颜色换成里面的，不留白边
    core=cv2.erode(fg,np.ones((3,3),np.uint8),iterations=3);d,lab=cv2.distanceTransformWithLabels(255-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(core>0);m=np.zeros(lab.max()+1,int);m[lab[ys,xs]]=np.arange(len(ys));c=a.copy();t=core==0;i=m[lab[t]];c[t]=a[ys[i],xs[i]]
    ys,xs=np.where(al>8);o=np.dstack([c,al])[ys.min():ys.max()+1,xs.min():xs.max()+1];k=H/o.shape[0];o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    o=cv2.copyMakeBorder(o,14,8,14,14,cv2.BORDER_CONSTANT);cv2.imwrite(O+name+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,95]);print(name,o.shape);v=np.full(o.shape[:2]+(3,),(150,60,150),np.uint8);r=o[...,3:]/255.;cv2.imwrite(f'/tmp/yz/{name}.jpg',(v*(1-r)+o[...,:3]*r).astype(np.uint8))
def thunder(f):
    """金色雷霆奶蛙：白底、手边一团淡蓝光。身体边上有一圈细线，从外往里吃到线为止"""
    a=cv2.imread(f);k=1900/max(a.shape[:2]);a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else a;q=a.astype(int);h,w=a.shape[:2];mn=q.min(2);sat=q.max(2)-mn;yy,xx=np.mgrid[:h,:w]
    pale=((mn>224)|((mn>150)&(q[...,0]-q[...,2]>=0)&(xx>w*.72)&(yy<h*.52))|((mn>150)&(sat<40)&(yy>h*.9))).astype(np.uint8)
    pale=cv2.erode(pale,np.ones((3,3),np.uint8));n,l,_,_=cv2.connectedComponentsWithStats(pale,connectivity=4);e=np.unique(np.r_[l[0],l[:,0],l[:,-1],l[-1]]);B=np.isin(l,e[e>0]).astype(np.uint8)
    B=cv2.dilate(B,np.ones((3,3),np.uint8))
    # 伸出去的手泡在蓝光里，颜色分不开，照轮廓手描的
    A=np.array([(380,520),(430,522),(500,480),(580,447),(680,428),(780,412),(850,395),(885,378),(890,330),(905,275),(930,235),(962,217),(985,228),(1003,268),(1050,220),(1120,140),(1170,85),(1200,73),(1222,92),(1218,122),(1250,88),(1285,75),(1310,95),(1312,130),(1345,124),(1364,145),(1362,180),(1338,222),(1370,217),(1384,240),(1370,285),(1310,335),(1250,390),(1190,460),(1130,520),(1050,555),(990,590),(900,660),(830,740),(720,820),(600,880),(480,930),(380,965),(230,1000),(200,960),(300,600)],float)/2.4+(1200,460)
    R=np.zeros_like(B);cv2.fillPoly(R,[np.int32(A*[w/1900,h/1801])],1);z=np.zeros_like(B);z[int(h*.26):int(h*.56),int(w*.715):]=1;B[(z>0)&(R==0)&(mn>120)&(yy<h*.475)]=1;B[R>0]=0
    return a,B
if __name__=='__main__' and sys.argv[1]=='thunder':
    a,B=thunder(sys.argv[2]);n,l,st,_=cv2.connectedComponentsWithStats(B,connectivity=4);B[(l>0)&(st[l,4]<1500)]=0;finish(a,B,'v_kthunder',2);sys.exit()
if __name__=='__main__':
    def big(m,k):
        n_,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=4);return np.isin(l,[i for i in range(1,n_) if st[i,4]>=k]).astype(np.uint8)
    p,g,d=sys.argv[1:4];K=np.ones((3,3),np.uint8)
    def eat(B,pale,n=400):
        """从背景往里吃：只吃 pale 的点，而且要连着"""
        n_,l,_,_=cv2.connectedComponentsWithStats(((B>0)|pale).astype(np.uint8),connectivity=4);k=np.unique(l[B>0]);return np.isin(l,k[k>0]).astype(np.uint8)
    a,B=white(p,205,1735);q=a.astype(int);mn=q.min(2);sat=q.max(2)-mn;yy=np.mgrid[:a.shape[0],:a.shape[1]][0]
    B|=((mn>140)&(sat<60)&(yy>1300)).astype(np.uint8);B=eat(B,(mn>120)&(sat<70)&(yy>1480));finish(a,B,'v_pirate')
    a=cv2.imread(g,-1);al=a[...,3].copy();al[1770:]=0;c=a[...,:3].copy();q=c.astype(int);mn=q.min(2);sat=q.max(2)-mn;yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];B=(al<200).astype(np.uint8)
    for P in([(50,580),(205,580),(245,690),(238,775),(190,785),(150,800),(100,770),(50,760)],[(0,1080),(128,1080),(138,1180),(165,1240),(235,1290),(235,1400),(0,1400)],[(1003,868),(1046,868),(1060,925),(1240,895),(1240,1050),(1140,1170),(1040,1168),(992,1120),(1004,1060),(1044,1000),(1040,960),(1000,900)],[(1110,740),(1180,740),(1180,810),(1110,810)]):cv2.fillPoly(B,[np.array(P)],1)
    B|=big((mn>150)&(sat<46)&((yy<350)|((xx>700)&(yy<1150))),110);B=cv2.dilate(B,K);pale=(mn>105)&(sat<48)
    for _ in range(18):B|=(cv2.dilate(B,K)&pale.astype(np.uint8))
    al=np.where(B>0,0,255).astype(np.uint8);al=cv2.morphologyEx(al,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));al=biggest(al)
    n,l,st,_=cv2.connectedComponentsWithStats((al==0).astype(np.uint8));al[(l>0)&(st[l,4]<1500)]=255;finish(c,(al==0).astype(np.uint8),'v_gdragon',2)
    a,B=white(d,196,1810);q=a.astype(int);mn=q.min(2);sat=q.max(2)-mn;yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];gr=a.mean(2).astype(np.float32);sd=np.sqrt(np.maximum(cv2.blur(gr*gr,(11,11))-cv2.blur(gr,(11,11))**2,0))
    B|=big((mn>218)&(((xx<215)&(yy<900))|((xx>1000)&((yy<480)|(yy>870)))),130)
    B|=big((mn>150)&(sat<95)&(yy>1450)&(sd<9),160)|big((mn>120)&(yy>1600),60)|big((mn>205)&(xx>1000)&(yy>870),20);B=eat(B,(mn>96)&(yy>1590)&(sd<8));al=np.where(B>0,0,255).astype(np.uint8);al=cv2.morphologyEx(al,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));finish(a,(al==0).astype(np.uint8),'v_kdragon')
