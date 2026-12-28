"""深渊之下宣传片配乐（史诗版，45 秒）。竖琴长笛是游戏里那套 med.py；弦乐、铜管、合唱、太鼓群全是一个个人算出来再叠的，不用音色库 → /tmp/sy/music.wav
一小节 3 秒：0 竖琴｜13.5 长笛｜18 弦乐铺开｜21 圆号主题+太鼓+合唱往上推｜30 两记重击，停｜33 全体，39 到顶（D 大调）｜42 只剩竖琴"""
import sys,os;W='/home/claude/naiwa-tower/well/';sys.path.insert(0,W+'tools');os.chdir(W)
import med;from med import *
T=52;NN=int(T*SR);tt=np.arange(NN)/SR;R=np.random.default_rng(11)
s=S(60,6,15,4.6,5200);BUS=[]
def bus(y,vol,wet):BUS.append((y*vol,wet))
def curve(*pts):p=np.array(pts,float);return np.interp(tt,p[:,0],p[:,1])
def ev(txt,bar0,v=1.,leg=.12,sub=6):
    st=3/sub;return[(bar0*3+a*st,m,d*st+leg,v) for a,m,d in notes(txt)]
def saws(f,ph):
    p=np.cumsum(f)/SR+ph;p%=1;dt=f/SR;y=2*p-1;a=p<dt;q=p[a]/dt[a];y[a]-=q+q-q*q-1;a=p>1-dt;q=(p[a]-1)/dt[a];y[a]-=q*q+q+q+1;return y
BODY={'vln':((290,1.0),(480,.9),(1050,.55),(2900,.75)),'vla':((230,1.),(420,.9),(900,.5),(2300,.55)),'cel':((120,.9),(230,1.),(500,.6),(1500,.45)),'cb':((70,1.),(130,1.),(300,.5),(900,.3)),
 'hrn':((330,1.),(560,.9),(1100,.4)),'tbn':((260,.9),(560,1.),(1300,.7)),'tpt':((700,.8),(1300,1.),(2600,.8)),'tub':((90,1.),(200,.9),(420,.5))}
def sect(evs,kind,k,X,pan=0,wid=.35,short=0,brass=0,det=.07,vib=.13):
    """一个声部 k 个人：各自音准、起音、颤音都不一样。X = 力度曲线 0..1，越用力越亮"""
    o=np.zeros((NN,2));
    for q in range(k):
        E=[(max(0,t+R.uniform(-.012,.02) if short else t+R.uniform(-.03,.05)),m,d,v*R.uniform(.88,1.08)) for t,m,d,v in evs]
        p,g,on=line(E,T,.012 if short or brass else .05)
        dr=lp(R.normal(0,1,NN),1.5,1);dr/=dr.std()+1e-9;w=R.uniform(4.7,6.1);vb=np.zeros(NN)
        if not short:
            for i,j,m,v in on:n=j-i;vb[i:j]=np.clip((np.arange(n)/SR-.12)/.5,0,1)
        f=hz(p+R.normal(0,det)+dr*.03+vib*(.35 if brass else 1)*vb*np.sin(2*np.pi*w*tt+R.uniform(0,6)))
        e=smooth(g,.006,.05) if short else smooth(g,.045 if brass else .10,.10 if brass else .20)
        y=saws(f,R.random())*e
        if not brass:y+=bp(R.normal(0,1,NN),1800,7000)*e*(.10 if short else .045)     # 弓毛擦弦
        a=pan+(q/(max(1,k-1))-.5)*2*wid;o[:,0]+=y*np.cos((a+1)*np.pi/4);o[:,1]+=y*np.sin((a+1)*np.pi/4)
    o/=k**.5*.9;x=X[:,None];r=np.zeros_like(o)
    for c in(0,1):
        z=o[:,c];b=z*.42
        for fq,g in BODY[kind]:b=b+bp(z,fq*.72,fq*1.38,1)*g
        l0=lp(b,520 if kind in('cb','tub') else 850);l1=lp(b,2000);l2=lp(b,5200 if brass else 7600);xx=X
        r[:,c]=l0*(.35+.65*xx)+(l1-l0)*(.15+.95*xx)*(.4+.6*xx)+(l2-l1)*(1.25*xx**(2.2 if brass else 1.3))
    if brass:r=np.tanh(r*(1+1.4*x))/(1+.6*x)
    return r*(.12+.88*x)
