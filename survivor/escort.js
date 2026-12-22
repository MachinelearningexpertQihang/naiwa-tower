/* 奶蛙幸存者 1.5
   1) 护送幸存者：第 3 波起，地图上会出现被困的幸存者。走过去待一会儿就能救下来，他们会跟着你、自己开枪，
      但战斗力弱、血也少，被怪撞到、被子弹打到会掉血，倒下就没了。每波结束还活着的幸存者，每人多给奶滴。
   2) 第二局起要先关注作者（只在带 follow.js 的包里生效；233 / TapTap 包没有 follow.js，不会拦） */

const ESC={max:4,needT:1.1,cd:.9};
const ESC_POOL=["hr","hp","kn","m6","tf","hg","fj"];
function escHp(){return 14+G.wave*3}
function escDmg(){return 2+G.wave*.9}

/* ---------- 被困的幸存者（笼子） ---------- */
function escSpawnCage(){if(!G||!WV||WV.cage||WV.done)return;if((G.esc||[]).length>=ESC.max)return;
 const have=new Set((G.esc||[]).map(f=>f.k));const pool=ESC_POOL.filter(k=>!have.has(k)&&k!==G.char);if(!pool.length)return;
 const a=rnd(0,TAU),d=rnd(170,260);let x=clamp(P.x+Math.cos(a)*d,40,WW-40),y=clamp(P.y+Math.sin(a)*d,70,WH-40);
 WV.cage={x,y,k:pick(pool),t:0,hold:0};addTx(P.x,P.y-34,"有幸存者被困住了！","#7BE0A0",1);AU.sfx("unlock");
 UI.banner("救救我！","跟着箭头找到被困的幸存者")}

function escUpdate(dt){if(!G||!WV||!RUN||PAUSE)return;G.esc=G.esc||[];
 /* 刷笼子：第 3 波起、非首领波，开打一阵后有一半机会出现 */
 if(!WV.cageRoll&&WV.t>6&&G.wave>=3&&!isBossWave(G.wave)){WV.cageRoll=1;if(Math.random()<.55)escSpawnCage()}
 const C=WV.cage;if(C){C.t+=dt;const dd=hyp(P.x-C.x,P.y-C.y);
  if(dd<30){C.hold+=dt;if(C.hold>=ESC.needT){WV.cage=null;const k=C.k,mx=escHp();G.esc.push({k,hp:mx,max:mx,x:C.x,y:C.y,cd:rnd(0,.6),face:1,hurt:0});
   AU.sfx("chest");AU.voice&&AU.voice("chest");poof(C.x,C.y,16,"#7BE0A0");UI.banner(`救下了${CHARS[k].n}！`,"它战斗力弱，记得保护它");buzz&&buzz(30)}}
  else C.hold=Math.max(0,C.hold-dt*2)}
 /* 跟随、开枪、挨打 */
 const L=G.esc;for(let i=L.length-1;i>=0;i--){const f=L[i];
  const ang=i/Math.max(1,L.length)*TAU+TIME*.4,tx=P.x+Math.cos(ang)*26,ty=P.y+Math.sin(ang)*16;
  const dx=tx-f.x,dy=ty-f.y,dd=hyp(dx,dy);if(dd>2){const sp=Math.min(dd*5,ST().speed?110*(1+ST().speed/100):110);f.x+=dx/dd*sp*dt;f.y+=dy/dd*sp*dt;if(Math.abs(dx)>1)f.face=dx>0?1:-1}
  if(dd>260){f.x=P.x;f.y=P.y}
  f.cd-=dt;if(f.cd<=0){let best=null,bd=150;near(f.x,f.y,150,e=>{if(e.hp<=0||e.sp<1)return;const q=hyp(e.x-f.x,e.y-f.y);if(q<bd){bd=q;best=e}});
   if(best){f.cd=ESC.cd;hitEnemy(best,escDmg(),null,(best.x-f.x)/30,(best.y-f.y)/30,6,1);(WV.etr=WV.etr||[]).push({x:f.x,y:f.y-10,x2:best.x,y2:best.y-8,t:.12});AU.sfx("dart")}else f.cd=.25}
  if(f.hurt>0)f.hurt-=dt;
  if(f.hurt<=0)near(f.x,f.y,24,e=>{if(f.hurt>0||e.hp<=0||e.sp<1)return;if(hyp(e.x-f.x,(e.y-f.y)*1.2)<e.r+8){f.hp-=e.dmg;f.hurt=.5;addTx(f.x,f.y-22,"-"+e.dmg,"#FF6A6A")}});
  for(let j=WV.eb.length-1;j>=0;j--){const b=WV.eb[j];if(hyp(b.x-f.x,b.y-(f.y-8))<b.r+8){f.hp-=b.dmg;WV.eb.splice(j,1);addTx(f.x,f.y-22,"-"+b.dmg,"#FF6A6A")}}
  if(f.hp<=0){L.splice(i,1);poof(f.x,f.y,14,"#C9C3D6");AU.sfx("hurt");addTx(f.x,f.y-30,`${CHARS[f.k].n}倒下了……`,"#C9C3D6",1);andiSay&&andiSay("hurt")}}
 if(WV.etr)for(let i=WV.etr.length-1;i>=0;i--)if((WV.etr[i].t-=dt)<=0)WV.etr.splice(i,1)}

