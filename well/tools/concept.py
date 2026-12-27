"""概念图：PYTHONPATH=/tmp/bl python3 concept.py 输出目录 采样"""
import bpy,bmesh,math,random,sys
from mathutils import Vector,noise
O=sys.argv[1];SP=int(sys.argv[2]);random.seed(5);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def mat(c,r=.85,em=0,b=.6,sc=6):
    m=bpy.data.materials.new('m');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;p=N.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r
    if em:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em
    if b:
        t=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=9;L.new(t.outputs['Object'],n.inputs[0]);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=b;u.inputs['Distance'].default_value=.08;L.new(n.outputs[0],u.inputs['Height']);L.new(u.outputs[0],p.inputs['Normal']);k=N.new('ShaderNodeValToRGB');k.color_ramp.elements[0].color=(*[x*.45 for x in c],1);k.color_ramp.elements[1].color=(*[min(1,x*1.5) for x in c],1);k.color_ramp.elements[0].position=.35;k.color_ramp.elements[1].position=.65;L.new(n.outputs[0],k.inputs[0]);L.new(k.outputs[0],p.inputs['Base Color'])
    return m
ST=mat((.13,.15,.16));ST2=mat((.09,.11,.12));WD=mat((.16,.10,.06),.8,sc=9);IR=mat((.10,.085,.075),.6,sc=14);MS=mat((.10,.17,.08),1,sc=20);CL=mat((.42,.40,.36),.95,b=.3,sc=30);SK=mat((.85,.56,.12),.7,b=.1);SC=mat((.55,.10,.07),.9,b=.3,sc=30);GL=mat((1,.62,.22),.5,em=40,b=0);BK=mat((.01,.01,.01),.2,b=0);EY=mat((.95,.93,.80),.3,em=5,b=0)
def add(o,m,p=(0,0,0),r=(0,0,0),s=(1,1,1)):o.location=p;o.rotation_euler=r;o.scale=s;o.data.materials.append(m);C.objects.link(o);return o
def mesh(bm,sm=False):
    me=bpy.data.meshes.new('a');bm.to_mesh(me);bm.free()
    if sm:
        for q in me.polygons:q.use_smooth=True
    return bpy.data.objects.new('a',me)
def box(m,s,p,r=(0,0,0),j=.0,b=.03):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(b,min(s)*.3),segments=2,affect='EDGES')
    if j:
        bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=2,use_grid_fill=True)
        for v in bm.verts:v.co+=noise.noise_vector(v.co*1.3+Vector(p))*j
    return add(mesh(bm),m,p,r)
def ball(m,r,p,s=(1,1,1),rot=(0,0,0),j=0,sub=4):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r)
    if j:
        for v in bm.verts:v.co*=1+noise.noise(v.co*1.6/r+Vector(p))*j
    return add(mesh(bm,True),m,p,rot,s)
