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
    sub("index.html",'<button id="hZ" hidden>赞赏</button>','<button data-xz>赞赏</button><button data-xn>发笔记</button>');s.rm("zan.js")
    sub("mail.js",'"<b>在 B站 里也被拦住</b>：明明在 B站 打开，还提示「请到 B站 里玩」，已经修好。",',"");sub("mail.js","急着修了两个问题","急着修了一个问题")
    F["style.css"]+=CSS
    # ---- 联网的东西 ----
    F["meta.js"]=re.sub(r"/\* 0\.2\.1 关注门.*?\*/\n","",F["meta.js"],count=1)
    cut("meta.js",'$("#go").onclick=','\n','$("#go").onclick=()=>{click();goPlay()};')
    i=F["meta.js"].index('${TEST?`');j=F["meta.js"].index('`:""}<div class="up"><div><b>震动</b>',i);F["meta.js"]=F["meta.js"][:i]+F["meta.js"][j+5:]
    F["meta.js"]=re.sub(r"\n /\* 0\.2\.1 的试玩.*?\*/","",F["meta.js"])
    i=F["meta.js"].index('if(TEST)$("#give")');j=F["meta.js"].index("\n",i);F["meta.js"]=F["meta.js"][:i]+"}"+F["meta.js"][j:]
    F["meta.js"]=re.sub(r"const TEST=0;.*","const TEST=0;",F["meta.js"]).replace("：云存档读完才能领，领完立刻上云","")
    F["game.js"]=re.sub(r"/\* 安全区：.*?\*/","/* 安全区：顶部、底部让出多少 */",F["game.js"])
    cut("meta.js",'<div class="up"><div><b>震动</b>','<p class="cnt" id="pk">',"")
    sub("game.js","try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}","")
    i=F["style.css"].index("/* 只能在 B站 里玩 */");j=F["style.css"].index("text-decoration:none}\n",i)+len("text-decoration:none}\n");F["style.css"]=F["style.css"][:i]+F["style.css"][j:]

def go(s):
    s.F["index.html"]=s.F["index.html"].replace('<script src="safe.js"></script>','<script src="safe.js"></script><script src="safe2.js"></script>',1)
    s.F["safe2.js"]='document.documentElement.style.setProperty("--sab","66px");{const q=SAFE;window.SAFE=()=>({t:q().t||8,b:52})}'

def xhs(s):
    t=s.F['mail.js'];t,c=re.subn(r',?"<b>三连完还是进不去</b>：[^"]*"','',t);assert c==1;s.F['mail.js']=t
