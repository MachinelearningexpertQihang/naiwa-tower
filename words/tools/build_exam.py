"""四级、六级、托福词表 → words_exam.js（每 20 词一册）。python3 tools/build_exam.py
音标从 kokoro 的词典转；画只写名字，奶蛙和底色在 face.js 里按词自动挑"""
import json,os,re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LX={}
for l in open('/tmp/v/kokoro-int8-multi-lang-v1_1/lexicon-us-en.txt',encoding='utf8'):
    a=l.split();LX.setdefault(a[0],a[1:])
MP={'A':'eɪ','I':'aɪ','W':'aʊ','O':'oʊ','Y':'ɔɪ','ɛ':'e','ʧ':'tʃ','ʤ':'dʒ','ɹ':'r','ɾ':'t','T':'t','ᵻ':'ɪ','ᵊ':'ə','u':'uː','ɑ':'ɑː','ɔ':'ɔː','ʔ':'t','ɐ':'ə','ᵐ':'ə'}
def ipa(w):
    p=LX[w];n=sum(x in 'AIWOYiuɑɔɛæʌəɪʊɜᵻᵊ' for x in p);o='';last=len(p)-1
    for i,x in enumerate(p):
        if x=='ˈ' and n==1:continue
        if x=='ɜ' and i<last and p[i+1]=='ɹ':o+='ɜː';continue
        if x=='i':o+='i' if i==last and n>1 and any(y in 'AIWOYiuɑɔɛæʌəɪʊɜᵻᵊ' for y in p[len(p)-p[::-1].index('ˈ'):-1]) else 'iː';continue
        o+=MP.get(x,x)
    # 重音符号挪到音节开头的辅音前
    def mv(m):
        c,s,b=m.group(1),m.group(2),m.start()
        if b==0:return s+c
        k=re.search(r'(str|spr|skr|spl|skw|pr|br|tr|dr|kr|gr|fr|θr|ʃr|pl|bl|kl|gl|fl|kw|tw|sw|sp|st|sk|sm|sn|sl|pj|kj|fj|mj|bj|vj|hj|tʃ|dʒ|[pbtdkgfvθðszʃʒhmnlrwj])$',c);t=k.group(1) if k else ''
        return c[:len(c)-len(t)]+s+t
    return '/'+re.sub(r'([pbtdkɡgfvθðszʃʒhmnŋlrwj]*)([ˈˌ])',mv,o).replace('g','ɡ')+'/'
D=[('cet4','四级','高频词，先拿下','CET-4',['#a8e6ff','#2f8fe0','#1a4fa8','#08204f']),('cet6','六级','再往上够一够','CET-6',['#e3c4ff','#9a5cf0','#5a2bb0','#220a52']),('toefl','托福','出国要用的','TOEFL',['#ffd9a0','#f0703a','#b0321e','#430c08'])]
base=json.loads(open('words.js',encoding='utf8').read().split('UNITS=',1)[1].rstrip().rstrip(';'));PIC={w['w'].replace(' ','_') for u in base for w in u['w']}|set(re.findall(r'def w_(x_\w+)',open('tools/sc_exam.py',encoding='utf8').read()))
SAY={l.split('|')[0]:l.strip().split('|') for l in open('tools/exam_say.txt',encoding='utf8') if l.strip()}
U=[];bad=0;seen={}
for k,n,s,en,c in D:
    L=[l.strip().split('|') for l in open(f'tools/{k}.txt',encoding='utf8') if l.strip()];assert len(L)==200,(k,len(L))
    # 每册 20：长的、难的放后头，后四个给全图卡
    B=[L[b::10] for b in range(10)]          # 同一册里别出现同一张画：跟别的册换
    for _ in range(6):
        for b in range(10):
            for i in range(20):
                if B[b][i][5] in [x[5] for j,x in enumerate(B[b]) if j!=i]:
                    for c_ in range(10):
                        ok=0
                        for j in range(20):
                            if c_!=b and B[c_][j][5] not in [x[5] for x in B[b]] and B[b][i][5] not in [x[5] for x in B[c_]]:B[b][i],B[c_][j]=B[c_][j],B[b][i];ok=1;break
                        if ok:break
    for b in range(10):
        q=sorted(B[b],key=lambda a:len(a[0]));W=[]
        for i,a in enumerate(q):
            if len(a)!=6 or a[5] not in PIC or a[0] not in LX:print('不对',a[0],a[5:],a[0] in LX);bad+=1;continue
            if a[0] in seen:print('重复',a[0])
            seen[a[0]]=1
            r='SSR' if i==19 else 'SR' if i>15 else 'UR' if i>7 else 'R';W.append(dict(r=r,w=a[0],p=ipa(a[0]),pos=a[1],zh=a[2],ex=a[3],exz=a[4],t='俗语' if SAY[a[0]][1][0]=='*' else '搭配',say=SAY[a[0]][1].lstrip('*'),sayz=SAY[a[0]][2],pic=a[5]))
        U.append(dict(k=f'{k}_{b+1}',g=k,no=b+1,n=n,s=s,en=en,c=c,w=W))
open('words_exam.js','w',encoding='utf8').write('/* 自动生成：tools/build_exam.py */\nUNITS.push(...'+json.dumps(U,ensure_ascii=False,separators=(',',':'))+');\n');print(len(U),sum(len(u['w']) for u in U),'错',bad)
print(' '.join(w['w']+w['p'] for u in U[::6] for w in u['w'][::3]))
import collections;print(collections.Counter(w['pic'] for u in U for w in u['w']).most_common(8),len(PIC-{w['pic'] for u in U for w in u['w']}))
for u in U:
    d=[p for p,x in collections.Counter(w['pic'] for w in u['w']).items() if x>1]
    if d:print(u['k'],'一册里重画',d,end=' ')

import sys,base64
if 'audio' in sys.argv:          # 录音打成 a_<册>.js
    miss=0
    for u in U:
        d={}
        for i,w in enumerate(u['w']):
            for t in 'we':
                p=f"aud/x/{w['w']}_{t}.mp3"
                if os.path.exists(p):d[f'{i}{t}']=base64.b64encode(open(p,'rb').read()).decode()
                else:miss+=1
        open(f"a_{u['k']}.js",'w').write('(window.__A=window.__A||{})["'+u['k']+'"]='+json.dumps(d,separators=(',',':'))+';')
    print('\n缺录音',miss)
