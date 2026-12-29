"""十二案剧本 → 一页好读的网页 /tmp/jd/script/index.html"""
import json,re,os,html,subprocess
D=os.path.dirname(os.path.abspath(__file__))+'/../'
j=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');eval(fs.readFileSync(process.argv[1],'utf8').replace(/^\"use strict\";?/,'')+';console.log(JSON.stringify({PE,CS}))')".replace("eval(","(0,eval)("),D+'cases.js']));PE,CS=j['PE'],j['CS'];e=html.escape
nm=lambda w:PE[w][0]
def L(ls,c):
    o=[]
    for w,m,*t in [(x[0],x[1],*(x[2:])) for x in ls]:
        if w=='+':o.append(f'<p class="g">拿到线索：{e(c["clue"][m]["n"])}</p>')
        elif w=='.':o.append(f'<p class="n">{e(t[0])}</p>')
        else:o.append(f'<p><b{" class=me" if w=="我" else ""}>{"审判长" if w=="我" else e(nm(w))}</b>{e(t[0])}</p>')
    return ''.join(o)
S=[]
for c in CS:
    h=f'<section id="s{c["id"]}"><h2>第 {c["id"]} 案　{e(c["n"])}</h2><p class="sub">{e(c["sub"])}</p><h3>人物</h3><p>{"；".join(e(v[0])+"，"+e(v[1]) for v in c["ppl"].values())}</p><h3>开场</h3>'+L(c['open'],c)
    for s in c['seq']:
        t=s['t']
        if t in('court','final'):h+=f'<h3>{e(s.get("n","终审"))}</h3>'+L(s['L'],c)
        elif t=='word':
            h+=f'<h4>{e(nm(s["w"]))}的证词</h4>'
            for q in s['S']:
                h+=f'<p class="q">「{e(q["s"])}」</p>'+(('<p class="k">追问</p>'+L(q['q'],c)) if q['q'] else '')+(f'<p class="k">拿证据戳穿：{"、".join(e(c["clue"][x]["n"]) for x in q["c"])}</p>'+L(q['a'],c) if q['c'] else '')
        elif t=='rule':h+=f'<h3>{e(s["n"])}宣判</h3>'+L(s['L'],c)+''.join(f'<p class="k">判{k}了</p>'+L([v],c) if k!='中' else '<p class="k">判得居中</p>'+L([v],c) for k,v in s['R'].items())
        elif t=='walk':
            h+=f'<h3>{e(s["n"])}：走访</h3>'
            for p in s['P']:
                if p['t']=='place':h+=f'<h4>去现场：{e(p["n"])}</h4>'+''.join(f'<p class="k">看{e(x["n"])}</p>'+L(x['L'],c) for x in p['H'])
                else:h+=f'<h4>找{e(nm(p["w"]))}（{e(p["n"])}）</h4>'+''.join(f'<p class="k">问：{e(x["n"])}</p>'+L(x['L'],c) for x in p['Q'])+''.join(f'<p class="k">给他看：{e(c["clue"][x["c"]]["n"])}</p>'+L(x['L'],c) for x in p['G'])
        elif t=='prec':
            z=lambda x:[[a[0],a[1],a[2].replace('{案}','前面某案').replace('{句}','那条理由')] for a in x];h+='<h4>律师翻出你以前的判例</h4>'+L(z(s['use']),c)+'<p class="k">你可以这么答</p>'+''.join(f'<p class="q">「{e(o[1])}」</p>' for o in s['opt'])
    h+='<h3>能怎么判</h3>'+''.join(f'<p><b>{e(x["n"])}</b>{e(x["d"])}</p>' for x in c['charge'])+'<h3>真相</h3>'+''.join(f'<p>{e(x)}</p>' for x in c['truth'])+'<h3>后来</h3>'+''.join(f'<p><b>{dict(放="放了",轻="判轻了",中="判得居中",重="判重了",冤="冤枉了人")[k]}</b>{e(v)}</p>' for k,v in c['after'].items())+'<h3>判完来找你的人</h3>'+''.join(f'<p><b>{e(nm(w))}</b>判得好：{e(a)}</p><p><b>{e(nm(w))}</b>判得不好：{e(b)}</p>' for w,a,b in c['visit'])
    S.append(h+'</section>')
P=f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>哈基米大法官剧本</title><meta name="claude:search" content="哈基米大法官的十二个案子全文剧本，按案子切换阅读，含证词、走访、判法、真相和结局。红黑配色，适合手机上看。"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{{margin:0;background:#fffdf8;color:#1a1212;color-scheme:light;font:17px/1.75 "PingFang SC","Noto Sans SC",sans-serif}}*{{box-sizing:border-box}}header{{background:#d8142c;color:#fff;padding:28px 18px 20px}}h1{{font-size:36px;line-height:1.1;margin:0 0 8px;font-weight:900}}header p{{margin:0;max-width:640px}}nav{{position:sticky;top:0;background:#1a1212;display:flex;overflow-x:auto;gap:6px;padding:8px 14px}}nav button{{flex:none;min-height:44px;font:700 16px/1 inherit;font-family:inherit;color:#fff;background:none;border:0;padding:0 12px}}nav .on{{background:#ffd23a;color:#1a1212}}main{{max-width:720px;margin:auto;padding:10px 18px 60px}}section{{display:none}}section.on{{display:block}}h2{{font-size:28px;line-height:1.2;margin:22px 0 4px}}.sub{{color:#7a5a56;margin:0 0 14px}}h3{{font-size:22px;margin:34px 0 8px;color:#c01024}}h4{{font-size:18px;margin:26px 0 6px}}main p{{margin:7px 0}}main b{{margin-right:.7em}}.me{{color:#c01024}}.n{{color:#6d5f5a}}.q{{font-weight:700;background:#f6ead0;padding:8px 12px;margin-top:18px!important}}.k{{font-weight:700;font-size:15px;color:#8a4a10;margin-top:14px!important}}.g{{font-size:15px;color:#0a6a5a;font-weight:700}}
</style></head><body><header><h1>哈基米大法官</h1><p>十二个案子的全文剧本，包括真相和结局。点上面的案名切换。故事和人物都是编的。</p></header><nav>{''.join(f'<button data-i="{c["id"]}">{c["id"]} {e(c["n"])}</button>' for c in CS)}</nav><main>{''.join(S)}</main><script>{{const go=i=>{{document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==='s'+i));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.i==i));scrollTo(0,0);history.replaceState(null,'','#c'+i)}};document.querySelector('nav').onclick=e=>{{const b=e.target.closest('button');if(b)go(b.dataset.i)}};go((location.hash.match(/^#c(\\d+)$/)||[,1])[1])}}</script></body></html>'''
os.makedirs('/tmp/jd/script',exist_ok=True);open('/tmp/jd/script/index.html','w',encoding='utf8').write(P);print(len(P))
