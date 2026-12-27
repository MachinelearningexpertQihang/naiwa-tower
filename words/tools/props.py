"""单词卡插图里的实物（Blender 捏）。 python3 tools/props.py 输出目录 [采样] 词 词 …   透明底，木桌在下半截，奶蛙在画布里垫到桌子后面 """
import sys;sys.path.insert(0,'/tmp/bl')
import bpy,math,random,os
from mathutils import Vector
OUT=sys.argv[1];SPP=int(sys.argv[2]);ASK=sys.argv[3:]
C=bpy.context;D=bpy.data
def rgb(h,a=1):
    f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4);return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(a,)
M={}
def mat(name,col='ffffff',rough=.4,coat=0,sss=0,metal=0,trans=0,emit=0,bump=0,bs=20,col2=None,ns=6,ior=1.45,alpha=1):
    k=(name,col,rough,coat,sss,metal,trans,emit,bump,bs,col2,ns)
    if k in M:return M[k]
    m=D.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=rgb(col);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08;I['IOR'].default_value=ior
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.18,.08,.04);I['Subsurface Scale'].default_value=.5
    if trans:I['Transmission Weight'].default_value=trans
    if emit:I['Emission Color'].default_value=rgb(col);I['Emission Strength'].default_value=emit
    if col2 or bump:
        tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Detail'].default_value=5;nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        if col2:
            n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=ns;n2.inputs['Detail'].default_value=4;nt.links.new(tc.outputs['Object'],n2.inputs['Vector']);r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.38;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=rgb(col);r.color_ramp.elements[1].color=rgb(col2);nt.links.new(n2.outputs['Fac'],r.inputs['Fac']);nt.links.new(r.outputs['Color'],I['Base Color'])
        if bump:
            n.inputs['Scale'].default_value=bs;u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.06;nt.links.new(n.outputs['Fac'],u.inputs['Height']);nt.links.new(u.outputs['Normal'],I['Normal'])
    M[k]=m;return m
def fin(o,m,smooth=1,bev=0,sub=0):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE'
    if sub:o.modifiers.new('s','SUBSURF').levels=sub;o.modifiers['s'].render_levels=sub
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    return o
def mesh(v,f,m,**k):
    e=D.meshes.new('m');e.from_pydata(v,[],f);e.update();o=D.objects.new('o',e);C.collection.objects.link(o);return fin(o,m,**k)
def put(o,p=(0,0,0),r=(0,0,0),s=(1,1,1)):
    o.location=p;o.rotation_euler=[math.radians(a) for a in r];o.scale=(s,)*3 if isinstance(s,(int,float)) else s;return o
def lathe(P,m,n=72,wob=None,**k):
    """P: [(半径,高)…] 先圆滑一遍再转"""
    v=[];f=[]
    for j,(r,z) in enumerate(P):
        for i in range(n):
            a=i/n*math.tau;w=wob(a,z) if wob else 1;v.append((r*w*math.cos(a),r*w*math.sin(a),z))
    for j in range(len(P)-1):
        for i in range(n):f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return mesh(v,f,m,**k)
def smooth(P,k=2):
    for _ in range(k):
        Q=[P[0]]
        for a,b in zip(P,P[1:]):Q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        P=Q+[P[-1]]
    return P
def ball(m,r=1,**k):bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=28,radius=r);return fin(C.object,m,**k)
def box(m,s,bev=.05,**k):
    bpy.ops.mesh.primitive_cube_add(size=1);o=C.object;o.scale=s;bpy.ops.object.transform_apply(scale=True,location=False,rotation=False);return fin(o,m,bev=bev,**k)
def torus(m,R,r,**k):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=24);return fin(C.object,m,**k)
def tube(pts,r,m,taper=None,res=12):
    c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=res;c.use_fill_caps=True;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for i,p in enumerate(pts):
        b=s.bezier_points[i];b.co=p;b.handle_left_type=b.handle_right_type='AUTO';b.radius=taper[i] if taper else 1
    o=D.objects.new('c',c);C.collection.objects.link(o);c.materials.append(m);return o
def disp(o,st,sc,kind='CLOUDS',sub=3):
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=sub;x.render_levels=sub
    t=D.textures.new('t',kind);t.noise_scale=sc;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=st;return o
def steam(x,y,z,n=3):
    pass
R=random.Random(7)
WHITE=lambda:mat('瓷','f7f3ea',.18,.6)
def plate(r=1.25,z=0,col='f7f3ea',p=(0,0)):
    return put(lathe(smooth([(0,.05),(r*.6,.05),(r*.72,.07),(r*.95,.17),(r,.2),(r*.98,.15),(r*.7,0),(0,0)]),mat('瓷盘',col,.16,.7)),(p[0],p[1],z))
def bowl(r=1.05,h=.85,col='f7f3ea',p=(0,0,0)):
    return put(lathe(smooth([(0,.1),(r*.45,.1),(r*.8,h*.45),(r*.95,h*.95),(r,h),(r*1.02,h*.97),(r*.88,h*.4),(r*.5,.02),(r*.42,0),(0,0)]),mat('碗',col,.16,.7)),p)
def fork(p,rz,tilt=0):
    m=mat('银','d8dade',.22,metal=1);put(tube([(0,-.9,.03),(0,0,.05),(0,.35,.06)],.045,m,[1.5,.8,1]),p,(tilt,0,rz))
    for dx in(-.12,-.04,.04,.12):put(tube([(0,.32,.06),(dx,.45,.04),(dx,.9,.08)],.022,m),p,(tilt,0,rz))
