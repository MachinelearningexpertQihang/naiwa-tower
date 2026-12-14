/* ===================== 奶蛙幸存者 · 战斗 =====================
   画布 360×640 像素，CSS 放大到 720×1280 的舞台（舞台再按屏幕缩放）。
   一局：20 波；每波撑到倒计时结束；波末升级选属性 → 安迪的小店 → 下一波。 */
const cv=document.getElementById("cv"),cx=cv.getContext("2d");cx.imageSmoothingEnabled=false;
const atlas=new Image();atlas.src="art/atlas.png";
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
let G=null,P=null,WV=null;   // 一局 / 主角 / 当前这一波
let RUN=false,PAUSE=false,TIME=0;

/* ---------- 像素武器图：字母是颜色，全部朝右画 ---------- */
const PAL={k:"#1D1A22",w:"#FFFFFF",m:"#F3EFE7",y:"#F2C14E",o:"#E08A2E",g:"#9A9AA8",d:"#5C5C6E",b:"#5AB4FF",c:"#6FD3FF",r:"#E8473B",p:"#FF8FB1",n:"#8A5A3A",v:"#B18CFF",l:"#7BE0A0"};
const WMAP={
 pistol:["...kkkkkkkkkkkk.","..kmmmmmmmmmmmmk",".kmmbbbmmmmmmmkk",".kmmmmmmmkkkkkk.",".kmmmmmkk.......",".kmmmmk.........",".kkkkkk........."],
 cards:["kkkkkkkk","kwwwwwwk","kwrwwwwk","kwwwrwwk","kwwrrrwk","kwrrrrrk","kwwrrrwk","kwwwrwwk","kwwwwrwk","kwwwwwwk","kkkkkkkk"],
 coin:["..........kk",".........kyk","kkkkkkkkkyk.","knnnnnnnyyk.","kkkkkkkkkyk.",".........kyk","..........kk"],
 laser:["kkkkkkkkkk...","kccccccccckk.","kcwwwwwwwccck","kcwkkkkkwccck","kcwwwwwwwccck","kccccccccckk.","kkkkkkkkkk..."],
 brick:["kkkkkkkk","kvvvkvvk","kkkkkkkk","kvkvvvvk","kkkkkkkk"],
 cutter:["kkkkkkkkk.......","kooooooookkkkk..","koowoooookgggwkk","kooooooookgggggk","kkkkkkkkkkkkkkk."],
 claw:["...........kkk","kk........kgk.","kgkkkkkkkkgk..","kgggggggggkk..","kgkkkkkkkkgk..","kk........kgk.","...........kkk"],
 hammer:["............kkkk.","...........kmmmmk","kkkkkkkkkkkkmbbmk","knnnnnnnnnnkmmmmk","kkkkkkkkkkkkmbbmk","...........kmmmmk","............kkkk."],
 tongue:["..kkkk..",".kppppk.","kppwpppk",".kppppk.","..kkkk.."],
};
const WIMG={};
function bakeMaps(){for(const k in WMAP){const m=WMAP[k],c=document.createElement("canvas");c.width=Math.max(...m.map(r=>r.length));c.height=m.length;const g=c.getContext("2d");
 m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(PAL[ch]){g.fillStyle=PAL[ch];g.fillRect(x,y,1,1)}}));WIMG[k]=c}}
bakeMaps();

/* ---------- 地面：草地格子 + 小花，开局画一次 ---------- */
const ground=document.createElement("canvas");ground.width=W;ground.height=H;
function bakeGround(seed){const g=ground.getContext("2d");let s=seed||7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16){g.fillStyle=((x+y)/16)%2?"#3F6B45":"#44724A";g.fillRect(x,y,16,16)}
 for(let i=0;i<420;i++){const x=R()*W|0,y=R()*H|0;g.fillStyle=R()<.5?"#355C3B":"#5A8A55";g.fillRect(x,y,1,2);g.fillRect(x+2,y+1,1,1)}
 const fl=["#F3EFE7","#F2C14E","#FF8FB1","#6FD3FF"];for(let i=0;i<38;i++){const x=R()*W|0,y=R()*H|0;g.fillStyle=fl[i%4];g.fillRect(x,y,2,2);g.fillStyle="#2E5233";g.fillRect(x,y+2,1,2)}
 // 场边：深色围栏
 g.fillStyle="#1D1A22";g.fillRect(0,0,W,TOP);g.fillStyle="#26302A";g.fillRect(0,TOP,W,3);g.fillRect(0,H-3,W,3);g.fillRect(0,TOP,3,H);g.fillRect(W-3,TOP,3,H)}
bakeGround(7);

/* ---------- 属性 ---------- */
function setCount(ser){let n=0;for(const id in G.cards)if(CARDS[id].ser===ser)n+=G.cards[id];G.weapons.forEach(w=>{if(WEAPONS[w.id].ser===ser)n++});return n}
function hasSet(ser){return setCount(ser)>=SET_N}
function calcStats(){const s={};STAT_ORDER.forEach(k=>s[k]=STATS[k].b+(G.st[k]||0));
 for(const id in G.cards){const c=CARDS[id],n=G.cards[id];for(const k in c.s)s[k]+=c.s[k]*n}
 s.hp+=G.lv-1;s.hp=Math.max(1,Math.round(s.hp));G.S=s;return s}
const ST=()=>G.S;
function wDmg(w){const D=WEAPONS[w.id],s=ST();let d=D.dmg[w.t]+D.sc*(D.cls==="melee"?s.melee:s.ranged);d*=1+s.dmg/100;return Math.max(1,d)}
function wCd(w){const D=WEAPONS[w.id],s=ST();return D.cd[w.t]/Math.max(.25,1+s.aspd/100)}
function wRng(w){const D=WEAPONS[w.id],s=ST();return D.rng+(D.cls==="melee"?s.range*.5:s.range)}

