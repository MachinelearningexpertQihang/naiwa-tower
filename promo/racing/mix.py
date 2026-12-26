"""配乐（游戏里的比赛曲，最后直道推上第二层）+ 音效 → naiwa 11-20video/hajimi-racing-trailer.mp4"""
import re,base64,subprocess,numpy as np,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='/tmp/rf/';SR=48000;N=30*SR
def dec(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ar','48000','-ac','2','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
def fit(a):return np.pad(a[:N],((0,max(0,N-len(a))),(0,0)))
for i,b in enumerate(re.findall(r'"([A-Za-z0-9+/=]{1000,})"',open('../../racing/mus/race.js').read())):open(f'{O}m{i}.mp3','wb').write(base64.b64decode(b))
k=int(.12*SR);m=fit(dec(O+'m0.mp3')[k:]);x=fit(dec(O+'m1.mp3')[k:]);t=np.arange(N)/SR
s=fit(dec(O+'sfx.webm'));rms=lambda a:float(np.sqrt((a**2).mean()));print('配乐',rms(m),'第二层',rms(x),'音效',rms(s))
h=np.clip((t-23.6)/.6,0,1)+np.clip((t-7)/.3,0,1)*np.clip((12-t)/.3,0,1)*.6
y=m*(.13/rms(m))+x*(.13/rms(m))*h[:,None]+s*(.085/rms(s))
y=np.tanh(y*1.1);f=int(.45*SR);y[-f:]*=np.linspace(1,0,f)[:,None];y.astype(np.float32).tofile(O+'mix.f32')
open(O+'c.txt','w').write('\n'.join(f"file v{i}.mp4" for i in range(1,9)));o='../../naiwa 11-20video/hajimi-racing-trailer.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',O+'c.txt','-f','f32le','-ar','48000','-ac','2','-i',O+'mix.f32','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',o],check=True)
