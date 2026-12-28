"""图纸：手画的小图（tools/hand.txt）+ 我们自己的奶蛙家族图缩成豆子 → pat.js。python3 tools/pat.py [看图用的输出.png]"""
import numpy as np,json,os,sys,re
import math
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../..'
# 豆子的颜色：代号 名字 颜色
PAL='''a 雪白 fbfaf4
b 奶油 fdeec2
c 柠檬 ffe14a
d 奶蛙黄 f7bd2c
e 橙子 f7882a
f 珊瑚 fa6b57
g 番茄红 e02f35
h 酒红 97202f
i 樱花粉 fdc7d3
j 蜜桃粉 f993ae
k 玫红 e84a86
l 浅紫 cbb2ee
m 葡萄紫 8b58c2
n 茄子紫 4b2c74
o 天蓝 9fd8f7
p 海蓝 3c9be8
q 宝蓝 2456b8
r 夜蓝 1b2553
s 薄荷 a9ecc9
t 草绿 6cc64b
u 森林绿 27834a
v 墨绿 164a35
w 湖绿 27b6ab
x 杏仁 f3cfa2
y 焦糖 c98948
z 咖啡 8a5632
A 黑巧 4c2f22
B 浅灰 cdd0d4
C 石板灰 858b94
D 炭灰 454a53
E 黑色 1b1b20
F 苔黄 b5a53a
G 抹茶 b9d873
H 砖橘 c2562a'''.split('\n')
PAL=[l.split() for l in PAL];K=[p[0] for p in PAL];RGB=np.array([[int(p[2][i:i+2],16) for i in(0,2,4)] for p in PAL],float)
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92);x=c@np.array([[.4122,.2119,.0883],[.5363,.6807,.2817],[.0514,.1074,.6300]]);x=np.cbrt(x);return x@np.array([[.2105,1.9780,.0259],[.7936,-2.4286,.7828],[-.0041,.4506,-.8087]])
PL=lab(RGB)*np.array([1.0,1.35,1.35])
def near(c,keep=None):
    d=((lab(c)*np.array([1.,1.35,1.35]))[...,None,:]-PL)**2;d=d.sum(-1)
    if keep is not None:m=np.full(len(K),9.);m[keep]=0;d=d+m
    return d.argmin(-1)
def shrink(f,n,cols=9,er=0,sat=1.12,box=None,line=True):
    a=Image.open(f).convert('RGBA')
    if er:al=a.split()[3].filter(ImageFilter.MinFilter(er*2+1));a.putalpha(al)
    a=a.crop(a.getbbox() if not box else box);a=a.crop(a.split()[3].point(lambda v:255*(v>128)).getbbox());m=n-2 if line else n
    w,h=a.size;k=m/max(w,h);W,Hh=max(1,round(w*k)),max(1,round(h*k));S=8;b=np.asarray(a.resize((W*S,Hh*S),Image.LANCZOS),float);rgb=b[...,:3];g=rgb.mean(-1,keepdims=True);rgb=np.clip(g+(rgb-g)*sat,0,255);al=b[...,3]>128
    ix=near(rgb);cnt=np.zeros((Hh,W,len(K)))
    for i in range(len(K)):cnt[...,i]=((ix==i)&al).reshape(Hh,S,W,S).sum((1,3))
    cov=cnt.sum(-1)/(S*S);tot=cnt.sum((0,1))+cnt[...,[K.index('E'),K.index('D')]].sum()*0
    # 颜色一个个加，每次加最能减少误差的那种
    D=((PL[:,None]-PL[None])**2).sum(-1);keep=[int(tot.argmax())]
    while len(keep)<cols:
        cur=D[:,keep].min(1);best=[(tot*np.minimum(cur,D[:,j])).sum() for j in range(len(K))];j=int(np.argmin(best))
        if j in keep or (tot*cur).sum()-best[j]<tot.sum()*.00025:break
        keep.append(j)
    mp=np.array([keep[int(np.argmin(D[i,keep]))] for i in range(len(K))]);c2=np.zeros((Hh,W,len(K)))
    for i in range(len(K)):c2[...,mp[i]]+=cnt[...,i]*(1.9 if K[i] in 'EDrvAn' else 1)
    g=np.where(cov>.45,c2.argmax(-1),-1)
    for y in range(Hh):        # 孤零零一颗的杂色抹掉，深色的（眼睛）留着
        for x in range(W):
            v=g[y,x]
            if v<0 or K[v] in 'EDrA':continue
            nb=[g[yy,xx] for yy in range(max(0,y-1),min(Hh,y+2)) for xx in range(max(0,x-1),min(W,x+2)) if(yy,xx)!=(y,x) and g[yy,xx]>=0]
            if nb and nb.count(v)==0:g[y,x]=max(set(nb),key=nb.count)
    G=np.full((n,n),-1);oy=(n-Hh)//2 if not line else n-1-Hh;ox=(n-W)//2;G[oy:oy+Hh,ox:ox+W]=g
    if line:
        body=G>=0;e=np.zeros_like(body);e[1:]|=body[:-1];e[:-1]|=body[1:];e[:,1:]|=body[:,:-1];e[:,:-1]|=body[:,1:];e&=~body;L=PL[:,0]
        G[e]=K.index(line if isinstance(line,str) else 'A')
    return [''.join('.' if v<0 else K[v] for v in r) for r in G]
