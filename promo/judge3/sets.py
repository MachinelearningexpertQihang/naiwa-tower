"""大法官旧城片的六个实景：Blender 搭、Cycles 渲。PYTHONPATH=/tmp/bl python3 sets.py 镜号 [采样] [缩放]
出 /tmp/j3/s镜号_b.png（底）、_f.png（前景，透明）、_m.png（会动的：渡船）、s镜号.json（猫站哪儿：像素坐标 + 一米多少像素）"""
import sys,os,json,math,random
A=sys.argv[:];N_=A[1];SMP=int(A[2]) if len(A)>2 else 40;SCL=float(A[3]) if len(A)>3 else 1
os.makedirs('/tmp/j3',exist_ok=True)
HB=os.path.dirname(os.path.abspath(__file__))+'/../../snooker/tools/hall_blender.py'
sys.argv=['x','0','/tmp/j3/x',str(SMP),str(SCL)]
exec(open(HB).read().split('# ---------------- 零件 ----------------')[0])
import mathutils
from bpy_extras.object_utils import world_to_camera_view as W2C
R=random.Random(int(N_)*7+1);U=R.uniform
FOG=dict(c='#a9b3ac',k=.02,s=0)
def fogit():
    """所有材质最后混一层雾，远的发灰"""
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('nofog'):continue
        n=m.node_tree.nodes;l=m.node_tree.links;o=next((x for x in n if x.type=='OUTPUT_MATERIAL'),None)
        if not o or not o.inputs[0].links:continue
        src=o.inputs[0].links[0].from_socket;cam_=n.new('ShaderNodeCameraData');sb=n.new('ShaderNodeMath');sb.operation='SUBTRACT';sb.inputs[1].default_value=FOG['s'];sb.use_clamp=False
        mx=n.new('ShaderNodeMath');mx.operation='MAXIMUM';mx.inputs[1].default_value=0;mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=-FOG['k'];ex=n.new('ShaderNodeMath');ex.operation='EXPONENT';iv=n.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1
        lp=n.new('ShaderNodeLightPath');ml=n.new('ShaderNodeMath');ml.operation='MULTIPLY'
        e=n.new('ShaderNodeEmission');e.inputs[0].default_value=lin(FOG['c']);ms=n.new('ShaderNodeMixShader')
        l.new(cam_.outputs['View Distance'],sb.inputs[0]);l.new(sb.outputs[0],mx.inputs[0]);l.new(mx.outputs[0],mu.inputs[0]);l.new(mu.outputs[0],ex.inputs[0]);l.new(ex.outputs[0],iv.inputs[1]);l.new(iv.outputs[0],ml.inputs[0]);l.new(lp.outputs['Is Camera Ray'],ml.inputs[1]);l.new(ml.outputs[0],ms.inputs[0]);l.new(src,ms.inputs[1]);l.new(e.outputs[0],ms.inputs[2]);l.new(ms.outputs[0],o.inputs[0])
