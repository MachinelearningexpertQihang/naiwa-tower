"""横穿美国 24 站的地标 + 仙人掌，每件大约 10 高，朝 -y；地图上缩小用，赛场远处放大用 → lmmesh.js
PYTHONPATH=/tmp/bl python3 tools/landmarks_blender.py"""
import os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'props_blender.py'),encoding='utf8').read();exec(src[:src.index('# ======== 看台一段')])
def win(p,c,d,col,wc,nx,nz,ny=0):
    x,y,z=c;a,b,h=d;p.box(c,d,col)
    for i in range(nx):
        for k in range(nz):p.box((x-a/2+a*(i+.5)/nx,y-b/2-.01,z-h/2+h*(k+.5)/nz),(a/nx*.52,.03,h/nz*.55),wc)
    for i in range(ny):
        for k in range(nz):
            for s in(-1,1):p.box((x+s*(a/2+.01),y-b/2+b*(i+.5)/ny,z-h/2+h*(k+.5)/nz),(.03,b/ny*.52,h/nz*.55),wc)
G1=0x7d94a8;G2=0xc8b89c;BR=0xb0694e;LT=0xffe9ac
def ny():
    p=P();win(p,(2.6,1,3.6),(1.7,1.7,7.2),G2,0x5a6a7c,4,14,4);win(p,(2.6,1,7.9),(1.15,1.15,1.5),G2,0x5a6a7c,3,3,3);p.cyl((2.6,1,8.6),(2.6,1,9.3),.36,G2,.20);p.cyl((2.6,1,9.3),(2.6,1,10.6),.06,0xd4d8e0,.01,n=6)
    for x,y,w_,h,c in((4.6,1.6,1.5,5.2,G1),(5.9,.8,1.2,3.7,BR),(.8,2.0,1.4,4.6,0x8a9aa8),(4.2,.0,1.1,2.8,BR),(6.8,2.0,1.1,5.0,G2)):win(p,(x,y,h/2),(w_,w_,h),c,LT if x>4 else 0x44566a,3,max(3,int(h*1.6)),3)
    g=0x6fae98;p.box((-3,0,.5),(3.0,3.0,1.0),STONE,bev=.1);p.box((-3,0,1.7),(1.7,1.7,1.5),STONE,bev=.08);p.lathe([(.78,2.4),(.70,3.2),(.52,4.3),(.42,5.2),(.40,5.7),(.16,5.95)],12,grain(g,0x9ad0b8,(3,3,1)),(-3,0,0));p.ball((-3,-.02,6.25),.30,g);[p.cyl((-3+math.cos(a)*.26,-.05,6.40+math.sin(a)*.22),(-3+math.cos(a)*.58,-.05,6.45+math.sin(a)*.52),.035,g,.01,n=4) for a in [i/6*math.pi for i in range(7)]]
    p.sweep([(-2.7,0,5.5),(-2.35,0,6.3),(-2.3,0,7.3)],.12,g);p.cyl((-2.3,0,7.3),(-2.3,0,7.7),.10,g,.18);p.ball((-2.3,0,7.92),.20,GOLD);p.box((-3.42,-.2,5.0),(.35,.12,.6),g,RY(.3));done(p,'l0',1.2,size=30)
def philly():
    p=P();win(p,(0,1,1.7),(7.6,2.6,3.4),BR,W,11,2);p.box((0,1,3.55),(7.9,2.9,.3),W);p.box((0,1,4.2),(7.4,1.6,1.0),0x6a7078);win(p,(0,.2,3.0),(2.0,2.0,6.0),BR,W,2,4,2);p.box((0,.2,6.1),(2.3,2.3,.25),W);p.box((0,.2,6.8),(1.6,1.6,1.3),W,bev=.05);p.cyl((0,-.62,6.8),(0,-.58,6.8),.42,0x2a2c34,n=16);p.lathe([(.82,7.5),(.80,8.2),(.95,8.3),(.62,8.6),(.55,9.1),(.10,10.6),(.0,11)],8,W,(0,.2,0));done(p,'l1',1.2)
