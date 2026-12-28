"""摆设库：lv1.py 里 exec 进去。每样都能单独放，别的层也能接着用"""
OCH=mat((.44,.27,.08),.95,b=.4,sc=22);TEA=mat((.09,.27,.27),.95,b=.4,sc=22);RUS=mat((.40,.12,.055),.95,b=.4,sc=22);CRM=mat((.50,.45,.34),.95,b=.4,sc=22);BRS=mat((.42,.27,.085),.34,b=.3,sc=9);PLA=mat((.36,.33,.27),.95,b=.5,sc=6);CLY=mat((.33,.15,.08),.8,b=.4,sc=10);GRN=mat((.10,.20,.12),.95,b=.4,sc=22);SLA=mat((.07,.10,.13),.7,b=.5,sc=8);AMB=emi((1,.52,.17),3.2);FLM=emi((1,.62,.25),14);BLO=emi((.55,.80,1),2.0);PNK=emi((1,.45,.42),1.3)
def cloth(m,x,y,z,w,h,rag=.25,fold=5,ph=None,lean=0):
    """挂着的布：有褶、下边破"""
    ph=U(0,9) if ph is None else ph;bm=bmesh.new();n,k=max(10,int(w*16)),max(8,int(h*7));V=[]
    for j in range(k+1):
        v=j/k;V.append([bm.verts.new((x+(i/n-.5)*w*(1-.06*v*math.sin(v*3))+lean*v*v,y+.07*math.sin(i/n*fold*6.28+ph+v)*(.3+v),z-v*h*(1-rag*(.5+.5*nz(i*.35,ph,3)*2.2)*(v>.8 or v))-.05*w*math.sin(i/n*3.14))) for i in range(n+1)])
    for a,b in zip(V,V[1:]):
        for i in range(n):
            if j and nz(a[i].co.x*2.6,a[i].co.z*2.6,ph)>.50:continue
            bm.faces.new((a[i],a[i+1],b[i+1],b[i]))
    return add(mesh(bm,True),m)
def banner(x,y,z,w,h,m,sig=1):
    tube(WD,[(x-w*.62,y,z+.04),(x+w*.62,y,z+.04)],.05);cloth(m,x,y-.05,z,w,h)
    if sig:
        yy=y-.17;cx,cz=x,z-h*.42;p=CRM if m is not CRM else RUS # 记号：一只耳朵（往里卷的一道），上头斜划一笔
        tube(p,[(cx+math.cos(t*.62+.5)*w*.30*(1-t/19),yy,cz+math.sin(t*.62+.5)*w*.37*(1-t/19)) for t in range(17)],.027*w)
        tube(m if 0 else p,[(cx-.36*w,yy-.02,cz-.40*w),(cx+.02,yy-.03,cz+.02),(cx+.38*w,yy-.02,cz+.44*w)],.030*w)
def window(x,y,z,s=1,lit=1,m=None):
    box(WD,(1.10*s,.22,1.36*s),(x,y,z),j=.03,b=.04);box(AMB if lit else VOID,(.84*s,.06,1.08*s),(x,y-.10,z));box(WD,(.07*s,.10,1.1*s),(x,y-.13,z));box(WD,(.86*s,.10,.07*s),(x,y-.13,z+.12*s));box(ST2,(1.36*s,.42,.13*s),(x,y-.12,z-.74*s),j=.03)
    if lit:light('POINT',16*s*s,(x,y-.9,z),(1,.55,.22),shadow_soft_size=.3)
    else:cloth(m or CRM,x-.12*s,y-.16,z+.50*s,.6*s,.9*s)
    for q in(-1,1):box(m and GRN or TEA,(.42*s,.07,1.1*s),(x+q*.80*s,y-.10,z),(0,U(-.03,.03),q*.35),j=.03)
def pot(x,y,z,s,m=None,plant=1):
    m=m or CLY;lathe(m,[(.20*s,0),(.30*s,.16*s),(.27*s,.36*s),(.21*s,.42*s),(.25*s,.47*s)],(x,y,z),n=20)
    if plant:
        for i in range(9):a=U(0,6.28);tube(GRN,[(x,y,z+.42*s),(x+math.cos(a)*.16*s,y+math.sin(a)*.14*s,z+.72*s),(x+math.cos(a)*.38*s,y+math.sin(a)*.3*s,z+U(.5,.85)*s)],.022*s,True)
def jars(x,y,z,n):
    box(WD,(n*.36+.3,.46,.07),(x,y,z-.04));[tube(WD,[(x+q*(n*.18),y+.2,z-.05),(x+q*(n*.18),y-.12,z-.05),(x+q*(n*.18),y+.2,z-.36)],.03) for q in(-1,1)]
    for i in range(n):q=U(.55,.9);lathe(random.choice([CLY,TEA,PLA,BRS,SLA]),[(.13*q,0),(.17*q,.14*q),(.14*q,.32*q),(.08*q,.38*q),(.10*q,.43*q)],(x+(i-(n-1)/2)*.36,y,z),n=16)
def candles(x,y,z,n,w=.8,hot=1):
    for i in range(n):
        X,Y,h=x+U(-w,w),y+U(-.22,.22),U(.10,.46);cone(CRM,.055,.045,h,(X,Y,z+h/2),n=12);ball(CRM,.075,(X,Y,z+.02),(1.5,1.5,.4),j=.3,sub=2)
        if random.random()<hot:ball(FLM,.030,(X,Y,z+h+.055),(1,1,1.9),sub=2)
    if hot>0:light('POINT',7+n*1.6,(x,y-.5,z+.5),(1,.55,.22),shadow_soft_size=.3)
def drum(x,y,z,s,rot=0,torn=1):
    rx=(math.pi/2-.25,0,rot) if rot else (0,0,0);cone(RUS,.52*s,.52*s,.66*s,(x,y,z+(.5 if rot else .33)*s),rx,24);d=Vector((0,0,1));d.rotate(mathutils.Euler(rx));c=Vector((x,y,z+(.5 if rot else .33)*s))+d*.34*s;cone(CRM,.50*s,.50*s,.05,tuple(c),rx,24)
    for q in(-.30,.30):c=Vector((x,y,z+(.5 if rot else .33)*s))+d*q*s;tor=bpy.ops;add(ring(.53*s,.035*s),BRS,tuple(c),rx)
    if torn:
        c=Vector((x,y,z+(.5 if rot else .33)*s))+d*.375*s;X=Vector((1,0,0));Y=d.cross(X)
        tube(VOID,[tuple(c+(X*a+Y*b)*s) for a,b in((-.34,.20),(-.12,.03),(.05,.06),(.30,-.22))],.035*s,True);tube(VOID,[tuple(c+(X*a+Y*b)*s) for a,b in((.02,.05),(.10,.22),(.06,.36))],.028*s,True)
