"""第三到第七层每一间怎么摆"""
def rshelf(x0,x1,z):
    """崖上伸出来的石台"""
    c,w=(x0+x1)/2,(x1-x0)/2
    for k in range(5):q=w*(1-.17*k);box(random.choice([ST,ST2]),(q*2,2.6-.3*k,.30),(c+U(-.1,.1),.5,z-.15-.29*k),(0,0,U(-.02,.02)),j=.10,b=.06)
    moss(x0,x1,-.7,1.6,z,int(w*6));[vine(U(x0+.3,x1-.3),-.75,z-.1,U(.6,2),.025) for _ in range(int(w*1.6))];stack(c+U(-w,w)*.4,2.6,z-9,z-.8,w*.42)
def strata(x0,x1,z,bot):
    """一层一层的页岩，边上参差"""
    q=z
    while q>bot:
        h=U(.20,.46);x=x0
        while x<x1-.05:w=min(U(1.6,4.4),x1-x);d=U(-.22,.22);box(random.choice([ST,ST,ST2]),(w-.02,3.5,h-.025),(x+w/2,.55+d,q-h/2),(U(-.006,.006),U(-.008,.008),0),j=.05,b=.04);x+=w
        q-=h
    moss(x0,x1,-1.2,2,z,int((x1-x0)*1.8));[vine(U(x0,x1),-1.32,z-.05,U(.5,2.2),.022) for _ in range(int((x1-x0)*.5))]
