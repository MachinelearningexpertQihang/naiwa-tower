"""把哈基米的小猫（hajimi/cat.js）搬过来当骑手 → rcat.js。哈基米那边改了猫，重跑一遍：python3 tools/mkcat.py
外面包一层，名字不和赛马撞；毛的着色器里加一句「被衣服盖住的地方不长毛」"""
import os,re
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));s=open(H+'/../hajimi/cat.js',encoding='utf8').read()
REG='''float nk_(vec3 p){return dot(p-vec3(0.,.82,.36),vec3(0.,.677,.736));}
/* 衣服盖到哪：1 上衣 2 裤子 0 露着 */float reg_(vec3 p,vec3 L){if(L.y>.004||L.z>.01||nk_(p)>.085)return 0.;if(L.x>.02&&p.z<-.06)return L.x<.70?2.:0.;if(p.z<-.27)return 2.;return L.x<.60?1.:0.;}
'''
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a;s=s.replace(a,b)
rep('const FS=`precision highp float;uniform float sh,','const REG=`'+REG+'`;\nconst FS=`precision highp float;uniform float sh,cl,')
rep('void main(){vec3 p=vP;float ax=abs(p.x);',REG+'void main(){vec3 p=vP;float ax=abs(p.x);if(cl>.5&&reg_(p,vL)>.5)discard;')
rep('this.u={lid:{value:0},','this.u={cl:{value:1},lid:{value:0},')
rep('this.layers=Math.max(5,Math.round((o.layers||16)*.62))','this.lite=!!o.lite;this.layers=o.layers||10')
rep('dress(co,R,b){const L=this.look,','dress(co,R,b){const lite=this.lite,L=this.look,')
rep('const pd=new THREE.MeshPhongMaterial({color:new THREE.Color(L.no)','if(!lite){const pd=new THREE.MeshPhongMaterial({color:new THREE.Color(L.no)')
rep('add(a*.0262,.036-Math.abs(a)*.009,.0105,.0135)}}','add(a*.0262,.036-Math.abs(a)*.009,.0105,.0135)}}}')
rep('if(L.tuft>.3||L.fur>.7)for','if(!lite&&(L.tuft>.3||L.fur>.7))for')
rep('const wm=new THREE.MeshBasicMaterial(','if(!lite){const wm=new THREE.MeshBasicMaterial(')
rep('.786-q*.012+mz).renderOrder=32}','.786-q*.012+mz).renderOrder=32}}')
J=open(H+'/tools/jock.js',encoding='utf8').read()
open(H+'/rcat.js','w',encoding='utf8').write('/* 这个文件是 tools/mkcat.py 生成的，别直接改：猫在 hajimi/cat.js，骑手在 tools/jock.js */\nconst JOCK=(()=>{\n'+s+'\n'+J+'\nreturn{Jock,BREED,LIT}})();\n')
print(os.path.getsize(H+'/rcat.js')//1024,'KB')