/* ---------- 开局 ---------- */
function newRun(startW){
 G={wave:1,money:0,bag:0,xp:0,lv:1,pendLv:0,st:{},cards:{},weapons:[{id:startW,t:1}],locks:[],revived:0,laugh:0,kills:0,shopN:0,best:0,dmgDone:0};
 calcStats();P={x:W/2,y:H/2+20,hp:G.S.hp,inv:0,face:1,mv:0,hurt:0,rg:0};
}
function startWave(){
 const s=calcStats();
 if(hasSet("gates")){const k=pick(["hp","dmg","melee","ranged","aspd","crit","range","armor","dodge","speed","luck","harvest"]);G.st[k]=(G.st[k]||0)+2;calcStats();WV&&0;G.gateMsg=`数字门：${STATS[k].n} +2`}else G.gateMsg="";
 WV={t:0,len:waveLen(G.wave),en:[],shots:[],eb:[],drops:[],fx:[],tx:[],warn:[],pools:[],eggs:[],spawnT:.6,eggT:4,boss:null,done:false,endT:0};
 P.x=W/2;P.y=(H+TOP)/2;P.hp=Math.min(G.S.hp,Math.max(P.hp,1));P.inv=1;
 if(G.wave===1)P.hp=G.S.hp;
 G.weapons.forEach(w=>{w.cdT=rnd(.1,.5);w.at=0;w.hit=null});
 if(G.wave===10)spawnBoss("b_gate");if(G.wave===20)spawnBoss("b_boss");
 RUN=true;PAUSE=false;AU.music(G.wave===10||G.wave===20?"boss":"fight");UI.hud(true);
 banner(G.wave===20?"最终波 · 大魔王":G.wave===10?`第 10 波 · 首领`:`第 ${G.wave} 波`,G.gateMsg);
}
function spawnBoss(k){WV.warn.push({x:W/2,y:TOP+90,t:1.6,k,boss:1})}

/* ---------- 刷怪 ---------- */
function enemyOf(k,x,y){const E=ENEMIES[k],w=G.wave-1,dz=1+(G.wave>=15?.15:0);
 return{k,E,x,y,hp:(E.hp+E.hpw*w)*dz,max:(E.hp+E.hpw*w)*dz,dmg:Math.round(E.dmg+E.dmgw*w),spd:E.spd*rnd(.92,1.08),r:E.r,t:rnd(0,3),st:0,stT:0,vx:0,vy:0,fl:0,kb:0,kbx:0,kby:0,stun:0,face:1,ph:Math.random()*6}}
function spawnTick(dt){
 WV.spawnT-=dt;if(WV.spawnT>0)return;
 const w=G.wave,alive=WV.en.length+WV.warn.length;
 WV.spawnT=Math.max(1.25,3.4-w*.09);
 if(WV.boss&&w===20&&alive>40)return;
 if(alive>95)return;
 const n=Math.round(1+w*.7+rnd(0,1.5));
 const pool=SPAWN.filter(s=>w>=s[2]),tot=pool.reduce((a,s)=>a+s[1],0);
 // 一组怪从同一片区域出来
 let cx0,cy0;do{cx0=rnd(30,W-30);cy0=rnd(TOP+30,H-30)}while(hyp(cx0-P.x,cy0-P.y)<130);
 for(let i=0;i<n;i++){let r=Math.random()*tot,k=pool[0][0];for(const s of pool){r-=s[1];if(r<=0){k=s[0];break}}
  if(ENEMIES[k].elite){if(WV.eliteN>=1+(w>=15?1:0)){k="dog"}else WV.eliteN=(WV.eliteN||0)+1}
  WV.warn.push({x:clamp(cx0+rnd(-40,40),12,W-12),y:clamp(cy0+rnd(-40,40),TOP+12,H-12),t:.9+rnd(0,.3),k})}
}

/* ---------- 主循环 ---------- */
let last=0;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(1/30,(ts-last)/1000||0);last=ts;
 if(RUN&&!PAUSE){TIME+=dt;update(dt)}
 draw();}
requestAnimationFrame(frame);

function update(dt){const s=ST();WV.t+=dt;
 // 主角移动
 const v=INPUT.vec();const sp=64*Math.max(.3,1+s.speed/100);
 P.mv=hyp(v.x,v.y);if(P.mv>.05){P.x+=v.x*sp*dt;P.y+=v.y*sp*dt;if(Math.abs(v.x)>.1)P.face=v.x>0?1:-1}
 P.x=clamp(P.x,10,W-10);P.y=clamp(P.y,TOP+12,H-8);P.inv=Math.max(0,P.inv-dt);P.hurt=Math.max(0,P.hurt-dt);
 // 回血：恢复越高，回 1 点血的间隔越短
 if(s.regen>0&&P.hp<s.hp){P.rg+=dt;const iv=Math.max(.5,5/(1+s.regen*.45));if(P.rg>=iv){P.rg=0;heal(1)}}
 if(!WV.done){
  if(!(G.wave===20))spawnTick(dt);else if(WV.t>2)spawnTick(dt*.6);
  // 奶蛙蛋
  WV.eggT-=dt;if(WV.eggT<=0){WV.eggT=rnd(7,11)/(1+s.harvest/60);if(WV.eggs.length<3){WV.eggs.push({x:rnd(30,W-30),y:rnd(TOP+40,H-40),hp:10+G.wave*4,max:10+G.wave*4,fl:0,born:0})}}
 }
 // 预警 → 出怪
 for(let i=WV.warn.length-1;i>=0;i--){const w=WV.warn[i];w.t-=dt;if(w.t<=0){WV.warn.splice(i,1);
  if(w.boss){const e=enemyOf(w.k,w.x,w.y);WV.en.push(e);WV.boss=e;AU.sfx("boss");shake(6)}
  else if(w.k==="tele"){const b=w.tele;if(b&&b.hp>0){poof(b.x,b.y,10);b.x=w.x;b.y=w.y;poof(b.x,b.y,10);AU.sfx("boom")}}
  else if(!WV.done&&hyp(w.x-P.x,w.y-P.y)>18)WV.en.push(enemyOf(w.k,w.x,w.y))}}
 updEnemies(dt);updWeapons(dt);updShots(dt);updEB(dt);updDrops(dt);updFx(dt);
 // 结束：倒计时到（首领波打死首领）
 if(!WV.done){
  const timeUp=WV.t>=WV.len;
  if(G.wave===20){if(WV.boss&&WV.boss.hp<=0&&WV.t>3)endWave(true)}
  else if(timeUp)endWave(false);
  else if(G.wave===10&&WV.boss&&WV.boss.hp<=0&&WV.t>3)endWave(false);
 }else{WV.endT+=dt;if(WV.endT>1.4){RUN=false;afterWave()}}
}