def dc():
    p=P();c=grain(0xe8e2d4,0xfbf8f0,(2,2,2));p.box((1.8,1,.8),(8.4,2.6,1.6),c);[p.cyl((1.8-3.9+i*.6,-.35,.15),(1.8-3.9+i*.6,-.35,1.55),.09,0xf8f4ea,n=6) for i in range(14)];p.box((1.8,1,1.9),(3.0,2.8,.8),c);p.lathe([(1.35,2.2),(1.35,3.4),(1.5,3.5),(1.42,3.7),(1.35,4.3),(1.12,5.0),(.75,5.6),(.32,5.95),(.30,6.4),(.36,6.45),(.08,6.9),(.0,7.0)],18,c,(1.8,1,0));[p.cyl((1.8+math.cos(a)*1.45,1+math.sin(a)*1.45,2.3),(1.8+math.cos(a)*1.45,1+math.sin(a)*1.45,3.4),.07,W,n=5) for a in [i/16*math.tau for i in range(16)]]
    p.cyl((-4.0,.5,0),(-4.0,.5,9.4),.80,c,.52,n=4,sm=False);p.cyl((-4.0,.5,9.4),(-4.0,.5,10.2),.52,c,.01,n=4,sm=False);done(p,'l2',1.2)
def bridge(name,c,tw,n=2,H=7.5,L=15,deck=2.2,truss=0):
    p=P();p.box((0,0,deck),(L,1.3,.26),0x5a5e68)
    for s in(-1,1):p.box((0,s*.62,deck+.2),(L,.06,.30),c)
    X=[-L*.27,L*.27]
    for x in X:
        for s in(-1,1):p.box((x,s*.72,H/2),(.42,.34,H),c,bev=.04)
        for z in(deck+1.4,deck+2.9,H-.3):p.box((x,0,z),(.36,1.5,.34),c,bev=.03)
        p.box((x,0,.35),(1.3,2.2,.7),STONE,bev=.1)
    cab=lambda x:(H-.2-(H-deck-.6)*(1-((x)/(L*.27))**2)) if abs(x)<=L*.27 else H-.2-(abs(x)-L*.27)/(L*.23)*(H-deck-.4)
    for s in(-1,1):
        q=[(-L/2+i*L/40,s*.72,cab(-L/2+i*L/40)) for i in range(41)];p.sweep(q,.065,c,5)
        for x,y,z in q[1:-1:1]:p.cyl((x,y,deck+.2),(x,y,z),.018,c,n=3,cap=False)
    done(p,name,1)
def cle():
    p=P();[p.ball((math.cos(i*1.1)*1.6,math.sin(i*1.1)*1.3,.2),.7+.2*math.sin(i*3),0x8a8478,(1.2,1,.7),1,.5) for i in range(8)]
    for k in range(7):p.lathe([(1.05-k*.075,.6+k*.95),(1.05-(k+1)*.075,.6+(k+1)*.95)],16,RED if k%2 else W)
    p.lathe([(.8,7.25),(.86,7.35),(.86,7.45)],16,DK);p.lathe([(.46,7.45),(.46,8.4)],10,0xfff0b8);[p.cyl((math.cos(a)*.5,math.sin(a)*.5,7.45),(math.cos(a)*.5,math.sin(a)*.5,8.4),.03,DK,n=4) for a in [i/8*math.tau for i in range(8)]];p.lathe([(.62,8.4),(.45,8.8),(.08,9.2),(.0,9.5)],12,RED);win(p,(2.4,.4,.9),(2.2,1.6,1.4),W,G1,3,1);p.poly([(1.2,-.5,1.6),(3.6,-.5,1.6),(3.6,.4,2.5),(1.2,.4,2.5)],RED,1);p.poly([(1.2,1.3,1.6),(3.6,1.3,1.6),(3.6,.4,2.5),(1.2,.4,2.5)],RED,1);done(p,'l4',1)
def det():
    p=P();win(p,(0,1,1.4),(9,3,2.8),BR,0x9ac0d0,12,2)
    for i in range(6):x=-3.9+i*1.55;p.poly([(x-.7,-.5,2.8),(x+.7,-.5,2.8),(x-.7,-.5,3.9)],0x8a9098,1);p.poly([(x-.7,-.5,3.9),(x+.7,-.5,2.8),(x+.7,2.5,2.8),(x-.7,2.5,3.9)],0x6a707a,1);p.poly([(x-.7,-.5,2.8),(x-.7,-.5,3.9),(x-.7,2.5,3.9),(x-.7,2.5,2.8)],0xa8d0e0,1)
    for x,h in((-3,8.6),(-1.2,9.6),(.6,8.0)):p.cyl((x,2.9,0),(x,2.9,h),.42,grain(0xa8604a,0xc88068,(3,3,8)),.30,n=12);p.cyl((x,2.9,h-.7),(x,2.9,h-.2),.34,W,.33,n=12);[p.ball((x+.5+i*.7,2.9,h+.5+i*.55),.42+.17*i,0xf2f0ec,rough=.3) for i in range(3)]
    for x in(2.6,):p.box((x,-1.5,.55),(2.6,1.1,.5),RED,bev=.14);p.box((x-.1,-1.5,.98),(1.4,1.0,.5),0x9ad0e8,bev=.12);[p.cyl((x+dx,-1.5+s*.5,.32),(x+dx,-1.5+s*.62,.32),.30,0x202024,n=12) for dx in(-.85,.85) for s in(-1,1)]
    done(p,'l5',1.2)
