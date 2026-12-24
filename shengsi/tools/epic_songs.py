# ---------- 编配：一段 = 和弦 + 旋律 + 强度。0 静 1 推进 2 全员 3 顶点 ----------
OST={'gal':[0,None,0,0]*4,'drv':[0,0,2,0,1,0,2,0,0,0,2,0,1,0,2,1],'arp':[0,1,2,3,2,1,2,3]*2,'pul':[0,None,0,None]*4,'syn':[0,None,None,0,None,None,2,None,0,None,None,1,None,None,2,None],'six':[0,1,2,1,2,3,2,1,0,1,2,1],'three':[0,0,2,1,1,2,2,2,1,1,0,2],'run':[0,1,2,3,4,3,2,1,0,1,2,3,4,5,4,3]}
PER={'war':('B...m.m.B..mm.hh','B.......'),'march':('B...s.ssB...s.ss',''),'tribe':('B..m..B.m.B.m.mm','h.hhh.hhh.hhh.hh'),'chase':('B.m.s.mBB.m.s.hh','t.t.t.t.t.t.t.t.'),'slow':('B.......m.......',''),'metal':('B..ms..mB..ms.mm','..a...a...a...a.'),'clock':('B.t.s.t.B.t.s.tt','t.t.a.t.t.t.a.t.'),'waltz':('B...m.m.m.hh',''),'rite':('B.....m.....B...','')}
MAPD={'B':('big',1),'m':('mid',.8),'h':('hi',.6),'s':('sn',.8),'a':('an',.7),'t':('tk',.6)}
def sec(s,b0,ch,tune,lv,o):
    ch=ch.split();M,nb=mel(tune);tr=o.get('tr',0);B=s.bar;bt=s.bt;st16=bt*4;O=OST[o.get('ost','drv')];pt,pt2=PER[o.get('per','war')];lead=o['lead'];prev=[50,57,62,65]
    for i in range(nb):
        t=(b0+i)*B;r,q,bs=chd(ch[i%len(ch)]);r=(r+tr)%12;bs=(bs+tr)%12;root=near(bs,40);tones=[(r+x)%12 for x in q];step=B/st16
        # 和声：声部尽量少动
        v=[];
        for p in prev:
            c=min((near(x,p) for x in tones),key=lambda m:abs(m-p)+(9 if m in v else 0));v.append(c)
        prev=[int(np.clip(x,lo,hi)) if lo<=x<=hi else near(x%12,(lo+hi)//2) for x,(lo,hi) in zip(v,((45,57),(52,64),(57,69),(62,74)))]
        vel=[52,66,80,92][lv]
        # 低音
        if lv==0:s.n('cb',t,root,B*.98,58);s.n('cel',t,root+12,B*.98,50)
        else:
            s.n('cb',t,root,B*.96,72+lv*6)
            for k in range(st16):
                x=O[k%len(O)]
                if x is None:continue
                a=1 if k%4==0 else .8;L_=[root+12,near((r+q[1%len(q)])%12,root+15),near((r+7)%12,root+19),root+24,near((r+q[1%len(q)])%12,root+27),near((r+7)%12,root+31)];m=L_[x]
                s.n('spc' if m>=50 else 'cel',t+k*step,m,step*.62,(66+lv*9)*a)
                if lv>=2 and o.get('hi',1):s.n('vln',t+k*step,m+12,step*.55,(52+lv*8)*a)
        # 弦乐长音、合唱、铜管
        for j,m in enumerate(prev):
            s.n('vla' if j<2 else 'vln',t,m,B*1.02,vel*(.72 if lv else .8))
            if lv==0 and o.get('ch0',1):s.n('ooh',t,m,B*1.02,46)
            if lv==3:s.n('cho',t,m,B*1.02,88)
            if lv==2:s.n('cho',t,m,B*1.02,80,1)
            if lv==3:s.n('cho',t,m+12 if j>1 else m,B*1.02,84,1)
        if lv>=2:
            for m in(root,root+7,root+12):s.n('tbn',t,m,B*.9 if lv==3 else B*.45,82+lv*5)
            s.n('tuba',t,root-12 if root>=40 else root,B*.9,84)
            if lv==3 or o.get('stab'):
                for k in(0,6,10) if bt==4 else(0,8):
                    for m in prev[1:]:s.n('hrn',t+k*step,m,step*1.6,88,0 if lv==3 else 1)
        if o.get('arp') and lv<3:
            seq=[root+12,prev[1],prev[2],prev[3],prev[3]+12-(prev[3]-prev[1]),prev[3],prev[2],prev[1]]
            for k in range(bt*2):s.n(o['arp'],t+k*B/(bt*2),seq[k%8]+(12 if o['arp']!='harp' else 0),B/bt,58+lv*6)
        # 打击
        if lv>=1:
            for k in range(st16):
                c=pt[k%len(pt)] if pt else '.'
                if c in MAPD:
                    n,g=MAPD[c]
                    if lv==1 and c in'hsa' and k%8:continue
                    s.dr(n,t+k*step,g*(.62+.16*lv))
                    if c=='B':s.n('timp',t+k*step,near(bs,41),.7,70+lv*10);s.dr('sub',t+k*step,.35+.1*lv)
                if pt2:
                    c=pt2[k%len(pt2)]
                    if c in MAPD:n,g=MAPD[c];s.dr(n,t+k*step,g*(.4+.12*lv))
                # 加层：密集的鼓
                c='B.mhB.mhB.mhmmhh'[k%16]
                if c in MAPD:n,g=MAPD[c];s.dr(n,t+k*step,g*.62,1)
        if i==0:
            if lv>=2:s.dr('cr',t,.95);s.dr('big',t,1.1);s.n('hit',t,root+12,.5,80) if o.get('hit',1) and lv==3 else None
            elif lv==1:s.dr('cr',t,.45)
        if i==nb-1:
            if o.get('next',2)>=2:s.dr('sw',t+B,.8+.1*lv)
            if lv>=1:
                for k in range(8):s.dr('mid' if k<5 else 'big',t+B-(8-k)*step,.4+.07*k)
            if o.get('next',2)>lv:
                for k in range(12):s.n('timp',t+B-(12-k)*step*.66,near(bs,41),.2,50+k*5)
    # 旋律
    pre=None
    for p,m,d in M:
        i=int(p);t=(b0+p)*B;D=d*B;m+=tr;acc=8 if abs(p*bt-round(p*bt))<1e-6 else 0;long_=D>B*.4
        V=[70,84,94,104][lv]+acc
        for ins,oc,g in lead[min(lv,len(lead)-1)]:s.n(ins,t,m+oc,D*1.03+.03,V*g)
        s.n('tpt',t,m+(12 if m<72 else 0),D*.98,(76 if lv>1 else 60)+acc,1)
        if lv>=2 and long_:  # 三度、六度的副旋律
            r,q,_=chd(ch[i%len(ch)]);c=[near((r+tr+x)%12,m-5) for x in q];c=[x for x in c if x<m-2] or c;h=max(c);s.n('hrn',t,h,D,V*.72);s.n('vla',t,h,D,V*.7)
        if lv==3 and long_ and D>B*.45 and o.get('fan',1):  # 长音后面补一句小号的应答
            r,q,_=chd(ch[i%len(ch)]);S=[near((r+tr+x)%12,74) for x in(0,q[1%len(q)],7)];S.sort()
            for k,x in enumerate(S):s.n('tpt',t+D*.5+k*B/bt/3,x,B/bt/3.2,88)
ALT={'pul':'syn','gal':'drv','drv':'gal','syn':'drv','arp':'drv','run':'arp','six':'three'}
def make(bpm,parts,beats=4,long=1,**base):
    P0=parts
    if long and len(parts)==3 and parts[0][2]==1:  # 战斗曲：后半段回来再走一遍，换节奏型、换主奏、升一个音，再冲一次顶
        (c0,t0,l0,o0),(c1,t1,l1,o1),(c2,t2,l2,o2)=parts;alt=ALT.get(base.get('ost','drv'),'drv')
        parts=parts+[(c0,t0,0,{**o0,'arp':o0.get('arp','harp')}),(c1,t1,2,{**o1,'ost':alt}),(c2,t2,3,{**o2,'tr':2,'ost':alt})]
    def f():
        global rng;rng=np.random.default_rng(int(bpm*7)+len(parts));s=Song(bpm,beats);b=0
        for i,(ch,tune,lv,o) in enumerate(parts):
            nl=parts[(i+1)%len(parts)][2];sec(s,b,ch,tune,lv,{**base,'next':nl,**o});b+=len(tune.strip().split('|'))
        return s,b
    return f
H=[('hrn',0,1)];
EP=[[('celo',0,.95)],[('hrn',0,1),('cel',0,.7)],[('hrn',0,1),('vln',12,.9),('tbn',-12,.6)],[('tpt',0,.95),('hrn',0,.9),('vln',12,1),('vln',24,.55)]]
def LD(solo,two=None):return [[solo],[solo if two is None else two,('hrn',0,.7)],[('hrn',0,1),('vln',12,.95),(solo[0],solo[1],.7)],[('tpt',0,.95),('hrn',0,.9),('vln',12,1),('vln',24,.55)]]
# ======== 勇者主题：全剧的骨头，标题、海图、终战、结局都从它变出来 ========
TA='d4 - - a4 - - d5 -|f5 - - e5 d5 - a4 -|bb4 - - d5 - - f5 -|e5 - - - c5 - - -|d4 - - a4 - - d5 e5|f5 - - g5 a5 - f5 -|g5 - - f5 e5 - d5 -|e5 - - - a4 - - -';CA='Dm Dm Bb C Dm F Gm A'
TB='d5 - - f5 bb5 - - a5|g5 - - e5 c5 - e5 g5|a5 - - - f5 - d5 -|c5 - - f5 a5 - - -|bb5 - - a5 g5 - f5 -|e5 - - g5 c6 - - bb5|a5 - - - - - f5 -|e5 - - - c#5 - e5 -';CB='Bb C Dm F Gm C F A'
TC='d5 - - a5 - - g5 f5|e5 - f5 - d5 - - -|bb4 - d5 - f5 - bb5 -|a5 - g5 - e5 - c5 -|d5 - - a5 - - g5 f5|g5 - a5 - bb5 - d6 -|c#6 - - a5 e5 - g5 -|d5 - - - - - - -';CC='Dm Bb Gm C Dm Gm A Dm'
TH='d5 - - a5 - - d6 -|c#6 - - b5 a5 - f#5 -|g5 - - b5 - - d6 -|c#6 - - - a5 - - -|b5 - - a5 g5 - f#5 -|g5 - - a5 b5 - d6 -|e6 - - d6 c#6 - a5 -|d6 - - - - - - -';CH='D F#m G A Bm G A D'
SONGS={
 'title':make(84,[(CA,TA,0,{'arp':'harp'}),(CA,TA,1,{}),(CB,TB,2,{}),(CC,TC,3,{})],lead=EP,ost='pul',per='march'),
 'hero':make(138,[(CH,TH,2,{}),('Bm G D A Bm G Em A','b5 - - f#5 - - d5 -|b5 - - a5 g5 - b5 -|a5 - f#5 - d5 - f#5 -|e5 - - - a4 - - -|b4 - d5 - f#5 - b5 -|d6 - - b5 g5 - b5 -|g5 - b5 - e6 - - d6|c#6 - - - a5 - - -',2,{}),(CH,TH,3,{}),('G A D Bm Em G A D',TB.replace('bb','b').replace('f5','f#5').replace('c5','c#5').replace('c6','c#6'),3,{})],lead=EP,ost='drv',per='war'),
 'map':make(104,[('D A/C# Bm G D A G A','a4 - d5 - e5 - f#5 -|e5 - - d5 c#5 - a4 -|b4 - d5 - f#5 - e5 d5|d5 - - - b4 - - -|a4 - d5 - e5 - f#5 -|a5 - - g5 e5 - c#5 -|d5 - b4 - g4 - b4 d5|e5 - - - - - - -',0,{'arp':'harp'}),('D A/C# Bm G Em G A D','f#5 - - a5 - - f#5 -|e5 - - c#5 - - a4 -|d5 - - f#5 - - b5 -|a5 - g5 - d5 - - -|g5 - - f#5 e5 - b4 -|b4 - d5 - g5 - b5 -|a5 - - g5 e5 - c#5 -|d5 - - - - - - -',1,{'arp':'harp'}),('G A Bm F#m G D Em A','b5 - - a5 g5 - d5 -|c#5 - e5 - a5 - - -|b5 - - a5 f#5 - d5 -|c#5 - - - f#5 - - -|g5 - - f#5 g5 - b5 -|a5 - f#5 - d5 - - -|e5 - g5 - b5 - g5 -|a5 - - - - - - -',2,{'arp':'harp'})],lead=LD(('flt',12,.9),('hrn',0,1)),ost='pul',per='slow',hit=0),
 'map2':make(92,[('Em C Am B Em C D B','b4 - - e5 - - f#5 -|g5 - - f#5 e5 - - -|c5 - - e5 a5 - - g5|f#5 - - - d#5 - - -|b4 - - e5 - - f#5 -|g5 - - a5 b5 - g5 -|a5 - - f#5 d5 - f#5 -|b4 - - - - - - -',0,{'arp':'celt'}),('Em C G D Am Em C B','e5 - b5 - - - a5 g5|g5 - - e5 c5 - - -|b4 - d5 - g5 - b5 -|a5 - - - f#5 - - -|c6 - - b5 a5 - e5 -|g5 - - f#5 e5 - b4 -|c5 - e5 - g5 - a5 -|f#5 - - - d#5 - - -',1,{'arp':'celt'})],lead=LD(('oboe',0,1),('celo',0,1)),ost='pul',per='slow',hit=0),
 'map3':make(76,[('Cm Ab Fm G Cm Eb Ab G','g4 - - - c5 - - -|eb5 - - d5 c5 - - -|ab4 - - c5 f5 - - -|d5 - - - b4 - - -|c5 - - - g5 - - -|bb5 - - ab5 g5 - eb5 -|c5 - - eb5 ab5 - - -|g5 - - - - - - -',0,{'arp':'bell'}),('Fm Cm G Cm Ab Eb Fm G','ab5 - - g5 f5 - c5 -|eb5 - - - c5 - - -|d5 - - f5 b4 - - -|c5 - - - - - - -|c6 - - bb5 ab5 - eb5 -|g5 - - - bb4 - - -|ab4 - c5 - f5 - ab5 -|g5 - - - - - - -',1,{})],lead=LD(('ooh',0,1.2),('celo',0,1)),ost='pul',per='rite',hit=0),
 'shop':make(88,[('F Bb C F Dm Gm C C','c5 - f5 - a5 - g5 f5|d5 - f5 - bb5 - - -|g5 - e5 - c5 - e5 g5|a5 - - - f5 - - -|f5 - a5 - d6 - c6 a5|bb5 - g5 - d5 - g5 -|e5 - g5 - c6 - bb5 g5|c5 - - - - - - -',0,{'arp':'harp','ch0':0}),('Bb C Am Dm Gm C F F','d6 - bb5 - f5 - bb5 -|c6 - g5 - e5 - g5 -|a5 - e5 - c5 - e5 -|f5 - - - a5 - - -|bb5 - a5 - g5 - d5 -|e5 - f5 - g5 - bb5 -|a5 - - - f5 - c5 -|f5 - - - - - - -',0,{'arp':'harp','ch0':0})],lead=LD(('flt',0,1)),hit=0),
 'tale':make(66,[('Dm Bb Gm A Dm F Gm A','a4 - - - d5 - - -|f5 - - e5 d5 - - -|bb4 - - d5 g5 - - -|e5 - - - c#5 - - -|d5 - - - a5 - - -|a5 - - g5 f5 - c5 -|d5 - - f5 bb5 - - -|a5 - - - - - - -',0,{'arp':'harp'}),(CB,TB,0,{'arp':'harp'})],lead=LD(('celo',0,1.05)),hit=0),
 'run':make(164,[('Em Em C D Em G Am B','e5 - b4 e5 g5 - f#5 e5|b5 - - a5 g5 - e5 -|c5 - e5 g5 c6 - b5 a5|a5 - - - f#5 - d5 -|e5 - b4 e5 g5 - b5 -|d6 - - b5 g5 - d5 -|c6 - b5 a5 e5 - a5 c6|b5 - - - f#5 - b4 -',1,{}),('Em Em C D Em G Am B','e5 - b4 e5 g5 - f#5 e5|b5 - - a5 g5 - e5 -|c5 - e5 g5 c6 - b5 a5|a5 - - - f#5 - d5 -|e5 - b4 e5 g5 - b5 -|d6 - - b5 g5 - d5 -|c6 - b5 a5 e5 - a5 c6|b5 - - - f#5 - b4 -',2,{}),('C D G Em C D B B','e6 - - d6 c6 - g5 -|d6 - - c6 a5 - f#5 -|b5 - d6 - g6 - f#6 d6|e6 - - - b5 - - -|c6 - e6 - g6 - e6 c6|a5 - d6 - f#6 - d6 a5|b5 - - d#6 - - f#6 -|b5 - - - - - - -',3,{})],lead=EP,ost='gal',per='chase'),
 # ---- 首领 ----
 'fort':make(116,[('Cm Cm Ab Bb Cm Eb Fm G','c4 - - - g4 - eb4 -|c5 - - bb4 g4 - - -|ab4 - - c5 eb5 - - c5|d5 - - - bb4 - - -|c5 - - g4 c5 - d5 -|eb5 - - d5 bb4 - g4 -|ab4 - c5 - f5 - eb5 -|d5 - - - b4 - - -',1,{}),('Cm Cm Ab Bb Cm Eb Fm G','c5 - - - g5 - eb5 -|c5 - - d5 eb5 - g5 -|ab5 - - g5 eb5 - c5 -|f5 - - - d5 - bb4 -|c5 - - g5 - - c6 -|bb5 - - g5 eb5 - g5 -|ab5 - - f5 c5 - f5 -|g5 - - - - - - -',2,{}),('Ab Bb Cm Cm Fm Cm G G','c6 - - bb5 ab5 - eb5 -|d6 - - c6 bb5 - f5 -|eb6 - - d6 c6 - g5 -|c6 - - - - - g5 -|ab5 - - c6 f6 - - eb6|eb6 - - c6 g5 - c6 -|b5 - - d6 g6 - f6 d6|g5 - - - - - - -',3,{})],lead=EP,ost='pul',per='march',stab=1),
 'wild':make(124,[('Am Am F G Am Am Dm E','a4 - c5 a4 e5 - - d5|c5 - a4 - - - g4 a4|a4 - c5 f5 e5 - c5 -|d5 - b4 - g4 - - -|a4 - c5 a4 e5 - - g5|a5 - e5 - c5 - a4 -|f5 - d5 - a4 - d5 f5|e5 - - - g#4 - - -',1,{}),('Am C G Dm F Am E E','a5 - - g5 e5 - a5 -|g5 - - e5 c5 - e5 -|d5 - - b4 g4 - b4 d5|f5 - - e5 d5 - a4 -|c5 - f5 - a5 - g5 f5|e5 - - c5 a4 - c5 e5|g#5 - - b5 - - e6 -|e5 - - - - - - -',2,{}),('Am F Dm E Am F E Am','a5 - c6 - e6 - d6 c6|a5 - - c6 f6 - - e6|d6 - a5 - f5 - a5 d6|b5 - - - g#5 - - -|a5 - c6 - e6 - g6 -|f6 - - e6 c6 - a5 -|b5 - d6 - g#5 - b5 -|a5 - - - - - - -',3,{})],lead=LD(('shak',0,1.1),('hrn',0,1)),ost='syn',per='tribe'),
 'storm':make(148,[('Dm Dm C C Bb Gm A A','d5 - a4 d5 f5 - e5 d5|a5 - - g5 f5 - d5 -|e5 - c5 e5 g5 - f5 e5|c5 - - - g4 - - -|d5 - bb4 d5 f5 - bb5 -|bb5 - a5 g5 d5 - g5 -|a5 - - g5 e5 - c#5 -|a4 - - - - - - -',1,{}),('Dm F C Gm Bb F Gm A','d6 - - a5 - - f5 -|c6 - - a5 f5 - a5 -|g5 - c6 - e6 - d6 c6|bb5 - - - g5 - - -|f5 - bb5 - d6 - c6 bb5|a5 - - c6 - - f6 -|d6 - bb5 - g5 - bb5 -|c#6 - - - a5 - - -',2,{}),(CA,TA.replace('d4','d5').replace('a4','a5').replace('bb4','bb5'),3,{})],lead=EP,ost='drv',per='war'),
 'frost':make(132,[('Bm G Em F# Bm D G F#','b4 - - f#5 - - d5 -|b5 - - a5 g5 - d5 -|e5 - g5 - b5 - g5 e5|f#5 - - - a#4 - - -|b4 - - f#5 - - b5 -|a5 - - f#5 d5 - f#5 -|g5 - b5 - d6 - b5 g5|c#6 - - - a#5 - - -',1,{'arp':'celt'}),('Em Bm G F# Em Bm C F#','g5 - b5 - e6 - - d6|d6 - - b5 f#5 - - -|b5 - d6 - g6 - - f#6|e6 - - c#6 a#5 - - -|g5 - b5 - e6 - g6 -|f#6 - - d6 b5 - f#5 -|g5 - c6 - e6 - c6 -|c#6 - - - f#5 - - -',2,{'arp':'glk'}),('Bm G D A Em G F# Bm','b5 - - f#6 - - d6 -|b5 - - d6 g6 - - f#6|f#6 - - e6 d6 - a5 -|c#6 - - e6 a6 - - -|g6 - - f#6 e6 - b5 -|d6 - - b5 g5 - b5 -|a#5 - - c#6 f#6 - e6 c#6|b5 - - - - - - -',3,{'arp':'glk'})],lead=LD(('vln',0,.9),('hrn',0,1)),ost='arp',per='war'),
 'fire':make(152,[('Em F Em F Em C Am B','e5 - - f5 e5 - b4 -|c5 - - a4 f4 - - -|e5 - - f5 e5 - b5 -|a5 - f5 - c5 - - -|e5 - g5 - b5 - a5 g5|e5 - c5 - g4 - c5 -|a4 - c5 - e5 - a5 -|f#5 - - - d#5 - - -',1,{}),('Em F Em F G F Em B','b5 - - c6 b5 - e5 -|a5 - f5 - c6 - - a5|b5 - - c6 b5 - e6 -|f6 - - e6 c6 - a5 -|d6 - b5 - g5 - b5 d6|c6 - a5 - f5 - a5 c6|b5 - g5 - e5 - g5 b5|d#6 - - - b5 - - -',2,{}),('C D Em Em Am F B B','e6 - - g6 - - e6 -|f#6 - - d6 a5 - d6 -|g6 - - f#6 e6 - b5 -|e6 - - - - - b5 -|c6 - e6 - a6 - g6 e6|f6 - - e6 c6 - a5 -|b5 - - d#6 f#6 - a6 -|b6 - - - b5 - - -',3,{})],lead=EP,ost='gal',per='metal',stab=1),
 'gear':make(140,[('Gm Gm Eb D Gm Cm Eb D','g4 bb4 d5 g5 - d5 bb4 d5|g5 - f5 - d5 - - -|eb5 g4 bb4 eb5 - bb4 g4 bb4|d5 - c5 - a4 - - -|g4 bb4 d5 g5 - a5 bb5 -|c6 - bb5 g5 eb5 - c5 -|bb4 - eb5 - g5 - bb5 -|a5 - - - f#5 - - -',1,{'arp':'celt'}),('Gm F Eb D Cm Gm A D','bb5 - - a5 g5 - d5 -|a5 - - g5 f5 - c5 -|g5 - - f5 eb5 - bb4 -|f#5 - - a5 d6 - - -|eb6 - - d6 c6 - g5 -|bb5 - - a5 g5 - d5 -|e5 - a5 - c#6 - e6 -|d6 - - - a5 - - -',2,{}),('Gm Eb Bb F Cm Gm D Gm','d6 - - g6 - - f6 d6|eb6 - - d6 bb5 - g5 -|f6 - - d6 bb5 - d6 -|c6 - - a5 f5 - a5 c6|eb6 - - d6 c6 - g5 -|d6 - - bb5 g5 - bb5 -|a5 - c6 - f#6 - a6 -|g6 - - - - - - -',3,{})],lead=LD(('pno',0,1.1),('hrn',0,1)),ost='run',per='clock'),
 'mask':make(168,[('Fm C Fm C Db Ab Bbm C','f5 - - ab5 g5 f5|e5 - - g5 - -|ab5 - - c6 bb5 ab5|g5 - - c5 - -|f5 - ab5 db6 - c6|c6 - ab5 eb5 - ab5|bb5 - db6 f5 - bb5|g5 - - e5 - -',1,{'arp':'celt'}),('Fm Db Bbm C Fm Ab Gdim C','c6 - - f6 - eb6|db6 - - ab5 - f5|bb5 - db6 f6 - db6|e6 - - c6 - g5|ab5 - c6 f6 - ab6|g6 - eb6 c6 - ab5|bb5 - db6 e6 - g6|c6 - - - - -',2,{}),('Db Eb Fm Fm Bbm Fm C C','f6 - - ab6 - f6|g6 - - eb6 - bb5|ab6 - - f6 - c6|f6 - - - c6 ab5|db6 - f6 bb6 - ab6|ab6 - f6 c6 - f6|g6 - e6 c6 - e6|c6 - - - - -',3,{'fan':0}),('Fm C Fm C Db Ab Bbm C','f5 - - ab5 g5 f5|e5 - - g5 - -|ab5 - - c6 bb5 ab5|g5 - - c5 - -|f5 - ab5 db6 - c6|c6 - ab5 eb5 - ab5|bb5 - db6 f5 - bb5|g5 - - e5 - -',2,{'arp':'glk'})],beats=3,lead=LD(('oboe',0,1.1),('solo',0,1)),ost='six',per='waltz'),
 'grave':make(100,[('Gm Eb Cm D Gm Bb Eb D','d5 - - - bb4 - - -|g4 - - bb4 eb5 - - -|c5 - - eb5 g5 - - f5|f#5 - - - d5 - - -|g5 - - - d5 - - -|f5 - - d5 bb4 - f5 -|g5 - - f5 eb5 - bb4 -|a4 - - - d5 - - -',0,{'arp':'bell'}),('Gm Eb Cm D Gm Bb Eb D','g5 - - - d6 - bb5 -|bb5 - - g5 eb5 - g5 -|c6 - - bb5 g5 - eb5 -|a5 - - - f#5 - d5 -|bb5 - - a5 g5 - d6 -|d6 - - c6 bb5 - f5 -|g5 - - bb5 eb6 - - d6|d6 - - - - - - -',2,{}),('Cm Gm D Gm Eb Bb Cm D','eb6 - - d6 c6 - g5 -|d6 - - - bb5 - g5 -|a5 - - c6 f#6 - - a6|g6 - - - d6 - - -|g6 - - f6 eb6 - bb5 -|f6 - - d6 bb5 - - -|c6 - eb6 - g6 - eb6 c6|d6 - - - - - - -',3,{})],lead=LD(('org',0,1.2),('ooh',0,1.2)),ost='pul',per='rite'),
 'dojo':make(126,[('Am Am G Am F G Am Am','a4 - - c5 d5 - e5 -|g5 - - e5 d5 - - -|d5 - - e5 g5 - d5 b4|a4 - - - - - - -|c5 - - d5 f5 - a5 -|g5 - - e5 d5 - b4 -|a4 - c5 - e5 - g5 -|a5 - - - e5 - - -',1,{'arp':'koto'}),('Am G F Em Dm F G Am','a5 - - g5 e5 - g5 a5|b5 - - g5 d5 - - -|c6 - - a5 f5 - a5 -|b5 - - g5 e5 - - -|d5 - f5 - a5 - d6 -|c6 - - a5 f5 - c5 -|d5 - g5 - b5 - d6 -|e6 - - - a5 - - -',2,{'arp':'koto'}),('F G Am C F G Am Am','a5 - - c6 f6 - - e6|d6 - - b5 g5 - b5 d6|e6 - - c6 a5 - c6 e6|g6 - - e6 c6 - - -|f6 - - e6 c6 - a5 -|g6 - - d6 b5 - d6 -|e6 - - d6 c6 - g5 -|a5 - - - - - - -',3,{'fan':0})],lead=LD(('shak',12,1.1),('shak',0,1.1)),ost='syn',per='tribe'),
 'star':make(112,[('D Bm G A F#m Bm G A','f#5 - - - a5 - d6 -|c#6 - - b5 a5 - f#5 -|b5 - - a5 g5 - d5 -|e5 - - - c#5 - - -|a5 - - c#6 f#6 - - e6|d6 - - c#6 b5 - f#5 -|g5 - b5 - d6 - g6 -|e6 - - - - - - -',1,{'arp':'harp'}),('Bm G D A Bm G Em F#','b5 - - f#5 d5 - f#5 b5|d6 - - b5 g5 - b5 -|a5 - - d6 f#6 - - e6|e6 - - c#6 a5 - - -|f#6 - - e6 d6 - b5 -|g6 - - f#6 d6 - b5 -|e6 - - d6 b5 - g5 -|a#5 - - c#6 f#6 - - -',2,{'arp':'harp'}),(CH,TH,3,{})],lead=LD(('vln',0,.95),('hrn',0,1)),ost='arp',per='war'),
 'throne':make(108,[('Dm Bb Gm A Dm Bb Edim A','d4 - - - d4 - f4 a4|bb4 - - - f4 - d4 -|g4 - - bb4 d5 - g5 -|e5 - - - c#5 - a4 -|d5 - - - f5 - a5 -|bb5 - - a5 f5 - d5 -|e5 - g5 - bb5 - g5 e5|a5 - - - - - - -',1,{}),('Dm Bb F C Gm Dm Edim A','a5 - - d6 - - a5 -|bb5 - - d6 f6 - - d6|c6 - - a5 f5 - a5 c6|g5 - - c6 e6 - - -|d6 - - bb5 g5 - bb5 d6|a5 - - d6 f6 - - e6|e6 - - bb5 g5 - bb5 -|c#6 - - - a5 - - -',2,{}),('Bb C Dm Dm Gm A Dm Dm','f6 - - d6 bb5 - d6 f6|e6 - - c6 g5 - c6 e6|f6 - - e6 d6 - a5 -|d6 - - - - - a5 -|bb5 - d6 - g6 - f6 d6|e6 - - c#6 a5 - c#6 e6|d6 - - - f6 - a6 -|d6 - - - - - - -',3,{})],lead=EP,ost='pul',per='war',stab=1),
 'final':make(144,[('Dm Dm Bb C Dm F Gm A',TA,1,{}),(CC,TC,2,{}),(CB,TB,3,{}),('Em Em C D Em G Am B',TA,3,{'tr':0}) if 0 else (CA,TA.replace('d4','d5').replace('a4','a5').replace('bb4','bb5'),3,{'tr':2})],lead=EP,ost='drv',per='metal',stab=1)}