function endWave(win){WV.done=true;WV.endT=0;
 // 场上的怪全部化掉，地上没捡的奶滴存进奶瓶
 WV.en.forEach(e=>{poof(e.x,e.y,e.E.boss?20:6)});WV.en=[];WV.eb=[];WV.warn=[];
 let left=0;WV.drops.forEach(d=>left+=d.v);WV.drops=[];G.bag+=left;
 const hv=Math.max(0,Math.round(ST().harvest));if(hv){G.money+=hv;addXp(hv)}
 if(WV.boss&&WV.boss.E.boss&&WV.boss.hp>0)WV.boss=null;
 AU.sfx("clear");banner(win?"通关！":"撑住了！",(left?`没捡的 ${left} 滴存进奶瓶`:"")+(hv?`  收获 +${hv}`:""));
 G.win=win;
}
function afterWave(){
 if(G.win){UI.over(true);return}
 G.wave++;G.best=Math.max(G.best,G.wave-1);UI.afterWave();
}

/* ---------- 主角受伤 / 回血 / 经验 ---------- */
function hurt(d,src){if(P.inv>0||WV.done)return;const s=ST();
 if(Math.random()*100<Math.min(60,s.dodge)){addTx(P.x,P.y-16,"闪避","#9FE8FF");P.inv=.25;return}
 const a=s.armor;d=a>=0?d/(1+a/15):d*(1+(-a)/15);d=Math.max(1,Math.round(d));
 P.hp-=d;P.inv=.55;P.hurt=.3;shake(3);AU.sfx("hurt");addTx(P.x,P.y-16,"-"+d,"#FF5A5A");
 if(P.hp<=0){if(hasSet("tower")&&!G.revived){G.revived=1;P.hp=Math.ceil(s.hp/2);P.inv=2;banner("奶蛙之塔：复活！","");AU.laugh();WV.eb=[];stunAll(1.5,100)}
  else{P.hp=0;RUN=false;AU.sfx("die");setTimeout(()=>UI.over(false),900)}}
}
function heal(n){const s=ST();if(P.hp>=s.hp)return;P.hp=Math.min(s.hp,P.hp+n);addTx(P.x,P.y-16,"+"+n,"#7BE0A0")}
function need(lv){return(lv+3)*(lv+3)}
function addXp(n){G.xp+=n;while(G.xp>=need(G.lv)){G.xp-=need(G.lv);G.lv++;G.pendLv++;calcStats();P.hp+=1;if(WV&&!WV.done){addTx(P.x,P.y-26,"升级！","#F2C14E");AU.sfx("lv")}}}

/* ---------- 怪 ---------- */
const GRID=32;let grid=new Map();
function buildGrid(){grid.clear();for(const e of WV.en){const k=((e.x/GRID)|0)+","+((e.y/GRID)|0);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}}
function near(x,y,r,f){const x0=((x-r)/GRID)|0,x1=((x+r)/GRID)|0,y0=((y-r)/GRID)|0,y1=((y+r)/GRID)|0;
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=grid.get(gx+","+gy);if(a)for(const e of a)f(e)}}
function updEnemies(dt){buildGrid();const s=ST();
 for(const e of WV.en){e.t+=dt;e.fl=Math.max(0,e.fl-dt);
  if(e.kb>0){e.x+=e.kbx*dt*8;e.y+=e.kby*dt*8;e.kb-=dt}
  if(e.stun>0){e.stun-=dt;continue}
  const dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d;let mx=ux,my=uy,sp=e.spd;
  e.face=dx>0?1:-1;
  switch(e.E.ai){
   case"zig":{const w=Math.sin(e.t*4+e.ph)*.9;mx=ux-uy*w;my=uy+ux*w;break}
   case"shoot":{if(d<95){mx=-ux;my=-uy}else if(d<135){mx=-uy*.6;my=ux*.6}
    e.stT+=dt;if(e.stT>2.6&&d<220){e.stT=0;ebullet(e.x,e.y,ux,uy,95,Math.round(e.E.bdmg+e.E.bdmgw*(G.wave-1)),"egg")}break}
   case"charge":{if(e.st===0){sp*=.8;if(d<130&&e.t>2){e.st=1;e.stT=0}}
    else if(e.st===1){sp=0;e.stT+=dt;e.cx=ux;e.cy=uy;if(e.stT>.6){e.st=2;e.stT=0}}
    else{mx=e.cx;my=e.cy;sp=230;e.stT+=dt;if(e.stT>.45){e.st=0;e.t=0}}break}
   case"plague":{e.stT+=dt;if(e.stT>1.1){e.stT=0;WV.pools.push({x:e.x,y:e.y+4,t:4.5,r:13,dmg:e.dmg})}break}
   case"summon":{if(d<110){mx=-ux;my=-uy}e.stT+=dt;if(e.stT>4.2&&WV.en.length<110){e.stT=0;for(let i=0;i<3;i++)WV.warn.push({x:clamp(e.x+rnd(-26,26),12,W-12),y:clamp(e.y+rnd(-26,26),TOP+12,H-12),t:.6,k:"mouse"})}break}
   case"boss1":bossGate(e,dt,ux,uy,d);break;
   case"boss2":{const r=bossKing(e,dt,ux,uy,d);if(r===0)sp=0;break}
  }
  // 互相推开，不叠成一坨
  let px=0,py=0;near(e.x,e.y,e.r+10,o=>{if(o===e)return;const ox=e.x-o.x,oy=e.y-o.y,od=hyp(ox,oy);const m=e.r+o.r-2;if(od>0&&od<m){px+=ox/od*(m-od);py+=oy/od*(m-od)}});
  e.x+=mx*sp*dt+px*.25;e.y+=my*sp*dt+py*.25;
  e.x=clamp(e.x,8,W-8);e.y=clamp(e.y,TOP+8,H-6);
  if(d<e.r+7)hurt(e.dmg,e);
 }
 // 毒圈
 for(let i=WV.pools.length-1;i>=0;i--){const p=WV.pools[i];p.t-=dt;if(p.t<=0){WV.pools.splice(i,1);continue}if(hyp(P.x-p.x,P.y-p.y)<p.r)hurt(p.dmg)}
}
function bossGate(e,dt,ux,uy,d){e.stT+=dt;e.st2=(e.st2||0)+dt;const ph2=e.hp<e.max*.5;
 if(e.stT>(ph2?2.2:3)){e.stT=0;const n=ph2?18:14,o=Math.random()*6;for(let i=0;i<n;i++){const a=o+i/n*6.283;ebullet(e.x,e.y,Math.cos(a),Math.sin(a),70,e.dmg-1,"fire")}AU.sfx("boom")}
 if(ph2&&e.st2>1.5){e.st2=0;for(let i=-1;i<=1;i++){const a=Math.atan2(uy,ux)+i*.22;ebullet(e.x,e.y,Math.cos(a),Math.sin(a),120,e.dmg-1,"fire")}}
 e.sm=(e.sm||0)+dt;if(e.sm>7){e.sm=0;for(let i=0;i<4;i++)WV.warn.push({x:clamp(e.x+rnd(-60,60),12,W-12),y:clamp(e.y+rnd(-60,60),TOP+12,H-12),t:.8,k:i%2?"mouse":"snake"})}}
