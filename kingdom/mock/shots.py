# 守护王国样图：同一个场面。x 右、y 往里、z 上；奶蛙约 1.5 米高
SP='/tmp/km/sp/';LV={}
def spr(n,x,y,z,h,flip=0,glow=.12):
    im=bpy.data.images.load(SP+n+'.png',check_existing=True);w=h*im.size[0]/im.size[1];m=bpy.data.materials.new('s');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];t=N.new('ShaderNodeTexImage');t.image=im;L.new(t.outputs[0],b.inputs['Base Color']);L.new(t.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.75;L.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=glow;b.inputs['Specular IOR Level'].default_value=.1
    me=bpy.data.meshes.new('p');s=-1 if flip else 1;me.from_pydata([(-w/2*s,0,0),(w/2*s,0,0),(w/2*s,0,h),(-w/2*s,0,h)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=q
    return link(bpy.data.objects.new('p',me),m,(x,y,z))
def tree(x,y,h,c,c2,tr='#3a2a20',lean=0):
    B_=old('plank',tr,sc=1.5);tube(B_,[(x,y,-.1),(x+lean*.4,y,h*.35),(x+lean,y,h*.72)],.10*h/5);
    for k in(-1,1):tube(B_,[(x+lean*.4,y,h*.38),(x+lean*.6+k*h*.12,y,h*.55),(x+lean+k*h*.2,y,h*.68)],.05*h/5)
    # 树冠：几千片小叶子堆成一团一团
    key=(c,c2,R.randrange(4))
    if key not in LV:
        vs=[];fs=[];q=random.Random(hash(key[2])+5);cl=[(q.uniform(-.32,.32),q.uniform(-.16,.16),q.uniform(-.13,.20),q.uniform(.10,.17)) for _ in range(15)]+[(0,0,.05,.2)]
        for a,b_,z,r in cl:
            for _ in range(int(5200*r/.15*.42)):
                u=q.uniform(-1,1);p=q.uniform(0,6.283);w=math.sqrt(1-u*u);k=r*(.72+.34*q.random());o=Vector((a+math.cos(p)*w*k*1.15,b_+math.sin(p)*w*k*.8,z+u*k*.82));d1=Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized();d2=d1.cross(Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1)))).normalized();e=.016*q.uniform(.7,1.4);n=len(vs);vs+=[o-d1*e*1.6,o+d2*e*.7,o+d1*e*1.6,o-d2*e*.7];fs.append((n,n+1,n+2,n+3))
        me=bpy.data.meshes.new('lv');me.from_pydata([tuple(v) for v in vs],[],fs);m=old('wall',c,c2,dirt='#26361c',amt=.55,sc=2.6);me.materials.append(m);LV[key]=me
    o=bpy.data.objects.new('lv',LV[key]);o.location=(x+lean,y,h*.80);o.scale=(h,h,h*1.05);o.rotation_euler=(0,0,U(-.35,.35)+(3.14 if R.random()<.5 else 0));COL.objects.link(o)
def grass(x0,x1,y0,y1,n,c='#5a7a34',h=.22):
    vs=[];fs=[]
    for i in range(n):
        x,y=U(x0,x1),U(y0,y1);k=h*U(.4,1.3);w=.018;l=U(-.1,.1);j=len(vs);vs+=[(x-w,y,0),(x+w,y,0),(x+l,y+U(-.03,.03),k)];fs.append((j,j+1,j+2))
    me=bpy.data.meshes.new('g');me.from_pydata(vs,[],fs);link(bpy.data.objects.new('g',me),old('wall',c,'#7f9440',amt=.2,sc=2))
def palisade(x,y,n,h,c='#6d5136'):
    for i in range(n):q=h*U(.92,1.06);cyl(old('plank',R.choice([c,'#5d452e','#7a5c3e']),sc=2),.13,q,(x+i*.25,y+U(-.03,.03),0),r2=.12,n=12);cyl(old('plank',c,sc=2),.12,.22,(x+i*.25,y,q),r2=.01,n=12)
    [box(old('plank','#4d3826',sc=2),(n*.25+.1,.07,.12),(x+(n-1)*.125,y-.15,h*k)) for k in(.35,.75)]
def torch(x,y,h=1.6,e=34):
    cyl(old('plank','#4a3524'),.035,h,(x,y,0),n=10);cyl(old('rust','#3a332c'),.07,.12,(x,y,h),r2=.09,n=12)
    for i in range(5):ball(em(('#ffb040','#ff8420','#ffd070')[i%3],6),.07-.008*i,(x+U(-.02,.02),y-.02,h+.14+i*.06),(.8,.8,1.5),sub=2)
    pt((x,y-.25,h+.4),e,'#ff9a48',.12)
