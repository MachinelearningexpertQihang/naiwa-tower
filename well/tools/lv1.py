"""第一层的场景：PYTHONPATH=/tmp/bl python3 lv1.py 房间号|props|fg 层(play|mid) 输出目录 采样 [倍率]
每层出三张：_b 冷光成品（带透明）、_a 受光底色（白天光照出来的，自带缝里的黑）、_n 法线xy+深度"""
import sys,os,json,math,random
H=os.path.dirname(os.path.abspath(__file__));RM,LY,OUT,SPP=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]);K=float(sys.argv[5]) if len(sys.argv)>5 else 1
os.makedirs(OUT,exist_ok=True);src=open(H+'/concept.py').read();sys.argv=['x',OUT,str(SPP)]
exec(src[:src.index('# 井壁：')]);exec(src[src.index('def emi('):src.index('for q in((-.55,7.5')]);exec(src[src.index('def fungi('):src.index('fungi(-4.4')]);exec(src[src.index('def light('):src.index("light('POINT',85")])
D=json.load(open(H+'/../rooms.json'));P=math.radians(D['pitch']);U=random.uniform
BN=mat((.46,.44,.37),.85,b=.6,sc=3);SH=mat((.55,.52,.46),.6,b=.3,sc=12);MO=mat((.055,.085,.045),1,sc=9);RED=mat((.42,.08,.06),.9,b=.4,sc=18);WARM=emi((1,.55,.2),9);VOID=mat((.006,.008,.01),1,b=0)
def nz(*a):return noise.noise(Vector(a))
def bricks(x0,x1,z0,z1,y,hole=None,m=None,bh=.72,bw=1.25,dp=1.1,j=.09):
    r=0;z=z0
    while z<z1-.05:
        h=min(bh*U(.86,1.12),z1-z);x=x0-(bw*.5 if r%2 else 0)
        while x<x1:
            w=bw*U(.75,1.3);a,b_=max(x,x0),min(x+w,x1)
            if b_-a>.18 and not(hole and hole((a+b_)/2,z+h/2)):box(m or random.choice([ST,ST,ST2]),(b_-a-.035,dp+U(-.12,.12),h-.03),((a+b_)/2,y+dp/2+U(-.07,.07),z+h/2),(U(-.015,.015),U(-.02,.02),U(-.015,.015)),j=j,b=.05)
            x+=w
        z+=h;r+=1
def moss(x0,x1,y0,y1,z,n,s=1):
    for i in range(n):ball(MO,U(.06,.24)*s,(U(x0,x1),U(y0,y1),z+.01),(1.6,1.25,.34),(0,0,U(0,3)),j=.4,sub=3)
def vine(x,y,z,l,r=.035):
    tube(MO,[(x,y,z),(x+U(-.2,.2),y-.08,z-l*.5),(x+U(-.35,.35),y-.03,z-l)],r,True)
    for i in range(int(l*5)):q=U(.05,1);ball(MO,U(.05,.10),(x+U(-.16,.16)*q,y-.08,z-l*q),(1.2,.5,.8),j=.4,sub=2)
def rope(a,b,r=.035,sag=.4,m=None):A,B=Vector(a),Vector(b);tube(m or WD,[a,tuple((A+B)/2+Vector((0,0,-sag))),b],r)
def lamp(x,y,z,l=1):
    rope((x,y,z+l),(x,y,z+.2),.015,0,IR);cone(IR,.13,.05,.09,(x,y,z+.15));ball(WARM,.075,(x,y,z),(1,1,1.3),sub=3);cone(IR,.12,.12,.03,(x,y,z-.12));light('POINT',26,(x,y-.25,z),(1,.55,.22),shadow_soft_size=.08)
def deck(x0,x1,z,bot):
    x=x0
    while x<x1-.05:
        w=min(U(.5,.78),x1-x);box(WD,(w-.045,U(2.5,2.9),.17),(x+w/2,U(-.08,.08)+.15,z-.09+U(-.025,.0)),(U(-.02,.02),U(-.02,.02),U(-.03,.03)),j=.025,b=.02);x+=w
    for y in(-.9,1.2):box(WD,(x1-x0,.2,.26),((x0+x1)/2,y,z-.32),j=.02)
    q=x0+.6
    while q<x1:
        for y in(-.85,1.2):
            box(WD,(.24,.24,z-bot),(q,y,(z+bot)/2-.2),(0,U(-.015,.015),0),j=.05)
            if q+2.6<x1:tube(WD,[(q,y,z-2.4),(q+2.6,y,z-.4)],.075);tube(WD,[(q,y,z-4.6),(q+2.6,y,z-2.6)],.065)
        q+=2.6
    # 后栏杆
    q=x0+.4
    while q<x1-.2:box(WD,(.13,.13,1.15),(q,1.42,z+.55),(U(-.04,.04),U(-.05,.05),0),j=.03);ball(WD,.10,(q,1.42,z+1.15),sub=2);q+=2.2
    q=x0+.4
    while q+2.2<x1-.2:rope((q,1.42,z+1.0),(q+2.2,1.42,z+1.0),.032,U(.1,.24),CL);q+=2.2
    moss(x0,x1,-1.1,1.3,z,int((x1-x0)*3.2))
def ledge(x0,x1,z,bot,front=-1.25):
    bricks(x0,x1,bot,z-.28,front+.12,dp=1.3)
    x=x0
    while x<x1-.05:
        w=min(U(1.0,1.9),x1-x);y=front
        while y<2.2:d=U(.8,1.3);box(random.choice([ST,ST2,ST]),(w-.04,d-.04,.34),(x+w/2,y+d/2,z-.17+U(-.02,.0)),(U(-.012,.012),U(-.012,.012),0),j=.05,b=.05);y+=d
        x+=w
    moss(x0,x1,front,2,z,int((x1-x0)*3.5));moss(x0,x1,front-.05,front+.1,z-.1,int((x1-x0)*2),1.3)
    for i in range(int((x1-x0)*.7)):vine(U(x0,x1),front-.03,z-.05,U(.5,2.6),.025)
def shells(x0,x1,z):
    for i in range(int((x1-x0)*62)):
        x,y,s=U(x0,x1),U(-1.1,1.5),U(.07,.17)
        if random.random()<.72:ball(SH if random.random()<.8 else BN,s,(x,y,z+s*.22),(1.2,.85,.36),(U(-.5,.5),U(-.5,.5),U(0,6)),j=.18,sub=3)
        else:tube(BN,[(x,y,z+.05),(x+U(-.2,.2),y+U(-.2,.2),z+U(.05,.22))],.028,True)
def hole_rim(x,y,z,r,m=None):
    n=int(r*7)
    for i in range(n):t=i/n*math.tau;box(m or ST,(r*.42,1.2,r*.36),(x+math.cos(t)*r*1.12,y,z+math.sin(t)*r*1.12),(0,-t,U(-.06,.06)),j=.1,b=.07)
def ribs(x0,n,dx,y,z,h,lean=.0):
    for i in range(n):
        x=x0+i*dx;k=h*(1-.35*abs(i/(n-1)*2-1)**2)
        tube(BN,[(x,y+3.2,z-1),(x-.6+lean,y+2.6,z+k*.62),(x+.1,y+.3,z+k),(x+.7,y-1.6,z+k*.80)],.34,True)
        ball(BN,.55,(x,y+3.3,z-.6),(1,1.2,.9),j=.3)
def statue(x,y,z,s,m=None):
    m=m or ST;ball(m,2.0*s,(x,y,z+1.6*s),(1,.9,1.0),j=.14,sub=5);ball(m,1.45*s,(x,y-.5*s,z+3.9*s),(1.18,1,.84),j=.12,sub=5)
    for q in(-1,1):ball(m,.50*s,(x+.80*s*q,y-.7*s,z+4.9*s),j=.1);ball(VOID,.25*s,(x+.84*s*q,y-1.12*s,z+4.9*s),sub=3);ball(m,.85*s,(x+1.5*s*q,y-.9*s,z+.5*s),(1.3,1,.65),j=.2);tube(m,[(x+1.0*s*q,y-1.2*s,z+2.6*s),(x+.7*s*q,y-1.9*s,z+2.0*s),(x+.25*s*q,y-2.0*s,z+2.3*s)],.24*s)
    tube(VOID,[(x-.8*s,y-1.72*s,z+3.6*s),(x,y-1.93*s,z+3.45*s),(x+.8*s,y-1.72*s,z+3.6*s)],.05*s)
    for i in range(int(26*s)):t=U(0,6.28);ball(MO,U(.1,.34)*s,(x+math.cos(t)*U(.3,1.5)*s,y-1.0*s,z+U(4.4,5.0)*s),(1.4,1,.4),j=.4,sub=3)
def fall(x,y,z0,z1,w):
    m=emi((.42,.60,.68),.32,.55);N=m.node_tree.nodes;L=m.node_tree.links;t=N.new('ShaderNodeTexCoord');q=N.new('ShaderNodeMapping');q.inputs['Scale'].default_value=(5,1,.22);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.5;n.inputs['Detail'].default_value=5;r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.38;r.color_ramp.elements[1].position=.7;L.new(t.outputs['Object'],q.inputs[0]);L.new(q.outputs[0],n.inputs[0]);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],N.get('Principled BSDF').inputs['Alpha'])
    box(m,(w,.08,z1-z0),(x,y,(z0+z1)/2),b=.01)
def arch(x0,x1,z,h,y,th=.8,dp=1.4):
    c=(x0+x1)/2;r=(x1-x0)/2;n=int(r*4.6)
    for i in range(n+1):t=math.pi*i/n;box(random.choice([ST,ST2]),(math.pi*r/n*1.02,dp,th),(c+math.cos(t)*(r+th/2),y,z+h+math.sin(t)*(r+th/2)),(0,-t+math.pi/2,0),j=.08,b=.06)
    for x in(x0-th/2,x1+th/2):
        q=z
        while q<z+h:box(ST,(th*1.1,dp,.72),(x,y,q+.36),(0,0,U(-.03,.03)),j=.08,b=.06);q+=.74
# ---------- 第二层：菌林 ----------
SOIL=mat((.085,.080,.070),1,b=1,sc=5);BARK=mat((.12,.095,.075),.95,b=1,sc=7);STEM=mat((.30,.30,.27),.8,b=.5,sc=7);CAP=mat((.17,.115,.10),.55,b=.6,sc=5);CAP2=mat((.12,.15,.155),.55,b=.6,sc=5);LEAF=mat((.050,.088,.062),.9,b=.4,sc=12);GILL=emi((.10,.40,.37),.30);DOT=emi((.35,.80,.72),1.1);PALEM=mat((.50,.48,.42),.75,b=.5,sc=10)
def lathe(m,pr,p,rot=(0,0,0),n=40,w=0,sm=True):
    bm=bmesh.new();V=[[bm.verts.new((math.cos(i/n*math.tau)*max(r,.002)*(1+w*math.sin(i/n*math.tau*5+z*3)),math.sin(i/n*math.tau)*max(r,.002)*(1+w*math.sin(i/n*math.tau*5+z*3)),z)) for i in range(n)] for r,z in pr]
    for a,b in zip(V,V[1:]):
        for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    return add(mesh(bm,sm),m,p,rot)
