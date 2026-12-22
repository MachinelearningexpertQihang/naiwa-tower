/* 奶蛙幸存者 1.3 */

/* ---------- 切出去再回来：声音自动恢复（切走时先挂起；回来、或之后任何一次触摸都恢复） ---------- */
(function(){const wake=()=>{const c=AU.ctx;if(!c)return;if(c.state!=="running"){try{c.resume()}catch(e){}}};
 document.addEventListener("visibilitychange",()=>{const c=AU.ctx;if(!c)return;if(document.hidden){try{c.suspend()}catch(e){}}else{wake();setTimeout(wake,300)}});
 addEventListener("pageshow",wake);addEventListener("focus",wake);
 ["pointerdown","touchend","keydown"].forEach(t=>addEventListener(t,wake,{capture:true,passive:true}))})();

/* =====================================================================
   1.3 新小怪：奶护士 / 盾卫奶蛙 / 吐泥蛙 / 幽灵奶蛙 / 宝箱怪
   ===================================================================== */
Object.assign(ENEMIES,{
 nurse:{n:"奶护士",spr:"e_nurse",ai:"heal",hp:16,hpw:5,dmg:1,dmgw:.6,spd:40,r:10,drop:3,col:"#7BE0A0"},
 shield:{n:"盾卫奶蛙",spr:"e_shield",ai:"shield",hp:20,hpw:7,dmg:2,dmgw:1,spd:30,r:12,drop:3,col:"#4FA0E8"},
 spit:{n:"吐泥蛙",spr:"e_spit",ai:"lob",hp:12,hpw:4.5,dmg:2,dmgw:.9,spd:36,r:11,drop:2,col:"#9ACD5A"},
 ghost:{n:"幽灵奶蛙",spr:"e_ghost",ai:"ghost",hp:14,hpw:5,dmg:2,dmgw:1,spd:58,r:10,drop:2,col:"#D8E6FF"},
 mimic:{n:"宝箱怪",spr:"e_mimic",ai:"mimic",hp:40,hpw:12,dmg:3,dmgw:1.2,spd:120,r:12,drop:15,col:"#C8902A"},
 shadowc:{n:"影子分身",spr:"t_shadow",ai:"decoy",hp:30,hpw:0,dmg:3,dmgw:0,spd:46,r:18,drop:0,col:"#5A4A7A"},
});
SPAWN.push(["spit",3,6],["mimic",.5,7],["nurse",2,8],["shield",3,9],["ghost",3,12]);
const ENEMY_D={dog:"最常见的小怪，直直冲过来。",mouse:"又小又快，一群一群地来。",snake:"扭来扭去地靠近，不好瞄。",chick:"站远了朝你丢蛋。",cat:"又胖又慢，血特别厚。",
 purple:"停一下就会直线冲锋，看到红线快躲！",plague:"精英：走过的地方留下毒池。",imp:"精英：会不停叫小老鼠来帮忙。",bomb:"贴到你身边就会鼓起来爆炸。",split:"打死会分成两只小粉蛙。",
 splits:"分身粉蛙裂出来的小家伙。",laser:"站定蓄力，然后射一道激光。",pud:"一跳一跳地扑过来。",leaf:"飘来飘去，忽左忽右。",fly:"一大群一起涌过来。",lava:"打死会裂成小熔岩。",lavas:"熔岩史莱姆裂出来的。",
 nurse:"躲在后面，每隔一会儿给身边的怪回三成血。先打它！",shield:"举着盾，盾没破之前伤害打不进去；盾一破它就发狂加速。",spit:"站得远远的往你脚下吐泥，落地变成毒池。",
 ghost:"时隐时现，隐身的时候打不到它。",mimic:"装成宝箱一动不动，靠近就张嘴扑上来。打死掉一大笔奶滴！",decoy:"冰霜女王变出来的分身。",shadowc:"影子刺客变出来的分身。"};
