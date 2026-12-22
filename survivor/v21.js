/* 奶蛙幸存者 2.1：元素武器和装备（可以组合出元素反应）/ 首领宝箱更多东西 / 后期修复
   1) 元素：冰、火、雷、毒。4 把元素武器 + 4 件元素装备；身上同时有两种元素，就会触发对应的「元素反应」（6 种）。
   2) 首领宝箱：至少 2 件；身上有红色武器缺进化装备时，优先开出那件装备；奶滴 ×1.5。
   3) 小店：身上有红色武器、还缺进化装备时，这件装备更容易刷到（每个货架 22%）。
   4) 后期：精英小队 / 军团刷在离你够远的地方，并先亮 0.9 秒红圈；敌人的毒液画在爆炸上面；爆炸半透明；
      特效和伤害数字限量，后期不卡；闪避上限 50%，闪避后的无敌时间缩短。
   5) 奶滴：波末剩下的奶滴 0.6 秒内全部飞到身上，不再一闪一闪地消失。 */

/* ---------- 元素武器 ---------- */
const EL={ice:{n:"冰",c:"#9FE8FF",d:"#2E7FB8"},fire:{n:"火",c:"#FF8A3D",d:"#B8361E"},bolt:{n:"雷",c:"#FFE45A",d:"#8A6A00"},poison:{n:"毒",c:"#8BE36A",d:"#2E7A2E"}};
Object.assign(WEAPONS,{
 frost:{n:"冰霜奶枪",cls:"gun",kind:"shot",m:"ranged",dmg:[0,6,9,14,21],sc:.9,cd:[0,.85,.78,.7,.6],rng:150,spd:270,price:16,el:"ice",d:"打中会让怪变冷、变慢，连中 3 下冻住 1 秒。"},
 zap:{n:"雷电奶棒",cls:"blade",kind:"thrust",m:"melee",dmg:[0,8,12,18,27],sc:1,cd:[0,.8,.74,.66,.56],rng:64,price:16,el:"bolt",d:"戳中后放电，连到旁边 2 只怪（品级越高连得越多）。"},
 fbottle:{n:"火焰奶瓶",cls:"throw",kind:"lob",m:"ranged",dmg:[0,10,15,23,35],sc:1.1,cd:[0,1.6,1.5,1.35,1.2],rng:150,aoe:22,price:18,el:"fire",d:"落地炸开，被炸到的怪会烧 3 秒，地上还会留一小片火。"},
 toxdart:{n:"毒液飞镖",cls:"throw",kind:"shot",m:"ranged",dmg:[0,4,6,9,14],sc:.8,cd:[0,.7,.64,.58,.5],rng:160,spd:300,pr:[0,0,1,1,2],price:16,el:"poison",d:"中毒的怪每秒掉血，毒最多叠 5 层，品级越高毒越狠。"},
});
const EL_W=["frost","zap","fbottle","toxdart"];
try{for(const k of EL_W)if(!META.unW.includes(k))META.unW.push(k)}catch(e){}
/* 武器图标：用老武器的像素图换成元素配色 */
(function(){const base={frost:"pistol",zap:"tongue",fbottle:"bomb",toxdart:"dart"};
 for(const id in base){const m=WMAP[base[id]];if(!m)continue;const E=EL[WEAPONS[id].el],c=document.createElement("canvas");c.width=Math.max(...m.map(r=>r.length));c.height=m.length;const g=c.getContext("2d");
  m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(!PAL[ch])return;g.fillStyle=ch==="k"?"#1D1A22":"wmsy".includes(ch)?"#FFFFFF":(x+y)%3?E.c:E.d;g.fillRect(x,y,1,1)}));WIMG[id]=c}})();
{const SND={frost:"pistol",toxdart:"dart",zap:"stab",fbottle:"throw"};const _s=AU.sfx;AU.sfx=function(k){return _s.call(this,SND[k]||k)}}

