"""背单词口播：python3 tts.py 声音号 → /tmp/wf/v0.wav…，引擎同 promo/hajimi/tts.py。「B站」写成「毕站」才念得准"""
import sherpa_onnx as s,numpy as np,glob,sys,wave,json
D='/tmp/v/kokoro-int8-multi-lang-v1_1/';A='/tmp/v/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=glob.glob(D+'*.onnx')[0],voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(sorted(glob.glob(D+'*zh.fst'))),max_num_sentences=1))
r=s.OfflineRecognizer.from_sense_voice(model=A+'model.int8.onnx',tokens=A+'tokens.txt',use_itn=False,language='zh')
import os
L=[("背单词太痛苦了，",1.08),("所以我做了这个。",1.08),("每天拆几包卡，单词就背下来了。",1.12),("搓开一张，它就念给你听。",1.12),("一张卡，一个词，一句例句，一句地道的说法。",1.2),("搓到发光的，别急，慢慢来。",1.08),("出稀有了！",1.05),("抽到重复的也不亏，顺便考你一下。",1.15),("抽到的卡，都收进图鉴。",1.12),("还能跟别人比排行榜。",1.12),("叫奶蛙背单词。",1.05),("毕站搜，奶蛙游戏厅。",1.08)]
SR=t.sample_rate;os.makedirs('/tmp/wf',exist_ok=True);D_=[]
def hear(a):q=r.create_stream();q.accept_waveform(SR,a);r.decode_stream(q);return q.result.text
for v in map(int,sys.argv[1].split(',')):
    for i,(l,sp) in enumerate(L):
        a=np.array(t.generate(l,sid=v,speed=sp).samples,np.float32);e=np.where(abs(a)>.012)[0];a=a[max(0,e[0]-400):e[-1]+1300];a=a/abs(a).max()*.9
        w=wave.open(f'/tmp/wf/v{i}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a*32767).astype('<i2').tobytes());w.close();D_.append(round(len(a)/SR,2));print(v,i,D_[-1],l,hear(a),flush=True)
json.dump(D_[-len(L):],open('/tmp/wf/v.json','w'))
