import re
def go(s):
    U='ui.js';P='pages.js';s.cut('core.js','const CL={','/* ---------- 声音','const CL={dirty:0,init(){},up(){}};\n')
    s.cut(P,'const LET=[','const LOCK=','const LET=[{id:"b1",t:"奶蛙网球开场了",d:"开张",g:1,b:[["怎么打","竖着快划是挥拍，左右拖是跑位，轻点挑高球。看准圈合上的那一下再划。"],["世界巡回赛","20 场，四档难度，一路打进世界锦标赛。"],["网球级别测试","打 12 分，测出你是几级，最低 1.0，最高 7.0。"],["体力槽","勉强救球很费力，连着救到第四次就会累趴，狂点屏幕能快点爬起来。"],["影子对战","录下你的打法，再跟自己的影子打一场。"],["自由捏脸","颜色、眼睛、嘴巴、体型、头饰、球拍都能改。"]],e:"上场吧。"}];\n')
    s.sub(U,'<button id="nZan">赞赏</button><button id="nUp">主页</button>','');s.sub(U,'on("#nZan",()=>this.zan());','');s.cut(U,'on("#nUp"',';else toast("去 B站 搜「奶蛙工作室」")});'if';else toast("去 B站 搜「奶蛙工作室」")});' in s.F[U] else 'else toast("去 B站 搜「奶蛙工作室」")})','',True)
    s.sub(U,'<button id="nRank">排行</button>','');s.sub(U,'on("#nRank",()=>this.rank());','');s.sub(U,'if(SHD.inv&&!SHD.inv.seen){SHD.inv.seen=1;SHD.inv.bad?toast("这个影子链接坏了，让朋友重发一次"):this.invite(SHD.inv)}','')
    s.sub(U,'<span>跟朋友比</span>','<span>跟自己打</span>');s.cut(U,'<div class="hp"><p><b>1 你先打一局</b>','</div>','<div class="hp"><p><b>1 你先打一局</b>游戏记住你的打法和长相</p><p><b>2 做成影子</b>打法跟你一模一样</p><p><b>3 跟影子打</b>赢了自己，再录一个更强的</p></div>',True)
    s.sub(U,'把上次的影子再发一次','跟上次的影子打');s.cut(U,' async shSend(',' shEnd(w){',' shSend(code){const d=SHD.dec(code);this.pop(`<h2>你的影子好了</h2><p class="gf">${SHD.say(d.s).join("　")}</p><p>它的打法跟你刚才一样</p><button class="go" id="a">跟它打一场</button><button id="b">回主页</button>`);$("#a").onclick=()=>{SFX.ui();this.invite(d)};$("#b").onclick=()=>{SFX.ui();this.home()}},\n')
    s.cut(U,'invite(d){','<div class="fcs">','invite(d){const t=SHD.say(d.s);SHD.foe(d);this.pop(`<h2>你的影子</h2><p>打法和你上次一样</p>')
    for f in(U,'hud.js'):
        for a,b in(('把你的影子发回去，让他来报仇','换个新影子，下次更难打'),('把你的影子发回去，让他也尝尝','被自己打败了'),('把我的影子发回去','用这局做个新影子')):s.F[f]=s.F[f].replace(a,b)
    s.cut(U,'if(free||!window.GATE_)return f();','})}','return f()}',True)
    s.cut(P,' async rank(b=4){',' mail(){','');t=s.F[P];i=t.index(' zan(){');s.F[P]=t[:i].rstrip().rstrip(',')+'});\n'
    s.sub('level.js',',c:["级别榜",()=>{$("#pop").className="";G.on=0;this.rank(4)}]','')
    t=s.F['shadow.js'];i=t.index('name:"",async me(){');j=t.index('return o})();',i);s.F['shadow.js']=t[:i]+'async me(){return"你的影子"}};'+t[j:]
