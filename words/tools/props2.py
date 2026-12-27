"""其余主题的实物：python3 tools/props2.py 输出目录 采样 主题[:词,词] …   零件库借 props.py，场景在 tools/sc_主题.py"""
import sys,os,time
HERE=os.path.dirname(os.path.abspath(__file__));A=sys.argv[:];OUT0,SP0,JOB=A[1],A[2],A[3:]
sys.argv=[A[0],OUT0,SP0];src=open(HERE+'/props.py',encoding='utf8').read();i=src.index("# ---------------- 每个词摆什么");j=src.index("def clear():");k=src.index("S=C.scene;S.render.engine");exec(src[:i]+src[j:k]);l=src.index("for k in ASK or W:");exec(src[k:l])
from mathutils import Euler
# ---------- 通用零件 ----------
def m_(c,**k):
    d=dict(rough=.4,coat=.35);d.update(k);return mat('q',c,**d)
def bx(c,s,p=(0,0,0),r=(0,0,0),bev=.05,**k):return put(box(m_(c,**k),s,bev),p,r)
def cy(c,r,h,p=(0,0,0),rot=(0,0,0),r2=None,bev=.03,**k):
    r2=r if r2 is None else r2;b=min(bev,h*.45,r*.4);return put(lathe(smooth([(0,0),(r-b,0),(r,b),(r2,h-b),(r2-b,h),(0,h)],2),m_(c,**k)),p,rot)
def sp(c,r,p=(0,0,0),s=(1,1,1),rot=(0,0,0),**k):o=ball(m_(c,**k),r);return put(o,p,rot,s)
def tb(c,pts,r,p=(0,0,0),rot=(0,0,0),s=1,tp=None,**k):return put(tube(pts,r,m_(c,**k),tp),p,rot,s)
def ex(c,pts,h,p=(0,0,0),r=(0,0,0),s=1,bev=.04,**k):
    """平面轮廓挤出一块（立着，朝镜头）"""
    n=len(pts);v=[(x,-h/2,z) for x,z in pts]+[(x,h/2,z) for x,z in pts];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    o=mesh(v,f,m_(c,**k),smooth=1,bev=bev);o.modifiers['b'].segments=5
    o.modifiers.new('wn','WEIGHTED_NORMAL');return put(o,p,r,s)
def heart(c,s,p,r=(0,0,0),h=.42,**k):
    P=[]
    for i in range(64):
        t=i/64*math.tau;P.append((16*math.sin(t)**3/17,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17+.95))
    k={'rough':.15,'coat':1,'sss':.2,**k};return ex(c,P,h,p,r,s,.16,**k)
def star(c,s,p,r=(0,0,0),h=.3,n=5,k_=.5,**k):return ex(c,[(math.sin(i*math.pi/n)*(1 if i%2==0 else k_),math.cos(i*math.pi/n)*(1 if i%2==0 else k_)) for i in range(2*n)],h,p,r,s,.07,**{'rough':.2,'coat':.8,**k})
def txt(t,s,p,r=(90,0,0),c='2a1a10',h=.02,**k):
    cu=D.curves.new('t','FONT');cu.body=t;cu.size=s;cu.extrude=h;cu.bevel_depth=.006;cu.align_x='CENTER';cu.align_y='CENTER';o=D.objects.new('t',cu);C.collection.objects.link(o);cu.materials.append(m_(c,**k));return put(o,p,r)
def ribbon(p,s,c):
    for d in(-1,1):tb(c,[(0,0,0),(d*.25,0,.22),(d*.5,0,.12),(d*.3,0,-.02),(0,0,0)],.055*1.3,p,(0,0,0),s)
    sp(c,.09,p,(s,s,s))
def gift(p,s,c,rc,rz=0,lid=1):
    a=math.radians(rz);z=p[2];x=bx(c,(1.1*s,1.1*s,.85*s),(p[0],p[1],z+.43*s),(0,0,rz));
    for q in((1.13,.2,.86),(.2,1.13,.86)):bx(rc,tuple(i*s for i in q),(p[0],p[1],z+.43*s),(0,0,rz),.01)
    if lid:
        bx(c,(1.2*s,1.2*s,.2*s),(p[0],p[1],z+.93*s),(0,0,rz));bx(rc,(1.22*s,.2*s,.21*s),(p[0],p[1],z+.935*s),(0,0,rz),.01);bx(rc,(.2*s,1.22*s,.21*s),(p[0],p[1],z+.935*s),(0,0,rz),.01);ribbon((p[0],p[1],z+1.06*s),s*1.1,rc)