def spoon(p,rz):
    m=mat('银','d8dade',.22,metal=1);put(tube([(0,-.9,.03),(0,0,.06),(0,.4,.06)],.045,m,[1.5,.8,1]),p,(0,0,rz));s=ball(m,1);s.scale=(.19,.28,.06);s.location=Vector(p)+Vector((-math.sin(math.radians(rz))*.62,math.cos(math.radians(rz))*.62,.07));s.rotation_euler[2]=math.radians(rz)
def egg(p,r=(0,0,0),s=1,col='e9b98c'):
    P=[(math.sin(t)*.62*(1+.16*math.cos(t)),-math.cos(t)*.82) for t in[i/26*math.pi for i in range(27)]];return put(lathe(P,mat('蛋壳',col,.42,sss=.3,bump=.04,bs=60)),p,r,s)
def friedegg(p,s=1):
    w=lathe(smooth([(0,.09),(.5,.1),(.85,.07),(1,.02),(.98,0),(0,0)]),mat('蛋白','fffdf5',.25,.5,.4),wob=lambda a,z:1+.09*math.sin(a*3+.6)+.05*math.sin(a*7));put(w,p,(0,0,20),s);y=ball(mat('蛋黄','ffb008',.12,1,.5));put(y,(p[0]+.05*s,p[1],p[2]+.1*s),s=(.4*s,.4*s,.24*s))
def bread(p,rz=0,s=1,slices=4):
    cr=mat('面包皮','c57a32',.5,bump=.25,bs=14,col2='a65a1e',ns=3);cb=mat('面包心','ffe9bd',.75,sss=.3,bump=.5,bs=26)
    prof=[];
    for i in range(41):
        t=i/40
        prof.append((-.55+1.1*t, .62+.34*math.sin(t*math.pi)**.6+.05*math.cos(t*math.tau*2)))
    ring=[(-.5,0),(.5,0),(.56,.12),(.56,.5)]+[(x*1.14,z) for x,z in reversed(prof)]+[(-.56,.5),(-.56,.12)]
    def slab(y0,y1,face):
        n=len(ring);v=[(x,y0,z) for x,z in ring]+[(x,y1,z) for x,z in ring];f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))];o=mesh(v,f,cr,bev=.03);
        o.data.materials.append(cb);o.data.polygons[-2].material_index=1;o.data.polygons[-1].material_index=1
        for q in o.data.polygons[-2:]:q.use_smooth=False
        return o
    a=math.radians(rz)
    def at(o,off,rx=0):put(o,(p[0]-math.sin(a)*off*s,p[1]+math.cos(a)*off*s,p[2]),(rx,0,rz),s)
    at(slab(0,1.5,1),0)
    for i in range(slices):at(slab(0,.17,1),-.32-.3*i,(-10-i*7))
def apple(p,s=1,col='d8241f',col2='f0a03a',rz=0):
    P=smooth([(0,.18),(.1,.08),(.34,0),(.62,.2),(.74,.62),(.66,1.02),(.42,1.2),(.2,1.16),(.06,1.02),(0,1.0)]);put(lathe(P,mat('苹果',col,.2,.8,.15,col2=col2,ns=1.3),wob=lambda a,z:1+.025*math.cos(a*5)),p,(0,0,rz),s)
    put(tube([(0,0,1.0),(.02,0,1.2),(.1,0,1.42)],.035,mat('梗','5a3a1a',.7),[.8,.8,1.3]),p,(0,0,rz),s);leaf((p[0]+.08*s,p[1],p[2]+1.3*s),rz+20,s)
def leaf(p,rz=0,s=1,col='4f9a2c',rx=-25):
    v=[];f=[];N=10
    for i in range(N+1):
        t=i/N;w=.17*math.sin(t*math.pi)**.8
        for j in(-1,0,1):v.append((t*.62,j*w,.12*math.sin(t*2.2)+(.05 if j else 0)*(w/.17)))
    for i in range(N):
        for j in(0,1):a=i*3+j;f.append((a,a+1,a+4,a+3))
    o=mesh(v,f,mat('叶',col,.35,.4,.3,col2='3a7d20',ns=8),sub=2);put(o,p,(0,rx,rz),s);o.modifiers.new('k','SOLIDIFY').thickness=.015;return o
def mug(p,s=1,col='f7f3ea',liq='5a2f14',rz=-20):
    m=mat('杯',col,.16,.7);put(lathe(smooth([(0,.1),(.5,.1),(.58,.3),(.6,1),(.62,1.06),(.67,1.06),(.68,1),(.66,.2),(.55,0),(0,0)],2),m),p,(0,0,rz),s);put(tube([(.64,0,.85),(1.0,0,.8),(1.02,0,.4),(.63,0,.25)],.075,m),p,(0,0,rz),s)
    put(lathe([(0,.95),(.6,.95)],mat('液',liq,.1,.8,.2)),p,(0,0,0),s)
def cream(p,s=1,col='fff8ec',n=4,rz=0):
    m=mat('奶油',col,.35,.3,.5);z=0
    for i in range(n):
        r=.5*(1-i/n)**.8+.06;o=torus(m,r*.55,r*.52);put(o,(p[0],p[1],p[2]+(z+.12)*s),(7,5,i*60+rz),(s,s,s*.85));z+=.24*(1-i/n*.5)
    put(lathe(smooth([(.16,0),(.13,.12),(.05,.25),(0,.34)]),m),(p[0],p[1],p[2]+(z)*s),s=s)
