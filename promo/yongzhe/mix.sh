#!/bin/bash
# 音效对位 + 配乐 → 成片 1080P 和 720p，放进 naiwa 11-20/
cd "$(dirname "$0")"; export NODE_PATH=/opt/npm-tools/node_modules; node film.cjs j
node -e "const S=require('./shots.cjs');let t=0;console.log(JSON.stringify(S.map((s,i)=>{const r=[i,t,s.d,s.n];t+=s.d;return r})))" > /tmp/yf/t.json
python3 - <<'P'
import json,numpy as np,wave
L=json.load(open('/tmp/yf/t.json'));sr=44100;N=31*sr;x=np.zeros((N+sr*3,2),np.float32);R=[]
for i,t,d,n in L:
    a=np.fromfile(f'/tmp/yf/a{i}.raw',np.int16).reshape(-1,2).astype(np.float32)/32768;r=np.sqrt((a[:int(d*sr)]**2).mean())+1e-6;R.append((n,round(20*np.log10(r))));g=min(1.6,max(.35,.13/r)) if r>.004 else 1;p=int(t*sr);x[p:p+len(a)]+=a*g
m=np.frombuffer(open('/tmp/yf/mus.raw','rb').read(),np.int16).reshape(-1,2).astype(np.float32)/32768
y=m*.72+x[:N]*.62;y=np.tanh(y*1.05);f=int(.35*sr);y[-f:]*=np.linspace(1,0,f)[:,None]
w=wave.open('/tmp/yf/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32000).astype(np.int16).tobytes());print(R)
P
o="../../naiwa 11-20/naiwa-yongzhe-trailer"; ffmpeg -v error -y -f concat -i /tmp/yf/l.txt -i /tmp/yf/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-13:TP=-1.2:LRA=11 -ar 48000 -c:a aac -b:a 256k -movflags +faststart -shortest "$o.mp4"
ffmpeg -v error -y -i "$o.mp4" -vf scale=1280:720 -c:v libx264 -preset veryfast -crf 23 -maxrate 5000k -bufsize 10000k -c:a copy -movflags +faststart "$o-720p.mp4"; ls -la "$o"*; ffprobe -v error -show_entries format=duration -of csv=p=0 "$o.mp4"
