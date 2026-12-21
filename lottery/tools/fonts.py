#!/usr/bin/env python3
"""从 fontsource 分片字体里挑出用到的字，再用 pyftsubset 只留这些字，写 fonts.css
用法：python3 tools/fonts.py /home/claude/fontsrc"""
import os,re,sys,glob,subprocess
SRC=sys.argv[1];ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
txt="".join(open(f,encoding="utf8").read() for f in glob.glob(os.path.join(ROOT,"*.js"))+glob.glob(os.path.join(ROOT,"*.html")))
need={ord(c) for c in txt if ord(c)>=0x2000}|set(range(0x20,0x7f))
tf=os.path.join(ROOT,"tools",".chars.txt");open(tf,"w",encoding="utf8").write("".join(chr(c) for c in sorted(need)))
def blocks(css):
    for m in re.finditer(r"@font-face\s*{([^}]*)}",css):
        b=m.group(1);u=re.search(r"unicode-range:\s*([^;]+);",b);f=re.search(r"url\(\./files/([^)]+\.woff2)\)",b)
        if not u or not f:continue
        rs=[]
        for part in u.group(1).split(","):
            part=part.strip().replace("U+","")
            if "?" in part:lo=int(part.replace("?","0"),16);hi=int(part.replace("?","f"),16)
            elif "-" in part:lo,hi=[int(x,16) for x in part.split("-")]
            else:lo=hi=int(part,16)
            rs.append((lo,hi))
        yield f.group(1),u.group(1).strip(),rs
out=[];os.makedirs(os.path.join(ROOT,"fonts"),exist_ok=True)
for f in glob.glob(os.path.join(ROOT,"fonts","*.woff2")):os.remove(f)
total=0
for fam,pkg,css,w in [("NW Brush","fontsource-zhi-mang-xing-5.3.0","400.css","400"),("NW Black","fontsource-noto-sans-sc-5.3.1","900.css","900")]:
    base=os.path.join(SRC,pkg,"package");cnt=0
    for fn,ur,rs in blocks(open(os.path.join(base,css),encoding="utf8").read()):
        if not any(lo<=c<=hi for c in need for lo,hi in rs):continue
        o=os.path.join(ROOT,"fonts",fn)
        subprocess.run(["pyftsubset",os.path.join(base,"files",fn),"--text-file="+tf,"--flavor=woff2","--output-file="+o,"--layout-features=*"],check=True)
        total+=os.path.getsize(o);cnt+=1
        out.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-display:block;font-weight:{w};src:url(fonts/{fn}) format('woff2');unicode-range:{ur}}}")
    print(fam,cnt,"分片")
open(os.path.join(ROOT,"fonts.css"),"w",encoding="utf8").write("/* 自动生成：tools/fonts.py。毛笔字 = 芒行体（Zhi Mang Xing），粗黑 = 思源黑体 Black（Noto Sans SC 900），都是 OFL */\n"+"\n".join(out)+"\n")
print("共",total//1024,"KB")
