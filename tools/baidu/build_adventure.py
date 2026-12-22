#!/usr/bin/env python3
"""奶蛙冒险队 · 百度 AI 大赛包。用法：python3 build_adventure.py
从 /home/claude/naiwa-adventure 源码出发：
 - 去掉 B站 SDK、关注门、云存档、排行榜；全服讨伐改成自己打的「每周讨伐」
 - webp → png；音效从 sx.js 的 base64 拆成独立 mp3（内联超过 1MB 过不了自检），用到前后台慢慢读
 - 全面屏：背景铺满，顶部让出灵动岛 + 返回键那一行，按钮和要看的字离底部至少 86px（window.SAFE → game.js 的 SAT/SAB，CSS 的 --sat/--sab）
"""
import os,re,io,json,base64,glob,shutil,zipfile,subprocess
from PIL import Image
import imagequant
HERE=os.path.dirname(os.path.abspath(__file__));SRC="/home/claude/naiwa-adventure";OUT=HERE+"/out/adventure"
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT+"/img");os.makedirs(OUT+"/sfx")
rd=lambda p:open(p,encoding="utf8").read()
def wr(n,s):open(OUT+"/"+n,"w",encoding="utf8").write(s)
F={n:rd(SRC+"/"+n) for n in["index.html","style.css","audio.js","lore.js","data.js","data2.js","game.js","meta.js","pinball.js","guide.js","feats.js","mail.js"]}
def sub(n,a,b,c=1):
    assert F[n].count(a)==c,(n,a[:70],F[n].count(a));F[n]=F[n].replace(a,b)
def cut(n,a,z,b):
    s=F[n];i=s.index(a);j=s.index(z,i);F[n]=s[:i]+b+s[j:]
VER=re.search(r'VER="([\d.]+)"',F["game.js"])[1]
sub("mail.js",'"<b>在 B站 里也被拦住</b>：明明在 B站 打开，还提示「请到 B站 里玩」，已经修好。",',"");sub("mail.js","急着修了两个问题","急着修了一个问题")
assert "const TEST=0" in F["meta.js"]
# ---- 图 ----
for f in glob.glob(SRC+"/img/*.webp"):
    im=Image.open(f).convert("RGBA")
    try:q=imagequant.quantize_pil_image(im,dithering_level=1.0,max_colors=256,min_quality=65,max_quality=95)
    except RuntimeError:q=im
    q.save(OUT+"/img/"+os.path.basename(f)[:-5]+".png")
shutil.copytree(SRC+"/bg",OUT+"/bg")
for n in F:F[n]=F[n].replace(".webp",".png")
# ---- 音效 ----
raw=rd(SRC+"/sx.js");sx=json.loads(raw[raw.index("{"):raw.rindex("}")+1]);names=[]
for k,v in sx.items():
    f=k.replace("/","-");open(OUT+"/sfx/"+f+".mp3","wb").write(base64.b64decode(v));names.append(k)
