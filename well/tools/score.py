"""深渊之下的配乐：python3 tools/score.py [曲名…] → mus/曲名.mp3（平时）+ 曲名_x.mp3（危险靠近时叠上）+ len.json。
底子是勇者之歌的管弦乐渲染 shengsi/tools/epic.py，谱子全是新写的。全剧一个骨头：TA（往下坠的五度），每层拿它变。"""
import os,sys,json,subprocess
H=os.path.dirname(os.path.abspath(__file__));_s=open(H+'/../../shengsi/tools/epic.py',encoding='utf8').read()
_s=_s.replace("os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))","os.chdir(H+'/..')").replace("exec(open('tools/epic_songs.py',encoding='utf8').read())","exec(open(H+'/../../shengsi/tools/epic_songs.py',encoding='utf8').read())").replace("assets/mus","mus").replace("'',80","'',72")
exec(compile(_s[:_s.index("if __name__=='__main__'")],'epic','exec'))
# 主题：先往上够一下，再一路往下坠
TA='a4 - - e5 - - d5 c5|c5 - - a4 f4 - - -|g4 - - c5 e5 - - g5|d5 - - - b4 - - -|f5 - - e5 d5 - a4 -|c5 - - b4 a4 - e4 -|a4 - c5 - f5 - e5 c5|e5 - - - g#4 - - -';CA='Am F C G Dm Am F E'
TB='a5 - - g5 f5 - c5 -|b4 - - d5 g5 - - -|a5 - - c6 e6 - - d6|b5 - - - g5 - e5 -|f5 - - a5 c6 - - a5|d6 - - c6 b5 - g5 -|e6 - - d6 c6 - g5 -|b5 - - - g#5 - e5 -';CB='F G Am Em F G C E'
up=lambda t:__import__('re').sub(r'(\d)',lambda m:str(int(m[1])+1),t)
def tens(s,b0,ch,heart=1):
    """危险那一层：弦乐碎弓越来越密、低铜管压着、定音鼓像心跳。只在怪物靠近时听得见"""
    B=s.bar;st=B/16
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);lo=near(bs,38)
        for k in range(16):s.n('spc',t+k*st,[lo+12,lo+13 if i%4==3 and k>11 else lo+12,lo+19,lo+12][k%4],st*.6,84 if k%4==0 else 62,1)
        for m in(lo+24,lo+25):s.n('trem',t,m+12,B*1.02,58,1)
        s.n('tbn',t,lo,B*.96,84,1);s.n('tuba',t,lo-12 if lo>=40 else lo,B*.96,82,1);s.n('hrn',t+B*.5,lo+13,B*.45,74,1)
        for k in(0,3,8,11):s.dr('big' if k in(0,8) else 'mid',t+k*st,.9 if k in(0,8) else .55,1);s.n('timp',t+k*st,near(bs,41),.5,92 if k in(0,8) else 70,1)
        for k in(2,6,10,14):s.dr('tk',t+k*st,.35,1)
def quiet(bpm,parts,extra=None,x=1,beats=4,seed=3,**base):
    def f():
        global rng;rng=np.random.default_rng(seed);s=Song(bpm,beats);b=0
        for i,(ch,tune,lv,o) in enumerate(parts):
            nl=parts[(i+1)%len(parts)][2];sec(s,b,ch,tune,lv,{**base,'next':nl,**o})
            # 平时那层里，小号和鼓的加料不要，换成自己写的危险层
            s.E={k:v for k,v in s.E.items() if not(k[1]==1 and k[0] in('tpt',) and lv<2)}
            if x:tens(s,b,ch)
            if extra:extra(s,b,ch,lv)
            b+=len(tune.split('|'))
        return s,b
    return f
