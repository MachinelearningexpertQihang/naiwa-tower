"""python3 tools/build_story.py：bg.txt（国家 年|历史背景|百姓的生活|生存条件，客观陈述，不写“你”、不编故事）+ long.txt（国家 年 地名|加厚的一段）→ story.js"""
import json,os,re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D=open('data.js',encoding='utf8').read();H=json.loads(D[D.index('const HIS=')+10:].rstrip().rstrip(';'))
K={c+str(y['y']):y for c in H for y in H[c]};S={};L={}
for l in open('tools/bg.txt',encoding='utf8').read().strip().split('\n'):
    q=l.split('|');k=q[0].replace(' ','');assert k in K and k not in S and len(q)==4,k;S[k]=q[1:]
print('缺背景：',[k for k in K if k not in S])
for l in open('tools/long.txt',encoding='utf8').read().strip().split('\n'):
    h,t=l.split('|');c,y,p=h.split(' ',2);assert any(e[1]==p for e in K[c+y]['e']),h;L[c+y+p]=t
open('story.js','w',encoding='utf8').write('/* tools/build_story.py 生成 */\nconst STORY='+json.dumps(S,ensure_ascii=False,separators=(',',':'))+',LONG='+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(S),'篇，加厚',len(L),'处',os.path.getsize('story.js')//1024,'KB')
