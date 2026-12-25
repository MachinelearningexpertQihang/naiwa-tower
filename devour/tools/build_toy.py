"""B站 包：python3 tools/build_toy.py → naiwa 11-20/naiwa-devour-v版本.zip，解开放在 /tmp/devour_dist"""
import os,re,shutil,zipfile,subprocess
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));subprocess.run(['bash','tools/fonts.sh'],check=True,capture_output=True)
V=re.search(r'VER="([^"]+)"',open('game.js',encoding='utf8').read()).group(1);D='/tmp/devour_dist';shutil.rmtree(D,ignore_errors=True);os.makedirs(D);shutil.copytree('mus',D+'/mus');shutil.copytree('img',D+'/img')
for f in ['index.html','style.css','yzb.woff','yzs.woff']+re.findall(r'<script src="([\w.]+\.js)"',open('index.html',encoding='utf8').read()):shutil.copy(f,D)
o=f'../naiwa 11-20/naiwa-devour-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in sorted(q):p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)>>10,'KB')
