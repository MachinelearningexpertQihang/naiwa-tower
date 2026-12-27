"""巨坑全景：PYTHONPATH=/tmp/bl python3 vista.py 输出目录 采样"""
import os
H=os.path.dirname(os.path.abspath(__file__));_s=open(H+'/concept.py',encoding='utf8').read();exec(_s[:_s.index('# 井壁：')])
import numpy as np
FROG=_s[_s.index('# 小奶蛙：'):_s.index("def light(")]
def emi(c,e):return mat(c,.5,em=e,b=0)
CY,R0=100,86
def sst(a,b,x):x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)
LED=((-16,13),(-46,15),(-84,18),(-118,12))
def rad(t,z):
    r=R0+4*math.sin(t*3+.5)+2.5*math.sin(t*7);
    for i,(h,w) in enumerate(LED):hh=h+4*math.sin(t*(2.3+i)+i*2);r-=w*(.55+.45*math.sin(t*(3.1+i*.7)+i))*sst(hh+2.2,hh-1.2,z)
    return r
def wall():
    nt,nz=620,300;V=[];F=[]
    for a in range(nz+1):
        z=5-a*.5 if a<60 else -25-(a-60)*.58
        for b in range(nt+1):
            t=math.radians(-32)+math.radians(244)*b/nt;r=rad(t,z);p=Vector((math.cos(t)*r*.055,math.sin(t)*r*.055,z*.075));d=noise.fractal(p,1,2.1,6)*5.5+abs(noise.noise(Vector((t*26,z*.03,4))))*3.0;r-=d*(1 if z<1 else .25)
            V.append((math.cos(t)*r,CY+math.sin(t)*r,z+noise.noise(Vector((t*30,r*.2,z*.1)))*1.0))
    for a in range(nz):
        for b in range(nt):q=a*(nt+1)+b;F.append((q,q+nt+1,q+nt+2,q+1))
    me=bpy.data.meshes.new('w');me.from_pydata(V,[],F);me.update()
    for q in me.polygons:q.use_smooth=True
    return bpy.data.objects.new('w',me)
# 石头上朝天的地方长草
RG=bpy.data.materials.new('rg');RG.use_nodes=True;N=RG.node_tree.nodes;L=RG.node_tree.links;p=N.get('Principled BSDF');p.inputs['Roughness'].default_value=.95;g=N.new('ShaderNodeNewGeometry');sx=N.new('ShaderNodeSeparateXYZ');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.35;n.inputs['Detail'].default_value=10;tc=N.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],n.inputs[0]);ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.55;L.new(n.outputs[0],ad.inputs[0]);L.new(g.outputs['Normal'],sx.inputs[0]);L.new(sx.outputs['Z'],ad.inputs[2]);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.62;r.color_ramp.elements[1].position=.92
rk=N.new('ShaderNodeValToRGB');rk.color_ramp.elements[0].color=(.05,.06,.07,1);rk.color_ramp.elements[1].color=(.25,.25,.23,1);rk.color_ramp.elements[0].position=.32;rk.color_ramp.elements[1].position=.70;L.new(n.outputs[0],rk.inputs[0]);gr=N.new('ShaderNodeValToRGB');gr.color_ramp.elements[0].color=(.030,.052,.040,1);gr.color_ramp.elements[1].color=(.085,.125,.075,1);L.new(n.outputs[0],gr.inputs[0]);mx=N.new('ShaderNodeMixRGB');L.new(ad.outputs[0],r.inputs[0]);L.new(r.outputs[0],mx.inputs[0]);L.new(rk.outputs[0],mx.inputs[1]);L.new(gr.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],p.inputs['Base Color']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.8;bu.inputs['Distance'].default_value=.6;L.new(n.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],p.inputs['Normal'])
w_=add(wall(),RG)
# 坑外的山坡
V=[];F=[];nt,nr=300,46
for a in range(nr+1):
    for b in range(nt+1):
        t=math.radians(-32)+math.radians(244)*b/nt;rr=rad(t,5)-1+a*a*.055+a*1.0;x,y=math.cos(t)*rr,CY+math.sin(t)*rr;V.append((x,y,4.4+a*.42+a*a*.012*(1+.8*math.sin(t*5))+3.2*noise.fractal(Vector((x*.02,y*.02,3)),1,2,5)*min(1,a/6)))