def wide(s,b0,ch,lv):
    """空旷：竖琴琶音跨三个八度，远处圆号应一声，钟"""
    B=s.bar
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);T=[near((r+x)%12,45+k*4) for k,x in enumerate((*q[:3],*q[:3],*q[:3]))]
        for k,m in enumerate(sorted(set(T))[:8]):s.n('harp',t+k*B/16,m+12,B*.8,60-k*2)
        if i%4==3:s.n('bell',t+B*.5,near(r,72),B,44);s.n('hrn',t+B*.5,near((r+7)%12,58),B*.5,52)
def spores(s,b0,ch,lv):
    """菌林：钟琴、钢片琴一点一点往下掉，合唱像从菌盖底下哼出来"""
    B=s.bar;r_=np.random.default_rng(b0+11)
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);S=[near((r+x)%12,c_) for c_ in(84,79,76,72) for x in q[:3]]
        for k in range(8):
            if r_.random()<.62:s.n('glk' if k%3 else 'celt',t+k*B/8+(.03 if k%2 else 0),int(r_.choice(S)),B/3,int(44+14*r_.random()))
        s.n('ooh',t,near(r,60),B*1.02,56);s.n('ooh',t,near((r+q[1])%12,64),B*1.02,50)
        if i%2:s.n('pizz',t+B*.25,near(bs,45),.3,66);s.n('pizz',t+B*.75,near((bs+7)%12,50),.3,58)
def stone(s,b0,ch,lv):
    """石廊：低音提琴长音、远处的钟、钢琴低音区一下一下"""
    B=s.bar
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);s.n('pno',t,near(bs,33),B*.9,58);s.n('pno',t+B*.5,near((r+q[1])%12,60),B*.5,42);s.n('celo',t,near(bs,45),B*1.02,52)
        if i%2==0:s.n('bell',t+B*.25,near((r+q[2%len(q)])%12,67),B*1.5,40)
        else:s.n('oboe',t+B*.5,near((r+7)%12,71),B*.4,48)
def windy(s,b0,ch,lv):
    """风喉：长笛一长串往上跑的风声，铃铛远远地晃，弦乐空五度"""
    B=s.bar;r_=np.random.default_rng(b0+5)
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);S=sorted({near((r+x)%12,m) for x in q[:3] for m in(62,67,74,79)})
        s.n('vla',t,near(bs,48),B*1.02,58);s.n('celo',t,near((bs+7)%12,43),B*1.02,56)
        if i%2:
            for k,m in enumerate(S[-6:]):s.n('flt',t+B*.5+k*B/14,m+12,B/12,38+k*4)
        if r_.random()<.7:s.n('bell',t+B*r_.choice([.25,.75]),near((r+7)%12,79),B*.8,34)
        if i%4==0:s.n('hrn',t,near(r,55),B*.9,58)
def drops(s,b0,ch,lv):
    """叶盘：钢片琴和竖琴像水滴，一上一下；人声很远"""
    B=s.bar;P=[0,2,1,3,2,4,3,1]
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);S=sorted({near((r+x)%12,m) for x in q[:3] for m in(60,66,72)})
        for k in range(8):s.n('harp',t+k*B/8,S[P[k]%len(S)],B*.5,56-(k%2)*10)
        for k in(1,4,6):s.n('celt',t+k*B/8,S[(P[k]+2)%len(S)]+12,B*.4,44)
        s.n('ooh',t,near(r,64),B*1.02,48);s.n('pizz',t,near(bs,43),.4,60)
def bones(s,b0,ch,lv):
    """骨海：几乎没有东西。钢琴隔得很开的单音，低音提琴，合唱在很远的地方"""
    B=s.bar
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c);s.n('pno',t,near(bs,31),B*1.4,60);s.n('pno',t+B*.375,near((r+q[1])%12,67),B,40);s.n('pno',t+B*.75,near((r+7)%12,74),B,34)
        s.n('celo',t,near(bs,40),B*1.02,46);s.n('ooh',t,near(r,57),B*1.02,46);s.n('ooh',t,near((r+q[1])%12,62),B*1.02,42)
        if i%4==2:s.n('glk',t+B*.5,near((r+q[2%len(q)])%12,86),B,30)
