"""奶蛙拆卡直播间 · 233乐园 / TapTap 包：从 B站 包去掉一切 B站 痕迹
- 去掉 Toy SDK；cloud.js 换成空实现（没有云存档和排行榜）；排行榜入口下掉
- 检查：所有文本文件里不能出现 B站 / bili / hdslb / toy-sdk
用法：python3 tools/build_store.py 版本号"""
import os,sys,re,zipfile,shutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT);VER=sys.argv[1]
SRC=f"download/naiwa-cardshop-tcg-bilibili-v{VER}.zip";assert os.path.exists(SRC),SRC
STUB='/* 本地存档版：没有云存档和排行榜 */\nconst CL={st:"none",init(){},up(){},lbAll(){},BOARDS:{},async lbGet(){return{off:1,list:[]}}};\n'
for plat,outdir in (("233","/home/claude/p233"),("taptap","/home/claude/p233/tap")):
    D=f"/tmp/unbox_{plat}";shutil.rmtree(D,ignore_errors=True)
    with zipfile.ZipFile(SRC) as z:z.extractall(D)
    h=open(D+"/index.html",encoding="utf8").read()
    h=re.sub(r'<script (?:async |defer )?src="(https?:)?//s1\.hdslb\.com/bfs/seed/toy/app/sdk/toy-sdk\.js"></script>',"",h)
    h=h.replace('<script src="follow.js"></script>','');assert "follow.js" not in h
    if os.path.exists(D+"/follow.js"):os.remove(D+"/follow.js")
    open(D+"/index.html","w",encoding="utf8").write(h)
    open(D+"/cloud.js","w",encoding="utf8").write(STUB)
    dj=open(D+"/data.js",encoding="utf8").read();dj=dj.replace("，还多了一格「排行」，想看自己排第几，点一下就到","");open(D+"/data.js","w",encoding="utf8").write(dj)
    a=open(D+"/app.js",encoding="utf8").read()
    a,n=re.subn(r'<button data-go="rank">[^<]*</button>','',a);assert n>=2,n
    open(D+"/app.js","w",encoding="utf8").write(a)
    bad=[]
    for r,_,fs in os.walk(D):
        for f in fs:
            if f.endswith((".js",".css",".html")):
                s=open(os.path.join(r,f),encoding="utf8",errors="ignore").read()
                for w in re.findall(r"B站|bilibili|hdslb|toy-sdk|哔哩|BiliApp",s):bad.append((f,w))
    assert not bad,bad
    os.makedirs(outdir,exist_ok=True);out=f"{outdir}/naiwa-cardshop-tcg-{plat}-v{VER}.zip"
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        for r,_,fs in os.walk(D):
            for f in fs:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
    print("ok",out,os.path.getsize(out)//1024,"KB")