for a in range(nr):
    for b in range(nt):q=a*(nt+1)+b;F.append((q,q+1,q+nt+2,q+nt+1))
me=bpy.data.meshes.new('h');me.from_pydata(V,[],F)
for q in me.polygons:q.use_smooth=True
hill=add(bpy.data.objects.new('h',me),RG);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
def ground(x,y,z0=60):
    h=S.ray_cast(dg,Vector((x,y,z0)),Vector((0,0,-1)));return h[1].z if h[0] else None
SPOT=[]
for i in range(900):
    t=math.radians(random.uniform(-18,198));a=random.random()**1.5*44;rr=rad(t,5)+1.5+a;x,y=math.cos(t)*rr,CY+math.sin(t)*rr;z=ground(x,y)
    if z is not None and z>1:SPOT.append((x,y,z,t,a))
TS=[]
for i in range(1000):
    t=math.radians(random.uniform(-10,190));k=random.randrange(4);h,w=LED[k];rr=rad(t,h-6)+random.uniform(0,w*.95);x,y=math.cos(t)*rr,CY+math.sin(t)*rr;z=ground(x,y,h+9)
    if z is not None and h-9<z<h+7:TS.append((x,y,z,t))
# 镇子：木石小屋一层层贴着坑边往上叠，窗里亮着灯
WL=[mat(c,.9,b=.4,sc=1.5) for c in((.36,.31,.24),(.27,.24,.21),(.42,.38,.31),(.22,.22,.23))];RF=[mat(c,.85,b=.6,sc=2) for c in((.20,.075,.05),(.10,.13,.17),(.16,.11,.075),(.24,.11,.05))];WN=emi((1,.56,.18),5)
def house(x,y,z,a,k=1):
    w,d,h=random.uniform(3.2,5.2)*k,random.uniform(3,4.4)*k,random.uniform(3.4,7.5)*k;c,s=math.cos(a),math.sin(a);P=lambda u,v,q:(x+u*c-v*s,y+u*s+v*c,z+q);box(random.choice(WL),(w,d,h+3),P(0,0,h/2-1.5),(0,0,a),b=.06)
    bm=bmesh.new();o=.35*k;rh=random.uniform(1.6,3)*k;q=[bm.verts.new(v) for v in((-w/2-o,-d/2-o,0),(w/2+o,-d/2-o,0),(w/2+o,d/2+o,0),(-w/2-o,d/2+o,0),(-w/2-o,0,rh),(w/2+o,0,rh))]
    for f in((0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)):bm.faces.new([q[i] for i in f])
    add(mesh(bm),random.choice(RF),P(0,0,h),(0,0,a));box(WL[1],(.5*k,.5*k,1.8*k),P(w*.28,.3,h+rh*.8),(0,0,a),b=.03)
    for f in range(int(h/2.3)):
        for u in(-.26,.26):
            for sd in(-1,1):
                if random.random()<.62:box(WN,(.55*k,.08,.8*k),P(u*w,sd*(d/2+.02),1.3*k+f*2.2),(0,0,a),b=.02)
random.shuffle(SPOT);PUT=[]
for x,y,z,t,a in SPOT:
    if len(PUT)>150:break
    if a>30 or (abs(x)<20 and y<30) or any((x-u)**2+(y-v)**2<24 for u,v in PUT):continue
    if random.random()<a/34:continue
    PUT.append((x,y));house(x,y,z,t+math.pi/2+random.uniform(-.2,.2),random.uniform(.85,1.25))