def ring(R0,r,n=36,k=8):
    bm=bmesh.new();V=[[bm.verts.new(((R0+r*math.cos(j/k*6.2832))*math.cos(i/n*6.2832),(R0+r*math.cos(j/k*6.2832))*math.sin(i/n*6.2832),r*math.sin(j/k*6.2832))) for j in range(k)] for i in range(n)]
    for i in range(n):
        for j in range(k):bm.faces.new((V[i][j],V[(i+1)%n][j],V[(i+1)%n][(j+1)%k],V[i][(j+1)%k]))
    return mesh(bm,True)
def gong(x,y,z,s,crack=1):
    for q in(-1,1):box(WD,(.16*s,.2*s,2.5*s),(x+q*1.05*s,y,z+1.2*s),(0,q*.03,0),j=.03);box(WD,(.2*s,.9*s,.14*s),(x+q*1.05*s,y,z+.07*s))
    box(WD,(2.7*s,.22*s,.2*s),(x,y,z+2.45*s),j=.03);lathe(BRS,[(.80*s,.10*s),(.82*s,.0),(.74*s,-.05*s),(.34*s,-.06*s),(.26*s,-.15*s),(0,-.17*s)],(x,y,z+1.32*s),(math.pi/2,0,0),40)
    for q in(-1,1):rope((x+q*.5*s,y,z+1.92*s),(x+q*.5*s,y,z+2.38*s),.025,0,CL)
    if crack:tube(VOID,[(x+.1*s,y-.08*s,z+2.1*s),(x+.22*s,y-.10*s,z+1.7*s),(x+.05*s,y-.17*s,z+1.45*s)],.022*s)
def horn(x,y,z,s,rot=(0,0,0),m=None):
    lathe(m or BRS,[(.05*s,2.4*s),(.07*s,1.8*s),(.11*s,1.1*s),(.20*s,.55*s),(.38*s,.2*s),(.66*s,.0),(.70*s,.02*s),(.62*s,.04*s),(.34*s,.24*s),(.16*s,.55*s)],(x,y,z),rot,36)
def bellp(x,y,z,s,rot=(0,0,0),m=None):lathe(m or BRS,[(.44*s,0),(.42*s,.06*s),(.33*s,.22*s),(.28*s,.45*s),(.20*s,.60*s),(0,.66*s)],(x,y,z),rot,26)
def organ(x,y,z,n,s=1):
    box(WD,(n*.44*s+.5,.9,1.1*s),(x,y,z+.55*s),j=.05,b=.05);box(WD,(n*.44*s+.8,1.1,.16),(x,y,z+1.16*s),j=.03)
    for i in range(n):
        h=s*(2.0+1.7*math.sin((i+.5)/n*math.pi)+U(-.1,.1));X=x+(i-(n-1)/2)*.44*s;cone(BRS if i%5 else SLA,.17*s,.17*s,h,(X,y,z+1.2*s+h/2),(U(-.01,.01),U(-.02,.02),0),20);box(VOID,(.17*s,.06,.12*s),(X,y-.16*s,z+1.62*s));cloth(random.choice([RUS,CRM,OCH]),X,y-.05,z+1.2*s+h+.10,.30*s,.45*s,.4) if i%2 else None;ball(random.choice([RUS,CRM,OCH]),.17*s,(X,y,z+1.2*s+h+.03),(1,1,.7),j=.35,sub=3)
def barrel(x,y,z,s,m=None):
    lathe(m or WD,[(.36*s,0),(.45*s,.3*s),(.47*s,.5*s),(.45*s,.7*s),(.36*s,1.0*s),(.30*s,1.0*s),(0,.94*s)],(x,y,z),(0,0,U(0,3)),18,sm=False)
    for q,r in((.16,.42),(.84,.42),(.5,.475)):add(ring(r*s,.024*s),IR,(x,y,z+q*s))
def sack(x,y,z,s,m=None):ball(m or CRM,.42*s,(x,y,z+.30*s),(1,.85,.9),j=.16);ball(m or CRM,.13*s,(x+.02,y,z+.72*s),(1,1,1.1),j=.3,sub=3);add(ring(.10*s,.03*s),RUS,(x+.01,y,z+.63*s))
def ladder(x,y,z,h,lean=.2):
    for q in(-.24,.24):tube(WD,[(x+q,y,z),(x+q+lean,y+.25,z+h)],.045)
    for i in range(int(h/.36)):f=(i+.6)*.36/h;tube(WD,[(x-.27+lean*f,y+.25*f,z+h*f),(x+.27+lean*f,y+.25*f,z+h*f)],.032)
def cage(x,y,z,s,chain=3,full=1):
    tube(IR,[(x,y,z+1.9*s),(x,y,z+1.9*s+chain)],.03);cone(IR,.62*s,.62*s,.08*s,(x,y,z),n=24);add(ring(.62*s,.035*s),IR,(x,y,z+1.2*s))
    for i in range(14):a=i/14*6.28;tube(IR,[(x+math.cos(a)*.6*s,y+math.sin(a)*.6*s,z),(x+math.cos(a)*.62*s,y+math.sin(a)*.62*s,z+1.2*s),(x+math.cos(a)*.3*s,y+math.sin(a)*.3*s,z+1.75*s),(x,y,z+1.92*s)],.022*s)
    if full:cloth(random.choice([RUS,TEA,OCH]),x+.1,y-.66*s,z+1.1*s,.7*s,1.3*s,.5);ball(CRM,.24*s,(x-.1,y,z+.2*s),(1.3,1,.7),j=.4)
def tent(x,y,z,s,m,lit=1):
    bm=bmesh.new();n=16;T=[bm.verts.new((x+(i/n-.5)*.3*s,y+.4,z+2.2*s-.12*s*math.sin(i/n*3.14))) for i in range(n+1)];B=[bm.verts.new((x+(i/n-.5)*3.4*s+U(-.03,.03),y-.5+.10*math.sin(i*1.9),z+(0 if abs(i-n*.5)>2 else .9*s*(1-abs(i-n*.5)/3)))) for i in range(n+1)];M=[bm.verts.new(((a.co.x*.5+b.co.x*.5)*1.0+(b.co.x-x)*-.10,(a.co.y+b.co.y)/2+.10*math.sin(i*1.9),(a.co.z+b.co.z)/2)) for i,(a,b) in enumerate(zip(T,B))]
    for a,b in((T,M),(M,B)):[bm.faces.new((a[i],a[i+1],b[i+1],b[i])) for i in range(n)]
    add(mesh(bm,True),m);tube(WD,[(x,y+.4,z),(x,y+.4,z+2.6*s)],.06);box(VOID,(2.4*s,.05,.9*s),(x,y+.5,z+.4*s))
    if lit:light('POINT',26*s,(x,y-.05,z+.55*s),(1,.52,.2),shadow_soft_size=.15);ball(AMB,.12*s,(x,y+.2,z+.5*s),sub=3)