def cherry(p,s=1):put(ball(mat('樱桃','c4101c',.12,1,.2),.2),p,s=s);put(tube([(0,0,.16),(.06,0,.4),(.2,0,.58)],.018,mat('梗','4a6a1a',.6)),p,s=s)
def strawberry(p,s=1,r=(0,0,0)):
    P=smooth([(0,0),(.12,.05),(.3,.35),(.36,.6),(.24,.75),(0,.76)]);put(lathe(P,mat('草莓','e2202a',.25,.8,.3)),p,r,s)
    g=mat('籽','ffd36a',.4)
    e=[math.radians(a) for a in r];from mathutils import Euler;E_=Euler(e).to_matrix()
    for k in range(34):
        z=.1+k/34*.55;a=k*2.4;rr=next(((b[0]*(z-c[1])+c[0]*(b[1]-z))/(b[1]-c[1]+1e-6) for c,b in zip(P,P[1:]) if c[1]<=z<=b[1]),.3);q=E_@Vector((rr*math.cos(a)*1.0,rr*math.sin(a),z))*s;b=ball(g,.017*s);b.location=Vector(p)+q
    for i in range(6):
        q=E_@Vector((0,0,.75))*s;l=leaf(Vector(p)+q,i*60,s*.42,rx=8)
def burger(p,s=1):
    bn=mat('面包胚','d98a3a',.35,.35,.15,col2='c4702a',ns=2);X=lambda o,z,rz=0:put(o,(p[0],p[1],p[2]+z*s),(0,0,rz),s)
    X(lathe(smooth([(0,0),(.85,0),(1,.08),(1,.25),(.95,.32),(0,.32)]),bn),0)
    X(lathe(smooth([(0,0),(.95,0),(1.04,.12),(1,.26),(0,.27)]),mat('肉饼','5b2d16',.6,bump=.9,bs=16,col2='74401f',ns=8)),.33)
    v=[(-1.02,-1.02,.0),(1.02,-1.02,0),(1.02,1.02,0),(-1.02,1.02,0)];ch=mat('芝士','ffb21e',.3,.4,.3);bpy.ops.mesh.primitive_grid_add(x_subdivisions=24,y_subdivisions=24,size=1.75);o=C.object
    for q in o.data.vertices:
        d=max(0,math.hypot(q.co.x,q.co.y)-.92);q.co.z=-d*1.25
    fin(o,ch);o.modifiers.new('k','SOLIDIFY').thickness=.05;X(o,.66,20)
    for a in range(3):X(lathe(smooth([(0,0),(.42,0),(.46,.05),(.42,.1),(0,.1)]),mat('番茄','d8301e',.2,.7,.3)),.69).location+=Vector((math.cos(a*2.1+3.6)*.48*s,math.sin(a*2.1+3.6)*.48*s,0))
    n=140;vv=[];ff=[]
    for i in range(n):
        a=i/n*math.tau
        for j in range(5):r=.45+j*.165;vv.append((r*math.cos(a),r*math.sin(a),.06+.07*(j/4)**2*math.sin(a*17)+.04*math.sin(a*7+j)))
    for i in range(n):
        for j in range(4):ff.append((i*5+j,i*5+j+1,((i+1)%n)*5+j+1,((i+1)%n)*5+j))
    l=mesh(vv,ff,mat('生菜','7cc142',.4,.3,.4,col2='a8dc5c',ns=5));l.modifiers.new('k','SOLIDIFY').thickness=.03;X(l,.8)
    X(lathe(smooth([(0,0),(.95,0),(1.02,.1),(.96,.42),(.7,.68),(.35,.8),(0,.82)]),bn),.93)
    sd=mat('芝麻','fff0c8',.4)
    for k in range(70):
        a=k*2.39996;rr=.86*math.sqrt((k+.5)/70);z=.82*math.sqrt(max(0,1-(rr/1.02)**2.4));b=ball(sd,.045);b.scale=(1.5*s,.9*s,.6*s);b.rotation_euler=(0,rr*.9,a);b.location=(p[0]+rr*math.cos(a)*s,p[1]+rr*math.sin(a)*s,p[2]+(.93+z*.985)*s)
def donut(p,r=(0,0,0),s=1,ic='ff8ec4'):
    o=torus(mat('甜甜圈','d9954a',.45,.2,.2),.55,.3);put(o,(p[0],p[1],p[2]+.3*s),r,(s,s,s*.85));n=96;v=[];f=[]
    for i in range(n):
        a=i/n*math.tau;dr=.30+.07*math.sin(a*5)+.05*math.sin(a*9+1)
        for j in range(15):t=-1.25-dr*1.4+(2.5+dr*2.8)*j/14;t=t*.78;R_=.325;x=.55+R_*math.sin(t);z=R_*math.cos(t);v.append((x*math.cos(a),x*math.sin(a),z))
    for i in range(n):
        for j in range(14):f.append((i*15+j,((i+1)%n)*15+j,((i+1)%n)*15+j+1,i*15+j+1))
    g=mesh(v,f,mat('糖霜',ic,.18,.8,.3));put(g,(p[0],p[1],p[2]+.3*s),r,(s,s,s*.87))
    from mathutils import Euler;E_=Euler([math.radians(a) for a in r]).to_matrix()
    for k in range(46):
        a=R.random()*math.tau;t=R.uniform(-.8,.8);x=.55+.335*math.sin(t);q=E_@Vector((x*math.cos(a),x*math.sin(a),.335*math.cos(t)*.87))*s;b=ball(mat('糖','%s'%R.choice(['ffffff','ffe14a','5ad1ff','7ae06a','ff5a5a']),.3,.3),.03);b.scale=(2.6*s,s,s);b.rotation_euler=(R.random(),R.random(),R.random()*6);b.location=Vector((p[0],p[1],p[2]+.3*s))+q