def cone(m,r1,r2,h,p,rot=(0,0,0),n=32):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r1,radius2=r2,depth=h);return add(mesh(bm,True),m,p,rot)
def tube(m,pts,r,tp=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for i,(q,a) in enumerate(zip(s.bezier_points,pts)):
        q.co=a;q.handle_left_type=q.handle_right_type='AUTO'
        if tp:q.radius=1-.8*i/(len(pts)-1)
    o=bpy.data.objects.new('t',c);o.data.materials.append(m);C.objects.link(o);return o
# 井壁：一圈一圈往下的石砖，正面敞开；x 横 y 深 z 高
for ring in range(-9,22):
    R=15+.5*math.sin(ring*1.7);n=44
    for i in range(n):
        a=math.pi*(.02+.96*(i+.5*(ring%2))/n);x,y=math.cos(a)*R,math.sin(a)*R*1.25+3
        if noise.noise(Vector((x*.17,ring*.33,1.7)))>.36:continue
        box(random.choice([ST,ST,ST2]),(R*math.pi/n*1.02,1.4+random.random()*.9,1.42),(x,y,ring*1.5),(0,0,a+math.pi/2),j=.12,b=.08)
# 前后几层的木栈道、铁架
for (y,z,x0,x1) in ((0,0,-13,-2.1),(0,0,1.7,13),(6,4.6,-12,-3),(9,-4.5,1,13),(11,9,2,12)):
    x=x0
    while x<x1:w=.62+random.random()*.25;box(WD,(w-.05,2.1,.16),(x+w/2,y,z-.08+random.uniform(-.03,.03)),(random.uniform(-.02,.02),random.uniform(-.03,.03),0));x+=w
    for q in range(int(x0),int(x1),3):box(WD,(.22,.22,7),(q+.5,y+.8,z-3.6),j=.03);tube(WD,[(q+.5,y+.8,z-2.2),(q+1.9,y+.8,z-.2)],.08)
# 断桥垂下来的木板、绳
for i in range(4):box(WD,(.6,1.8,.12),(-2.2+.12*i,0,-.45-.62*i),(0,1.25-.1*i,.05*i))
for s in(-.8,.8):tube(IR,[(-2.1,s,.0),(-1.7,s,-1.5),(-1.8,s,-3.4)],.035)
# 大铁链吊着巨大的木桶
for i in range(30):
    bm=bmesh.new();me=bpy.data.meshes.new('r');bm.free();c=bpy.data.curves.new('l','CURVE');c.dimensions='3D';c.bevel_depth=.085;c.bevel_resolution=3;s=c.splines.new('NURBS');P=[(.22*math.cos(t),0,.40*math.sin(t)) for t in [k/10*math.tau for k in range(10)]];s.points.add(9)
    for q,a in zip(s.points,P):q.co=(*a,1)
    s.use_cyclic_u=True;o=bpy.data.objects.new('l',c);o.data.materials.append(IR);o.location=(6.2,3.2,6.6+i*.62);o.rotation_euler=(0,0,(i%2)*math.pi/2);C.objects.link(o)
for i in range(22):
    a=i/22*math.tau;box(WD,(.52,.14,3.0),(6.2+math.cos(a)*1.75,3.2+math.sin(a)*1.75,4.6),(0,0,a+math.pi/2),j=.02)
for z in(3.4,5.7):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=False,segments=48,radius1=1.88,radius2=1.88,depth=.22);add(mesh(bm,True),IR,(6.2,3.2,z))
# 藤蔓、苔
for i in range(46):
    x=random.uniform(-14,14);y=random.choice([1.2,6.5,10,13]);z=random.uniform(3,15);l=random.uniform(1.5,6);tube(MS,[(x,y,z),(x+random.uniform(-.4,.4),y-.2,z-l*.5),(x+random.uniform(-.6,.6),y,z-l)],random.uniform(.02,.06),True)
for i in range(120):x=random.choice([random.uniform(-13,-2.2),random.uniform(1.8,13)]);ball(MS,random.uniform(.05,.22),(x,random.uniform(-1,1),.02),(1.5,1.2,.4),sub=2,j=.4)
# 深处的东西：一只贴在井壁上的巨眼，几条手一样的根
E=Vector((-5.6,12.6,7.0));ball(ST2,5.2,(-6.4,17.2,7.2),(1.35,.72,1.02),j=.32);ball(mat((.62,.55,.34),.35,em=.5,b=.25,sc=3),1.75,E,(1.12,.6,1));ball(mat((.85,.40,.06),.3,em=1.5,b=.5,sc=8),.86,E+Vector((.42,-.62,-.12)),(1,.55,1));ball(BK,.52,E+Vector((.52,-1.02,-.14)),(.34,.3,1.25))
for sg,rz in((1,.10),(-1,-.12)):  # 上下眼皮，一层层石头皮
    for k in range(4):ball(ST2,2.35-.18*k,E+Vector((-.05,.18-.32*k*.4,sg*(1.72+.34*k)*(1 if sg>0 else 1.12))),(1.28+.05*k,.72,.52),(0,rz,0),j=.16)