/* ---------- 元素装备 ---------- */
Object.assign(ITEMS,{
 frostheart:{n:"寒冰之心",r:3,ic:"ice",s:{armor:1},el:"ice",d:"所有攻击 10% 让怪变冷（叠 3 层冻住 1 秒）；冻住的怪多受 30% 伤害"},
 thunder:{n:"雷云",r:3,ic:"bolt",s:{aspd:5},el:"bolt",d:"所有攻击 10% 引出闪电，连到旁边 2 只怪"},
 phoenix:{n:"不死鸟羽毛",r:3,ic:"chili",s:{dmg:4},el:"fire",d:"所有攻击 10% 点燃怪物，3 秒内一直掉血"},
 venom:{n:"毒腺",r:2,ic:"fang",s:{},el:"poison",d:"所有攻击 12% 让怪中毒（最多叠 5 层）"},
});
/* 元素反应：身上同时有两种元素就生效 */
const REACT=[
 {k:"steam",a:"ice",b:"fire",n:"蒸汽爆炸",d:"火打中变冷或冻住的怪，原地炸开一圈蒸汽"},
 {k:"super",a:"ice",b:"bolt",n:"超导",d:"闪电打中变冷或冻住的怪，伤害 ×2.5"},
 {k:"burn",a:"fire",b:"bolt",n:"爆燃",d:"闪电打中着火的怪，引爆它身上的火"},
 {k:"toxfire",a:"fire",b:"poison",n:"毒火",d:"着火的怪每烧一下多中一层毒，火伤害 +50%"},
 {k:"toxnet",a:"bolt",b:"poison",n:"剧毒电网",d:"闪电连到的怪都会中两层毒"},
 {k:"frostbite",a:"ice",b:"poison",n:"寒毒",d:"中毒的怪一直是变冷减速的状态，毒伤害 +30%"},
];
function elCount(){const c={ice:0,fire:0,bolt:0,poison:0};if(!G)return c;for(const w of G.weapons){const e=WEAPONS[w.id]&&WEAPONS[w.id].el;if(e)c[e]++}for(const k in G.items){const e=ITEMS[k]&&ITEMS[k].el;if(e&&G.items[k])c[e]+=G.items[k]}return c}
function hasR(k){return !!(G&&G.react&&G.react[k])}
function checkReact(){if(!G)return;G.react=G.react||{};const c=elCount();for(const r of REACT){if(G.react[r.k])continue;if(c[r.a]&&c[r.b]){G.react[r.k]=1;setTimeout(()=>{try{UI.banner("元素反应：「"+r.n+"」",r.d);AU.sfx("evolve")}catch(e){}},400)}}}
{const _c=calcStats;calcStats=function(){const r=_c.apply(this,arguments);try{checkReact()}catch(e){}return r}}

/* ---------- 元素效果 ---------- */
const elBase=()=>(3+G.wave*.8)*(1+Math.max(-50,ST().dmg)/100);
let EL_IN=0;
function chill(e,n){if(e.E.boss){e.slowT=Math.max(e.slowT||0,.8);return}e.chill=(e.chill||0)+n;e.slowT=Math.max(e.slowT||0,1.6);if(e.chill>=3){e.chill=0;e.stun=Math.max(e.stun||0,1);e.frz=1;AU.sfx("freeze")}}
function ignite(e,lvl){if(hasR("steam")&&(e.frz>0||(e.chill||0)>=2)){e.chill=0;e.frz=0;steam(e)}e.burn={t:3,lv:Math.max(lvl,(e.burn&&e.burn.lv)||0),tk:0}}
function poison(e,n,lvl){const p=e.psn||{st:0,t:0,lv:0,tk:0};p.st=Math.min(5,p.st+n);p.t=3.5;p.lv=Math.max(p.lv,lvl);e.psn=p;if(hasR("frostbite"))e.slowT=Math.max(e.slowT||0,.6)}
function steam(e){const R=26;WV.fx.push({ring:1,white:1,x:e.x,y:e.y-6,r:R,t:.28,T:.28});for(let i=0;i<6;i++){const a=rnd(0,TAU),s=rnd(30,80);WV.fx.push({x:e.x,y:e.y-6,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,t:rnd(.25,.45),c:"#F2F6FF",sz:2})}
 const d=elBase()*2.2;near(e.x,e.y,R+14,o=>{if(hyp(o.x-e.x,o.y-e.y)<R+o.r)hitEnemy(o,d,null,0,0,6,1)});AU.sfx("boom")}
