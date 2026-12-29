"""拼豆店的三首曲子：python3 tools/tunes.py [曲名…] → mus/曲名.mp3 + mus/len.json，再跑 build_toy.py
shop 店里（尤克里里 + 口哨，蹦蹦跳跳）  bead 拼豆时（木琴，慢一点，不抢耳朵）  deco 装修（木琴跑得快）
Q 弹靠三样：八分音符带摇摆、低音拨完就停、空拍上「啵」一声。乐器全是自己算的。"""
import os,sys,json,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__));src=open(H+'/../../well/tools/med.py').read();exec(compile(src[:src.index('# ---------- 一条线')],'med','exec'));H=os.path.dirname(os.path.abspath(__file__));O=H+'/../mus/'
UB=((280,0,.9),(520,0,.8),(1100,0,.5))
uke=lambda m,v,d:pluck(m,v,min(d,.42),np.interp(m,[55,72,90],[1.5,1.1,.6]),.22,6800,UB)
def bass(m,v,d):x=pluck(m,v,min(d,.24),.9,.28,1500,((90,0,1),(180,0,.8)));n=len(x);t=np.arange(n)/SR;return x*.7+.75*v*np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.16)*np.minimum(1,t/.004)
def par(f,r,t):return np.sin(2*np.pi*f*r*t) if f*r<15000 else 0   # 太高的泛音不要，会折回来变成杂音
def mar(m,v,d):
    f=hz(m);n=int(1.1*SR);t=np.arange(n)/SR;q=np.interp(m,[48,72,96],[.42,.24,.11]);k=lp(rng.normal(0,1,n),2600)*np.exp(-t/.004)
    return v*(np.sin(2*np.pi*f*t)*np.exp(-t/q)+.30*par(f,3.93,t)*np.exp(-t/(q*.28))+.10*par(f,9.3,t)*np.exp(-t/.016)+.5*k)*np.minimum(1,t/.0012)
def xyl(m,v,d):
    f=hz(m);n=int(.7*SR);t=np.arange(n)/SR;return v*(np.sin(2*np.pi*f*t)*np.exp(-t/.10)+.45*par(f,3,t)*np.exp(-t/.05)+.18*par(f,6.1,t)*np.exp(-t/.02))*np.minimum(1,t/.0008)
def toy(m,v,d):f=hz(m);n=int(1.6*SR);t=np.arange(n)/SR;return v*sum(par(f,r,t)*a*np.exp(-t/q) for r,a,q in((1,.8,.40),(2.01,.45,.22),(5.6,.2,.09),(11.2,.07,.03)))*np.minimum(1,t/.001)
def whis(m,v,d):   # 口哨：从底下滑上来一点，尾巴抖一抖
    n=int((d+.10)*SR);t=np.arange(n)/SR;f=hz(m)*2**((-1.6*np.exp(-t/.028)+.16*np.clip((t-.16)/.2,0,1)*np.sin(2*np.pi*5.6*t))/12);p=2*np.pi*np.cumsum(f)/SR;e=np.minimum(1,t/.03)*np.clip((d+.09-t)/.07,0,1);b=bp(rng.normal(0,1,n),hz(m)*.85,min(15000,hz(m)*1.2))
    return v*e*(np.sin(p)+.09*np.sin(2*p)+.03*np.sin(3*p)+.10*b/(np.abs(b).max()+1e-6))
def boop(m,v,d):   # 啵
    n=int(.16*SR);t=np.arange(n)/SR;f=hz(m)*(1+1.5*np.clip(t/.055,0,1)**1.6);return v*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.030)*np.minimum(1,t/.002)
def boing(m,v,d):
    n=int(.5*SR);t=np.arange(n)/SR;f=hz(m)*2**((3.2*np.sin(2*np.pi*11*t)*np.exp(-t/.16)+2*np.exp(-t/.05))/12);p=2*np.pi*np.cumsum(f)/SR;return v*(np.sin(p)+.3*np.sin(2*p))*np.exp(-t/.15)*np.minimum(1,t/.003)