# ---------- 太鼓群、大鼓、镲、滚奏 ----------
def taiko(v,size=1.):
    n=int(2.6*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for q in range(5):
        f0=(50+R.uniform(-3,4))/size;d=int(R.uniform(0,.016)*SR);f=f0*(1+.75*np.exp(-t/.028));ph=2*np.pi*np.cumsum(f)/SR
        y=sum(np.sin(ph*r+q)*a*np.exp(-t/(dc*size)) for r,a,dc in((1,1,.62),(1.59,.55,.30),(2.14,.34,.2),(2.65,.22,.15),(3.6,.14,.09)))
        y+=bp(R.normal(0,1,n),110,1100)*np.exp(-t/.05)*.9+bp(R.normal(0,1,n),1600,6500)*np.exp(-t/.014)*.55*v
        y=np.concatenate([np.zeros(d),y])[:n];a=(q/4-.5)*1.3;o[:,0]+=y*np.cos((a+1)*np.pi/4);o[:,1]+=y*np.sin((a+1)*np.pi/4)
    return np.tanh(o*.34*(.7+.5*v))*v
def toms(v):
    n=int(.9*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for q in range(4):
        f=(104+R.uniform(-9,9))*(1+.5*np.exp(-t/.02));ph=2*np.pi*np.cumsum(f)/SR;y=np.sin(ph)*np.exp(-t/.17)+.5*np.sin(ph*1.6)*np.exp(-t/.08)+bp(R.normal(0,1,n),500,4500)*np.exp(-t/.016)*.8
        y=np.roll(y,int(R.uniform(0,.012)*SR));a=(q/3-.5)*1.6;o[:,0]+=y*np.cos((a+1)*np.pi/4);o[:,1]+=y*np.sin((a+1)*np.pi/4)
    return o*.32*v
def cym(v,d=2.2):
    n=int(5*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for c in(0,1):
        y=sum(np.sin(2*np.pi*f*t+f) for f in R.uniform(700,9000,60))/14;y=y*.5+bp(R.normal(0,1,n),3000,14000)*.9;o[:,c]=y*(np.exp(-t/d)*.6+np.exp(-t/.25)*.5)*np.minimum(1,t/.003)
    return o*v*.3
def swell(L,v):
    n=int(L*SR);t=np.arange(n)/n;o=np.stack([bp(R.normal(0,1,n),1800,12000)+sum(np.sin(2*np.pi*f*np.arange(n)/SR+c) for f in R.uniform(900,7000,40))/12 for c in(0,1)],1);return o*(t**3.2)[:,None]*v*.28
H=[]
def put(y,t,vol,wet):
    b=np.zeros((NN,2));i=int(t*SR);j=min(NN,i+len(y));b[i:j]=y[:j-i];H.append((b*0,0)) if 0 else None;PB[wet][i:j]+=y[:j-i]*vol
PB={.35:np.zeros((NN,2)),.55:np.zeros((NN,2)),.8:np.zeros((NN,2))}
def sub(v,d=1.6,f1=36):
    n=int(4*SR);t=np.arange(n)/SR;f=f1+34*np.exp(-t/.09);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)*np.minimum(1,t/.004);return np.stack([y,y],1)*v*.55
# ---------- 竖琴、鲁特、长笛（游戏里那套） ----------
s.arp(harp,'d3 a3 d4 f4|f3 c4 f4 a4',['0 . . 2 . .','0 . 1 . 3 .'],0,.5,3.4,pan=.15,vol=.95,wet=.5)
s.arp(harp,'bb2 f3 bb3 d4|a2 e3 a3 e4|d3 a3 d4 f4|c3 g3 c4 e4|bb2 f3 bb3 d4',['0 . 1 2 3 2','0 1 2 3 2 1'],2,.48,2.6,pan=.2,vol=.85,wet=.45)
s.arp(harp,'d3 a3 d4 f4|bb2 f3 bb3 d4|g2 d3 g3 bb3',P1,7,.5,2.0,pan=.2,vol=.6,wet=.4)
s.pl(harp,'d5 - - - a5 -|- - g5 - f5 -|d5 - - f5 - -|e5 - - - - -|a5 - - . . .',0,0,.6,3,pan=.3,vol=.95,wet=.6)
s.arp(harp,'bb2 f3 bb3 d4|g2 d3 g3 bb3|d3 a3 d4 f#4',P1,11,.6,2.2,pan=.2,vol=.75,wet=.4)
s.pl(harp,'d5 - a5 - d6 -|f#5 - - a5 - -',13,0,.55,4,pan=.28,vol=.95,wet=.65);s.pl(harp,'d3 - - a3 - -|d3 - - - - -',13,0,.5,4,pan=.1,vol=.9,wet=.6)
fl=s.ev('. . . d5 - e5|g5 - - e5 - c5|f5 - - - e5 d5|d5 - - - - -',4,0,.85,.25,.08)+s.ev('d6 - c6 a5 - f5|g5 - bb5 c6 - e6|f#6 - - - e6 d6|a5 - - - - -',11,0,.8,.2,.08)
FL=flute(fl,T,.8);FL=np.stack([FL*1.08,FL*.92],1) if FL.ndim==1 else FL
med_d=np.zeros((NN,2));med_w=med_d.copy()
for i,y,w,x in s.d:
    j=min(NN,i+len(y));med_d[i:j]+=y[:j-i]*(1-w*.45);med_w[i:j]+=y[:j-i]*w
print('竖琴长笛好了',flush=True)
# ---------- 力度走势 ----------
D=curve((0,0),(5,.0),(6.5,.20),(12,.22),(13.5,.18),(18,.26),(21,.42),(24,.55),(27,.70),(29.7,.95),(30.05,.35),(30.3,0),(32.85,0),(33.0,.88),(36,.92),(38.9,1),(39.1,1),(41.2,.62),(42.6,.24),(44.6,.05),(46,0),(52,0))
Db=curve((0,0),(20.6,0),(21.2,.45),(24,.55),(27,.68),(29.8,.95),(30.1,.4),(30.3,0),(32.9,0),(33,.92),(36,.94),(39,1),(41,.6),(42.4,.12),(43.5,0),(52,0))
# 低音、和声垫
LOW='d2 - - - - -|bb1 - - - - -|a1 - - - - -|d2 - - - - -|c2 - - - - -|bb1 - - - - -|d2 - - - - -|bb1 - - - - -|g1 - - a1 - -';TL='bb1 - - f2 - -|g1 - - c2 - -|d2 - - - - -|d2 - - - - -'
def up(e,k):return[(t,m+k,d,v) for t,m,d,v in e]
low=ev(LOW,2 - 1)[:0]+[(5.2,38,3.9,1)]+[(t,m,d,v) for t,m,d,v in ev('|'.join(LOW.split('|')[1:]),2+0)][:0]
low=[(5.0,38,1.1,1)]+ev('bb1 - - - - -|a1 - - - - -|d2 - - - - -|c2 - - - - -|bb1 - - - - -|d2 - - - - -|bb1 - - - - -|g1 - - a1 - -',2)+ev(TL,11)
low=[(t,m,d,v) for t,m,d,v in low]
bus(sect(low,'cb',7,D,.35,.3),.62,.35);bus(sect(up(low,12),'cel',10,D,.30,.35),.60,.4)
A='a3 - - - - -|c4 - - - - -|f3 - - - - -';vla=ev('f3 - - - - -|e3 - - - - -|a3 - - - - -|g3 - - - - -|f3 - - - - -|a3 - - - - -|f3 - - - - -|d3 - - e3 - -',2)+ev('f4 - - a3 - -|bb3 - - g4 - -|a4 - - - - -|f#4 - - - - -',11)
v2=ev('d4 - - - - -|c4 - - - - -|f4 - - - - -|e4 - - - - -|d4 - - - - -|f4 - - - - -|d4 - - - - -|bb3 - - c#4 - -',2)+ev('d5 - - c5 - -|d5 - - e5 - -|f#5 - - - - -|a4 - - - - -',11)
bus(sect(vla,'vla',8,D,.05,.4),.52,.45);bus(sect(v2,'vln',10,D,-.3,.4),.50,.5)
print('弦乐垫好了',flush=True)
# 小提琴主旋律：18 秒起接长笛，33 秒高八度
D1=D*curve((0,0),(17.5,0),(18.5,1),(52,1));v1=ev('f5 - - - e5 d5|a5 - - - - g5|f5 - - d6 - c6|bb5 - a5 g5 - a5',6)+ev('d6 - c6 a5 - f5|g5 - bb5 c6 - e6|f#6 - - - - -|a5 - - - - -',11)
bus(sect(v1,'vln',14,D1,-.42,.35),.62,.5);bus(sect(up([e for e in v1 if e[0]>=32],-12),'vln',10,D1,-.2,.45),.55,.45)
# 急促的短弓：21 秒起，每秒四下
o1=[];o2=[]
for b,(p,q) in{7:((62,69,65,69),(50,57,53,57)),8:((62,70,65,70),(46,53,50,53)),9:((62,70,67,70),(43,50,46,50)),11:((62,70,65,70),(46,53,50,53)),12:((62,67,70,74),(43,50,55,50)),13:((62,69,66,69),(50,57,54,57))}.items():
    for k in range(12):
        if b==13 and k>7:continue
        P=p;Q=q
        if b==9 and k>5:P,Q=(61,69,64,69),(45,52,49,52)
        if b==11 and k>5:P,Q=(60,69,65,69),(41,48,53,48)
        if b==12 and k>5:P,Q=(64,67,72,76),(48,55,52,55)
        a=1 if k%4==0 else .72;o1.append((b*3+k*.25,P[k%4],.15,a));o2.append((b*3+k*.25,Q[k%4],.15,a))
Do=Db*curve((0,1),(39,1),(41,.35),(52,0))
bus(sect(o1,'vln',9,Do,-.25,.5,short=1),.60,.3);bus(sect(o2,'cel',8,Do,.35,.35,short=1),.78,.3)
print('短弓好了',flush=True)
# 铜管：圆号唱主题，长号大号垫底，33 秒小号接上
hr=ev('d4 - a4 - - g4|f4 - - d5 - c5|bb4 - a4 g4 - a4',7)+ev('d5 - c5 a4 - f4|g4 - bb4 c5 - e5|f#5 - - - - -',11)
bus(sect(hr,'hrn',8,Db,-.2,.45,brass=1,det=.045),.78,.6)
tb=ev('d3 - - - - -|bb2 - - - - -|g2 - - a2 - -',7)+ev('bb2 - - a2 - -|g2 - - c3 - -|d3 - - - - -',11);t2=ev('f3 - - - - -|f3 - - - - -|d3 - - e3 - -',7)+ev('f3 - - f3 - -|d3 - - g3 - -|a3 - - - - -',11);t3=ev('d4 - - c4 - -|bb3 - - e4 - -|f#4 - - - - -',11)
Dl=Db**1.5
bus(sect(tb,'tbn',4,Dl,.3,.2,brass=1,det=.04),.60,.45);bus(sect(t2,'tbn',4,Dl,.4,.2,brass=1,det=.04),.48,.45);bus(sect(t3,'tbn',4,Dl,.2,.3,brass=1,det=.04),.45,.45);bus(sect(up(tb,-12),'tub',3,Dl,.35,.1,brass=1,det=.03),.70,.35)
tp=ev('d5 - c5 a4 - f4|g4 - bb4 c5 - e5|f#5 - - - - -',11);bus(sect(tp,'tpt',4,Dl*curve((0,1),(39,1),(40.5,.6),(41.5,0),(52,0)),.2,.3,brass=1,det=.035),.30,.6)
print('铜管好了',flush=True)
# 合唱：男低、男高、女声、女高
import types
def cho(txts,men,vow,k):return voice([e for b,x in txts for e in ev(x,b,1,.2)],T,vow,men,k,.02)
Dc=curve((0,0),(17.8,0),(19,.28),(21,.42),(27,.6),(29.8,.9),(30.1,.3),(30.4,0),(32.9,0),(33.05,.95),(38.8,1),(41,.75),(43,.28),(45,0),(52,0))[:,None]
for txt,men,vow,k,vol in((((6,'bb2 - - - - -|d3 - - - - -|bb2 - - - - -|g2 - - a2 - -'),(11,'bb2 - - a2 - -|g2 - - c3 - -|d3 - - - - -|d3 - - - - -')),1,'oh',9,.62),(((6,'f3 - - - - -|a3 - - - - -|f3 - - - - -|d3 - - e3 - -'),(11,'f3 - - c4 - -|d4 - - e4 - -|a3 - - - - -|a3 - - - - -')),1,'ah',9,.48),
 (((7,'a4 - - - - -|bb4 - - - - -|bb4 - - c#5 - -'),(11,'bb4 - - a4 - -|bb4 - - c5 - -|d5 - - - - -|d5 - - - - -')),0,'ah',9,.42),(((7,'d5 - - - - -|d5 - - f5 - -|g5 - - e5 - -'),(11,'d5 - c5 a5 - f5|g5 - bb5 c6 - g5|a5 - - - - -|f#5 - - - - -')),0,'ah',10,.44)):
    bus(cho(txt,men,vow,k)*Dc,vol,.85)
print('合唱好了',flush=True)
# ---------- 打击 ----------
put(taiko(.5,1.25),5.0,.8,.8);put(sub(.6),5.0,.8,.35);put(taiko(.45,1.25),13.0,.7,.8);put(swell(3,.55),18.2,.8,.55)
for t,v in((21,.8),(22.5,.45),(23.5,.4),(24,.85),(25,.45),(25.5,.6),(26.5,.45),(27,.95),(27.75,.5),(28.5,.8),(29,.6),(29.25,.65),(29.5,.8),(29.75,.9)):put(taiko(v),t,1.15,.55)
for k in range(36):
    t=21+k*.25
    if t<30 and (k%4 or k>23):put(toms(.22+.55*(k/36)**1.6*(1 if k%2==0 else .75)),t,.8,.35)
put(swell(2.6,1),27.4,.9,.55);put(cym(.55),21,.7,.55)
for t in(30.15,31.35):
    put(taiko(1,1.1),t,1.5,.8);put(sub(1,1.1),t,1.1,.35);put(cym(.5,1),t,.6,.55)
clu=[(t,m,.42,1) for t in(30.15,31.35) for m in(38,)];De=curve((0,1),(52,1))
for m in(26,38,39,45):bus(sect([(30.15,m,.40,1),(31.35,m,.34,1)],'tbn' if m>30 else 'tub',4,De,(m-38)*.06,.25,brass=1),.42,.8)
bus(sect([(30.15,m,.35,1) for m in(63,)]+[(31.35,63,.3,1)],'vln',10,De,-.2,.6),.4,.7)
put(swell(.62,.8),32.38,.8,.35)
put(sub(1,1.8),33,1.25,.35);put(cym(1,2.6),33,1.0,.55);put(cym(1,2.6),39,1.1,.55);put(sub(1,2.2),39,1.2,.35);put(swell(1.6,.9),37.4,.8,.55)
for t,v in((33,1),(34,.55),(34.5,.8),(35.25,.55),(35.5,.65),(36,1),(37,.6),(37.5,.9),(38,.65),(38.25,.65),(38.5,.8),(38.75,.9),(39,1),(40.5,.4),(42,.25)):put(taiko(v),t,1.35,.55)
for k in range(24):put(toms((.75 if k%4==0 else .42)+.2*k/24),33+k*.25,.75,.35)
for t,m,v in((33,46,.9),(36,43,.9),(39,50,1),(42,62,.5)):
    y=church(m,v,0);put(np.stack([y,y*.8],1),t,.55,.8)
for q in range(14):y=bellk([86,90,93,98][q%4],.5,0);a=.6*(-1)**q;put(np.stack([y*(1-a),y*(1+a)],1),39+q*.25,.12,.8)
for w,b in PB.items():BUS.append((b,w))
# ---------- 大教堂：分轨存下来，配比在 master.py ----------
hl=hall(5.2,5600,3);pre=int(.028*SR)
def room_(d,w):w=np.vstack([np.zeros((pre,2)),hp(w.T,110).T[:-pre]]);return d+fftconvolve(w,hl,axes=0)[:NN]*.62
names=['cb','cel','vla','v2','v1','v1b','spv','spc','hrn','tbn','tb2','tb3','tuba','tpt','ch1','ch2','ch3','ch4']
G={'low':(0,1),'pad':(2,3),'mel':(4,5),'sho':(6,7),'hrn':(8,),'bra':(9,10,11,12,13),'cho':(14,15,16,17)};G['hit']=tuple(range(18,len(BUS)-3));G['per']=tuple(range(len(BUS)-3,len(BUS)))
for k,ix in G.items():
    d=sum(BUS[i][0]*(1-BUS[i][1]*.4) for i in ix);w=sum(BUS[i][0]*BUS[i][1] for i in ix);x=room_(d,w);np.save(f'/tmp/sy/st_{k}.npy',x.astype(np.float32));print(k,round(20*np.log10(np.sqrt((x[33*SR:39*SR]**2).mean())+1e-9),1),flush=True)
np.save('/tmp/sy/st_flt.npy',room_(FL*.65,FL*.6).astype(np.float32));np.save('/tmp/sy/st_harp.npy',(med_d+fftconvolve(med_w,hl,axes=0)[:NN]*.8).astype(np.float32));print('好了')
