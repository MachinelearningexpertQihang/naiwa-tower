"""补缺的发音（tts.py 那个模型没了时用）：python3 tools/tts2.py → aud/<主题>_<序号>_w|e.mp3，声音 af_maple"""
import sherpa_onnx as s,numpy as np,glob,subprocess,json,os
D='/tmp/v/kokoro-int8-multi-lang-v1_1/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=glob.glob(D+'*.onnx')[0],voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2)))
A='/tmp/v/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/';r=s.OfflineRecognizer.from_sense_voice(model=A+'model.int8.onnx',tokens=A+'tokens.txt',use_itn=False,language='en')
U=json.loads(open('words.js',encoding='utf8').read().split('UNITS=',1)[1].rstrip().rstrip(';'))
for u in U:
    for i,w in enumerate(u['w']):
        for k,x,sp in(('w',w['w']+'.',.88),('e',w['ex'],.92)):
            f=f"aud/{u['k']}_{i}_{k}.mp3"
            if os.path.exists(f):continue
            a=np.array(t.generate(x,sid=0,speed=sp).samples,np.float32);a=a/max(1e-3,abs(a).max())*.89;q=r.create_stream();q.accept_waveform(t.sample_rate,a);r.decode_stream(q)
            subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(t.sample_rate),'-ac','1','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB','-b:a','32k',f],input=a.tobytes(),check=True);print(f,x,'→',q.result.text,round(len(a)/t.sample_rate,2))