def chi():
    p=P();c=0x3a3e4a
    for x,h in((-1.6,8.6),(-.6,7.2),(-1.6+2.0,5.4)):win(p,(x,.6,h/2),(1.0,2.0,h),c,0xd8c890,3,int(h*2),4)
    win(p,(-1.1,.6,2.6),(3.0,2.4,5.2),c,0xd8c890,8,11,5);[p.cyl((x,.6,8.6),(x,.6,10.9),.09,W,.02,n=6) for x in(-1.9,-1.3)]
    p.cyl((3.0,.8,0),(3.0,.8,8.4),1.3,c,.72,n=4,sm=False);[p.cyl((3.0-1.0+.2*k,-.18+.09*k,.4+k*1.6),(3.0+1.0-.2*k,-.10+.09*k,1.8+k*1.6),.045,0x9aa0ac,n=4) for k in range(5)];[p.cyl((x,.8,8.4),(x,.8,10.4),.07,W,.02,n=6) for x in(2.7,3.3)]
    for x,h,cc in((-4.3,4.4,G2),(5.2,5.0,G1),(-5.8,3.2,BR),(6.7,3.4,G2)):win(p,(x,1,h/2),(1.3,1.4,h),cc,0x50607a,3,int(h*1.7),3)
    done(p,'l6',1.2)
def indy():
    p=P()
    for s in(-1,1):p.box((s*3.6,0,3),(.7,.7,6),W,bev=.06);p.box((s*3.6,0,.3),(1.3,1.3,.6),RED,bev=.08)
    p.box((0,0,6.4),(8.6,.8,1.7),RED,bev=.08)
    for i in range(20):
        for k in range(3):p.box((-3.9+i*.41,-.43,5.85+k*.41),(.41,.03,.41),W if (i+k)%2 else 0x18181c)
    for s in(-1,1):
        p.cyl((s*3.6,0,7.2),(s*3.6,0,9.6),.06,W,n=6)
        for i in range(5):
            for k in range(4):p.box((s*3.6+.28+i*.36,.0+.08*math.sin(i),9.35-k*.36),(.36,.04,.36),W if (i+k)%2 else 0x18181c)
    p.box((0,-2.2,.38),(3.6,.7,.36),0x2f6fb4,bev=.12);p.ball((0,-2.2,.62),.34,0x2f6fb4,(1.6,1,1));p.ball((-.1,-2.2,.88),.20,GOLD);p.box((1.7,-2.2,.62),(.12,1.4,.40),RED);p.box((-1.75,-2.2,.25),(.35,1.5,.08),RED)
    for dx in(-1.2,1.2):[p.cyl((dx,-2.2+s*.55,.38),(dx,-2.2+s*.95,.38),.38,0x202024,n=14) for s in(-1,1)]
    done(p,'l7',1)
def lou():
    p=P();win(p,(0,1,1.8),(11,2.6,3.6),W,0x51606e,16,3);p.box((0,.9,3.75),(11.4,3.2,.2),0x6a7078)
    for i in range(12):p.poly([(-5.5+i*.95,-.75,3.8),(-4.55+i*.95,-.75,3.8),(-5.02+i*.95,-.75,4.3)],[RED,W][i%2],1)
    for x in(-1.6,1.6):p.box((x,.4,4.6),(1.7,1.7,1.7),W,bev=.05);[p.box((x+dx,-.47,4.6),(.32,.04,1.0),0x51606e) for dx in(-.45,0,.45)];p.cyl((x,.4,5.45),(x,.4,9.6),1.10,grain(0x7a8490,0x9aa4b0,(3,3,9)),.04,n=6,sm=False);p.cyl((x,.4,9.5),(x,.4,10.5),.03,GOLD,n=5)
    [p.ball((-5+i*.62,-1.3,.2),.24,0xd8283a if i%2 else 0x3a7a34,sub=1) for i in range(17)];done(p,'l8',1.2)