function zapFrom(e,dmg,n){let k=0;const L=[];near(e.x,e.y,90,o=>{if(o!==e&&o.hp>0&&k<n&&hyp(o.x-e.x,o.y-e.y)<90){k++;L.push(o)}});
 L.forEach(o=>{WV.fx.push({zap:1,x0:e.x,y0:e.y-8,x1:o.x,y1:o.y-8,t:.15});let d=dmg;
  if(hasR("super")&&(o.frz>0||(o.chill||0)>=1))d*=2.5;if(hasR("burn")&&o.burn){d*=1.6;o.burn=null;WV.fx.push({ring:1,x:o.x,y:o.y-6,r:22,t:.22,T:.22})}
  if(hasR("toxnet"))poison(o,2,2);hitEnemy(o,d,null,0,0,0,1)});if(L.length)AU.sfx("zap")}
function applyEl(e,el,lvl,dmg){if(!e||e.hp<=0&&el!=="bolt")return;
 if(el==="ice")chill(e,1);else if(el==="fire")ignite(e,lvl);else if(el==="poison")poison(e,1,lvl);
 else if(el==="bolt"){if(hasR("burn")&&e.burn){e.burn=null;WV.fx.push({ring:1,x:e.x,y:e.y-6,r:22,t:.22,T:.22});hitEnemy(e,dmg*.6,null,0,0,0,1)}zapFrom(e,Math.max(2,dmg*.5),1+Math.ceil(lvl/2))}}
{const _h=hitEnemy;hitEnemy=function(e,dmg,w,kx,ky,kb,dot){
 if(e&&e.frz>0&&G&&G.items&&G.items.frostheart)dmg*=1.3;
 const r=_h.call(this,e,dmg,w,kx,ky,kb,dot);if(dot||EL_IN||!G||!WV)return r;
 EL_IN=1;try{const D=w&&w.id&&WEAPONS[w.id];if(D&&D.el){applyEl(e,D.el,w.t||1,dmg);if(D.el==="fire"&&Math.random()<.3&&WV.pools.length<120)WV.pools.push({x:e.x,y:e.y+2,t:2,T:2,r:11,dmg:elBase()*.5*(w.t||1),own:1,kind:"fire"})}
  const I=G.items;if(I.frostheart&&Math.random()<.1)applyEl(e,"ice",2,dmg);if(I.thunder&&Math.random()<.1)applyEl(e,"bolt",2,dmg);if(I.phoenix&&Math.random()<.1)applyEl(e,"fire",2,dmg);if(I.venom&&Math.random()<.12)applyEl(e,"poison",2,dmg)}catch(err){}EL_IN=0;return r}}
function elTick(dt){if(!WV||WV.done)return;const B=elBase();
 for(const e of WV.en){if(e.hp<=0)continue;
  if(e.burn){const b=e.burn;b.t-=dt;b.tk-=dt;if(b.tk<=0){b.tk=.5;hitEnemy(e,B*.45*b.lv*(hasR("toxfire")?1.5:1),null,0,0,0,1);if(hasR("toxfire"))poison(e,1,b.lv);if(!SET.lite)WV.fx.push({x:e.x+rnd(-4,4),y:e.y-10,vx:0,vy:-30,t:.3,c:Math.random()<.5?"#FF8A3D":"#FFD23E",sz:2})}if(b.t<=0)e.burn=null}
  if(e.psn){const p=e.psn;p.t-=dt;p.tk-=dt;if(p.tk<=0){p.tk=.5;hitEnemy(e,B*.16*p.st*p.lv*(hasR("frostbite")?1.3:1),null,0,0,0,1)}if(p.t<=0)e.psn=null}
  if(e.chill>0&&!(e.slowT>0))e.chill=0}}

