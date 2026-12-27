"""词库 txt → words.js；aud/*.mp3 → a_<主题>.js；需要的插图拷进 art/"""
import json,os,base64,shutil
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R)
COL={'food':'#ffcf4a,#ff8a3c,#e8503a,#5a1a08','mood':'#ffb3dc,#ee5f9c,#96306f,#3a0a2a','life':'#9be4ff,#3f9fe6,#1f55a5,#0a1f4a','work':'#fff0a0,#e8b030,#8f5f12,#3a2400','animal':'#d0f283,#5cb34c,#1f6d3c,#0a2f1a','trip':'#86f2dc,#22aaa2,#0f5d6d,#05282f','talk':'#ffc8a6,#f2745d,#9c2c3c,#3f0a14','people':'#ffc0b8,#e65570,#8c2350,#3a0820','body':'#d6f1ff,#6f9dea,#3c40a0,#12143f','net':'#b9b1ff,#6b5cf0,#2b218c,#100a40','school':'#f5e2b4,#bb8450,#623a22,#2a1408','magic':'#cbb0ff,#8042c8,#2d1260,#12042a'}
ART={'food':'m2','mood':'n3','life':'i5','work':'hg','animal':'dg','trip':'n4','talk':'m4','people':'xb','body':'n1','net':'hp','school':'m6','magic':'an'}
U=[];need=set(['an','e_nw','n3','m3','hs','fj','m4','i3','ppj','e_v_mimic2','msj','np','m6','n1','i5'])|set(ART.values());cur=None
for fn in ['words.txt','words2.txt']:
    for l in open('tools/'+fn,encoding='utf8'):
        l=l.strip()
        if not l:continue
        if l[0]=='#':
            k,n,s=l[1:].split('|');cur={'k':k,'n':n,'s':s,'c':COL[k].split(','),'img':ART[k],'w':[]};U.append(cur);continue
        f=l.split('|');need.add(f[10]);cur['w'].append(dict(zip(['r','w','p','pos','zh','ex','exz','t','say','sayz','img'],f)))
open('words.js','w',encoding='utf8').write('/* 自动生成：tools/build_words.py */\nconst UNITS='+json.dumps(U,ensure_ascii=False,separators=(',',':'))+';\n')
shutil.rmtree('art',ignore_errors=True);os.makedirs('art')
for i in need|{'fgmt','fcap','c1','ck'}:
    b=f'/home/claude/naiwa-tower/img/{i}.webp';shutil.copy(b if os.path.exists(b) else f'/home/claude/naiwa-tower/unbox/art/{i}.webp','art/')
miss=0
for u in U:
    d={}
    for i in range(20):
        for t in 'wes':
            p=f"aud/{u['k']}_{i}_{t}.mp3"
            if os.path.exists(p):d[f'{i}{t}']=base64.b64encode(open(p,'rb').read()).decode()
            else:miss+=1
    open(f"a_{u['k']}.js",'w').write('(window.__A=window.__A||{})["'+u['k']+'"]='+json.dumps(d,separators=(',',':'))+';')
print('words',sum(len(u['w']) for u in U),'art',len(need),'缺发音',miss)
