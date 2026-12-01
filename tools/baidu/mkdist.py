#!/usr/bin/env python3
"""从仓库做出一份「没有 B站 SDK、没有关注门槛」的 dist/<game>/，给 build_baidu.py 用
用法：python3 mkdist.py pai|tower <文件清单>"""
import os,sys,shutil,re
HERE=os.path.dirname(os.path.abspath(__file__));G=sys.argv[1];LIST=sys.argv[2]
REPO={"pai":"/home/claude/naiwa-poker","tower":"/home/claude/naiwa-tower"}[G]
OUT=os.path.join(HERE,"dist",G);shutil.rmtree(OUT,ignore_errors=True)
for f in open(LIST).read().split():
    if f.endswith("/") or f=="follow.js":continue
    os.makedirs(os.path.join(OUT,os.path.dirname(f)),exist_ok=True);shutil.copy(os.path.join(REPO,f),os.path.join(OUT,f))
p=os.path.join(OUT,"index.html");h=open(p,encoding="utf8").read()
h=re.sub(r'<script src="//s1\.hdslb\.com/bfs/seed/toy/app/sdk/toy-sdk\.js"></script>',"",h)
h=re.sub(r'<script src="follow\.js[^"]*"></script>\n?',"",h)
assert "toy-sdk" not in h and "follow.js" not in h
open(p,"w",encoding="utf8").write(h);print("dist",G,len(os.listdir(OUT)))
