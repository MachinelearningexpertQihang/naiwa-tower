"""游戏里的曲子（js 里的 base64）抠出来 → /tmp/ft/m_游戏_曲名.wav，顺便量每 2 秒响度"""
import re,base64,subprocess,sys,numpy as np
from snd import ROOT,load
for a in sys.argv[1:]:
    g,k=a.split('/');s=open(f'{ROOT}/{g}/mus/{k}.js').read();b=max(re.findall(r'[A-Za-z0-9+/=]{2000,}',s),key=len);open('/tmp/ft/x.bin','wb').write(base64.b64decode(b));o=f'/tmp/ft/m_{g}_{k}.wav';subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/ft/x.bin','-ar','48000','-ac','2',o],check=True)
    x=load(o);n=len(x)//96000;print(a,round(len(x)/48000,1),[round(20*np.log10(np.sqrt((x[i*96000:(i+1)*96000]**2).mean())+1e-6)) for i in range(n)])
