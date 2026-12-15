#!/usr/bin/env python3
"""打 B站 包：python3 tools/build.py 0.6  → download/naiwa-jijile-bilibili-v0.6.zip
B站 包会多一个 bili.js：不在 B站 App 里打开就挡住（开发时的 index.html 里没有它，方便本地测试）"""
import sys,os,zipfile,re
V=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__))+"/..")
h=open("index.html",encoding="utf8").read()
h=h.replace('<script src="follow.js"></script>','<script src="follow.js"></script>\n<script src="bili.js"></script>',1);assert "bili.js" in h
# 像素字体：把页面和脚本里用到的字全部收进来
import subprocess
txt="".join(open(f,encoding="utf8").read() for f in ["index.html","game.js","v10.js","acry.js","acry.js","follow.js","bili.js"])
chars="".join(sorted(set(c for c in txt if ord(c)>31)))+"".join(chr(i) for i in range(32,127))
open("/tmp/_px_chars.txt","w",encoding="utf8").write(chars)
subprocess.run(["pyftsubset","tools/fusion-pixel.ttf","--text-file=/tmp/_px_chars.txt","--flavor=woff2","--output-file=px.woff2"],check=True)
os.makedirs("download",exist_ok=True);out=f"download/naiwa-jijile-bilibili-v{V}.zip"
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
  z.writestr("index.html",h)
  for f in ["style.css","game.js","v10.js","acry.js","follow.js","bili.js","three.min.js","vox.js","px.woff2"]:z.write(f)
  for f in sorted(os.listdir("img")):
    if f.startswith("andi_"):continue
    z.write("img/"+f)
print("ok",out,os.path.getsize(out)//1024,"KB")
