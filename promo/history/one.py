import sherpa_onnx as s,numpy as np,glob,sys,wave,json
D=glob.glob('/tmp/v/kokoro*/')[0];m=glob.glob(D+'*.onnx')[0]
c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=m,voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(sorted(glob.glob(D+'*zh.fst'))),max_num_sentences=1)
t=s.OfflineTts(c);print(t.num_speakers,t.sample_rate)
import sherpa_onnx
r=sherpa_onnx.OfflineRecognizer.from_sense_voice(model='asr/model.int8.onnx',tokens='asr/tokens.txt',use_itn=False,language='zh')
for i,w in enumerate(["B站，搜，奶蛙游戏厅！","毕站，搜，奶蛙游戏厅！","必站搜：奶蛙游戏厅！","在B站搜索，奶蛙游戏厅！","去必站，搜，奶蛙游戏厅！"]):
    a=np.array(t.generate("想看的话，直接打开游戏就能看。"+w,sid=58,speed=1.12).samples,np.float32);np.save(f'l{i}.npy',a);q=r.create_stream();q.accept_waveform(24000,a);r.decode_stream(q);print(i,len(a)/24000,q.result.text,flush=True)
