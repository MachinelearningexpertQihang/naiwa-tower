/* ===================== 奶蛙幸存者 · 战斗 =====================
   画布宽 360 像素，CSS 放大到 720 宽的舞台（舞台再按屏幕缩放）。
   一局 20 波：每波撑到倒计时结束；升级当场翻 3 张加成卡；波末进安迪的小店买装备。 */
const cv=document.getElementById("cv"),cx=cv.getContext("2d");
const atlas=new Image();atlas.src="art/atlas.png";
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,TAU=Math.PI*2;
let G=null,P=null,WV=null,SLOW=0,CAMZ=null;
const SET={dmgNum:true,shake:true,lite:false,liteAuto:true,music:true,sfx:true};
const CAM={x:0,y:0};function camClamp(){CAM.x=clamp(CAM.x,0,WW-W);CAM.y=clamp(CAM.y,0,WH-H)}
/* 暗角 + 天色：屏幕空间，开波时画一次 */
const VIG=document.createElement("canvas");
function bakeVig(bi){VIG.width=W;VIG.height=H;const g=VIG.getContext("2d"),B=BIOMES[bi];const vg=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.7);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.42)");g.fillStyle=vg;g.fillRect(0,0,W,H)}
let RUN=false,PAUSE=false,TIME=0,HS=0;   // HS：打击停顿（秒）

/* ---------- 白色剪影（被打中闪白用）、红色剪影（精英描边用） ---------- */
let atlasW=null,atlasR=null;
function tint(col){const c=document.createElement("canvas");c.width=atlas.width;c.height=atlas.height;const g=c.getContext("2d");g.drawImage(atlas,0,0);g.globalCompositeOperation="source-in";g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c}
atlas.onload=()=>{atlasW=tint("#FFFFFF");atlasR=tint("#FF3A5A")};

/* ---------- 武器像素图：字母是颜色，全部朝右画 ---------- */
const PAL={k:"#1D1A22",w:"#FFFFFF",m:"#F3EFE7",y:"#F2C14E",o:"#E08A2E",g:"#9A9AA8",d:"#5C5C6E",b:"#5AB4FF",c:"#6FD3FF",r:"#E8473B",p:"#FF8FB1",n:"#8A5A3A",v:"#B18CFF",l:"#7BE0A0",e:"#3E9A4E"};
const WMAP={
 pistol:["...kkkkkkkkkkkk.","..kmmmmmmmmmmmmk",".kmmbbbmmmmmmmkk",".kmmmmmmmkkkkkk.",".kmmmmmkk.......",".kmmmmk.........",".kkkkkk........."],
 shotgun:["......kkkkkkkkkkk","kkkkkkgggggggggggk","knnnnnkkkkkkkkkkk.","knnnkk............","kkkk.............."],
 laser:["kkkkkkkkkkk..","kgggggggggkkk","kgwwwwwwwgkrk","kgggggggggkkk","kkkkkkkkkkk.."],
 knife:["kk..........","kgkkkkkkkk..","knkwwwwwwwkk","kgkkkkkkkkk.","kk.........."],
 sword:["kk................","knkkkkkkkkkkkkkkk.","knklllkllllllkllkk","knkkkkkkkkkkkkkkk.","kk................"],
 claw:["...........kkk","kk........kgk.","kgkkkkkkkkgk..","kgggggggggkk..","kgkkkkkkkkgk..","kk........kgk.","...........kkk"],
 hammer:["............kkkk.","...........kmmmmk","kkkkkkkkkkkkmbbmk","knnnnnnnnnnkmmmmk","kkkkkkkkkkkkmbbmk","...........kmmmmk","............kkkk."],
 tongue:["..kkkk..",".kppppk.","kppwpppk",".kppppk.","..kkkk.."],
 dart:["kk.......","knkkkkk..","knkwwwwkk","kkkkkkkk."],
 sling:["..........kk",".........kyk","kkkkkkkkkyk.","knnnnnnnyyk.","kkkkkkkkkyk.",".........kyk","..........kk"],
 bomb:["..kkk..",".kpwpk.","kpppppk","kpwpppk","kpppppk",".kpppk.","..kkk.."],
 stone:[".kkk.","kgggk","kgsgk","kgggk",".kkk."],
 orbit:[".kk.",".kk.","kmmk","kmbk","kmmk","kkkk"],
 mine:[".kkkk.","kppppk","kpwppk","kppppk",".kkkk."],
 boomer:["kkkk....","knnnk...","kkknnk..","...knnk.","....knk.","....kk.."],
 aura:["..kkk..",".kvvvk.","kvwvwvk","kvvvvvk","kvwvwvk",".kvvvk.","..kkk.."],
 pet:["kkkkkkk","klllllk","klwlwlk","klllllk","kkkkkkk"],
};
PAL.s="#D4D4DE";
const WIMG={};
const EB_COL={egg:["#F6F2EA","#FFFFFF"],fire:["#FF6A2E","#FFD23E"],dark:["#9A4AE8","#F0D8FF"],poison:["#4EB84A","#C8FF9A"],ice:["#6FC8F2","#E8FAFF"],steel:["#8A8A9A","#E0E0EA"],star:["#F2C14E","#FFFFFF"],cannon:["#2A2A34","#6E6E80"]};
(function(){for(const k in WMAP){const m=WMAP[k],c=document.createElement("canvas");c.width=Math.max(...m.map(r=>r.length));c.height=m.length;const g=c.getContext("2d");
 m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(PAL[ch]){g.fillStyle=PAL[ch];g.fillRect(x,y,1,1)}}));WIMG[k]=c}
 for(const id in WEAPONS){const D=WEAPONS[id];if(!D.evo)continue;const m=WMAP[D.evo],c=document.createElement("canvas");c.width=Math.max(...m.map(r=>r.length));c.height=m.length;const g=c.getContext("2d");
  m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(!PAL[ch])return;g.fillStyle=ch==="k"?"#1D1A22":"wmsy".includes(ch)?"#FFF6C8":"gdb".includes(ch)?"#FFD23E":(x+y)%3?"#F2A13E":"#FF8FB1";g.fillRect(x,y,1,1)}));WIMG[id]=c}})();

/* ---------- 场地：一次画好；地上的奶渍画在另一层 ---------- */
const ground=document.createElement("canvas"),decal=document.createElement("canvas");
function hash(x,y,s){let h=x*374761393+y*668265263+s*1442695041;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function bakeGround(bi,seed){mapBake(bi,seed)}
function splat(x,y,col){if(SET.lite)return;const g=decal.getContext("2d");g.globalAlpha=.55;g.fillStyle=col;
 for(let i=0;i<5;i++){const a=rnd(0,TAU),d=rnd(0,7),r=rnd(1.5,3.5);const px0=Math.round(x+Math.cos(a)*d),py0=Math.round(y+Math.sin(a)*d*.6);for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++)if(xx*xx+yy*yy<=r*r)g.fillRect(px0+xx,py0+(yy*.6|0),1,1)}
 g.globalAlpha=1}

/* ---------- 属性 ---------- */
function classCount(c){return G.weapons.filter(w=>WEAPONS[w.id].cls===c).length}
function calcStats(){const s={};STAT_ORDER.forEach(k=>s[k]=STATS[k].b+(G.st[k]||0));
 for(const id in G.items){const it=ITEMS[id],n=iEff(id,G.items[id]);for(const k in it.s)s[k]+=it.s[k]*n;s.pick+=iMyth(id,G.items[id])*MYTH_PICK}
 for(const w of G.weapons)if(w.t===6)s.pick+=MYTH_PICK;   // 神话武器：吸附范围
 const CH=CHARS[G.char||"xs"];for(const k in CH.s)s[k]+=CH.s[k];
 talentStats(s);if(hasMod('glass')){s.dmg+=50}if(hasMod('crit'))s.crit+=25;
 for(const c in CLASSES){const b=CLASSES[c].b[Math.min(3,Math.floor(classCount(c)/2))];for(const k in b)s[k]+=b[k]}
 s.hp+=G.lv-1;if(hasMod('glass'))s.hp*=.6;s.hp=Math.max(1,Math.round(s.hp));G.S=s;
 const F={};for(const id in G.items){const it=ITEMS[id];if(it.fx)for(const k in it.fx)F[k]=(F[k]||0)+it.fx[k]*iEff(id,G.items[id])}G.FX=F;try{checkCombos()}catch(e){}return s}
const FX=()=>G.FX||{};
const ST=()=>G.S;
function wDmg(w){const D=WEAPONS[w.id],s=ST();let d=D.dmg[w.t]+D.sc*(D.m==="melee"?s.melee:s.ranged);d*=(1+s.dmg/100)*(1+moneyDmgBonus());if(FX().rage&&P)d*=1+Math.min(.6*FX().rage,(1-P.hp/s.hp)*.6*FX().rage);return Math.max(1,d)}
function wCd(w){return WEAPONS[w.id].cd[w.t]/Math.max(.25,1+(ST().aspd+(P&&P.aura?25:0))/100)}
function wRng(w){const D=WEAPONS[w.id],s=ST();return D.rng+(D.m==="melee"?s.range*.5:s.range)}

/* ---------- 开局 ---------- */
function newRun(startW,ch,dg){
 G={seed:(Math.random()*9999)|0,char:ch||"xs",danger:dg||0,time:0,wave:1,money:0,bag:0,xp:0,lv:1,lvQ:0,st:{},items:{},weapons:[{id:startW,t:talentLv("rare")?2:1}],offers:null,laugh:0,kills:0,shopN:0,dmgDone:0,pc:0,pcT:0,biome:-1};
 G.money+=talentLv('money')*10;calcStats();P={x:W/2,y:H/2+20,hp:G.S.hp,inv:0,face:1,mv:0,hurt:0,rg:0,dust:0,tilt:0}}
function startWave(){
 calcStats();const bi=biomeIdx(G.wave);if(bi!==G.biome){G.biome=bi;bakeGround(bi,1234+bi*77+(G.seed||0)+Math.floor((G.wave-1)/20)*31);bakeVig(bi)}else decal.getContext("2d").clearRect(0,0,W,H);
 WV={t:0,len:waveLen(G.wave),en:[],shots:[],eb:[],drops:[],fx:[],tx:[],warn:[],pools:[],eggs:[],dead:[],amb:[],spawnT:.6,eggT:4,boss:null,done:false,endT:0,eliteN:0,marks:[],mines:[],chests:[],dark:0,bossDead:0};
 for(let i=0;i<26;i++)WV.amb.push(ambOne(true));
 P.x=WW/2;P.y=WH/2;P.hp=G.S.hp;P.inv=1;CAM.x=P.x-W/2;CAM.y=P.y-H/2;camClamp();
 G.weapons.forEach(w=>{w.cdT=rnd(.1,.5);w.at=0;w.hit=null;w.kick=0});
 WV.ev=pickEvent();if(isBossWave(G.wave)){const k=bigBossFor(G.wave);WV.bossK=k;WV.warn.push({x:clamp(P.x,40,WW-40),y:clamp(P.y-170,60,WH-40),t:1.8,T:1.8,k,boss:1})}
 if(MINI_BOSS[G.wave]||(hasMod('boss')&&!isBossWave(G.wave))||(G.wave>20&&G.wave%5===3)){WV.miniK=pick(MINI_BOSS[G.wave]||MINI_BOSS[18]);WV.miniAt=WV.len*.35}
 WV.hurtN=0;startEvent();charWaveStart();WV.wx=pickWeather();WX.p=[];if(WV.wx&&!WV.ev)WV.ev={n:WV.wx.n,d:WV.wx.d,k:"wx"};
 RUN=true;PAUSE=false;AU.music(fightSong());UI.hud(true);bakeMini();
 UI.banner(G.wave===20&&G.mode!=="endless"?"最终波":`第 ${G.wave} 波`,isBossWave(G.wave)?"首领要来了！":WV.ev?`事件：${WV.ev.n}`:G.wave%5===1&&G.wave>1?biomeOf(G.wave).n:"",WV.ev&&!isBossWave(G.wave)?WV.ev.d:"")}
function fightSong(){return["fight","fight2","night","demon"][biomeIdx(G.wave)]}
function ambOne(any){const B=biomeOf(G.wave);return{x:rnd(0,W),y:any?rnd(0,H):(B.amb==="ember"?H+4:-4),vx:rnd(-6,6),vy:B.amb==="ember"?-rnd(8,18):B.amb==="fly"?rnd(-4,4):rnd(6,14),ph:rnd(0,TAU),k:B.amb}}