/* 新怪的行为（接在原来的小怪 AI 后面） */
function aiExtra(e,dt,d,ux,uy,o){switch(e.E.ai){
 case"heal":{if(d<120){o.mx=-ux;o.my=-uy}else if(d<170){o.mx=-uy*.5;o.my=ux*.5}e.stT+=dt;if(e.stT>3){e.stT=0;let n=0;
   for(const q of WV.en)if(q!==e&&q.hp>0&&q.hp<q.max&&!q.E.boss&&hyp(q.x-e.x,q.y-e.y)<80){q.hp=Math.min(q.max,q.hp+q.max*.3);n++;WV.fx.push({x:q.x,y:q.y-14,vx:0,vy:-26,t:.7,c:"#7BE0A0",sz:2})}
   if(n){WV.fx.push({ring:1,x:e.x,y:e.y-6,r:80,t:.45,T:.45});addTx(e.x,e.y-22,"治疗！","#7BE0A0");AU.sfx("heal")}}break}
 case"shield":{if(e.sh<=0&&!e.rage){e.rage=1;e.spd*=1.8}break}
 case"lob":{if(d<110){o.mx=-ux;o.my=-uy}else if(d<160){o.mx=-uy*.5;o.my=ux*.5}e.stT+=dt;
   if(e.stT>3.2&&d<260&&!P.hidden){e.stT=0;e.fireSq=.15;WV.lobs=WV.lobs||[];WV.lobs.push({sx:e.x,sy:e.y-10,tx:P.x+rnd(-12,12),ty:P.y+rnd(-8,8),t:0,T:1.05,dmg:e.dmg});AU.sfx("spit")}break}
 case"ghost":{e.stT+=dt;const c=e.stT%4;e.gh=c>2.6;if(e.gh)o.sp*=1.35;break}
 case"mimic":{if(!e.awake){o.sp=0;if(d<55||e.hp<e.max){e.awake=1;AU.sfx("chestDrop");shake(3);addTx(e.x,e.y-22,"是宝箱怪！","#FF4A3A",1)}}break}}}
{const _e=enemyOf;enemyOf=function(k){const e=_e.apply(this,arguments);if(e.E.ai==="shield"){e.sh=e.shM=e.max*.8}if(e.E.ai==="ghost"||e.E.ai==="lob"||e.E.ai==="heal")e.stT=Math.random()*2;return e}}
/* 盾、隐身、以及新装备的伤害加成都在这里处理 */
{const _h=hitEnemy;hitEnemy=function(e,dmg,w){if(e.gh){if(Math.random()<.15)addTx(e.x,e.y-16,"打空了","#C9C3D6");return}
 const F=G.FX||{};if(w){let m=1;if(F.still&&P.stillT>.5)m+=.5*F.still;if(F.first&&e.hp>=e.max)m+=.6*F.first;
  if(F.crowd){let n=0;near(P.x,P.y,80,q=>{if(q.hp>0)n++});m+=Math.min(.4,n*.02)*F.crowd}dmg*=m}
 if(e.sh>0){const ab=Math.min(e.sh,dmg);e.sh-=ab;dmg-=ab;if(Math.random()<.3)WV.fx.push({x:e.x+rnd(-8,8),y:e.y-10,vx:rnd(-40,40),vy:-60,g:1,t:.3,c:"#A8DCFF",sz:2});
  if(e.sh<=0){addTx(e.x,e.y-24,"破盾！","#6FD3FF",1);AU.sfx("boom");poof(e.x,e.y,10,"#4FA0E8");shake(2)}if(dmg<=0)return}
 arguments[1]=dmg;return _h.apply(this,arguments)}}
{const _de=drawEnemy;drawEnemy=function(e){if(e.gh)cx.globalAlpha=.16;_de.apply(this,arguments);cx.globalAlpha=1;
 if(e.sh>0){const k=e.sh/e.shM;cx.globalAlpha=.35+.3*k;cx.strokeStyle="#6FD3FF";cx.lineWidth=2;cx.beginPath();cx.ellipse(e.x,e.y-e.r*.8,e.r+4,e.r+2,0,0,TAU);cx.stroke();cx.globalAlpha=1}}}
/* 吐泥：飞行中的泥团 + 落点预警 */
function updLobs(dt){if(!WV||!WV.lobs)return;for(let i=WV.lobs.length-1;i>=0;i--){const L=WV.lobs[i];L.t+=dt;if(L.t>=L.T){WV.lobs.splice(i,1);
  WV.pools.push({x:L.tx,y:L.ty,t:4,T:4,r:16,dmg:L.dmg});poof(L.tx,L.ty,8,"#9ACD5A");AU.sfx("splat")}}}
function drawLobs(){if(!WV||!WV.lobs)return;for(const L of WV.lobs){const k=L.t/L.T,x=L.sx+(L.tx-L.sx)*k,y=L.sy+(L.ty-L.sy)*k-Math.sin(k*Math.PI)*60;
 cx.globalAlpha=.25+.35*((TIME*10|0)%2);cx.strokeStyle="#9ACD5A";cx.lineWidth=2;cx.beginPath();cx.ellipse(L.tx,L.ty,16*k+4,(16*k+4)*.6,0,0,TAU);cx.stroke();cx.globalAlpha=1;
 cx.fillStyle="#1D1A22";cx.fillRect(x-4,y-4,8,8);cx.fillStyle="#9ACD5A";cx.fillRect(x-3,y-3,6,6);cx.fillStyle="#D6F29A";cx.fillRect(x-2,y-2,2,2)}}

/* =====================================================================
   1.3 奶蛙之塔的首领：第 5 / 10 / 15 波首领池各加几位，剩下的在无尽模式里轮流出场
   ===================================================================== */
