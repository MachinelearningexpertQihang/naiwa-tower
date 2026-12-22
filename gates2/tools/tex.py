"""地板 / 墙 / 岩石 / 流动底 的贴图（都能无缝拼接）→ img/t/*.webp"""
import numpy as np,cv2,os
from scipy.spatial import cKDTree
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));N=1024;R=np.random.default_rng(7)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
def fbm(b=1.8,lo=2,hi=400,seed=0,n=N):
    r=np.random.default_rng(seed);f=np.fft.fftfreq(n)*n;k=np.hypot(*np.meshgrid(f,f));k[0,0]=1;a=np.where((k>=lo)&(k<=hi),k**(-b),0);s=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*a).real;s=(s-s.mean())/s.std();return s.astype(np.float32)
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
blur=lambda a,s:cv2.GaussianBlur(np.pad(a,64,mode='wrap'),(0,0),s)[64:-64,64:-64]
def warp(a,dx,dy):return cv2.remap(a,((xx+dx)%N).astype(np.float32),((yy+dy)%N).astype(np.float32),cv2.INTER_NEAREST)
def normal(h,k):
    h=h.astype(np.float32)
    p=np.pad(h,2,mode='wrap');gx=cv2.Sobel(p,cv2.CV_32F,1,0,ksize=3)[2:-2,2:-2]*k/8;gy=cv2.Sobel(p,cv2.CV_32F,0,1,ksize=3)[2:-2,2:-2]*k/8;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return((n*.5+.5)*255).astype(np.uint8)
