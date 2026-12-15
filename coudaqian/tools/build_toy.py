"""奶蛙牌：凑大钱 · 打 B站 Toy 包：python3 tools/build_toy.py 版本号"""
import os,sys,shutil,zipfile,subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT);VER=sys.argv[1]
subprocess.run([sys.executable,"tools/font.py"],check=True)
JS=["cards.css","vox.js","big.js","data.js","core.js","audio.js","ui.js","feat.js","follow.js","cloud.js","style.css"]
D="/tmp/cash_dist";shutil.rmtree(D,ignore_errors=True);os.makedirs(D+"/fonts");shutil.copytree("img",D+"/img")
for f in JS:shutil.copy(f,D)
shutil.copy("fonts/fp.woff2",D+"/fonts/");shutil.copy("fonts/OFL.txt",D+"/fonts/")
h=open("index.html",encoding="utf8").read()
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8"><script async src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>',1)
for f in JS:h=h.replace(f'"{f}"',f'"{f}?v={VER}"')
open(D+"/index.html","w",encoding="utf8").write(h)
os.makedirs("download",exist_ok=True);out=f"download/naiwa-coudaqian-bilibili-v{VER}.zip"
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(D):
        for f in fs:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print("ok",out,os.path.getsize(out)//1024,"KB")
