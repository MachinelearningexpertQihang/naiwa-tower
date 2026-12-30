"""守护王国宣传片配乐，64 秒，一小节 3 秒。乐器全用深渊那套（一个个人算出来再叠）→ /tmp/kg/st_*.npy
0 篝火·竖琴｜9 招人·长笛｜15 盖城·弦乐铺开｜21 天黑·低音合唱｜24 怪·短弓太鼓圆号｜33 冲锋·全体｜37.5 屏住气｜40.5 一枪｜42 闪光·钟琴｜46.5 四记重击｜52.5 静｜54 月亮·到顶｜57 只剩竖琴"""
import os;os.makedirs('/tmp/kg',exist_ok=True);src=open('/home/claude/naiwa-tower/promo/shenyuan/music.py',encoding='utf8').read()
exec(src[:src.index('# ---------- 竖琴、鲁特、长笛（游戏里那套）')].replace('T=52;','T=66;').replace('s=S(60,6,15,4.6,5200)','s=S(60,6,21,4.6,5200)').replace('default_rng(11)','default_rng(30)'))
G_={};
def st(g,y,vol,wet):G_.setdefault(g,[]).append((y*vol,wet))
up=lambda e,k:[(t,m+k,d,v) for t,m,d,v in e]
# 竖琴、长笛、钟琴
s.arp(harp,'d3 a3 d4 f4|bb2 f3 bb3 d4|g2 d3 g3 bb3',['0 . . 2 . .','0 . 1 . 3 .'],0,.5,3.4,pan=.15,vol=.95,wet=.5)
s.pl(harp,'. . . d5 - a5|- - f5 - - -|d5 - c5 bb4 - -',0,0,.6,3,pan=.3,vol=.95,wet=.6)
s.arp(harp,'d3 a3 d4 f4|f3 c4 f4 a4|bb2 f3 bb3 d4|c3 g3 c4 e4',['0 1 2 3 2 1','0 2 1 3 2 1'],3,.5,2.4,pan=.2,vol=.95,wet=.45)
s.arp(harp,'bb2 f3 bb3 d4|f3 c4 f4 a4',['0 . 2 1 3 2'],14,.5,3,pan=.2,vol=.8,wet=.55)
s.arp(harp,'d3 a3 d4 f4|bb2 f3 bb3 d4',['0 . 1 2 3 2','0 . . 2 . .'],19,.6,4,pan=.15,vol=1,wet=.6);s.pl(harp,'d5 - a5 - f5 -|d5 - - - - -',19,0,.6,4,pan=.28,vol=1,wet=.65)
fl=s.ev('a5 - g5 f5 - d5|c5 - f5 a5 - -|bb5 - a5 g5 - f5|e5 - g5 c6 - -',3,0,.85,.25,.08)+s.ev('d6 - - c6 - a5|f5 - - - - -',14,0,.7,.2,.08)+s.ev('. . . . . .|a5 - g5 f5 - d5',19,0,.6,.2,.08)
FL=flute(fl,T,.8);FL=np.stack([FL*1.08,FL*.92],1) if FL.ndim==1 else FL
dry=np.zeros((NN,2));wet=dry.copy()
for i,y,w,x in s.d:
    j=min(NN,i+len(y));dry[i:j]+=y[:j-i]*(1-w*.45);wet[i:j]+=y[:j-i]*w