def nash():
    p=P();c=grain(0xb8602a,0xe09a4a,(1.2,1.2,5));p.box((0,0,.25),(4,2.4,.5),STONE,bev=.1)
    for z,r in((2.0,1.65),(4.3,1.25)):p.cyl((0,-.38,z),(0,.38,z),r,c,n=28);p.cyl((0,-.41,z),(0,-.37,z),r*.97,0xe8b060,n=28)
    p.cyl((0,-.44,3.55),(0,-.40,3.55),.50,0x2a1810,n=20);p.box((0,-.46,2.0),(1.1,.12,.22),0x3a2014);p.box((0,-.25,7.2),(.46,.32,4.4),0x4a2a1a);p.box((0,-.2,9.8),(.74,.26,1.2),0x2a1810,bev=.05);[p.cyl((s*.36,-.2,9.4+k*.32),(s*.55,-.2,9.4+k*.32),.07,W,n=6) for s in(-1,1) for k in range(3)];[p.box((0,-.42,5.4+k*.36),(.46,.03,.03),GOLD) for k in range(11)];[p.cyl((-.15+i*.06,-.50,2.0),(-.15+i*.06,-.44,9.4),.010,0xf0f0f0,n=3) for i in range(6)];done(p,'l9',1)
def mem():
    p=P();p.cyl((-1.8,1,0),(-1.8,1,6.8),5.2,lambda v:mix(lin(0x5a7a90),lin(0xd4ecf4),v.z/6.8+.12*math.sin(v.x*3)),.03,n=4,sm=False)
    for k in range(1,7):a=5.2*(1-k/7)*.7071;[p.box((-1.8,1+s*a,k*.97),(a*2,.05,.05),W) for s in(-1,1)]
    for x in(3.2,6.4):[p.box((x,s*.6-1,2.6),(.2,.2,5.2),0xc8ccd4) for s in(-1,1)]
    p.box((4.2,-1,1.5),(7.4,1.2,.2),0x5a5e68)
    for s in(-1,1):p.sweep([(1.0+i*.35,-1+s*.6,1.6+3.0*abs(math.sin(i/9*math.pi))) for i in range(19)],.08,0xd8dce4,5);[p.cyl((1.0+i*.35,-1+s*.6,1.6),(1.0+i*.35,-1+s*.6,1.6+3.0*abs(math.sin(i/9*math.pi))),.03,0xd8dce4,n=3) for i in range(19)]
    done(p,'l10',1.2)
def nola():
    p=P();p.box((0,0,.45),(9,2.6,.9),W,bev=.2);p.box((0,0,.12),(9.2,2.8,.24),RED,bev=.1)
    for k in range(3):
        z=.95+k*1.35;l=7.6-k*1.0;win(p,(-.3,0,z+.55),(l-.8,1.7,1.1),W,0x6a8a9a,10-k*2,1);p.box((-.3,0,z+1.2),(l,2.6-k*.2,.10),W);[p.cyl((-.3-l/2+.2+i*(l-.4)/11,s*(1.25-k*.1),z),(-.3-l/2+.2+i*(l-.4)/11,s*(1.25-k*.1),z+1.2),.03,W,n=4) for i in range(12) for s in(-1,1)];p.box((-.3,-(1.27-k*.1),z+.35),(l,.03,.05),GOLD)
    win(p,(-1.6,0,5.5),(1.3,1.3,1.0),W,0x6a8a9a,3,1,3);p.box((-1.6,0,6.1),(1.6,1.6,.12),RED)
    for s in(-1,1):p.cyl((-2.6,s*.7,4.9),(-2.6,s*.7,9.0),.24,0x2a2a30,n=10);p.lathe([(.24,9.0),(.42,9.2),(.30,9.35),(.44,9.5)],10,GOLD,(-2.6,s*.7,0))
    p.cyl((4.7,-1.1,1.5),(4.7,1.1,1.5),1.45,RED,n=16);[p.box((4.7+math.cos(a)*1.5,0,1.5+math.sin(a)*1.5),(.12,2.3,.55),W,RY(-a+1.57)) for a in [i/12*math.tau for i in range(12)]];done(p,'l11',1)
def hou():
    p=P();c=W;p.lathe([(.62,.9),(.70,1.2),(.70,6.2),(.55,6.5),(.52,8.2),(.36,8.9),(.10,9.8),(.0,10.1)],18,lambda v:lin(0x202024) if (2.6<v.z<3.0 or 5.9<v.z<6.2) else lin(0xf6f4ee),(0,0,0));[p.poly([(math.cos(a)*.68,math.sin(a)*.68,.9),(math.cos(a)*1.5,math.sin(a)*1.5,.6),(math.cos(a)*1.4,math.sin(a)*1.4,1.5),(math.cos(a)*.68,math.sin(a)*.68,2.6)],RED,1) for a in(.78,2.36,3.93,5.5)];p.cyl((0,0,.45),(0,0,.95),.50,0x5a5e68,.36,n=14);p.box((0,0,.2),(5,3.4,.4),STONE,bev=.1)
    x=-1.9
    for sx in(-.35,.35):[p.cyl((x+sx,sy,.4),(x+sx,sy,8.6),.05,0xc8442e,n=4) for sy in(-.35,.35)]
    for k in range(14):z=.4+k*.6;[p.cyl((x-.35,s*.35,z),(x+.35,s*.35,z+.6),.025,0xc8442e,n=3) for s in(-1,1)];p.box((x,0,z),(.7,.7,.04),0xa83a28)
    [p.box((-1.1,0,z),(1.1,.12,.12),0xc8442e) for z in(3.2,5.4,7.6)];done(p,'l12',1)