def tower(x,y,h=3.4):
    W_=old('plank','#6a4e34','#54402a',sc=1.6)
    for a in(-1,1):
        for b in(-1,1):tube(W_,[(x+a*.75,y+b*.5,0),(x+a*.62,y+b*.42,h/2),(x+a*.52,y+b*.38,h)],.06)
    for k in(0,1):tube(W_,[(x-.7,y-.5,h*(.1+.4*k)),(x,y-.47,h*(.3+.38*k)),(x+.6,y-.44,h*(.48+.4*k))],.035)
    box(W_,(1.6,1.2,.1),(x,y,h));[box(W_,(.06,.06,.55),(x+q*.25,y-.56,h+.28)) for q in range(-3,4)];box(W_,(1.62,.07,.07),(x,y-.57,h+.56))
    for a in(-1,1):cyl(W_,.045,1.75,(x+a*.7,y+.4,h),n=10)
    lathe(old('sheet','#8a5a34','#6d4528',sc=1.2),[(1.25,0),(.62,.42),(.05,.86)],(x,y+.1,h+1.75),n=4,r=(0,0,math.pi/4))
def hall(x,y):
    """营地正中的王厅"""
    S_=old('brick','#9a9488','#857f74',sc=.9);W_=old('plank','#6a4a30','#523722',sc=1.4);box(S_,(4.2,2.4,2.0),(x,y,1.0),bev=.05);RF=old('sheet','#8f3c30','#74302a',sc=1.1)
    for s in(-1,1):box(RF,(2.85,2.9,.12),(x+s*1.18,y,2.75),(0,s*.62,0),.02)
    me=bpy.data.meshes.new('g');me.from_pydata([(x-2.1,y-1.2,2),(x+2.1,y-1.2,2),(x,y-1.2,3.5)],[],[(0,1,2)]);link(bpy.data.objects.new('g',me),old('wall','#cdbf9c','#b8a888',amt=.7))
    for q in(-1.2,-.4,.4,1.2):box(W_,(.12,.08,1.5-abs(q)*.9),(x+q,y-1.24,2+.72-abs(q)*.42))
    box(W_,(4.3,.12,.14),(x,y-1.24,2));box(mat('plaster','#1c1410'),(1.0,.1,1.5),(x,y-1.2,.75));box(em('#ffb860',2.6),(.86,.06,1.36),(x,y-1.24,.70));[box(W_,(.1,.12,1.6),(x+q*.52,y-1.28,.8)) for q in(-1,1)]
    for q in(-1.45,1.45):box(em('#ffc070',3),(.5,.06,.6),(x+q,y-1.23,1.1));[box(W_,(.05,.08,.62),(x+q+k*.17,y-1.27,1.1)) for k in(-1.5,0,1.5)]
    cyl(W_,.035,2.0,(x,y-1.1,3.5),n=8)
    fl=[(0,0,0),(.55,-.03,.02),(1.1,.02,-.05),(1.1,.02,-.62),(.55,-.03,-.52),(0,0,-.55)];me=bpy.data.meshes.new('f');me.from_pydata([(x+a,y-1.12+b,5.4+c) for a,b,c in fl],[],[(0,1,4,5),(1,2,3,4)]);link(bpy.data.objects.new('f',me),mat('cloth','#d8a838','#c08c28'));pt((x,y-1.9,1.0),26,'#ffb060',.3)