/* ---------- 刷怪 ---------- */
function enemyOf(k,x,y){const E=ENEMIES[k],w=G.wave-1,dm=dangerHp(G.danger),dz=(G.wave>=15?1.15:1)*dm;const hp=(E.hp+E.hpw*w)*dz*(G.wave>20?Math.pow(1.09,G.wave-20):1);try{if(!META.seenE[k]){META.seenE[k]=1;saveMeta()}}catch(_){}
 return{k,E,x,y,hp,max:hp,dmg:Math.round((E.dmg+E.dmgw*w)*dm*(G.wave>20?Math.pow(1.06,G.wave-20):1)),spd:E.spd*rnd(.92,1.08)*(hasMod('fast')?1.25:1)*(WV&&WV.wx&&WV.wx.k==="snow"?.9:1),r:E.r,t:rnd(0,3),st:0,stT:0,fl:0,kb:0,kbx:0,kby:0,stun:0,face:1,ph:Math.random()*6,sp:0,sq:0,fireSq:0}}
function spawnTick(dt){
 WV.spawnT-=dt;if(WV.spawnT>0)return;const w=G.wave,alive=WV.en.length+WV.warn.length;
 WV.spawnT=Math.max(1.1,3.1-w*.09);if(alive>(w>20?170:150))return;
 const ev=WV.ev&&WV.ev.k,mul=(ev==='party'?2:ev==='night'?1.3:1)*(G.wave>20?1+(G.wave-20)*.08:1)*(G.wave>=12?1+Math.min(8,G.wave-12)*.04:1);
 if(w>=4&&!isBossWave(w)&&Math.random()<.16&&formation(w,mul))return;
 const n=Math.round((1+w*.55+Math.max(0,w-7)*.6+rnd(0,1.5))*dangerSpawn(G.danger)*mul),pool=SPAWN.filter(s=>w>=s[2]),tot=pool.reduce((a,s)=>a+s[1],0);
 let x0,y0,tries=0;do{const a=rnd(0,TAU),d=rnd(150,300);x0=clamp(P.x+Math.cos(a)*d,30,WW-30);y0=clamp(P.y+Math.sin(a)*d,30,WH-30);tries++}while(hyp(x0-P.x,y0-P.y)<130&&tries<20);
 for(let i=0;i<n;i++){let r=Math.random()*tot,k=pool[0][0];for(const s of pool){r-=s[1];if(r<=0){k=s[0];break}}
  if(k==="splits"||k==="lavas")k="dog";if(Math.random()<.32){const bm=biomeMob();if(bm)k=bm}if(ev==='elite'&&w>=4&&Math.random()<.22)k=Math.random()<.5?"plague":"imp";if(hasMod('bullet')&&Math.random()<.3)k=w>=13?"laser":"chick";if(ENEMIES[k].elite){if(WV.eliteN>=1+(w>=15?1:0)+(G.danger>=3?1:0)+(ev==='elite'?4:0))k="dog";else WV.eliteN++}
  const wx=clamp(x0+rnd(-40,40),14,WW-14),wy=clamp(y0+rnd(-40,40),14,WH-14);if(solidAt(wx,wy,10))continue;WV.warn.push({x:wx,y:wy,t:.9+rnd(0,.3),T:1.2,k})}}

/* ---------- 主循环 ---------- */
let last=0;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(1/30,(ts-last)/1000||0);last=ts;
 if(RUN&&!PAUSE){if(CAMZ){CAMZ.t-=dt;if(CAMZ.t<=0)CAMZ=null}if(HS>0)HS-=dt;else{let d2=dt;if(SLOW>0){SLOW-=dt;d2*=.3}TIME+=d2;update(d2)}perfTick(dt)}
 draw(dt);if(RUN){UI.hudTick();MM.t-=dt;if(MM.t<=0){MM.t=.2;drawMini()}}}
requestAnimationFrame(frame);

function update(dt){const s=ST();WV.t+=dt;
 const v=INPUT.vec();P.slowT=Math.max(0,(P.slowT||0)-dt);const sp=66*Math.max(.3,1+s.speed/100)*(P.slowT>0?.55:1)*terrainSlow(P.x,P.y);
 const opx=P.x,opy=P.y,ice=onIce(P.x,P.y)||wxSlip(),kk=onIce(P.x,P.y)?Math.min(1,dt*2.2):wxSlip()?Math.min(1,dt*(WV.wx.k==="snow"?4:6)):1;P.vx=(P.vx||0)+(v.x*sp-(P.vx||0))*kk;P.vy=(P.vy||0)+(v.y*sp-(P.vy||0))*kk;if(ice){P.x+=P.vx*dt;P.y+=P.vy*dt}
 if(onHot(P.x,P.y)){P.burn=(P.burn||0)-dt;if(P.burn<=0){P.burn=.6;hurt(Math.max(1,Math.round(G.wave/4)));AU.sfx("sizzle")}}
 P.hidden=inBush(P.x,P.y);
 P.mv=hyp(v.x,v.y);if(P.mv>.05){if(!ice){P.x+=v.x*sp*dt;P.y+=v.y*sp*dt}if(Math.abs(v.x)>.1)P.face=v.x>0?1:-1;P.dust-=dt;if(P.dust<=0){P.dust=.14;WV.fx.push({dust:1,x:P.x-v.x*6,y:P.y,t:.35,T:.35})}}
 P.tilt+=((P.mv>.05?Math.sin(TIME*16)*.12:0)-P.tilt)*.3;
 pushOut(P,6);gridFix(P,opx,opy,8);P.x=clamp(P.x,14,WW-14);P.y=clamp(P.y,HUD_H+16,WH-12);
 CAM.x+=(P.x-W/2-CAM.x)*Math.min(1,dt*7);CAM.y+=(P.y-H/2-14-CAM.y)*Math.min(1,dt*7);camClamp();P.inv=Math.max(0,P.inv-dt);P.hurt=Math.max(0,P.hurt-dt);
 if(s.regen>0&&P.hp<s.hp){P.rg+=dt;const iv=Math.max(.5,5/(1+s.regen*.45));if(P.rg>=iv){P.rg=0;heal(1)}}
 if(G.pcT>0){G.pcT-=dt;if(G.pcT<=0)G.pc=0}
 G.time+=dt;
 if(P.hp>0&&P.hp/s.hp<.3&&!WV.done){P.hb=(P.hb||0)-dt;if(P.hb<=0){P.hb=P.hp/s.hp<.15?.55:.8;AU.sfx("heart")}}
 tutTick(dt);eventTick(dt);if(P.hidden){G.bushT=(G.bushT||0)+dt;if(G.bushT>30)achGive('bush')}if(G.money>=500)achGive('rich');
 {const F=FX();if(F.shield&&!P.shield){P.shT=(P.shT||0)+dt;if(P.shT>=8/F.shield){P.shield=1;AU.sfx("shield")}}
  if(F.fire&&P.mv>.05&&!WV.done){P.fT=(P.fT||0)-dt;if(P.fT<=0){P.fT=.28;WV.pools.push({x:P.x,y:P.y+2,t:2.4,T:2.4,r:hasCombo('fury')?14:10,dmg:(3+G.wave*.7)*F.fire*(hasCombo('fury')&&P.hp<ST().hp/2?2:1),own:1,kind:"fire"})}}
  const nd=Math.min(6,F.drone||0);WV.drones=WV.drones||[];while(WV.drones.length<nd)WV.drones.push({x:P.x,y:P.y,cd:rnd(0,.8)});WV.drones.length=nd;
  WV.drones.forEach((dr,i)=>{const a=TIME*2+i*TAU/Math.max(1,nd),tx=P.x+Math.cos(a)*28,ty=P.y-22+Math.sin(a)*10;dr.x+=(tx-dr.x)*Math.min(1,dt*8);dr.y+=(ty-dr.y)*Math.min(1,dt*8);dr.cd-=dt;
   if(dr.cd<=0&&!WV.done){const t=nearest(dr.x,dr.y,170);if(t){dr.cd=.8;const aa=Math.atan2(t.y-6-dr.y,t.x-dr.x);if(hasCombo('squad'))WV.shots.push({x:dr.x,y:dr.y,vx:Math.cos(aa+.15)*260,vy:Math.sin(aa+.15)*260,dmg:(5+G.wave*1.3)*(1+ST().dmg/100),img:"pistol",life:.8,pr:0,bnc:0,hit:new Set(),w:null,ang:aa});WV.shots.push({x:dr.x,y:dr.y,vx:Math.cos(aa)*260,vy:Math.sin(aa)*260,dmg:(5+G.wave*1.3)*(1+ST().dmg/100),img:"pistol",life:.8,pr:0,bnc:0,hit:new Set(),w:null,ang:aa});AU.sfx("pistol")}}})}
 if(LANDMARK&&!WV.done){const L=LANDMARK;L.t+=dt;if(L.r===15&&L.t>16&&hyp(P.x-L.x,P.y-L.y)<320){L.t=0;WV.drops.push({x:L.x+rnd(-24,24),y:L.y+rnd(6,20),v:0,heal:5,t:0,vy:-90,z:-30,vx:rnd(-20,20)});AU.sfx("apple")}
  P.aura=L.aura&&hyp(P.x-L.x,(P.y-L.y)*1.4)<L.aura}
 if(!WV.done&&WV.miniK&&WV.t>=WV.miniAt){const k=WV.miniK;WV.miniK=null;let x,y,tr=0;do{const a=rnd(0,TAU);x=clamp(P.x+Math.cos(a)*150,30,WW-30);y=clamp(P.y+Math.sin(a)*170,40,WH-30);tr++}while(solidAt(x,y,16)&&tr<20);WV.warn.push({x,y,t:1.2,T:1.2,k,mini:1})}
 if(!WV.done){spawnTick(isBossWave(G.wave)?dt*.5:dt);
  WV.eggT-=dt;if(WV.eggT<=0){WV.eggT=rnd(7,11)/(1+s.harvest/60);if(WV.eggs.length<3){const hp=10+G.wave*4;{const ex=clamp(P.x+rnd(-170,170),30,WW-30),ey=clamp(P.y+rnd(-260,260),40,WH-40);if(!solidAt(ex,ey,10))WV.eggs.push({x:ex,y:ey,hp,max:hp,fl:0,sp:0})}}}}
 for(let i=WV.warn.length-1;i>=0;i--){const w=WV.warn[i];w.t-=dt;if(w.t<=0){WV.warn.splice(i,1);
  if(w.boss||w.mini){const e=enemyOf(w.k,w.x,w.y);e.sp=.4;bossInit(e);WV.en.push(e);if(w.boss||!WV.boss)WV.boss=e;UI.bossBar(WV.boss);if(w.boss){WV.bossSpawned=1;AU.sfx("boss");shake(10);HS=1.3;CAMZ={t:1.3,T:1.3,e};UI.bossIntro(e);setTimeout(()=>andiSay("boss",1),1400);if(e.E.B.music)AU.music(e.E.B.music)}else{AU.sfx("miniboss");UI.banner(e.E.n,e.E.B.title)}}
  else if(w.k==="tele"){const b=w.tele;if(b&&b.hp>0){poof(b.x,b.y,12,"#B57BFF");b.x=w.x;b.y=w.y;poof(b.x,b.y,12,"#B57BFF");AU.sfx("tele")}}
  else if(!WV.done&&hyp(w.x-P.x,w.y-P.y)>18){WV.en.push(enemyOf(w.k,w.x,w.y));WV.fx.push({dust:1,big:1,x:w.x,y:w.y,t:.4,T:.4})}}}
 updHazards(dt);updPMines(dt);streakTick(dt);weatherTick(dt);updEnemies(dt);updWeapons(dt);updShots(dt);updEB(dt);updDrops(dt);updFx(dt);
 if(!WV.done){
  if(isBossWave(G.wave)){if(WV.bossSpawned&&WV.bossDead){WV.bossDead+=dt;if(!WV.chests.length||WV.bossDead>7){WV.chests.splice(0).forEach(openChest);endWave(G.wave===20&&G.mode!=="endless")}}}
  else if(WV.t>=WV.len){WV.chests.splice(0).forEach(openChest);endWave(false)}
  if(G.lvQ>0&&!WV.done&&!UI.busy){UI.levelCards()}
 }else{WV.endT+=dt;if(WV.endT>1.5){RUN=false;afterWave()}}}

function endWave(win){WV.done=true;WV.endT=0;
 WV.en.forEach(e=>{poof(e.x,e.y,e.E.boss?20:6,e.E.col);splat(e.x,e.y,e.E.col)});WV.en=[];WV.eb=[];WV.warn=[];
 // 地上没捡的奶滴全部飞过来
 let left=0;WV.drops.forEach(d=>{if(!d.heal){left+=d.v}});WV.drops.forEach(d=>d.mag=2);
 const hv=Math.max(0,Math.round(ST().harvest));
 G.endHv=hv;G.pc=0;G.endStart=G.money;
 AU.sfx("clear");UI.banner(win?"通关！":"撑住了！",hv?`收获 +${hv} 奶滴`:"");G.win=win;UI.bossBar(null)}
