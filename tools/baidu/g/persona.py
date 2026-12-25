def go(s):
    I='index.html'
    for b in('<button id="hR">排行榜</button>','<button id="hZ">赞赏</button>'):s.sub(I,b,'')
    s.cut('app.js','let CLD="wait"','function save(','');s.sub('app.js','clearTimeout(upT);upT=setTimeout(up,now?50:2500)','');s.cut('app.js','async function up(){','let tT;','const submit=()=>{};\n')
    s.cut('app.js','/* 朋友发来的配对码 */','/* ---------- 主页','let INV=null;\n');s.cut('app.js','if(S.n>=1&&!CUR&&window.GATE_)','else go()}','go()}',True)
    s.sub('app.js','id="rF">叫朋友来对一对<','id="rF">挑一只对一对<');s.cut('app.js','let QRC={};','async function pic()','const qr=async()=>({b:null});\n')
    s.sub('app.js','<button class="go" id="sv">存到相册</button><p class="sb">存不了的话，长按图片保存，或者直接截图。</p>','<p class="sb">截个图就能留着。</p>');s.cut('app.js',' $("#sv").onclick=','async function friend()','}\n')
    s.cut('app.js','async function friend(){','/* 两个人合不合 */','function friend(){panel("挑一只对一对",`<p>选一只，看看你俩哪里合得来，哪件事最容易吵起来。</p><div class="gd">${PS.map(p=>`<button data-i="${p.id}" class="got" style="background:${p.c}"><img src="img/${p.id}.webp" alt="">${p.n}<small>${p.t}</small></button>`).join("")}</div>`);$$(".gd button").forEach(b=>b.onclick=()=>{click();const p=P(b.dataset.i);duo({code:p.id,p,k:p.k})})}\n')
    s.sub('app.js','submit(2,Object.keys(S.pals).length)','');s.sub('app.js','哪句说得特别准，或者特别不准，留言告诉我们，我们改。','同一个人隔一阵再测，可能就是另一只了。')
    s.cut('app.js','async function rank(','$("#hGo").onclick','');s.sub('app.js','$("#hR").onclick=()=>{click();rank()};','');s.cut('app.js','$("#hZ").onclick','\n','');s.sub('app.js','BGM.stop();up()','BGM.stop()')
    s.sub('pic.js','qr?"扫码来测，测完看我俩合不合":"B站 搜「奶蛙人格测试」"','"三十六道题，测测你是哪只"')
    s.F['index.html']=s.F['index.html']