def deep_play():
    w=R['w'];bot=R['v0']-3;L=R['L']
    if L==4:dye(SOIL,(.05,.055,.03),(.13,.13,.07))
    for x0,x1,z,k in R['solids']:rshelf(x0,x1,z) if k=='shelf' else deck(x0,x1,z,bot) if k=='wood' else strata(x0,x1,z,bot) if L==3 else soil(x0,x1,z,bot) if L==4 else ledge(x0,x1,z,bot)
    if L==5:
        for x0,x1,z,k in R['solids']:
            for i in range(int((x1-x0)/2.6)):x=U(x0+.6,x1-.6);q=random.random();(ball(BN,U(.25,.5),(x,-1.2,U(-4.6,-.9)),(1.3,.6,.9),(0,U(-1,1),0),j=.25,sub=3) if q<.4 else tube(BN,[(x,-1.2,U(-4,-1)),(x+U(-1,1),-1.34,U(-4,-1)),(x+U(-2,2),-1.2,U(-4,-1))],U(.08,.18),True))
    if L==6:
        for x0,x1,z,k in R['solids']:
            if k=='shelf':box(GLD,(x1-x0-.3,.10,.10),((x0+x1)/2,-.82,z-.16),j=.02);continue
            for q in(-.42,-1.9,-3.6):box(GLD,(x1-x0,.10,.13),((x0+x1)/2,-1.27,z+q),j=.02)
            for i in range(int((x1-x0)/3)):x=x0+1.5+i*3;add(ring(.42,.06),GLD,(x,-1.30,z-1.15),(1.57,0,0));ball(GLD,.13,(x,-1.32,z-1.15),(1,.5,1),sub=3)
    if L==3:
        fl=[CRM,CRM,WHT,RUS]
        if RM=='w1':
            for x,s in((3.0,1.1),(11.6,.8),(26.6,1.2),(43.0,1.0),(49.4,1.35)):z=0 if x<14 else 3.2;mill(x,2.3,z,s,U(0,1),6,random.choice([CRM,WHT,RUS]))
            flags(-1,13,2.6,6.6,1.0,16,fl);flags(18,31,2.8,9.2,1.1,15,fl);flags(37,55,2.8,9.4,1.3,20,fl);dwell(7.0,3.2,0,1.0);tent(21.2,1.6,3.2,.95,CRM);barrel(28.9,1.7,3.2,.9);sack(9.9,1.5,0,.9);ladder(4.9,1.9,0,3.6,.3);horn(24,2.2,5.4,1.3,(1.4,0,2.2));[tube(WD,[(24+q,2.4,3.2),(24,2.2,5.6)],.06) for q in(-.6,.6)]
            for x,z in((16.2,-4),(32.2,-4),(36,-4)):stack(x,4.5,z-3,U(-2.5,-.5),1.1)
            bloom(1.4,1.6,0,5,.9);bloom(19.6,1.5,3.2,5,1);bloom(39.8,1.6,3.2,5,1);bloom(46.4,1.6,3.2,6,1.1,PNK);statue(46.6,3.2,3.2,.7);banner(51.8,2.6,7.4,1.1,2.8,RUS)
        if RM=='w2':
            for a,b in R['shade']:parasol((a+b)/2,1.0,0,1.15)
            flags(-1,16,2.9,7.6,1.3,18,fl);flags(24,40,2.9,7.8,1.3,18,fl);flags(48,61,2.9,7.6,1.0,14,fl)
            for x,s in((4.4,1.2),(17.2,1.0),(27.4,1.3),(41.0,1.1),(51.0,1.0)):mill(x,2.6,0,s,U(0,1),random.choice([5,6,7]),random.choice([CRM,WHT]))
            ribs(37.8,4,1.2,2.0,0,3.4);skull(43.2,1.9,0,1.0);tent(19.0,1.9,0,.8,CRM,0);junk(29.4,32,1.7,0,4);[tube(WD,[(28.6+q,1.4,0),(28.6,1.2,2.4)],.05) for q in(-.5,.5)]
            for x in(1.2,14.4,25.8,38.2,49.8,57.0):bloom(x,1.5,0,5,1.0,PNK if x>30 else None)
            for x in(53.6,55.2):stack(x,.9,0,4.4,.48)
            box(ST,(2.7,1.6,.5),(54.4,.9,4.65),j=.08,b=.06);banner(58.6,2.4,5.2,.9,2.4,RUS);snail(7.0,2.4,0,.8)
        if RM=='w3':
            for x in(-.4,21.6):[stack(x+U(-.3,.3),2.6,z,z+4.2,1.7) for z in range(-6,28,4)]
            flags(1,20,2.7,11.2,1.6,20,fl);flags(2,21,2.7,17.8,1.4,20,fl);flags(1,20,2.7,24.6,1.2,20,fl);mill(3.4,2.4,0,1.2,.4);mill(13.4,2.0,6.2,1.0,.9,5,WHT);mill(12.2,2.2,12.6,.9,.2,6);mill(9.4,2.2,19,1.3,.7,7,WHT);tent(14.0,1.7,12.6,.0001,CRM,0) if 0 else sack(14.6,1.4,12.6,.9)
            bloom(11,1.5,6.2,5,1);bloom(8.0,1.5,12.6,5,1,PNK);bloom(12.6,1.5,19,6,1.1);bloom(18.6,1.6,0,5,1);statue(16.4,3.6,18.9,.62);[bellp(6+i*1.3,2.4,26.6+.4*math.sin(i*2),.5) or tube(CL,[(6+i*1.3,2.4,27.2),(6+i*1.3,2.4,31)],.012) for i in range(9)]
            fungi(1.6,1.3,.02,5);barrel(10.0,1.8,0,1)
    if L==4:
        if RM not in('p3','p4','p5','p6','g4'):
            for x in range(1,int(w),7):reed(x+U(-1,1),2.4,0 if RM=='p1' else (0 if x<8 else 3.6 if 22<x<37 else 8.2 if x>37 else -3.4),6,2.4)
        for a,b,z in R['water']:
            for i in range(int((b-a)/4.2)):x=a+2+i*4.2+U(-.8,.8);pad(x,2.6+U(0,.8),z+.06,U(1.0,1.7),stem=3.4);(lotus(x+U(-.8,.8),2.0,z+.12,U(.7,1.1),i%2==0) if i%2 else 0)
            for i in range(int((b-a)*.9)):x=U(a+.4,b-.4);reed(x,U(1.6,2.4),-3.4,3,U(1,2.8))
            for i in range(int((b-a)*.35)):ball(ST2,U(.25,.7),(U(a+.5,b-.5),U(1.2,2.4),-3.3),(1.3,1,.7),j=.4,sub=3)
        if RM=='p1':
            pad(4.0,3.2,3.4,2.5,LF,3.5,.10,1.6);pad(9.6,3.4,2.2,1.6,LF2,2.4);hut(4.4,2.9,0,1.0,1);lotus(10.8,1.6,.0,1.1);lotus(27.4,1.7,0,1.0);pad(29.2,3.2,2.9,2.0,LF,3);jars(1.6,2.4,1.5,3);hut(47.6,2.9,0,1.05,1);pad(45.2,3.4,3.3,2.3,LF2,3.4,.1,1.4);lotus(49.8,1.6,0,1.2);barrel(6.7,1.9,0,.9);bloom(2.2,1.6,0,5,1);bloom(44.4,1.5,0,5,1,PNK)
            for x in(36.0,37.0,38.0):tube(BARK,[(x,1.0,4.4),(x+U(-.3,.3),.3,1.8),(x+U(-.3,.3),0,-1.7)],.22,True);tube(BARK,[(x-.6,.6,1.2),(x,.1,.4),(x+.6,.5,-.4)],.14)
            box(IR,(3.2,.16,.12),(37,.0,-1.62));[box(IR,(.10,.12,2.4),(35.6+i*.47,.0,-.5)) for i in range(7)];statue(20,2.9,-3.4,.55,ST2);[lotus(x,.9,-3.4,.7) for x in(14.4,24.0,33.0,41.6)]
        if RM=='p2':
            pad(2.6,3.2,3.0,2.2,LF,3);lotus(6.4,1.5,0,1.0);hut(2.6,2.9,0,.95,1);hut(26.0,2.9,3.6,1.0,1);pad(30.6,3.4,7.0,2.6,LF2,3.6,.1,1.4);lotus(24.0,1.5,3.6,1.0);jars(28.4,2.4,5.0,3);[tube(CLY,[(q,1.9,3.6),(q,1.9,4.2)],.30) for q in(33.8,35.2,36.4)];pad(42.0,3.2,11.6,2.6,LF,3.4);hut(41.4,2.9,8.2,1.1,1);lotus(45.6,1.6,8.2,1.2);statue(48.8,3.0,8.2,.75);bloom(39.0,1.5,8.2,5,1);bloom(51.2,1.5,8.2,6,1.1,PNK);box(ST,(1.1,.8,.6),(10.4,1.3,-3.1),j=.05,b=.05);box(GLD,(1.14,.1,.08),(10.4,.86,-3.0));statue(18.8,2.6,-3.4,.6,ST2);[lotus(x,1.0,-3.4,.7) for x in(12.6,17.2,20.8)];arch(14,16,-3.4,1.4,2.2,.5,1.0)
        if RM=='p3':
            hut(2.0,2.9,0,1,1);lotus(3.8,1.6,0,1.1);reed(1,2,0,6,2.6);tent(61.8,2.2,0,.8,CRM,0);lotus(59.2,1.7,0,1.2);bloom(62.8,1.5,0,5,1);[lotus(x,1.0,-3.4,.7) for x in(8,17.6,27,37,46.6,55.4)];spine(27,2.2,-2.9,9,.7);skull(35.6,1.9,-3.4,1.2);skull(13.4,1.9,-3.4,.9);statue(51.6,2.8,-3.4,.7,ST2)
    if L==5:
        for i in range(int(w/5.4)):x=2+i*5.4+U(-1,1);q_=[c[2] for c in R['solids'] if c[0]+.5<x<c[1]-.5];bigrib(x,3.0+U(0,.8),-.2+(max(q_) if RM in('b6','b7') and q_ else -30 if RM in('b6','b7') else 0),U(4.6,7.6),U(.7,1.1),random.choice([-1,1]))
        spine(-1,3.9,7.6,int(w*1.12),.98,.5,1)
        S2={'b1':((4.4,.9),(12.4,.8),(27.0,1.2),(45.0,1.0)),'b2':((9.8,.9),(24.4,1.3),(39.4,1.0)),'b3':((31.4,.8),),'b4':((8.4,1.1),(20.6,.8))}.get(RM,())
        for x,s in S2:skull(x,2.1,0,s)
        if RM=='b1':boat(24.6,2.5,.6,1.0,.2,ST2);tent(30.4,1.8,0,.8,CRM,0);lamp(7.2,1.7,2.6,1.4);tube(BN,[(7.2,2.4,0),(7.4,2.2,3.4),(7.1,1.6,4.0)],.10);boat(43,2.7,.7,1.1,-.22,ST2);candles(48.6,1.6,0,5,.5);[bigrib(x,1.6,-5,4.6,.6,q) for x,q in((16.4,1),(19.6,-1),(34.4,1),(37.8,-1))]
        if RM=='b2':mural(6.0,2.7,2.5,2.8,2.6,2);boat(13.6,2.6,.6,1.0,.18,ST2);[box(ST,(.6,1.8,.78),(33+q,.8,.4+i*.76),j=.06,b=.06) for q in(-.8,.8) for i in range(6)];box(ST,(2.6,1.9,.8),(33,.8,4.9),j=.08,b=.08);candles(36.6,1.6,0,6,.6);candles(20.4,1.6,0,5,.5);tent(43.4,1.8,0,.85,CRM,0);[tube(CHN(),[(q,1.2,9),(q,1.2,5.2)],.03) for q in(32.6,33.4)]
        if RM=='b4':
            for i,z in enumerate((2.4,7.2,12.0,16.8,21.4)):bigrib(-.6,2.6,z-3,5.6,1.0,1);bigrib(24.6,2.6,z-1.4,5.6,1.0,-1);bigrib(5+(i%2)*9,3.6,z-1,5.2,.8,1 if i%2 else -1)
            spine(-1,3.9,13.4,27,.9,.5,1);skull(18.0,2.0,3.9,.9);skull(4.0,2.0,7.8,1.0);boat(21.2,2.7,16.4,1.2,.15,ST2);candles(9.4,1.5,11.7,5,.5);tent(4.6,1.8,10.4,.7,CRM,0);skull(20.0,2.3,15.6,.7);lamp(12.4,1.7,5.2-1.2,1.0)
            for x,z in((12.2,2.6),(9.4,9.1),(23.2,15.6),(17,0)):bloom(x,1.4,z,4,.9)
            [tube(CHN(),[(x,1.6,z+6),(x,1.6,z)],.03) for x,z in((6.0,13),(16.0,8),(20.4,8.6),(2.2,14))]
        if RM=='b3':
            for x in(1.0,9.6,14.6,20.4,24.8,33.0):column(x,2.6,0,9,.42)
            bricks(-1,35,0,9,3.2,lambda x,z:nz(x*.2,z*.25,11)>.22);box(WD,(4.2,.12,.14),(17.5,2.4,3.55));tube(IR,[(4.2,1.6,2.45),(4.2,1.6,5.4)],.018);cone(IR,.13,.05,.09,(4.2,1.6,2.36));tube(WD,[(12,2.4,3.62),(12,1.0,3.62)],.07)
            for i in range(3):cone(CRM,.055,.05,.42,(30.8+i*.5,.9,.45),n=12);box(ST2,(.34,.4,.24),(30.8+i*.5,.95,.12),j=.02)
        for i in range(int(w*.8)):tube(BN,[(x:=U(0,w),U(-.9,1.6),.05),(x+U(-.3,.3),U(-.9,1.6),U(.04,.14))],.035,True)
    if L==6:
        for i in range(int(w/6)+1):x=1.5+i*6+U(-.6,.6);column(x,2.7,0 if RM!='g6' or x<6 or x>50 else 4.6,9.2,.40)
        for i in range(0 if RM=='c4' else int(w/4.6)):x=3+i*4.6+U(-1,1);tower(x,3.6,9.4,U(.8,1.15),U(1.8,3.8),-1)
        for i in range(0 if RM=='c4' else int(w/11)+1):chand(5+i*11+U(-1,1),1.9,5.6,U(.8,1.05))
        for i in range(int(w/7) if RM!='g6' else 0):x=4+i*7+U(-1.4,1.4);arch(x-1.1,x+1.1,0,1.4,2.7,.42,.8);(box(VOID,(1.9,.05,2.2),(x,3.2,1.1)) if i%2 else (box(PLA,(2.0,.05,2.5),(x,3.5,1.2)),box(AMB,(.40,.05,.46),(x-.42,3.42,1.55)),box(AMB,(.28,.05,.34),(x+.48,3.42,1.02)),box(WD,(.7,.05,1.1),(x+.1,3.40,.45)),light('POINT',34,(x,2.5,2.0),(1,.6,.28),shadow_soft_size=.1)))
        if RM=='c4':
            for x in(-.5,24.4):[column(x,2.2,z,6.4,.62) for z in(0,6.6,13.2,19.8)]
            for x in(7.6,16.4):[column(x,3.4,z,6.4,.40) for z in(0,6.6,13.2)]
            for x,z in((4.4,11.2),(20.6,13.4),(12,17.8),(3.4,19),(19,20.6)):tower(x,3.8,z+2,U(.8,1.1),U(2,3.4),-1)
            for x,z in((11.6,5.2),(2.2,7.8),(20.2,15.6),(1.5,0)):candles(x,1.3,z,11,.9);light('POINT',60,(x,.2,z+.7),(1,.56,.22),shadow_soft_size=.2)
            for x,z in((16.2,7.2),(7.0,15.4),(21.4,20)):chand(x,1.9,z,.9)
            [bellp(x,2.3,z,s) for x,z,s in((16.4,11.6,.8),(6.8,8.8,.6),(11.6,16.4,1.1))]
            for x,z,m in((5.8,10.2,RUS),(17.2,7.6,OCH),(22.4,21,RUS),(1.8,14.6,OCH)):banner(x,2.6,z,1.0,2.6,m)
            [statue(x,2.7,z,s,GLD if s>.6 else ST2) for x,z,s in((17.0,3.9,.5),(16.6,9.1,.45),(6.0,11.7,.45),(22.2,15.6,.7))];barrel(4.4,1.7,1.3,.8);jars(7.0,2.2,2.9,3)
        if RM=='c1':[box(ST,(.62,1.9,.78),(38+q,.8,.4+i*.76),j=.06,b=.06) for q in(-.78,.78) for i in range(6)];box(GLD,(2.6,2.0,.5),(38,.8,4.8),j=.03);jars(9.6,2.3,1.5,4);candles(20,1.6,0,8,.9);banner(28.4,2.4,6.4,1.1,2.8,RUS);gong(24.6,2.0,0,.95);bloom(44.6,1.5,0,5,1,PNK);barrel(11.0,1.8,0,1)
        if RM=='c2':[box(ST,(.62,1.9,.78),(44+q,.8,.4+i*.76),j=.06,b=.06) for q in(-.78,.78) for i in range(6)];box(GLD,(2.6,2.0,.5),(44,.8,4.8),j=.03);[banner(x,2.3,6.2,1.1,2.8,m) for x,m in((11,RUS),(21.4,OCH),(31.4,RUS),(40.4,OCH))];candles(4.4,1.6,0,6,.7);candles(38.2,1.6,0,9,1);organ(26.8,2.6,0,5,.7)
        if RM=='c3':[candles(x,1.5,0,4,.5) for x in(10.7,14.1,17.5,20.9)];candles(28,1.6,0,18,1.8);statue(30.6,3.6,0,1.15,GLD);banner(25.2,2.4,6.6,1.2,3.2,RUS);banner(33.6,2.4,6.6,1.2,3.2,RUS);box(ST2,(1.8,1.2,.7),(28,1.1,.35),j=.05,b=.05)
    if L==7:
        gap=lambda x:RM=='z3' and 14.6<x<39.4   # 石掌那间中间是空的
        for i in range(int(w/4)):x=U(0,w);gap(x) or gap(x-1.5) or gap(x+1.5) or roots(x-1,x+1,3.0,1,11,3,.2)
        for i in range(int(w/3.4)):x=1+i*3.4+U(-1,1);gap(x) or bloom(x,U(1.4,2),0,random.choice([4,6]),U(.8,1.2),random.choice([None,None,PNK]))
        for i in range(int(w/5)):x=2+i*5+U(-1,1);gap(x) or fungi(x,1.2,.02,6,1.2)
        if RM=='z1':
            for k,x in enumerate(R['doors']):
                if k==5:column(x-1.5,1.6,0,6,.36);column(x+1.5,1.6,0,6,.36);continue
                [box(ST,(.6,1.8,.78),(x+q,.8,.4+i*.76),j=.06,b=.06) for q in(-.82,.82) for i in range(6)];box(ST,(2.7,1.9,.8),(x,.8,4.9),j=.08,b=.08);moss(x-1.3,x+1.3,.1,1.6,5.3,8)
            gong(5.4,2.2,0,.9);bellp(6.9,1.9,0,1.0);deadlamp(15.6,1.8,3.0,3);deadlamp(17.0,2.0,3.8,3,CRM);mill(25.6,2.4,0,1.1,.5);pad(36.4,2.6,2.6,1.7,LF,2.6);lotus(35.0,1.8,0,1);skull(46.6,1.9,0,1.1);bigrib(45,2.6,0,5,.8,1);tower(55.4,3.4,9.4,1.1,3.6,-1);[barrel(62,1.7,0,1),statue(63.6,2.8,0,.6)]
        if RM=='z2':
            tent(25.0,2.0,0,1.15,RUS,1);[deadlamp(x,2.2,z,3) for x,z in((13.4,4.2),(17,4.9),(28.6,4.4))];sack(23.0,1.5,0,.9);sack(27.4,1.7,0,1.0,OCH);barrel(28.4,1.9,0,1);[sack(x,2.4,0,.7,random.choice([CRM,OCH,RUS])) for x in(8,9.2,10.2)];junk(6.6,12.4,1.9,0,16)
            for x in(20.9,21.2,21.5,21.8,22.1):tube(WD,[(x,U(-.3,.1),.04),(21.5+U(-.1,.1),-.1,.24)],.055)
            [ball(ST2,.13,(21.5+math.cos(a)*.62,-.1+math.sin(a)*.4,.06),j=.3,sub=3) for a in [i/9*6.28 for i in range(9)]];light('POINT',60,(21.5,-.5,.6),(1,.52,.22),shadow_soft_size=.2);[cone(CRM,.05,.05,U(.1,.4),(x,1.6,.1),n=10) for x in(14,15,16)]
