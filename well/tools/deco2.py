"""第三到第七层的建模，lv1.py 里 exec 进去。每层先改石头的底色，再摆东西"""
def dye(m,lo,hi):
    for n in m.node_tree.nodes:
        if n.type=='VALTORGB':e=n.color_ramp.elements;e[0].color=(*lo,1);e[1].color=(*hi,1)
def ice(c,e=1):return emi(c,e)
LCOL={3:(((.13,.15,.165),(.30,.33,.35)),((.09,.105,.12),(.22,.25,.27)),((.10,.13,.075),(.20,.24,.13))),4:(((.075,.095,.055),(.17,.20,.11)),((.055,.075,.05),(.13,.16,.09)),((.07,.13,.035),(.17,.27,.07))),5:(((.055,.06,.07),(.15,.16,.175)),((.04,.045,.055),(.11,.12,.135)),((.10,.11,.11),(.20,.21,.21))),6:(((.10,.075,.040),(.27,.205,.105)),((.065,.05,.03),(.18,.135,.07)),((.11,.10,.05),(.20,.18,.08))),7:(((.045,.05,.07),(.12,.13,.17)),((.03,.035,.05),(.09,.10,.135)),((.04,.075,.075),(.08,.15,.14)))}
def pal(L):
    a,b,c=LCOL[L];dye(ST,*a);dye(ST2,*b);dye(MO,*c)
    for m in(CRM,OCH,TEA,RUS,VIO,GRN):tone(m,.55,.8)
    if L==3:tone(CRM,1,1.25);tone(RUS,1.5,1.0)
    if L==6:tone(BRS,1.1,1.25)
LF=soft(mat((.105,.20,.07),.45,b=.5,sc=5));LF2=soft(mat((.16,.22,.07),.5,b=.5,sc=5));WHT=soft(mat((.62,.60,.52),.8,b=.4,sc=10));GLD=soft(mat((.44,.29,.10),.32,b=.4,sc=8));DK=mat((.03,.032,.04),.6,b=.4,sc=8)
# ---------- 三：风喉 ----------
def stack(x,y,z0,z1,r,j=.22):
    """一片一片摞起来的石柱"""
    z=z0
    while z<z1:h=U(.22,.6);q=r*(1+.22*nz(x*.3,z*.45,y));cone(random.choice([ST,ST,ST2]),q,q*U(.9,1.05),h+.04,(x+U(-j,j)*r*.4,y,z+h/2),(U(-.05,.05),U(-.05,.05),U(0,3)),9);z+=h
def parasol(x,y,z,s):
    """石伞：底下有一块背阴"""
    stack(x+1.2*s,y+1.4,z,z+3.2*s,.42*s);[cone(random.choice([ST,ST2]),(1.95-.28*k)*s,(1.75-.30*k)*s,.30*s,(x+U(-.1,.1),y+.3,z+(3.1+.27*k)*s),(0,.05,U(0,3)),11) for k in range(4)];moss(x-1.4*s,x+1.4*s,y-.6,y+1,z+4.1*s,int(9*s));[vine(x+U(-1.6,1.6)*s,y-.9,z+3.0*s,U(.5,1.4),.022) for _ in range(5)]
def mill(x,y,z,s,rot=.3,n=6,m=None):
    tube(WD,[(x,y+.2,z),(x,y+.2,z+3.4*s)],.09*s);ball(IR,.14*s,(x,y-.05,z+3.4*s),sub=3)
    for i in range(n):
        a=rot+i/n*6.28;c,q=math.cos(a),math.sin(a);tube(WD,[(x,y,z+3.4*s),(x+c*1.7*s,y,z+(3.4+q*1.7)*s)],.035*s);bm=bmesh.new();v=[bm.verts.new(p) for p in((x+c*.4*s,y-.02,z+(3.4+q*.4)*s),(x+c*1.7*s,y-.02,z+(3.4+q*1.7)*s),(x+c*1.6*s-q*.62*s,y-.22*s,z+(3.4+q*1.6+c*.62)*s),(x+c*.5*s-q*.34*s,y-.12*s,z+(3.4+q*.5+c*.34)*s))];bm.faces.new(v);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=4,use_grid_fill=True);add(mesh(bm,True),m or CRM)