def drumstick(p,rz=0,s=1,ry=62):
    b=lathe(smooth([(0,-.05),(.3,0),(.52,.3),(.5,.7),(.3,1.1),(.17,1.35),(.14,1.5),(0,1.5)]),mat('炸皮','c9762a',.45,.35,.1,bump=1.0,bs=9,col2='e09a3e',ns=5));disp(b,.12,.12,sub=2);put(b,p,(0,ry,rz),s)
    k=mat('骨','fff2dc',.4,sss=.3);put(tube([(0,0,1.4),(0,0,1.95)],.09,k),p,(0,ry,rz),s)
    from mathutils import Euler;E_=Euler([0,math.radians(ry),math.radians(rz)]).to_matrix()
    for dx in(-.08,.08):b=ball(k,.12*s);b.location=Vector(p)+E_@Vector((dx,0,1.98))*s
def pizza(p,rz=0,s=1,ang=52,top=True):
    a0=math.radians(-ang/2);n=18;v=[(0,0,0),(0,0,.09)];f=[]
    for i in range(n+1):
        a=a0+math.radians(ang)*i/n
        for z in(0,.09):v.append((1.6*math.sin(a),1.6*math.cos(a),z))
    for i in range(n):q=2+i*2;f+=[(0,q,q+2),(1,q+3,q+1),(q,q+1,q+3,q+2)]
    f+=[(0,1,3,2),(0,2+n*2,3+n*2,1)];put(mesh(v,f,mat('芝士面','ffc64a',.35,.4,.3,bump=.6,bs=7,col2='f08a24',ns=5),smooth=0,bev=.02),p,(0,0,rz),s)
    P=[(1.58*math.sin(a0+math.radians(ang)*i/8),1.58*math.cos(a0+math.radians(ang)*i/8),.1) for i in range(9)];put(tube(P,.13,mat('饼边','cf8a3c',.5,.2,bump=.4,bs=8,col2='b46a24',ns=4)),p,(0,0,rz),s)
    for x,y in((0,1.2),(-.3,.95),(.33,1.02),(.02,.72),(-.1,.42))if top else():put(lathe(smooth([(0,0),(.15,0),(.17,.03),(.14,.06),(0,.05)]),mat('腊肠','b52a1c',.35,.5,bump=.4,bs=20)),(p[0]+(x*math.cos(math.radians(rz))-y*math.sin(math.radians(rz)))*s,p[1]+(x*math.sin(math.radians(rz))+y*math.cos(math.radians(rz)))*s,p[2]+.09*s),s=s)
def chili(p,r,s=1,col='d8160e'):
    put(tube([(0,0,0),(.05,0,.5),(.0,0,1.0),(-.22,0,1.5),(-.5,0,1.72)],.21,mat('辣椒',col,.12,1,.15),[1,1.15,.9,.5,.08],24),p,r,s);put(lathe(smooth([(0,-.12),(.15,-.1),(.23,.02),(.2,.1),(0,.1)]),mat('蒂','4c8f2a',.4,.3)),p,r,s);put(tube([(0,0,-.08),(-.03,0,-.25),(.06,0,-.42)],.05,mat('蒂','4c8f2a',.4,.3),[1,.9,1.3]),p,r,s)
def cookie(p,r=(0,0,0),s=1):
    put(lathe(smooth([(0,0),(.5,0),(.58,.07),(.5,.16),(0,.19)]),mat('曲奇','d59a50',.7,bump=.7,bs=10,col2='bf7f38',ns=5),wob=lambda a,z:1+.03*math.sin(a*5)),p,r,s)
    from mathutils import Euler;E_=Euler([math.radians(a) for a in r]).to_matrix()
    for k in range(9):a=k*2.4;rr=.42*math.sqrt((k+.6)/9);b=ball(mat('巧克力','3a1c0e',.25,.5),.075*s);b.location=Vector(p)+E_@Vector((rr*math.cos(a),rr*math.sin(a),.17))*s;b.scale=(1,1,.8)
def cakeslice(p,rz=0,s=1):
    def wedge(z0,z1,m,r=1.45,ang=48,**k):
        n=16;v=[(0,0,z0),(0,0,z1)];f=[]
        for i in range(n+1):
            a=math.radians(-ang/2+ang*i/n)
            for z in(z0,z1):v.append((r*math.sin(a),r*math.cos(a),z))
        for i in range(n):q=2+i*2;f+=[(0,q,q+2),(1,q+3,q+1),(q,q+1,q+3,q+2)]
        f+=[(0,1,3,2),(0,2+n*2,3+n*2,1)];return put(mesh(v,f,m,smooth=0,bev=.035),p,(0,0,rz),s)
    sp=mat('蛋糕胚','ffd98a',.8,sss=.3,bump=.6,bs=24,col2='f7c566',ns=9);cr=mat('奶油','fff8ee',.4,.2,.5)
    wedge(.0,.34,sp);wedge(.34,.46,cr,1.47);wedge(.46,.8,sp);wedge(.8,.94,mat('粉奶油','ff9cc0',.35,.3,.5),1.5,50)
