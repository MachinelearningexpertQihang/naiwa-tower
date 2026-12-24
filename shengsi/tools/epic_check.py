"""不用耳朵的检查：强拍上的长音和和弦差半音就报（打架）；python3 tools/epic_check.py"""
import re,sys;src=open('tools/epic.py',encoding='utf8').read();src=src[:src.index("if __name__")]
exec(src)
G=make.__globals__;seen=[]
def fake(bpm,parts,beats=4,**b):return (bpm,parts,beats,b)
code=open('tools/epic_songs.py',encoding='utf8').read();ns=dict(globals());code=code.replace('def make(','def make_(');ns['make']=fake;exec(code,ns)
for n,(bpm,parts,bt,b) in ns['SONGS'].items():
    bad=[]
    for pi,(ch,tune,lv,o) in enumerate(parts):
        M,nb=mel(tune);ch=ch.split()
        for q in tune.split('|'):
            k=len(q.split());
            if k!=bt*2:bad.append(f'段{pi+1} 格数{k}:{q}')
        if len(ch)!=nb:bad.append(f'段{pi+1} 和弦{len(ch)} 小节{nb}')
        for p,m,d in M:
            i=int(p);r,q,_=chd(ch[i%len(ch)]);T=[(r+x)%12 for x in q];pc=m%12;strong=abs((p-i)*bt-round((p-i)*bt))<1e-6 and round((p-i)*bt)%2==0
            if strong and d>=.24 and pc not in T and any((pc-t)%12 in(1,11) for t in T) and not any((pc-t)%12 in (2,) for t in T):bad.append(f'段{pi+1} 第{i+1}小节 {ch[i%len(ch)]} 上的 {"c c# d d# e f f# g g# a a# b".split()[pc]}')
    print(n,'小节',sum(len(p[1].split('|')) for p in parts),f'{sum(len(p[1].split("|")) for p in parts)*60/bpm*bt:.0f}秒','; '.join(bad) or '✓')