for x,y,z,t in random.sample(TS,16):house(x,y,z,t+math.pi/2,.8)
# 树：几种共用的网格，到处种
def tree(k):
    bm=bmesh.new()
    for i in range(3 if k<2 else 4):
        if k<2:
            vs=bmesh.ops.create_cone(bm,cap_ends=True,segments=9,radius1=1.25-.3*i,radius2=.08,depth=1.9)['verts']
            for v in vs:v.co.z+=1.5+i*1.05
        else:
            vs=bmesh.ops.create_icosphere(bm,subdivisions=2,radius=random.uniform(.8,1.2))['verts'];o=Vector((random.uniform(-.9,.9),random.uniform(-.9,.9),1.9+random.random()*1.1))
            for v in vs:v.co=v.co*(1+.3*noise.noise(v.co*2+o))+o
    for v in bmesh.ops.create_cone(bm,segments=6,radius1=.16,radius2=.10,depth=2)['verts']:v.co.z+=.6
    for v in bm.verts:v.co+=noise.noise_vector(v.co*1.6)*.18
    me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();me.materials.append(mat([(.030,.052,.045),(.040,.066,.052),(.052,.080,.052),(.070,.090,.050)][k],1,b=.8,sc=4));return me
TM=[tree(k) for k in range(4)]
for x,y,z,*_ in SPOT[::7]:
    if any((x-u)**2+(y-v)**2<9 for u,v in PUT) or abs(x)<9 and y<26:continue
    o=bpy.data.objects.new('t',random.choice(TM));o.location=(x,y,z-.2);k=random.uniform(.55,1.25);o.scale=(k,k,k*random.uniform(.9,1.3));o.rotation_euler=(0,0,random.random()*6);C.objects.link(o)
for x,y,z,t in [q for q in TS if noise.noise(Vector((q[3]*2.6,q[2]*.05,2)))>.16][::3]:o=bpy.data.objects.new('t',random.choice(TM));o.location=(x,y,z-.2);k=random.uniform(.6,1.5);o.scale=(k,k,k*random.uniform(.9,1.3));o.rotation_euler=(0,0,random.random()*6);C.objects.link(o)
# 瀑布：好几条，从坑边一直落进雾里
WF=bpy.data.materials.new('wf');WF.use_nodes=True;N=WF.node_tree.nodes;L=WF.node_tree.links;p=N.get('Principled BSDF');p.inputs['Base Color'].default_value=(.80,.90,.95,1);p.inputs['Emission Color'].default_value=(.55,.72,.82,1);p.inputs['Emission Strength'].default_value=.45;t=N.new('ShaderNodeTexCoord');m=N.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(1.6,1.6,.05);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.4;n.inputs['Detail'].default_value=6;r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.34;r.color_ramp.elements[1].position=.58;L.new(t.outputs['Object'],m.inputs[0]);L.new(m.outputs[0],n.inputs[0]);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],p.inputs['Alpha'])
for deg,w,l in((62,5.5,96),(118,3.4,70),(28,3,52),(150,4.6,88),(93,2.2,44),(171,2.4,60)):
    t=math.radians(deg);V=[];F=[];r1=rad(t,2)-5
    for j in range(31):
        q=j/30;rr=r1-(1-math.exp(-q*5))*6.5-1.5;ww=w*(1+.5*q);V+=[(math.cos(t)*rr-math.sin(t)*u*ww/2,CY+math.sin(t)*rr+math.cos(t)*u*ww/2,3.2-l*q-(1.2*(1-q*8) if q<.12 else 0)) for u in(-1,-.33,.33,1)]
    for j in range(30):
        for i in range(3):k=j*4+i;F.append((k,k+1,k+5,k+4))
    me=bpy.data.meshes.new('f');me.from_pydata(V,[],F)
    for q in me.polygons:q.use_smooth=True
    add(bpy.data.objects.new('f',me),WF)
