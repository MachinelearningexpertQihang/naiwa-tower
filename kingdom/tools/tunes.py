"""配乐全部自己写、自己算。底子借大法官的乐器，加竖琴、玻璃铃、暖垫子、低鼓。python3 tools/tunes.py [名字…] → mus/名字.js"""
import sys,os,subprocess,base64,json
D=os.path.dirname(os.path.abspath(__file__))+'/../';src=open(D+'../judge/tools/tunes.py',encoding='utf8').read();src=src[:src.index('MX=dict(')];exec(compile(src.replace("os.makedirs(D+'mus',exist_ok=True)","0").replace("D=os.path.dirname","D_=os.path.dirname"),'j','exec'))
os.makedirs(D+'mus',exist_ok=True)
def harp(m,d,v=1):
    n=int((d+1.4)*SR);t=np.arange(n)/SR;P=max(2,int(SR/f(m)));e=np.convolve(rng.uniform(-1,1,P),[.25,.5,.25],'same');o=[]
    for _ in range(n//P+1):o.append(e);e=.9965*(.5*e+.5*np.roll(e,1))
    x=np.concatenate(o)[:n];return flt(x,'highpass',150)*env(n,.002,9,1,.5)*v*.8
def bell(m,d,v=1):n=int((d+1.6)*SR);t=np.arange(n)/SR;w=6.283*f(m)*t;return(np.sin(w)*np.exp(-t*2.2)+.4*np.sin(w*2.76)*np.exp(-t*4.5)+.22*np.sin(w*5.4)*np.exp(-t*9))*env(n,.002,9,1,.4)*v
def pad(ns,d,v=1,c=1500):
    n=int((d+1.2)*SR);t=np.arange(n)/SR;x=0
    for m in ns:
        for dt in(-.09,.0,.08):x=x+saw(f(m+dt)*t+rng.random())
    x=flt(flt(x,'lowpass',c),'highpass',180);return x/len(ns)**.8*.24*env(n,.7,9,1,1.0)*v*(1+.12*np.sin(6.283*.23*t))
def ocar(m,d,v=1):# 吹的：有点沙
    n=int((d+.16)*SR);t=np.arange(n)/SR;vb=1+.0065*np.sin(6.283*5.1*t)*np.minimum(1,t/.35);p=np.cumsum(f(m)*vb)/SR;return(np.sin(6.283*p)+.28*np.sin(12.566*p)+.10*np.sin(18.85*p)+flt(rng.normal(0,.09,n),'bandpass',(1200,4600)))*env(n,.06,9,1,.14)*v
def tom(m=43,v=1):n=int(.6*SR);t=np.arange(n)/SR;return np.tanh((np.sin(6.283*(f(m)*t+5*(1-np.exp(-t*26))/2.6))*np.exp(-t*6)+flt(rng.normal(0,1,n),'bandpass',(300,1800))*np.exp(-t*40)*.5)*1.7)*v
def sbass(m,d,v=1):n=int((d+.1)*SR);t=np.arange(n)/SR;w=f(m)*t;x=np.tanh((saw(w)*.7+np.sin(6.283*w))*1.3);return flt(x,'lowpass',900)*env(n,.008,.7,.45,.07)*v
C4={'m':(0,3,7),'M':(0,4,7),'m7':(0,3,7,10),'M7':(0,4,7,11),'s':(0,5,7),'M9':(0,4,7,14),'m9':(0,3,7,14),'d':(0,3,6)};NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def P(s):
    r=NN[s[0]];i=1
    if s[1:2] in('b','#'):r+=-1 if s[1]=='b' else 1;i=2
    return r%12,C4[s[i:] or 'M']
def vo(s,lo=57,hi=74):
    r,q=P(s);v=[]
    for k in q:
        m=36+r+k
        while m<lo:m+=12
        while m>hi:m-=12
        v.append(m)
    return sorted(set(v))
def rn(s,lo=36):r=P(s)[0];return lo+r if r<7 else lo-12+r
# 旋律写法：音名八度:拍数，- 是休止
def mel(s):
    o=[];b=0
    for w in s.split():
        n,d=w.split(':');d=float(d)
        if n!='-':
            i=1;r=NN[n[0]]
            if n[1] in 'b#':r+=-1 if n[1]=='b' else 1;i=2
            o.append((b,12*(int(n[i:])+1)+r,d))
        b+=d
    return o,b
def day(bpm,ch,ml,ld,ar=harp,arp=(0,1,2,3,2,1,2,1),oct2=None,dr=1,pc=1500,m2=None):
    B=len(ch);T_=T(bpm,B*2,4);M,_=mel(ml);M2=mel(m2)[0] if m2 else M
    for rp in(0,1):
        for i,c in enumerate(ch):
            b=(rp*B+i)*4;v=vo(c);T_.add('pad',pad(v,4*T_.b,1,pc),b);r=rn(c);T_.add('bass',bass(r,1.8*T_.b,.8),b);T_.add('bass',bass(r+7 if i%2 else r,1.2*T_.b,.55),b+2)
            w=v+[x+12 for x in v]
            for k in range(8):T_.add('arp',ar(w[arp[k]%len(w)]+(12 if ar is bell else 0),.5,.5+.18*(k%4==0)+.06*rng.random()),b+k*.5,1,-.4+.1*k)
            if dr and(rp or dr>1):
                T_.add('kick',kick(.5),b);T_.add('kick',kick(.34),b+2.5)
                for k in range(8):T_.add('shk',shk(.8 if k%2 else .4),b+k*.5,1,.4)
                for k in(1,3):T_.add('rim',rim(.6),b+k,1,-.2)
        for b,m,d in(M2 if rp else M):T_.add('lead',ld(m,d*T_.b*.95,.95),rp*B*4+b,1,.12);(rp and oct2) and T_.add('hi',oct2(m+12,d*T_.b*.8,.35),rp*B*4+b,1,-.3)
    return T_,dict(pad=.40,bass=.40,arp=.30,lead=.36,hi=.2,kick=.45,shk=.13,rim=.16),(2.2,.30)
def night(bpm,ch,ml,ld=ocar):
    B=len(ch);T_=T(bpm,B*2,4);M,_=mel(ml)
    for rp in(0,1):
        for i,c in enumerate(ch):
            b=(rp*B+i)*4;v=vo(c,55,70);T_.add('pad',pad(v,4*T_.b,1,1100),b);r=rn(c)
            for k in(0,1.5,2,3.5):T_.add('bass',sbass(r,.45*T_.b,.7),b+k)
            for k,z in((0,1),(1.5,.55),(2.5,.7),(3.5,.45)):T_.add('tom',tom(41 if k else 36,z),b+k,1,(k-1.5)*.25)
            for k in range(8):T_.add('tick',rim(.5 if k%2 else .25),b+k*.5,1,.45);rp and T_.add('arp',harp(v[(k*2)%len(v)]+12,.3,.5),b+k*.5,1,-.35)
        for b,m,d in M:T_.add('lead',ld(m,d*T_.b*.95,.9),rp*B*4+b,1,.1)
    return T_,dict(pad=.42,bass=.36,tom=.42,tick=.12,arp=.24,lead=.36),(1.8,.24)
def boss(bpm,ch,ml,m2):
    B=len(ch);T_=T(bpm,B*2,4);M,_=mel(ml);M2,_=mel(m2)
    for rp in(0,1):
        for i,c in enumerate(ch):
            b=(rp*B+i)*4;v=vo(c,55,72);r=rn(c)
            for k in range(8):T_.add('str',strs([r+24,r+31 if k%4 else r+36],.22*T_.b,.8+.3*(k%4==0),.01),b+k*.5,1,-.3);T_.add('bass',sbass(r,.4*T_.b,.8),b+k*.5)
            T_.add('br',brass(v,1.2*T_.b,.8),b);T_.add('br',brass(v,.4*T_.b,.8),b+2.5);T_.add('pad',pad(v,4*T_.b,1,2200),b)
            for k,z in((0,1),(.75,.6),(1.5,.8),(2,.95),(2.75,.55),(3.25,.7),(3.5,.8)):T_.add('tom',tom(36 if z>.75 else 43,z),b+k,1,(k-2)*.2)
            for k in(0,2):T_.add('kick',kick(.9),b+k)
            for k in(1,3):T_.add('snr',snr(.8),b+k)
            for k in range(16):T_.add('hat',hat(.7 if k%4==2 else .35),b+k*.25,1,.35)
            if i%4==0:T_.add('crash',crash(.8),b)
        for b,m,d in(M2 if rp else M):T_.add('lead',strs([m,m+12],d*T_.b*.95,1.2,.03),rp*B*4+b,1,.15);T_.add('br',brass([m-12],d*T_.b*.9,.5),rp*B*4+b)
    return T_,dict(str=.52,bass=.22,br=.24,pad=.24,tom=.30,kick=.36,snr=.28,hat=.13,crash=.14,lead=.80),(1.3,.18)
SONG=dict(
 home=lambda:day(76,['Am9','FM7','CM9','Gs','Am9','FM7','Dm7','Em7'],'E5:3 D5:1 C5:3 A4:1 G4:2 C5:2 D5:4 E5:3 G5:1 A5:3 G5:1 F5:2 E5:1 D5:1 E5:4',ocar,harp,oct2=bell,dr=0),
 d0=lambda:day(92,['CM9','Am7','FM7','Gs','CM9','Em7','FM7','G'],'E5:1.5 G5:.5 E5:1 D5:1 C5:2 A4:2 F4:1 A4:1 C5:1 D5:1 D5:3 -:1 E5:1.5 G5:.5 A5:1 G5:1 E5:2 B4:2 A4:1 C5:1 E5:1 D5:1 D5:4',fl,harp,oct2=bell,m2='G5:1.5 E5:.5 G5:1 C6:1 B5:1 A5:1 E5:2 F5:1.5 E5:.5 C5:1 A4:1 B4:3 -:1 C5:1 E5:1 G5:1 C6:1 B5:2 G5:2 A5:1 G5:1 F5:1 E5:1 D5:4'),
 d1=lambda:day(84,['Dm9','BbM7','FM9','C','Dm9','Gm7','BbM7','As'],'F5:2 E5:1 D5:1 D5:2 A4:2 C5:1 A4:1 G4:1 F4:1 G4:3 -:1 A4:1 D5:1 F5:1 A5:1 G5:2 F5:1 D5:1 D5:1 E5:1 F5:1 D5:1 E5:4',ocar,harp,arp=(0,2,1,3,2,4,3,1),oct2=fl),
 d2=lambda:day(80,['GM7','Em9','CM7','Ds','GM7','Bm7','CM7','Ds'],'B5:1 -:1 D5:1 G5:1 F#5:2 E5:2 E5:1 -:1 C5:1 E5:1 D5:3 -:1 B5:1 -:1 D6:1 B5:1 A5:2 F#5:2 G5:1 E5:1 D5:1 E5:1 D5:4',bell,bell,arp=(0,1,2,4,3,2,1,2),oct2=fl,pc=1900),
 d3=lambda:day(100,['Em9','CM7','Am7','Bs','Em9','GM7','Am7','B'],'E5:1 G5:1 F#5:.5 E5:1.5 E5:1 D5:1 B4:2 C5:1 A4:1 C5:1 E5:1 F#5:3 -:1 G5:1 B5:1 A5:.5 G5:1.5 F#5:1 D5:1 B4:2 C5:1 E5:1 A5:1 G5:1 F#5:4',ep and (lambda m,d,v=1:ep([m,m+12],d,v)),lambda m,d,v=1:gtr([m],.18,v*.7),oct2=fl,dr=2),
 d4=lambda:day(72,['FM9','Gs','Em7','Am9','FM9','Gs','CM9','CM7'],'A5:3 G5:1 G5:2 D5:2 E5:3 G5:1 E5:4 A5:2 C6:2 B5:2 G5:1 A5:1 G5:4 E5:3 -:1',ocar,bell,arp=(0,2,4,3,5,4,2,1),oct2=bell,dr=0,pc=2100),
 night1=lambda:night(88,['Am','F','Dm','E','Am','F','Bb','E'],'E5:3 F5:1 E5:2 C5:2 D5:2 F5:1 A4:1 B4:3 -:1 A4:1 C5:1 E5:2 F5:1 E5:1 C5:2 D5:2 F5:2 E5:4'),
 night2=lambda:night(94,['Dm','Dm','Bb','A','Gm','Dm','Bb','A'],'A4:1.5 D5:1.5 E5:1 F5:3 E5:1 D5:2 F5:2 E5:4 G5:1.5 F5:.5 D5:2 F5:1 E5:1 D5:2 D5:1 C5:1 Bb4:2 A4:4',fl),
 boss1=lambda:boss(138,['Am','Am','F','G','Am','C','Dm','E'],'A4:1.5 C5:.5 E5:2 D5:1 C5:1 A4:2 A4:1.5 C5:.5 F5:2 E5:1 D5:1 B4:2 C5:1 E5:1 A5:2 G5:2 E5:2 F5:1 E5:1 D5:2 E5:4','A5:2 G5:1 E5:1 C5:1 D5:1 E5:2 F5:2 A5:2 G5:1 F5:1 D5:2 E5:1 A5:1 C6:2 B5:1 G5:1 E5:2 F5:1 A5:1 D6:2 B5:4'),
 boss2=lambda:boss(150,['Em','C','D','Em','Em','G','Am','B'],'E5:1 B4:1 E5:1 G5:1 E5:1 C5:1 G4:2 F#5:1 D5:1 A4:2 G5:1 F#5:1 E5:2 E5:1 G5:1 B5:2 D6:1 B5:1 G5:2 C6:1 B5:1 A5:2 B5:4','B5:3 A5:1 G5:2 E5:2 A5:3 G5:1 F#5:2 B4:2 E5:1 G5:1 B5:1 E6:1 D6:2 B5:2 C6:2 A5:2 B5:1 D#5:1 F#5:1 B5:1'))
for k in sys.argv[1:] or SONG:
    T_,MX,(vs,vw)=SONG[k]();x=0
    for tr,b in T_.t.items():x=x+b*MX[tr]
    x=x+verb(x,vs,vw);L=int(T_.L*SR);y=x[:L].copy();tl=x[L:];y[:len(tl)]+=tl  # 尾巴接回开头
    y=np.stack([flt(y[:,c],'highpass',45) for c in(0,1)],1);y/=np.sqrt((y**2).mean())/.115;y=np.tanh(y*1.15)/1.15;pk=int(.1*SR);z=np.concatenate([y[-pk:],y,y[:int(.4*SR)]])
    w='/tmp/km/'+k+'.wav';import wave
    with wave.open(w,'wb') as q:q.setnchannels(2);q.setsampwidth(2);q.setframerate(SR);q.writeframes((np.clip(z,-1,1)*32000).astype(np.int16).tobytes())
    m='/tmp/km/'+k+'.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ar','32000','-b:a','64k',m],check=True);hi=flt(y.mean(1),'highpass',400)
    open(D+f'mus/{k}.js','w').write(f'(window.__MUS=window.__MUS||{{}}).{k}={{l:{T_.L:.4f},d:"{base64.b64encode(open(m,"rb").read()).decode()}"}};');print(k,round(T_.L,1),'秒',os.path.getsize(m)//1024,'KB 响度',round(20*np.log10(np.sqrt((y**2).mean())),1),'400Hz 以上',round(20*np.log10(np.sqrt((hi**2).mean())),1),flush=True)