def dal():
    p=P();[p.cyl((math.cos(a)*.42,math.sin(a)*.42,0),(math.cos(a)*.42,math.sin(a)*.42,7.6),.16,STONE,n=8) for a in(0,2.1,4.2)];p.cyl((0,0,0),(0,0,7.6),.30,STONE,n=8);p.ball((0,0,8.6),1.35,lambda v:mix(lin(0x4a6a8a),lin(0xe8f4ff),(v.z-7.3)/2.6),sub=3)
    for k in range(7):t=(k+1)/8*math.pi;r=1.42*math.sin(t);z=8.6+1.42*math.cos(t);[p.ball((math.cos(a)*r,math.sin(a)*r,z),.055,0xfff0b0,sub=0) for a in [i/12*math.tau+k*.26 for i in range(12)]]
    for x,h,cc in((-3.0,6.4,0x5a8a9a),(2.8,5.6,G1),(4.4,3.8,G2),(-4.8,3.6,BR)):win(p,(x,1.4,h/2),(1.5,1.5,h),cc,0xcfe6ee,4,int(h*1.8),4)
    done(p,'l13',1.2)
def okc():
    p=P()
    for x,s_ in((-2.2,1.0),(2.6,.74)):
        h=9*s_
        for sx in(-1,1):[p.cyl((x+sx*1.2*s_,sy*1.2*s_,0),(x+sx*.25*s_,sy*.25*s_,h),.07,0x4a4e58,n=4) for sy in(-1,1)]
        for k in range(7):
            f=lambda q:1.2-.95*q/7;a=f(k)*s_;b=f(k+1)*s_;z0=k*h/7;z1=(k+1)*h/7
            for s in(-1,1):p.cyl((x-a,s*a,z0),(x+b,s*b,z1),.035,0x6a6e78,n=3);p.cyl((x+a,s*a,z0),(x-b,s*b,z1),.035,0x6a6e78,n=3);p.cyl((x+s*a,-a,z0),(x+s*b,b,z1),.035,0x6a6e78,n=3);p.box((x,s*b,z1),(b*2,.06,.06),0x6a6e78);p.box((x+s*b,0,z1),(.06,b*2,.06),0x6a6e78)
        p.box((x,0,h+.15),(.9*s_,.9*s_,.3),RED)
    p.box((0,-2.2,.25),(3.2,1.0,.5),0x5a5e68);p.cyl((-.2,-2.5,.5),(.2,-2.2,2.4),.08,GOLD);p.cyl((.6,-1.9,.5),(.2,-2.2,2.4),.08,GOLD);p.box((.2,-2.2,2.5),(3.2,.22,.26),GOLD,RY(.22));p.ball((-1.4,-2.2,2.75),.42,RED,(.7,.6,1.3),1);p.cyl((-1.4,-2.2,.2),(-1.4,-2.2,2.4),.03,DK,n=4);done(p,'l14',1)
def kc():
    p=P()
    for x,h in((-3.4,7.6),(-2.1,8.4),(-.8,7.6)):p.lathe([(.66,0),(.66,h-.6),(.40,h-.1),(.0,h+.2)],16,grain(0xd8d4cc,0xf4f0e8,(1,1,3)),(x,.6,0))
    p.box((-2.1,.6,8.35),(3.6,.8,.8),0xc0c4cc,bev=.05);p.box((2.4,.8,1.5),(3.6,2.8,3.0),RED);[p.poly([(.55,-.62+s*0,3.0),(4.25,-.62,3.0),(4.25,.8,4.9),(.55,.8,4.9)],0x6a7078,1) for s in(0,)];p.poly([(.55,2.2,3.0),(4.25,2.2,3.0),(4.25,.8,4.9),(.55,.8,4.9)],0x6a7078,1);p.box((2.4,-.63,1.1),(1.7,.05,2.1),W);p.box((2.4,-.66,1.1),(1.45,.05,1.85),0x8a2a20);[p.box((2.4,-.69,1.1),(2.2,.04,.12),W,RY(a)) for a in(.9,-.9)]
    random.seed(3)
    for i in range(150):x=random.uniform(-5.5,5.5);y=random.uniform(-3.6,-1.2);p.cyl((x,y,0),(x+.06,y,1.0),.03,0xe0b040,.02,n=3,cap=False);p.ball((x+.06,y,1.1),.075,0xf4cc58,(.7,.7,1.9),0)
    done(p,'l15',1)
