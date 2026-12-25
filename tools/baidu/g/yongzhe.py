import glob,os
def go(s):
    s.ori='landscape';N='src/net.js';s.rm('src/toy.js','src/tri.js')
    s.cut(N,'const LET=[','const RKG=','const LET=[{id:"b1",t:"号角响了",d:"开张",gift:5,b:["三片海，二十七位首领，九段险路。看清它们的招式，闪开，再一炮打回去。","粉色的招能拍回去。跳起来往斜上推，再按「冲」，能冲得更高。","四档难度，恶魔难度里有真结局。","主页的「新手教程」随时能练。"]}];\n')
    s.cut(N,' /* 1.3.1 重写',' /* ---------- 三个页面',' async init(){this.st="none"},async up(){return true},say(){return"进度存在这台手机上"},\n')
    s.cut(N,' zan(){','window.NET=NET',' };');t=s.F[N];i=t.rindex('},\n };')if '},\n };' in t else -1
    s.sub(N,'[["信箱",2],["排行榜",3],["成就",4],["赞赏",5]]','[["信箱",2],["成就",3]]');s.sub(N,'MENU.items=[0,1,2,3,4,5]','MENU.items=[0,1,2,3]');s.sub('src/main.js','["mail","rank","ach","zan"]','["mail","ach"]')
    s.sub('src/c1_map.js','if(k==="brock"||!window.GATE_)run();','run();');s.cut('src/c1_map.js','else{const m=G.mode;G.mode="wait";GATE_(','}})}','',True)
    import re
    s.F['src/core.js']=re.sub(r'IS_TOUCH&&!ROT&&/bili/i\.test\(nav[^)]*\)','IS_TOUCH&&!ROT',s.F['src/core.js'])
    M='src/mus.js';s.cut(M,' js(n){',' dec(b64)',' js(n){return Promise.resolve()},\n');s.cut(M,' dec(b64){',' async get(',' dec(f){const c=this.gc;return AUF(f).then(u=>new Promise((ok,no)=>{const p=c.decodeAudioData(u,ok,no);if(p&&p.catch)p.catch(no)}))},\n')
    L=sorted(os.path.basename(f) for f in glob.glob(s.D+'/assets/mus/*.js'));h=s.F['index.html'];h=h.replace('<script src="src/mus.js">',''.join(f'<script src="assets/mus/{m}"></script>' for m in L)+'<script src="src/mus.js">',1);s.F['index.html']=h
    s.cut('index.html','/* 信箱、排行榜 */','','') if False else s.sub('index.html','/* 信箱、排行榜 */','')
    s.sub('src/c2_flow.js','"assets/map/"+k+".webp"','"assets/map/"+k+".jpg"');s.sub('src/c2_flow.js','"assets/hd/"+k+".webp"','"assets/hd/"+k+(k.startsWith("bg_")?".jpg":".webp")');s.sub('src/main.js','assets/hd/sea.webp','assets/hd/sea.jpg')
    s.jpgre=[r'assets/hd/bg_\w+',r'assets/map/sea\d',r'assets/hd/sea']
