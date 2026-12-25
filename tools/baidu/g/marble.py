def go(s):
    s.cut('core.js','/* 云存档切块','const CL=','');s.cut('core.js','const CL={',' bs:{},sb:null','const CL={st:"none",dirty:0,init(){},up(){return this.sub()},\n')
    s.cut('ui.js','const LET=[','const UI=','const LET=[{id:"b1",t:"奶蛙弹珠赛跑",d:"开张",b:[["十二颗弹珠","一起从浮岛上滚下来，谁先冲过终点谁第一。撞人、掉坑、挨大锤都是真的在撞。"],["每天送弹珠","一颗猜一场，猜中按赔率给金币，弹珠还你。"],["赛道随机拼","十种机关，一场抽七种。八套场景，八种天气。"],["游戏币","只在游戏里用，不能充值，也不能提现。"]],e:"祝你猜得准。",g:500}];\n')
    s.sub('ui.js','<button id="nZan">赞赏</button><button id="nUp">主页</button>','');s.sub('ui.js','${this.coinBar()}','');s.sub('ui.js','<b>排行榜</b>','<b>高手榜</b>');s.sub('ui.js','弹珠榜前十二名能打','跟十一位高手打')
    s.sub('ui.js','if($("#nCo"))$("#nCo").onclick=goCoin;','',0)
    s.sub('ui.js','this.on("#nZan",()=>this.zan());','');s.cut('ui.js',',this.on("#nUp"' if ',this.on("#nUp"' in s.F['ui.js'] else 'this.on("#nUp"','})},','},',True)
    s.cut('ui.js',' /* 投币到账后','canUp(){',' ');t=s.F['ui.js'];i=t.index(' zan(){');s.F['ui.js']=t[:i].rstrip().rstrip(',')+'};\n'
    s.sub('ui.js','<b>${this.full()?"先回去":"投币换 3 颗"}</b></button>`;return this.full()?this.on("#bs",()=>this.home()):$("#bs").onclick=goCoin}','<b>先回去</b></button>`;return this.on("#bs",()=>this.home())}')
    s.cut('ui.js','<div class="cb"><p><b>给宣传片加油','<div class="sk">','');s.rx('ui.js',r'\$\("#cg"\)\.onclick=goCoin;?','')
    s.cut('core.js','/* 去投币：先查','/* 我的弹珠变了','');s.cut('core.js','/* 宣传片的投币和收藏','const PV=','');s.sub('core.js','const PV="BV16BStz9ErC",CV=PV,CMAX=2,FAV=2','const CMAX=2,FAV=2')
    s.cut('more.js','av=x=>','Object.assign(UI','av=x=>hd(x.k||"me");\n');s.sub('more.js','if(!window.toy||!toy.getRankList){L.innerHTML=\'<p class="wmsg">在 B站 里才看得到榜</p>\';return set("现在打不了","在 B站 里打开才行")}'.replace('window.toy','window.BX').replace('toy.','BX.'),'')
    s.sub('more.js','+(this.full()?"":"。点这里投币换"),this.full()?0:goCoin)',',0)');s.sub('more.js','if(!window.BX||!BX.getRankList)return msg("在 B站 里才看得到排行榜");','');s.sub('more.js','this.top("排行榜")','this.top("高手榜")')
    s.sub('more.js','k:sk[(j<i?j:j-1)%sk.length],nick','k:x.k||sk[(j<i?j:j-1)%sk.length],nick')
    for a,b in [('还没有人上榜，第一名等你来拿','这儿还空着'),('还没有人上榜','这儿还空着'),('对手是榜上这些人','对手就是上面这些'),('大乱斗前三名才上榜','大乱斗前三名')]:s.F['more.js']=s.F['more.js'].replace(a,b)
    s.F['more.js']=s.F['more.js'].replace('${PER.map(([k,t])=>`<button data-p="${k}" class="${k===p?"on":""}">${t}</button>`).join("")}','')
    s.F['ui.js']=s.F['ui.js'].replace('if(!UI.full())','if(0)')
    s.bx('''window.BX=BXM("mb-top",b=>{const A=[24,20,17,14,12,10,8,7,5,4,3],C=[4200,2800,1900,1500,1200,1000,800,650,500,400,300];return RIV.map((k,i)=>[NAME[k],b===1?B1+A[i]:b===2?(i<9?(3-(i/3|0))*1e6+(12-i%3)*1000:0):C[(i*3)%11],k]).filter(x=>x[1]>0)});''','core.js')
    s.sky=1
    s.allow=['三连中']
