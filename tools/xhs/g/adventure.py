import re
CSS="""#panel{padding-bottom:86px}#pin,#gacha{padding-bottom:86px}
.ov.dimbg:not(#panel),.end{padding-top:var(--sat);padding-bottom:86px}
.ver{bottom:auto;top:calc(var(--sat) - 20px);right:auto;left:16px}
#toast{bottom:190px}
#nodes{margin-top:16px}
@media (max-height:760px){.card .bossc{padding:6px 12px}.card .bossc img{height:66px;width:auto}#cRec{display:none}.big .pt{width:62px;height:62px}.nd.big em{position:absolute;left:100%;top:22px;margin-left:6px}.card{padding:14px 16px}.card .ke{display:none}.card h3{margin-top:8px}.card{height:100%;padding-bottom:70px}.card #go{position:fixed;left:50%;bottom:96px;margin:0 0 0 -70px;width:140px;padding:0;min-height:46px}}
"""
def pre(s):
    F=s.F;sub=s.sub;cut=s.cut
    sub("index.html",'<button id="hZ" hidden>赞赏</button>',"");s.rm("zan.js")
    sub("mail.js",'"<b>在 B站 里也被拦住</b>：明明在 B站 打开，还提示「请到 B站 里玩」，已经修好。",',"");sub("mail.js","急着修了两个问题","急着修了一个问题")
    sub("index.html",'<button id="hR">排行榜</button>',"")
    i=F["mail.js"].index("/* 排行榜：");j=F["mail.js"].index("/* 从主页打开的面板");F["mail.js"]=F["mail.js"][:i]+F["mail.js"][j:]
    sub("mail.js",'$("#hR").onclick=()=>{click();drawRank()};',"");F["mail.js"]=F["mail.js"].replace("信箱和排行榜也都放在主页","信箱也放在主页").replace(" + 排行榜（1.0.1）","")
    sub("index.html","全服讨伐","每周讨伐",2)
    F["style.css"]+=CSS
    # ---- 联网的东西 ----
    cut("meta.js","async function upload(now){","/* 合并：","async function upload(){}\n")
    cut("meta.js","const waitToy=","vol();$(\".ver\")" if 0 else "const tmo=","")
    cut("meta.js","async function cloudLoad(){","const cloudTxt=","async function cloudLoad(){CLOUD=\"off\"}\n")
    cut("meta.js","const cloudTxt=","function drawCloud","const cloudTxt=()=>\"存在这台手机上\";\n")
    F["meta.js"]=re.sub(r"/\* 云存档：.*?\*/","/* 存档只存在这台手机 */",F["meta.js"],count=1)
    F["meta.js"]=re.sub(r"/\* 0\.2\.1 关注门.*?\*/\n","",F["meta.js"],count=1)
    cut("meta.js",'$("#go").onclick=','\n','$("#go").onclick=()=>{click();goPlay()};')
    F["meta.js"]=re.sub(r"\nasync function pushSc\(\)\{[^\n]*\n(?: [^\n]*\n)*","\nfunction pushSc(){}\n",F["meta.js"],count=1);cut("meta.js","async function rank(","const rankH=","");cut("meta.js","const rankH=","async function drawWeek","")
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

def go(s):
    s.F["index.html"]=s.F["index.html"].replace('<script src="safe.js"></script>','<script src="safe.js"></script><script src="safe2.js"></script>',1)
    s.F["safe2.js"]='document.documentElement.style.setProperty("--sab","66px");{const q=SAFE;window.SAFE=()=>({t:q().t||8,b:52})}'
