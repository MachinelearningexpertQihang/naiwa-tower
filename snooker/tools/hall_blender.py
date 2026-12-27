"""五个场馆：Blender 建模、Cycles 渲染，从球台中心往四面墙、地、天花各拍一张，贴回游戏里的方盒子。
PYTHONPATH=/tmp/bl python3 tools/hall_blender.py 馆号 输出目录 [采样] [缩放] [面 n,s,e,w,f,c]
坐标：x 右、y 往前（游戏里的 -z）、z 上；屋子 x±4.3 y±5.3，地 -0.86，顶 3.04"""
import bpy,bmesh,math,random,sys,os
from mathutils import Vector,Matrix,Euler
V=int(sys.argv[1]);OUT=sys.argv[2];SP=int(sys.argv[3]) if len(sys.argv)>3 else 48;SC=float(sys.argv[4]) if len(sys.argv)>4 else 1;FACE=(sys.argv[5] if len(sys.argv)>5 else 'n,s,e,w,f,c').split(',')
RX,RY,F,T=4.3,5.3,-.86,3.04;random.seed(V+3);os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context;S=C.scene;COL=S.collection
FONT=bpy.data.fonts.load('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc')
def lin(h):
    h=h.lstrip('#');return [((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4))]+[1]
MC={}
def mat(kind,c='#ffffff',c2=None,rough=.5,scale=1,metal=0,em=0,coat=0,bump=.3):
    key=(kind,c,c2,rough,scale,metal,em,coat,bump)
    if key in MC:return MC[key]
    m=bpy.data.materials.new(kind);MC[key]=m;m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N.get('Principled BSDF') or N.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if em:b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=em
    def n(t,**k):
        q=N.new(t)
        for a,v in k.items():
            if a in q.inputs:q.inputs[a].default_value=v
            else:setattr(q,a,v)
        return q
    tc=n('ShaderNodeTexCoord');mp=n('ShaderNodeMapping');L.new(tc.outputs['Object'],mp.inputs[0])
    def ramp(f,a,z,p0=.3,p1=.7):
        r=n('ShaderNodeValToRGB');r.color_ramp.elements[0].color=lin(a);r.color_ramp.elements[1].color=lin(z);r.color_ramp.elements[0].position=p0;r.color_ramp.elements[1].position=p1;L.new(f,r.inputs[0]);return r.outputs[0]
    def bmp(f,s,d=.01):
        q=n('ShaderNodeBump');q.inputs['Strength'].default_value=s;q.inputs['Distance'].default_value=d;L.new(f,q.inputs['Height']);L.new(q.outputs[0],b.inputs['Normal'])
    if kind=='wood':  # 木纹：拉长的噪声叠年轮
        mp.inputs['Scale'].default_value=(9*scale,9*scale,.9*scale);a=n('ShaderNodeTexNoise',Scale=2.2,Detail=9,Roughness=.62,Distortion=1.2);L.new(mp.outputs[0],a.inputs[0]);L.new(ramp(a.outputs[0],c,c2 or c,.32,.68),b.inputs['Base Color']);bmp(a.outputs[0],bump*.35,.004)
    elif kind=='plaster':
        a=n('ShaderNodeTexNoise',Scale=38*scale,Detail=6);L.new(tc.outputs['Object'],a.inputs[0]);k=n('ShaderNodeTexNoise',Scale=1.1,Detail=3);L.new(tc.outputs['Object'],k.inputs[0]);L.new(ramp(k.outputs[0],c,c2 or c),b.inputs['Base Color']);bmp(a.outputs[0],bump,.006)
    elif kind=='cloth':
        a=n('ShaderNodeTexNoise',Scale=230*scale,Detail=3);L.new(tc.outputs['Object'],a.inputs[0]);k=n('ShaderNodeTexNoise',Scale=5,Detail=4);L.new(tc.outputs['Object'],k.inputs[0]);L.new(ramp(k.outputs[0],c,c2 or c,.25,.75),b.inputs['Base Color']);bmp(a.outputs[0],bump*1.6,.004);b.inputs['Sheen Weight'].default_value=.35
    elif kind=='leather':
        a=n('ShaderNodeTexVoronoi',Scale=95*scale);L.new(tc.outputs['Object'],a.inputs[0]);k=n('ShaderNodeTexNoise',Scale=4,Detail=5);L.new(tc.outputs['Object'],k.inputs[0]);L.new(ramp(k.outputs[0],c,c2 or c,.25,.75),b.inputs['Base Color']);bmp(a.outputs[0],bump*.7,.003)
    elif kind=='marble':
        a=n('ShaderNodeTexNoise',Scale=1.5*scale,Detail=12,Roughness=.68,Distortion=1.7);L.new(tc.outputs['Object'],a.inputs[0]);r=ramp(a.outputs[0],c2 or '#c8c4ba',c,.38,.53);L.new(r,b.inputs['Base Color'])
    elif kind=='stripe':  # 竖条墙纸
        w=n('ShaderNodeTexWave',Scale=scale,Distortion=0);w.bands_direction='X' if bump!=9 else 'Y';w.wave_profile='SIN';L.new(tc.outputs['Object'],w.inputs[0]);L.new(ramp(w.outputs[0],c,c2,.48,.52),b.inputs['Base Color'])
    return m
def link(o,m,p=(0,0,0),r=(0,0,0)):
    o.location=p;o.rotation_euler=r
    if m:o.data.materials.append(m)
    COL.objects.link(o);PAR and setattr(o,'parent',PAR);return o
PAR=None
def box(m,s,p,r=(0,0,0),bev=.008,seg=2):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*.45),segments=seg,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free()
    if seg>2:
        for q in me.polygons:q.use_smooth=True
    return link(bpy.data.objects.new('b',me),m,p,r)
