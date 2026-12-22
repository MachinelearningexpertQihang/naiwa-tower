"""奶蛙拆卡直播间 · 打 B站 Toy 包：字体只留用到的分片，加 Toy SDK，打 zip
用法：python3 tools/build_toy.py 版本号"""
import os,re,sys,shutil,glob,zipfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT);VER=sys.argv[1]
txt="".join(open(f,encoding="utf8").read() for f in glob.glob("*.js")+glob.glob("*.css")+["index.html"] if not f.startswith("fonts"))
need={ord(c) for c in txt}|set(range(0x20,0x7f))
css=open("fonts.css",encoding="utf8").read();keep=[];files=set()
for m in re.finditer(r"@font-face\{([^}]*)\}",css):
    b=m.group(1);u=re.search(r"unicode-range:([^;}]+)",b);f=re.search(r"url\(fonts/([^)]+)\)",b)
    if not f:continue
    ok=True
    if u:
        ok=False
        for part in u.group(1).split(","):
            part=part.strip().replace("U+","")
            if "?" in part:lo=int(part.replace("?","0"),16);hi=int(part.replace("?","f"),16)
            elif "-" in part:lo,hi=[int(x,16) for x in part.split("-")]
            else:lo=hi=int(part,16)
            if any(lo<=c<=hi for c in need):ok=True;break
    if ok:keep.append("@font-face{"+b+"}");files.add(f.group(1))
D="/tmp/unbox_dist";shutil.rmtree(D,ignore_errors=True);os.makedirs(D+"/fonts")
for f in files:shutil.copy("fonts/"+f,D+"/fonts/"+f)
open(D+"/fonts.css","w",encoding="utf8").write("\n".join(keep))
for f in ["sfx.js","music.js","audio.js","cards.js","data.js","cardgen.js","logic.js","battle.js","cloud.js","app.js","ext.js","land.js","drag.js","vox.js","card.css","pack.css","style.css","land.css"]:shutil.copy(f,D)
shutil.copytree("art",D+"/art")
h=open("index.html",encoding="utf8").read()
SDK='<script async src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>'
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8">'+SDK+'<script src="follow.js"></script>',1)
shutil.copy("tools/toyjs/follow.js",D)  # 关注门：第二包起要关注主播（只有 B站 包有）
open(D+"/index.html","w",encoding="utf8").write(h)
os.makedirs("download",exist_ok=True);out=f"download/naiwa-cardshop-tcg-bilibili-v{VER}.zip"
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(D):
        for f in fs:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
assert "toy-sdk" in open(D+"/index.html",encoding="utf8").read()
fsz=sum(os.path.getsize(D+"/fonts/"+f) for f in files)
print("ok",out,os.path.getsize(out)//1024,"KB，字体",len(files),"片",fsz//1024,"KB")
