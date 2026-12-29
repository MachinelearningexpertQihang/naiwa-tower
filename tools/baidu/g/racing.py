import re,base64,cv2,numpy as np
def go(s):
    s.ori='portrait';U='ui.js';M='more.js';C='core.js'
    # 存档只在本机；榜 = 马场里的马，照当天那条赛道真跑几遍算出来的成绩
    s.cut(C,'const CL={st:"off"','/* 长相塞进分数末尾','const CL={st:"on",dirty:0,bs:{},init(){},async up(){},async sub(){}};\n')
    s.cut(C,'const CX={n:14','/* 存上云的那份','');s.cut(C,'const slim=','\n','')
    s.cut(C,'/* ---------- 三连送名马','const dayN=','')
    s.cut(C,'function gate(go){','\n','function gate(go){go()}')
    s.cut(U,'const LET=[{id:','];\n','const LET=[{id:"b1",t:"哈基米赛马开张了",d:"开张",b:[["横穿美国","从纽约跑到洛杉矶，24 站。每座城要过入围赛、突围赛、半决赛、决赛，决赛前三才拿到下一座城的入场券。"],["打法","上场前挑一种：领跑、跟风、匀速、后追、盯人、突袭。每种都有代价，得看你的马擅长什么。"],["骑手","骑手是小猫，32 种随便挑，衣服帽子自己搭。跑一场长一点经验，力量、敏捷、平衡、精神力自己加。"],["养马","每匹马每天有 3 次免费训练，跑多了会累、会饿，喂点干草和胡萝卜。一公一母能生小马。"],["运气","再强的马，每场也有三成以上看临场。冷门随时会赢。"],["日赛、周赛、月赛","日赛每天换一张图，进前三拿周赛资格，周赛进前三拿月赛资格。"],["金币","只在游戏里用，不能充值，也不能提现。"]],e:"先挑一匹顺眼的。",g:500}];\n',True)
    s.sub(U,'["nZan","赞赏","tea"],["nUp","主页","home"],','');s.sub(U,'this.on("#nZan",()=>this.zan());','');s.cut(U,'this.on("#nUp",','去 B站 搜「奶蛙工作室」")});'  if 0 else 'else toast("去 B站 搜「奶蛙工作室」")})','',True)
    s.sub(U,'${S.tri?"":this.triBar()}','');s.sub(U,'if($("#nTri"))$("#nTri").onclick=goTri;','');s.cut(U,' triBar(){',' newH(','')
    s.sub(U,'this.home();setTimeout(tri3,1200)','this.home()');t=s.F[U];i=t.index(' zan(){this.pop(');s.F[U]=t[:i].rstrip().rstrip(',')+'};\n'
    # 起名字：不能有输入框，改成挑
    s.cut(U,' rename(h,ok,first){','\n',''' rename(h,ok,first){const A=["追风","闪电","馒头","将军","乌龙","豆花","铁蛋","旋风","小满","花生","大吉","年糕","火箭","白糖","黑豆","踏浪","惊雷","可乐","拿铁","栗子","大黄","星星","飞鱼","如意"],B=A.filter(n=>n!==h.n).sort(()=>Math.random()-.5).slice(0,11);B.unshift(h.n);let c=0;const dr=()=>{this.pop(`<h2>${first?"叫什么名字":"改名字"}</h2><div class="nms">${B.map((n,i)=>`<button data-n="${i}" class="${i===c?"on":""}">${es(n)}</button>`).join("")}</div><button class="go" id="pa"><b>就叫${es(B[c])}</b></button>${first?"":'<button class="tx" id="pb">不改了</button>'}`);$$("[data-n]").forEach(e=>e.onclick=()=>{SF.pop();c=+e.dataset.n;dr()});$("#pa").onclick=()=>{h.n=B[c];relist();save();SF.pop();this.close();fit();ok()};if($("#pb"))$("#pb").onclick=()=>{this.close();fit()}};dr()},''')
    s.F['style.css']+='.nms{display:grid;grid-template-columns:repeat(3,1fr);gap:.7em;margin:.6em 0 1em}.bx .nms button,.nms button{padding:.55em .2em;border-radius:.7em;background:var(--pap2);color:var(--ink);font:900 1.7em "NW Black","PingFang SC",sans-serif;border:0;margin:0;width:auto}.nms button.on{background:#ffd23f}.lvl{display:flex;align-items:center;gap:.4em;margin:.5em 0 1em;font-size:1.6em}.lvl span{flex:none;width:3em}.lvl button{flex:1;height:1.9em;border:0;border-radius:.4em;background:var(--pap2);padding:0;margin:0}.lvl button.on{background:#e8953a}'
    # 音量拖条也算输入框：换成五格
    s.cut(U,' set(){this.pop(','\n',''' set(){const r=(k,n,v)=>`<div class="lvl"><span>${n}</span>${[0,.25,.5,.75,1].map(x=>`<button data-${k}="${x}" class="${x<=v+.01?"on":""}" aria-label="${n} ${x*100}"></button>`).join("")}</div>`,dr=()=>{this.pop(`<h2>设置</h2>${r("m","音乐",AU.bgVol)}${r("s","音效",AU.sfxVol)}<button id="h">怎么玩</button><button class="go" id="pa"><b>好了</b></button>`,"stg");$$("[data-m]").forEach(e=>e.onclick=()=>{AU.setVol(+e.dataset.m,null);if(!AU.bgOn&&AU.ctx)AU.bgmStart();dr()});$$("[data-s]").forEach(e=>e.onclick=()=>{AU.setVol(null,+e.dataset.s);SF.neigh(.7);dr()});$("#h").onclick=()=>{SF.ui();this.help()};$("#pa").onclick=()=>{SF.ui();this.close()}};dr()},''') if s.F[U].rstrip().endswith('};') and ' set(){this.pop(' in s.F[U] else None
    # 榜
    s.sub(M,'if(!window.toy||!toy.getRankList)return msg("在 B站 里才看得到别人的成绩。<br>没有榜也能跑，对手先用马场的马");' if 'window.toy' in s.F[M] else 'if(!window.BX||!BX.getRankList)return msg("在 B站 里才看得到别人的成绩。<br>没有榜也能跑，对手先用马场的马");','')
    s.sub(M,'if(!window.toy||!toy.getRankList)return msg("在 B站 里才看得到排行榜");' if 'window.toy' in s.F[M] else 'if(!window.BX||!BX.getRankList)return msg("在 B站 里才看得到排行榜");','')
    s.sub(M,'this.page("排行榜"','this.page("高手榜"');s.sub(U,'["nRank","排行","rank",0]','["nRank","高手榜","rank",0]')
    s.rx(M,r'const avt=x=>`<img[^\n]*\n','const avt=()=>"";\n')
    s.F[M]=s.F[M].replace('还没有人上榜，第一名等你来拿','这儿还空着').replace('排行榜、成就','榜、成就');s.F[C]=s.F[C].replace('我们的视频','')
    # 四首曲子的脚本直接写进页面，里面只剩文件名
    import glob,os
    L=sorted(os.path.basename(f) for f in glob.glob(s.D+'/mus/*.js'));s.F['index.html']=s.F['index.html'].replace('<script src="mus.js">',''.join(f'<script src="mus/{m}"></script>' for m in L)+'<script src="mus.js">')
    s.cut('mus.js',' js(n){',' async get(n)',''' js(n){return Promise.resolve()},
 dec(f){const c=this.c;return AUF(f).then(u=>new Promise((ok,no)=>{const p=c.decodeAudioData(u,ok,no);if(p&&p.catch)p.catch(no)}))},
''')
    s.bx('''/* 榜上是马场的马：1 日赛 2 周赛 3 月赛照当期赛道真跑四遍取成绩，4 名马 5 爆冷 */const NC={};window.BX={getMyRank:async()=>({ranked:false}),submitScore:async()=>({}),getRankList:async q=>{const b=q.board,p=["","day","week","month"][b],k=b<4?p+bjKey(p):"b"+b;if(!NC[k]){const r=PX.rng(b*977+(b<4?cupN(p):7)),V=RIV.slice().sort(()=>r()-.5),O=[];if(b<4){const K=cupK(p);[82,64,46,30].forEach((av,z)=>{const L=V.slice(z*10,z*10+10).map(v=>npc(v,av,r,1,K)),Q=PX.race(L,r()*2e9|0,K);for(let i=0;i<9000&&Q.rank.length<L.length;i++)PX.step(Q);Q.M.forEach((m,i)=>{if(m.fin)O.push({nickname:L[i].n,score:cupScore(PX.clock(m.fin),K.d,L[i])})})})}else V.slice(0,30).forEach((v,i)=>{const g=Math.max(0,4-(i/6|0));O.push({nickname:v.n,score:b===4?Math.round((372-i*8.6-r()*4)*10)*2048+v.coat*128+g*16+(v.silk||0):Math.round((78-i*2.3-r()*2)*100)})});O.sort((x,y)=>y.score-x.score);O.forEach((x,i)=>x.rank=i+1);NC[k]=O}return NC[k].slice(0,q.limit||50).map(x=>({...x}))}};''','sim.js')
    s.F['bx.js']=re.sub(r'"use strict";window\.BXM=.*?;\n(?=/\*|const)','',s.F['bx.js'],count=1,flags=re.S)
    s.sub('scene.js','"关注奶蛙工作室"','"看谁先到终点"')
    k=0
    for f in list(s.F):
        def r(m):
            nonlocal k;b=base64.b64decode(m[1]);a=cv2.imdecode(np.frombuffer(b,np.uint8),-1);n=f'img/skin{k}.'+('png' if a.shape[2]==4 and a[...,3].min()<250 else 'jpg');k+=1;cv2.imwrite(s.D+'/'+n,a if n[-3:]=='png' else a[...,:3],[1,93] if n[-3:]=='jpg' else [16,9]);return n
        if f.endswith('.js') and 'data:image/webp;base64,' in s.F[f]:s.F[f]=re.sub(r'data:image/webp;base64,([A-Za-z0-9+/=]+)',r,s.F[f])
    print('贴图拆出',k);s.allow=['云朵','三连中','D//','TyK']
