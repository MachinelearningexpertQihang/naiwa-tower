"""拼豆店 30 秒专用版：店里那首 122→120 拍重排 15 小节，多加「啵」和「嘣」→ /tmp/bd/mus.wav"""
import os,sys;F=os.path.dirname(os.path.abspath(__file__));sys.argv=['x','-'];p=F+'/../../beads/tools/tunes.py';src=open(p).read();src=src[:src.rindex('for n in sys.argv')];__file__=p;exec(compile(src,p,'exec'))
s=T(120,16)
A='g5 - e5 g5 a5 g5 e5 .|c5 - d5 e5 - c5 . .|a5 - f5 a5 c6 a5 f5 .|g5 - a5 b5 - g5 . .|g5 - e5 g5 a5 b5 c6 .';A2='e5 - c5 e5 f5 e5 c5 .|a4 - b4 c5 - a4 . .|f5 - c5 f5 a5 f5 c5 .|d5 - f5 g5 - d5 . .|e5 - c5 e5 f5 g5 e5 .'
B='a5 . a5 . c6 - a5 .|b5 . b5 . d6 - b5 .|g5 b5 e6 - d6 b5 g5 .|c6 - a5 - e5 - . .';C='g5 - e5 g5 a5 g5 e5 .|c5 - e5 a5 - g5 e5 .|a5 - f5 a5 c6 a5 f5 .|g5 a5 b5 d6 b5 g5 a5 b5';E='f5 a5 g5 f5 d5 e5 f5 d5|c5 - . g5 c6 . . .'
D='. . . . c6 . g5 .|. . . . e6 . c6 .|. . . . c6 . a5 .|. . d6 . b5 . g5 .|. . . . c6 e6 g6 .'
for c,q in(('C Am F G C',0),('F G Em Am',5),('C Am F G',9),('F/G C',13)):s.strum(c,q,'d.du.udu' if q<13 else 'd.du.udu',.46);s.low(c,q,'1..15.5.' if q in(5,9) else '1...5...',.85)
s.mel(whis,A,0,.34);s.mel(mar,A2,0,.42,pan=.3);s.mel(toy,D,0,.18,pan=-.4)
s.mel(mar,B,5,.66,pan=.12);s.mel(toy,B,5,.17,12,pan=-.35);s.mel(whis,B,5,.22,pan=-.1)
s.mel(whis,C,9,.34);s.mel(xyl,C,9,.18,12,pan=.35);s.mel(mar,C,9,.42,-12,pan=-.2)
s.mel(whis,E,13,.36);s.mel(xyl,E,13,.2,12,pan=.35);s.mel(mar,E,13,.42,pan=-.2)
s.drum(0,2,[(shak,'oxoxoxox',.11,.4),(kick,'x...x...',.6,0),(snap,'..x...x.',.24,-.1)]);s.drum(2,3,[(shak,'oxoxoxox',.12,.4),(kick,'x...x...',.62,0),(clap,'..x...x.',.24,-.1)])
s.drum(5,8,[(tamb,'..o...o.',.10,.4),(shak,'oxoxoxox',.10,.3),(kick,'x..xx...',.66,0),(clap,'..x...x.',.28,-.1)]);s.drum(13,1,[(shak,'oxoxoxox',.12,.4),(kick,'x..xx...',.64,0),(clap,'..x...x.',.27,-.1)]);s.drum(14,1,[(kick,'x..xx...',.6,0),(clap,'..x.x...',.26,-.1)])
for b,m in((4,67),(12,71)):s.add(boop(m,.9,0),b*8+5,.2,.34,.15);s.add(boop(m+5,.9,0),b*8+6,-.2,.34,.15);s.add(boop(m+9,.9,0),b*8+7,.2,.34,.15)
for b in(1,3,6,8,10):s.add(boop(60+(b*5)%9,.8,0),b*8+6,.45 if b%4==1 else -.45,.26,.12)
for b,m in((0,55),(5,60),(9,57),(13,62)):s.add(boing(m,.9,0),b*8,0,.24,.2)
O='/tmp/bd/';s.out('film')   # 开头多 .25 秒，mix.py 里切掉