def trim(g):
    n=len(g);return g
P=[]
def add(id,nm,cat,g):P.append(dict(id=id,n=nm,c=cat,g=g))
cur=None
for l in open(H+'/hand.txt',encoding='utf8').read().split('\n'):
    if l.startswith('#'):cur=l[1:].split();P.append(dict(id=cur[0],n=cur[1],c=cur[2],g=[]))
    elif l.strip():P[-1]['g'].append(l.strip())
for p in P:w=max(map(len,p['g']));N=16;g=[r.ljust(w,'.') for r in p['g']];assert w<=N and len(g)<=N,p['id'];lx=(N-w)//2;ty=(N-len(g))//2;p['g']=['.'*N]*ty+['.'*lx+r+'.'*(N-w-lx) for r in g]+['.'*N]*(N-ty-len(g))
exec(open(H+'/zoo.py',encoding='utf8').read())
if __name__=='__main__':
    for p in P:
        assert all(set(r)<=set(K+['.']) and len(r)==len(p['g']) for r in p['g']),(p['id'],[r for r in p['g'] if not set(r)<=set(K+['.']) or len(r)!=len(p['g'])])
    open(H+'/../pat.js','w',encoding='utf8').write('/* tools/pat.py 生成 */const PAL='+json.dumps([[a,b,'#'+c] for a,b,c in PAL],ensure_ascii=False,separators=(',',':'))+',PAT='+json.dumps(P,ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(P),'张',[(p['n'],sum(c!='.' for r in p['g'] for c in r),len({c for r in p['g'] for c in r}-{'.'})) for p in P])
    if len(sys.argv)>1:
        s=300;c=6;W=Image.new('RGB',(c*(s+8),-(-len(P)//c)*(s+8)),(238,228,208));d=ImageDraw.Draw(W)
        for i,p in enumerate(P):
            x0,y0=i%c*(s+8),i//c*(s+8);q=s/len(p['g'])
            for y,r in enumerate(p['g']):
                for x,ch in enumerate(r):
                    if ch!='.':cx,cy=x0+x*q,y0+y*q;col=tuple(int(v) for v in RGB[K.index(ch)]);d.ellipse((cx,cy,cx+q,cy+q),fill=col);e=q*.36;d.ellipse((cx+e,cy+e,cx+q-e,cy+q-e),fill=tuple(int(v*.7) for v in col))
        W.save(sys.argv[1])
