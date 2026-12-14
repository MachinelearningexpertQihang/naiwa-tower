#!/usr/bin/env python3
"""百度 AI 大赛版打包（第二批）：数字门 gates / 推币机 pusher / 奶蛙卡牌铺 TCG unbox
用法：python3 build_baidu2.py gates|pusher|unbox
 - 卡牌铺从 233 包出发（已经没有 B站 痕迹、排行榜、关注门槛）；数字门、推币机从最新 B站 包出发，去掉 SDK / 关注 / 排行 / 赞赏 / 一切 B站 字样
 - webp 图片全部转成 png（百度推荐格式），代码里的引用一起改
 - 加 baidu_safe.js（最先加载：全面屏，顶部让出刘海和右上角返回键那一行）和 baidu.js（最后加载：运行时再扫一遍文字、藏掉排行/云存档/赞赏入口）
 - 打 zip：index.html 在包根，文件名全 ASCII，Deflate
"""
import os, re, sys, io, glob, shutil, zipfile
from PIL import Image
import imagequant
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, "/home/claude/p233")
import debili
G = sys.argv[1]
SRC = {"gates": "/home/claude/naiwa-gates/download/naiwa-gates-bilibili-toy-v1.6.1.zip",
       "pusher": "/home/claude/pusher3d/download/naiwa-pusher-bilibili-toy-v1.7.1.zip",
       "unbox": "/home/claude/p233/naiwa-cardshop-tcg-233-v2.3.0.zip"}[G]
NAME = {"gates": "naiwa-gates", "pusher": "naiwa-pusher", "unbox": "naiwa-cardshop-tcg"}[G]
VER = re.search(r"v([\d.]+)\.zip$", SRC).group(1)
OUT = os.path.join(HERE, "out", G)
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
with zipfile.ZipFile(SRC) as z:
    for n in z.namelist():
        if n.endswith("/"): continue
        p = os.path.join(OUT, n); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(z.read(n))
idx = os.path.join(OUT, "index.html")
rd = lambda p: open(p, encoding="utf8").read()
def wr(p, s): open(p, "w", encoding="utf8").write(s)
def sub(p, a, b, n=1):
    s = rd(p); assert s.count(a) >= n, (p, a[:60], s.count(a)); wr(p, s.replace(a, b))

# ---------- 1. 去掉 B站 ----------
if G in ("gates", "pusher"):
    h = rd(idx)
    h = re.sub(r'<script (?:async |defer )?src="(https?:)?//s1\.hdslb\.com/bfs/seed/toy/app/sdk/toy-sdk\.js"></script>\n?', "", h)
    for f in ("follow.js", "bili.js", "zan.js"):
        h = re.sub(r'<script src="%s[^"]*"></script>\n?' % re.escape(f), "", h)
        if os.path.exists(os.path.join(OUT, f)): os.remove(os.path.join(OUT, f))
    wr(idx, h)
    for f in glob.glob(os.path.join(OUT, "**", "zanshang*"), recursive=True): os.remove(f)
    if G == "pusher":
        ap = os.path.join(OUT, "app.js")
        sub(ap, '"<p>在 B站 里打开游戏，就能看到全服排行榜。</p>"', '"<p>排行榜暂未开放。</p>"')
        sub(ap, 'St("已读取 B站 云存档")', 'St("已读取存档")')
        sub(ap, "document.querySelector('script[src*=\"toy-sdk\"]')", "document.querySelector('script[src*=\"no-cloud-sdk\"]')")
    if G == "gates":
        # zan.js 删掉了：其他文件里对它的调用加个保护
        for p in glob.glob(os.path.join(OUT, "*.js")):
            s = rd(p)
            if "ZAN." in s or "Zan." in s: print("  注意：还在用赞赏模块", os.path.basename(p))
    left = debili.run(G, OUT)
    print("  B站 字样兜底替换：", left)
else:
    h = rd(idx); assert "toy-sdk" not in h and "follow.js" not in h

# ---------- 2. webp → png ----------
def png_bytes(im):
    im = im.convert("RGBA")
    try: q = imagequant.quantize_pil_image(im, dithering_level=1.0, max_colors=256, min_quality=65, max_quality=95)
    except RuntimeError: q = im
    b = io.BytesIO(); q.save(b, "PNG", optimize=True); return b.getvalue()
nw = 0
for f in glob.glob(os.path.join(OUT, "**", "*.webp"), recursive=True):
    open(f[:-5] + ".png", "wb").write(png_bytes(Image.open(f))); os.remove(f); nw += 1
for p in glob.glob(os.path.join(OUT, "**", "*"), recursive=True):
    if p.endswith((".js", ".css", ".html")):
        s = rd(p)
        if ".webp" in s: wr(p, s.replace(".webp", ".png"))
print("  webp→png", nw)

# ---------- 3. 卡牌铺：大的音色文件改成页面加载完再加载（首屏同步资源压到 2MB 以内） ----------
if G == "unbox":
    h = rd(idx)
    for f in ("vox.js", "sfx.js", "music.js"):
        h, n = re.subn(r'<script src="%s[^"]*"></script>' % re.escape(f), "", h); assert n == 1, f
    late = ('<script>addEventListener("load",function(){var L=["vox.js","sfx.js","music.js"],n=0;L.forEach(function(s){var e=document.createElement("script");e.src=s;'
            'e.onload=function(){if(++n===L.length&&window.AU&&AU.ctx){AU.smpOk=0;AU.smpLoad();AU.loadVox()}};document.body.appendChild(e)})})</script>')
    h = h.replace("</body>", late + "\n</body>", 1).replace("</head>", "<style>html,body{background:#1C1A17!important}</style>\n</head>", 1); wr(idx, h)

# ---------- 4. 百度补丁 ----------
shutil.copy(os.path.join(HERE, "baidu_safe.js"), os.path.join(OUT, "baidu_safe.js"))
shutil.copy(os.path.join(HERE, "baidu_overlay2.js"), os.path.join(OUT, "baidu.js"))
h = rd(idx)
h = re.sub(r"(<head[^>]*>)", r'\1\n<script src="baidu_safe.js"></script>', h, count=1)
h = h.replace("</body>", '<script src="baidu.js"></script>\n</body>', 1)
wr(idx, h)

# ---------- 5. 检查：一个 B站 / bilibili / 赞赏 都不剩 ----------
bad = []
for p in glob.glob(os.path.join(OUT, "**", "*"), recursive=True):
    if p.endswith((".js", ".css", ".html")) and True:
        s = rd(p)
        for w in ("B站", "bilibili", "hdslb", "toy-sdk", "赞赏"):
            if w in s: bad.append((os.path.relpath(p, OUT), w))
assert not bad, bad

zp = os.path.join(HERE, "%s-baidu-v%s.zip" % (NAME, VER))
if os.path.exists(zp): os.remove(zp)
with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
    for dp, dn, fn in os.walk(OUT):
        dn.sort()
        for f in sorted(fn):
            full = os.path.join(dp, f); rel = os.path.relpath(full, OUT)
            assert all(ord(c) < 128 for c in rel), rel
            z.write(full, rel)
print("ok", zp, os.path.getsize(zp) // 1024, "KB")
