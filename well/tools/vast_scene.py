"""第二到第七层的大远景：真的有几百米深。lv1.py vast 层号 目录 采样 倍率 → cN.png 颜色、zN.png 距离。之后跑 vast_fog.py 加空气"""
def farm(m,s=.16):
    """离得远的东西，花纹放大，不然全是噪点"""
    for n in m.node_tree.nodes:
        if n.type=='TEX_NOISE':n.inputs['Scale'].default_value*=s
        if n.type=='BUMP':n.inputs['Distance'].default_value=.5
    return m
def lit(x,y,z,s,c=(1,.60,.26),e=9):box(emi(c,e),(s*.7,.3*s,s),(x,y,z))
def ringp(cx,cz,r,y,n,f):
    for i in range(n):t=i/n*math.tau;f(cx+math.cos(t)*r,y,cz+math.sin(t)*r,t)
def vast(L):
    random.seed(L*77)
    if L in(3,4,5,6,7,8):pal(L)
    [farm(m) for m in(ST,ST2,MO,BN,BARK,STEM,SOIL,PLA,SLA,CLY,GLD,LF,LF2,CRM,WHT,RUS,OCH)+tuple(CAPS)+(CAP,CAP2)]
    if L==2:
        # 谷里一朵大得盖住天的老菇，盖沿上住着一整座镇子
        def mega(x,y,z,h,r,m,hs):
            P_=[(x-h*.06,y,z),(x+h*.05,y,z+h*.5),(x,y,z+h)];tube(STEM,P_,r*.17)
            for i in range(9):a=i/9*6.28;tube(STEM,[(x+math.cos(a)*r*.36,y+math.sin(a)*r*.3,z-4),(x+math.cos(a)*r*.17,y+math.sin(a)*r*.15,z+h*.14),(x+math.cos(a)*r*.12,y+math.sin(a)*r*.12,z+h*.4)],r*.05,True)
            lathe(m,[(r*.98,-.10*r),(r*1.02,-.02*r),(r*.96,.11*r),(r*.80,.24*r),(r*.52,.36*r),(r*.22,.42*r),(0,.43*r)],(x,y,z+h),(.05,.03,0),96,.02)
            lathe(GILL,[(r*.98,-.09*r),(r*.6,.0*r),(r*.16,-.04*r)],(x,y,z+h),(.05,.03,0),96)
            for i in range(90):a=i/90*6.28;tube(STEM,[(x+math.cos(a)*r*.96,y+math.sin(a)*r*.96,z+h-.10*r),(x+math.cos(a)*r*.17,y+math.sin(a)*r*.17,z+h-.03*r)],.007*r)
            lathe(PALEM,[(r*.17,0),(r*.30,-.06*r),(r*.34,-.15*r)],(x,y,z+h*.80),(0,0,0),40,.08);light('POINT',r*r*r*1.5,(x,y-r*.3,z+h-.3*r),(.35,.95,.88),shadow_soft_size=r*.3)
            for i in range(hs):
                a=U(3.4,6.0);q=U(.72,.98);X,Y_=x+math.cos(a)*r*q,y+math.sin(a)*r*q;Z=z+h+r*.40*math.sqrt(max(0,1-q*q))+.01*r;s=r*U(.022,.040);box(PLA,(s*1.6,s*1.4,s*1.7),(X,Y_,Z+s*.8),j=.02);cone(random.choice(CAPS),s*1.7,s*.1,s*1.5,(X,Y_,Z+s*2.3),n=14);lit(X,Y_-s*.8,Z+s*.9,s*.6)
        mega(14,330,-90,122,104,CAPS[1],70);mega(-170,380,-90,110,52,CAPS[3],18);mega(200,390,-90,86,46,CAPS[0],18);mega(-96,190,-70,64,24,CAPS[4],14);mega(104,170,-70,44,20,CAPS[2],10)
        for i in range(64):y=U(90,300);x=U(-.8,.8)*y;h=U(10,30);shroom(x,y,-62-y*.06,h,h*U(.26,.42),random.choice(CAPS),U(-2,2),i%2==0,True,1)
        for x,y,h in((-36,50,28),(44,56,34),(-52,74,30),(64,80,26)):shroom(x,y,-34,h,h*.36,CAPS[int(U(0,5))],U(-2,2),True)
        for i in range(260):y=U(50,260);ball(DOT,U(.18,.5),(U(-.75,.75)*y,y,U(-34,40)),sub=2)
        for i in range(10):x=U(-150,150);hang(x,U(150,260),150,U(40,80),4,7,.5)
        return dict(sun=(.40,.60),sunc=(.62,.60,.85))
    if L==3:
        # 风喉：两面石墙夹着一个大豁口，太阳卡在豁口里，底下是云海
        def pil(x,y,z0,z1,r):
            z=z0
            while z<z1:h=U(3,8);q=r*(1+.24*nz(x*.03,z*.05,y));cone(random.choice([ST,ST,ST2]),q,q*U(.9,1.06),h+.6,(x+U(-.05,.05)*r,y,z+h/2),(U(-.03,.03),U(-.03,.03),U(0,3)),13);z+=h
        n=26
        for i in range(n):
            t=math.pi*(i+.5)/n;r=104+U(-5,8);box(random.choice([ST,ST2]),(30,46,26),(8+math.cos(t)*r*1.02,300,26+math.sin(t)*r*.92),(U(-.05,.05),-t,U(-.05,.05)),j=2.2,b=1.5)
        for s in(-1,1):
            for k in range(6):pil(8+s*(118+k*16+U(-4,4)),300-k*14,-120,60+U(-20,70),24)
        for x,y,z,r in((-52,170,22,13),(-96,130,44,15),(58,150,14,11),(98,118,50,15),(-22,230,2,10),(30,215,-6,9),(-70,92,8,9),(72,84,18,9),(-34,64,-8,5),(40,58,-4,5)):
            pil(x,y,-120,z,r);k=r*.13;(dwell(x,y-r*.3,z,k*1.1) if U(0,1)<.6 else mill(x,y-r*.3,z,k*2.4,U(0,1),6,random.choice([CRM,WHT,RUS])));mill(x+r*.5,y-r*.2,z,k*1.7,U(0,1),6,CRM);lit(x-r*.4,y-r*.9,z-r*.6,r*.10);lit(x+r*.2,y-r*.95,z-r*1.4,r*.10)
        for a,b,y,z in((-90,-50,128,66),(58,98,122,66),(-52,-20,190,44),(30,60,170,40)):
            tube(CL,[(a,y,z),((a+b)/2,y,z-10),(b,y,z)],.25)
            for i in range(9):f=(i+.5)/9;X=a+(b-a)*f;Z=z-20*f*(1-f)*1.9;cloth(random.choice([CRM,WHT,RUS]),X,y,Z,2.6,U(3,5),.3)
        for i in range(24):ball(ST2,U(1,4),(U(-90,100),U(180,320),U(20,110)),(1.3,1,.9),j=.5,sub=2)
        return dict(sun=(.53,.44),sunc=(1,.78,.48))
    if L==4:
        # 叶盘：抬头看，一朵大莲花开在天上，叶子一层一层遮过去
        def PAD(x,y,z,r):
            lathe(random.choice([LF,LF2]),[(0,-.03*r),(r*.6,-.03*r),(r*.95,.02*r),(r,.13*r),(r*1.02,.13*r),(r*.95,.05*r),(r*.5,.01*r),(0,.0)],(x,y,z),(U(-.08,.08)+.10,U(-.09,.09),0),64,.02)
            for i in range(20):a=i/20*6.28;tube(LF2,[(x,y,z-.05*r),(x+math.cos(a)*r*.55,y+math.sin(a)*r*.55,z-.05*r+math.sin(a)*r*.05),(x+math.cos(a)*r*.97,y+math.sin(a)*r*.97,z+.0*r+math.sin(a)*r*.10)],.012*r,True)
            tube(GRN,[(x,y,z),(x+r*U(-.4,.4),y+4,z-70),(x+r*U(-.6,.6),y,-140)],r*.055)
        PET=soft(farm(mat((.72,.46,.44),.6,b=.2,sc=6)));X,Y_,Z=20,215,24
        for k,(n,t,l,w) in enumerate(((11,1.30,60,.36),(10,.98,58,.36),(8,.62,50,.36),(6,.30,40,.36))):
            for i in range(n):a=i/n*6.28+k*.33;d=Vector((math.cos(a)*math.sin(t),math.sin(a)*math.sin(t),math.cos(t)));ball(PET,1,(X+d.x*l*.52,Y_+d.y*l*.52,Z+d.z*l*.52),(l*w*.5,l*.055,l*.56),d.to_track_quat('Z','Y').to_euler(),sub=4)
        ball(emi((1,.76,.40),5),9,(X,Y_-6,Z+12),sub=4);light('POINT',420000,(X,Y_-26,Z+18),(1,.74,.42),shadow_soft_size=8);tube(GRN,[(X,Y_,Z),(X-10,Y_,-30),(X+6,Y_,-150)],5.5);PAD(X-6,Y_-2,Z-15,40)
        for x,y,z,r in((-86,190,44,40),(104,200,22,42),(-46,130,6,24),(66,120,-2,22),(-110,260,86,50),(-20,104,-20,15),(34,84,-18,12),(-66,86,34,20),(76,78,36,18),(6,170,-30,24),(140,270,80,46)):
            PAD(x,y,z,r)
            for i in range(int(2+r*.16)):q=U(-.6,.6)*r;s=r*U(.05,.09);hut(x+q,y-r*U(.2,.7),z+.02*r,s,0);lit(x+q-.3*s,y-r*.72,z+s,s*.6)
        for i in range(70):y=U(50,240);x=U(-.8,.8)*y;tube(GRN,[(x,y,-100),(x+U(-6,6),y,U(-30,10)),(x+U(-14,14),y,U(10,60))],U(.3,1.1),True)
        for i in range(120):y=U(50,220);ball(emi((.95,.85,.5),1.6),U(.12,.34),(U(-.7,.7)*y,y,U(-30,60)),sub=2)
        return dict(sun=(.55,.88),sunc=(.92,.95,.60))
    if L==5:
        # 骨海：站在一副巨大的骨架里面往里看，肋骨像教堂的拱，尽头是头骨
        for k in range(13):
            y=46+k*21;r=52+k*.6+U(-2,2)
            for s in(-1,1):tube(BN,[(s*5,y+4,r*.92),(s*r*.62,y+2,r*.78),(s*r*.98,y-2,r*.16),(s*r*.80,y-8,-r*.42),(s*r*.42,y-13,-r*.70)],3.0-.05*k,True)
            ball(BN,6.5,(0,y+3,r*.95),(1.1,1.2,.8),j=.22,sub=4);tube(BN,[(0,y+3,r*.98),(0,y+9,r*1.30)],2.2,True)
        x,y,z,s=0,336,-26,46
        ball(BN,s,(x,y,z+s*.75),(1.25,1.05,.86),j=.07,sub=6);ball(BN,s*.66,(x,y-s*.55,z+s*.22),(1.45,1,.55),j=.07,sub=5)
        for q in(-1,1):ball(VOID,s*.27,(x+q*s*.50,y-s*.88,z+s*.82),(1,.6,1.05),sub=4);ball(VOID,s*.07,(x+q*s*.12,y-s*1.20,z+s*.36),(.8,.6,1.3),sub=3)
        for i in range(15):cone(BN,s*.05,s*.014,s*.24,(x+(-.72+i*.103)*s,y-s*1.0,z-s*.06),(math.pi,0,0),10)
        for i in range(8):yy=U(70,250);xx=random.choice([-1,1])*U(14,38);boat(xx,yy,-34+U(-2,2),U(3,6),U(-.4,.4),ST2)
        for i in range(60):yy=U(50,320);ball(random.choice([BN,ST2]),U(1.5,7),(U(-60,60),yy,-38),(1.5,1.3,.5),j=.5,sub=3)
        for i in range(26):yy=U(60,300);xx=random.choice([-1,1])*U(8,46);tube(BN,[(xx,yy,-40),(xx+U(-3,3),yy,-24),(xx+U(-6,6),yy,U(-16,-4))],U(.5,1.4),True)
        for i in range(34):yy=U(60,320);lit(U(-44,44),yy,-34+U(0,6),U(.5,.9),(.75,.85,1),5)
        for i in range(9):yy=60+i*26;tube(CL,[(U(-34,-20),yy,U(20,34)),(0,yy,U(4,14)),(U(20,34),yy,U(20,34))],.22);[cloth(CRM,U(-22,22),yy,U(12,20),3,U(6,14),.5) for _ in range(2)]
        return dict(sun=(.50,.52),sunc=(.70,.78,.92))
    if L==6:
        # 倒城：上面一座城倒着，底下一座城正着，中间一条光缝伸到天边
        def TW(x,y,z,w,h,f):
            m=random.choice([ST,PLA,ST2]);box(m,(w,w,h),(x,y,z+f*h/2),j=.15,b=.3);[box(GLD,(w*1.10,w*1.10,w*.07),(x,y,z+f*h*q)) for q in(.45,.8,1)];k=random.random()
            lathe(random.choice([SLA,CLY,GLD]),[(w*.72,0),(w*.62,.2*w*f),(w*.3,.85*w*f),(w*.08,1.3*w*f),(0,2.0*w*f)],(x,y,z+f*h),n=16);tube(GLD,[(x,y,z+f*(h+1.9*w)),(x,y,z+f*(h+2.6*w))],w*.03)
            c=max(2,int(w/2.6));r=int(h/4.2)
            for i in range(r):
                for j_ in range(c):
                    if random.random()<.50:lit(x+(j_-(c-1)/2)*w*.8/c,y-w*.51,z+f*(2.5+i*4.2),1.55,(1,.66,.30),U(4,12))
        for row,(y,n) in enumerate(((58,7),(84,9),(116,11),(156,13),(204,15),(262,17),(330,19))):
            for i in range(n):
                x=(i-(n-1)/2)*y*1.7/n+U(-3,3);c=abs(x)/(y*.8);w=U(7,12)*(1 if row<3 else 1.25);TW(x,y+U(-6,6),-(44+y*.16),w,U(10,26)+c*44+row*2.2,1);TW(x+U(-6,6),y+U(-6,6),46+y*.17,w*U(.9,1.1),U(10,28)+c*46+row*2.4,-1)
        X,Y_=6,250;TW(X,Y_,-90,34,78,1);TW(X+4,Y_+4,100,36,84,-1)
        for a in range(8):t=a/8*6.28;TW(X+math.cos(t)*26,Y_+math.sin(t)*20,-90,9,52,1);TW(X+math.cos(t)*28,Y_+math.sin(t)*20,100,9,56,-1)
        for y in(100,150,210):
            for s in(-1,1):x=s*U(20,40);tube(ST2,[(x-22,y,-8),(x,y,2),(x+22,y,-8)],1.3);[tube(IR,[(x+q,y,-6),(x+q,y,40)],.18) for q in(-12,0,12)]
        for i in range(70):y=U(60,280);lit(U(-.6,.6)*y,y,U(-24,24),.7,(1,.8,.5),9)
        return dict(sun=(.52,.50),sunc=(1,.70,.36))
    if L==8:
        # 深海：海底一条大沟，两边是黑烟囱，中间躺着一副鲸骨，远处有东西游过去，身上一排排灯
        W_=farm(mat((.07,.10,.12),.8,b=.6,sc=4));B_=farm(mat((.05,.08,.10),.6,b=.5,sc=5))
        def CH(x,y,z,h,r):
            k=z
            while k<z+h:t=(k-z)/h;q=U(3,6);R_=r*(1-.6*t)*U(.85,1.15);cone(random.choice([ST,ST2,W_]),R_,R_*U(.8,1),q+1.5,(x+math.sin(k*.09)*r*.25,y,k+q/2),(U(-.08,.08),U(-.08,.08),U(0,3)),12);k+=q
            ball(emi((1,.42,.16),6),r*.22,(x+math.sin(k*.09)*r*.25,y-.2*r,k),(1,1,.5),sub=3)
        for i in range(46):s=-1 if i%2 else 1;y=U(60,340);x=s*(U(26,60)+y*.16*U(.6,1.7));CH(x,y,-70,U(26,96),U(5,12))
        for i in range(240):y=U(50,320);ball(random.choice([ST,ST2,W_]),U(3,13),(U(-.8,.8)*y,y,-62-y*.03),(1.5,1.3,.45),j=.5,sub=3)
        for k in range(11):y=130+k*13;r=30-abs(k-4)*2.2;[tube(BN,[(18+s*3,y,-58),(18+s*r*.9,y-1,-44),(18+s*r*.86,y-3,-22),(18+s*r*.30,y-5,-8)],1.5,True) for s in(-1,1)];ball(BN,3.4,(18,y,-58),(1.1,1.4,.8),j=.2,sub=3)
        # 远处那只：比烟囱林还长
        X=lambda u:-150+270*u;R2=lambda u:4+30*math.sin(min(1,u*1.10)**.85*3.14)**.8
        for k in range(70):u=k/69;ball(B_,R2(u),(X(u),300,40+10*math.sin(u*4)),(.5,.6,.72),j=.03,sub=4)
        for row,(q,c,e) in enumerate(((-.10,(.35,.95,.95),9),(-.44,(.45,.75,1),7),(.25,(1,.72,.38),6))):
            for k in range(46-row*6):u=.08+k*.0195;lit(X(u),300-R2(u)*.60,40+10*math.sin(u*4)+R2(u)*.72*q,1.5-.25*row,c,e)
        cone(B_,30,2,50,(-166,300,40),(0,-1.57,0),24);sheet(B_,lambda u,v:(-10-40*v-(u-.5)*34*(1-.5*v),276,26-46*v),16,12,1.0)
        for i in range(90):y=U(60,260);lit(U(-.7,.7)*y,y,U(-60,-36),U(.4,.9),random.choice([(.35,.95,.9),(.45,.75,1),(1,.6,.3)]),7)
        for i in range(200):y=U(40,240);ball(emi((.55,.85,.9),1.5),U(.10,.30),(U(-.8,.8)*y,y,U(-50,80)),sub=2)
        for i in range(24):y=U(70,240);x=U(-.7,.7)*y;tube(GRN,[(x,y,-66),(x+U(-6,6),y,-20),(x+U(-10,10),y,U(10,50))],U(.4,1.0),True)
        return dict(sun=(.46,.96),sunc=(.35,.66,.78))
    if L==7:
        # 坑底：抬头是很远很远的井口，光落在一只山一样大的石蛙身上
        s=30;x,y,z=14,250,-76;m=ST;ball(m,2.0*s,(x,y,z+1.2*s),(1.02,.8,.86),j=.10,sub=6);ball(m,1.36*s,(x,y-.62*s,z+3.02*s),(1.24,.94,.74),j=.07,sub=6)
        for q in(-1,1):
            ball(m,.46*s,(x+.86*s*q,y-.86*s,z+3.86*s),(1,1,.92),j=.08,sub=5);ball(VOID,.30*s,(x+.88*s*q,y-1.10*s,z+3.84*s),(1,.6,.10),sub=4);ball(m,.92*s,(x+1.55*s*q,y-1.0*s,z+.42*s),(1.35,1.1,.6),j=.14,sub=5);tube(m,[(x+1.35*s*q,y-.9*s,z+2.1*s),(x+1.15*s*q,y-1.7*s,z+1.2*s),(x+.42*s*q,y-1.85*s,z+1.1*s)],.27*s);[ball(m,.13*s,(x+(.16+.13*i)*s*q,y-1.98*s,z+1.12*s),(1,1.2,.9),j=.1,sub=3) for i in range(3)]
        tube(VOID,[(x-1.0*s,y-1.48*s,z+2.72*s),(x-.4*s,y-1.86*s,z+2.56*s),(x+.4*s,y-1.86*s,z+2.56*s),(x+1.0*s,y-1.48*s,z+2.72*s)],.035*s)
        for i in range(130):t=U(3.5,5.9);q=U(.4,1.3);ball(MO,U(.05,.15)*s,(x+math.cos(t)*q*s,y-.6*s+math.sin(t)*.6*s,z+U(3.5,3.95)*s),(1.5,1.2,.4),j=.5,sub=3)
        for i in range(26):a=U(0,6.28);X=x+U(-1.3,1.3)*s;tube(MO,[(X,y-1.5*s,z+3.4*s),(X+U(-2,2),y-1.75*s,z+3.0*s),(X+U(-3,3),y-1.8*s,z+U(2.2,2.8)*s)],U(.3,.8),True)
        for i in range(11):sx=-1 if i%2 else 1;X=sx*U(60,170);yy=U(110,300);tube(BARK,[(X,yy,-120),(X+sx*U(-20,10),yy,20),(X+sx*U(-10,40),yy,170)],U(7,15));fungi(X-sx*8,yy-14,U(-40,20),6,16)
        for i in range(16):yy=U(45,200);X=U(-.75,.75)*yy;statue(X,yy,-44-yy*.05,U(1.6,4.6),ST2)
        for i in range(210):yy=U(45,220);xx=U(-.75,.75)*yy;lit(xx,yy,-42-yy*.05+U(0,4),U(.35,.7),(1,.62,.28),10)
        for i in range(60):yy=U(60,240);ball(emi((.35,.85,.85),2.4),U(.3,.8),(U(-.7,.7)*yy,yy,U(-30,90)),sub=2)
        return dict(sun=(.55,.98),sunc=(.55,.78,.95))