def book(p,rz=0,s=1):
    pg=mat('纸','fff6df',.7);cv=mat('书皮','b5341f',.5,.3)
    for d in(-1,1):
        n=20;v=[];f=[]
        for i in range(n+1):
            t=i/n;x=t*1.25*d;z=.2*math.sin(min(1,t*1.5)*math.pi*.62)*(1-t*.45)+.07
            for y in(-.85,.85):v+=[(x,y,z),(x,y,.05)]
        for i in range(n):a=i*4;b=a+4;f+=[(a,b,b+2,a+2),(a,a+1,b+1,b),(a+2,b+2,b+3,a+3)]
        a=n*4;f+=[(a,a+1,a+3,a+2)];put(mesh(v,f,pg),p,(0,0,rz),s);b=box(cv,(1.32,1.82,.06));b.location=(d*.67,0,.03);b.parent=None;put(b,(p[0]+d*.67*math.cos(math.radians(rz))*s,p[1]+d*.67*math.sin(math.radians(rz))*s,p[2]+.03*s),(0,0,rz),s)
        ink=mat('墨','8a6a4a',.8)
        for k in range(6):
            if d<0 and k<3:continue
            l=box(ink,(.78 if k%3<2 else .5,.035,.008),0);a=math.radians(rz);x,y=d*.68-(0 if k%3<2 else .14),.5-k*.19;put(l,(p[0]+(x*math.cos(a)-y*math.sin(a))*s,p[1]+(x*math.sin(a)+y*math.cos(a))*s,p[2]+.262*s),(0,d*7,rz),s)
def noodlebox(p,rz=0,s=1):
    w=mat('纸盒','fbf7ee',.45,.3);v=[(-.62,-.5,0),(.62,-.5,0),(.62,.5,0),(-.62,.5,0),(-.88,-.72,1.25),(.88,-.72,1.25),(.88,.72,1.25),(-.88,.72,1.25)];o=mesh(v,[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],w,smooth=0);o.modifiers.new('k','SOLIDIFY').thickness=.04;put(o,p,(0,0,rz),s)
    rd=mat('红','d2281e',.4,.3);c=lathe([(.0,0),(.3,0),(.3,.02),(0,.02)],rd);a=math.radians(rz);n=Vector((math.sin(a),-math.cos(a),0));c.location=Vector(p)+(n*.63+Vector((0,0,.66)))*s;c.rotation_euler=(math.radians(80),0,a);c.scale=(s,)*3
    nd=mat('面','f7cd6c',.35,.4,.3)
    for k in range(34):
        q=[(R.uniform(-.68,.68),R.uniform(-.54,.54),1.12+R.uniform(0,.3)) for _ in range(5)];put(tube(q,.055,nd),p,(0,0,rz),s)
    for x,y,cl in((-.3,-.2,'5aa632'),(.32,.1,'e2602a'),(.05,-.4,'5aa632'),(.4,-.35,'e2602a')):put(ball(mat('菜'+cl,cl,.35,.4,.2),.14),(p[0]+x*s,p[1]+y*s,p[2]+1.42*s),s=(1.3*s,s,.6*s))
def sticks(p,r,s=1,L=2.3):
    for d in(-.07,.07):put(tube([(d,0,0),(d*1.6,0,L)],.045,mat('筷子','8a3a1e',.35,.5),[.6,1.3]),p,r,s)
# ---------------- 每个词摆什么。桌面 z=0，镜头在 -y 方向 ----------------
def w_egg():plate(1.35,col='3f7fc4');friedegg((-.1,-.05,.07),1.02);egg((1.75,.1,.42),(72,0,38),.62);egg((-1.75,.15,.52),(0,0,0),.64,'f6e2c8');fork((-1.62,-.75,0),-8)
def w_milk():
    g=mat('牛奶','fffdf6',.2,.6,.5)
    P=smooth([(0,0),(.52,0),(.56,.1),(.56,1.15),(.5,1.4),(.27,1.75),(.25,2.05),(.3,2.1),(.3,2.2),(0,2.2)]);put(lathe(P,g),(-.55,.2,0));put(lathe(smooth([(.0,2.16),(.33,2.16),(.35,2.24),(.33,2.4),(0,2.42)]),mat('盖','2f86d8',.3,.6)),(-.55,.2,0));b=lathe([(.565,.35),(.572,.36),(.572,.95),(.565,.96)],mat('标','2f86d8',.4,.3));put(b,(-.55,.2,0))
    glass=mat('玻璃','ffffff',.02,trans=1,ior=1.3);put(lathe(smooth([(0,.0),(.42,0),(.46,.1),(.53,1.25),(.5,1.25),(.43,.12),(0,.1)]),glass),(.85,-.25,0));put(lathe(smooth([(0,.12),(.4,.12),(.42,.2),(.475,.98),(.46,1.0),(0,1.0)]),g),(.85,-.25,0));cookie((1.75,.1,0));cookie((1.8,.12,.2),(6,4,40));cookie((-1.6,-.55,0),(0,0,20))
