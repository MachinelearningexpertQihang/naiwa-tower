"""长版：cases2/NN.txt（新写的）+ cases1/NN.txt（1.0 的）→ cases/NN.txt。新文件里 =@词 pang 这样的行 = 把老文件那一整块搬过来，后面接着写就是往这块后头加"""
import glob,os,re,sys
D=os.path.dirname(os.path.abspath(__file__))+'/../'
for f in sorted(glob.glob(D+'cases2/[0-9][0-9].txt')):
    n=os.path.basename(f)
    if not os.path.exists(D+'cases1/'+n):open(D+'cases/'+n,'w',encoding='utf8').write('\n'.join(x for x in open(f,encoding='utf8').read().split('\n') if x.strip())+'\n');continue
    old=open(D+'cases1/'+n,encoding='utf8').read().split('\n');new=open(f,encoding='utf8').read().split('\n')
    sec={};k=''
    for l in old:
        if l[:1]=='#':k=l.split(' ')[0];sec[k]=[l];continue
        if k:sec[k].append(l)
    blk=[];cur=None
    for l in sec['#开'][1:]:
        if l[:1]=='@':cur=[l];blk.append(cur)
        elif cur is not None:cur.append(l)
        else:blk.append([l]);cur=None
    used=set();body=[];add={};m=''
    for l in new:
        if l.startswith('#'):
            m=l.split(' ')[0]
            if m not in('#开','#人+','#证+'):sec[m]=[l]
            continue
        if not l.strip():continue
        if m in('#人+','#证+'):add.setdefault(m,[]).append(l);continue
        if m!='#开':sec[m].append(l);continue
        if l[0]=='=':
            p=l[1:].strip();h=[b for i,b in enumerate(blk) if b[0].startswith(p) and i not in used]
            if not h:print('✗',n,'老文件里没有',p);sys.exit(1)
            i=next(i for i,b in enumerate(blk) if b is h[0]);used.add(i);body+=[x for x in h[0] if x.strip()]
        else:body.append(l)
    for i,b in enumerate(blk):
        if i not in used and b[0][0]=='@' and b[0][1] in'词地人例':print('  ',n,'没用上的老块',b[0])
    out=[]
    for k in('#案','#单','#报','#人','#证'):out+=[x for x in sec[k] if x.strip()]+add.get(k+'+',[])
    out+=['#开']+body
    for k in('#判','#追','#补','#真','#后','#访'):out+=[x for x in sec[k] if x.strip()]
    open(D+'cases/'+n,'w',encoding='utf8').write('\n'.join(out)+'\n')