def clock(s,b0,ch,lv):
    """倒城：到处是钟表。拨弦和木头一左一右地走，大钟每四小节敲一下"""
    B=s.bar
    for i,c in enumerate(ch.split()):
        t=(b0+i)*B;r,q,bs=chd(c)
        for k in range(8):s.n('pizz',t+k*B/8,near((bs if k%4==0 else r+q[k%3]) %12,[45,60,57,64][k%4]),.25,[78,50,62,50][k%4]);s.dr('tk',t+k*B/8,.22 if k%2 else .34)
        if i%4==0:s.n('bell',t,near(r,55),B*2.4,70)
        if i%2:s.n('oboe',t+B*.5,near((r+q[1])%12,72),B*.22,50);s.n('oboe',t+B*.75,near((r+7)%12,72),B*.22,46)
SONGS={
 # 风喉：又大又空的一口竖井，风一直往上。主题倒过来，往上跑
 'gale':quiet(92,[('Am G F Em Am G Dm E','a4 - e5 - a5 - - g5|g5 - d5 - b4 - - -|c5 - f5 - a5 - - c6|b5 - - - g5 - e5 -|e5 - a5 - c6 - - b5|b5 - g5 - d5 - - -|f5 - a5 - d6 - c6 a5|g#5 - - - e5 - - -',0,{}),('F G Am Am F G E E','c6 - - a5 f5 - a5 c6|d6 - - b5 g5 - b5 d6|e6 - - d6 c6 - - b5|a5 - - - e5 - - -|f5 - a5 - c6 - f6 -|e6 - d6 - b5 - g5 -|g#5 - - b5 e6 - - d6|e6 - - - - - - -',1,{})],windy,lead=[[('flt',12,.9),('hrn',0,.55)],[('hrn',0,1),('vln',12,.8),('celo',0,.5)]],ost='pul',per='slow',hit=0),
 # 叶盘：唯一一层大调。水面很亮，水底下不亮
 'leaf':quiet(76,[('F C Dm Am Bb F Gm C','a4 - c5 - f5 - - e5|e5 - - g5 c5 - - -|d5 - f5 - a5 - - g5|e5 - - - c5 - a4 -|bb4 - d5 - f5 - - g5|a5 - - f5 c5 - - -|bb5 - a5 g5 d5 - - -|e5 - - - g5 - - -',0,{'ch0':0}),('Dm Bb F C Gm Dm Bb C','f5 - - a5 d6 - - c6|bb5 - - a5 f5 - d5 -|c5 - f5 - a5 - c6 -|g5 - - - e5 - - -|d6 - - bb5 g5 - bb5 -|a5 - - - f5 - d5 -|f5 - g5 - bb5 - d6 -|c6 - - - g5 - - -',1,{})],drops,lead=[[('flt',12,.75),('oboe',0,.6)],[('vln',12,.75),('flt',12,.6),('celo',0,.5)]],ost='pul',per='slow',hit=0),
 # 骨海：想不起来的调子。主题只剩开头几个音，后面总接不上
 'bone':quiet(56,[('Am Am F F Dm Am E E','a4 - - e5 - - - -|- - - - d5 - c5 -|a4 - - - - - - -|- - c5 - f5 - e5 -|d5 - - a4 - - - -|c5 - - - - - b4 -|g#4 - - - - - - -|- - - - e4 - - -',0,{'ch0':0}),('F C Dm Am Bb F E Am','a4 - - e5 - - d5 c5|c5 - - g4 - - - -|f5 - - e5 d5 - a4 -|c5 - - - - - - -|d5 - - f5 bb5 - - a5|a5 - - f5 c5 - - -|b4 - - - g#4 - - -|a4 - - - - - - -',0,{})],bones,lead=LD(('celo',0,1.05)),hit=0),
 # 倒城：发条一样走，庄重又有点滑稽，后半段铜管把主题顶上去
 'city':quiet(104,[('Dm A A Dm Gm Dm A Dm','d5 - a4 - d5 - f5 -|e5 - d5 - a4 - - -|c#5 - e5 - g5 - e5 -|f5 - - - d5 - - -|g5 - bb5 - a5 - g5 -|f5 - a5 - d5 - - -|e5 - g5 - c#5 - e5 -|d5 - - - - - - -',0,{}),('Bb F C Dm Gm Dm A A','d5 - f5 - bb5 - - a5|a5 - f5 - c5 - f5 a5|g5 - e5 - c5 - e5 g5|f5 - - - a5 - d6 -|d6 - bb5 - g5 - bb5 d6|a5 - - - f5 - d5 -|c#5 - e5 - a5 - g5 -|a5 - - - c#6 - - -',2,{}),('Dm C Bb F Gm Dm A Dm','d6 - - a5 f6 - - e6|e6 - - c6 g5 - - -|f6 - - d6 bb5 - d6 f6|a5 - - - c6 - - -|bb5 - d6 - g6 - - f6|f6 - - d6 a5 - - -|c#6 - e6 - a5 - c#6 -|d6 - - - - - - -',3,{})],clock,lead=[[('oboe',0,.8),('pizz',12,.6)],[('hrn',0,1),('vln',12,.75),('tbn',-12,.5)],[('hrn',0,1),('tpt',0,.6),('vln',0,.9),('tbn',-12,.6)]],ost='pul',per='rite',hit=0),
 # 坑底，两只一起往上走：主题第一次在大调里唱完整
 'last':make(76,[('Am F C G Dm Am F G',TA.rsplit('|',1)[0]+'|d5 - - - g5 - - -',0,{'arp':'harp'}),('C G Am F C G F G','c5 - - g5 - - f5 e5|d5 - - b4 g5 - - -|e5 - - a5 - - g5 e5|f5 - - - c5 - a4 -|e5 - - g5 c6 - - b5|b5 - - a5 g5 - d5 -|a5 - - g5 f5 - c5 -|d5 - - - g5 - b5 -',2,{}),('C G Am F Dm C G C','c6 - - g6 - - f6 e6|d6 - - b5 g6 - - -|e6 - - a6 - - g6 e6|f6 - - - c6 - a5 -|d6 - f6 - a6 - - f6|g6 - - - e6 - c6 -|d6 - - e6 d6 - b5 -|c6 - - - - - - -',3,{})],long=0,lead=EP,ost='arp',per='slow',hit=0),
 # 坑边：清晨那种又大又空，主题第一次出来，后半段全体推上去
 'rim':quiet(78,[(CA,TA,0,{'arp':'harp'}),(CB,TB,1,{})],wide,x=0,lead=[[('celo',0,1.05)],[('hrn',0,1),('vln',12,.75),('celo',0,.6)]],ost='pul',per='slow',hit=0),
 # 坐吊桶往下：合唱和铜管全上，片名出来的那一下
 'fall':make(88,[(CB,TB,3,{}),('Am F C G Dm Am F Am',up(TA).replace('g#5','b5').rsplit('|',1)[0]+'|a5 - - - e5 - - -',3,{})],long=0,lead=EP,ost='arp',per='slow',hit=0),
 # 石廊：听者在听。平时几乎只有低音和钟
 'ear':quiet(66,[('Am Am F E Am Dm F E','a4 - - - e5 - - -|d5 - - c5 a4 - - -|c5 - - a4 f4 - - -|g#4 - - - b4 - - -|a4 - - e5 - - g5 -|f5 - - - d5 - - -|c5 - - a4 f5 - - -|e5 - - - - - - -',0,{'ch0':0}),('Dm Am Bb E Dm F E E','f5 - - e5 d5 - - -|e5 - - c5 a4 - - -|d5 - - - f5 - - -|e5 - - d5 b4 - g#4 -|a4 - - d5 f5 - - -|a5 - - g5 f5 - c5 -|b4 - - - e5 - - -|g#4 - - - - - - -',0,{})],stone,lead=LD(('celo',0,1),('hrn',0,1)),hit=0),
 # 追
 'flee':make(156,[(CA,up(TA),2,{}),(CB,TB,3,{}),('Dm Dm Am Am F G E E','d6 - a5 d6 f6 - e6 d6|a5 - - d6 a5 - f5 -|c6 - a5 c6 e6 - d6 c6|a5 - - - e5 - a5 -|c6 - a5 f5 a5 - c6 f6|d6 - b5 g5 b5 - d6 g6|g#6 - - e6 b5 - e6 -|e6 - - - - - - -',3,{})],long=0,lead=EP,ost='drv',per='chase',stab=1),
 # 往上走，声音一点点没了：只剩一把小提琴和人声
 'mute':quiet(60,[('Am F C G Dm Am E Am',TA.rsplit('|',2)[0]+'|b4 - - - g#4 - - -|a4 - - - - - - -',0,{'arp':'harp'}),(CB,TB,0,{'arp':'harp'})],None,x=0,lead=LD(('solo',0,1.1)),hit=0),
 # 菌林
 'spore':quiet(80,[('Dm G Dm C Bb F Gm A','a4 - - d5 - - e5 -|d5 - b4 - g4 - - -|f5 - - e5 d5 - a4 -|c5 - e5 - g5 - - -|f5 - - d5 bb4 - - -|a4 - c5 - f5 - - a5|bb5 - - a5 g5 - d5 -|e5 - - - c#5 - - -',0,{'ch0':0}),('Bb C Dm Am Bb C F A','d5 - f5 - bb5 - - a5|g5 - e5 - c5 - - -|a5 - - f5 d5 - f5 -|e5 - - - c5 - a4 -|d5 - - f5 bb5 - d6 -|c6 - - g5 e5 - g5 -|a5 - - f5 c5 - - -|c#5 - - - e5 - - -',1,{})],spores,lead=[[('flt',12,.95),('celt',12,.4)],[('hrn',0,.9),('flt',12,.8),('vln',12,.55)]],ost='pul',per='rite',hit=0),
 # 往上爬：一段比一段高，颜色越来越少
 'climb':make(138,[('Dm Bb C Am Dm Bb Gm A','d5 - a4 d5 f5 - e5 d5|d5 - bb4 - f5 - - -|e5 - c5 e5 g5 - f5 e5|c5 - - - e5 - a5 -|f5 - d5 f5 a5 - g5 f5|d5 - f5 - bb5 - - -|bb5 - a5 g5 d5 - g5 bb5|a5 - - - c#5 - e5 -',1,{}),('Em C D Bm Em C Am B','e5 - b4 e5 g5 - f#5 e5|e5 - c5 - g5 - - -|f#5 - d5 f#5 a5 - g5 f#5|d5 - - - f#5 - b5 -|g5 - e5 g5 b5 - a5 g5|e5 - g5 - c6 - - -|c6 - b5 a5 e5 - a5 c6|b5 - - - d#5 - f#5 -',2,{}),('F#m D E C#m D E F#m C#','c#6 - - b5 a5 - f#5 -|a5 - d6 - f#6 - - -|g#5 - b5 - e6 - - d6|c#6 - - - g#5 - e5 -|f#5 - a5 - d6 - f#6 -|e6 - - b5 g#5 - b5 e6|f#6 - - e6 c#6 - a5 -|c#6 - - - g#5 - - -',3,{})],long=0,lead=EP,ost='drv',per='war')}
if __name__=='__main__':
    J=json.load(open('mus/len.json')) if os.path.exists('mus/len.json') else {}
    for n in sys.argv[1:] or SONGS:
        J[n]=round(out(n),5);
        if n in('rim','mute','fall') and os.path.exists(f'mus/{n}_x.mp3') and n!='fall':os.replace(f'mus/{n}_x.mp3',f'/tmp/{n}_x.mp3')
        json.dump(J,open('mus/len.json','w'))