function bossKing(e,dt,ux,uy,d){const ph2=e.hp<e.max*.5;e.stT+=dt;e.sm=(e.sm||0)+dt;
 if(ph2&&!e.p2){e.p2=1;banner("大魔王生气了！","");shake(8);for(let i=0;i<2;i++)WV.warn.push({x:rnd(40,W-40),y:rnd(TOP+40,H-40),t:1,k:"imp"})}
 // 0–2.4 秒放螺旋弹幕（站着不动），2.4–4.4 秒追人
 const cyc=ph2?3.6:4.4,ph=e.stT%cyc;
 if(ph<2.4){e.spT=(e.spT||0)+dt;e.ang=(e.ang||0)+dt*(ph2?2.6:2);if(e.spT>(ph2?.09:.13)){e.spT=0;const arms=ph2?3:2;for(let k=0;k<arms;k++){const a=e.ang+k*6.283/arms;ebullet(e.x,e.y,Math.cos(a),Math.sin(a),ph2?85:72,e.dmg-2,"dark")}}return 0}
 if(e.sm>9){e.sm=0;WV.warn.push({x:clamp(P.x+rnd(-90,90),20,W-20),y:clamp(P.y+rnd(-90,90),TOP+20,H-20),t:1,k:"tele",tele:e})}
 return 1}