def lathe(m,prof,p,r=(0,0,0),n=36,s=(1,1,1)):
    me=bpy.data.meshes.new('l');vs=[];fs=[]
    for i in range(n):
        a=i/n*math.tau;vs+=[(math.cos(a)*q*s[0],math.sin(a)*q*s[1],z*s[2]) for q,z in prof]
    k=len(prof)
    for i in range(n):
        for j in range(k-1):fs.append((i*k+j,(i+1)%n*k+j,(i+1)%n*k+j+1,i*k+j+1))
    me.from_pydata(vs,[],fs);me.validate()
    for q in me.polygons:q.use_smooth=True
    return link(bpy.data.objects.new('l',me),m,p,r)
cyl=lambda m,r,h,p,rot=(0,0,0),r2=None,n=28:lathe(m,[(0,0),(r*.97,0),(r,min(.004,h*.1)),(r if r2 is None else r2,h-min(.004,h*.1)),((r if r2 is None else r2)*.97,h),(0,h)],p,rot,n)
def ball(m,r,p,s=(1,1,1),rot=(0,0,0),sub=3):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r);bmesh.ops.scale(bm,vec=s,verts=bm.verts);me=bpy.data.meshes.new('s');bm.to_mesh(me);bm.free()
    for q in me.polygons:q.use_smooth=True
    return link(bpy.data.objects.new('s',me),m,p,rot)
def tube(m,pts,r,p=(0,0,0),rot=(0,0,0)):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4;sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for q,a in zip(sp.bezier_points,pts):q.co=a;q.handle_left_type=q.handle_right_type='AUTO'
    return link(bpy.data.objects.new('t',cu),m,p,rot)
def text(m,t,z,p,r,ext=.012,font=FONT):
    cu=bpy.data.curves.new('x','FONT');cu.body=t;cu.font=font;cu.size=z;cu.extrude=ext;cu.bevel_depth=.0025;cu.align_x='CENTER';cu.align_y='CENTER';o=link(bpy.data.objects.new('x',cu),m,p,r);C.view_layer.update();k=z*len(t)*.98/max(.01,o.dimensions.x);cu.size=z*k;return o
