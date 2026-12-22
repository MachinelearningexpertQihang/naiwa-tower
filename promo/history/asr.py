import sherpa_onnx as s,wave,numpy as np,json
r=s.OfflineRecognizer.from_sense_voice(model='asr/model.int8.onnx',tokens='asr/tokens.txt',use_itn=False,language='zh')
for v in(58,98):
    w=wave.open(f'v{v}.wav');a=np.frombuffer(w.readframes(9**9),'<i2').astype(np.float32)/32768;sr=w.getframerate()
    for b,e in json.load(open(f'v{v}.json')):
        t=r.create_stream();t.accept_waveform(sr,a[int(b*sr):int(e*sr)]);r.decode_stream(t);print(v,t.result.text,[round(x,2) for x in t.result.timestamps][-3:])