function afterWave(){const left=WV.drops.reduce((a,d)=>a+(d.heal?0:d.v),0);try{for(const d of WV.drops)if(!d.heal)srcAdd(d.src||"kill",d.v);srcAdd("kill",G.endHv)}catch(_){}WV.drops=[];G.money+=left+G.endHv;addXp(left+G.endHv,true);
 const ins=FX().interest;if(ins){const add=Math.min(30*ins*(hasCombo('vault')?2:1),Math.floor(G.money*.1*ins));if(add>0){G.money+=add;try{srcAdd("interest",add)}catch(_){}G.interestMsg=`利息 +${add}`}}
 waveAch();if(G.win){UI.over(true);return}G.wave++;if(G.wave%5===1)UI.travel(biomeOf(G.wave),()=>UI.afterWave());else UI.afterWave()}

/* ---------- 主角受伤 / 回血 / 经验 ---------- */
function hurt(d){if(P.inv>0||WV.done)return;const s=ST();const F=FX();
 if(F.shield&&P.shield){if(hasCombo('hedgehog')){near(P.x,P.y,80,e=>{if(hyp(e.x-P.x,e.y-P.y)<70+e.r)hitEnemy(e,(F.thorns||4)*2*(1+G.wave*.2),null,(e.x-P.x)/30,(e.y-P.y)/30,40,1)})}P.shield=0;P.shT=0;P.inv=.5;AU.sfx("block");WV.fx.push({ring:1,white:1,x:P.x,y:P.y-10,r:26,t:.3,T:.3});addTx(P.x,P.y-24,"挡住","#9FE8FF");return}
 if(F.thorns){const td=F.thorns*(1+G.wave*.2);near(P.x,P.y,62,e=>{if(hyp(e.x-P.x,e.y-P.y)<52+e.r)hitEnemy(e,td,null,(e.x-P.x)/40,(e.y-P.y)/40,14,1)});WV.fx.push({ring:1,x:P.x,y:P.y-8,r:50,t:.25,T:.25});AU.sfx("thorn")}
 if(Math.random()*100<Math.min(50,s.dodge)){addTx(P.x,P.y-24,"闪避","#9FE8FF");P.inv=.08;AU.sfx("dodge");return}
 const a=s.armor;d=a>=0?d/(1+a/15):d*(1+(-a)/15);d=Math.max(1,Math.round(d));
 if(CHARS[G.char].rule==="money"&&G.money>0){const cost=d*2;if(G.money>=cost){G.money-=cost;P.inv=.6;AU.sfx("coin");addTx(P.x,P.y-24,"-"+cost+" 奶滴","#FFD23E",1);buzz(20);return}d=Math.ceil((cost-G.money)/2);G.money=0}
 P.hp-=d;P.inv=.6;P.hurt=.35;WV.hurtN++;buzz(30);shake(5);HS=.07;AU.sfx("hurt");addTx(P.x,P.y-24,"-"+d,"#FF5A5A",1);
 if(P.hp<=0){P.hp=0;if((G.talRev||0)<talentLv('revive')+talentLv('revive2')){G.talRev=(G.talRev||0)+1;P.hp=1;revive(.3,G.talRev>1?"第三条命！":"第二条命！");return}if(!G.revOffered&&window.FOLLOW_REV&&FOLLOW_REV.avail()){G.revOffered=1;PAUSE=true;AU.sfx("die");AU.music(null);
  setTimeout(()=>{const shown=FOLLOW_REV.offer({what:"复活",ok:()=>revive(),no:()=>{RUN=false;UI.over(false)}});if(!shown){RUN=false;UI.over(false)}},700);return}
  RUN=false;AU.sfx("die");AU.music(null);setTimeout(()=>UI.over(false),1100)}}
function revive(f,msg){P.hp=Math.ceil(ST().hp*(f||.6));P.inv=2.5;PAUSE=false;RUN=true;WV.eb=[];WV.marks=[];stunAll(2.5,140);AU.sfx("revive");AU.laugh();AU.music(WV.boss&&WV.boss.E.B&&WV.boss.E.B.music||fightSong());
 WV.fx.push({ring:1,white:1,x:P.x,y:P.y-8,r:140,t:.6,T:.6});UI.banner(msg||"复活！",msg?"":"谢谢关注～接着打！");UI.hud(true);UI.bossBar(WV.boss)}
function heal(n){const s=ST();if(P.hp>=s.hp)return;P.hp=Math.min(s.hp,P.hp+n);addTx(P.x,P.y-24,"+"+n,"#7BE0A0")}
/* 1.9.1：15 级以后每级多要 6% 经验（36 级约 2.3 倍） */
function need(lv){return Math.round((lv+3)*(lv+3)*(1+Math.max(0,lv-15)*.06))}
function addXp(n,quiet){G.xp+=n;while(G.xp>=need(G.lv)){G.xp-=need(G.lv);G.lv++;G.lvQ++;calcStats();P.hp+=1;if(!quiet&&WV&&!WV.done){AU.sfx("lvready")}}}

/* ---------- 怪 ---------- */
const GRID=32;const grid=new Map();
function buildGrid(){grid.clear();for(const e of WV.en){const k=((e.x/GRID)|0)*1000+((e.y/GRID)|0);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}}
function near(x,y,r,f){const x0=((x-r)/GRID)|0,x1=((x+r)/GRID)|0,y0=((y-r)/GRID)|0,y1=((y+r)/GRID)|0;
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=grid.get(gx*1000+gy);if(a)for(const e of a)f(e)}}
function updEnemies(dt){buildGrid();
 for(const e of WV.en){const eox=e.x,eoy=e.y;e.t+=dt;e.fl=Math.max(0,e.fl-dt);e.flCd=(e.flCd||0)-dt;e.sq=Math.max(0,e.sq-dt);e.fireSq=Math.max(0,e.fireSq-dt);
  if(e.sp<1){e.sp=Math.min(1,e.sp+dt/.35);continue}
  if(e.kb>0){e.x+=e.kbx*dt*8;e.y+=e.kby*dt*8;e.kb-=dt}
  if(e.stun>0){e.stun-=dt;continue}
  const dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d;let mx=ux,my=uy,sp=e.spd;if(e.slowT>0){e.slowT-=dt;sp*=.55}if(e.hasteT>0)sp*=1.25;if(e.rageT>0)sp*=1.35;
  if(Math.abs(dx)>3)e.face=dx>0?1:-1;
  switch(e.E.ai){
   default:{const o={mx,my,sp};aiExtra(e,dt,d,ux,uy,o);mx=o.mx;my=o.my;sp=o.sp;break}
   case"zig":{const w=Math.sin(e.t*4+e.ph)*.9;mx=ux-uy*w;my=uy+ux*w;break}
   case"shoot":{if(d<95){mx=-ux;my=-uy}else if(d<135){mx=-uy*.6;my=ux*.6}
    e.stT+=dt;if(e.stT>1.9&&e.stT<2.2){sp=0;e.fireSq=.1}if(e.stT>2.2&&d<230&&!P.hidden){e.stT=0;ebullet(e.x,e.y-8,ux,uy,95,Math.round(e.E.bdmg+e.E.bdmgw*(G.wave-1)),"egg");AU.sfx("spit")}break}
   case"charge":{if(e.st===0){sp*=.8;if(d<130&&e.t>2){e.st=1;e.stT=0;e.cx=ux;e.cy=uy}}
    else if(e.st===1){sp=0;e.stT+=dt;if(e.stT>.7){e.st=2;e.stT=0;AU.sfx("dash")}}
    else{mx=e.cx;my=e.cy;sp=240;e.stT+=dt;if(e.stT>.45){e.st=0;e.t=0}}break}
   case"plague":{e.stT+=dt;if(e.stT>1.1){e.stT=0;WV.pools.push({x:e.x,y:e.y+2,t:4.5,T:4.5,r:13,dmg:e.dmg})}break}
   case"summon":{if(d<110){mx=-ux;my=-uy}e.stT+=dt;if(e.stT>4.2&&WV.en.length<110){e.stT=0;e.fireSq=.25;for(let i=0;i<3;i++)WV.warn.push({x:clamp(e.x+rnd(-26,26),14,WW-14),y:clamp(e.y+rnd(-26,26),14,WH-14),t:.6,T:.6,k:"mouse"})}break}
   case"bomb":{if(e.st===0){sp*=1;if(d<42){e.st=1;e.stT=0}}else{sp=0;e.stT+=dt;if(e.stT>.8){e.hp=0;const R=40;WV.fx.push({ring:1,x:e.x,y:e.y-4,r:R,t:.3,T:.3});WV.fx.push({blast:1,x:e.x,y:e.y-4,r:R,t:.14,T:.14});AU.sfx("boom");shake(4);
     if(hyp(P.x-e.x,P.y-e.y)<R+4)hurt(e.dmg);const i=WV.en.indexOf(e);if(i>=0)WV.en.splice(i,1);poof(e.x,e.y,10,e.E.col);splat(e.x,e.y,e.E.col);continue}}break}
   case"laser":{if(e.st===0){if(d<130){mx=-ux;my=-uy}else if(d<190){mx=-uy*.5;my=ux*.5}e.stT+=dt;if(e.stT>3.6&&d<260&&!P.hidden){e.st=1;e.stT=0;e.lx=ux;e.ly=uy;AU.sfx("charge")}}
    else if(e.st===1){sp=0;e.stT+=dt;if(e.stT>1){e.st=2;e.stT=0;AU.sfx("elaser");shake(2);const qx=P.x-e.x,qy=P.y-6-(e.y-10),pr=qx*e.lx+qy*e.ly;if(pr>0&&pr<280&&Math.abs(qx*e.ly-qy*e.lx)<9)hurt(e.dmg)}}
    else{sp=0;e.stT+=dt;if(e.stT>.25){e.st=0;e.stT=0}}break}
   case"hop":{e.stT+=dt;const ph=e.stT%1;if(ph<.45){sp*=2.2;e.z=-Math.sin(ph/.45*Math.PI)*8}else{sp=0;e.z=0}break}
   case"flutter":{const w2=Math.sin(e.t*6+e.ph)*1.2;mx=ux-uy*w2;my=uy+ux*w2;sp*=.8+.4*Math.abs(Math.sin(e.t*3));break}
   case"swarm":{const a=Math.atan2(-dy,-dx)+.9,R=Math.max(20,d-40*dt*3);mx=(P.x+Math.cos(a)*R-e.x)/R;my=(P.y+Math.sin(a)*R-e.y)/R;const m2=hyp(mx,my)||1;mx/=m2;my/=m2;break}
   case"bossx":{const r=bossAI(e,dt,ux,uy,d);mx=r[0];my=r[1];sp=r[2];break}
   case"decoy":{e.stT+=dt;if(e.stT>2.6){e.stT=0;e.fireSq=.2;const b=Math.atan2(uy,ux);for(let i=-2;i<=2;i++)ebullet(e.x,e.y-14,Math.cos(b+i*.25),Math.sin(b+i*.25),90,e.dmg,"ice")}break}
  }
  let px=0,py=0;if(d<250||WV.en.length<60)near(e.x,e.y,e.r+12,o=>{if(o===e||o.sp<1)return;const ox=e.x-o.x,oy=e.y-o.y,od=hyp(ox,oy);const m=e.r+o.r-2;if(od>0&&od<m){px+=ox/od*(m-od);py+=oy/od*(m-od)}});
  e.x+=mx*sp*dt+px*.25;e.y+=my*sp*dt+py*.25;e.mvs=sp;pushOut(e,e.r*.7);if(!(e.z<-5))gridFix(e,eox,eoy,e.r*.8);
  e.x=clamp(e.x,12,WW-12);e.y=clamp(e.y,16,WH-10);
  if(e.E.trail&&(e.trT=(e.trT||0)-dt)<=0){e.trT=.5;WV.pools.push({x:e.x,y:e.y,t:2.5,T:2.5,r:9,dmg:Math.max(1,e.dmg-1),kind:e.E.trail})}
  if(d<e.r+8&&!(e.z<-10))hurt(e.dmg)}
 WV.en=WV.en.filter(e=>{if(!e.gone)return true;poof(e.x,e.y,14,"#FFD23E");UI.banner("土豪跑掉了……","下次手快点");if(WV.boss===e){WV.boss=null;UI.bossBar(null)}return false});
 for(let i=WV.pools.length-1;i>=0;i--){const p=WV.pools[i];p.t-=dt;if(p.t<=0){WV.pools.splice(i,1);continue}
  if(p.own){p.tick=(p.tick||0)-dt;if(p.tick<=0){p.tick=.4;near(p.x,p.y,p.r+10,e=>{if(hyp(e.x-p.x,e.y-p.y)<p.r+e.r)hitEnemy(e,p.dmg,null,0,0,0,1)})}continue}
  if(hyp(P.x-p.x,(P.y-p.y)*1.4)<p.r){if(p.kind==="ice")P.slowT=.25;else hurt(p.dmg)}}}
