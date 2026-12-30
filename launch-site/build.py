"""上架站：python3 build.py → index.html。包的清单从四个文件夹现读，换了新包重跑一遍再发布。"""
import os,re,json,glob
from urllib.parse import quote
R=os.path.dirname(os.path.abspath(__file__))+'/..';H=os.path.dirname(os.path.abspath(__file__))
NM=json.load(open(R+'/tools/tap/names.json'));X=re.search(r'const D=(\[.*?\]),W=',open(R+'/xhs-guide/index.html').read(),re.S)[1];X={d['k']:d for d in json.loads(X)}
SAY={k:v['s'] for k,v in X.items()};SAY['pusher']='一枚一枚往里投，看奶蛙哗啦掉下来';AD={}
for l in open(R+'/tools/tap/README.md'):
    q=[c.strip() for c in l.strip().strip('|').split('|')]
    if len(q)==4 and q[0] not in('游戏','---'):
        for n in q[0].split('、'):AD[n]=q[1:]
fix={'奶蛙牌：凑大钱':'奶蛙凑大钱'};ORD=['persona','words','judge','beads','treexian','merge','snooker','planet','hajimi','shenyuan','gates2','tennis','brawl','adventure','survivor','yongzhe','coudaqian','cardshop','gates','pai','pusher','zhua','tower','racing','marble','history']
def row(p,k):
    b=NM[k][0];d=f'{R}/naiwa 11-20{p}';f=[f for f in os.listdir(d) if re.fullmatch(re.escape(b)+rf'-{p}-v[\d.]+\.zip',f)]
    if not f:return
    f=sorted(f)[-1];n=NM[k][1];n=fix.get(n,n);s=SAY[k].replace('十二个案子','十五个案子') if p!='xhs' else SAY[k];a=AD.get(n) or AD.get(NM[k][1]);assert a,n
    return dict(k=k,n=n,s=s,v=re.search(r'-v([\d.]+)\.zip',f)[1],z=round(os.path.getsize(f'{d}/{f}')/1048576,1),f=f,u=f'https://github.com/MachinelearningexpertQihang/naiwa-tower/raw/main/{quote("naiwa 11-20"+p)}/{f}',a=f'激励视频广告位置：{a[0]}。看完给：{a[1]}。次数：{a[2]}{"次" if a[2].isdigit() else ""}。玩家自己点才播，没看完不给奖励。' if p!='xhs' else '',w=X.get(k,{}).get('w'),r=X.get(k,{}).get('p'))
P={p:[r for r in(row(p,k) for k in ORD) if r] for p in('xhs','233','taptap')};P['233'].sort(key=lambda r:r['z']>19.5);P['taptap'].sort(key=lambda r:r['z']>19.5)
print({p:len(v) for p,v in P.items()})
t=open(H+'/page.html').read().replace('/*DATA*/',json.dumps(P,ensure_ascii=False)).replace('<!--WALL-->',''.join(f'<img src="i/{k}.jpg" alt="">' for k in ORD if os.path.exists(f'{H}/i/{k}.jpg')))
open(H+'/index.html','w').write(t)
