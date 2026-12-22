"""python3 jump/build_toy.py 版本号 → naiwa 11-20/naiwa-jump-v版本.zip"""
import os,sys,zipfile
os.chdir(os.path.dirname(os.path.abspath(__file__)));V=sys.argv[1];assert f'VER="{V}"' in open('app.js',encoding='utf8').read();o=f'../naiwa 11-20/naiwa-jump-v{V}.zip'
import re;L=open('list.js',encoding='utf8').read();F=['index.html','style.css','app.js','list.js','bili.js','vox.js']+['img/'+f for f in os.listdir('img')]+['v/'+f for f in sorted(os.listdir('v'))]
for k in re.findall(r'k:"(\w+)"',L):assert any(os.path.exists(f'v/{k}{e}') for e in('.mp4','_h.webp')),k
assert 'toy-sdk.js' in open('index.html').read()
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for f in F:z.write(f)
print(o,round(os.path.getsize(o)/1e6,1),'MB',len(F),'个文件')