def shroom(x,y,z,h,r,m=None,lean=0,glow=True,ring=True,q=1):
    """一朵大蘑菇：柄、裙边、菌盖、发一点光的菌褶"""
    m=m or random.choice([CAP,CAP,CAP2]);tx=x+lean
    P_=[(x,y,z-1),(x+lean*.25+U(-.1,.1)*r,y,z+h*.4),(tx,y,z+h)];c=bpy.data.curves.new('s','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=6;s=c.splines.new('BEZIER');s.bezier_points.add(2)
    for k,(b,a) in enumerate(zip(s.bezier_points,P_)):b.co=a;b.handle_left_type=b.handle_right_type='AUTO';b.radius=r*(.30,.19,.17)[k]
    o=bpy.data.objects.new('s',c);o.data.materials.append(STEM);C.objects.link(o);tl=(U(-.10,.10),lean*.05+U(-.10,.10),0);H_=r*.62*q
    lathe(m,[(r*.97,-.05*r),(r*1.02,.02*r),(r*.97,H_*.34),(r*.80,H_*.66),(r*.52,H_*.90),(r*.22,H_*1.0),(0,H_*1.02)],(tx,y,z+h),tl,48,.02)
    lathe(GILL if glow else STEM,[(r*.98,-.04*r),(r*.62,.10*r),(r*.17,.03*r)],(tx,y,z+h),tl,64)
    for i in range(int(20+r*10)):
        a=i/int(20+r*10)*math.tau;tube(STEM,[(tx+math.cos(a)*r*.95,y+math.sin(a)*r*.95,z+h-.05*r),(tx+math.cos(a)*r*.2,y+math.sin(a)*r*.2,z+h+.0*r)],.018*r)
    if ring:lathe(PALEM,[(r*.18,0),(r*.30,-.10*r),(r*.36,-.24*r)],(tx-lean*.1,y,z+h*.80),tl,30,.08)
    for i in range(int(9+r*6)):
        a,e=U(0,6.28),U(.25,.88);ball(PALEM,U(.03,.075)*r,(tx+math.cos(a)*r*e,y+math.sin(a)*r*e,z+h+H_*math.sqrt(max(0,1-e*e))*.97),(1,1,.5),j=.3,sub=2)
    if glow:light('POINT',3.6*r*r,(tx,y-.2,z+h-.35*r),(.40,.95,.88),shadow_soft_size=r*.5)
def soil(x0,x1,z,bot,y0=-1.25,y1=2.4):
    """土坎：圆石、树根缠着，顶上落叶和小菌"""
    w=x1-x0;box(SOIL,(w,y1-y0,z-bot-.1),((x0+x1)/2,(y0+y1)/2,(z+bot)/2-.05),j=.10,b=.1)
    for i in range(int(w*(z-bot)*1.15)):ball(random.choice([ST,ST2,SOIL,SOIL]),U(.22,.62),(U(x0+.2,x1-.2),y0+U(.05,.25),U(bot,z-.45)),(1.35,.55,.9),(0,0,U(-.3,.3)),j=.5,sub=3)
    for i in range(int(w*3.4)):ball(SOIL if i%3 else ST2,U(.25,.5),(U(x0+.2,x1-.2),U(y0+.15,y1),z-.16),(1.7,1.5,.42),j=.4,sub=3)
    for i in range(int(w*.9)):
        x=U(x0,x1);tube(BARK,[(x,y0+.1,z-.02),(x+U(-.7,.7),y0-.10,z-U(.8,1.6)),(x+U(-1.3,1.3),y0-.02,z-U(2,4.4))],U(.05,.15),True)
    for i in range(int(w*.45)):x=U(x0,x1-1);tube(BARK,[(x,U(-1,1.6),z-.03),(x+U(.5,1),U(-1,1.6),z+U(.02,.14)),(x+U(1.2,2.4),U(-1,1.6),z-.08)],U(.05,.11),True)
    moss(x0,x1,y0,y1,z,int(w*4.5));
    for i in range(int(w*.8)):
        x,y=U(x0+.2,x1-.2),U(.9,1.9);q=U(.05,.12);tube(STEM,[(x,y,z),(x+U(-.05,.05),y,z+q*3)],q*.22);lathe(random.choice([CAP,CAP2,PALEM]),[(q,0),(q*.95,q*.3),(q*.5,q*.62),(0,q*.7)],(x,y,z+q*3),n=14)
def hang(x,y,z,h,r=.5,lv=9,lf=1):
    """倒着长的树：根在顶上，枝叶朝下"""
    P_=[(x,y,z+1),(x+U(-.5,.5),y,z-h*.35),(x+U(-.6,.6),y,z-h*.7),(x+U(-.5,.5),y,z-h)];tube(BARK,P_,r,True)
    for i in range(7):a=U(0,6.28);tube(BARK,[(x,y,z-.4),(x+math.cos(a)*r*2.2,y+math.sin(a)*r*1.4,z+.1),(x+math.cos(a)*r*5,y+math.sin(a)*r*2,z+.9)],r*.42,True)
    for i in range(lv):
        t=.30+.68*i/lv;bx,bz=x+U(-.2,.2),z-h*t;s=1 if i%2 else -1;L=h*U(.22,.36)*(1.15-t*.6);ex,ez=bx+s*L,bz-L*U(.35,.8);tube(BARK,[(bx,y,bz),(bx+s*L*.5,y+U(-.4,.4),bz-L*.16),(ex,y,ez)],r*.26*(1.2-t),True)
        for k in range(int(7*lf)):f=U(.45,1.05);ball(LEAF,U(.16,.34)*(.7+r),(bx+s*L*f+U(-.3,.3),y+U(-.4,.4),bz-(bz-ez)*f+U(-.35,.2)),(1.3,.9,.62),(0,U(-.4,.4),0),j=.55,sub=3)
def shelf(x0,x1,z):
    """架在崖上的大菌板：扁的，边上卷，底下有褶"""
    c,w=(x0+x1)/2,(x1-x0)/2;o=lathe(CAP2,[(.98,-.16),(1.02,-.03),(.98,.0),(.5,.0),(0,.0)],(c,.7,z),n=60,w=.015);o.scale=(w,1.9,1);o=lathe(STEM,[(.98,-.15),(.84,-.36),(.5,-.52),(.1,-.58)],(c,.7,z),n=60,w=.02);o.scale=(w,1.9,1)
    for i in range(34):a=i/34*math.tau;tube(STEM,[(c+math.cos(a)*w*.95,.7+math.sin(a)*1.8,z-.17),(c+math.cos(a)*w*.72,.7+math.sin(a)*1.36,z-.43),(c+math.cos(a)*w*.3,.7+math.sin(a)*.6,z-.57)],.035)
    moss(x0+.3,x1-.3,-.6,1.6,z,int(w*7));light('POINT',9,(c,-.6,z-1.0),(.40,.95,.88),shadow_soft_size=.8);s=1 if c>10 else -1
    tube(BARK,[(c+s*w*.8,2.0,z-.3),(c+s*(w+1.2),2.2,z-1.2),(c+s*(w+2.6),2.6,z-2.8)],.34)
def hut(x,y,z,s=1,lit=1):
    lathe(WD,[(.95*s,0),(1.0*s,.8*s),(.9*s,1.5*s)],(x,y,z),n=14,sm=False);lathe(CAP,[(1.45*s,1.35*s),(1.2*s,1.75*s),(.6*s,2.25*s),(.05*s,2.6*s)],(x,y,z),n=24,w=.02)
    box(VOID if not lit else WARM,(.34*s,.1,.42*s),(x-.3*s,y-.97*s,z+.95*s));box(VOID,(.44*s,.1,.85*s),(x+.36*s,y-.93*s,z+.42*s));tube(IR,[(x+.8*s,y,z+2.0*s),(x+.85*s,y,z+2.7*s)],.10*s)
    if lit:light('POINT',30*s*s,(x-.3*s,y-1.5*s,z+.95*s),(1,.55,.22),shadow_soft_size=.2)
def snail(x,y,z,s):
    for i in range(30):a=i*.42;r=s*(1-.030*i);ball(PALEM if i%4 else BN,r*.52,(x+math.cos(a)*r*.62,y+.02*i,z+s*.95+math.sin(a)*r*.62),(1,.9,1),j=.12,sub=3)
    ball(VOID,s*.42,(x+s*.86,y-.35*s,z+s*.38),(.8,.5,1),sub=3)
def play2():
    w=R['w'];bot=R['v0']-3
    for x0,x1,z,k in R['solids']:
        if k=='soil':soil(x0,x1,z,bot)
        else:shelf(x0,x1,z)
    if RM=='s1':
        shroom(9.6,3.2,0,5.4,2.5,CAP,.4);shroom(12.2,2.4,0,2.3,1.1,CAP2,-.2);snail(1.8,2.6,0,1.25);hang(6.5,3.4,11,5.2,.4);hang(23,3.2,11,6.0,.5)
        shroom(20.6,3.0,1.4,3.4,1.7,CAP2,-.3);hut(24.6,3.2,1.4,1.05,0);shroom(33.6,3.3,4.6,3.2,2.1,CAP,.3);lamp(36.8,1.3,6.9,1.6);tube(WD,[(36.8,2.4,4.6),(36.9,2.4,8.6),(36.8,1.3,8.5)],.07);shroom(46.4,2.6,1,2.6,1.3)
        for x in(2.8,11,19.2,29,34.8):fungi(x,1.5,.02+(0 if x<15 else 1.4 if x<30 else 4.6),5,1.1)
        hang(41.5,3.6,11,5.0,.42)
    if RM=='s2':
        shroom(4.4,3.1,0,3.8,1.9,CAP2,.3);hang(9.6,3.4,9,5.6,.5);shroom(14.2,3.3,0,5.6,2.6,CAP,-.5);hut(8.2,2.9,0,.95,1);hang(20,3.6,9,4.2,.6,11);shroom(24.0,2.5,0,1.7,.85,CAP2);arch(30.6,34.8,0,2.4,2.8,.8);snail(36.4,2.5,0,.9);shroom(45.4,3.0,0,4.4,2.2,CAP,.4);hang(50.4,3.4,9,5.2,.5);statue(49.6,3.3,0,.8,SOIL)
        for x in(16.6,25.4,28.7,37.4,43.0,47.4,53.6):fungi(x,.9,.02,6,1.1)
        for x in(53.4,55.8):shroom(x,2.4,0,3.0,1.0,CAP2)
    if RM=='s3':
        shroom(3.6,3.1,0,4.6,2.1,CAP,-.3);shroom(13.4,2.9,-.4,3.4,.01,CAP2,0,False,False);hang(7.2,3.5,9,4.4,.45);hang(18.0,3.4,9,5.4,.55);hut(17.4,3.0,0,.9,1);snail(26.0,2.8,0,1.2);shroom(29.2,3.0,0,3.4,1.6,CAP2,.3);hang(33.4,3.6,9,4.6,.5);ribs(36.6,4,1.3,1.6,0,4.2);shroom(42.8,3.1,0,5.0,2.3,CAP,-.4)
        for x in(1.8,6.8,16.0,25.0,30.4,36.0,41.0):fungi(x,1.3,.02,6,1.1)
    if RM=='s4':
        for x in(-.6,20.8):
            for z in range(-6,33,3):tube(BARK,[(x+U(-.4,.4),2.8,z),(x+U(-.6,.6),2.6,z+2),(x+U(-.4,.4),2.8,z+4)],U(.8,1.25))
        for i in range(34):x=random.choice([U(-.4,1.4),U(18.6,20.4)]);z=U(0,29);q=U(.3,.85);o=lathe(random.choice([CAP,CAP2]),[(q,0),(q*1.03,q*.08),(q*.7,q*.3),(0,q*.4)],(x,1.7,z),(0,0,0),n=26,w=.03);tube(STEM,[(x,2.4,z-.3),(x,1.8,z)],q*.3)
        for i in range(16):vine(random.choice([U(.6,3),U(17.4,19.6)]),2.0,U(4,30),U(1.5,4))
        tube(WD,[(17.8,1.6,22.3),(17.9,1.6,25.4),(17.0,1.3,25.7)],.08);box(ST,(1.3,1.2,.5),(18.9,1.2,22.6),j=.1,b=.08);statue(15.0,3.6,22.4,.5)
        fungi(6,1.4,.02,6,1.2);fungi(16,1.4,22.42,5)
def mid2():
    w=R['w']
    if RM=='s4':
        for x,h,r in((3,14,4),(16,22,4.6),(8,30,4),(20,9,3.4),(-1,24,3.2)):shroom(x,13+U(-2,3),-7,h+7,r,None,U(-1,1),True,True,.8)
        for x,z in((6,33),(15,34),(20,31),(0,33)):hang(x,12,z,U(9,14),.9,12)
        hut(3,12.6,17.6,1.3,1);hut(17,12.6,25.8,1.1,1)
        for i in range(12):x=-3+i*2.2;tube(BARK,[(x,15,-8),(x+U(-2,2),15,14),(x+U(-2,2),15,36)],U(.5,1.1))
        return
    sg={'k2':((0,10,3.8),(10.5,7,3.0),(20.5,12.6,4.4),(31,8,3.2),(41,12,4.4),(51.5,8.4,3.4),(61,12.6,4.4)),'s1':((3,8.6,3.4),(12.5,12.4,4.6),(22,6.4,3.0),(30.5,13.5,4.8),(41,9.6,3.8),(49,12,4)),'s2':((-1,11,4),(9,7.4,3.0),(18.5,13,4.8),(29,8.6,3.2),(39.5,12.6,4.6),(50,7.8,3.2),(58,12,4)),'s5':((2,11.6,4.2),(12.5,8.0,3.2),(22.5,13.2,4.8),(34,8.8,3.4),(44,12.8,4.6),(55,9.4,3.8)),'s3':((1,10,3.6),(11,13,4.6),(22,7.6,3.4),(33,12.2,4.4),(43.5,8.8,3.6))}.get(RM,((0,11,4.4),(10,7.6,3.2),(20,12.8,4.8),(30,8.4,3.4),(41,12.4,4.6),(52,9,3.6),(61,12.6,4.4)))
    for k,(x,h,r) in enumerate(sg):
        y=11+(k%2)*3.2;shroom(x,y,-7,h*.72+4,r,None,U(-1.2,1.2),True,True,.85)
        if k%3==1:hut(x-.6,y-.6,h*.72-3+r*.50,1.35,1);hut(x+1.7,y+.2,h*.72-3+r*.36,1.0,0)
    for i in range(int(w/6)):hang(3+i*6.2+U(-1.5,1.5),12+U(-2,3),12+U(0,1.5),U(4.5,8.5),.75,11,1.2)
    # 菌盖之间的吊桥
    a=(sg[1][0]+sg[1][2]*.8,11.8,sg[1][1]*.72-2.6);b=(sg[2][0]-sg[2][2]*.6,11.8,sg[2][1]*.72-2.4)
    for i in range(26):
        f=(i+.5)/26
        if i in(11,12,17):continue
        box(WD,(.42,1.2,.09),(a[0]+(b[0]-a[0])*f,11.8,a[2]+(b[2]-a[2])*f-2.0*math.sin(f*math.pi)),(0,U(-.1,.1),0),j=.02)
    for q in(-.6,.6):rope((a[0],11.8+q,a[2]+.8),(b[0],11.8+q,b[2]+.8),.05,3.9,CL)
    for i in range(int(w*.24)):x=U(-3,w+3);tube(BARK,[(x,16.5,-8),(x+U(-1.5,1.5),16.5,2),(x+U(-2,2),16.5,15)],U(.18,.6))
    if RM=='s3':statue(27.5,12.5,-4,2.2,SOIL)
    if RM=='s2':snail(24,11,-4,4.0)
import mathutils
exec(open(H+'/deco.py',encoding='utf8').read())
exec(open(H+'/deco2.py',encoding='utf8').read());exec(open(H+'/deco3.py',encoding='utf8').read());exec(open(H+'/deco4.py',encoding='utf8').read())
R=next((r for r in D['rooms'] if r['id']==RM),None);random.seed(sum(map(ord,RM+LY))*7)
def play():
    w=R['w'];bot=R['v0']-3
    for x0,x1,z,k in R['solids']:(deck if k=='wood' else ledge)(x0,x1,z,bot)
    for x0,x1,z in R.get('steps',[]):box(ST if RM!='r4' else WD,(x1-x0,2.5,z+.1-(.8 if RM=='r4' else 0)),((x0+x1)/2,.2,(z+(.8 if RM=='r4' else 0))/2-.03),j=.06,b=.06);moss(x0,x1,-.9,1.2,z,10)
    for a,b in R.get('shells',[]):shells(a,b,0)
    if RM=='r1':
        # 坑边：身后是最后几间工棚，起重架，灯绳
        for x in(.6,8.2,21.5,29.5,36.8):box(WD,(.24,.24,4.3),(x,1.75,2.0+(2.2 if x>27 else 0)),(0,U(-.03,.03),0),j=.05)
        P_=[(.6,4.1),(8.2,4.0),(21.5,4.1),(29.5,6.2),(36.8,6.2)]
        for (a,za),(b,zb) in zip(P_,P_[1:]):rope((a,1.75,za),(b,1.75,zb),.022,.75,IR)
        for x,z in((4.4,2.45),(14.6,2.45),(25.4,3.75),(33.0,4.65)):lamp(x,1.7,z,.75)
        # 工棚
        for x in(5.0,5.9,6.8,7.7):box(WD,(.86,.14,2.7),(x-.3,2.6,1.2),(0,U(-.02,.02),0),j=.04)
        box(WD,(4.4,2.4,.14),(5.9,2.2,2.75),(-.22,.03,0),j=.05);box(VOID,(.9,.05,1.3),(5.8,2.50,.95));box(CL,(1.1,.06,.6),(5.8,2.42,1.45),(0,.06,0),j=.08)
        for x,s in((9.3,.42),(9.95,.35),(9.6,.3)):cone(WD,s,s*.9,s*2.1,(x,1.0,s*1.05),n=20);cone(IR,s*1.0,s*1.0,.06,(x,1.0,s*1.6),n=20)
        for q in range(5):bm=bpy.data.curves.new('k','CURVE');tube(CL,[(17.0+.5*math.cos(t*.7),1.0+.4*math.sin(t*.7),.08+q*.08) for t in range(9)],.045)
        # 高台吊架
        for y in(.9,2.0):tube(WD,[(36.0,y,2.2),(37.4,y,8.6)],.17);tube(WD,[(39.2,y,-.5),(37.6,y,8.6)],.17)
        box(WD,(8,.34,.4),(39.4,1.4,8.7),(0,-.04,0),j=.05)
        fungi(16.2,.9,.02,5);fungi(28.0,1.2,2.22,4,.9)
    if RM=='r2':
        bricks(-1,8.2,0,9,2.3,lambda x,z:nz(x*.2,z*.25,4)>.24);arch(6.2,8.4,0,2.2,2.2);bricks(14,23,0,9,2.4,lambda x,z:(x-18.6)**2+(z-2)**2<3.6 or nz(x*.22,z*.25,8)>.18);hole_rim(18.6,2.3,2.0,1.9)
        for x in(23.2,40.6):
            for i in range(11):box(ST,(1.1-.02*i,1.1,.84),(x,2.3,.4+i*.82),(0,0,U(-.1,.1)),j=.09,b=.08)
        bricks(41.5,49,0,9,2.4,lambda x,z:abs(x-46.4)<1.0 and z<2.7);arch(45.4,47.4,0,1.7,2.0,.6);box(VOID,(2.4,.1,3.4),(46.4,3.2,1.5))
        for x in(2.2,5.0,15.4,21.4,42.4):
            for i in range(3):vine(x+U(-.6,.6),2.1,U(5,8.4),U(1.5,4.5))
        fungi(3.4,1.4,.02,7,1.3);fungi(24.6,1.5,.02,6,1.2);fungi(39.4,1.4,.02,6,1.1);lamp(8.3,1.3,2.5,1.2);tube(WD,[(8.3,2.4,3.75),(8.3,1.2,3.7)],.05)
        for x in(11.5,17.5):box(WD,(.16,.16,4.2),(x-.9,1.4,2.0),(0,.03,0),j=.05);box(WD,(2.0,.13,.13),(x-.1,1.0,3.95),(0,.05,.1),j=.04)
        # 水碓架子
        for x in(41.9,44.2):box(WD,(.22,.22,3.4),(x,1.5,1.6),j=.05)
        box(ST,(1.3,1.1,.45),(43,1.2,.2),j=.1,b=.1)
        for x0 in(33,):
            for i in range(5):tube(BN,[(x0-3+i*.9,2.0,0),(x0-3.2+i*.9,1.8,1.5),(x0-2.5+i*.9,.9,2.2-.2*abs(i-2))],.10,True)
    if RM=='r3':
        bricks(-1,41,0,10,3.0,lambda x,z:(x-19.5)**2/11+(z-4.3)**2/5.8<1 or(6<x<9 and 2<z<5.5) or(28<x<31.5 and 2.4<z<6.6) or nz(x*.16,z*.2,3)>.34)
        for x in(2.6,15.6,33.6):
            for i in range(12):cone(ST,.62-.01*i,.60-.01*i,.80,(x,2.5,.4+i*.81),(U(-.02,.02),U(-.02,.02),U(0,3)),14)
            box(ST,(1.7,1.6,.4),(x,2.4,.2),j=.06,b=.06)
        for x in(23.25,24.75):
            for i in range(6):box(ST,(.62,1.9,.78),(x,.5+.3,.4+i*.76),j=.06,b=.06)
        box(ST,(2.7,2.0,.7),(24,.8,4.9),j=.08,b=.08)
        cone(ST,.62,.46,.55,(36,.1,.28),n=8);cone(ST,.52,.60,.18,(36,.1,.62),n=8)
        for x in(37.9,39.3):
            for i in range(6):box(ST,(.6,2.0,.78),(x,.8,.4+i*.76),j=.06,b=.06)
        box(ST,(2.6,2.1,.8),(38.6,.8,4.9),j=.08,b=.08);statue(36.1,3.0,.9,.62)
        box(ST2,(.9,1.0,.5),(20,1.2,.25),j=.06);fungi(7.6,1.5,.02,6,1.2);fungi(16.8,1.8,.02,7,1.3);fungi(33.0,1.6,.02,5);fungi(12.9,1.2,2.22,4,.8)
        for x in(4.6,8.9,13.4,27.2,32.2,34.6):vine(x,2.8,U(6,9),U(2,4.6));vine(x+.5,2.8,U(6,9),U(1.5,4))
    if RM=='r4':
        ribs(9.5,5,2.7,1.2,0,7.2);ribs(33,6,3.1,1.4,.4,7.6,.2);bricks(-1,7.4,0,9,2.4,lambda x,z:(x-2.6)**2+(z-2.2)**2<5.0 or nz(x*.2,z*.25,2)>.3);hole_rim(2.6,2.3,2.2,2.3)
        for i in range(22):x=8+i*2.2;ball(BN,.72,(x,4.8,6.9+.8*math.sin(i*.33)),(1.2,1,.95),(0,U(-.2,.2),0),j=.3,sub=4);tube(BN,[(x,4.8,7.4),(x-.3,4.8,8.6)],.2,True)
        for x in(23.5,41.5,56):lamp(x,1.4,2.9+(0 if x<40 else .7),2.6)
        for y in(.9,2.0):tube(WD,[(61.6,y,.2),(63.2,y,7.2)],.17);tube(WD,[(65.2,y,-3),(63.4,y,7.2)],.17)
        box(WD,(7,.34,.4),(65.0,1.4,7.3),(0,-.04,0),j=.05);fungi(33.4,1.4,.82,6,1.2);fungi(28,1.2,.02,5)
    if RM=='r5':
        a,b,z0,z1,n=R['stairs'];dx=(b-a)/n
        for i in range(n):z=z0+(z1-z0)*(i+1)/n;box(random.choice([ST,ST2]),(dx-.03,3.0,z+.6),(a+dx*(i+.5),.3,z/2-.3),(0,0,U(-.01,.01)),j=.06,b=.06);moss(a+dx*i,a+dx*(i+1),-1.1,1.5,z,5)
        bricks(a,b,-7,0,-1.1,dp=1);statue(6.0,4.2,-.3,1.25)
        for x in(13.5,19.5):
            for i in range(13):cone(ST,.7-.012*i,.68-.012*i,.86,(x,3.1,.4+i*.85),(0,0,U(0,3)),14)
        fungi(3.0,1.6,.02,8,1.5);fungi(9.2,1.4,.02,6,1.2);fungi(26.5,1.5,4.52,5);arch(29.6,33.4,4.5,2.2,2.6,.8);
        tube(WD,[(28.2,1.4,4.4),(28.5,1.4,6.0),(29.5,1.2,6.9),(30.1,1.1,7.0)],.10,True);tube(WD,[(28.45,1.4,5.8),(27.7,1.3,6.7)],.06,True)
        for i in range(8):vine(U(11,24),2.9,U(7,10),U(2,5))
def more():
    """第一层加的东西：每一屏都得有一样没见过的"""
    if RM=='r1': # 坑边：最后一批人的营地
        for i,(x,m) in enumerate(((10.9,OCH),(11.9,TEA),(12.7,RUS),(23.2,CRM),(24.2,OCH),(30.8,TEA),(31.7,RUS),(32.5,CRM))):cloth(m,x,1.62,[3.55,3.55,3.62,3.5,3.55,5.5,5.45,5.5][i],U(.6,.85),U(.8,1.3),.25)
        window(3.62,2.44,1.75,.62,1);jars(7.3,2.35,1.6,3);pot(4.2,1.7,0,.9);pot(8.4,1.5,0,.7,TEA);sack(8.9,1.7,0,1.1,OCH);ladder(3.3,1.9,0,3.0,.4);horn(11.6,1.6,.62,.55,(1.25,0,.7))
        # 望远镜和画架：有人在这儿数过坑里的灯
        for q in(-.5,.1,.5):tube(WD,[(21.9+q,1.4+abs(q)*.5,0),(21.9,1.3,1.35)],.04)
        cone(BRS,.10,.15,1.25,(22.2,1.25,1.42),(0,1.95,0),20);cone(BRS,.16,.17,.12,(22.75,1.25,1.2),(0,1.95,0),20)
        box(WD,(1.7,.08,1.25),(26.0,1.5,1.55),(-.12,.03,0));[tube(WD,[(26.0+q,1.62,0),(26.0+q*.8,1.5,2.3)],.05) for q in(-.7,.7)]
        for i in range(5):box(random.choice([CRM,PLA]),(U(.3,.55),.02,U(.3,.5)),(25.5+i*.25,1.42,1.45+U(-.25,.3)),(-.12,U(-.2,.2),0));
        spiral(RUS,26.05,1.38,1.6,.38)
        drum(24.3,1.5,0,.9,.5);barrel(29.0,1.6,2.2,1.0);barrel(29.9,1.8,2.2,1.15);sack(30.9,1.5,2.2,1);sack(31.6,1.7,2.2,.8,OCH);tent(33.2,2.0,2.2,1.0,RUS);candles(31.9,.95,2.2,4,.3);bloom(37.9,1.6,2.2,4,.8);boat(44.4,1.3,9.6,.8)
        cage(41.9,3.4,1.0,1.0,9);banner(1.6,1.72,3.5,.9,1.7,RUS)
    if RM=='r2': # 石廊里原来住着人：窗、布帘、晒的鱼、被包住的铃
        mural(3.6,2.18,3.0,3.4,2.6,1);candles(3.5,1.7,0,9,1.0);pot(1.0,1.6,0,1.1,TEA);jars(5.55,1.95,1.5,3)
        for x,z in((14.9,3.4),(21.6,3.5)):window(x,2.36,z,.95,x<20,OCH)
        window(21.5,2.36,6.2,.8,1,RUS);banner(16.35,2.2,5.6,1.0,2.6,TEA);cloth(OCH,21.6,1.9,1.9,1.3,1.5,.3);barrel(15.2,1.7,0,1.0);barrel(16.0,1.9,0,.85);sack(16.6,1.5,0,.8,RUS);ladder(22.6,1.8,0,3.4,-.5)
        rope((9.0,1.7,4.4),(14.0,1.7,4.5),.022,.5,CL)
        for i in range(8):X=9.5+i*.55;Z=4.42-.5*math.sin((X-9)/5*3.14)*.98;tube(SLA,[(X,1.7,Z),(X+.02,1.7,Z-.22)],.012);ball(random.choice([SLA,CLY,PLA]),.17,(X,1.68,Z-.45),(.55,.35,1.5),j=.1);cone(SLA,.13,.01,.2,(X,1.68,Z-.78),(0,0,0),8)
        gong(25.8,1.9,0,.92);junk(23.6,27,1.7,0,7);cage(37.5,2.6,3.3,.9,8);cage(39.0,3.0,4.6,.7,8,0);bloom(30.9,1.8,0,5,1.0);bloom(38.6,1.7,0,5,1.1,PNK);roots(24,40,2.9,4.2,10,14,.17)
        window(44.0,2.36,4.6,.95,1,TEA);banner(48.1,2.2,4.6,.9,2.6,RUS);pot(45.0,1.5,0,.9);pot(48.2,1.4,0,1.2,TEA)
    if RM=='k1': # 钟室：敲钟的人把顺序画在墙上，再用布盖住
        bricks(-1,11.4,0,9,2.6,lambda x,z:nz(x*.2,z*.25,14)>.30);mural(7.4,2.48,2.15,3.5,2.7,3);candles(7.4,1.8,0,7,1.5);lamp(3.0,1.7,2.7,1.3);tube(WD,[(3.0,2.5,4.1),(3.0,1.6,4.05)],.05);banner(1.6,2.5,6.4,1.0,2.6,TEA);jars(4.5,2.35,1.6,3);window(10.6,2.6,4.6,.9,0,OCH);barrel(10.4,1.8,0,1);horn(4.6,1.9,.5,.8,(1.3,0,.6))
        for x in(12.9,15.6):box(WD,(.22,.22,3.4),(x,1.5,1.6),j=.05)
        box(ST,(1.3,1.1,.45),(14.4,1.2,.2),j=.1,b=.1);fungi(11.8,1.5,.02,6,1.2)
        for x in(16.8,25.0,37.6):
            for i in range(11):cone(ST,.60-.01*i,.58-.01*i,.84,(x,2.5,.4+i*.82),(U(-.02,.02),U(-.02,.02),U(0,3)),14)
            box(ST,(1.6,1.5,.4),(x,2.4,.2),j=.06,b=.06)
        ribs(18.4,5,1.6,1.8,0,4.6);bloom(18.2,1.7,0,6,1.1);bloom(23.6,1.8,0,5,1.0,PNK);junk(18.6,24.4,1.7,0,10)
        box(WD,(12.4,.36,.42),(31,.62,3.80),(0,.008,0),j=.05,b=.05)
        for x in(25.4,29.05,33.0,36.7):box(WD,(.26,.26,3.9),(x,1.1,1.9),(0,U(-.02,.02),0),j=.05);tube(WD,[(x,1.1,2.7),(x+.75,.8,3.6)],.08)
        for x,n in((27,2),(31,3),(35,1)):
            box(ST2,(1.5,1.0,.34),(x,.95,.17),j=.05,b=.05)
            for i in range(n):cone(CRM,.055,.05,.24,(x+(-.42+i*.28)*1.1,.62,.44),n=12)
        for x,z,m in((28.9,7.6,RUS),(33.1,7.8,OCH)):banner(x,2.4,z,1.1,3.0,m)
        for i in range(12):X=25.6+i*1.0;l=U(.4,1.5);tube(CL,[(X,2.6,9.5),(X,2.6,6.9+l)],.012);bellp(X,2.6,6.3+l,.55);ball(random.choice([RUS,CRM,OCH]),.18,(X,2.6,6.35+l),(1.15,1.15,.8),j=.35,sub=3)
        gong(29.0,2.6,0,.8);drum(33.2,2.3,0,.9,.4);candles(38.8,1.8,0,9,.8)
        bricks(38.6,47,0,9,2.6,lambda x,z:abs(x-41.4)<1.2 and z<4.4 or nz(x*.2,z*.25,5)>.32)
        for x in(40.6,42.2):
            for i in range(6):box(ST,(.6,2.0,.78),(x,.8,.4+i*.76),j=.06,b=.06)
        box(ST,(2.6,2.1,.8),(41.4,.8,4.9),j=.08,b=.08);statue(44.6,2.0,0,.62);bloom(43.2,1.4,0,4,.9,PNK);roots(16,40,3.0,5.4,10,12,.16)
    if RM=='r3': # 收响器的庙：能出声的都在这儿被拆了
        organ(9.0,2.35,0,7,.86);mural(17.6,2.88,3.6,3.2,2.8,0);mural(26.7,2.88,3.3,2.6,2.6,2);candles(17.7,2.1,0,10,1.0);candles(30.4,1.9,0,8,.9);junk(1.0,3.8,1.6,0,9);junk(26.0,33.2,1.8,0,16);drum(6.6,1.9,0,.9,.4)
        gong(31.0,2.2,0,.95);bellp(14.6,1.9,0,2.0,(.18,.1,0));bellp(22.0,2.3,.05,1.6,(1.45,.2,.5));horn(28.8,2.5,.9,1.0,(1.2,0,.5));banner(4.4,2.85,7.0,1.1,3.0,RUS);banner(6.2,2.85,7.2,1.1,3.2,OCH);banner(14.2,2.7,7.0,.9,2.4,TEA);banner(34.9,2.8,6.8,1.0,2.6,RUS)
        for i in range(9):X=17.3+i*.62;l=U(.5,1.9);tube(CL,[(X,2.0,9.5),(X,2.0,6.3+l)],.012);bellp(X,2.0,5.7+l,.62,(0,0,0));ball(random.choice([RUS,CRM,OCH]),.20,(X,2.0,5.75+l),(1.15,1.15,.8),j=.35,sub=3)
        candles(36.0,2.0,0,12,1.4);pot(34.0,2.0,0,1);bloom(1.0,1.9,0,5,1,PNK);window(11.9,2.9,4.7,.8,1,GRN)
    if RM=='r4': # 骨桥：逃下来的人在骨头里搭过窝
        window(5.9,2.36,3.0,.9,0,RUS);junk(4.8,7.4,1.7,0,5);tent(12.4,1.3,0,1.0,OCH);candles(14.2,1.2,0,4,.3);sack(10.4,1.2,0,.9,RUS);barrel(17.6,1.2,0,.9);banner(18.6,1.6,4.2,.9,2.4,TEA)
        cage(14.9,2.6,3.6,.9,7);cage(25.6,3.2,4.2,1.1,7);cage(36.4,2.8,4.6,.8,7,0);cage(50.6,2.8,4.0,1.0,7);cage(57.8,3.0,4.6,.9,7)
        rope((8,2.6,6.4),(30,2.6,6.0),.028,1.6,CL)
        for i in range(15):X=9+i*1.42;Z=6.4-.018*(X-8)-1.6*math.sin((X-8)/22*3.14);cloth([RUS,OCH,CRM,TEA][i%4],X,2.6,Z,.42,U(.45,.7),.3)
        rope((40,2.6,6.6),(62,2.6,6.4),.028,1.7,CL)
        for i in range(15):X=41+i*1.42;Z=6.6-1.7*math.sin((X-40)/22*3.14);cloth([OCH,TEA,CRM,RUS][i%4],X,2.6,Z,.42,U(.45,.7),.3)
        boat(28.0,2.8,2.9,1.0,.16);[rope((28.0+q,2.8,3.2),(28.0+q*.7,2.8,9),.035,0,CL) for q in(-1.9,1.9)];barrel(23.4,1.3,0,.9);jars(24.6,1.45,.8,3);bloom(34.6,1.7,.8,6,1.2);bloom(36.8,1.8,.8,5,1.1,PNK);drum(33.2,1.7,.8,.9,.4)
        tent(43.4,1.3,.8,.95,TEA);sack(41.5,1.2,.8,.9);ladder(45.6,1.6,.8,3.6,.3);horn(49.6,1.5,1.4,.7,(1.2,0,.8));barrel(48.6,1.4,.8,1);window(55.6,3.4,3.3,.9,1,OCH) if 0 else None;gong(57.4,1.5,.2,.85);candles(59.6,1.2,.2,5,.4);sack(60.6,1.3,.2,.9,OCH)
    if RM=='r5': # 守阶的石蛙，来的人都给它点过蜡
        candles(5.9,1.9,0,22,2.0);candles(9.0,1.9,0,7,.6);banner(1.3,3.6,6.4,1.2,3.6,RUS);banner(10.9,3.4,7.4,1.1,3.2,OCH);bloom(1.6,1.8,0,6,1.2,PNK);bloom(8.7,1.5,0,5,1.0)
        cloth(RUS,6.0,1.45,4.6,2.3,1.1,.35);junk(3.0,4.4,1.5,0,4);pot(4.3,1.3,0,.8,TEA)
        for i,(x,z) in enumerate(((12.4,.96),(14.4,1.6),(16.4,2.25),(18.4,2.9),(20.4,3.53),(22.4,4.18))):statue(x,2.5,z,.30,ST);candles(x,1.75,z,3,.3)
        mural(16.5,3.0,6.6,3.6,2.8,2);roots(20,34,3.4,5.8,11,18,.2);bloom(25.2,1.8,4.5,6,1.2);bloom(28.0,2.0,4.5,5,1.0,PNK);bloom(33.3,1.6,4.5,6,1.2)
        for i in range(10):X=24.5+i*.42;cloth([RUS,CRM,OCH][i%3],X,2.6,9.6,.20,U(2.0,3.4),.3,1.2)
        candles(31.4,2.0,4.5,9,1.0)
def mid():
    w=R['w'];z0=-6;z1=12
    if RM=='r2':
        for x,z,s in((4,2.0,1.0),(17.5,1.2,1.15),(47,2.4,1.1)):dwell(x,12.0,z,s);box(ST2,(6.4*s,2.2,.5),(x,11.4,z-.25),j=.12,b=.08)
        for x,z,m in((11.8,6.6,RUS),(22.3,7.2,OCH),(38.2,7.0,TEA),(42.6,6.6,RUS)):banner(x,11.8,z,1.7,4.6,m)
        for x,z in((-.5,1.0),(9.2,5.6),(13.2,.6),(26.6,6.2),(37.4,1.0),(51,.6)):window(x,12.2,z,1.3,1)
        rope((6.5,11.4,5.2),(15,11.4,4.6),.05,1.2,CL);[cloth([OCH,CRM,RUS,TEA][i%4],7.6+i*1.15,11.4,5.15-.08*i-1.2*math.sin((i+.8)/6.6*3.14),.8,1.2) for i in range(6)]
    if RM=='k1':
        [bellp(x,10.8,z,s*2.2) or tube(IR,[(x,10.8,z+1.3*s),(x,10.8,14)],.07) for x,z,s in((8,3.8,1.4),(30,4.6,1.7),(35.6,3.0,1.0),(12.6,5.6,.8),(40,5.2,1.2))]
        for x,z,s in((3.5,1.4,1.0),(39,.6,1.1)):dwell(x,12.6,z,s);box(ST2,(6.4*s,2.2,.5),(x,12.0,z-.25),j=.12,b=.08)
        fall(14.6,11.6,-6,13,1.3);stairsz(46,10,8,-4);[banner(x,11.8,z,1.7,4.8,m) for x,z,m in((10.6,7.4,RUS),(33,7.8,TEA))]
    if RM=='r3':
        organ(3,12.0,-3,9,1.9);organ(35.5,12.0,-3,9,1.9);[bellp(x,10.5,z,s*2.2) or tube(IR,[(x,10.5,z+1.3*s),(x,10.5,14)],.07) for x,z,s in((12.4,3.6,1.5),(26.4,4.4,1.2),(31.6,4.8,.8),(8.0,5.4,.8),(15.0,5.6,.6))];[cloth(m,x,8.6,1.75,3.6,1.5,.35) for x,m in((8,RUS),(30,OCH))];candles(19.5,10.6,-1.6,26,4.2)
        for x,m in((17.0,RUS),(22.4,RUS)):banner(x,12.0,7.8,2.0,6.2,m)
    if RM=='r4':
        for x,z,s in((12,.6,1.1),(33,-.4,1.2),(52,1.0,1.1)):dwell(x,13.6,z,s,1);box(ST2,(6.4*s,2.4,.6),(x,13,z-.3),j=.12,b=.08)
        for x,z,s,m in((21,3.6,1.3,RUS),(42,3.0,1.5,OCH),(59,5.2,1.0,TEA)): # 吊着的船
            boat(x,9.5,z,s,U(-.1,.1));[rope((x+q*1.9*s,9.5,z+.3),(x+q*1.2*s,9.5,14),.05,0,CL) for q in(-1,1)];tent(x,9.6,z+.1,s*.62,m,1)
        for i in range(9):X=2+i*7.6;light('POINT',300,(X,9,-5),(.55,.75,.30),shadow_soft_size=2);[shroom(X+U(-3,3),10+U(-1,2),-6.6,U(1.5,3.4),U(.5,1.3)) for _ in range(3)]
        fall(27.6,13.4,-6,13,1.4);fall(48,13.4,-6,13,1.0)
    if RM=='r5':
        statue(4,11.4,-4,1.5);statue(28,11.4,-1.6,1.7);candles(17,8.2,-1.2,34,5);[banner(x,11.8,z,1.8,5.4,m) for x,z,m in((1,9.6,OCH),(11.6,9.0,RUS),(23.6,10,TEA),(34.4,9.6,RUS))];roots(-2,37,11,4,14,26,.4)
    if RM=='r2':
        bricks(-4,w+4,z0,z1,13,lambda x,z:(x-32)**2/19+(z-2.4)**2/10<1 or nz(x*.10,z*.13,6)>.03,bh=1.3,bw=2.3,dp=1.8,j=.16)
        ball(ST2,3.6,(32,16.6,2.4),(1.3,.6,1),j=.3,sub=5);[ball(ST2,U(.45,.95),(32+math.cos(t)*4.7,12.8,2.4+math.sin(t)*3.5),j=.5) for t in [i/22*6.28 for i in range(22)]]
        for a in(7,14.5):arch(a,a+4.6,-5,6.5,9.5,1.0,1.8)
        fall(24.2,11.5,-6,12,1.6);fall(41.5,11.8,-6,12,1.1);stairsz(44,9,10,-4)
    if RM=='k1':
        bricks(-4,w+4,z0,z1,14,lambda x,z:(x-22)**2/19+(z-2.9)**2/10<1 or nz(x*.10,z*.13,21)>.02,bh=1.3,bw=2.3,dp=1.8,j=.16);ball(ST2,3.7,(22,16.6,2.9),(1.3,.6,1),j=.3,sub=5);[ball(ST2,U(.45,.95),(22+math.cos(t)*4.7,12.8,2.9+math.sin(t)*3.5),j=.5) for t in [i/22*6.28 for i in range(22)]]
    if RM=='r3':
        bricks(-4,w+4,z0,z1,14,lambda x,z:(x-19.5)**2/19+(z-2.9)**2/10<1 or nz(x*.10,z*.13,9)>.03,bh=1.3,bw=2.3,dp=1.8,j=.16);ball(ST2,3.9,(19.5,14.2,2.9),(1.3,.5,1),j=.3,sub=5);statue(8,11,-2,1.7);statue(30,11,-2,1.7)
    if RM=='r4':
        bricks(-4,w+4,z0,1.5,15,lambda x,z:nz(x*.12,z*.14,5)>.25,bh=1.3,bw=2.3,dp=1.8,j=.16);ribs(2,18,4.2,8,-1,11);ball(BN,4.2,(63,11,3.2),(1.5,1,.95),(0,.12,0),j=.2,sub=5);ball(VOID,1.15,(65.2,7.2,4.2),sub=4);ball(VOID,.5,(68.3,8,2.6),(1,1,1.4),sub=3)
        for i in range(7):cone(BN,.26,.03,1.5,(63+i*.8,7.4,-.3),(math.pi,0,0),10)
    if RM=='r5':
        bricks(-4,w+4,z0,14,14,lambda x,z:nz(x*.10,z*.13,12)>.0 or(x-31)**2+(z-8)**2<16,bh=1.3,bw=2.3,dp=1.8,j=.16);statue(17,11,-4,2.4);fall(9.5,11,-6,13,1.4)
    for i in range(int(w*.5)):vine(U(-3,w+3),12.2,U(4,12),U(2,6),.06)
def stairsz(x,y,z,z1):
    s=-1
    while z>z1:
        for i in range(12):box(WD,(.5,1.2,.1),(x+s*i*.42,y,z-i*.25),j=.02)
        for q in(-.55,.55):tube(WD,[(x,y+q,z+.7),(x+s*4.8,y+q,z-2.3)],.05)
        x+=s*4.9;z-=3;box(WD,(1.6,1.6,.14),(x,y,z));s=-s
def shoot(name,x0,v0,w,h,ppu,ref=0,mode='room'):
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=max(w,h);cd.clip_end=200
    v=v0+h/2;up=Vector((0,math.sin(P),math.cos(P)));f=Vector((0,math.cos(P),-math.sin(P)));cam.location=Vector((x0+w/2,0,0))+up*v-f*60;cam.rotation_euler=(math.pi/2-P,0,0)
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.cycles.transparent_max_bounces=6;S.cycles.adaptive_threshold=.05;S.render.resolution_x=round(w*ppu);S.render.resolution_y=round(h*ppu);S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.exposure=.5
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(.10,.17,.20,1);b.inputs[1].default_value=.24
    S.cycles.samples=SPP;S.render.filepath=f'{OUT}/{name}_b.png';bpy.ops.render.render(write_still=True)
    if globals().get('ONLYB'):return
    ls=[o for o in bpy.data.objects if o.type=='LIGHT']
    for o in ls:o.hide_render=True
    b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=1;S.cycles.max_bounces=1;S.cycles.samples=max(8,SPP//2);S.view_settings.view_transform='Standard';S.view_settings.exposure=1.1;S.render.filepath=f'{OUT}/{name}_a.png';bpy.ops.render.render(write_still=True)
    m=bpy.data.materials.new('n');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();g=N.new('ShaderNodeNewGeometry');t=N.new('ShaderNodeVectorTransform');t.vector_type='NORMAL';t.convert_from='WORLD';t.convert_to='CAMERA';L.new(g.outputs['Normal'],t.inputs[0]);s=N.new('ShaderNodeSeparateXYZ');L.new(t.outputs[0],s.inputs[0]);sp=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],sp.inputs[0]);c=N.new('ShaderNodeCombineXYZ')
    def ma(o,a,q):k=N.new('ShaderNodeMath');k.operation='MULTIPLY_ADD';k.inputs[1].default_value=a;k.inputs[2].default_value=q;L.new(o,k.inputs[0]);return k.outputs[0]
    L.new(ma(s.outputs[0],.5,.5),c.inputs[0]);L.new(ma(s.outputs[1],.5,.5),c.inputs[1]);L.new(ma(sp.outputs[1],1/12,(3-ref)/12),c.inputs[2]);e=N.new('ShaderNodeEmission');L.new(c.outputs[0],e.inputs[0]);u=N.new('ShaderNodeOutputMaterial');L.new(e.outputs[0],u.inputs[0])
    bpy.context.view_layer.material_override=m;S.cycles.samples=6;S.cycles.use_denoising=False;S.view_settings.view_transform='Raw';S.view_settings.exposure=0;S.render.filepath=f'{OUT}/{name}_n.png';bpy.ops.render.render(write_still=True);bpy.context.view_layer.material_override=None;S.cycles.use_denoising=True