for k,(x,l) in enumerate(((-7.7,4.2),(-6.75,4.8),(-5.8,4.5),(-4.9,3.6))):  # 搭在栈道边上的长手指
    tube(ST2,[(x-.3,9.8,2.6),(x,7.6,5.35),(x+.1,5.6,5.0),(x+.16,4.75,4.85-l*.42)],.21);ball(ST2,.27,(x,7.5,5.32),j=.3,sub=3);ball(mat((.05,.045,.04),.35,b=0),.15,(x+.16,4.62,4.80-l*.42),(.8,.5,1.7),sub=3)
# 奇幻的东西，点到为止：雾里往上飘的灯水母、石缝里的荧光菌、停在半空的石头
def emi(c,e,al=1):
    m=mat(c,.5,em=e,b=0);m.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=al;return m
PALE=(.16,.62,.60)
def jel(x,y,z,r,e=1):
    bm=bmesh.new();n=28;P=[(.25,.62),(.62,.50),(.90,.22),(1,-.10),(.84,-.17)];W=[[bm.verts.new((math.cos(i/n*math.tau)*q*r*(1+.05*(j==4)*math.cos(i*math.pi)),math.sin(i/n*math.tau)*q*r,w*r)) for i in range(n)] for j,(q,w) in enumerate(P)]
    for a,b in zip(W,W[1:]):
        for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    T=bm.verts.new((0,0,.68*r));[bm.faces.new((W[0][i],W[0][(i+1)%n],T)) for i in range(n)]
    add(mesh(bm,True),emi(PALE,.38*e,.42),(x,y,z),(random.uniform(-.22,.22),random.uniform(-.22,.22),0));ball(emi((1,.66,.30),7*e),r*.20,(x,y,z+.14*r),sub=2);m=emi(PALE,.55*e,.5)
    for i in range(7):a=i/7*math.tau;q=r*.6;tube(m,[(x+math.cos(a)*q,y+math.sin(a)*q,z-.1*r),(x+math.cos(a)*q*.8+.12*r*math.sin(i*2),y+math.sin(a)*q,z-1.0*r),(x+math.cos(a)*q,y+math.sin(a)*q,z-(1.7+.5*(i%3))*r)],.018*r+.006,True)
    d=bpy.data.lights.new('l','POINT');d.energy=60*r*r*e;d.color=(.55,.95,.90);d.shadow_soft_size=r;o=bpy.data.objects.new('l',d);o.location=(x,y,z);C.objects.link(o)
for q in((-.55,7.5,5.7,.52),(1.7,11,8.6,.46),(3.3,14,5.9,.40),(-1.7,13,2.5,.36),(.7,15.5,3.4,.28)):jel(*q)
def fungi(x,y,z,n,k=1):
    for i in range(n):
        q=k*random.uniform(.05,.13);X_=x+random.uniform(-.34,.34)*k;h=q*random.uniform(1.6,3);tube(CL,[(X_,y,z),(X_+.02,y,z+h)],q*.16);ball(emi((.08,.62,.50),.75),q,(X_+.02,y,z+h),(1,1,.55),sub=3)
    d=bpy.data.lights.new('l','POINT');d.energy=5*k;d.color=(.4,1,.85);d.shadow_soft_size=.1;o=bpy.data.objects.new('l',d);o.location=(x,y-.35,z+.25);C.objects.link(o)
fungi(-4.4,-.75,.02,7,1.1);fungi(-8.6,-.8,.02,5);fungi(6.9,-.8,.02,6,1.0);fungi(9.9,-.75,.02,4,.8);fungi(-3.6,5.2,4.62,5,1.2)
for x,y,z,r in((-1.25,3.2,1.9,.34),(-.45,4.2,2.75,.22),(-1.9,2.4,1.0,.20),(.35,3.6,1.45,.15),(-.2,2.2,.55,.12)):ball(ST,r,(x,y,z),(1.2,1,.8),(.1,.1,x),j=.22);cone(ST,r*.95,.03,r*1.9,(x,y,z-r*.9),(math.pi,0,0),9);ball(MS,r*.98,(x,y,z+r*.30),(1.22,1.02,.62),j=.12,sub=4)
# 小奶蛙：披斗篷，只露半张脸，提灯
X,Z=2.75,.0
bm=bmesh.new();n=40;prof=[(.40,.10),(.42,.14),(.36,.45),(.28,.72),(.23,.86)];V=[[bm.verts.new((math.cos(i/n*math.tau)*r*(1+.06*math.sin(i*1.9)*(1-j/5)),math.sin(i/n*math.tau)*r*.9,z)) for i in range(n)] for j,(r,z) in enumerate(prof)]
for a,b in zip(V,V[1:]):
    for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
