"""合成：python3 mix.py → naiwa 11-20video/naiwa-beidanci-trailer.mp4。配音 /tmp/wf/v*.wav，音效照画面里记下的时刻放，配乐是游戏自己的两层"""
import json,subprocess,os,re,base64,wave,numpy as np
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'../..');O='/tmp/wf/';sr=48000;S=[0,1,2,3,4]
def dur(f):return float(subprocess.run(['ffprobe','-v','error','-show_entries','stream=nb_frames','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip())/30
N=[dur(f'{O}s{i}.mp4') for i in S];T=np.cumsum([0]+N);L=T[-1];n=int(L*sr);rd=lambda b:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ac','2','-ar',str(sr),'-f','f32le','-'],input=b,capture_output=True).stdout,np.float32).reshape(-1,2)
s=open(R+'/words/snd.js').read();M_=re.search(r'\.pack=\["([^"]+)","([^"]+)",([\d.]+)\]',s);P={k:base64.b64decode(v) for k,v in json.loads(s[s.index('__PP=')+5:].rstrip(';\n')).items()};C={}
def snd(k,r=1):
    if (k,round(r,2)) not in C:
        a=rd(P[k]);q=np.where(np.abs(a).max(1)>.012)[0][0];a=a[max(0,q-90):];C[k,round(r,2)]=np.stack([np.interp(np.arange(0,len(a)-1,r),np.arange(len(a)),a[:,c]) for c in(0,1)],1)
    return C[k,round(r,2)]
X=np.zeros((n+sr*6,2),np.float32);cut=lambda i:int((T[i+1]+.6)*sr)
for i in S:
    for t,k,v,r,d in json.load(open(f'{O}ev{i}.json')):
        a=snd(k,r);p=int((T[i]+t+d)*sr);X[p:p+len(a)]+=a[:len(X)-p]*v
# 游戏里的英文发音
A=open(R+'/words/a_food.js').read();VO=lambda j:rd(base64.b64decode(re.search(r'"?%dw"?:\s*"([^"]+)"'%j,A).group(1)))
E=np.zeros((n+sr*6,2),np.float32)
for t,j in((6.95,0),(9.55,4),(18.0,16),(21.75,19),(T[1]+2.55,3)):
    a=VO(j);a=a/np.abs(a).max()*.62;p=int(t*sr);E[p:p+len(a)]+=a
# 配乐：主层一直在，撕开以后加层进来
m,x=rd(base64.b64decode(M_[1])),rd(base64.b64decode(M_[2]));o=int(.12*sr);m,x=m[o:o+n],x[o:o+n];g=np.interp(np.arange(n)/sr,[0,2.2,2.9,L-1,L],[0,0,.85,.85,.6]);B=(m[:n]+x[:n]*g[:,None])[:n];B*=.115/np.sqrt((B**2).mean())
V=np.zeros(n,np.float32)
for i,t in enumerate([.12,1.95,3.75,7.42,10.15,14.1,20.75,T[1]+.12,T[2]+.05,T[3]+.05,T[4]+.12,T[4]+1.9]):
    w=wave.open(f'{O}v{i}.wav');a=np.frombuffer(w.readframes(9**9),'<i2').astype(np.float32)/32768;a=np.interp(np.arange(0,len(a)-1,w.getframerate()/sr),np.arange(len(a)),a);p=int(t*sr);print(i,round(t,2),'→',round(t+len(a)/sr,2));V[p:p+len(a)]+=a[:n-p]
V*=.23/np.sqrt((V[np.abs(V)>.02]**2).mean());V=np.tanh(V*1.3)/1.15
en=np.sqrt(np.convolve(V**2+(E[:n].mean(1)*1.2)**2,np.ones(4800)/4800,'same'));du=1/(1+en*5);Y=np.tanh((B*du[:,None]+X[:n]*.55*(.5+.5*du)[:,None]+E[:n]+V[:,None])*1.02);q=int(.35*sr);Y[-q:]*=np.linspace(1,0,q)[:,None]
open(O+'mix.f32','wb').write(Y.astype(np.float32).tobytes());open(O+'l.txt','w').write('\n'.join(f'file s{i}.mp4' for i in S));o=R+'/naiwa 11-20video/naiwa-beidanci-trailer.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',O+'l.txt','-f','f32le','-ar',str(sr),'-ac','2','-i',O+'mix.f32','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','224k','-movflags','+faststart',o],check=True);print(round(L,2),'秒',os.path.getsize(o)>>20,'MB')
