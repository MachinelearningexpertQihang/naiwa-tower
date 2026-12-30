"""老十二案的夜戏：nights.txt → 插进 cases2/NN.txt（A 在第二天开庭前，B 在第三天开庭前）。重跑先删掉旧的"""
import re,os
D=os.path.dirname(os.path.abspath(__file__))+'/';B={}
for l in open(D+'nights.txt',encoding='utf8').read().split('\n'):
    if l.startswith('== '):k=l[3:];B[k]=[]
    elif l.strip():B[k].append(l)
for n in range(1,13):
    p=D+f'../cases2/{n:02d}.txt';L=open(p,encoding='utf8').read().split('\n');o=[];cut=0
    for l in L:
        if l.startswith('@夜 '):cut=1;continue
        if l.startswith(('@','=@','#')) and not l.startswith(('@招','@敲')):cut=0
        if cut:continue
        for d,k,t in(('二','A','当晚 · 双方过招'),('三','B','开庭前夜 · 有人敲门')):
            if re.match('=?@庭 第'+d+'天',l):o+=['@夜 '+t]+B[f'{n:02d} {k}']
        o.append(l)
    s='\n'.join(o);assert s.count('@夜')==2,(n,s.count('@夜'));open(p,'w',encoding='utf8').write(s)
