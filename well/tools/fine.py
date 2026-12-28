"""2.0 精修：真石雕那样一刀一刀刻出来的石蛙、扎进水里的荷叶、有筋骨的驮兽。最后载入，盖掉前面同名的旧画法"""
import numpy as np,os,time
from mathutils import Matrix,Euler,Vector
def re_src(f,a,b):s=open(H+'/'+f).read();i=s.index(a);return s[i:s.index(b,i)]
def sculpt(parts,vox,sm=4,carve=(),er=.0,fine=.0,seed=0,sq=(1,1,1),strata=0):
    """parts：('e',半径,中心,拉伸,转) 椭球 | ('c',a,b,ra,rb) 两头粗细不同的肢体。并成一整块再刻。carve：(折线,宽,深)"""
    bm=bmesh.new()
    for p in parts:
        if p[0]=='e':
            _,r,c,s=p[:4];M=Matrix.Translation(c)@(Euler(p[4]).to_matrix().to_4x4() if len(p)>4 else Matrix.Identity(4))@Matrix.Diagonal((s[0]*r,s[1]*r,s[2]*r,1));bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=M)
        else:
            _,a,b,ra,rb=p;A,B=Vector(a),Vector(b);n=max(3,int((B-A).length/(min(ra,rb)*.45))+1)
            for i in range(n):u=i/(n-1);bmesh.ops.create_icosphere(bm,subdivisions=3,radius=ra+(rb-ra)*u,matrix=Matrix.Translation(A.lerp(B,u)))
    me=bpy.data.meshes.new('sc');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('sc',me);C.objects.link(o)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True
    if sm:s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=sm
    dg=bpy.context.evaluated_depsgraph_get();dg.update();m2=bpy.data.meshes.new_from_object(o.evaluated_get(dg));C.objects.unlink(o);bpy.data.objects.remove(o)
    n=len(m2.vertices);co=np.empty(n*3,np.float32);m2.vertices.foreach_get('co',co);co=co.reshape(-1,3);no=np.empty(n*3,np.float32);m2.vertices.foreach_get('normal',no);no=no.reshape(-1,3);d=np.zeros(n,np.float32)
    for pts,w,dp in carve:
        P=np.array(pts,np.float32);best=np.full(n,9.,np.float32)
        lo,hi=P.min(0)-w*3,P.max(0)+w*3;I=np.where(((co>lo)&(co<hi)).all(1))[0]
        if not len(I):continue
        q=co[I];bb=np.full(len(I),9.,np.float32)
        for a,b in zip(P[:-1],P[1:]):ab=b-a;t=np.clip(((q-a)@ab)/(ab@ab+1e-9),0,1);bb=np.minimum(bb,np.linalg.norm(q-a-t[:,None]*ab,axis=1))
        d[I]-=dp*np.exp(-(bb/w)**2)
    if er or fine:
        S_=Vector((seed*3.1,seed*1.7,seed))
        for i in range(n):
            v=Vector(co[i]);k=0.
            if er:k+=er*(noise.fractal(v*1.1+S_,1.,2.,4)*.6+min(0,noise.noise(v*2.6+S_)+.28)*1.6)
            if fine:k+=fine*noise.fractal(v*7+S_,.8,2.,3)
            if strata:k+=strata*math.sin(v.z*9+noise.noise(v*.9)*3)*(.4+.6*max(0,noise.noise(v*.7+S_)))
            d[i]+=k
    co+=no*d[:,None];m2.vertices.foreach_set('co',(co*np.array(sq,np.float32)).ravel());m2.update()
    return bpy.data.objects.new('sc',m2)