const TB=(n,title,spr,hp,dmg,spd,r,col,music,move,ph,ex)=>Object.assign({n,title,spr,hp,dmg,spd,r,col,music,move,ph},ex||{});
const TOWER_BOSS={
 t_rockfrog:TB("岩甲奶蛙","第 5 波首领","t_rockfrog",650,2,34,22,"#B08A5A","boss","chase",[{at:1,pat:[{a:"jump",cd:2.4},{a:"ring",n:10,spd:70,kind:"steel",cd:2.2},{a:"summon",k:"dog",n:3,cd:2.6}]},{at:.5,spd:1.25,pat:[{a:"jump",cd:1.8},{a:"ring",n:16,spd:80,kind:"steel",cd:1.6},{a:"mines",n:5,cd:2.2}]}]),
 t_snakeking:TB("泥沼蛇王","第 5 波首领","t_snakeking",580,2,50,20,"#7BE0A0","boss","zig",[{at:1,pat:[{a:"fan",n:5,sp:.6,spd:95,kind:"poison",cd:1.8},{a:"summon",k:"snake",n:4,cd:2.4}]},{at:.5,spd:1.3,pat:[{a:"spiral",arms:2,dur:2,rate:.12,spd:78,kind:"poison",cd:3},{a:"pools",kind:"poison",n:6,cd:2},{a:"dash",n:2,cd:2.2}]}],{trail:"poison"}),
 t_fogwhite:TB("雾里的白奶蛙","第 5 波首领","t_fogwhite",600,2,40,20,"#E8F0FF","boss","kite",[{at:1,pat:[{a:"tele",cd:2},{a:"fan",n:6,sp:.7,spd:90,kind:"ice",cd:1.6}]},{at:.5,spd:1.2,msg:"雾起来了……",dark:1,pat:[{a:"tele",cd:1.6},{a:"spiral",arms:2,dur:2,rate:.12,spd:72,kind:"ice",cd:2.8},{a:"ring",n:12,spd:80,kind:"ice",cd:1.6}]}]),
 t_bishop:TB("骸骨主教","第 10 波首领","t_bishop",2300,4,32,24,"#E8DCC0","boss","kite",[{at:1,pat:[{a:"ring",n:16,spd:70,kind:"dark",cd:2},{a:"summon",k:"imp",n:1,cd:5},{a:"rain",n:5,kind:"dark",cd:2.2}]},{at:.5,spd:1.2,msg:"主教开始念悼词……",pat:[{a:"spiral",arms:3,dur:2.4,rate:.12,spd:76,kind:"dark",cd:3},{a:"rain",n:8,kind:"dark",cd:1.8},{a:"summon",k:"mouse",n:6,cd:2.4}]}]),
 t_count:TB("月夜伯爵","第 10 波首领","t_count",2200,4,40,22,"#B0303A","boss","chase",[{at:1,pat:[{a:"tele",cd:2},{a:"fan",n:5,sp:.5,spd:120,kind:"dark",cd:1.4},{a:"summon",k:"fly",n:4,cd:2.6}]},{at:.5,spd:1.3,pat:[{a:"dash",n:3,cd:1.8},{a:"tele",cd:1.4},{a:"spiral",arms:2,dur:2.2,rate:.1,spd:84,kind:"dark",cd:2.8}]}]),
 t_witch:TB("古堡女巫","第 10 波首领","t_witch",2200,4,36,22,"#9A6AE8","boss","kite",[{at:1,pat:[{a:"rain",n:6,kind:"poison",cd:1.8},{a:"pools",kind:"poison",n:5,cd:2.2},{a:"summon",k:"leaf",n:4,cd:2.6}]},{at:.5,spd:1.2,pat:[{a:"spiral",arms:3,dur:2.4,rate:.12,spd:74,kind:"poison",cd:3},{a:"rain",n:10,kind:"poison",cd:1.6},{a:"tele",cd:2}]}]),
 t_tophat:TB("礼帽先生","第 10 波首领","t_tophat",2400,4,42,22,"#2A2238","boss","kite",[{at:1,pat:[{a:"fan",n:7,sp:.8,spd:110,kind:"star",cd:1.4},{a:"tele",cd:2},{a:"mines",n:5,cd:2.4}]},{at:.5,spd:1.25,msg:"礼帽先生变了个戏法！",pat:[{a:"ring",n:20,spd:90,kind:"star",cd:1.4},{a:"coins",cd:1},{a:"tele",cd:1.4},{a:"fan",n:9,sp:1,spd:120,kind:"star",cd:1.2}]}]),
 t_iceking:TB("冰封奶蛙王","第 15 波首领","t_iceking",4400,5,30,26,"#9FE8FF","boss2","chase",[{at:1,pat:[{a:"fan",n:9,sp:1.1,spd:95,kind:"ice",gap:1,cd:1.8},{a:"pools",kind:"ice",n:6,cd:2.2},{a:"ring",n:16,spd:80,kind:"ice",cd:2}]},{at:.5,spd:1.25,pat:[{a:"spiral",arms:4,dur:2.6,rate:.12,spd:76,kind:"ice",cd:3},{a:"pools",kind:"ice",n:8,cd:1.8},{a:"jump",cd:2.4}]}]),
 t_bloodbeast:TB("冰原血兽","第 15 波首领","t_bloodbeast",4200,6,48,26,"#C8303A","boss2","chase",[{at:1,pat:[{a:"dash",n:3,cd:2},{a:"jump",cd:2.4},{a:"ring",n:14,spd:85,kind:"ice",cd:2}]},{at:.5,spd:1.35,msg:"血兽发狂了！",pat:[{a:"dash",n:5,cd:1.6},{a:"jump",cd:1.8},{a:"fan",n:7,sp:.8,spd:120,kind:"ice",cd:1.2}]}]),
 t_boilerdragon:TB("锅炉火龙","第 15 波首领","t_boilerdragon",4500,5,28,26,"#FF6A3D","boss2","chase",[{at:1,pat:[{a:"sweep",dur:2.4,arc:2.4,cd:3},{a:"rain",n:6,kind:"fire",cd:2},{a:"pools",kind:"fire",n:5,cd:2.4}]},{at:.5,spd:1.3,pat:[{a:"sweep",dur:2.6,arc:3,two:1,cd:3},{a:"ring",n:20,spd:85,kind:"fire",cd:1.4},{a:"rain",n:9,kind:"fire",cd:1.8}]}]),
 t_lavagiant:TB("熔岩巨无霸","第 15 波首领","t_lavagiant",4800,6,24,28,"#FF8A3D","boss2","chase",[{at:1,pat:[{a:"jump",cd:2.6},{a:"pools",kind:"fire",n:8,cd:2.2},{a:"ring",n:18,spd:70,kind:"fire",cd:2}]},{at:.5,spd:1.3,pat:[{a:"jump",cd:1.8},{a:"ring",n:24,spd:80,kind:"fire",cd:1.4},{a:"summon",k:"lava",n:3,cd:3}]}],{trail:"fire"}),
 t_pearlqueen:TB("紫砂奶茶壶","第 15 波首领","t_pearlqueen",4300,5,34,24,"#C8905A","boss2","kite",[{at:1,pat:[{a:"ring",n:16,spd:80,kind:"egg",cd:1.8},{a:"summon",k:"chick",n:3,cd:2.6},{a:"rain",n:6,kind:"egg",cd:2}]},{at:.5,spd:1.2,msg:"奶茶壶倒出了一大壶！",pat:[{a:"spiral",arms:3,dur:2.6,rate:.1,spd:80,kind:"egg",cd:3},{a:"pools",kind:"poison",n:6,cd:2},{a:"summon",k:"pud",n:4,cd:2.6}]}]),
 /* 无尽模式（第 20 波以后）才会出场 */
 t_king:TB("沼泽之王","无尽首领","t_king",6500,6,34,26,"#5BBE5A","boss2","chase",[{at:1,pat:[{a:"pools",kind:"poison",n:8,cd:2},{a:"jump",cd:2.4},{a:"summon",k:"split",n:3,cd:2.8}]},{at:.5,spd:1.3,pat:[{a:"spiral",arms:3,dur:2.4,rate:.11,spd:80,kind:"poison",cd:3},{a:"jump",cd:1.8},{a:"pools",kind:"poison",n:10,cd:1.8}]}]),
 t_buddha:TB("金身奶蛙","无尽首领","t_buddha",8500,6,22,26,"#FFD23E","boss2","chase",[{at:1,pat:[{a:"ring",n:18,spd:70,kind:"star",cd:2},{a:"coins",cd:1.2},{a:"jump",cd:3}]},{at:.5,spd:1.2,msg:"金身发光了！",pat:[{a:"spiral",arms:4,dur:2.8,rate:.12,spd:74,kind:"star",cd:3},{a:"ring",n:24,spd:80,kind:"star",cd:1.6}]}]),
 t_thunderking:TB("雷霆奶蛙王","无尽首领","t_thunderking",7000,6,36,26,"#9A6AE8","boss2","kite",[{at:1,pat:[{a:"rain",n:9,kind:"bolt",cd:1.6},{a:"tele",cd:2},{a:"fan",n:5,sp:.5,spd:120,kind:"bolt",cd:1.4}]},{at:.5,spd:1.25,pat:[{a:"rain",n:14,kind:"bolt",cd:1.4},{a:"spiral",arms:3,dur:2.2,rate:.1,spd:86,kind:"bolt",cd:2.8}]}]),
 t_snowking:TB("雪球大王","无尽首领","t_snowking",7000,6,30,26,"#F0F6FF","boss2","chase",[{at:1,pat:[{a:"ring",n:16,spd:75,kind:"ice",cd:1.8},{a:"summon",k:"pud",n:4,cd:2.6},{a:"jump",cd:2.6}]},{at:.5,spd:1.3,msg:"雪球越滚越大！",pat:[{a:"ring",n:24,spd:85,kind:"ice",cd:1.4},{a:"dash",n:3,cd:2},{a:"pools",kind:"ice",n:8,cd:2}]}]),
 t_fourhead:TB("四头奶蛙","无尽首领","t_fourhead",8000,6,28,28,"#F59AB4","boss2","chase",[{at:1,pat:[{a:"spiral",arms:4,dur:2.4,rate:.13,spd:72,kind:"egg",cd:3},{a:"fan",n:4,sp:1.6,spd:110,kind:"fire",cd:1.4}]},{at:.5,spd:1.25,msg:"四个头一起醒了！",pat:[{a:"spiral",arms:4,dur:3,rate:.1,spd:80,kind:"dark",cd:3},{a:"ring",n:24,spd:80,kind:"fire",cd:1.4},{a:"rain",n:8,kind:"bolt",cd:1.8}]}]),
 t_general:TB("赤纹将军","无尽首领","t_general",8000,7,40,26,"#E8473B","boss2","chase",[{at:1,pat:[{a:"dash",n:3,cd:1.8},{a:"fan",n:7,sp:.7,spd:120,kind:"fire",cd:1.4},{a:"summon",k:"purple",n:4,cd:2.6}]},{at:.5,spd:1.3,msg:"将军拔刀了！",pat:[{a:"dash",n:5,cd:1.4},{a:"minis",cd:7},{a:"ring",n:20,spd:90,kind:"fire",cd:1.6}]}]),
 t_shadow:TB("影子刺客","无尽首领","t_shadow",6500,7,46,24,"#5A4A7A","boss2","chase",[{at:1,pat:[{a:"tele",cd:1.6},{a:"clones",k:"shadowc",n:2,cd:3},{a:"fan",n:5,sp:.5,spd:130,kind:"dark",cd:1.4}]},{at:.5,spd:1.35,pat:[{a:"tele",cd:1.2},{a:"clones",k:"shadowc",n:3,cd:2.6},{a:"dash",n:4,cd:1.6}]}]),
 t_fallen:TB("堕天奶蛙","无尽首领","t_fallen",7500,7,34,26,"#3A2A5A","final","kite",[{at:1,pat:[{a:"spiral",arms:3,dur:2.4,rate:.11,spd:78,kind:"dark",cd:3},{a:"rain",n:8,kind:"dark",cd:2},{a:"tele",cd:2}]},{at:.5,spd:1.3,msg:"天黑了……",dark:1,pat:[{a:"spiral",arms:4,dur:3,rate:.1,spd:84,kind:"dark",cd:3},{a:"rain",n:12,kind:"dark",cd:1.6},{a:"dash",n:3,cd:2}]}]),
 t_cosmicegg:TB("宇宙巨蛋","无尽首领","t_cosmicegg",8000,6,20,28,"#9A6AE8","final","chase",[{at:1,pat:[{a:"ring",n:20,spd:70,kind:"egg",cd:1.8},{a:"rain",n:8,kind:"bolt",cd:2}]},{at:.5,spd:1.4,msg:"巨蛋裂开了！",pat:[{a:"summon",k:"chick",n:5,cd:2.4},{a:"spiral",arms:4,dur:2.8,rate:.1,spd:84,kind:"egg",cd:3},{a:"ring",n:28,spd:85,kind:"egg",cd:1.4}]}]),
};
for(const k in TOWER_BOSS){const B=TOWER_BOSS[k];BOSS_DEF[k]=B;ENEMIES[k]={n:B.n,spr:B.spr,ai:"bossx",hp:B.hp,hpw:0,dmg:B.dmg,dmgw:0,spd:B.spd,r:B.r,drop:30,col:B.col,boss:1,mini:0,B}}
BIG_BOSS[5].push("t_rockfrog","t_snakeking","t_fogwhite");BIG_BOSS[10].push("t_bishop","t_count","t_witch","t_tophat");BIG_BOSS[15].push("t_iceking","t_bloodbeast","t_boilerdragon","t_lavagiant","t_pearlqueen");
ALL_BIG.push(...Object.keys(TOWER_BOSS));
const BOSS_D={b_dog:"第一个首领。会冲撞、跳砸，还会叫小狗帮忙。",b_snake:"一边扭一边留毒，半血后会转圈吐毒弹。",b_flame:"一圈一圈的火球，还会从天上降火。",b_chick:"天上劈雷，半血后会瞬移。",
 b_cat:"冰弹扇形发射，会变出分身迷惑你。",b_mech:"激光扫射加地雷，躲开红线！",b_king:"最终首领：三个阶段，最后会把灯关掉。",
 t_rockfrog:"来自奶蛙之塔。一身岩甲，跳起来砸地。",t_snakeking:"来自奶蛙之塔。在泥沼里游来游去，留下一路毒。",t_fogwhite:"来自奶蛙之塔。半血后整片场地起雾。",
 t_bishop:"来自奶蛙之塔。念着悼词，从天上降下黑雨。",t_count:"来自奶蛙之塔。会瞬移，还会叫一群萤火虫。",t_witch:"来自奶蛙之塔。到处丢毒药锅。",t_tophat:"来自奶蛙之塔。满场星星乱飞，还会撒钱。",
 t_iceking:"来自奶蛙之塔。冰弹四面八方，地上结冰。",t_bloodbeast:"来自奶蛙之塔。疯狂冲撞，半血后更快。",t_boilerdragon:"来自奶蛙之塔。喷火激光扫射全场。",t_lavagiant:"来自奶蛙之塔。走到哪烧到哪。",t_pearlqueen:"来自奶蛙之塔。倒出一壶又一壶的珍珠。",
 t_king:"无尽首领。沼泽之王，满地毒池。",t_buddha:"无尽首领。血超厚，满场金星。",t_thunderking:"无尽首领。雷雨不停。",t_snowking:"无尽首领。雪球越滚越大。",t_fourhead:"无尽首领。四个头各打各的。",
 t_general:"无尽首领。大魔王的第一个兵，会叫小首领。",t_shadow:"无尽首领。瞬移加分身，分不清哪个是真的。",t_fallen:"无尽首领。半血后天黑。",t_cosmicegg:"无尽首领。蛋裂开后会孵出一群奶鸡。"};