def beam(a,b,w=.5):
    a,b=Vector(a),Vector(b);d=b-a;o=box(WD,(w,w,d.length),(a+b)/2,d.to_track_quat('Z','Y').to_euler(),b=.04);return o
# 崖壁上的看头：巨骨、断拱桥、绕下去的木楼梯、洞口、石像
BN=mat((.50,.48,.40),.85,b=.6,sc=1.2);SS=mat((.23,.24,.23),.9,b=1,sc=.9)
def at(deg,z,o=0):t=math.radians(deg);r=rad(t,z)-o;return Vector((math.cos(t)*r,CY+math.sin(t)*r,z)),Vector((-math.cos(t),-math.sin(t),0)),Vector((-math.sin(t),math.cos(t),0))
def pol(P,r,m,tp=False):return tube(m,[tuple(q) for q in P],r,tp)
# 巨骨：脊柱趴在第二层台地上，肋骨一根根翻出来
sp=[]
for k in range(15):
    q,n_,tn=at(76+k*2.5,-15.5+1.6*math.sin(k*.35),5);sp.append(q+Vector((0,0,2.2+1.8*math.sin(k/14*math.pi))));ball(BN,1.5-.045*k,sp[-1],(1,1,.9),j=.35,sub=3)
    if 1<k<12:
        for sd in(-1,1):b=sp[-1];pol([b,b+n_*4.4*sd+Vector((0,0,3.4)),b+n_*6.6*sd+Vector((0,0,-.8)),b+n_*4.8*sd+Vector((0,0,-4.4))],.62,BN,True)
q,n_,tn=at(72,-13,6);ball(BN,4.3,q+Vector((0,0,1.6)),(1.5,1,.85),(0,.2,math.radians(-18)),j=.22,sub=5)
for sd in(-1,1):ball(BK,1.05,q+n_*3.4+tn*1.5*sd+Vector((0,0,2.3)),(1,1,1.15),sub=3)
pol([q-tn*3+n_*2.2,q-tn*7+n_*3+Vector((0,0,-1)),q-tn*9+n_*2+Vector((0,0,-3))],.7,BN,True)
# 断拱桥：两头伸出来，中间塌了
def bridge(d0,d1,z,gap):
    a,b=at(d0,z,-3)[0],at(d1,z,-3)[0];d=b-a;L_=d.length;u=d/L_;ang=math.atan2(u.y,u.x);n=int(L_/2.1)
    for i in range(n):
        f=(i+.5)/n
        if gap[0]<f<gap[1]:continue
        p_=a+d*f+Vector((0,0,2.5*math.sin(f*math.pi)));e=min(abs(f-gap[0]),abs(f-gap[1]));box(SS,(2.08,3.4,1.3),p_,(0,random.uniform(-.03,.03)-(.10 if e<.05 else 0),ang),j=.18,b=.08)
        for sd in(-1,1):
            if random.random()<.72:box(SS,(.7,.4,1.3),p_+Vector((-u.y,u.x,0))*1.5*sd+Vector((0,0,1.1)),(0,0,ang),j=.08)
        if i%6==2:
            for k in range(int(12+10*random.random())):box(SS,(2.7-.03*k,2.9,1.7),p_+Vector((0,0,-1.5-1.62*k)),(0,0,ang+random.uniform(-.04,.04)),j=.16,b=.08)
        elif i%6 in(1,3,0,4):box(SS,(2.1,3,1.2+(1.6 if i%6 in(1,3) else .5)),p_+Vector((0,0,-1.3)),(0,0,ang),j=.14,b=.06)
