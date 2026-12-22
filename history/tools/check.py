"""python3 tools/check.py：查每年有没有漏省、重复省"""
import json,re,collections
s=open('data.js',encoding='utf8').read();M=json.loads(s[s.index('const MAP=')+10:s.index(';\nconst ')])
for c in M:
    ks=set(M[c]['r'])
    for b in open(f'tools/{c}.txt',encoding='utf8').read().split('@')[1:]:
        L=b.strip().split('\n');a=[r for l in L[1:] for r in l.split('|')[0].split()];n=collections.Counter(a)
        bad=[l for l in L[1:] if len(l.split('|'))not in(7,8)]
        x=(ks-set(a),[k for k in n if n[k]>1],set(a)-ks,bad)
        if any(x):print(c,L[0].split('|')[0],'漏',x[0],'重',x[1],'不认识',x[2],x[3])