function bossFlame(e,dt,ux,uy){e.stT+=dt;e.st2=(e.st2||0)+dt;e.sm=(e.sm||0)+dt;const ph2=e.hp<e.max*.5;
 if(ph2&&!e.p2){e.p2=1;UI.banner("烈焰蛙王发怒了！","");shake(8)}
 if(e.stT>(ph2?2.2:3)){e.stT=0;e.fireSq=.25;const n=ph2?18:14,o=Math.random()*6;for(let i=0;i<n;i++){const a=o+i/n*TAU;ebullet(e.x,e.y-14,Math.cos(a),Math.sin(a),70,e.dmg-1,"fire")}AU.sfx("fire");shake(2)}
 if(ph2&&e.st2>1.5){e.st2=0;for(let i=-1;i<=1;i++){const a=Math.atan2(uy,ux)+i*.22;ebullet(e.x,e.y-14,Math.cos(a),Math.sin(a),120,e.dmg-1,"fire")}}
 if(e.sm>7){e.sm=0;for(let i=0;i<4;i++)WV.warn.push({x:clamp(e.x+rnd(-60,60),14,WW-14),y:clamp(e.y+rnd(-60,60),14,WH-14),t:.8,T:.8,k:i%2?"mouse":"snake"})}}
function bossKing(e,dt){const ph2=e.hp<e.max*.5;e.stT+=dt;e.sm=(e.sm||0)+dt;
 if(ph2&&!e.p2){e.p2=1;UI.banner("魔王生气了！","");shake(10);for(let i=0;i<2;i++)WV.warn.push({x:clamp(P.x+rnd(-150,150),40,WW-40),y:clamp(P.y+rnd(-200,200),40,WH-40),t:1,T:1,k:"imp"})}
 const cyc=ph2?3.6:4.4,ph=e.stT%cyc;
 if(ph<2.4){e.spT=(e.spT||0)+dt;e.ang=(e.ang||0)+dt*(ph2?2.6:2);if(e.spT>(ph2?.09:.13)){e.spT=0;e.fireSq=.06;const arms=ph2?3:2;for(let k=0;k<arms;k++){const a=e.ang+k*TAU/arms;ebullet(e.x,e.y-20,Math.cos(a),Math.sin(a),ph2?85:72,e.dmg-2,"dark")}AU.sfx("orb")}return 0}
 if(e.sm>9){e.sm=0;WV.warn.push({x:clamp(P.x+rnd(-90,90),20,WW-20),y:clamp(P.y+rnd(-90,90),20,WH-20),t:1,T:1,k:"tele",tele:e})}
 return 1}