/* ---------- 首领宝箱：至少 2 件，优先开进化装备 ---------- */
function evoNeed(){const out=[];for(const w of G.weapons){if(w.t!==4&&w.t!==6)continue;const e=EVOS.find(x=>x.from===w.id);if(e&&!G.items[e.item]&&!out.includes(e.item))out.push(e.item)}return out}
function evoWant(){const out=[];for(const w of G.weapons){const e=EVOS.find(x=>x.from===w.id);if(e&&!G.items[e.item]&&!out.includes(e.item)&&(w.t>=3||G.wave>=15))out.push(e.item)}return out}
openChest=function(c){AU.sfx("chest");const big=!!c.big;let evo=null;
 if(big)for(const w of G.weapons){const e=evoOf(w);if(e){evo={w,e};break}}
 const tri=!evo&&Math.random()<(big?.12:.04)+Math.max(0,ST().luck)/600+talentLv('chest')*.04;
 const prizes=[];const okI=k=>!UNLOCK_I[k]||META.unI.includes(k);
 const give=id=>{G.items[id]=(G.items[id]||0)+1;META.seenI[id]=1;prizes.push({id})};
 if(evo){evo.w.id=evo.e.to;evo.w.t=5;META.seenW[evo.e.to]=1;prizes.push({w:evo.e.to,from:evo.e.from})}
 const n=evo?(big?1:0):(tri?3:big?2:1);
 if(big&&!evo){const need=evoWant();if(need.length&&Math.random()<.75)give(pick(need))}
 while(prizes.length<n+(evo?1:0)){const t=big?(Math.random()<.35+G.danger*.05+(tri?.15:0)?4:3):(Math.random()<.4?3:2);
  let ids=[];for(let tt=t;tt>=1&&!ids.length;tt--)ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r===tt&&okI(k));give(pick(ids.length?ids:Object.keys(ITEMS)))}
 calcStats();try{checkCombos()}catch(e){}
 const m=Math.round((big?20+G.wave*2:6+G.wave)*(tri?2:1)*(big?1.5:1)*goldCut());G.money+=m;addXp(m);saveMeta();
 for(let k=0;k<(tri?40:big?24:14);k++){const a=rnd(0,TAU),s=rnd(40,140);WV.fx.push({x:c.x,y:c.y-8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,g:1,t:rnd(.4,.9),c:pick(["#FFD23E","#FFF6C8","#FF8FB1"]),sz:2})}
 CHESTQ.q.push({prizes,money:m,big,tri,evo:!!evo});chestPump()};

/* ---------- 小店：缺的进化装备更容易刷到 ---------- */
{const _ro=rollOffer;rollOffer=function(){try{const need=G&&G.wave>=6?evoWant():[];if(need.length&&Math.random()<.22){const id=pick(need),r=ITEMS[id].r;const noW=CHARS[G.char].rule==="noweapon";
  let full=Math.round(ITEM_PRICE[r]*waveMul()*(noW?.75:1)*(hasMod('rich')?1.3:1));try{const m=lateMul(r);if(m>1)full=Math.round(full*m)}catch(e){}
  return{type:"i",id,t:r,price:Math.max(1,Math.round(full*earlyDisc())),full}}}catch(e){}return _ro.apply(this,arguments)}}