def phone(p,r,s=1,c='23262e',scr='6ac3ff'):
    bx(c,(.72*s,.09*s,1.44*s),p,r,.07);E_=Euler([math.radians(a) for a in r]).to_matrix();bx(scr,(.64*s,.02,1.3*s),Vector(p)+E_@Vector((0,-.05*s,0)),r,.02,rough=.1,emit=.35)
    return E_
def paper(p,rz=0,s=1,c='fffaf0',ln=5,rx=0):
    bx(c,(.95*s,1.25*s,.02),p,(rx,0,rz),.004,rough=.8,coat=0);E_=Euler([math.radians(rx),0,math.radians(rz)]).to_matrix()
    for k in range(ln):bx('9aa4b4',((.7 if k%3!=2 else .45)*s,.045*s,.012),Vector(p)+E_@Vector(((0 if k%3!=2 else -.12)*s,(.4-k*.19)*s,.014)),(rx,0,rz),.002,rough=.8,coat=0)
def pencil(p,rz=0,s=1,c='ffc22e',r=(0,90,0)):
    q=(r[0],r[1],rz);o=lathe([(0,0),(.09,0),(.09,1.5),(0,1.5)],m_(c),6);put(o,p,q,s);E_=Euler([math.radians(a) for a in q]).to_matrix();t=lathe([(.09,1.5),(.03,1.75),(0,1.75)],m_('f3cf9a',rough=.7));put(t,p,q,s);t=lathe([(.03,1.75),(0,1.84)],m_('2a2a30'));put(t,p,q,s);t=lathe([(0,-.2),(.09,-.2),(.09,0),(0,0)],m_('ff8a9a',rough=.7));put(t,p,q,s)
def cup(p,s=1,c='f7f3ea',l='5a2f14',rz=-20):mug(p,s,c,l,rz)
def bk(p,sz=(1.3,1.8,.28),c='c23a2a',rz=0,rx=0):
    """合着的书"""
    E_=Euler([math.radians(rx),0,math.radians(rz)]).to_matrix();x,y,z=sz;V_=Vector(p);bx('fff4da',(x*.96,y*.95,z*.8),V_+E_@Vector((.01,0,z/2)),(rx,0,rz),.01,rough=.8,coat=0)
    for q in(.035,z-.035):bx(c,(x,y,.07),V_+E_@Vector((0,0,q)),(rx,0,rz),.025)
    bx(c,(.07,y,z),V_+E_@Vector((-x/2,0,z/2)),(rx,0,rz),.03);bx('ffe08a',(x*.6,y*.12,.075),V_+E_@Vector((0,y*.2,z-.03)),(rx,0,rz),.003)
def pot(p,s=1,c='d9743a'):put(lathe(smooth([(0,0),(.36,0),(.46,.62),(.54,.62),(.56,.78),(.46,.78),(.42,.66),(0,.64)]),m_(c,rough=.7,coat=.1)),p,s=s);sp('4a2e1c',.43,(p[0],p[1],p[2]+.66*s),(s,s,s*.2),rough=.95,coat=0)
def flower(p,h,c,s=1,mid='ffd23a',n=7,tilt=0):
    a=math.radians(tilt);q=Vector(p)+Vector((math.sin(a)*h,0,math.cos(a)*h));tb('4d9a34',[(0,0,0),(math.sin(a)*h*.4+.03,0,h*.55),(q[0]-p[0],0,q[2]-p[2])],.04*s,p)
    for k in range(n):t=k/n*math.tau;sp(c,.2*s,q+Vector((math.cos(t)*.24*s,-.03,math.sin(t)*.24*s)),(1,.42,.72),(0,-math.degrees(t),0),sss=.3)
    sp(mid,.15*s,q+Vector((0,-.08*s,0)),(1,.6,1));leaf((p[0]+.02,p[1],p[2]+h*.35),0,s*.8)
