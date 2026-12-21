/* ===================== 1.1：新武器 / 角色规则 / 地图专属怪 / 天气 / 天赋 / 每周 / 连杀 / 安迪说话 ===================== */
const maxSlots=()=>G&&CHARS[G.char].rule==="eight"?8:6;
/* ---------- 新武器：奶瓶环、地雷、回旋镖、光环、召唤小奶蛙 ---------- */
const SPECIAL_KIND={orbit:1,mine:1,aura:1,pet:1};
function specialWeapon(w,D,dt){const dmg=wDmg(w),rng=wRng(w);w.cdT-=dt;
 if(D.kind==="orbit"){const n=D.n2[w.t]||2,R=rng*.9+8;w.orb=w.orb||0;w.orb+=dt*3.2*(1+ST().aspd/200);w.hitCd=w.hitCd||new Map();
  for(let k=0;k<n;k++){const a=w.orb+k*TAU/n,x=P.x+Math.cos(a)*R,y=P.y-8+Math.sin(a)*R*.75;w["ox"+k]=x;w["oy"+k]=y;
   near(x,y+6,16,e=>{if(e.sp<1)return;const last=w.hitCd.get(e)||0;if(TIME-last<wCd(w))return;if(hyp(e.x-x,e.y-6-y)<e.r+9){w.hitCd.set(e,TIME);hitEnemy(e,dmg,w,(e.x-P.x)/40,(e.y-P.y)/40,8)}});
   /* 2.1.1：奶瓶环也能砸金蛋 */for(const g of WV.eggs.slice()){const last=w.hitCd.get(g)||0;if(TIME-last<wCd(w))continue;if(hyp(g.x-x,g.y-6-y)<14){w.hitCd.set(g,TIME);hitEgg(g,dmg)}}}
  if(w.hitCd.size>200)w.hitCd.clear();return}
 if(D.kind==="aura"){const R=rng+ST().range*.3;w.auraR=R;if(w.cdT<=0){w.cdT=wCd(w);near(P.x,P.y,R+14,e=>{if(e.sp<1)return;if(hyp(e.x-P.x,(e.y-P.y)*1.2)<R+e.r*.5){hitEnemy(e,dmg,w,0,0,0,1);if(D.slow&&!e.E.boss)e.slowT=.6}})}return}
 if(D.kind==="mine"){if(w.cdT<=0&&!WV.done){w.cdT=wCd(w)*1.6;WV.pmines=WV.pmines||[];if(WV.pmines.length<(D.chain?40:24)){WV.pmines.push({x:P.x+rnd(-6,6),y:P.y+rnd(-2,4),t:0,dmg,aoe:(D.aoe+ST().range*.1)*(1+(FX().aoe||0)/100),w});AU.sfx("mine")}}return}
 if(D.kind==="pet"){const n=D.n2[w.t]||1;w.pets=w.pets||[];while(w.pets.length<n)w.pets.push({x:P.x+rnd(-10,10),y:P.y+rnd(-10,10),cd:0,face:1,hop:0});w.pets.length=n;
  for(const p of w.pets){p.cd-=dt;p.hop+=dt*10;const t=nearest(p.x,p.y,150);let tx=P.x+Math.cos(TIME+p.hop)*20,ty=P.y+10;if(t){tx=t.x;ty=t.y}
   const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy)||1,sp=t?120:90;if(d>8){p.x+=dx/d*sp*dt;p.y+=dy/d*sp*dt;p.face=dx>0?1:-1}
   if(t&&d<t.r+10&&p.cd<=0){p.cd=wCd(w);if(t.E)hitEnemy(t,dmg,w,dx/d,dy/d,6);else hitEgg(t,dmg);AU.sfx("bite")}}return}}
