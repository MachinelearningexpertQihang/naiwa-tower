def go(s):
    s.ori='landscape';U='ui.js';s.cut('core.js','const CL={','{const un=AU.unlock','const CL={dirty:0,init(){},up(){}};\n')
    s.cut(U,'function wantLand(){','\n','function wantLand(){}')
    s.cut(U,'const LET=[','const DF=','const LET=[{id:"b1",t:"大乱斗开打",d:"奶蛙工作室",b:["大乱斗没有血条，打得越惨飞得越远。每人三条命，头像旁边的红心就是还剩几条。","15 只奶蛙手感都不一样，挑一只顺手的多练练。红色的奶蛙大魔王，直接就能选。","技能放完要等一会儿才能再放，跳起来放不用等。","想再练一遍：设置，怎么玩，点「让异世界奶蛙带我练一遍」。"]}];\n')
    s.sub(U,'<button id="bO" class="lkd">${ICON.lock}<b>联机</b><span>之后上线</span></button>','');s.sub(U,'on("#bO",()=>this.lock());if(DU.inv&&!DU.inv.seen){DU.inv.seen=1;this.invite()}','');s.sub(U,'跟朋友隔空打一架','跟自己打一架')
    s.sub(U,'<button id="bR2">排行榜</button><button id="bZ">赞赏</button>','');s.sub(U,'on("#bR2",()=>this.rank());','');s.sub(U,'on("#bZ",()=>this.zan());','');s.cut(U,'if(free||!window.GATE_)return f();','})}','return f()}',True)
    s.cut(U,' zan(){',' set(){','');s.cut(U,' lock(){',' duel(){','')
    s.sub(U,'<b>做成你的影子</b><span>发给朋友，不用一起在线</span>','<b>做成你的影子</b><span>打法跟你一模一样</span>');s.sub(U,'<b>他跟影子打</b><span>打完把他的影子发回来</span>','<b>跟影子打</b><span>赢了再录个更强的</span>')
    s.cut(U,' invite(){','const s=DU.say(o.sh)',' invite(){const o=DU.inv;if(!o)return;');s.cut(U,'<h2>${o.n} 的影子来了</h2>','<div class="iv">','<h2>你的影子</h2>')
    s.sub(U,'L=await DU.link(o),nm=m==="sha"?DU.inv.n:""','L={},nm=""');s.sub(U,'w?`你打赢了 ${nm} 的影子！`:`${nm} 的影子赢了`','w?"你打赢了自己的影子！":"影子赢了"')
    s.sub(U,'m==="rec"?"发给朋友":"把我的影子发回去"','m==="rec"?"跟它打一架":"用这局做新影子"');s.cut(U,'onq("#a",()=>DU.send(L,','toast));','onq("#a",()=>{DU.inv=o;this.invite()});',True)
    s.sub(U,'`对战 ${o.n} 的影子`','"对战自己的影子"')
    t=s.F['duel.js'];i=t.index(' name:"",async me(){');j=t.index('DU.boot();',i)+10;s.F['duel.js']=t[:i]+' async me(){return"你的影子"}};\n'+t[j:]