def rose(p,h,s=1,c='d81f34',tilt=0):
    a=math.radians(tilt);q=Vector(p)+Vector((math.sin(a)*h,0,math.cos(a)*h));tb('3d7d2a',[(0,0,0),(math.sin(a)*h*.5,0,h*.5),(q[0]-p[0],0,q[2]-p[2])],.035*s,p);leaf(Vector(p)+Vector((math.sin(a)*h*.5,0,h*.5)),20,s*.7);leaf(Vector(p)+Vector((math.sin(a)*h*.6,0,h*.6)),160,s*.7)
    for k,(r,z) in enumerate(((.30,0),(.25,.05),(.19,.09),(.12,.12))):put(lathe(smooth([(0,-.12),(r*.7,-.1),(r,.08),(r*.92,.24),(r*.8,.22),(r*.7,.05),(0,.0)]),m_(c,rough=.3,sss=.2),wob=lambda a_,z_,k=k:1+.09*math.sin(a_*3+k*1.3)),q+Vector((0,0,z*s)),(tilt*.3,tilt*.5,k*40),s)
def candle(p,h=.8,c='fff1d6',s=1,r=.3):cy(c,r*s,h*s,p,sss=.4);tb('2a1a10',[(0,0,0),(.01,0,.12)],.02*s,(p[0],p[1],p[2]+h*s),s=s);put(lathe(smooth([(0,0),(.09,.06),(.11,.17),(.05,.33),(0,.44)]),m_('ffb52e',emit=5)),(p[0],p[1],p[2]+h*s+.07*s),s=s);sp('fff3c0',.05*s,(p[0],p[1]-.06,p[2]+h*s+.2*s),emit=6)
def clock(p,s=1,c='e8443a',h=10,mi=2,bells=1):
    put(lathe(smooth([(0,0),(.86,0),(.95,.06),(.95,.36),(.86,.42),(0,.42)]),m_(c)),(p[0],p[1]+.2*s,p[2]+1.1*s),(90,0,0),s);cy('fffaf0',.8*s,.04,(p[0],p[1]-.2*s,p[2]+1.1*s),(90,0,0),rough=.6)
    f=lambda a,l,w,cc:bx(cc,(w*s,.03,l*s),(p[0]+math.sin(a)*l*.45*s,p[1]-.27*s,p[2]+1.1*s+math.cos(a)*l*.45*s),(0,math.degrees(a),0),.01)
    for k in range(12):a=k/12*math.tau;bx('2a2a30',(.05*s,.03,(.15 if k%3==0 else .08)*s),(p[0]+math.sin(a)*.66*s,p[1]-.25*s,p[2]+1.1*s+math.cos(a)*.66*s),(0,math.degrees(a),0),.005)
    f((h+mi/12)/12*math.tau,.42,.09,'2a2a30');f(mi/12*math.tau,.62,.06,'2a2a30');sp('2a2a30',.07*s,(p[0],p[1]-.28*s,p[2]+1.1*s))
    for d in(-1,1):
        tb(c,[(d*.5,0,.4),(d*.68,0,.02)],.09*s,(p[0],p[1],p[2]),s=s)
        if bells:sp('ffcf4a',.32*s,(p[0]+d*.55*s,p[1],p[2]+2.05*s),(1,1,.7),(0,d*28,0),metal=.9,rough=.2);
    if bells:tb('d8dade',[(-.3,0,2.15),(0,0,2.4),(.3,0,2.15)],.05*s,p,s=s,metal=1,rough=.2)
def cloth(c,p,r,s,seed=1,h=.32,col2=None):
    """一团衣服"""
    o=ball(m_(c,rough=.85,coat=0,col2=col2,ns=2),1);o.data.transform(__import__('mathutils').Matrix.Scale(1,4));disp(o,.55,.55,sub=2);return put(o,p,r,(s,s*.8,s*h))
