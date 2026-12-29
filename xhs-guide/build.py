"""按 naiwa 11-20xhs 里实际的包重写清单：python3 build.py → index.html + xiaohongshu-guide.html（图片塞进网页的单文件）"""
import re,os,json,glob,base64
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));P=H+'/../naiwa 11-20xhs/';h=open(H+'/index.html',encoding='utf8').read()
m=re.search(r'const D=(\[.*?\]),W=',h,re.S);D={d['k']:d for d in json.loads(m[1])}
NEW=[('judge','哈基米大法官','十二个案子，判几年你敲',1),('beads','奶蛙拼豆店','接单拼豆，把店装满作品',0),('shenyuan','深渊之下','一只小蛙，往坑底走',1),('cardshop','奶蛙卡牌铺','开一家卡店，拆包给客人看',1),('gates','奶蛙数字门','选对门，一只变一千只',1),('pai','奶蛙牌','凑牌型，从打 2 打到打 A',1),('zhua','抓奶蛙','一锅奶蛙，三只一样就抓走',0),('tower','奶蛙之塔','打牌爬塔，救回掉下来的蛙',1)]
for k,n,s,w in NEW:D[k]=dict(k=k,n=n,s=s,p=1,w=w)
D['snooker'].update(n='哈基米台球',w=1)
C='/tmp/sx/cv/'
OR='persona words judge beads treexian merge snooker planet hajimi shenyuan gates2 tennis brawl adventure survivor yongzhe coudaqian cardshop gates pai zhua tower racing marble history'.split();L=[]
for k in OR:
    d=D[k];d['p']=0 if k=='persona' else 1
    if k in('racing','marble','history'):d['w']=2
    f=sorted(x for x in glob.glob(P+'*-xhs-v*.zip') if re.match(r'(naiwa-|hajimi-)?%s-xhs'%k,os.path.basename(x)))[-1];d['f']=os.path.basename(f);d['z']=round(os.path.getsize(f)/1048576,1);L.append(d)
    i=f'{H}/i/{k}.jpg';ic=f'{C}{d["n"]}/{d["n"]} 图标.jpg'
    if os.path.exists(ic) and (not os.path.exists(i) or k=='snooker'):Image.open(ic).convert('RGB').resize((160,160),Image.LANCZOS).save(i,quality=82)
h=h[:m.start(1)]+json.dumps(L,ensure_ascii=False)+h[m.end(1):]
h=re.sub(r'\d+ 款，照这个顺序传',f'{len(L)} 款，照这个顺序传',h).replace('附 17 款','附 25 款').replace('省得十七款一起','省得二十五款一起').replace('清单里标了「要勾排行榜」的三款','清单里标了「要勾排行榜」的（除了人格测试都要）')
for a,b in(('<dt>赞赏码</dt><dd>没带。</dd>','<dt>赞赏</dt><dd>换成了小红书官方的赞赏，9.53.3 以上的 App 才会出现这个按钮。</dd>'),('台球、背单词、赛马接了真的榜。其他款先只记自己的成绩，修仙传的高手榜是电脑对手。','除了人格测试，每款都接了真的榜，App 要 9.51 以上。昵称要勾了「用户头像昵称授权」才显示。'),('<dt>进度</dt><dd>存在小红书 App 里，','<dt>发笔记</dt><dd>多了一个按钮，把封面和成绩拼成一张图，直接去发笔记。</dd></div>\n<div><dt>进度</dt><dd>存在手机上，也存一份到小红书的云上，换手机还在。')):h=h.replace(a,b)
i=h.find('<div><dt>奶蛙之塔、奶蛙牌、数字门 1');j=h.find('</div>',i)+6
if i>0:h=h[:i]+'<div><dt>推币机</dt><dd>上不了。它的物理用的是 WebAssembly，小红书不许用，要把物理整个重写。</dd></div>'+h[j:]
h=re.sub(r'2026 年 12 月 \d+ 日查的','2026 年 12 月 29 日更新的',h);open(H+'/index.html','w',encoding='utf8').write(h)
b=lambda k:'data:image/jpeg;base64,'+base64.b64encode(open(f'{H}/i/{k}.jpg','rb').read()).decode()
open(H+'/xiaohongshu-guide.html','w',encoding='utf8').write(h.replace('src="i/${d.k}.jpg"','src="${IM[d.k]}"').replace('const D=','const IM='+json.dumps({k:b(k) for k in OR})+',D=',1))
print(len(L),[d['f'] for d in L if d['z']>10])