def den():
    p=P();random.seed(4)
    for x,y,r,h in((0,2,4.2,9.8),(-4,2.6,3.4,7.0),(3.9,2.4,3.6,7.8),(-1.9,.6,2.4,4.6),(2.0,.4,2.6,5.0)):
        def f():
            v=bmesh.ops.create_cone(p.bm,cap_ends=False,segments=11,radius1=r,radius2=.05,depth=h,matrix=Matrix.Translation((x,y,h/2)))['verts'];e=set();[e.update(q.link_edges) for q in v];bmesh.ops.subdivide_edges(p.bm,edges=list(e),cuts=5,use_grid_fill=True)
            for q in p.bm.verts:
                if (q.co-Vector((x,y,q.co.z))).length<r*1.02 and not q.tag:q.co+=noise.noise_vector(q.co*.8+Vector((x,0,0)))*.62*(1-q.co.z/h*.6);q.tag=True
        p.put(p.new(f),lambda v,h=h:lin(0xf8fbff) if v.z+.9*nz(v,1.1)>h*.56 else mix(lin(0x5a6470),lin(0x9aa0a8),.5+nz(v,1.6)))
    for i in range(26):x=random.uniform(-6,6);y=random.uniform(-3,-1);h=random.uniform(.8,1.5);p.cyl((x,y,0),(x,y,h),.34,grain(0x24543e,0x4a8a5e,(3,3,3)),.02,n=7,sm=False)
    done(p,'l16',1.4)
def fe():
    p=P();c=grain(0xc87a4c,0xe8a878,(1.3,1.3,2.2))
    for x,y,z,a,b,h in((0,1,1.5,4.4,3,3.0),(-3.2,.6,1.0,2.6,2.8,2.0),(3.0,.5,1.2,2.2,2.6,2.4),(-.4,1.6,3.6,2.6,2.0,1.5)):
        p.box((x,y,z),(a,b,h),c,bev=.22);[p.cyl((x-a/2+.35+i*.55,y-b/2-.3,z+h/2-.42),(x-a/2+.35+i*.55,y-b/2+.1,z+h/2-.42),.08,0x6a4228,n=6) for i in range(int((a-.4)/.55)+1)]
    for x in(-1.6,1.6):p.box((x,-.5,2.6),(1.1,1.1,5.2),c,bev=.2);p.box((x,-1.06,4.4),(.5,.1,.7),0x4a2a1a);p.ball((x,-1.0,4.45),.2,GOLD,sub=1)
    p.cyl((0,-.6,0),(0,-.6,1.7),.55,0x3a7a9a,n=12);[p.box((x,-.92,1.3),(.6,.08,.7),0x3a8aa8) for x in(-3.4,-2.6,2.9)];p.box((0,-.5,5.6),(.10,.10,.9),0x6a4228);p.box((0,-.5,5.75),(.5,.10,.10),0x6a4228)
    p.sweep([(4.7,-1.2,0),(4.6,-1.2,3.0)],.10,0x6a4228);p.sweep([(5.2,-1.2,0),(5.3,-1.2,3.0)],.10,0x6a4228);[p.cyl((4.62,-1.2,.4+i*.42),(5.28,-1.2,.4+i*.42),.05,0x8a5a38,n=5) for i in range(6)];[p.ball((-4.6+i*.18,-1.2,1.4-abs(i-2)*.05),.13,RED,(.7,.7,1.8),1) for i in range(5)];done(p,'l17',1.2)
def mesa(p,x,y,r,h,seed,cap=.55,seg=16):
    lay=[(0,1.35),(.16,1.10),(.18,1.0),(.42,.92),(.44,.82),(.70,.76),(.72,.68),(1.0,.62)];C=[0x9a4a2c,0xd88a54,0xb0502e,0xe8a468,0xa8482a,0xdc9058,0x8f3f26,0xe0a070]
    def f():
        R=[[p.bm.verts.new((x+math.cos(a)*r*k*(1+.22*noise.noise(Vector((math.cos(a)*1.4+seed,math.sin(a)*1.4,t*.6)))),y+math.sin(a)*r*k*(1+.22*noise.noise(Vector((math.cos(a)*1.4+seed,math.sin(a)*1.4,t*.6)))),t*h)) for a in [i/seg*math.tau for i in range(seg)]] for t,k in lay]
        for A,B in zip(R,R[1:]):[p.bm.faces.new((A[i],A[(i+1)%seg],B[(i+1)%seg],B[i])) for i in range(seg)]
        p.bm.faces.new(R[-1])
    p.put(p.new(f),lambda v:mix(lin(C[int(v.z/h*7.99)%8]),lin(0xf0b880),.25+.4*nz(v,1.5)))