add(mesh(bm,True),CL,(X,0,Z));ball(CL,.335,(X+.03,.03,Z+1.08),(1.02,1,1.02));ball(SK,.285,(X-.10,-.10,Z+1.06),(1,1,.98))
for s,(dx,dy) in((1,(-.345,-.20)),(2,(-.20,-.345))):ball(mat((.10,.24,.06),.6,b=0),.085,(X+dx*.93,dy*.93,Z+1.13),(1,1,1.05));ball(BK,.052,(X+dx*1.16,dy*1.16,Z+1.13),(1,1,1.1))
ball(SC,.27,(X,0,Z+.85),(1.02,1,.30));tube(SC,[(X+.2,.05,Z+.86),(X+.55,.1,Z+.80),(X+.95,.05,Z+.92),(X+1.25,.1,Z+.80)],.065,True)
for s in(-.14,.16):ball(SK,.11,(X+s,-.04,Z+.08),(1.4,1.1,.8))
tube(SK,[(X-.25,-.18,Z+.60),(X-.50,-.24,Z+.70)],.055);tube(IR,[(X-.52,-.24,Z+.70),(X-.56,-.24,Z+.60)],.012);cone(IR,.09,.03,.05,(X-.56,-.24,Z+.58));ball(GL,.062,(X-.56,-.24,Z+.47),(1,1,1.3));cone(IR,.09,.09,.03,(X-.56,-.24,Z+.36))
for a in range(4):tube(IR,[(X-.56+.08*math.cos(a*1.57+.78),-.24+.08*math.sin(a*1.57+.78),Z+q) for q in(.36,.57)],.007)
def light(t,e,p,c,r=(0,0,0),**k):
    d=bpy.data.lights.new('l',t);d.energy=e;d.color=c
    for a,v in k.items():setattr(d,a,v)
    o=bpy.data.objects.new('l',d);o.location=p;o.rotation_euler=r;C.objects.link(o)
light('POINT',85,(X-.60,-.55,Z+.52),(1,.55,.20),shadow_soft_size=.06)
light('SPOT',26000,(3.5,6,34),(.62,.82,.95),(.04,.02,0),spot_size=.62,spot_blend=.9,shadow_soft_size=1.2);light('AREA',900,(0,14,22),(.45,.68,.78),(-.4,0,0),size=16)
light('AREA',260,(-10,-8,9),(.30,.46,.55),(.9,0,-.8),size=8);light('POINT',260,(-4.9,10.4,6.9),(1,.72,.32),shadow_soft_size=.5)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(.10,.17,.20,1);b.inputs[1].default_value=.35
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cam.location=(.6,-14.2,2.9);cam.rotation_euler=(math.radians(88.5),0,0);cd.lens=34
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.cycles.adaptive_threshold=.04;S.render.resolution_x=1600;S.render.resolution_y=900;S.view_settings.view_transform='AgX';S.view_settings.exposure=.5
S.render.filepath=O+'/c.png';bpy.ops.render.render(write_still=True)
m=bpy.data.materials.new('z');m.use_nodes=True;N=m.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');k=N.new('ShaderNodeCameraData');q=N.new('ShaderNodeMath');q.operation='DIVIDE';q.inputs[1].default_value=45;u=N.new('ShaderNodeOutputMaterial');m.node_tree.links.new(k.outputs['View Distance'],q.inputs[0]);m.node_tree.links.new(q.outputs[0],e.inputs[0]);m.node_tree.links.new(e.outputs[0],u.inputs[0]);bpy.context.view_layer.material_override=m;b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=1
S.cycles.samples=8;S.cycles.use_denoising=False;S.view_settings.view_transform='Raw';S.view_settings.exposure=0;S.render.image_settings.color_depth='16';S.render.filepath=O+'/z.png';bpy.ops.render.render(write_still=True)
