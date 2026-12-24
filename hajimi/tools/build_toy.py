"""B站 包：python3 tools/build_toy.py → naiwa 11-20/hajimi-v版本.zip，解开放在 /tmp/hjm_dist"""
import os,re,shutil,zipfile,subprocess
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));subprocess.run(['bash','tools/fonts.sh'],check=True,capture_output=True)
V=re.search(r'VER="([^"]+)"',open('data.js',encoding='utf8').read()).group(1);D='/tmp/hjm_dist';shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/img');os.makedirs(D+'/assets');shutil.copytree('mus',D+'/mus')
h=open('index.html',encoding='utf8').read()
for f in ['index.html','style.css']+re.findall(r'<script src="([a-z.]+\.js)"',h):shutil.copy(f,D)
for f in ['naiwa.webp','zanshang.jpg']:shutil.copy('img/'+f,D+'/img')
shutil.copy('assets/hjm.woff',D+'/assets');o=f'../naiwa 11-20/hajimi-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in sorted(q):p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB')
