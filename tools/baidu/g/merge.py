import re
def go(s):
    for f in s.F:
        if f.endswith('.js'):s.F[f]=re.sub(r'/\*.*?\*/','',s.F[f],flags=re.S)
    s.bal('v10.js','const LETTERS=[','const LETTERS=[{id:"b1",t:"欢迎来到奶蛙挤挤乐",p:["左右拖动，爪子跟着你走；松手放下奶蛙。两只一样的碰到一起，就变成大一级的。","最大的是<b>奶蛙大魔王</b>，一共 14 级。中途会掉下<b>彩虹奶蛙</b>，碰到谁谁就升一级。","奶蛙过了红线，要停满 <b>3 秒</b>才会结束。卡住的时候记得按<b>摇一摇</b>。"]}];')
    s.F['index.html']=s.F['index.html'].replace('<script src="safe.js"></script>','<script src="safe.js"></script><script src="tb.js"></script>',1);s.F['tb.js']='function tb_(){var a=SAFE();document.documentElement.style.setProperty("--tb",(a.t?a.t-a.i:0)+"px")}tb_();addEventListener("resize",tb_);\n'
    G='game.js';V='v10.js';I='index.html'
    s.F[I]=s.F[I].replace('<button class="sub gold" id="oRank">🏆 排行榜</button>','').replace('<button class="sub" id="tZan">赞赏</button>','');s.cut(I,'<button id="tRank"','</button>','<small id="tTop" hidden></small>',True)
    s.cut(G,'else if(lv===1&&!SAVE.followed&&state==="play"','650)}','',True);s.cut(G,'if(SAVE.games>=1&&!SAVE.followed&&window.GATE_)','else go()}','go()}',True);s.cut(G,'if(this.gateAfter&&!SAVE.followed','no:()=>{}})}','',True)
    s.sub(G,'ok(){return !!(window.BX&&BX.getRankList&&BX.submitScore)}','ok(){return false}');s.cut(G,' async show(){modal("排行榜"','再试</p>`}}};',' show(){}};',True)
    s.sub(G,'$("#tRank").onclick=()=>{audio();LB.show()};$("#oRank").onclick=()=>{audio();LB.show()};','')
    s.cut(V,'async function topPreview()','再试</p>`}};','function topPreview(){}',True)
    s.cut(V,'function zan()','</div>`)}','',True);s.sub(V,'$("#tZan").onclick=()=>{audio();zan()};','');s.sub(V,'B站搜索 乔乔 奶蛙工作室 一起来挤奶蛙','奶蛙挤挤乐　一起来挤奶蛙');s.sub(V,'长按图片保存，发动态晒一晒～','截个图，晒一晒～')
    s.F[G]=re.sub(r'\btt\b(?=[.,;=)\]])','tgT',s.F[G]) if False else s.F[G].replace('.tt.set(','["tt"].set(')
    s.allow=['三连音']
