def go(s):
    s.ori='landscape';s.rm('mic.js')
    n=s.F['net.js']
    s.cut('net.js','const CL={at:0,','/* 第一关免费','const CL={at:0,st:"on",say(){return"进度存在这台手机上"},got:null,take(){},init(){},async up(){if(SV.n>0)for(const[b,v]of[[1,rkPow()],[2,SV.best],[3,SV.pr+(SV.truck?1:0)]])if(v>0)BX.submitScore({board:b,score:v})}};\nsetInterval(()=>CL.up(),20000);\n')
    s.cut('net.js','/* 云存档切块','const CL=','');s.cut('net.js','const gate=','\n','const gate=ok=>ok();')
    s.cut('net.js','const LET=[{id:"m5"','{id:"m4"','const LET=[');s.sub('net.js','排行榜上的猫也能挑战了','高手榜上的猫也能挑战了');s.sub('net.js','排行榜和信箱挪到首页右上角，左下角写着云存档存好没有。','高手榜和信箱挪到首页右上角。');s.sub('net.js','把你的猫复制成一串字发给亲友，他就能跟它打一架。','高手榜上的猫都能挑战，赢了坐他的位子。')
    s.cut('net.js','function cloudPage()','function zan()','');s.cut('net.js','function zan()','const goUp','');s.cut('net.js','const goUp','\n','')
    s.sub('net.js','page("排行榜"','page("高手榜"');s.sub('net.js','${[["all","总榜"],["week","本周"]].map(([p,n])=>`<button data-k="p${p}" class="${p===RP?"on":""}"><em>${n}</em></button>`).join("")}','');s.sub('net.js','每人每天赢一次。','每只每天能赢一次。')
    s.sub('net.js','if(!window.toy||!toy.getRankList){L.innerHTML="<p>在 B站 里才看得到榜。</p>";return}' if 'window.toy' in s.F['net.js'] else 'if(!window.BX||!BX.getRankList){L.innerHTML="<p>在 B站 里才看得到榜。</p>";return}','');s.sub('net.js','还没有人上榜，你来当第一。','这儿还空着。')
    s.sub('net.js','b===1&&!(me&&me.ranked&&me.rank===x.rank)?','b===1&&!x.me?');s.sub('net.js','["六亲不认","跟亲友的猫打一架",()=>TT("duel")>=1,1]','["打出名堂","打赢 60 场",()=>SV.w>=60,1]');s.sub('net.js','在排行榜上赢下','在高手榜上赢下');s.cut('net.js','const wantLand=','300)}','',True)
    s.sub('game.js','!ROT&&window.BX&&h<520?84:0','!ROT&&h<520?100:0')
    s.sub('epic.js','tag:"榜上第 "','tag:"高手榜第 "');s.sub('fight.js','if(window.MIC&&MIC.on){','if(0){');s.rx('fight.js',r'mic=await MIC\.listen\(1\.3\)','mic=0')
    s.sub('ui.js','bt("rk","排行榜","sm")','bt("rk","高手榜","sm")');s.sub('ui.js','[["du","找亲友打"],["ah","成就",achNew()],["cl","云存档"],["mu",AU.mute?"开声音":"静音"],["mi",MIC.on?"对手机哈：开":"对手机哈：关"],["up","主页"],["zn","赞赏"]]','[["ah","成就",achNew()],["mu",AU.mute?"开声音":"静音"]]')
    s.sub('ui.js','if(k==="du")duel();','');s.sub('ui.js','if(k==="cl")cloudPage();if(k==="zn")zan();if(k==="up")goUp();','');s.sub('ui.js','if(k==="mi")MIC.toggle().then(morePage)','')
    s.cut('ui.js','function duel(){','\n','') if s.F['ui.js'].index('function duel(){')<s.F['ui.js'].rindex('\n') else None
    if 'function duel' in s.F['ui.js']:t=s.F['ui.js'];s.F['ui.js']=t[:t.index('function duel(){')]
    import re
    s.F['ui.js']=re.sub(r'const enc=\(.*?\n','',s.F['ui.js'],count=1,flags=re.S)
    t=s.F['ui.js'];i=t.index('function rename(cb){');j=t.index('app.append(e)',i);k=t.index('\n',j);print(t[j:k][:700])
    s.F['ui.js']=t[:i]+'''function rename(cb){const L=["哈基米","大橘","煤球","豆包","馒头","咪咪","虎子","奶糖","将军","铁蛋","年糕","大王"],e=document.createElement("div");e.className="ask";e.innerHTML=`<div class="pan"><h2>叫什么</h2><div class="nms">${L.map(n=>`<button data-n="${n}" class="${n===SV.name?"on":""}">${n}</button>`).join("")}</div></div>`;app.append(e);e.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{SV.name=b.dataset.n;save();e.remove();cb&&cb()})}'''+t[k:]
    s.F['style.css']+='.nms{display:grid;grid-template-columns:repeat(4,1fr);gap:.7em}.nms button{padding:.6em .3em;border-radius:.6em;background:#ffffff22;color:inherit;font:inherit;font-weight:900}.nms button.on{background:#ffd23f;color:#2a1a00}'
    s.cut('audio.js','const e=document.createElement("script");e.src="mus/','document.head.append(e)','end(null)',True)
    # 四首曲子的 js 直接写进页面：里面只剩文件名
    s.F['index.html']=s.F['index.html'].replace('<script src="audio.js">',''.join(f'<script src="mus/{m}.js"></script>' for m in('boss','fight','home','truck'))+'<script src="audio.js">');s.sub('audio.js','if(b)d.d="";','')
    s.bx('''window.BX=BXM("hajimi-top",b=>{const N=["豁嘴","三花太太","铁头","面馆老板","码头老黄","独眼","鱼摊大花","修车铺小黑","馒头","夜班保安","二楼的灰猫","煤球","理发店阿姨","快递站大橘","奶糖","瘦猴","老烟枪","胖墩","瓦片","雪球","冰箱后面那只","天桥下的","钉子","半截尾巴"],S=b===1?[3400,2900,2500,2200,1950,1700,1500,1320,1160,1010,880,770,670,580,500,430,370,320,275,235,200,170,140,115]:b===2?[40,34,30,27,24,22,20,18,16,14,13,12,11,10,9,8,7,6,5,4,3,2,2,1]:[115,114,108,100,92,84,76,70,63,57,51,45,40,35,30,26,22,18,15,12,9,6,4,2];return N.map((n,i)=>[n,S[i]])});''','net.js')
