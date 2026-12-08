"""从奶蛙之塔借音色：Kenney CC0 采样（每种多个变体）+ 乐器采样（钢片琴、卡林巴、马林巴、低音贝斯、拨弦、木鱼）
输出 sfx.js：window.__PS（采样）、window.__PSG（各采样的音量校准）、window.__PI（乐器，按 MIDI 音高）"""
import subprocess,json,os
T='/home/claude/naiwa-tower'
KEEP=['flip','place','card','draw','coins','coin','gem','bell','levelup','tri','combo','click','tick','knock','whoosh','impact','hit','crit','kill','bigkill','boss','punch','punchH','slash','block','thud','firew','sub','glass']
MAXV={'punch':3,'punchH':2,'slash':2,'thud':2,'glass':2,'whoosh':3}
INST={'sf0.js':['kalimba'],'sf1.js':['marimba'],'sf2.js':['celesta','acoustic_bass'],'sf3.js':['woodblock'],'sf0.js#':['pizzicato_strings']}
js=r"""
global.window={};const fs=require('fs');eval(fs.readFileSync('%s/sx.js','utf8'));
const W=window.__NWT_SX,G=window.__NWT_SXG||{};const keep=%s,maxv=%s;const out={},g={};
for(const k in W){const m=/^([a-zA-Z]+?)(\d*)$/.exec(k);const base=m[1],i=m[2]===''?0:+m[2];if(!keep.includes(base))continue;if(maxv[base]!=null&&i>=maxv[base])continue;out[k]=W[k];if(G[k]!=null)g[k]=G[k]}
const I={};for(const [f,names] of %s){window.__NWT_SF={};eval(fs.readFileSync('%s/sf/'+f,'utf8'));for(const n of names)I[n]=window.__NWT_SF[n]}
fs.writeFileSync('sfx.js','/* 音色：借自奶蛙之塔（Kenney CC0 采样 + 乐器采样），由 tools/build_audio.py 生成 */\nwindow.__PS='+JSON.stringify(out)+';\nwindow.__PSG='+JSON.stringify(g)+';\nwindow.__PI='+JSON.stringify(I)+';\n');
console.log(Object.keys(out).length,'samples',Math.round(JSON.stringify(out).length/1024)+'KB',Object.keys(I).map(n=>n+':'+Math.round(JSON.stringify(I[n]).length/1024)+'KB').join(' '));
"""%(T,json.dumps(KEEP),json.dumps(MAXV),json.dumps([['sf0.js',['kalimba','pizzicato_strings']],['sf1.js',['marimba']],['sf2.js',['celesta','acoustic_bass']],['sf3.js',['woodblock']]]),T)
open('/tmp/ba.js','w').write(js);os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
print(subprocess.run(['node','/tmp/ba.js'],capture_output=True,text=True).stdout or 'err')
