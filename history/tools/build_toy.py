"""python3 tools/build_toy.py 版本号 → download/naiwa-history-vX.zip"""
import os,sys,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];assert f'VER="{V}"' in open('app.js',encoding='utf8').read()
os.makedirs('download',exist_ok=True);o=f'download/naiwa-history-v{V}.zip'
F=['index.html','style.css','bili.js','follow.js','sx.js','audio.js','data.js','story.js','app.js']+['img/'+f for f in sorted(os.listdir('img'))]
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for f in F:z.write(f)
print(o,os.path.getsize(o)//1024,'KB')
