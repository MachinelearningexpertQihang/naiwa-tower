/* 拼豆店 30 秒：在真游戏页面里跑。SC(t) 一帧一帧叫，120 拍，一拍 .5 秒 */
(()=>{const B=.5,LOG=[];let TT=0;window.LOGS=LOG;for(const k of Object.keys(SX)){const f=SX[k];if(typeof f==='function'&&k!=='wake'&&k!=='toggle')SX[k]=(...a)=>{LOG.push([+TT.toFixed(3),k,...a.filter(x=>typeof x!=='object')])}}
const st=document.createElement('style');st.textContent=`#toast,#tip,#stars,#dt,.top,#hud,#dr,#dp,#go,#tools,#sh{display:none!important}.pg{transition:none!important}#panel{visibility:hidden;height:250px!important;min-height:0!important;max-height:none!important}#done{padding-bottom:70px}
#cap{position:fixed;left:0;right:0;z-index:50;text-align:center;white-space:nowrap;font-family:'NW Black';pointer-events:none;line-height:1}#cap span{display:inline-block;position:relative;color:#e8591c;-webkit-text-stroke:14px #fffaf0;paint-order:stroke fill;filter:drop-shadow(0 5px 0 rgba(120,60,20,.35));transform-origin:50% 100%}
#ph{position:fixed;z-index:20;background:#fff;box-shadow:0 14px 30px rgba(80,40,16,.45);transform-origin:50% 50%;display:none}#ph img{position:absolute;inset:0;width:100%;height:100%;display:block}#hand{position:fixed;z-index:30;width:120px;height:140px;left:0;top:0;display:none}
#ov{position:fixed;inset:0;z-index:40;pointer-events:none}#pill{position:fixed;left:50%;z-index:51;top:735px;padding:15px 26px;border-radius:40px;background:#fffaf0;color:#5a3b28;font-size:27px;white-space:nowrap;box-shadow:0 5px 0 #d8b98c,0 12px 24px #6b3d1a55;display:none}#pill b{color:#fff;background:#e8591c;border-radius:20px;padding:5px 13px;margin-right:12px;font-weight:400}`;document.head.append(st);
document.body.insertAdjacentHTML('beforeend',`<div id="cap"></div><div id="ph"><img src="/promo/beads/photo.jpg"></div><svg id="hand" viewBox="0 0 120 140"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f3ae22"/></linearGradient></defs><path d="M22 10c8-6 17-2 20 7l12 34c9-6 17-4 21 2 8-5 16-2 19 5 9-3 16 2 17 10 3 22 2 44-9 60l-3 12H50c-10-14-24-26-32-42-3-8 4-15 12-11l9 6L17 26c-2-6 0-12 5-16z" fill="url(#hg)" stroke="#fffaf0" stroke-width="5" stroke-linejoin="round"/></svg><canvas id="ov"></canvas><div id="pill"><b>B站 搜</b>群星游戏厅</div>`);
const ov=$('#ov'),oq=ov.getContext('2d');ov.width=innerWidth*2;ov.height=innerHeight*2;
const out=u=>{u=cl(u,0,1);return 1+2.9*Math.pow(u-1,3)+1.9*Math.pow(u-1,2)},beat=t=>Math.exp(-((t/B)%1)*5);          // 弹出来、过头一点再回来
// ---- 字：一个个蹦出来，跟着拍子压一压 ----
let capK='';function cap(s,t0,t,y,fz,dt=.055,end=99){const e=$('#cap'),k=s+t0;if(t<t0||t>end){if(capK===k){e.innerHTML='';capK=''}return}if(capK!==k){capK=k;e.innerHTML=[...s].map(c=>`<span>${c}</span>`).join('');e.style.fontSize=fz+'px';e.style.top=y+'px'}[...e.children].forEach((c,i)=>{const u=(t-t0-i*dt)/.30,s=u<=0?0:out(u),q=beat(t-i*.02)*.10*(u>1?1:0),x=t>end-.18?(end-t)/.18:1;c.style.transform=`translateY(${(1-Math.min(1,s))*40-8*q*10*.3}px) scale(${s*(1+q*.7)*x},${s*(1-q)*x}) rotate(${(i%2?1:-1)*3*(u>0?1:0)}deg)`})}
// ---- 转场：一大把大豆子从上面掉下来盖过去 ----
const spB={},ball=k=>spB[k]||(spB[k]=(()=>{const c=CV(260,260);BD.draw(c.getContext('2d'),8,8,244,k,0,0);return c})());let sd=3;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647,K2='cdefijmnopqrsuvz'.split('').filter(k=>PC[k]),RAIN=Array.from({length:120},(_,i)=>({x:((i%8)+.5)/8+(rr()-.5)*.08,y:(i/8|0)/15,s:150+rr()*50,k:K2[rr()*K2.length|0],a:rr()*6}));
function rain(t){oq.clearRect(0,0,ov.width,ov.height);for(const c of[4.0,10,18,22,26]){if(c===4)continue;const u=(t-c+.30)/.62;if(u<=0||u>=1)continue;const w=ov.width,h=ov.height;for(const r of RAIN){const y=(r.y*1.25-1.45+u*2.55)*h,x=r.x*w,s=r.s*2*.62;if(y<-s||y>h+s)continue;oq.save();oq.translate(x,y);oq.rotate(r.a+u*3);oq.drawImage(ball(r.k),-s/2,-s/2,s,s);oq.restore()}}}
const zoom=(a,b=1)=>{cv.style.transformOrigin='50% 45%';cv.style.transform=`scale(${a},${a*b})`};
const hand=(x,y,on=1,press=0)=>{const h=$('#hand');h.style.display=on?'block':'none';h.style.transform=`translate(${x-26}px,${y-10+press}px) scale(1.12)`};
const once={},at=(k,t,T0,f)=>{if(t>=T0-1e-4&&!once[k]){once[k]=1;f()}};
// ---- 拼 ----
let H_=[270,900];function startBoard(id){const p=PID[id];S.made=5;start(p,null,{ref:{t:'p',id}});P.t0=0;fit()}
function autofill(n){const N=P.n,o=org();let last=null;for(let q=0;q<n;q++){if(!P.left[P.col]){const nx=P.ord.find(k=>P.left[k]>0);if(!nx)break;pickCol(nx)}let best=-1,bd=1e9;const hx=(H_[0]-o.x)/o.u,hy=(H_[1]-o.y)/o.u;for(let i=0;i<N*N;i++)if(P.g[i]===P.col&&!P.cell[i]){const x=i%N+.5,y=(i/N|0)+.5,d=Math.abs(x-hx)*.55+Math.abs(y-hy)*1.0+y*.35;if(d<bd){bd=d;best=i}}if(best<0)break;P.left[P.col]--;P.put++;drop(best,P.col);last=best;const X=o.x+(best%N+.5)*o.u,Y=o.y+((best/N|0)+.5)*o.u;H_[0]+=(X-H_[0])*.35;H_[1]+=(Y-H_[1])*.35}return last}
// ---- 自由拼：从中间一圈圈往外冒 ----
let FO=null;function freeBoard(id){const p=PID[id],N=p.g.length;start(null,N);P.free=1;const L=[];p.g.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')L.push([y*N+x,k,Math.hypot(x-N/2,y-N/2)+rr()*2.5])}));L.sort((a,b)=>a[2]-b[2]);FO={L,i:0};document.querySelector('#tray').innerHTML&&0}
const pour=n=>{for(let q=0;q<n&&FO.i<FO.L.length;q++){const[i,k]=FO.L[FO.i++];P.cell[i]||P.put++;drop(i,k)}};
// ---- 店 ----
const POP=[],pop=(o,s)=>POP.push({o,s,t:TT});
function dec(k,x,y,s=1){S.dec[k]=1;S.pos[k]=[x,y,.01];pop(S.pos[k],s);SX.boop(POP.length);const[a,b]=[x*W,DEC[k][3]==='c'?H-330:SH.top+y*(H-290-SH.top)];SH.puff(a,b)}
function hang(id,x,y,s=1){const w={t:'p',id,x,y,s:.01};S.wall.push(w);pop(w,s);SX.boop(POP.length);SH.puff(x*W,SH.top+y*(H-290-SH.top)+20)}
const PLAN=[[.5,()=>{S.eq.ctr='c1';SX.boing()}],[1,()=>{S.eq.wall='w2';SX.boing()}],[1.5,()=>dec('win',.80,.17,1.05)],[1.75,()=>dec('shelf',.80,.47,1)],[2,()=>dec('flag',.42,.05,1.1)],[2.25,()=>dec('clock',.12,.20,1)],[2.5,()=>dec('plant',.09,0,1)],[2.75,()=>dec('radio',.68,0,1)],[3,()=>dec('neon',.40,.19,1.15)],[3.5,()=>hang('whale',.145,.37,.95)],[3.75,()=>hang("sakura",.355,.37,.85)],[4,()=>hang('cat',.565,.36,.86)],[4.25,()=>hang('berry',.12,.60,1)],[4.5,()=>dec('pend',.36,0,.9)],[4.75,()=>dec('fish',.885,0,.95)],[5,()=>dec('lights',.5,.0,1.1)],[5.5,()=>{S.eq.wall='w5';S.eq.ctr='c3';SX.boing()}]];
const cust=(a,s)=>{S.q[S.qi]={w:WHO.findIndex(w=>w.a===a),l:0,r:{t:'p',id:'frog'},x:1};SH.call();WHO[S.q[S.qi].w].l[0]};
// ---- 片尾的一墙作品 ----
const EN=['nw','whale','sakura','cat','rocket','donut','frog','heart','panda','balloon','berry','fox','octo','star','cake','chick','rose','moon','peng','dino','crown','bunny','house','butter','icec','bug','puppy','cherry'];
function ending(t){const q=g;q.setTransform(D,0,0,D,0,0);q.drawImage(wood,0,0,W,H);const G=q.createRadialGradient(W/2,H*.46,40,W/2,H*.46,H*.62);G.addColorStop(0,'rgba(255,248,222,.75)');G.addColorStop(1,'rgba(255,236,200,0)');q.fillStyle=G;q.fillRect(0,0,W,H);const u=t-26,b=Math.floor(u/B);EN.forEach((id,i)=>{const c=i%4,r=i/4|0,x=W*(c+.5)/4,y=74+r*137,k=out((u-.05-(Math.abs(c-1.5)+Math.abs(r-3))*.07)/.32),i_=SH.piece({t:'p',id});if(k<=0||!i_)return;const on=(c+r+b)%2===0,h=on?beat(u):0,s=(116*(1+.10*h))/Math.max(i_.width,i_.height)*k;q.save();q.translate(x,y+Math.sin(u*2+i)*2-h*13);q.rotate((on?1:-1)*.05*beat(u)*(b%2?1:-1)+Math.sin(i*7)*.06);q.scale(1+h*.04,1-h*.02);q.shadowColor='rgba(80,40,16,.42)';q.shadowBlur=10*D;q.shadowOffsetY=6*D;q.drawImage(i_,-i_.width*s/2,-i_.height*s/2,i_.width*s,i_.height*s);q.restore()});
 const k=out((u-.75)/.4);if(k>0){const h=beat(u)*.03;q.save();q.translate(W/2,H*.485);q.rotate(-.03);q.scale(k*(1+h),k*(1-h));q.shadowColor='rgba(80,40,16,.45)';q.shadowBlur=26*D;q.shadowOffsetY=12*D;q.fillStyle='#fffaf0';q.beginPath();q.roundRect(-W*.46,-92,W*.92,184,46);q.fill();q.shadowColor='transparent';q.lineWidth=5;q.strokeStyle='#f7bd2c';q.setLineDash([2,15]);q.lineCap='round';q.beginPath();q.roundRect(-W*.46+13,-79,W*.92-26,158,36);q.stroke();q.setLineDash([]);q.restore()}
 const p=$('#pill'),z=out((u-1.75)/.35);p.style.display=u>1.75?'block':'none';p.style.transform=`translateX(-50%) scale(${z*(1+beat(u)*.03)})`}
window.SC=function(t){TT=t;const dt=1/30;window.HOLD=1;let mode=t<10?'P':t<18?'S':t<26?'P':'E';
 // 一、拼
 at('a',t,0,()=>startBoard('nw'));
 if(t<4){if(t>.55){autofill(t>3.55?14:4+(t>1.5?1:0));hand(H_[0],H_[1],t<3.75)}else hand(270+(1-t/.55)*160,1000-out(t/.55)*380,1)}
 // 二、熨、揭
 at('full',t,4.0,()=>{for(let i=0;i<P.g.length;i++)if(P.g[i]&&!P.cell[i])P.cell[i]=P.g[i];P.an=[];P.full=1;P.left={};redraw();hand(0,0,0);toIron()});
 if(t>4.68&&t<6.9&&P&&P.mode==='iron'){S.up.iron=2;S.up.pad=3;const u=(t-4.68)/2.1,o=org(),w=P.n*o.u;P.f={x:o.x+w*(.5+.36*Math.sin(u*6.283*2.0)),y:o.y+w*(.12+.80*cl(u,0,1))+34};if(u>1)P.f.x=o.x+w*.9;for(let i=0;i<P.h.length;i++)if(P.cell[i]&&P.h[i]>1.15)P.h[i]=1.15}
 at('peel',t,6.95,()=>{P.f=null;for(let i=0;i<P.h.length;i++)if(P.cell[i])P.h[i]=.98+.1*Math.random();redraw();toPeel();P.pgo=1});at('cf',t,8.5,()=>{conf();SX.ta()});
 // 三、店
 at('shop',t,10,()=>{P=null;Object.assign(S,{dec:{},pos:{},wall:[],eq:{wall:'w0',ctr:'c0'},rep:1300});$('#stars').innerHTML='';show('home');SH.geo();cust('ck')});
 if(mode==='S'){const s=t-10;PLAN.forEach(([a,f],i)=>at('p'+i,s,a,f));for(const p of POP){const u=(t-p.t)/.34,v=p.s*Math.max(.01,out(u))*(u>1?1+.035*beat(t):1);if(Array.isArray(p.o))p.o[2]=v;else p.o.s=v}at('go1',s,2.6,()=>SH.go(''));at('c2',s,4.0,()=>cust('ctp'));at('joy',s,6,()=>SH.react(3,60));if(s>4.95&&s<5.9)0}
 // 四、想拼什么就拼什么
 [['whale',18],['sakura',19.33],['rocket',20.67]].forEach(([id,a])=>at('f'+id,t,a,()=>{show('play');freeBoard(id);if(a>18)SX.boing()}));if(t>=18&&t<22&&FO)pour(Math.ceil(FO.L.length/26));
 // 五、照片
 at('ph',t,22,()=>{FO=null;const im=$('#ph img'),G=toGrid(im,48,26,1.0,1.32);start(null,48);P.free=1;FO={G};});
 {const p=$('#ph');if(t>=22&&t<26&&P){const o=org(),s=P.n*o.u,u=out((t-22)/.4),w=cl((t-23.0)/1.45,0,1);p.style.display=w<1?'block':'none';p.style.left=o.x+'px';p.style.top=o.y+'px';p.style.width=p.style.height=s+'px';p.style.transform=`scale(${.3+.7*u}) rotate(${(1-u)*-14}deg)`;p.style.clipPath=`inset(${w*100}% -40px -40px -40px)`;const n=Math.floor(w*48+.01);FO.y=FO.y||0;while(FO.y<n){for(let x=0;x<48;x++)drop(FO.y*48+x,FO.G[FO.y][x]);FO.y++}hand(0,0,0);if(t>24.6){const k=(t-24.6)/.55*70;let c=0;for(let i=0;i<2304;i++){const d=i%48*.45+(i/48|0),h=cl((k-d)/9,0,1)*1.0;if(P.cell[i]&&h>P.h[i]+.12||h===1&&P.h[i]<1&&P.cell[i]){P.h[i]=h;c=1}}if(c)redraw()}}else p.style.display='none'}
 at('end',t,26,()=>{P=null;show('home')});
 step(dt);if(mode==='E')ending(t);else if(P)draw(dt);else SH.draw(dt);
 // 整块画面跟着弹
 const cut=[0,10,18,22,26].filter(c=>t>=c).pop(),u=t-cut;let z=1+.10*Math.exp(-u*7)*Math.cos(u*13);if(mode==='S'){z+=.014*beat(t);for(const a of[10.5,11,15.5])if(t>=a)z+=.06*Math.exp(-(t-a)*7)*Math.cos((t-a)*16)}if(t>=18&&t<22){const v=(t-18)%1.3333;z+=.07*Math.exp(-v*7)*Math.cos(v*15)}if(t>8.0&&t<10)z+=.02*beat(t);zoom(z);
 rain(t);
 cap('拼豆，开始！',.15,t,66,80,.05,3.95);cap('熨一熨',4.25,t,66,92,.07,6.85);cap('揭开！',7.0,t,820,104,.08,9.75);cap('把小摊开成大店',10.35,t,760,66,.05,17.75);cap('想拼什么就拼什么',18.25,t,70,58,.04,21.75);cap('照片也能拼',22.25,t,70,84,.055,25.75);cap('奶蛙拼豆店',26.85,t,419,86,.07);
};})();