/* =====================================================================
   1.3 新装备：改变打法的那种
   ===================================================================== */
Object.assign(ICON_DEF,{
 pill:[["r",5,4,7,10,"W"],["r",6,2,5,2,"B"],["c",8.5,9,2.4,"Y"],["px",[[6,5],[6,6]],"w"]],
 pin:[["r",7,1,3,14,"Y"],["r",6,1,5,2,"R"],["r",6,13,5,2,"R"],["px",[[8,4],[8,5],[8,6],[8,7]],"y"]],
 horn:[["P",[[2,6],[6,6],[13,2],[13,14],[6,10],[2,10]],"Y"],["r",2,6,4,4,"O"],["px",[[11,5],[11,6],[10,6]],"y"]],
 shake:[["r",4,5,8,9,"P"],["r",3,4,10,2,"W"],["l",9,4,11,0,"R"],["c",8,4,2.2,"R"],["px",[[5,7],[5,8]],"p"]],
 glove:[["c",8,8,5,"R"],["r",4,10,8,4,"R"],["r",4,13,8,2,"W"],["px",[[6,5],[7,4]],"r"]],
 knife:[["P",[[3,13],[12,2],[14,4],[5,15]],"s"],["r",2,12,4,3,"N"],["px",[[11,4],[10,5]],"W"]]});