def gc():
    p=P();[mesa(p,*q) for q in((-3.6,1.5,2.6,7.2,1),(3.4,1.8,2.9,8.0,5),(0,3.6,2.4,6.0,9),(-1.0,-.4,1.1,3.0,13),(1.6,-.6,1.2,4.4,17),(6.6,.4,1.4,4.2,21),(-6.6,.2,1.3,3.8,25))];p.sweep([(-7,-2.4,.06),(-4,-1.8,.06),(-1.5,-2.2,.06),(1.5,-1.9,.06),(4,-2.3,.06),(7,-1.9,.06)],.30,0x4aa8b8,6);done(p,'l18',1.6)
def slc():
    p=P();c=grain(0xd8d4ca,0xf4f2ea,(2,2,3));win(p,(0,1,2.0),(5.0,2.4,4.0),c,0x7a94a8,7,3)
    for x,h in((-2.7,6.6),(2.7,6.6),(-1.5,5.6),(1.5,5.6),(0,8.0)):
        y=0 if x else .1;p.box((x,y,h*.34),(.95,.95,h*.68),c);p.cyl((x,y,h*.68),(x,y,h*.68+2.6),.60,c,.02,n=6,sm=False);p.ball((x,y,h*.68+2.65),.09,GOLD,sub=1);[p.box((x,y-.49,z),(.34,.04,.8),0x7a94a8) for z in(1.4,2.8)]
    for i in range(9):p.ball((-5.5+i*1.35,-2.3+.4*math.sin(i*2),.02),.95,0xf6f8fc,(1.2,.8,.12),1)
    for x in(-6,6):p.cyl((x,2.5,0),(x,2.5,5.2),2.6,lambda v:lin(0xf4f8ff) if v.z>2.6 else lin(0x7a7480),.1,n=7,sm=False)
    done(p,'l19',1.2)
def lv():
    p=P();[p.cyl((x,0,0),(x,0,7.8),.14,0xe8e8ee,n=8) for x in(-1.3,1.3)];p.box((0,-.1,5.0),(4.6,.34,2.8),0xfff6e0,bev=.3);p.box((0,-.29,5.0),(4.2,.05,2.4),0x2a5ac0,bev=.02)
    for i in range(34):
        t=i/34*math.tau;p.ball((math.cos(t)*2.45*(1 if abs(math.cos(t))<.7 else .98),-.30,5.0+math.sin(t)*1.55),.10,[0xffe27a,0xff5a7a][i%2],sub=0)
    for i in range(5):p.cyl((-1.6+i*.8,-.36,5.0),(-1.6+i*.8,-.30,5.0),.33,0xffffff,n=14);p.box((-1.6+i*.8,-.38,5.0),(.30,.03,.10),0xd8283a);p.box((-1.6+i*.8,-.38,5.0),(.10,.03,.30),0xd8283a)
    for k in range(8):a=k/8*math.tau;p.poly([(0,-.05,8.4),(math.cos(a)*.35+.0,-.05,8.4+math.sin(a)*.35),(math.cos(a+.39)*1.15,-.05,8.4+math.sin(a+.39)*1.15),(math.cos(a+.785)*.35,-.05,8.4+math.sin(a+.785)*.35)],0xffd23a if k%2 else 0xff6a3a,1)
    for x,h,cc in((-4.6,6.2,0xc8a060),(4.5,5.4,0x8a4ab0),(6.2,4.0,0x3a9ab0),(-6.4,4.4,0xd05a7a)):win(p,(x,1.6,h/2),(1.7,1.6,h),cc,0xfff0a0,5,int(h*1.7),4)
    done(p,'l20',1.2)
def cactus(p,x,y,s,seed=0):
    c=lambda v:mix(lin(0x3a7a44),lin(0x8fc06a),.5+.5*math.sin(math.atan2(v.y-y,v.x-x)*9));p.lathe([(.34*s,0),(.38*s,1.2*s),(.36*s,2.8*s),(.24*s,3.3*s),(.0,3.5*s)],12,c,(x,y,0))
    for sg,z,l in((-1,1.3,1.1),(1,1.8,.9)):p.sweep([(x+sg*.3*s,y,z*s),(x+sg*.85*s,y,(z+.05)*s),(x+sg*.95*s,y,(z+.4)*s),(x+sg*.95*s,y,(z+.4+l)*s)],.20*s,c,8);p.ball((x+sg*.95*s,y,(z+.4+l)*s),.20*s,c,sub=1)