def area(p,r,s,e,c='#ffffff',sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.color=lin(c)[:3];d.size=s
    if sy:d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('a',d);o.visible_camera=False;return link(o,None,p,r)
def pt(p,e,c='#ffdca8',r=.05):
    d=bpy.data.lights.new('p','POINT');d.energy=e;d.color=lin(c)[:3];d.shadow_soft_size=r;o=bpy.data.objects.new('p',d);o.visible_camera=False;return link(o,None,p)
class On:  # 挂到某面墙上：局部坐标 x 沿墙、y 离墙往屋里（负）、z 上
    def __init__(s,f):s.f=f
    def __enter__(s):
        global PAR
        e=bpy.data.objects.new('w',None);COL.objects.link(e);e.location={'n':(0,RY,0),'s':(0,-RY,0),'e':(RX,0,0),'w':(-RX,0,0)}[s.f];e.rotation_euler=(0,0,{'n':0,'s':math.pi,'e':-math.pi/2,'w':math.pi/2}[s.f]);PAR=e;s.L=RX if s.f in 'ns' else RY;return s
    def __exit__(s,*a):
        global PAR
        PAR=None
X90=(math.pi/2,0,0)
# ---------------- 零件 ----------------
def frame(m,x,z,w,h,t=.05,d=.05,y=-.02):
    for sx in(-1,1):box(m,(t,d,h+t*2),(x+sx*(w/2+t/2),y,z),bev=.012)
    for sz in(-1,1):box(m,(w+t*2,d,t),(x,y,z+sz*(h/2+t/2)),bev=.012)
def wainscot(L,m,m2,top=.06,n=9,skip=()):
    """墙裙：一格一格凹进去的板 + 踢脚 + 压顶线"""
    z0,z1=F,top;box(m2,(L*2,.03,z1-z0),(0,-.015,(z0+z1)/2),bev=0);box(m,(L*2,.09,.17),(0,-.045,z0+.085),bev=.02);box(m,(L*2,.11,.05),(0,-.055,z1),bev=.018,seg=3);box(m,(L*2,.07,.05),(0,-.035,z1-.055),bev=.015)
    w=L*2/n
    for i in range(n+1):box(m,(.10,.06,z1-z0),(-L+i*w,-.03,(z0+z1)/2),bev=.01)
    for i in range(n):
        x=-L+(i+.5)*w;frame(m,x,(z0+.17+z1-.08)/2,w-.26,z1-z0-.42,.035,.05,-.03);box(m,(w-.34,.045,z1-z0-.52),(x,-.022,(z0+.17+z1-.08)/2),bev=.02,seg=3)
def crown(L,m):
    box(m,(L*2,.16,.09),(0,-.08,T-.045),bev=.03,seg=3);box(m,(L*2,.10,.07),(0,-.05,T-.12),bev=.025,seg=3)
def curtain(m,x,z0,z1,w,side,tie=None):
    """布帘：一道道褶，腰上收一把"""
    me=bpy.data.meshes.new('c');nx,nz=64,26;vs=[];fs=[]
    for j in range(nz+1):
        t=j/nz;z=z1+(z0-z1)*t;pin=1-.52*math.exp(-((t-.62)/.17)**2) if tie else 1
        for i in range(nx+1):u=i/nx;xx=side*(u*w*pin);vs.append((x+xx,-.11-.035*math.sin(u*math.tau*6.5+.5*math.sin(t*5))*(.55+.6*t)*(.6+.4*pin),z))
    for j in range(nz):
        for i in range(nx):a=j*(nx+1)+i;fs.append((a,a+1,a+nx+2,a+nx+1))
    me.from_pydata(vs,[],fs)
    for q in me.polygons:q.use_smooth=True
    link(bpy.data.objects.new('c',me),m)
    if tie:zt=z1+(z0-z1)*.62;box(tie,(w*.50,.13,.055),(x+side*w*.24,-.11,zt),bev=.02,seg=3)
def window(x,z,w,h,m,cur=None,tie=None,rod=None,bars=(2,3),arch=False,sill=True):
    """窗：洞在 build 里已经挖好；这里放框、棂、玻璃外的天，还有往屋里打的光"""
    top=z+h/2;frame(m,x,z,w,h,.085,.12,-.02);frame(m,x,z,w-.04,h-.04,.035,.09,.05)
    for i in range(1,bars[0]):box(m,(.035,.05,h),(x-w/2+w*i/bars[0],.05,z),bev=.008)
    for i in range(1,bars[1]):box(m,(w,.05,.03),(x,.05,z-h/2+h*i/bars[1]),bev=.008)
    if sill:box(m,(w+.30,.24,.05),(x,-.10,z-h/2-.10),bev=.015,seg=3)
    if cur:
        cw=w*.36;[curtain(cur,x+s*(w/2+.16),z-h/2-.42,top+.24,cw,-s,tie) for s in(-1,1)];r=rod or m;o=cyl(r,.022,w+.75,(x-(w+.75)/2,-.13,top+.26),(0,math.pi/2,0));[ball(r,.045,(x+s*(w/2+.40),-.13,top+.26)) for s in(-1,1)]
    area((x,.10,z),(math.pi/2,0,0),w*.95,30*w*h,'#d8ecff',h*.95)
def picture(x,z,w,h,m,art):
    frame(m,x,z,w,h,.045,.045,-.025);box(mat('plain','#fbf6ea',rough=.7),(w,.012,h),(x,-.010,z),bev=0)
    if art=='rack':  # 一杆三角红球
        k=min(w,h)*.085
        for r in range(4):
            for i in range(r+1):ball(mat('plain','#c8202c',rough=.2,coat=.6),k*.95,(x+(i-r/2)*k*2,-.02,z+h*.18-r*k*1.76),(1,.4,1))
        ball(mat('plain','#fbf4e2',rough=.2,coat=.6),k,(x,-.02,z+h*.34),(1,.4,1))
    elif art=='cat':  # 猫头剪影
        c=mat('plain',random.choice(['#e79a45','#4a4652','#8a95a5']),rough=.8);k=min(w,h)*.27;ball(c,k,(x,-.016,z-h*.05),(1.12,.10,.95));[lathe(c,[(k*.42,0),(.002,k*.75)],(x+s*k*.70,-.016,z-h*.05+k*.55),(0,s*.30,0),4,(1,.2,1)) for s in(-1,1)];[ball(mat('plain','#ffd95a',rough=.3),k*.13,(x+s*k*.42,-.045,z-h*.03),(1,.4,1)) for s in(-1,1)]
    elif art=='cue':
        for s in(-1,1):cyl(mat('wood','#c98a4a','#e8bd80'),.012,h*.82,(x-s*w*.30,-.022,z-h*.36),(0,s*math.atan(w*.6/(h*.74)),0),.006)
        ball(mat('plain','#17171c',rough=.2,coat=.6),h*.09,(x,-.03,z+h*.02),(1,.5,1))
def plant(x,y,s=1,pot='#c8643a',kind=0):
    p=mat('plaster',pot,pot,.7,bump=.15);lathe(p,[(0,0),(.13,0),(.19,.30),(.205,.30),(.205,.34),(.17,.34),(.165,.28),(0,.28)],(x,y,F),s=(s,s,s));ball(mat('plain','#3a2618',rough=1),.16*s,(x,y,F+.28*s),(1,1,.2))
    g=[mat('plain',c,rough=.45,coat=.25) for c in('#2f7a3c','#47994c','#1f6233')]
    for i in range(34 if kind==0 else 20):
        a=i*2.399;t=(i+1)/(34 if kind==0 else 20);el=1.35-1.05*t;l=(.42+.36*random.random())*s;me=bpy.data.meshes.new('lf');vs=[];fs=[];n=9;wd=(.055 if kind==0 else .10)*s
        for j in range(n+1):
            u=j/n;dx=math.cos(el-u*u*1.25)*l*u;dz=math.sin(el-u*u*.9)*l*u*1.25;ww=wd*math.sin(math.pi*min(1,u*.93+.07))**.8;vs+=[(dx,-ww,dz+ww*.35),(dx,0,dz),(dx,ww,dz+ww*.35)]
        for j in range(n):k=j*3;fs+=[(k,k+3,k+4,k+1),(k+1,k+4,k+5,k+2)]
        me.from_pydata(vs,[],fs)
        for q in me.polygons:q.use_smooth=True
        o=link(bpy.data.objects.new('lf',me),g[i%3],(x,y,F+.30*s),(0,0,a))
def sofa(m,x,w=1.7,leg='#5a3520',pil=None):
    y=-.50;z=F;box(m,(w,.62,.20),(x,y,z+.26),bev=.05,seg=5);n=max(1,round(w/.75))
    for i in range(n):
        cx=x-w/2+.10+(w-.20)*(i+.5)/n;cw=(w-.20)/n-.012;box(m,(cw,.56,.17),(cx,y-.03,z+.43),bev=.055,seg=6);box(m,(cw,.20,.46),(cx,y+.25,z+.68),(-.14,0,0),bev=.075,seg=6)
        for a in(-.24,.24):
            for b in(.60,.78):ball(m,.014,(cx+a*cw*1.1,y+.155-(b-.6)*-.12,z+b))
    for s in(-1,1):box(m,(.17,.70,.42),(x+s*(w/2+.02),y,z+.40),bev=.075,seg=6);[lathe(mat('wood',leg,leg),[(.018,0),(.030,.16),(0,.16)],(x+s*(w/2-.08),y+q*.24,z)) for q in(-1,1)]
    if pil:[box(mat('cloth',c,c,.9),(.36,.13,.36),(x+px*w,y-.02,z+.66),(-.30,.25*(1 if px<0 else -1),0),bev=.06,seg=6) for px,c in pil]
def sconce(x,z,m,c='#ffd890',e=17):
    box(m,(.09,.03,.17),(x,-.015,z),bev=.012,seg=3);tube(m,[(x,-.03,z-.03),(x,-.12,z-.06),(x,-.15,z+.04)],.010);lathe(mat('plain',c,em=5),[(.045,0),(.075,.05),(.085,.15),(.082,.15),(.07,.05),(0,.01)],(x,-.15,z+.05));pt((x,-.17,z+.17),e)
def cuerack(x,z,m,n=6):
    box(m,(1.02,.05,1.42),(x,-.025,z),bev=.02,seg=3);frame(m,x,z,.98,1.38,.035,.07,-.045);box(m,(.98,.13,.05),(x,-.09,z-.60),bev=.012);box(m,(.98,.09,.04),(x,-.075,z+.36),bev=.012)
    for i in range(n):
        q=x-.40+i*.16;c=['#6a2418','#1c1a20','#7a4a20','#223a5a','#4a1c3a','#2a4a30'][i%6];cyl(mat('wood','#e0b070','#f0d09a',coat=.4),.0085,.95,(q,-.085,z-.10),r2=.0048);cyl(mat('wood',c,c,coat=.6),.0125,.48,(q,-.085,z-.58),r2=.0090)
def shelf(x,w,h,m,back,fill='cup',z0=F,d=.34,rows=4):
    z1=z0+h;box(m,(w,.03,h),(x,-.015,(z0+z1)/2),bev=0);[box(m,(.05,d,h),(x+s*(w/2-.025),-d/2,(z0+z1)/2),bev=.01) for s in(-1,1)];box(m,(w+.10,d+.06,.06),(x,-d/2,z1),bev=.02,seg=3);box(m,(w,d,.10),(x,-d/2,z0+.05),bev=.01);G=mat('metal','#f0c25a',rough=.22,metal=1);SV=mat('metal','#e2e4ea',rough=.2,metal=1)
    for r in range(rows):
        z=z0+.12+(h-.18)*r/rows;box(m,(w-.08,d-.02,.025),(x,-d/2,z),bev=.004);b=(h-.18)/rows
        if fill=='cup' or r%2 and fill=='mix':
            k=max(2,int(w/.30))
            for i in range(k):
                s=b*(.74+.18*random.random());q=x-w/2+.06+(w-.12)*(i+.5)/k;lathe(random.choice([G,G,SV]),[(0,0),(.30,0),(.30,.10),(.10,.18),(.07,.34),(.20,.44),(.31,.62),(.34,1),(.31,1),(.28,.64),(0,.46)],(q,-d*.52,z+.013),s=(s*.62,s*.62,s))
                [tube(G,[(q+e*s*.19,-d*.52,z+s*.9),(q+e*s*.33,-d*.52,z+s*.82),(q+e*s*.17,-d*.52,z+s*.55)],s*.022) for e in(-1,1)]
        else:
            q=x-w/2+.06
            while q<x+w/2-.10:
                t=.022+.025*random.random();hh=b*(.62+.25*random.random());box(mat('cloth',random.choice(['#8a2c28','#2a4a6a','#c89a48','#3a6a4a','#5a3a5a','#d8c8a0','#a85a30']),rough=.7),(t,.19,hh),(q+t/2,-d*.50,z+.013+hh/2),(0,random.choice([0,0,0,.10]),0),bev=.003);q+=t+.003
def sign(t,z,w,h,bm,rim,lt,size,font=FONT,y=-.06):
    t=t or None
    box(bm,(w,.07,h),(0,y+.01,z),bev=.03,seg=4);frame(rim,0,z,w-.12,h-.12,.022,.03,y-.035)
    L=t.split('|') if t else [];[text(lt,q,size,(0,y-.03,z-(i-(len(L)-1)/2)*size*1.18),X90) for i,q in enumerate(L)]
def lampf(x,y,m,sh='#fff0cc'):
    cyl(m,.14,.025,(x,y,F));cyl(m,.012,1.42,(x,y,F+.02));lathe(mat('cloth',sh,sh,em=1.4),[(.21,0),(.14,.26)],(x,y,F+1.32));pt((x,y,F+1.44),24)
def holes(L,wins,m,thick=.14):
    """一整面墙，窗洞留空：按窗切成竖条"""
    xs=[-L]
    for x,z,w,h in sorted(wins):
        box(m,(x-w/2-xs[-1],thick,T-F),((x-w/2+xs[-1])/2,thick/2,(T+F)/2),bev=0);box(m,(w,thick,z-h/2-F),(x,thick/2,(F+z-h/2)/2),bev=0);box(m,(w,thick,T-z-h/2),(x,thick/2,(T+z+h/2)/2),bev=0);xs.append(x+w/2)
    box(m,(L-xs[-1],thick,T-F),((L+xs[-1])/2,thick/2,(T+F)/2),bev=0)
def outside():
    """窗外：草坡、树、远处的天"""
    box(mat('plain','#5c9a4a',rough=1),(90,90,.1),(0,0,F-1.6),bev=0)
    for i in range(46):
        a=i/46*math.tau+random.random()*.1;r=19+random.random()*12;x,y=math.cos(a)*r,math.sin(a)*r;s=1.0+random.random()*.9;cyl(mat('wood','#6a4a30','#8a6a48'),.12,1.6*s,(x,y,F-1.6));[ball(mat('plaster',c,c2,1,scale=.25,bump=1),s*(.62+.3*random.random()),(x+random.uniform(-.5,.5)*s,y+random.uniform(-.5,.5)*s,F-1.6+s*(1.5+.5*k)),sub=3) for k,(c,c2) in enumerate([('#2c6a34','#4a8c40'),('#3a7a3c','#5c9c4a'),('#27602f','#417f3c')])]
# ---------------- 五个馆 ----------------
def lantern(x,y,z,k=1):
    R=mat('cloth','#d81a1a','#f03a24',.6,em=.9);G=mat('metal','#f0b840',rough=.3,metal=1);lathe(R,[(.08,0),(.17,.05),(.21,.14),(.17,.23),(.08,.28)],(x,y,z),s=(k,k,k),n=16);[cyl(G,.085*k,.03*k,(x,y,z+q*k)) for q in(-.03,.28)];cyl(G,.006,T-z,(x,y,z));cyl(mat('cloth','#e8b030'),.012*k,.20*k,(x,y,z-.23*k),r2=.02*k);pt((x,y,z-.1),11,'#ffb070')
def vase(x,y,z,k=1,c='#f4f6fa',c2='#2a50a8'):
    M=mat('plaster',c,c,.12,bump=.0,coat=1);B=mat('plain',c2,rough=.15,coat=1);P=[(0,0),(.09,0),(.10,.02),(.17,.18),(.18,.27),(.12,.40),(.055,.48),(.05,.54),(.075,.58),(.06,.58),(.04,.54),(.04,.4)];lathe(M,P,(x,y,z),s=(k,k,k))
    for h,q in((.05,.118),(.18,.172),(.24,.182),(.36,.146),(.50,.055)):lathe(B,[(q,-.008),(q+.004,0),(q,.008)],(x,y,z+h*k),s=(k,k,k))
    for i in range(8):a=i/8*math.tau;ball(B,.028*k,(x+math.cos(a)*.179*k,y+math.sin(a)*.179*k,z+.21*k),(1,1,1),sub=2)
def lattice(x,z,w,h,m,n=5):
    frame(m,x,z,w,h,.05,.06,-.03)
    for i in range(1,n):box(m,(.022,.03,h),(x-w/2+w*i/n,-.03,z),bev=.004)
    k=max(2,round(h/(w/n)))
    for i in range(1,k):box(m,(w,.03,.022),(x,-.03,z-h/2+h*i/k),bev=.004)
def lockers(x,n,c):
    for i in range(n):
        q=x+(i-(n-1)/2)*.44;M=mat('plain',c[i%len(c)],rough=.35,metal=.15,coat=.4);box(M,(.43,.42,1.62),(q,-.21,F+.83),bev=.012);box(M,(.38,.02,1.52),(q,-.425,F+.83),bev=.01);[box(mat('plain','#1a2430',rough=.8),(.20,.006,.014),(q,-.437,F+1.40-j*.045),bev=0) for j in range(5)];box(mat('metal','#e8ecf0',rough=.25,metal=1),(.03,.03,.11),(q+.13,-.44,F+.86),bev=.008)
def board(x,z):
    box(mat('plain','#12305a',rough=.35,coat=.4),(1.9,.10,.62),(x,-.05,z),bev=.03,seg=3);frame(mat('metal','#e8ecf0',rough=.3,metal=1),x,z,1.8,.52,.025,.03,-.105)
    for t,q,c in(('147',-.52,'#ffd23a'),(':',0,'#ffffff'),('100',.52,'#ff6a4a')):text(mat('plain',c,em=3),t,.34,(x+q,-.105,z),X90,.004)
def bunting(L,z,cs,n=5):
    for k in range(n):
        a=-L+k*2*L/n;w=2*L/n;tube(mat('plain','#ffffff'),[(a+w*t,-.05,z-.62*t*(1-t)) for t in(0,.25,.5,.75,1)],.005)
        for i in range(1,10):
            t=i/10;x=a+w*t;zz=z-.62*t*(1-t);me=bpy.data.meshes.new('b');me.from_pydata([(x-.075,-.05,zz),(x+.075,-.05,zz),(x,-.06,zz-.19)],[],[(0,1,2)]);link(bpy.data.objects.new('b',me),mat('cloth',cs[i%len(cs)]))
def fireplace(x):
    W=mat('marble','#f6f4ee','#b8c0b8',.18,1.6,coat=.6);K=mat('plain','#1c1612',rough=1)
    for q in(-1,1):box(W,(.24,.34,1.06),(x+q*.66,-.17,F+.53),bev=.02);box(W,(.30,.40,.10),(x+q*.66,-.20,F+.05),bev=.015)
    box(W,(1.56,.34,.26),(x,-.17,F+1.10),bev=.02);box(W,(1.86,.48,.07),(x,-.24,F+1.27),bev=.02,seg=3);box(K,(1.10,.02,1.0),(x,-.02,F+.5),bev=0);box(W,(1.5,.62,.04),(x,-.31,F+.02),bev=.01)
    [cyl(mat('wood','#4a2a16','#7a4a28'),.06,.7,(x-.35,-.17-.07*i,F+.12+.09*(i%2)),(0,math.pi/2,.1*i)) for i in range(3)]
    for i in range(9):a=(i-4)*.075;h=.22+.16*math.cos(i*1.7);lathe(mat('plain',['#ff7a18','#ffb52a','#ffe07a'][i%3],em=9),[(.0,0),(.05,.05),(.045,.12),(0,.34)],(x+a,-.17,F+.22),s=(1,1,h*2.6),n=10)
    pt((x,-.32,F+.42),30,'#ff9a4a',.12);G=mat('metal','#f0c25a',rough=.2,metal=1);lathe(mat('metal','#f4f6f8',rough=.02,metal=1),[(0,0),(.46,0),(.46,.01)],(x,-.03,F+2.02),X90);lathe(G,[(.46,-.02),(.52,0),(.55,.035),(.50,.055),(.45,.03)],(x,-.02,F+2.02),X90)
    for q in(-1,1):vase(x+q*.72,-.24,F+1.305,.62,'#e8f2ea','#3a7a58')
    lathe(G,[(0,0),(.09,0),(.09,.02),(.02,.05),(.02,.12),(.07,.14),(0,.14)],(x,-.24,F+1.305));lathe(G,[(0,-.03),(.12,-.03),(.12,.03),(0,.03)],(x,-.24,F+1.56),X90);lathe(mat('plain','#ffffff',rough=.2),[(0,.031),(.10,.031)],(x,-.24,F+1.56),X90)
def chandelier(x,y,z):
    G=mat('metal','#f0c25a',rough=.2,metal=1);cyl(G,.012,T-z,(x,y,z));ball(G,.07,(x,y,z));ball(G,.05,(x,y,z-.14))
    for i in range(10):
        a=i/10*math.tau;c,sn=math.cos(a),math.sin(a);tube(G,[(x,y,z-.1),(x+c*.22,y+sn*.22,z-.2),(x+c*.44,y+sn*.44,z-.04)],.010);lathe(mat('plain','#fff6dc',em=8),[(0,0),(.028,.02),(.02,.08),(0,.12)],(x+c*.44,y+sn*.44,z-.01),n=10)
        for k in range(4):ball(mat('plain','#f4fbff',rough=.02,coat=1),.020,(x+c*(.44-.10*k),y+sn*(.44-.10*k),z-.09-.045*(k%2)-.03*k),(1,1,1.6),sub=1)
    pt((x,y,z-.02),34,'#fff0d0',.3)
def bamboo(x,y,k=1):
    P=mat('plaster','#f4f6fa','#f4f6fa',.15,bump=0,coat=1);lathe(P,[(0,0),(.17,0),(.22,.18),(.20,.32),(.17,.32),(.17,.28),(0,.28)],(x,y,F),s=(k,k,k));lathe(mat('plain','#2a50a8',rough=.15,coat=1),[(.222,0),(.226,.02),(.218,.04)],(x,y,F+.17*k),s=(k,k,k))
    for i in range(7):
        a=i*2.4;d=.09*k;bx_,by_=x+math.cos(a)*d,y+math.sin(a)*d;h=(1.5+.5*random.random())*k;G=mat('wood','#4a8a2c','#7ab83e',.3,coat=.4);t=(.05*math.cos(a),.05*math.sin(a));cyl(G,.016,h,(bx_,by_,F+.28*k),(-t[1],t[0],0));[cyl(G,.020,.014,(bx_+t[0]*j*.25,by_+t[1]*j*.25,F+.28*k+j*.25),(-t[1],t[0],0)) for j in range(1,int(h/.25))]
        for j in range(16):
            zz=F+h*(.45+.6*random.random());b=random.random()*math.tau;l=.26*k;me=bpy.data.meshes.new('f');dx,dy=math.cos(b),math.sin(b);me.from_pydata([(0,0,0),(dx*l*.4-dy*.022,dy*l*.4+dx*.022,.01),(dx*l,dy*l,-.12*k),(dx*l*.4+dy*.022,dy*l*.4-dx*.022,.01)],[],[(0,1,2,3)]);link(bpy.data.objects.new('f',me),mat('plain',['#3f8a2c','#5aa83a','#2f7024'][j%3],rough=.45),(bx_,by_,zz))
def ink(x,z,w,h):
    """水墨画：远山 + 太阳"""
    frame(mat('wood','#5a1a10','#7a2818'),x,z,w,h,.035,.04,-.025);box(mat('plaster','#f8f2e0','#f0e6cc',.9),(w,.012,h),(x,-.01,z),bev=0)
    for k,(c,b,a) in enumerate((('#b8bcb4',.02,.20),('#7c847e',-.10,.16),('#3a4440',-.24,.10))):
        n=24;vs=[(x-w/2,-.017-k*.003,z-h/2)]+[(x-w/2+w*i/n,-.017-k*.003,z+h*(b+a*abs(math.sin(i*.42+k*1.7))*(.6+.4*math.sin(i*1.3+k)))) for i in range(n+1)]+[(x+w/2,-.017-k*.003,z-h/2)];me=bpy.data.meshes.new('m');me.from_pydata(vs,[],[list(range(len(vs)))]);link(bpy.data.objects.new('m',me),mat('plain',c,rough=1))
    lathe(mat('plain','#d8301e',rough=1),[(0,0),(w*.10,0)],(x+w*.22,-.016,z+h*.32),X90)
STY=dict(
 pub=dict(w1=('#8a3f14','#c06e2c'),w2=('#5c2a0e','#94521e'),wl=('#f4cf7e','#eabb5e',1.9),cu=('#0c6650','#148a68'),le=('leather','#9c3a12','#c85a1e'),pil=('#e8b04a','#2f7a68','#d8643a'),fl=(('#a86a38','#c88a50'),('#b87a44','#d89c60'),('#9a5e30','#bc7e46')),rug=('#8a2f2a','#a8443a','#e8c070','#2f6a58'),ce=('#fbf0d8','#f6e6c6'),pot='#c8643a'),
 city=dict(w1=('#e2b070','#f2cc94'),w2=('#f4f8fc','#e6eef6'),wl=('#4aa6e8','#3a96dc',1.2),cu=('#ff7a1e','#ff9438'),le=('cloth','#f0641a','#ff8232'),pil=('#ffffff','#2a7ad0','#ffd23a'),fl=(('#e4b87c','#f2cf9a'),('#dcae70','#ecc68c'),('#ecc48c','#f8dcac')),rug=('#1c62b8','#2f7ed4','#ffffff','#ff8a2a'),ce=('#ffffff','#f0f6fc'),pot='#ffffff'),
 cn=dict(w1=('#8a160e','#b82a1a'),w2=('#5c0e08','#84180e'),wl=('#f8ecd0','#f4e4c0',.8),cu=('#d8962a','#f0b440'),le=('cloth','#1f5a5c','#2c7a78'),pil=('#d82a1e','#f0b440','#f4ead0'),fl=(('#4a2412','#6a361a'),('#54290f','#743e1c'),('#40200e','#5c3014')),rug=('#a81a14','#c82e20','#f0b440','#1f5a5c'),ce=('#fbf2dc','#f4e6c4'),pot='#2a50a8'),
 mint=dict(w1=('#f6f8f2','#ecf0e6'),w2=('#dfe9dd','#cfdecd'),wl=('#8fcbb0','#7fbfa2',1.2),cu=('#0d4a34','#17664a'),le=('cloth','#0f5a40','#18785a'),pil=('#f4d8a0','#f6b8a8','#ffffff'),fl=None,rug=('#e8c8b8','#f4dccc','#c8963a','#2f7a5c'),ce=('#ffffff','#f2f6ee'),pot='#f4f2ea'),
 navy=dict(w1=('#1c3464','#2a4c8a'),w2=('#122448','#1c3868'),wl=('#f6e6bc','#efd9a0',1.3),cu=('#9a1424','#c2202e'),le=('cloth','#a01a2a','#c62a36'),pil=('#e8b04a','#1c3868','#f4e4c0'),fl=(('#6a3214','#8c4a20'),('#743a18','#985426'),('#5c2a10','#7c401c')),rug=('#142a5c','#1e3c7a','#e8c070','#9a1c2a'),ce=('#fbf0d8','#f0dcb0'),pot='#c8a04a'))
KIND=['pub','city','cn','mint','navy'][V]
def hall0(big=0):
    """街口球房：蜂蜜色木墙板、墨绿墙纸、皮沙发、奖杯柜、杆架、暖灯 + 下午的太阳"""
    Q=STY[KIND];gl=.38 if KIND=='pub' else .32;W1=mat('wood',*Q['w1'],gl,coat=.4,bump=.3 if KIND=='pub' else .08);W2=mat('wood',*Q['w2'],gl,coat=.35,bump=.3 if KIND=='pub' else .08);WL=mat('stripe',Q['wl'][0],Q['wl'][1],.8,scale=Q['wl'][2]);BR=mat('metal','#d8a648' if KIND!='city' else '#e8ecf0',rough=.25,metal=1);CU=mat('cloth',*Q['cu'],.92);TI=mat('metal','#e8b850',rough=.35,metal=1);LE=mat(Q['le'][0],Q['le'][1],Q['le'][2],.42 if KIND=='pub' else .85,coat=.2 if KIND=='pub' else 0);PL_=Q['pil'];PO=Q['pot']
    for f in 'nsew':
        with On(f) as o:
            w=[(-2.75,1.02,1.25,1.55),(2.75,1.02,1.25,1.55)] if f in 'ns' else [(-3.1,1.02,1.45,1.55),(0,1.02,1.45,1.55),(3.1,1.02,1.45,1.55)]
            holes(o.L,w,WL);wainscot(o.L,W1,W2,.06,7 if f in 'ns' else 9);crown(o.L,W1);[window(*q,W1,CU,TI,BR) for q in w]
            tree=(lambda x,k:bamboo(x,-.45,k)) if KIND=='cn' else (lambda x,k:plant(x,-.45,k*(1.35 if KIND=='mint' else 1),PO))
            pic=lambda x,z,w,h,a:ink(x,z,w,h) if KIND=='cn' else picture(x,z,w,h,W2 if KIND!='city' else BR,a)
            if f=='n':
                sign('街口球房',1.92,2.35,.62,W2,BR,TI,.40) if KIND=='pub' else sign('',1.92 if KIND!='mint' else 2.42,3.1,.70,mat('wood',*dict(city=('#1a4a90','#2460b0'),cn=('#1c0f0a','#341a10'),mint=('#0d4a34','#17664a'),navy=Q['w2'])[KIND],.3,coat=.5),BR,TI,.4)
                if KIND in('pub','navy'):shelf(0,1.55,1.92,W1,W2,'cup' if KIND=='navy' else 'mix',rows=4)
                elif KIND=='city':lockers(0,4,['#ff8a2a','#2a7ad0','#ffd23a','#3ab07a'])
                elif KIND=='cn':
                    shelf(0,1.9,1.95,W1,W2,'none_',rows=3)
                    for i,(x,k) in enumerate(((-.62,.86),(0,.95),(.62,.86))):[vase(x,-.19,F+.135+1.77*j/3,k*(.86-.10*((i+j)%2)),*(('#f4f6fa','#2a50a8') if (i+j)%2==0 else ('#2f8a78','#e8c060'))) for j in range(3)]
                    [lantern(s*q,-.55,1.62,1.1) for s in(-1,1) for q in(1.36,)]
                else:fireplace(0)
                if KIND!='cn':[sconce(s*(1.42 if KIND in('pub','navy') else 1.30),1.45 if KIND=='mint' else 1.30 if KIND=='city' else 1.55,BR) for s in(-1,1)]
                sofa(LE,-2.05,1.55,pil=[(-.28,PL_[0]),(.25,PL_[1])]);sofa(LE,2.05,1.55,pil=[(.27,PL_[2])]);tree(-3.75,1.3);tree(3.75,1.25)
            elif f=='s':
                if KIND=='city':board(0,1.55);lockers(0,5,['#2a7ad0','#ff8a2a'])
                else:
                    cuerack(0,.72,W1);[pic(s*1.12,1.05,.62,.80,a) for s,a in((-1,'cat'),(1,'rack'))];text(BR,dict(pub='好球',cn='清台',mint='安静',navy='冠军')[KIND],.34,(0,-.03,1.82),X90)
                sofa(LE,-2.3,1.7);sofa(LE,2.3,1.7);tree(3.8,1.3);lampf(-3.75,-.5,BR)
            else:
                for i,x in enumerate((-1.55,1.55)):
                    if (f=='e')==(i==0):cuerack(x,.72,W1 if KIND!='city' else mat('wood','#c88a4a','#e0ac70'))
                    else:pic(x,1.22,.72,.92,'cat');pic(x,.36,.72,.46,'cue') if KIND!='cn' else None
                [lantern(x,-.6,1.75) for x in(-1.55,1.55)] if KIND=='cn' else [sconce(x,1.75,BR) for x in(-2.15,2.15)]
                sofa(LE,0,1.9,pil=[(-.3,PL_[1]),(.3,PL_[0])]);sofa(LE,-3.1,1.7,pil=[(.25,PL_[2])]);sofa(LE,3.1,1.7);tree(-1.6,1.0);tree(1.6,1.05);lampf(4.65,-.45,BR);tree(-4.75,1.35)
            if KIND=='city':bunting(o.L,T-.12,['#ff6a3a','#ffd23a','#3ab07a','#2a7ad0','#ffffff'],3 if f in 'ns' else 4)
            if KIND=='cn':[lattice(x,1.02,1.25 if f in 'ns' else 1.45,1.55,W1,4) for x,_,_,_ in w]
    if KIND=='mint':[chandelier(0,y,2.35) for y in(-3.1,3.1)]
    if KIND=='cn':[lantern(x,y,2.35,1.25) for x in(-2.9,2.9) for y in(-2.6,2.6)]
    # 地：人字拼木地板 + 一圈地毯
    RG=Q['rug']
    if Q['fl']:
        ms=[mat('wood',a,b,.32,1.3,coat=.45) for a,b in Q['fl']];l,w=.62,.105
        i=0;u=l/math.sqrt(2);
        for a in range(-14,15):
            for b in range(-62,62):
                for s in(0,1):
                    x=a*u*1.0;y=b*w*math.sqrt(2);x+=0 if s==0 else 0
                    cx=(2*a+s)*u*.5+0;cy=y+(w*math.sqrt(2)/2 if s else 0)
                    if abs(cx)<RX+.4 and abs(cy)<RY+.4:box(random.choice(ms),(l,w*.985,.02),(cx,cy,F-.012+random.random()*.0008),(0,0,math.pi/4*(1 if s else -1)),bev=.0025,seg=1)
    else:
        MA=[mat('marble','#fbf9f4','#cfcabc',.10,1.2,coat=1),mat('marble','#4f9478','#2f6a54',.10,1.2,coat=1)];t=.72
        for i in range(-7,8):
            for j in range(-8,9):box(MA[(i+j)%2],(t-.006,t-.006,.02),(i*t,j*t,F-.01),bev=.002,seg=1)
    box(mat('cloth',RG[0],RG[1],.95),(3.35,5.15,.016),(0,0,F+.006),bev=.006);[box(mat('cloth',c,c,.95),(3.35-d,5.15-d,.004),(0,0,F+.0145+k*.002),bev=0) for k,(d,c) in enumerate(((.16,RG[2]),(.24,RG[3]),(.62,RG[2]),(.68,RG[0])))]
    PL=mat('plaster',*Q['ce'],.9);box(PL,(RX*2,RY*2,.05),(0,0,T+.03),bev=0);[box(W2 if KIND in('pub','cn') else PL,(RX*2,.16,.20),(0,y,T-.09),bev=.015) for y in(-4,-2.4,-.8,.8,2.4,4)]
    area((0,0,2.7),(0,0,0),1.5,46,'#fff8ea',4.6);area((0,-3.6,2.7),(0,0,0),3,14,'#ffe2b0',1);area((0,3.6,2.7),(0,0,0),3,14,'#ffe2b0',1)
HALL=[hall0]*5
outside();HALL[V]()
tb=box(mat('plain','#1f6a5c',rough=1),(2.15,3.95,.30),(0,0,-.12));tb.visible_camera=False
for x in(-.8,.8):
    for y in(-1.6,0,1.6):q=cyl(mat('wood','#5c2a0e','#94521e'),.08,.7,(x,y,F));q.visible_camera=False
# ---------------- 天光、渲染 ----------------
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');tc=w.node_tree.nodes.new('ShaderNodeTexCoord');sx=w.node_tree.nodes.new('ShaderNodeSeparateXYZ');rp=w.node_tree.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=lin('#9fd4fb');rp.color_ramp.elements[1].color=lin('#2f86e4');rp.color_ramp.elements[1].position=.55
w.node_tree.links.new(tc.outputs['Generated'],sx.inputs[0]);w.node_tree.links.new(sx.outputs['Z'],rp.inputs[0]);w.node_tree.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.05
d=bpy.data.lights.new('sun','SUN');d.energy=17;d.angle=.012;d.color=lin('#ffd690')[:3];so=bpy.data.objects.new('sun',d);so.rotation_euler=(math.radians(57),0,math.radians(127));COL.objects.link(so)
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.use_denoising=True;S.cycles.max_bounces=7;S.cycles.diffuse_bounces=4;S.cycles.caustics_reflective=S.cycles.caustics_refractive=False;S.cycles.sample_clamp_indirect=6;S.render.use_persistent_data=True
S.view_settings.view_transform='AgX'
try:S.view_settings.look='AgX - High Contrast'
except Exception as e:print(e)
S.view_settings.exposure=dict(city=.85,cn=.95).get(KIND,.62)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);COL.objects.link(cam);S.camera=cam;cd.sensor_fit='HORIZONTAL';cd.sensor_width=36;cd.clip_start=.02;CZ=-.30
def shoot(n,pos,rot,wid,hei,d,sh,px):
    cam.location=pos;cam.rotation_euler=rot;cd.type='PERSP';cd.lens=36*d/wid;cd.shift_x=0;cd.shift_y=sh/wid;S.render.resolution_x=round(px*SC);S.render.resolution_y=round(px*SC*hei/wid);S.render.image_settings.file_format='PNG';S.render.filepath=f'{OUT}/h{V}_{n}.png';bpy.ops.render.render(write_still=True)
import time
for f in FACE:
    t=time.time()
    if f=='test':
        cam.location=(.55,-2.9,.55);cam.rotation_euler=(math.radians(84),0,math.radians(8));cd.lens=24;S.render.resolution_x=round(1280*SC);S.render.resolution_y=round(800*SC);tb.visible_camera=True;S.render.filepath=f'{OUT}/h{V}_test.png';bpy.ops.render.render(write_still=True)
    elif f in 'nsew':shoot(f,(0,0,CZ),(math.pi/2,0,{'n':0,'s':math.pi,'e':-math.pi/2,'w':math.pi/2}[f]),(RX if f in 'ns' else RY)*2,T-F,RY if f in 'ns' else RX,(T+F)/2-CZ,1536)
    elif f=='f':cd.clip_start=8.93;shoot(f,(0,0,F+9),(0,0,0),RX*2,RY*2,9,0,1024);cd.clip_start=.02
    elif f=='c':shoot(f,(0,0,CZ),(math.pi,0,0),RX*2,RY*2,T-CZ,0,640)
    print(f,round(time.time()-t),'秒',flush=True)
