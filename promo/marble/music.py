"""配乐 33.3 秒，144 拍，一小节 5/3 秒：起跑两小节、一路冲八小节、选和养两小节、冲线三小节、片名三小节。音色和混音用勇者之歌的 epic.py"""
import sys,os,numpy as np,subprocess
sys.argv=['x'];src='/home/claude/naiwa-tower/shengsi/tools/epic.py';__file__=src;code=open(src,encoding='utf8').read().split("if __name__=='__main__':")[0];exec(code)
L_=LD(('tpt',0,.8),('glk',12,.9))
f=make(144,[('D A','d5 - a4 - d5 - f#5 -|a5 - - - e5 - a5 -',1,{}),
('D A Bm G D G A','d5 d5 f#5 a5 - f#5 d5 -|c#5 c#5 e5 a5 - e5 c#5 -|b4 d5 f#5 b5 - f#5 d5 -|g5 - b5 a5 g5 - d5 -|f#5 a5 d6 - a5 f#5 d5 -|b5 - g5 - d5 g5 b5 -|a5 - c#6 - e6 - - -',2,{}),
('G','b5 - g5 - d5 - g5 -',1,{}),('Bm G A','d6 - b5 - f#5 - b5 -|d6 - - b5 g5 - b5 d6|c#6 - e6 - a6 - - -',3,{}),
('Bm F#m','b4 b4 d5 f#5 - d5 b4 -|a4 c#5 f#5 a5 - f#5 c#5 -',2,{}),('G A','b5 - g5 - d5 g5 b5 -|c#6 - a5 - e5 a5 c#6 -',2,{}),
('D G D','d6 - - a5 f#5 - a5 -|b5 - g5 - b5 - d6 -|d6 - - - - - - -',3,{})],long=0,lead=L_,ost='drv',per='war')
s,b=f();A=mix(s,37);m=A[0]+A[1]*.8;m/=np.abs(m).max();m=m[:int(100/3*SR)];m.astype(np.float32).tofile('/tmp/mf/m.f32')
subprocess.run('ffmpeg -v error -y -f f32le -ar 44100 -ac 2 -i /tmp/mf/m.f32 -af highpass=f=60,bass=g=-4:f=110,equalizer=f=1500:t=q:w=1:g=2.5,treble=g=6:f=3500,acompressor=threshold=-20dB:ratio=3:makeup=6,alimiter=limit=.9 /tmp/mf/m.wav',shell=True,check=True);print(b,'小节')
