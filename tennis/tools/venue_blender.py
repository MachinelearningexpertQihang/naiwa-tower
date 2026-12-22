"""场景件：Blender 捏 → 烘暗部到顶点色 → venuemesh.js。
用法：PYTHONPATH=/tmp/bl python3 tools/venue_blender.py   （bpy：pip install --target /tmp/bl --no-deps --no-index --find-links https://download.blender.org/pypi/bpy/ bpy）
坐标：Blender z 朝上，导出时换成 y 朝上。每件都落在原点，朝 +z（镜头）"""
import bpy,bmesh,math,random,json,base64,os,numpy as np
from mathutils import Vector,noise,Matrix
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=48
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.9
lin=lambda h:[((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in(h>>16&255,h>>8&255,h&255)]
mix=lambda a,b,t:[x+(y-x)*max(0,min(1,t)) for x,y in zip(a,b)]
OUT={}
class Part:
    def __init__(s):s.bm=bmesh.new();s.col=s.bm.loops.layers.float_color.new('Col')
    def paint(s,faces,f):
        for q in faces:
            for l in q.loops:c=f(l.vert.co,q.normal if not q.smooth else l.vert.normal);l[s.col]=(*c,1)
def sm(faces,v=True):
    for f in faces:f.smooth=v
def lathe(p,prof,n,mat=Matrix(),sc=(1,1)):
    rings=[]
    for r,z in prof:rings.append([p.bm.verts.new(mat@Vector((math.cos(i/n*math.tau)*r*sc[0],math.sin(i/n*math.tau)*r*sc[1],z))) for i in range(n)])
    fs=[]
    for a,b in zip(rings,rings[1:]):
        for i in range(n):fs.append(p.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])))
    fs.append(p.bm.faces.new(rings[-1]));return fs
def ball(p,c,r,sub=2,sc=(1,1,1)):
    n0=set(p.bm.faces);bmesh.ops.create_icosphere(p.bm,subdivisions=sub,radius=1,matrix=Matrix.Translation(c)@Matrix.Diagonal((r*sc[0],r*sc[1],r*sc[2],1)));f=[q for q in p.bm.faces if q not in n0];sm(f);return f
