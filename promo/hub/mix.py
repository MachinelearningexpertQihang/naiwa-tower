"""游戏厅片子：配乐 + 各游戏自己的声音 + 转场音 → 成片 1080P 和 720p"""
import sys,os,re,json,base64;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from kit import *
import wave
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');O='/tmp/hv/';SR=44100;n=75*SR;x=np.zeros((n+SR*5,2),np.float32)
D=lambda b:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ar','44100','-ac','2','-'],input=b,capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
B={};C={}
for f in('sx','sx2'):
    for k,v in re.findall(r'(\w+)"?: ?"([^"]{200,})"',open(R+f'planet/{f}.js').read()):B[k]=v
def S(k,t,v=1,sp=1):
    if k not in C:C[k]=D(base64.b64decode(B[k]))
    a=C[k];a=a if sp==1 else a[np.arange(0,len(a)-1,sp).astype(int)];p=max(0,int(t*SR));x[p:p+len(a)]+=a[:len(x)-p]*v
def src(p):
    if p not in C:C[p]=np.fromfile(p,np.int16).reshape(-1,2).astype(np.float32)/32768 if p.endswith('.raw') else (lambda w:np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768)(wave.open(p))
    return C[p]
def cl(t,p,a,d,lv=.10):
    s=src(p)[int(a*SR):int((a+d)*SR)].copy()
    if len(s)<2000:return print('没声音',p,a)
    r=np.sqrt((s**2).mean());s*=min(4,lv/r) if r>.002 else 0;f=int(.02*SR);s[:f]*=np.linspace(0,1,f)[:,None];s[-f:]*=np.linspace(1,0,f)[:,None];p=int(t*SR);x[p:p+len(s)]+=s
rv=lambda g:f'/tmp/rv/out/{g}.wav';y=lambda i:f'/tmp/yf/a{i}.raw'
y2=lambda i:f'/tmp/yf2/a{i}.raw'
t=4
for p,a,d in((y2(10),0,1),(y(15),0,1),(y2(20),.45,1),(y2(11),0,.5),(y(16),0,.5),*[(y(24+k),0,(7+k%2)/30) for k in range(8)]):cl(t,p,a,d,.15);t+=d
assert abs(t-10)<.01,t
for t,p,a,d in((10,'/tmp/hf2/a0.raw',.1,2.5),(12.5,'/tmp/hf2/a6.raw',.1,1.5),(14,'/tmp/hf2/a7.raw',.9,2),(16,'/tmp/hf2/a12.raw',1.2,2)):cl(t,p,a,d,.14)
for t,a,d in((18,.3,2.5),(20.5,3.2,1.75),(22.25,6.2,1.75)):cl(t,rv('brawl2'),a,d,.13)
cl(32,rv('gates2'),5.6,3,.05);cl(35,rv('gates2'),16.6,5,.06);cl(32.5,rv('tennis'),5.5,2.5,.05);cl(35,rv('tennis'),19.6,5,.06);cl(33,rv('adventure'),8,2,.05);cl(35,rv('adventure'),17,5,.05)
[S(('k_punchH0','k_knock1','k_boomx2','k_punchH1','k_glass0')[k%5],56.1+k*.23,.3,.95+.1*(k%3)) for k in range(25)];cl(56.5,rv('merge2'),.7,5.5,.05);cl(57,rv('unbox2'),1.2,5,.05)
E=json.load(open('/tmp/pf/ev.json'))['ev'];q=0
for e in E:
    if len(e)>3 and e[0]>.4 and e[0]<26:S(f'k_boomx{q%3}',24+(e[0]-.4)*8/25.6,.5,1-.03*q);q+=1
S('k_whoosh0',.1,.6,.7);S('k_whoosh1',.6,.5,.8);S('k_boomx0',1.9,.9,.8);S('k_glass0',1.92,.3);S('laugh1',2.2,.8)
for t in(4,10,18,24,32,40,48,52,56,62,68):S('k_whoosh2',t-.06,.75);S('k_sub0',t+.05,.6)
for a in(32,40,56):
    for t in(a,a+.5,a+1):S('k_thud0',t+.1,.7);S('k_schwing0',t+.12,.3)
for t,k,v in((48.6,'k_punchH0',.6),(49.2,'k_crit',.6),(49.7,'k_boomx1',.6),(50.2,'k_boomx0',.7),(51.4,'k_punchH1',.6),(52.1,'k_coins0',.8),(53,'k_coins1',.9),(53.5,'k_coins0',.8),(54.5,'k_coins1',.7),(55,'k_coin',.6)):S(k,t,v)
for k in range(8):S('k_punchH0' if k%2 else 'k_knock0',62+k*.5,.5,1+k*.04);S('k_click',62+k*.5,.4)
S('k_boomx1',66,.7);S('k_boomx2',66.5,.8);S('laugh2',68.3,.8);S('k_levelup',68.5,.5);S('k_coins0',70,.6);S('andi',70.5,.7)
m=np.fromfile(O+'m.f32',np.float32).reshape(-1,2);y_=np.tanh((m*.72+x[:n]*.72)*1.05);f=int(.5*SR);y_[-f:]*=np.linspace(1,0,f)[:,None];y_.astype(np.float32).tofile(O+'mix.f32');open(O+'l.txt','w').write('\n'.join(f'file s{i}.mp4' for i in range(12)));o=R+'naiwa 11-20/naiwa-hub-trailer'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',O+'l.txt','-f','f32le','-ar','44100','-ac','2','-i',O+'mix.f32','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','7600k','-bufsize','15200k','-pix_fmt','yuv420p','-af','loudnorm=I=-13:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart',o+'.mp4'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',o+'.mp4','-vf','scale=1280:720','-c:v','libx264','-preset','veryfast','-crf','23','-c:a','copy','-movflags','+faststart',o+'-720p.mp4'],check=True)