def w_hungry():plate(1.35);fork((-1.75,-.1,0),4);spoon((1.72,-.1,0),-4);[put(ball(mat('渣','c98a44',.7,bump=.5),.05+R.random()*.04),(R.uniform(-.6,.7),R.uniform(-.5,.4),.1)) for _ in range(9)];put(tube([(-.3,-.1,.16),(.3,.1,.17)],.05,mat('骨','fff2dc',.4,sss=.3)),(0,0,0));[put(ball(mat('骨','fff2dc',.4,sss=.3),.1),q) for q in((-.32,-.17,.17),(-.36,-.05,.17),(.33,.05,.18),(.3,.17,.18))]
def w_cake():plate(1.45);cakeslice((-.35,-.75,.08),-38,1.12);strawberry((.38,.12,1.12),.62);cream((-.02,-.25,1.12),.42);strawberry((1.0,-.45,.1),.6,(80,0,40));fork((1.95,-.1,0),-6)
def w_tea():
    m=mat('茶壶','3f8f78',.14,.9);put(lathe(smooth([(0,0),(.5,0),(.92,.35),(.95,.8),(.6,1.15),(.36,1.2),(0,1.2)]),m),(-.55,.2,0));put(lathe(smooth([(0,1.18),(.4,1.18),(.38,1.27),(.12,1.38),(.07,1.42),(.13,1.52),(0,1.6)]),m),(-.55,.2,0));put(tube([(.8,0,.45),(1.15,0,.65),(1.3,0,1.05),(1.5,0,1.15)],.16,m,[1.35,1,.75,.7]),(-.55,.2,0),(0,0,-14));put(tube([(-.72,0,1.0),(-1.25,0,1.12),(-1.35,0,.6),(-.88,0,.38)],.09,m),(-.55,.2,0),(0,0,-14))
    for x,y in((1.35,-.35),(.35,-.95)):put(lathe(smooth([(0,.05),(.28,.05),(.42,.4),(.43,.46),(.47,.46),(.46,.38),(.32,0),(0,0)]),m),(x,y,0));put(lathe([(0,.38),(.4,.38)],mat('茶水','c4741a',.05,1,.3)),(x,y,0))
    leaf((-1.6,-.7,.03),30,.8);leaf((-1.35,-.85,.03),-30,.7)
def w_bread():box(mat('砧板','b9783c',.5,.2,col2='a4642c',ns=3),(3.4,1.9,.14),.06).location=(0,-.15,.07);bread((-.1,.15,.14),62,1.02);b=box(mat('黄油','ffe06a',.3,.4,.4),(.62,.4,.34),.05);put(b,(1.3,-.65,.31),(0,0,24))
def w_apple():apple((-.45,0,0),1.12,rz=30);apple((1.05,.25,0),.92,'8ac531','c4e052',rz=100);
def w_soup():
    bowl(1.25,1.0,'c8452e',(0,.05,0));put(lathe([(0,.86),(1.12,.86)],mat('汤','f0a035',.12,.9,.4,col2='e88420',ns=2)),(0,.05,0))
    for i,(x,y,c,r) in enumerate(((-.4,-.2,'e2602a',.2),(.3,-.35,'5aa632',.17),(.55,.15,'e2602a',.19),(-.1,.3,'fff2d0',.24),(-.65,.2,'5aa632',.16),(.1,-.05,'fff2d0',.2))):put(box(mat('料'+c,c,.4,.4,.3),(r*1.5,r*1.5,r),.05),(x,.05+y,.9),(12*i,20*(i%3),i*50))
    spoon((1.85,-.25,0),-10);put(tube([(0,0,0),(0,0,0)],.01,WHITE()),(9,9,9))
def w_spicy():chili((-1.35,-.35,.24),(0,82,18),1.25);chili((.3,-.75,.22),(0,80,-14),1.1);chili((.25,.35,.24),(0,84,30),1.2,'e8380e');chili((-.5,.05,.5),(0,78,-25),1.15,'c40e0e');chili((1.0,-.15,.55),(0,80,60),1.0,'46a02a')
def w_coffee():
    put(lathe(smooth([(0,.04),(.7,.04),(1.05,.14),(1.1,.17),(1.08,.12),(.7,0),(0,0)]),WHITE()),(-.1,-.1,0));P=smooth([(0,.1),(.35,.1),(.62,.45),(.74,.88),(.76,.95),(.81,.95),(.8,.86),(.68,.4),(.42,.02),(0,.02)]);put(lathe(P,WHITE()),(-.1,-.1,.07));put(tube([(.72,0,.75),(1.15,0,.78),(1.12,0,.38),(.62,0,.32)],.07,WHITE()),(-.1,-.1,.07),(0,0,-25));put(lathe([(0,.86),(.735,.86)],mat('咖啡','8a4a1e',.2,.7,.2)),(-.1,-.1,.07))
    f=mat('奶泡','fff0d8',.35,.3,.4)
    for k,(y,s) in enumerate(((.3,.34),(.08,.27),(-.12,.2))):
        for d in(-1,1):b=ball(f);put(b,(-.1+d*s*.42,-.1+y,.935),(0,0,d*-35),(s*.62,s*.95,.018))
    put(ball(f),(-.1,-.48,.935),s=(.05,.22,.016))
    for x,y,r in((1.5,-.55,20),(1.72,-.3,80),(1.35,-.8,140),(1.62,.2,50),(-1.65,-.6,60),(-1.8,-.3,10)):b=ball(mat('豆','4a2412',.35,.5),.17);put(b,(x,y,.12),(0,0,r),(1.25,.85,.62));put(tube([(-.18,0,0),(0,.02,.012),(.18,0,0)],.014,mat('缝','1e0c05',.6)),(x,y,.205),(0,0,r))