def boat(x,y,z,s,rot=0,m=None):
    bm=bmesh.new();n,k=20,8;V=[]
    for i in range(n+1):
        u=i/n*2-1;w=.62*(1-abs(u)**2.6)+.02;V.append([bm.verts.new((u*2.3*s,math.cos(j/k*math.pi)*w*s,(-math.sin(j/k*math.pi)*.62*(1-.55*u*u)+.42*u*u)*s)) for j in range(k+1)])
    for a,b in zip(V,V[1:]):[bm.faces.new((a[j],a[j+1],b[j+1],b[j])) for j in range(k)]
    add(mesh(bm),m or WD,(x,y,z),(0,rot,0))
    for q in(-1,1):add(tubeo(BRS if m else WD,[(math.cos(math.pi*(q<0))*1+0,0,0),(0,0,0)],.001),WD) if 0 else None
def bloom(x,y,z,n,s=1,m=None,e=1):
    for i in range(n):
        X,h=x+U(-.55,.55)*s,U(.35,.95)*s;tx=X+U(-.2,.2)*s;tube(GRN,[(X,y,z),(X+U(-.05,.05),y,z+h*.6),(tx,y,z+h)],.018*s)
        for k in range(5):a=k/5*6.28;ball(m or BLO,.055*s,(tx+math.cos(a)*.065*s,y-.02+math.sin(a)*.03,z+h+math.sin(a)*.05*s),(1,.6,.9),sub=2)
        for k in(.3,.55):ball(GRN,.08*s,(X+U(-.1,.1)*s,y,z+h*k),(1.5,.5,.35),(0,U(-.6,.6),0),sub=2)
    if e:c=(1,.5,.45) if m is PNK else (.5,.75,1);light('POINT',5*s,(x,y-.35,z+.6*s),c,shadow_soft_size=.2)
def roots(x0,x1,y,z0,z1,n,r=.16):
    for i in range(n):
        x=U(x0,x1);l=U(.5,1);tube(BARK,[(x,y,z1),(x+U(-.5,.5),y-.12,z1-(z1-z0)*l*.4),(x+U(-1,1),y-.05,z1-(z1-z0)*l*.75),(x+U(-1.6,1.6),y,z1-(z1-z0)*l)],r*U(.4,1.2),True)
def mural(x,y,z,w,h,k):
    """墙上的画：灰泥底子掉了皮，画的都是「别出声」"""
    if k==3:box(PLA,(w+.35,.09,h+.1),(x,y-.02,z+.05),(0,.012,0),j=.07,b=.02);y-=.035
    for i in range(int(w*h*2.4) if k!=3 else 0):box(PLA,(U(.6,1.2),.07,U(.5,.95)),(x+U(-.5,.5)*(w-.7),y+U(-.012,.012),z+U(-.5,.5)*(h-.6)),(0,U(-.25,.25),0),j=.12,b=.01)
    Y=y-.055
    def ln(m,P,r=.045):tube(m,[(x+a*w,Y+U(-.004,.004),z+b*h) for a,b in P],r)
    def ci(m,a,b,r,rr=.045,t0=0,t1=6.2832,n=20):tube(m,[(x+a*w+math.cos(t0+(t1-t0)*i/n)*r,Y,z+b*h+math.sin(t0+(t1-t0)*i/n)*r) for i in range(n+1)],rr)
    def dot(m,a,b,r,s=(1,1)):ball(m,r,(x+a*w,Y+.02,z+b*h),(s[0],.10,s[1]),sub=3)
    if k==0: # 坑里一只大眼，一圈圈声音往下传，上头一排小蛙
        [ci(TEA,0,-.16,r,.035) for r in(h*.20,h*.27,h*.34)];dot(OCH,0,-.16,h*.15);dot(VOID,0,-.16,h*.065)
        for i in range(6):a=-.40+i*.16;dot(CRM,a,.36,.11,(1,1.1));dot(RUS,a,.27,.10,(1.2,.8));ln(TEA,[(a,.18),(a+U(-.02,.02),.05)],.02)
    if k==1: # 蛙把手指竖在嘴前
        dot(OCH,0,.12,h*.20,(1.15,1));dot(CRM,0,-.24,h*.24,(1,1));[dot(CRM,q*.16,.30,h*.075) for q in(-1,1)];[dot(VOID,q*.16,.30,h*.035) for q in(-1,1)];ln(VOID,[(-.14,.06),(0,.035),(.14,.06)],.03);ln(RUS,[(.02,-.22),(.02,-.02),(.02,.12)],.075);ci(BRS,0,.05,h*.46,.03)
    if k==3: # 钟室的谜底：三口大小不同的钟，底下点着一、二、三支蜡烛，一根线把它们从一连到三
        for a,b,r,n in((.33,.10,.40,1),(-.33,.10,.55,2),(.0,.10,.27,3)):
            X,Z=x+a*w,z+b*h;tube(BRS,[(X-r*.95,Y,Z-r*.75),(X-r*.70,Y,Z-r*.1),(X-r*.42,Y,Z+r*.75),(X,Y,Z+r*1.0),(X+r*.42,Y,Z+r*.75),(X+r*.70,Y,Z-r*.1),(X+r*.95,Y,Z-r*.75)],.055);tube(BRS,[(X-r*1.0,Y,Z-r*.75),(X+r*1.0,Y,Z-r*.75)],.06);lathe(OCH,[(r*.93,-r*.72),(r*.66,-r*.1),(r*.40,r*.72),(0,r*.96)],(X,Y+.05,Z),n=30).scale=(1,.10,1);ball(RUS,r*.18,(X,Y,Z-r*.95),(1,.4,1),sub=3)
            for i in range(n):q=X+(i-(n-1)/2)*.23;box(CRM,(.085,.06,.30),(q,Y,z-.27*h),b=.01);ball(AMB,.062,(q,Y-.02,z-.27*h+.225),(1,.5,1.7),sub=2)
        for i in range(5):dot(TEA,-.4+i*.2,-.44,.05,(1.6,.6))
    if k==2: # 往下走的队伍，每个人手里的铃都被布包着
        for i in range(7):a=-.42+i*.135;b=.30-i*.085;dot([OCH,CRM,TEA][i%3],a,b,.13,(.9,1.2));dot(CRM,a,b+.11,.085);dot(RUS,a+.05,b-.02,.055);ln(VOID,[(a-.07,b-.10),(a+.07,b-.10),(a+.07,b-.185)],.03)
        dot(OCH,.40,-.36,h*.07);dot(VOID,.40,-.36,h*.03)