# ---- 旧材质 ----
ZC={}
def old(kind,c,c2=None,dirt='#3a3a30',amt=.5,rough=.85,sc=1.,split=None,cs=None):
    """旧墙：大块色斑 + 往下淌的水渍 + 细颗粒；split=(高度, 下半截颜色)。kind: wall brick tile rust sheet plank"""
    key=(kind,c,c2,dirt,amt,rough,sc,split,cs)
    if key in ZC:return ZC[key]
    m=bpy.data.materials.new('o');ZC[key]=m;m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N.get('Principled BSDF');b.inputs['Roughness'].default_value=rough
    def n(t,**k):
        q=N.new(t)
        for a,v in k.items():
            if a in q.inputs:q.inputs[a].default_value=v
            else:setattr(q,a,v)
        return q
    geo=n('ShaderNodeNewGeometry');P=geo.outputs['Position']
    def noi(s,d=6,r=.6,sx=(1,1,1),dis=0):
        mp=n('ShaderNodeMapping');mp.inputs['Scale'].default_value=sx;L.new(P,mp.inputs[0]);q=n('ShaderNodeTexNoise',Scale=s*sc,Detail=d,Roughness=r,Distortion=dis);L.new(mp.outputs[0],q.inputs[0]);return q.outputs[0]
    def ramp(f,a,z,p0,p1):
        r=n('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=a;e[1].color=z;e[0].position=p0;e[1].position=p1;L.new(f,r.inputs[0]);return r.outputs[0]
    def mix(f,a,z,bt='MIX'):
        q=n('ShaderNodeMix');q.data_type='RGBA';q.blend_type=bt;I=[x for x in q.inputs if x.enabled or 1]
        fs=q.inputs[0];A_=q.inputs[6];B_=q.inputs[7]
        (L.new(f,fs) if hasattr(f,'links') else setattr(fs,'default_value',f));(L.new(a,A_) if hasattr(a,'links') else setattr(A_,'default_value',a));(L.new(z,B_) if hasattr(z,'links') else setattr(B_,'default_value',z));return q.outputs[2]
    BW=lambda f,a,z:ramp(f,(0,0,0,1),(1,1,1,1),a,z)
    base=ramp(noi(.9),lin(c),lin(c2 or c),.35,.65);hgt=noi(24,8,.7)
    if kind in('brick','tile'):
        mp=n('ShaderNodeMapping');cb=n('ShaderNodeCombineXYZ');sp=n('ShaderNodeSeparateXYZ');L.new(P,sp.inputs[0]);ad=n('ShaderNodeMath');ad.operation='ADD';L.new(sp.outputs[0],ad.inputs[0]);L.new(sp.outputs[1],ad.inputs[1]);L.new(ad.outputs[0],cb.inputs[0]);L.new(sp.outputs[2],cb.inputs[1])
        q=n('ShaderNodeTexBrick',Scale=(4.2 if kind=='brick' else 6.5)*sc);q.inputs['Mortar Size'].default_value=.018 if kind=='brick' else .012;q.inputs['Color1'].default_value=lin(c);q.inputs['Color2'].default_value=lin(c2 or c);q.inputs['Mortar'].default_value=lin('#8a877c' if kind=='brick' else '#6a6e68')
        if kind=='tile':q.offset=0;q.inputs['Brick Width'].default_value=.5;q.inputs['Row Height'].default_value=.5
        L.new(cb.outputs[0],q.inputs[0]);base=mix(.35,q.outputs[0],base,'MULTIPLY') if kind=='brick' else q.outputs[0];hgt=q.outputs[1]
    if kind=='sheet':
        w=n('ShaderNodeTexWave',Scale=9*sc);w.bands_direction='X';L.new(P,w.inputs[0]);hgt=w.outputs[1]
    if split:
        sp=n('ShaderNodeSeparateXYZ');L.new(P,sp.inputs[0]);ad=n('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L.new(noi(6),ad.inputs[0]);ad.inputs[1].default_value=.03;L.new(sp.outputs[2],ad.inputs[2]);g=n('ShaderNodeMath');g.operation='GREATER_THAN';L.new(ad.outputs[0],g.inputs[0]);g.inputs[1].default_value=split[0]+.015;base=mix(g.outputs[0],lin(split[1]),base)
    # 掉皮：露出底下的灰
    if cs:base=mix(BW(noi(1.7,9,.66,dis=.6),.60,.615),base,ramp(noi(12),lin(cs),lin('#8a8578'),.3,.7))
    st=noi(1.3,7,.7,(1.6,1.6,.16));base=mix(BW(st,.70-amt*.32,.86-amt*.12),base,mix(.75,base,lin(dirt),'MULTIPLY'))
    gr=noi(60,4,.8);base=mix(.22,base,gr,'OVERLAY');L.new(base,b.inputs['Base Color'])
    bp=n('ShaderNodeBump');bp.inputs['Strength'].default_value=.5 if kind!='sheet' else .9;bp.inputs['Distance'].default_value=.012 if kind!='sheet' else .03;L.new(hgt,bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);return m
def em(c,s=1,fog=1):
    m=bpy.data.materials.new('e');m.use_nodes=True;N=m.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');e.inputs[0].default_value=lin(c);e.inputs[1].default_value=s;o=N.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],o.inputs[0])
    if not fog:m['nofog']=1
    return m
def glass(c='#8a9a96',r=.08,a=.25):
    m=bpy.data.materials.new('g');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Alpha'].default_value=a;return m
CON=lambda c='#8d8f86',c2='#77796f',a=.6:old('wall',c,c2,amt=a)
def bx(m,s,p,r=0,bev=.01):return box(m,s,(p[0],p[1],p[2]+s[2]/2),(0,0,math.radians(r)),bev)
def bag(p,r=0,s=1,cols=('#b84a42','#e4e2da','#3f6290')):
    """红白蓝编织袋"""
    m=bpy.data.materials.new('bag');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.6;t=N.new('ShaderNodeTexCoord');w=N.new('ShaderNodeSeparateXYZ');L.new(t.outputs['Object'],w.inputs[0]);k=N.new('ShaderNodeMath');k.operation='FRACT';mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=4.6;L.new(w.outputs[0],mu.inputs[0]);L.new(mu.outputs[0],k.inputs[0]);r_=N.new('ShaderNodeValToRGB');r_.color_ramp.interpolation='CONSTANT';e=r_.color_ramp.elements;e[0].color=lin(cols[0]);e[0].position=0;e[1].color=lin(cols[1]);e[1].position=.33;z=e.new(.55);z.color=lin(cols[2]);z=e.new(.8);z.color=lin(cols[1]);L.new(k.outputs[0],r_.inputs[0]);L.new(r_.outputs[0],b.inputs['Base Color'])
    o=box(m,(.62*s,.36*s,.44*s),(p[0],p[1],p[2]+.22*s),(U(-.04,.04),U(-.05,.05),math.radians(r)),.09*s,5);d=o.modifiers.new('d','DISPLACE');t2=bpy.data.textures.new('c','CLOUDS');t2.noise_scale=.25;d.texture=t2;d.strength=.05;sb=o.modifiers.new('s','SUBSURF');sb.render_levels=2;o.modifiers.move(1,0)
    for q in(-1,1):tube(mat('cloth',cols[0]),[(-.12*s,q*.17*s,.42*s),(0,q*.12*s,.60*s),(.12*s,q*.17*s,.42*s)],.012*s,p,(0,0,math.radians(r)))
def basket(p,s=1):
    m=old('plank','#a58a5a','#8a7044',amt=.4,sc=4);lathe(m,[(0,0),(.17*s,0),(.24*s,.26*s),(.25*s,.27*s),(.22*s,.26*s),(.16*s,.03*s)],p,n=30)
    for i in range(9):ball(mat('plaster',R.choice(['#7a9a4a','#c8b84a','#a8542a'])),.06*s,(p[0]+U(-.13,.13)*s,p[1]+U(-.13,.13)*s,p[2]+.26*s))
def stool(p,c='#7a5a3a',h=.32,w=.34):
    m=old('plank',c,sc=3);box(m,(w,w*.8,.035),(p[0],p[1],p[2]+h));[box(m,(.035,.035,h),(p[0]+a*w*.38,p[1]+b*w*.3,p[2]+h/2),(b*.08,-a*.08,0)) for a in(-1,1) for b in(-1,1)]
def table(p,w=1.0,d=.7,h=.62,c='#7a5a3a',r=0):
    global PAR
    e=bpy.data.objects.new('t',None);COL.objects.link(e);e.location=p;e.rotation_euler=(0,0,math.radians(r));PAR=e;m=old('plank',c,sc=2);box(m,(w,d,.045),(0,0,h));[box(m,(.05,.05,h),(a*(w/2-.07),b*(d/2-.07),h/2)) for a in(-1,1) for b in(-1,1)];box(m,(w-.12,.02,.07),(0,-d/2+.06,h-.06));PAR=None
def pole(x,y,h=6,c='#6f6e66'):cyl(CON(c),.10,h,(x,y,0),r2=.07);box(old('rust','#5a5046'),(1.1,.07,.07),(x,y,h-.5));[ball(mat('marble','#d8d4c8'),.05,(x+q,y,h-.43)) for q in(-.45,-.15,.15,.45)]
def wire(a,b,sag=.5,r=.012):tube(mat('plaster','#1c1d1c'),[a,tuple((a[i]+b[i])/2-(sag if i==2 else 0) for i in range(3)),b],r)
def cn(t,z,p,c='#a8322a',r=(math.pi/2,0,0),e=.002):return text(mat('plaster',c,rough=.8),t,z,p,r,e)
def rubble(x0,x1,y0,y1,n,s0=.06,s1=.34,z=0):
    ms=[CON('#8f8d84'),old('brick','#9a5f4a','#84503e'),CON('#a5a197'),old('wall','#6e6a62')]
    for i in range(n):
        s=s0+(s1-s0)*R.random()**2.6;x,y=U(x0,x1),U(y0,y1);box(R.choice(ms),(s*U(.7,1.8),s*U(.6,1.3),s*U(.4,1)),(x,y,z+s*.22),(U(-.6,.6),U(-.6,.6),U(0,3)),.01,1)
def building(x,y,w,d,fl,c,open_=0,win='#2c3532',r=0,fh=2.9,ba=.8,g0=0):
    """旧居民楼：窗、防盗网、晾衣杆、空调；open_=1 是拆开的断面，能看见每间屋的墙纸"""
    global PAR
    e=bpy.data.objects.new('bd',None);COL.objects.link(e);e.location=(x,y,0);e.rotation_euler=(0,0,math.radians(r));PAR=e;h=fl*fh;W=old('wall',c,None,amt=.75,cs='#7d7a70' if R.random()<.6 else None);n=max(1,round(w/2.5))
    if open_:
        cc=['#a4c4ae','#d8b28e','#93b2cf','#dcc98a','#d09a98','#b9c49a','#e0dcc8'];S_=CON('#8a877d')
        for f in range(fl+1):box(S_,(w,d,.16),(0,d/2,f*fh),bev=.02)
        for i in range(n+1):
            for f in range(fl):
                if R.random()<.85:box(old('brick','#8f5f4c','#7c5242'),(.18,d,fh),(-w/2+i*w/n,d/2,f*fh+fh/2))
        DD=2.1
        for i in range(n):
            for f in range(fl):
                cx=-w/2+(i+.5)*w/n;q=R.choice(cc);box(old('wall',q,None,amt=.6,split=(None if 1 else 0),cs='#7d7a70'),(w/n-.16,.06,fh-.16),(cx,DD-.05,f*fh+fh/2));box(mat('plaster','#2a2622'),(.8,.05,1.9),(cx+U(-.5,.5),DD-.09,f*fh+1.03))
                if R.random()<.5:box(mat('wood','#7a5638','#5a3e28'),(U(.6,1.1),.45,U(.6,1.5)),(cx+U(-.6,.6),DD-.35,f*fh+.6))
                if R.random()<.4:box(mat('plaster','#d8cfb8'),(.45,.02,.6),(cx+U(-.8,.8),DD-.1,f*fh+1.7))
        for i in range(int(w*fl*1.2)):
            f=R.randrange(fl+1);tube(old('rust','#6a4432'),[(U(-w/2,w/2),.05,f*fh),(U(-.1,.1)-w*0+U(-w/2,w/2)*0,-.2,f*fh+U(-.4,.1))] if 0 else [((q:=U(-w/2,w/2)),.05,f*fh),(q+U(-.1,.1),-.25,f*fh+U(-.05,.1)),(q+U(-.2,.2),-.45,f*fh-U(.1,.5))],.012)
    else:
        box(W,(w,d,h),(0,d/2,h/2),bev=.02);G_=mat('marble',win,win,rough=.12);FR=mat('plaster','#8b9a94')
        for i in range(n):
            for f in range(fl):
                cx=-w/2+(i+.5)*w/n;z=f*fh+1.0
                
                if g0 and f==0:continue
                box(G_,(1.35,.05,1.25),(cx,-.01,z+.62));box(FR,(1.45,.07,.06),(cx,-.03,z));box(FR,(1.45,.07,.06),(cx,-.03,z+1.27));[box(FR,(.05,.07,1.25),(cx+q*.69,-.03,z+.62)) for q in(-1,0,1)]
                a=R.random()
                if a<.38:
                    ru=old('rust','#7d6250','#5e473a');[box(ru,(1.7,.02,.02),(cx,-.5,z-.05+q*.36)) for q in range(5)];[box(ru,(.018,.018,1.45),(cx-.85+q*.17,-.5,z+.66)) for q in range(11)];[box(ru,(.02,.5,.02),(cx+s*.85,-.25,z-.05+q*1.44)) for s in(-1,1) for q in(0,1)];box(R.choice([CON(),old('sheet','#6f8a80')]),(1.75,.55,.03),(cx,-.26,z+1.44))
                elif a<.60:
                    box(old('wall','#c9c6ba',amt=.7),(.8,.3,.55),(cx+.2,-.2,z-.42));cyl(mat('plaster','#3a3c3a'),.2,.02,(cx+.05,-.36,z-.42),(math.pi/2,0,0))
                elif a<.86:
                    cyl(old('rust','#6a5a4c'),.014,1.9,(cx-.95,-.42,z+1.2),(0,math.pi/2,0));x_=cx-.8
                    while x_<cx+.75:
                        ww=U(.28,.5);cl=box(mat('cloth',R.choice(['#7f93a8','#c9c1ae','#94584f','#5e6f5c','#d6d2c6','#4d5668'])),(ww,.02,U(.45,.85)),(x_+ww/2,-.42,z+.84),(U(-.05,.05),0,U(-.03,.03)));x_+=ww+.06
        box(CON(),(w+.2,.35,.12),(0,-.1,h));cyl(old('rust','#7a7468'),.05,h,(w/2-.25,-.08,0))
        if ba:
            for i in range(R.randint(1,3)):box(CON('#7f8078'),(U(1,2),1.2,U(.8,1.6)),(U(-w/3,w/3),d/2,h+.6))
    PAR=None
def hills(y0=60,n=4,base='#5d6b66',x=0):
    """一层层远山"""
    for k in range(n):
        y=y0+k*26;hh=14+k*7;pts=[];X=-150
        me=bpy.data.meshes.new('h');vs=[];fs=[];i=0
        while X<=150:
            z=hh*(.45+.55*mathutils.noise.noise((X*.022+k*9.1,k*3.7,0))+.28*mathutils.noise.noise((X*.07+k*5,2.2,k))+.07*mathutils.noise.noise((X*.4,k,1)));vs+=[(X+x,y,-2),(X+x,y,max(1,z+5))];X+=.8;i+=2
        fs=[(j,j+2,j+3,j+1) for j in range(0,i-2,2)];me.from_pydata(vs,[],fs);link(bpy.data.objects.new('h',me),old('wall',base,'#4d5c55',amt=.2))
def water(p,s,c='#5f6d64',r=.12,b=.35):
    m=bpy.data.materials.new('w');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;q=N['Principled BSDF'];q.inputs['Base Color'].default_value=lin(c);q.inputs['Roughness'].default_value=r;t=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,1.6,1);L.new(t.outputs['Object'],mp.inputs[0]);a=N.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1.5;a.inputs['Detail'].default_value=8;L.new(mp.outputs[0],a.inputs[0]);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=b;bp.inputs['Distance'].default_value=.25;L.new(a.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],q.inputs['Normal']);return box(m,(s[0],s[1],.02),p,bev=0)