print('竖琴长笛',flush=True)
# 力度
D=curve((0,0),(8,0),(9,.12),(15,.34),(20.8,.62),(21.1,.25),(24,.45),(29,.62),(32.6,.9),(33,1),(37.4,1),(37.6,.12),(40.3,.42),(40.5,.95),(41.6,.25),(42.5,.16),(46.3,.24),(46.5,.95),(52.3,1),(52.7,.10),(53.7,.5),(54,1),(56.6,1),(57.6,.35),(60,.12),(63,0),(66,0))
low=ev('d2 - - - - -|f2 - - - - -|bb1 - - - - -|c2 - - - - -',3)+ev('d2 - - - - -',7)+ev('d2 - - - - -|bb1 - - - - -|g1 - - a1 - -|d2 - - c2 - -|bb1 - -',8)+[(37.5,38,3,.8),(40.5,38,1.5,1)]+ev('bb1 - - - - -|f2 - -',14)+ev('bb1 - - c2 - -|d2 - - - - -|d2 - - - - -',18)
st('low',sect(low,'cb',7,D,.35,.3),.62,.35);st('low',sect(up(low,12),'cel',9,D,.3,.35),.6,.4)
va=ev('a3 - - - - -|c4 - - - - -|bb3 - - - - -|g3 - - - - -',3)+ev('a3 - - - - -|f3 - - - - -|d4 - - c#4 - -|f4 - - e4 - -|d4 - -',8)+ev('f4 - - g4 - -|a4 - - - - -|a3 - - - - -',18)
v2=ev('f4 - - - - -|a4 - - - - -|f4 - - - - -|e4 - - - - -',3)+ev('f4 - - - - -|d4 - - - - -|bb4 - - a4 - -|a4 - - g4 - -|f4 - -',8)+ev('d5 - - e5 - -|f5 - - - - -|d4 - - - - -',18)
st('pad',sect(va,'vla',8,D,.05,.4),.52,.45);st('pad',sect(v2,'vln',9,D,-.3,.4),.5,.5)
v1=ev('d5 - f5 bb5 - a5|g5 - c6 e6 - g5',5)+ev('d6 - f6 e6 - d6|c6 - a5',11)+ev('d6 - f6 g6 - e6|a6 - - - - -',18)
st('mel',sect(v1,'vln',14,D,-.42,.35),.62,.5);st('mel',sect(up([e for e in v1 if e[0]>30],-12),'vln',9,D,-.2,.45),.55,.45)
# 屏气那三秒：高音弦极轻地悬着
st('mel',sect([(37.5,81,3,.5),(37.5,86,3,.4)],'vln',8,curve((0,.22),(37.5,.12),(40.4,.55),(40.5,0),(66,0)),-.1,.6),.4,.7)
print('弦乐',flush=True)
# 短弓
o1=[];o2=[]
for b,(p,q) in{8:((62,69,65,69),(50,57,53,57)),9:((62,70,65,70),(46,53,50,53)),10:((62,70,67,70),(43,50,46,50)),11:((65,69,74,69),(50,57,53,57)),12:((65,70,74,70),(46,53,50,53)),18:((65,70,74,77),(46,53,50,53))}.items():
    for k in range(12):
        if b==12 and k>5:continue
        P,Q=(p,q) if not(b==10 and k>5) else ((61,69,64,69),(45,52,49,52));P,Q=(P,Q) if not(b==18 and k>5) else ((67,72,76,79),(48,55,52,55));a=1 if k%4==0 else .72;o1.append((b*3+k*.25,P[k%4],.15,a));o2.append((b*3+k*.25,Q[k%4],.15,a))
st('sho',sect(o1,'vln',9,D,-.25,.5,short=1),.6,.3);st('sho',sect(o2,'cel',8,D,.35,.35,short=1),.78,.3)
# 铜管
hr=ev('d4 - a4 - - g4|f4 - - bb4 - a4|g4 - d5 c#5 - e5',8)+ev('d5 - f5 e5 - d5|c5 - a4',11)+ev('d5 - f5 g5 - e5|a5 - -',18);st('hrn',sect(hr,'hrn',8,D,-.2,.45,brass=1,det=.045),.78,.6)
tb=ev('d3 - - - - -|bb2 - - - - -|g2 - - a2 - -|d3 - - c3 - -|bb2 - -',8)+ev('bb2 - - c3 - -|d3 - -',18);Dl=D**1.4;st('bra',sect(tb,'tbn',4,Dl,.3,.2,brass=1,det=.04),.6,.45);st('bra',sect(up(tb,7),'tbn',4,Dl,.4,.2,brass=1,det=.04),.45,.45);st('bra',sect(up(tb,-12),'tub',3,Dl,.35,.1,brass=1,det=.03),.7,.35)
tp=ev('d5 - f5 e5 - d5|c5 - a4',11)+ev('d5 - f5 g5 - e5|a5 - -',18);st('bra',sect(tp,'tpt',4,Dl,.2,.3,brass=1,det=.035),.32,.6)
# 四记重击：一记比一记高
HT=[(46.5,38),(48,39),(49.5,41),(51,43)];one=curve((0,1),(66,1))
for m in(-12,0,1,7):st('hit',sect([(t,n+m,.62,1) for t,n in HT]+([(40.5,38+m,.5,1)] if m<7 else []),'tbn' if m>=0 else 'tub',4,one,m*.05,.25,brass=1),.42,.8)
st('hit',sect([(t,n+24+k,.5,1) for t,n in HT for k in(0,1)],'vln',10,one,-.2,.6),.38,.7)
print('铜管',flush=True)
def cho(evs,men,vow,k):return voice([(t,m,d+.2,v) for t,m,d,v in evs],T,vow,men,k,.02)*D[:,None]
c1=ev('d3 - - - - -|d3 - - - - -|bb2 - - - - -|g2 - - a2 - -|d3 - - c3 - -|bb2 - -',7)+[(t,n,1.1,1) for t,n in HT]+ev('bb2 - - c3 - -|d3 - - - - -',18);c2=ev('a4 - - g4 - -|f4 - -',11)+[(t,n+19,1.1,1) for t,n in HT]+ev('f4 - - g4 - -|a4 - - - - -',18);c3=ev('d5 - - e5 - -|f5 - -',11)+ev('bb4 - - c5 - -|d5 - - - - -',18)
st('cho',cho(c1,1,'oh',9),.62,.85);st('cho',cho(c2,0,'ah',9),.42,.85);st('cho',cho(c3,0,'ah',9),.44,.85);print('合唱',flush=True)
# 打击
put(taiko(.45,1.25),5.2,.7,.8);put(swell(2.6,.5),12.3,.7,.55);put(cym(.4),15,.6,.55)
for k in range(8):put(taiko(.42+.04*k),15+k*.75,.9,.55)
put(taiko(1,1.3),21,1.3,.8);put(sub(1,1.8),21,1.1,.35);put(taiko(.6,1.2),22.5,1,.8);put(taiko(.7,1.2),23.25,1,.8)
for b in range(3):
    for a,v in((0,.95),(.75,.6),(1.5,.8),(2.25,.6),(2.62,.55)):put(taiko(v),24+b*3+a,1.15,.55)
