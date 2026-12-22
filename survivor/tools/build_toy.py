"""奶蛙幸存者 · 打 B站 Toy 包：python3 tools/build_toy.py 版本号"""
import os,sys,shutil,zipfile,subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT);VER=sys.argv[1]
subprocess.run([sys.executable,"tools/font.py"],check=True)
D="/tmp/survivor_dist";shutil.rmtree(D,ignore_errors=True);os.makedirs(D+"/fonts");os.makedirs(D+"/art")
for f in ["vox.js","atlas.js","data.js","icons.js","terrain.js","audio.js","game.js","bosses.js","modes.js","content.js","ui.js","follow.js","cloud.js","ocean.js","v12.js","v13.js","escort.js","late.js","v19.js","v20.js","v21.js","v22.js","style.css","bili.js"]:shutil.copy(f,D)
shutil.copy("fonts/fp.woff2",D+"/fonts/");shutil.copy("art/atlas.png",D+"/art/");shutil.copy("art/zanshang.jpg",D+"/art/");shutil.copy("fonts/OFL.txt",D+"/fonts/")
h=open("index.html",encoding="utf8").read()
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8"><script async src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>',1)
for f in ["vox.js","atlas.js","data.js","icons.js","terrain.js","audio.js","game.js","bosses.js","modes.js","content.js","ui.js","follow.js","cloud.js","ocean.js","v12.js","v13.js","escort.js","late.js","v19.js","v20.js","v21.js","v22.js","style.css"]:h=h.replace(f'"{f}"',f'"{f}?v={VER}"')
h=h.replace('<script src="cloud.js?v='+VER+'"></script>','<script src="cloud.js?v='+VER+'"></script>\n<script src="bili.js?v='+VER+'"></script>',1);assert "bili.js" in h
open(D+"/index.html","w",encoding="utf8").write(h)
os.makedirs("download",exist_ok=True);out=f"download/naiwa-survivor-bilibili-v{VER}.zip"
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(D):
        for f in fs:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print("ok",out,os.path.getsize(out)//1024,"KB")