def snail(x,y,s=1):
    """国王的坐骑：大蜗牛"""
    K=mat('leather','#b98a5a','#9a6c44',rough=.38,coat=.5);SH=old('wall','#a8583a','#7d3a2a',amt=.4,rough=.35,sc=3);S2=old('wall','#e0b070','#c08a4a',amt=.3,rough=.35,sc=3)
    ball(K,.30*s,(x+.1*s,y,.17*s),(3.3,.95,.62),sub=4);ball(K,.23*s,(x+1.02*s,y,.42*s),(.85,.85,1.55),(0,.35,0),4);ball(K,.21*s,(x+1.20*s,y,.74*s),(1.15,.95,.9),sub=4)
    for q in(-1,1):tube(K,[(x+1.25*s,y+q*.08*s,.85*s),(x+1.34*s,y+q*.12*s,1.05*s),(x+1.42*s,y+q*.15*s,1.20*s)],.03*s);ball(mat('leather','#2a1c14',rough=.2),.042*s,(x+1.43*s,y+q*.15*s,1.22*s))
    n=60
    for i in range(n):
        a=i/n*6.283*2.3;r=.60*s*math.exp(-a*.19);w=.30*s*math.exp(-a*.17);ball(SH if (i//3)%4 else S2,w,(x-.12*s-math.cos(a+.6)*r,y-.01*i*.3,.78*s+math.sin(a+.6)*r),(1,.95,1),sub=2)
    box(mat('cloth','#8a2a38','#6a1e2c'),(.62*s,.62*s,.10*s),(x-.05*s,y,1.62*s),(0,-.06,0),.04,4)
def base(sea='#3a5058',ground='#6a7440',far='#55656a',night=0,treec=('#5f7a34','#8a9440')):
    bx(old('wall',ground,'#7d6a42',dirt='#3a3420',amt=.7),(60,11,1.2),(0,5.0,-1.2));box(old('wall','#5c4a34','#4a3a28',amt=.9,sc=1.6),(60,.25,.8),(0,-.52,-.40),bev=.05);water((0,-15,-.62),(120,29),sea,.045,.10)
    for i in range(70):ball(old('wall',R.choice(['#7d7a70','#6c675c','#8a8478']),amt=.6),U(.08,.26),(U(-13,13),U(-.85,-.4),U(-.62,-.5)),(1.3,1,.7),(U(0,3),U(0,3),0),2)
    grass(-14,14,-.5,3.4,5200);grass(-14,14,3.4,9,5000,h=.34)
    hills(62,3,far)
    for i in range(15):tree(-15+i*2.2+U(-.7,.7),U(7.5,10.4),U(5,7.8),*treec,lean=U(-.4,.4))
    for i in range(16):tree(-26+i*3.5+U(-1,1),U(15,22),U(7,10),*treec)
def camp():
    hall(-.6,4.4)
    palisade(-9.0,1.6,6,2.1);tower(-6.6,2.2,3.0);spr('archer',-6.6,2.1,3.05,1.55,1);palisade(7.3,1.6,6,2.1);torch(-7.75,1.0);torch(6.75,1.0);torch(-3.3,1.6,1.5,26);torch(2.6,2.1,1.5,26)
    # 工具铺
    W_=old('plank','#6a4e34',sc=1.6);[cyl(W_,.05,1.7,(4.1+q*.8,2.6,0),n=10) for q in(-1,1)];box(W_,(1.9,.1,.1),(4.1,2.55,1.65));box(W_,(1.7,.5,.08),(4.1,2.3,.72));box(old('sheet','#5a7a86','#486470',sc=2),(2.2,1.3,.06),(4.1,2.35,1.85),(.35,0,0))
    for i in range(3):x=3.55+i*.5;cyl(W_,.022,.75,(x,2.45,.85),n=8);box(old('rust','#8a8a86'),(.24,.09,.11),(x,2.43,1.58))
    spr('shield',5.6,1.2,0,1.5);spr('kn',-4.7,1.0,0,1.55,1);spr('naiwa',3.2,.8,0,1.3,1);spr('mg',-2.1,1.9,0,1.42)
    snail(.95,.2,1.22);spr('king',.90,.55,1.05,2.1,0,.18)
    for x,y,z,s in((9.6,5.2,.9,1),(10.3,6.2,1.5,1.3),(9.9,5.6,2.1,.9),(8.9,6.4,1.2,.8)):
        for k in(-1,1):ball(em('#e05aff',9),.055*s,(x+k*.12*s,y,z),(1.5,.6,.45),(0,k*.35,0),2)
    # 金币
    G_=mat('marble','#f0b830','#d89a20',metal=.9,rough=.25);[cyl(G_,.085,.025,(2.35+U(-.35,.35),.35+U(-.25,.25),.02+U(0,.02)),(U(-.25,.25),U(-.25,.25),0),n=20) for i in range(9)]
    rubble(-13,13,-.3,.5,40,.03,.10)
def frame():return cam_((-.1,-15.6,2.35),(-.1,2,2.02),36.5,1920,900)
def shot1():# 黄昏，厚涂用
    global EXPO;EXPO=.15;FOG.update(c='#f0b890',k=.013,s=19);world('#a8a0b8',.55);sun(58,-52,5.0,'#ffb870',2);base('#5a5a68','#6f7238','#7a6470',treec=('#7a7a30','#b88a38'));camp();return frame()
def shot2():# 月夜，像素用
    global EXPO;EXPO=.55;FOG.update(c='#33506a',k=.020,s=16);world('#4a6a90',.42);sun(50,38,1.7,'#a8c8ff',3);base('#1c3040','#46583a','#2c4258',treec=('#2f5040','#4a6a48'));camp();return frame()

def card(pts,y,c,th=.035,rot=0):
    """一张剪出来的卡纸，立着放"""
    cu=bpy.data.curves.new('k','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=th/2;cu.bevel_depth=.004;s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for q,a in zip(s.points,pts):q.co=(a[0],a[1],0,1)
    s.use_cyclic_u=True
    m=mat('plaster',c,c,rough=.95,scale=2.2,bump=.35);return link(bpy.data.objects.new('k',cu),m,(0,y,0),(math.pi/2,0,rot))
def wavy(x0,x1,z,amp,n,zb,ph=0,f=1):return [(x0+(x1-x0)*i/n,z+amp*(math.sin((x0+(x1-x0)*i/n)*f+ph)+.45*math.sin((x0+(x1-x0)*i/n)*f*2.3+ph*2))) for i in range(n+1)]+[(x1,zb),(x0,zb)]
def ctree(x,y,h,cs):
    card([(x-.09,0),(x+.09,0),(x+.05,h*.8),(x-.05,h*.8)],y+.05,'#5a3f36')
    for k,(z,r) in enumerate(((.60,.27),(.80,.24),(.97,.17))):
        n=10;P=[]
        for i in range(n):
            a0=i/n*6.283
            for j in range(6):a=a0+j/6*6.283/n;q=r*h*(1+.13*math.sin(j/6*math.pi));P.append((x+U(-.0,.0)+math.cos(a)*q*1.08,h*z+math.sin(a)*q*.8))
        card(P,y-.09*k,cs[k])
def shot3():# 纸雕
    global EXPO;EXPO=.75;FOG.update(c='#f2d9c0',k=.001,s=20);world('#dfe3ee',.75);sun(38,-34,3.4,'#ffe2b8',3)
    box(mat('plaster','#f6cf9a','#f6cf9a',rough=1),(80,.1,40),(0,17,8));cy=lambda x,z,r,y,c:card([(x+math.cos(i/48*6.283)*r,z+math.sin(i/48*6.283)*r) for i in range(48)],y,c);cy(4.6,6.0,1.7,16.4,'#fff0c4');cy(4.6,6.0,1.25,16.1,'#ffdf8a')
    for i,(z,c,y) in enumerate(((5.0,'#f0a98a',15),(4.2,'#d98a86',13.2),(3.3,'#a8708a',11.4),(2.5,'#6f5f8a',9.6))):card(wavy(-20,20,z,.55-.06*i,120,-2,i*2.1,.42+.1*i),y,c)
    for x,z,s in((-6,6.6,1),(1.2,7.0,.7),(8.6,7.0,.8)):card([(x+math.cos(a/24*6.283)*s*(1.4+.25*math.sin(a/24*6.283*5)),z+max(-.12,math.sin(a/24*6.283)*s*.45+.1*abs(math.sin(a/24*6.283*3)))) for a in range(24)],14.2,'#fff6ea')
    A=(('#2f6a68','#3f8478','#63a088'),('#c8643c','#dd8248','#eba65c'),('#3d7a5c','#5a9a62','#86b86a'))
    for i in range(9):ctree(-11.5+i*2.9+U(-.4,.4),U(6.6,8.2),U(4.4,5.8),A[i%3])
    for i in range(6):ctree(-12.4+i*5+U(-.4,.4),U(4.9,5.4),U(3.2,4.1),A[(i+1)%3])
    box(mat('plaster','#8fae58','#8fae58',rough=1),(60,9,.3),(0,4.2,-.15));card(wavy(-20,20,.10,.05,300,-.6,0,5),-.36,'#7a9c48');card(wavy(-20,20,-.12,.05,300,-.9,1,4.2),-.50,'#a3754a')
    for i,c in enumerate(('#8fd0d0','#58b0be','#3a8fae','#2c6f96')):card([(-20+k*.1,-.55-.33*i+.10*abs(math.sin(k*.1*2.2+i))) for k in range(401)]+[(20,-4),(-20,-4)],-.9-i*.55,c)
    # 王厅
    y=3.6;x=-.6;card([(x-2,0),(x+2,0),(x+2,2),(x-2,2)],y,'#f3e2bf');card([(x-2.5,1.9),(x+2.5,1.9),(x,3.9)],y-.16,'#c8493c');card([(x-1.7,2.05),(x+1.7,2.05),(x,3.4)],y-.24,'#f3e2bf');card([(x-.5,0),(x+.5,0),(x+.5,1.1)]+[(x+math.cos(a/10*3.14)*.5,1.1+math.sin(a/10*3.14)*.4) for a in range(11)]+[(x-.5,1.1)],y-.10,'#6a3a30');[card([(q-.28,.8),(q+.28,.8),(q+.28,1.45),(q-.28,1.45)],y-.08,'#ffc65a') for q in(x-1.3,x+1.3)];card([(x-.04,3.8),(x+.04,3.8),(x+.04,5.4),(x-.04,5.4)],y,'#5a3f36');card([(x+.04,5.4),(x+1.2,5.3),(x+.9,5.05),(x+1.2,4.75),(x+.04,4.8)],y-.06,'#f0b43a')
    # 墙、塔、铺子
    for s,cx in((-1,-7.7),(1,7.6)):[card([(cx+i*.34-.15,0),(cx+i*.34+.15,0),(cx+i*.34+.15,1.8),(cx+i*.34,2.1),(cx+i*.34-.15,1.8)],1.4-.05*(i%2),('#9a6a44','#84583a')[i%2]) for i in range(-3,4)];card([(cx-1.25,1.2),(cx+1.25,1.2),(cx+1.25,1.36),(cx-1.25,1.36)],1.25,'#5e3e2c')
    tx=-5.3
    for a in(-1,1):card([(tx+a*.8-.07,0),(tx+a*.8+.07,0),(tx+a*.5+.06,2.8),(tx+a*.5-.06,2.8)],2.3,'#7a5238')
    card([(tx-.75,.4),(tx-.68,.3),(tx+.62,2.2),(tx+.55,2.3)],2.24,'#8f6444');card([(tx-.95,2.7),(tx+.95,2.7),(tx+.95,2.86),(tx-.95,2.86)],2.1,'#5e3e2c');card([(tx-.8,2.86),(tx+.8,2.86),(tx+.8,3.35),(tx-.8,3.35)],1.95,'#9a6a44');card([(tx-1.15,4.5),(tx+1.15,4.5),(tx,5.4)],2.0,'#c8493c');[card([(tx+a*.72-.05,2.8),(tx+a*.72+.05,2.8),(tx+a*.72+.05,4.55),(tx+a*.72-.05,4.55)],2.25,'#7a5238') for a in(-1,1)]
    mx=4.35;[card([(mx+a*.8-.05,0),(mx+a*.8+.05,0),(mx+a*.8+.05,1.7),(mx+a*.8-.05,1.7)],2.5,'#7a5238') for a in(-1,1)];[card([(mx-1.05+i*.35,1.62),(mx-.7+i*.35,1.62),(mx-.7+i*.35,2.15),(mx-1.05+i*.35,2.15)],2.3,('#e8e0d0','#4a8a9a')[i%2]) for i in range(6)]
    # 蜗牛：一圈圈叠起来
    sx=1.05;card([(sx-1.35,.02),(sx+1.1,.02),(sx+1.55,.35),(sx+1.62,1.05),(sx+1.42,1.28),(sx+1.12,1.15),(sx+1.02,.7),(sx+.4,.5),(sx-.6,.42)],.55,'#e3a86c')
    for k in(0,.2):card([(sx+1.36+k,1.2),(sx+1.42+k,1.2),(sx+1.5+k*1.4,1.62),(sx+1.42+k*1.4,1.62)],.6,'#e3a86c')
    for i,(r,c) in enumerate(((.92,'#b4523c'),(.70,'#d8784a'),(.48,'#f0b070'),(.26,'#b4523c'))):cy(sx-.18+i*.05,1.0-i*.03,r,.45-i*.09,c)
    st=lambda n,x_,y_,z_,h_,f=0:spr(n+'_w',x_,y_,z_,h_,f,.25)
    st('king',sx-.15,.62,1.05,2.05);st('archer',tx,2.05,2.9,1.55,1);st('shield',6.0,1.0,0,1.5);st('kn',-3.9,.9,0,1.55,1);st('naiwa',3.55,.7,0,1.3,1);st('mg',-2.2,1.6,0,1.42)
    for i in range(7):cy(2.45+U(-.4,.4),.06+U(0,.03),.09,.2+U(-.2,.3),'#ffc93a')
    return cam_((-.1,-15.6,2.5),(-.1,2,2.02),36.5,1920,900)