function ebullet(x,y,ux,uy,sp,dmg,kind){WV.eb.push({x,y,vx:ux*sp,vy:uy*sp,dmg:Math.max(1,dmg),r:kind==="dark"?4:3,kind,t:0})}
function updEB(dt){for(let i=WV.eb.length-1;i>=0;i--){const b=WV.eb[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.t+=dt;
 if(b.x<-10||b.x>W+10||b.y<TOP-10||b.y>H+10||b.t>8){WV.eb.splice(i,1);continue}
 if(hyp(b.x-P.x,b.y-P.y)<b.r+5){WV.eb.splice(i,1);hurt(b.dmg)}}}

/* 打怪 */
function hitEnemy(e,dmg,w,kx,ky,kb){if(e.hp<=0)return;const s=ST();
 let crit=Math.random()*100<s.crit;if(crit)dmg*=hasSet("poker")?3:2;dmg=Math.round(dmg);
 e.hp-=dmg;e.fl=.1;G.dmgDone+=dmg;
 if(kb&&!e.E.boss){e.kb=.12;e.kbx=kx*kb;e.kby=ky*kb}
 addTx(e.x+rnd(-3,3),e.y-e.r-4,dmg+"",crit?"#FFD23E":"#FFFFFF",crit);
 if(s.steal>0&&Math.random()*100<s.steal)heal(1);
 AU.sfx("hit");
 if(e.hp<=0)kill(e,w)}
function kill(e,w){const i=WV.en.indexOf(e);if(i>=0)WV.en.splice(i,1);G.kills++;
 poof(e.x,e.y,e.E.boss?24:7);AU.sfx(e.E.boss?"bossdie":"pop");
 let n=e.E.drop===1?(Math.random()<.75?1:0):e.E.drop;if(w&&WEAPONS[w.id].pull)n+=1;
 for(let k=0;k<n;k++)WV.drops.push({x:e.x+rnd(-6,6),y:e.y+rnd(-6,6),v:1,t:0,vy:-rnd(20,50),z:0});
 // 幸运：小概率掉奶蛋（打开回血）
 if(Math.random()*100<2+ST().luck*.1)WV.drops.push({x:e.x,y:e.y,v:0,heal:3,t:0,vy:-40,z:0});
 if(!WV.done)G.laugh=Math.min(1,G.laugh+(e.E.boss?.5:e.E.elite?.12:1/55));UI.laughBtn();
 if(hasSet("pusher")&&Math.random()<.15)coinShot(e.x,e.y,w);
 if(e.E.boss){shake(10);WV.en.forEach(o=>{o.hp=0;poof(o.x,o.y,6)});WV.en=[];WV.eb=[]}}
function coinShot(x,y,w){let t=null,bd=1e9;for(const o of WV.en){const d=hyp(o.x-x,o.y-y);if(d<bd&&d<140){bd=d;t=o}}if(!t)return;
 const ux=(t.x-x)/bd,uy=(t.y-y)/bd;WV.shots.push({x,y,vx:ux*240,vy:uy*240,dmg:6+G.wave,img:"coin",life:1,pr:0,bnc:2,hit:new Set(),w:null})}
function stunAll(t,r){WV.en.forEach(e=>{e.stun=Math.max(e.stun,e.E.boss?t*.4:t);const d=hyp(e.x-P.x,e.y-P.y)||1;if(d<r&&!e.E.boss){e.kb=.25;e.kbx=(e.x-P.x)/d*30;e.kby=(e.y-P.y)/d*30}})}

/* ---------- 武器 ---------- */
function wPos(i,n){const a=-Math.PI/2+i/n*6.283+(n===1?Math.PI/2:0);return{x:P.x+Math.cos(a)*(n===1?13:19),y:P.y-8+Math.sin(a)*(n===1?4:14)}}
function nearest(x,y,r){let t=null,bd=r;for(const e of WV.en){const d=hyp(e.x-x,e.y-y)-e.r;if(d<bd){bd=d;t=e}}
 for(const g of WV.eggs){const d=hyp(g.x-x,g.y-y)-6;if(d<bd){bd=d;t=g}}return t}
function updWeapons(dt){const n=G.weapons.length;
 G.weapons.forEach((w,i)=>{const D=WEAPONS[w.id],p=wPos(i,n);w.x=p.x;w.y=p.y;w.cdT-=dt;
  const rng=wRng(w);const t=WV.done?null:nearest(p.x,p.y,rng);
  if(t&&!w.at)w.ang=Math.atan2(t.y-p.y,t.x-p.x);else if(!w.at&&!t)w.ang=P.face>0?0:Math.PI;
  if(w.at>0){w.at-=dt;meleeTick(w,D,dt)}
  if(t&&w.cdT<=0&&!(w.at>0)){w.cdT=wCd(w);fire(w,D,p,t,rng)}
 })}
function fire(w,D,p,t,rng){const a=w.ang,ux=Math.cos(a),uy=Math.sin(a),dmg=wDmg(w);
 if(D.kind==="shot"){WV.shots.push({x:p.x+ux*6,y:p.y+uy*6,vx:ux*D.spd,vy:uy*D.spd,dmg,img:w.id,life:(rng+20)/D.spd,pr:D.pr?D.pr[w.t]:0,bnc:D.bnc?D.bnc[w.t]:0,hit:new Set(),w,ang:a});AU.sfx(w.id==="coin"?"coin":"shoot")}
 else if(D.kind==="lob"){const tx=t.x,ty=t.y;WV.shots.push({lob:1,x0:p.x,y0:p.y,tx,ty,x:p.x,y:p.y,t:0,T:.55,dmg,aoe:D.aoe+ST().range*.1,img:"brick",w});AU.sfx("throw")}
 else if(D.kind==="laser"){const L=rng+10,x1=p.x+ux*L,y1=p.y+uy*L;WV.fx.push({laser:1,x0:p.x,y0:p.y,x1,y1,t:.18});AU.sfx("laser");
  for(const e of WV.en.slice()){const qx=e.x-p.x,qy=e.y-p.y,pr=qx*ux+qy*uy;if(pr<0||pr>L)continue;if(Math.abs(qx*uy-qy*ux)<e.r+4)hitEnemy(e,dmg,w,ux,uy,4)}
  for(const g of WV.eggs.slice()){const qx=g.x-p.x,qy=g.y-p.y,pr=qx*ux+qy*uy;if(pr>0&&pr<L&&Math.abs(qx*uy-qy*ux)<8)hitEgg(g,dmg)}}
 else{w.at=D.kind==="swing"?.26:.2;w.atT=w.at;w.hit=new Set();w.dmgNow=dmg;w.rngNow=rng;AU.sfx(D.kind==="swing"?"swing":"stab")}}
function meleeTick(w,D,dt){const k=1-w.at/w.atT;// 0→1
 if(D.kind==="thrust"){const ext=Math.sin(k*Math.PI)*w.rngNow;w.ext=ext;const ux=Math.cos(w.ang),uy=Math.sin(w.ang),tx=w.x+ux*(ext+6),ty=w.y+uy*(ext+6);
  near(tx,ty,16,e=>{if(w.hit.has(e))return;if(hyp(e.x-tx,e.y-ty)<e.r+5){w.hit.add(e);hitEnemy(e,w.dmgNow,w,ux,uy,D.pull?-18:6);
   if(D.pull&&e.hp>0&&!e.E.boss){e.x+=(P.x-e.x)*.35;e.y+=(P.y-e.y)*.35}}});
  for(const g of WV.eggs.slice())if(!w.hit.has(g)&&hyp(g.x-tx,g.y-ty)<10){w.hit.add(g);hitEgg(g,w.dmgNow)}}
 else{// 横扫：从 -70° 扫到 +70°
  w.sw=(k-.5)*2.4;const a=w.ang+w.sw,R=w.rngNow,ux=Math.cos(a),uy=Math.sin(a);w.ext=R*.55;
  const tx=w.x+ux*R*.75,ty=w.y+uy*R*.75;
  near(tx,ty,R,e=>{if(w.hit.has(e))return;if(hyp(e.x-tx,e.y-ty)<e.r+R*.45){w.hit.add(e);const d=hyp(e.x-P.x,e.y-P.y)||1;hitEnemy(e,w.dmgNow,w,(e.x-P.x)/d,(e.y-P.y)/d,D.kb||0)}});
  for(const g of WV.eggs.slice())if(!w.hit.has(g)&&hyp(g.x-tx,g.y-ty)<R*.6){w.hit.add(g);hitEgg(g,w.dmgNow)}}
 if(w.at<=0){w.at=0;w.ext=0;w.sw=0}}
function updShots(dt){for(let i=WV.shots.length-1;i>=0;i--){const b=WV.shots[i];
 if(b.lob){b.t+=dt;const k=b.t/b.T;b.x=b.x0+(b.tx-b.x0)*k;b.y=b.y0+(b.ty-b.y0)*k-Math.sin(k*Math.PI)*30;
  if(k>=1){WV.shots.splice(i,1);boom(b.tx,b.ty,b.aoe);near(b.tx,b.ty,b.aoe+12,e=>{if(hyp(e.x-b.tx,e.y-b.ty)<b.aoe+e.r){const d=hyp(e.x-b.tx,e.y-b.ty)||1;hitEnemy(e,b.dmg,b.w,(e.x-b.tx)/d,(e.y-b.ty)/d,10)}});
   for(const g of WV.eggs.slice())if(hyp(g.x-b.tx,g.y-b.ty)<b.aoe+6)hitEgg(g,b.dmg)}continue}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.ang=(b.ang||0)+(b.img==="cards"?dt*18:0);
 if(b.life<=0||b.x<0||b.x>W||b.y<TOP||b.y>H){WV.shots.splice(i,1);continue}
 let gone=false;
 near(b.x,b.y,14,e=>{if(gone||b.hit.has(e)||e.hp<=0)return;if(hyp(e.x-b.x,e.y-b.y)<e.r+3){b.hit.add(e);const sp=hyp(b.vx,b.vy);hitEnemy(e,b.dmg,b.w,b.vx/sp,b.vy/sp,3);
  if(b.bnc>0){b.bnc--;let t=null,bd=110;for(const o of WV.en){if(b.hit.has(o)||o.hp<=0)continue;const d=hyp(o.x-b.x,o.y-b.y);if(d<bd){bd=d;t=o}}
   if(t){b.vx=(t.x-b.x)/bd*sp;b.vy=(t.y-b.y)/bd*sp;b.life=.8}else gone=true}
  else if(b.pr>0)b.pr--;else gone=true}});
 if(!gone)for(const g of WV.eggs)if(hyp(g.x-b.x,g.y-b.y)<8){hitEgg(g,b.dmg);gone=true;break}
 if(gone)WV.shots.splice(i,1)}}
function hitEgg(g,d){g.hp-=d;g.fl=.1;AU.sfx("hit");if(g.hp<=0){const i=WV.eggs.indexOf(g);if(i>=0)WV.eggs.splice(i,1);poof(g.x,g.y,10);AU.sfx("pop");
 const n=3+ri(0,2)+Math.floor(ST().harvest/20);for(let k=0;k<n;k++)WV.drops.push({x:g.x+rnd(-8,8),y:g.y+rnd(-8,8),v:1,t:0,vy:-rnd(30,70),z:0});
 if(Math.random()<.35)WV.drops.push({x:g.x,y:g.y,v:0,heal:3,t:0,vy:-50,z:0})}}

/* ---------- 掉落 ---------- */
function updDrops(dt){const R=(hasSet("claw")?60:30)+Math.max(0,ST().range*.1);
 for(let i=WV.drops.length-1;i>=0;i--){const d=WV.drops[i];d.t+=dt;
  if(d.z<0||d.vy<0){d.vy+=260*dt;d.z+=d.vy*dt;if(d.z>0){d.z=0;d.vy=0}}
  const dx=P.x-d.x,dy=P.y-d.y,dd=hyp(dx,dy);
  if(d.t>.3&&(dd<R||d.mag)){d.mag=1;const sp=180+d.t*60;d.x+=dx/dd*sp*dt;d.y+=dy/dd*sp*dt}
  if(dd<7&&d.t>.25){WV.drops.splice(i,1);
   if(d.heal){heal(d.heal);AU.sfx("heal")}else{let v=d.v;if(G.bag>0){G.bag--;v++}G.money+=v;addXp(v);AU.sfx("pick")}}}}

/* ---------- 特效 ---------- */
let SHK=0;function shake(n){SHK=Math.max(SHK,n)}
function poof(x,y,n){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(20,70);WV.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rnd(.25,.5),c:pick(["#F3EFE7","#F2C14E","#FFFFFF"])})}}
function boom(x,y,r){WV.fx.push({ring:1,x,y,r,t:.25,T:.25});AU.sfx("boom");for(let i=0;i<8;i++){const a=rnd(0,6.28),s=rnd(30,80);WV.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rnd(.2,.4),c:pick(["#B18CFF","#FFD23E","#FFFFFF"])})}}
function addTx(x,y,s,c,big){if(WV.tx.length>60)WV.tx.shift();WV.tx.push({x,y,s,c,t:.7,big})}
function updFx(dt){for(let i=WV.fx.length-1;i>=0;i--){const f=WV.fx[i];f.t-=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.9;f.vy*=.9}if(f.t<=0)WV.fx.splice(i,1)}
 for(let i=WV.tx.length-1;i>=0;i--){const t=WV.tx[i];t.t-=dt;t.y-=18*dt;if(t.t<=0)WV.tx.splice(i,1)}
 SHK=Math.max(0,SHK-dt*30)}
