"""合成卡池：抓奶蛙图鉴（CAT）+ 奶蛙之塔敌人（ENEMY）→ cards.js + art/*.webp
稀有度：先按原稀有度排序（抓奶蛙 传说>史诗>稀有>普通，特殊/活动/彩蛋靠前；奶蛙之塔 首领>精英>血量），再按金字塔 R40/UR30/SR20/SSR10 切分"""
import re,json,subprocess,os,sys,base64,io
from PIL import Image
ROOT='/home/claude/naiwa-unbox';OUT=ROOT+'/art';os.makedirs(OUT,exist_ok=True)
Z='/home/claude/zhua-nai-wa-';T='/home/claude/naiwa-tower'
# ---- 抓奶蛙 ----
s=open(Z+'/naiwa.html').read();i=s.find('const CAT=[');j=i+len('const CAT=');d=0;k=j
while True:
    c=s[k]
    if c=='[':d+=1
    elif c==']':
        d-=1
        if d==0:break
    k+=1
open('/tmp/cat.js','w').write('console.log(JSON.stringify('+s[j:k+1]+'))')
CAT=json.loads(subprocess.run(['node','/tmp/cat.js'],capture_output=True,text=True).stdout)
B64=dict(re.findall(r'"([A-Za-z0-9_]+)"\s*:\s*"data:image/[a-z]+;base64,([^"]+)"',open(Z+'/imgs2.992a7d0d.js').read()))
def load(key):
    if key in B64:return Image.open(io.BytesIO(base64.b64decode(B64[key]))).convert('RGBA')
    p=T+'/img/'+key+'.webp'
    if os.path.exists(p):return Image.open(p).convert('RGBA')
    return None
def save(key,im):
    fn=OUT+'/'+key+'.webp'
    if os.path.exists(fn):return True
    bb=im.getbbox()
    if not bb:return False
    im=im.crop(bb);h=min(360,im.height);w=round(im.width*h/im.height);im=im.resize((w,h),Image.LANCZOS);im.save(fn,'WEBP',quality=80,method=6);return True
def fam(img):
    k=img[2:] if img.startswith('e_') else img
    for p,f in[('ct','cat'),('ck','chick'),('hr','horse'),('dg','dog'),('ms','mouse'),('eg','egg'),('sn','snake'),('mg','magic'),('vp','blood'),('v_vamp','blood')]:
        if k.startswith(p):return f
    return 'frog'
cards=[];seen=set()
RZ={'common':'R','rare':'UR','epic':'SR','legend':'SSR'}
for c in CAT:
    img=c.get('img')
    if not img or img in seen:continue
    im=load(img)
    if im is None or not save(img,im):continue
    seen.add(img);cards.append(dict(sc=['common','rare','epic','legend'].index(c['r'])*10+(3 if c.get('special') else 0)+(2 if c.get('event') else 0)+(1 if c.get('egg') else 0),id='z_'+c['key'],n=c['name'],r=RZ[c['r']],img=img,d=c.get('d',''),set='zhua',fam=fam(img)))
# ---- 奶蛙之塔 ----
node='''global.window=global;global.document={createElement:()=>({getContext:()=>null,style:{}}),querySelector:()=>null,addEventListener:()=>{}};
eval(require("fs").readFileSync("%s/data.js","utf8")+";global.__E=ENEMY;");const E=global.__E;const o=[];for(const k in E){const e=E[k];o.push({k,n:e.n,img:e.img,boss:!!e.boss,elite:!!e.elite,hp:(e.hp||[0])[0],pd:e.pd||""})}console.log(JSON.stringify(o))'''%T
EN=json.loads(subprocess.run(['node','-e',node],capture_output=True,text=True).stdout)
norm=sorted([e['hp'] for e in EN if not e['boss'] and not e['elite']]);med=norm[len(norm)//2] if norm else 0
for e in EN:
    img=e['img']
    if not img or img in seen:continue
    im=load(img)
    if im is None or not save(img,im):continue
    seen.add(img);r='SSR' if e['boss'] else 'SR' if e['elite'] else ('UR' if e['hp']>=med else 'R')
    cards.append(dict(sc=(30 if e['boss'] else 20 if e['elite'] else 0)+min(9,e['hp']/max(1,med)*4),id='t_'+e['k'],n=e['n'],r=r,img=img,d=e['pd'] or '奶蛙之塔里的'+('首领' if e['boss'] else '精英' if e['elite'] else '小怪'),set='tower',fam=fam(img)))
# ---- 卡面文字：补上原来太空的描述 ----
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from tower_flavor import FLAVOR
for c in cards:
    k=c['id'][2:] if c['id'].startswith('t_') else None
    if k in FLAVOR:c['d']=FLAVOR[k]
# ---- 金字塔重分配：R 40% / UR 30% / SR 20% / SSR 10%（奶蛙之塔首领全部保留 SSR）----
for st in['zhua','tower']:
    L=sorted([c for c in cards if c['set']==st],key=lambda c:-c['sc']);n=len(L)
    nS=max(round(n*.10),sum(1 for c in L if st=='tower' and c['sc']>=30));nSR=round(n*.20);nU=round(n*.30)
    for i,c in enumerate(L):c['r']='SSR' if i<nS else 'SR' if i<nS+nSR else 'UR' if i<nS+nSR+nU else 'R'
for c in cards:c.pop('sc',None)
# 顾客立绘
for k in['hr','hg','dg','ct','ck','ms','xs','m6','an','yjx']:
    im=load(k)
    if im:save(k,im)
open(ROOT+'/cards.js','w').write('/* 自动生成：tools/build_cards.py（抓奶蛙图鉴 + 奶蛙之塔敌人） */\nconst CARDLIST='+json.dumps(cards,ensure_ascii=False,separators=(',',':'))+';\n')
from collections import Counter
print(len(cards),Counter((c['set'],c['r']) for c in cards))
tot=sum(os.path.getsize(OUT+'/'+f) for f in os.listdir(OUT));print('art',len(os.listdir(OUT)),'files',tot//1024,'KB')