TINT={'t1':((1,.74,.50),(.50,.50,.72)),'t2':((1,.76,.54),(.48,.52,.74)),'g1':((.70,.84,.96),(.44,.54,.70)),'g2':((.80,.88,.90),(.54,.56,.74)),'g3':((1,.86,.62),(.56,.56,.62)),'g4':((.98,.96,.68),(.48,.60,.46)),'g5':((.80,.88,1),(.46,.50,.60)),'g6':((1,.80,.46),(.60,.46,.30)),'h1':((.46,.80,.86),(.30,.44,.56)),'h2':((.44,.76,.88),(.30,.42,.56)),'h3':((.36,.62,.76),(.26,.36,.50)),'h4':((.50,.78,.86),(.30,.42,.54)),'h5':((.42,.72,.84),(.28,.40,.54)),'z4':((.60,.72,.96),(.36,.44,.60)),'d2':((.86,.88,.98),(.54,.58,.72)),'w5':((.96,.95,.92),(.56,.62,.67)),'w6':((.92,.92,.96),(.56,.60,.68)),'d3':((.94,.95,.86),(.52,.62,.58)),'p5':((1,.94,.66),(.50,.60,.42)),'p6':((.86,.92,.72),(.44,.58,.46)),'d4':((.84,.92,.84),(.46,.56,.54)),'b5':((.80,.86,1),(.46,.50,.58)),'b6':((.78,.86,1),(.46,.50,.58)),'b7':((.82,.86,.98),(.46,.50,.58)),'d5':((.94,.84,.70),(.52,.48,.46)),'c5':((1,.80,.44),(.60,.46,.28)),'c6':((.80,.66,.50),(.44,.38,.34)),'c7':((1,.82,.46),(.60,.46,.28)),'d6':((.66,.62,.66),(.36,.38,.48)),'d1':((.62,.80,.90),(.44,.42,.62)),'w4':((.94,.94,.96),(.56,.62,.68)),'p4':((.92,.94,.70),(.48,.60,.46)),'z3':((.56,.72,.98),(.34,.44,.60)),'b4':((.78,.86,1),(.46,.50,.58)),'c4':((1,.80,.44),(.60,.46,.28)),'w1':((.96,.94,.88),(.56,.62,.66)),'w2':((.90,.94,.98),(.56,.62,.66)),'w3':((.96,.96,.94),(.58,.64,.70)),'p1':((1,.94,.66),(.50,.60,.42)),'p2':((1,.92,.62),(.50,.60,.42)),'p3':((.84,.94,.72),(.44,.56,.44)),'b1':((.78,.86,1),(.46,.50,.58)),'b2':((.78,.84,1),(.46,.50,.58)),'b3':((.74,.80,.94),(.44,.48,.56)),'c1':((1,.80,.44),(.60,.46,.28)),'c2':((1,.78,.40),(.60,.46,.28)),'c3':((1,.82,.48),(.62,.48,.30)),'z1':((.56,.66,.94),(.34,.42,.58)),'z2':((.56,.66,.94),(.34,.42,.58)),'k1':((.80,.82,.96),(.48,.56,.74)),'k2':((1,.84,.86),(.60,.58,.74)),'r1':((.60,.80,.95),(.42,.62,.75)),'r2':((.62,.86,.86),(.44,.64,.66)),'r3':((.74,.84,.70),(.40,.62,.60)),'r4':((.66,.74,.98),(.46,.54,.76)),'r5':((1,.86,.62),(.50,.62,.70)),'s1':((.86,.80,.98),(.46,.60,.72)),'s2':((.98,.84,.74),(.50,.58,.72)),'s3':((.66,.86,.94),(.42,.60,.70)),'s4':((.88,.84,.94),(.46,.60,.72))}
def lights(w,top=0):
    """光从左后上方斜着扫过来，一束一束，中间留黑；正面只补一点点"""
    x=-6;c1,c2=TINT.get(RM,TINT['r1'])
    while x<w+4:
        o=light('SPOT',U(15000,24000),(x-3,-1.6,20+top),c1,(.0,0,0),spot_size=U(.20,.34),spot_blend=.75,shadow_soft_size=.35);o=o or C.objects[-1];o.rotation_euler=(Vector((x+5.5,.9,0))-Vector((x-3,-1.6,20+top))).to_track_quat('-Z','Y').to_euler();x+=U(8,12.5)
    light('AREA',w*7,(w/2,-9,14+top),c2,(.62,0,0),shape='RECTANGLE',size=w,size_y=6);light('AREA',w*16,(w/2,5.5,13+top),c2,(-.35,0,0),shape='RECTANGLE',size=w,size_y=2)