let BAN=null;function banner(a,b){BAN={a,b,t:2.2}}

/* 奶蛙笑：唯一的按键 */
function laughNow(){if(!RUN||PAUSE||G.laugh<1||WV.done)return;G.laugh=0;UI.laughBtn();AU.laugh();stunAll(2.2,95);WV.eb=[];
 WV.fx.push({ring:1,x:P.x,y:P.y,r:120,t:.45,T:.45,white:1});shake(5);banner("嘎嘎嘎嘎！","全场的怪都笑晕了")}

/* ---------- 画面 ---------- */
function spr(name,x,y,flip,sx,sy,alpha){const a=ATLAS[name];if(!a||!atlas.complete)return;sx=sx||1;sy=sy||1;
 cx.save();cx.translate(Math.round(x),Math.round(y));if(flip)cx.scale(-1,1);cx.scale(sx,sy);if(alpha!=null)cx.globalAlpha=alpha;
 cx.drawImage(atlas,a[0],a[1],a[2],a[3],-Math.floor(a[2]/2),-a[3],a[2],a[3]);cx.restore()}
function shadow(x,y,w){cx.fillStyle="rgba(0,0,0,.28)";cx.beginPath();cx.ellipse(Math.round(x),Math.round(y),w,w*.35,0,0,6.283);cx.fill()}
function txt(s,x,y,c,al,sz){cx.font=(sz||12)+"px FP";cx.textAlign=al||"left";cx.textBaseline="top";cx.fillStyle="#1D1A22";cx.fillText(s,x+1,y+1);cx.fillText(s,x,y+1);cx.fillStyle=c||"#fff";cx.fillText(s,x,y)}
function draw(){cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;
 const sx=SHK?rnd(-SHK,SHK)/3:0,sy=SHK?rnd(-SHK,SHK)/3:0;cx.translate(Math.round(sx),Math.round(sy));
 cx.drawImage(ground,0,0);
 if(!G||!WV){return}
 // 毒圈、预警
 for(const p of WV.pools){cx.fillStyle=`rgba(120,200,60,${.25+.15*Math.sin(TIME*6)})`;cx.beginPath();cx.ellipse(p.x,p.y,p.r,p.r*.6,0,0,6.283);cx.fill()}
 for(const w of WV.warn){const on=(TIME*8|0)%2;if(w.boss){cx.strokeStyle=on?"#FF5A5A":"#FFD23E";cx.lineWidth=2;cx.beginPath();cx.arc(w.x,w.y,26,0,6.283);cx.stroke();txt("!",w.x,w.y-8,"#FF5A5A","center",24);continue}
  cx.fillStyle=w.k==="tele"?(on?"#B67CFF":"#5A2E8A"):(on?"#FF5A5A":"#B02A2A");const x=Math.round(w.x),y=Math.round(w.y);for(let i=-3;i<=3;i++){cx.fillRect(x+i,y+i,1,1);cx.fillRect(x+i,y-i,1,1)}}
 // 掉落
 for(const d of WV.drops){const y=d.y+d.z;if(d.heal){spr("egg",d.x,y+5,0,.6,.6)}else{cx.fillStyle="#1D1A22";cx.fillRect(d.x-2,y-3,5,6);cx.fillStyle="#F3EFE7";cx.fillRect(d.x-1,y-2,3,4);cx.fillRect(d.x,y-3,1,1);cx.fillStyle="#fff";cx.fillRect(d.x-1,y-2,1,1)}}
 // 按 y 排序画所有角色
 const L=[];for(const e of WV.en)L.push([e.y,0,e]);for(const g of WV.eggs)L.push([g.y,2,g]);L.push([P.y,1,P]);L.sort((a,b)=>a[0]-b[0]);
 for(const [_,ty,o] of L){
  if(ty===0){const e=o;shadow(e.x,e.y,e.r*.9);const bob=1+Math.sin(e.t*10+e.ph)*.06;let ox=0;
   if(e.E.ai==="charge"&&e.st===1)ox=rnd(-1,1);
   const hurtA=e.fl>0;spr(e.E.spr,e.x+ox,e.y,e.face<0,1,bob);
   if(hurtA){cx.save();cx.globalCompositeOperation="lighter";spr(e.E.spr,e.x,e.y,e.face<0,1,bob,.7);cx.restore()}
   if(e.stun>0){txt("@",e.x,e.y-ATLAS[e.E.spr][3]-12,"#FFD23E","center")}
   if(e.E.elite&&!e.E.boss){const w=20;cx.fillStyle="#1D1A22";cx.fillRect(e.x-w/2-1,e.y+3,w+2,4);cx.fillStyle="#FF5A5A";cx.fillRect(e.x-w/2,e.y+4,w*e.hp/e.max,2)}}
  else if(ty===2){const g=o;shadow(g.x,g.y,7);spr("egg",g.x,g.y,0,1,1+Math.sin(TIME*3)*.04);if(g.fl>0){g.fl-=1/60;cx.save();cx.globalCompositeOperation="lighter";spr("egg",g.x,g.y,0,1,1,.7);cx.restore()}}
  else drawPlayer()}
 // 子弹
 for(const b of WV.shots){if(b.lob){shadow(b.tx,b.ty,4);drawImgRot(WIMG.brick,b.x,b.y,b.t*10);continue}
  if(b.img==="pistol"){cx.fillStyle="#1D1A22";cx.fillRect(b.x-3,b.y-3,6,6);cx.fillStyle="#F3EFE7";cx.fillRect(b.x-2,b.y-2,4,4);cx.fillStyle="#fff";cx.fillRect(b.x-2,b.y-2,2,2)}
  else if(b.img==="cards")drawImgRot(WIMG.cards,b.x,b.y,b.ang);
  else{cx.fillStyle="#1D1A22";cx.fillRect(b.x-3,b.y-3,7,7);cx.fillStyle="#F2C14E";cx.fillRect(b.x-2,b.y-2,5,5);cx.fillStyle="#FFF2A8";cx.fillRect(b.x-1,b.y-2,2,1)}}
 for(const b of WV.eb){const c=b.kind==="fire"?["#FF7A2E","#FFD23E"]:b.kind==="dark"?["#B67CFF","#F0D8FF"]:["#F3EFE7","#FFFFFF"];
  cx.fillStyle="#1D1A22";cx.fillRect(b.x-b.r-1,b.y-b.r-1,b.r*2+2,b.r*2+2);cx.fillStyle=c[0];cx.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2);cx.fillStyle=c[1];cx.fillRect(b.x-b.r+1,b.y-b.r+1,b.r-1,b.r-1)}
 // 特效
 for(const f of WV.fx){if(f.laser){cx.globalAlpha=f.t/.18;cx.strokeStyle="#6FD3FF";cx.lineWidth=5;cx.beginPath();cx.moveTo(f.x0,f.y0);cx.lineTo(f.x1,f.y1);cx.stroke();cx.strokeStyle="#FFFFFF";cx.lineWidth=2;cx.stroke();cx.globalAlpha=1}
  else if(f.ring){const k=1-f.t/f.T;cx.strokeStyle=f.white?"#FFFFFF":"#FFD23E";cx.globalAlpha=1-k;cx.lineWidth=f.white?4:3;cx.beginPath();cx.arc(f.x,f.y,f.r*(.3+k*.7),0,6.283);cx.stroke();cx.globalAlpha=1}
  else{cx.fillStyle=f.c;cx.fillRect(f.x|0,f.y|0,2,2)}}
 for(const t of WV.tx){cx.globalAlpha=Math.min(1,t.t*3);txt(t.s,t.x|0,t.y|0,t.c,"center",t.big?24:12);cx.globalAlpha=1}
 // 首领血条
 if(WV.boss&&WV.boss.hp>0){const b=WV.boss,w=260,x=(W-w)/2,y=TOP+8;cx.fillStyle="#1D1A22";cx.fillRect(x-2,y-2,w+4,12);cx.fillStyle="#5A1A20";cx.fillRect(x,y,w,8);cx.fillStyle="#FF5A5A";cx.fillRect(x,y,w*b.hp/b.max,8);txt(b.E.n,W/2,y+12,"#FFD0D0","center")}
 drawHud();INPUT.draw();
 if(P.hurt>0){cx.fillStyle=`rgba(255,40,40,${P.hurt*.5})`;cx.fillRect(0,0,W,H)}
 if(BAN){BAN.t-=1/60;const a=Math.min(1,BAN.t*2);cx.globalAlpha=a;cx.fillStyle="rgba(29,26,34,.82)";cx.fillRect(0,H*.32,W,BAN.b?54:36);txt(BAN.a,W/2,H*.32+6,"#FFD23E","center",24);if(BAN.b)txt(BAN.b,W/2,H*.32+36,"#F3EFE7","center");cx.globalAlpha=1;if(BAN.t<=0)BAN=null}
}
function drawImgRot(img,x,y,a,flipY){cx.save();cx.translate(Math.round(x),Math.round(y));cx.rotate(a);if(flipY)cx.scale(1,-1);cx.drawImage(img,-Math.floor(img.width/2),-Math.floor(img.height/2));cx.restore()}
function drawPlayer(){const bob=P.mv>.05?1+Math.abs(Math.sin(TIME*14))*.1:1+Math.sin(TIME*3)*.03;
 shadow(P.x,P.y,8);const blink=P.inv>0&&(TIME*20|0)%2;if(!blink)spr("p_xs",P.x,P.y,P.face<0,1,bob);
 // 武器
 const n=G.weapons.length;G.weapons.forEach((w,i)=>{if(w.x==null)return;const D=WEAPONS[w.id],img=WIMG[w.id];let a=w.ang||0;let x=w.x,y=w.y;
  if(w.at>0){a+=w.sw||0;x+=Math.cos(a)*(w.ext||0);y+=Math.sin(a)*(w.ext||0)}
  const left=Math.cos(a)<0;drawImgRot(img,x,y,a,left);
  if(w.at>0&&D.kind==="thrust"&&w.id==="tongue"){cx.strokeStyle="#FF8FB1";cx.lineWidth=2;cx.beginPath();cx.moveTo(w.x,w.y);cx.lineTo(x,y);cx.stroke()}
 })}
