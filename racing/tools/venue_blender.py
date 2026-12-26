"""每个赛场自己的景物（1.2.0，用户 12-26：每个地图的建模需要更细致）→ vmesh.js。PYTHONPATH=/tmp/bl python3 tools/venue_blender.py [只做哪几件]
单位是米，正面朝 -y，立在原点"""
import os,sys
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'props_blender.py'),encoding='utf8').read();exec(_s[:_s.index('# ======== 看台一段')]);exec(_s[_s.index('def mix_h'):_s.index('for i in range(11):\n    x=x0+i*st')]);exec(_s[_s.index('def lf(a,b'):_s.index("p=P();trunk(p,[(0,0,-.05),(.03,0,.35)")])
T=math.tau;cs=math.cos;sn=math.sin;ONLY=[a for a in sys.argv[1:] if a!='look'];JOB={}
def job(f):JOB[f.__name__]=f;return f
def tiles(p,x0,x1,y0,z0,y1,z1,c,n=8,m=18,th=.07):
    """一面坡：一片一片的瓦"""
    for i in range(n):
        a=i/n;b=(i+1)/n
        for k in range(m):
            x=x0+(x1-x0)*(k+.5+(.25 if i%2 else -.25))/m;q=random.random();cc=(lambda v,q=q:mix(lin(c),lin(mix_h(mix_h(c))),q*.8));A=Vector((x,y0+(y1-y0)*a,z0+(z1-z0)*a));B=Vector((x,y0+(y1-y0)*b,z0+(z1-z0)*b));d=B-A;ang=math.atan2(d.z,d.y);p.box((A+B)/2+Vector((0,0,.03)),((x1-x0)/m*.93,d.length*1.12,th),cc,RX(ang))
def tent(p,c,w,h,col,z0=2.3,skirt=.5):
    x,y=c
    for s in((-1,-1),(1,-1),(1,1),(-1,1)):p.cyl((x+s[0]*w,y+s[1]*w,0),(x+s[0]*w,y+s[1]*w,z0),.05,W,n=6)
    n=6;pr=None
    for j in range(n+1):
        t=j/n;r=w*1.04*(1-t)**1.35+.05;z=z0+h*t;R=[(x+r*a,y+r*b,z) for a,b in((-1,-1),(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0))]
        if pr:
            for k in range(8):p.poly([pr[k],pr[(k+1)%8],R[(k+1)%8],R[k]],col if k%2==0 else W)
        pr=R
    for sgn in range(4):
        for k in range(8):
            u=-1+2*k/8;v=u+.25;f=[(u,-1,v,-1),(1,u,1,v),(-u,1,-v,1),(-1,-u,-1,-v)][sgn];a,b,c_,d=[q*w*1.04 for q in f];p.poly([(x+a,y+b,z0),(x+c_,y+d,z0),(x+c_,y+d,z0-skirt*.6),(x+(a+c_)/2,y+(b+d)/2,z0-skirt),(x+a,y+b,z0-skirt*.6)],col if k%2 else W,1)
    p.cyl((x,y,z0+h),(x,y,z0+h+.9),.03,W,n=5);p.poly([(x,y,z0+h+.9),(x+.8,y,z0+h+.72),(x,y,z0+h+.5)],col,1)
def frog(p,o,k,col,belly=None,eye=1,hat=0):
    """雕像用的奶蛙：梨形身子、圆锥腿、小胳膊、侧脸短嘴"""
    ox,oy,oz=o;at=(ox,oy,oz);c=col;b=belly or col;V=lambda x,y,z:(ox+x*k,oy+y*k,oz+z*k)
    pr=[(.0,.50),(.30,.52),(.43,.66),(.485,.85),(.48,1.02),(.43,1.2),(.355,1.36),(.285,1.52),(.245,1.66),(.24,1.78),(.215,1.9),(.14,2.0),(.0,2.04)];p.lathe([(r*k,z*k) for r,z in pr],20,c,at);p.ball(V(0,-.16,1.80),.20*k,c,(.95,1.0,.62))
    if belly:p.ball(V(0,-.12,1.02),.42*k,b,(.95,1,1.12))
    for s in(-1,1):
        p.cyl(V(s*.2,0,.62),V(s*.23,0,.10),.17*k,c,.10*k,n=12);p.ball(V(s*.24,-.08,.06),.15*k,c,(1,1.5,.5));p.cyl(V(s*.32,0,1.30),V(s*.50,-.10,1.05),.12*k,c,.10*k,n=10);p.cyl(V(s*.50,-.10,1.05),V(s*.30,-.42,.98),.10*k,c,.075*k,n=10);p.ball(V(s*.26,-.47,.98),.09*k,c,(1.2,.8,1))
        if eye:p.ball(V(s*.13,-.215,1.885),.062*k,0x9cc48a if belly else mix_h(c),(1,.55,1));p.ball(V(s*.13,-.245,1.885),.034*k,0x14120f,(1,.5,1))
    p.box(V(0,-.352,1.775),(.16*k,.02*k,.014*k),0x3a1c10)
def frog(p,o,k,col,belly=None,eye=1,hat=0):
    """雕像、开镜头车的都用这只坐着的猫（1.3.1 起，原来是奶蛙）"""
    ox,oy,oz=o;at=(ox,oy,oz);c=col;b=belly or col;V=lambda x,y,z:(ox+x*k,oy+y*k,oz+z*k)
    p.lathe([(r*k,z*k) for r,z in [(.0,.0),(.42,.03),(.47,.25),(.44,.55),(.36,.85),(.27,1.12),(.2,1.3),(.0,1.36)]],20,c,at);p.ball(V(0,-.16,.68),.27*k,b,(.9,.9,1.5));catH(p,V(0,-.06,1.60),k,c,b,eye)
    for s in(-1,1):p.cyl(V(s*.14,-.26,.95),V(s*.15,-.40,.08),.10*k,c,.085*k,n=10);p.ball(V(s*.15,-.45,.06),.11*k,b,(1,1.25,.6));p.ball(V(s*.36,-.10,.22),.25*k,c,(.8,1.25,.95));p.ball(V(s*.40,-.40,.06),.11*k,b,(1,1.3,.6))
    P0=[(.30,.30,.10),(.62,.10,.10),(.66,-.28,.12),(.42,-.52,.10)];[p.cyl(V(*P0[i]),V(*P0[i+1]),.08*k,c,.075*k,n=9) for i in range(3)];p.ball(V(*P0[3]),.085*k,b)
def catH(p,o,k,c,b,eye=1,sub=2):
    x,y,z=o;p.ball(o,.36*k,c,(1.08,.94,.92),sub);p.ball((x,y-.27*k,z-.11*k),.145*k,b,(1.25,.7,.8),max(1,sub-1))
    for s in(-1,1):p.cyl((x+s*.20*k,y,z+.20*k),(x+s*.27*k,y-.01*k,z+.52*k),.135*k,c,.012*k,n=6 if sub>1 else 4);p.cyl((x+s*.20*k,y-.075*k,z+.24*k),(x+s*.258*k,y-.075*k,z+.45*k),.075*k,0xe89a94,.01*k,n=5 if sub>1 else 3)
    if eye:[(p.ball((x+s*.145*k,y-.292*k,z+.045*k),.062*k,0x8fc05a,(1.15,.5,.8),1),p.ball((x+s*.145*k,y-.322*k,z+.045*k),.034*k,0x14120f,(.8,.5,1.3),1)) for s in(-1,1)]
    p.ball((x,y-.385*k,z-.055*k),.030*k,0xd87a78,(1.3,.6,.8),1)
def flowers(p,L,cols,r=.05):
    for i,(x,y,z) in enumerate(L):
        c=cols[i%len(cols)]
        a=i*1.3;p.poly([(x+cs(a+k*.785)*r*(2.1 if k%2==0 else .9),y+sn(a+k*.785)*r*(2.1 if k%2==0 else .9),z+(.0 if k%2==0 else r*.5)) for k in range(8)],c);p.poly([(x+cs(k*2.094)*r*.6,y+sn(k*2.094)*r*.6,z+r*.62) for k in range(3)],0xf6c23a)
# ---------------- 哪儿都用得上
@job
def v_tent():
    p=P();tent(p,(0,0),2.2,2.0,RED);p.box((0,-1.7,.55),(3.4,.7,1.1),W,bev=.04);p.box((0,-2.08,.6),(3.1,.05,.7),0x2b4f8c);p.box((0,-1.7,1.13),(3.6,.9,.08),WOOD);[p.lathe([(.0,0),(.09,0),(.11,.18),(.03,.20),(.03,.34),(.0,.34)],8,[0xe05a3a,0x4a9a5a,0xf0c03a][i%3],(-1.3+i*.45,-1.7,1.17)) for i in range(7)];done(p,'v_tent',1.6)