CHN=lambda:IR
def deep_mid():
    w=R['w'];L=R['L'];vert=R['h']>20
    if L==3:
        n=int(w/(9 if not vert else 6))+1
        for i in range(n):x=-2+i*(w+4)/n+U(-1,1);stack(x,12+U(-1.5,2.5),-8,U(1,7) if not vert else 32,U(1.1,1.9))
        for i in range(int(w/14)+(4 if vert else 0)):
            x=6+i*14+U(-2.5,2.5) if not vert else U(1,21);z=U(.5,6.5) if not vert else 2+i*4.6;s=U(.9,1.4);[cone(random.choice([ST,ST2]),(2.6-.42*k)*s,(2.2-.42*k)*s,.55*s,(x,11,z-.28*s-.5*k*s),(0,.03,U(0,3)),11) for k in range(5)];moss(x-2*s,x+2*s,9.6,12,z,9,1.3);(dwell(x-.2,11.4,z,.72*s) if i%2 else mill(x,10.8,z,1.15*s,U(0,1),6,random.choice([CRM,WHT])));rope((x,11,z+2.5),(x,11,z+15),.04,0,CL)
        for i in range(int(w/12)+1):a=i*12-2;z=U(6.5,9);flags(a,a+13,10.4,z,1.7,13,[CRM,WHT,RUS])
    if L==4:
        for i in range(int(w/5.4)+1):x=-1+i*5.4+U(-1.6,1.6);z=U(-1.5,8.4)+(3 if RM=='p2' else 0);r=U(1.8,3.2);pad(x,11.5+U(-1,2.5),z,r,None,18,.08,1.5);(hut(x+U(-.6,.6),10.8,z+.05,U(.8,1.2),1) if i%2==0 else lotus(x,10.6,z+.1,2.0))
        for i in range(int(w/3.6)):x=U(-2,w+2);reed(x,9.6,-6,2,U(6,10))
        for i in range(int(w/14)+1):fall(6+i*14+U(-2,2),14.5,-7,14,U(.8,1.8))
    if L==5:
        for i in range(int(w/9.6)+1):x=-2+i*9.6;[bigrib(x+q*1.6,11+q,-7,U(13,17),1.5,1) for q in(-.5,.5)]
        spine(-3,13,9.6,int(w*.62),1.9,.8);x0=w*.62;ball(BN,3.6,(x0,12.4,1.6),(1.5,1,.95),(0,.12,0),j=.16,sub=5);[ball(VOID,.95,(x0+q,9.1,2.4),sub=4) for q in(-1.5,1.5)];[cone(BN,.24,.03,1.3,(x0-2+i*.62,9.4,-1.5),(math.pi,0,0),10) for i in range(7)]
        for x,z,q in((w*.18,1.5,.2),(w*.42,4.4,-.15),(w*.88,2.6,.12)):boat(x,10,z,1.6,q,ST2);tube(ST2,[(x,10,z),(x+.3,10,z+3.6)],.08);cloth(CRM,x+.7,9.9,z+3.4,1.4,2.4,.6)
    if L==6:
        for i in range(int(w/5.6)+1):x=-2+i*5.6+U(-1,1);tower(x,11.6+U(-1,2.4),12.6,U(1.2,2.0),U(2.6,6.6),-1);
        for i in range(int(w/8)+1):x=1+i*8+U(-1.4,1.4);tower(x,12+U(0,2),-7,U(1.2,1.8),U(4,7),1)
        for i in range(int(w/11)+1):x=2+i*11;arch(x,x+4.4,-6,7,14,.9,1.4)
        for i in range(int(w/12)+1):chand(8+i*12,9.6,3.6+U(-1,2),2.0,9)
    if RM=='b4':
        for i,z in enumerate((3,9,15,21)):bigrib(2+(i%2)*3,12,z-6,13,1.4,1);bigrib(22-(i%2)*3,12.6,z-5,13,1.4,-1);boat(8+(i%3)*5,10,z+1.5,1.4,.2 if i%2 else -.2,ST2)
        spine(-3,13,19,16,1.8,.8)
    if RM=='c4':
        for i in range(9):tower(-1+i*3.2,12+U(-1,2),8+U(0,16),U(1.2,1.9),U(4,8),-1 if i%2 else 1)
        for z in(9,17):arch(3,8,z,5,14,.9,1.4);arch(14,19,z+3,5,14,.9,1.4)
        [chand(6+i*6,9.6,9+i*5,1.8,9) for i in range(3)]
    if L==7:
        for i in range(int(w/8)+1):x=-2+i*8+U(-1.4,1.4);tube(BARK,[(x,12,-8),(x+U(-1.5,1.5),12,2),(x+U(-3,3),12,14)],U(.6,1.5));fungi(x+1,10,U(-3,1),7,4)
        statue(w*.3,12,-5,1.8);statue(w*.8,12.6,-5,2.2);[deadlamp(U(-1,w+1),9.6,U(2,8),6) for _ in range(int(w/3))];[bloom(U(-1,w+1),9.4,-4.4,6,2.4) for _ in range(int(w/4))];fall(w*.55,13,-7,14,1.2)