Object.assign(ITEMS,{
 pill:{n:"奶滴补品",r:2,ic:"pill",s:{hp:3},fx:{pickheal:1},d:"每捡 15 滴奶，回 1 点血"},
 pin:{n:"定海神针",r:3,ic:"pin",s:{armor:1},fx:{still:1},d:"站着不动时，伤害 +50%"},
 horn:{n:"奶蛙大喇叭",r:3,ic:"horn",s:{},fx:{shock:1},d:"每 4 秒放一圈冲击波，震开身边的怪"},
 shake:{n:"草莓奶昔",r:2,ic:"shake",s:{},fx:{leech:1},d:"打死怪有 10% 概率回 1 点血"},
 glove:{n:"群殴手套",r:2,ic:"glove",s:{},fx:{crowd:1},d:"身边每有 1 只怪，伤害 +2%（最多 +40%）"},
 knife:{n:"先手刀",r:2,ic:"knife",s:{crit:2},fx:{first:1},d:"打满血的怪，伤害 +60%"}});
Object.assign(TAGS,{pickheal:"发财",still:"反伤",shock:"爆炸",leech:"反伤",crowd:"爆炸",first:"弹幕"});
/* 每帧：站桩计时、冲击波、吐泥团 */
{const _ud=updDrops;updDrops=function(dt){updLobs(dt);const F=G&&G.FX||{};
 if(P){P.stillT=P.mv>.05?0:(P.stillT||0)+dt}
 if(F.shock&&!WV.done){P.shkT=(P.shkT||0)+dt;if(P.shkT>=4){P.shkT=0;const R=70,dm=(18+G.wave*3)*F.shock;WV.fx.push({ring:1,x:P.x,y:P.y-6,r:R,t:.35,T:.35});AU.sfx("boom");
  near(P.x,P.y,R+10,e=>{if(e.hp>0&&hyp(e.x-P.x,e.y-P.y)<R+e.r){hitEnemy(e,dm,null,(e.x-P.x)/6,(e.y-P.y)/6,40,1)}})}}
 return _ud.apply(this,arguments)}}
{const _pk=AU.pick.bind(AU);AU.pick=function(n){const F=G&&G.FX||{};if(F.pickheal&&RUN){P.pkN=(P.pkN||0)+1;if(P.pkN>=15/F.pickheal){P.pkN=0;heal(1)}}return _pk(n)}}
{const _k=kill;kill=function(e,w){_k.apply(this,arguments);const F=G&&G.FX||{};if(F.leech&&Math.random()<.1*F.leech)heal(1)}}
{const _ds=drawSpecials;drawSpecials=function(){_ds.apply(this,arguments);drawLobs();const F=G&&G.FX||{};
 if(F.still&&P.stillT>.5){cx.globalAlpha=.35+.2*Math.sin(TIME*8);cx.strokeStyle="#F2C14E";cx.lineWidth=2;cx.beginPath();cx.ellipse(P.x,P.y,16,7,0,0,TAU);cx.stroke();cx.globalAlpha=1}}}

