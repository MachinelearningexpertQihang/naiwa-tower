"""每款游戏打一份核心代码 PDF（标明 AI 编写，供咨询和存档，不是软著申请材料）+ 一份咨询说明"""
import json,os,re,html,glob,subprocess
R=os.path.dirname(os.path.abspath(__file__))+'/..';os.chdir(R);O='抖音/核心代码';os.makedirs(O,exist_ok=True)
Z='/tmp/cz/'
F=dict(judge='judge/verdict.js judge/core.js judge/game.js',beads='beads/bead.js beads/core.js beads/game.js',shenyuan='well/sink.js well/game.js',racing='racing/sim.js racing/core.js',snooker='snooker/phys.js snooker/rules.js snooker/ai.js',planet='planet/num.js planet/game.js',hajimi='hajimi/fight.js hajimi/game.js',marble='marble/phys.js marble/core.js',yongzhe='shengsi/src/core.js shengsi/src/player.js',treexian='tree-xian/num.js tree-xian/fight.js',persona='persona/core.js persona/app.js',gates2='gates2/sim.js gates2/game.js',tennis='tennis/core.js tennis/game.js',brawl='brawl/sim.js brawl/core.js',words='words/core.js words/game.js',history='history/app.js',adventure='adventure/game.js adventure/meta.js',merge='merge/game.js',survivor='survivor/game.js',coudaqian='coudaqian/core.js coudaqian/feat.js',cardshop='unbox/logic.js unbox/battle.js',tower=Z+'tower/game.js',gates=Z+'gates/game.js',pai=Z+'pai/rules.js '+Z+'pai/game.js',pusher=Z+'pusher/app.js',zhua=Z+'zhua/game.f78540c1.js')
N=json.load(open('tools/tap/names.json'));KIND=dict(judge='审案推理',beads='开店拼豆',shenyuan='横版解谜冒险',racing='赛马养成',snooker='台球',planet='放置成长',hajimi='猫咪格斗闯关',marble='弹珠赛跑',yongzhe='首领战动作',treexian='放置修仙',persona='人格测试',gates2='3D 数字门射击',tennis='3D 网球',brawl='横版乱斗',words='抽卡背单词',history='历史资料互动地图',adventure='弹弓塔防',merge='合成消除',survivor='生存射击',coudaqian='牌型放置',cardshop='卡牌店经营',tower='卡牌爬塔',gates='数字门闯关',pai='牌型闯关',pusher='推币机',zhua='三消抓取')
def text(f):# 去掉塞在代码里的图片数据；压成一行的，在函数前头断开（行号是断开以后的）
    t=re.sub(r'data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+','data:（图片数据略）',open(f,encoding='utf8',errors='ignore').read())
    if 'zhua' in f:t=t[t.index('function startLevel2'):]
    if max(map(len,t.split('\n')))>9000:t=re.sub(r'(?<=[;}])(?=(?:async )?function \w+\()','\n',t);t=re.sub(r'(?<=;)(?=(?:const|let|var) \w+=)','\n',t)
    return t.split('\n')
CAP=17000;TASK=[];ROW=[]
CSS='@page{size:A4}body{margin:0;font:11pt/1.6 "Noto Sans CJK SC";color:#111}h1{font-size:20pt;margin:0 0 4pt}h2{font-size:12pt;margin:14pt 0 5pt}p{margin:0 0 5pt}.b{border:1pt solid #111;padding:7pt 10pt;margin:8pt 0}pre{margin:0;font:7.6pt/1.5 "Noto Sans Mono CJK SC";white-space:pre-wrap;overflow-wrap:anywhere}pre i{display:inline-block;width:30pt;color:#888;font-style:normal}table{width:100%;border-collapse:collapse;font-size:9.5pt}td,th{border-bottom:.5pt solid #999;text-align:left;padding:3pt 4pt}tr{break-inside:avoid}'
for k,(b,n) in N.items():
    n={'奶蛙牌：凑大钱':'奶蛙凑大钱'}.get(n,n);z=glob.glob(f'naiwa 11-20taptap/{b}-taptap-v*.zip')[0];v=re.search(r'-v([\d.]+)\.zip',z)[1];left=CAP;out=''
    for f in F[k].split():
        if left<900:break
        L=[];used=0
        for i,l in enumerate(text(f),1):
            if len(l)>2600:l=l[:2600]+' …（这一行太长，后面略）'
            if used+len(l)>left:break
            L.append(f'<i>{i}</i>'+html.escape(l));used+=len(l)+1
        left-=used;out+=f'<h2>{os.path.basename(f)}</h2><pre>'+'\n'.join(L)+'</pre>'
    assert left<CAP-2500,(k,left)
    h=f'<meta charset=utf-8><style>{CSS}</style><h1>{n}　核心代码节选</h1><p>版本 {v}　类型：{KIND[k]}</p><div class=b>代码主要由 AI 编写，玩法、美术方向、数值和测试由工作室决定。这份节选只供咨询和存档，不是软件著作权登记的申请材料。</div>{out}'
    hp=f'/tmp/cz/{k}.html';open(hp,'w').write(h);TASK.append([hp,f'{O}/{n.replace("：","")} 核心代码.pdf']);ROW.append((n,v,KIND[k]))
h=f'''<meta charset=utf-8><style>{CSS}</style><h1>软件著作权登记咨询说明</h1><p>一批网页小游戏，共 {len(ROW)} 款。申请人：＿＿＿＿＿＿　联系电话：＿＿＿＿＿＿</p>
<h2>想问的三件事</h2><p>1. 代码主要由 AI 工具按我们的要求编写，能否如实说明后申请软件著作权登记？</p><p>2. 如果可以，申请表里「未使用 AI 开发编写代码、撰写文档或生成登记申请材料」这句承诺怎么处理，还要交哪些材料？AI 协助整理的说明书收不收？</p><p>3. 如果不可以，由程序员重新编写代码、由人撰写说明书之后，是否可以申请？</p>
<h2>谁做了什么</h2><table><tr><th>工作室</th><td>提出每款做什么、怎么玩，定美术方向和参考图，定数值规矩，试玩、收玩家反馈、决定改什么、发布</td></tr><tr><th>AI</th><td>按上面的要求编写程序代码，制作大部分画面、音乐和文档初稿</td></tr></table><p style="margin-top:5pt">代码仓库的提交记录里标有 AI 参与。本说明也由 AI 协助整理，请申请人核对后使用。</p>
<h2>游戏清单</h2><table><tr><th>名称<th>版本<th>类型</tr>{"".join(f"<tr><td>{a}<td>{b}<td>{c}</tr>" for a,b,c in ROW)}</table>'''
open('/tmp/cz/zx.html','w').write(h);TASK.append(['/tmp/cz/zx.html','抖音/软著咨询说明.pdf']);json.dump(TASK,open('/tmp/cz/task.json','w'))
open('/tmp/cz/p.cjs','w').write('''const{chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();for(const[h,o]of require('/tmp/cz/task.json')){await p.goto('file://'+h);const z=o.includes('咨询说明');await p.pdf({path:o,format:'A4',margin:{top:'18mm',bottom:'18mm',left:'16mm',right:'16mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="width:100%;font-size:8px;text-align:center;font-family:Noto Sans CJK SC">'+(z?'仅供咨询':'代码由 AI 编写，仅供咨询和存档，不是申请材料')+'　第 <span class="pageNumber"></span> 页，共 <span class="totalPages"></span> 页</div>'})}await b.close()})()''')
subprocess.run(['node','/tmp/cz/p.cjs'],check=True)