def flags(a,b,y,z,sag,n,ms):
    rope((a,y,z),(b,y,z),.022,sag,CL)
    for i in range(n):f=(i+.6)/n;bm=bmesh.new();X=a+(b-a)*f;Z=z-sag*math.sin(f*3.14)*.98;l=U(.5,.95);k=U(.3,.6);v=[bm.verts.new((X,y,Z)),bm.verts.new((X+.42,y,Z)),bm.verts.new((X+.42+l*k,y-.1,Z-l)),bm.verts.new((X+.10+l*k,y-.1,Z-l*1.1))];bm.faces.new(v);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=5,use_grid_fill=True);[setattr(q.co,'y',q.co.y+.05*math.sin(q.co.z*9+q.co.x*7)) for q in bm.verts];add(mesh(bm,True),random.choice(ms))
def kite():
    """菱形大风筝，背后画着一只蹲着的蛙"""
    bm=bmesh.new();P_=[(0,0,1.7),(1.25,0,.35),(0,0,-1.5),(-1.25,0,.35)];c=bm.verts.new((0,.18,.2));v=[bm.verts.new(p) for p in P_]
    for i in range(4):bm.faces.new((c,v[i],v[(i+1)%4]))
    bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=6,use_grid_fill=True);add(mesh(bm,True),WHT);tube(WD,[(0,-.03,1.72),(0,-.05,-1.52)],.03);tube(WD,[(-1.27,-.03,.35),(0,-.08,.55),(1.27,-.03,.35)],.03);cone(RUS,.42,.10,.62,(0,-.10,-.35),(0,0,0),16);ball(RUS,.24,(0,-.10,.14),(1.1,.25,.9));tube(RUS,[(0,0,-1.5),(.3,0,-2.0),(-.1,0,-2.5),(.25,0,-3.0)],.03);[cone(RUS,.13,.02,.2,(q,0,z),(0,1.57*(1 if k%2 else -1),0),4) for k,(q,z) in enumerate(((.24,-1.9),(.0,-2.3),(.12,-2.75)))]
def slab():
    for k in range(4):box(random.choice([ST,ST2]),(4.0-.55*k,1.9-.2*k,.26),(U(-.06,.06),.2,-.13-.25*k),(U(-.01,.01),U(-.01,.01),0),j=.07,b=.05)
    moss(-1.9,1.9,-.6,.9,0,14);[vine(U(-1.6,1.6),-.7,-.1,U(.6,1.6),.022) for _ in range(6)];tube(BRS,[(-1.5,-.8,-.1),(0,-.86,-.14),(1.5,-.8,-.1)],.03)
def fdoor():
    """风门：石框里一面厚厚的布帆，被风顶得死死的"""
    box(WD,(1.05,.22,.2),(0,0,4.25),j=.02);box(WD,(1.05,.22,.18),(0,0,.08),j=.02);[box(WD,(.12,.2,4.3),(q,0,2.15),j=.02) for q in(-.48,.48)];cloth(CRM,0,-.12,4.18,.98,4.05,.0,3,1);[box(WD,(1.0,.08,.09),(0,-.2,z),(0,.05,0)) for z in(1.1,2.1,3.1)];spiral(RUS,0,-.34,2.6,.34)