/* =====================================================================
   1.3 每波小目标（第 2 波起，首领波除外）：完成当场爆一堆金奶滴
   ===================================================================== */
const GOALS=[{k:"nohit",n:()=>"这一波不受伤"},{k:"kills",n:g=>`这一波打死 ${g.need} 只怪`},{k:"elite",n:()=>"30 秒内打倒金箭头精英"}];
function goalEl(){let e=ui.querySelector(".goal");if(!e&&WV&&WV.goal){e=h(`<div class="goal f-panel"><small>本波目标</small><b></b><i><s></s></i></div>`);ui.append(e)}return e}
function goalDraw(){const g=WV&&WV.goal,e=goalEl();if(!e||!g)return;e.querySelector("b").textContent=g.n;e.className="goal f-panel"+(g.done?" ok":g.fail?" no":"");
 let k=0;if(g.k==="kills")k=g.cnt/g.need;else if(g.k==="elite")k=g.done?1:Math.max(0,1-(WV.t-g.t0)/30);else k=g.done?1:Math.min(1,WV.t/Math.max(1,WV.len));e.querySelector("s").style.transform=`scaleX(${Math.min(1,k)})`}
function goalWin(){const g=WV.goal;if(!g||g.done||g.fail)return;g.done=1;const tot=Math.round((12+G.wave*4)*goldCut());AU.sfx("jackpot");buzz([40,30,60]);UI.banner("目标完成！",`奶滴 +${tot}`);
 for(let i=0;i<Math.min(24,tot);i++){const a=rnd(0,TAU),s=rnd(40,120);WV.drops.push({x:P.x,y:P.y-6,v:Math.ceil(tot/Math.min(24,tot)),t:0,vx:Math.cos(a)*s,vy:-rnd(80,160),z:-1,pop:.2})}goalDraw()}
