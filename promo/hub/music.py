"""游戏厅片子 75 秒配乐：120 拍，一小节 2 秒，37.5 小节，每款游戏换主奏和鼓。python3 music.py → /tmp/hv/m.f32（立体声 44100）
用 shengsi/tools/epic.py 的乐器和混音"""
import os
SH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../shengsi');os.makedirs('/tmp/hv',exist_ok=True)
exec(open(SH+'/tools/epic.py',encoding='utf8').read().replace("os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))","os.chdir(SH)").split("def out(name)")[0])
L1=lambda *a:[list(a)]*4
P_=[ # 和弦, 旋律, 力度, 其他（12-25 改 75 秒：37.5 小节，最后三秒是余音）
('Dm A','d5 - - a5 - - d6 -|c#6 - - e6 - - a6 -',1,dict(lead=EP,ost='pul',per='march')),
('Dm Bb A','d5 - a5 d6 - a5 g5 f5|bb5 - f5 bb5 d6 - f6 -|e6 - c#6 a5 - c#6 e6 a6',3,dict(lead=EP,ost='gal',per='metal',stab=1)),
('G C D G','b5 - g5 b5 d6 - b5 g5|c6 - g5 e5 g5 - c6 -|a5 - f#5 a5 d6 . d6 .|b5 d6 g6 d6 b5 - g5 -',2,dict(lead=L1(('oboe',0,1.1),('flt',12,1),('bsn',-12,.9)),ost='gal',per='slow',arp='pizz')),
('Bm G A','f#5 - b5 - d6 - c#6 b5|d6 - b5 - g5 - b5 -|c#6 - e6 - a5 - c#6 -',3,dict(lead=L1(('shak',12,1),('hrn',0,1),('vln',12,.8)),ost='syn',per='tribe',arp='koto',fan=0)),
('D A Bm G','d5 - - f#5 a5 - - -|c#6 - - b5 a5 - e5 -|f#5 - - b5 d6 - - -|b5 - d6 - g6 - - -',2,dict(lead=L1(('hrn',0,1),('vln',12,1),('ooh',0,.9)),ost='run',per='march',arp='celt')),
('G A D Bm','b5 - - d6 g6 - d6 -|c#6 - - e6 a6 - e6 -|f#6 - - e6 d6 - a5 -|d6 - b5 - f#5 - b5 -',3,dict(lead=EP,ost='drv',per='war')),
('Em G A D','g5 - b5 - e6 - b5 g5|d6 - b5 - g5 - d5 -|e5 - a5 - c#6 - e6 -|f#6 - d6 - a5 - d6 -',2,dict(lead=L1(('solo',0,1),('vln',12,.8),('koto',0,.8)),ost='run',per='tribe',arp='glk')),
('Dm Bb','d5 - f5 a5 d6 - c6 a5|bb5 - f5 - d5 - f5 -',3,dict(lead=LD(('hrn',0,1)),ost='pul',per='war',stab=1)),
('F C','a5 c6 f6 c6 a5 - f5 -|g5 c6 e6 c6 g6 - e6 -',2,dict(lead=L1(('glk',12,1),('celt',12,1),('vln',0,.8)),ost='gal',per='slow',arp='glk')),
('Bm G A','b5 - f#5 b5 d6 - b5 -|d6 - g5 b5 d6 - g6 -|e6 - c#6 a5 c#6 - e6 -',3,dict(lead=EP,ost='drv',per='metal')),
('Bm G A','b5 - b5 - f#6 - d6 -|d6 - d6 - g6 - d6 -|a6 - e6 - c#6 - a5 -',3,dict(lead=EP,ost='gal',per='metal',stab=1)),
('G A D','b5 - - d6 - - g6 -|a6 - - e6 - - c#6 -|d6 - - - - - - -',3,dict(lead=EP,ost='drv',per='war',fan=0,next=0))]
rng=np.random.default_rng(5);s=Song(120,4);b=0
for i,(ch,tn,lv,o) in enumerate(P_):
    nl=P_[i+1][2] if i+1<len(P_) else 0;sec(s,b,ch,tn,lv,{'next':max(nl,2) if i+1<len(P_) else 0,**o});b+=len(tn.split('|'))
assert b==37,b
# 最后一小节：全体一下，别的都收掉
cut=72.02
for k in s.E:s.E[k]=[e for e in s.E[k] if e[0]<cut-.05]
s.D=[d for d in s.D if d[1]<cut]
for m in(38,45,50,54,57,62,66,69,74):s.n('hrn' if m>48 else 'tbn',72,m,1.5,104);s.n('vln',72,m+12,1.6,100)
s.n('hit',72,62,.6,100);s.n('timp',72,38,1.4,115)
for k in('big','cr','sub'):s.dr(k,72,1.2)
A=mix(s,76.5);x=A[0]+A[1]*.35
def eq(x):
    F_=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR)+1e-3;db=-9/(1+(f/85)**3)-24/(1+(f/32)**6)+2.5*np.exp(-np.log2(f/1400)**2/1.2)+8.5/(1+(2600/f)**1.7)-10/(1+(11500/f)**6);return np.fft.irfft(F_*10**(db/20)[:,None],len(x),axis=0).astype(np.float32)
x=eq(x)[:75*SR];x*=.16/np.sqrt((x**2).mean());x=np.tanh(x*1.1);x.astype(np.float32).tofile('/tmp/hv/m.f32');print([round(float(np.sqrt((x[i*2*SR:(i+1)*2*SR]**2).mean())),2) for i in range(37)])
