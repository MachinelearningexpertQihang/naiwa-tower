"""星球扩张的七首曲子（新写的）：python3 tools/score.py [曲名…] → mus/*.js。乐器和混音借 shengsi/tools/epic.py，用虚拟的 assets/mus 目录写在 /tmp/pm"""
import os,sys,json,base64,subprocess
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SH=os.path.join(HERE,'../shengsi')
src=open(SH+'/tools/epic.py',encoding='utf8').read().replace("os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))","os.chdir(SH)").split("if __name__")[0].replace("'assets/mus","'/tmp/pm").replace("br}k","br}k")
src=src.replace("(res[0],'',80),(res[1],'_x',40)","(res[0],'',72),").replace("for a,suf,br in(","for a,suf,br in((").replace("(((res[0],'',72),)","((res[0],'',72),)")
exec(src)
A_='f4 - a4 c5 f5 - e5 c5|d5 - bb4 d5 f5 - d5 -|c5 - a4 c5 f5 - a5 -|g5 - - - c5 - - -|f4 - a4 c5 f5 - a5 g5|f5 - d5 bb4 d5 - f5 -|e5 - g5 - bb5 - g5 e5|f5 - - - - - . .'
S={
 # 地上：蹦蹦跳跳
 'ground':make(116,[('F Bb F C F Bb C F',A_,0,{'arp':'pizz','ch0':0}),('Bb C Am Dm Gm C F F','d5 - f5 bb5 a5 - f5 -|e5 - g5 c6 bb5 - g5 -|a5 - e5 c5 e5 - a5 -|f5 - - - a5 - - -|g5 - bb5 - d6 - bb5 g5|e5 - g5 - c6 - bb5 g5|a5 - f5 - c5 - f5 -|f5 - - - - - . .',0,{'arp':'pizz','ch0':0}),('F Bb F C F Bb C F',A_,1,{'arp':'pizz','next':0})],lead=[[('flt',12,.95)],[('oboe',0,1),('flt',12,.7)],[('hrn',0,1)],[('hrn',0,1)]],ost='gal',per='slow',hit=0),
 # 行星：离开地面，安静又新鲜
 'planet':make(92,[('D A Bm G D A G A','a4 - - d5 - - f#5 -|e5 - - c#5 - - a4 -|b4 - - d5 - - f#5 -|g5 - - - d5 - - -|a5 - - f#5 - - d5 -|e5 - - f#5 e5 - c#5 -|b4 - d5 - g5 - f#5 d5|e5 - - - - - - -',0,{'arp':'harp'}),('G D Em Bm G D A D','b5 - - a5 g5 - d5 -|a5 - - f#5 d5 - - -|g5 - - f#5 e5 - b4 -|d5 - - - f#5 - - -|g5 - b5 - d6 - b5 -|a5 - f#5 - d5 - f#5 a5|e5 - - g5 c#6 - a5 -|d5 - - - - - - -',1,{'arp':'celt'})],lead=[[('flt',12,.9)],[('hrn',0,1),('solo',12,.6)],[('hrn',0,1)],[('hrn',0,1)]],ost='pul',per='slow',hit=0),
 # 恒星：热，往前推
 'star':make(108,[('Am F C G Am F Dm E','e5 - - a5 - - b5 -|c6 - - a5 f5 - a5 -|g5 - - e5 c5 - e5 -|d5 - - - b4 - - -|e5 - - a5 - - c6 -|b5 - a5 - f5 - c5 -|d5 - f5 - a5 - f5 d5|e5 - - - g#5 - - -',1,{'arp':'harp'}),('F G Am Am F G C E','a5 - - c6 f6 - - e6|d6 - - b5 g5 - b5 -|c6 - - b5 a5 - e5 -|a5 - - - - - - -|a5 - c6 - f6 - e6 c6|d6 - g5 - b5 - d6 -|e6 - - c6 g5 - c6 -|b5 - - - e5 - - -',2,{'arp':'harp'})],lead=EP,ost='drv',per='march',hit=0),
 # 星云：飘着
 'nebula':make(78,[('E B/D# C#m A E F#m A B','g#4 - - b4 e5 - - -|f#5 - - - d#5 - - -|e5 - - g#5 b5 - - g#5|a5 - - - e5 - - -|g#5 - - f#5 e5 - b4 -|c#5 - - e5 a5 - - -|g#5 - - e5 c#5 - e5 -|f#5 - - - - - - -',0,{'arp':'glk'}),('A B G#m C#m F#m B E E','c#6 - - b5 a5 - e5 -|b5 - - a5 f#5 - d#5 -|b5 - - - g#5 - - -|e5 - - g#5 c#6 - - -|a5 - - g#5 f#5 - c#5 -|d#5 - f#5 - b5 - a5 f#5|g#5 - - - - - - -|e5 - - - - - - -',0,{'arp':'celt'})],lead=[[('ooh',0,1.15),('celo',-12,.7)],[('celo',0,1)],[('hrn',0,1)],[('hrn',0,1)]],hit=0),
 # 星系：开阔，史诗
 'galaxy':make(100,[('Bm G D A Bm G Em A','b4 - - f#5 - - e5 d5|d5 - - b4 g4 - b4 -|a4 - d5 - f#5 - a5 -|e5 - - - c#5 - - -|b4 - - f#5 - - b5 -|a5 - - g5 d5 - g5 -|g5 - f#5 - e5 - b4 -|c#5 - - - e5 - - -',1,{'arp':'harp'}),('G A D Bm G A Bm A','b5 - - d6 g6 - - f#6|e6 - - c#6 a5 - c#6 -|d6 - - a5 f#5 - a5 -|b5 - - - - - f#5 -|g5 - b5 - d6 - g6 -|a6 - - f#6 e6 - c#6 -|d6 - - c#6 b5 - f#5 -|a5 - - - c#6 - - -',2,{}),('G A F#m Bm Em A D D','d6 - - b5 g5 - b5 d6|e6 - - c#6 a5 - e6 -|c#6 - - a5 f#5 - a5 c#6|d6 - - - b5 - - -|g5 - b5 - e6 - g6 -|f#6 - e6 - c#6 - a5 -|d6 - - - - - f#6 -|d6 - - - - - - -',3,{'next':1})],lead=EP,ost='syn',per='war'),
 # 比宇宙还大：顶点
 'cosmos':make(88,[('Cm Ab Eb Bb Cm Ab Fm G','g4 - - c5 - - eb5 -|d5 - c5 - ab4 - c5 -|bb4 - - eb5 g5 - - -|f5 - - - d5 - - -|g5 - - eb5 c5 - g5 -|ab5 - - g5 eb5 - c5 -|f5 - ab5 - c6 - ab5 f5|g5 - - - b5 - - -',2,{}),('Ab Bb Cm Eb Ab Bb C C','c6 - - eb6 ab6 - - g6|f6 - - d6 bb5 - d6 -|eb6 - - d6 c6 - g5 -|bb5 - - - g5 - bb5 -|c6 - eb6 - ab6 - g6 eb6|f6 - bb5 - d6 - f6 -|g6 - - - e6 - - -|c6 - - - - - - -',3,{}),('F G Em Am F G C C','a5 - - c6 f6 - - e6|d6 - - b5 g5 - d6 -|b5 - - g5 e5 - g5 b5|c6 - - - a5 - - -|f6 - - e6 d6 - c6 -|b5 - d6 - g6 - f6 d6|e6 - - - c6 - - -|c6 - - - - - - -',3,{'next':2})],lead=EP,ost='pul',per='war'),
 # 成长树：安静点着
 'tree':make(72,[('Am7 F C G Am7 F Dm G','e5 - - c5 - - a4 -|c5 - - a4 f4 - - -|g4 - - c5 e5 - - -|d5 - - - b4 - - -|a4 - - e5 - - g5 -|a5 - - g5 e5 - c5 -|d5 - f5 - a5 - f5 -|g5 - - - - - - -',0,{'arp':'celt','ch0':0}),('F G Em Am F C G C','a5 - - g5 f5 - c5 -|b4 - d5 - g5 - - -|g5 - - e5 b4 - e5 -|c5 - - - a4 - - -|f5 - a5 - c6 - a5 -|g5 - - e5 c5 - - -|d5 - - e5 d5 - b4 -|c5 - - - - - - -',0,{'arp':'harp','ch0':0})],lead=[[('flt',0,1)]]*4,hit=0)}
SONGS=S
for n in sys.argv[1:] or S:
    L=out(n);b=open(f'/tmp/pm/{n}.mp3','rb').read();open(f'{HERE}/mus/{n}.js','w').write('(window.__PM=window.__PM||{}).'+n+'={L:%.5f,d:"%s"};'%(L,base64.b64encode(b).decode()))