@job
def v_flowerbed():
    p=P();n=28;p.lathe([(2.3,0),(2.3,.34),(2.05,.34),(2.05,.24)],n,grain(0xc8bca8,0xe6dccb,(3,3,3)));p.lathe([(2.05,.24),(1.4,.42),(.7,.66),(.0,.72)],n,0x5a3a22);L=[]
    for r,z,m,cc in((1.86,.36,26,0),(1.45,.52,20,1),(1.0,.70,14,2),(.52,.82,8,3)):
        for i in range(m):a=i/m*T;p.ball((cs(a)*r,sn(a)*r,z-.08),.13,0x5a9438,(1,1,.8),0);flowers(p,[(cs(a)*r,sn(a)*r,z+.06)],[[0xe8443a],[0xffffff],[0xf5c22e],[0xe85a9a]][cc],.055)
    p.lathe([(.28,.7),(.20,.8),(.14,1.3),(.40,1.5),(.44,1.62),(.0,1.60)],16,STONE);clump(p,[((0,0,1.85),.42)],0x3f7a30,0xa8d060,1.5,.8);done(p,'v_flowerbed',.8)
@job
def v_cam():   # 转播摇臂和机位
    p=P();p.box((0,0,.45),(1.8,2.4,.5),DK,bev=.08);[p.cyl((s*.95,y,.32),(s*1.15,y,.32),.32,0x222226,n=16) for s in(-1,1) for y in(-.8,.8)];p.cyl((0,0,.7),(0,0,2.3),.13,0xd8dce4);p.cyl((0,1.9,1.7),(0,-4.2,4.6),.09,0xf0c03a);p.cyl((0,1.9,1.95),(0,-4.2,4.72),.04,W);p.box((0,2.1,1.6),(.7,.5,.6),DK,bev=.05);p.box((0,-4.4,4.4),(.34,.62,.36),DK,bev=.05);p.cyl((0,-4.72,4.4),(0,-4.98,4.4),.12,0x15151a,.15,n=14);frog(p,(0,.75,.70),.62,0xf2cc58,0xe0bf8b);done(p,'v_cam',1)
@job
def v_arch():  # 横跨外道的彩旗门
    p=P()
    for s in(-1,1):p.box((s*4.2,0,.3),(1.1,1.1,.6),STONE,bev=.08);p.cyl((s*4.2,0,.6),(s*4.2,0,6.0),.20,W,n=14);[p.cyl((s*4.2,0,1+i*1.0),(s*4.2,0,1.5+i*1.0),.207,RED,n=14) for i in range(5)];p.ball((s*4.2,0,6.25),.30,GOLD)
    p.box((0,0,5.3),(8.2,.35,1.15),0x2b4f8c,bev=.06);p.box((0,-.2,5.3),(7.9,.05,.95),RED);[p.box((-3.3+i*.95,-.24,5.3),(.55,.03,.55),GOLD if i%2 else W,RY(.785)) for i in range(8)]
    for i in range(16):x=-3.9+i*.52;p.poly([(x,0,4.7),(x+.46,0,4.7),(x+.23,0,4.15-.1*(i%2))],[RED,GOLD,0x3a8ad0,W][i%4],1)
    done(p,'v_arch',1.4)
@job
def v_topiary():   # 剪成马的树
    p=P();g=lf(0x2f6428,0x9ccc58,.8,2.6);p.box((0,0,.3),(2.6,1.2,.6),STONE,bev=.08);p.box((0,0,.62),(2.3,.95,.1),0x5a3a22)
    for c,r,s in(((0,0,1.75),.62,(1.5,.85,.95)),((.62,0,1.80),.52,(1,.9,1.05)),((-.62,0,1.80),.56,(1,.9,1.05)),((-1.0,0,2.35),.36,(.8,.75,1.3)),((-1.22,0,2.80),.30,(.8,.7,1.0)),((-1.55,0,2.72),.22,(1.5,.75,.8)),((1.15,0,1.75),.18,(.8,.7,1.9))):p.ball(c,r,g,s,3,.20,5)
    for x in(-.75,-.45,.55,.82):[p.ball((x,(.22 if x in(-.75,.55) else -.22),.80+i*.22),.17,g,sub=2,rough=.2,fr=5) for i in range(4)]
    for s in(-.1,.1):p.cyl((-1.15,s,3.0),(-1.12,s,3.28),.07,g,.01,n=6)
    done(p,'v_topiary',.8)
# ---------------- 荷塘草场
@job
def v_gazebo():
    p=P();n=8;R=2.6;p.lathe([(R+.6,0),(R+.6,.35),(R+.3,.35),(R+.3,.6),(0,.6)],8,grain(0xc8c0b0,0xe4dccc,(2,2,3)),sm=False)
    for i in range(n):
        a=(i+.5)/n*T;b=(i+1.5)/n*T;x,y=cs(a)*R,sn(a)*R;X,Y=cs(b)*R,sn(b)*R;p.cyl((x,y,.6),(x,y,3.6),.12,0xb8402e,n=10);p.ball((x,y,.68),.19,STONE,(1,1,.6),1);p.cyl((x,y,3.35),(X,Y,3.35),.09,0x2f7a5a,n=6);p.cyl((x,y,3.05),(X,Y,3.05),.05,GOLD,n=6)
        if i!=5:p.cyl((x,y,1.35),(X,Y,1.35),.06,0xb8402e,n=6);[p.cyl((x+(X-x)*t,y+(Y-y)*t,.6),(x+(X-x)*t,y+(Y-y)*t,1.35),.03,0xb8402e,n=5) for t in(.2,.4,.6,.8)]
    for z0,R0,R1,h in((3.55,3.7,1.3,1.35),(5.2,2.2,.12,1.7)):
        pr=None
        for j in range(9):
            t=j/8;r=R0*(1-t)+R1*t-.42*(R0-R1)*sn(t*math.pi)*.5;z=z0+h*t**1.35;ring=[(cs((k+.5)/n*T)*r*(1+.0*k),sn((k+.5)/n*T)*r,z+(.28*(1-t)**6)) for k in range(n)]
            if pr:
                for k in range(n):
                    A,B,C,D=map(Vector,(pr[k],pr[(k+1)%n],ring[(k+1)%n],ring[k]));m=5
                    for q in range(m):u=q/m;v=(q+1)/m;p.poly([A.lerp(B,u),A.lerp(B,v),D.lerp(C,v),D.lerp(C,u)],0x2f6a58 if (q+j)%2 else 0x3f8a70)
            pr=ring
        p.poly([(cs((k+.5)/n*T)*R0,sn((k+.5)/n*T)*R0,z0+.02) for k in range(n)][::-1],0x7a4a30)
        for k in range(n):a=(k+.5)/n*T;p.ball((cs(a)*(R0+.06),sn(a)*(R0+.06),z0+.32),.10,GOLD,sub=1)
    p.lathe([(1.25,4.75),(1.25,5.3)],8,0xb8402e);p.lathe([(.14,6.8),(.30,7.0),(.16,7.2),(.20,7.4),(.0,7.8)],10,GOLD);done(p,'v_gazebo',2)
@job
def v_bridge():
    p=P();n=26;L=11
    f=lambda t:1.7*sn(t*math.pi)
    for i in range(n):a=i/n;b=(i+1)/n;x=-L/2+L*a;X=-L/2+L*b;p.box(((x+X)/2,0,(f(a)+f(b))/2+.25),((X-x)*1.02,2.0,.16),grain(0x9a6238,0xc48a58,(9,2,2)),RY(-math.atan2(f(b)-f(a),X-x)));[p.cyl((x,s*.95,f(a)-.05+.1),(X,s*.95,f(b)+.05),.16,0xb8402e,n=6) for s in(-1,1)];[p.cyl((x,s*1.0,f(a)+1.25),(X,s*1.0,f(b)+1.25),.06,0xb8402e,n=6) for s in(-1,1)]
    for i in range(0,n+1,2):
        for s in(-1,1):a=i/n;x=-L/2+L*a;p.box((x,s*1.0,f(a)+.75),(.13,.13,1.15),0xb8402e);p.ball((x,s*1.0,f(a)+1.42),.11,GOLD,sub=1)
    for s in(-1,1):p.cyl((s*2.2,0,-.5),(s*2.2,0,1.5),.28,STONE,n=10)
    done(p,'v_bridge',1.2)