function goalFail(why){const g=WV.goal;if(!g||g.done||g.fail)return;g.fail=1;addTx(P.x,P.y-30,why,"#C9C3D6");goalDraw()}
{const _sw=startWave;startWave=function(){_sw.apply(this,arguments);if(!G||G.wave<2||isBossWave(G.wave)||G.mode==="daily"||G.mode==="weekly")return;
 const T=pick(GOALS),g={k:T.k,cnt:0,need:20+G.wave*4,t0:0};g.n=T.n(g);WV.goal=g;
 if(g.k==="elite")setTimeout(()=>{if(!RUN||WV.goal!==g)return;const a=rnd(0,TAU),k=G.wave<7?"cat":pick(["plague","imp","shield"]);const e=enemyOf(k,clamp(P.x+Math.cos(a)*160,30,WW-30),clamp(P.y+Math.sin(a)*160,30,WH-30));
  e.hp=e.max=e.max*3;e.sp=1;e.gl=1;WV.en.push(e);g.t0=WV.t;g.el=e;addTx(P.x,P.y-40,"精英出现了！","#F2C14E",1)},2500);
 setTimeout(goalDraw,2400)}}
{const _k=kill;kill=function(e,w){_k.apply(this,arguments);const g=WV&&WV.goal;if(!g||g.done||g.fail)return;if(g.k==="kills"){g.cnt++;if(g.cnt>=g.need)goalWin()}if(g.k==="elite"&&e===g.el)goalWin()}}
{const _hu=hurt;hurt=function(){const h0=P.hp;_hu.apply(this,arguments);const g=WV&&WV.goal;if(g&&g.k==="nohit"&&P.hp<h0)goalFail("没能做到不受伤")}}
{const _ew=endWave;endWave=function(win){const g=WV&&WV.goal;if(g&&!g.done&&!g.fail){if(g.k==="nohit"&&win!==false)goalWin();else goalFail("目标没完成")}return _ew.apply(this,arguments)}}
setInterval(()=>{if(!RUN||!WV||!WV.goal)return;const g=WV.goal;if(g.k==="elite"&&g.t0&&!g.done&&!g.fail&&WV.t-g.t0>30)goalFail("精英跑掉了");goalDraw()},250);
{const _de=drawEnemy;drawEnemy=function(e){_de.apply(this,arguments);if(e.gl){const y=e.y-ATLAS[e.E.spr][3]-10+Math.sin(TIME*6)*2;cx.fillStyle="#1D1A22";cx.fillRect(e.x-5,y-2,10,7);cx.fillStyle="#F2C14E";cx.beginPath();cx.moveTo(e.x-4,y-1);cx.lineTo(e.x+4,y-1);cx.lineTo(e.x,y+4);cx.fill()}}}

/* =====================================================================
   1.3 小店：买前就看到数值怎么变，推荐提示更多
   ===================================================================== */
{const _sr=statRows;statRows=function(o){if(!G||!RUN&&!ui.querySelector(".layer.shop"))return _sr(o);if(!ui.querySelector(".layer.shop"))return _sr(o);const S0=ST(),r=v=>Math.round(v*10)/10;
 return Object.entries(o).map(([k,v])=>`<div class="sr ${v<0?"neg":""}"><i data-ic="${STATS[k].ic}"></i><span>${STATS[k].n}</span><b>${fmtV(k,v)}</b><em>${r(S0[k]||0)}→${r((S0[k]||0)+v)}</em></div>`).join("")}}
{const _oh=offerHint;offerHint=function(o){if(o.type==="w"){const W_=WEAPONS[o.id];const same=G.weapons.find(w=>w.id===o.id&&w.t===o.t&&canMergeT(w));if(same)return`可合成 · 伤害 ${W_.dmg[o.t]}→${W_.dmg[nextT(o.t)]}`+(nextT(o.t)===6?` · 吸附+${MYTH_PICK}%`:"");
  const ev=EVOS.find(e=>e.from===o.id&&G.items[e.item]);if(ev)return`配「${ITEMS[ev.item].n}」能进化`;
  const nc=G.weapons.filter(w=>WEAPONS[w.id].cls===W_.cls).length;if(nc>=2)return`同类加成（已有 ${nc} 把）`;return""}
 const r=_oh(o);if(r)return r;const ev=EVOS.find(e=>e.item===o.id&&G.weapons.some(w=>w.id===e.from)&&!G.items[o.id]);if(ev)return`「${WEAPONS[ev.from].n}」满级后能进化`;return""}}

/* =====================================================================
   1.3 图鉴：标题页单独的入口，小怪 / 首领 / 武器 / 装备
   ===================================================================== */
{const _k=kill;kill=function(e){_k.apply(this,arguments);try{META.kE=META.kE||{};META.kE[e.k]=(META.kE[e.k]||0)+1}catch(x){}}}
UI.codex=function(tab){tab=tab||"enm";const m=h(`<div class="modal cdx"><div class="box f-panel"><div class="ttl f-cream">图鉴</div><div class="tabs"></div><p class="dexn"></p><div class="dex2"></div><button class="pb f-dark" id="ok">关上</button></div></div>`);
 ui.querySelectorAll(".modal.cdx").forEach(x=>x.remove());ui.append(m);m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()};
 const T=[["enm","小怪"],["boss","首领"],["wpn","武器"],["itm","装备"]];m.querySelector(".tabs").innerHTML=T.map(([k,n])=>`<button class="pb sm f-${k===tab?"btn":"dark"}" data-t="${k}">${n}</button>`).join("");
 m.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{AU.sfx("ui");UI.codex(b.dataset.t)});
 const isB=k=>ENEMIES[k].boss||ENEMIES[k].mini;const list=tab==="wpn"?Object.keys(WEAPONS):tab==="itm"?Object.keys(ITEMS):Object.keys(ENEMIES).filter(k=>(tab==="boss")===!!isB(k)&&k!=="b_flame"&&!(k==="b_king"&&!BOSS_DEF.b_king));
 const seen=tab==="wpn"?META.seenW:tab==="itm"?META.seenI:META.seenE;const G2=m.querySelector(".dex2");let n=0;
 list.forEach(id=>{const ok=!!(seen&&seen[id]);if(ok)n++;const nm=tab==="wpn"?WEAPONS[id].n:tab==="itm"?ITEMS[id].n:ENEMIES[id].n;
  const e=h(`<button class="cdC ${ok?"":"unk"} ${tab==="boss"&&META.bossK&&META.bossK[id]?"beat":""}"><div class="p"></div><b>${ok?nm:"？？？"}</b></button>`);const P_=e.querySelector(".p");
  if(tab==="wpn")P_.append(wEl(id,3));else if(tab==="itm")P_.append(iconEl(ITEMS[id].ic,3));else{const a=ATLAS[ENEMIES[id].spr];P_.append(sprEl(ENEMIES[id].spr,Math.max(1,Math.min(3,Math.floor(56/a[3]))),ok?"":"sil"))}
  e.onclick=()=>{AU.sfx("ui");if(!ok){UI.banner("？？？",tab==="boss"?"还没遇到过这位首领":"还没遇到过");return}UI.codexOne(tab,id)};G2.append(e)});
 m.querySelector(".dexn").textContent=`已发现 ${n} / ${list.length}`};
