"""哈基米口播：python3 tts.py pick | python3 tts.py 声音号 → /tmp/v/hj.wav + hj.json（每句起止）
引擎 sherpa-onnx + kokoro-int8-multi-lang-v1_1，念完用 SenseVoice 反查有没有念错。「B站」写成「毕站」、量词「只」写成「支」才念得准"""
import sherpa_onnx as s,numpy as np,glob,sys,wave,json
D='/tmp/v/kokoro-int8-multi-lang-v1_1/';A='/tmp/v/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=glob.glob(D+'*.onnx')[0],voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(sorted(glob.glob(D+'*zh.fst'))),max_num_sentences=1))
r=s.OfflineRecognizer.from_sense_voice(model=A+'model.int8.onnx',tokens=A+'tokens.txt',use_itn=False,language='zh')
# (词, 语速, 念完停多久)
L=[("我做了一个游戏，叫，哈基米大乱斗。",1.12,.25),("小美被抓走了，你得去救她。",1.15,.3),("怎么救？先学会，哈气。",1.12,.12),("小哈，",1.0,.35),("中哈，",1.0,.4),("大哈，",1.0,.45),("特大哈。",.95,.75),("再学老吴。",1.12,.12),("老吴老吴老吴老吴！",1.25,.55),("打输了，脸会肿。揉一揉，就好了。",1.12,.3),("回去修炼，变强，一座城市，一座城市，打过去。",1.15,.35),("最后，你会遇到，最终，波斯。",1.0,1.3),("大运。",.85,1.9),("别怕，你会哈牛魔。",1.1,2.2),("哈基米大乱斗，毕站搜，奶蛙游戏厅。",1.1,0)]
SR=t.sample_rate
def say(l,v,sp):
    a=np.array(t.generate(l,sid=v,speed=sp).samples,np.float32);e=np.where(abs(a)>.012)[0];a=a[max(0,e[0]-500):e[-1]+1300];return a/abs(a).max()*.9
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
    v=int(sys.argv[1]);out=[np.zeros(int(.12*SR),np.float32)];x=.12;T=[]
    for l,sp,g in L:
        a=say(l,v,sp);T.append((round(x,3),round(x+len(a)/SR,3)));print(T[-1],hear(a));out+=[a,np.zeros(int(g*SR),np.float32)];x+=len(a)/SR+g
    A=np.concatenate(out);w=wave.open('/tmp/v/hj.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((A*32767).astype('<i2').tobytes());json.dump(T,open('/tmp/v/hj.json','w'));print('共',round(x,2),SR)