def clear():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
def plight():light('SPOT',9000,(1.5,-4,22),(.60,.80,.95),(.18,-.05,0),spot_size=.5,spot_blend=1,shadow_soft_size=1);light('AREA',420,(0,-9,12),(.42,.62,.75),(.62,0,0),size=8)
def crate():
    box(WD,(1.06,1.06,1.06),(0,0,.55),b=.02)
    for z in(.09,1.01):
        for y in(-.56,.56):box(WD,(1.18,.09,.17),(0,y,z),j=.02)
    for x in(-.53,.53):box(WD,(.16,.09,1.1),(x,-.58,.55),j=.02);box(IR,(.17,.05,.17),(x,-.63,1.0));box(IR,(.17,.05,.17),(x,-.63,.1))
    box(WD,(.15,.07,1.25),(0,-.57,.55),(0,.78,0),j=.02);moss(-.5,.5,-.5,.5,1.09,7)
def bucket(front):
    for i in range(26):
        a=i/26*math.tau
        if (math.sin(a)<-.05)==front:box(WD,(.36,.10,1.25),(math.cos(a)*1.4,math.sin(a)*1.4*.8,.52),(0,0,a+math.pi/2),j=.02)
    for z in(.12,.95):
        a0=math.pi if front else 0;tube(IR,[(math.cos(a0+t/8*math.pi)*1.47,math.sin(a0+t/8*math.pi)*1.47*.8,z) for t in range(9)],.06)
    if not front:
        cone(WD,1.38,1.38,.12,(0,0,-.05));[tube(IR,[(x,.0,1.0),(x*.55,0,2.6),(0,0,3.9)],.035) for x in(-1.42,1.42)]
