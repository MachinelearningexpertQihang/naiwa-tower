def go(s):
    I='index.html';s.sub(I,'data-m="rank">排行榜<','data-m="rank">高手榜<');s.sub(I,'<button class="bt" data-m="zan">赞赏</button>','');s.sub(I,'<script src="sx.js" async>','<script src="sx.js">')
    s.cut('app.js','/* ---------- 云存档（0.4','const sent={};','let CLD="off",dirty=0;const tmo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(1),ms))]),waitBx=async()=>window.BX;\nfunction save(){if(playing)S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}\nconst up=async()=>true;\n')
    s.sub('app.js','if(S.max>=8&&!S.pass&&window.GATE_&&S.run.s>=8)','if(0)');s.cut('app.js','GATE_({title:','else go()}','go();else go()}',True);s.sub('app.js','&&(S.pass||S.max<8||!window.GATE_)','')
    s.sub('app.js','["gift","供奉"],','');s.sub('app.js',',["home","主页"]',',["home","回首页"]');s.sub('app.js',',["zan","赞赏"],["cloud","存档"]','')
    s.cut('app.js','const MAILS=[','const es=','const MAILS=[{id:"b1",t:"砍树也能修仙",d:"开张",g:800,b:["一把木斧，一棵砍不完的树。砍着砍着就升阶了。","七件法宝里同一行的越多，阵越大；七件凑齐，收益翻着倍涨。","「更多」里有<b>今日</b>三件小事和<b>成就</b>，做完记得领灵木。","挂着不碰也会自己砍，关掉就停。"]}];\n')
    s.sub('app.js','''<img referrerpolicy="no-referrer" src="${es(a).replace(/^\\/\\//,"https://")}" alt="">''','''<img src="${"img/f_"+(a||"nw")+".png"}" class="px" alt="">''')
    s.cut('app.js','const GV=[','const MENU=','');s.sub('app.js','panel("排行榜"','panel("高手榜"');s.cut('app.js',' async gift(){',' bag(R=','');s.cut('app.js',' zan(){',' map(){','')
    s.rx('app.js',r'找同境的玩家打一场，照他的最高战力算，他不用在线。每人每天能赢一次。打赢排在你前面的人，你在战力榜上就站到他前一位。排行榜上的人也能挑战。','找同境的修士打一场，每人每天能赢一次。打赢排在你前面的，你在战力榜上就站到他前一位。高手榜上的也能挑战。')
    s.sub('duel.js','if(!T||!T.getRankList){L.innerHTML="<p>在 B站 里打开才能看排行榜</p>";return}','');s.sub('duel.js','if(!T||!T.getRankList){L.innerHTML="<p>在 B站 里打开才能找到别的玩家</p>";return}','')
    s.sub('duel.js','还没有人上榜，你来当第一个','这儿还空着');s.sub('duel.js','我还没上榜','我还没排进来');s.sub('duel.js','的真玩家，照他的最高战力打，他不用在线。每人每天','的修士。每人每天');s.sub('duel.js','这个境界暂时还没有别的玩家上榜。','这个境界暂时没有别人。')
    s.F['app.js']=s.F['app.js'].replace('天骄榜上全是真玩家','天骄榜上一个比一个能打')
    s.bx('''window.BX=BXM("tx-top",b=>{const N0=["柴房老赵","挑水的阿竹","瘸腿剑客","药园小师妹","外门周胖子","抄经的和尚","守山门的老黄","赤阳观主","独臂刀客","荒星拾荒人","卖符的婆婆","青崖散人","听雨楼主","半截碑","三眼樵夫","无名钓叟","北斗弃徒","星云商会掌柜","断剑山人","睡了八百年的","白骨书生","藏经阁扫地的","天河摆渡人","紫薇洞主","龙骸看门人","提灯的","烂柯棋手","万界行脚商","不肯报名字的","太初遗民","上一个纪元的人","神国门房","砍过这棵树的人"],K=["dg","ct","ms","ck","hr","eg","m6","an"];return N0.map((n,i)=>{const s=1+i*3,c=[.6,1.5,3.2][i%3],p=N.stdAt(s)*c,k=K[i*5%8];return[n,b===4?Math.round(Math.log10(p)*1000)*200+s:b===1?s*100000+Math.min(99999,Math.round(Math.log10(p)*1000)):b===2?Math.round((Math.log10(c)+4)*1000)*200+s:b===3?1+(i*7%23):3+(i*i%97),k]})});''','app.js')
    s.allow=['天骄榜']
