"""声音：口播 + 游戏配乐（首领曲）+ 按镜头里的真实事件放游戏音效 → /tmp/gv/mix.wav"""
import numpy as np,wave,json,os,sys
sys.argv=['x','n'];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import film
SR=44100;N=int(film.END*SR);O='/tmp/gv/snd/'
def rd(p):w=wave.open(p);a=np.frombuffer(w.readframes(9**9),'<i2').astype(float)/32768;return np.interp(np.arange(0,len(a),w.getframerate()/SR),np.arange(len(a)),a) if w.getframerate()!=SR else a
s={f[:-4]:rd(O+f) for f in os.listdir(O)};V=np.zeros(N);v=rd('/tmp/v/g2.wav')[:N];V[:len(v)]=v;X=np.zeros(N);M=np.zeros(N)
def add(B,t,x,g):
    i=int(t*SR)
    if 0<=i<N:n=min(len(x),N-i);B[i:i+n]+=x[:n]*g
G={'shot':.55,'gate':1.1,'pop':1.3,'big':.8,'ihit':1.5,'unlock':1.0,'clunk':1.2,'bomb':.9,'leak':.7,'boss':0,'bdie':.8,'mile':1.0,'stomp':.6,'giant':.6};L={};gk=0;R=np.random.RandomState(2)
for a,b,k in film.SH:
    if k=='fake':continue
    sc=.45 if k[:2]=='ad' else 1;ev=json.load(open(f'/tmp/gv/ev_{k}.json'));dur=film.clip(k).n/30;f=(b-a)/dur if k!='end' else 1;gk=0
    for e in ev:
        t=a+e[0]*f;n=e[1]
        if t>=b or G.get(n,0)==0 or t-L.get(n,-9)<{'pop':.075,'shot':.11,'gate':.07,'leak':.18}.get(n,.05):continue
        L[n]=t;m=n
        if n=='shot':m='shot%d'%min((1,2,4,9,16),key=lambda q:abs(q-e[2]))
        if n=='gate':m='gate%d'%min(gk,14);gk+=1
        if n=='pop':m='pop%d'%R.choice([0,1,3,5])
        if m in s:add(X,t,s[m],G[n]*sc)
def wh(d=.22):t=np.arange(int(d*SR))/SR;x=R.randn(len(t));x=np.convolve(x,np.ones(9)/9,'same');return x*np.sin(np.pi*t/d)**2
sh={k:(a,b) for a,b,k in film.SH};hit=lambda t,g=1:(add(X,t,s['clunk'],1.6*g),add(X,t,s['stomp'],1.8*g))
for k in('ad2','ad3'):add(X,sh[k][0]-.04,wh(),.5)
fa,fb=sh['fake'];hit(fa+(fb-fa)*.42,1.2);hit(fa+(fb-fa)*.42+.16,1.2);add(X,sh['hero'][0]-.03,s['bomb'],1.1)
for k in('g1','g2','g3'):hit(sh[k][0])
add(X,sh['g4'][0],s['unlock'],1);add(X,sh['flood'][0],s['big'],1);add(X,sh['horde'][0],s['wave'],1.6)
for k in('b0','b1','b2','b3'):hit(sh[k][0],1.1)
add(X,sh['b4'][0],s['boss'],1.6);add(X,sh['end'][0],s['bdie'],.9);add(X,film.S[-1][0],s['mile'],1.2)
b=s['bgm_boss'];b=b/np.sqrt((b**2).mean())*.075;g=np.ones(N);tt=np.arange(N)/SR
g[(tt<fa)]=.65;g[(tt>=fa)&(tt<fb)]=.12;g[tt>film.END-.5]*=np.clip((film.END-tt[tt>film.END-.5])/.5,0,1);M[:min(N,len(b))]=b[:N];M*=np.convolve(g,np.ones(800)/800,'same')
V/=np.sqrt((V[abs(V)>.02]**2).mean());V=np.tanh(V*.30*1.5)/1.15;env=np.sqrt(np.convolve(V**2,np.ones(2200)/2200,'same'));du=1/(1+env*4.2);X=np.tanh(X*.95);Y=V+X*.62*du+M*(1/(1+env*2.5));Y=np.tanh(Y*1.05);Y*=.95/abs(Y).max()
w=wave.open('/tmp/gv/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((Y*32767).astype('<i2').tobytes());f=lambda a:round(float(np.sqrt((a**2).mean())),3);print('声/效/乐',f(V),f(X*.62*du),f(M),film.END)