def feet(x,y,z,w,m):pass
def junk(x0,x1,y,z,n):
    """一地被拆掉的响器"""
    for i in range(n):
        x=U(x0,x1);r=random.random();s=U(.5,1);Y=y+U(-.25,.35)
        if r<.45:bellp(x,Y,z+.12*s,s*.8,(U(1.1,1.9),U(-.6,.6),U(0,6)),random.choice([BRS,BRS,IR]))
        elif r<.65:horn(x,Y,z+.2,s*.5,(1.5,U(-.4,.4),U(-1.4,1.4)))
        elif r<.8:cone(BRS,.34*s,.05,.10,(x,Y,z+.10),(U(-.3,.3),U(-.4,.4),0),24)
        else:cone(CLY,.16*s,.16*s,.3*s,(x,Y,z+.14*s),(1.5,U(0,3),0),16)
def dwell(x,y,z,s,lit=1):
    """凿在崖里的人家：一扇门两扇窗，檐、烟囱、梯子、晾的布"""
    box(PLA,(4.4*s,.6,3.6*s),(x,y,z+1.8*s),j=.10,b=.08);box(SLA,(5.2*s,1.5,.24*s),(x,y-.4,z+3.75*s),(.32,.02,0),j=.06);[box(WD,(.18*s,.3,3.6*s),(x+q*s,y-.3,z+1.8*s),j=.03) for q in(-2.15,-.3,2.15)]
    box(WD,(4.5*s,.3,.18*s),(x,y-.3,z+2.75*s),j=.03);box(VOID,(1.0*s,.1,1.9*s),(x-1.25*s,y-.32,z+.95*s));cloth(random.choice([RUS,OCH,TEA]),x-1.25*s,y-.42,z+1.95*s,1.05*s,1.2*s,.3)
    window(x+.95*s,y-.34,z+1.55*s,.85*s,lit);cone(ST2,.22*s,.18*s,1.4*s,(x+1.6*s,y,z+4.4*s),n=10);pot(x+.35*s,y-.75,z,.7*s);pot(x+1.9*s,y-.8,z,.9*s,TEA)
def spiral(m,x,y,z,s):tube(m,[(x+math.cos(t*.55)*s*t/20,y,z+math.sin(t*.55)*s*t/20) for t in range(21)],.03*s)
# ---------- 第二层：菌林 ----------
def soft(m,lo=.72,hi=1.22):
    """花纹没那么花"""
    for n in m.node_tree.nodes:
        if n.type=='VALTORGB':
            e=n.color_ramp.elements;c=[(a+b)/2/.975 for a,b in zip(e[0].color[:3],e[1].color[:3])];e[0].color=(*[x*lo for x in c],1);e[1].color=(*[min(1,x*hi) for x in c],1)
    return m
TBL=mat((.09,.22,.60),.95,b=.4,sc=22);GR2=mat((.14,.50,.15),.95,b=.4,sc=22);ORG=mat((.74,.30,.06),.95,b=.4,sc=22)
VIO=mat((.25,.13,.33),.95,b=.4,sc=22)
CAPS=[soft(mat(c,.5,b=.5,sc=5)) for c in((.40,.13,.07),(.07,.25,.27),(.42,.27,.08),(.22,.12,.30),(.36,.20,.17))]
def vat(x,y,z,s,c):
    lathe(WD,[(.62*s,0),(.70*s,.35*s),(.68*s,.86*s),(.60*s,.86*s),(.60*s,.70*s)],(x,y,z),n=20,sm=False);[add(ring(r*s,.03*s),IR,(x,y,z+q*s)) for q,r in((.14,.66),(.72,.70))]
    cone(emi(c,.9),.60*s,.60*s,.03,(x,y,z+.74*s),n=28);light('POINT',5*s,(x,y-.1,z+1.15*s),c,shadow_soft_size=.4)
    M=mat(c,.4,b=.2)
    for i in range(7):q=U(.25,1);X=x+(-.48+i*.16+U(-.04,.04))*s;Y=y-.70*s*math.sqrt(max(.05,1-((X-x)/(.70*s))**2));ball(M,.055*s,(X,Y,z+.84*s),(1.1,.6,.7),sub=2);tube(M,[(X,Y-.01,z+.85*s),(X+.01,Y-.03,z+(.85-.25*q)*s),(X,Y-.02,z+(.85-.5*q)*s)],.032*s)
def skein(x,y,z,m,l=1.1):
    for i in range(7):tube(m,[(x+(i-3)*.03,y,z),(x+(i-3)*.055,y-.05,z-l*.5),(x+(i-3)*.035,y,z-l)],.028)
    add(ring(.10,.03),CRM,(x,y,z-l*.86),(0,0,0))
def deadlamp(x,y,z,l,m=None):
    """用布包起来的灯：亮着会把它招来"""
    rope((x,y,z+l),(x,y,z+.2),.015,0,IR);cone(IR,.15,.05,.10,(x,y,z+.17));ball(m or random.choice([CRM,OCH,RUS,TEA]),.17,(x,y,z-.02),(1,1,1.25),j=.22,sub=3);add(ring(.10,.02),IR,(x,y,z+.11));cloth(m or CRM,x,y-.03,z-.12,.20,.34,.5)
