#!/usr/bin/env python3
"""打 B站 包：python3 tools/build.py 0.1  → download/naiwa-danzhu-bilibili-v0.1.zip"""
import sys,os,zipfile,subprocess
V=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__))+"/..")
h=open("index.html",encoding="utf8").read()
h=h.replace('<script src="follow.js"></script>','<script src="follow.js"></script>\n<script src="bili.js"></script>',1);assert "bili.js" in h
JS=["game.js","phys.js","follow.js","bili.js","vox.js","three.min.js"]
txt="".join(open(f,encoding="utf8").read() for f in ["index.html","game.js","follow.js","bili.js"])
chars="".join(sorted(set(c for c in txt if ord(c)>31)))+"".join(chr(i) for i in range(32,127))
open("/tmp/_px_chars.txt","w",encoding="utf8").write(chars)
subprocess.run(["pyftsubset","tools/fusion-pixel.ttf","--text-file=/tmp/_px_chars.txt","--flavor=woff2","--output-file=px.woff2"],check=True)
os.makedirs("download",exist_ok=True);out=f"download/naiwa-danzhu-bilibili-v{V}.zip"
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
  z.writestr("index.html",h)
  for f in ["style.css","px.woff2"]+JS:z.write(f)
  for f in ["andi.png","l9.png"]:z.write("img/"+f)
print("ok",out,os.path.getsize(out)//1024,"KB")
