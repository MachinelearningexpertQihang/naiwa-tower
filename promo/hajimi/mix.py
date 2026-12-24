"""合成：python3 mix.py [v]　画面拼接 + 游戏音效 + 哈基米自己的配乐；带 v 就加人声 /tmp/v/hj.wav（tts.py 念好的）"""
import json,subprocess,sys,os,wave,numpy as np
D=os.path.dirname(os.path.abspath(__file__));O='/tmp/hf/';sr=44100;VO='v' in sys.argv[1:]
S=json.loads(subprocess.run(['node','-e',"console.log(JSON.stringify(require('./shots.cjs').map(s=>[s.n,s.d])))"],cwd=D,capture_output=True,text=True).stdout)
N=[round(d*30)/30 for _,d in S];T=np.cumsum([0]+N);L=T[-1];n=int(L*sr);X=np.zeros((n+sr*2,2),np.float32);at={k[0]:T[i] for i,k in enumerate(S)}
rd=lambda f:np.fromfile(f,np.int16).reshape(-1,2).astype(np.float32)/32768
for i,(nm,_) in enumerate(S):
    a=rd(f'{O}a{i}.raw');r=np.sqrt((a[:int(N[i]*sr)]**2).mean())+1e-6;g=min(1.8,max(.45,.14/r)) if r>.004 else 1
    if nm in('老吴','特大哈'):g=min(g,1.1)
    p=int(T[i]*sr);X[p:p+len(a)]+=a*g;print(nm,round(20*np.log10(r)),end=' ')
M=np.zeros((n,2),np.float32)
def put(f,t0,t1,off=0,g=1,fi=.02,fo=.12):
    a=rd(O+f+'.raw');k=int((t1-t0)*sr);b=np.take(a,np.arange(int(off*sr),int(off*sr)+k),axis=0,mode='wrap')*g;e=np.ones(k);q=int(fi*sr);e[:q]=np.linspace(0,1,q);q=int(fo*sr);e[-q:]=np.linspace(1,0,q);p=int(t0*sr);M[p:p+k]+=(b*e[:,None])[:n-p]
put('fight',0,at['小美']+.75);put('home',at['怎么救'],at['小哈'],g=.8);put('fight',at['小哈'],at['脸肿'],8);put('home',at['脸肿'],at['六座城'],14,.9);put('fight',at['六座城'],at['车灯'],24)
put('truck',at['大运']+.1,at['收尾'],0,1.05);put('fight',at['收尾'],L,0,.95,fo=.5)
r=np.sqrt((M[np.abs(M).max(1)>.01]**2).mean());M*=.13/r
V=np.zeros(n,np.float32)
if VO:
    w=wave.open('/tmp/v/hj.wav');a=np.frombuffer(w.readframes(9**9),'<i2').astype(np.float32)/32768;a=np.interp(np.arange(0,len(a),w.getframerate()/sr),np.arange(len(a)),a)[:n];V[:len(a)]=a;V*=.24/np.sqrt((V[np.abs(V)>.02]**2).mean());V=np.tanh(V*1.4)/1.2
    env=np.sqrt(np.convolve(V**2,np.ones(3000)/3000,'same'));du=1/(1+env*5);M*=du[:,None];X[:n]*=(.45+.55*du)[:,None]
Y=np.tanh((M*.95+X[:n]*.8+V[:,None])*1.05);q=int(.4*sr);Y[-q:]*=np.linspace(1,0,q)[:,None]
w=wave.open(O+'mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((Y*31500).astype('<i2').tobytes());w.close()
open(O+'l.txt','w').write('\n'.join(f'file v{i}.mp4' for i in range(len(S))));out=os.path.join(D,'../../naiwa 11-20/hajimi-trailer'+('' if VO else '-no-voice'))
ff=lambda *a:subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
ff('-f','concat','-i',O+'l.txt','-i',O+'mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','9000k','-bufsize','18000k','-pix_fmt','yuv420p','-af','loudnorm=I=-13:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',out+'.mp4')
ff('-i',out+'.mp4','-vf','scale=1280:720','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','5000k','-bufsize','10000k','-c:a','copy','-movflags','+faststart',out+'-720p.mp4')
print('\n',out,round(L,2),'秒',os.path.getsize(out+'.mp4')>>20,'MB',os.path.getsize(out+'-720p.mp4')>>20,'MB')