def sneaker(p,c,rz,s=1):
    a=math.radians(rz);F=lambda x,y,z:Vector(p)+Vector((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z))*s
    o=ball(m_('ffffff',rough=.5),.5);put(o,F(0,0,.10),(0,0,rz),(.86*s,2.0*s,.24*s));o=ball(m_(c,rough=.6),.5);put(o,F(0,-.42,.28),(0,0,rz),(.80*s,1.1*s,.62*s));put(lathe(smooth([(0,0),(.36,0),(.38,.3),(.33,.62),(.27,.62),(.28,.3),(0,.2)]),m_(c,rough=.6)),F(0,.42,.12),(0,0,rz),(s,1.35*s,s))
    for k in range(4):tb('ffffff',[(-.24,0,0),(0,-.02,.07),(.24,0,0)],.04*s,F(0,-.32+k*.15,.56+k*.05),(0,0,rz),s)
def coin(p,r=(0,0,0),s=1):put(lathe(smooth([(0,.03),(.2,.03),(.24,.06),(.3,.06),(.32,.04),(.32,-.04),(.3,-.06),(0,-.06)]),m_('ffc53a',metal=.85,rough=.24)),p,r,s)
def coins(p,n,s=1,seed=3):
    r=random.Random(seed)
    for k in range(n):coin((p[0]+r.uniform(-.03,.03),p[1]+r.uniform(-.03,.03),p[2]+(.06+k*.12)*s),(0,0,r.random()*99),s)
def rock(c,p,s,seed=0,r=(0,0,0)):o=ball(m_(c,rough=.9,coat=0,bump=.5,bs=6,col2='b9b2a6',ns=2),1);disp(o,.55,1.1,'VORONOI' if seed%2 else 'CLOUDS',2);o.modifiers['d'].texture_coords='GLOBAL';return put(o,p,r,s)
def tuft(p,s=1,n=9,c='5aa83a',seed=1):
    r=random.Random(seed)
    for k in range(n):a=r.uniform(-.9,.9);h=r.uniform(.4,.85)*s;tb(c,[(0,0,0),(a*.25*s,0,h*.6),(a*.62*s,r.uniform(-.1,.1),h)],.05*s,(p[0]+r.uniform(-.16,.16)*s,p[1]+r.uniform(-.1,.1),p[2]),tp=[1.2,.9,.1])
def balloon(c,p,s=1,to=(0,0,0)):
    put(lathe(smooth([(0,-.75),(.12,-.66),(.5,-.1),(.56,.25),(.36,.62),(0,.74)]),m_(c,rough=.12,coat=1,sss=.2)),p,s=s);put(lathe([(0,.1),(.09,-.02),(0,-.02)],m_(c)),(p[0],p[1],p[2]-.8*s),s=s);tb('f4f4f4',[(0,0,0),((to[0]-p[0])*.3+.06,0,(to[2]-p[2]+.8*s)*.5),(to[0]-p[0],to[1]-p[1],to[2]-p[2]+.8*s)],.012,(p[0],p[1],p[2]-.8*s))
def pillow(c,p,r,s=1,sz=(1.5,1.0)):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=24,y_subdivisions=24,size=2);o=C.object;vs=[tuple(v.co) for v in o.data.vertices];n=len(vs);D.objects.remove(o,do_unlink=True);N=25;f=[];V_=[]
    q=lambda x,y:max(0,(1-x**4)*(1-y**4))**.5
    for sg in(1,-1):
        for i in range(N):
            for j in range(N):x=-1+2*i/(N-1);y=-1+2*j/(N-1);k=1-.10*(1-x*x)*y*y-.10*(1-y*y)*x*x;V_.append((x*sz[0]/2*k,y*sz[1]/2*k,sg*.30*q(x,y)))
    for b in(0,N*N):
        for i in range(N-1):
            for j in range(N-1):a=b+i*N+j;f.append((a,a+N,a+N+1,a+1) if b==0 else (a,a+1,a+N+1,a+N))
    return put(mesh(V_,f,m_(c,rough=.85,coat=0)),p,r,s)
def bone(p,rz=0,s=1):
    tb('fff2dc',[(-.5,0,0),(.5,0,0)],.11,p,(0,0,rz),s);a=math.radians(rz)
    for d in(-1,1):
        for e in(-1,1):sp('fff2dc',.16*s,(p[0]+(d*.58*math.cos(a)-e*.11*math.sin(a))*s,p[1]+(d*.58*math.sin(a)+e*.11*math.cos(a))*s,p[2]))