def ray():
    """影鳐：薄得像一张纸的大鳐鱼，风一停就摔下来"""
    bm=bmesh.new();n,k=60,14;V_=[]
    for i in range(n+1):
        u=i/n;w=(math.sin(min(1,u*1.25)*3.14)**.8)*(1.0 if u<.62 else max(0,1-(u-.62)/.38)**.7)+.02;V_.append([bm.verts.new((3.0-u*5.2,(-1+2*j/k)*1.3*w,.22*math.cos((-1+2*j/k)*1.5)+.10*math.sin(u*9+j*.5)*abs(-1+2*j/k))) for j in range(k+1)])
    for a,b in zip(V_,V_[1:]):[bm.faces.new((a[j],a[j+1],b[j+1],b[j])) for j in range(k)]
    o=add(mesh(bm,True),soft(mat((.20,.215,.23),.7,b=.6,sc=9)),(0,0,.05),(.42,0,0));md=o.modifiers.new('s','SOLIDIFY');md.thickness=.04
    for i in range(15):
        f=i/14;x=2.6-f*4.4;w=(math.sin(min(1,(f*.85+.06)*1.25)*3.14)**.8);[tube(WHT,[(x,0,.33),(x-.25,q*.6*w,.30),(x-.5,q*1.15*w,.10)],.028,True) for q in(-1,1)]
    tube(WHT,[(2.7,0,.30),(.5,0,.40),(-2.1,0,.24)],.06,True);tube(DK,[(-2.0,0,.2),(-3.2,-.2,.35),(-4.3,.1,.15)],.05,True)
    for q in(-1,1):ball(WHT,.17,(2.15,-.42+q*.24,.36),(1,.8,.7));ball(VOID,.08,(2.2,-.53+q*.24,.42),sub=3);tube(WHT,[(2.8,q*.2-.1,.2),(3.1,q*.3-.1,.22),(3.25,q*.16-.1,.12)],.05,True)
def rbell():lathe(GLD,[(.26,0),(.27,.03),(.20,.16),(.17,.34),(.08,.42),(0,.44)],(0,0,0),n=30);add(ring(.07,.02),GLD,(0,0,.48),(1.57,0,0));ball(IR,.05,(0,0,-.02),sub=2)
# ---------- 四：叶盘 ----------
def pad(x,y,z,r,m=None,stem=6,cup=.12,q=1):
    lathe(m or random.choice([LF,LF2]),[(0,-.06),(r*.5,-.05),(r*.92,.0),(r*1.0,cup*r),(r*1.03,cup*r+.02),(r*.94,.05),(r*.5,.0),(0,-.01)],(x,y,z),(U(-.05,.05),U(-.05,.05),0),52,.015)
    for i in range(int(12*q)):a=i/int(12*q)*6.28;tube(LF2,[(x,y,z+.02),(x+math.cos(a)*r*.5,y+math.sin(a)*r*.5,z+.035),(x+math.cos(a)*r*.93,y+math.sin(a)*r*.93,z+.05)],.018*r**.5)
    if stem:tube(GRN,[(x,y,z-.05),(x+U(-.6,.6),y+.2,z-stem*.5),(x+U(-1,1),y,z-stem)],.11*r**.5)
def lotus(x,y,z,s,lit=1):
    m=soft(mat((.60,.42,.40),.6,b=.2,sc=6))
    for k,(n,t,l) in enumerate(((9,1.15,1.0),(8,.75,.9),(6,.38,.75))):
        for i in range(n):a=i/n*6.28+k*.4;d=Vector((math.cos(a)*math.sin(t),math.sin(a)*math.sin(t)*.8,math.cos(t)));ball(m,.30*s,(x+d.x*.42*s*l,y+d.y*.42*s*l,z+.12*s+d.z*.42*s*l),(.55,.30,1.35),d.to_track_quat('Z','Y').to_euler(),sub=3)
    if lit:ball(emi((1,.72,.38),2.2),.12*s,(x,y-.05,z+.30*s),sub=3);light('POINT',9*s*s,(x,y-.5,z+.6*s),(1,.68,.38),shadow_soft_size=.3)