wr("sound.js","""/* 音效文件：打开后在后台分批读，声音引擎建好就解码 */
(function(){var N=%s,raw={},wait=[];
function got(k){wait=wait.filter(function(w){if(w.k!==k)return true;dec(w.c,w.b,k);return false})}
function dec(c,b,k){try{c.decodeAudioData(raw[k].slice(0),function(x){b[k]=x},function(){})}catch(e){}}
window.AV_FILES=function(c,b){wait=[];N.forEach(function(k){if(raw[k])dec(c,b,k);else wait.push({c:c,b:b,k:k})})};
var q=N.slice();function next(){var k=q.shift();if(!k)return;var r=new XMLHttpRequest();r.open("GET","./sfx/"+k.replace("/","-")+".mp3");r.responseType="arraybuffer";
 r.onload=function(){if(r.response&&r.response.byteLength){raw[k]=r.response;got(k)}next()};r.onerror=next;r.send()}
window.addEventListener("load",function(){for(var i=0;i<6;i++)next()})})();
"""%json.dumps(names))
# ---- 页面 ----
sub("index.html",'<script src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>\n',"")
sub("index.html",'<script src="bili.js"></script><script src="follow.js"></script><script src="sx.js"></script>','<script src="sound.js"></script>')
sub("index.html",'<script src="zan.js"></script>',"");sub("index.html",'<button id="hZ" hidden>赞赏</button>',"");sub("index.html",'<button id="hR">排行榜</button>',"")
i=F["mail.js"].index("/* 排行榜：");j=F["mail.js"].index("/* 从主页打开的面板");F["mail.js"]=F["mail.js"][:i]+F["mail.js"][j:]
sub("mail.js",'$("#hR").onclick=()=>{click();drawRank()};',"");F["mail.js"]=F["mail.js"].replace("信箱和排行榜也都放在主页","信箱也放在主页").replace(" + 排行榜（1.0.1）","")
sub("index.html",'<link rel="stylesheet" href="style.css">','<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="safe.css">\n<script src="safe.js"></script>')
sub("index.html","全服讨伐","每周讨伐",2)
wr("safe.js","""/* 全面屏安全区：顶部让出状态栏/灵动岛和右上角返回键那一行，底部 86px 内不放按钮和要看的字；背景照样铺满 */
(function(){var touch=false;try{touch=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window)}catch(e){}
function inset(){try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden";document.documentElement.appendChild(p);var h=p.getBoundingClientRect().height||0;p.remove();return h}catch(e){return 0}}
window.SAFE=function(){var t=touch?Math.round(Math.max(inset(),innerHeight<720?20:44)+44):8,R=document.documentElement.style;R.setProperty("--sat",t+"px");R.setProperty("--sab","66px");return{t:t,b:52}};SAFE()})();
""")
wr("safe.css","""#panel{padding-bottom:86px}#pin,#gacha{padding-bottom:86px}
.ov.dimbg:not(#panel),.end{padding-top:var(--sat);padding-bottom:86px}
.ver{bottom:auto;top:calc(var(--sat) - 20px);right:auto;left:16px}
#toast{bottom:190px}
#nodes{margin-top:16px}
@media (max-height:760px){.card .bossc{padding:6px 12px}.card .bossc img{height:66px;width:auto}#cRec{display:none}.big .pt{width:62px;height:62px}.nd.big em{position:absolute;left:100%;top:22px;margin-left:6px}.card{padding:14px 16px}.card .ke{display:none}.card h3{margin-top:8px}.card{height:100%;padding-bottom:70px}.card #go{position:fixed;left:50%;bottom:96px;margin:0 0 0 -70px;width:140px;padding:0;min-height:46px}}
""")
# ---- 联网的东西 ----
cut("meta.js","async function upload(){","/* 合并：","async function upload(){}\n")
cut("meta.js","const waitToy=","vol();$(\".ver\")" if 0 else "const tmo=","")
cut("meta.js","async function cloudLoad(){","const cloudTxt=","async function cloudLoad(){CLOUD=\"off\"}\n")
cut("meta.js","const cloudTxt=","function drawCloud","const cloudTxt=()=>\"存在这台手机上\";\n")
F["meta.js"]=re.sub(r"/\* 云存档：.*?\*/","/* 存档只存在这台手机 */",F["meta.js"],count=1)
F["meta.js"]=re.sub(r"/\* 0\.2\.1 关注门.*?\*/\n","",F["meta.js"],count=1)
cut("meta.js",'$("#go").onclick=','\n','$("#go").onclick=()=>{click();goPlay()};')
cut("meta.js","async function submit(","const rankH=","function submit(){}\n");cut("meta.js","const rankH=","async function drawWeek","")
F["meta.js"]=F["meta.js"].replace("每周全服讨伐","每周讨伐").replace("全服讨伐","每周讨伐")
sub("meta.js","tot=L&&L.length?L.reduce((s,r)=>s+r.score,0):0,","tot=0,")
cut("meta.js"," <h3>全服一起打了","<h3>我这周打了"," ");cut("meta.js","<h3>这周出力最多的人</h3>","`);","")
sub("meta.js","这周大家一起打它","这周的讨伐首领")
cut("meta.js"," if(L===undefined){const r=await rank(","\n","}")
cut("meta.js",'<div class="tabs"><button class="${tab?"":"on"}">无尽榜',"`);","")
cut("meta.js",'document.querySelectorAll(".tabs button").forEach((b,i)=>b.onclick=()=>{click();openEndless(i)})',"\n","}")
cut("meta.js",'<div class="up"><div><b>云存档</b>',"${TEST?",'<div class="up"><div><b>存档</b><p>自动存在这台手机上</p></div></div>')
cut("meta.js",'$("#cSync").onclick=',"if(TEST)","")
F["meta.js"]=F["meta.js"].replace("每周讨伐、无尽、设置","每周讨伐、无尽、设置").replace("，全服进度 = 榜上前 100 名加起来","").replace("交到 2 号榜","算奖励")
i=F["meta.js"].index('${TEST?`');j=F["meta.js"].index('`:""}<div class="up"><div><b>震动</b>',i);F["meta.js"]=F["meta.js"][:i]+F["meta.js"][j+5:]
F["meta.js"]=re.sub(r"\n /\* 0\.2\.1 的试玩.*?\*/","",F["meta.js"])
i=F["meta.js"].index('if(TEST)$("#give")');j=F["meta.js"].index("\n",i);F["meta.js"]=F["meta.js"][:i]+"}"+F["meta.js"][j:]
F["meta.js"]=re.sub(r"const TEST=0;.*","const TEST=0;",F["meta.js"]).replace("：云存档读完才能领，领完立刻上云","")
sub("meta.js",'if(CLOUD==="wait")return toast("云存档还在读，等几秒再领");',"");sub("meta.js",'if(CLOUD==="wait")return toast("云存档还在读，等几秒");',"")
F["game.js"]=re.sub(r"/\* 安全区：.*?\*/","/* 安全区：顶部、底部让出多少 */",F["game.js"])
cut("meta.js",'<div class="up"><div><b>震动</b>','<p class="cnt" id="pk">',"")
sub("game.js","try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}","")
sub("data2.js","次全服讨伐","次每周讨伐")
i=F["style.css"].index("/* 只能在 B站 里玩 */");j=F["style.css"].index("text-decoration:none}\n",i)+len("text-decoration:none}\n");F["style.css"]=F["style.css"][:i]+F["style.css"][j:]
F["mail.js"]=F["mail.js"].replace('if(CLOUD==="wait")return toast("云存档还在读，等几秒再领");',"").replace("；合并只往前走，换手机不会重复领","")
for n in F:wr(n,F[n])
for n in list(F)+["sound.js","safe.js"]:
    if n.endswith(".js"):subprocess.run(["node","--check",OUT+"/"+n],check=True)
# ---- 检查 ----
for n in os.listdir(OUT):
    if n.endswith((".js",".css",".html")):
        s=rd(OUT+"/"+n)
        for w in("B站","b站","哔哩","bilibili","hdslb","toy","Toy","赞赏","投币","三连","UP 主","主播","关注","全服","排行","云存档","云端",".webp","FOLLOW","试玩"):
            for m in re.finditer(re.escape(w),s):print("  !!",n,w,s[max(0,m.start()-30):m.end()+30].replace("\n"," "))
zp=f"{HERE}/naiwa-adventure-baidu-v{VER}.zip"
if os.path.exists(zp):os.remove(zp)
with zipfile.ZipFile(zp,"w",zipfile.ZIP_DEFLATED) as z:
    for dp,dn,fn in os.walk(OUT):
        dn.sort()
        for f in sorted(fn):
            full=os.path.join(dp,f);rel=os.path.relpath(full,OUT);assert rel.isascii(),rel;z.write(full,rel)
print("ok",zp,os.path.getsize(zp)//1024,"KB")