# ---------- 远景 3–7 ----------
def deep_far(L,k):
    random.seed(L*50+k);S_=[1.5,.95,.58][k];n=[7,11,18][k];pal(L)
    for i in range(n):
        x=-1+i*32/n+U(-.8,.8);h=S_*U(4,9)+[0,2.4,4.4][k]
        if L==3:stack(x,0,0,h,S_*U(.7,1.5));(mill(x,-1.2,h,S_*.8,U(0,1),6,CRM) if i%3==0 else dwell(x,-.8,h,S_*.42) if i%3==1 else 0)
        if L==4:pad(x,U(0,1.5),h,S_*U(1.4,2.8),None,h+1,.09,.8);(hut(x,-.4,h+.05,S_*.62,1) if i%2 else lotus(x,-.4,h+.05,S_*1.1))
        if L==5:bigrib(x,U(0,1),0,h*1.35,S_*.9,random.choice([-1,1]));bigrib(x+S_,U(0,1),0,h*1.2,S_*.8,1)
        if L==6:tower(x,U(0,1),17.2,S_*U(.9,1.4),S_*U(3,7.4),-1);tower(x+U(-1,1),U(0,1),-.4,S_*U(.9,1.3),h*.8,1)
        if L==7:tube(BARK,[(x,0,-1),(x+U(-1,1),0,8),(x+U(-2,2),0,18)],S_*U(.4,1.0));fungi(x,-1,U(.5,4),6,3*S_)
    if L==3:[flags(U(0,24),U(6,30),-1,U(8,14),1.2,12,[CRM,WHT]) for _ in range(3)] if 0 else [flags(a,a+7,-1,z,1.0,10,[CRM,WHT]) for a,z in((2,12),(12,14),(21,11.5))]
    if L==5:spine(-1,1,11+k*1.6,int(20/S_),S_*1.7,.8);(ball(BN,3.2,(20,1,5.4),(1.5,1,.95),(0,.1,0),j=.16,sub=5),[ball(VOID,.8,(20+q,-2.0,6.0),sub=4) for q in(-1.4,1.4)]) if k==1 else 0
    if L==7:[deadlamp(U(0,30),-1,U(4,12),8) for _ in range(9)];statue(9 if k==0 else 22,1,0,S_*1.6) if k<2 else 0
def deep_fg(L):
    pal(L)
    if L==3:[stack(x,0,-8,U(-4,-2.4),1.0) for x in(3,17,29)];[mill(x,0,-7.4,1.2,U(0,1)) for x in(9.5,34.5)];[reed(x,0,-7,9,3.0) for x in(6,13,22,25,38)]
    if L==5:[bigrib(x,0,-8,U(4,6.4),.8,q) for x,q in((3,1),(8,-1),(19,1),(27,-1),(36,1))];[skull(x,0,-6.6,1.5) for x in(13.5,31.5)]
    if L==6:[column(x,0,-9,9,.8) for x in(2,21)];[statue(x,0,-7.4,.8,ST2) for x in(11,32)];[chand(x,0,6.6,1.2,4) for x in(15,37)]
