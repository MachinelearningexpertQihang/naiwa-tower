# 用法: python3 tts.py 词库.txt 第几份 共几份   → aud/<unit>_<i>_<w|e|s>.mp3
import sys,os,subprocess,numpy as np,onnxruntime as ort
from kokoro_onnx import Kokoro
src,me,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
o=ort.SessionOptions();o.intra_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession('/tmp/tts/kokoro-v1.0.int8.onnx',o,providers=['CPUExecutionProvider']),'/tmp/tts/voices-v1.0.bin')
jobs=[];u=''
for l in open(src,encoding='utf8'):
    l=l.strip()
    if not l:continue
    if l[0]=='#':u=l[1:].split('|')[0];i=0;continue
    f=l.split('|');jobs+=[(f'{u}_{i}_w',f[1]+'.','af_heart',.88),(f'{u}_{i}_e',f[5],'af_heart',.92),(f'{u}_{i}_s',f[8],'am_michael',.92)];i+=1
for j,(id,t,v,sp) in enumerate(jobs):
    if j%n!=me:continue
    out=f'/home/claude/naiwa-tower/words/aud/{id}.mp3'
    if os.path.exists(out):continue
    a,sr=k.create(t,voice=v,speed=sp,lang='en-us');a=np.asarray(a);a=a/max(1e-3,abs(a).max())*.89
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB','-b:a','32k',out],input=a.astype('float32').tobytes(),check=True)
print('done',me)