def ferry(p,s=1,r=0):
    global PAR
    e=bpy.data.objects.new('f',None);COL.objects.link(e);e.location=p;e.scale=(s,)*3;e.rotation_euler=(0,0,math.radians(r));PAR=e;H=old('wall','#4c6a70','#3f5a60',amt=.8);Wh=old('wall','#c9c8bc','#b5b4a6',amt=.75);D=mat('marble','#26302f','#26302f',rough=.15)
    me=bpy.data.meshes.new('hull');X=[-6.4,-6,-3,3,5.6,7.6];Wd=[1.2,1.5,1.7,1.7,1.4,.15];vs=[];[vs.extend([(x,-w*.75,0),(x+(.4 if x>5 else 0),-w,1.15+(max(0,x-3)*.13)),(x+(.4 if x>5 else 0),w,1.15+(max(0,x-3)*.13)),(x,w*.75,0)]) for x,w in zip(X,Wd)];fs=[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(5) for j in range(4)]+[(0,1,2,3),(20,23,22,21)];me.from_pydata(vs,[],fs);link(bpy.data.objects.new('hull',me),H)
    box(old('rust','#7a4638'),(12.2,3.0,.10),(-.3,0,.22));box(Wh,(8.2,2.6,1.6),(-1.4,0,2.0));box(D,(7.9,2.64,.62),(-1.4,0,2.2));[box(Wh,(.10,2.68,.7),(-5.2+i*.95,0,2.2)) for i in range(9)];box(Wh,(9,3.1,.10),(-1.4,0,2.86));box(Wh,(2.6,2.2,1.25),(1.2,0,3.5));box(D,(2.64,2.0,.55),(1.22,0,3.7));box(D,(2.2,2.24,.55),(1.2,0,3.7));box(Wh,(3,2.6,.08),(1.2,0,4.16));cyl(old('rust','#8a3a30'),.28,1.2,(-3.4,0,2.9));tube(mat('plaster','#c8c8c0'),[(1.4,0,4.2),(1.4,0,5.6)],.03)
    for i in range(16):cyl(Wh,.018,.5,(-5.6+i*.55,-1.5,2.9),n=8)
    box(Wh,(8.4,.03,.03),(-1.5,-1.5,3.4));[lathe(mat('cloth','#c25a3a'),[(.16,-.05),(.21,0),(.16,.05),(.11,0),(.16,-.05)],(-4+i*2.4,-1.36,2.55),(math.pi/2,0,0),20) for i in range(3)];cn('渡 07',.55,(4.2,-1.72,.75),'#dcdccf',(math.pi/2+.18,0,0));PAR=None
