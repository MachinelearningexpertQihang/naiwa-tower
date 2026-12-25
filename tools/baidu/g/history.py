def go(s):
    I='index.html'
    for b in('<button id="hR">排行榜</button>','<button id="hZ">赞赏</button>'):s.sub(I,b,'')
    s.cut('app.js','let CLD="wait"','let svT=0','');s.sub('app.js','clearTimeout(upT);upT=setTimeout(up,2500)','');s.cut('app.js','async function up(){','let tT;','const submit=()=>{};\n')
    s.cut('app.js','const free=k=>','\n','const free=()=>true,gate=f=>f();')
    s.cut('app.js','const MAILS=[','function mail(','const MAILS=[{id:"b1",t:"从哪一年逛起都行",d:"开张",b:["七个地方，九十四个年份。每一处都写了三段：历史背景、百姓的生活、生存条件。","给日子打的分，按普通老百姓算，不按皇帝算。所以古代再太平，分也高不到哪去。","有些年份写得很惨，那是真的惨。"]}];\n')
    s.cut('app.js','async function rank(','/* 猜一猜：','');s.sub('app.js','$("#hR").onclick=()=>{click();rank()};','');s.cut('app.js','$("#hZ").onclick','\n','')
    s.cut('app.js','<p style="margin-top:16px;font-size:12.5px;opacity:.7">自检：','</p>','',True)