function boomerShot(w,D,t,rng){const a0=Math.atan2(t.y-6-w.y,t.x-w.x),nm=D.multi||1;for(let q=0;q<nm;q++){const a=a0+(q-(nm-1)/2)*.42;WV.shots.push({x:w.x,y:w.y,vx:Math.cos(a)*D.spd,vy:Math.sin(a)*D.spd,dmg:wDmg(w),img:w.id,life:9,boom:1,out:rng/D.spd,pr:999,bnc:0,hit:new Set(),w,spin:0})}AU.sfx("throw")}
function updBoomer(b,dt){b.spin+=dt*22;b.out-=dt;if(b.out<=0){if(!b.back){b.back=1;b.hit=new Set()}const dx=P.x-b.x,dy=P.y-8-b.y,d=hyp(dx,dy)||1,sp=hyp(b.vx,b.vy);b.vx+=(dx/d*sp-b.vx)*Math.min(1,dt*6);b.vy+=(dy/d*sp-b.vy)*Math.min(1,dt*6);if(d<10)b.life=0}}
function updPMines(dt){if(!WV.pmines)return;for(let i=WV.pmines.length-1;i>=0;i--){const m=WV.pmines[i];m.t+=dt;if(m.t<.5)continue;let trig=false;near(m.x,m.y,22,e=>{if(!trig&&e.sp>=1&&hyp(e.x-m.x,e.y-m.y)<e.r+8)trig=true});
 if(trig||m.t>14||(m.kid&&m.t>.9)){WV.pmines.splice(i,1);boom(m.x,m.y,m.aoe);near(m.x,m.y,m.aoe+16,e=>{const d=hyp(e.x-m.x,e.y-m.y)||1;if(d<m.aoe+e.r)hitEnemy(e,m.dmg,m.w,(e.x-m.x)/d,(e.y-m.y)/d,14)});hitObs(m.x,m.y,m.aoe,m.dmg);const MW=m.w&&WEAPONS[m.w.id];if(MW&&MW.chain&&!m.kid)for(let q=0;q<MW.chain;q++){const a=q*TAU/MW.chain+rnd(0,1);WV.pmines.push({x:m.x+Math.cos(a)*26,y:m.y+Math.sin(a)*18,t:.3,dmg:m.dmg*.5,aoe:m.aoe*.6,w:m.w,kid:1})}}}}
function drawSpecials(){for(const w of G.weapons){const D=WEAPONS[w.id];
  if(D.kind==="orbit"){const n=D.n2[w.t]||2;for(let k=0;k<n;k++){const x=w["ox"+k],y=w["oy"+k];if(x==null)continue;drawImgRot(WIMG[w.id]||WIMG.orbit,x,y,w.orb*3+k)}}
  else if(D.kind==="aura"&&w.auraR){const R=w.auraR,a=.12+.06*Math.sin(TIME*4);cx.globalAlpha=a;cx.fillStyle=D.evo?"#FFD23E":"#B57BFF";cx.beginPath();cx.ellipse(P.x,P.y-4,R,R*.8,0,0,TAU);cx.fill();cx.globalAlpha=.5;cx.strokeStyle="#E4D4FF";cx.lineWidth=1;cx.beginPath();cx.ellipse(P.x,P.y-4,R*(.7+.3*((TIME*1.5)%1)),R*.8*(.7+.3*((TIME*1.5)%1)),0,0,TAU);cx.stroke();cx.globalAlpha=1}
  else if(D.kind==="pet"&&w.pets){for(const p of w.pets){shadow(p.x,p.y,5);spr("p_xs",p.x,p.y-Math.abs(Math.sin(p.hop))*3,p.face<0,.5,.5,0)}}}
 if(WV.pmines)for(const m of WV.pmines){const on=m.t>.5&&(TIME*4|0)%2;cx.fillStyle="#1D1A22";cx.fillRect(m.x-4,m.y-3,8,6);cx.fillStyle="#FF8FB1";cx.fillRect(m.x-3,m.y-2,6,4);cx.fillStyle=on?"#FFFFFF":"#C84E8C";cx.fillRect(m.x-1,m.y-4,2,2)}}

/* ---------- 角色规则 ---------- */
function charStart(){const r=CHARS[G.char].rule;
 if(r==="noweapon"){const ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r<=2&&(!UNLOCK_I[k]||META.unI.includes(k)));for(let i=0;i<2;i++){const id=pick(ids);G.items[id]=(G.items[id]||0)+1}calcStats()}}
function charWaveStart(){if(CHARS[G.char].rule!=="shuffle")return;const pool=Object.keys(WEAPONS).filter(k=>!WEAPONS[k].evo&&META.unW.includes(k));G.weapons.forEach(w=>{if(WEAPONS[w.id].evo)return;w.id=pick(pool);w.orb=0;w.pets=null});UI.banner("时间奶蛙：武器换啦！","")}
const offerAllowed=(type,id)=>{const r=CHARS[G.char].rule;if(type==="w"&&r==="noweapon")return false;if(type==="w"&&r==="melee"&&WEAPONS[id].m!=="melee")return false;return true};
const moneyDmgBonus=()=>G&&CHARS[G.char].rule==="money"?Math.min(1,G.money/1000):0;