def reed(x,y,z,n,h):
    for i in range(n):X=x+U(-.6,.6);l=h*U(.6,1.1);tube(GRN,[(X,y+U(-.2,.2),z),(X+U(-.1,.1),y,z+l*.6),(X+U(-.6,.6),y,z+l)],.025,True);(lathe(CLY,[(.0,0),(.07,.06),(.07,.42),(.0,.5)],(X+U(-.1,.1),y,z+l*.8),n=10) if i%3==0 else 0)
def plate():
    box(ST,(1.7,1.2,.20),(0,0,-.10),j=.03,b=.05);cone(BRS,.62,.58,.16,(0,-.05,.03),(0,0,0),26);add(ring(.62,.035),BRS,(0,-.05,.10));spiral(ST2,0,-.68,.02,.2)
def _toad(cm,fm,eye,lamp=0,s=1,sit=0,scf=None):
    """披斗篷的小蛙：主角、石像、诱饵都是同一个模子"""
    lathe(cm,[(.33*s,0),(.43*s,.03*s),(.42*s,.16*s),(.36*s,.46*s),(.30*s,.70*s),(.20*s,.92*s)],(0,0,0),(0,0,0),40,.035);ball(cm,.40*s,(0,.05*s,1.20*s),(1.02,1,1.0),sub=5);ball(fm,.335*s,(0,-.14*s,1.17*s),(1.05,.92,.95),sub=5);add(ring(.33*s,.04*s),cm,(0,-.13*s,1.18*s),(1.57,0,0))
    for q in(-1,1):ball(eye,.05*s,(q*.135*s,-.435*s,1.20*s),(1,.4,1.25),sub=3);ball(fm,.12*s,(q*.17*s,-.14*s,.06*s),(1.1,1.3,.7),sub=3)
    tube(eye,[(-.05*s,-.455*s,1.07*s),(0,-.462*s,1.055*s),(.05*s,-.455*s,1.07*s)],.010*s)
    if scf:add(ring(.25*s,.085*s),scf,(0,0,.92*s))
def stoad():
    m=soft(mat((.24,.215,.17),.9,b=.9,sc=6)) if 1 else ST;_toad(m,m,VOID);tube(m,[(-.2,-.25,.62),(-.1,-.48,.60),(.08,-.50,.62)],.075);tube(m,[(.2,-.25,.62),(.1,-.48,.58)],.075);[tube(VOID,[(U(-.3,.3),-.38,U(.2,.8)),(U(-.3,.3),-.42,U(.2,.8))],.008) for _ in range(6)];moss(-.35,.35,-.3,.2,.05,5,.6);moss(-.2,.2,-.1,.2,1.56,4,.6);box(ST2,(1.15,1.0,.12),(0,0,-.05),j=.03)
def wtoad():
    _toad(soft(mat((.30,.29,.265),.95,b=.6,sc=24)),mat((.80,.56,.16),.7,b=.1),BK);tube(mat((.80,.56,.16),.7,b=.1),[(-.2,-.25,.62),(0,-.46,.72),(.2,-.25,.62)],.07)
def lure():
    """招手的小蛙：远看跟主角一个样"""
    _toad(soft(mat((.26,.27,.24),.95,b=.6,sc=24)),mat((.62,.50,.22),.6,b=.1),BK,s=.62,scf=mat((.36,.09,.06),.9,b=.4,sc=18));tube(mat((.62,.50,.22),.6,b=.1),[(.16,-.2,.42),(.34,-.24,.56),(.36,-.24,.80)],.05);tube(IR,[(.36,-.24,.84),(.34,-.24,.70)],.012)