def fur(m,pts,r=.012):
    c=bpy.data.curves.new('f','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=1
    for P_ in pts:
        s=c.splines.new('POLY');s.points.add(len(P_)-1)
        for i,(q,a) in enumerate(zip(s.points,P_)):q.co=(*a,1);q.radius=1-.85*i/(len(P_)-1)
    o=bpy.data.objects.new('f',c);o.data.materials.append(m);C.objects.link(o);return o
def shell(R_,c,n,l,down=.5,keep=None):
    """球面上长毛：往外长、往下垂"""
    out=[]
    while len(out)<n:
        v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized();p=Vector((v.x*R_[0],v.y*R_[1],v.z*R_[2]))+Vector(c)
        if v.y>.35 or keep and not keep(p):continue
        k=l*U(.6,1.2);d=(v*.8+noise.noise_vector(p*2.2)*.5);out.append([tuple(p),tuple(p+d*k*.5+Vector((0,0,-down*k*.18))),tuple(p+d*k*.85+Vector((0,-.03,-down*k*.75)))])
    return out
def wing(s_,up):
    """一片翅膀：扇形铺开，一圈一圈的花纹，边上带缺口"""
    M_=[soft(mat((.20,.155,.12),.9,b=.5,sc=14)),soft(mat((.46,.40,.29),.9,b=.5,sc=14)),soft(mat((.33,.12,.07),.9,b=.5,sc=14)),soft(mat((.09,.17,.18),.9,b=.5,sc=14))]
    a0,a1,L=((1.02,-.26,2.30) if up else (.06,-1.30,1.80));nu,nv=150,190;bm=bmesh.new();V=[]
    for i in range(nv+1):
        f=i/nv;a=a0+(a1-a0)*f;rm=L*(.80+.26*math.sin(f*math.pi*.9+.25))*(1+.035*math.sin(f*math.pi*(7 if up else 9)))-(.16*max(0,nz(f*7,2 if up else 5,1)-.1)*3);V.append([])
        for k in range(nu+1):u=k/nu;r=.18+rm*u;V[-1].append(bm.verts.new((s_*(math.cos(a)*r+.12),.30+(.0 if up else -.10)+.16*math.sin(f*9)*u+.22*u*u,math.sin(a)*r+(.45 if up else -.35))))
    for i in range(nv):
        for k in range(nu):
            q=(V[i][k],V[i+1][k],V[i+1][k+1],V[i][k+1]);fc=bm.faces.new(q if s_<0 else q[::-1]);f,u=i/nv,k/nu;w=u+.05*nz(f*9,u*4,1)+.018*math.sin(f*40)
            fc.material_index=0 if w>.955 else 1 if w>.90 else 3 if w>.80 else 2 if w>.755 else 1 if .40<w<.435 else 2 if .30<w<.335 else 1 if (f*84%14<.8 and w<.8) else 0
    o=mesh(bm,True);[o.data.materials.append(m) for m in M_];C.objects.link(o)
    f=.50 if up else .46;a=a0+(a1-a0)*f;r=L*(.66 if up else .60);ex,ez=s_*(math.cos(a)*r+.12),math.sin(a)*r+(.45 if up else -.35);k=1 if up else .62
    for r_,m_ in((.46,M_[1]),(.40,VOID),(.355,mat((.42,.27,.08),.5,b=.4,sc=20)),(.24,M_[3]),(.17,VOID)):ball(m_,r_*k,(ex,.20-(.47-r_)*.5,ez),(1,.10,1),sub=4)
    ball(CRM,.045*k,(ex-.06*k,-.03,ez+.09*k),(1,.4,1),sub=3)
def mothw():
    for s_ in(-1,1):wing(s_,False);wing(s_,True)
def moth():
    """扑灯的：一团毛茸茸的灰白身子，没有眼睛，脸上只有一个黑洞；眼睛全长在翅膀上，是假的"""
    F=soft(mat((.46,.42,.35),1,b=.8,sc=16));F2=mat((.62,.57,.47),1,b=.3,sc=20);F3=mat((.24,.17,.12),1,b=.3,sc=20)
    ball(F,.86,(0,0,.05),(1.0,.8,1.15),j=.1,sub=5);ball(F,.62,(0,-.34,-.85),(1.12,.9,.92),j=.08,sub=5)
    face=lambda p:not(abs(p.x)<.33 and p.y<-.6 and -1.36<p.z<-.62)
    fur(F2,shell((.86,.69,.99),(0,0,.05),1500,.42,1.0),.011);fur(F3,shell((.84,.68,.97),(0,0,.05),420,.46,1.0,lambda p:abs(p.x)<.30 or abs(p.x)>.72),.012)
    fur(F2,shell((.69,.56,.57),(0,-.34,-.85),1300,.30,.8,face),.010);fur(F3,shell((.70,.57,.58),(0,-.34,-.85),240,.30,.8,lambda p:face(p) and p.z>-.7),.010)
    R_=[] # 脖子上一圈长毛领
    for i in range(700):a=U(0,6.28);x,z=math.cos(a)*.78,-.38+math.sin(a)*.30;y=-.38-.22*abs(math.sin(a)*.6)+U(-.1,.1);l=U(.35,.62);R_.append([(x,y,z),(x*1.18,y-.10,z-l*.35),(x*1.28,y-.08,z-l)])
    fur(F2,R_,.012)
    ball(VOID,.25,(0,-.80,-.98),(1,.5,1.32),sub=4);lathe(mat((.20,.07,.06),.45,b=.4,sc=12),[(.31,.06),(.27,.0),(.25,-.10),(.20,-.2)],(0,-.90,-.98),(math.pi/2,0,0),36,.03)
    for i in range(16):a=i/16*math.tau;cone(PALEM,.030,.003,.17 if i%2 else .24,(math.cos(a)*.215,-.97,-.98+math.sin(a)*.29),(math.pi/2-.45*math.sin(a),0,.45*math.cos(a)) if 0 else (math.pi/2,0,0),8)
    for s_ in(-1,1):
        P=lambda f:Vector((s_*(.24+2.0*f),-.72-.12*math.sin(f*3),-.42+3.0*f-1.45*f*f));tube(F3,[tuple(P(f/6)) for f in range(7)],.042,True);B=[]
        for i in range(64):
            f=.10+i*.0138;p=P(f);l=.52*math.sin(min(1,(f-.04)*2.6)*1.57)*(1.12-f);t=(P(f+.01)-P(f-.01)).normalized();n_=Vector((-t.z,0,t.x))
            for q in(-1,1):e=p+n_*q*l+t*l*.42;B.append([tuple(p),tuple((p+e)/2+t*l*.10),tuple(e+Vector((0,0,-.06)))])
        fur(F2,B,.013)
    fur(BRS,[[(U(-.5,.5),U(-.9,-.6),U(-1.2,.6)) for _ in range(2)] for _ in range(0)] or [[(0,0,0),(0,0,.01)]],.001)
def more2():
    """第二层加的东西。这层拿走的是颜色：到处是染布的人留下的缸、线、布；灯全用布包着"""
    if RM=='s1':
        for x,h,r,i in((3.2,2.0,1.0,0),(16.0,4.2,1.6,3),(31.8,5.6,1.5,2),(43.4,5.4,2.0,3)):shroom(x,3.4,{16:-8,43:-8}.get(int(x),0 if x<15 else 4.6),h+(8 if int(x) in(16,43) else 0),r,CAPS[i],U(-.3,.3))
        for x,z,l in((4.6,4.6,3),(8.0,5.6,2),(19.6,6.2,3),(23.2,5.4,3),(33.0,8.4,2),(41.4,5.2,3)):deadlamp(x,2.2,z,l)
        bloom(5.8,1.7,0,6,1.1,PNK);bloom(13.0,1.6,0,5,1.0);bloom(22.4,1.8,1.4,6,1.1);bloom(29.4,1.5,1.4,4,.9,PNK);bloom(35.2,1.6,4.6,6,1.1);bloom(47.0,1.6,1,5,1,PNK)
        vat(20.4,1.9,1.4,.85,(.75,.18,.10));vat(22.0,2.2,1.4,.75,(.10,.45,.50));rope((19.0,2.0,4.2),(26.8,2.0,4.4),.028,.6,CL);[cloth([RUS,OCH,TEA,VIO,CRM][i%5],19.9+i*1.1,2.0,4.12-.55*math.sin((i+.8)/7*3.14),.85,1.25) for i in range(6)]
        pot(25.9,1.7,1.4,.9,TEA);jars(12.9,2.3,1.3,3);sack(34.2,1.8,4.6,.9,OCH);ladder(28.9,2.0,1.4,3.6,.5);banner(37.2,2.2,8.3,.9,2.2,VIO)
    if RM=='k2':
        RD,YL_,BL=(.46,.085,.06),(.56,.36,.09),(.09,.17,.42);VC={1:RD,2:YL_,4:BL,0:(.26,.34,.36)};SM={1:RUS,2:OCH,4:TBL,0:CRM}
        for x,z,c in R['vats']:
            vat(x,1.25,z,1.05,VC[c]);skein(x-1.0,1.7,z+2.5,SM[c]);skein(x+1.0,1.7,z+2.5,SM[c]);tube(WD,[(x-1.3,1.7,z+2.55),(x+1.3,1.7,z+2.55)],.05);[tube(WD,[(x+q,1.8,z),(x+q,1.7,z+2.6)],.06) for q in(-1.3,1.3)]
            if c==0:fall(x,1.75,z+.6,z+2.6,.34);tube(CLY,[(x,1.9,z+2.5),(x,1.75,z+2.75),(x,2.4,z+3.0)],.12)
        recipe(17.0,2.0,0,RUS,TBL,VIO);recipe(35.2,2.2,0,OCH,TBL,GR2);recipe(44.8,2.0,0,RUS,OCH,ORG)
        for x,h,r,i in((3.6,5.0,1.9,0),(10.2,3.4,1.3,2),(19.4,5.6,1.8,3),(28.8,6.2,2.2,1),(41.6,5.2,1.8,4),(51.0,6.0,2.1,3),(56.4,4.0,1.4,0)):shroom(x,3.6,0,h,r,CAPS[i],U(-.4,.4))
        for x in(4.4,43.0,55.8):hut(x,2.9,0,.95,1)
        for x in(13,38,48.4,58):[box(ST,(.42,1.3,.66),(x+q*1.02,.9,.3+i*.66),(0,0,U(-.05,.05)),j=.07,b=.05) for q in(-1,1) for i in range(7)];box(ST,(2.8,1.5,.6),(x,.9,4.9),j=.08,b=.07);moss(x-1.3,x+1.3,.3,1.5,5.2,9)
        for i in range(12):deadlamp(2+i*5.1+U(-.5,.5),2.7,U(4.4,6.4),U(2,3.4),random.choice([CRM,CRM,CLY]))
        for a,b,z,ms in((1,11,6.6,(CRM,)),(26,34,6.8,(CRM,)),(49.6,57,6.7,(CRM,))):
            rope((a,2.9,z),(b,2.9,z+.2),.03,.9,CL);n=int((b-a)/1.05);[cloth(ms[i%len(ms)],a+(b-a)*(i+.6)/n,2.9,z-.88*math.sin((i+.6)/n*3.14),.85,U(1.0,1.8)) for i in range(n)]
        for x,m in((1.4,PNK),(9.2,None),(15.0,PNK),(28.4,None),(32.0,PNK),(42.8,None),(50.4,PNK),(60.4,None)):bloom(x,1.6,0,5,1.05,m)
        jars(10.6,2.3,1.4,4);jars(29.0,2.4,1.5,4);jars(39.8,2.4,1.5,3);pot(5.4,1.6,0,.9,TEA);pot(27.2,1.5,0,1);sack(11.2,1.5,0,.9,VIO);sack(40.0,1.6,0,.9,OCH);barrel(9.6,1.9,0,1);barrel(50.4,1.8,0,1);snail(19.6,2.6,0,.9)
        for x in(2.6,16.0,31.8,46.6,56.8):fungi(x,1.0,.02,6,1.1)
    if RM=='s2':
        for x,h,r,i in((1.0,5.2,1.6,3),(11.4,2.6,1.1,0),(22.4,4.8,1.8,2),(33.6,5.4,1.7,4),(41.0,6.8,1.9,1),(52.0,4.8,1.6,0)):shroom(x,3.5,-8 if 38<x<42 else 0,h+(8 if 38<x<42 else 0),r,CAPS[i],U(-.4,.4))
        for x,s,c in((2.6,1.0,(.80,.16,.09)),(6.2,.9,(.75,.45,.08)),(10.6,1.05,(.10,.42,.50)),(17.6,.95,(.42,.14,.60)),(44.0,.9,(.10,.42,.50))):vat(x,1.9,0,s,c)
        for a,b,z in((1,10,4.3),(15.4,24.6,4.0),(43.2,52,4.4)):
            rope((a,2.1,z),(b,2.1,z+.2),.03,.9,CL);n=int((b-a)/1.0)
            for i in range(n):f=(i+.6)/n;(cloth if i%3 else lambda m,x,y,zz,w,h:skein(x,y,zz,m,h))([RUS,OCH,TEA,VIO,GRN][i%5],a+(b-a)*f,2.1,z+.2*f-.88*math.sin(f*3.14),.8,U(.9,1.6))
        jars(13.0,2.2,1.4,5);jars(13.0,2.2,2.1,4);pot(15.2,1.6,0,1,TEA);sack(12.4,1.5,0,.9,VIO);bloom(19.6,1.7,0,6,1.1,PNK);bloom(29.8,1.6,0,5,1);bloom(35.0,1.8,0,6,1.1,PNK);bloom(46.8,1.7,0,6,1.2);bloom(54.6,1.6,0,5,1)
        for x,z in((5.4,5.6),(18.6,5.8),(26.4,4.6),(37.2,5.0),(47.6,5.6)):deadlamp(x,2.6,z,3)
    if RM=='s3':
        for x,h,r,i in((8.8,5.4,1.7,2),(19.0,5.8,1.9,0),(22.2,6.6,1.5,3),(33.2,6.4,1.7,1),(39.4,4.6,1.7,2)):shroom(x,3.6,-8 if x in(22.2,33.2) else 0,h+(8 if x in(22.2,33.2) else 0),r,CAPS[i],U(-.4,.4))
        for i in range(17):x=1.2+i*2.7;deadlamp(x+U(-.5,.5),2.3+U(-.2,.5),U(3.4,6.4),U(2,4))   # 挂满了包起来的灯
        for i in range(12):x=random.choice([U(1,4),U(16,19),U(25,30),U(37,44)]);cone(IR,.14,.14,.03,(x,1.4,.03));cone(IR,.13,.05,.09,(x,1.4,.36));tube(IR,[(x-.1,1.4,.04),(x-.1,1.4,.33)],.012);tube(IR,[(x+.1,1.4,.04),(x+.1,1.4,.33)],.012);ball(CRM,.07,(x,1.4,.15),j=.3,sub=2)
        bloom(5.4,1.7,0,5,1,PNK);bloom(17.0,1.5,0,4,.9);bloom(28.4,1.6,0,6,1.1);bloom(38.2,1.7,0,5,1.1,PNK);banner(14.9,2.4,6.6,1.0,2.6,VIO);banner(41.8,2.5,6.4,1.1,2.8,RUS);mural(27.6,3.0,3.6,2.8,2.6,1);sack(43.6,1.6,0,.9,TEA);pot(35.9,1.7,0,1)
    if RM=='s4':
        for x,z,s in((16.2,3.2,1),(4.6,6.4,-1),(15.8,9.6,1),(5.2,12.8,-1),(15.9,16,1),(5.0,19.2,-1)):
            k=int(z*10)%3;bloom(x,1.6,z,5,1.0,PNK if k else None);deadlamp(x-s*1.0,1.7,z+3.0,2.6)
            (vat(x-s*.2,1.9,z,.62,[(.80,.16,.09),(.10,.42,.50),(.75,.45,.08)][k]) if k!=1 else jars(x-s*.4,1.8,z+.1,3))
        for i in range(26):x=random.choice([U(.2,2.4),U(17.8,19.8)]);z=U(1,31);q=U(.35,.95);lathe(random.choice(CAPS),[(q,0),(q*1.03,q*.08),(q*.7,q*.3),(0,q*.4)],(x,1.6,z),(0,0,0),n=26,w=.03)
        for z,m in((5.6,RUS),(12,OCH),(18.4,TEA),(25,VIO)):rope((1.5,2.3,z),(18.5,2.3,z+1.2),.03,1.4,CL);[cloth([m,CRM,m,OCH][i%4],2.8+i*1.5,2.3,z+1.2*(i+.8)/11-1.38*math.sin((i+.8)/11.4*3.14),.6,U(.6,1.0)) for i in range(11)]
def moremid2():
    w=R['w']
    if RM=='s4':
        for x,z,r,i in((9,4,2.2,0),(1.5,9.5,2.0,2),(13,14.4,2.6,3),(4.5,20.6,2.4,1),(19,20,2.0,4),(11.5,26,2.4,0)):shroom(x,11.2,-9,z+9,r,CAPS[i],0,True,True,.8)
        for x,z in((9,4.9),(4.6,21.6),(13,15.4)):hut(x-.4,10.8,z,1.0,1)
        return
    n=int(w/5.2)
    for i in range(n):x=-1+i*5.2+U(-1,1);h=U(5.6,10.5);r=U(1.3,2.5);y=9.4+U(-.8,.8);shroom(x,y,-7,h,r,CAPS[(i*2+ord(RM[1]))%5],U(-.8,.8),True,True,.8);(hut(x-.2,y-.3,h-7+r*.45,.8,1) if i%3==0 else 0)
    for i in range(int(w/4)):x=U(-2,w+2);z=U(-1,6.5);y=8.4;rope((x,y,z+5),(x,y,z),.02,0,IR);ball(AMB if i%4==0 else CRM,.20,(x,y,z),(1,1,1.3),j=.1,sub=3)
    for i in range(3):a=2+i*w/3;rope((a,8.8,4.4),(a+w/4,8.8,4.4),.05,1.45,CL);[cloth([RUS,OCH,TEA,VIO][(i+k)%4],a+w/4*(k+.7)/7,8.8,4.4-1.4*math.sin((k+.7)/7*3.14),1.0,1.5) for k in range(6)]

# ---------- 解谜用的 ----------
def bel():
    """挂着的钟，原点在挂点"""
    tube(IR,[(0,0,.0),(0,0,-.40)],.035);add(ring(.10,.03),IR,(0,0,-.42),(math.pi/2,0,0));B=soft(mat((.46,.29,.09),.32,b=.35,sc=8))
    lathe(B,[(.62,-1.72),(.66,-1.66),(.58,-1.52),(.47,-1.20),(.42,-.90),(.36,-.70),(.20,-.54),(0,-.50)],(0,0,0),n=48)
    for r,z in((.60,-1.56),(.485,-1.24),(.41,-.84)):add(ring(r,.022),B,(0,0,z))
    for i in range(10):a=i/10*6.28;ball(B,.05,(math.cos(a)*.455,math.sin(a)*.455,-1.02),sub=2)
    ball(IR,.13,(0,-.05,-1.76),(1,1,1.1),sub=3);tube(IR,[(0,0,-1.3),(0,-.03,-1.72)],.04)
def drape():
    """盖着画的布，原点在顶上那根杆"""
    tube(WD,[(-1.95,0,.02),(1.95,0,.02)],.065);cloth(RUS,0,-.06,.0,3.6,2.9,.12,7,1.2);[ball(WD,.10,(q,0,.02),sub=3) for q in(-1.98,1.98)]
    for q in(-1.2,0,1.2):add(ring(.09,.025),IR,(q,0,.03),(0,math.pi/2,0))
def _bud(op):
    """花墙：藤条编成一道帘子。关着是一串闭着的苞，开了往两边、往上收，花全张开。底子是白的，颜色在游戏里染"""
    W=soft(mat((.62,.60,.58),.6,b=.3,sc=14));random.seed(5);V_=soft(mat((.10,.12,.09),.9,b=.8,sc=9));GW=emi((.8,.8,.8),.55)
    for i in range(9):
        x=-.55+i*.1375
        if op:s_=-1 if i<4.5 else 1;P_=[(x*.4+s_*.75,.15,4.3),(s_*(.80+.05*(i%3)),.1,2.6),(s_*(.86+.08*(i%4)),-.05,1.0),(s_*(.80+.1*(i%3)),0,-.05)]
        else:P_=[(x,.15,4.3),(x+U(-.12,.12),-.02,2.9),(x+U(-.16,.16),.08*(-1)**i,1.4),(x+U(-.08,.08),0,-.05)]
        tube(V_,P_,.045)
        for k in range(5):
            f=.10+k*.19+U(-.04,.04);j=min(2,int(f*3));t=f*3-j;p=Vector(P_[j]).lerp(Vector(P_[j+1]),t)+Vector((0,-.10,0));r=U(.10,.15)*(1.35 if op else 1)
            if op:
                n=6
                for q in range(n):a=q/n*6.28+k;ball(W,r*.62,(p.x+math.cos(a)*r*.75,p.y-.02,p.z+math.sin(a)*r*.75),(1.15,.35,.62),(0,-a,0),sub=3)
                ball(GW,r*.32,(p.x,p.y-.08,p.z),sub=3)
            else:
                ball(W,r,tuple(p),(.72,.72,1.25),(U(-.3,.3),U(-.5,.5),0),sub=3)
                for q in(-1,1):ball(V_,r*.62,(p.x+q*r*.45,p.y+.02,p.z+r*.9),(.5,.6,1.1),(0,q*.5,0),sub=2)
            if i%2:ball(V_,.13,(p.x+U(-.12,.12),p.y+.05,p.z+U(-.2,.2)),(1.3,.4,.6),(0,U(-.8,.8),0),sub=2)
def budc():_bud(False)
def budo():_bud(True)
def recipe(x,y,z,a,b,c):
    """晾布架当配方看：上面两块小的，滴下来，下面一块大的"""
    for q in(-1.15,1.15):tube(WD,[(x+q,y+.1,z),(x+q*.92,y,z+4.0)],.06)
    tube(WD,[(x-1.25,y,z+3.9),(x+1.25,y,z+3.9)],.05);tube(WD,[(x-1.2,y,z+1.95),(x+1.2,y,z+1.95)],.05)
    for q,m in((-.58,a),(.58,b)):cloth(m,x+q,y-.06,z+3.9,.82,1.15,.10,3,1.0);[ball(m,.045,(x+q*(1-.35*k),y-.06,z+2.66-.17*k),(1,1,1.5),sub=2) for k in range(3)]
    cloth(c,x,y-.06,z+1.95,1.75,1.55,.10,5,2.0)
def far2(k):
    """菌林的远景，一层比一层远"""
    random.seed(40+k);n=[13,20,30][k];S_=[1.5,.95,.58][k]
    for i in range(n):
        x=-1+i*32/n+U(-.7,.7);h=S_*U(3.2,8.2)+[0,2.2,4.0][k];r=S_*U(.9,2.1);shroom(x,U(0,2),0,h,r,random.choice(CAPS+[CAP,CAP2]),U(-.5,.5)*S_,True,True,.8)
        for q in range(random.choice([1,2,3])):hx,hs=x+U(-.55,.55)*r,S_*U(.32,.5);hut(hx,-.4,h+r*.40,hs,1)
        for q in range(4):ball(AMB,.035+.03*S_,(x+U(-.12,.12)*r,-.5,U(1,h-.6)),sub=2)
    for i in range(int(n*.6)):hang(U(-1,31),2,17+U(-.5,2),S_*U(3,7),.4*S_,9,1)
    for i in range(int(n*.5)):a=U(0,28);z=U(4,11);rope((a,0,z),(a+U(2,5),0,z+U(-1,1)),.025*S_,U(.5,1.4),CL)

# ---------- 调色 ---------- 用户 12-27：颜色廉价、光影没质感 → 全压成旧布和矿石，一间一个主色
import colorsys
def tone(m,sat=.5,val=.8,to=None,k=.0):
    """饱和度、明度往下压，再往主色靠一点"""
    def f(c):
        h,s_,v=colorsys.rgb_to_hsv(*c);c=colorsys.hsv_to_rgb(h,s_*sat,v*val)
        if to:l=sum(c)/3/(sum(to)/3);c=[a*(1-k)+b*l*k for a,b in zip(c,to)]
        return (*c,1)
    for n in m.node_tree.nodes:
        if n.type=='VALTORGB':
            for e in n.color_ramp.elements:e.color=f(e.color[:3])
        if n.type=='BSDF_PRINCIPLED':
            i=n.inputs['Base Color']
            if not i.is_linked:i.default_value=f(i.default_value[:3])
MAIN={'b4':(.46,.47,.50),'c4':(.56,.46,.28),'r1':(.40,.44,.46),'r2':(.30,.42,.42),'k1':(.46,.42,.36),'r3':(.38,.42,.34),'r4':(.40,.40,.50),'r5':(.52,.46,.36),'s1':(.34,.42,.44),'k2':(.46,.42,.42),'s2':(.46,.38,.34),'s3':(.32,.42,.46),'s4':(.40,.40,.44),'w1':(.52,.52,.48),'w2':(.50,.52,.50),'w3':(.52,.52,.50),'p1':(.44,.48,.30),'p2':(.46,.48,.30),'p3':(.40,.46,.34),'b1':(.46,.47,.50),'b2':(.46,.47,.50),'b3':(.44,.45,.48),'c1':(.56,.46,.28),'c2':(.56,.44,.26),'c3':(.58,.48,.30),'z1':(.36,.40,.50),'z2':(.40,.40,.48)}
def grade():
    M=MAIN.get(RM)
    if not M:M=(.40,.42,.44)
    for m in(OCH,TEA,RUS,VIO,GRN,CRM):tone(m,.52,.74,M,.34)
    for m in CAPS:tone(m,.42,.62,M,.42)
    tone(BRS,.72,.62);tone(CLY,.7,.8);tone(PLA,.8,.80);tone(TBL,.62,.62);tone(GR2,.55,.62);tone(ORG,.66,.66)
    if RM=='k2':tone(RUS,1.55,.95);tone(OCH,1.5,1.0);tone(VIO,1.6,1.05)