function ebullet(x,y,ux,uy,sp,dmg,kind){WV.eb.push({x,y,vx:ux*sp,vy:uy*sp,dmg:Math.max(1,dmg),r:kind==="cannon"?6:kind==="dark"||kind==="fire"?4:3,kind,t:0})}
function updEB(dt){for(let i=WV.eb.length-1;i>=0;i--){const b=WV.eb[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.t+=dt;
 if(b.x<-10||b.x>WW+10||b.y<-10||b.y>WH+10||b.t>8){WV.eb.splice(i,1);continue}
 if(blocked(b.x,b.y+6)){WV.eb.splice(i,1);WV.fx.push({spark:1,x:b.x,y:b.y,t:.1});continue}
 if(hyp(b.x-P.x,b.y-(P.y-8))<b.r+6){WV.eb.splice(i,1);hurt(b.dmg)}}}

/* 打怪 */
function hitEnemy(e,dmg,w,kx,ky,kb,dot){if(e.hp<=0||e.sp<1)return;const s=ST();
 const crit=!dot&&Math.random()*100<s.crit;let sc=0;if(crit){dmg*=2+Math.min(1,Math.max(0,G.wave-10)*.06);if(G.wave>=8&&Math.random()*100<Math.max(6,s.crit*.35)){dmg*=2;sc=1}}dmg*=frenzyMul();dmg=Math.round(dmg);
 if(w&&w.id){G.wdmg=G.wdmg||{};G.wdmg[w.id]=(G.wdmg[w.id]||0)+dmg}
 e.hp-=dmg;if(!(e.flCd>0)){e.fl=e.E.boss||e.E.mini?.05:.08;e.flCd=e.E.boss||e.E.mini?.18:.1}e.sq=.12;G.dmgDone+=dmg;
 if(kb&&!e.E.boss){e.kb=.12;e.kbx=kx*kb;e.kby=ky*kb}
 addTx(e.x+rnd(-4,4),e.y-ATLAS[e.E.spr][3]-2,fmtDmg(dmg)+(sc?"!!":crit?"!":""),sc?"#FF4AE0":crit?"#FF4A3A":dot?"#BFC3CF":"#FFFFFF",crit,dmgSz(dmg,crit,sc));if(sc){shake(3);HS=Math.max(HS,.05);WV.fx.push({ring:1,x:e.x,y:e.y-8,r:26,t:.22,T:.22})}
 for(let i=0;i<(crit?6:3);i++){const a=Math.atan2(ky,kx)+rnd(-.8,.8),v=rnd(40,110);WV.fx.push({x:e.x,y:e.y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd(.12,.25),c:crit?"#FFD23E":"#FFFFFF",sz:crit?2:1})}
 if(s.steal>0&&Math.random()*100<s.steal&&stealOk())heal(1);
 if(w&&WEAPONS[w.id].vamp&&Math.random()*100<WEAPONS[w.id].vamp&&stealOk())heal(1);
 const F=FX();if(!dot){if(F.freeze&&!e.E.boss&&e.hp>0&&Math.random()*100<F.freeze){e.stun=Math.max(e.stun,1.2);e.frz=1.2;AU.sfx("freeze")}
  if(F.chain&&Math.random()*100<F.chain){let n=0;const L=[];near(e.x,e.y,80,o=>{if(o!==e&&o.hp>0&&n<3&&hyp(o.x-e.x,o.y-e.y)<80){n++;L.push(o)}});L.forEach(o=>{WV.fx.push({zap:1,x0:e.x,y0:e.y-8,x1:o.x,y1:o.y-8,t:.15});if(hasCombo('shatter')&&o.frz>0){hitEnemy(o,dmg*1.5,null,0,0,0,1);poof(o.x,o.y-6,8,"#BFEFFF");AU.sfx("freeze")}else hitEnemy(o,dmg*.5,null,0,0,0,1)});if(n)AU.sfx("zap")}}
 if(crit){AU.sfx("crit");if(HS<=0)HS=.03}else if(!dot)AU.sfx(e.E.boss?"bosshit":"hit");
 if(e.hp<=0){overkill(e,-e.hp,w,dot);kill(e,w)}}
/* 1.8.2：中后期奶滴控量——第 7 波起每颗怪掉的奶滴按波数递减（第 12 波约 70%，第 22 波约 47%，第 30 波约 37%） */
function dropMul(){const w=G.wave||1;return w<=5?1:1/(1+.12*(w-5))}   // 2.2：又收紧一轮，原来是 .07*(w-6)；经验在 v22.js 里补回来
function dropScale(n){const x=n*dropMul();return Math.floor(x)+(Math.random()<x%1?1:0)}
function kill(e,w){const i=WV.en.indexOf(e);if(i>=0)WV.en.splice(i,1);G.kills++;streakKill();
 WV.dead.push({spr:e.E.spr,x:e.x,y:e.y,face:e.face,t:.14});poof(e.x,e.y-6,e.E.boss?30:9,e.E.col);splat(e.x,e.y,e.E.col);
 AU.sfx(e.E.boss?"bossdie":e.E.elite?"elitedie":"pop");if(e.E.elite)HS=Math.max(HS,.06);
 const evk=WV.ev&&WV.ev.k;let n=e.E.drop===1?(Math.random()<(evk==='night'?.8:.6)*(hasMod('fast')?1.3:1)?1:0):e.E.drop;if(evk==='party'||(evk==='elite'&&e.E.elite))n*=2;if(w&&WEAPONS[w.id].pull)n+=WEAPONS[w.id].pull;n=dropScale(n);
 for(let k=0;k<n;k++)WV.drops.push({x:e.x+rnd(-6,6),y:e.y+rnd(-6,6),v:1,t:0,vy:-rnd(30,60),z:0,vx:rnd(-30,30)});
 if(Math.random()*100<1.5+ST().luck*.1)WV.drops.push({x:e.x,y:e.y,v:0,heal:3,t:0,vy:-50,z:0,vx:0});
 if(e.E.split){for(let k=0;k<2;k++){const s2=enemyOf(typeof e.E.split==="string"?e.E.split:"splits",e.x+(k?8:-8),e.y);s2.sp=1;s2.kb=.2;s2.kbx=(k?1:-1)*30;s2.kby=rnd(-10,10);WV.en.push(s2)}}
 if(!WV.done){G.laugh=Math.min(1,G.laugh+(e.E.boss?.5:e.E.elite?.12:1/55)*(1+(FX().laugh||0)));UI.laughBtn()}
 {const F=FX();if(F.gold&&Math.random()*100<F.gold*(hasCombo('vault')?2:1))WV.drops.push({x:e.x,y:e.y,v:1,t:0,vy:-60,z:0,vx:rnd(-20,20)});
  if(F.boom&&(Math.random()*100<F.boom||(e.boomed&&hasCombo('chainboom')))&&!e.E.ai.startsWith("boss")){const R=28;boom(e.x,e.y-4,R);near(e.x,e.y,R*1.6+12,o=>{if(o!==e&&hyp(o.x-e.x,o.y-e.y)<R*(1+(F.aoe||0)/100)+o.r)o.boomed=1;hitEnemy(o,6+G.wave*1.6,null,0,0,8,1)});hitObs(e.x,e.y,R,10)}}
 if(e.E.ai==="bossx"){shake(e.E.boss?14:6);if(e.E.boss){SLOW=1.3;andiSay("bosskill",1)}buzz(e.E.boss?120:50);META.bossK=META.bossK||{};META.bossK[e.k]=1;if(Object.keys(META.bossK).filter(k=>k.startsWith('b_')).length>=5)achGive('boss5');if(e.k==='m_gold')achGive('gold');HS=e.E.boss?.3:.12;bossDie(e);if(e.E.boss)WV.bossDead=.001;if(WV.boss===e){WV.boss=null;UI.bossBar(null)}}}
function stunAll(t,r){WV.en.forEach(e=>{e.stun=Math.max(e.stun,e.E.boss?t*.4:t);const d=hyp(e.x-P.x,e.y-P.y)||1;if(d<r&&!e.E.boss){e.kb=.25;e.kbx=(e.x-P.x)/d*30;e.kby=(e.y-P.y)/d*30}})}

/* ---------- 武器 ---------- */
function wPos(i,n){if(n===1)return{x:P.x+P.face*12,y:P.y-9};const a=-Math.PI/2+i/n*TAU;return{x:P.x+Math.cos(a)*19,y:P.y-10+Math.sin(a)*14}}
function nearest(x,y,r){let t=null,bd=r;for(const e of WV.en){if(e.sp<1)continue;const d=hyp(e.x-x,e.y-6-y)-e.r;if(d<bd){bd=d;t=e}}
 for(const g of WV.eggs){const d=hyp(g.x-x,g.y-6-y)-6;if(d<bd){bd=d;t=g}}return t}
function updWeapons(dt){const n=G.weapons.length;
 G.weapons.forEach((w,i)=>{const D=WEAPONS[w.id],p=wPos(i,n);if(SPECIAL_KIND[D.kind]){w.x=p.x;w.y=p.y;if(!WV.done)specialWeapon(w,D,dt);return}w.x=w.x==null?p.x:w.x+(p.x-w.x)*Math.min(1,dt*18);w.y=w.y==null?p.y:w.y+(p.y-w.y)*Math.min(1,dt*18);w.cdT-=dt;w.kick=Math.max(0,w.kick-dt*8);
  const rng=wRng(w);const t=WV.done?null:nearest(w.x,w.y,rng);
  if(!w.at){const ta=t?Math.atan2(t.y-6-w.y,t.x-w.x):(P.face>0?0:Math.PI);let da=ta-(w.ang||0);while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;w.ang=(w.ang||0)+da*Math.min(1,dt*20)}
  if(w.at>0){w.at-=dt;meleeTick(w,D)}
  if(t&&w.cdT<=0&&!(w.at>0)){w.cdT=wCd(w);fire(w,D,t,rng)}})}
function fire(w,D,t,rng){if(D.kind==="boomer"){w.ang=Math.atan2(t.y-6-w.y,t.x-w.x);w.kick=1;return boomerShot(w,D,t,rng)}const a=Math.atan2(t.y-6-w.y,t.x-w.x);w.ang=a;const ux=Math.cos(a),uy=Math.sin(a),dmg=wDmg(w),mx=w.x+ux*9,my=w.y+uy*9;
 if(D.kind==="shot"||D.kind==="spread"){const n=(D.kind==="spread"?D.n2[w.t]:1)+(FX().proj||0);
  for(let k=0;k<n;k++){const aa=a+(n>1?(k-(n-1)/2)*(D.kind==="spread"?.16:.12)+rnd(-.04,.04):0);WV.shots.push({x:mx,y:my,vx:Math.cos(aa)*D.spd*(n>1?rnd(.9,1.1):1),vy:Math.sin(aa)*D.spd*(n>1?rnd(.9,1.1):1),dmg,img:w.id,life:(rng+20)/D.spd,pr:D.pr?D.pr[w.t]:0,bnc:D.bnc?D.bnc[w.t]:0,hit:new Set(),w,ang:aa})}
  w.kick=1;WV.fx.push({flash:1,x:mx,y:my,t:.06,a});AU.sfx(D.evo||w.id)}
 else if(D.kind==="lob"){WV.shots.push({lob:1,x0:w.x,y0:w.y,tx:t.x,ty:t.y,x:w.x,y:w.y,t:0,T:.55,dmg,aoe:(D.aoe+ST().range*.1)*(1+(FX().aoe||0)/100),w,cluster:D.cluster});w.kick=1;AU.sfx("throw")}
 else if(D.kind==="laser"){const L=rng+10,x1=mx+ux*L,y1=my+uy*L,wd=D.wide?10:4;WV.fx.push({laser:1,x0:mx,y0:my,x1,y1,t:.2,wide:D.wide});w.kick=1;AU.sfx("laser");shake(1.5);
  for(const e of WV.en.slice()){const qx=e.x-mx,qy=e.y-6-my,pr=qx*ux+qy*uy;if(pr<0||pr>L)continue;if(Math.abs(qx*uy-qy*ux)<e.r+wd)hitEnemy(e,dmg,w,ux,uy,4)}
  for(const g of WV.eggs.slice()){const qx=g.x-mx,qy=g.y-6-my,pr=qx*ux+qy*uy;if(pr>0&&pr<L&&Math.abs(qx*uy-qy*ux)<8)hitEgg(g,dmg)}
  for(let q=10;q<L;q+=12)hitObs(mx+ux*q,my+uy*q+6,4,dmg)}
 else{w.at=D.kind==="swing"?.24:.2;w.atT=w.at;w.hit=new Set();w.hitO=0;w.dmgNow=dmg;w.rngNow=rng;AU.sfx(D.kind==="swing"?"swing":"stab");
  if(D.wave){const sp=230;WV.shots.push({x:w.x,y:w.y,vx:ux*sp,vy:uy*sp,dmg:dmg*.7,img:"wave",life:(rng+90)/sp,pr:99,bnc:0,hit:new Set(),w,ang:a})}
  if(D.quake){w.quakeT=.2}}}
function meleeTick(w,D){const k=1-w.at/w.atT;
 if(D.kind==="thrust"){const ext=Math.sin(Math.min(1,k*1.4)*Math.PI)*w.rngNow;w.ext=ext;const ux=Math.cos(w.ang),uy=Math.sin(w.ang),tx=w.x+ux*(ext+6),ty=w.y+uy*(ext+6);
  near(tx,ty+6,18,e=>{if(w.hit.has(e))return;if(hyp(e.x-tx,e.y-6-ty)<e.r+6){w.hit.add(e);hitEnemy(e,w.dmgNow,w,ux,uy,D.pull?-18:7);
   if(D.pull&&e.hp>0&&!e.E.boss){e.x+=(P.x-e.x)*.35;e.y+=(P.y-e.y)*.35}}});
  for(const g of WV.eggs.slice())if(!w.hit.has(g)&&hyp(g.x-tx,g.y-6-ty)<10){w.hit.add(g);hitEgg(g,w.dmgNow)}
  if(!w.hitO&&hitObs(tx,ty+6,6,w.dmgNow))w.hitO=1}
 else{w.sw=(k-.5)*2.6;const a=w.ang+w.sw,R=w.rngNow,ux=Math.cos(a),uy=Math.sin(a);w.ext=R*.5;const tx=w.x+ux*R*.7,ty=w.y+uy*R*.7;
  if(k>.15&&k<.9&&!SET.lite)WV.fx.push({trail:1,x:w.x,y:w.y,a,r:R*.95,t:.1,T:.1});
  near(tx,ty+6,R,e=>{if(w.hit.has(e))return;if(hyp(e.x-tx,e.y-6-ty)<e.r+R*.48){w.hit.add(e);const d=hyp(e.x-P.x,e.y-P.y)||1;hitEnemy(e,w.dmgNow,w,(e.x-P.x)/d,(e.y-P.y)/d,D.kb||0);if(w.id==="hammer")shake(1.5)}});
  for(const g of WV.eggs.slice())if(!w.hit.has(g)&&hyp(g.x-tx,g.y-6-ty)<R*.6){w.hit.add(g);hitEgg(g,w.dmgNow)}
  if(!w.hitO&&k>.4&&hitObs(tx,ty+6,R*.5,w.dmgNow))w.hitO=1}
 if(w.at<=0){w.at=0;w.ext=0;w.sw=0;if(D.quake){const R=D.quake;WV.fx.push({ring:1,x:P.x,y:P.y,r:R,t:.3,T:.3});shake(3);AU.sfx("boom");near(P.x,P.y,R+12,e=>{const d=hyp(e.x-P.x,e.y-P.y)||1;if(d<R+e.r)hitEnemy(e,w.dmgNow*.6,w,(e.x-P.x)/d,(e.y-P.y)/d,20)})}}}
function updShots(dt){for(let i=WV.shots.length-1;i>=0;i--){const b=WV.shots[i];
 if(b.lob){b.t+=dt;const k=b.t/b.T;b.x=b.x0+(b.tx-b.x0)*k;b.y=b.y0+(b.ty-b.y0)*k-Math.sin(k*Math.PI)*34;
  if(k>=1){WV.shots.splice(i,1);boom(b.tx,b.ty,b.aoe);hitObs(b.tx,b.ty,b.aoe,b.dmg);if(b.cluster){for(let q=0;q<3;q++){const a=q*2.1+rnd(0,.5);WV.shots.push({lob:1,x0:b.tx,y0:b.ty,tx:clamp(b.tx+Math.cos(a)*40,10,WW-10),ty:clamp(b.ty+Math.sin(a)*40,10,WH-10),x:b.tx,y:b.ty,t:0,T:.35,dmg:b.dmg*.5,aoe:b.aoe*.7,w:b.w})}}near(b.tx,b.ty,b.aoe+14,e=>{if(hyp(e.x-b.tx,e.y-b.ty)<b.aoe+e.r){const d=hyp(e.x-b.tx,e.y-b.ty)||1;hitEnemy(e,b.dmg,b.w,(e.x-b.tx)/d,(e.y-b.ty)/d,12)}});
   for(const g of WV.eggs.slice())if(hyp(g.x-b.tx,g.y-b.ty)<b.aoe+6)hitEgg(g,b.dmg)}continue}
 if(b.boom)updBoomer(b,dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.img==="dart"||b.img==="sling")b.spin=(b.spin||0)+dt*20;
 if(b.life<=0||b.x<0||b.x>WW||b.y<0||b.y>WH){WV.shots.splice(i,1);continue}
 let gone=false;
 near(b.x,b.y+6,16,e=>{if(gone||b.hit.has(e)||e.hp<=0||e.sp<1)return;if(hyp(e.x-b.x,e.y-6-b.y)<e.r+3){b.hit.add(e);const sp=hyp(b.vx,b.vy);hitEnemy(e,b.dmg,b.w,b.vx/sp,b.vy/sp,4);
  if(b.bnc>0){b.bnc--;let t=null,bd=110;for(const o of WV.en){if(b.hit.has(o)||o.hp<=0||o.sp<1)continue;const d=hyp(o.x-b.x,o.y-b.y);if(d<bd){bd=d;t=o}}
   if(t){b.vx=(t.x-b.x)/bd*sp;b.vy=(t.y-6-b.y)/bd*sp;b.life=.8}else gone=true}
  else if(b.pr>0)b.pr--;else gone=true}});
 if(!gone)for(const g of WV.eggs)if(hyp(g.x-b.x,g.y-6-b.y)<8){hitEgg(g,b.dmg);gone=true;break}
 if(!gone&&hitObs(b.x,b.y+6,2,b.dmg))gone=true;
 if(gone){WV.shots.splice(i,1);WV.fx.push({spark:1,x:b.x,y:b.y,t:.08})}}}
function hitEgg(g,d){g.hp-=d;g.fl=.1;AU.sfx("egghit");if(g.hp<=0){const i=WV.eggs.indexOf(g);if(i>=0)WV.eggs.splice(i,1);poof(g.x,g.y-8,14,"#F2C14E");AU.sfx("eggbreak");
 const n=dropScale(g.gold?22+G.wave*2:3+ri(0,2)+Math.floor(ST().harvest/20));if(g.gold){AU.sfx("jackpot");UI.banner("金蛋打破了！","")}for(let k=0;k<n;k++)WV.drops.push({src:"egg",x:g.x+rnd(-8,8),y:g.y+rnd(-8,8),v:g.gold?2:1,t:0,vy:-rnd(40,80),z:0,vx:rnd(-40,40)});
 if(Math.random()<.35)WV.drops.push({x:g.x,y:g.y,v:0,heal:3,t:0,vy:-60,z:0,vx:0})}}

/* ---------- 掉落 ---------- */
/* 1.6.1：奶滴合得更快——落地 0.2 秒就开始合，离得近的会互相靠拢，攒成大金瓶 */
function mergeDrops(){const L=WV.drops;if(L.length<3)return;
 for(let i=0;i<L.length;i++){const a=L[i];if(a.heal||a.mag||a.z<0||a.t<.2)continue;let nb=null,nd=52;
  for(let j=i+1;j<L.length;j++){const b=L[j];if(b.heal||b.mag||b.z<0||b.t<.2)continue;const ex=Math.abs(a.x-b.x),ey=Math.abs(a.y-b.y);if(ex<52&&ey<52){const q=ex+ey;if(q<nd){nd=q;nb=b}}if(ex<24&&ey<24){const v=a.v+b.v;a.x=(a.x*a.v+b.x*b.v)/v;a.y=(a.y*a.v+b.y*b.v)/v;a.v=v;a.pop=.15;L.splice(j,1);j--;nb=null}}
  if(nb){const k=.22;const mx=(nb.x-a.x)*k,my=(nb.y-a.y)*k;a.x+=mx;a.y+=my;nb.x-=mx;nb.y-=my}}}
let mergeT=0,_glow=null;
function GLOW(){if(_glow)return _glow;const c=document.createElement("canvas");c.width=c.height=32;const x=c.getContext("2d");const r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,"rgba(255,226,122,.55)");r.addColorStop(.5,"rgba(255,184,0,.3)");r.addColorStop(1,"rgba(255,184,0,0)");x.fillStyle=r;x.fillRect(0,0,32,32);return _glow=c}
function updDrops(dt){const R=30*(1+ST().pick/100);mergeT-=dt;if(mergeT<=0){mergeT=.1;mergeDrops()}
 for(let i=WV.drops.length-1;i>=0;i--){const d=WV.drops[i];d.t+=dt;
  if(d.z<0||d.vy<0){d.vy+=300*dt;d.z+=d.vy*dt;d.x+=d.vx*dt;if(d.z>0){d.z=0;d.vy=0}}
  const dx=P.x-d.x,dy=P.y-6-d.y,dd=hyp(dx,dy)||1;
  if(d.t>10&&!d.mag&&!d.heal){d.drift=1}
  if(d.drift&&!d.mag){d.x+=dx/dd*40*dt;d.y+=dy/dd*40*dt}
  if(d.pop>0)d.pop-=dt;
  if(d.mag&&!SET.lite&&Math.random()<(d.mag===2?.5:.3))WV.fx.push({x:d.x,y:d.y-3,vx:0,vy:0,t:.25,c:Math.random()<.5?"#FFF6C8":"#F2C14E",sz:1});
  if(d.t>.3&&(dd<R||d.mag)){d.mag=d.mag||1;const sp=(d.mag===2?320:170)+d.t*80;d.x+=dx/dd*sp*dt;d.y+=dy/dd*sp*dt}
  if(dd<8&&d.t>.25){WV.drops.splice(i,1);
   if(d.heal){heal(d.heal);AU.sfx("heal")}else if(!WV.done){let v=d.v;G.money+=v;try{srcAdd(d.src||"kill",v)}catch(_){}addXp(v);G.pc++;G.pcT=.6;AU.pick(G.pc)}else{G.money+=d.v;try{srcAdd(d.src||"kill",d.v)}catch(_){}addXp(d.v,true);AU.pick(++G.pc)}}}}
/* 波末飞过来的奶滴在 afterWave 里一次算钱，这里只播声音 */

