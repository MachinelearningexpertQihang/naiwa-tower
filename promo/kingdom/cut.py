"""拼片：v_镜头.mp4 按 lib.js 的 TL 接起来 + music.wav → naiwa 11-20video/naiwa-kingdom-60s.mp4"""
import subprocess
D='/tmp/kg/';L=['a1','a2','b1','b2','c1','d1']+[f'm{i}' for i in range(12)]+['e1','f1','g1','h1','h2','h3','h4','i1','j1']
open(D+'list.txt','w').write(''.join(f"file '{D}v_{n}.mp4'\n" for n in L));O='/home/claude/naiwa-tower/naiwa 11-20video/naiwa-kingdom-60s.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'list.txt','-i',D+'music.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','-t','64',O],check=True);print(O)
