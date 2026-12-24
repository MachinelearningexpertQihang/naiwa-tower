"""四首：home 家和地图、fight 小怪、boss 老大、truck 大货车。python3 tools/songs.py [曲名…]"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from band import *
def th(m,sc):
    """往下顺音阶走三度"""
    if m%12 not in sc:return m-3
    k=0
    while k<2:m-=1;k+=(m%12) in sc
    return m
EM={4,6,7,9,11,0,2};DM={2,4,5,7,9,10,0}
def st(p,c):return[i for i,x in enumerate(p) if x!='.']
def comp(cs,pt,c,v=84,d=1.1,off=0):
    o=[]
    for b,s in enumerate(cs):
        for i,x in enumerate(pt[b%len(pt)]):
            if x=='.':continue
            for k,m in enumerate(voi(s,c)):o.append((b*16+i+off,m,d if x=='x' else 4 if x=='=' else .5,v+(10 if x=='x' else 0),k*.004))
    return o
def bl(cs,pt,o=28):
    """贝斯：0 根音 8 高八度 5 五度 7 小七度 3 三度 a 低半音导入"""
    e=[]
    for b,s in enumerate(cs):
        r,q=ch(s);R=o+((r-o)%12);p=pt[b%len(pt)];nx=o+((ch(cs[(b+1)%len(cs)])[0]-o)%12)
        for i,x in enumerate(p):
            if x in'. -':continue
            m={'0':R,'8':R+12,'5':R+7,'7':R+10,'3':R+(3 if 3 in q or 15 in q else 4),'a':nx-1,'b':nx+1,'g':R}[x];d=1
            while i+d<16 and p[i+d]=='-':d+=1
            e.append((b*16+i,m,d*.92 if x!='g' else .25,112 if i%4==0 else 96 if x!='g' else 58))
    return e
K0={'k':'x.....x...x.....','s':'....x..-.-..x..-','h':'x-x-x-x-x-x-x-o.'}
def fill(b,k):b=dict(b);b.update([{'s':'....x..-x.xxx.xx','l':'..............x.'},{'s':'....x...xx..xx..','i':'........x.......','m':'..........xx....','l':'............x.xx'},{'s':'x.xxx.xxx.xxXXXX'}][k]);return b
def fight():
    bpm=134;I=['Em7']*4;A=['Em9','Em9','Am7','Am7','CM7','B7#9','Em9','D9'];B=['Am7','D9','GM7','CM7','F#m7b5','B7#9','Em7','E7#9'];cs=I+A+B+A+I;N=len(cs);L=N*240/bpm
    M=seq(""".:2 b4:1 d5:1 e5:3 g5:1 e5:2 d5:2 b4:2 d5:2|e5:6 .:2 g5:2 a5:1 a#5:1 a5:2 g5:2|a5:3 c6:3 a5:2 g5:2 e5:2 g5:2 a5:2|e5:8 .:4 d5:2 e5:2|g5:3 b5:3 a5:2 g5:3 e5:3 d5:2|d#5:3 f#5:3 a5:2 c6:4 b5:4|b5:6 a5:1 g5:1 e5:4 d5:2 b4:2|e5:4 .:4 b4:2 d5:2 e5:2 f#5:2""")
    O=seq("""c5:4 e5:2 g5:2 a5:4 g5:2 e5:2|f#5:6 a5:2 c6:4 a5:4|b5:6 a5:2 g5:4 d5:4|e5:8 g5:4 e5:4|c6:4 a5:4 e5:4 c5:4|b5:3 a5:3 f#5:2 d#5:4 b4:4|e5:4 g5:4 b5:4 d6:4|e6:10 .:2 d6:2 b5:2""")
    a1=[(p+64,m,d) for p,m,d in M];a2=[(p+320,m,d) for p,m,d in M];H=[(p,th(m,EM),d) for p,m,d in a2]
    # 开头的招牌反复段：吉他贝斯齐奏
    rf=[(0,40,1),(2,40,.6),(3,52,1),(5,50,1),(6,52,1),(8,55,2),(10,57,1),(11,58,1),(12,57,1),(13,55,1),(14,52,2)]
    R=[(b*16+p,m,d,110) for b in list(range(4))+[28,29,30,31] for p,m,d in rf]+[(b*16+p,m+7,d,100) for b in(2,3,30,31) for p,m,d in rf]
    P=[];mu='x..o..x...x..o..'
    for b in range(4,28):
        for i,x in enumerate(mu):
            if x!='.':r=ch(cs[b])[0];m=40+((r-40)%12);P+=[(b*16+i,m,1.2 if x=='x' else .5,104),(b*16+i,m+7,1.2 if x=='x' else .5,98)]
    d=[]
    for b in range(N):
        s=b if b<4 else(b-4)%8;q=dict(K0)
        if b%2:q['k']='x.x...x..x....x.'
        if 12<=b<20:q={'k':'x..x..x...x..x..','s':'....X.-..-..X..-','r':'x.xox.xox.xox.xo','b':'x...x...x...x...'}
        if b in(0,4,12,20,28):q['c']='x...............'
        if b in(3,11,19,27):q=fill(q,(b//8)%3)
        if b==31:q=fill(q,2)
        d.append(q)
    bs=['0.08.0-7.08.5.7a','0.g80.5.7.08.gab'];pn_=comp(cs[4:12],['..x...x..x....x.'],64,off=64)+comp(cs[20:28],['..x...x..x....x.'],64,off=320);ob=comp(cs[12:20],['=...........x.x.'],62,78,11,192)
    br=[]
    for b in(7,11,23,27):
        for p in(10,13):br+=[(b*16+p,m,1.4,118) for m in voi(cs[b],67)]
    for b in range(12,20,2):br+=[(b*16+i,m,1,112) for i in(0,3) for m in voi(cs[b],67)]
    g=rhy(R,L,bpm,8)*.30;g2=rhy(P,L,bpm,5)*.17;l=lead(a1+a2,L,bpm,9,None)*.27;h=lead(H,L,bpm,8)*.13;b_=bass([(p,m-12,dd,v) for p,m,dd,v in R if m<60]+[(p+64,m,dd,v) for p,m,dd,v in bl(cs[4:28],bs)],L,bpm,36)*.34
    or_=rev(np.tanh(leslie(keys([(p+192,m,dd*.95,104) for p,m,dd in O]+ob,L,bpm,18))*2.2),.9,.14)*.22;cl=wide(*(wah(keys(pn_,L,bpm,7).mean(1),bpm/120)*z for z in(.5,.5)))*.42;bz=rev(keys(br,L,bpm,61),.9,.2)*.24
    return fold(drums(d,L,bpm)*.60+g+g2+l+h+b_+or_+cl+bz,L)
def boss():
    bpm=152;I=['D5']*4;A=['Dm','Dm','A#','C','Dm','Dm','Gm7','A7'];B=['Gm7','C7','FM7','A#M7','Em7b5','A7','Dm','A7#9'];cs=I+A+B+A+I;N=len(cs);L=N*240/bpm
    M=seq("""d5:3 f5:3 a5:2 g#5:1 a5:3 f5:2 d5:2|e5:2 f5:2 e5:2 c#5:2 d5:6 a4:2|a#4:3 d5:3 f5:2 a5:3 g5:3 f5:2|g5:4 e5:2 c5:2 g5:2 a5:2 a#5:2 c6:2|d6:6 c6:1 a#5:1 a5:4 f5:2 a5:2|g#5:1 a5:3 f5:2 d5:2 f5:2 g5:2 g#5:2 a5:2|a#5:3 a5:3 g5:2 f5:2 g5:2 a#5:2 d6:2|c#6:6 e6:2 a5:4 g5:2 e5:2""")
    O=seq("""a#4:2 d5:2 g5:2 a#5:2 a5:2 g5:2 d5:2 a#4:2|c5:2 e5:2 g5:2 a#5:2 c6:4 a#5:4|a5:6 g5:2 f5:4 c5:4|d5:4 f5:4 a5:4 d6:4|a#5:3 g5:3 e5:2 a#5:3 a5:3 g5:2|c#5:2 e5:2 g5:2 a5:2 c#6:2 e6:2 g6:4|f6:6 e6:2 d6:4 a5:4|c#6:8 a#5:4 a5:4""")
    a1=[(p+64,m,d) for p,m,d in M];a2=[(p+320,m,d) for p,m,d in M];H=[(p,th(m,DM),d) for p,m,d in a2]
    rf=[(0,38,.6),(1,38,.6),(2,50,1),(3,38,.6),(4,48,1),(5,38,.6),(6,45,1),(7,44,1),(8,38,.6),(9,38,.6),(10,53,1),(11,38,.6),(12,51,1),(13,50,1),(14,48,1),(15,45,1)]
    R=[(b*16+p,m,d,114) for b in list(range(4))+[28,29,30,31] for p,m,d in rf];P=[]
    for b in range(4,28):
        r=ch(cs[b])[0];m=38+((r-38)%12)
        for i,x in enumerate('x.oox.oox.oox.x.' if b<12 or b>=20 else 'X.......X.....x.'):
            if x!='.':dd={'x':1.3,'o':.45,'X':7}[x];P+=[(b*16+i,m,dd,110),(b*16+i,m+7,dd,104)]+([(b*16+i,m+12,dd,98)] if x!='o' else [])
    d=[]
    for b in range(N):
        q={'k':'x.xxx.x.x.xxx.x.','s':'....X.......X...','h':'x.x.x.x.x.x.x.x.'} if b<4 or b>=28 else {'k':'x..xx.x..x.xx.x.','s':'....X.......X..-','r':'x.x.x.x.x.x.x.x.','b':'x...x...x...x...'} if b<12 or b>=20 else {'k':'x.....x.x.......','s':'........X.......','c':'x.......x.......','r':'x.x.x.x.x.x.x.x.'}
        if b in(0,4,12,20,28):q['c']='x...............';q['y']='x...............'
        if b in(3,11,19,27,31):q=fill(q,[2,1,2,0,2][(3,11,19,27,31).index(b)])
        d.append(q)
    br=[]
    for b in range(4,28):
        if b%4==3:br+=[(b*16+p,m,1.6,120) for p in(8,11,14) for m in voi(cs[b],67)]
    ob=comp(cs[4:28],['=.......=.......'],60,80,7.6,64)
    pz=[(b*16+i,voi(cs[b],72)[[0,1,2,1][i//2%4]%len(voi(cs[b],72))]+12,1.5,88) for b in range(12,20) for i in range(0,16,2)]
    g=rhy(R,L,bpm,13)*.32;g2=rhy(P,L,bpm,11)*.25;l=lead(a1+a2,L,bpm,12)*.27;h=lead(H,L,bpm,11)*.15;so=lead([(p+192,m,dd) for p,m,dd in O],L,bpm,13)*.25;b_=bass([(p,m-12 if m>43 else m-12,dd,v) for p,m,dd,v in R]+[(p,m-12,dd,v) for p,m,dd,v in P if v==110],L,bpm,34,2.2)*.33
    or_=rev(np.tanh(leslie(keys(ob,L,bpm,18))*2.6),1.1,.16)*.15;pi=rev(keys(pz,L,bpm,0),.9,.16)*.20;bz=rev(keys(br,L,bpm,61),1.,.2)*.24
    return fold(drums(d,L,bpm,.18,1.2)*.62+g+g2+l+h+so+b_+or_+pi+bz,L)
def truck():
    bpm=168;A=['C5','C5','C#5','C5','C5','D#5','C#5','B5'];B=['Cm','G#','Fm','G7']*2;cs=['C5']*4+A+B+A;N=len(cs);L=N*240/bpm
    rf=['0.00.0.01..0.6..','0.00.0.0..3.1...'];R=[]
    for b in range(N):
        if 12<=b<20:
            r=ch(cs[b])[0];m=36+((r-36)%12);R+=[(b*16+i,m+k,3.8,116) for i in(0,4,8,12) for k in(0,7,12)];continue
        r=ch(cs[b])[0];m=36+((r-36)%12)-(12 if (r-36)%12==11 else 0)
        for i,x in enumerate(rf[b%2]):
            if x!='.':v=m+int(x);R+=[(b*16+i,v,.5 if x=='0' else 1.8,118),(b*16+i,v+7,.5 if x=='0' else 1.8,110)]
    M=seq("""c6:4 b5:4 c6:4 d#6:4|d6:6 c6:2 g#5:8|g#5:4 f5:4 g#5:4 c6:4|b5:8 d6:4 f6:4|d#6:4 d6:4 c6:4 g5:4|g#5:6 a#5:2 c6:8|f6:4 d#6:4 d6:4 c6:4|b5:12 .:4""")
    l=lead([(p+192,m,dd) for p,m,dd in M],L,bpm,14)*.24;S=[]
    for b in(4,8,20,24,2,6,22):S+=[(b*16,m,14,120) for m in(48,54,60,66)]
    cr=[(192+b*16,m,15.5,106) for b in range(8) for m in voi(cs[12+b],62)]
    d=[]
    for b in range(N):
        q={'k':'xxxxxxxxxxxxxxxx' if b%4==3 else 'x.xx.x.xx.xx.x.x','s':'........X.......','y':'x...x...x...x...'} if b<12 or b>=20 else {'k':'x.x.x.x.x.x.x.xx','s':'....X.......X...','r':'x.x.x.x.x.x.x.x.'}
        if b%4==0:q['c']='X...............'
        if b in(3,11,19,27):q=fill(q,2)
        d.append(q)
    horn=rev(np.tanh(keys(S,L,bpm,57)*2.6),1.8,.35)*.20;cho=rev(keys(cr,L,bpm,52),2.2,.4)*.24;bz=keys([(p,m,dd,v) for p,m,dd,v in S],L,bpm,62)*.10
    return fold(drums(d,L,bpm,.22,1.35,lo=41)*.62+rhy(R,L,bpm,18)*.36+bass([(p,m-12,dd,v) for p,m,dd,v in R if v in(118,116)],L,bpm,34,3)*.34+l+horn+cho+bz,L)
def home():
    bpm=98;A=['FM9','Em7','Dm9','G9','CM9','A7#9','Dm9','G9'];B=['A#M9','A#M9','Am7','D9','Gm7','C9','FM9','E7#9'];cs=A+B+A;N=len(cs);L=N*240/bpm
    M=seq("""a5:3 g5:1 e5:2 c5:2 .:2 e5:2 g5:2 a5:2|b5:4 g5:2 e5:4 .:2 d5:2 e5:2|f5:3 e5:1 d5:2 a4:2 c5:4 d5:2 f5:2|e5:6 .:2 d5:2 e5:2 g5:2 b5:2|c6:4 b5:2 g5:4 e5:2 d5:2 e5:2|g5:2 e5:2 c#5:2 e5:2 a#5:4 a5:4|a5:3 f5:3 d5:2 f5:2 g5:2 a5:2 c6:2|b5:8 .:8""")
    O=seq("""d5:4 f5:4 a5:4 c6:4|a5:6 g5:2 f5:8|e5:4 g5:4 c6:4 b5:4|a5:4 f#5:4 e5:4 d5:4|a#5:4 a5:4 g5:4 d5:4|e5:4 g5:4 a#5:4 d6:4|c6:8 a5:4 g5:4|g#5:8 b5:8""")
    ml=[(p,m,d) for p,m,d in M]+[(p+256,m,d) for p,m,d in M];d=[]
    for b in range(N):
        q={'k':'x..o..x...x.....','s':'....x..-.-..x...','h':'x-x-x-xox-x-x-x.' if b%2 else 'x-x-x-x-x-x-xo..'}
        if 8<=b<16:q['r']='x..xx..xx..xx..x';q.pop('h');q['s']='....o..-.-..o...'
        if b in(0,8,16):q['c']='o...............'
        if b in(7,15,23):q=fill(q,0)
        d.append(q)
    rh=comp(cs,['x.....x..x......','x..x......x...x.'],62,76,2.2);gt=comp(cs,['....x.oo....x..o'],67,80,.7);v=keys([(p,m,dd*.95,100) for p,m,dd in O],L,bpm,11)
    t=T(L,bpm);[t.n(p,m,dd*.93,104,bend=.4 if dd>=3 else 0) for p,m,dd in ml];lg=cab(np.tanh(flt(t.go(27).mean(1),120)*6))
    v=rev(np.vstack([np.zeros((int(8*240/bpm*SR),2)),v])[:len(v)],1.2,.2);g=wah(keys(gt,L,bpm,27).mean(1),bpm/60/2,500,1900);g=wide(g,shift(g,14),.8)
    b_=bass(bl(cs,['0..0..5.8..7.5.a','0.g0..7...8.5.3a']),L,bpm,33,1.)*.40;ep=rev(leslie(keys(rh,L,bpm,4),4.8,.0006),1.,.14)*.34;lg=rev(delay(np.stack([lg,lg],1),60/bpm*.75,.4,.25),1.2,.14)*.22
    return fold(drums(d,L,bpm,.16,.75,.16)*.48+b_+ep+g*.30+lg+v*.26,L)
S={'home':home,'fight':fight,'boss':boss,'truck':truck}
for k in sys.argv[1:] or S:master(S[k](),k,lvl=-16 if k=='home' else -13.2)
