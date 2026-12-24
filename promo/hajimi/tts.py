"""哈基米口播：python3 tts.py pick | python3 tts.py 声音号 → /tmp/v/hj.wav + hj.json（每句起止）
引擎 sherpa-onnx + kokoro-int8-multi-lang-v1_1，念完用 SenseVoice 反查有没有念错。「B站」写成「毕站」、量词「只」写成「支」才念得准"""
import sherpa_onnx as s,numpy as np,glob,sys,wave,json
D='/tmp/v/kokoro-int8-multi-lang-v1_1/';A='/tmp/v/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=glob.glob(D+'*.onnx')[0],voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(sorted(glob.glob(D+'*zh.fst'))),max_num_sentences=1))
r=s.OfflineRecognizer.from_sense_voice(model=A+'model.int8.onnx',tokens=A+'tokens.txt',use_itn=False,language='zh')
# (词, 语速, 念完停多久)
# (词, 语速, 第几秒开始)：对着 shots.cjs 的字幕
L=[("我做了一个游戏。",1.12,.12),("叫，哈基米大乱斗。",1.12,1.65),("小美被抓走了，",1.15,3.4),("你要去救她。",1.12,4.8),("怎么救？",1.1,6.2),("先学会，哈气。",1.12,6.98),("@小",1.12,8.38),("@中",1.0,9.36),("@大",.92,10.34),("特大哈。",.92,11.4),("再学老吴。",1.12,13.05),("老吴老吴老吴老吴！",1.2,14.1),("打输了，脸会肿。",1.15,16.08),("揉一揉，就好了。",1.12,17.5),("回去修炼，变强。",1.15,19.2),("一座城市，一座城市，打过去。",1.15,20.72),("最后，你会遇到，",1.05,23.65),("最终，波斯。",1.0,25.25),("大运。",.85,27.62),("别怕，",1.1,30.22),("你会哈牛魔。",1.1,30.85),("哈基米大乱斗。",1.1,34.35),("毕站搜，奶蛙游戏厅。",1.1,35.75)]
SR=t.sample_rate
def say(l,v,sp):
    a=np.array(t.generate(l,sid=v,speed=sp).samples,np.float32);e=np.where(abs(a)>.012)[0];a=a[max(0,e[0]-500):e[-1]+1300];return a/abs(a).max()*.9
def cutH(a,n=240):
    """找最后一个「哈」的 h 从哪开始：从后往前过了元音，遇到沙沙声就一直退到它的开头"""
    e=[np.sqrt((a[i:i+n]**2).mean()) for i in range(0,len(a)-n,n)];z=[(np.diff(np.sign(a[i:i+n]))!=0).mean() for i in range(0,len(a)-n,n)]
    i=len(e)-1
    while e[i]<.08:i-=1
    while z[i]<.15:i-=1
    while z[i]>.1:i-=1
    return (i+1)*n
def ha(w,v,p):
    """单说「小哈」「中哈」会念成小汉、中海，所以借「特大哈」里念得准的那个哈，接在「小/中/大」后面；p 是音高，猫越大越低"""
    T=say("特大哈。",v,.95);H=T[cutH(T):]
    if w=='大':W=T[int(.29*SR):cutH(T)]
    else:X=say(w+"哈。",v,1.0);E=np.convolve(X**2,np.ones(480)/480,"same");lo,hi=int(len(X)*.25),int(len(X)*.62);W=X[:lo+int(np.argmin(E[lo:hi]))]
    W=W*np.abs(H).max()/np.abs(W).max();k=120;f=np.linspace(0,1,k);a=np.concatenate([W[:-k],W[-k:]*(1-f)+H[:k]*f,H[k:]])
    a=np.interp(np.arange(0,len(a)-1,p),np.arange(len(a)),a).astype(np.float32);return a/abs(a).max()*.9
def hear(a):q=r.create_stream();q.accept_waveform(SR,a);r.decode_stream(q);return q.result.text
def f0(a):
    o=[];n=960
    for i in range(0,len(a)-n*2,480):
        x=a[i:i+n*2]-a[i:i+n*2].mean()
        if abs(x).max()<.08:continue
        c=np.correlate(x,x,'full')[len(x)-1:];lo,hi=SR//420,SR//75;k=lo+np.argmax(c[lo:hi])
        if c[k]>.5*c[0]:o.append(12*np.log2(SR/k/100))
    return np.array(o)
if sys.argv[1]=='pick':
    for v in map(int,sys.argv[2].split(',')):
        a=[say(L[i][0],v,1.2) for i in(0,8,10,12)];p=np.concatenate([f0(x) for x in a]);print(v,'音高',round(float(np.median(p)),1),'起伏',round(float(p.std()),2),'时长',round(sum(map(len,a))/SR,1),'|'.join(hear(x) for x in a),flush=True)
else:
    v=int(sys.argv[1]);A=np.zeros(int(37.8*SR),np.float32);T=[]
    for q,(l,sp,x) in enumerate(L):
        a=ha(l[1],v,sp) if l[0]=='@' else say(l,v,sp);p=int(x*SR);a=a[:len(A)-p];A[p:p+len(a)]+=a;e=x+len(a)/SR;T.append((x,round(e,2)));print(f'{x} – {e:.2f}',l,'→',hear(a),'撞到下一句！' if q+1<len(L) and e>L[q+1][2] else '',flush=True)
    A=np.clip(A,-.98,.98);w=wave.open('/tmp/v/hj.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((A*32767).astype('<i2').tobytes());json.dump(T,open('/tmp/v/hj.json','w'))