bridge(38,104,-22,(.44,.60));bridge(128,166,-40,(.30,.46))
# 木楼梯：贴着崖壁一折一折往下
def stairs(d0,z0,n,sp_):
    dg_,z=d0,z0;s_=1
    for k in range(n):
        a,n_,tn=at(dg_,z,3);b,_,_=at(dg_+sp_*s_,z-7,3);dv=b-a;m_=16
        for i in range(m_):box(WD,(.95,2.0,.18),a+dv*(i+.5)/m_,(0,0,math.atan2(dv.y,dv.x)),b=.02)
        for sd in(-1,1):o_=Vector((-dv.y,dv.x,0)).normalized()*sd;beam(a+o_,b+o_,.22);beam(a+o_+Vector((0,0,1.3)),b+o_+Vector((0,0,1.3)),.12)
        box(WD,(4.4,3.4,.25),b+Vector((0,0,-.1)),(0,0,math.atan2(dv.y,dv.x)),b=.03);beam(b+Vector((0,0,-.2)),b-n_*4+Vector((0,0,-4)),.35);ball(WN,.28,b+Vector((0,0,2.1)),sub=2);beam(b,b+Vector((0,0,2)),.14);dg_+=sp_*s_;z-=7;s_=-s_
# 半空停着的石岛
for x,y,z,r in((-20,86,-19,6.5),(24,112,-31,8.5),(4,128,-10,5),(-38,120,-46,8),(38,84,-52,6),(-6,70,-60,5),(12,66,-24,2.6),(-30,62,-31,2.4)):
    ball(RG,r,(x,y,z),(1.3,1.1,.42),j=.35,sub=5);bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=26,radius1=r*1.08,radius2=.1,depth=r*2.3);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=5,use_grid_fill=True)
    for v in bm.verts:v.co+=noise.noise_vector(v.co*1.2/r+Vector((x,y,z)))*r*.42
    add(mesh(bm,True),RG,(x,y,z-r*1.2),(math.pi,0,0))
    for i in range(int(r*2.4)):a=random.random()*6.28;q=random.random()**.5*r*.95;o=bpy.data.objects.new('t',random.choice(TM));o.location=(x+math.cos(a)*q,y+math.sin(a)*q,z+r*.32);k=random.uniform(.5,1.2);o.scale=(k,k,k);C.objects.link(o)
    if r>6:house(x,y,z+r*.42,random.random()*3,.75)
# 吊下去的木架和大吊桶：左边坑沿伸出来的起重架
def crane(x,y,z,s,up):
    for q in(-1,1):beam((x+q*2.2*s,y,z-2),(x,y,z+15*s),.75*s);beam((x+q*2.2*s,y+5*s,z-2),(x,y+5*s,z+15*s),.75*s)
    for h in(4,8,12):beam((x-2.2*s*(1-h/15),y,z+h*s),(x+2.2*s*(1-h/15),y,z+h*s),.4*s);beam((x-2.2*s*(1-h/15),y+5*s,z+h*s),(x+2.2*s*(1-h/15),y+5*s,z+h*s),.4*s)
    beam((x-up*7*s,y+2.5*s,z+9*s),(x+up*15*s,y+2.5*s,z+17*s),.8*s);beam((x+up*15*s,y+2.5*s,z+17*s),(x,y+2.5*s,z+11*s),.25*s);tip=(x+up*14.6*s,y+2.5*s);tube(IR,[(*tip,z+16.8*s),(*tip,z-14*s)],.10*s);k=2.3*s
    for i in range(16):a=i/16*math.tau;box(WD,(k*.40,.16*s,3.4*s),(tip[0]+math.cos(a)*k,tip[1]+math.sin(a)*k,z-16*s),(0,0,a+math.pi/2),b=.02)
    for h in(-14.8,-17.2):
        bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=h<-16,segments=32,radius1=k*1.06,radius2=k*1.06,depth=.3*s);add(mesh(bm,True),IR,(*tip,z+h*s))
    ball(emi((1,.60,.22),30),.22*s,(tip[0],tip[1]-k*1.12,z-14.2*s))