def w_dessert():
    gl=mat('玻璃','ffffff',.02,trans=1,ior=1.25);put(lathe(smooth([(0,0),(.5,0),(.52,.06),(.1,.14),(.09,.4),(.5,.7),(.82,1.2),(.78,1.2),(.45,.75),(0,.5)]),gl),(-.45,0,0))
    for x,y,z,c in((-.75,-.1,1.25,'ff9cc4'),(-.12,-.12,1.25,'fff0c4'),(-.45,.2,1.5,'8a4a24')):b=ball(mat('冰淇淋'+c,c,.5,.15,.4,bump=.6,bs=10),.42);disp(b,.06,.1,sub=1);b.location=(x,y,z)
    put(lathe(smooth([(0,.55),(.45,.72),(.7,1.12),(0,1.15)]),mat('布丁','ffb0cc',.3,.4,.4)),(-.45,0,0));cream((-.45,.0,1.78),.5);cherry((-.45,0,2.3),1.1);donut((1.3,-.25,0),(0,0,30),.95);put(tube([(0,0,0),(0,0,1.3)],.08,mat('威化','d9a04e',.6,bump=.5,bs=30)),(.0,.25,1.4),(-10,24,0))
def w_snack():
    b=lathe(smooth([(0,0),(.7,0),(.95,.9),(.93,.95),(.88,.93),(.6,.1),(0,.1)]),mat('桶','e2392c',.4,.3));put(b,(-.45,.05,0));
    for i in range(12):a=i/12*math.tau;q=[(.704+.23*t/8,0,.02+.9*t/8) for t in range(9)];put(tube(q,.05,mat('白条','fffaf0',.4,.3)),(-.45,.05,0),(0,0,i*30))
    pc=[mat('爆米花','fff3cf',.6,sss=.4,bump=.4,bs=9),mat('爆米花黄','ffdc7c',.55,sss=.4,bump=.4,bs=9)]
    for k in range(95):
        a=k*2.4;rr=.88*math.sqrt((k%48+.5)/48);z=.9+(.42*(1-(rr/.95)**2) if k<48 else .18*(1-rr));x,y=-.45+rr*math.cos(a),.05+rr*math.sin(a)
        for _ in range(3):o=ball(R.choice(pc),.11+R.random()*.05);o.location=(x+R.uniform(-.08,.08),y+R.uniform(-.08,.08),z+R.uniform(-.04,.08))
    for x,y in((.75,-.7),(1.0,-.45),(-1.6,-.6)):
        for _ in range(3):o=ball(pc[0],.12);o.location=(x+R.uniform(-.08,.08),y+R.uniform(-.08,.08),.12+R.uniform(-.02,.05))
    cookie((1.5,.1,0),s=1.05);cookie((1.52,.05,.2),(4,5,60),1.0);cookie((1.46,.1,.4),(-4,3,130),1.0)
def w_delicious():
    # 一笼小笼：竹蒸笼 + 带褶的包子
    bam=mat('竹','d9a862',.55,.15,bump=.25,bs=14,col2='c08a46',ns=3)
    put(lathe([(0,0),(1.62,0),(1.66,.05),(1.66,.62),(1.5,.62),(1.5,.3),(0,.3)],bam),(0,0,0))
    for z in(.12,.5):put(tube([(1.68*math.cos(t*math.pi/24),1.68*math.sin(t*math.pi/24),0) for t in range(49)],.045,mat('竹箍','a8702f',.5)),(0,0,z))
    dough=mat('面皮','fff6e6',.32,.35,.35)
    def bun(x,y,r):
        prof=smooth([(0,0),(.40,0),(.52,.12),(.53,.28),(.42,.46),(.22,.60),(.11,.66),(.09,.74),(.05,.76),(0,.70)])
        put(lathe(prof,dough,wob=lambda a,z:1+(.075*math.sin(a*14+z*7)*max(0,min(1,(z-.18)/.3)))),(x,y,.3),(0,0,r))
    bun(0,.05,0)
    for k in range(6):bun(1.0*math.cos(k*math.pi/3+.3),.05+.98*math.sin(k*math.pi/3+.3),k*40)
    put(lathe(smooth([(0,0),(.34,0),(.46,.2),(.42,.22),(.3,.08),(0,.07)]),mat('醋碟','3a6fb0',.2,.6)),(1.82,-1.25,0));put(lathe([(0,.13),(.36,.13),(.3,.08),(0,.07)],mat('醋','2a0f08',.08,1)),(1.82,-1.25,0))
def w_takeout():noodlebox((-.5,.1,0),12,1.12);sticks((-.35,.1,1.2),(-14,26,0),1.0,1.6);b=box(mat('袋','d59a55',.8,bump=.2),(1.0,.6,1.35),.03);put(b,(1.35,.2,.68),(0,0,-14));put(lathe([(0,0),(.26,0),(.26,.01),(0,.01)],mat('红','d2281e',.4,.3)),(1.28,-.115,.75),(90,0,-14))
def w_leftovers():
    b=box(mat('披萨盒','c99a62',.8,bump=.15),(3.1,2.2,.12),.03);b.location=(0,-.05,.06)
    pizza((-.75,-.75,.13),18,.98);pizza((1.05,-.85,.13),-22,.9)
    for _ in range(10):put(ball(mat('渣','c98a44',.7,bump=.5),.05),(R.uniform(-1.3,1.3),R.uniform(-.9,.3),.15))
