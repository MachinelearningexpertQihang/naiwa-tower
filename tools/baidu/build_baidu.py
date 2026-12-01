#!/usr/bin/env python3
"""百度 AI 大赛版打包：奶蛙之塔 / 奶蛙牌
用法：python3 build_baidu.py tower|pai
 - 从各自的 dist/（B站版的构建产物，里面没有 B站 SDK）复制一份到 baidu/out/<game>/
 - 图片全部转成独立的 png 文件（不内联、不用 webp），字体拆成独立的 woff2 文件
 - 去掉赞赏码图片，加上 baidu_overlay.js（去掉 B站 引导、底部 86px 安全区）
 - 打成 zip：index.html 在包根，文件名全是 ASCII，Deflate 压缩
"""
import os, re, sys, io, json, shutil, base64, zipfile, glob, hashlib
from PIL import Image
import imagequant

HERE = os.path.dirname(os.path.abspath(__file__))
G = sys.argv[1]
SRC = os.path.join(HERE, "dist", G)
VER = re.search(r'const VER="([^"]+)"', open(os.path.join(SRC, "game.js"), encoding="utf8").read()).group(1)
OUT = os.path.join(HERE, "out", G)
NAME = {"tower": "naiwa-tower", "pai": "naiwa-pai"}[G]

def png_bytes(im):
    im = im.convert("RGBA")
    try: q = imagequant.quantize_pil_image(im, dithering_level=1.0, max_colors=256, min_quality=60, max_quality=95)
    except RuntimeError: q = im  # 颜色太多量化不下来：存普通 PNG
    b = io.BytesIO(); q.save(b, "PNG", optimize=True); return b.getvalue()

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT)
for f in glob.glob(os.path.join(OUT, "**", "zanshang*"), recursive=True): os.remove(f)
idx = os.path.join(OUT, "index.html"); h = open(idx, encoding="utf8").read()
assert "toy-sdk" not in h, "dist 里不该有 B站 SDK"

if G == "tower":
    # 1) 图片：img0..20.js 里的 data URI → img/<key>.png，换成一个只有路径的 imgmap.js
    os.makedirs(os.path.join(OUT, "img"), exist_ok=True)
    mp = {}
    for f in sorted([p for p in glob.glob(os.path.join(OUT, "img*.js")) if re.search(r"img(\d+|_\w+)\.js$", p)], key=lambda p: (0,int(re.search(r"img(\d+)\.js$", p).group(1))) if re.search(r"img(\d+)\.js$", p) else (1,p)):
        s = open(f, encoding="utf8").read()
        for k, mime, b in re.findall(r'"([\w-]+)":"data:(image/[a-z+]+);base64,([A-Za-z0-9+/=]+)"', s):
            name = re.sub(r"[^a-z0-9_-]", "_", k.lower())
            if name in mp.values() and mp.get(k) != "img/%s.png" % name: name += "_" + hashlib.md5(k.encode()).hexdigest()[:4]
            open(os.path.join(OUT, "img", name + ".png"), "wb").write(png_bytes(Image.open(io.BytesIO(base64.b64decode(b)))))
            mp[k] = "img/%s.png" % name
        os.remove(f)
    open(os.path.join(OUT, "imgmap.js"), "w", encoding="utf8").write("window.__NWT_IMG=Object.assign(window.__NWT_IMG||{}," + json.dumps(mp, ensure_ascii=True) + ");")
    h = re.sub(r'<script src="img0\.js\?v=[^"]*"></script>', '<script src="imgmap.js?v=%s"></script>' % VER, h)
    h = re.sub(r'<script src="img\d+\.js\?v=[^"]*"></script>\s*', "", h)
    h = re.sub(r'<script src="img_\w+\.js\?v=[^"]*"></script>\s*', "", h)
    # 2) 字体：font*.css 里的 base64 woff2 → fonts/*.woff2
    os.makedirs(os.path.join(OUT, "fonts"), exist_ok=True); n = [0]
    for f in glob.glob(os.path.join(OUT, "font*.css")):
        s = open(f, encoding="utf8").read()
        def rep(m):
            n[0] += 1; fn = "fonts/f%03d.woff2" % n[0]
            open(os.path.join(OUT, fn), "wb").write(base64.b64decode(m.group(1))); return "url(%s)" % fn
        s = re.sub(r"url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)", rep, s)
        open(f, "w", encoding="utf8").write(s)
    # 3) 一个局部变量叫 tt，会被误判成别家小程序的 API，改个名字
    gp = os.path.join(OUT, "game.js"); s = open(gp, encoding="utf8").read()
    s = s.replace("const tt=B.alive().filter(isTaunt);if(!tt.length)", "const tnt=B.alive().filter(isTaunt);if(!tnt.length)").replace("${tt[0].n}", "${tnt[0].n}").replace("tt.forEach(x=>{const el=enEl(x)", "tnt.forEach(x=>{const el=enEl(x)")
    open(gp, "w", encoding="utf8").write(s)
else:
    # 奶蛙牌：img/*.webp → img/*.png
    for f in glob.glob(os.path.join(OUT, "img", "*.webp")):
        open(f[:-5] + ".png", "wb").write(png_bytes(Image.open(f))); os.remove(f)
    gp = os.path.join(OUT, "game.js"); s = open(gp, encoding="utf8").read()
    assert 'const IMG=k=>"img/"+k+".webp"' in s
    s = s.replace('const IMG=k=>"img/"+k+".webp"', 'const IMG=k=>"img/"+k+".png"')
    open(gp, "w", encoding="utf8").write(s)
    for f in glob.glob(os.path.join(OUT, "*.js")) + glob.glob(os.path.join(OUT, "*.css")):
        t = open(f, encoding="utf8").read()
        if ".webp" in t: print("  注意：还有 .webp 引用", f)

# 百度补丁放最后加载
shutil.copy(os.path.join(HERE, "baidu_overlay.js"), os.path.join(OUT, "baidu.js"))
h = h.replace("</body>", '<script src="baidu.js?v=%s"></script>\n</body>' % VER) if "</body>" in h else h + '<script src="baidu.js?v=%s"></script>' % VER
open(idx, "w", encoding="utf8").write(h)

# 打 zip：压的是 OUT 里的文件，不是 OUT 文件夹
zp = os.path.join(HERE, "%s-baidu-v%s.zip" % (NAME, VER))
if os.path.exists(zp): os.remove(zp)
with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
    for dp, dn, fn in os.walk(OUT):
        dn.sort()
        for f in sorted(fn):
            if f.startswith(".") or f.endswith((".md", ".txt", ".py")): continue
            full = os.path.join(dp, f); rel = os.path.relpath(full, OUT)
            assert all(ord(c) < 128 for c in rel), rel
            z.write(full, rel)
print("ok", zp, os.path.getsize(zp) // 1024, "KB")