UI.codexOne=function(tab,id){let nm,desc,rows=[],big;
 if(tab==="wpn"){const W_=WEAPONS[id];nm=W_.n;desc=W_.d;big=wEl(id,6);rows=[["类型",CLASSES[W_.cls].n],["伤害",W_.dmg.slice(1).join(" / ")],["冷却",W_.cd.slice(1).join(" / ")+" 秒"]];const ev=EVOS.find(e=>e.from===id);if(ev)rows.push(["进化",`满级 + ${ITEMS[ev.item].n} → ${WEAPONS[ev.to].n}`]);if(W_.evo)rows.push(["来自",WEAPONS[W_.evo].n+" 进化"])}
 else if(tab==="itm"){const I=ITEMS[id];nm=I.n;desc=I.d||"";big=iconEl(I.ic,6);rows=[["品级",TIER[I.r].n]];const st=Object.entries(I.s).map(([k,v])=>STATS[k].n+fmtV(k,v)).join("　");if(st)rows.push(["属性",st])}
 else{const E_=ENEMIES[id];nm=E_.n;desc=(tab==="boss"?BOSS_D[id]:ENEMY_D[id])||"";const a=ATLAS[E_.spr];big=sprEl(E_.spr,Math.max(2,Math.min(5,Math.floor(150/a[3]))),"bob");
  if(tab==="boss"){const B_=BOSS_DEF[id];rows=[["出场",B_.mini?"小首领":B_.title||""],["血量",Math.round(B_.hp)],["打败过",META.bossK&&META.bossK[id]?"是":"还没有"]]}
  else{const sp=SPAWN.find(s=>s[0]===id);rows=[["出现",sp?`第 ${sp[2]} 波起`:"特殊"],["血量",`${E_.hp} 起`],["打倒",(META.kE&&META.kE[id]||0)+" 只"]]}}
 const m=h(`<div class="modal cdx1"><div class="box f-panel"><div class="bg"></div><b class="nm">${nm}</b><p>${desc}</p><div class="rows">${rows.map(([a,b])=>`<div><small>${a}</small><span>${b}</span></div>`).join("")}</div><button class="pb f-btn" id="ok">好</button></div></div>`);
 m.querySelector(".bg").append(big);ui.append(m);m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()}};
{const _tr=titleRow;titleRow=function(){_tr();const r=ui.querySelector("#mail");if(!r||ui.querySelector("#cdxB"))return;const b=h(`<button class="pb f-dark sm" id="cdxB">图鉴</button>`);r.before(b);b.onclick=()=>{AU.unlock();AU.sfx("ui");UI.codex()}}}titleRow();

/* 1.3 更新信 */
LETTERS.unshift({id:"v13",t:"1.3 更新：奶蛙之塔的首领来了！",p:[
 "· <b>21 位奶蛙之塔的首领</b>搬进来了：第 5 / 10 / 15 波每次遇到的首领都可能不一样，无尽模式里还有更多。",
 "· 新小怪：<b>奶护士</b>会给同伴回血、<b>盾卫奶蛙</b>要先破盾、<b>吐泥蛙</b>往你脚下吐毒池、<b>幽灵奶蛙</b>会隐身，还有装成宝箱的<b>宝箱怪</b>！",
 "· 6 件新装备：定海神针、奶蛙大喇叭、草莓奶昔……每件都会改变打法。",
 "· 每一波都有<b>小目标</b>，完成了当场爆一堆金奶滴。",
 "· 标题页多了<b>图鉴</b>；奶滴变成了<b>金色</b>；小店买东西前就能看到数值怎么变。",
 "· 切出去再回来，声音会自己恢复。"]});

/* 1.4 更新信 */
LETTERS.unshift({id:"v14",t:"1.4 更新：新地图「深海」！",p:[
 "· 出发页可以选地图了：新地图<b>「深海」</b>。你会从漆黑的<b>深渊海沟</b>出发，只有身边一圈是亮的；一路打上去，经过<b>沉船湾</b>、<b>珊瑚礁</b>，最后游到<b>阳光浅海</b>。",
 "· 海带、珊瑚、沉船、锚、冒泡的热泉、会发光的海葵……还有从头顶照下来的光。",
 "· 主角换成了奶蛙之塔的<b>初始奶蛙</b>；原来那只小黄奶蛙变成了召唤出来的小跟班。"]});
