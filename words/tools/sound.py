"""奶蛙背单词的声音：python3 tools/sound.py [mus|sfx]  → snd.js（配乐 + 音效，base64）
配乐两层：主层在首页也响；加层（马林巴、鼓、沙锤）撕开包以后推上来。都是 F 大调，揭卡的声音也在 F 上，和配乐不打架。
纸和铝箔的声音是合成的：很多个细小的脆响，按撕的快慢排开。"""
import os,sys,json,base64,subprocess
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));RT=HERE+'/../racing'
src=open(RT+'/tools/music.py',encoding='utf8').read();src=src[:src.index("exec(src)\nif __name__")].replace("HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))","HERE='"+RT+"'")
exec(src);exec(src.split('q=')[0] if 0 else '');G_=globals();exec(compile(G_['src'],'epic','exec'),G_)
W='/tmp/wsnd';os.makedirs(W,exist_ok=True)
A_='c5 . f5 a5 - g5 f5 -|a5 - f5 - d5 - - -|d5 . g5 bb5 - a5 g5 -|bb5 - g5 - e5 - - -|c5 . f5 a5 - c6 a5 -|d6 - c6 - a5 - f5 -|g5 - bb5 - e5 - g5 -|f5 - - - - - . .';AC='F Dm7 Gm7 C7 F BbM7 C7 F'
B_='d6 - - c6 a5 - f5 -|c6 - - a5 e5 - - -|bb5 - - a5 g5 - d5 -|e5 - g5 - c6 - - -|c6 - - d6 e6 - c6 -|a5 - f5 - d5 - f5 a5|bb5 - a5 - g5 - f5 -|e5 - g5 - bb5 - g5 e5';BC='BbM7 Am7 Gm7 C7 Am7 Dm7 Gm7 C7'
C_='f5 - a5 c6 - a5 f5 -|e5 - g5 c6 - g5 e5 -|d5 - f5 a5 - f5 d5 -|c5 - e5 a5 - - - -|d5 - f5 bb5 - d6 - c6|a5 - c6 - f6 - - -|e6 - d6 - bb5 - g5 -|c6 - - - - - bb5 g5';CC_='F C Dm Am Bb F Gm7 C7'
def pack(bpm=108):
    def f():
        global rng;s=Song(bpm,4);B=s.bar;e=B/8;b0=0;prev=[53,57,60,65];sw=e*.16
        bal(gtr=1.25,pizz=1.35,abs=1.1,vln=1.0,vla=1.0,celt=1.0,kal=1.25,flt=.6,mar=1.35,glk=.4,harp=.8,vib=.8)
        for pi,(ch,tune,ld) in enumerate([(AC,A_,'kal'),(BC,B_,'flt'),(AC,A_,'celt'),(CC_,C_,'vib')]):
            ch=ch.split();M,nb=mel(tune)
            for i in range(nb):
                t=(b0+i)*B;r,qq,bs=chd(ch[i]);tn=[(r+x)%12 for x in qq];v=[]
                for p in prev:v.append(min((near(x,p) for x in tn),key=lambda m:abs(m-p)+(9 if m in v else 0)))
                prev=[near(x%12,c) for x,c in zip(v,(53,58,62,67))];S=sorted(set(prev));rt=near(bs,41);ff=near((r+7)%12,rt+5)
                s.n('abs',t,rt,e*2.2,84);s.n('abs',t+4*e,ff,e*1.8,72);
                if i%2:s.n('abs',t+7*e+sw,near(chd(ch[(i+1)%nb])[2],rt)-1,e*.7,66)
                for k in(1,3,5,7):
                    for j,m in enumerate(S[-3:]):s.n('pizz',t+k*e+sw*.6+j*.004,m,e*.6,62 if k in(3,7) else 50)
                for k,q in enumerate([0,2,1,3,2,1,3,1]):s.n('gtr',t+k*e+(sw if k%2 else 0),S[q%len(S)],e*1.4,44 if k%4 else 56)
                for m in S[:3]:s.n('vla' if m<60 else 'vln',t,m,B*1.02,34)
                if i==nb-1:
                    for k,m in enumerate(sorted({near(x,c) for c in(65,77,89) for x in tn})[:8]):s.n('harp',t+4*e+k*e*.45,m,1.2,50)
                # 加层
                for k in range(8):s.dr('shk',t+k*e+(sw if k%2 else 0),.75 if k%2 else .45,1)
                for k,vv in((0,.85),(3,.5),(4,.6),(7,.35)):s.dr('kk',t+k*e+(sw if k%2 else 0),vv,1)
                for k in(2,6):s.dr('brs',t+k*e,1.0,1);s.dr('tam',t+k*e,.55,1)
                for k,q in enumerate([0,2,3,1,2,3,1,2]):s.n('mar',t+k*e+(sw if k%2 else 0),S[q%len(S)]+12,e*.8,74 if k in(0,3,6) else 56,1)
                if i%4==3:
                    for k in range(4):s.dr('sn',t+(6+k*.5)*e,.10+.05*k,1)
            for p,m,d in M:
                t=(b0+p)*B+(sw if round(p*8)%2 else 0);s.n(ld,t,m,d*B*1.05+.1,80);s.n('glk',t,m+12,d*B,40);s.n('mar',t,m,d*B,84,1)
                if d>=.36:
                    r,qq,_=chd(ch[int(p)]);
                    for k,x in enumerate(sorted(near((r+x)%12,86) for x in qq[:3])):s.n('celt',t+d*B-(3-k)*e*.5,x,.5,46)
            b0+=nb
        return s,b0
    return f
