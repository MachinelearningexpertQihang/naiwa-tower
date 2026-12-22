"""python3 jump/build_toy.py 版本号 → naiwa 11-20/naiwa-jump-v版本.zip"""
import os,sys,zipfile
os.chdir(os.path.dirname(os.path.abspath(__file__)));V=sys.argv[1];assert f'VER="{V}"' in open('app.js',encoding='utf8').read();o=f'../naiwa 11-20/naiwa-jump-v{V}.zip'
F=['index.html','style.css','app.js','list.js','bili.js','sx.js','audio.js']+['img/'+f for f in os.listdir('img')]
assert 'toy-sdk.js' in open('index.html').read()
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for f in F:z.write(f)
print(o,round(os.path.getsize(o)/1e6,1),'MB',len(F),'个文件')