def vshoot(L):
    I=vast(L);json.dump(I,open(f'{OUT}/v{L}.json','w'));sx,sy=I['sun'];w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(*[.45+.3*c for c in I['sunc']],1);b.inputs[1].default_value=[0,0,.30,.42,.34,.30,.20,.14,.14][L]
    # 主光在画面里的「太阳」那边，逆着照过来，边上勾一圈亮
    d=Vector(((sx-.5)*1.5,1,(sy-.5)*.84)).normalized();o=light('SUN',[0,0,2.6,5.0,3.6,3.4,2.4,1.6,1.5][L],(0,0,0),I['sunc'],angle=.03);o=C.objects[-1];k=(d*1+Vector((0,0,.75))).normalized();o.rotation_euler=(-k).to_track_quat('-Z','Y').to_euler()
    if L==7:light('SPOT',3.2e7,(10,150,330),(.60,.82,1),(0,0,0),spot_size=.42,spot_blend=.9,shadow_soft_size=6);q=C.objects[-1];q.rotation_euler=(Vector((14,215,40))-Vector((10,150,330))).to_track_quat('-Z','Y').to_euler()
    light('SUN',.55,(0,0,0),(.55,.65,.85),angle=.5);C.objects[-1].rotation_euler=(math.radians(-52),math.radians(-24),0)
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cam.rotation_euler=(math.radians(90 if L!=7 else 94),0,0);cd.lens=24;cd.clip_end=1200
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SPP;S.cycles.use_denoising=True;S.cycles.max_bounces=3;S.cycles.transparent_max_bounces=4;S.cycles.adaptive_threshold=.05;S.render.resolution_x=round(2200*K);S.render.resolution_y=round(1238*K);S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.exposure=.3;S.render.filepath=f'{OUT}/c{L}.png';bpy.ops.render.render(write_still=True)
    m=bpy.data.materials.new('z');m.use_nodes=True;N=m.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');k=N.new('ShaderNodeCameraData');q=N.new('ShaderNodeMath');q.operation='DIVIDE';q.inputs[1].default_value=500;u=N.new('ShaderNodeOutputMaterial');T_=m.node_tree.links;T_.new(k.outputs['View Distance'],q.inputs[0]);T_.new(q.outputs[0],e.inputs[0]);T_.new(e.outputs[0],u.inputs[0]);bpy.context.view_layer.material_override=m
    S.cycles.samples=4;S.cycles.use_denoising=False;S.view_settings.view_transform='Raw';S.view_settings.exposure=0;S.render.image_settings.color_depth='16';S.render.filepath=f'{OUT}/z{L}.png';bpy.ops.render.render(write_still=True)
