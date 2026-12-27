# ======== 赛马五首。主题「奔马」：五度往上一跳再滚下来，几首都从它变出来 ========
def bal(**k):
    for n,g in k.items():P[n]=(*P[n][:3],g,P[n][4])
def folk(bpm,parts,**o):
    """乡村小乐队：低音一三拍、吉他反拍扫弦、班卓琴滚奏、马蹄打节拍"""
    def f():
        global rng;rng=np.random.default_rng(int(bpm*3)+len(parts));s=Song(bpm,4);b0=0;B=s.bar;e=B/8;bal(hrn=.42,gtr=1.7,bjo=1.25,vln=1.5,vla=1.6,acc=1.0,abs=1.35,flt=.85,tpt=1.0,picc=.9,xyl=1.6)
        for pi,(ch,tune,lv,q) in enumerate(parts):
            q={**o,**q};ch=ch.split();M,nb=mel(tune);lead=q['lead'];prev=[55,59,62,67]
            for i in range(nb):
                t=(b0+i)*B;r,qq,bs=chd(ch[i%len(ch)]);tn=[(r+x)%12 for x in qq];v=[]
                for p in prev:c=min((near(x,p) for x in tn),key=lambda m:abs(m-p)+(9 if m in v else 0));v.append(c)
                prev=[near(x%12,c) for x,c in zip(v,(54,59,63,68))];S4=sorted(set(prev));rt=near(bs,40);ff=near((r+7)%12,rt+4 if rt<40 else rt-5)
                # 低音：根音、五度，句尾走一段音阶过去
                nr=chd(ch[(i+1)%len(ch)])[2]
                for k,(m,vv) in {0:(rt,100),4:(ff,88)}.items():s.n('abs',t+k*e,m,e*2.4,vv)
                if lv>=1 and i%2:
                    tg=near(nr,rt);d=1 if tg>=rt else -1;s.n('abs',t+6*e,tg-2*d,e*.9,84);s.n('abs',t+7*e,tg-d,e*.9,88)
                # 吉他：低音弦轻点 + 反拍扫弦
                for k in((2,6) if lv==0 else (2,3,6,7) if lv==1 else (1,2,3,5,6,7)):
                    a=1 if k in(2,6) else .66
                    for j,m in enumerate(S4 if k%4!=3 else S4[::-1]):s.n('gtr',t+k*e+j*.011,m,e*(1.1 if a==1 else .7),(66+lv*7)*a)
                # 班卓琴：三指滚奏，八个十六分一组
                if q.get('roll',1) and lv>=1:
                    R=[0,1,3,0,2,1,3,1] if i%2 else [1,3,0,2,3,1,0,3]
                    for k in range(16):m=S4[R[k%8]%len(S4)]+12;s.n('bjo',t+k*e/2,m,e*.8,(60+lv*8)*(1.18 if k%8 in(0,3,6) else .8))
                # 垫底弦乐和小手风琴
                if lv>=1:
                    for m in S4[:3]:s.n('vla' if m<62 else 'vln',t,m,B*1.02,50+lv*9)
                if lv>=2:
                    for m in S4[1:]:s.n('hrn',t,m-12 if m>64 else m,B*.96,62);s.n('acc',t+2*e,m,e*.8,64);s.n('acc',t+6*e,m,e*.8,64)
                # 打击：马蹄 + 沙锤 + 军鼓刷 + 底鼓
                hp='x..xx..xx..xx.xx' if q.get('trot') else 'x...x.x.x...x.x.'
                for k in range(16):
                    if hp[k]=='x' and q.get('hoof',1):s.dr('hf' if k%8<4 else 'hg',t+k*e/2,(.9 if k%4==0 else .55)*(.55+.12*lv))
                    if lv>=1:s.dr('shk',t+k*e/2,(.9 if k%4==2 else .5)*(.6+.15*lv))
                if lv>=1:
                    for k in(0,4):s.dr('kk',t+k*e,.75+.1*lv)
                    for k in(2,6):s.dr('brs',t+k*e,.7+.15*lv);s.dr('tam',t+k*e,.4+.2*lv)
                if lv>=2:
                    for k in(3.5,7,7.5):s.dr('sn',t+k*e,.22)
                if i==0:s.dr('cr',t,.30+.14*lv)
                if i==nb-1:
                    s.dr('sw',t+B,.30+.12*lv)
                    for k in range(6):s.dr('sn',t+B-(6-k)*e/2,.16+.05*k)
            for p,m,d in M:
                t=(b0+p)*B;D=d*B;ac=8 if abs(p*4-round(p*4))<1e-6 else 0;i=int(p)
                for ins,oc,g in lead:s.n(ins,t,m+oc,D*1.0+.03,(82+lv*6+ac)*g)
                if ac==0 and d<=.13 and lead[0][0] in('fid','hmc','whis') and rng.random()<.35:s.n(lead[0][0],t-.045,m+lead[0][1]-1,.05,56)
                if lv>=2 and d>=.24:   # 长音加一条低三度六度
                    r,qq,_=chd(ch[i%len(ch)]);c=[near((r+x)%12,m-5) for x in qq];c=[x for x in c if x<m-2] or c;s.n(q.get('two','fid'),t,max(c),D,66)
            # 长音后面，班卓琴或木琴答一句
            for p,m,d in M:
                if d>=.49 and lv>=1:
                    r,qq,_=chd(ch[int(p)%len(ch)]);S=[near((r+x)%12,81) for x in(0,qq[1],7,0)];
                    for k,x in enumerate(sorted(S)):s.n(q.get('ans','picc'),(b0+p)*B+d*B-(4-k)*e/2-.0,x,e*.45,58+lv*4)
            b0+=nb
        return s,b0
    return f
