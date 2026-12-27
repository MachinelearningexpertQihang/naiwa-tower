"""补缺的发音（tts.py 那个模型没了时用）：python3 tools/tts2.py → aud/<主题>_<序号>_w|e.mp3，声音 af_maple
词典要先补词形：lexicon-us-en.txt + tools/lex_add.json 合成 /tmp/lex-us.txt，不然复数、过去式会被整个跳过不读"""
import sherpa_onnx as s,numpy as np,glob,subprocess,json,os
D='/tmp/v/kokoro-int8-multi-lang-v1_1/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=glob.glob(D+'*.onnx')[0],voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon='/tmp/lex-us.txt,'+D+'lexicon-zh.txt'),num_threads=1)))
A='/tmp/v/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/';r=s.OfflineRecognizer.from_sense_voice(model=A+'model.int8.onnx',tokens=A+'tokens.txt',use_itn=False,language='en')
rd=lambda f,a:json.loads(open(f,encoding='utf8').read().split(a,1)[1].rstrip().rstrip(';').rstrip(')' if '(' in a else ''));U=rd('words.js','UNITS=')+rd('words_exam.js','push(...')
for u in U:
    for i,w in enumerate(u['w']):
        for k,x,sp in(('w',w['w']+'.',.88),('e',w['ex'],.92)):
            f=f"aud/x/{w['w']}_{k}.mp3" if u.get('g') else f"aud/{u['k']}_{i}_{k}.mp3"   # 考试词按词命名，换册不用重录
            if os.path.exists(f):continue
            x=x.replace('1.6 km','one point six kilometers').replace('1920','nineteen twenty').replace('200','two hundred');a=np.array(t.generate(x,sid=0,speed=sp).samples,np.float32);a=a/max(1e-3,abs(a).max())*.89;q=0
            subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(t.sample_rate),'-ac','1','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB','-b:a','32k',f],input=a.tobytes(),check=True);n=globals().get('n',0)+1;n%50 or print(n,flush=True)
