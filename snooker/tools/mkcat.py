"""把哈基米的小猫（hajimi/cat.js）搬过来 → cats.js；那边改了猫就重跑：python3 tools/mkcat.py"""
import os
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));s=open(H+'/../hajimi/cat.js',encoding='utf8').read()
a='this.layers=Math.max(5,Math.round((o.layers||16)*.62))';assert a in s;s=s.replace(a,'this.layers=o.n||8')
open(H+'/cats.js','w',encoding='utf8').write('/* tools/mkcat.py 生成的，别直接改 */\nconst CATS=(()=>{\n'+s+'\nreturn{Cat,BREED,breed,POSE,P0,LIT}})();\n')