function escDraw(){if(!G||!WV)return;const C=WV.cage;
 if(C){const x=C.x,y=C.y;shadow(x,y,10);spr(CHARS[C.k].spr,x,y,false,.85,.85,Math.sin(TIME*6)*.05);
  cx.fillStyle="#5E5A6E";for(let k=-12;k<=12;k+=6)cx.fillRect(x+k-1,y-34,2,34);cx.fillRect(x-14,y-36,28,3);cx.fillRect(x-14,y-1,28,3);
  cx.fillStyle="#7BE0A0";const by=y-46+Math.sin(TIME*5)*2;cx.beginPath();cx.moveTo(x-5,by);cx.lineTo(x+5,by);cx.lineTo(x,by+6);cx.fill();
  if(C.hold>0){cx.strokeStyle="#7BE0A0";cx.lineWidth=3;cx.beginPath();cx.arc(x,y-16,22,-Math.PI/2,-Math.PI/2+TAU*C.hold/ESC.needT);cx.stroke()}
  /* 不在屏幕里：屏幕边缘画箭头 */
  if(x<CAM.x||x>CAM.x+W||y<CAM.y||y>CAM.y+H){const sx=P.x,sy=P.y,a=Math.atan2(y-sy,x-sx),ex=clamp(sx+Math.cos(a)*150,CAM.x+14,CAM.x+W-14),ey=clamp(sy+Math.sin(a)*150,CAM.y+70,CAM.y+H-30);
   cx.save();cx.translate(ex,ey);cx.rotate(a);cx.fillStyle="#1D1A22";cx.beginPath();cx.moveTo(10,0);cx.lineTo(-7,-8);cx.lineTo(-7,8);cx.fill();cx.fillStyle="#7BE0A0";cx.beginPath();cx.moveTo(8,0);cx.lineTo(-5,-6);cx.lineTo(-5,6);cx.fill();cx.restore()}}
 for(const f of (G.esc||[])){shadow(f.x,f.y,7);if(f.hurt>.3&&(TIME*20|0)%2)continue;spr(CHARS[f.k].spr,f.x,f.y,f.face<0,.72,.72,0);
  const w=18,k=Math.max(0,f.hp/f.max);cx.fillStyle="#1D1A22";cx.fillRect(f.x-w/2-1,f.y-30,w+2,4);cx.fillStyle=k>.5?"#7BE0A0":k>.25?"#F2C14E":"#E8473B";cx.fillRect(f.x-w/2,f.y-29,w*k,2)}
 if(WV.etr){cx.strokeStyle="#BFF5D0";cx.lineWidth=1;for(const t of WV.etr){cx.globalAlpha=t.t/.12;cx.beginPath();cx.moveTo(t.x,t.y);cx.lineTo(t.x2,t.y2);cx.stroke()}cx.globalAlpha=1}}

