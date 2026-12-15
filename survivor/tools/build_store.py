"""奶蛙幸存者 · 233乐园 / TapTap 包：从 B站 包去掉一切 B站 痕迹
- 去掉 Toy SDK、关注复活（follow.js）；cloud.js 换成空实现；标题页的「排行榜」按钮下掉
- 检查：所有文本文件里不能出现 B站 / bili / hdslb / toy-sdk
用法：python3 tools/build_store.py 版本号（先跑 build_toy.py 出 B站 包）"""
import os,sys,re,zipfile,shutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT);VER=sys.argv[1]
SRC=f"download/naiwa-survivor-bilibili-v{VER}.zip";assert os.path.exists(SRC),SRC
for plat in ("233","taptap"):
    D=f"/tmp/survivor_{plat}";shutil.rmtree(D,ignore_errors=True)
    with zipfile.ZipFile(SRC) as z:z.extractall(D)
    h=open(D+"/index.html",encoding="utf8").read()
    h=re.sub(r'<script (?:async |defer )?src="(https?:)?//s1\.hdslb\.com/bfs/seed/toy/app/sdk/toy-sdk\.js"></script>',"",h)
    h=re.sub(r'<script src="follow\.js[^"]*"></script>\n?',"",h);assert "follow.js" not in h
    h=re.sub(r'<script src="cloud\.js[^"]*"></script>\n?',"",h)
    h=re.sub(r'<script src="bili\.js[^"]*"></script>\n?',"",h);assert "bili.js" not in h
    if os.path.exists(D+"/art/zanshang.jpg"):os.remove(D+"/art/zanshang.jpg")
    v=open(D+"/v12.js",encoding="utf8").read();assert "const ZAN_ON=true;" in v;open(D+"/v12.js","w",encoding="utf8").write(v.replace("const ZAN_ON=true;","const ZAN_ON=false;"))
    for f in ("follow.js","cloud.js","bili.js"):
        if os.path.exists(D+"/"+f):os.remove(D+"/"+f)
    open(D+"/index.html","w",encoding="utf8").write(h)
    c=open(D+"/content.js",encoding="utf8").read().replace("奶蛙工作室 · B站 搜「奶蛙幸存者」","奶蛙工作室 · 搜「奶蛙幸存者」");open(D+"/content.js","w",encoding="utf8").write(c)
    u=open(D+"/ui.js",encoding="utf8").read()
    u=u.replace('<button class="pb f-dark sm" id="rk">排行榜</button>','')
    u=u.replace('s.querySelector("#rk").onclick=()=>{au();UI.rank(1)};','')
    u=u.replace("在 B站 里打开游戏，就能看到全服排行榜。","这个版本没有全服排行榜。")
    u=u.replace("/* ---------- B站 排行榜：","/* ---------- 排行榜：")
    open(D+"/ui.js","w",encoding="utf8").write(u)
    bad=[]
    for r,_,fs in os.walk(D):
        for f in fs:
            if f.endswith((".js",".css",".html")):
                s=open(os.path.join(r,f),encoding="utf8",errors="ignore").read()
                for w in re.findall(r"B站|bilibili|hdslb|toy-sdk|哔哩|BiliApp|UP 主",s):bad.append((f,w))
    assert not bad,bad
    out=f"download/naiwa-survivor-{plat}-v{VER}.zip"
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        for r,_,fs in os.walk(D):
            for f in fs:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
    print("ok",out,os.path.getsize(out)//1024,"KB")