# ---------- 音效 ----------
R_=np.random.default_rng(11);SRr=SR
def sil(n):return np.zeros(int(n*SR),np.float32)
def grain(f0,d,q=1):
    """一粒脆响：几个不成整数比的高频，极快衰减"""
    n=int(d*6*SR);t=np.arange(n)/SR;x=sum(a*np.sin(2*np.pi*f0*r*t+R_.random()*6)*np.exp(-t/(d/r**.6)) for r,a in((1,1),(1.47,.7),(2.09,.5),(2.93,.3)));x+=R_.normal(0,1,n)*np.exp(-t/(d*.35))*.8;x[:12]*=np.linspace(0,1,12);return x
def foil(L,rate,amp=lambda u:1,f=(2200,7600),d=(.0012,.006)):
    """铝箔：一大把脆响，密度和响度跟着 amp 走"""
    x=sil(L+.08);t=0
    while t<L:
        u=t/L;a=amp(u);g=grain(R_.uniform(*f),R_.uniform(*d))*a*R_.lognormal(-.5,.8);i=int(t*SR);x[i:i+len(g)]+=g[:len(x)-i];t+=R_.exponential(1/(rate*(.35+a)))
    return x
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def body(L,f,d,a=1):t=np.arange(int(L*SR))/SR;return a*np.sin(2*np.pi*(f*t+f*.35*.02*(1-np.exp(-t/.02))))*np.exp(-t/d)*np.minimum(1,t/.0015)
def add(*xs):
    n=max(int(o*SR)+len(x) for x,o,g in xs);y=np.zeros(n,np.float32)
    for x,o,g in xs:i=int(o*SR);y[i:i+len(x)]+=x*g
    return y
def swish(L,f0,f1,pk=.4,w=.6):
    """滑纸：窄带噪声，音高跟着走"""
    n=int(L*SR);u=np.arange(n)/n;x=R_.normal(0,1,n);out=np.zeros(n);K=14
    for k in range(K):
        c=f0*(f1/f0)**((k+.5)/K);out+=bp(x,c*(1-w*.4),c*(1+w*.5))*np.exp(-((u-(k+.5)/K)/(1.1/K))**2)
    return out*np.sin(np.pi*np.minimum(1,u/pk*.5))**1.2*np.where(u>pk,(1-(u-pk)/(1-pk))**1.4,1)