/* ---------- 精英小队 / 军团：刷在够远的地方，先亮红圈 ---------- */
function farSpot(minD,pad){let best=null,bd=-1;for(let i=0;i<14;i++){const a=rnd(0,TAU),d=rnd(minD,minD+70);const x=clamp(P.x+Math.cos(a)*d,pad,WW-pad),y=clamp(P.y+Math.sin(a)*d*1.15,pad,WH-pad),q=hyp(x-P.x,y-P.y);if(q>=minD&&!solidAt(x,y,10))return{x,y};if(q>bd){bd=q;best={x,y}}}
 if(bd<minD){const x=P.x<WW/2?WW-pad:pad,y=P.y<WH/2?WH-pad*2:pad*2;return{x:clamp(x,pad,WW-pad),y:clamp(y,pad,WH-pad)}}return best}
const PEND=[];
function pendAdd(fn,minD){const p=farSpot(minD,60);PEND.push({x:p.x,y:p.y,t:.9,T:.9,fn});AU.sfx("warn")}
{const _sq=spawnSquad;spawnSquad=function(){if(WV._at)return _sq.apply(this,arguments);pendAdd(_sq,200)}}
{const _lg=spawnLegion;spawnLegion=function(){if(WV._at)return _lg.apply(this,arguments);pendAdd(_lg,220)}}
/* 后期同屏怪太多会卡：总数超过上限就先不刷（打掉一些再来） */
const EN_CAP=()=>SET.lite?170:210;
{const _st=spawnTick;spawnTick=function(dt){if(WV&&WV.en.length+WV.warn.length>EN_CAP()){WV.spawnT=Math.max(WV.spawnT,.4);return}return _st.apply(this,arguments)}}
function pendTick(dt){if(!WV||WV.done){PEND.length=0;return}for(let i=PEND.length-1;i>=0;i--){const p=PEND[i];p.t-=dt;if(p.t<=0){PEND.splice(i,1);if(WV.en.length>EN_CAP()+20)continue;WV._at=p;try{p.fn()}catch(e){}WV._at=null}}}

/* ---------- 每帧：元素、预警、限量 ---------- */
{const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{elTick(dt);pendTick(dt);
 if(WV){const late=G.wave>=20,cap=SET.lite?160:late?240:320;if(WV.fx.length>cap)WV.fx.splice(0,WV.fx.length-cap);if(WV.tx&&WV.tx.length>(late?40:70))WV.tx.splice(0,WV.tx.length-(late?40:70))}}catch(e){}return r}}

/* ---------- 波末奶滴：0.6 秒内全部飞过来，不闪 ---------- */
{const _ud=updDrops;updDrops=function(dt){if(!WV||!WV.done)return _ud.apply(this,arguments);
 for(let i=WV.drops.length-1;i>=0;i--){const d=WV.drops[i];d.t+=dt;d.z=0;d.vy=0;const dx=P.x-d.x,dy=P.y-6-d.y,dd=hyp(dx,dy);
  if(d.v0==null){d.v0=Math.max(240,dd/.5)}const st=d.v0*dt;if(dd<=Math.max(8,st)){WV.drops.splice(i,1);
   if(d.heal){heal(d.heal);AU.sfx("heal")}else{G.money+=d.v;try{srcAdd(d.src||"kill",d.v)}catch(_){}addXp(d.v,true);AU.pick(++G.pc)}continue}
  d.x+=dx/dd*st;d.y+=dy/dd*st}}}

