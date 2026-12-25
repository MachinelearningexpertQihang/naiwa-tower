"""星球扩张 30 秒横屏：python3 cut.py p 秒… → /tmp/pf/cv.jpg；python3 cut.py r → 画面；python3 cut.py s → 声音 + 成片"""
import sys,os,json,re,base64;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from kit import *
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');O='/tmp/pf/';J=json.load(open(O+'ev.json'));N=900;E=798
CAP=[(4.5,9.8,'一直吃，一直长'),(15.0,17.0,'比地球大'),(20.0,21.9,'比太阳大'),(23.8,25.2,'比银河系大'),(25.7,26.6,'比宇宙还大')]
def frames(only=None):
    A=(cv2.VideoCapture(O+'v.mp4'));cov=cv2.imread(R+'naiwa 11-20/naiwa-planet-cover.jpg') 
    for i in range(N):
        t=i/30
        if i<E:
            ok,f=A.read();assert ok,i
            if only is not None and i not in only:yield None;continue
            c=cv2.resize(f,(W,H)) if f.shape[:2]!=(H,W) else f;m=re.match(r'([\d.]+)(.*)',J['len'][i]);z=1+.10*max([np.exp(-(t-e[0])*8) for e in J['ev'] if len(e)>3 and e[0]<=t] or [0]);a=word(m[1],168,WH,st=13,dep=6,sk=0);b=word(m[2],84,YL,st=10,dep=5,sk=0);put(c,a,58+a.shape[1]/2,150,z);put(c,b,30+a.shape[1]+b.shape[1]/2-58,178,z)
            for x,y,s in CAP:
                if x<=t<y:w=word(s,92,WH if s!='一直吃，一直长' else YL,st=10,dep=6);put(c,w,W-60-w.shape[1]/2,150,pop(t-x,.6),min(1,(t-x)*12,(y-t)*10))
            if t>26.2:c=cv2.addWeighted(c,1-min(1,(t-26.2)/.36),np.full_like(c,255),min(1,(t-26.2)/.36),0)
        else:
            if only is not None and i not in only:yield None;continue
            u=t-E/30;z=1.12-.10*eo(u/1.2)-.006*u;M=cv2.getRotationMatrix2D((W/2,H/2),0,z);c=cv2.warpAffine(cov,M,(W,H),flags=cv2.INTER_LINEAR)
            if u>.9:e=eo((u-.9)/.2);a=word('B站 搜',62,BK,slab=YL,pad=18);b=word('奶蛙游戏厅',80,BK,slab=WH,pad=18);put(c,a,90+a.shape[1]/2-(1-e)*300,820,1,e);put(c,b,60+a.shape[1]+b.shape[1]/2-30-(1-e)*300,820,1,e)
            c=cv2.addWeighted(c,min(1,u/.5),np.full_like(c,255),1-min(1,u/.5),0)
            if t>29.5:c=cv2.convertScaleAbs(c,alpha=max(0,1-(t-29.5)/.45))
        yield c
def sound():
    SR=44100;D=lambda b:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ar','44100','-ac','2','-'],input=b,capture_output=True,check=True).stdout,np.float32).reshape(-1,2);B={}
    for f in('sx','sx2'):
        for k,v in re.findall(r'(\w+)"?: ?"([^"]{200,})"',open(R+f'planet/{f}.js').read()):B[k]=v
    C={}
    def S(k):
        if k not in C:C[k]=D(base64.b64decode(B[k]))
        return C[k]
    n=30*SR;x=np.zeros((n+SR*5,2),np.float32)
    def put_(t,k,v=1,sp=1):
        a=S(k)
        if sp!=1:a=a[np.arange(0,len(a)-1,sp).astype(int)]
        p=max(0,int(t*SR));x[p:p+len(a)]+=a[:len(x)-p]*v
    lt=-1;q=0
    for e in J['ev']:
        t=e[0]
        if len(e)>3:
            z=min(1,t/26);put_(t,f'k_boomx{q%3}',.75,1.05-.4*z);put_(t,'k_whoosh2',.5,.9);put_(t,'k_sub0',.6,1-.3*z);q+=1
            if q in(1,3,5,7,9,11):put_(t+.1,('laugh1','laugh2','laugh3')[q//2%3],.55,1.05-.35*z)
        elif t-lt>.09:put_(t,('k_knock0','k_knock1','k_knock2')[q%3],.32,1.5-.6*t/26);lt=t
    for t in(2.6,5.2):put_(t,'bite',.8);put_(t+.02,'k_coins0',.5)
    put_(17.2,'andi',.7);put_(17.2,'k_firew0',.5);put_(26.2,'k_boomx0',1,.5);put_(26.25,'boom',1,.5);put_(26.3,'k_glass0',.4,.7);put_(26.6,'k_firew1',.5);put_(27.5,'k_schwing0',.5);put_(28.2,'laugh1',.6)
    M=lambda k:D(base64.b64decode(re.search(r'd:"([^"]+)"',open(R+f'planet/mus/{k}.js').read())[1]))[int(.12*SR):];m=np.zeros((n+SR*3,2),np.float32)
    for k,a,b,off in(('ground',0,10.3,0),('planet',10.2,16.4,21.0),('star',16.2,21.9,17.78),('cosmos',21.8,30,43.64)):
        s=M(k)[int(off*SR):int((off+b-a+.5)*SR)].copy();s*=.17/np.sqrt((s**2).mean());f=int(.25*SR);s[:f]*=np.linspace(0,1,f)[:,None] if a else 1;g=int(.5*SR);s[-g:]*=np.linspace(1,0,g)[:,None];p=int(a*SR);s=s[:len(m)-p];m[p:p+len(s)]+=s
    y=np.tanh((m[:n]*(.75+.25*np.linspace(0,1,n)[:,None])+x[:n]*.62)*1.05);f=int(.6*SR);y[-f:]*=np.linspace(1,0,f)[:,None];y.astype(np.float32).tofile(O+'mix.f32');o=R+'naiwa 11-20/naiwa-planet-trailer'
    subprocess.run(['ffmpeg','-v','error','-y','-i',O+'c.mp4','-f','f32le','-ar','44100','-ac','2','-i',O+'mix.f32','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-13:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart',o+'.mp4'],check=True);subprocess.run(['ffmpeg','-v','error','-y','-i',o+'.mp4','-vf','scale=1280:720','-c:v','libx264','-preset','veryfast','-crf','23','-c:a','copy','-movflags','+faststart',o+'-720p.mp4'],check=True)
if sys.argv[1]=='p':
    L=[int(float(a)*30) for a in sys.argv[2:]];I=[cv2.resize(c,(640,360),interpolation=cv2.INTER_AREA) for c in frames(L) if c is not None]
    while len(I)%3:I.append(I[0]*0)
    cv2.imwrite(O+'cv.jpg',np.vstack([np.hstack(I[i:i+3]) for i in range(0,len(I),3)]))
if sys.argv[1]=='r':write(O+'c.mp4',frames(),N)
if sys.argv[1]=='s':sound()