def rgb(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def save(n,a,q=86):cv2.imwrite(f'img/t/{n}.webp',cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,os.path.getsize(f'img/t/{n}.webp')//1024,'KB')
def voro(n,seed,relax=3):
    r=np.random.default_rng(seed);p=r.random((n,2))*N
    off=np.array([[i,j] for i in(-N,0,N) for j in(-N,0,N)])
    for _ in range(relax):
        q=(p[None]+off[:,None]).reshape(-1,2);g=np.dstack([xx[::8,::8],yy[::8,::8]]).reshape(-1,2);_,k=cKDTree(q).query(g);k0=k%n;pq=q[k];m=np.array([(g[k0==i]-(pq[k0==i]-p[i])).mean(0) if (k0==i).any() else p[i] for i in range(n)]);p=m%N
    q=(p[None]+off[:,None]).reshape(-1,2);g=np.dstack([xx+10*fbm(2,3,20,seed+1),yy+10*fbm(2,3,20,seed+2)]).reshape(-1,2);d,k=cKDTree(q).query(g,k=2);a,b=q[k[:,0]],q[k[:,1]];e=np.abs(((g-(a+b)/2)*(b-a)).sum(1)/np.linalg.norm(b-a,axis=1));return(k[:,0]%n).reshape(N,N),e.reshape(N,N).astype(np.float32)
def grid(rows,cols,seed,jit=.0,off=.5):
    """错缝砖：返回 编号、离边距离"""
    r=np.random.default_rng(seed);h=N/rows;row=(yy//h).astype(int);X=xx+(row%2)*off*N/cols;w=N/cols;c=np.floor(X/w).astype(int)%cols;dx=np.minimum(X%w,w-X%w);dy=np.minimum(yy%h,h-yy%h);return row*cols+c,np.minimum(dx,dy)
def rounded(d,r):return sm(0,r,d)
def var(idx,seed,s):v=np.random.default_rng(seed).normal(0,s,idx.max()+1).astype(np.float32);return v[idx]
def tone(col,v):return col[None,None]*(1+v[...,None])
def mix(a,b,t):return a*(1-t[...,None])+b*t[...,None]
f1,f2,f3=fbm(1.6,2,300,1),fbm(1.1,20,500,2),fbm(2,2,14,3)
crk=lambda s,w=.05:np.clip(1-np.abs(fbm(1.7,3,120,s))/w,0,1)
# 0 熔岩：玄武岩板，缝里透出岩浆
i,e=voro(26,11);h=rounded(e,15)*(1+.10*var(i,1,1))+f2*.035+f1*.05;c=tone(rgb('#7c6256'),var(i,2,.10)+f1*.05+f2*.045);c=mix(c,rgb('#a98468')[None,None],np.clip(f3*.22,0,.35));ck=crk(31)*rounded(e,30)*sm(.1,.9,f3);h-=ck*.35;c=mix(c,rgb('#2a1a18')[None,None],np.clip((1-rounded(e,11))*.9+ck*.7,0,1));c*=(.80+.20*rounded(e,34))[...,None]
hot=sm(.25,1.1,fbm(2,2,9,41));em=(1-sm(1.5,9,e))*hot;gl=(1-sm(0,34,e))*hot*.35;E=mix(rgb('#ff5a10')[None,None]*np.ones((N,N,1),np.float32),rgb('#ffd060')[None,None],1-sm(0,5,e))*np.clip(em+gl,0,1)[...,None]
save('f0',c);save('n0',normal(h,9),82);save('e0',E,80)
# 1 云上：青灰大理石 + 金线
i,e=grid(4,4,3,off=0);cx=np.abs((xx%256)-128);cy=np.abs((yy%256)-128);dm=np.abs(cx+cy-92);vn=np.clip(1-np.abs(fbm(1.9,2,60,51)+.5*f1)/.10,0,1)
c=tone(rgb('#9fb2c4'),var(i,5,.05)+f1*.03);inn=(cx+cy)<92;c=mix(c,rgb('#c9d4de')[None,None],inn*.75);c=mix(c,rgb('#e8eef4')[None,None],vn*.5);g=(1-sm(3,5,dm));g=np.maximum(g,(1-sm(2.5,4.5,np.abs(e-13))));c=mix(c,tone(rgb('#d9a93c'),f2*.10),g);c=mix(c,rgb('#4c5c70')[None,None],(1-sm(1,4,e))*.9);h=rounded(e,7)+g*.10+f2*.012;c*=(.86+.14*rounded(e,30))[...,None]
save('f1',c);save('n1',normal(h,7),82)
# 2 冰桥：冰砖 + 积雪
i,e=grid(6,4,8);h=rounded(e,12)*(1+.06*var(i,3,1))+f2*.02;c=tone(rgb('#7fb0d6'),var(i,9,.08)+f1*.05);ck=np.maximum(crk(61,.035),crk(62,.03)*.7);c=mix(c,rgb('#d8f0ff')[None,None],ck*.75);c=mix(c,rgb('#35628e')[None,None],(1-rounded(e,9))*.85);sn=sm(.35,1.0,fbm(1.9,2,90,63)+.5*(1-rounded(e,26)));c=mix(c,tone(rgb('#f2f8fd'),f2*.02),sn*.92);h=h*(1-sn*.6)+sn*(1.15+f1*.08);h-=ck*.12*(1-sn)
save('f2',c);save('n2',normal(h,8),82)
# 3 沼泽：木板栈道，钉子和青苔
ph=N/10;row=(yy//ph).astype(int);sh=np.random.default_rng(4).integers(0,N,10)[row];X=(xx+sh)%N;cl=(X//(N/2)).astype(int);dx=np.minimum(X%(N/2),N/2-X%(N/2));dy=np.minimum(yy%ph,ph-yy%ph);e=np.minimum(dx,dy);i=row*2+cl
gr=cv2.resize(fbm(1.2,2,500,71),(N*1,N));gr=cv2.GaussianBlur(np.pad(np.random.default_rng(5).standard_normal((N,N)).astype(np.float32),((0,0),(200,200)),mode='wrap'),(801,1),70)[:,200:-200];gr/=gr.std();w2=cv2.remap(gr,xx,((yy+5*fbm(2,2,10,72))%(N-1)).astype(np.float32),cv2.INTER_LINEAR);c=tone(rgb('#8a6b48'),var(i,6,.13)+w2*.10+f1*.04);h=rounded(e,8)*(1+.12*var(i,7,1))+w2*.07
for r in range(10):
    for k in range(2):
        for s in(22,N/2-22):
            for t in(.28,.72):
                px=(s+k*N/2-sh[int(r*ph+1),0])%N;py=(r+t)*ph;d=np.hypot(np.minimum(np.abs(xx-px),N-np.abs(xx-px)),yy-py);m=1-sm(5,7,d);c=mix(c,rgb('#3a3430')[None,None],m);h+=m*.35*(1-(d/8)**2).clip(0,1)
mo=sm(.5,1.2,fbm(1.8,2,120,73)+.45*(1-rounded(e,20)));c=mix(c,rgb('#1e1812')[None,None],(1-sm(1,6,e))*.95);c=mix(c,tone(rgb('#5f8038'),f2*.16),mo*.85);h+=mo*(.18+f2*.06)
save('f3',c);save('n3',normal(h,9),82)
# 4 魔王殿：暗紫花砖 + 金线菱形
i,e=grid(4,4,9,off=0);cx=np.abs((xx%256)-128);cy=np.abs((yy%256)-128);q=np.maximum(cx,cy);d2=np.abs(cx+cy-104);st=(np.minimum(cx,cy)<9)&(cx+cy<70);c=tone(rgb('#66506e'),var(i,8,.07)+f1*.05+f2*.03);c=mix(c,tone(rgb('#46304f'),f1*.05),(((xx//256+yy//256)%2)*.7).astype(np.float32));c=mix(c,rgb('#8a3a58')[None,None],((cx+cy)<98)*.5);g=np.maximum(1-sm(2.5,4.5,d2),blur(st.astype(np.float32),1.2)*.9);g=np.maximum(g,(1-sm(2,3.6,np.abs(e-11)))*.8);c=mix(c,tone(rgb('#c99a4a'),f2*.12),g);ck=crk(81,.03);c=mix(c,rgb('#1c1022')[None,None],np.clip((1-sm(1,5,e))*.95+ck*.5,0,1));h=rounded(e,8)+g*.12+f2*.02-ck*.15;c*=(.84+.16*rounded(e,30))[...,None]
save('f4',c);save('n4',normal(h,8),82)
# 墙砖、岩石（灰的，上色靠材质颜色）
i,e=grid(8,4,21);h=rounded(e,14)*(1+.14*var(i,1,1))+f2*.05+f1*.05-crk(91,.03)*.25;c=tone(rgb('#d6d2cc'),var(i,2,.09)+f1*.06+f2*.05);c*=(.42+.58*rounded(e,13))[...,None];c=mix(c,rgb('#7d8a6a')[None,None],sm(.9,1.8,f3)*.4);save('w',cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA));save('wn',cv2.resize(normal(h,10),(512,512),interpolation=cv2.INTER_AREA),82)
ri=-np.abs(fbm(1.7,2,200,95));h=ri*.6+f1*.35+f2*.05;c=tone(rgb('#cfcac6'),(h-h.mean())*.30+f2*.05);save('r',cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA));save('rn',cv2.resize(normal(h,11),(512,512),interpolation=cv2.INTER_AREA),82)
fl=np.clip(1-np.abs(fbm(1.8,2,60,99))/.9,0,1);fl2=(fbm(1.7,2,90,98)*.18+.5).clip(0,1);save('fl',cv2.resize(np.dstack([fl*255,fl2*255,(fbm(1.8,2,40,97)*.18+.5).clip(0,1)*255]),(512,512),interpolation=cv2.INTER_AREA),86)
# 木纹
w=np.clip(.5+gr*.16+f1*.04,0,1);save('wd',cv2.resize(tone(rgb('#c08a58'),(w-.5)*.9),(512,512),interpolation=cv2.INTER_AREA))
