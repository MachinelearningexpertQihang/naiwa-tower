"""图：角色缩小、首领做大做清楚、天体、地面纹理。python3 tools/art.py"""
import cv2,numpy as np,os,re,json
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));W=[cv2.IMWRITE_WEBP_QUALITY,86]
def trim(a):
    ys,xs=np.where(a[...,3]>10);return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
def put(src,n,m):
    a=cv2.imread(src,-1)
    if a.shape[2]==3:a=np.dstack([a,np.full(a.shape[:2],255,np.uint8)])
    a=trim(a);s=m/max(a.shape[:2])
    if s<1:a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'img/{n}.webp',a,W)
def king(src,n,h=1000):
    a=trim(cv2.imread(src,-1));s=h/max(a.shape[:2]);pm=a.astype(np.float32);al=pm[...,3:]/255;pm[...,:3]*=al
    b=cv2.resize(pm,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);A=np.clip(b[...,3]/255,0,1);c=b[...,:3]/np.maximum(A[...,None],.02);c=np.clip(c,0,255)
    bl=cv2.GaussianBlur(c,(0,0),2.2);c=np.clip(c+(c-bl)*.7,0,255);A=np.clip((cv2.GaussianBlur(A,(0,0),1.4)-.35)/.3,0,1)
    cv2.imwrite(f'img/{n}.webp',np.dstack([c,A*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
D=open('data.js',encoding='utf8').read()
for n in set(re.findall(r'\bi:"(\w+)"',D)):
    s=next((p for p in(f'../img/{n}.webp',f'../brawl/img/{n}.webp') if os.path.exists(p)),None);assert s,n;put(s,n,300)
for n in set(re.findall(r'\bs:"(\w+)"',D)):put(f'../planet/img/{n}.webp','s_'+n,300)
for n in set(re.findall(r'\bpr:"(\w+)"',D)):put(f'../planet/img/{n}.webp','p_'+n,360)
for n in set(re.findall(r'\bdisc:"(\w+)"',D)):put(f'../planet/img/{n}.webp','d_'+n,560)
for n in set(re.findall(r'\bking:"(\w+)"',D)):king('../brawl/img/king.webp' if n=='bx' else f'../img/{n}.webp','k_'+n)
put('../brawl/img/naiwa.webp','nw',420);put('../img/yjx.webp','yjx',300);put('../img/an.webp','an',300);king('../img/n4.webp','k_n4')
for i in range(4):cv2.imwrite(f'img/neb{i}.webp',cv2.imread(f'../planet/img/neb{i}.webp'),W)
# 地面：草、苔、土、沙混在一起，四边能接上
N=1024;rng=np.random.default_rng(5);fx=np.fft.fftfreq(N)[:,None];fy=np.fft.fftfreq(N)[None];f=np.hypot(fx,fy);f[0,0]=1
def noise(b,lo=0,hi=1):
    q=np.fft.fft2(rng.normal(size=(N,N)))*f**-b*((f>lo)&(f<hi));r=np.real(np.fft.ifft2(q));return (r-r.mean())/r.std()
a,b,c,d=noise(1.9,0,.03),noise(1.8,0,.03),noise(.7,.02),noise(1.3,.004)
sm=lambda x,l,h:np.clip((x-l)/(h-l),0,1)**2*(3-2*np.clip((x-l)/(h-l),0,1))
C=lambda r,g,b:np.array([b,g,r],np.float32);g=np.ones((N,N,3),np.float32)*C(96,132,92)
mix=lambda A,B,m:A*(1-m[...,None])+B*m[...,None]
g=mix(g,C(134,152,92),sm(a,-.2,1.2));g=mix(g,C(70,112,98),sm(-a,.1,1.4)*.9);g=mix(g,C(196,170,116),sm(b,.75,1.25));g=mix(g,C(166,138,98),sm(b,1.25,1.7)*.8);e=sm(b,.6,.82)*(1-sm(b,.82,1.05));g*=(1-.22*e)[...,None]
w=sm(-b,1.05,1.12);rim=sm(-b,.92,1.03)*(1-w);g=mix(g,C(206,196,150),rim*.7);g=mix(g,C(74,140,168),w);g=mix(g,C(120,190,206),w*sm(-b,1.0,1.18)*(1-sm(-b,1.18,1.6))*.6)
g*=(1+.055*c*(1-w)+.05*d)[...,None]
for _ in range(900):
    x,y=rng.integers(0,N,2)
    if w[y,x]<.1 and b[y,x]<.7:
        col=[C(240,226,150),C(238,170,190),C(226,232,240)][rng.integers(3)]
        for k in range(rng.integers(2,6)):cv2.circle(g,(int((x+rng.integers(-9,10))%N),int((y+rng.integers(-7,8))%N)),int(rng.integers(1,3)),col.tolist(),-1,cv2.LINE_AA)
cv2.imwrite('img/ground.webp',np.clip(g,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
print(sum(os.path.getsize('img/'+f) for f in os.listdir('img'))>>10,'KB',len(os.listdir('img')))

# 首领图去掉外面那圈白边（贴着外沿的白，往里最多吃掉 LIM 像素），再把边羽化一下
import cv2,numpy as np,glob
def peel(f,LIM=46):
    a=cv2.imread(f,-1);h,w=a.shape[:2];a=cv2.copyMakeBorder(a,2,2,2,2,cv2.BORDER_CONSTANT,value=(0,0,0,0));al=a[...,3];hsv=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2HSV);white=((hsv[...,2]>175)&(hsv[...,1]<62))|(al<200)
    white|=cv2.distanceTransform(cv2.copyMakeBorder((al>30).astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,3)[1:-1,1:-1]<13
    if 'bdragon2' in f: # 纯白的洞也掏掉
        pw=((hsv[...,2]>222)&(hsv[...,1]<40)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(pw,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)));al=al.copy()
        for i in range(1,n):
            cx,cy=st[i,0]+st[i,2]/2,st[i,1]+st[i,3]/2
            if st[i,4]>120 and not(300<cx<735 and cy<690):al[l==i]=0
    if 'lava' in f: # 左手边切剩的一块红底
        z=np.zeros((h+4,w+4),bool);z[600:770,:95]=1;al=al.copy();al[z&(a[...,2]>120)&(hsv[...,1]>70)]=0
    out=(al<30).astype(np.uint8);k=np.ones((3,3),np.uint8)
    for i in range(LIM):
        n=cv2.dilate(out,k)&(white.astype(np.uint8)|out)
        if (n==out).all():break
        out=n
    m=cv2.erode(1-out,k,iterations=2);n,l,st,_=cv2.connectedComponentsWithStats(m);
    for i in range(1,n):
        if st[i,4]<140:m[l==i]=0
    s=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1);a[...,3]=np.minimum(al,(np.clip(s*1.5-.35,0,1)*255)).astype(np.uint8);a=a[2:-2,2:-2];cv2.imwrite(f,a,[cv2.IMWRITE_WEBP_QUALITY,90])
if __name__=='__main__':
    for f in glob.glob('img/k_*.webp'):peel(f)
