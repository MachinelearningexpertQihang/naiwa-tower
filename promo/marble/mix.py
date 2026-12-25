"""音效对位 + 配乐 + 拼片 → naiwa 11-20video/naiwa-marble-trailer.mp4 和 720p"""
import json,subprocess,numpy as np,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));SR=44100;O='/tmp/mf/';C={}
def dec(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ar','44100','-ac','2','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
def S(n):
    if n not in C:C[n]=dec(O+f's/{n}.mp3')
    return C[n]
T=100/3;N=int(T*SR);x=np.zeros((N+SR*6,2),np.float32)
def put(t,n,v=1,sp=1,pan=0):
    a=S(n)
    if sp!=1:i=np.arange(0,len(a)-1,sp);a=a[i.astype(int)]
    p=max(0,int(t*SR));a=a[:max(0,len(x)-p)];x[p:p+len(a)]+=a*v*np.array([1-max(0,pan),1+min(0,pan)],np.float32)
def tone(t,f,d,v,dr=1):
    n=int(d*SR);q=np.arange(n)/SR;fr=f*dr**(q/d);a=(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-q/(d*.35))*v).astype(np.float32);p=int(t*SR);x[p:p+n]+=a[:,None]
rng=np.random.default_rng(3);E=json.load(open(O+'ev.json'));t0={r['n']:r['t0'] for r in E}
for r in E:
    if r['id'] in(1,2,3,4,6,7,12):put(r['t0']-.12,'whoosh0',.5)
    for f,k,v,p in r['ev']:
        t=r['t0']+f/30;p=max(-.7,min(.7,p))
        if k=='c':a=v*.3;f0=rng.uniform(1300,1900);tone(t,f0,.07,a*.8,.75);tone(t,f0*2.7,.03,a*.35,.8)
        if k=='h':put(t,'impact',.8);put(t,'gaga',.7,1.1);tone(t,80,.3,.5,.4)
        if k=='f':
            for d in(0,.35,.8):put(t+d,'firew'+('0' if d!=.35 else '1'),.8)
            put(t+.1,'laugh1',1.1);put(t+.6,'coins0',.8)
        if k=='k':put(t,'impact',.7);put(t+.02,'coins0',1);put(t+.1,'coin',.9);put(t+.18,'levelup',.55)
for i,t in enumerate((.85,1.4,1.95)):tone(t,520,.16,.3)
tone(2.5,1040,.5,.35);put(2.5,'laugh2',.9);b=t0['选'];[put(b+i*.238,'place0',.7,1+i*.08) for i in range(4)];put(b+.96,'coin',.9);put(b+.98,'levelup',.4)
g=t0['断桥']+26/30;put(g,'impact',.9,.7);n=int(.9*SR);z=np.convolve(rng.normal(0,1,n),np.ones(30)/30,'same')*np.exp(-np.arange(n)/SR/.22)*1.5;x[int(g*SR):int(g*SR)+n]+=z[:,None].astype(np.float32)
b=t0['大乱斗'];[put(b+.15+k*.07,'tick'+str(k%3),.55,1+k*.05) for k in range(12)];put(b+1.67,'boss',.6);put(b+1.7,'gaga',.7);b=t0['片名'];put(b,'laugh1',1);put(b+1.7,'coins1',.7);put(b+3.3,'andi',1.1)
m=dec(O+'m.wav')[:N];m=np.pad(m,((0,N-len(m)),(0,0)));y=m*.62+x[:N]*.8;y=np.tanh(y*1.05);f=int(.5*SR);y[-f:]*=np.linspace(1,0,f)[:,None];y.astype(np.float32).tofile(O+'mix.f32')
open(O+'l.txt','w').write('\n'.join(f"file v{r['id']}.mp4" for r in E));o='../../naiwa 11-20/naiwa-marble-trailer'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',O+'l.txt','-f','f32le','-ar','44100','-ac','2','-i',O+'mix.f32','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-13:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',o+'.mp4'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',o+'.mp4','-vf','scale=720:1280','-c:v','libx264','-preset','veryfast','-crf','23','-c:a','copy','-movflags','+faststart',o+'-720p.mp4'],check=True)