def kick(v=1):n=int(.28*SR);t=np.arange(n)/SR;return v*np.sin(2*np.pi*(62*t+9*(1-np.exp(-t/.022))*.55))*np.exp(-t/.085)+v*.10*bp(rng.normal(0,1,n),900,3200)*np.exp(-t/.005)
def clap(v=1):
    n=int(.2*SR);t=np.arange(n)/SR;x=bp(rng.normal(0,1,n),900,4200);e=sum(np.where(t>=q,np.exp(-np.maximum(0,t-q)/r),0)*a for q,r,a in((0,.004,.7),(.011,.004,.8),(.021,.045,1)));return v*x*e*.8
def snap(v=1):n=int(.12*SR);t=np.arange(n)/SR;return v*(bp(rng.normal(0,1,n),1700,3600)*1.4*np.exp(-t/.012)+.3*np.sin(2*np.pi*1500*t)*np.exp(-t/.01))
def shak(v=1):n=int(.09*SR);t=np.arange(n)/SR;return v*hp(rng.normal(0,1,n),6200)*np.minimum(1,t/.014)*np.exp(-t/.022)*.6
def wood(v=1,f=1150):n=int(.09*SR);t=np.arange(n)/SR;return v*np.sin(2*np.pi*f*t)*np.exp(-t/.014)*np.minimum(1,t/.0008)
def tamb(v=1):n=int(.22*SR);t=np.arange(n)/SR;return v*hp(rng.normal(0,1,n),7000)*(np.exp(-t/.05)*.5+np.exp(-t/.008))*.6
CH={'C':(48,(60,64,67,72)),'Am':(45,(60,64,69,72)),'F':(41,(60,65,69,72)),'G':(43,(59,62,67,71)),'G7':(43,(59,62,65,71)),'Em':(40,(59,64,67,71)),'Dm':(50,(62,65,69,74)),'Bb':(46,(62,65,70,74)),'Gm':(43,(62,67,70,74)),'D':(50,(62,66,69,74)),'D7':(50,(60,66,69,74)),'A7':(45,(61,64,67,73)),'E7':(40,(62,64,68,71)),'Cm':(48,(60,63,67,72)),'Fm':(41,(60,65,68,72))}
class T:
    def __init__(s,bpm,bars,sw=.60):s.b=60/bpm;s.L=s.b*4*bars;s.n=int(round(s.L*SR));s.o=np.zeros((2,s.n));s.w=np.zeros((2,s.n));s.sw=sw
    def at(s,q):b=int(q//2);r=q-2*b;return s.b*(b+(r*s.sw if r<1 else s.sw+(r-1)*(1-s.sw)))   # q = 第几个八分
    def add(s,x,q,pan=0,vol=1,wet=.2,dt=0):
        i=int((s.at(q)+dt+rng.normal(0,.0025))*SR)%s.n;x=np.asarray(x)*vol;k=(np.arange(len(x))+i)%s.n
        for c,g in enumerate((np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4))):np.add.at(s.o[c],k,x*g);np.add.at(s.w[c],k,x*g*wet)
    def mel(s,fn,tune,bar,vol=1,tr=0,pan=0,wet=.25,v=.8,leg=.92):
        N=notes(tune);
        for a,m,d in N:q=bar*8+a;D=s.at(q+d)-s.at(q);s.add(fn(m+tr,v*(1.06 if a%4==0 else .92)*(1+rng.normal(0,.05)),D*leg),q,pan,vol,wet)
    def strum(s,ch,bar,pat='d.du.udu',vol=.5,pan=-.3):
        for k,c in enumerate(ch.split()):
            hs=c.split('/')
            for i,p in enumerate(pat):
                if p=='.':continue
                n=CH[hs[min(len(hs)-1,i*len(hs)//8)]][1];n=n if p=='d' else n[::-1][:3]
                for j,m in enumerate(n):s.add(uke(m,(.62 if p=='d' else .42)*(1+rng.normal(0,.08)),.30 if p=='d' else .16),(bar+k)*8+i,pan,vol,.16,j*(.011 if p=='d' else .008))
    def pick(s,ch,bar,pat,vol=.5,pan=-.25,fn=uke,tr=0):
        for k,c in enumerate(ch.split()):
            hs=c.split('/')
            for i,p in enumerate(pat):
                if p!='.':s.add(fn(CH[hs[min(len(hs)-1,i*len(hs)//8)]][1][int(p)]+tr,.55*(1+rng.normal(0,.08)),.4),(bar+k)*8+i,pan,vol,.22)
    def low(s,ch,bar,pat='1...5...',vol=.75):
        for k,c in enumerate(ch.split()):
            hs=c.split('/')
            for i,p in enumerate(pat):
                if p!='.':r=CH[hs[min(len(hs)-1,i*len(hs)//8)]][0];s.add(bass(r+{'1':0,'5':7 if r<46 else -5,'8':12,'3':4}[p],.8,.22),(bar+k)*8+i,0,vol,.05)
    def drum(s,bar,bars,pats):
        for k in range(bars):
            for fn,p,vol,pan in pats:
                for i,c in enumerate(p):
                    if c!='.':s.add(fn({'x':.8,'o':.45,'X':1}[c]*(1+rng.normal(0,.08))),(bar+k)*8+i,pan,vol,.14)
    def out(s,name):
        n=int(1.3*SR);t=np.arange(n)/SR;y=s.o.copy()
        for c in range(2):
            ir=lp(np.random.default_rng(7+c).normal(0,1,n),5200)*np.exp(-t/.26)*np.minimum(1,t/.012);ir/=np.sqrt((ir**2).sum());F=np.fft.rfft(s.w[c]);y[c]+=.85*np.fft.irfft(F*np.fft.rfft(ir,s.n),s.n)
        k=.25*SR;k=int(k);y=np.concatenate([y[:,-k:],y,y[:,:k*2]],1);y=hp(y,55);y=y+.22*hp(y,3000);r=np.sqrt((bp(y,250,6000)**2).mean());y=np.tanh(y/r*.115*1.25)/1.25;y/=max(1,np.abs(y).max()/.93)
        from scipy.io import wavfile;w=f'/tmp/w/{name}.wav';wavfile.write(w,SR,(y.T*32767).astype(np.int16));os.makedirs(O,exist_ok=True);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ar','32000','-b:a','72k',O+name+'.mp3'],check=True)
        J=json.load(open(O+'len.json')) if os.path.exists(O+'len.json') else {};J[name]=round(s.n/SR,5);json.dump(J,open(O+'len.json','w'));print(name,round(s.L,1),'秒',os.path.getsize(O+name+'.mp3')//1024,'KB')
def shop():
    s=T(122,40);A='g5 - e5 g5 a5 g5 e5 .|c5 - d5 e5 - c5 . .|a5 - f5 a5 c6 a5 f5 .|g5 - a5 b5 - g5 . .|g5 - e5 g5 a5 g5 e5 .|c5 - e5 a5 - g5 e5 .|f5 a5 g5 f5 d5 e5 f5 d5|c5 - . g5 c6 . . .';a='C Am F G C Am F/G C'
    A2='e5 - c5 e5 f5 e5 c5 .|a4 - b4 c5 - a4 . .|f5 - c5 f5 a5 f5 c5 .|d5 - f5 g5 - d5 . .|e5 - c5 e5 f5 e5 c5 .|a4 - c5 e5 - e5 c5 .|c5 f5 e5 c5 b4 c5 d5 b4|g4 - . e5 g5 . . .'
    B='a5 . a5 . c6 - a5 .|b5 . b5 . d6 - b5 .|g5 b5 e6 - d6 b5 g5 .|c6 - a5 - e5 - . .|a5 . a5 g5 f5 g5 a5 .|b5 . b5 a5 g5 a5 b5 .|c6 - g5 - e5 g5 c6 .|d6 - b5 - g5 - . .';b='F G Em Am F G C G7'
    D='. . . . c6 . g5 .|. . . . e6 . c6 .|. . . . c6 . a5 .|. . d6 . b5 . g5 .|. . . . c6 . g5 .|. . . . e6 . c6 .|. . . . . . . .|. . . . c6 e6 g6 .'
    for q in(0,8,16,24,32):
        c=b if q==16 else a;s.strum(c,q,'d.du.udu',.42 if q else .46);s.low(c,q,'1..15.5.' if q in(16,32) else '1...5...',.78)
    s.mel(whis,A,0,.34,v=.8);s.mel(toy,D,0,.16,pan=.4)
    s.mel(whis,A,8,.34);s.mel(mar,A2,8,.36,pan=.3);s.mel(mar,B,16,.62,pan=.12);s.mel(toy,B,16,.15,12,pan=-.35)
    C='g4 . c5 . e5 . c5 .|a4 . c5 . e5 . c5 .|a4 . c5 . f5 . c5 .|b4 . d5 . g5 . d5 .|g4 . c5 . e5 . c5 .|a4 . c5 . e5 . c5 .|c5 . f5 . b4 . g5 .|c5 . e5 . g5 . . .';s.mel(mar,C,24,.5,pan=.25);s.mel(toy,D,24,.18,pan=-.3);s.mel(whis,'. . . . . . . .|. . . . e5 g5 a5 -|f5 - - . . . . .|. . . . g5 a5 b5 -|g5 - - . . . . .|. . . . a5 g5 e5 -|f5 - a5 - g5 - b5 -|c6 - - - . . . .',24,.28)
    s.mel(whis,A,32,.36);s.mel(xyl,A,32,.16,12,pan=.35);s.mel(mar,A2,32,.38,pan=-.2)
    s.drum(0,8,[(shak,'oxoxoxox',.10,.4),(kick,'x.......',.5,0)]);s.drum(8,8,[(shak,'oxoxoxox',.12,.4),(kick,'x...x...',.62,0),(clap,'..x...x.',.22,-.1)]);s.drum(16,8,[(tamb,'..o...o.',.10,.4),(kick,'x..xx...',.62,0),(clap,'..x...x.',.26,-.1),(shak,'oxoxoxox',.10,.4)]);s.drum(24,8,[(snap,'..x...x.',.34,.15),(kick,'x.......',.5,0),(wood,'.....o.o',.12,.5)]);s.drum(32,8,[(shak,'oxoxoxox',.12,.4),(kick,'x...x...',.65,0),(clap,'..x...x.',.27,-.1),(tamb,'......o.',.10,-.4)])
    for q,m in((7,72),(15,76),(23,79),(31,72),(39,84)):s.add(boop(m-12,.9,0),q*8+5,.2,.34,.15);s.add(boop(m-7,.9,0),q*8+6,-.2,.34,.15)
    for q in(1,3,5,9,11,13,17,19,21,33,35,37):s.add(boop(60+(q*5)%9,.8,0),q*8+6.0,.45 if q%4==1 else -.45,.24,.12)
    s.add(boing(55,.9,0),16*8,0,.20,.2);s.add(boing(60,.9,0),32*8,0,.22,.2);s.out('shop')
def bead():
    s=T(98,32,.62);A='c5 . f5 . a5 - g5 .|f5 . d5 . a4 - . .|bb4 . d5 . f5 - e5 d5|e5 - g5 - c5 - . .|c5 . f5 . a5 - c6 .|d6 . c6 a5 f5 - . .|g5 . f5 d5 bb4 d5 g5 .|f5 - - . . . . .';a='F Dm Bb C F Dm Gm/C F'
    B='d5 f5 bb5 - a5 f5 . .|e5 g5 c6 - bb5 g5 . .|a5 . c6 . e5 - . .|f5 - a5 - d5 - . .|bb5 . a5 g5 d5 - g5 .|c6 . bb5 g5 e5 - c5 .|a5 - f5 - c5 - f5 .|f5 - - . . . . .';b='Bb C Am Dm Gm C F F';K='. . . . . . . .|. . . . . . c6 a5|. . . . . . . .|. . . . . . e6 c6|. . . . . . . .|. . . . . . a5 c6|. . . . . . . .|. . . c6 f6 . . .'
    for q in(0,8,16,24):
        c=b if q==16 else a;s.pick(c,q,'0.21.312' if q!=8 else '0213.312',.55);s.low(c,q,'1....1..' if q<8 else '1..1..5.',.62)
    s.mel(mar,A,0,.58,pan=.1);s.mel(mar,A,8,.56,pan=.1);s.mel(toy,K,8,.22,pan=-.4);s.mel(whis,B,16,.22,pan=.05);s.mel(mar,B,16,.34,-12,pan=.25);s.mel(mar,A,24,.54,pan=.1);s.mel(toy,A,24,.12,12,pan=-.35);s.mel(toy,K,24,.2,pan=.4)
    s.drum(0,8,[(shak,'.o.o.o.o',.07,.35)]);s.drum(8,24,[(shak,'.x.o.x.o',.08,.35),(kick,'x....o..',.42,0),(snap,'..o...o.',.20,.1)])
    for q in(7,15,23,31):s.add(boop(65,.8,0),q*8+4,.3,.22,.15);s.add(boop(72,.8,0),q*8+5,-.3,.22,.15)
    for q in(9,13,18,22,26,29):s.add(boop(62+(q*7)%10,.7,0),q*8+7,.5 if q%2 else -.5,.15,.15)
    s.out('bead')
def deco():
    s=T(138,32,.56);A='g5 b5 d6 b5 g5 - d5 .|e5 g5 b5 g5 e5 - b4 .|c5 e5 g5 e5 c6 - b5 a5|b5 a5 g5 f#5 d5 - . .|g5 b5 d6 b5 g5 - d5 .|e5 g5 b5 d6 e6 - b5 .|c6 b5 a5 g5 f#5 g5 a5 f#5|g5 . g5 . g5 . . .';a='G Em C D G Em C/D G'
    B='e5 - g5 - c6 - g5 .|d5 - g5 - b5 - g5 .|c5 e5 a5 - g5 e5 c5 .|b4 e5 g5 - e5 - . .|e6 . d6 . c6 . g5 .|d6 . b5 . g5 . d5 .|c#5 e5 g5 a5 g5 e5 c#5 .|d5 f#5 a5 c6 a5 f#5 d5 .';b='C G Am Em C G A7 D7'
    for q in(0,8,16,24):
        c=b if q==16 else a;s.strum(c,q,'..d...d.' if q!=16 else '..du..du',.44);s.low(c,q,'1...5...',.80)
    s.mel(xyl,A,0,.50,pan=.1);s.mel(xyl,A,8,.48,pan=.1);s.mel(mar,A,8,.42,-12,pan=-.25);s.mel(whis,B,16,.30);s.mel(mar,B,16,.34,-12,pan=.3);s.mel(xyl,A,24,.46,pan=.15);s.mel(whis,A,24,.26,pan=-.1);s.mel(mar,A,24,.36,-12,pan=-.3)
    s.drum(0,8,[(kick,'x...x...',.5,0),(wood,'..o...o.',.16,.3)]);s.drum(8,8,[(kick,'x...x...',.6,0),(clap,'..x...x.',.22,-.1),(shak,'oxoxoxox',.10,.4)]);s.drum(16,8,[(kick,'x...x...',.55,0),(snap,'..x...x.',.30,.1),(tamb,'..o...o.',.08,.4)]);s.drum(24,8,[(kick,'x..xx...',.62,0),(clap,'..x...xo',.25,-.1),(shak,'oxoxoxox',.12,.4),(wood,'.....o.o',.10,.5)])
    for q,m in((3,67),(7,71),(11,69),(15,74),(19,64),(23,74),(27,67),(31,79)):s.add(boop(m-7,.9,0),q*8+6,.25,.30,.15);s.add(boop(m,.9,0),q*8+7,-.25,.30,.15)
    s.add(boing(55,.9,0),0,0,.20,.2);s.add(boing(62,.9,0),24*8,0,.20,.2);s.out('deco')
for n in sys.argv[1:] or['shop','bead','deco']:globals()[n]()