function drawHud(){const s=ST();cx.fillStyle="#1D1A22";cx.fillRect(0,0,W,TOP);
 // 血条
 const bw=110;cx.fillStyle="#000";cx.fillRect(6,6,bw+4,14);cx.fillStyle="#5A1A20";cx.fillRect(8,8,bw,10);cx.fillStyle="#E8473B";cx.fillRect(8,8,bw*Math.max(0,P.hp)/s.hp,10);cx.fillStyle="#FF8A80";cx.fillRect(8,8,bw*Math.max(0,P.hp)/s.hp,2);
 txt(`${Math.max(0,Math.ceil(P.hp))}/${s.hp}`,8+bw/2,7,"#fff","center");
 // 经验条
 cx.fillStyle="#000";cx.fillRect(6,22,bw+4,12);cx.fillStyle="#1F3A2A";cx.fillRect(8,24,bw,8);cx.fillStyle="#7BE0A0";cx.fillRect(8,24,bw*G.xp/need(G.lv),8);
 txt(`等级 ${G.lv}`,8+bw/2,22,"#fff","center");
 // 波数、倒计时
 txt(`第 ${G.wave} 波`,W/2,4,"#F3EFE7","center");
 const left=G.wave===20?(WV.boss&&WV.boss.hp>0?"打倒他":"0"):Math.max(0,Math.ceil(WV.len-WV.t))+"";txt(left,W/2,16,WV.len-WV.t<5&&G.wave!==20?"#FF5A5A":"#FFD23E","center",24);
 // 奶滴
 cx.fillStyle="#1D1A22";cx.fillRect(W-86,8,7,9);cx.fillStyle="#F3EFE7";cx.fillRect(W-85,10,5,6);cx.fillRect(W-84,9,3,1);
 txt(G.money+"",W-76,7,"#F3EFE7");if(G.bag>0)txt(`奶瓶 ${G.bag}`,W-86,22,"#9FE8FF")}