/* ---------- 画：元素状态、红圈预警、敌人毒液描边 ---------- */
{const _d=draw;draw=function(){_d.apply(this,arguments);try{if(!G||!WV)return;const cx0=Math.round(CAM.x),cy0=Math.round(CAM.y);cx.save();cx.setTransform(1,0,0,1,-cx0,-cy0);
 const on=(TIME*8|0)%2;
 // 敌人的毒液、火：画在爆炸上面，描一圈亮边
 for(const p of WV.pools){if(p.own)continue;const a=Math.min(1,p.t/.6);cx.globalAlpha=.85*a;cx.strokeStyle=p.kind==="fire"?"#FFB04A":p.kind==="ice"?"#CFF4FF":"#B8FF6A";cx.lineWidth=2;cx.setLineDash([4,3]);cx.beginPath();cx.ellipse(p.x,p.y,p.r,p.r*.6,0,0,TAU);cx.stroke()}
 cx.setLineDash([]);cx.globalAlpha=1;
 // 小队 / 军团预警
 for(const p of PEND){const k=1-p.t/p.T;cx.strokeStyle=on?"#FF5A5A":"#FFD23E";cx.lineWidth=3;cx.beginPath();cx.arc(p.x,p.y,36*(1.4-k*.4),0,TAU);cx.stroke();txt("!",p.x,p.y-14,"#FF5A5A","center",24)}
 // 元素状态
 if(!SET.lite)for(const e of WV.en){if(e.hp<=0)continue;const hy=e.y-(ATLAS[e.E.spr]?ATLAS[e.E.spr][3]:16)-6;
  if(e.burn){cx.fillStyle=on?"#FFD23E":"#FF8A3D";cx.fillRect(e.x-5|0,hy|0,2,3);cx.fillRect(e.x+3|0,hy-1|0,2,3)}
  if(e.psn){cx.fillStyle="#8BE36A";for(let i=0;i<e.psn.st;i++)cx.fillRect((e.x-5+i*3)|0,(hy-5)|0,2,2)}
  if((e.chill||0)>0&&!(e.frz>0)){cx.fillStyle="#9FE8FF";for(let i=0;i<e.chill;i++)cx.fillRect((e.x-3+i*3)|0,(hy+3)|0,2,2)}}
 cx.restore()}catch(e){try{cx.restore()}catch(_){}}}}

/* ---------- 信箱 ---------- */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v211",t:"2.1.1：暴击数字、奶瓶环、角色介绍",p:[
 "<b>暴击数字</b>：现在暴击是<b>红色</b>，超级暴击是<b>粉紫色「!!」</b>。持续伤害（着火、中毒、光环、地上的火）本来就不会暴击，改成<b>灰色</b>小字，所以 100% 暴击时也会看到一些不是红色的数字——那是持续伤害。",
 "<b>奶瓶环</b>：现在也能砸金蛋了（以前碰不到金蛋），转的圈稍微大一点，打中范围也大一点。",
 "<b>角色介绍</b>：选角色的时候，下面会显示这个角色完整的介绍和属性加减，不会再被截断。"]});
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v21",t:"2.1：元素来了，首领宝箱更肥",p:[
 "<b>元素武器</b>：冰霜奶枪（冻住怪）、雷电奶棒（连锁闪电）、火焰奶瓶（点燃 + 火海）、毒液飞镖（毒最多叠 5 层）。<b>元素装备</b>：寒冰之心、雷云、不死鸟羽毛、毒腺，带上以后所有武器都有几率打出这个元素。",
 "<b>元素反应</b>：身上同时有两种元素就会生效——冰 + 火「蒸汽爆炸」、冰 + 雷「超导」、火 + 雷「爆燃」、火 + 毒「毒火」、雷 + 毒「剧毒电网」、冰 + 毒「寒毒」。凑齐时屏幕上会提示。",
 "<b>首领宝箱</b>：每次至少开出 2 件，奶滴多一半；如果你有红色武器还差进化装备，会优先开出那件。<b>小店</b>里缺的进化装备也更容易刷到（以前后期很难刷到普通装备，比如弹弓要的磁铁）。",
 "<b>后期修复</b>：精英小队和军团不会再贴着你脸刷出来，刷之前先亮 0.9 秒红圈；敌人的毒液画在爆炸上面，还描了亮边，不会再被冲击波挡住；后期特效限量，不卡了；闪避上限改成 50%，不会再闪得死不掉；波末剩下的奶滴一下子全飞过来，不再一闪一闪地消失。"]});
