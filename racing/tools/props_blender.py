"""赛场物件第二版（1.1.0 全部重捏）：Blender 捏 → 暗部烘进顶点色 → propsmesh.js。 PYTHONPATH=/tmp/bl python3 tools/props_blender.py
Blender z 朝上，导出换成 y 朝上；每件立在原点，正面朝 -y（导出后 +z）。看图：python3 tools/props_blender.py look"""
import sys,os;sys.path.insert(0,'/tmp/bl')
import bpy,bmesh,math,random,json,base64,numpy as np
from mathutils import Vector,Matrix,noise
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));LOOK='look' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;w=bpy.data.worlds.new('w');S.world=w
lin=lambda h:[((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in(h>>16&255,h>>8&255,h&255)]
mix=lambda a,b,t:[x+(y-x)*max(0,min(1,t)) for x,y in zip(a,b)]
random.seed(5);OUT={};RX=lambda a:Matrix.Rotation(a,4,'X');RY=lambda a:Matrix.Rotation(a,4,'Y');RZ=lambda a:Matrix.Rotation(a,4,'Z')
nz=lambda v,s=1:noise.noise(v*s)
def grain(a,b,s=(2,2,14)):return lambda v,a=lin(a),b=lin(b):mix(a,b,.5+.8*noise.noise(Vector((v.x*s[0],v.y*s[1],v.z*s[2]))))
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
    def cyl(s,a,b,r,col,r2=None,n=8,sm=True,cap=True):
        a=Vector(a);b=Vector(b);d=b-a;m=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4();fs=s.new(lambda:bmesh.ops.create_cone(s.bm,cap_ends=cap,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,matrix=m));s.put(fs,col,False)
        if sm:
            for q in fs:q.smooth=len(q.verts)==4
    def ball(s,c,r,col,sc=(1,1,1),sub=2,rough=0,fr=1.7):
        def f():
            v=bmesh.ops.create_icosphere(s.bm,subdivisions=sub,radius=1)['verts']
            for q in v:k=1+rough*noise.noise(q.co*fr+Vector(c));q.co=Vector((q.co.x*r*sc[0]*k,q.co.y*r*sc[1]*k,q.co.z*r*sc[2]*k))+Vector(c)
        s.put(s.new(f),col,True)
    def poly(s,vs,col,two=0):
        s.put(s.new(lambda:s.bm.faces.new([s.bm.verts.new(v) for v in vs])),col)
        if two:s.put(s.new(lambda:s.bm.faces.new([s.bm.verts.new(v) for v in vs[::-1]])),col)
    def lathe(s,prof,n,col,at=(0,0,0),sm=True):
        def f():
            R=[[s.bm.verts.new((at[0]+math.cos(i/n*math.tau)*r,at[1]+math.sin(i/n*math.tau)*r,at[2]+z)) for i in range(n)] for r,z in prof]
            for a,b in zip(R,R[1:]):
                for i in range(n):s.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
        s.put(s.new(f),col,sm)
    def sweep(s,pts,r,col,n=6):
        for a,b in zip(pts,pts[1:]):s.cyl(a,b,r,col,n=n,cap=False)
def done(p,name,ao=1.6,ground=True,size=40):
    bm=p.bm;bm.normal_update();me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);S.collection.objects.link(o);A=me.color_attributes.new('AO','FLOAT_COLOR','CORNER');me.color_attributes.active_color=A;g=None;w.light_settings.distance=ao
    if ground:bpy.ops.mesh.primitive_plane_add(size=size);g=bpy.context.object;g.location.z=-.01
    mt=bpy.data.materials.new('m');me.materials.append(mt)
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS');me.calc_loop_triangles();C=me.color_attributes['Col'].data;A=me.color_attributes['AO'].data;N=me.corner_normals;key={};V=[];Nn=[];Cc=[];I=[]
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.loops[l].vertex_index;co=me.vertices[v].co;n=N[l].vector;a=A[l].color[0];k0=.30+.70*min(1,a*1.06);c=[x*(k0**(1.0+.25*i)) for i,x in zip((-.3,.0,.2),C[l].color[:3])];k=(v,round(n.x,1),round(n.y,1),round(n.z,1),round(c[0],2),round(c[1],2),round(c[2],2))
            if k not in key:key[k]=len(V);V.append((co.x,co.z,-co.y));Nn.append((n.x,n.z,-n.y));Cc.append(c)
            I.append(key[k])
    V=np.array(V);sc=float(abs(V).max());b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();assert len(V)<65536,name;OUT[name]={'s':round(sc,4),'p':b((V/sc*32767).round(),'<i2'),'n':b((np.array(Nn)*127).round(),'i1'),'c':b((np.clip(np.array(Cc),0,1)**(1/2.2)*255).round(),'u1'),'i':b(np.array(I),'<u2')};print(name,len(V),len(I)//3,flush=True);bpy.data.objects.remove(o)
    if g:bpy.data.objects.remove(g)
W=0xf6f1e8;RED=0xc4382b;GOLD=0xe8b53a;WOOD=0x9a6238;DK=0x34333c;GREEN=0x1f5a48;STONE=0xd8cfbf
# ======== 看台一段 24 米：砖基座、九排座椅带扶手过道、二层包厢玻璃、钢桁架大屋顶
p=P();L=24
p.box((0,-.35,.55),(L,.9,1.1),grain(0xb0705a,0xc88a70,(3,3,9)))
for i in range(12):
    x=-L/2+1+i*2;p.box((x,-.82,.55),(1.72,.06,.80),0xe6ddcc,bev=.03);p.box((x,-.86,.55),(1.46,.04,.56),[GREEN,RED,0x2b4f8c][i%3])
p.box((0,-.36,1.16),(L,1.05,.14),W,bev=.03)
for i in range(9):p.box((0,1.0+i*1.25,.4+i*.31),(L,1.26,.80+i*.62),lambda v,i=i:mix(lin(0xcfc6b8),lin(0xb4aca2),.5+.5*nz(v,1.3)))
for i in range(9):
    for q in range(3):
        x0=-L/2+.9+q*7.9
        for k in range(8):
            if k==7 :continue
            x=x0+k*.96;z=.80+i*.62;c=[0x2f6fb4,0xe05a3a,0xf0c03a][q];p.box((x,1.18+i*1.25,z+.30),(.74,.46,.10),c);p.box((x,1.42+i*1.25,z+.56),(.74,.09,.50),c,RX(-.16))
for q in range(2):
    x=-L/2+8.1+q*7.9
    for i in range(9):p.box((x,.98+i*1.25-.35,.55+i*.62+.35),(.9,.36,.22),0xe8dcc0)
    p.cyl((x,.4,1.5),(x,11,6.65),.035,0xd8dce4,n=5)
for k in range(9):x=-L/2+k*3;p.cyl((x,-.72,1.2),(x,-.72,2.05),.04,0xe4e6ea,n=6)
for zz in(1.55,2.05):p.cyl((-L/2,-.72,zz),(L/2,-.72,zz),.035,0xe4e6ea,n=6)
# 包厢
p.box((0,14.0,4.6),(L,3.6,9.2),grain(0xe2d8c8,0xf0e8da,(1,1,2)));p.box((0,12.1,6.35),(L,.5,.30),W);p.box((0,12.12,9.35),(L,.6,.34),W)
for k in range(8):
    x=-L/2+1.5+k*3;p.box((x,12.16,7.85),(2.6,.10,2.55),lambda v:mix(lin(0x5c8aa8),lin(0xbfe0ee),(v.z-6.6)/2.6+.25*math.sin(v.x*2.2)));p.box((x,12.08,7.85),(.07,.12,2.6),W);p.box((x,12.08,8.35),(2.6,.12,.07),W)
    p.box((x+1.5,12.05,7.85),(.34,.34,2.9),W,bev=.04)
p.box((0,11.55,6.45),(L,.9,.12),0xc9c0b0)
for k in range(17):x=-L/2+k*1.5;p.cyl((x,11.15,6.5),(x,11.15,7.2),.025,0xe4e6ea,n=5)
p.cyl((-L/2,11.15,7.2),(L/2,11.15,7.2),.035,0xe4e6ea,n=6)
for k in range(12):x=-L/2+1+k*2;p.box((x,12.02,9.36),(1.5,.06,.20),[RED,GOLD][k%2])
# 屋顶桁架
yy=lambda t:-2.4+t*18.0;zz=lambda t:14.6+1.5*math.sin(t*2.6+.25)
for k in range(5):
    x=-L/2+2.4+k*4.8;p.cyl((x,12.4,9.4),(x,12.4,15.6),.17,W,n=8);p.cyl((x,12.2,10.5),(x,5.2,15.2),.10,W,n=6);n=9
    for j in range(n):
        a=j/n;b=(j+1)/n;p.cyl((x,yy(a),zz(a)-.95),(x,yy(b),zz(b)-.95),.065,W,n=5,cap=False);p.cyl((x,yy(a),zz(a)-.95),(x,yy(b),zz(b)-.12),.035,0xdfe2e6,n=4,cap=False)
        p.cyl((x,yy(b),zz(b)-.95),(x,yy(b),zz(b)-.1),.035,0xdfe2e6,n=4,cap=False)
for q in(.02,.35,.68,.98):p.cyl((-L/2,yy(q),zz(q)-.16),(L/2,yy(q),zz(q)-.16),.07,W,n=6)
n=16;m=24
for j in range(n):
    a=j/n;b=(j+1)/n
    for k in range(m):
        x=-L/2+k;c=0xc9402f if (k//2)%2 else 0xf4eee2;p.poly([(x,yy(a),zz(a)),(x+1,yy(a),zz(a)),(x+1,yy(b),zz(b)),(x,yy(b),zz(b))],c)
    p.poly([(-L/2,yy(b),zz(b)-.10),(L/2,yy(b),zz(b)-.10),(L/2,yy(a),zz(a)-.10),(-L/2,yy(a),zz(a)-.10)],0xe4dccd)
for k in range(24):x=-L/2+.5+k;y0=yy(0)-.03;z0=zz(0);p.poly([(x-.5,y0,z0),(x-.5,y0,z0-.5),(x-.25,y0,z0-.78),(x+.25,y0,z0-.78),(x+.5,y0,z0-.5),(x+.5,y0,z0)],0xc9402f if (k//2)%2 else 0xf4eee2,1)
p.cyl((-L/2,yy(0),zz(0)),(L/2,yy(0),zz(0)),.07,GOLD,n=6)
for k in range(5):
    x=-L/2+k*6;y0=1.0;z0=zz(.19);p.cyl((x,y0,z0-.2),(x,y0,z0+3.6),.055,W,n=6);p.ball((x,y0,z0+3.68),.11,GOLD,sub=1);c=[RED,GOLD,0x2f6fb4][k%3]
    pr=None
    for j in range(7):
        t=j/6;q=(Vector((x+t*2.1,y0+.16*math.sin(t*5),z0+3.5-t*.12)),Vector((x+t*2.1,y0+.16*math.sin(t*5),z0+2.35+t*.10)))
        if pr:p.poly([pr[1],q[1],q[0],pr[0]],c,1)
        pr=q
for k in range(8):x=-L/2+1.5+k*3;p.box((x,3.0,zz(.30)-1.15),(.9,.35,.22),0xfff6d8)
done(p,'stand',3.2)
# ======== 闸箱
p=P();st=1.35;x0=-st*5;pad=lambda c:grain(c,mix_h(c),(3,3,3))
def mix_h(c):return (min(255,(c>>16&255)+26)<<16)|(min(255,(c>>8&255)+26)<<8)|min(255,(c&255)+30)
for i in range(11):
    x=x0+i*st;c=0x1d4a84
    for q in range(3):p.box((x,.05+q*1.02,1.35),(.22,.98,1.55),grain(c,mix_h(c),(4,4,4)),bev=.07)
    p.box((x,1.07,2.24),(.12,3.2,.16),W,bev=.02)
    for yy_ in(-.62,2.9):p.box((x,yy_,1.5),(.17,.17,3.0),W,bev=.03);p.box((x,yy_,.12),(.34,.34,.24),DK,bev=.04)
    p.box((x,-.78,1.2),(.20,.20,1.3),GOLD,bev=.06);p.cyl((x,-.62,3.0),(x,2.9,3.0),.05,W,n=6);p.box((x,1.1,.42),(.09,3.4,.09),0xb8bcc4)
p.box((0,-.62,3.30),(st*10+.6,.62,.84),RED,bev=.08);p.box((0,-.95,3.62),(st*10+.2,.05,.09),GOLD);p.box((0,-.95,2.98),(st*10+.2,.05,.09),GOLD);p.box((0,-.62,3.78),(st*10+.8,.80,.12),W,bev=.03);p.box((0,2.9,3.1),(st*10+.4,.26,.34),W,bev=.04)
for i in range(10):x=x0+st*(i+.5);p.box((x,-.96,3.30),(.62,.06,.56),W,bev=.02);p.cyl((x,-.62,3.84),(x,-.62,3.98),.07,0xff5a3a,n=8);p.box((x,1.9,2.85),(1.0,.05,.05),0xb8bcc4)
for i in range(21):p.cyl((x0+i*st/2,-.62,3.84),(x0+i*st/2+.001,2.9,3.27),.022,0xc9ccd2,n=4)
for s in(-1,1):
    X=s*(st*5+.62);p.box((X,1.1,.75),(.24,3.6,.26),DK,bev=.05);p.box((X-s*.2,1.1,.75),(.5,.2,.2),DK)
    for y in(-.1,2.3):
        p.cyl((X-.02,y,.52),(X+s*.34,y,.52),.52,0x232328,n=22);p.cyl((X+s*.33,y,.52),(X+s*.37,y,.52),.27,0xc9ccd2,n=16);p.cyl((X+s*.36,y,.52),(X+s*.40,y,.52),.09,GOLD,n=10)
        for a in range(6):p.cyl((X+s*.37,y+math.cos(a*1.047)*.18,.52+math.sin(a*1.047)*.18),(X+s*.39,y+math.cos(a*1.047)*.18,.52+math.sin(a*1.047)*.18),.03,DK,n=6)
p.box((-x0+.9,1.0,1.2),(.5,1.3,.8),0xe8b53a,bev=.08)
done(p,'gate',1.2)
# ======== 闸门半扇
p=P();p.box((.31,0,0),(.60,.10,1.30),W,bev=.04);p.box((.31,-.062,0),(.48,.03,1.06),RED,bev=.02);p.box((.31,-.08,0),(.50,.025,.09),W,RY(1.05));p.box((.31,-.08,0),(.50,.025,.09),W,RY(-1.05))
for z in(-.5,.5):p.cyl((.02,-.02,z),(.02,.02,z),.05,0x8a8d94,n=8)
done(p,'door',.4,False)
# ======== 终点柱 + 照相塔
p=P();p.box((0,0,.10),(2.0,2.0,.20),STONE,bev=.06);p.box((0,0,.42),(1.35,1.35,.46),grain(0xc9bda8,0xe2d8c4,(2,2,4)),bev=.08);p.lathe([(.44,.65),(.36,.75),(.24,.86),(.20,1.0),(.185,1.1)],16,W)
for k in range(9):p.cyl((0,0,1.0+k*.72),(0,0,1.72+k*.72),.178,RED if k%2 else W,n=16)
p.lathe([(.18,7.4),(.34,7.5),(.42,7.62),(.34,7.72),(.20,7.78),(.14,7.95)],18,GOLD)
p.cyl((0,-.15,9.25),(0,.15,9.25),1.36,W,n=40);p.cyl((0,-.19,9.25),(0,.19,9.25),1.20,RED,n=40);p.cyl((0,-.22,9.25),(0,.22,9.25),.86,W,n=36);p.cyl((0,-.25,9.25),(0,.25,9.25),.40,RED,n=28)
for a in range(28):t=a/28*math.tau;p.ball((math.cos(t)*1.28,-.17,9.25+math.sin(t)*1.28),.058,0xfff0b0,sub=1);p.ball((math.cos(t)*1.28,.17,9.25+math.sin(t)*1.28),.058,0xfff0b0,sub=1)
p.lathe([(.0,11.15),(.16,11.0),(.10,10.85),(.18,10.7),(.12,10.58)],10,GOLD)
for a in range(16):t=a/16*math.tau;p.ball((math.cos(t)*1.15,math.sin(t)*1.15,.18),.20,[0xff6f8e,0xffd34a,0xffffff][a%3],(1,1,.8),1,.3);p.ball((math.cos(t+.2)*1.2,math.sin(t+.2)*1.2,.10),.18,0x4f8a3a,(1,1,.7),1,.3)
done(p,'post',1.1)
# ======== 树：树干分叉，叶团一簇簇（带明暗），底下暗上头亮
def lf(a,b,z0,h):return lambda v:mix(lin(a),lin(b),(v.z-z0)/h+.42*noise.noise(v*1.9)+.18*noise.noise(v*5.5))
def clump(p,C,a,b,z0,h,sub=2):
    for c,r in C:p.ball(c,r,lf(a,b,z0,h),(1,1,.80),sub,.55,2.6)
def trunk(p,pts,r,c=0x6a4a34):
    for (a,b),r0,r1 in zip(zip(pts,pts[1:]),r,r[1:]):p.cyl(a,b,r0,grain(c,0x8a6448,(6,6,2)),r1,n=8,cap=False)
p=P();trunk(p,[(0,0,-.05),(.03,0,.35),(.10,.03,1.5),(.06,0,2.7),(.1,0,3.9)],[.46,.27,.21,.17,.09])
for a,l in((0,1.6),(2.2,1.5),(4.1,1.55),(5.3,1.2)):trunk(p,[(.07,0,2.3),(.07+math.cos(a)*l*.5,math.sin(a)*l*.5,2.95),(.07+math.cos(a)*l,math.sin(a)*l,3.35)],[.12,.08,.04])
C=[((0,0,5.2),1.35),((.1,0,4.1),1.55)]
for i in range(7):a=i/7*math.tau;C.append(((math.cos(a)*1.45,math.sin(a)*1.45,3.75+.35*math.sin(i*2.3)),.88+.12*math.sin(i*3.1)))
for i in range(4):a=i/4*math.tau+.5;C.append(((math.cos(a)*.95,math.sin(a)*.95,4.95+.2*math.sin(i*2)),.80))
clump(p,C,0x3c6a2c,0xb4d060,2.7,3.6,2);done(p,'tree',2.0)
p=P();trunk(p,[(0,0,-.05),(0,0,1.0),(.05,0,4.6)],[.26,.17,.03],0x5a3f2c)
def tier(p,snow):
    for i in range(8):
        r=1.75*(1-i/8.6)**.9;z=.75+i*.62;nn=9;vs=[]
        for k in range(nn*2):a=k/(nn*2)*math.tau+i*.37;rr=r*(1 if k%2==0 else .66);vs.append((math.cos(a)*rr,math.sin(a)*rr,z-(.24 if k%2==0 else .02)))
        tp=(0,0,z+.92)
        for k in range(nn*2):
            a,b=vs[k],vs[(k+1)%(nn*2)];f=(lambda v,z=z:mix(lin(0x1f4c3e),lin(0x5a9a68),(v.z-z+.25)/1.0+.3*nz(v,3)));
            if snow:f=lambda v,z=z,r=r:mix(lin(0x2f5c58),lin(0xf6faff),(v.z-z+.30)/.42+.25*nz(v,3))
            p.poly([a,b,tp],f);p.poly([b,a,(0,0,z-.02)],0x17382e if not snow else 0x244a48)
tier(p,0);done(p,'pine',1.4)
p=P();trunk(p,[(0,0,-.05),(0,0,1.0),(.05,0,4.6)],[.26,.17,.03],0x5a3f2c);tier(p,1);p.ball((0,0,.02),.7,0xf4f8fd,(1,1,.25),2,.3);done(p,'spine',1.4)
p=P();q=Vector((0,0,-.05));K=11
for i in range(K):
    n2=q+Vector((.05+i*.026,0,.60));r=.21-.0085*i;p.cyl(q,n2,r*1.12,grain(0x8f6c48,0xb8946a,(5,5,9)),r*.92,n=10);q=n2
def frond(p,o,a,l,drop,tw=0):
    d=Vector((math.cos(a),math.sin(a),0));s=Vector((-d.y,d.x,0));pr=None;N=9
    for j in range(N+1):
        t=j/N;c=o+d*(t*l)+Vector((0,0,.62*math.sin(t*2.3)-t*t*drop));wd=.52*math.sin(min(1,t*1.08+.10)*math.pi)**.8+.01;dr=Vector((0,0,.42*wd));cur=(c+s*wd-dr,c,c-s*wd-dr)
        if pr:
            col=lambda v,t=t:mix(lin(0x2f7a40),lin(0xb4d460),t*.8+.35*nz(v,4))
            for u in(0,1):
                A,B_,C_,D_=pr[u],pr[u+1],cur[u+1],cur[u];m=(A+B_)/2
                # 叶子裂成条
                if u==0:p.poly([A.lerp(D_,.28),B_,C_,D_],col,1)
                else:p.poly([A,B_.lerp(C_,.28),C_,D_],col,1)
        pr=cur
for i in range(10):frond(p,q,i/10*math.tau+.2,2.5+.35*math.sin(i*2.1),1.25+.25*math.sin(i*1.7))
for i in range(5):frond(p,q+Vector((0,0,.1)),i/5*math.tau+.5,1.7,.35)
for a in(0,1.6,3.1,4.6):p.ball(q+Vector((math.cos(a)*.22,math.sin(a)*.22,-.16)),.17,grain(0x6a4226,0x94623a),sub=2)
done(p,'palm',1.3)
# ======== 花丛、石头、草簇、芦苇
p=P();clump(p,[((0,0,.40),.58),((.58,.1,.30),.44),((-.54,-.1,.32),.46),((.1,-.42,.28),.40),((-.15,.42,.30),.40)],0x2f5a26,0x9cc850,.0,.95,2)
for i in range(11):
    a=i*2.4;r=.18+.62*math.sqrt(i/11);x=math.cos(a)*r;y=math.sin(a)*r*.75;z=.80-.42*r*r+.05*math.sin(i*3);c=[0xff5f86,0xffd34a,0xffffff,0xf07a3a][i%4]
    for k in range(3):t=k*2.094;p.ball((x+math.cos(t)*.050,y+math.sin(t)*.055,z),.055,c,(1,1,.55),0)
    p.ball((x,y,z+.02),.032,0xf6b42a,sub=0)
done(p,'bush',.7)
p=P()
for c,r in(((0,0,.32),.92),((1.05,.3,.18),.56),((-.85,.2,.14),.50),((.3,-.7,.10),.36)):p.ball(c,r,lambda v:mix(lin(0x766e64),lin(0xcfc3ae),v.z*.8+.15+.5*nz(v,3.5)),(1.15,.92,.78),2,.95,1.4)
done(p,'rock',.8)
p=P()
for i in range(13):
    a=i*2.4;r=.10*math.sqrt(i);h=.26+.16*random.random();d=Vector((math.cos(a),math.sin(a),0));o=d*r*.5;s=Vector((-d.y,d.x,0))*.022;t=o+d*(.10+.10*random.random())+Vector((0,0,h));m=o+d*.03+Vector((0,0,h*.55));g=lambda v:mix(lin(0x4a7a2c),lin(0xc8dc74),v.z/.40);p.poly([o-s,o+s,m+s*.8,m-s*.8],g,1);p.poly([m-s*.8,m+s*.8,t],g,1)
done(p,'tuft',.3)
# ======== 灯塔
p=P();p.box((0,0,.25),(1.1,1.1,.5),0xc9c4bb,bev=.08)
for s in((-1,-1),(1,-1),(1,1),(-1,1)):p.cyl((s[0]*.42,s[1]*.42,.5),(s[0]*.16,s[1]*.16,16.6),.055,0xd4d8e0,n=6)
for i in range(11):
    z0=.5+i*1.46;z1=z0+1.46;r=lambda z:.42-.26*(z-.5)/16.1
    for q in range(4):a=[(-1,-1),(1,-1),(1,1),(-1,1)][q];b=[(-1,-1),(1,-1),(1,1),(-1,1)][(q+1)%4];p.cyl((a[0]*r(z0),a[1]*r(z0),z0),(b[0]*r(z1),b[1]*r(z1),z1),.024,0xb8bec8,n=4,cap=False)
p.box((0,-.1,17.3),(4.9,.26,2.7),DK,bev=.06);p.box((0,.5,16.0),(3.2,1.3,.10),0x8a8f98)
for i in range(5):
    for j in range(3):x=-1.9+i*.95;z=16.45+j*.86;p.cyl((x,-.22,z),(x,-.42,z),.37,0x9aa0aa,.40,n=14);p.cyl((x,-.40,z),(x,-.44,z),.34,0xfffbe8,n=14)
done(p,'lamp',1)
# ======== 栏杆一节 3.2 米（圆管扶手、弯脖立柱）
p=P();p.cyl((-1.6,0,1.12),(1.6,0,1.12),.062,W,n=10,cap=False);p.cyl((-1.6,-.02,.72),(1.6,-.02,.72),.026,W,n=6,cap=False)
pts=[(-1.6,.34,-.02),(-1.6,.33,.62),(-1.6,.24,.92),(-1.6,.06,1.10)];p.sweep(pts,.040,W,7);p.ball((-1.6,0,1.12),.085,W,sub=1);p.cyl((-1.6,.34,-.02),(-1.6,.34,.05),.10,0xc4c4c4,n=8)
done(p,'rail',.5)
# ======== 广告牌一节 6 米、树篱一节 4 米
p=P();p.box((0,0,.56),(5.9,.14,.92),W,bev=.03);p.box((0,-.085,.56),(5.7,.03,.76),0x2b4f8c)
for x in(-2.2,2.2):p.box((x,.28,.30),(.10,.62,.10),DK,RX(.7))
done(p,'board',.5)
p=P()
def hed():
    r=bmesh.ops.create_cube(p.bm,size=1,matrix=Matrix.Translation((0,0,.52))@Matrix.Diagonal((4,.9,1.0,1)));bmesh.ops.subdivide_edges(p.bm,edges=list(p.bm.edges),cuts=7,use_grid_fill=True)
    for v in p.bm.verts:
        d=noise.noise_vector(v.co*4.3)*.085;v.co+=Vector((d.x*(abs(v.co.x)<1.98),d.y,d.z*(v.co.z>.1)))
p.put(p.new(hed),lambda v:mix(lin(0x2f5a28),lin(0x8fbc4e),v.z*.7+.55*nz(v,6)),False);done(p,'hedge',.7)
# ======== 热气球
p=P();n=24;prof=[(.0,8.6),(1.2,8.45),(2.4,7.9),(3.2,7.0),(3.5,5.9),(3.3,4.8),(2.6,3.6),(1.7,2.6),(.9,1.95),(.62,1.75)]
def bal():
    R=[[p.bm.verts.new((math.cos(i/n*math.tau)*r*(1+.035*math.cos(i*math.pi)),math.sin(i/n*math.tau)*r*(1+.035*math.cos(i*math.pi)),z)) for i in range(n)] for r,z in prof]
    for a,b in zip(R,R[1:]):
        for i in range(n):p.bm.faces.new((b[i],b[(i+1)%n],a[(i+1)%n],a[i]))
fs=p.new(bal);CC=[0xe2503c,0xfff2d8,0xf2b430,0xfff2d8]
for q in fs:
    c=q.calc_center_median();k=int((math.atan2(c.y,c.x)/math.tau*n)%n);col=lin(CC[(k//2)%4]) if not 4.9<c.z<6.4 else lin([0x2f6fb4,0xfff2d8][(k//2)%2]);p.put([q],lambda v,col=col:col,True)
for a in range(4):t=a*math.pi/2+.78;p.cyl((math.cos(t)*.42,math.sin(t)*.42,.75),(math.cos(t)*.66,math.sin(t)*.66,1.85),.018,0x5a4030,n=4)
p.box((0,0,.38),(.92,.92,.74),grain(0x9a6c3a,0xd0a060,(5,5,24)),bev=.10);p.box((0,0,.76),(1.0,1.0,.09),0x5a3420,bev=.04);p.ball((.12,0,1.05),.20,0xf6d060,sub=2);p.cyl((0,0,1.35),(0,0,1.62),.06,0xc9ccd2,n=8)
done(p,'balloon',1.5,False)
# ======== 马厩：木板一条条、瓦屋顶、半截门、马头窗、风向标、灯
p=P();LW=14;D=6.4;H=3.5
for i in range(40):x=-LW/2+.175+i*.35;p.box((x,0,H/2),(.33,.12,H),grain(0x8a4f30,0xba7c4c,(9,3,2.2)))
p.box((0,D/2+.1,H/2),(LW-.1,D,H-.05),0x6a3f28);
for s in(-1,1):
    for i in range(18):y=.18+i*.35;p.box((s*LW/2,y,H/2+max(0,1.0-abs(y-3.2)/3.2)*1.25),(.12,.33,H+max(0,1.0-abs(y-3.2)/3.2)*2.5),grain(0x8a4f30,0xba7c4c,(3,9,2.2)))
p.box((0,-.05,.18),(LW+.2,.22,.36),grain(0xa89c8c,0xcabfae,(4,4,4)),bev=.03)
for x in(-4.6,0,4.6):
    p.box((x,-.02,1.50),(2.15,.16,2.95),0x1c110d)
    p.box((x,-.10,.68),(2.12,.12,1.30),RED,bev=.02)
    for i in range(6):p.box((x-.88+i*.352,-.165,.68),(.03,.02,1.22),0x8a241a)
    for a in(.55,-.55):p.box((x,-.18,.68),(2.25,.04,.15),W,RY(a))
    p.box((x,-.18,1.27),(2.16,.06,.15),W);p.box((x,-.18,.09),(2.16,.06,.15),W)
    for s in(-1,1):p.box((x+s*1.16,-.08,1.55),(.20,.22,3.1),W,bev=.03);p.box((x+s*1.62,-.12,2.2),(.75,.08,1.35),0x7a2a1e,bev=.02);p.box((x+s*1.62,-.17,2.2),(.62,.03,.12),W,RY(.9*s))
    p.box((x,-.08,3.12),(2.75,.24,.24),W,bev=.03);p.box((x,-.22,2.72),(.95,.06,.40),GOLD,bev=.03);p.box((x,-.255,2.72),(.80,.02,.27),0x3a2218)
    p.sweep([(x+1.45,-.10,2.86),(x+1.45,-.42,2.98),(x+1.45,-.52,2.84)],.022,DK,5);p.cyl((x+1.45,-.52,2.55),(x+1.45,-.52,2.82),.10,0xffe9a0,.075,n=8);p.cyl((x+1.45,-.52,2.82),(x+1.45,-.52,2.90),.13,DK,.04,n=8)
for s in(-1,1):
    ang=-.64*s;m=RX(ang)
    for r in range(9):
        t=(r+.5)/9;y=3.2+s*(4.05*(1-t));z=H-.42+3.05*t*.98
        for c in range(30):
            x=-LW/2-.85+c*.535;p.box((x+(.26 if r%2 else 0),y,z+.06),(.52,.60,.055),lambda v,q=(r*7+c*3)%5:mix(lin(0x9a2f24),lin(0xd4644a),q/5+.25*nz(v,3)),m@RX(.10*s))
    p.box((0,3.2+s*2.15,H+1.02),(LW+1.5,5.1,.10),0x5a241c,m)
    for X in(-1,1):p.box((X*(LW/2+.80),3.2+s*2.15,H+1.10),(.14,5.2,.30),W,m)
p.box((0,3.2,H+2.72),(LW+1.7,.42,.18),0x8a261c,bev=.05)
p.box((-3.4,3.2,H+3.2),(1.7,1.7,1.5),W,bev=.04)
for a in(0,1):p.box((-3.4,2.32,H+3.3),(1.0,.06,.9),0x5a3a28);[p.box((-3.4,2.27,H+2.95+i*.18),(1.0,.05,.10),0xe8dfd0,RX(.5)) for i in range(5)]
p.cyl((-3.4,3.2,H+3.95),(-3.4,3.2,H+5.2),1.45,0x9a2f24,.05,n=4,sm=False);p.cyl((-3.4,3.2,H+5.1),(-3.4,3.2,H+6.3),.035,DK,n=6);p.box((-3.4,3.2,H+5.75),(1.1,.04,.05),DK);p.ball((-3.05,3.2,H+6.45),.17,GOLD,(1.6,.3,.8),1);p.ball((-3.45,3.2,H+6.42),.26,GOLD,(1.5,.25,.7),1)
for i in range(3):p.box((5.9+i*.05,-.9,.22+i*.30),(1.2,.6,.28),grain(0xc09038,0xf2d67c,(3,3,20)),RZ(.1*i),.04)
done(p,'barn',2)
# ======== 草垛、胡萝卜桶、水槽
p=P()
def bale(c,r=0):
    m=RZ(r);p.box(c,(1.35,.74,.64),lambda v:mix(lin(0xb08030),lin(0xf6dc84),.5+.9*noise.noise(Vector((v.x*4,v.y*4,v.z*26)))),m,.06)
    for s in(-.34,.34):p.box(Vector(c)+m@Vector((s,0,0)),(.045,.77,.67),0xc2402e,m)
    for i in range(16):a=random.random()*6.28;o=Vector(c)+m@Vector((random.uniform(-.65,.65),-.38,random.uniform(-.28,.28)));p.cyl(o,o+Vector((random.uniform(-.1,.1),-.12,random.uniform(-.06,.1))),.007,0xf0d070,n=3)
bale((0,0,.32));bale((1.42,.12,.32),.1);bale((.68,.05,.97),-.14);done(p,'hay',.8)
p=P();n=14
for i in range(n):a=i/n*math.tau;p.box((math.cos(a)*.335,math.sin(a)*.335,.33),(.05,.145,.66),grain(0x8a5832,0xb8804c,(6,6,5)),RZ(a),.01)
for z in(.12,.52):p.lathe([(.372,z-.035),(.378,z),(.372,z+.035)],18,0x8a8d94)
p.cyl((0,0,.55),(0,0,.58),.31,0x6a3f24,n=14)
for i in range(11):
    a=i*2.4;r=.055*math.sqrt(i)*1.2;b=Vector((math.cos(a)*r,math.sin(a)*r,.52));t=b+Vector((math.cos(a)*.10,math.sin(a)*.10,.30));p.cyl(b,t,.030,grain(0xf0701a,0xff9a3c,(4,4,40)),.062,n=8)
    for k in range(4):p.cyl(t,t+Vector((math.cos(a+k)*.09,math.sin(a+k)*.09,.17+.04*k)),.014,0x5aa03a,.003,n=4)
p.sweep([(math.cos(t)*.36,0,.64+math.sin(t)*.36) for t in [i/10*math.pi for i in range(11)]],.013,0xb8bcc4,5);done(p,'pail',.5)
p=P();p.box((0,0,.42),(2.6,.9,.10),0x7a5030);
for s in(-1,1):p.box((0,s*.42,.62),(2.6,.09,.46),grain(0x8a5832,0xb8804c,(2,6,6)),bev=.02);p.box((s*1.27,0,.62),(.09,.9,.46),grain(0x8a5832,0xb8804c,(6,2,6)),bev=.02);p.box((s*1.0,0,.20),(.14,.8,.40),0x6a4228)
p.box((0,0,.72),(2.46,.76,.03),0x7fc4dc);done(p,'trough',.7)
# ======== 观众：三种（站着、举手、戴帽），颜色在画面里换（白的部分）
wt=lambda v:lin(0xffffff)
def fan(k):
    p=P();p.ball((0,0,.48),.33,wt,(1,.88,1.28),2);p.ball((0,0,1.03),.275,0xf6d060,(1,.94,1.0),2)
    for s in(-1,1):
        p.ball((s*.13,-.222,1.10),.060,0x7fae72,(1,.45,1),1);p.ball((s*.13,-.244,1.10),.034,0x0a0a0a,(1,.4,1),1)
        if k==1:p.cyl((s*.28,0,.72),(s*.46,-.05,1.22),.075,wt,.055,n=6);p.ball((s*.48,-.05,1.28),.075,0x6b5a34,sub=1)
        else:p.cyl((s*.27,-.02,.74),(s*.34,-.20,.52),.075,wt,.055,n=6);p.ball((s*.33,-.23,.50),.07,0x6b5a34,sub=1)
    p.box((0,-.262,.985),(.12,.02,.012),0x4a2c14)
    if k==2:p.lathe([(.0,1.40),(.12,1.385),(.18,1.30),(.20,1.20)],10,0xf4efe6);p.lathe([(.34,1.19),(.20,1.215),(.0,1.215)],12,0xf4efe6);p.lathe([(.0,1.185),(.34,1.188)],12,0xd8d0c0)
    if k==1:p.box((0,-.05,1.52),(.86,.03,.34),RED,bev=.0);p.box((0,-.07,1.52),(.66,.01,.10),W)
    done(p,'fan%d'%k if k else 'fan',.35,False)
for k in range(3):fan(k)
open(HERE+'/propsmesh.js','w').write('window.PROPS='+json.dumps(OUT,separators=(',',':'))+';');print(os.path.getsize(HERE+'/propsmesh.js')//1024,'KB')
