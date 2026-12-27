/* 奶蛙台球 · 斯诺克规则。g.on：r 打红 / c 打任意彩 / y g n b p k 清彩按顺序 */
(function(G){"use strict";const P=typeof module!=="undefined"?require("./phys.js"):G.PH,V={r:1,y:2,g:3,n:4,b:5,p:6,k:7},NM={r:"红球",y:"黄球",g:"绿球",n:"棕球",b:"蓝球",p:"粉球",k:"黑球",w:"白球"},SQ="ygnbpk",{R,W,L,SPOT}=P;
const make=(reds,first=0)=>({reds,B:P.rack(reds),on:"r",sc:[0,0],br:[0,0],hi:[0,0],turn:first,cur:0,hand:1,free:0,over:-1,cc:0,log:[]});
const left=g=>g.B.filter(o=>o.c==="r"&&o.on).length,col=(g,c)=>g.B.find(o=>o.c===c);
/* 台面上还剩多少分 */const rest=g=>{const n=left(g);let t=n*8+(g.on==="c"?7:0);for(const c of SQ)if(n||g.on==="c"||g.on==="r"||(SQ.includes(g.on)&&SQ.indexOf(c)>=SQ.indexOf(g.on)))t+=V[c];return t};
const ok=(g,o,nom)=>{if(g.free)return true;if(g.on==="r")return o.c==="r";if(g.on==="c")return nom?o.c===nom:o.c!=="r"&&o.c!=="w";return o.c===g.on};
const free=(B,x,y,me)=>B.every(o=>!o.on||o===me||(o.x-x)**2+(o.y-y)**2>=4*R*R);
/* 彩球放回自己的点；占了就放分值最高的空点；都占了就从自己的点往黑球那头挪 */
function spot(g,c){const o=col(g,c),t=[SPOT[c],...[..."kpbngy"].map(k=>SPOT[k])];let q=t.find(p=>free(g.B,p[0],p[1],o));if(!q){let[x,y]=SPOT[c];while(!free(g.B,x,y,o)&&y<L-R)y+=.002;if(y>=L-R){y=SPOT[c][1];while(!free(g.B,x,y,o)&&y>R)y-=.002}q=[x,y]}Object.assign(o,P.mk(o.id,o.c,q[0],q[1]))}
/* 白球能不能直接看到这颗球的一边（两边都露才不算斯诺克：用来判自由球） */
function sees(g,a,o){const dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy),nx=-dy/d,ny=dx/d;const clr=s=>{const tx=o.x+nx*s*2*R*.98-a.x,ty=o.y+ny*s*2*R*.98-a.y,l=Math.hypot(tx,ty),ux=tx/l,uy=ty/l;return g.B.every(q=>{if(!q.on||q===a||q===o||(g.on==="r"&&q.c==="r"&&!g.free))return true;const k=(q.x-a.x)*ux+(q.y-a.y)*uy;if(k<=0||k>=l)return true;return Math.abs((q.x-a.x)*uy-(q.y-a.y)*ux)>=2*R*.995})};return clr(1)&&clr(-1)}
const snk=g=>{const a=g.B[0];if(!a.on)return false;const T=g.B.filter(o=>o.on&&o.c!=="w"&&ok({...g,free:0},o));return T.length>0&&!T.some(o=>sees(g,a,o))};
/* 一杆打完：ev 是物理记下来的事，nom 是指定的彩球。返回这一杆怎么算 */
function judge(g,ev,nom){const me=g.turn,op=1-me,hit=ev.find(e=>e.t==="b"&&(e.a===0||e.b===0)),fb=hit&&g.B.find(o=>o.id===(hit.a===0?hit.b:hit.a)),pot=ev.filter(e=>e.t==="p").map(e=>g.B.find(o=>o.id===e.a)),pr=[];let foul=0,why="";const fl=(v,t)=>{v=Math.max(4,v);if(v>foul){foul=v;why=t}};
 const onV=g.on==="c"?V[nom]||7:V[g.on];
 /* 自由球：先碰的那颗当成该打的球 */const fr=g.free&&fb?fb:null;
 if(!fb)fl(onV,"没碰到球");else if(!ok(g,fb,nom))fl(Math.max(onV,V[fb.c]),`先碰到${NM[fb.c]}`);
 let pts=0;for(const o of pot){if(o.c==="w"){fl(onV,"白球进袋");continue}const good=fr?(o===fr||o.c===g.on||(g.on==="r"&&o.c==="r")):ok(g,o,nom)&&(g.on!=="c"||o.c===(nom||fb&&fb.c));if(!good)fl(Math.max(onV,V[o.c]),`${NM[o.c]}误进`);else{pr.push(o);pts+=fr&&o===fr?V[g.on==="c"?"k":g.on]:V[o.c]}}
 const was=g.on,fre=g.free;g.free=0;const res={foul,why,pts:0,pot:pr.map(o=>o.c),again:0,over:-1,white:pot.some(o=>o.c==="w"),was};
 const back=()=>{for(const o of pot)if(o.c!=="r"&&o.c!=="w"){const seq=SQ.includes(was)&&!foul&&o.c===was&&!(fre&&o===fr&&o.c!==was);if(!seq)spot(g,o.c)}};
 if(foul){g.sc[op]+=foul;g.br[me]=0;back();if(res.white)g.hand=1;/* 犯规后该打什么：还有红就红，没有就最小的彩 */g.on=left(g)?"r":SQ.includes(was)?was:"y";
  if(was==="k"&&!left(g)&&g.on==="k"){/* 只剩黑球：犯规就结束 */res.over=1}
  g.turn=op;if(!g.hand&&snk(g)){g.free=1;res.free=1}}
 else{if(pts){g.sc[me]+=pts;g.br[me]+=pts;g.hi[me]=Math.max(g.hi[me],g.br[me]);res.pts=pts;res.again=1;back();
   if(was==="r")g.on="c";else if(was==="c")g.on=left(g)?"r":"y";else if(!(fre&&!pr.some(o=>o.c===was))){const i=SQ.indexOf(was);if(i===5)res.over=1;else g.on=SQ[i+1]}}
  else{back();g.br[me]=0;g.turn=op;g.on=left(g)?"r":was==="c"?"y":SQ.includes(was)?was:"y"}}
 if(res.over===1){if(g.sc[0]===g.sc[1]){/* 平分：黑球放回去，再打一颗定输赢 */res.over=-1;res.re=1;spot(g,"k");g.on="k";g.hand=1;g.turn=Math.random()<.5?0:1}else g.over=g.sc[0]>g.sc[1]?0:1}
 return res}
/* 自由球摆在 D 形区里 */const inD=(x,y)=>{const dx=x-W/2,dy=y-SPOT.n[1];return dy<=0&&dx*dx+dy*dy<=.292*.292};
const X={V,NM,SQ,make,left,rest,ok,spot,snk,sees,judge,inD,free,col};if(typeof module!=="undefined")module.exports=X;else G.RU=X})(typeof window!=="undefined"?window:globalThis);