/* ---------- 特效 ---------- */
let SHK=0;function shake(n){if(SET.shake===false)return;SHK=Math.max(SHK,n)}
function poof(x,y,n,col){if(SET.lite)n=Math.ceil(n*.35);for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(30,110);WV.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,g:1,t:rnd(.25,.55),c:Math.random()<.4?"#FFFFFF":col||"#F3EFE7",sz:Math.random()<.4?2:1})}}
function boom(x,y,r){r*=1+(FX().aoe||0)/100;WV.fx.push({ring:1,x,y,r,t:.28,T:.28});WV.fx.push({blast:1,x,y,r,t:.12,T:.12});AU.sfx("boom");shake(3);
 for(let i=0;i<12;i++){const a=rnd(0,TAU),s=rnd(40,100);WV.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rnd(.2,.45),c:pick(["#FF8FB1","#FFD23E","#FFFFFF"]),sz:2})}}
function addTx(x,y,s,c,big){if(SET.lite&&!big&&c==="#FFFFFF")return;if(WV.tx.length>70)WV.tx.shift();WV.tx.push({x,y,s,c,t:.75,T:.75,big,sz:arguments[5],vx:rnd(-12,12)})}
function updFx(dt){for(let i=WV.fx.length-1;i>=0;i--){const f=WV.fx[i];f.t-=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.g)f.vy+=220*dt;f.vx*=.92;f.vy*=.92}if(f.t<=0)WV.fx.splice(i,1)}
 for(let i=WV.tx.length-1;i>=0;i--){const t=WV.tx[i];t.t-=dt;t.x+=t.vx*dt;t.y-=(t.t>t.T-.12?70:14)*dt;if(t.t<=0)WV.tx.splice(i,1)}
 for(let i=WV.dead.length-1;i>=0;i--){WV.dead[i].t-=dt;if(WV.dead[i].t<=0)WV.dead.splice(i,1)}
 for(const a of WV.amb){a.ph+=dt;a.x+=(a.vx+Math.sin(a.ph*1.3)*8)*dt;a.y+=a.vy*dt;if(a.k==="fly"){a.vx+=rnd(-20,20)*dt;a.vy+=rnd(-20,20)*dt;a.vx=clamp(a.vx,-10,10);a.vy=clamp(a.vy,-10,10)}
  if(a.y>H+6||a.y<-6||a.x<-6||a.x>W+6)Object.assign(a,ambOne(a.k==="fly"))}
 SHK=Math.max(0,SHK-dt*30)}

/* 奶蛙笑：唯一的按键 */
function laughNow(){if(!RUN||PAUSE||G.laugh<1||WV.done)return;G.laugh=0;G.laughN=(G.laughN||0)+1;if(G.laughN>=8)achGive('laugh');if(hasCombo('blessing'))heal(Math.ceil(ST().hp*.3));UI.laughBtn();AU.laugh();stunAll(2.2,95);WV.eb=[];HS=.12;
 WV.fx.push({ring:1,white:1,x:P.x,y:P.y-8,r:130,t:.5,T:.5});WV.fx.push({ring:1,white:1,x:P.x,y:P.y-8,r:80,t:.35,T:.35});shake(6);UI.banner("嘎嘎嘎嘎！","全场的怪都笑晕了")}

/* ---------- 画面 ---------- */
function spr(name,x,y,flip,sx,sy,rot,src){const a=ATLAS[name];if(!a||!atlas.complete)return;
 cx.save();cx.translate(Math.round(x),Math.round(y));if(rot)cx.rotate(rot);if(flip)cx.scale(-1,1);if(sx!==1||sy!==1)cx.scale(sx,sy);
 cx.drawImage(src||atlas,a[0],a[1],a[2],a[3],-Math.floor(a[2]/2),-a[3],a[2],a[3]);cx.restore()}
function shadow(x,y,w){cx.fillStyle="rgba(0,0,0,.3)";cx.beginPath();cx.ellipse(Math.round(x),Math.round(y),w,Math.max(2,w*.38),0,0,TAU);cx.fill()}
function txt(s,x,y,c,al,sz){cx.font=(sz||12)+"px FP";cx.textAlign=al||"left";cx.textBaseline="top";cx.fillStyle="#1D1A22";
 for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1]])cx.fillText(s,x+ox,y+oy);cx.fillStyle=c||"#fff";cx.fillText(s,x,y)}