def w_recipe():book((-.35,-.1,0),6,1.05);egg((1.65,.3,.38),(80,0,60),.5);put(lathe(smooth([(0,0),(.42,0),(.44,.06),(.44,.75),(.4,.78),(.4,.1),(0,.08)]),mat('量杯','e8eef2',.05,trans=.8,ior=1.2)),(1.5,-.55,0));put(lathe([(0,.55),(.39,.55),(.39,.1),(0,.1)],mat('面粉','fffaf0',.9)),(1.5,-.55,0));put(tube([(0,0,0),(0,0,1.2)],.05,mat('木勺','b9783c',.6)),(1.35,-.5,.4),(-12,26,0))
def w_craving():plate(1.5,col='d23a2a');drumstick((-1.05,-.35,.42),24,.9);drumstick((.1,-.75,.42),58,.86);drumstick((-.15,.2,.85),-6,.92,70);leaf((-1.1,.4,.2),60,.9,'5aa632')
def w_appetite():
    plate(1.55);s=lathe(smooth([(0,0),(.85,0),(1,.1),(1,.28),(.9,.36),(0,.36)]),mat('牛排','6a3018',.35,.5,.1,bump=.6,bs=9,col2='8a4422',ns=4),wob=lambda a,z:1+.12*math.sin(a+.4)+.07*math.sin(a*2+1));put(s,(-.25,.05,.09),s=(1.05,.78,1))
    for k in range(4):put(tube([(-.35,-.6,0),(0,0,.03),(.35,.6,0)],.03,mat('烤痕','2a120a',.5)),(-.85+k*.38,.05,.45),(0,0,8))
    b=box(mat('黄油','ffe06a',.25,.5,.4),(.34,.34,.16),.05);put(b,(-.2,.05,.53),(0,0,25))
    for k in range(6):put(ball(mat('豆子','6cb53a',.3,.5,.3),.1),(.95+.17*(k%3),-.42+.17*(k//3),.2))
    for k in range(3):put(tube([(0,0,0),(.1,0,.32),(.02,0,.62)],.09,mat('胡萝卜','f07a1e',.3,.5,.3),[1.2,1,.4]),(.85,.35-.2*k,.18),(0,80,10*k))
    fork((-1.95,-.15,0),3);m=mat('银','d8dade',.22,metal=1);put(tube([(0,-.9,.04),(0,-.1,.05)],.07,mat('刀柄','5a2f18',.4,.4)),(1.95,-.15,0),(0,0,-3));k=box(m,(.17,1.0,.02),.01);put(k,(1.98,.4,.05),(0,0,-3))
def w_starving():
    bowl(1.15,.9,'8fb7c9',(-.1,0,0))
    put(ball(mat('米','fffaf0',.4,sss=.4),.055),(.05,-.1,.18),s=(1.6,1,1));spoon((1.75,-.15,0),-8)
    w=mat('网','c9ccd2',.5)
    put(tube([(-1.75,-.4,.17),(-1.25,-.55,.17)],.05,mat('骨','fff2dc',.4,sss=.3)));[put(ball(mat('骨','fff2dc',.4,sss=.3),.09),q) for q in((-1.8,-.32,.17),(-1.8,-.45,.17),(-1.2,-.5,.17),(-1.22,-.62,.17))]
def w_binge():
    burger((-.85,-.1,0),.78);donut((.45,-.85,0),(0,0,0),.72,'8a4a24');donut((.55,-.8,.42),(6,4,50),.7);pizza((.55,-.25,.02),-30,.95);cakeslice((1.35,.35,0),-60,.8);strawberry((1.75,.55,.76),.42);drumstick((-1.95,-.75,.3),20,.6);cream((1.75,-.75,0),.5,'ffd0e2');cherry((1.75,-.75,.62),.7)
W={k[2:]:v for k,v in list(globals().items()) if k.startswith('w_')}
def clear():
    for o in list(D.objects):D.objects.remove(o,do_unlink=True)
def light(p,e,s,c='ffffff',to=(0,0,.6)):
    l=D.lights.new('l','AREA');l.energy=e;l.size=s;l.color=rgb(c)[:3];o=D.objects.new('l',l);C.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def table():
    m=mat('桌','b87843',.38,.35);nt=m.node_tree
    if len(nt.nodes)<4:
        b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.22,2.6,1);n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.2;n.inputs['Detail'].default_value=8;n.inputs['Distortion'].default_value=1.2;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.3;e[1].position=.7;e[0].color=rgb('8a4f26');e[1].color=rgb('d39a5e');L=nt.links.new;L(tc.outputs['Object'],mp.inputs['Vector']);L(mp.outputs['Vector'],n.inputs['Vector']);L(n.outputs['Fac'],r.inputs['Fac']);L(r.outputs['Color'],b.inputs['Base Color']);u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.12;L(n.outputs['Fac'],u.inputs['Height']);L(u.outputs['Normal'],b.inputs['Normal'])
    for i in range(6):o=box(m,(14,.92,.3),.03);o.location=((i%2)*1.3-.6,1.05-.94*i-.1,-.15)
S=C.scene;S.render.engine='CYCLES';S.cycles.samples=SPP;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.render.film_transparent=True;S.render.resolution_x=1040;S.render.resolution_y=800;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Punchy';S.view_settings.exposure=.55
w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=rgb('ffe9cf');w.node_tree.nodes['Background'].inputs[1].default_value=.55
for k in ASK or W:
    clear();M.clear();R.seed(7);table();W[k]();c=D.cameras.new('c');c.lens=70;o=D.objects.new('c',c);C.collection.objects.link(o);o.location=(0,-9.2,4.1);o.rotation_euler=(Vector((0,0,.88))-o.location).to_track_quat('-Z','Y').to_euler();S.camera=o
    light((-4,-4,6),620,3.2,'fff1dc');light((5,-2,3.2),160,3,'cfe2ff');light((2.5,4.5,4.5),420,2,'ffd9a8');S.render.filepath=f'{OUT}/{k}.png';bpy.ops.render.render(write_still=True);print('好了',k,flush=True)