def finish(p,name,ground=True):
    bm=p.bm;bm.normal_update();me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);S.collection.objects.link(o)
    ao=me.color_attributes.new('AO','FLOAT_COLOR','CORNER');me.color_attributes.active_color=ao
    g=None
    if ground:bpy.ops.mesh.primitive_plane_add(size=12);g=bpy.context.object
    m=bpy.data.materials.new('m');o.data.materials.append(m)
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    me.calc_loop_triangles();C=me.color_attributes['Col'].data;A=me.color_attributes['AO'].data;N=me.corner_normals;key={};P=[];Nn=[];Cc=[];I=[]
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.loops[l].vertex_index;co=me.vertices[v].co;n=N[l].vector;c=C[l].color;a=A[l].color[0]
            k=(v,round(n.x,1),round(n.y,1),round(n.z,1),round(c[0],2),round(c[1],2),round(c[2],2))
            if k not in key:
                key[k]=len(P);P.append((co.x,co.z,-co.y));Nn.append((n.x,n.z,-n.y));sh=.34+.66*min(1,a*1.12);sd=(.62,.78,1) if name in ICE else (.8,.7,.75)
                Cc.append([min(1,c[i]*(sh+(1-sh)*.35*sd[i])) for i in range(3)])
            I.append(key[k])
    P=np.array(P);sc=np.abs(P).max()/32000;b=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
    OUT[name]={'s':round(float(sc),9),'p':b(np.round(P/sc),'<i2'),'n':b(np.round(np.array(Nn)*127),'i1'),'c':b(np.round(np.power(np.array(Cc),1/2.2)*255),'u1'),'i':b(I,'<u2')};print(name,len(P),'点',len(I)//3,'面')
    if g:bpy.data.objects.remove(g)
    o.hide_render=True;o.location.x=len(OUT)*4;return o
ICE={'pine','crystal','mound','snowfrog'}
SN,SB=lin(0xf4f9ff),lin(0xc4dcf5)
def pine():
    random.seed(4);p=Part();f=lathe(p,[(.16,0),(.13,.3),(.11,.62)],8);sm(f);p.paint(f,lambda v,n:lin(0x5b4034))
    for k,(z,r,h) in enumerate([(.42,1.0,.95),(1.02,.8,.86),(1.58,.6,.78),(2.08,.4,.72)]):
        n=22;rs=[]
        tw=k*.35
        def ring(R,Z,j,am):return [p.bm.verts.new((math.cos(i/n*math.tau+tw)*R*(1+(am if i%2 else -am)+random.uniform(-.05,.05)),math.sin(i/n*math.tau+tw)*R*(1+(am if i%2 else -am)),Z-(.1*am*5 if i%2 else 0)+random.uniform(-.02,.02))) for i in range(n)]
        rs=[ring(r*.28,z+.05,0,0),ring(r*.94,z-.02,1,.13),ring(r,z+.07,2,.13),ring(r*.72,z+h*.3,3,.09),ring(r*.4,z+h*.62,4,.05),ring(r*.12,z+h*.94,5,0)]
        up=[]
        for a,b in zip(rs,rs[1:]):
            q=[p.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for i in range(n)];up.append(q)
        top=p.bm.verts.new((0,0,z+h*1.02));up.append([p.bm.faces.new((rs[-1][i],rs[-1][(i+1)%n],top)) for i in range(n)])
        p.bm.normal_update()
        for j,q in enumerate(up):
            sm(q);G0,G1=lin(0x1f5a55),lin(0x3f8a78)
            if j<2:p.paint(q,lambda v,nn:mix(G0,G1,.2))
            else:
                def fn(v,nn,z=z,h=h,j=j):
                    a=math.atan2(v.y,v.x);s=noise.noise(Vector((v.x*2.6,v.y*2.6,v.z*2.2+k)))*.55+(.75 if j>2 else .35)+.28*math.sin(a*11+tw*11);return mix(mix(G0,G1,(v.z-z)/h+.3),SN,(s-.3)*3.2)
                p.paint(q,fn)
    f=ball(p,(0,0,2.86),.09,1);p.paint(f,lambda v,n:SN);return finish(p,'pine')
def crystal():
    random.seed(11);p=Part()
    for i,(x,y,r,h,tx,ty) in enumerate([(0,0,.26,1.75,.05,.03),(.34,.06,.19,1.2,.0,.3),(-.33,.02,.2,1.32,.04,-.27),(.12,-.3,.17,.86,.32,.1),(-.2,-.28,.15,.7,.36,-.2),(.52,-.14,.13,.62,.15,.5),(-.55,-.1,.12,.55,.12,-.52)]):
        M=Matrix.Translation((x,y,-.06))@Matrix.Rotation(ty,4,'Y')@Matrix.Rotation(tx,4,'X')@Matrix.Rotation(i*.7,4,'Z');f=lathe(p,[(r*.8,0),(r,h*.18),(r*.94,h*.72),(r*.05,h)],6,M);p.bm.normal_update()
        D,Mi,L=lin(0x3f8fe0),lin(0x86cdf7),lin(0xf0fbff);inv=M.inverted();hh=h
        def fn(v,n,inv=inv,hh=hh):
            t=(inv@v).z/hh;f_=.5+.5*n.x*.8-n.y*.3;return mix(mix(D,Mi,t*1.6),L,(t-.55)*1.5+f_*.35)
        p.paint(f,fn)
    n0=set(p.bm.faces);bmesh.ops.create_icosphere(p.bm,subdivisions=3,radius=1,matrix=Matrix.Diagonal((.86,.62,.2,1)));f=[q for q in p.bm.faces if q not in n0]
    for v in {v for q in f for v in q.verts}:v.co+=v.normal*noise.noise(v.co*2.3)*.1
    sm(f);p.paint(f,lambda v,n:mix(SB,SN,v.z*5+.4));return finish(p,'crystal')
def mound():
    p=Part();bmesh.ops.create_icosphere(p.bm,subdivisions=4,radius=1,matrix=Matrix.Diagonal((1,.62,.42,1)));bmesh.ops.bisect_plane(p.bm,geom=p.bm.verts[:]+p.bm.edges[:]+p.bm.faces[:],plane_co=(0,0,-.02),plane_no=(0,0,1),clear_inner=True);p.bm.normal_update()
    for v in p.bm.verts:
        d=noise.noise(v.co*1.7+Vector((3,1,2)))*.2+noise.noise(v.co*4.1)*.05;v.co+=v.normal*d*min(1,max(0,v.co.z*5+.2));v.co.z=max(-.02,v.co.z)
    f=p.bm.faces[:];sm(f);p.paint(f,lambda v,n:mix(SB,SN,n.z*1.2+.1))
    o=finish(p,'mound');return o
def snowfrog():
    p=Part();pr=[(.02,0),(.36,.0),(.52,.12),(.56,.34),(.5,.6),(.38,.84),(.3,.98),(.275,1.1),(.285,1.22),(.25,1.35),(.15,1.45),(.03,1.48)];n=26;cz=lambda z:-.05*max(0,z-.9)*2
    f=lathe(p,pr,n)
    for v in {v for q in f for v in q.verts}:v.co.y+=cz(v.co.z);v.co+=Vector((v.co.x,v.co.y,0)).normalized()*noise.noise(v.co*3.2)*.022
    sm(f);p.paint(f,lambda v,nn:mix(SB,SN,.55+nn.z*.4+noise.noise(v*5)*.25))
    for q in(1,-1):
        a=.72*q;d=Vector((math.sin(a),-math.cos(a),0));c=Vector((0,cz(1.27),1.27))+d*.268;R=Matrix.Translation(c)@Matrix.Rotation(-a*-1,4,'Z')
        g=ball(p,c,.092,2,(1,1,1));p.paint(g,lambda v,nn:lin(0x7fae72));g=ball(p,c+d*.05,.06,2);p.paint(g,lambda v,nn:lin(0x15181c));g=ball(p,c+d*.105+Vector((0,0,.028)),.014,1);p.paint(g,lambda v,nn:[1,1,1])
    for i in range(7):
        t=(i-3)/3*.42;c=Vector((math.sin(t)*.285,cz(1.14)-math.cos(t)*.285,1.125+t*t*.12));g=ball(p,c,.017,1);p.paint(g,lambda v,nn:lin(0x3a2c24))
    N=30;M=8;ring=[]
    for i in range(N):
        a=i/N*math.tau;cc=Vector((math.cos(a)*.335,math.sin(a)*.335+cz(1),.985+math.sin(a*2)*.012));u=Vector((math.cos(a),math.sin(a),0));ring.append([p.bm.verts.new(cc+u*math.cos(j/M*math.tau)*.07+Vector((0,0,math.sin(j/M*math.tau)*.085))) for j in range(M)])
    f=[p.bm.faces.new((ring[i][j],ring[(i+1)%N][j],ring[(i+1)%N][(j+1)%M],ring[i][(j+1)%M])) for i in range(N) for j in range(M)];sm(f);rd,wh=lin(0xe0412f),lin(0xfff3e6);p.paint(f,lambda v,nn:wh if math.sin(math.atan2(v.y-cz(1),v.x)*10)>.72 else rd)
    n0=set(p.bm.faces);bmesh.ops.create_cube(p.bm,size=1,matrix=Matrix.Translation((.17,-.42,.76))@Matrix.Rotation(-.22,4,'X')@Matrix.Rotation(.12,4,'Y')@Matrix.Diagonal((.15,.05,.42,1)));f=[q for q in p.bm.faces if q not in n0];p.paint(f,lambda v,nn:wh if v.z<.6 else rd)
    for q in(1,-1):
        A=Vector((.46*q,-.05,.62));B=Vector((.86*q,-.16,.95))
        for a,b,r in[(A,B,.026),(A.lerp(B,.65),A.lerp(B,.65)+Vector((.02*q,-.02,.2)),.017)]:
            d=(b-a);M4=Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4();g=lathe(p,[(r,0),(r*.6,d.length)],6,M4);p.paint(g,lambda v,nn:lin(0x6b4a35))
    return finish(p,'snowfrog')

# ---------- 荷塘 / 草地 / 红土 / 夜场 ----------
def leafdisc(p,c,r,tilt,az,col0,col1,n=20,cup=.16):
    """荷叶：带缺口的圆片，边上起伏，中间下凹"""
    M=Matrix.Translation(c)@Matrix.Rotation(az,4,'Z')@Matrix.Rotation(tilt,4,'X');o=p.bm.verts.new(M@Vector((0,0,-cup*r)));R=[]
    for k,q in enumerate((.35,.7,1)):R.append([p.bm.verts.new(M@Vector((math.cos(a)*r*q,math.sin(a)*r*q,(-cup+cup*q*q*1.5+(.07*math.sin(i*2.1) if k==2 else 0))*r))) for i in range(n+1) for a in[.16+(math.tau-.32)*i/n]])
    f=[p.bm.faces.new((o,R[0][i],R[0][i+1])) for i in range(n)]+[p.bm.faces.new((a[i],b[i],b[i+1],a[i+1])) for a,b in zip(R,R[1:]) for i in range(n)];sm(f);inv=M.inverted()
    def fn(v,nn):
        q=inv@v;d=math.hypot(q.x,q.y)/r;a=math.atan2(q.y,q.x);return mix(mix(col0,col1,d*.9),lin(0xd8f2a8),.55*max(0,math.cos(a*9)-.72)*3*(1 if d<.95 else 0)+(.25 if d>.93 else 0))
    p.paint(f,fn)
def petal(p,M,L,Wd,c0,c1,cv=.35):
    n=5;m=4;V=[]
    for i in range(n+1):
        t=i/n;ww=Wd*math.sin(math.pi*min(1,t*.86+.1))**.8*(1 if i<n else .12);V.append([p.bm.verts.new(M@Vector((ww*(j/m*2-1),t*L,cv*L*t*t+abs(j/m*2-1)**2*ww*.45))) for j in range(m+1)])
    f=[p.bm.faces.new((V[i][j],V[i][j+1],V[i+1][j+1],V[i+1][j])) for i in range(n) for j in range(m)];sm(f);inv=M.inverted();p.paint(f,lambda v,nn:mix(c0,c1,max(0,(inv@v).y/L)**1.6))
def bloom(p,c,s,op=1):
    W0,P1=lin(0xfff4f6),lin(0xff6fa6)
    for ring,(n,el,L) in enumerate([(8,.35*op,.46),(7,.8,.42),(5,1.15,.34)]):
        for i in range(n):petal(p,Matrix.Translation(c)@Matrix.Rotation(i/n*math.tau+ring*.4,4,'Z')@Matrix.Rotation(el,4,'X')@Matrix.Scale(s,4),L,.135,W0,P1)
    g=ball(p,Vector(c)+Vector((0,0,.09*s)),.085*s,1,(1,1,1.1));p.paint(g,lambda v,nn:lin(0xffd84a))
def stem(p,a,b,r,c):
    d=Vector(b)-Vector(a);g=lathe(p,[(r,0),(r*.8,d.length)],5,Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4());p.paint(g,lambda v,nn:c)
def lotus():
    random.seed(3);p=Part();G0,G1,G2=lin(0x2f8f4a),lin(0x6cc25a),lin(0x3b7a3a)
    for x,y,z,r,t,a in[(-.62,.05,.72,.52,.32,.4),(.55,.2,.95,.56,-.28,2.2),(.05,-.32,.42,.44,.22,4.4),(-.1,.42,1.12,.42,.4,1.2),(.98,-.12,.5,.36,.3,5.4),(-1.08,-.1,.42,.36,-.3,.2)]:
        stem(p,(x*.6,y*.6,0),(x,y,z-.04),.022,G2);leafdisc(p,Vector((x,y,z)),r,t,a,G0,G1)
    stem(p,(.1,-.05,0),(.16,-.12,1.32),.022,G2);bloom(p,(.16,-.12,1.32),1.0);stem(p,(-.4,-.1,0),(-.5,-.25,1.0),.02,G2);bloom(p,(-.5,-.25,1.0),.72,1.9)
    stem(p,(.6,0,0),(.78,-.2,1.3),.018,G2);g=ball(p,(.78,-.2,1.42),.1,2,(1,1,1.7));p.paint(g,lambda v,nn:mix(lin(0xfff0f4),lin(0xff5f9c),(v.z-1.3)*4));return finish(p,'lotus')
def hydra():
    random.seed(8);p=Part();L0,L1=lin(0x2c7238),lin(0x5da548)
    for i in range(7):
        a=i/7*math.tau;c=Vector((math.cos(a)*.34,math.sin(a)*.24,.3+random.uniform(-.04,.08)));g=ball(p,c,.3,2,(1,1,.85))
        for v in {v for q in g for v in q.verts}:v.co+=(v.co-c).normalized()*noise.noise(v.co*7)*.07
        p.paint(g,lambda v,nn:mix(L0,L1,nn.z*.7+noise.noise(v*9)*.6+.2))
    for i,(x,y,z,r) in enumerate([(0,-.12,.74,.22),(-.36,-.12,.6,.2),(.36,-.1,.62,.21),(-.18,-.34,.46,.18),(.2,-.36,.46,.19),(0,.2,.72,.19),(.56,.05,.42,.16),(-.58,.02,.42,.16)]):
        A,B=[(0x4f8dea,0xc7deff),(0xb184f0,0xf0dcff),(0xff8fbe,0xffe6f0),(0xf4f8ff,0xffffff)][i%4];A,B=lin(A),lin(B);c=Vector((x,y,z));g=ball(p,c,r,3,(1,1,.88))
        for v in {v for q in g for v in q.verts}:
            d=(v.co-c).normalized();v.co+=d*(abs(math.sin(d.x*11)*math.sin(d.y*11)*math.sin(d.z*11+1))**.5*.11*r*2-.02)
        p.paint(g,lambda v,nn,A=A,B=B,c=c,r=r:mix(A,B,((v-c).length/r-.96)*5+nn.z*.35))
    return finish(p,'hydra')
def bougain():
    random.seed(5);p=Part();T0,T1=lin(0xb8582f),lin(0xdc8450)
    f=lathe(p,[(.22,0),(.3,.08),(.4,.34),(.42,.5),(.36,.6),(.41,.63),(.41,.7),(.33,.7),(.31,.6)],16);sm(f);p.paint(f,lambda v,nn:mix(T0,T1,v.z*1.2+(.35 if .6<v.z else 0)))
    for i in range(3):stem(p,(.05*(i-1),0,.6),(.22*(i-1),.0,1.05),.035,lin(0x6b4a30))
    for i,(x,y,z,r) in enumerate([(0,0,1.2,.42),(-.36,.02,1.0,.32),(.38,0,1.02,.33),(.1,-.2,.95,.3),(-.16,-.16,1.38,.27),(.24,.02,1.46,.26)]):
        c=Vector((x,y,z));g=ball(p,c,r,3,(1,.9,.85));k=i*3.1
        for v in {v for q in g for v in q.verts}:v.co+=(v.co-c).normalized()*noise.noise(v.co*8+Vector((k,0,0)))*.16
        p.paint(g,lambda v,nn:(lambda n:mix(lin(0x3c7c36),mix(lin(0xd61f78),lin(0xff86bd),nn.z*.6+n*.8+.25),(n+.18)*6))(noise.noise(v*6.5)))
    return finish(p,'bougain')
def cypress():
    p=Part();f=lathe(p,[(.09,0),(.08,.3)],7);p.paint(f,lambda v,n:lin(0x6a4a34));n0=set(p.bm.faces);bmesh.ops.create_icosphere(p.bm,subdivisions=4,radius=1,matrix=Matrix.Translation((0,0,1.75))@Matrix.Diagonal((.42,.42,1.6,1)));g=[q for q in p.bm.faces if q not in n0]
    for v in {v for q in g for v in q.verts}:
        t=(v.co.z-.15)/3.2;d=Vector((v.co.x,v.co.y,0));v.co+=d*(.45*(1-t)-.25*t)+d.normalized()*(noise.noise(Vector((v.co.x*5,v.co.y*5,v.co.z*2.4)))*.13) if d.length>.001 else Vector()
    sm(g);p.paint(g,lambda v,nn:mix(lin(0x234f30),lin(0x5a8c48),noise.noise(Vector((v.x*6,v.y*6,v.z*3)))*.9+.35+nn.z*.3));return finish(p,'cypress')
def lantern():
    p=Part();R0,R1,G=lin(0xd8231f),lin(0xff6a3a),lin(0xffc93c);n=20;pr=[(.13,-.36),(.3,-.28),(.41,-.12),(.44,.02),(.4,.16),(.29,.29),(.13,.36)];rs=[[p.bm.verts.new((math.cos(i/n*math.tau)*r*(1.03 if i%2 else .95),math.sin(i/n*math.tau)*r*(1.03 if i%2 else .95),z)) for i in range(n)] for r,z in pr]
    f=[p.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for a,b in zip(rs,rs[1:]) for i in range(n)];sm(f);p.paint(f,lambda v,nn:mix(R1,R0,abs(v.z)*2.6))
    for z in(-.42,.35):g=lathe(p,[(.15,z),(.15,z+.07)],12);p.paint(g,lambda v,nn:G)
    for i in range(6):a=i/6*math.tau;stem(p,(math.cos(a)*.07,math.sin(a)*.07,-.42),(math.cos(a)*.1,math.sin(a)*.1,-.86),.018,G)
    stem(p,(0,0,.42),(0,0,.62),.014,G);return finish(p,'lantern',False)
def cup():
    p=Part();G0,G1=lin(0xe09a14),lin(0xffe27a);f=lathe(p,[(.4,0),(.4,.16),(.3,.2),(.3,.3)],16);p.paint(f,lambda v,n:lin(0x3a2a6a) if v.z<.17 else lin(0x5a45a0))
    f=lathe(p,[(.24,.3),(.2,.36),(.08,.44),(.075,.62),(.16,.7),(.34,.86),(.43,1.1),(.46,1.42),(.5,1.46),(.44,1.47),(.38,1.2)],22);sm(f);p.paint(f,lambda v,n:mix(G0,G1,.5+n.x*.35+n.z*.3))
    for q in(1,-1):
        N=12;ring=[]
        for i in range(N+1):
            a=-1.25+i/N*2.7;c=Vector((q*(.42+math.cos(a)*.26),0,1.12+math.sin(a)*.26));u=Vector((q*math.cos(a),0,math.sin(a)));ring.append([p.bm.verts.new(c+u*math.cos(j/6*math.tau)*.045+Vector((0,1,0))*math.sin(j/6*math.tau)*.045) for j in range(6)])
        g=[p.bm.faces.new((ring[i][j],ring[i+1][j],ring[i+1][(j+1)%6],ring[i][(j+1)%6])) for i in range(N) for j in range(6)];sm(g);p.paint(g,lambda v,n:mix(G0,G1,.6+n.z*.4))
    bmesh.ops.recalc_face_normals(p.bm,faces=p.bm.faces);return finish(p,'cup')
for f in(pine,crystal,mound,snowfrog,lotus,hydra,bougain,cypress,lantern,cup):f()
open(HERE+'/venuemesh.js','w').write('/* 场景件（Blender 捏、暗部烘进顶点色），tools/venue_blender.py 生成 */\nwindow.VENMESH='+json.dumps(OUT,separators=(',',':'))+';\n');print(os.path.getsize(HERE+'/venuemesh.js')//1024,'KB')
