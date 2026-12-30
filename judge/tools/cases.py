"""cases/*.txt → cases.js，顺手查错：线索对不对得上、每条线索拿不拿得到、证人在不在"""
import glob,json,os,re,sys
D=os.path.dirname(os.path.abspath(__file__))+'/../';HOT=json.load(open(D+'art/hot.json'));CAST=json.load(open(D+'tools/cast.json'));OUT=[];bad=0;PE={k:v[:2] for k,v in CAST.items()}
def err(*a):
    global bad;bad+=1;print('✗',*a)
def line(l,ids,f):
    m=re.match(r'^\?(!?\w+) (.+)$',l)
    if m:x=line(m[2],ids,f);return x+[m[1]]
    if l[0]=='+':return['+',l[1:]]
    if l.startswith('. '):return['.','',l[2:]]
    m=re.match(r'^(我|旁) (.+)$',l)
    if m:return['我' if m[1]=='我' else '.','',m[2]]
    m=re.match(r'^([a-z0-9]+)([!~_]?) (.+)$',l)
    if not m or m[1] not in ids:err(f,'看不懂',l);return['.','',l]
    return[m[1],{'!':'a','~':'e','_':'s','':'n'}[m[2]],m[3]]
ALL=set()
for f in glob.glob(D+'cases/*.txt'):
    on=0
    for l in open(f,encoding='utf8').read().split('\n'):
        if l=='#人':on=1;continue
        if l[:1]=='#':on=0
        if on and l:ALL.add(l.split('|')[0])
