#!/usr/bin/env python3
"""打 B站 包：python3 tools/build.py 0.6  → download/naiwa-jijile-bilibili-v0.6.zip
B站 包会多一个 bili.js：不在 B站 App 里打开就挡住（开发时的 index.html 里没有它，方便本地测试）"""
import sys,os,zipfile,re
V=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__))+"/..")
h=open("index.html",encoding="utf8").read()
h=h.replace('<script src="follow.js"></script>','<script src="follow.js"></script>\n<script src="bili.js"></script>',1);assert "bili.js" in h
os.makedirs("download",exist_ok=True);out=f"download/naiwa-jijile-bilibili-v{V}.zip"
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
  z.writestr("index.html",h)
  for f in ["style.css","game.js","follow.js","bili.js","three.min.js","vox.js","px.woff2"]:z.write(f)
  for f in sorted(os.listdir("img")):
    if f.startswith("andi_"):continue
    z.write("img/"+f)
print("ok",out,os.path.getsize(out)//1024,"KB")