def chime():
    tube(IR,[(-.5,0,0),(0,0,.05),(.5,0,0)],.03)
    for i in range(6):x=-.42+i*.168;l=U(.35,.8);tube(CL,[(x,0,0),(x,0,-l)],.010);ball(SH,.10,(x,0,-l),(1,.5,1.15),(0,U(-.4,.4),0),j=.15);ball(BN,.05,(x,0,-l*.5),(1,1,1.5))
def lever():
    box(ST,(.8,.8,.34),(0,0,.17),j=.05,b=.06);cone(IR,.2,.2,.26,(0,0,.45),(math.pi/2,0,0))
def arm():tube(WD,[(0,0,0),(0,0,1.25)],.055);ball(IR,.12,(0,0,1.28));ball(RED,.085,(0,-.09,1.28))
def wheel():
    for i in range(20):a=i/20*math.tau;box(WD,(.33,.16,.17),(math.cos(a)*1.0,0,math.sin(a)*1.0),(0,-a+math.pi/2,0),j=.02)
    for i in range(8):a=i/8*math.tau;tube(WD,[(0,0,0),(math.cos(a)*1.32,0,math.sin(a)*1.32)],.05);ball(IR,.065,(math.cos(a)*1.32,0,math.sin(a)*1.32))
    cone(IR,.24,.24,.35,(0,0,0),(math.pi/2,0,0))