/* ---------- 地图专属怪 ---------- */
function biomeMob(){const m=BIOME_MOB[biomeIdx(G.wave)];return Math.random()*30<m[1]?m[0]:null}

/* ---------- 天气 ---------- */
function pickWeather(){if(isBossWave(G.wave)||G.wave<3||Math.random()>.35)return null;const bi=biomeIdx(G.wave);let L=WEATHER.slice();if(bi===3)L=L.filter(w=>w.k!=="snow");if(bi===0)L=L.filter(w=>w.k!=="storm");return pick(L)}
const WX={p:[],flash:0,boltT:3};
function weatherTick(dt){const w=WV.wx;if(!w)return;WX.flash=Math.max(0,WX.flash-dt*2.5);
 const n=w.k==="snow"?90:170;while(WX.p.length<n)WX.p.push({x:rnd(0,W),y:rnd(-H,H),s:rnd(.7,1.3)});
 for(const p of WX.p){if(w.k==="snow"){p.y+=28*p.s*dt;p.x+=Math.sin(TIME+p.y*.05)*12*dt}else{p.y+=330*p.s*dt;p.x-=60*dt}if(p.y>H){p.y=-4;p.x=rnd(0,W+40)}if(p.x<-4)p.x=W+2}
 if(w.k==="storm"){WX.boltT-=dt;if(WX.boltT<=0){WX.boltT=rnd(3,6);WX.flash=1;AU.sfx("thunder");shake(3);const vis2=WV.en.filter(e=>hyp(e.x-P.x,e.y-P.y)<220);if(vis2.length){const e=pick(vis2);WV.fx.push({bolt:1,x:e.x,y:e.y,t:.22});hitEnemy(e,20+G.wave*4,null,0,0,0,1)}}}}
function weatherDraw(){const w=WV&&WV.wx;if(!w)return;cx.setTransform(1,0,0,1,0,0);
 if(w.k==="snow"){cx.fillStyle="rgba(255,255,255,.85)";for(const p of WX.p)cx.fillRect(p.x|0,p.y|0,p.s>1?2:1,p.s>1?2:1);cx.fillStyle="rgba(220,235,255,.08)";cx.fillRect(0,0,W,H)}
 else{cx.fillStyle="rgba(20,30,70,.22)";cx.fillRect(0,0,W,H);cx.fillStyle="rgba(190,215,255,.75)";for(const p of WX.p){const x=p.x|0,y=p.y|0;cx.fillRect(x,y,1,6);cx.fillRect(x-1,y+6,1,3);if(p.s>1.15)cx.fillRect(x+1,y,1,6)}}
 if(WX.flash>0){cx.fillStyle=`rgba(255,255,255,${WX.flash*.55})`;cx.fillRect(0,0,W,H)}}
const wxSlip=()=>WV&&WV.wx&&(WV.wx.k==="rain"||WV.wx.k==="storm"||WV.wx.k==="snow");

/* ---------- 天赋 ---------- */
const talentLv=k=>(META.tal&&META.tal[k])||0;
function talentStats(s){for(const T of TALENTS){if(!T.s)continue;const n=talentLv(T.k);for(const k in T.s)s[k]+=T.s[k]*n}}

/* ---------- 每周挑战：按周固定两条规则 ---------- */
function weekKey(){const d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()*100+Math.ceil(((t-y0)/864e5+1)/7)}
function weeklySetup(){const k=weekKey();let s=k*7919+101;const R=()=>(s=(s*16807)%2147483647)/2147483647;R();R();const m1=DAILY_MODS[(R()*DAILY_MODS.length)|0].k;let m2;do{m2=DAILY_MODS[(R()*DAILY_MODS.length)|0].k}while(m2===m1);
 const chars=Object.keys(CHARS).filter(c=>!CHARS[c].rule);return{key:k,weekly:1,mods:[m1,m2],mod:m1,char:chars[(R()*chars.length)|0],weapon:START_UNLOCK_W[(R()*START_UNLOCK_W.length)|0],seed:(R()*9999)|0}}