{const _ud=updDrops;updDrops=function(dt){try{escUpdate(dt)}catch(e){}return _ud.apply(this,arguments)}}
{const _ds=drawSpecials;drawSpecials=function(){_ds.apply(this,arguments);try{escDraw()}catch(e){}}}
/* 每波开始：幸存者回到身边，回点血 */
{const _sw=startWave;startWave=function(){_sw.apply(this,arguments);if(!G.esc)G.esc=[];for(const f of G.esc){f.x=P.x+rnd(-20,20);f.y=P.y+rnd(-14,14);f.max=escHp();f.hp=Math.min(f.max,f.hp+f.max*.35)}}}
/* 每波结束：活着的幸存者，每人多给奶滴 */
{const _aw=afterWave;afterWave=function(){const n=(G&&G.esc||[]).length;if(n){const bonus=Math.round(n*(3+G.wave)*goldCut());G.money+=bonus;try{srcAdd("mis",bonus)}catch(_){}setTimeout(()=>UI.banner(`保护了 ${n} 位幸存者`,`奶滴 +${bonus}`),300)}return _aw.apply(this,arguments)}}
/* 新的一局：幸存者清空 */
{const _nr=newRun;newRun=function(){const r=_nr.apply(this,arguments);if(G)G.esc=[];return r}}

/* ---------- 第二局起要先关注作者 ---------- */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#pgo,#fgo,#dgo");if(!b)return;
 if(b.dataset.ok==="1"){b.dataset.ok="";return}
 if((META.runs||0)<1||META.followed||typeof window.FOLLOW_GATE!=="function")return;
 e.stopPropagation();e.preventDefault();
 window.FOLLOW_GATE({title:"关注作者，开始第二局",desc:"第一局是免费体验～<br>关注 {who}，<br>就能一直玩下去！",noTxt:"先不玩了",
  ok:()=>{META.followed=1;saveMeta();b.dataset.ok="1";setTimeout(()=>b.click(),30)},no:()=>{}})},true);

/* 1.5 更新信 */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v15",t:"1.5 更新：救救幸存者！",p:[
 "· 从第 3 波开始，地图上会出现<b>被关在笼子里的幸存者</b>。跟着绿色箭头找到笼子，站在旁边一会儿就能把他救出来。",
 "· 救出来的幸存者会跟着你一起打怪，最多带 <b>4 个</b>。他们比较弱，被围住会倒下，要边打边护着他们。",
 "· 每波结束，活着的幸存者越多，奖励的金奶滴越多。",
 "· 第二局开始前会请你<b>关注一下作者</b>，谢谢你陪奶蛙玩！"]});
/* 1.6 更新信 */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v16",t:"1.6 更新：电脑、iPad 横屏能玩啦",p:[
 "电脑和 iPad 横着拿，现在是<b>横屏版</b>：战场变宽，看得更远；商店也变宽了，4 件商品排一行。",
 "电脑上用 <b>WASD 或方向键</b>走路，<b>空格</b>是奶蛙笑，<b>Esc</b> 暂停。修好了：按方向键页面乱滚、切走窗口回来奶蛙自己一直走。",
 "安迪的小店<b>开业特价</b>：第 1 波 5 折，之后慢慢回到原价（第 6 波起原价）。前两波终于买得起东西了！"]});
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v161",t:"1.6.1：神话武器来了！",p:[
 "两把一样的<b>传说（橙色）</b>武器，现在还能再合成一次，变成<b>神话（红色）</b>：伤害 ×1.6、出手更快。",
 "每有一把神话武器，<b>奶滴吸附范围 +40%</b>，站着不动也能把一大片奶滴吸过来。神话武器也能进化哦。",
 "<b>装备也能合成了</b>：三个一样的装备自动合成一个高一级的（白→蓝→紫→橙→红），合成后的一件顶 4 个，攒第三个更划算！装备合到神话，同样吸附范围 +40%。",
 "地上的奶滴现在会<b>很快互相靠拢、合成大的</b>，攒到 20 滴以上会变成一个大金瓶，不会再满地都是小奶滴啦。"]});