for k in range(36):put(toms(.28+.5*(k/36)**1.4*(1 if k%2==0 else .75)),24+k*.25,.8,.35)
put(swell(2.8,1),30.1,.9,.55)
for t in(33,36,54):put(cym(1,2.4),t,1,.55);put(sub(1,1.6),t,1.1,.35)
for a,v in((0,1),(.5,.55),(1,.8),(1.75,.6),(2.25,.8),(2.62,.7),(3,1),(3.5,.6),(4,.85),(4.25,.8)):put(taiko(v),33+a,1.35,.55)
for k in range(18):put(toms((.75 if k%4==0 else .42)),33+k*.25,.75,.35)
for t in(38,39,40):put(taiko(.34,1.5),t,.8,.8);put(taiko(.24,1.5),t+.22,.8,.8)
put(taiko(1,1.2),40.5,1.6,.8);put(sub(1,1.5),40.5,1.2,.35);put(cym(.8,1.6),40.5,.8,.55);put(swell(.7,.7),45.75,.8,.35)
for t,_ in HT:put(taiko(1,1.2),t,1.6,.8);put(sub(1,1.0),t,1.2,.35);put(cym(.6,1),t,.6,.55);put(taiko(.6),t+1.12,1,.55);put(taiko(.7),t+1.31,1,.55)
put(swell(1.4,1),52.6,1,.55)
for a,v in((0,1),(.5,.6),(1,.8),(1.5,.95),(2,.7),(2.25,.75),(2.5,.85),(2.75,.95),(3,.8)):put(taiko(v),54+a,1.4,.55)
for k in range(12):put(toms(.6+.03*k),54+k*.25,.75,.35)
put(taiko(.5,1.4),59.5,.9,.8);put(sub(.5,2),59.5,.7,.35)
for t,m,v in((21,50,.6),(46.5,46,.8),(54,46,1),(57,50,.8)):y=church(m,v,0);put(np.stack([y,y*.8],1),t,.55,.8)
for q,(t,m) in enumerate([(43.5+.09*i,m) for i,m in enumerate((86,89,93,98,101,105))]+[(44.4,98),(44.9,93),(45.4,101)]):y=bellk(m,.6,0);a=.6*(-1)**q;put(np.stack([y*(1-a),y*(1+a)],1),t,.32,.8)
hl=hall(5.0,5600,3);pre=int(.028*SR)
def room_(d,w):w=np.vstack([np.zeros((pre,2)),hp(w.T,110).T[:-pre]]);return d+fftconvolve(w,hl,axes=0)[:NN]*.62
G_['per']=[(b,w) for w,b in PB.items()]
for k,L in G_.items():x=room_(sum(y*(1-w*.4) for y,w in L),sum(y*w for y,w in L));np.save(f'/tmp/kg/st_{k}.npy',x.astype(np.float32));print(k,round(20*np.log10(np.sqrt((x[33*SR:37*SR]**2).mean())+1e-9),1),flush=True)
np.save('/tmp/kg/st_flt.npy',room_(FL*.65,FL*.6).astype(np.float32));np.save('/tmp/kg/st_harp.npy',(dry+fftconvolve(wet,hl,axes=0)[:NN]*.8).astype(np.float32));print('好了')