crane(-27,34,5.5,1.05,1);crane(66,92,6,1.2,-1);crane(-50,135,7,1.3,1)
stairs(47,3,6,7);stairs(140,3,5,6);stairs(112,-24,4,-6)
# 洞口：崖壁上一个个黑洞，有的里头有灯
for dg_,z,r,l in((58,-9,2.4,1),(66,-31,3.4,0),(99,-9,2.0,1),(108,-35,4.2,1),(124,-14,2.8,0),(133,-28,2.2,1),(84,-39,3.0,0),(155,-12,2.6,1),(36,-13,2.4,1),(74,-52,4,1)):
    q,n_,tn=at(dg_,z,3.4);ball(BK,r,q,(1,1,1.25),sub=4)
    for i in range(11):t=i/11*math.tau;ball(SS,r*.42,q+tn*math.cos(t)*r*1.12+Vector((0,0,math.sin(t)*r*1.35)),j=.5,sub=3)
    if l:ball(WN,r*.17,q+n_*r*1.02+Vector((0,0,-r*.5)),sub=2);d_=bpy.data.lights.new('l','POINT');d_.energy=900*r;d_.color=(1,.52,.2);d_.shadow_soft_size=.4;o=bpy.data.objects.new('l',d_);o.location=q+n_*(r*1.5)+Vector((0,0,-r*.3));C.objects.link(o)
# 风化的蛙石像：蹲在台地上往坑里看
q,n_,tn=at(121,-15,7);yaw=math.atan2(n_.y,n_.x);G_=lambda u,v,h:q+n_*u+tn*v+Vector((0,0,h))
ball(SS,5.0,G_(0,0,3.4),(1,1.02,1.2),(0,0,yaw),j=.16,sub=5);ball(SS,3.6,G_(1.4,0,9.6),(1.05,1.12,.86),(0,0,yaw),j=.13,sub=5)
for sd in(-1,1):ball(SS,1.25,G_(2.6,1.9*sd,12.2),j=.12,sub=4);ball(BK,.62,G_(3.75,2.0*sd,12.3),sub=3);ball(SS,2.1,G_(2.7,3.7*sd,1.2),(1.4,.9,.75),(0,0,yaw),j=.2,sub=4)
def mill(x,y,s,a):
    z=ground(x,y)-1;cone(WL[2],2.5*s,1.5*s,9*s,(x,y,z+4.5*s),n=14);cone(RF[1],1.9*s,.05,2.4*s,(x,y,z+10.2*s),n=14)
    for i in range(4):
        q=a+i*math.pi/2;c,s_=math.cos(q),math.sin(q);beam((x,y-1.9*s,z+9*s),(x+c*6.2*s,y-1.9*s,z+9*s+s_*6.2*s),.22*s);o=box(CL,(4.4*s,.06,1.3*s),(x+c*3.8*s-s_*.75*s,y-1.95*s,z+9*s+s_*3.8*s+c*.75*s),(0,-q,0),b=.01)