def _maw(front):
    """叶盘嘴：合起来以前就是一张漂着的叶子，边上一圈软刺"""
    m=LF;n=46
    for i in range(n):
        a=i/n*6.28
        if (math.sin(a)<-.02)!=front:continue
        r=2.0;tube(LF2,[(math.cos(a)*r,math.sin(a)*r*.8,.08),(math.cos(a)*(r+.16),math.sin(a)*(r+.16)*.8,.34),(math.cos(a)*(r+.02),math.sin(a)*(r+.02)*.8,.62)],.045,True)
    bm=bmesh.new();V_=[[bm.verts.new((math.cos(a_)*r*2.05,math.sin(a_)*r*2.05*.8,z)) for a_ in [((math.pi if front else 0)+i/24*math.pi) for i in range(25)]] for r,z in((.02,-.02),(.5,-.03),(.92,.0),(1.0,.12),(1.02,.10),(.95,-.08),(.5,-.16),(.02,-.16))]
    for a,b in zip(V_,V_[1:]):[bm.faces.new((a[i],a[i+1],b[i+1],b[i])) for i in range(24)]
    add(mesh(bm,True),m)
    if not front:ball(mat((.34,.09,.10),.4,b=.5,sc=7),1.0,(0,.2,-.02),(1.45,1.0,.06),sub=4)
def mawb():_maw(False)
def mawf():_maw(True)
def rweight():lathe(BRS,[(.20,0),(.27,.04),(.25,.12),(.17,.34),(.13,.36),(0,.38)],(0,0,0),n=8,sm=False);add(ring(.075,.022),BRS,(0,0,.43),(1.57,0,0));spiral(ST2,0,-.235,.16,.07)
# ---------- 五：骨海 ----------
def skull(x=0,y=0,z=0,s=1):
    ball(BN,.62*s,(x,y,z+.62*s),(1.15,1.05,.92),j=.08,sub=5);ball(BN,.40*s,(x,y-.36*s,z+.30*s),(1.35,1,.62),j=.08);[ball(VOID,.17*s,(x+q*.27*s,y-.56*s,z+.62*s),(1,.6,1.15),sub=4) for q in(-1,1)];ball(VOID,.06*s,(x,y-.72*s,z+.40*s),(.8,.5,1.4),sub=3)
    for i in range(8):cone(BN,.045*s,.02*s,.16*s,(x+(-.35+i*.1)*s,y-.68*s,z+.13*s),n=8)
def spine(x0,y,z,n,s,amp=.6,ph=0):
    for i in range(n):X=x0+i*.92*s;Z=z+amp*math.sin(i*.33+ph);ball(BN,.40*s,(X,y,Z),(.85,1,.95),(0,U(-.2,.2),0),j=.2,sub=3);tube(BN,[(X,y,Z+.2*s),(X-.18*s,y,Z+1.0*s)],.12*s,True);[tube(BN,[(X,y+q*.2,Z),(X+.05,y+q*.7*s,Z-.2*s)],.10*s,True) for q in(-1,1)]
def bigrib(x,y,z,h,s=1,lean=1,n=1):tube(BN,[(x,y,z),(x+lean*h*.30,y-.1,z+h*.55),(x+lean*h*.02,y-.5,z+h)],.30*s,True);ball(BN,.42*s,(x,y,z),(1.1,1,.8),j=.2,sub=3)
def pbridge():
    m=soft(mat((.42,.33,.20),.8,b=.5,sc=9))
    for i in range(12):box(m,(.46,2.3,.13),(-2.75+i*.5,.2,-.08+U(-.015,.0)),(0,U(-.02,.02),U(-.03,.03)),j=.02,b=.02)
    for y in(-.9,1.3):tube(m,[(-3,y,-.2),(0,y,-.24),(3,y,-.2)],.08)
    for q in(-2.8,-1.4,0,1.4,2.8):box(m,(.10,.10,1.0),(q,1.35,.45));ball(m,.08,(q,1.35,.98),sub=2)
    rope((-2.8,1.35,.9),(2.8,1.35,.9),.025,.12,CL)