def bush(p,s,c='4f9a3a'):
    for x,y,z,q in((0,0,.35,.5),(-.4,.05,.25,.36),(.42,0,.26,.38),(.1,-.15,.2,.34)):o=sp(c,q*s,(p[0]+x*s,p[1]+y*s,p[2]+z*s),rough=.8,coat=0,bump=1,bs=9)
def car(p,s,c,rz=0):
    a=math.radians(rz);R_=lambda x,y,z:(p[0]+(x*math.cos(a)-y*math.sin(a))*s,p[1]+(x*math.sin(a)+y*math.cos(a))*s,p[2]+z*s)
    bx(c,(1.6*s,.8*s,.36*s),R_(0,0,.38),(0,0,rz),.12*s,rough=.15,coat=1);bx(c,(.86*s,.7*s,.36*s),R_(-.05,0,.70),(0,0,rz),.13*s,rough=.15,coat=1);bx('bfe6ff',(.7*s,.73*s,.22*s),R_(-.05,0,.71),(0,0,rz),.04*s,rough=.05);bx('bfe6ff',(.89*s,.56*s,.22*s),R_(-.05,0,.71),(0,0,rz),.04*s,rough=.05)
    for x in(-.48,.48):
        for y in(-.4,.4):q=cy('24262c',.2*s,.14*s,R_(x,y+(.07 if y>0 else .07),.2),(90,0,rz));cy('d8dade',.1*s,.15*s,R_(x,y+.075,.2),(90,0,rz),metal=1)
    for y in(-.26,.26):sp('fff3b0',.08*s,R_(.8,y,.42),emit=1.5);sp('ff3a2a',.07*s,R_(-.8,y,.42),emit=.6)
def house(p,s=1,c='fff0d0',rf='d8452f',rz=0):
    bx(c,(1.5*s,1.1*s,1.0*s),(p[0],p[1],p[2]+.5*s),(0,0,rz),.03,rough=.7);o=ex(rf,[(-.95,0),(.95,0),(0,.8)],1.36,(p[0],p[1],p[2]+1.0*s),(0,0,rz),s,.05,rough=.6)
    a=math.radians(rz);F=lambda x,z:(p[0]+(x*math.cos(a)+.56*math.sin(a))*s,p[1]+(x*math.sin(a)-.56*math.cos(a))*s,p[2]+z*s);bx('8a4f26',(.34*s,.06*s,.62*s),F(-.02,.31),(0,0,rz),.03);sp('ffd24a',.035*s,Vector(F(.08,.3))+Vector((0,-.05*s,0)))
    for x in(-.48,.48):bx('8fd8ff',(.3*s,.05*s,.3*s),F(x,.6),(0,0,rz),.02,rough=.1,emit=.3);bx('ffffff',(.36*s,.03*s,.04*s),F(x,.42),(0,0,rz),.01)
    bx('b5533a',(.2*s,.2*s,.5*s),(p[0]+.45*s,p[1]+.1*s,p[2]+1.55*s),(0,0,rz),.02)
def lamp(p,s=1,c='2f8a7a'):
    cy(c,.4*s,.1*s,p);tb(c,[(0,0,.08),(-.1,0,.8),(.05,0,1.3),(.45,0,1.6)],.05*s,p,s=s);put(lathe(smooth([(.08,.3),(.16,.28),(.45,-.1),(.42,-.1),(.13,.24),(.0,.25)]),m_(c)),(p[0]+.55*s,p[1],p[2]+1.5*s),(0,28,0),s);sp('fff0b0',.16*s,(p[0]+.62*s,p[1],p[2]+1.42*s),emit=6)
def laptop(p,s=1,rz=0,scr='eaf4ff',c='c9ced8'):
    a=math.radians(rz);bx(c,(1.7*s,1.1*s,.08*s),(p[0],p[1],p[2]+.05*s),(0,0,rz),.03,metal=.6);r=(-14,0,rz);E_=Euler([math.radians(x) for x in r]).to_matrix();o=Vector((p[0]-math.sin(a)*.55*s,p[1]+math.cos(a)*.55*s,p[2]+.08*s))
    bx(c,(1.7*s,.07*s,1.1*s),o+E_@Vector((0,0,.55*s)),r,.03,metal=.6);bx(scr,(1.56*s,.02,.96*s),o+E_@Vector((0,-.045*s,.55*s)),r,.01,emit=.6,rough=.2)
    for i in range(11):
        for j in range(4):x,y=(-.65+i*.13)*s,(.33-j*.14)*s;bx('3a3f4a',(.1*s,.1*s,.03*s),(p[0]+x*math.cos(a)-y*math.sin(a),p[1]+x*math.sin(a)+y*math.cos(a),p[2]+.1*s),(0,0,rz),.01)
    return o,E_