def paper():
    S={}
    for k in range(3):S[f'crk{k}']=add((foil(.16,150,lambda u:np.sin(np.pi*u)**.7,(1800,6200)),0,.6),(bp(R_.normal(0,1,int(.2*SR)),500,1700)*np.exp(-np.arange(int(.2*SR))/SR/.05),0,.35))
    # 撕：每一小段是锯齿一格一格崩开，带一点薄膜抖动
    for k in range(6):
        t=np.arange(int(.10*SR))/SR;saw=np.maximum(0,1-((t*R_.uniform(95,130))%1)*3.2);z=bp(R_.normal(0,1,len(t)),1500+k*160,9000)*saw*np.exp(-((t-.045)/.034)**2)
        S[f'tr{k}']=add((z,0,1),(foil(.09,260,lambda u:np.sin(np.pi*u),(2600,8800),(.0008,.003)),0,.45),(body(.1,R_.uniform(190,260),.016),.004,.35))
    n=int(.42*SR);t=np.arange(n)/SR;saw=np.maximum(0,1-(np.cumsum(120+260*(t/.42))/SR%1)*2.6);z=bp(R_.normal(0,1,n),900,10500)*(.35+.65*saw)*np.minimum(1,t/.012)*np.exp(-t/.17)
    S['rip']=add((z,0,1.1),(foil(.40,420,lambda u:(1-u)**1.4,(2400,9000)),0,.7),(body(.25,120,.05),0,.9),(swish(.34,900,4200,.3),.06,.6))
    for k in range(3):S[f'sl{k}']=add((swish(.17+.02*k,1500,4600+500*k,.45),0,1),(grain(3200,.0018),.012,.12))
    for k in range(2):S[f'snap{k}']=add((swish(.075,2200,6500,.5),0,.7),(grain(2700+k*400,.0032),.062,1.0),(body(.09,310+k*40,.014),.062,.8),(bp(R_.normal(0,1,2600),700,3800)*np.exp(-np.arange(2600)/SR/.009),.062,.8))
    S['deck']=add((body(.22,150,.035),0,1),(bp(R_.normal(0,1,6000),400,2600)*np.exp(-np.arange(6000)/SR/.016),0,.8),(foil(.12,90,lambda u:1-u),.01,.2))
    S['drop']=add((swish(.38,2600,700,.55),0,.7),(foil(.36,110,lambda u:np.sin(np.pi*u)),0,.35))
    S['tap']=add((body(.09,740,.012),0,.8),(grain(2300,.0018),0,.4));S['ui']=add((body(.10,523,.02),0,.8),(body(.10,1046,.012),.004,.4),(grain(2600,.001),0,.15))
    return S
def play(notes,L,dr=(),**g):
    """用同一套乐器和厅堂渲一声"""
    s=Song(120,4);bal(**g)
    for p,t,m,d,v in notes:s.n(p,t,m,d,v)
    for k,t,v in dr:s.dr(k,t,v)
    return mix(s,L)[0]