def rlens():add(ring(.17,.025),GLD,(0,0,.32),(1.57,0,0));cone(emi((.7,.85,1),.8,.6),.155,.155,.015,(0,0,.32),(1.57,0,0),28);tube(WD,[(0,0,.15),(0,0,-.05)],.028)
def diary():box(CLY,(.62,.46,.07),(0,0,.42),(.42,0,0),j=.01);box(CRM,(.56,.40,.09),(0,-.02,.46),(.42,0,0),j=.01);box(ST2,(.85,.6,.42),(0,.06,.18),j=.06,b=.05);tube(RUS,[(.05,-.2,.44),(.08,-.32,.30)],.02)
# ---------- 六：倒城 ----------
def tower(x,y,ztop,s,h,flip=1,lit=1,m=None):
    """一栋楼，flip=-1 就从顶上倒着挂下来"""
    Z=lambda q:ztop+flip*q;m=m or random.choice([ST,ST2,PLA]);w=1.5*s
    box(m,(w,w*.8,h),(x,y,Z(h/2)),j=.05,b=.05);[box(GLD,(w*1.12,w*.92,.10*s),(x,y,Z(q)),j=.01) for q in(0.05,h*.5,h)]
    lathe(random.choice([SLA,CLY,GLD]),[(w*.72,0),(w*.60,.18*s*flip),(w*.28,.72*s*flip),(w*.07,1.15*s*flip),(0,1.6*s*flip)],(x,y,Z(h)),n=18);ball(GLD,.09*s,(x,y,Z(h+1.62*s)),sub=2)
    for r in range(int(h/(.85*s))):
        for q in(-.36,0,.36):
            if random.random()<.72:box(AMB if random.random()<lit*.55 else VOID,(.20*s,.06,.36*s),(x+q*s,y-w*.405,Z(.45*s+r*.85*s)),b=.01);box(GLD,(.26*s,.04,.03*s),(x+q*s,y-w*.42,Z(.24*s+r*.85*s)))
    if lit:light('POINT',7*s,(x,y-w,Z(h*.5)),(1,.62,.28),shadow_soft_size=.4)
def column(x,y,z0,z1,r,m=None):
    lathe(m or ST,[(r*1.5,0),(r*1.5,.18),(r*1.15,.30),(r,.5),(r*.92,z1-z0-.6),(r*1.1,z1-z0-.35),(r*1.55,z1-z0-.18),(r*1.55,z1-z0)],(x,y,z0),n=20,w=.03);[add(ring(r*1.2,.05),GLD,(x,y,q)) for q in(z0+.34,z1-.36)]
def chand(x,y,z,s,c=3):
    rope((x,y,z+c),(x,y,z+.3*s),.03,0,IR);add(ring(.8*s,.05*s),GLD,(x,y,z));add(ring(.45*s,.04*s),GLD,(x,y,z+.35*s))
    for i in range(8):a=i/8*6.28;X,Y=x+math.cos(a)*.8*s,y+math.sin(a)*.8*s;tube(GLD,[(x,y,z+.4*s),(X,Y,z)],.02*s);cone(CRM,.035*s,.035*s,.18*s,(X,Y,z+.1*s),n=8);ball(FLM,.035*s,(X,Y,z+.24*s),(1,1,1.8),sub=2)
    light('POINT',22*s,(x,y-.3,z+.3),(1,.60,.26),shadow_soft_size=.4)
def rtag():box(GLD,(.46,.05,.30),(0,0,.17),b=.03);[ball(GLD,.03,(q,-.03,.17),sub=2) for q in(-.19,.19)];rope((-.16,0,.32),(.16,0,.32),.012,-.18,CL)
def zdoor():
    for i in range(4):box(ST,(1.1,.5,1.06),(0,0,.53+i*1.06),j=.05,b=.05)
    lathe(ST2,[(.42,0),(.40,.08),(.30,.10),(0,.10)],(0,-.24,2.2),(1.57,0,0),30);add(ring(.30,.03),BRS,(0,-.36,2.2),(1.57,0,0));ball(emi((.45,.75,.85),1.4),.09,(0,-.38,2.2),(1,.4,1),sub=3)
def tent2(x,y,z,s):tent(x,y,z,s,CRM,0)