def bubble(p,s=.2):sp('cdeeff',s,p,rough=.04,coat=1,emit=.25);sp('ffffff',s*.22,(p[0]-s*.4,p[1]-s*.75,p[2]+s*.45),emit=1)
def cone(c,p,r=(0,0,0),s=1):
    put(lathe([(0,0),(.36,1.0),(0,1.0)],m_('e8a24e',rough=.7,bump=.8,bs=14)),p,r,s);E_=Euler([math.radians(a) for a in r]).to_matrix();o=ball(m_(c,rough=.5,sss=.4,bump=.5,bs=7),.46);put(o,Vector(p)+E_@Vector((0,0,1.18))*s,r,s)
# ---------- 桌面：每个主题一种 ----------
TB={'wood':None,'grass':('6fb84a','4f9434',.9),'pink':('ffb0c8','f590b0',.5),'desk':('8a5f3e','6d4527',.5),'white':('eef0f4','dfe3ea',.35),'sand':('f2d79a','e4c07a',.95),'stone':('8a7ab0','6a5a92',.85),'blue':('9cc8ee','84b4e0',.5)}
def ground(n):
    if TB.get(n) is None:return table()
    a,b,r=TB[n];m=mat('地'+n,a,r,.3 if r<.6 else 0,col2=b,ns=1.6,bump=.25 if r>.8 else .03,bs=18);o=box(m,(14,5.6,.3),.04);o.location=(0,-1.25,-.15)
    if n=='grass':
        rr=random.Random(3)
        for k in range(170):
            x,y=rr.uniform(-3.4,3.4),rr.uniform(.35,1.45) if k%4 else rr.uniform(-2.6,-1.9);h=rr.uniform(.12,.30);o=lathe([(0,0),(.028,0),(.02,h*.6),(0,h)],m_(rr.choice(['7cc653','5aa63c','8ed463']),rough=.7,coat=0),6);put(o,(x,y,0),(rr.uniform(-14,14),rr.uniform(-22,22),0))
# 主题写成「cut」开头（OUT 目录名带 _cut）：桌子只接影子，出来是透明底，能拼
CUT='_cut' in OUT0;_N=set()
def n0():_N.clear();_N.update(D.objects)
def catch():
    for o in list(D.objects):
        if o in _N:continue
        if o.location.y>.3 and o.dimensions.x<.6:D.objects.remove(o,do_unlink=True);continue   # 草
        if o.dimensions.x<5:D.objects.remove(o,do_unlink=True);continue
        o.is_shadow_catcher=True
for jb in JOB:
    deck,_,ws=jb.partition(':');SCN={};GR='wood';exec(open(f'{HERE}/sc_{deck}.py',encoding='utf8').read())
    for w in(ws.split(',') if ws else SCN):
        if os.path.exists(f'{OUT0}/{w.replace(" ","_")}.png') and not ws:continue   # 渲过的跳过，要重渲就写 主题:词
        t0=time.time();clear();M.clear();D.orphans_purge(do_recursive=True);R.seed(7);CUT and n0();ground(GR);CUT and catch();SCN[w]();c=D.cameras.new('c');c.lens=70;o=D.objects.new('c',c);C.collection.objects.link(o);o.location=(0,-9.2,4.1);o.rotation_euler=(Vector((0,0,.88))-o.location).to_track_quat('-Z','Y').to_euler();S.camera=o
        light((-4,-4,6),620,3.2,'fff1dc');light((5,-2,3.2),160,3,'cfe2ff');light((2.5,4.5,4.5),420,2,'ffd9a8');os.makedirs(OUT0,exist_ok=True);S.render.filepath=f'{OUT0}/{w.replace(" ","_")}.png';bpy.ops.render.render(write_still=True);print('好了',w,round(time.time()-t0),flush=True)
