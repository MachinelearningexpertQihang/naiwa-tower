/* 舞台（横屏）、存档、小工具、拼贴字 */
"use strict";
const VER='2.2.0',SK='hjjudge1',$=s=>document.querySelector(s),app=$('#app');let W=800,H=390,EM=10,ROT=false;
function size(){const w=innerWidth,h=innerHeight;ROT=h>w;W=ROT?h:w;H=ROT?w:h;const sf=window.SAFE?SAFE().t:0,sl=ROT?Math.max(0,sf-14):0,sr=!ROT&&window.toy&&h<520?84:0;EM=Math.min(H/40,(W-sl-sr)/72);const s=app.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sr+'px');s.width=W+'px';s.height=H+'px';s.fontSize=EM+'px';s.transform=`translate(-50%,-50%)${ROT?' rotate(90deg)':''}`}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,200));size();
const XY=e=>{const x=e.clientX-innerWidth/2,y=e.clientY-innerHeight/2;return ROT?[y+W/2,-x+H/2]:[x+W/2,y+H/2]};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),pick=a=>a[Math.random()*a.length|0],cl=(x,a,b)=>x<a?a:x>b?b:x,slp=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- 存档 ---------- */
const def=()=>({v:1,rev:0,best:{},first:{},pr:{},run:null,ml:[],ac:[],kn:0,yr:0,mx:0,ck:0,wr:0,pl:0,own:0,abs:0,mute:0,spd:1,s1:0,tut:0});
let S=def();try{const o=JSON.parse(localStorage.getItem(SK));if(o&&o.v===1)S=Object.assign(def(),o)}catch(e){}
if(S.run&&S.run.v!==2)S.run=null;/* 1.0 审到一半的案子，剧本换了，对不上 */
function save(){S.rev++;try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}}
const CID=id=>CS[id-1],GR=[['S',90],['A+',82],['A',72],['B',60],['C',45],['C-',30],['D',0]],grade=s=>GR.find(g=>s>=g[1])[0],done=()=>CS.filter(c=>S.best[c.id]!=null).length,total=()=>CS.reduce((a,c)=>a+(S.best[c.id]||0),0),total1=()=>CS.reduce((a,c)=>a+(S.first[c.id]||0),0),/* 总评榜按评级给分（用户 12-29 定）：S 12、A 10、C 3、D 1；同分的，第一次就判得好的排前面 */PTS={S:12,'A+':11,A:10,B:6,C:3,'C-':2,D:1},pts=o=>CS.reduce((a,c)=>a+(o[c.id]!=null?PTS[grade(o[c.id])]:0),0),PT=()=>pts(S.best),PTM=()=>CS.length*12,opened=id=>id===1||S.best[id-1]!=null;
/* ---------- 拼贴字：一个字一张纸片，从不同的报纸上剪下来 ---------- */
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,sd=s=>{seed=7;for(const c of String(s))seed=(seed*31+c.charCodeAt(0))%2147483647;for(let i=0;i<3;i++)rnd()};
const SC_=[['#f4efe4','#16110f'],['#16110f','#f4efe4'],['var(--r)','#fff'],['#e8d8b0','#16110f'],['#fff','var(--r)'],['#2a2422','var(--y)'],['var(--y)','#16110f']];
function scrap(t,k=1){sd(t);let last=-1;return`<span class="scr">${[...t].map((c,i)=>{if(c===' ')return' ';let j;do j=rnd()*SC_.length|0;while(j===last);last=j;const[b,f]=SC_[j],a=()=>(rnd()*9).toFixed(0)+'%',z=()=>(91+rnd()*9).toFixed(0)+'%';return`<i style="background:${b};color:${f};transform:rotate(${((rnd()-.5)*15*k).toFixed(1)}deg) translateY(${((rnd()-.5)*.22*k).toFixed(2)}em) scale(${(.92+rnd()*.24*k).toFixed(2)});clip-path:polygon(${a()} ${a()},${z()} ${a()},${z()} ${z()},${a()} ${z()});font-family:${rnd()<.42?"'JS',serif":"'JM',sans-serif"};--i:${i}">${esc(c)}</i>`}).join('')}</span>`}
/* 撕下来的纸条 */
const torn=(s=1)=>{sd('t'+s);const P=[];for(let i=0;i<=14;i++)P.push(`${(i/14*100).toFixed(1)}% ${(rnd()*7).toFixed(1)}%`);for(let i=14;i>=0;i--)P.push(`${(i/14*100).toFixed(1)}% ${(93+rnd()*7).toFixed(1)}%`);return`clip-path:polygon(${P.join(',')})`};
const por=(id,m='n',c='')=>`<img class="por ${c}" src="art/p/${id}_${m}.webp" alt="" draggable="false">`,bgi=n=>`url(art/s/${n}.webp)`;
const nm=id=>PE[id]?PE[id][0]:'';
/* ---------- 提示、转场 ---------- */
let tipT=0;function toast(t,ms=2200){const e=$('#tip');e.innerHTML=`<div>${t}</div>`;e.className='on';clearTimeout(tipT);tipT=setTimeout(()=>e.className='',ms)}
function shake(k=1){app.style.setProperty('--sk',k);const b=$('#bg');for(const e of[b,$('#act'),$('#ui')]){e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')}}
/* 斜着扫一刀换场 */
async function wipe(f,t){const e=document.createElement('div');e.className='wipe';e.innerHTML=`<b></b><b></b><b></b>${t?`<h1>${scrap(t)}</h1>`:''}`;$('#fx').appendChild(e);SX.swipe();await slp(330);try{f()}catch(x){setTimeout(()=>{throw x})}await slp(t?1150:120);e.classList.add('out');setTimeout(()=>e.remove(),420);await slp(160)}
/* 大字砸下来 */
function slam(t,c='',ms=900){const e=document.createElement('div');e.className='slam '+c;e.innerHTML=scrap(t,1.4);$('#fx').appendChild(e);setTimeout(()=>e.classList.add('out'),ms);setTimeout(()=>e.remove(),ms+350)}
/* 列表自己管拖动：横过来以后，有的手机划不动 */
function drag(el){let y=null,s=0,mv=0;el.addEventListener('pointerdown',e=>{y=XY(e)[1];s=el.scrollTop;mv=0});el.addEventListener('pointermove',e=>{if(y==null||e.pointerType==='mouse'&&!e.buttons)return;const d=XY(e)[1]-y;if(Math.abs(d)>6)mv=1;if(mv)el.scrollTop=s-d});const up=()=>{y=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up);el.addEventListener('click',e=>{if(mv){e.stopPropagation();e.preventDefault();mv=0}},true);return el}
/* 弹页 */
let panBack=null;function panel(t,h,o={}){const p=$('#pan');p.className='on '+(o.c||'');p.innerHTML=`<div class="pbg"></div><div class="ph">${scrap(t)}${o.tab||''}</div><div class="pb">${h}</div><button class="px" aria-label="关上"><i>✕</i></button>`;panBack=o.back||null;p.querySelector('.px').onclick=()=>{SX.tap();closeP()};drag(p.querySelector('.pb'));SX.paper();return p.querySelector('.pb')}
function closeP(){const b=panBack;panBack=null;const p=$('#pan');p.className='';p.innerHTML='';if(b)b()}
const popen=()=>$('#pan').classList.contains('on');