def lotus(p,x,y,z,s,c=0xff9ab8,op=1):
    for ring,(m,l,up) in enumerate(((7,.42,.10),(6,.36,.28),(5,.26,.42))):
        for i in range(m):
            a=i/m*T+ring*.4;d=Vector((cs(a),sn(a),0));q=Vector((-d.y,d.x,0));o=Vector((x,y,z));m1=o+(d*l*.55*op+Vector((0,0,up*.6)))*s;e=o+(d*l*op+Vector((0,0,up+.10)))*s;p.poly([o,m1-q*.12*s,e,m1+q*.12*s],lambda v,z=z:mix(lin(c),lin(0xffffff),1-(v.z-z)/(.5*s)),1)
    p.cyl((x,y,z+.02),(x,y,z+.18*s),.05*s,0xf0d050,.09*s,n=10)
@job
def v_lotus():
    p=P()
    for i in range(15):
        a=i*2.4;r=.55*math.sqrt(i);x,y=cs(a)*r,sn(a)*r;R=.42+.16*sn(i*2.1);z=.05 if i%3 else .55+.25*sn(i);nn=16;C=(x,y,z-.06)
        if i%3==0:p.cyl((x,y,-.2),(x,y,z),.03,0x4a7a3a,n=5)
        V=[(x+cs(k/nn*T+.25)*R,y+sn(k/nn*T+.25)*R,z+.03*sn(k*2.2)) for k in range(nn+(1 if i%3==0 else 0))]
        for k in range(nn-1 if i%3 else nn):p.poly([C,V[k],V[(k+1)%len(V)]],lambda v,C=C:mix(lin(0x3f7a3a),lin(0x86bc5a),(v-Vector(C)).length*2+.2*nz(v,6)),1)
    for i,(x,y,z,s) in enumerate(((.4,.7,.9,.95),(-1.1,.3,.7,.8),(1.3,-.5,.55,.75),(-.3,-1.0,.4,.7))):p.cyl((x,y,-.2),(x,y,z),.03,0x4a7a3a,n=5);lotus(p,x,y,z,s,0xff86ac if i%2 else 0xffb0c8)
    done(p,'v_lotus',.6)
@job
def v_swan():   # 天鹅船
    p=P();c=0xfaf8f4;p.ball((0,0,.35),.95,c,(.72,1.5,.55),3);p.box((0,.2,.72),(.95,1.6,.12),0x8a5a38);p.box((0,.75,1.0),(.95,.12,.55),0xe05a6a,bev=.04);q=[(0,-1.2,.5),(0,-1.45,.95),(0,-1.35,1.45),(0,-1.2,1.85),(0,-1.35,2.15)];[p.cyl(a,b,.16-.012*i,c,.15-.012*i,n=10) for i,(a,b) in enumerate(zip(q,q[1:]))];[p.ball(v,.155-.012*i,c) for i,v in enumerate(q)];p.ball((0,-1.45,2.2),.17,c,(.85,1.2,.9));p.cyl((0,-1.6,2.18),(0,-1.92,2.10),.075,0xf08a2a,.02,n=8);[p.ball((s*.13,-1.52,2.26),.03,0x15151a,sub=1) for s in(-1,1)];[p.ball((s*.62,.15,.75),.5,c,(.25,1.3,.65),2) for s in(-1,1)];done(p,'v_swan',.8)
# ---------------- 落日泥地
@job
def v_windmill():
    p=P();n=4;H=9.5
    for s in((-1,-1),(1,-1),(1,1),(-1,1)):p.cyl((s[0]*1.35,s[1]*1.35,0),(s[0]*.28,s[1]*.28,H),.08,0x8a5a3a,n=6)
    for i in range(6):
        t=i/6;r=1.35*(1-t)+.28*t;z=H*t;t2=(i+1)/6;r2=1.35*(1-t2)+.28*t2;z2=H*t2;Q=[(-1,-1),(1,-1),(1,1),(-1,1)]
        for k in range(4):a=Q[k];b=Q[(k+1)%4];p.cyl((a[0]*r,a[1]*r,z),(b[0]*r2,b[1]*r2,z2),.035,0xa06a44,n=4);p.cyl((a[0]*r2,a[1]*r2,z2),(b[0]*r2,b[1]*r2,z2),.045,0x8a5a3a,n=5)
    p.cyl((0,-.75,H+.2),(0,.9,H+.2),.14,0x6a7078,n=10)
    for i in range(14):a=i/14*T;d=Vector((cs(a),0,sn(a)));q=Vector((-d.z,0,d.x));o=Vector((0,-.7,H+.2));A=o+d*.45;B=o+d*2.0;p.poly([A-q*.09,B-q*.30+Vector((0,.12,0)),B+q*.30-Vector((0,.12,0)),A+q*.09],RED if i%7==0 else 0xd4d8dc,1)
    p.sweep([(cs(i/20*T)*1.5,-.7,H+.2+sn(i/20*T)*1.5) for i in range(21)],.025,0x8a9098,4);p.poly([(0,.9,H+.2),(0,2.3,H+.85),(0,2.3,H-.45)],RED,1);p.box((2.0,.4,.35),(1.6,.9,.7),WOOD,bev=.04);p.box((2.0,.4,.68),(1.4,.7,.04),0x6ab0cc);done(p,'v_windmill',1.4)
@job
def v_tower():   # 木水塔
    p=P()
    for a in range(6):t=a/6*T;p.cyl((cs(t)*1.9,sn(t)*1.9,0),(cs(t)*1.4,sn(t)*1.4,5),.12,0x7a4e30,n=6);u=(a+1)/6*T;p.cyl((cs(t)*1.8,sn(t)*1.8,1),(cs(u)*1.5,sn(u)*1.5,4),.05,0x8a5a3a,n=4)
    p.cyl((0,0,4.95),(0,0,5.15),1.95,0x6a4228,n=20);n=26
    for i in range(n):a=i/n*T;p.box((cs(a)*1.66,sn(a)*1.66,6.6),(.42,.10,2.9),lambda v,i=i:mix(lin(0x9a6238),lin(0xc89060),.5+.5*sn(i*2.7)+.2*nz(v,3)),RZ(a+math.pi/2))
    for z in(5.5,6.6,7.7):p.lathe([(1.74,z),(1.78,z+.02),(1.78,z+.10),(1.74,z+.12)],26,0x4a4e58)
    p.lathe([(2.1,8.0),(1.4,8.9),(.5,9.6),(.0,9.8)],20,grain(0xa8432f,0xc86a48,(4,4,4)));p.cyl((1.6,-1.2,5.1),(1.6,-1.9,3.4),.10,0x4a4e58,n=8);done(p,'v_tower',1.4)
@job
def v_wagon():
    p=P();p.box((0,0,1.0),(1.5,3.2,.12),WOOD);[p.box((s*.78,0,1.32),(.08,3.2,.55),grain(0x9a6238,0xb87c4c,(2,9,2))) for s in(-1,1)]
    for y in(-1.05,1.05):
        for s in(-1,1):
            r=.62 if y>0 else .5;p.sweep([(s*1.0,y+cs(i/18*T)*r,r+sn(i/18*T)*r) for i in range(19)],.05,0x6a4228,5);p.cyl((s*.9,y,r),(s*1.1,y,r),.11,0x4a2f1c,n=10)
            for i in range(8):a=i/8*T;p.cyl((s*1.0,y,r),(s*1.0,y+cs(a)*r,r+sn(a)*r),.028,0x8a5a3a,n=4)
    pr=None
    for j in range(8):
        y=-1.5+j*3/7;R=[(cs(a)*.86,y,1.55+sn(a)*1.15*(1+.05*(j in(0,7)))) for a in[i/10*math.pi for i in range(11)]]
        if pr:[p.poly([pr[i],R[i],R[i+1],pr[i+1]],grain(0xe8dcc4,0xfaf4e6,(3,3,3)),1) for i in range(10)]
        pr=R
    p.cyl((0,-1.6,.8),(0,-3.4,.55),.06,WOOD);p.ball((.35,-.9,1.35),.3,0xe07a2a,(1,1,.8));p.ball((-.3,-1.0,1.35),.27,0xe89a3a,(1,1,.8));done(p,'v_wagon',.8)