function drawImgRot(img,x,y,a,flipY,ox){cx.save();cx.translate(Math.round(x),Math.round(y));cx.rotate(a);if(flipY)cx.scale(1,-1);cx.drawImage(img,-Math.floor(img.width/2)+(ox||0),-Math.floor(img.height/2));cx.restore()}
function draw(){cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;
 if(!G||!WV){cx.fillStyle="#1D1A22";cx.fillRect(0,0,W,H);return}
 const sx=SHK?Math.round(rnd(-SHK,SHK)/3):0,sy=SHK?Math.round(rnd(-SHK,SHK)/3):0;
 if(CAMZ&&CAMZ.e){const k=1-CAMZ.t/CAMZ.T,z=1+.45*Math.sin(Math.min(1,k*1.4)*Math.PI),fx=CAMZ.e.x-CAM.x,fy=CAMZ.e.y-CAM.y-20;cx.setTransform(z,0,0,z,(1-z)*fx,(1-z)*fy)}
 cx.translate(sx,sy);
 const camX=Math.round(CAM.x),camY=Math.round(CAM.y);cx.drawImage(ground,camX,camY,W,H,0,0,W,H);cx.drawImage(decal,camX,camY,W,H,0,0,W,H);cx.translate(-camX,-camY);
 const vis=(x,y,m)=>x>camX-m&&x<camX+W+m&&y>camY-m&&y<camY+H+m;
 mapDrawLive(vis);
 // 毒圈
 for(const p of WV.pools){const a=Math.min(1,p.t/.6)*Math.min(1,(p.T-p.t)/.3);cx.globalAlpha=a*.55;cx.fillStyle=p.kind==="fire"||p.own?"#FF7A2E":p.kind==="ice"?"#9FE8FF":"#5AC85A";cx.beginPath();cx.ellipse(p.x,p.y,p.r,p.r*.6,0,0,TAU);cx.fill();
  cx.globalAlpha=a*.8;cx.fillStyle="#B8F7A0";for(let k=0;k<3;k++){const bx=p.x+Math.cos(p.t*2+k*2)*p.r*.5,by=p.y+Math.sin(p.t*3+k)*p.r*.25;cx.fillRect(bx|0,by|0,2,2)}cx.globalAlpha=1}
 // 刷怪预警：红叉，越来越亮
 for(const w of WV.warn){const k=1-w.t/(w.T||1.2),on=(TIME*10|0)%2;
  if(w.boss){cx.strokeStyle=on?"#FF5A5A":"#FFD23E";cx.lineWidth=2;cx.beginPath();cx.arc(w.x,w.y,28*(1.3-k*.3),0,TAU);cx.stroke();txt("!",w.x,w.y-12,"#FF5A5A","center",24);continue}
  cx.fillStyle=w.k==="tele"?"#B67CFF":k>.6&&on?"#FFFFFF":"#E8473B";const x=Math.round(w.x),y=Math.round(w.y),s=3+(k*2|0);
  for(let i=-s;i<=s;i++){cx.fillRect(x+i,y+i,2,1);cx.fillRect(x+i,y-i,2,1)}}
 // 自爆圈 / 激光预警线
 for(const e of WV.en){if(e.E.ai==="bomb"&&e.st===1){const k=e.stT/.8;cx.globalAlpha=.25+.35*((TIME*(6+k*14)|0)%2);cx.fillStyle="#FF3A3A";cx.beginPath();cx.ellipse(e.x,e.y,40,24,0,0,TAU);cx.fill();cx.globalAlpha=1}
  if(e.E.ai==="laser"&&e.st===1){cx.globalAlpha=.3+.4*((TIME*12|0)%2);cx.strokeStyle="#6FD3FF";cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x,e.y-10);cx.lineTo(e.x+e.lx*280,e.y-10+e.ly*280);cx.stroke();cx.globalAlpha=1}
  if(e.E.ai==="laser"&&e.st===2){cx.strokeStyle="#6FD3FF";cx.lineWidth=8;cx.beginPath();cx.moveTo(e.x,e.y-10);cx.lineTo(e.x+e.lx*280,e.y-10+e.ly*280);cx.stroke();cx.strokeStyle="#FFFFFF";cx.lineWidth=3;cx.stroke()}}
 drawHazards();
 // 冲刺预警线
 for(const e of WV.en)if(e.E.ai==="charge"&&e.st===1){cx.globalAlpha=.35+.3*Math.sin(TIME*30);cx.strokeStyle="#FF3A3A";cx.lineWidth=e.r;cx.beginPath();cx.moveTo(e.x,e.y-4);cx.lineTo(e.x+e.cx*110,e.y-4+e.cy*110);cx.stroke();cx.globalAlpha=1}
 // 掉落：先一次性画所有金光（贴图），再画奶滴本体
 {cx.globalCompositeOperation="lighter";const br=1+.06*Math.sin(TIME*2);for(const d of WV.drops){if(d.heal||!vis(d.x,d.y,20))continue;const gr=(d.v<3?7:d.v<8?9:d.v<20?11:15)*br,y=Math.round(d.y+d.z);cx.drawImage(GLOW(),Math.round(d.x)-gr,y-4-gr,gr*2,gr*2)}cx.globalCompositeOperation="source-over"}
 for(const d of WV.drops){if(!vis(d.x,d.y,20))continue;const y=Math.round(d.y+d.z),x=Math.round(d.x);if(d.heal){shadow(x,d.y,3);drawImgRot(ICON("heart"),x,y-6,0);continue}
  const s=d.pop>0?1:0;
  const sh=false;   // 1.8.2：不再一闪一闪

  cx.save();cx.translate(x,y);const dsc=d.v>=20?2.1:1.5;cx.scale(dsc,dsc);cx.translate(-x,-y);   // 1.5：奶滴放大 1.5 倍；1.6.1：20 滴以上的大金瓶更大
  if(d.v<3){// 小：4×5 金滴
   shadow(x,d.y+1,2);cx.fillStyle="#1D1A22";cx.fillRect(x-3,y-5-s,6,6+s);cx.fillRect(x-2,y-7-s,4,2);cx.fillStyle="#F2C14E";cx.fillRect(x-2,y-4-s,4,4+s);cx.fillRect(x-1,y-6-s,2,2);cx.fillStyle="#C8902A";cx.fillRect(x-2,y-1,4,1);cx.fillStyle=sh?"#FFFFFF":"#FFF2A8";cx.fillRect(x-1,y-4-s,1,2)}
  else if(d.v<8){// 中：大金滴
   shadow(x,d.y+1,3);cx.fillStyle="#1D1A22";cx.fillRect(x-4,y-7,8,8);cx.fillRect(x-3,y-9,6,2);cx.fillRect(x-1,y-11,2,2);cx.fillStyle="#F2C14E";cx.fillRect(x-3,y-6,6,6);cx.fillRect(x-2,y-8,4,2);cx.fillStyle="#C8902A";cx.fillRect(x-3,y-1,6,1);cx.fillRect(x+2,y-5,1,4);cx.fillStyle=sh?"#FFFFFF":"#FFF2A8";cx.fillRect(x-2,y-6,1,3);cx.fillRect(x-1,y-8,1,1)}
  else{// 大：一小瓶金奶，会闪
   shadow(x,d.y+1,4);cx.fillStyle="#1D1A22";cx.fillRect(x-5,y-10,10,11);cx.fillRect(x-3,y-13,6,3);cx.fillStyle="#F2C14E";cx.fillRect(x-4,y-9,8,9);cx.fillStyle="#E8473B";cx.fillRect(x-2,y-12,4,2);cx.fillStyle="#C8902A";cx.fillRect(x-4,y-1,8,1);cx.fillStyle="#FFF6C8";cx.fillRect(x-4,y-6,8,1);cx.fillStyle="#FFFFFF";cx.fillRect(x-3,y-8,1,4)}cx.restore()}
 // 角色按 y 排序
 const L=[];for(const o of OBS)if(vis(o.x,o.y,60))L.push([o.y,3,o]);for(const e of WV.en)if(vis(e.x,e.y,80))L.push([e.y,0,e]);for(const g of WV.eggs)L.push([g.y,2,g]);L.push([P.y,1,P]);L.sort((a,b)=>a[0]-b[0]);
 for(const it of L){const ty=it[1],o=it[2];if(ty!==1&&!vis(o.x,o.y,80))continue;if(ty===0)drawEnemy(o);else if(ty===2)drawEgg(o);else if(ty===3)drawObs(o);else drawPlayer()}
 drawSpecials();
 for(const d of WV.dead){const k=1-d.t/.14;cx.globalAlpha=1-k;spr(d.spr,d.x,d.y,d.face<0,1+k*.5,1-k*.4,0,atlasW);cx.globalAlpha=1}
 // 我方子弹
 for(const b of WV.shots){if(b.lob){shadow(b.tx,b.ty,4);drawImgRot(WIMG.bomb,b.x,b.y,b.t*10);continue}
  if(b.img==="wave"){cx.save();cx.translate(b.x|0,b.y|0);cx.rotate(b.ang);cx.strokeStyle="#1D1A22";cx.lineWidth=5;cx.beginPath();cx.arc(-6,0,10,-1,1);cx.stroke();cx.strokeStyle="#B8F7FF";cx.lineWidth=3;cx.stroke();cx.strokeStyle="#FFFFFF";cx.lineWidth=1;cx.stroke();cx.restore()}
  else if(b.img==="pistol"||b.img==="gatling"){cx.fillStyle="#1D1A22";cx.fillRect(b.x-3,b.y-3,6,6);cx.fillStyle="#F6F2EA";cx.fillRect(b.x-2,b.y-2,4,4);cx.fillStyle="#fff";cx.fillRect(b.x-2,b.y-2,2,2);cx.globalAlpha=.4;cx.fillStyle="#F6F2EA";cx.fillRect(b.x-b.vx*.02-1,b.y-b.vy*.02-1,2,2);cx.globalAlpha=1}
  else if(b.img==="flamer"){const r=2+((TIME*20+b.x)|0)%2;cx.fillStyle="#FF6A2E";cx.fillRect(b.x-r,b.y-r,r*2,r*2);cx.fillStyle="#FFD23E";cx.fillRect(b.x-1,b.y-1,2,2)}
  else if(b.img==="shotgun"){cx.fillStyle="#1D1A22";cx.fillRect(b.x-2,b.y-2,4,4);cx.fillStyle="#FFE59A";cx.fillRect(b.x-1,b.y-1,2,2)}
  else if(b.boom)drawImgRot(WIMG[b.img]||WIMG.boomer,b.x,b.y,b.spin);
  else if(b.img==="dart"||b.img==="sdart")drawImgRot(WIMG[b.img],b.x,b.y,Math.atan2(b.vy,b.vx));
  else drawImgRot(WIMG.stone,b.x,b.y,b.spin||0)}
 // 敌方子弹
 for(const b of WV.eb){const c=EB_COL[b.kind]||EB_COL.egg,r=b.r+((TIME*12|0)%2);
  cx.fillStyle="#1D1A22";cx.beginPath();cx.arc(b.x,b.y,r+1,0,TAU);cx.fill();cx.fillStyle=c[0];cx.beginPath();cx.arc(b.x,b.y,r,0,TAU);cx.fill();cx.fillStyle=c[1];cx.fillRect(b.x-1,b.y-1,2,2)}
 // 特效
 for(const f of WV.fx){
  if(f.laser){const k=f.t/.2;cx.globalAlpha=k;cx.strokeStyle=f.enemy?"#6FD3FF":f.wide?"#FFD23E":"#FF3A5A";cx.lineWidth=(f.wide?14:6)*k+1;cx.beginPath();cx.moveTo(f.x0,f.y0);cx.lineTo(f.x1,f.y1);cx.stroke();cx.strokeStyle="#FFFFFF";cx.lineWidth=2;cx.stroke();cx.globalAlpha=1}
  else if(f.ring){const k=1-f.t/f.T;cx.strokeStyle=f.white?"#FFFFFF":"#FFD23E";cx.globalAlpha=1-k;cx.lineWidth=f.white?4:3;cx.beginPath();cx.arc(f.x,f.y,f.r*(.3+k*.7),0,TAU);cx.stroke();cx.globalAlpha=1}
  else if(f.blast){cx.fillStyle="#FFF6C8";cx.globalAlpha=f.t/f.T*.45;cx.beginPath();cx.arc(f.x,f.y,f.r*.8,0,TAU);cx.fill();cx.globalAlpha=1}
  else if(f.trail){cx.globalAlpha=f.t/f.T*.7;cx.strokeStyle="#FFFFFF";cx.lineWidth=3;cx.beginPath();cx.arc(f.x,f.y,f.r,f.a-.35,f.a+.05);cx.stroke();cx.globalAlpha=1}
  else if(f.flash){cx.fillStyle="#FFF6C8";const x=f.x|0,y=f.y|0;cx.fillRect(x-2,y-2,5,5);cx.fillStyle="#FFFFFF";cx.fillRect(x-1,y-1,3,3)}
  else if(f.zap){cx.globalAlpha=f.t/.15;cx.strokeStyle="#E8FAFF";cx.lineWidth=2;cx.beginPath();cx.moveTo(f.x0,f.y0);const mx2=(f.x0+f.x1)/2+rnd(-8,8),my2=(f.y0+f.y1)/2+rnd(-8,8);cx.lineTo(mx2,my2);cx.lineTo(f.x1,f.y1);cx.stroke();cx.globalAlpha=1}
  else if(f.bolt){const k=f.t/.22;cx.globalAlpha=k;cx.strokeStyle="#E8FAFF";cx.lineWidth=3;cx.beginPath();let x=f.x,y=f.y-160;cx.moveTo(x,y);for(let i=0;i<6;i++){x=f.x+rnd(-10,10);y+=160/6;cx.lineTo(x,y)}cx.stroke();cx.strokeStyle="#9FE8FF";cx.lineWidth=1;cx.stroke();cx.globalAlpha=1}
  else if(f.spark){cx.fillStyle="#FFFFFF";cx.fillRect((f.x|0)-1,(f.y|0)-1,3,3)}
  else if(f.dust){const k=1-f.t/f.T,r=(f.big?6:2)+k*(f.big?8:3);cx.globalAlpha=(1-k)*.6;cx.fillStyle="#E8E0CE";cx.beginPath();cx.arc(f.x,f.y-1,r,0,TAU);if(f.big){cx.arc(f.x-r,f.y,r*.6,0,TAU);cx.arc(f.x+r,f.y,r*.6,0,TAU)}cx.fill();cx.globalAlpha=1}
  else{cx.fillStyle=f.c;const s=f.sz||1;cx.fillRect(f.x|0,f.y|0,s,s)}}
 cx.setTransform(1,0,0,1,0,0);
 // 屏幕外的首领：边上画个箭头
 if(WV.boss&&WV.boss.hp>0&&!vis(WV.boss.x,WV.boss.y,0)){const b=WV.boss,a=Math.atan2(b.y-P.y,b.x-P.x),ex=clamp(W/2+Math.cos(a)*400,16,W-16),ey=clamp(H/2+Math.sin(a)*400,HUD_H+40,H-16);cx.save();cx.translate(ex,ey);cx.rotate(a);cx.fillStyle=(TIME*6|0)%2?"#FF5A5A":"#FFD23E";cx.beginPath();cx.moveTo(10,0);cx.lineTo(-6,-8);cx.lineTo(-6,8);cx.fill();cx.restore()}
 // 暗角 + 天色
 cx.drawImage(VIG,0,0);
 // 飘的东西
 birdShadow(1/60);weatherDraw();
 if(!SET.lite)for(const a of WV.amb){if(a.k==="fly"){const on=.5+.5*Math.sin(a.ph*4);cx.globalAlpha=on;cx.fillStyle="#E8FF9A";cx.fillRect(a.x|0,a.y|0,2,2);cx.globalAlpha=on*.3;cx.fillRect((a.x|0)-1,(a.y|0)-1,4,4);cx.globalAlpha=1}
  else if(a.k==="ember"){cx.fillStyle=(a.ph*3|0)%2?"#FF8A3D":"#FFD23E";cx.fillRect(a.x|0,a.y|0,1,2)}
  else if(a.k!=="bubble"){cx.fillStyle=(a.ph*2|0)%2?"#FFD0DC":"#FFFFFF";cx.fillRect(a.x|0,a.y|0,2,1)}}
 // 伤害数字
 cx.translate(-camX,-camY);for(const t of WV.tx){const k=t.t/t.T;cx.globalAlpha=Math.min(1,k*3);const z0=t.sz||(t.big?24:12),zp=k>.82?1+(k-.82)*3:1;txt(t.s,t.x|0,t.y|0,t.c,"center",Math.round(z0*zp));cx.globalAlpha=1}
 if(WV.dark){cx.setTransform(1,0,0,1,0,0);const px=P.x-CAM.x,py=P.y-8-CAM.y,g3=cx.createRadialGradient(px,py,30,px,py,120);g3.addColorStop(0,"rgba(8,4,14,0)");g3.addColorStop(1,`rgba(8,4,14,${WV.dark>=1?.88:.62})`);cx.fillStyle=g3;cx.fillRect(0,0,W,H)}
 INPUT.draw();
 if(G&&P.hp>0&&P.hp/G.S.hp<.3){cx.setTransform(1,0,0,1,0,0);const pulse=.5+.5*Math.sin(TIME*(P.hp/G.S.hp<.15?11:8));const g2=cx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.72);g2.addColorStop(0,"rgba(200,0,0,0)");g2.addColorStop(1,`rgba(200,10,20,${.25+pulse*.25})`);cx.fillStyle=g2;cx.fillRect(0,0,W,H)}
 if(P.hurt>0){cx.setTransform(1,0,0,1,0,0);const g=cx.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.7);g.addColorStop(0,"rgba(255,0,0,0)");g.addColorStop(1,`rgba(255,30,30,${P.hurt*1.2})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}}
function drawEnemy(e){const a=ATLAS[e.E.spr];if(e.E.ai==="bossx")drawBossExtra(e);if(e.E.ai==="decoy")cx.globalAlpha=.6;
 if(e.sp<1){const k=e.sp,ease=1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);shadow(e.x,e.y,e.r*.9*k);
  cx.save();cx.beginPath();cx.rect(e.x-40,e.y-80,80,80);cx.clip();spr(e.E.spr,e.x,e.y+a[3]*(1-k),e.face<0,1,1);cx.restore();return}
 shadow(e.x,e.y,e.r*.95);
 const walk=e.stun>0?0:Math.sin(e.t*(8+e.spd/12)+e.ph);let sxx=1+walk*.05,syy=1-walk*.05,rot=walk*.07;
 if(e.sq>0){const q=e.sq/.12;sxx+=q*.25;syy-=q*.2}
 if(e.fireSq>0){sxx+=.15;syy-=.15}
 if(e.E.ai==="bomb"&&e.st===1){const q=e.stT/.8;sxx=1+q*.35+Math.sin(TIME*40)*.06;syy=1+q*.25}
 if(e.E.ai==="charge"&&e.st===1){sxx=1.15+Math.sin(TIME*40)*.05;syy=.85;rot=0}
 if(e.E.ai==="charge"&&e.st===2){rot=e.face*.25}
 if(e.stun>0)rot=Math.sin(TIME*8)*.15;
 if(e.E.glow){cx.globalAlpha=.3+.2*Math.sin(TIME*8+e.ph);cx.fillStyle="#C8FF6A";cx.beginPath();cx.arc(e.x,e.y-5,8,0,TAU);cx.fill();cx.globalAlpha=1}
 if(e.E.elite&&atlasR){cx.globalAlpha=.55+.25*Math.sin(TIME*6);for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]])spr(e.E.spr,e.x+ox,e.y+oy,e.face<0,sxx,syy,rot,atlasR);cx.globalAlpha=1}
 if(e.z&&e.E.ai==="hop")shadow(e.x,e.y,e.r*.7);spr(e.E.spr,e.x,e.y+(e.z||0),e.face<0,sxx,syy,rot);cx.globalAlpha=1;
 if(e.E.ai==="bomb"&&e.st===1&&atlasW&&(TIME*(8+e.stT*20)|0)%2){cx.globalAlpha=.8;spr(e.E.spr,e.x,e.y,e.face<0,sxx,syy,rot,atlasR);cx.globalAlpha=1}
 if(e.fl>0&&atlasW){cx.globalAlpha=e.E.boss||e.E.mini?.55:.9;spr(e.E.spr,e.x,e.y,e.face<0,sxx,syy,rot,atlasW);cx.globalAlpha=1}
 if(e.frz>0){e.frz-=1/60;cx.globalAlpha=.5;cx.fillStyle="#BFEFFF";cx.fillRect(e.x-a[2]/2,e.y-a[3],a[2],a[3]);cx.globalAlpha=1}
 if(e.stun>0&&!(e.frz>0)){for(let i=0;i<3;i++){const aa=TIME*5+i*2.1;cx.fillStyle="#FFD23E";cx.fillRect(Math.round(e.x+Math.cos(aa)*8),Math.round(e.y-a[3]-3+Math.sin(aa)*2),2,2)}}
 if(e.E.elite){const w=22;cx.fillStyle="#1D1A22";cx.fillRect(e.x-w/2-1,e.y+3,w+2,4);cx.fillStyle="#FF5A5A";cx.fillRect(e.x-w/2,e.y+4,w*Math.max(0,e.hp)/e.max,2)}}
function drawObs(o){const im=o.img;if(!im)return;let x=Math.round(o.x-im.width/2),y=Math.round(o.y-im.height+3);if(o.fl>0){o.fl-=1/60;x+=Math.round(rnd(-2,2))}
 if(o.kind==="landmark"&&LANDMARK&&LANDMARK.aura){const a=.12+.06*Math.sin(TIME*2);cx.globalAlpha=a;cx.fillStyle="#6FD3FF";cx.beginPath();cx.ellipse(o.x,o.y,LANDMARK.aura,LANDMARK.aura*.6,0,0,TAU);cx.fill();cx.globalAlpha=1}
 if(o.glow){cx.globalAlpha=.18+.12*Math.sin(TIME*2+o.x);cx.fillStyle="#7AD8FF";cx.beginPath();cx.ellipse(o.x,o.y-4,(o.r||5)+8,(o.r||5)*.7+6,0,0,TAU);cx.fill();cx.globalAlpha=1}
 const behind=(o.kind==="tree"||o.kind==="landmark"||o.kind==="house")&&P.y<o.y-2&&P.y>o.y-im.height&&Math.abs(P.x-o.x)<im.width/2;if(behind)cx.globalAlpha=.5;cx.drawImage(im,x,y);cx.globalAlpha=1;
 if(o.kind==="landmark"&&LANDMARK&&LANDMARK.mill){cx.save();cx.translate(o.x,o.y-im.height+20);cx.rotate(TIME*1.2);for(let k=0;k<4;k++){cx.rotate(Math.PI/2);cx.fillStyle="#1D1A22";cx.fillRect(-2,-30,5,30);cx.fillStyle="#E8D6B0";cx.fillRect(-1,-29,3,28);cx.fillStyle="#C9B28A";cx.fillRect(1,-28,5,16)}cx.restore()}}
function drawEgg(g){if(g.sp<1)g.sp=Math.min(1,g.sp+1/40);shadow(g.x,g.y,g.gold?11:7);if(g.gold){cx.globalAlpha=.3+.2*Math.sin(TIME*5);cx.fillStyle="#FFD23E";cx.beginPath();cx.arc(g.x,g.y-12,16,0,TAU);cx.fill();cx.globalAlpha=1;for(let i=0;i<3;i++){const a=TIME*2+i*2.1;cx.fillStyle="#FFF6A8";cx.fillRect(Math.round(g.x+Math.cos(a)*14),Math.round(g.y-12+Math.sin(a)*10),2,2)}}const wob=g.fl>0?Math.sin(TIME*60)*.15:Math.sin(TIME*2+g.x)*.04;spr("egg",g.x,g.y,0,1,g.sp,wob);
 if(g.fl>0){g.fl-=1/60;if(atlasW){cx.globalAlpha=.8;spr("egg",g.x,g.y,0,1,1,wob,atlasW);cx.globalAlpha=1}}
 if(g.hp<g.max){cx.fillStyle="#1D1A22";cx.fillRect(g.x-8,g.y+3,16,3);cx.fillStyle="#F2C14E";cx.fillRect(g.x-7,g.y+4,14*g.hp/g.max,1)}}
function drawPlayer(){const mv=P.mv>.05,bob=mv?Math.abs(Math.sin(TIME*16)):0;
 shadow(P.x,P.y,9);const blink=P.inv>0&&(TIME*20|0)%2;
 if(P.hidden)cx.globalAlpha=.55;if(!blink){spr(CHARS[G.char].spr,P.x,P.y-bob*2,P.face<0,1+bob*.04,1-bob*.04+(mv?0:Math.sin(TIME*3)*.02),P.tilt);
  if(P.hurt>.2&&atlasW){cx.globalAlpha=.8;spr(CHARS[G.char].spr,P.x,P.y-bob*2,P.face<0,1,1,P.tilt,atlasW);cx.globalAlpha=1}}
 cx.globalAlpha=1;if(!blink)drawHat(G.hat||META.hat,P.x,P.y-bob*2,P.face,P.tilt);if(P.shield){cx.globalAlpha=.35+.15*Math.sin(TIME*5);cx.strokeStyle="#9FE8FF";cx.lineWidth=2;cx.beginPath();cx.arc(P.x,P.y-12,17,0,TAU);cx.stroke();cx.globalAlpha=1}
 for(const dr of (WV.drones||[]))spr("p_xs",dr.x,dr.y+8,dr.x<P.x,.55,.55,Math.sin(TIME*10)*.1,atlas);
 G.weapons.forEach(w=>{if(w.x==null)return;const D=WEAPONS[w.id],img=WIMG[w.id];if(SPECIAL_KIND[D.kind])return;let a=w.ang||0,x=w.x,y=w.y;
  if(w.at>0){a+=w.sw||0;x+=Math.cos(a)*(w.ext||0);y+=Math.sin(a)*(w.ext||0)}
  const kick=-(w.kick||0)*3;
  if(w.at>0&&w.id==="tongue"){cx.strokeStyle="#1D1A22";cx.lineWidth=4;cx.beginPath();cx.moveTo(w.x,w.y);cx.lineTo(x,y);cx.stroke();cx.strokeStyle="#FF8FB1";cx.lineWidth=2;cx.stroke()}
  if(w.at>0&&w.id==="claw"){cx.strokeStyle="#5C5C6E";cx.lineWidth=1;cx.beginPath();cx.moveTo(w.x,w.y);cx.lineTo(x,y);cx.stroke()}
  drawImgRot(img,x,y,a,Math.cos(a)<0,kick)})}

/* ---------- 输入：屏幕任意位置按下就出摇杆；电脑用 WASD ---------- */
const INPUT={id:null,ox:0,oy:0,x:0,y:0,keys:{},
 vec(){let x=0,y=0;const k=this.keys;if(k.a||k.arrowleft)x--;if(k.d||k.arrowright)x++;if(k.w||k.arrowup)y--;if(k.s||k.arrowdown)y++;
  if(x||y){const d=hyp(x,y);return{x:x/d,y:y/d}}
  if(this.id==null)return{x:0,y:0};const dx=this.x-this.ox,dy=this.y-this.oy,d=hyp(dx,dy),R=22;if(d<2)return{x:0,y:0};const m=Math.min(1,d/R);return{x:dx/d*m,y:dy/d*m}},
 draw(){if(SET.fixedStick&&RUN&&this.id==null){cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=.3;cx.strokeStyle="#F6F2EA";cx.lineWidth=2;cx.beginPath();cx.arc(62,H-84,24,0,TAU);cx.stroke();cx.fillStyle="#F6F2EA";cx.beginPath();cx.arc(62,H-84,9,0,TAU);cx.fill();cx.globalAlpha=1}if(this.id==null||!RUN)return;cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=.35;cx.fillStyle="#1D1A22";cx.beginPath();cx.arc(this.ox,this.oy,24,0,TAU);cx.fill();cx.globalAlpha=.6;cx.strokeStyle="#F6F2EA";cx.lineWidth=2;cx.beginPath();cx.arc(this.ox,this.oy,24,0,TAU);cx.stroke();
  const v=this.vec();cx.globalAlpha=.85;cx.fillStyle="#F6F2EA";cx.beginPath();cx.arc(this.ox+v.x*22,this.oy+v.y*22,9,0,TAU);cx.fill();cx.globalAlpha=1}};
function toCanvas(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
cv.addEventListener("pointerdown",e=>{AU.unlock();if(INPUT.id!=null)return;const p=toCanvas(e);if(SET.fixedStick){const fx=62,fy=H-84;if(hyp(p.x-fx,p.y-fy)>80)return;INPUT.id=e.pointerId;INPUT.ox=fx;INPUT.oy=fy;INPUT.x=p.x;INPUT.y=p.y}else{INPUT.id=e.pointerId;INPUT.ox=INPUT.x=p.x;INPUT.oy=INPUT.y=p.y}try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
cv.addEventListener("pointermove",e=>{if(e.pointerId!==INPUT.id)return;const p=toCanvas(e);INPUT.x=p.x;INPUT.y=p.y;
 const dx=INPUT.x-INPUT.ox,dy=INPUT.y-INPUT.oy,d=hyp(dx,dy);if(d>34&&!SET.fixedStick){INPUT.ox=INPUT.x-dx/d*34;INPUT.oy=INPUT.y-dy/d*34}});
const pUp=e=>{if(e.pointerId===INPUT.id)INPUT.id=null};cv.addEventListener("pointerup",pUp);cv.addEventListener("pointercancel",pUp);
const KMAP={KeyW:"w",KeyA:"a",KeyS:"s",KeyD:"d",ArrowUp:"arrowup",ArrowDown:"arrowdown",ArrowLeft:"arrowleft",ArrowRight:"arrowright"};
const kName=e=>KMAP[e.code]||KMAP[e.key]||(e.key||"").toLowerCase();
addEventListener("keydown",e=>{const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;const k=kName(e);
 if(KMAP[e.code]||e.key===" "||e.key.startsWith("Arrow"))e.preventDefault();INPUT.keys[k]=1;if(e.key===" "&&!e.repeat)laughNow();if(e.key==="Escape"&&RUN)UI.pause()},{passive:false});
addEventListener("keyup",e=>{INPUT.keys[kName(e)]=0});
const keysOff=()=>{for(const k in INPUT.keys)INPUT.keys[k]=0};addEventListener("blur",keysOff);document.addEventListener("visibilitychange",()=>{if(document.hidden)keysOff()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&RUN&&!PAUSE)UI.pause()});

/* ---------- 新手引导：第一局前 2 波 ---------- */
const TUTS={step:0,t:0,mv:0,laughShown:0};
function tutTick(dt){if(typeof META==="undefined"||META.tut)return;TUTS.t+=dt;
 if(!TUTS.laughShown&&G.laugh>=1&&!WV.done){TUTS.laughShown=1;UI.hint(TUT[4].t,"laugh");return}
 if(TUTS.laughShown===1){if(G.laugh<1){TUTS.laughShown=2;UI.hint(null)}return}
 if(G.wave>2)return;const s=TUTS.step;
 if(s===0&&TUTS.t>.6){UI.hint(TUT[0].t,"move");TUTS.step=1;TUTS.t=0}
 else if(s===1){if(P.mv>.05)TUTS.mv+=dt;if(TUTS.mv>1.2){UI.hint(TUT[1].t);TUTS.step=2;TUTS.t=0}}
 else if(s===2&&TUTS.t>3.5){if(WV.warn.length){UI.hint(TUT[2].t);TUTS.step=3;TUTS.t=0}}
 else if(s===3&&TUTS.t>3.5){if(WV.drops.length){UI.hint(TUT[3].t);TUTS.step=4;TUTS.t=0}}
 else if(s===4&&TUTS.t>4){UI.hint(TUT[5].t);TUTS.step=5;TUTS.t=0}
 else if(s===5&&TUTS.t>3.5){UI.hint(null);TUTS.step=6}}
/* ---------- 省电模式：连续几秒掉帧就自动开 ---------- */
const PERF={acc:0,n:0,slow:0};
function perfTick(dt){if(!RUN||PAUSE||SET.lite||!SET.liteAuto)return;PERF.acc+=dt;PERF.n++;if(PERF.acc>=2){const avg=PERF.acc/PERF.n;PERF.acc=0;PERF.n=0;if(avg>.028){PERF.slow++;if(PERF.slow>=2){SET.lite=true;try{META.set=Object.assign({},SET);saveMeta()}catch(_){}UI.banner("已开省电模式","画面会少一些粒子，设置里可以关")}}else PERF.slow=0}}

/* ---------- 帽子：像素图，画在奶蛙头顶 ---------- */
const HATIMG={};
function hatImg(k){if(HATIMG[k])return HATIMG[k];const H0=HATS[k];if(!H0||!H0.m)return null;const m=H0.m,c=document.createElement("canvas");c.width=Math.max(...m.map(r=>r.length))+2;c.height=m.length+2;const g=c.getContext("2d");
 const P2={k:"#1D1A22",w:"#FFFFFF",r:"#E8473B",y:"#F2C14E",b:"#4FA0E8",n:"#8A5A3A",d:"#5E3E26",s:"#D4D4DE",p:"#FF8FB1",v:"#7A4AD8",o:"#E8862E"};
 const on=(x,y)=>y>=0&&y<m.length&&x>=0&&x<m[y].length&&P2[m[y][x]];
 g.fillStyle="#1D1A22";for(let y=-1;y<=m.length;y++)for(let x=-1;x<=c.width;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))g.fillRect(x+1,y+1,1,1);
 m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(P2[ch]){g.fillStyle=P2[ch];g.fillRect(x+1,y+1,1,1)}}));return HATIMG[k]=c}
function drawHat(k,x,y,face,tilt){if(!k||k==="none")return;const im=hatImg(k);if(!im)return;const a=ATLAS[CHARS[G.char].spr],H0=HATS[k];
 const hy=H0.eye?y-a[3]*.62:H0.ear?y-a[3]*.82:H0.float?y-a[3]-6+Math.sin(TIME*3):y-a[3]+2;cx.save();cx.translate(Math.round(x+face*(H0.eye?2:0)),Math.round(hy));cx.rotate(tilt||0);if(face<0)cx.scale(-1,1);cx.drawImage(im,-Math.floor(im.width/2),-im.height+(H0.eye||H0.ear?Math.floor(im.height/2):1));cx.restore()}