def arp(ins,ms,dt,d,v0,v1,t0=0):return [(ins,t0+k*dt,m,d,v0+(v1-v0)*k/max(1,len(ms)-1)) for k,m in enumerate(ms)]
F5=lambda a,b:[m for m in range(a,b) if m%12 in(5,9,0)]
P5=lambda a,b:[m for m in range(a,b) if m%12 in(5,7,9,0,2)]
def music_fx():
    X={}
    X['r1']=play([('kal',0,72,.6,96),('kal',.07,77,.8,92),('celt',.07,89,.5,46)],1.1,kal=1.6,celt=.9)
    X['r2']=play(arp('kal',[72,77,81],.065,.9,88,100)+arp('celt',[84,89,93],.065,.8,56,76,.03)+[('vib',.13,77,1.2,60)],1.5,kal=1.5,celt=1.1,vib=.9)
    X['r3']=play(arp('harp',P5(65,97),.028,1.2,60,104)+[('celt',.40+k*.05,m,1.0,92-k*6) for k,m in enumerate([89,93,96,101])]+[('vln',.36,m,1.3,84) for m in(65,69,72,77)]+[('hrn',.38,m,1.1,80) for m in(53,60,65)]+[('glk',.42,101,1.2,86),('glk',.62,96,1.2,60)],2.3,[('sw',.42,.5),('cr',.42,.40),('kk',.42,.8)],harp=1.4,celt=1.2,vln=1.3,glk=.8)
    up=[('trem',0,m,.72,70+k*6) for k,m in enumerate((58,64,67,70))]+arp('harp',P5(60,99),.036,.8,50,110,.0)+[('timp',k*.055,36,.1,40+k*5) for k in range(13)]
    hit=[('tpt',.74,m,.24,112) for m in(72,77,81)]+[('tpt',1.0,m,1.6,118) for m in(77,81,84)]+[('hrn',.74,m,1.9,108) for m in(60,65,69,72)]+[('tbn',.74,m,1.9,104) for m in(41,48,53)]+[('vln',.74,m,2.0,112) for m in(77,84,89,93)]+[('cho',.74,m,2.2,112) for m in(65,69,72,77)]+[('timp',.74,41,1,120),('timp',1.0,41,1,118)]+[('glk',1.0+k*.07,m,1.2,100-k*5) for k,m in enumerate([89,93,96,101,105,101,96])]+[('celt',1.02+k*.05,m,1.2,96-k*3) for k,m in enumerate(F5(84,108)*2)]
    X['r4']=play(up+hit,4.0,[('sw',.74,1.0),('cr',.74,1.0),('big',.74,1.1),('kk',.74,1),('cr',1.0,.7),('big',1.0,.8)],harp=1.3,cho=1.1,glk=.9,celt=1.1,trem=1.2)
    X['fo']=play(arp('celt',[m for m in range(77,109) if m%12 in(5,7,9,0,2,4)],.030,1.0,60,92)+arp('glk',F5(89,109),.06,1.4,50,84,.1),1.9,celt=1.4,glk=1.0)
    X['ok']=play([('mar',0,77,.4,100),('mar',.075,81,.4,100),('mar',.15,84,.6,108),('celt',.15,96,.8,76),('glk',.15,101,.8,60)],1.2,mar=1.6)
    X['no']=play([('mar',0,65,.3,88),('mar',.13,62,.5,80),('pizz',.13,50,.4,70)],.9,mar=1.4)
    X['up']=play(arp('kal',[77,81,84,89],.05,.8,84,104)+[('glk',.2,101,1.2,80)],1.4,kal=1.4)
    for k,m in enumerate([65,67,69,72,74,77,79,81,84,86,89]):X[f'h{k}']=play([('celt',0,m+12,.5,78),('vib',0,m,.5,50)],.75,celt=1.1,vib=.7)
    return X
def enc(x,f,br,pk=.89):
    x=np.asarray(x,np.float32);x=x/np.abs(x).max()*pk;m=min(int(.03*SR),len(x)//4);x[-m:]*=np.linspace(1,0,m)[(slice(None),)+(None,)*(x.ndim-1)]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.ndim),'-i','-','-c:a','libmp3lame','-b:a',br,f],input=x.tobytes(),check=True);return base64.b64encode(open(f,'rb').read()).decode()
if __name__=='__main__':
    os.chdir(W);SONGS['pack']=pack()
    for t,c in((A_,AC),(B_,BC),(C_,CC_)):assert mel(t)[1]==len(c.split())
    L=out('pack');b=lambda p:base64.b64encode(open(p,'rb').read()).decode();o={}
    for k,v in paper().items():o[k]=enc(bp(v,150,14000,1),f'{W}/{k}.mp3','64k')
    for k,v in music_fx().items():o[k]=enc(v,f'{W}/{k}.mp3','72k')
    open(HERE.replace('/racing','/words') if 0 else os.path.join(RT,'../words/snd.js'),'w').write('/* tools/sound.py 生成 */(window.__M=window.__M||{}).pack=["'+b('assets/mus/pack.mp3')+'","'+b('assets/mus/pack_x.mp3')+f'",{round(L,5)}];window.__PP='+json.dumps(o)+';')
    print(os.path.getsize(RT+'/../words/snd.js')//1024,'KB',len(o))