def dv():
    p=P();random.seed(8)
    def dune():
        n=26;V=[[p.bm.verts.new((-7.5+15*i/n,-3+8*j/14,max(0,(1.6+1.4*math.sin(i*.55+j*.2)+1.2*math.sin(i*.27+1))*math.sin(min(1,j/14*1.05)*math.pi)*1.15)*(math.sin(i/n*math.pi)**.6))) for i in range(n+1)] for j in range(15)]
        for a,b in zip(V,V[1:]):[p.bm.faces.new((a[i],a[i+1],b[i+1],b[i])) for i in range(n)]
    p.put(p.new(dune),lambda v:mix(lin(0xd09a58),lin(0xf8dca0),v.z/3.4+.2*math.sin(v.y*9+v.x)),True);cactus(p,-4.6,-2.6,1.5);cactus(p,4.8,-2.9,1.15);cactus(p,1.3,-3.2,.7);mesa(p,5.6,4.2,1.8,6.0,3);mesa(p,-5.8,4.6,1.6,4.8,7)
    p.ball((-1.4,-3.0,.35),.42,0xf0e8d8,(1.3,1,.9),2);[p.ball((-1.4+s*.18,-3.36,.40),.10,0x2a1a14,sub=1) for s in(-1,1)];done(p,'l21',1.4)
def la():
    p=P();[p.cyl((-5.5+i*1.1,s*.9-1.2,0),(-5.5+i*1.1,s*.9-1.2,1.2),.12,0x6a4a34,n=6) for i in range(8) for s in(-1,1)];p.box((-1.6,-1.2,1.3),(9.0,2.4,.2),grain(0xa87a50,0xcaa078,(6,1,1)));cx,cz=-1.8,5.0;R=3.3
    for s in(-.35,.35):
        q=[(cx+math.cos(t)*R,s-1.2,cz+math.sin(t)*R) for t in [i/32*math.tau for i in range(33)]];p.sweep(q,.075,W,5);q=[(cx+math.cos(t)*R*.55,s-1.2,cz+math.sin(t)*R*.55) for t in [i/20*math.tau for i in range(21)]];p.sweep(q,.045,RED,4);[p.cyl((cx,s-1.2,cz),(cx+math.cos(t)*R,s-1.2,cz+math.sin(t)*R),.04,[RED,GOLD,0x3a8ad0][i%3],n=4) for i,t in enumerate([i/16*math.tau for i in range(16)])]
        for d in(-1,1):p.cyl((cx,s*1.6-1.2,cz),(cx+d*1.7,s*1.9-1.2,1.4),.11,W,n=6)
    for i in range(16):t=i/16*math.tau;x=cx+math.cos(t)*R;z=cz+math.sin(t)*R;p.lathe([(.0,-.62),(.24,-.52),(.30,-.25)],8,[0xe2503c,0xf2b430,0x3a8ad0,0x4aa86a][i%4],(x,-1.2,z));p.cyl((x,-1.2,z-.12),(x,-1.2,z+.08),.36,[0xe2503c,0xf2b430,0x3a8ad0,0x4aa86a][i%4],.03,n=8)
    p.ball((cx,-1.2,cz),.30,GOLD)
    for x,y,h in((4.2,-1.8,6.4),(5.6,-.6,7.6),(3.2,.6,5.4),(6.8,-2.2,5.0)):
        q=[(x+.35*(k/6)**2,y,h*k/6) for k in range(7)];p.sweep(q,.13,0xa08058,6);o=Vector(q[-1])
        for i in range(9):a=i/9*math.tau;d=Vector((math.cos(a),math.sin(a),0));s=Vector((-d.y,d.x,0))*.20;m=o+d*.75+Vector((0,0,.25));e=o+d*1.35+Vector((0,0,-.45));p.poly([o,m+s,e,m-s],0x5a9a48,1)
    p.ball((4.6,-1.4,-.2),2.6,0xf0dcaa,(1.3,1,.2),2);done(p,'l23',1)
ny();philly();dc();bridge('l3',0xf0c030,2,H=6.4,L=13);cle();det();chi();indy();lou();nash();mem();nola();hou();dal();okc();kc();den();fe();gc();slc();lv();dv();bridge('l22',0xd0452c,2,H=9.4,L=17,deck=2.6);la()
p=P();cactus(p,0,0,1.0);done(p,'cactus',.8)
open(HERE+'/lmmesh.js','w').write('Object.assign(window.PROPS,'+json.dumps(OUT,separators=(',',':'))+');');print(os.path.getsize(HERE+'/lmmesh.js')//1024,'KB')