const hasMod=k=>G&&G.daily&&(G.daily.mod===k||(G.daily.mods&&G.daily.mods.includes(k)));

/* ---------- 连杀 ---------- */
const STREAK={n:0,t:0,shown:0};
function streakKill(){STREAK.n++;STREAK.t=2.2;const n=STREAK.n;if([15,30,50,80,120,200,300,500].includes(n)){UI.streak(n);AU.sfx("streak");if(n>=50)andiSay("streak")}}
function streakTick(dt){if(STREAK.t>0){STREAK.t-=dt;if(STREAK.t<=0)STREAK.n=0}}

/* ---------- 安迪说话：一句奶蛙声 + 一个小气泡 ---------- */
let andiLast=0;
function andiSay(kind,force){const now=performance.now();if(!force&&now-andiLast<2500)return;andiLast=now;AU.voice(kind);UI.andiBubble(pick(ANDI_SAY[kind]||["嘎！"]))}

/* ---------- 分享结算图 ---------- */
function shareCard(win){const c=document.createElement("canvas");c.width=360;c.height=640;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 g.drawImage(ground,CAM.x|0,CAM.y|0,360,640,0,0,360,640);g.fillStyle="rgba(20,18,30,.72)";g.fillRect(0,0,360,640);
 const tx=(s,x,y,col,sz,al)=>{g.font=(sz||12)+"px FP";g.textAlign=al||"center";g.textBaseline="top";g.fillStyle="#1D1A22";g.fillText(s,x+1,y+1);g.fillText(s,x+2,y+2);g.fillStyle=col||"#fff";g.fillText(s,x,y)};
 tx("奶蛙幸存者",180,26,"#F2C14E",36);tx(win?"通关！":G.mode==="endless"?"无尽之旅":"挑战记录",180,70,"#FFF6C8",24);
 const a=ATLAS[CHARS[G.char].spr];g.save();g.translate(180,230);g.scale(4,4);g.drawImage(atlas,a[0],a[1],a[2],a[3],-a[2]/2,-a[3],a[2],a[3]);g.restore();
 const hi=G.hat&&G.hat!=="none"&&hatImg(G.hat);if(hi){g.save();g.translate(180,230-a[3]*4+4);g.scale(4,4);g.drawImage(hi,-hi.width/2,-hi.height+(HATS[G.hat].eye?a[3]*.38+hi.height/2:1));g.restore()}
 tx(CHARS[G.char].n+(G.mode==="daily"?" · 每日挑战":G.mode==="weekly"?" · 每周挑战":G.mode==="endless"?" · 无尽":` · 危险 ${G.danger}`),180,246,"#C9C3D6");
 tx(`第 ${win?WAVES:G.wave} 波`,180,272,"#FFFFFF",36);tx(`打倒 ${G.kills}　总伤害 ${G.dmgDone}　用时 ${LBX.fmtT(G.time)}`,180,318,"#C9C3D6");
 G.weapons.slice(0,8).forEach((w,i)=>{const im=WIMG[w.id];const x=36+i*40,y=356;g.fillStyle=TIER[w.t].c;g.fillRect(x-2,y-2,36,24);g.fillStyle="#2E2838";g.fillRect(x,y,32,20);g.drawImage(im,x+16-im.width/2|0,y+10-im.height/2|0)});
 const tags={};for(const id in G.items){const it=ITEMS[id];if(it.fx)for(const k in it.fx)tags[TAGS[k]]=(tags[TAGS[k]]||0)+G.items[id]}
 const cls={};G.weapons.forEach(w=>{const c2=CLASSES[WEAPONS[w.id].cls].n;cls[c2]=(cls[c2]||0)+1});
 const top=[...Object.entries(cls).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]+"流"),...Object.entries(tags).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0])];
 tx("流派："+(top.join(" · ")||"随缘"),180,396,"#7BE0A0");
 Object.keys(G.items).slice(0,16).forEach((id,i)=>{const im=ICON(ITEMS[id].ic);g.drawImage(im,24+(i%8)*40,426+Math.floor(i/8)*28)});
 tx("奶蛙工作室 · B站 搜「奶蛙幸存者」",180,600,"#9A93AA");
 return c.toDataURL("image/png")}
