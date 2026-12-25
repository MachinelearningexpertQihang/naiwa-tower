"""python3 mix.py 游戏：每段画面拼起来 + 每段音效 + 一整条音乐 → naiwa 11-20video/naiwa-游戏-1min.mp4（只出 1080P）"""
import json,subprocess as sp,sys,os,numpy as np,wave
D=os.path.dirname(os.path.abspath(__file__));g=sys.argv[1];O=f'/tmp/m1/{g}/';sr=44100
S=json.loads(sp.run(['node','-e',f"console.log(JSON.stringify(require('./plays.cjs')['{g}'].seg.map(s=>Math.round(s.sec*30)/30)))"],cwd=D,capture_output=True,text=True,check=True).stdout)
P=json.loads(sp.run(['node','-e',f"const p=require('./plays.cjs')['{g}'];console.log(JSON.stringify([p.mv||1,p.sv||1]))"],cwd=D,capture_output=True,text=True,check=True).stdout)
n=int(sum(S)*sr);X=np.zeros((n+sr,2),np.float32);t=0;rd=lambda f:np.fromfile(f,np.int16).reshape(-1,2).astype(np.float32)/32768
for i,d in enumerate(S):
    f=f'{O}a{i}.raw'
    if os.path.exists(f):
        a=rd(f);r=np.sqrt((a**2).mean())+1e-9
        if r>.003:a*=min(2.5,max(.35,.11/r))
        p=int(t*sr);a=a[:n+sr-p];X[p:p+len(a)]+=a
    t+=d
M=np.zeros((n,2),np.float32);f=O+'mus.raw'
if os.path.exists(f):
    a=rd(f)[:n];M[:len(a)]=a;r=np.sqrt((M[np.abs(M).max(1)>.005]**2).mean());M*=.12/r;print('音乐',round(20*np.log10(r)))
Y=np.tanh((M*P[0]+X[:n]*.8*P[1])*1.05);q=int(1.1*sr);Y[-q:]*=np.linspace(1,0,q)[:,None]
w=wave.open(O+'mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((Y*32000).astype('<i2').tobytes());w.close()
open(O+'l.txt','w').write('\n'.join(f'file v{i}.mp4' for i in range(len(S))));out=f'{D}/../../naiwa 11-20video/naiwa-{g}-1min.mp4'
sp.run(['ffmpeg','-v','error','-y','-f','concat','-i',O+'l.txt','-i',O+'mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','7000k','-bufsize','14000k','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',out],check=True)
print(g,round(sum(S),1),'秒',os.path.getsize(out)>>20,'MB')