mill(-62,150,1.5,.4);mill(50,168,1.35,.9);mill(8,197,1.6,.15)
# 近处：坑边挑出去的旧木台、栏杆、灯笼绳
x=-1.2
while x<14:w=.62+random.random()*.25;box(WD,(w-.05,4.4,.16),(x+w/2,.3,-.08+random.uniform(-.03,.03)),(random.uniform(-.02,.02),random.uniform(-.03,.03),0));x+=w
for q in(-.6,3.2,7,10.6):box(WD,(.26,.26,9),(q,2.3,-4.6),j=.03);box(WD,(.26,.26,9),(q,-1.6,-4.6),j=.03);box(WD,(.20,.20,1.7),(q,2.35,.8),j=.03)
tube(IR,[(-.6,2.35,1.45),(1.3,2.35,1.12),(3.2,2.35,1.42),(5.1,2.35,1.08),(7,2.35,1.42),(8.8,2.35,1.1),(10.6,2.35,1.42),(14,2.35,1.3)],.035)
box(WD,(.24,.24,5.2),(8.2,2.4,2.5),j=.03);tube(IR,[(8.2,2.35,4.9),(4.2,3.5,4.15),(-.6,5.5,4.9),(-9,9,6.5)],.02)
for q,(lx,ly,lz) in enumerate(((6.3,2.9,4.05),(4.1,3.5,3.75),(1.9,4.4,3.95),(-.5,5.4,4.4))):tube(IR,[(lx,ly,lz+.5),(lx,ly,lz+.2)],.01);ball(emi((1,.50,.16),3.2),.12,(lx,ly,lz),(1,1,1.2));cone(IR,.12,.05,.08,(lx,ly,lz+.2),n=12)
for i in range(150):ball(MS,random.uniform(.05,.2),(random.uniform(-1,13),random.uniform(-1.6,2.3),.02),(1.5,1.2,.4),sub=2,j=.4)
exec(FROG.replace("X,Z=2.75,.0","X,Z=1.15,.0"))
# 灯水母，远远几只，从坑里往上飘
for x,y,z,r in((-7,44,-6,.9),(9,58,-3,1.0),(-16,64,3,1.1),(3,80,6,1.2),(20,70,-12,1.1),(-3,52,-19,1.0),(28,96,8,1.4),(-30,100,-4,1.4),(12,46,-16,.8)):
    ball(emi((.20,.72,.68),1.1),r,(x,y,z),(1,1,.62));[tube(emi((.20,.72,.68),.7),[(x+math.cos(a)*r*.6,y+math.sin(a)*r*.6,z-.2*r),(x+math.cos(a)*r*.5,y+math.sin(a)*r*.6,z-1.6*r),(x+math.cos(a)*r*.7,y+math.sin(a)*r*.6,z-(2.6+.6*math.sin(a*3))*r)],.05*r,True) for a in(0,1.05,2.1,3.14,4.2,5.2)]
def light(t,e,p,c,r=(0,0,0),**k):
    d=bpy.data.lights.new('l',t);d.energy=e;d.color=c
    for a,v in k.items():setattr(d,a,v)
    o=bpy.data.objects.new('l',d);o.location=p;o.rotation_euler=r;C.objects.link(o)
light('POINT',62,(X-.60,-.55,Z+.52),(1,.55,.20),shadow_soft_size=.06);light('SUN',2.4,(0,0,90),(.86,.90,.92),(math.radians(-38),math.radians(34),0),angle=.05);light('AREA',160,(-3,-6,7),(.42,.58,.70),(.8,0,-.4),size=6)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(.36,.52,.62,1);b.inputs[1].default_value=.55
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cam.location=(-.6,-8.6,3.7);cam.rotation_euler=(math.radians(81),0,math.radians(1));cd.lens=25;cd.clip_end=900
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=3;S.cycles.transparent_max_bounces=8;S.cycles.adaptive_threshold=.05;S.render.resolution_x=1600;S.render.resolution_y=900;S.view_settings.view_transform='AgX';S.view_settings.exposure=.35;S.render.filepath=O+'/c.png';bpy.ops.render.render(write_still=True)
m=bpy.data.materials.new('z');m.use_nodes=True;N=m.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');k=N.new('ShaderNodeCameraData');q=N.new('ShaderNodeMath');q.operation='DIVIDE';q.inputs[1].default_value=400;u=N.new('ShaderNodeOutputMaterial');m.node_tree.links.new(k.outputs['View Distance'],q.inputs[0]);m.node_tree.links.new(q.outputs[0],e.inputs[0]);m.node_tree.links.new(e.outputs[0],u.inputs[0]);bpy.context.view_layer.material_override=m;b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=1
for o in list(C.objects):
    if o.name.startswith('f') and o.data and o.data.name.startswith('f'):o.hide_render=True
S.cycles.samples=4;S.cycles.use_denoising=False;S.view_settings.view_transform='Raw';S.view_settings.exposure=0;S.render.image_settings.color_depth='16';S.render.filepath=O+'/z.png';bpy.ops.render.render(write_still=True)