/* ---------- 输入：屏幕任意位置按下就出摇杆；电脑用 WASD ---------- */
const INPUT={id:null,ox:0,oy:0,x:0,y:0,keys:{},
 vec(){let x=0,y=0;const k=this.keys;if(k.a||k.arrowleft)x--;if(k.d||k.arrowright)x++;if(k.w||k.arrowup)y--;if(k.s||k.arrowdown)y++;
  if(x||y){const d=hyp(x,y);return{x:x/d,y:y/d}}
  if(this.id==null)return{x:0,y:0};const dx=this.x-this.ox,dy=this.y-this.oy,d=hyp(dx,dy),R=22;if(d<2)return{x:0,y:0};const m=Math.min(1,d/R);return{x:dx/d*m,y:dy/d*m}},
 draw(){if(this.id==null||!RUN)return;cx.globalAlpha=.5;cx.strokeStyle="#F3EFE7";cx.lineWidth=2;cx.beginPath();cx.arc(this.ox,this.oy,22,0,6.283);cx.stroke();
  const v=this.vec();cx.fillStyle="#F3EFE7";cx.beginPath();cx.arc(this.ox+v.x*22,this.oy+v.y*22,8,0,6.283);cx.fill();cx.globalAlpha=1}};
function toCanvas(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
cv.addEventListener("pointerdown",e=>{AU.unlock();if(INPUT.id!=null)return;INPUT.id=e.pointerId;const p=toCanvas(e);INPUT.ox=INPUT.x=p.x;INPUT.oy=INPUT.y=p.y;try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
cv.addEventListener("pointermove",e=>{if(e.pointerId!==INPUT.id)return;const p=toCanvas(e);INPUT.x=p.x;INPUT.y=p.y;
 // 拖太远时，摇杆中心跟过去
 const dx=INPUT.x-INPUT.ox,dy=INPUT.y-INPUT.oy,d=hyp(dx,dy);if(d>34){INPUT.ox=INPUT.x-dx/d*34;INPUT.oy=INPUT.y-dy/d*34}});
const pUp=e=>{if(e.pointerId===INPUT.id)INPUT.id=null};cv.addEventListener("pointerup",pUp);cv.addEventListener("pointercancel",pUp);
addEventListener("keydown",e=>{INPUT.keys[e.key.toLowerCase()]=1;if(e.key===" ")laughNow();if(e.key==="Escape"&&RUN)UI.pause()});
addEventListener("keyup",e=>{INPUT.keys[e.key.toLowerCase()]=0});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&RUN&&!PAUSE)UI.pause()});
