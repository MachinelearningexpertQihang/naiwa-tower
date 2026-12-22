"""python3 jump/fetch_list.py → 重新拉 B站 官方 Toy 广场里标题带「奶蛙」「奶娃」的 Toy，生成 list.js。
官方搜索接口普通访问就行（不带签名，慢慢翻）；Toy 页面里跨域调不了（403），所以名单只能打包前生成。
自己游戏的介绍写在 ours.json。SKIP 里的不收，JUMP 里的不能装进框里（合集类），只能跳过去。"""
import json,os,re,subprocess,time,collections
os.chdir(os.path.dirname(os.path.abspath(__file__)))
MID=411229659;SKIP={'hub'};JUMP={'naiwa-game-collection','jx3PMZIu6vYqVAnT'}|set(json.load(open('jump_only.json')) if os.path.exists('jump_only.json') else [])
O=json.load(open('ours.json',encoding='utf8'));S={}
for kw in('奶蛙','奶娃'):
    for pn in range(1,30):
        r=subprocess.run(['curl','-sS','--compressed','-m','20','-G','https://api.bilibili.com/x/toy/plaza/search','--data-urlencode','keyword='+kw,'-d',f'pn={pn}','-d','ps=20'],capture_output=True,text=True).stdout
        d=json.loads(r);assert d['code']==0,r[:200];L=d['data'].get('list') or []
        for x in L:S[x['id']]=x
        time.sleep(1.2)
        if len(L)<20:break
TAG=[('跑酷','跑酷|快跑|逃|向前冲|越狱|跳跃|爬塔'),('消除','消消乐|连连看|合成|挤挤|方块'),('卡牌','牌|TCG'),('解压','解压|木鱼|摸|捏|泡泡|套圈|套套乐|打砖块|弹膜|推币|池|暴揍|笑声|说话|召唤|舞王|别碰'),('经营','公司|店|铺|工坊|摊|厨|酒馆|运营|模拟器|饭票|汤屋|接鸭'),('竞速','飞车|战车|滑雪|滑板|开车|地铁|自行车'),('对战','大乱斗|大战|VS|吃鸡|无双|战机|飞机|象棋|争霸|冰击|打奶蛙|躲猫猫|网球|羽毛球|塔罗|扫雷'),('冒险','传说|冒险|RPG|后室|远征|末世|联邦|海岛|都市|国度|幸存者|之塔|迷宫|失控|口袋|旅行|无限|矿工|旅拍')]
R=[]
for x in S.values():
    t=x['title'].strip();u=x['url'].split('/toy/')[1].split('/')[0]
    if u in SKIP or x['visibility']!='PUBLIC' or not re.search('奶[蛙娃]',t):continue
    g=dict(id=u,n=t,a=x['user_info']['name'],m=x['user_info']['mid'],p=x['poster_url'].replace('http://','https://').replace('https://i0.hdslb.com/bfs/static/toy/app/','~'),c=x['play_count'],t=[k for k,p in TAG if re.search(p,t)][:2] or ['整活'])
    if x['user_info']['mid']==MID:
        g['me']=1
        if u in O:g['n'],g['d'],g['t']=O[u]
        else:print('!! 自己的新游戏没写介绍：',u,t)
    if u in JUMP:g['o']=1
    R.append(g)
R.sort(key=lambda g:-g['c'])
open('list.js','w',encoding='utf8').write('/* fetch_list.py 自动生成（'+time.strftime('%Y-%m-%d')+'），别手改；自己游戏的介绍在 ours.json。p 封面 ~=官方图床，c 游玩数，o=1 只能跳过去 */\nconst LDAY="'+time.strftime('%m-%d')+'",LIST=[\n'+',\n'.join(json.dumps(g,ensure_ascii=False,separators=(',',':')) for g in R)+'];\n')
print(len(R),'款，自己',sum('me' in g for g in R),collections.Counter(t for g in R for t in g['t']),'没标签：',[g['n'] for g in R if not g['t']])