@job
def v_fence():   # 木栅栏一段 4 米
    p=P();[p.cyl((x,0,-.1),(x+.02,0,1.35),.09,grain(0x8a5a38,0xb08058,(6,6,3)),.08,n=7) for x in(-2,0)];[p.cyl((-2.1,-.02,z),(2.1,.03,z+.05*sn(z*9)),.06,grain(0x9a6a44,0xc09468,(2,6,6)),n=6) for z in(.5,.95)];done(p,'v_fence',.5)
@job
def v_corn():
    p=P()
    for i in range(16):
        x=(i%4-1.5)*.55+.12*sn(i*3);y=(i//4-1.5)*.55+.12*cs(i*5);h=1.9+.3*sn(i*2.3);p.cyl((x,y,0),(x,y,h),.03,0x8aa048,n=5);p.ball((x+.07,y,h*.55),.07,0xf0c040,(1,1,2.2),1);p.cyl((x,y,h),(x,y,h+.35),.05,0xd8b060,.01,n=5)
        for k in range(5):a=k*2.4+i;d=Vector((cs(a),sn(a),0));q=Vector((-d.y,d.x,0))*.06;o=Vector((x,y,.35+k*.32));m=o+d*.35+Vector((0,0,.28));e=o+d*.72;p.poly([o-q,m-q,e,m+q,o+q],lambda v:mix(lin(0x6a8a34),lin(0xc8c060),v.z/2),1)
    done(p,'v_corn',.7)
# ---------------- 雪山
SNOW=lambda v:mix(lin(0xdce8f4),lin(0xffffff),.5+.6*nz(v,1.5))
@job
def v_cabin():
    p=P()
    for i in range(8):
        z=.35+i*.36
        for y in(-2,2):p.cyl((-3.1,y,z),(3.1,y,z),.19,grain(0x7a4a2c,0xa87448,(2,8,8)),n=8)
        for x in(-2.9,2.9):p.cyl((x,-2.2,z+.05),(x,2.2,z+.05),.19,grain(0x7a4a2c,0xa87448,(8,2,8)),n=8)
    for s in(-1,1):p.poly([(s*2.9,-2,3.1),(s*2.9,2,3.1),(s*2.9,0,5.2)][::s],0x8a5836,1);[p.box((s*2.95,-1.3+i*.43,3.6),(.10,.36,1.0),grain(0x8a5836,0xa87048,(3,3,9))) for i in range(7)]
    for s in(-1,1):
        p.box((0,s*1.35,4.25),(7.0,3.4,.16),0x6a4228,RX(-s*.76));pr=None
        for i in range(17):
            x=-3.6+i*.45;e=[Vector((x,s*(2.62+.12*sn(i*1.9)),3.0-.14*abs(sn(i*1.3)))),Vector((x,s*2.5,3.42)),Vector((x,s*1.3,4.62)),Vector((x,0,5.72+.05*sn(i)))]
            if pr:[p.poly([pr[k],e[k],e[k+1],pr[k+1]] if s<0 else [pr[k+1],e[k+1],e[k],pr[k]],SNOW) for k in range(3)]
            pr=e
        for i in range(10):x=-3.3+i*.72;p.cyl((x,s*2.6,3.0),(x,s*2.6,2.55-.2*(i%3)),.05,0xd8ecfa,.005,n=5)
    p.box((0,-2.2,1.35),(1.1,.12,2.1),0xa8432f,bev=.03);p.ball((.38,-2.3,1.3),.06,GOLD,sub=1)
    for x in(-1.8,1.8):p.box((x,-2.2,1.75),(1.15,.10,1.0),0xffd87a);p.box((x,-2.27,1.75),(.07,.06,1.05),W);p.box((x,-2.27,1.75),(1.2,.06,.07),W);p.box((x,-2.3,1.18),(1.35,.25,.12),W);[p.ball((x-.5+i*.25,-2.4,1.3),.13,SNOW,sub=1) for i in range(5)]
    p.box((1.7,.9,5.3),(.7,.7,1.7),grain(0x8a8078,0xb8aca0,(4,4,4)));p.box((1.7,.9,6.2),(.85,.85,.18),SNOW,bev=.05);p.lathe([(.42,.0),(.40,.08),(.24,.09)],14,0x2f7a3a,(0,-2.32,2.1));p.ball((0,-3.6,.0),3.0,SNOW,(1.5,.7,.10),3,.2);done(p,'v_cabin',1.6)
@job
def v_snowfrog():   # 雪人堆成猫
    p=P();S_=SNOW;p.ball((0,0,.0),1.3,S_,(1.2,1.1,.22),2);p.lathe([(.0,.0),(.78,.1),(.95,.5),(.94,.9),(.78,1.35),(.56,1.75),(.47,2.0),(.48,2.25),(.36,2.52),(.0,2.66)],22,S_);catH(p,(0,-.10,2.22),1.55,S_,S_)
    p.lathe([(.60,1.72),(.66,1.80),(.62,1.92),(.52,1.95)],18,RED);p.box((.35,-.66,1.35),(.24,.10,.75),RED,RY(-.12));[p.box((.35,-.72,1.2+i*.2),(.25,.02,.06),W,RY(-.12)) for i in range(3)];[p.ball((0,-.93+.05*i,1.15-.28*i),.06,0x2a2420,sub=1) for i in range(3)]
    p.lathe([(.30,2.70),(.30,2.78),(.26,2.86),(.18,3.1),(.04,3.3),(.0,3.3)],16,RED);p.lathe([(.32,2.68),(.36,2.74),(.32,2.82),(.24,2.82)],16,W);p.ball((0,0,3.36),.12,W);[p.cyl((s*.75,0,1.45),(s*1.5,-.2,1.9),.045,0x6a4228,.03,n=5) for s in(-1,1)];done(p,'v_snowfrog',.8)
@job
def v_icearch():
    p=P();I_=lambda v:mix(lin(0x5aa8d8),lin(0xeaf8ff),.45+.8*nz(v,1.1)+.03*v.z)
    for i in range(15):a=i/14*math.pi;x=-cs(a)*4.6;z=sn(a)*5.6;p.box((x,0,z+.3),(1.05,1.3,1.35),I_,RY(a-math.pi/2) ,bev=.13)
    for s in(-1,1):p.box((s*4.6,0,.5),(1.7,1.9,1.1),I_,bev=.16);p.ball((s*4.6,-.4,.05),1.6,SNOW,(1.2,1,.35),2,.3);p.lathe([(.30,1.05),(.12,1.3),(.10,2.0),(.34,2.3),(.0,2.35)],10,I_,(s*6.2,0,0))
    p.ball((0,0,6.6),.55,I_,(1,.5,1),1);[p.cyl((-3.6+i*.6,0,sn(math.acos(max(-1,min(1,(3.6-i*.6)/4.6))))*5.0),(-3.6+i*.6,0,sn(math.acos(max(-1,min(1,(3.6-i*.6)/4.6))))*5.0-.55-.3*(i%3)),.08,I_,.005,n=5) for i in range(13)];done(p,'v_icearch',1.4)
@job
def v_sled():
    p=P();[p.sweep([(s*.5,1.4,.12),(s*.5,-1.0,.12),(s*.5,-1.5,.3),(s*.5,-1.65,.65),(s*.5,-1.4,.85)],.05,GOLD,6) for s in(-1,1)];[p.cyl((s*.5,y,.12),(s*.45,y,.55),.04,GOLD,n=5) for s in(-1,1) for y in(-.7,.2,1.1)];p.box((0,.2,.62),(1.1,2.2,.12),RED,bev=.04);[p.box((s*.58,.35,.95),(.10,1.9,.6),RED,bev=.05) for s in(-1,1)];p.box((0,1.25,1.15),(1.15,.12,1.0),RED,bev=.05);[p.box(c,d,k,bev=.03) for c,d,k in(((-.2,.4,.95),(.5,.5,.5),0x3a8a5a),((.3,-.2,.9),(.42,.42,.42),0xf2c230),((.15,.75,1.2),(.45,.4,.4),0x3a8ad0))];p.box((-.2,.4,.96),(.52,.09,.52),W);p.box((.3,-.2,.91),(.10,.44,.44),RED);done(p,'v_sled',.7)
# ---------------- 海边
@job
def v_umbrella():
    p=P();p.ball((0,0,.02),1.9,0xf0dcaa,(1.3,1,.08),2,.2);p.cyl((0,0,0),(.12,0,2.6),.04,W,n=6);n=16
    for i in range(n):
        a=i/n*T;b=(i+1)/n*T;c=[0xe2503c,W][(i//2)%2];pr=None
        for r,z in((0,2.75),(.7,2.62),(1.25,2.32),(1.5,2.02)):
            q=[(.12+cs(a)*r,sn(a)*r,z),(.12+cs(b)*r,sn(b)*r,z)]
            if pr:p.poly([pr[0],q[0],q[1],pr[1]] if r>.7 else [pr[0],q[0],q[1]],c,1)
            pr=q
    for s,c in((-1,0x3a8ad0),(1,0xf2b430)):
        x=s*1.0;p.box((x,-.3,.32),(.62,1.3,.07),c);p.box((x,.55,.62),(.62,.75,.07),c,RX(.75));[p.cyl((x+q*.28,y,0),(x+q*.28,y,.32),.03,W,n=5) for q in(-1,1) for y in(-.8,.2)];p.box((x,.62,.80),(.5,.2,.10),W,RX(.75),bev=.03)
    p.ball((.1,-1.25,.24),.24,W,sub=2);[p.ball((.1+cs(i*2.1)*.13,-1.25+sn(i*2.1)*.13,.32),.13,[0xe2503c,0x3a8ad0,0xf2b430][i],sub=1) for i in range(3)];done(p,'v_umbrella',1)
@job
def v_sail():
    p=P();c=grain(0x9a5a34,0xc08050,(2,6,3));R=[]
    pr=None
    for j in range(9):
        y=-2.6+j*.65;w=.95*sn(min(1,(j+.35)/6)*1.57)*(1 if j<8 else .9);q=[(-w,y,.95),(-w*.75,y,.35),(0,y,.05+.25*(j==0)),(w*.75,y,.35),(w,y,.95)]
        if pr:[p.poly([pr[i],pr[i+1],q[i+1],q[i]],W if i in(0,3) else c,1) for i in range(4)];p.poly([pr[0],q[0],q[4],pr[4]],0xd8b888,1)
        pr=q
    p.cyl((0,-.4,.8),(0,-.4,7.0),.07,WOOD,n=8);p.cyl((0,-.4,1.5),(0,2.3,1.6),.05,WOOD,n=6)
    for a,b,cc in(((0,-.35,6.8),(0,2.2,1.7),0xfaf4e6),((0,-.45,6.3),(0,-2.5,1.3),0xe2503c)):
        o=Vector((0,a[1],1.7 if b[1]>0 else 1.5));A=Vector(a);B=Vector(b);N=6
        for i in range(N):
            for k in range(N-i):
                f=lambda i,k:(lambda u,v:o+(A-o)*u+(B-o)*v+Vector((.55*sn(min(1,u+v)*math.pi)*(1-.4*u),0,0)))(i/N,k/N);p.poly([f(i,k),f(i+1,k),f(i,k+1)],cc if (i//2)%2==0 else W,1)
                if k<N-i-1:p.poly([f(i+1,k),f(i+1,k+1),f(i,k+1)],cc if (i//2)%2==0 else W,1)
    done(p,'v_sail',1.2)
@job
def v_shack():   # 冲浪小店
    p=P();[p.box((-2.1+i*.42,1.2,1.5),(.38,.10,2.6),lambda v,i=i:mix(lin([0x4ab0b8,0x5cc0c4,0x3a9aa8][i%3]),lin(0xffffff),.12+.2*nz(v,3))) for i in range(11)];[p.box((s*2.2,0,1.5),(.10,2.4,2.6),0x4ab0b8) for s in(-1,1)];p.box((0,0,.12),(5.2,3.4,.24),grain(0xb08858,0xd4b080,(9,2,2)));p.box((0,-1.15,1.0),(4.2,.6,.12),WOOD);[p.box((-1.9+i*.38,-1.25,.6),(.34,.08,.8),[W,0xf08a5a][i%2]) for i in range(11)]
    for s in(-1,1):
        for r in range(5):
            y=s*(.25+r*.5);z=4.0-r*.36
            for k in range(26):x=-2.8+k*.225;p.box((x,y+s*.15,z-.1),(.20,.75,.05),lambda v,q=random.random():mix(lin(0xa8804a),lin(0xe0c080),q),RX(-s*.62)@RY(.1*sn(k*3+r)))
    [p.cyl((x,-1.5,.2),(x,-1.5,2.9),.07,WOOD,n=7) for x in(-2.3,2.3)];p.box((0,-1.75,2.75),(3.0,.08,.6),0xf2c230,bev=.04);[p.ball((-1.1+i*.55,-1.82,2.75),.14,[RED,W][i%2],(1,.3,1),1) for i in range(5)]
    for x,c,d in((2.9,0xe2503c,.14),(3.35,0x3a8ad0,.10),(-2.9,0xf2c230,-.12)):p.ball((x,-.9,1.25),1.25,c,(.24,.05,1),3);p.ball((x,-.96,1.25),1.1,W,(.05,.03,.95),2)
    done(p,'v_shack',1.2)
@job
def v_pier():   # 栈桥一段 8 米
    p=P();[p.box((-4+.16+i*.32,0,1.3),(.29,3.0,.12),lambda v,q=random.random():mix(lin(0x9a7048),lin(0xd0a878),q+.2*nz(v,3))) for i in range(25)];[p.cyl((x,s*1.2,-1),(x,s*1.2,2.2),.14,0x7a5636,n=8) for x in(-3.4,0,3.4) for s in(-1,1)];[p.cyl((-4,s*1.2,2.15),(4,s*1.2,2.15),.05,0xe8dcc0,n=6) for s in(-1,1)];[p.lathe([(.0,2.55),(.12,2.5),(.14,2.25),(.0,2.2)],8,0xfff0b0,(x,s*1.2,0)) for x in(-3.4,3.4) for s in(-1,1)];done(p,'v_pier',1)
# ---------------- 夜场
def stall(p,x,c1,c2):
    p.box((x,0,.55),(2.4,1.3,1.1),WOOD);p.box((x,-.67,.55),(2.3,.05,.9),c1);[p.box((x-.9+i*.6,-.71,.55),(.36,.03,.5),0xfff0c0) for i in range(4)];p.box((x,0,1.13),(2.6,1.5,.08),0xc08a58);[p.cyl((x+s*1.15,y,1.1),(x+s*1.15,y,2.6),.045,WOOD,n=6) for s in(-1,1) for y in(-.6,.6)]
    for i in range(8):X=x-1.4+i*.35;p.poly([(X,.8,3.0),(X,-1.1,2.45),(X+.35,-1.1,2.45),(X+.35,.8,3.0)],c1 if i%2 else c2,1);p.poly([(X,-1.1,2.45),(X,-1.12,2.2),(X+.175,-1.12,2.08),(X+.35,-1.12,2.2),(X+.35,-1.1,2.45)],c1 if i%2 else c2,1)
    for i in range(3):z=2.0;p.lathe([(.0,-.2),(.11,-.17),(.17,0),(.11,.17),(.0,.2)],10,0xff5a3a,(x-.8+i*.8,-1.0,z));p.lathe([(.12,.16),(.12,.21),(.0,.21)],8,GOLD,(x-.8+i*.8,-1.0,z))
    [p.ball((x-.9+i*.28,-.2,1.25),.12,[0xe8a050,0xf0d090,0xd05a3a][i%3],(1,1,.8),1) for i in range(7)]
@job
def v_stalls():
    p=P();stall(p,-3,RED,W);stall(p,0,0x2f6fb4,0xf2c230);stall(p,3,0x2f8a5a,W);done(p,'v_stalls',1.2)
@job
def v_lantern():   # 两根杆子拉一串灯，8 米
    p=P();[(p.cyl((s*4,0,0),(s*4,0,4.6),.07,DK,n=7),p.ball((s*4,0,4.65),.12,GOLD,sub=1)) for s in(-1,1)];f=lambda t:4.5-1.0*sn(t*math.pi);q=[(-4+8*i/20,0,f(i/20)) for i in range(21)];p.sweep(q,.018,DK,4)
    for i in range(1,20,2):x,y,z=q[i];c=[0xff5a3a,0xffc83a,0xff8ab0,0x7ad0ff][i//2%4];p.lathe([(.0,-.52),(.12,-.48),(.21,-.30),(.12,-.12),(.0,-.08)],10,c,(x,0,z));p.cyl((x,0,z-.08),(x,0,z),.012,DK,n=3);p.cyl((x,0,z-.70),(x,0,z-.52),.03,GOLD,n=5)
    done(p,'v_lantern',.6,False)
@job
def v_neon():   # 夜场大门
    p=P()
    for s in(-1,1):p.box((s*4.4,0,3.0),(1.3,1.0,6.0),0x2a2850,bev=.1);[p.box((s*4.4,-.53,.9+i*.62),(.95,.05,.12),[0xff4a8a,0x4ad0ff,0xffd84a][i%3]) for i in range(8)];p.ball((s*4.4,0,6.5),.6,0xffd84a);[p.cyl((s*4.4,0,6.5),(s*4.4+cs(a)*1.0,-.1,6.5+sn(a)*1.0),.05,0xffd84a,.01,n=5) for a in[i/10*T for i in range(10)]]
    p.box((0,0,6.0),(7.8,.8,1.7),0x3a2a6a,bev=.1);[p.ball((-3.7+i*.41,-.45,z),.08,0xfff0b0,sub=1) for i in range(19) for z in(5.22,6.78)];p.ball((0,-.42,6.0),.62,0xf6cf4a,(1.0,.25,.9));[p.ball((s*.22,-.60,6.18),.13,0xa8d090,(1,.4,1)) for s in(-1,1)];[p.ball((s*.22,-.66,6.18),.07,0x101010,(1,.4,1)) for s in(-1,1)];p.box((0,-.60,5.85),(.35,.04,.04),0x3a1c10);[p.box((x,-.44,6.0),(.95,.05,.9),c,RY(.785)) for x,c in((-2.2,0xff4a8a),(2.2,0x4ad0ff))];done(p,'v_neon',1.2)
# ---------------- 枫叶古堡
def bigtree(name,a,b,bark,seed,petal=None):
    random.seed(seed);p=P();trunk(p,[(0,0,-.05),(.05,0,.5),(.18,.05,1.6),(.02,.1,2.8),(.15,0,4.0)],[.55,.32,.25,.19,.10],bark);C=[]
    for i in range(6):
        t=i/6*T+.3;l=1.7+.4*random.random();z=3.3+.7*random.random();trunk(p,[(.05,0,2.2+.2*(i%3)),(cs(t)*l*.55,sn(t)*l*.55,z-.35),(cs(t)*l,sn(t)*l,z)],[.14,.09,.04],bark);C+=[((cs(t)*l*1.05,sn(t)*l*1.05,z+.25),.95+.2*random.random()),((cs(t+.5)*l*.6,sn(t+.5)*l*.6,z+.95),.85)]
    C+=[((0,0,4.9),1.25),((.3,.2,4.2),1.2)];clump(p,C,a,b,2.7,3.3,2)
    for i in range(26):r=.6+2.2*random.random();t=random.random()*T;p.poly([(cs(t)*r+dx*.09,sn(t)*r+dy*.09,.02) for dx,dy in((1,0),(0,1),(-1,0),(0,-1))],petal or b)
    done(p,name,1.8)
@job
def v_maple():bigtree('v_maple',0xa8301c,0xffa838,0x5a3a28,3)
@job
def v_maple2():bigtree('v_maple2',0xc06a18,0xffe060,0x5a3a28,8)
@job
def v_sakura():bigtree('v_sakura',0xe07aa0,0xfff0f4,0x5a4038,5,0xffc4d8)
@job
def v_castle():
    p=P();st=grain(0x9a9288,0xc8bfb0,(1.2,1.2,1.6))
    def crow(x,y,z,r,n):[p.box((x+cs(i/n*T)*r,y+sn(i/n*T)*r,z),(.55,.4,.6),st,RZ(i/n*T+math.pi/2)) for i in range(n)]
    def tw(x,y,r,h,roof=1,c=0x2f5f8a):
        p.lathe([(r*1.15,0),(r*1.02,.8),(r,h),(r*1.18,h+.4),(r*1.18,h+.9)],16,st,(x,y,0),False);crow(x,y,h+1.1,r*1.1,8)
        if roof:p.lathe([(r*1.25,h+1.3),(r*.7,h+3.2),(r*.12,h+5.4),(.0,h+5.8)],16,grain(c,mix_h(mix_h(c)),(5,5,5)),(x,y,0));p.cyl((x,y,h+5.7),(x,y,h+7.4),.05,W,n=5);p.poly([(x,y,h+7.4),(x+1.5,y,h+7.05),(x,y,h+6.6)],RED,1)
        for k in range(3):[p.box((x+cs(a)*r*1.0,y+sn(a)*r*1.0,h*(.35+.22*k)),(.35,.12,.85),0x2a2430 if k else 0xffd87a,RZ(a+math.pi/2)) for a in(-1.57,-.4,-2.7)]
    tw(-7,0,1.7,8);tw(7,0,1.7,8);tw(-3.2,2.5,1.5,12,1,0xa8432f);tw(3.6,3,2.0,14,1);tw(0,4.5,2.4,10,1,0xa8432f)
    p.box((0,.3,3.2),(13,1.5,6.4),st);[p.box((-6+i*1.0,-.35,6.7),(.62,.4,.7),st) for i in range(13)];p.box((0,2.8,5),(8,4,10),st);p.box((0,-.5,2.0),(2.6,.3,4.0),0x3a2418);p.lathe([(1.3,0),(1.3,.3),(0,.3)],20,0x3a2418,(0,0,0)) if 0 else None;[p.box((cs(a)*1.55,-.55,4.0+sn(a)*1.55),(.5,.35,.42),0xd8cfbf,RY(-a)) for a in[i/8*math.pi for i in range(9)]];[p.box((x,-.68,2.0),(.10,.06,3.8),0x6a4a30) for x in(-1,-.5,0,.5,1)]
    for x in(-4,4):p.poly([(x-.6,-.48,5.6),(x+.6,-.48,5.6),(x+.6,-.48,2.6),(x,-.48,2.1),(x-.6,-.48,2.6)],RED);p.ball((x,-.5,4.2),.4,GOLD,(1,.1,1.2))
    p.ball((0,3,-.6),14,lambda v:mix(lin(0x7a7a3a),lin(0xc88a3a),.5+.7*nz(v,.6)),(1.1,.8,.10),3,.2);done(p,'v_castle',3,size=60)
@job
def v_wall():    # 矮石墙 + 南瓜
    p=P();[p.ball((-2+(i%9)*.5+(.25 if i//9%2 else 0),.0+.05*sn(i*7),.17+i//9*.27),.25,lambda v,q=random.random():mix(lin(0x8a8278),lin(0xc4baa8),q+.3*nz(v,5)),(1.15,1.0,.72),1,.4) for i in range(27)]
    for x,y,r in((-.9,-.6,.34),(-.35,-.8,.24),(1.2,-.55,.40)):[p.ball((x+cs(a)*r*.45,y+sn(a)*r*.45,r*.75),r*.68,0xe8842a if i%2 else 0xd8701c,(.8,.8,1.05),1) for i,a in enumerate([k/8*T for k in range(8)])];p.cyl((x,y,r*1.3),(x+.05,y,r*1.75),.05,0x5a7a34,.03,n=5)
    done(p,'v_wall',.6)
# ---------------- 红岩峡谷
ROCK=lambda v:mix(mix(lin(0x9a4a2c),lin(0xe09058),.5+.5*sn(v.z*2.6+1.6*nz(v,.35))),lin(0xf2c08a),max(0,.55*nz(v,.8)))
@job
def v_mesa():
    p=P()
    for (x,y,r,h) in((0,0,5.2,11),(6.5,2,3.0,7.5),(-6.2,1.5,2.6,5.5)):
        pr=None;n=22
        for j in range(12):
            t=j/11;R=[(x+cs(i/n*T)*(r*(1.28-.36*t**.5+.07*sn(t*22))+.45*r*noise.noise(Vector((cs(i/n*T)*1.4,sn(i/n*T)*1.4,t*.7+x)))),y+sn(i/n*T)*(r*(1.28-.36*t**.5+.07*sn(t*22))+.45*r*noise.noise(Vector((cs(i/n*T)*1.4,sn(i/n*T)*1.4,t*.7+x+9)))),h*t) for i in range(n)]
            if pr:[p.poly([pr[i],pr[(i+1)%n],R[(i+1)%n],R[i]],ROCK) for i in range(n)]
            pr=R
        c=(x,y,h+.3);[p.poly([pr[i],pr[(i+1)%n],c],0xe8a878) for i in range(n)]
    [p.ball((cs(i*2.4)*(6+i*.3),sn(i*2.4)*(5+i*.2)-1,.2),.6+.4*sn(i*3)**2,ROCK,(1.2,1,.8),1,.6) for i in range(12)];done(p,'v_mesa',3,size=50)
@job
def v_rockarch():
    p=P();n=26
    for i in range(n):a=i/(n-1)*math.pi;x=-cs(a)*5.5+.4*noise.noise(Vector((i*.4,0,0)));z=sn(a)*7.0;r=1.35+.9*abs(cs(a))**2+.3*noise.noise(Vector((i*.5,3,0)));p.ball((x,.35*noise.noise(Vector((0,i*.4,0))),z),r,ROCK,(1,.95,1),2,.5,1.2)
    [p.ball((s*(5.8+.6*k),(k-1)*1.2,.3),1.1-.15*k,ROCK,(1.2,1,.8),1,.6) for s in(-1,1) for k in range(3)];done(p,'v_rockarch',2.4)
@job
def v_camp():    # 篝火营地
    p=P();[p.ball((cs(i/9*T)*.75,sn(i/9*T)*.75,.12),.2,0x8a8078,sub=1,rough=.4) for i in range(9)];[p.cyl((cs(a)*.55,sn(a)*.55,.08),(-cs(a)*.1,-sn(a)*.1,.55),.07,0x5a3a24,n=6) for a in[i/5*T for i in range(5)]];[p.cyl((cs(a)*.12,sn(a)*.12,.2),(cs(a)*.05,sn(a)*.05,1.1+.2*sn(i*3)),.20,c,.01,n=7) for i,(a,c) in enumerate(((0,0xff8a2a),(2.1,0xffc83a),(4.2,0xff5a1a)))]
    for x,y,a,c in((-3.2,1.2,.5,0xd8b888),(3.0,1.6,-.5,0x5a8aa8)):
        r=RZ(a);f=lambda q:tuple(r@Vector(q)+Vector((x,y,0)));A,B=f((0,-1.6,1.7)),f((0,1.6,1.7));L=[f((-1.3,-1.6,0)),f((-1.3,1.6,0))];R=[f((1.3,-1.6,0)),f((1.3,1.6,0))];p.poly([A,B,L[1],L[0]],c,1);p.poly([B,A,R[0],R[1]],c,1);p.poly([B,R[1],L[1]],c,1);p.poly([A,f((-.55,-1.6,.95)),L[0]],c,1);p.poly([A,R[0],f((.55,-1.6,.95))],c,1);p.cyl(A,B,.04,WOOD,n=5)
    [p.cyl((cs(a)*1.7-.6*sn(a),sn(a)*1.7+.6*cs(a),.2),(cs(a)*1.7+.6*sn(a),sn(a)*1.7-.6*cs(a),.2),.2,grain(0x7a5236,0xa87c54,(4,4,4)),n=9) for a in(-.6,-2.5)];done(p,'v_camp',1)
@job
def v_cactus():
    p=P();G_=lambda v:mix(lin(0x3a7a48),lin(0x8abf68),.45+.45*sn(math.atan2(v.y,v.x)*9)+.1*v.z)
    def arm(q,r):[p.cyl(a,b,r,G_,n=14) for a,b in zip(q,q[1:])];[p.ball(c,r,G_) for c in q[1:]]
    arm([(0,0,-.1),(0,0,3.6)],.34);arm([(0,0,1.5),(.85,0,1.65),(.95,0,2.9)],.22);arm([(0,0,2.0),(-.75,0,2.1),(-.85,0,3.1)],.20);flowers(p,[(0,0,3.95),(.95,0,3.14),(-.85,0,3.32),(.15,-.1,3.92)],[0xff7ab0,0xfff0a0],.08);[p.ball((x,y,.18),.24,G_,(1,1,.9),1) for x,y in((.8,-.6),(-.7,-.7),(1.1,.3))];p.ball((-.2,.7,.1),.4,ROCK,(1.2,1,.7),1,.5);done(p,'v_cactus',.8)
# ---------------- 樱花湖
@job
def v_pagoda():
    p=P();p.box((0,0,.4),(8.4,8.4,.8),STONE,bev=.08);p.box((0,0,.95),(7.4,7.4,.3),grain(0xc8c0b0,0xe4dccc,(2,2,2)),bev=.05)
    for L in range(5):
        s=2.7-.36*L;z=1.1+L*3.0;p.box((0,0,z+1.0),(s*2,s*2,2.0),0xf4ece0);[p.cyl((a*s,b*s,z),(a*s,b*s,z+2.1),.14,0xb8402e,n=8) for a in(-1,-.33,.33,1) for b in(-1,1)];[p.cyl((b*s,a*s,z),(b*s,a*s,z+2.1),.14,0xb8402e,n=8) for a in(-.33,.33) for b in(-1,1)]
        for d in range(4):r=RZ(d*math.pi/2);[p.box(r@Vector((x*s,-s-.03,z+1.0)),(s*.5,.08,1.4) if d%2==0 else (.08,s*.5,1.4),0x7a3a24 if x==0 else 0xffe2a0) for x in(-.66,0,.66)]
        e=s+1.25;z1=z+2.0;N=5
        for d in range(4):
            r=RZ(d*math.pi/2);pr=None
            for j in range(N+1):
                t=j/N;w=e+(s*.72-e)*t;zz=z1+1.05*t**1.5;R=[]
                for k in range(11):u=-1+k/5;lift=.55*abs(u)**4*(1-t)**2;R.append(r@Vector((u*w,-w,zz+lift)))
                if pr:[p.poly([pr[k],pr[k+1],R[k+1],R[k]],0x2f4a58 if (k+j)%2 else 0x40606e) for k in range(10)]
                pr=R
            p.poly([r@Vector((-e,-e,z1+.0)),r@Vector((0,0,z1-.1)),r@Vector((e,-e,z1))],0x8a3a28);c=r@Vector((-e,-e,z1+.62));p.ball(c,.13,GOLD,sub=1);p.lathe([(.0,-.35),(.10,-.3),(.05,0)],6,GOLD,tuple(c-Vector((0,0,.15))))
    z=16.1;p.lathe([(.5,z),(.25,z+.4),(.45,z+.8),(.2,z+1.1),(.32,z+1.5),(.15,z+1.8),(.22,z+2.2),(.0,z+3.6)],12,GOLD);done(p,'v_pagoda',2,size=60)
@job
def v_stonelamp():
    p=P();s=grain(0xa8a298,0xd0c9bc,(4,4,4));p.lathe([(.55,0),(.55,.18),(.42,.26),(.20,.34),(.18,1.2),(.24,1.3),(.50,1.4),(.52,1.55)],6,s,sm=False);p.box((0,0,1.82),(.55,.55,.5),0xffe0a0);[p.box((a*.3,b*.3,1.82),(.10,.10,.55),s) for a in(-1,1) for b in(-1,1)];p.lathe([(.80,2.08),(.70,2.2),(.30,2.48),(.10,2.55),(.14,2.68),(.0,2.85)],6,s,sm=False);done(p,'v_stonelamp',.6)
# ---------------- 哈基米大赛场
@job
def v_statue():   # 猫喷泉
    p=P();n=36;st=grain(0xd4cab8,0xf2ebdd,(1.5,1.5,1.5));p.lathe([(5.2,0),(5.2,.7),(5.4,.8),(5.4,.95),(4.9,.95),(4.9,.45)],n,st);p.lathe([(4.9,.6),(.0,.6)],n,lambda v:mix(lin(0x3a94b8),lin(0xb0e4f0),.4+.5*nz(v,1.6)));p.lathe([(2.0,.3),(1.7,.9),(1.5,1.0),(1.3,2.0),(1.7,2.3),(1.7,2.6),(.0,2.6)],20,st)
    for i in range(8):
        a=i/8*T;d=Vector((cs(a),sn(a),0));p.sweep([d*(1.5+.42*k)+Vector((0,0,2.35+.9*sn(k/7*math.pi*.95)-.21*k)) for k in range(8)],.05,0xe4f6fc,5);p.lathe([(.0,.0),(.22,.02),(.30,.12)],8,0xffffff,tuple(d*4.35+Vector((0,0,.58))))
    frog(p,(0,0,2.5),2.5,0xf0c040,0xf8dc90);[p.ball((cs(i/14*T)*5.15,sn(i/14*T)*5.15,1.05),.16,GOLD,sub=1) for i in range(14)];done(p,'v_statue',1.8)
@job
def v_cup():      # 大奖杯
    p=P();p.box((0,0,.4),(3.4,3.4,.8),STONE,bev=.1);p.box((0,0,1.2),(2.4,2.4,.9),0x3a2418,bev=.06);p.box((0,-1.22,1.2),(1.5,.05,.5),GOLD);G_=lambda v:mix(lin(0xc88a1c),lin(0xffe88a),.45+.45*sn(math.atan2(v.y,v.x)*2+1)+.1*nz(v,2));p.lathe([(.9,1.65),(.9,1.85),(.35,2.1),(.24,2.9),(.45,3.1),(1.1,3.5),(1.55,4.3),(1.65,5.4),(1.78,5.6),(1.62,5.62),(1.5,5.2),(.0,4.0)],28,G_)
    [p.sweep([(s*(1.55+.75*sn(i/10*math.pi)),0,5.1-1.7*i/10) for i in range(11)],.11,GOLD,8) for s in(-1,1)];p.ball((0,-1.62,4.75),.42,0xfff2b8,(1,.25,1));p.poly([(cs(i*.6283+1.5708)*(.34 if i%2==0 else .15),-1.76,4.75+sn(i*.6283+1.5708)*(.34 if i%2==0 else .15)) for i in range(10)],RED,1)
    [p.ball((cs(i/16*T)*1.55,sn(i/16*T)*1.55,.92),.18,[0xe8443a,0xffffff,0xf5c22e][i%3],(1,1,.8),1) for i in range(16)];done(p,'v_cup',1.2)
@job
def v_flood():    # 大灯架
    p=P();[p.cyl((a*.9,b*.9,0),(a*.35,b*.35,19),.09,0xd4d8e0,n=5) for a in(-1,1) for b in(-1,1)]
    for i in range(9):
        t=i/9;r=.9-.55*t;z=19*t;r2=.9-.55*(i+1)/9;z2=19*(i+1)/9;Q=[(-1,-1),(1,-1),(1,1),(-1,1)];[p.cyl((Q[k][0]*r,Q[k][1]*r,z),(Q[(k+1)%4][0]*r2,Q[(k+1)%4][1]*r2,z2),.035,0xb8bcc6,n=4) for k in range(4)]
    p.box((0,-.2,20.6),(6.2,.3,3.4),0x4a4e5a);[p.cyl((-2.5+i*1.0,-.35,19.4+k*1.2),(-2.5+i*1.0,-.62,19.35+k*1.2),.34,0xfffbe8,.42,n=12) for i in range(6) for k in range(3)];p.box((0,0,.3),(2.6,2.6,.6),0xc4bcb0,bev=.08);done(p,'v_flood',1)
@job
def v_banner():   # 高旗
    p=P()
    for i,(x,c) in enumerate(((-1.6,RED),(0,GOLD),(1.6,0x2f6fb4))):
        p.cyl((x,0,0),(x,0,6.4),.06,W,n=7);p.ball((x,0,6.5),.13,GOLD,sub=1);pr=None
        for j in range(9):
            t=j/8;y=.16*sn(t*6+i);q=[(x+.06,y,6.2-t*3.8),(x+1.15,y+.08*sn(t*9+i),6.2-t*3.8)]
            if pr:p.poly([pr[0],q[0],q[1],pr[1]],W if j in(2,7) else c,1)
            pr=q
        p.ball((x+.6,.0,4.3),.30,0xf6d050,(1,.3,1.15));[p.ball((x+.6+s*.12,-.1,4.42),.05,0x101010,sub=1) for s in(-1,1)]
    done(p,'v_banner',.8)
@job
def v_bowl():     # 对面的环形看台，一段 24 米，坐满人
    p=P();L=24
    p.box((0,.4,1.3),(L,.6,2.6),grain(0xe4dccc,0xf6f0e4,(1,1,2)));[p.box((-L/2+1.5+i*3,.06,1.3),(2.4,.08,1.6),[RED,0x2b4f8c,GOLD,GREEN][i%4]) for i in range(8)]
    for i in range(12):
        y=1.4+i*1.15;z=2.4+i*.72;p.box((0,y,z/2),(L,1.16,z),lambda v:mix(lin(0xb8b0a4),lin(0xd4ccbe),.5+.6*nz(v,1.2)))
        for k in range(24):
            if random.random()<.12:continue
            x=-L/2+.5+k+.12*sn(i*3+k);c=random.choice([0xe2503c,0x2f7fd0,0xf2c230,0x3aa86a,0xffffff,0x8a5ac8,0xff8fb0,0xf08a2a]);p.cyl((x,y,z),(x,y,z+.62),.26,c,.17,n=4,cap=False);p.lathe([(.12,.58),(.21,.74),(.17,.94),(.0,1.0)],5,0xf4cc58,(x,y,z))
    p.box((0,15.6,6),(L,1.0,12.4),grain(0xe4dccc,0xf6f0e4,(1,1,1)));n=9
    for j in range(n):a=j/n;b=(j+1)/n;f=lambda t:(15.8-13*t,12.4+2.6*sn(t*1.9));A,B=f(a),f(b);[(p.poly([(-L/2+k*2,A[0],A[1]),(-L/2+k*2,B[0],B[1]),(-L/2+k*2+2,B[0],B[1]),(-L/2+k*2+2,A[0],A[1])],W if k%2 else 0x3a7ac0),p.poly([(-L/2+k*2+2,A[0],A[1]-.14),(-L/2+k*2+2,B[0],B[1]-.14),(-L/2+k*2,B[0],B[1]-.14),(-L/2+k*2,A[0],A[1]-.14)],(lambda v,k=k:[1.6*q for q in lin(0xffffff if k%2 else 0x7ab0e8)])) ) for k in range(12)]
    [p.cyl((x,15.2,9),(x,3.0,14.8),.12,W,n=6) for x in(-L/2+.2,0,L/2-.2)];[(p.cyl((x,2.9,14.9),(x,2.9,17.6),.05,W,n=5),p.poly([(x,2.9,17.6),(x+1.7,2.9,17.2),(x,2.9,16.7)],[RED,GOLD][int(x)%2],1)) for x in(-9,-3,3,9)];done(p,'v_bowl',2.4,size=60)
FUR=[(0xe8963c,0xfbeed8),(0x9aa0a8,0xf2f2f2),(0xf4ead8,0xffffff)]
def fan_(k):   # 近处的观众：橘猫站着、灰猫举牌、白猫戴帽
    p=P();c,b=FUR[k];w=lambda v:lin(0xffffff);p.ball((0,0,.48),.33,w,(1,.88,1.28),2);catH(p,(0,0,1.05),.78,c,b,1,1 if k else 2)
    for s in(-1,1):
        if k==1:p.cyl((s*.28,0,.72),(s*.46,-.05,1.22),.075,w,.055,n=6);p.ball((s*.48,-.05,1.28),.075,b,sub=1)
        else:p.cyl((s*.27,-.02,.74),(s*.34,-.20,.52),.075,w,.055,n=6);p.ball((s*.33,-.23,.50),.07,b,sub=1)
    if k==2:p.lathe([(.0,1.52),(.10,1.505),(.15,1.42),(.16,1.33)],10,0xf4efe6);p.lathe([(.30,1.31),(.16,1.335),(.0,1.335)],12,0xf4efe6);p.lathe([(.0,1.305),(.30,1.308)],12,0xd8d0c0)
    if k==1:p.box((0,-.05,1.62),(.86,.03,.34),RED,bev=.0);p.box((0,-.07,1.62),(.66,.01,.10),W)
    done(p,'fan%d'%k if k else 'fan',.35,False)
@job
def fans():
    for k in range(3):fan_(k)
@job
def v_fanlo():   # 远处的观众：几十个面就够，也有耳朵
    p=P();c=0xe8a050;p.lathe([(.27,0),(.33,.30),(.28,.62),(.20,.85)],7,W);p.lathe([(.17,.84),(.27,.98),(.27,1.14),(.15,1.28),(.0,1.31)],7,c)
    for s in(-1,1):p.cyl((s*.15,0,1.20),(s*.21,0,1.46),.09,c,.01,n=3);p.poly([(s*.10+.027*cs(a*T/6),-.282,1.10+.026*sn(a*T/6)) for a in range(5,-1,-1)],0x1a1a14)
    p.poly([(-.03,-.284,1.045),(0,-.284,1.02),(.03,-.284,1.045)],0xd87a78);done(p,'v_fanlo',.35,False)
for n,f in JOB.items():
    if ONLY and n not in ONLY:continue
    random.seed(sum(map(ord,n)));f()
o=HERE+'/vmesh.js'
if ONLY and os.path.exists(o):t=open(o).read();q=json.loads(t[t.index('{'):t.rindex('}')+1]);q.update(OUT);OUT=q
open(o,'w').write('Object.assign(window.PROPS,'+json.dumps(OUT,separators=(',',':'))+');');print(os.path.getsize(o)//1024,'KB')