def gate():
    for i in range(3):tube(IR,[(-.42+i*.42,0,0),(-.42+i*.42,0,4.4)],.07);cone(IR,.0,.09,.25,(-.42+i*.42,0,-.05),(math.pi,0,0))
    for z in(.5,1.5,2.5,3.5):box(IR,(1.1,.12,.12),(0,0,z),j=.02)
def orb():
    ball(mat((.10,.11,.12),.35,b=.35,sc=8),.36,(0,0,.38),j=.05,sub=5)
    for t in(-.35,.1,.5):r=.375*math.cos(t);tube(mat((.36,.27,.12),.35,b=.2),[(math.cos(a/16*math.tau)*r,math.sin(a/16*math.tau)*r,.38+.375*math.sin(t)) for a in range(17)],.018)
    ball(VOID,.13,(0,-.31,.40),(1,.4,1),sub=4);cone(mat((.36,.27,.12),.35),.12,.07,.10,(0,0,.77))
def bigbell():
    pr=[(1.55,0),(1.42,.18),(1.15,.7),(.98,1.5),(.80,2.1),(.35,2.42),(0,2.5)];bm=bmesh.new();n=48;V=[[bm.verts.new((math.cos(i/n*math.tau)*r+.0001*i,math.sin(i/n*math.tau)*r,z)) for i in range(n)] for r,z in pr]
    for a,b in zip(V,V[1:]):
        for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    BR=mat((.17,.17,.10),.45,b=.5,sc=7);add(mesh(bm,True),BR)
    for r,z in((1.47,.16),(1.12,.95),(.93,1.75)):tube(BR,[(math.cos(a/16*math.tau)*r,math.sin(a/16*math.tau)*r,z) for a in range(17)],.05)
    tube(IR,[(-.25,0,2.4),(0,0,2.9),(.25,0,2.4)],.09);moss(-.6,.6,-.5,.2,2.2,8)
