"""合成卡池：抓奶蛙图鉴（CAT）+ 奶蛙之塔敌人（ENEMY）→ cards.js + art/*.webp
稀有度：抓奶蛙 common→R rare→UR epic→SR legend→SSR；奶蛙之塔 普通(血少)→R 普通→UR 精英→SR 首领→SSR"""
import re,json,subprocess,os,base64,io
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
    seen.add(img);cards.append(dict(id='z_'+c['key'],n=c['name'],r=RZ[c['r']],img=img,d=c.get('d',''),set='zhua',fam=fam(img)))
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
    cards.append(dict(id='t_'+e['k'],n=e['n'],r=r,img=img,d=e['pd'] or '奶蛙之塔里的'+('首领' if e['boss'] else '精英' if e['elite'] else '小怪'),set='tower',fam=fam(img)))
# 顾客立绘
for k in['hr','hg','dg','ct','ck','ms','xs','m6','an','yjx']:
    im=load(k)
    if im:save(k,im)
open(ROOT+'/cards.js','w').write('/* 自动生成：tools/build_cards.py（抓奶蛙图鉴 + 奶蛙之塔敌人） */\nconst CARDLIST='+json.dumps(cards,ensure_ascii=False,separators=(',',':'))+';\n')
from collections import Counter
print(len(cards),Counter((c['set'],c['r']) for c in cards))
tot=sum(os.path.getsize(OUT+'/'+f) for f in os.listdir(OUT));print('art',len(os.listdir(OUT)),'files',tot//1024,'KB')