for f in sorted(glob.glob(D+'cases/*.txt')):
    n=os.path.basename(f)[:2];C=dict(id=int(n),ppl={},clue={},open=[],seq=[],charge=[],who=[],fix=[],truth=[],after={},visit=[]);ids=set(CAST)|ALL;mode='';cur=None;sec=None
    for ln,l in enumerate(open(f,encoding='utf8').read().split('\n'),1):
        if not l.strip():continue
        w=f'{n}:{ln}'
        if l[0]=='#':
            k=l[1:].split(' ')[0];r=l[len(k)+2:];mode=k
            if k=='案':C['n'],C['sub']=r.split('|')
            elif k=='单':q=r.split(' ');C['u'],C['ask']=q[0],float(q[1])
            elif k=='报':C['news']=r.split('|')
            continue
        if l[0]=='@':
            mode='seq';k=l[1:].split(' ')[0];r=l[len(k)+2:]
            if k=='庭':cur=dict(t='court',n=r,L=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='词':a=r.split(' ',1);assert a[0] in ids,w;cur=dict(t='word',w=a[0],n=a[1] if a[1].startswith('改口') else a[1].split('：')[-1],L=[],S=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='对':a=r.split(' ',2);[x in ids or err(w,x) for x in a[:2]];cur=dict(t='word',w=a[0],w2=a[1],n=a[2],L=[],S=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='闪':cur=dict(t='slam',n=r,L=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='敲':a=r.split(' ',1);a[0] in ids or err(w,a[0]);cur=dict(t='word',w=a[0],n=a[1],kn=KN,L=[],S=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='夜':KN=r
            elif k=='招':cur=dict(t='pick',z=KN,n=r,L=[],O=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='选':cur=dict(t='pick',n=r,O=[]);C['seq'].append(cur);sec=None
            elif k=='判':cur=dict(t='rule',n=r,L=[],R={});C['seq'].append(cur);sec=cur['L']
            elif k=='走':a=r.split('|');cur=dict(t='walk',n=a[0],k=int(a[1]),L=[],P=[]);C['seq'].append(cur);sec=cur['L']
            elif k=='地':a=r.split('|');walk=[s for s in C['seq'] if s['t']=='walk'][-1];os.path.exists(D+'art/s/'+a[0]+'.webp') or err(w,'现场图没出，跑 print.py',a[0]);cur=dict(t='place',s=a[0],n=a[1],H=[],**({'r':a[2]} if len(a)>2 else {}));walk['P'].append(cur);sec=None;a[0] in HOT or err(w,'没有这个场景',a[0])
            elif k=='人':a=r.split(' ',1);n_=a[1].split('|');walk=[s for s in C['seq'] if s['t']=='walk'][-1];a[0] in ids or err(w,'没这个人',a[0]);cur=dict(t='talk',w=a[0],n=n_[0],L=[],Q=[],G=[],**({'r':n_[1]} if len(n_)>1 else {}));walk['P'].append(cur);sec=cur['L']
            elif k=='例':cur=dict(t='prec',p=r,use=[],non=[],opt=[]);C['seq'].append(cur);sec=None
            elif k=='终':cur=dict(t='final',L=[]);C['seq'].append(cur);sec=cur['L']
            else:err(w,l)
            continue
        if mode=='人':a=l.split('|');C['ppl'][a[0]]=[a[1],a[2]];ids.add(a[0]);PE[a[0]]=[a[1],a[2]];continue
        if mode=='证':
            a=(l.split('|')+['',''])[:6];C['clue'][a[0]]=dict(n=a[1],s=a[2],w=float(a[3]),k=int('k' in a[4]),h=int('h' in a[4]),x=int('x' in a[4]),d=int('d' in a[4]),p=a[5]);continue
        if mode=='开':C['open'].append(line(l,ids,w));continue
        if mode=='判':a=l.split('|');C['charge'].append(dict(id=a[0],n=a[1],b=float(a[2]),t=float(a[3]),g=float(a[4]),inn=int(a[5]),d=a[6]));continue
        if mode in('追','补'):a=l.split('|');C['who' if mode=='追' else 'fix'].append(dict(id=a[0],n=a[1],v=int(a[2]),r=a[3]));continue
        if mode=='真':C['truth'].append(l[2:]);continue
        if mode=='后':C['after'][l[0]]=l[2:];continue
        if mode=='访':a=l.split(' ',1);q=a[1].split('|');a[0] in ids or err(w,a[0]);C['visit'].append([a[0]]+q);len(q)==2 or err(w,'访要两句');continue
        t=cur['t'];h=l.split(' ')[0]
        if t=='word' and h=='不':cur.setdefault('no',[]).append(line(l[2:],ids,w));continue
        if t=='word':
            if l.startswith('- ') or l.startswith('-! '):
                x=l.split(' ',1)[1];S=dict(s=x,q=[],c=None,a=[]);cur['S'].append(S);sec=None
                if l[1]=='!':S['key']=1
                m=re.match(r'^([a-z0-9]+)[:：](.+)$',x)
                if m and m[1] in ids:S['w']=m[1];S['s']=m[2]
            elif l=='问':sec=S['q']
            elif h=='证':S['c']=l[2:].split(',');sec=S['a'];[c in C['clue'] or err(w,'没这条证',c) for c in S['c']]
            else:
                if sec is None:err(w,'悬空',l);continue
                sec.append(line(l,ids,w))
        elif t=='rule':
            if h in('轻','中','重'):cur['R'][h]=line(l[2:],ids,w)
            elif sec is None:err(w,'悬空',l)
            else:sec.append(line(l,ids,w))
        elif t=='place':
            if h=='点':a=l[2:].split(' ',1);cur['H'].append(dict(o=a[0],n=a[1],L=[]));sec=cur['H'][-1]['L'];a[0] in HOT[cur['s']]['h'] or err(w,cur['s'],'没这个东西',a[0])
            elif sec is None:err(w,'悬空',l)
            else:sec.append(line(l,ids,w))
        elif t=='talk':
            if h=='话':cur['Q'].append(dict(n=l[2:],L=[]));sec=cur['Q'][-1]['L']
            elif h=='给':cur['G'].append(dict(c=l[2:],L=[]));sec=cur['G'][-1]['L'];l[2:] in C['clue'] or err(w,l)
            elif sec is None:err(w,'悬空',l)
            else:sec.append(line(l,ids,w))
        elif t=='pick':
            if l.startswith('* '):a=l[2:].split('|');cur['O'].append(dict(s=a[0],t=int(a[1]) if len(a)>1 else 0,L=[],**({'f':a[2]} if len(a)>2 else {})));sec=cur['O'][-1]['L']
            elif sec is None:err(w,'悬空',l)
            else:sec.append(line(l,ids,w))
        elif t=='prec':
            if h in('用','没'):cur['use' if h=='用' else 'non'].append(line(l[2:],ids,w))
            elif h=='选':cur['opt'].append([int(l[2]),l[4:]])
            else:err(w,l)
        else:sec.append(line(l,ids,w))
    # 每条线索从哪儿来
    got={};s=json.dumps(C['seq'],ensure_ascii=False)
    for m in re.finditer(r'\["\+", "(\w+)"[\],]',s):got[m[1]]=got.get(m[1],0)+1
    for c in got:c in C['clue'] or err(n,'给了不存在的线索',c)
    for c in C['clue']:c in got or C['clue'][c]['d'] or err(n,'拿不到的线索',c,C['clue'][c]['n'])
    # 用来对质的线索，要在那之前拿得到
    late=[]
    have={c for c in C['clue'] if C['clue'][c]['d']}
    def walkL(L):
        for x in L:
            if x[0]=='+':have.add(x[1])
    for q in C['seq']:
        if q['t']=='word':
            if 'kn' in q and not q.get('no'):err(n,'敲门的没写不见会怎样',q['w'])
            walkL(q['L'])
            for S in q['S']:
                walkL(S['q'])
            for S in q['S']:
                if S.get('key') and not S['c']:err(n,'要紧的一句没写证据',S['s'])
                if S.get('key') and S['c'] and not any(c in have for c in S['c']):err(n,'要紧的一句，那时候还没有证据',S['s'])
                if S['c'] and not any(c in have for c in S['c']):late.append((n,q['w'],S))
                walkL(S['a'])
        elif q['t']=='walk':
            for P in q['P']:
                for H in P.get('H',[])+P.get('Q',[])+P.get('G',[]):walkL(H['L'])
        elif q['t']in('court','rule','final','slam'):walkL(q['L'])
        elif q['t']=='pick':
            walkL(q.get('L',[]))
            for O in q['O']:walkL(O['L'])
    now=sum(1 for q in C['seq'] if q['t']=='word' for S in q['S'] if S['c']);ln_=sum(1 for _ in re.finditer(r'\["[^"]*", "[^"]*", "',json.dumps([C['open'],C['seq']],ensure_ascii=False)));tx=sum(len(m) for m in re.findall(r'\["[^"]*", "[^"]*", "([^"]*)"',json.dumps([C['open'],C['seq']],ensure_ascii=False)));print(' ',n,C['n'],ln_,'句',tx,'字','能戳穿',now,'句，其中要回头再问',len(late),'句');[any(c in have for c in S['c']) or err(n,'到最后也戳不穿',S['s']) for _,_,S in late]
    for k in '放轻中重冤':k in C['after'] or err(n,'缺结局',k)
    len(C['visit'])==3 or err(n,'来访不是三个');best=[c for c in C['charge'] if c['g']>=.9];len(best)>=2 or err(n,'能到 S 的判法不到两种');OUT.append(C)
open(D+'cases.js','w',encoding='utf8').write('const PE='+json.dumps(PE,ensure_ascii=False,separators=(',',':'))+',HOT='+json.dumps(HOT,separators=(',',':'))+',CS='+json.dumps(OUT,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(OUT),'案',sum(len(c['clue']) for c in OUT),'条线索',bad,'处错');sys.exit(bad>0)