def eye():ball(mat((.72,.70,.56),.25,em=.5,b=.12,sc=3),1.55,(0,0,0),(1,.55,1),sub=6)
def lid():
    ball(ST2,1.75,(0,-.12,0),(1.04,.72,1),j=.10,sub=6);[tube(ST2,[(-1.5,-.7,.5-i*.3),(0,-1.36+.05*i,.32-i*.33),(1.5,-.7,.5-i*.3)],.08) for i in range(3)]
def door():
    for i in range(4):box(ST,(1.05,.5,1.06),(0,0,.53+i*1.06),j=.05,b=.05)
    ball(ST2,.34,(0,-.24,2.2),(1,.4,1),j=.05);ball(VOID,.12,(0,-.40,2.2),(1,.4,1))
def hammer():   # 水碓的横梁：左边盛水的木斗，右边朝下的大石杵
    tube(WD,[(-2.2,0,.02),(0,0,0),(1.95,0,.02)],.15);cone(ST,.36,.27,.82,(1.9,0,-.50),n=22);lathe(ST,[(.02,-.98),(.30,-.93),(.37,-.80)],(1.9,0,0));tube(IR,[(1.9+.33*math.cos(a/20*math.tau),.33*math.sin(a/20*math.tau),-.42) for a in range(21)],.045);box(WD,(.62,.55,.44),(1.9,0,.06),(0,0,0),j=.03,b=.04)
    for y in(-.44,.44):box(WD,(1.15,.09,.42),(-2.45,y,.12),(0,.05,0),j=.02)
    for x in(-3.0,-1.92):box(WD,(.10,.92,.40),(x,0,.12),(0,.05,0),j=.02)
    box(WD,(1.12,.9,.09),(-2.45,0,-.07),(0,.05,0),j=.02);[tube(IR,[(x,-.17,.1),(x,-.2,0),(x,-.17,-.1)],.03) for x in(-.35,.35)];moss(-2.9,-2.0,-.3,.3,.35,4,.5)
def hframe():   # 水碓的架子：两条人字腿、轴、棚梁、水槽、石臼
    for y in(-.42,.42):
        for sx in(-1,1):tube(WD,[(sx*.62,y,-.05),(sx*.10,y,1.62)],.11)
    tube(IR,[(0,-.62,0+1.35),(0,.62,1.35)],.10);ball(IR,.16,(0,-.62,1.35),sub=2)
    lathe(ST,[(.02,.34),(.40,.36),(.52,.66),(.70,.68),(.76,.56),(.70,.22),(.82,.0),(.84,-.1)],(1.9,0,0),n=26);box(ST,(2.6,1.3,.22),(1.55,.1,0),(0,.01,0),j=.05,b=.05);moss(.6,2.8,-.5,.3,.12,9)
    tube(WD,[(-4.6,.1,4.25),(-2.45,0,3.72)],.05)
    for y in(-.2,.2):tube(WD,[(-4.8,y,4.34),(-2.12,y,3.66)],.10)
    box(WD,(2.9,.42,.07),(-3.46,0,3.92),(0,.247,0),j=.02);tube(WD,[(-3.5,.5,-.1),(-3.42,.35,3.85)],.09);rope((-3.6,-.2,3.95),(-3.3,-.2,3.9),.035,.1,IR)
    for x in(-2.9,-2.4,-1.95):ball(MO,.13,(x,-.2,-.02),(1.6,1,.4),sub=2)
def scarf():tube(RED,[(0,0,0),(.05,-.05,-.35),(-.12,0,-.8),(-.02,0,-1.3)],.10,True);tube(RED,[(0,0,0),(-.16,-.05,-.3),(-.32,0,-.65),(-.38,0,-1.0)],.085,True);tube(RED,[(-.14,0,.03),(0,-.12,.07),(.14,0,.03)],.10)
def cap():
    lathe(STEM,[(.34,-.1),(.26,.2),(.24,.42)],(0,0,0));lathe(CAP,[(1.12,.30),(1.20,.36),(1.12,.52),(.86,.66),(.5,.74),(0,.77)],(0,0,0),(.0,0,0),48,.02);lathe(GILL,[(1.13,.31),(.7,.40),(.24,.36)],(0,0,0),n=50)
    for i in range(34):a=i/34*math.tau;tube(STEM,[(math.cos(a)*1.1,math.sin(a)*1.1,.31),(math.cos(a)*.26,math.sin(a)*.26,.37)],.018)
    for x,y,q in((-.6,-.5,.12),(.2,-.8,.10),(.65,-.35,.14),(-.1,-.35,.16),(-.9,-.1,.09),(.9,.1,.08)):ball(PALEM,q,(x,y,.66-.16*(x*x+y*y)),(1,1,.45),j=.3,sub=3)
def frond():
    m=mat((.075,.135,.085),.7,b=.5,sc=9);tube(BARK,[(0,0,-.05),(1.5,0,.02),(3,0,.0),(4.5,0,-.05)],.10)
    for i in range(23):
        x=.12+i*.195
        for s_ in(-1,1):ball(m,.5,(x+.06,s_*.52,-.02+U(-.02,.02)),(.26,1.0,.09),(s_*-.12,0,s_*-.25),j=.12,sub=3)
    ball(DOT,.07,(4.52,0,.02));[ball(DOT,.045,(.6+i*.65,-1.0,.0),sub=2) for i in range(7)]
def jar():
    g=mat((.45,.62,.62),.12,b=0);g.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.38;BR=mat((.36,.27,.12),.35,b=.2)
    lathe(g,[(.02,.02),(.24,.03),(.33,.16),(.34,.36),(.26,.54),(.15,.62),(.15,.70)],(0,0,0));lathe(BR,[(.17,.66),(.18,.72),(.10,.80),(.03,.82)],(0,0,0))
    for z,r in((.05,.29),(.60,.19)):tube(BR,[(math.cos(a/16*math.tau)*r,math.sin(a/16*math.tau)*r,z) for a in range(17)],.022)
    for a in range(5):q=a/5*math.tau+.3;tube(BR,[(math.cos(q)*.28,math.sin(q)*.28,.05),(math.cos(q)*.36,math.sin(q)*.36,.32),(math.cos(q)*.19,math.sin(q)*.19,.60)],.016)
def oldlamp():
    tube(IR,[(0,0,0),(0,0,-.28)],.014);cone(IR,.15,.05,.09,(0,0,-.32));cone(IR,.15,.15,.04,(0,0,-.74));ball(VOID,.08,(0,0,-.55),(1,1,1.3),sub=3)
    for a in range(4):tube(IR,[(.13*math.cos(a*1.57+.78),.13*math.sin(a*1.57+.78),z) for z in(-.72,-.36)],.012)
    tube(RED,[(0,-.02,-.26),(.10,-.04,-.42),(.05,-.04,-.62)],.035,True)
