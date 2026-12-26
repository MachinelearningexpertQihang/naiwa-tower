"""赛场物件：Blender 捏 → 暗部烘进顶点色 → propsmesh.js。 PYTHONPATH=/tmp/bl python3 tools/props_blender.py [只渲染哪件]
Blender z 朝上，导出换成 y 朝上；每件立在原点，正面朝 -y（导出后 +z）"""
import sys,os;sys.path.insert(0,'/tmp/bl')
import bpy,bmesh,math,random,json,base64,numpy as np
from mathutils import Vector,Matrix,noise
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;w=bpy.data.worlds.new('w');S.world=w
lin=lambda h:[((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in(h>>16&255,h>>8&255,h&255)]
mix=lambda a,b,t:[x+(y-x)*max(0,min(1,t)) for x,y in zip(a,b)]
random.seed(5);OUT={}
class P:
    def __init__(s):s.bm=bmesh.new();s.c=s.bm.loops.layers.float_color.new('Col')
    def put(s,fs,col,sm=False):
        f=col if callable(col) else (lambda v,k=lin(col):k)
        for q in fs:
            q.smooth=sm
            for l in q.loops:l[s.c]=(*f(l.vert.co),1)
    def new(s,fn):
        a=set(s.bm.faces);fn();return [q for q in s.bm.faces if q not in a]
    def box(s,c,d,col,rot=None,bev=0):
        m=Matrix.Translation(c)@(rot or Matrix())@Matrix.Diagonal((*d,1))
        def f():
            r=bmesh.ops.create_cube(s.bm,size=1,matrix=m)
            if bev:
                e=set();[e.update(v.link_edges) for v in r['verts']];bmesh.ops.bevel(s.bm,geom=list(e),offset=bev,segments=1,affect='EDGES',profile=.5)
        s.put(s.new(f),col)
    def cyl(s,a,b,r,col,r2=None,n=8,sm=True):
        a=Vector(a);b=Vector(b);d=b-a;m=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4();s.put(s.new(lambda:bmesh.ops.create_cone(s.bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,matrix=m)),col,sm)
    def ball(s,c,r,col,sc=(1,1,1),sub=2,rough=0):
        def f():
            v=bmesh.ops.create_icosphere(s.bm,subdivisions=sub,radius=1)['verts']
            for q in v:
                k=1+rough*noise.noise(q.co*1.7+Vector(c));q.co=Vector((q.co.x*r*sc[0]*k,q.co.y*r*sc[1]*k,q.co.z*r*sc[2]*k))+Vector(c)
        s.put(s.new(f),col,True)
    def poly(s,vs,col):s.put(s.new(lambda:s.bm.faces.new([s.bm.verts.new(v) for v in vs])),col)
def done(p,name,ao=1.6,ground=True,size=40):
    bm=p.bm;bm.normal_update();me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);S.collection.objects.link(o);A=me.color_attributes.new('AO','FLOAT_COLOR','CORNER');me.color_attributes.active_color=A;g=None;w.light_settings.distance=ao
    if ground:bpy.ops.mesh.primitive_plane_add(size=size);g=bpy.context.object;g.location.z=-.01
    mt=bpy.data.materials.new('m');me.materials.append(mt)
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS');me.calc_loop_triangles();C=me.color_attributes['Col'].data;A=me.color_attributes['AO'].data;N=me.corner_normals;key={};V=[];Nn=[];Cc=[];I=[]
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.loops[l].vertex_index;co=me.vertices[v].co;n=N[l].vector;a=A[l].color[0];c=[x*(.34+.66*min(1,a*1.05)) for x in C[l].color[:3]];k=(v,round(n.x,1),round(n.y,1),round(n.z,1),round(c[0],2),round(c[1],2),round(c[2],2))
            if k not in key:key[k]=len(V);V.append((co.x,co.z,-co.y));Nn.append((n.x,n.z,-n.y));Cc.append(c)
            I.append(key[k])
    V=np.array(V);sc=float(abs(V).max());b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();OUT[name]={'s':round(sc,4),'p':b((V/sc*32767).round(),'<i2'),'n':b((np.array(Nn)*127).round(),'i1'),'c':b((np.clip(np.array(Cc),0,1)**(1/2.2)*255).round(),'u1'),'i':b(np.array(I),'<u2')};print(name,len(V),len(I)//3,flush=True);bpy.data.objects.remove(o)
    if g:bpy.data.objects.remove(g)
W=0xf4efe6;RED=0xc23a2c;GOLD=0xe8b53a;WOOD=0x9a6238;DK=0x3b3a44
# ---- 看台：一段 24 米，八排座
p=P();L=24
for i in range(9):p.box((0,1.2+i*1.25,.5+i*.62),(L,1.3,1.0+i*1.24),lambda v,i=i:mix(lin(0xd9d2c6),lin(0xb9b2a8),v.z/7))
for i in range(1,9):
    for k in range(6):p.box((-L/2+2+k*4,1.55+i*1.25,1.08+i*.62*2-.30),(3.5,.45,.12),[0x2f6fb4,0xe05a3a][(k+i//3)%2])
p.box((0,.45,.75),(L,.16,1.5),0x2b5d8c);p.box((0,.36,.95),(L,.05,.5),W)
for k in range(7):x=-L/2+k*4;p.cyl((x,.45,1.5),(x,.45,2.3),.05,W,n=6)
p.cyl((-L/2,.45,2.25),(L/2,.45,2.25),.06,W,n=6)
p.box((0,13.0,6.5),(L,.6,13),0xe9e2d6);p.box((0,12.62,9.6),(L,.2,3.2),0x7fa6bd)
for k in range(9):p.box((-L/2+k*3,12.5,9.6),(.22,.3,3.2),W)
for k in range(4):
    x=-L/2+3+k*6;p.cyl((x,11.6,5),(x,11.6,14.2),.20,W);p.cyl((x,11.6,11),(x,4.4,13.8),.11,W,n=6);p.cyl((x,11.6,14.2),(x,.2,14.6),.13,W,n=6)
n=14
for j in range(n):
    a=j/n;b=(j+1)/n;y=lambda t:-1.2+t*14.6;zz=lambda t:15.0+.9*math.sin(t*3.1)-(1-t)*.5
    p.poly([(-L/2,y(a),zz(a)),(L/2,y(a),zz(a)),(L/2,y(b),zz(b)),(-L/2,y(b),zz(b))],0xc9402f if j%2 else 0xf1ebdf);p.poly([(-L/2,y(b),zz(b)-.12),(L/2,y(b),zz(b)-.12),(L/2,y(a),zz(a)-.12),(-L/2,y(a),zz(a)-.12)],0xd9d2c6)
p.box((0,-1.2,14.35),(L,.12,.7),W);p.box((0,-1.27,14.35),(L,.04,.16),GOLD)
for k in range(5):x=-L/2+k*6;p.cyl((x,0,15.2),(x,0,18.4),.07,W,n=6);p.poly([(x,0,18.3),(x+1.9,.12,17.85),(x,0,17.3)],RED if k%2 else GOLD);p.poly([(x,0.01,17.3),(x+1.9,.13,17.85),(x,.01,18.3)],RED if k%2 else GOLD)
done(p,'stand',3)
# ---- 闸箱：十个闸位，马头朝 -y
p=P();st=1.35;x0=-st*5
for i in range(11):
    x=x0+i*st;p.box((x,1.2,1.25),(.16,3.5,1.7),0x1f4e8a if i%2 else 0x2a62a8,bev=.05);p.box((x,-.62,1.45),(.20,.16,2.9),W);p.box((x,3.0,1.45),(.16,.14,2.9),W);p.box((x,1.2,.32),(.12,3.4,.10),0xc9c4bb);p.ball((x,-.62,2.98),.13,GOLD,sub=1)
p.box((0,-.62,3.15),(st*10+.4,.5,.66),0xc9402f,bev=.06);p.box((0,-.89,3.15),(st*10-.2,.03,.10),GOLD);p.box((0,3.0,3.0),(st*10+.3,.2,.28),W);
for i in range(10):x=x0+st*(i+.5);p.box((x,-.90,3.15),(.52,.05,.50),W)
for s in(-1,1):
    for y in(0,2.4):p.cyl((s*(st*5+.35)-.14,y,.42),(s*(st*5+.35)+.14,y,.42),.42,0x2a2a30,n=14);p.cyl((s*(st*5+.35)-.16,y,.42),(s*(st*5+.35)+.16,y,.42),.18,0xc9c4bb,n=10)
done(p,'gate',1.2)
# ---- 闸门（半扇）
p=P();p.box((.31,0,0),(.60,.07,1.25),W,bev=.03);p.box((.31,-.045,0),(.46,.02,.95),RED);p.box((.31,-.06,0),(.46,.02,.10),W,Matrix.Rotation(.9,4,'Y'));done(p,'door',.4,False)
# ---- 终点柱
p=P();p.cyl((0,0,0),(0,0,7.4),.16,W,n=12)
for k in range(7):p.cyl((0,0,.6+k*1.0),(0,0,1.1+k*1.0),.165,RED,n=12)
p.cyl((0,0,7.4),(0,0,7.5),.7,GOLD,.9,n=20);p.cyl((0,-.13,8.5),(0,.13,8.5),1.15,W,n=28);p.cyl((0,-.16,8.5),(0,.16,8.5),.86,RED,n=28);p.box((0,0,.3),(1.2,1.2,.6),0xd9d2c6,bev=.08)
for a in range(24):
    t=a/24*6.283;p.ball((math.cos(t)*1.0,-.15,8.5+math.sin(t)*1.0),.055,GOLD,sub=1)
done(p,'post',1)
# ---- 树、松树、椰子树、灌木、石头
def leaf(a,b):return lambda v:mix(lin(a),lin(b),(v.z-2.2)/4+.35*noise.noise(v*1.3))
p=P();p.cyl((0,0,0),(.12,0,2.6),.26,0x6e4a30,.16,n=8);p.cyl((.1,0,2),(.9,.2,3.3),.11,0x6e4a30,.06,n=6)
for c,r in(((0,0,4.2),1.7),((1.15,.3,3.7),1.15),((-1.1,-.3,3.6),1.2),((.2,-1.0,3.5),1.1),((-.2,1.0,3.7),1.15),((.3,.1,5.4),1.15)):p.ball(c,r,leaf(0x4f7a34,0xa8c454),(1,1,.86),2,.38)
done(p,'tree',2.2)
p=P();p.cyl((0,0,0),(0,0,1.4),.20,0x5d4030,n=8)
for i in range(6):
    r=1.75-i*.27;z=.9+i*.86;a0=len(p.bm.faces);p.cyl((0,0,z),(0,0,z+1.35),r,lambda v,z=z:mix(lin(0x24564a),lin(0x4c8a66),(v.z-z)/1.2),.05,n=11)
done(p,'pine',1.6)
p=P();p.cyl((0,0,0),(0,0,1.4),.20,0x5d4030,n=8)
for i in range(6):
    r=1.75-i*.27;z=.9+i*.86;p.cyl((0,0,z),(0,0,z+1.35),r,lambda v,z=z:mix(lin(0x2c5a5a),lin(0xf4f9ff),1.0 if v.z>z+.6 or (int(v.x*9)+int(v.y*7))%3 else .15),.05,n=11);p.cyl((0,0,z+.28),(0,0,z+1.42),r*.80,0xf2f8ff,.05,n=11)
done(p,'spine',1.6)
p=P();q=Vector((0,0,0))
for i in range(9):n2=q+Vector((.10+i*.025,0,.66));p.cyl(q,n2,.19-.008*i,0xa9835a if i%2 else 0x8f6c48,.17-.008*i,n=8);q=n2
for i in range(9):
    a=i/9*6.283+.2;d=Vector((math.cos(a),math.sin(a),0));s=Vector((-d.y,d.x,0));pr=None
    for j in range(7):
        t=j/6;c=q+d*(t*2.7)+Vector((0,0,.55*math.sin(t*2.4)-t*t*1.35));wd=.40*math.sin(min(1,t*1.15+.12)*3.0)+.02;cur=(c+s*wd-Vector((0,0,.16)),c,c-s*wd-Vector((0,0,.16)))
        if pr:
            for u in((0,1),(1,2)):col=lambda v,t=t:mix(lin(0x3f8a4a),lin(0xa9cc58),t);p.poly([pr[u[0]],pr[u[1]],cur[u[1]],cur[u[0]]],col);p.poly([cur[u[0]]-Vector((0,0,.02)),cur[u[1]]-Vector((0,0,.02)),pr[u[1]]-Vector((0,0,.02)),pr[u[0]]-Vector((0,0,.02))],col)
        pr=cur
for a in(0,2.1,4.2):p.ball(q+Vector((math.cos(a)*.2,math.sin(a)*.2,-.15)),.16,0x7a4e2c,sub=1)
done(p,'palm',1.2)
p=P()
for c,r in(((0,0,.4),.62),((.6,.1,.32),.46),((-.55,-.1,.34),.48),((.1,-.4,.3),.42)):p.ball(c,r,lambda v:mix(lin(0x42702f),lin(0x9cc04c),v.z*1.1+.3*noise.noise(v*4)),(1,1,.8),2 if r>.5 else 1,.3)
for i in range(12):
    a=random.random()*6.283;r=random.random()*.85;p.ball((math.cos(a)*r,math.sin(a)*r*.7,.62+.22*(1-r)+random.random()*.08),.075,[0xff6f8e,0xffd34a,0xffffff,0xf08030][i%4],sub=1)
done(p,'bush',.8)
p=P()
for c,r in(((0,0,.3),.9),((1.0,.3,.15),.55),((-.8,.2,.1),.5)):p.ball(c,r,lambda v:mix(lin(0x7c7468),lin(0xc4b8a4),v.z+.2),(1.1,.9,.8),2,.7)
done(p,'rock',.8)
# ---- 灯塔
p=P();p.cyl((0,0,0),(0,0,17),.28,0xc8ccd4,.16,n=8);p.box((0,-.2,17.6),(4.4,.4,2.2),DK,bev=.06)
for i in range(5):
    for j in range(2):p.cyl((-1.7+i*.85,-.42,17.1+j*.95),(-1.7+i*.85,-.5,17.1+j*.95),.34,0xfffbe8,n=12)
done(p,'lamp',1)
# ---- 马厩：木板墙、红屋顶、三个半截门
p=P();LW=13
p.box((0,3.2,1.7),(LW,6,3.4),lambda v:mix(lin(0x8a5432),lin(0xb9804e),(math.floor(v.x*2.2)%3)*.35+.2))
for i in range(int(LW*2.2)+1):p.box((-LW/2+i/2.2,.18,1.7),(.045,.05,3.4),0x5d3822)
for x in(-4.2,0,4.2):
    p.box((x,.12,1.45),(2.0,.12,2.9),0x2a1a14);p.box((x,.02,.62),(2.0,.14,1.24),0xb33a2a,bev=.03);p.box((x,-.07,.62),(1.9,.03,.14),W,Matrix.Rotation(.56,4,'Y'));p.box((x,-.07,.62),(1.9,.03,.14),W,Matrix.Rotation(-.56,4,'Y'));p.box((x,-.08,1.18),(2.1,.05,.14),W)
    for s in(-1,1):p.box((x+s*1.08,.0,1.5),(.18,.16,3.0),W,bev=.02)
    p.box((x,.0,3.0),(2.5,.18,.22),W,bev=.02);p.box((x,-.12,2.62),(.7,.05,.42),GOLD)
for s in(-1,1):
    a=Matrix.Rotation(.62*s,4,'X');p.box((0,3.2+s*2.15,4.75),(LW+1.4,5.3,.20),lambda v:mix(lin(0xa83226),lin(0xd05a3c),(math.floor(v.x*1.6)%2)*.6+.2),a)
    for i in range(23):p.box((-LW/2-.5+i*.64,3.2+s*2.13,4.88),(.07,5.3,.06),0x8a261c,a)
p.box((0,3.2,6.32),(LW+1.4,.5,.22),0x8a261c)
for s in(-1,1):p.poly([(s*LW/2,.2,3.4),(s*LW/2,6.2,3.4),(s*LW/2,3.2,5.7)][::s],0x9a6238)
p.box((3.6,1.4,6.4),(1.3,1.3,1.6),W,bev=.04);p.cyl((3.6,1.4,7.2),(3.6,1.4,8.2),1.15,0xb33a2a,.05,n=4,sm=False)
done(p,'barn',2)
# ---- 草垛、木桶、水槽
p=P()
def bale(c,r=0):
    m=Matrix.Rotation(r,4,'Z');p.box(c,(1.3,.7,.62),lambda v:mix(lin(0xb98a3a),lin(0xf0d078),.5+.9*noise.noise(v*Vector((3,3,17)) if False else Vector((v.x*3,v.y*3,v.z*17)))),m,.05)
    for s in(-.32,.32):p.box(Vector(c)+m@Vector((s,0,0)),(.05,.73,.65),0xc2402e,m)
bale((0,0,.31));bale((1.35,.1,.31),.1);bale((.65,.05,.94),-.12);done(p,'hay',.8)
p=P();p.cyl((0,0,0),(0,0,.62),.30,WOOD,.36,n=14)
for z in(.12,.48):p.cyl((0,0,z),(0,0,z+.06),.325+z*.09,0x8a8d94,n=14)
p.cyl((0,0,.60),(0,0,.625),.32,0xff8a2a,n=14)
for i in range(7):a=i*.9;p.cyl((math.cos(a)*.16,math.sin(a)*.16,.55),(math.cos(a)*.24,math.sin(a)*.24,.84),.05,0xff7a1f,.02,n=6);p.ball((math.cos(a)*.15,math.sin(a)*.15,.60),.07,0x5a9a3a,sub=1)
done(p,'pail',.5)
# ---- 观众：奶蛙模样，颜色在画面里换
p=P();sk=lambda v:lin(0xffffff);p.ball((0,0,.50),.32,sk,(1,.86,1.25),1);p.ball((0,0,1.02),.28,0xf6d060,(1,.92,.98),2)
for s in(-1,1):p.ball((s*.13,-.21,1.10),.062,0x7fae72,(1,.4,1),1);p.ball((s*.13,-.232,1.10),.036,0x0a0a0a,(1,.4,1),1)
done(p,'fan',.4,False)
open(HERE+'/propsmesh.js','w').write('window.PROPS='+json.dumps(OUT,separators=(',',':'))+';');print(os.path.getsize(HERE+'/propsmesh.js')//1024,'KB')