FG=[];MV=[]
def layer(L_):
    """这句之后摆的东西归到 L_ 里"""
    L_.append(len(bpy.data.objects))
class To:
    def __init__(s,l):s.l=l
    def __enter__(s):s.a=set(bpy.data.objects)
    def __exit__(s,*a):s.l+=[o for o in bpy.data.objects if o not in s.a]
CATS=[]  # 名字, (x,y,z), 高(米)
def cam_(p,look,lens,wpx,hpx=1080):
    global cam,cd;cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);COL.objects.link(cam);S.camera=cam;cam.location=p;cam.rotation_euler=(Vector(look)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.sensor_fit='VERTICAL';cd.sensor_height=20.25;cd.lens=lens;cd.clip_end=600;S.render.resolution_x=round(wpx*SCL);S.render.resolution_y=round(hpx*SCL);return wpx,hpx
def world(c,s=1):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;b=N['Background'];b.inputs[0].default_value=lin(c);b.inputs[1].default_value=s
def sun(rx,ry,e,c='#fff4e0',a=8):
    d=bpy.data.lights.new('s','SUN');d.energy=e;d.color=lin(c)[:3];d.angle=math.radians(a);o=bpy.data.objects.new('s',d);COL.objects.link(o);o.rotation_euler=(math.radians(rx),math.radians(ry),0)
exec(open(os.path.dirname(os.path.abspath(__file__))+'/shots.py').read())
WPX,HPX=globals()['shot'+N_]();fogit()
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SMP;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.04;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=3;S.cycles.caustics_reflective=S.cycles.caustics_refractive=False;S.cycles.sample_clamp_indirect=5
S.view_settings.view_transform='AgX'
S.view_settings.exposure=globals().get('EXPO',0)
C.view_layer.update();out=[]
for n,p,h in CATS:
    a=W2C(S,cam,Vector(p));q=W2C(S,cam,Vector((p[0],p[1],p[2]+h)));out.append(dict(n=n,x=a.x*WPX,y=(1-a.y)*HPX,h=(q.y-a.y)*HPX))
json.dump(dict(w=WPX,h=HPX,cats=out,pt={k:[W2C(S,cam,Vector(v)).x*WPX,(1-W2C(S,cam,Vector(v)).y)*HPX] for k,v in globals().get('PTS',{}).items()}),open(f'/tmp/j3/s{N_}.json','w'))
import time
S.render.image_settings.file_format='PNG'
def go(n,show):
    t=time.time();S.render.filepath=f'/tmp/j3/s{N_}_{n}.png';S.render.film_transparent=n!='b';S.render.image_settings.color_mode='RGBA' if n!='b' else 'RGB'
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE','FONT'):o.visible_camera=show(o)
    bpy.ops.render.render(write_still=True);print(N_,n,round(time.time()-t),'秒',flush=True)
F_,M_=set(FG),set(MV);only=os.environ.get('L');NR=globals().get('NEAR');NS=set(o for o in bpy.data.objects if NR and o not in F_ and o not in M_ and o.type in('MESH','CURVE','FONT') and (o.bound_box and (sum((o.matrix_world@Vector(c)).y for c in o.bound_box)/8)<8.6))
if not only or 'b' in only:go('b',lambda o:o not in F_ and o not in M_ and o not in NS)
if NS and(not only or 'n' in only):go('n',lambda o:o in NS)
if FG and(not only or 'f' in only):go('f',lambda o:o in F_)
if MV and(not only or 'm' in only):go('m',lambda o:o in M_)