def sign():
    tube(WD,[(-.5,.10,-.1),(-.46,.08,1.5)],.07);tube(WD,[(.5,.10,-.1),(.45,.08,1.45)],.07);box(WD,(1.62,.10,.50),(0,-.02,1.32),(0,.04,0),j=.03,b=.02);box(WD,(1.5,.10,.42),(.03,-.02,.80),(0,-.05,0),j=.03,b=.02);tube(CL,[(-.52,-.1,1.40),(-.40,-.14,1.38),(-.5,-.1,1.1)],.025);moss(-.7,.7,-.1,.2,1.56,6,.7);moss(-.7,.7,-.2,.2,0,6);[ball(IR,.03,(q,-.09,z),sub=2) for q in(-.66,.66) for z in(1.32,.80)]
PR=dict(sign=(-.9,-.15,1.8,1.9),slab=(-2.3,-1.9,4.6,2.2),fdoor=(-.7,-.2,1.4,4.8),kite=(-1.5,-3.2,3.0,5.2),ray=(-4.6,-1.5,8.2,3.4),rbell=(-.4,-.2,.8,.9),plate=(-1.0,-.4,2.0,.7),lure=(-.6,-.1,1.2,1.4),mawb=(-2.5,-.6,5.0,1.6),mawf=(-2.5,-.9,5.0,1.6),rweight=(-.4,-.15,.8,.8),skull=(-1.1,-.2,2.2,1.6),pbridge=(-3.2,-.8,6.4,2.2),rlens=(-.35,-.15,.7,.8),diary=(-.6,-.15,1.2,.9),stoad=(-.75,-.25,1.5,2.1),wtoad=(-.75,-.25,1.5,2.1),rtag=(-.4,-.15,.8,.6),zdoor=(-.8,-.25,1.6,4.8),bel=(-.8,-2.0,1.6,2.1),drape=(-2.2,-3.2,4.4,3.4),budc=(-1.0,-.2,2.0,4.8),budo=(-1.5,-.2,3.0,4.8),cap=(-1.35,-.35,2.7,1.45),frond=(-.3,-.5,5.1,1.0),jar=(-.5,-.15,1,1.15),moth=(-2.4,-1.9,4.8,3.6),mothw=(-2.7,-2.2,5.4,4.6),oldlamp=(-.35,-.95,.7,1.1),crate=(-.8,-.2,1.6,1.6),bucketb=(-1.7,-.6,3.4,4.8),bucketf=(-1.7,-.6,3.4,2),chime=(-.7,-1.1,1.4,1.3),lever=(-.6,-.2,1.2,1),arm=(-.2,-.2,.4,1.7),wheel=(-1.5,-1.5,3,3),gate=(-.7,-.3,1.4,4.9),orb=(-.5,-.15,1,1.1),bigbell=(-1.8,-.4,3.6,3.7),eye=(-1.7,-1.7,3.4,3.4),lid=(-2,-2,4,4),door=(-.7,-.2,1.4,4.6),hammer=(-3.2,-1.15,5.6,1.8),scarf=(-.6,-1.5,1.2,1.8))
exec(open(H+'/deco5.py').read());PR.update(P4);PR.update(P5);exec(open(H+'/deco6.py').read());PR.update(P6);exec(open(H+'/deco7.py').read());PR.update(P7);exec(open(H+'/fine.py').read());exec(open(H+'/mons.py').read());LVP6=dict(cbu=3,cbd=3,cbp=3,spool=3,para=2,dcloth=3,otter=4,leafp=4,tfrog=4,plug=4,crab=5,heron=5,hfoot=5,hhead=5,lisb=1,lise=1,liss=1,ribw=5,paper=6,lmb=6,lmw=6,post=6,slat=6);PR['hframe']=(-4.9,-.25,7.9,4.9);BIG=dict(esock=.6,whale=.62,koi=.62,bskull=.8,palm=.8);LVP=dict(whale=3,coatl=3,coatb=3,koi=4,strid=4,bskull=5,palm=7);LVP.update(LVP6);LVP.update(LVP7);BIG.update(garm=.75,bhead=.8,gbone=.62,titan=.42,levi=.55)
if RM=='vast':exec(open(H+'/vast_scene.py').read());vshoot(int(LY))
if RM=='props':
    json.dump(PR,open(OUT+'/props.json','w'))
    for n,q in PR.items():
        if LY!='all' and LY!=n:continue
        clear();random.seed(7);pal(LVP[n]) if LVP.get(n,0)>2 else 0;{'bucketb':lambda:bucket(False),'bucketf':lambda:bucket(True)}.get(n,globals().get(n))();plight();(light('AREA',2400,(0,-12,9),(.72,.82,.95),(.95,0,0),shape='RECTANGLE',size=14,size_y=6),light('AREA',1500,(2,7,9),(.9,.86,.8),(-.7,0,0),shape='RECTANGLE',size=14,size_y=5)) if n in BIG else 0;shoot('p_'+n,*q,90*K*BIG.get(n,1))
if RM[:3]=='far' and RM!='far2':
    L_=int(RM[3]);deep_far(L_,int(LY));c1,c2={3:((.80,.86,.90),(.60,.66,.72)),4:((.90,.92,.66),(.50,.62,.36)),5:((.66,.72,.84),(.40,.46,.58)),6:((1,.80,.46),(.80,.56,.26)),7:((.42,.50,.72),(.30,.50,.56))}[L_];light('AREA',1500,(15,-12,22),c1,(.5,0,0),shape='RECTANGLE',size=34,size_y=8);light('AREA',1100,(15,9,20),c1,(-.5,0,0),shape='RECTANGLE',size=34,size_y=4);light('AREA',500,(15,-8,1),c2,(1.9,0,0),shape='RECTANGLE',size=34,size_y=4);ONLYB=1;shoot(f'{RM}{LY}',0,0,30,16.9,54*K)
if RM in('fg3','fg5','fg6'):
    deep_fg(int(RM[2]));light('AREA',900,(20,6,14),(.46,.52,.62),(-.7,0,0),shape='RECTANGLE',size=40,size_y=6);shoot(RM,0,-6,40,14,30*K)
if RM=='far2':
    [soft(m) for m in(STEM,CAP,CAP2,BARK)];far2(int(LY));light('AREA',2600,(15,-12,22),(.62,.66,.90),(.5,0,0),shape='RECTANGLE',size=34,size_y=8);light('AREA',1800,(15,-8,1),(.35,.80,.80),(1.9,0,0),shape='RECTANGLE',size=34,size_y=4)
    ONLYB=1;shoot(f'far2{LY}',0,0,30,16.9,54*K)
if RM=='fg2':
    [soft(m) for m in(STEM,CAP,CAP2,BARK)]
    for x,h,r in((3.5,4.6,1.9),(6.6,2.9,1.1),(19.5,3.4,1.5),(31.5,5.2,2.1),(35.4,2.6,1.0)):shroom(x,0,-7,h,r,CAP,U(-.4,.4),False,True)
    for x in(0,11,16,24,28,38):[tube(MO,[(x+U(-.5,.5),0,-6.6),(x+U(-1,1),0,-4.6),(x+U(-2.4,2.4),0,U(-4.2,-2.6))],.085,True) for i in range(16)]
    light('AREA',900,(20,6,14),(.46,.52,.78),(-.7,0,0),shape='RECTANGLE',size=40,size_y=6);shoot('fg2',0,-6,40,14,30*K)
if RM=='fg':
    # 近景：黑的剪影，渲出来再糊
    tube(WD,[(9,0,-7),(9.3,0,9)],.30);rope((9.2,0,5),(20,0,6.4),.05,1.7,IR)
    for x in(2,17,24,33):[tube(MO,[(x+U(-.5,.5),0,-6.4),(x+U(-1,1),0,-4.4),(x+U(-2.4,2.4),0,U(-4.0,-2.6))],.085,True) for i in range(18)]
    for x in range(1,40,3):vine(x+U(-1,1),0,9,U(1.5,4.5),.06)
    light('AREA',900,(20,6,14),(.42,.62,.75),(-.7,0,0),shape='RECTANGLE',size=40,size_y=6);shoot('fg',0,-6,40,14,30*K)
if R:grade()
if R:
    if RM[0]=='s' or RM in('k2','g2'):[soft(m) for m in(STEM,CAP,CAP2,SOIL,BARK)];(play2 if LY=='play' else mid2)();(more2 if LY=='play' else moremid2)();(s5_play() if RM=='s5' and LY=='play' else play7() if RM=='g2' and LY=='play' else 0)
    elif RM=='d1':[soft(m) for m in(STEM,CAP,CAP2,SOIL,BARK)];(d1_play if LY=='play' else d1_mid)()
    elif RM=='h1':h1_play() if LY=='play' else (pal(8),mid7())
    elif RM[0]=='h' or RM in('t1','t2','g1'):pal(8) if RM[0]=='h' else 0;(([seabed(*c[:3]) if c[3]=='soil' else 0 for c in R['solids']] if RM[0]=='h' else [ledge(c[0],c[1],c[2],R['v0']-3) if c[3]!='wood' else deck(c[0],c[1],c[2],R['v0']) for c in R['solids']]),play7()) if LY=='play' else mid7()
    elif RM[0]=='d':(sink_play if LY=='play' else sink_mid)()
    elif R['L']>2:pal(R['L']);(deep_play if LY=='play' else deep_mid)() if not(RM in('z3','g3') and LY=='mid') else 0;(play4 if LY=='play' else mid4)();(play6(),play7()) if LY=='play' else mid7()
    else:(play if LY=='play' else mid)();more() if LY=='play' else 0
    if LY=='play':lights(R['w'],22 if RM=='s4' else 26 if RM[0]=='d' or RM=='h1' else 18 if RM in('w3','b4','c4') else 4 if RM=='p2' else 2 if RM in('r1','r5','s1') else 0);shoot(RM+'_play',0,R['v0'],R['w'],R['h'],80*K)
    else:
        light('AREA',R['w']*(200 if RM in('s4','w3','b4','c4') or RM[0]=='d' or RM=='h1' else 70),(R['w']/2,4,40 if RM in('s4','w3','b4','c4') or RM[0]=='d' or RM=='h1' else 20),(.45,.66,.78),(.45,0,0),shape='RECTANGLE',size=R['w'],size_y=8)
        for x in range(2,int(R['w']),13):light('SPOT',26000 if RM[0] in 'wpc' else 16000,(x+9,17,25),(.72,.84,.95),(-.30,.34,0),spot_size=.46,spot_blend=.9,shadow_soft_size=.6)
        shoot(RM+'_mid',-3,R['v0']+.5,R['w']+6,R['h']+1,44*K,ref=9)