def rock(c,c2,mossy=.5,wet=.35,sc=1.,seed=0):
    """石头：凹处发黑、棱上磨白、顶上长青苔、竖着一道道水痕"""
    m=bpy.data.materials.new('rk');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;p=N.get('Principled BSDF');p.inputs['Roughness'].default_value=.88
    g=N.new('ShaderNodeNewGeometry');tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(seed*2.3,seed*1.1,seed*.7);L.new(tc.outputs['Object'],mp.inputs[0])
    def nz_(s,d=8,r=.6):n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=r;L.new(mp.outputs[0],n.inputs[0]);return n
    def ramp(o,a,b,ca=(0,0,0,1),cb=(1,1,1,1)):k=N.new('ShaderNodeValToRGB');e=k.color_ramp.elements;e[0].position=a;e[1].position=b;e[0].color=ca;e[1].color=cb;L.new(o,k.inputs[0]);return k.outputs[0]
    def mix(f,a,b,t='MIX'):x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=t;L.new(f,x.inputs[0]) if hasattr(f,'links') else setattr(x.inputs[0],'default_value',f);[L.new(v,x.inputs[i]) if hasattr(v,'links') else setattr(x.inputs[i],'default_value',(*v,1)) for v,i in((a,6),(b,7))];return x.outputs[2]
    def ma(op,a,b):x=N.new('ShaderNodeMath');x.operation=op;[L.new(v,x.inputs[i]) if hasattr(v,'links') else setattr(x.inputs[i],'default_value',v) for i,v in enumerate((a,b))];return x.outputs[0]
    big=nz_(1.3*sc);base=mix(ramp(big.outputs[0],.35,.65),c,c2);sp=nz_(16*sc,6,.75);base=mix(.55,base,ramp(sp.outputs[0],.30,.72,(.45,.45,.45,1),(1.35,1.35,1.35,1)),'MULTIPLY')
    base=mix(ramp(g.outputs['Pointiness'],.40,.505,(1,1,1,1),(0,0,0,1)),base,tuple(q*.16 for q in c));base=mix(ma('MULTIPLY',ramp(g.outputs['Pointiness'],.52,.60),.55),base,tuple(min(1,q*2.1) for q in c2))
    st=N.new('ShaderNodeTexNoise');m2=N.new('ShaderNodeMapping');m2.inputs['Scale'].default_value=(3.4*sc,3.4*sc,.22*sc);L.new(tc.outputs['Object'],m2.inputs[0]);L.new(m2.outputs[0],st.inputs[0]);st.inputs['Detail'].default_value=6;base=mix(ma('MULTIPLY',ramp(st.outputs[0],.52,.66),wet),base,tuple(q*.30 for q in c))
    sx=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],sx.inputs[0]);mn=nz_(3.2*sc,7,.7);mk=ramp(ma('ADD',ma('MULTIPLY',sx.outputs[2],.62),ma('MULTIPLY',mn.outputs[0],.75)),.86-.34*mossy,.98-.30*mossy);mc=mix(ramp(nz_(22*sc,4).outputs[0],.35,.7),(.045,.080,.028),(.13,.185,.060));base=mix(mk,base,mc) if mossy>0 else base
    L.new(base,p.inputs['Base Color']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.05/sc;h=ma('ADD',nz_(9*sc,10,.7).outputs[0],ma('MULTIPLY',ma('MULTIPLY',mk,nz_(40*sc,3).outputs[0]),1.4));L.new(h,bu.inputs['Height']);L.new(bu.outputs[0],p.inputs['Normal']);return m
RKS=None
def rocks():
    global RKS
    if RKS is None:RKS=[rock((.115,.125,.120),(.205,.205,.185),.55,.4,1,1),rock((.105,.120,.130),(.175,.190,.195),.40,.5,1,2),rock((.135,.120,.095),(.225,.205,.165),.62,.35,1,3)]
    return RKS
def crackle(R_,n,f,L_=1.2,w=.022,dp=.075):
    """正面上爬几条裂缝：f(R) 给起点；一段一段拐，半路还分个叉"""
    out=[]
    for _ in range(n):
        x,y,z=f();a=R_.uniform(-2.2,-.9);P=[(x,y,z)]
        for k in range(R_.randint(4,8)):a+=R_.uniform(-.75,.75);l=L_*R_.uniform(.10,.24);x+=math.cos(a)*l;z+=math.sin(a)*l;P.append((x,y,z))
        out.append((P,w,dp));j=R_.randint(1,len(P)-2);x,y,z=P[j];b=a+R_.choice((-1,1))*1.1;out.append(([P[j],(x+math.cos(b)*.2*L_,y,z+math.sin(b)*.2*L_)],w*.8,dp*.7))
    return out
def toadstone(kind=0,seed=0,vox=.045,hood=True):
    """蹲着的石蛙，一座一个样：0 双手合着 1 托着腮打瞌睡 2 仰头张望 3 少一只胳膊"""
    R_=random.Random(seed*7+kind);hz=R_.uniform(-.08,.08);tilt=(R_.uniform(-.05,.05),{1:.20,2:-.05}.get(kind,R_.uniform(-.06,.06)),0);up={2:.24}.get(kind,0)
    P=[('e',1,(0,.10,1.5),(1.72,1.32,1.52)),('e',1,(0,-.52,1.22),(1.42,1.02,1.12)),('e',1,(0,-.20,2.55),(1.22,.92,.92)),('e',1,(0,.62,2.35),(1.35,.92,1.35))]
    hd=Matrix.Translation((hz,-.30,3.55))@Euler((-up,tilt[1],0)).to_matrix().to_4x4();T=lambda q:tuple(hd@Vector(q));rt=(-up,tilt[1],0)
    P+=[('e',1,T((0,0,.38)),(1.58,1.12,.80),rt),('e',1,T((0,-.72,.12)),(1.34,.72,.50),rt),('e',1,T((0,-.42,-.42)),(1.10,.72,.52),rt)]
    for q in(-1,1):
        P+=[('e',1,T((q*.98,-.42,.05)),(.62,.62,.55),rt),('e',.45,T((q*.84,-.30,1.05)),(1.05,1,.92),rt),('e',1,T((q*.84,-.37,1.17)),(.50,.43,.26),(-up+.30,tilt[1],q*.10))]
        P+=[('e',1,(q*1.42,-.05,.92),(.84,1.18,.80),(0,q*.25,0)),('c',(q*1.92,-.80,.66),(q*1.38,-1.25,.24),.34,.24)]
        for k,a in enumerate((-.9,-.25,.35,.95)):a=a*.72+q*.18;l=.78-.10*abs(k-1.5);P+=[('c',(q*1.36,-1.22,.20),(q*1.36+math.sin(a)*l,-1.22-math.cos(a)*l,.13),.17,.105),('e',.15,(q*1.36+math.sin(a)*l,-1.22-math.cos(a)*l,.13),(1.1,1.1,.75))]
    def arm(q,hand,el=None):
        s_=(q*1.12,-.42,2.62);e_=el or (q*1.58,-1.02,1.62);P.extend([('c',s_,e_,.40,.31),('c',e_,hand,.31,.20),('e',.26,hand,(1.1,.9,.9))])
    if kind==1:
        arm(1,T((.86,-1.02,-.42)),(1.42,-1.30,1.75));P.extend([('c',T((.86-.14*k,-1.08,-.40)),T((.92-.16*k,-1.16,-.02)),.085,.06) for k in range(4)]);arm(-1,(-.95,-1.62,1.35));P.extend([('c',(-.95+.12*k,-1.68,1.32),(-.98+.17*k,-1.74,1.0),.085,.06) for k in range(4)])
    elif kind==3:
        P.append(('c',(1.12,-.42,2.62),(1.40,-.72,2.20),.40,.34));arm(-1,(-.50,-1.66,1.55));P.extend([('c',(-.58+.13*k,-1.72,1.52),(-.62+.17*k,-1.78,1.20),.085,.06) for k in range(4)])
    else:
        for q in(-1,1):arm(q,(q*.36,-1.66,1.62));P.extend([('c',(q*(.42-.12*k),-1.72,1.60),(q*(.40-.13*k),-1.80,1.24),.085,.06) for k in range(4)])
    if hood:   # 跟主角一样的斗篷，石头的褶子从肩上披下来
        for k in range(15):
            a=math.radians(-28+k*236/14);c,s=math.cos(a),math.sin(a);w=.16+.05*(k%2);P.append(('c',(c*1.18,.12+s*.86,3.02),(c*(1.72+.10*(k%3)),.16+s*1.42,1.5),w,w*1.15));P.append(('c',(c*(1.72+.10*(k%3)),.16+s*1.42,1.5),(c*(1.98+.12*(k%2)),.22+s*1.62,.22),w*1.15,w*1.3))
        for k in range(17):
            a=math.radians(-20+k*220/16);P.append(('e',.24,T((math.cos(a)*1.46,.18,.34+math.sin(a)*1.02)),(1,1.5,1)))
        P.append(('e',1,T((0,.42,.48)),(1.52,.92,1.05),rt))
    cv=[]
    for q in(-1,1):
        cv.append(([T((q*(.84+.42*math.cos(a)),-.74+.10*math.cos(a)**2,1.02+.10*math.sin(a))) for a in [math.pi*(1+i/9) for i in range(10)]],.040,.16));cv.append(([T((q*(.84+.36*math.cos(a)),-.76+.10*math.cos(a)**2,.90+.10*math.sin(a))) for a in [math.pi*(1+i/9) for i in range(10)]],.028,.055));cv.append(([T((q*.20,-1.43,.30)),T((q*.26,-1.41,.35))],.045,.12))
        for i in range(3):cv.append(([(q*(1.02+.16*i),-.98,.42+.30*i),(q*(1.52+.12*i),-1.10,.62+.36*i),(q*(1.95),-.92,1.0+.20*i)],.030,.05))
    mo=[T((x,-1.42+.40*(x/1.28)**2,.02-.10*math.cos(x*1.9)+.12*(abs(x)/1.28)**3)) for x in [-1.28+2.56*i/16 for i in range(17)]];cv.append((mo,.046,.19));cv.append(([(a,b,c-.14) for a,b,c in mo[2:-2]],.055,.045))
    for i in range(4):cv.append(([T((-.8+.05*i,-1.02+.05*i,-.36-.14*i)),T((0,-1.18+.06*i,-.44-.14*i)),T((.8-.05*i,-1.02+.05*i,-.36-.14*i))],.032,.05))
    cv+=crackle(R_,6,lambda:(R_.uniform(-1.2,1.2),R_.uniform(-1.75,-1.1),R_.uniform(1.2,4.4)),1.3,.026,.13)
    W=[('e',R_.uniform(.05,.11),T((R_.uniform(-1.1,1.1),R_.uniform(-.8,.0),1.0+R_.uniform(-.05,.12))),(1,1,.7)) for _ in range(16)]
    return sculpt(P+W,vox,3,cv,.085,.016,seed+kind,strata=.012)
_TC={};TOADS=[(0,0),(1,1),(2,2),(3,3),(0,4),(1,5)];CACHE='/tmp/carved'
def statue(x,y,z,s,m=None,kind=None):
    k,sd=TOADS[int(abs(x*7.3+z*3.1))%6] if kind is None else (kind,kind)
    if (k,sd) not in _TC:
        f=f'{CACHE}/toad{k}{sd}.npz'   # 刻一座要几十秒，刻好就存着，所有房间共用
        if os.path.exists(f):
            z_=np.load(f);me=bpy.data.meshes.new('td');me.from_pydata(z_['v'].tolist(),[],z_['f'].tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.update()
        else:
            me=toadstone(k,sd,.05).data;v_=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v_);os.makedirs(CACHE,exist_ok=True);np.savez(f,v=v_.reshape(-1,3),f=np.array([list(q.vertices) for q in me.polygons if len(q.vertices)==4],np.int32))
        _TC[(k,sd)]=me
    o=bpy.data.objects.new('statue',_TC[(k,sd)].copy());o.data.materials.clear();add(o,rocks()[sd%3],(x,y,z-.04*s),(0,0,.12*math.sin(x*5)),(s*(-1 if sd%2 else 1),s,s))
    R_=random.Random(k*9+sd)
    for i in range(6):a=R_.uniform(-2.9,-.2);r=R_.uniform(1.7,2.3)*s;ball(ST2,R_.uniform(.10,.24)*s,(x+math.cos(a)*r,y+math.sin(a)*r*.7,z+.05*s),(1.5,1.1,.75),(0,0,R_.uniform(0,3)),j=.5,sub=3)
def pad(x,y,z,r,m=None,stem=6,cup=.12,q=1):
    """荷叶：边上起伏、有个豁口、叶脉凸起来、中间凹；茎是弯的，一直扎下去"""
    m=m or random.choice([LF,LF2]);sd=x*3.3+z*1.9;na,nr=96,14;g=.16;bm=bmesh.new();ph=random.uniform(0,6.28);V_=[]
    for i in range(na+1):
        a=ph+g/2+(math.tau-g)*i/na;row=[];ed=1+.045*math.sin(a*5+sd)+.03*math.sin(a*11+sd*2);nt=min(1,min(i,na-i)/5);ed*=.82+.18*nt
        for j in range(nr+1):
            t=j/nr;rr=r*t*ed;v=math.cos((a-ph)*7)**8*.018*r**.6*(1-.4*t);h=cup*r*(max(0,t-.78)/.22)**1.7*(.55+.45*math.sin(a*3+sd))-.05*r*(1-t)**2+.022*r*math.sin(a*4+sd)*t**2+v
            row.append(bm.verts.new((math.cos(a)*rr,math.sin(a)*rr,h)))
        V_.append(row)
    for a,b in zip(V_,V_[1:]):[bm.faces.new((a[j],b[j],b[j+1],a[j+1])) for j in range(nr)]
    o=mesh(bm,True);sl=o.modifiers.new('s','SOLIDIFY');sl.thickness=.035*r**.5+.01;sl.offset=-1;add(o,m,(x,y,z),(U(-.05,.05),U(-.05,.05),0))
    for i in range(int(9*q)):
        a=ph+i/int(9*q)*math.tau;P_=[(x+math.cos(a+.10*math.sin(t*5+i))*r*t,y+math.sin(a+.10*math.sin(t*5+i))*r*t,z+.018+.02*t) for t in(.02,.35,.65,.92)];tube(LF2 if m is LF else LF,P_,.017*r**.5,True)
        for t,s_ in((.45,1),(.62,-1)):b=a+s_*.34;tube(LF2 if m is LF else LF,[(x+math.cos(a)*r*t,y+math.sin(a)*r*t,z+.022),(x+math.cos((a+b)/2)*r*(t+.2),y+math.sin((a+b)/2)*r*(t+.2),z+.026),(x+math.cos(b)*r*min(.95,t+.36),y+math.sin(b)*r*min(.95,t+.36),z+.03)],.010*r**.5,True)
    DW=globals().get('_DW') or globals().setdefault('_DW',mat((.62,.78,.74),.05,b=0))
    for _ in range(int(5*q)):a=U(0,6.28);t=U(.1,.7);ball(DW,U(.02,.05)*r**.4,(x+math.cos(a)*r*t,y+math.sin(a)*r*t,z+.03),(1,1,.62),sub=3)
    if stem>.01:
        dx=U(-.35,.35)*r**.5;tube(GRN,[(x,y,z-.02),(x+dx*.6,y+.05,z-stem*.35),(x+dx*1.3,y+.08,z-stem*.75),(x+dx*.9,y,z-stem*1.5)],.085*r**.5+.02);[ball(GRN,.018*r**.5+.008,(x+dx*(.2+u)+U(-.08,.08)*r**.5,y-.08*r**.5,z-stem*u*.9),(1.6,1,.8),sub=2) for u in(.12,.24,.38,.5,.66,.8)]
def lotus(x,y,z,s,lit=1):
    """莲花：花瓣是带尖的勺子，外白里红，一层一层错开；中间有莲蓬和花蕊"""
    A_=soft(mat((.74,.50,.47),.55,b=.15,sc=6));B_=soft(mat((.66,.30,.32),.55,b=.15,sc=6))
    def petal(a,t,l,w,m):
        bm=bmesh.new();n,k=12,8;V_=[]
        for i in range(n+1):
            u=i/n;wd=w*(math.sin(math.pi*min(1,u*.93+.05))**.72)*(1 if u<.8 else 1-.5*((u-.8)/.2)**2);row=[]
            for j in range(k+1):v=j/k*2-1;row.append(bm.verts.new((v*wd,.28*w*v*v-.16*l*math.sin(u*2.6)*.8,l*u)))
            V_.append(row)
        for p_,q_ in zip(V_,V_[1:]):[bm.faces.new((p_[j],p_[j+1],q_[j+1],q_[j])) for j in range(k)]
        o=mesh(bm,True);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.014*s;add(o,m,(x+math.cos(a)*.10*s,y+math.sin(a)*.10*s,z+.05*s),(0,0,0));o.rotation_euler=(Matrix.Rotation(a+math.pi/2,3,'Z')@Matrix.Rotation(t,3,'X')).to_euler()
    for k,(n,t,l,w,m) in enumerate(((9,1.24,.80,.21,A_),(8,.92,.80,.21,A_),(7,.58,.74,.19,B_),(5,.28,.62,.16,B_))):
        for i in range(n):petal(i/n*6.283+k*.37+U(-.06,.06),t+U(-.08,.08),l*s*U(.93,1.05),w*s,m)
    lathe(LF2,[(.02*s,.08*s),(.07*s,.12*s),(.11*s,.30*s),(.10*s,.33*s),(0,.32*s)],(x,y,z),n=20)
    for i in range(16):a=i/16*6.28;tube(GLD,[(x+math.cos(a)*.08*s,y+math.sin(a)*.08*s,z+.14*s),(x+math.cos(a)*.17*s,y+math.sin(a)*.17*s,z+.36*s)],.008*s)
    if lit:light('POINT',9*s*s,(x,y-.5,z+.6*s),(1,.68,.38),shadow_soft_size=.3)
# ---------- 全身再过一遍：缝里积灰、棱上磨亮、近看有细纹 ----------
def enrich(d=.22,k=.75,skip=()):
    seen=set()
    for o in list(C.objects):
        for m in getattr(o.data,'materials',[]) or []:
            if not m or m.name in seen or not m.use_nodes or m.name in skip:continue
            seen.add(m.name);N=m.node_tree.nodes;L=m.node_tree.links;p=N.get('Principled BSDF')
            if not p or p.inputs['Emission Strength'].default_value>0 and max(p.inputs['Emission Color'].default_value[:3])>0 or 'fine' in m or p.inputs['Alpha'].default_value<1:continue
            m['fine']=1;bc=p.inputs['Base Color'];src=bc.links[0].from_socket if bc.links else None
            def mul(f,a,b):
                x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=f
                if hasattr(a,'links'):L.new(a,x.inputs[6])
                else:x.inputs[6].default_value=a
                L.new(b,x.inputs[7]);return x.outputs[2]
            ao=N.new('ShaderNodeAmbientOcclusion');ao.samples=6;ao.inputs['Distance'].default_value=d;r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.25;e[0].color=(.16,.14,.13,1);e[1].position=.92;e[1].color=(1.08,1.07,1.05,1);L.new(ao.outputs['AO'],r.inputs[0])
            tc=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=34;n.inputs['Detail'].default_value=5;n.inputs['Roughness'].default_value=.7;L.new(tc.outputs['Object'],n.inputs[0]);q=N.new('ShaderNodeValToRGB');e=q.color_ramp.elements;e[0].position=.32;e[0].color=(.62,.62,.62,1);e[1].position=.68;e[1].color=(1.22,1.2,1.16,1);L.new(n.outputs[0],q.inputs[0])
            L.new(mul(.7,mul(k,src or tuple(bc.default_value),r.outputs[0]),q.outputs[0]),bc)
# ---------- 驼兽：身子、脖子和头、尾巴、四条腿的上下两截分开；转身用真三维一格一格转出来的 ----------
FB=.35;exec(re_src('deco5.py','def fur(','def ape(').replace('v.y>.35','v.y>FB'))
CMC=None
def cmc():
    global CMC
    if CMC is None:CMC=dict(H=mat((.50,.32,.17),1,b=.4,sc=18),H2=mat((.78,.56,.32),1,b=.4,sc=18),H3=mat((.20,.125,.075),1,b=.4,sc=18),FA=mat((.60,.42,.27),.7,b=.5,sc=26),HO=mat((.33,.27,.19),.6,b=.9,sc=20),FT=mat((.13,.105,.09),.55,b=.6,sc=16),RD=mat((.44,.09,.05),.9,b=.4,sc=18),IR2=IR)
    return CMC
def cam_body():
    global FB;FB=9;c=cmc();H_,H2,H3=c['H'],c['H2'],c['H3']
    ball(H3,1.08,(-.15,0,1.08),(1.50,.72,.72),j=.04,sub=5);ball(H3,.74,(.86,0,1.30),(.95,.90,.95),j=.04,sub=5);ball(H3,.70,(-1.15,0,1.12),(.85,.95,.92),j=.04,sub=5)
    fur([H_,H2,H3,H_],(-.15,0,1.18),(1.62,.80,.78),6400,.62,.019,1.15,seed=11,wav=.18);fur([H_,H2,H3],(.90,0,1.36),(.72,.70,.66),2300,.55,.018,1.1,seed=12,wav=.14);fur([H3,H_,H2],(-1.15,0,1.15),(.62,.70,.62),1500,.52,.018,1.1,seed=13)
    # 一绺一绺的长裙毛，梢上打了结
    R_=random.Random(5)
    for i in range(46):
        a=i/46*6.283;x=-.15+math.cos(a)*1.62;y=math.sin(a)*.86;l=R_.uniform(.55,.95);tube(R_.choice([H_,H2,H3]),[(x,y,.95),(x*1.03+R_.uniform(-.08,.08),y*1.1,.95-l*.5),(x*1.02+R_.uniform(-.14,.14),y*1.08,.95-l)],.055,True)
    # 背上：一条花毯子、绳子、驮着的一小片林子
    lathe(c['RD'],[(1.16,-.16),(1.20,-.02),(1.12,.10),(.3,.16),(0,.16)],(-.15,0,1.80),n=52,w=.03);C.objects[-1].scale=(1.12,.76,1)
    for i in range(40):a=i/40*6.283;tube(OCH if i%2 else CRM,[(-.15+math.cos(a)*1.31,math.sin(a)*.90,1.68),(-.15+math.cos(a)*1.35,math.sin(a)*.95,1.52),(-.15+math.cos(a)*1.33,math.sin(a)*.94,1.40)],.028)
    for r_,z_ in((1.335,1.735),(1.31,1.80)):tube(OCH,[(-.15+math.cos(i/30*6.283)*r_,math.sin(i/30*6.283)*r_*.68,z_) for i in range(31)],.022)
    o=ball(SOIL,1.18,(-.15,0,1.90),(1.02,.66,.115),j=.12,sub=5)
    for i in range(70):a=R_.uniform(0,6.28);r=math.sqrt(R_.random())*1.12;ball(MO,R_.uniform(.06,.17),(-.15+math.cos(a)*r,math.sin(a)*r*.66,1.99+.03*(1-r)),(1.4,1.2,.5),(0,0,a),j=.4,sub=3)
    for x,y,q in((-1.10,.30,.32),(-.72,.46,.20),(-1.22,-.12,.15),(.72,.30,.19),(.52,.46,.12)):
        tube(STEM,[(x,y,1.88),(x+.04,y,1.95+q*.9),(x,y,1.95+q*1.75)],q*.20);lathe(R_.choice([CAP,CAP2]),[(q*.98,-.02),(q*1.05,q*.08),(q*.86,q*.36),(q*.45,q*.60),(0,q*.68)],(x,y,1.95+q*1.7),n=30,w=.03);[ball(PALEM,.035*q*4,(x+R_.uniform(-.6,.6)*q,y-.45*q,1.95+q*2.1),(1,1,.5),sub=2) for _ in range(4)];light('POINT',2.6*q,(x,y-.35,1.95+q*1.35),(.40,.95,.88),shadow_soft_size=.2)
    for x in(-.95,.55):   # 肚带和两只小铃铛
        tube(c['IR2'],[(x,.62,1.7),(x,-.66,1.72),(x+.02,-.96,1.2),(x,-.90,.75)],.035)
    tube(OCH,[(1.30,-.62,1.62),(1.10,-.92,1.10),(.72,-.98,.98)],.03);lathe(BRS,[(.0,.13),(.05,.12),(.085,.02),(.10,-.02)],(1.10,-.97,.98),n=16)
    FB=.35
def cam_head():
    """原点在脖根"""
    global FB;FB=9;c=cmc();H_,H2,H3,FA=c['H'],c['H2'],c['H3'],c['FA']
    P=[('c',(-.05,0,0),(.42,0,.16),.46,.36),('e',1,(.74,0,.22),(.40,.32,.36)),('c',(.80,0,.14),(1.20,0,-.08),.26,.20),('e',1,(1.22,0,-.10),(.20,.215,.17)),('e',1,(1.16,0,-.24),(.17,.16,.09)),('e',1,(.92,0,.46),(.20,.17,.10))]
    for q in(-1,1):P+=[('e',1,(.86,q*.235,.30),(.17,.09,.075),(0,-.12,0)),('e',1,(.92,q*.20,.00),(.16,.10,.11)),('e',1,(1.32,q*.10,-.06),(.07,.055,.055))]
    cv=[]
    for q in(-1,1):
        cv+=[([(1.375,q*.085,-.02),(1.35,q*.135,-.05)],.022,.055),([(1.40,q*.02,-.19),(1.28,q*.17,-.20),(1.10,q*.215,-.17),(.95,q*.225,-.10)],.018,.05)]
        for i in range(4):cv.append(([(1.02+.07*i,q*(.225-.008*i),.12-.03*i),(1.05+.07*i,q*(.21-.01*i),.02-.03*i)],.014,.022))
        for i in range(3):cv.append(([(.72,q*.30,.17-.045*i),(.86,q*.31,.165-.05*i),(.98,q*.25,.15-.05*i)],.013,.022))
    add(sculpt(P,.018,3,cv,.012,.004,3),FA)
    EB=mat((.030,.016,.008),.08,b=0)
    for q in(-1,1):
        ball(EB,.072,(.865,q*.268,.245),(1.15,.62,.85),sub=4);ball(emi((1,.93,.80),2.2),.013,(.895,q*.318,.268),sub=2);ball(FA,.090,(.862,q*.272,.285),(1.22,.66,.50),(q*.25,-.10,0),j=.03,sub=4)
        for k in range(8):tube(H3,[(.79+k*.024,q*.326,.262),(.785+k*.027,q*.372,.232)],.006)
        tube(H_,[(.62,q*.28,.42),(.52,q*.46,.40),(.44,q*.62,.24)],.105,True);fur([H2,H_],(.50,q*.50,.34),(.10,.10,.09),240,.24,.011,.9,seed=20+q)
        o_=[(.62,q*.13,.52),(.50,q*.24,.86),(.62,q*.36,1.22),(.92,q*.40,1.48),(1.18,q*.34,1.52)];tube(c['HO'],o_,.082,True)
        for i in range(9):u=i/9;a=Vector(o_[0]).lerp(Vector(o_[1]),min(1,u*1.6));add(ring(.082*(1-.35*u),.012),c['HO'],a,(.35*q,-.3,0))
        tube(c['HO'],[(.52,q*.25,.92),(.30,q*.34,1.10),(.26,q*.36,1.34)],.045,True);tube(c['HO'],[(.72,q*.375,1.32),(.70,q*.46,1.56)],.034,True)
        for x,y,z,s in((1.18,.34,1.50,.15),(.26,.36,1.33,.12),(.70,.46,1.55,.10),(.90,.40,1.47,.08)):lathe(random.choice([CAP,CAP2]),[(s,-.01),(s*1.05,s*.12),(s*.7,s*.5),(0,s*.66)],(x,q*y,z),n=26,w=.03);light('POINT',5*s,(x,q*y-.15,z-.08),(.40,.95,.88),shadow_soft_size=.1)
    face=lambda v:not(v.x>.25 and v.z<.75)
    fur([H_,H2,H3],(.16,0,.10),(.56,.47,.46),3400,.46,.016,1.1,seed=22);fur([H3,H_,H2],(.20,0,.34),(.44,.24,.20),900,.34,.015,.9,lambda v:v.z>-.1,seed=25,comb=(-.2,0,0));fur([H2,H_],(.70,0,.30),(.33,.30,.28),1500,.26,.012,.8,lambda v:v.z>.35 or v.x<.05,seed=23,comb=(.22,0,0));fur([H_,H3],(1.10,0,-.24),(.16,.15,.10),420,.40,.010,1.2,lambda v:v.z<-.1,seed=24)
    [tube(H2,[(1.12+.05*math.sin(i),-.06+.03*i,-.28),(1.12+.05*math.cos(i),-.06+.03*i,-.55),(1.08,-.05+.025*i,-.74)],.022,True) for i in range(5)];ball(OCH,.045,(1.10,0,-.66),sub=3)
    tube(c['RD'],[(.36+.40*math.sin(a)*.25,.44*math.cos(a),.10+.42*math.sin(a)) for a in [i/20*6.283 for i in range(21)]],.05);lathe(BRS,[(.0,.20),(.06,.19),(.11,.05),(.14,-.02),(.12,-.02),(0,.02)],(.50,0,-.52),n=20)
    FB=.35
def cam_tail():
    global FB;FB=9;c=cmc();tube(c['H3'],[(0,0,0),(-.22,0,-.10),(-.36,0,-.45),(-.40,0,-.75)],.06,True);fur([c['H'],c['H2'],c['H3']],(-.38,0,-.72),(.09,.09,.16),420,.44,.013,1.2,seed=15);add(ring(.075,.02),c['RD'],(-.375,0,-.60));FB=.35
def cam_up():   # 大腿：原点在胯，膝盖在 (0,-.72)
    c=cmc();add(sculpt([('c',(0,0,.05),(0,0,-.50),.24,.17),('c',(0,0,-.50),(0,0,-.95),.17,.125),('e',1,(.0,0,-.95),(.135,.13,.14))],.03,2,(),.02,.006,1),c['H3']);fur([c['H'],c['H3'],c['H2']],(0,0,-.34),(.21,.20,.50),1500,.34,.015,1.15,seed=16)
def cam_lo():   # 小腿和蹄：原点在膝盖，蹄底在 (0,-1.0)
    c=cmc();add(sculpt([('e',1,(0,0,0),(.13,.12,.14)),('c',(0,0,0),(-.02,0,-.50),.115,.082),('c',(-.02,0,-.50),(0,0,-.80),.082,.105)],.024,2,[([(.0,-.10,-.16-.10*i),(.08,-.06,-.18-.10*i)],.012,.02) for i in range(4)],.012,.005,2),c['H3']);fur([c['H'],c['H3'],c['H2']],(-.01,0,-.14),(.115,.11,.26),520,.20,.012,1.1,seed=17);fur([c['H2'],c['H']],(0,0,-.70),(.12,.12,.09),380,.17,.012,1.0,seed=18)
    for q in(-1,1):ball(c['FT'],.13,(.055,q*.068,-.915),(1.35,.66,.68),j=.03,sub=4);tube(c['FT'],[(-.10,q*.07,-.86),(-.15,q*.07,-.93)],.04)
HIP=[(-1.02,.34),(.92,.34),(-.98,-.36),(.96,-.36)];HPZ=.42;LG1,LG2=.95,1.0;FLZ=-1.41;NKP=(1.28,1.62);TLP=(-1.72,1.42)   # 后左 前左 后右 前右；胯高、两截腿长、地面、脖根、尾根
def ik(hx,hz,fx,fz,back):
    dx,dz=fx-hx,fz-hz;d=min(math.hypot(dx,dz),LG1+LG2-.002);a=math.atan2(dx,-dz);b=math.acos(max(-1,min(1,(LG1*LG1+d*d-LG2*LG2)/(2*LG1*d))))*(-1 if back else 1)
    t1=a+b;kx,kz=hx+math.sin(t1)*LG1,hz-math.cos(t1)*LG1;return t1,math.atan2(fx-kx,-(fz-kz)),kx,kz
def group(f,M):
    n=set(o.name for o in C.objects);f()
    for o in C.objects:
        if o.name not in n:o.matrix_world=M@o.matrix_basis
CMF=9
def camt(i):
    """转身第 i 格：身子转 90*i/(CMF-1) 度，头先走，四条腿轮着挪"""
    u=i/(CMF-1);y=u*math.pi/2;hy=min(math.pi/2-y+.0,.62*math.sin(math.pi*min(1,u*1.0)))+0;R_=Matrix.Rotation(-y,4,'Z');Tr=Matrix.Translation
    group(cam_body,R_@Tr((0,0,.03*math.sin(u*math.pi*2)))@Matrix.Rotation(.03*math.sin(u*math.pi*2),4,'X'))
    group(cam_head,R_@Tr((NKP[0],0,NKP[1]))@Matrix.Rotation(-hy,4,'Z'));group(cam_tail,R_@Tr((TLP[0],0,TLP[1]))@Matrix.Rotation(.5*math.sin(u*math.pi),4,'Z'))
    for k,(hx,hy_) in enumerate(HIP):
        ph=(u*2+[0,.5,.5,0][k])%1;up=max(0,math.sin(ph*math.tau))*.20*(1 if 0<u<1 else 0);sx=.10*math.cos(ph*math.tau)*(1 if 0<u<1 else 0);t1,t2,kx,kz=ik(hx,HPZ,hx+sx,FLZ+up,k%2==0)
        # 小腿原点在膝盖，蹄底比 LG2 的端点就是脚
        group(cam_up,R_@Tr((hx,hy_,HPZ))@Matrix.Rotation(-t1,4,'Y'));group(cam_lo,R_@Tr((kx,hy_,kz))@Matrix.Rotation(-t2,4,'Y'))
PF={'cam_body':(-2.3,-1.05,4.4,4.1),'cam_head':(-.85,-1.0,2.5,2.9),'cam_tail':(-.75,-1.4,1.0,1.6),'cam_up':(-.6,-1.5,1.2,2.0),'cam_lo':(-.45,-1.2,.9,1.6)}
def cndl():   # 石墩上一簇蜡烛：往回走的路上，每一处能歇脚的地方
    ball(ST,.52,(0,0,.10),(1.25,1,.42),j=.05,sub=4);ball(ST2,.34,(.16,-.05,.27),(1.3,1,.45),j=.04,sub=4);ball(ST2,.20,(-.62,-.1,.06),(1.2,1,.6),j=.04,sub=3);candles(.05,-.05,.36,7,.34)
PF['cndl']=(-1.0,-.15,2.0,1.5)
for i in range(CMF):PF[f'camt{i}']=(-2.9,-1.75,5.8,5.1);globals()[f'camt{i}']=(lambda i=i:camt(i))
