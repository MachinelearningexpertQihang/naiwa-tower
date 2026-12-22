"""数字门 2 口播：python3 tts.py pick | python3 tts.py 声音号 → /tmp/v/g2.wav + g2.json（每句起止）
引擎 sherpa-onnx + kokoro-int8-multi-lang-v1_1，念完用 SenseVoice 反查有没有念错。「B站」写成「毕站」、量词「只」写成「支」才念得准"""
import sherpa_onnx as s,numpy as np,glob,sys,wave,json
D='/tmp/v/kokoro-int8-multi-lang-v1_1/';A='/tmp/v/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=glob.glob(D+'*.onnx')[0],voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(sorted(glob.glob(D+'*zh.fst'))),max_num_sentences=1))
r=s.OfflineRecognizer.from_sense_voice(model=A+'model.int8.onnx',tokens=A+'tokens.txt',use_itn=False,language='zh')
# (词, 语速, 念完停多久)
L=[("刷抖音，刷视频号，你是不是总被这种小游戏广告，骗进去？",1.22,.1),("点开来玩，根本不是那个游戏！",1.2,.22),("所以我们，真的把它，做出来了！",1.1,.2),("左边打道具，单管炮一路升级，变成黄金大炮！",1.2,.1),("右边穿过门，一支变九支，九支变一大片！",1.2,.12),("可你只顾着升级，红蛙大军，就压到脸上了！",1.22,.12),("四十关，五个大首领，还有，无尽模式！",1.2,.12),("奶蛙数字门二！毕站搜，奶蛙游戏厅！",1.12,0)]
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
        a=[say(L[i][0],v,1.2) for i in(0,2,5)];p=np.concatenate([f0(x) for x in a]);print(v,'音高',round(float(np.median(p)),1),'起伏',round(float(p.std()),2),'时长',round(sum(map(len,a))/SR,1),'|'.join(hear(x) for x in a),flush=True)
else:
    v=int(sys.argv[1]);out=[np.zeros(int(.12*SR),np.float32)];x=.12;T=[]
    for l,sp,g in L:
        a=say(l,v,sp);T.append((round(x,3),round(x+len(a)/SR,3)));print(T[-1],hear(a));out+=[a,np.zeros(int(g*SR),np.float32)];x+=len(a)/SR+g
    A=np.concatenate(out);w=wave.open('/tmp/v/g2.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((A*32767).astype('<i2').tobytes());json.dump(T,open('/tmp/v/g2.json','w'));print('共',round(x,2),SR)