def gallop(bpm,parts,**o):
    """奔马：在勇者之歌那套全员编配上，叠一层马蹄和拨弦的「哒哒哒」；加层再加密"""
    g=make(bpm,parts,long=0,**o)
    def f():
        s,b=g();e=s.bar/16;bal(hrn=.50,spc=3.4,cel=2.2,vln=1.75,vla=1.9,tpt=1.15,tbn=.95,cho=.85,abs=1.3)
        for i in range(b):
            for k in range(16):
                if k%4!=1:
                    a=1 if k%4==0 else .6;s.dr('hf' if (k//4)%2 else 'hg',i*s.bar+k*e,.62*a);s.dr('shk',i*s.bar+k*e,.42*a)
                if k%4!=1:s.dr('sn',i*s.bar+k*e,.34*(1 if k%4==0 else .7),1)
            for k in(2,6,10,14):s.dr('tam',i*s.bar+k*e,.7,1)
            for k in(0,4,8,12):s.dr('kk',i*s.bar+k*e,.8);s.dr('big',i*s.bar+k*e,.4,1)
        return s,b
    return f
LG=[('fid',0,.95)]
HA='d5 - g5 - b5 - a5 g5|e5 - g5 - d5 - - -|c5 - e5 g5 a5 - g5 e5|d5 - - - b4 - - -|d5 - g5 - b5 - a5 b5|c6 - b5 a5 g5 - e5 -|d5 - f#5 a5 c6 - a5 f#5|g5 - - - - - - -';HAC='G C C G G Am D7 G'
HB='b5 - - g5 e5 - g5 b5|a5 - f#5 - d5 - - -|g5 - - e5 c5 - e5 g5|f#5 - - a5 d5 - - -|b5 - - g5 e5 - g5 b5|c6 - a5 - e5 - a5 c6|b5 - g5 - a5 - f#5 -|g5 - - - - - d5 -';HBC='Em D C D Em Am G/D G'.replace('G/D','G')
WA='g5 - - d5 g5 - a5 b5|d6 - - - b5 - g5 -|c6 - - b5 a5 - g5 e5|d5 - - - - - d5 e5|g5 - - d5 g5 - a5 b5|d6 - - e6 d6 - b5 -|a5 - c6 - b5 - a5 f#5|g5 - - - - - - -';WAC='G G C G G Bm D G'
WB='e6 - - d6 b5 - g5 -|e5 - g5 - b5 - - -|c6 - - b5 g5 - e5 -|d5 - f#5 - a5 - - -|e6 - - d6 b5 - g5 b5|c6 - e6 - c6 - a5 -|b5 - d6 - a5 - c6 -|d6 - - - - - - -';WBC='Em Em C D Em C G D'
# 奔马主题
RA='d5 - - d5 a5 - - a5|bb5 - a5 - f5 - d5 -|g5 - - g5 bb5 - a5 g5|a5 - - - e5 - - -|d5 - - d5 a5 - - a5|c6 - a5 - f5 - a5 c6|bb5 - g5 - d5 - g5 bb5|a5 - - - c#6 - - -';RAC='Dm Bb Gm A Dm F Gm A'
RB='f5 - - f5 c6 - - c6|a5 - f5 - c5 - f5 a5|bb5 - - d6 f6 - d6 bb5|c6 - - - g5 - - -|a5 - - d6 f6 - - e6|d6 - a5 - f5 - a5 d6|e6 - - d6 bb5 - g5 -|a5 - - - e6 - - -';RBC='F F Bb C Dm Dm Gm A'
RC='d6 - - d6 a6 - - a6|g6 - f#6 - d6 - b5 -|a5 - d6 - f#6 - - d6|e6 - - - c#6 - a5 -|d6 - - d6 a6 - - a6|b6 - a6 g6 f#6 - d6 -|e6 - g6 - f#6 - e6 c#6|d6 - - - a5 - d6 -';RCC='D G D A D Bm A D'
KA='a4 - d5 - f5 - - a5|g5 - - f5 d5 - - -|bb4 - d5 - g5 - - bb5|a5 - - - e5 - a5 -|d6 - - c6 a5 - f5 -|bb5 - - a5 f5 - d5 -|g5 - bb5 - d6 - bb5 g5|a5 - - - - - - -';KAC='Dm Gm Gm A Dm Bb Gm A'
KB='d6 - - a5 d6 - e6 f6|e6 - c6 - g5 - c6 -|d6 - - bb5 f5 - bb5 d6|c6 - - - a5 - f5 -|bb5 - d6 - g6 - - f6|f6 - e6 d6 a5 - d6 -|e6 - - g6 e6 - bb5 -|c#6 - e6 - a6 - - -';KBC='Dm C Bb F Gm Dm C A'
VA='d5 - g5 - b5 - d6 -|e6 - - d6 c6 - e6 -|d6 - - b5 a5 - f#5 a5|g5 - b5 - d6 - g6 -';VAC='G C D G'
def post():
    """进闸号角：独奏小号，一口气的分解和弦（自己写的，不是哪首现成的）"""
    s=Song(126,4);e=s.bar/16;q=[(0,'g4',1),(1,'c5',1),(2,'e5',1),(3,'g5',2),(5,'g5',1),(6,'g5',2),(8,'e5',1),(9,'e5',1),(10,'c5',1),(11,'e5',2.4),(14,'g4',1),(15,'c5',1),(16,'e5',1),(17,'g5',1),(18,'c6',2),(20,'g5',1),(21,'g5',1),(22,'e5',1),(23,'g5',1),(24,'c6',5.5)]
    for t,m,d in q:s.n('tpt',t*e,pn(m),d*e*.92,104);
    for t,m,d in q[-1:]:
        for x in('c4','e4','g4','c5'):s.n('hrn',t*e,pn(x),d*e,92)
    for k in range(8):s.dr('sn',(16+k)*e,.14+.04*k)
    s.dr('cr',24*e,.7);s.dr('big',24*e,.9);s.n('timp',24*e,36,1,96);return s,2

# ======== 1.5.1：主页要丰富但平和、比赛要更燃（用户 12-27） ========
P.update({'egl':(30,-.62,.10,1.05,130),'egr':(29,.62,.10,1.05,130),'egs':(30,.08,.34,.95,220),'pbs':(34,0,.06,1.15,35),'mar':(12,-.25,.32,.95,180),'kal':(108,.2,.36,1.0,250),'vib':(11,.25,.45,.8,200),'bras':(61,.2,.36,.9,90)})
def quiet(bpm,parts,**o):
    """安静的小合奏：木吉他指弹、低音提琴、弦乐垫底，主旋律在几样乐器之间传，长音后面有人答一句"""
    def f():
        global rng;rng=np.random.default_rng(int(bpm*5)+len(parts));s=Song(bpm,4);B=s.bar;e=B/8;b0=0;prev=[55,59,62,67];bal(gtr=1.35,vln=1.3,vla=1.35,cel=1.0,abs=1.15,flt=.75,hmc=.62,harp=.95,celt=.62,celo=1.25,solo=.8,glk=.35,oboe=.6,**o.get('bal',{}))
        for pi,(ch,tune,lv,q) in enumerate(parts):
            q={**o,**q};ch=ch.split();M,nb=mel(tune)
            for i in range(nb):
                t=(b0+i)*B;r,qq,bs=chd(ch[i%len(ch)]);tn=[(r+x)%12 for x in qq];v=[]
                for p in prev:v.append(min((near(x,p) for x in tn),key=lambda m:abs(m-p)+(9 if m in v else 0)))
                prev=[near(x%12,c) for x,c in zip(v,(55,60,64,69))];S=sorted(set(prev));rt=near(bs,41);ff=near((r+7)%12,rt+5)
                s.n('abs',t,rt,e*3.4,78+lv*5)
                if lv>=1:s.n('abs',t+4*e,ff if i%2 else rt,e*2.6,68+lv*5)
                if lv>=1 and i%2:s.n('abs',t+7*e,near(chd(ch[(i+1)%len(ch)])[2],rt)-1,e*.8,60)
                # 指弹：低音弦和高音弦来回
                R=q.get('pat',[0,2,1,3,2,1,3,2])
                for k in range(8):
                    m=S[R[k]%len(S)]+(0 if k%4 else 0);s.n(q.get('comp','gtr'),t+k*e+(e*.10 if k%2 and q.get('sw') else 0),m,e*1.7,(60 if k%4==0 else 47)+lv*4)
                if lv>=1:
                    for m in S[:3]:s.n('vla' if m<60 else 'vln',t,m,B*1.03,36+lv*8)
                if lv>=2:
                    s.n('cel',t,rt+12 if rt<45 else rt,B*1.02,50)
                    for m in S[1:]:s.n('hrn',t,m-12 if m>62 else m,B,34)
                if q.get('harp',1) and i%4==3:
                    H=[near(x,c) for c in(60,72,84) for x in tn];H=sorted(set(H))[:9]
                    for k,m in enumerate(H):s.n('harp',t+4*e+k*e*.42,m,1.2,50+k*2)
                if lv>=1 and q.get('kit',1):
                    for k in range(8):s.dr('shk',t+k*e,(.34 if k%2 else .20)*(1+.2*lv))
                    s.dr('brs',t+2*e,.30+.08*lv);s.dr('brs',t+6*e,.34+.08*lv)
                    if lv>=2:s.dr('kk',t,.35);s.dr('kk',t+5*e,.22)
            for p,m,d in M:
                t=(b0+p)*B;i=int(p);r,qq,_=chd(ch[i%len(ch)])
                for ins,oc,g in q['lead']:s.n(ins,t+(e*.08 if ins in('celo','solo','hmc') else 0),m+oc,d*B*1.02+.05,(72+lv*5+(6 if abs(p*2-round(p*2))<1e-6 else 0))*g)
                if q.get('two') and d>=.24:
                    c=[near((r+x)%12,m-5) for x in qq];c=[x for x in c if x<m-2] or c;s.n(q['two'],t,max(c),d*B,50)
                if d>=.36 and q.get('ans','celt'):
                    S=sorted(near((r+x)%12,84) for x in qq[:3])
                    for k,x in enumerate(S[::-1] if i%2 else S):s.n(q.get('ans','celt'),t+d*B-(3-k)*e/1.0*.5-.02,x,e*1.4,46)
            b0+=nb
        return s,b0
    return f
def burn(bpm,parts,**o):
    """燃：奔马骑行节奏的双吉他 + 双踩 + 军鼓重拍 + 铜管主题 + 独奏吉他。加层再叠合唱和满拍鼓"""
    g=make(bpm,[(c,t,l,{k:v for k,v in q.items() if k not in('gt','solo')}) for c,t,l,q in parts],long=0,**o)
    def f():
        s,b=g();B=s.bar;e=B/16;bal(hrn=.62,spc=2.6,cel=1.9,vln=1.6,vla=1.6,tpt=1.25,tbn=1.0,cho=1.0,pbs=.95);b0=0
        for pi,(ch,tune,lv,q) in enumerate(parts):
            ch=ch.split();M,nb=mel(tune);tr=q.get('tr',0);gt=q.get('gt',lv)
            for i in range(nb):
                t=(b0+i)*B;r,qq,bs=chd(ch[i%len(ch)]);rt=near((r+tr)%12,43);lb=near((bs+tr)%12,33)
                if rt<40:rt+=12
                pat={0:'x...............',1:'x.xxx.xxx.xxx.xx',2:'x.xxx.xxx.xxx.xx',3:'x.xxx.xxx.xxx.xx'}[min(gt,3)]
                if q.get('hold') and i%4==0:pat='x...............'
                for k in range(16):
                    if pat[k]!='x':continue
                    L_=B*.98 if pat.count('x')==1 else e*(1.7 if k%4==0 else .72);vv=104 if k%4==0 else 78
                    for ins in('egl','egr'):
                        s.n(ins,t+k*e,rt,L_,vv);s.n(ins,t+k*e,rt+7,L_,vv-6)
                        if k%4==0:s.n(ins,t+k*e,rt+12,L_,vv-8)
                    s.n('pbs',t+k*e,lb,e*.9 if L_<B*.5 else L_,100 if k%4==0 else 84)
                if gt>=1:
                    for k in(0,8):s.dr('kk',t+k*e,.85);s.dr('big',t+k*e,.22)
                    for k in(3,6,11,14) if gt<3 else (2,3,6,7,10,11,14,15):s.dr('kk',t+k*e,.62)
                    for k in(4,12):s.dr('sn',t+k*e,1.0);s.dr('tam',t+k*e,.7)
                    for k in range(0,16,2):s.dr('shk',t+k*e,.75 if k%4==0 else .5)
                    if gt>=2:
                        for k in(0,8) if i%2==0 else (0,):s.dr('cr',t+k*e,.40 if k==0 else .22)
                    if i%4==3:
                        for k in range(8,16):s.dr('sn',t+k*e,.35+.09*(k-8))
                for k in range(16):
                    if k%4!=1:s.dr('hf' if (k//4)%2 else 'hg',t+k*e,.5*(1 if k%4==0 else .6))
                # 加层：满拍的底鼓、合唱长音
                for k in(0,4,8,12):s.dr('kk',t+k*e,.8,1);s.dr('tam',t+(k+2)*e,.7,1)
                for x in qq[:3]:s.n('cho',t,near((r+x+tr)%12,70),B,96,1)
                s.n('bras',t,rt+12,e*3,100,1);s.n('bras',t+6*e,rt+12,e*2,92,1);s.n('bras',t+12*e,rt+19,e*3,98,1)
            if q.get('solo'):
                for p,m,d in M:
                    t=(b0+p)*B
                    if d<.13 and rng.random()<.5:s.n('egs',t-.05,m+tr-2,.06,70)
                    s.n('egs',t,m+tr,d*B*1.02+.03,104)
                    if d>=.24:
                        i=int(p);r,qq,_=chd(ch[i%len(ch)]);c=[near((r+x+tr)%12,m+tr-4) for x in qq];c=[x for x in c if x<m+tr-2] or c;s.n('egs',t,max(c),d*B,84)
            b0+=nb
        return s,b
    return f
MA='b4 - d5 - g5 - - d5|a5 - f#5 - d5 - - -|g5 - - e5 b4 - d5 e5|e5 - d5 - b4 - - -|d5 - g5 - b5 - - a5|c6 - b5 a5 e5 - - -|f#5 - a5 - c6 - a5 f#5|g5 - - - d5 - - -';MAC='G D/F# Em7 CM7 G/B Am7 D7 G'
MB='e5 - g5 - c6 - - b5|d6 - - b5 g5 - - -|c6 - a5 - e5 - g5 a5|b5 - - - g5 - e5 -|g5 - e5 - c5 - e5 g5|a5 - - f#5 d5 - f#5 a5|b5 - a5 - f#5 - d5 -|a5 - - - - - d5 -';MBC='C G/B Am7 Em7 C D7 Bm7 D'
MC='e5 - - g5 b5 - - -|d6 - b5 - a5 - f#5 -|g5 - - e5 b5 - g5 -|d5 - - - g5 - b5 -|c6 - - b5 a5 - g5 -|b5 - - - e5 - g5 -|a5 - - c#6 e6 - c#6 -|d6 - - - c6 - a5 f#5';MCC='Em7 Bm7 CM7 G/B Am7 Em7 A7 D7'
RACE={
 'hall':quiet(86,[(MAC,MA,0,{'lead':[('gtr',0,1.35)],'ans':'celt'}),(MBC,MB,1,{'lead':[('flt',0,1.0)],'ans':'harp'}),(MCC,MC,2,{'lead':[('celo',-12,1.15),('hmc',0,.55)],'ans':'celt'}),(MAC,MA,2,{'lead':[('solo',0,.95),('flt',12,.40)],'two':'oboe','ans':'glk'})]),
 'tour':folk(132,[(WAC,WA,1,{'lead':[('hmc',0,1.1)]}),(WBC,WB,1,{'lead':[('fid',0,1.0)]}),(WAC,WA,2,{'lead':[('fid',0,.9),('tpt',-12,.75)],'two':'acc'}),(WBC,WB,2,{'lead':[('hrn',-12,1.1),('fid',0,.9),('picc',12,.5)],'two':'tpt'})],trot=1,ans='bjo'),
 'race':burn(168,[(RAC,RA,1,{'gt':1}),(RBC,RB,2,{'gt':2}),(RCC,RC,3,{'gt':3}),(RAC,RA,2,{'ost':'drv','gt':2,'solo':1}),(RCC,RC,3,{'tr':2,'gt':3,'solo':1})],lead=LD(('hrn',0,1),('hrn',0,1)),ost='gal',per='chase'),
 'cup':burn(158,[(KAC,KA,1,{'gt':1}),(KBC,KB,2,{'gt':2,'solo':1}),(RBC,RB,3,{'gt':3}),(RCC,RC,3,{'ost':'run','gt':3,'solo':1}),(KBC,KB,3,{'ost':'gal','gt':3})],lead=EP,ost='drv',per='war',stab=1),
 'win':make(126,[(VAC,VA,3,{'fan':1}),('G','g6 - - - - - - -',2,{'hit':0})],long=0,lead=EP,ost='gal',per='march'),
 'post':post}
CHK={'hall':[(MAC,MA),(MBC,MB),(MCC,MC)],'tour':[(WAC,WA),(WBC,WB)],'race':[(RAC,RA),(RBC,RB),(RCC,RC)],'cup':[(KAC,KA),(KBC,KB)],'win':[(VAC,VA)]}
