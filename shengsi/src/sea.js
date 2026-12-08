/* ===================== 奶蛙大海（像海贼王那样一座岛一座岛地登陆） =====================
   大部分时间在海上开船：摇杆 / 方向键 / 点海面 开船，靠近岛按「跳」（或点岛）登陆，一座岛就是一关。
   · 奶黄海域：新手岛、奶泡港（小卖部、安迪、屋顶跑酷）被一圈礁石围在海湾里，出海口被奶蛙船长的海盗船堵着
   · 打赢船长 → 出海口打开；风暴海、水墨山、樱花岛、神龛岛、雾山、宝藏岛
   · 奶黄海域三个大家伙都打赢 → 东边的风暴墙散开，冰火海域出现
   · 以后的章节在雾里只露个影子
   · 海上漂着木桶，捞到就是奶蛙币 */
const OC={W:2600,H:1700,x:300,y:1300,vx:0,vy:0,face:1,t:0,cam:{x:0,y:0},near:null,tgt:null,goal:null,over:false,hb:null,wake:[],lockT:0,regT:0,region:"",sv:0,introT:0};
const BAY={x:430,y:1300,r:300,gap:-.75};
const CAPT={x:BAY.x+Math.cos(BAY.gap)*BAY.r,y:BAY.y+Math.sin(BAY.gap)*BAY.r};
const CH2X=1450;
const SISL=[
 {k:"tut",img:"tut",x:290,y:1395,n:"新手岛",stage:"tut",ch:1,desc:"安迪的训练场：先把本事学会"},
 {k:"harbor1",img:"harbor1",x:545,y:1205,n:"奶泡港",type:"harbor",ch:1},
 {k:"ink",img:"ink",x:900,y:880,n:"水墨山",stage:"ink",ch:1},
 {k:"rg2",img:"sakura",x:1160,y:1420,n:"樱花岛",stage:"rg2",ch:1},
 {k:"shrine",img:"shrine",x:880,y:1470,n:"神龛岛",stage:"shrine",ch:1},
 {k:"rock",img:"ruin",x:1240,y:1060,n:"雾山岛",stage:"rock",ch:1},
 {k:"cup",img:"treasure",x:1010,y:620,n:"宝藏岛",stage:"cup",ch:1},
 {k:"harbor2",img:"harbor2",x:1640,y:1260,n:"北风港",type:"harbor",ch:2},
 {k:"snow",img:"snow",x:1820,y:900,n:"极光雪原",stage:"snow",ch:2},
 {k:"rg3",img:"glacier",x:1660,y:590,n:"冰川岛",stage:"rg3",ch:2},
 {k:"icedrag",img:"icepal",x:1990,y:400,n:"冰宫岛",stage:"icedrag",ch:2},
 {k:"lava",img:"volcano",x:2260,y:940,n:"火山岛",stage:"lava",ch:2},
 {k:"rg4",img:"mine",x:2320,y:1330,n:"矿山岛",stage:"rg4",ch:2},
 {k:"shrine2",img:"split",x:1960,y:1380,n:"冰火神龛",stage:"shrine2",ch:2},
 {k:"forge",img:"forge",x:2340,y:560,n:"熔炉岛",stage:"forge",ch:2},
 {k:"circus",img:"circus",x:560,y:250,n:"奶油马戏城",lock:3},
 {k:"castle",img:"castle",x:2470,y:1560,n:"暗夜古堡",lock:4}];
const SEANODE={};
const DESC={tut:"安迪的训练场：先把本事学会",sea:"海盗船堵住了出海口，谁也别想出去",rg1:"奶泡港的屋顶上跑跑打打，藏着 5 枚币",
 ink:"山顶上雷声不停，雷霆奶蛙在泼墨",rg2:"樱花林里的蘑菇小径，会弹人的蘑菇",shrine:"不许开枪的神龛：跳起来把粉色灯笼魂拍散",rock:"浓雾里的遗迹，岩甲守卫在等你",cup:"沙滩中间立着一只大茶杯……",
 snow:"极光下的雪原，雪王的地盘，冰面会打滑",rg3:"一路滑下冰川，企鹅和冰锥",icedrag:"冰宫深处睡着一条冰龙",lava:"岩浆一直在涨，熔岩奶蛙守着火山口",rg4:"矿车一发车就停不下来",shrine2:"空中连续弹反，一路拍着灯笼过岩浆",forge:"火山熔炉里的黑龙，冰火两种形态"};
function seaInit(){for(const s of SISL)if(s.stage){const o=[...(window.WORLD?WORLD.nodes:[]),...(window.WORLD2?WORLD2.nodes:[])].find(n=>n.stage===s.stage)||{};SEANODE[s.stage]={k:s.stage,n:s.n,stage:s.stage,desc:DESC[s.stage]||o.desc||"",type:"level"}}
 SEANODE.sea={k:"sea",n:"出海口",stage:"sea",desc:DESC.sea,type:"level"};SEANODE.rg1={k:"rg1",n:"奶泡港·屋顶",stage:"rg1",desc:DESC.rg1,type:"level"};
 for(const s of SISL){const m=(window.SEAIMG||{})[s.img]||{w:150,h:110,pad:22};s.w=m.w;s.h=m.h;s.pad=m.pad;s.rx=m.w*.4;s.ry=m.h*.34}}
{const _no=nodeOf;nodeOf=function(k){return SEANODE[k]||_no(k)}}
/* 礁石圈（出海口留个口子） */
const REEF=[];{const n=Math.round(BAY.r*6.283/23);for(let i=0;i<n;i++){const a=i/n*6.283-3.1416;let da=a-BAY.gap;while(da>3.14)da-=6.283;while(da<-3.14)da+=6.283;if(Math.abs(da)<.13)continue;const j=Math.sin(i*12.9898)*43758.5453%1;REEF.push({x:BAY.x+Math.cos(a)*(BAY.r+j*8),y:BAY.y+Math.sin(a)*(BAY.r+j*8),r:8+Math.abs(j)*4,s:i})}}
/* 海上的木桶（奶蛙币） */
const BARRELS=[];{let sd=777;const rnd_=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const ok=(x,y)=>{if(Math.abs(Math.hypot(x-BAY.x,y-BAY.y)-BAY.r)<40)return false;for(const s of SISL){const m=(window.SEAIMG||{})[s.img]||{w:150,h:110};if(Math.hypot((x-s.x)/(m.w*.55+30),(y-s.y)/(m.h*.5+30))<1)return false}if(Math.hypot(x-2470,y-1560)<230)return false;if(y<520&&x<CH2X)return false;for(const b of BARRELS)if(Math.hypot(b.x-x,b.y-y)<120)return false;return true};
 const put=(n,x0,y0,x1,y1,ch,inBay)=>{let got=0,tr=0;while(got<n&&tr++<4000){const x=x0+rnd_()*(x1-x0),y=y0+rnd_()*(y1-y0);const d=Math.hypot(x-BAY.x,y-BAY.y);if(inBay?d>BAY.r-40:d<BAY.r+40)continue;if(!ok(x,y))continue;BARRELS.push({x,y,ch,i:BARRELS.length,ph:rnd_()*6});got++}};
 put(2,BAY.x-BAY.r,BAY.y-BAY.r,BAY.x+BAY.r,BAY.y+BAY.r,1,true);put(12,80,540,CH2X-40,1650,1,false);put(10,CH2X+40,240,2560,1650,2,false)}
const BK=b=>"sb"+b.i;
const ISLETS=[];{let sd=4242;const r_=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};let tr=0;while(ISLETS.length<34&&tr++<5000){const x=60+r_()*2480,y=540+r_()*1120;if(x<CH2X&&y<540)continue;if(Math.abs(Math.hypot(x-BAY.x,y-BAY.y)-BAY.r)<60||Math.hypot(x-BAY.x,y-BAY.y)<BAY.r)continue;if(Math.hypot(x-2470,y-1560)<260)continue;
 let ok=true;for(const s of SISL){const m=(window.SEAIMG||{})[s.img]||{w:150,h:110};if(Math.hypot((x-s.x)/(m.w*.6+40),(y-s.y)/(m.h*.55+40))<1){ok=false;break}}for(const b of BARRELS)if(Math.hypot(b.x-x,b.y-y)<50)ok=false;for(const q of ISLETS)if(Math.hypot(q.x-x,q.y-y)<140)ok=false;if(!ok)continue;
 const n=1+Math.floor(r_()*3);for(let i=0;i<n;i++)ISLETS.push({x:x+(r_()-.5)*26,y:y+(r_()-.5)*16,r:5+r_()*6,s:Math.floor(r_()*999),palm:r_()<.25&&i===0})}}
const FISH=[];

function ch2Open(){const c=SAVE.cleared;return!!(c.sea&&c.ink&&c.rock)}
function seaOpenNode(s){if(s.lock)return false;if(s.type)return true;return nodeOpen(SEANODE[s.stage])}
function seaGoal(){const c=SAVE.cleared;
 if(!c.tut&&!SAVE.talked.tutSkip)return SISL[0];if(!c.sea)return{x:CAPT.x,y:CAPT.y,n:"奶蛙船长",cap:1};
 for(const k of["ink","rock","cup"])if(!c[k])return SISL.find(s=>s.k===k);
 if(!ch2Open())return null;if(!SAVE.talked.andi2)return SISL.find(s=>s.k==="harbor2");
 for(const k of["snow","icedrag","lava","forge"])if(!c[k]&&seaOpenNode(SISL.find(s=>s.k===k)))return SISL.find(s=>s.k===k);return null}

function seaEnter(atStage){if(!SISL[0].w)seaInit();if(atStage==="tut"&&!SAVE.cleared.tut){SAVE.talked.tutSkip=1;saveMeta()}G.mode="sea";G.mt=0;MAP.ask=null;OC.hb=null;OC.over=false;OC.tgt=null;OC.goal=null;
 const p=SAVE.seaPos;if(atStage){const s=SISL.find(i=>i.stage===atStage)||(atStage==="sea"?{x:CAPT.x,y:CAPT.y,rx:40,ry:30}:atStage==="rg1"?SISL[1]:null);
  if(s){const a=Math.atan2(BAY.y-s.y,BAY.x-s.x)+(s.ch===2?2.4:0);OC.x=s.x+Math.cos(a)*((s.rx||40)+22);OC.y=s.y+Math.sin(a)*((s.ry||30)+22);if(atStage==="sea"){OC.x=CAPT.x-30;OC.y=CAPT.y+30}}}
 else if(p){OC.x=p[0];OC.y=p[1]}else{OC.x=360;OC.y=1290}
 seaCollide();OC.vx=OC.vy=0;OC.cam.x=clamp(OC.x-VW/2,0,OC.W-VW);OC.cam.y=clamp(OC.y-VH/2,0,OC.H-VH);
 MUS.set(OC.x>CH2X?"map2":"map");MAP.isle=OC.x>CH2X?"isle2":"isle1";OC.introT=0;
 if(!SAVE.talked.sea0){SAVE.talked.sea0=1;saveMeta();setTimeout(()=>{if(G.mode==="sea"&&!DLG.on)talk("安迪",SP.npc_andi,["你醒啦，小奶蛙！这里是奶蛙大海。",TOUCH.on?"左边的摇杆开船，也可以直接点海面，船会自己开过去。":"方向键开船。靠近一座岛，按 Z 就能登陆。","先去旁边的「新手岛」，我教你怎么打架！跟着金色箭头走。"],()=>vox("andi",.8))},500)}
 else if(atStage==="sea"&&SAVE.cleared.sea&&!SAVE.talked.sea1){SAVE.talked.sea1=1;saveMeta();setTimeout(()=>{if(G.mode==="sea"&&!DLG.on)talk("安迪",SP.npc_andi,["出海口打开了！","外面的海很大，每一座岛上都有一个大家伙。","海上漂着的木桶里有奶蛙币，看见就捞！"],()=>vox("andi",.8))},700)}
 else if(ch2Open()&&!SAVE.talked.storm){SAVE.talked.storm=1;saveMeta();setTimeout(()=>{if(G.mode==="sea"&&!DLG.on)talk("安迪",SP.npc_andi,["快看东边！风暴墙散开了！","那边是冰火海域。先去北风港落脚吧。"],()=>vox("andi",.8))},700)}}
function mapEnter(atStage){seaEnter(atStage)}
function chartEnter(){seaEnter()}

function seaCollide(){const S_=OC;
 for(const s of SISL){const rx=s.rx+6,ry=s.ry+6,dx=S_.x-s.x,dy=S_.y-s.y,e=(dx/rx)**2+(dy/ry)**2;if(e<1){const k=1/Math.sqrt(Math.max(e,.0001));S_.x=s.x+dx*k;S_.y=s.y+dy*k;let nx=dx/(rx*rx),ny=dy/(ry*ry);const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;const vn=S_.vx*nx+S_.vy*ny;if(vn<0){S_.vx-=vn*nx*1.3;S_.vy-=vn*ny*1.3}S_.pn={x:nx,y:ny};S_.pT=.35}}
 const circles=REEF.concat(ISLETS).filter(r=>Math.abs(r.x-S_.x)<40&&Math.abs(r.y-S_.y)<40);if(!SAVE.cleared.sea)circles.push({x:CAPT.x,y:CAPT.y,r:22});
 for(const r of circles){const dx=S_.x-r.x,dy=S_.y-r.y,d=Math.hypot(dx,dy),m=r.r+7;if(d<m&&d>0){S_.x=r.x+dx/d*m;S_.y=r.y+dy/d*m;const vn=(S_.vx*dx+S_.vy*dy)/d;if(vn<0){S_.vx-=vn*dx/d*1.3;S_.vy-=vn*dy/d*1.3}if(Math.abs(vn)>40&&S_.lockT<=0){SFX.rock();S_.lockT=.4;shake(2)}}}
 // 锁着的海域
 const msg=s=>{if(S_.lockT<=0){toast2(s);SFX.tele();S_.lockT=2.4}};
 if(!ch2Open()&&S_.x>CH2X-14){S_.x=CH2X-14;S_.vx=Math.min(0,S_.vx)-20;msg("风暴墙太大了……先打赢船长、雷霆奶蛙和岩甲守卫")}
 if(S_.x<CH2X&&S_.y<500){S_.y=500;S_.vy=Math.max(0,S_.vy)+20;msg("北边是浓雾……第三章「奶油马戏城」还在路上")}
 {const dx=S_.x-2470,dy=S_.y-1560,d=Math.hypot(dx,dy);if(d<210){S_.x=2470+dx/d*210;S_.y=1560+dy/d*210;msg("紫色的雾……终章「暗夜古堡」还在路上")}}
 S_.x=clamp(S_.x,24,S_.W-24);S_.y=clamp(S_.y,24,S_.H-24)}

function nearInfo(s){if(s.cap)return Math.hypot(OC.x-s.x,OC.y-s.y)/64;return Math.hypot((OC.x-s.x)/(s.rx+26),(OC.y-s.y)/(s.ry+26))}
function seaLand(s){OC.tgt=null;OC.goal=null;OC.vx*=.2;OC.vy*=.2;
 if(s.cap){MAP.ask={k:"sea",t0:MAP.t,mod:0};SFX.bell();return}
 if(s.lock){toast2(`「${s.n}」${s.lock===3?"第三章":"终章"}还在路上，敬请期待！`);SFX.tele();return}
 if(s.type==="harbor"){harborOpen(s);return}
 const n=SEANODE[s.stage];if(!nodeOpen(n)){SFX.tele();toast2(lockWhy(s.stage));return}
 SFX.bell();MAP.ask={k:s.stage,t0:MAP.t,mod:0}}
function lockWhy(k){return{rock:"雾太浓了……先打赢船长和雷霆奶蛙，雾才会散",cup:"大茶杯被潮水挡着……先打赢岩甲守卫",forge:"熔炉的门关着：先打赢雪王、冰龙和熔岩奶蛙"}[k]||"还上不去……"}

/* ---------- 港口：小卖部 / 说话 / 屋顶跑酷 ---------- */
function harborOpen(s){const it=s.k==="harbor1"?[["异世界小卖部",()=>shopOpen(0)],["和安迪聊聊",()=>npcTalk("andi")],["和灯塔守望聊聊",()=>npcTalk("keeper")],["屋顶跑跑打打",()=>{MAP.ask={k:"rg1",t0:MAP.t,mod:0}}]]
  :[["异世界小卖部",()=>shopOpen(0)],["和安迪聊聊",()=>{MAP.isle="isle2";npcTalk("andi")}],["和铁匠聊聊",()=>npcTalk("smith")],["和矿车站长聊聊",()=>npcTalk("station")],["和神龛巫师聊聊",()=>npcTalk("wizard")]];
 it.push(["开船走",()=>{}]);OC.hb={s,it,t0:OC.t};MENU.i=0;SFX.door()}
function harborStep(){const H_=OC.hb;MENU.items=H_.it.map(x=>x[0]);const r=menuInput();if(r>=0){OC.hb=null;SFX.ui();H_.it[r][1]();if(r<H_.it.length-1&&!MAP.ask)OC.hbBack=H_.s}else if(PR.back){OC.hb=null}}
function harborDraw(){const H_=OC.hb,t=OC.t-H_.t0;g.globalAlpha=clamp(t*5,0,1)*.55;rect(0,0,VW,VH,"#140f1c");g.globalAlpha=1;
 const w=300,h=40+H_.it.length*22,x=VW/2-w/2,y=VH/2-h/2,k=easeOB(clamp(t/.25,0,1));g.save();g.translate(VW/2,VH/2);g.scale(.7+.3*k,.7+.3*k);g.translate(-VW/2,-VH/2);
 g.globalAlpha=.4;rect(x+6,y+7,w,h,"#000");g.globalAlpha=1;rect(x-3,y-3,w+6,h+6,PAL.ink);rect(x-1,y-1,w+2,h+2,PAL.gold);rect(x,y,w,h,PAL.ivory);rect(x,y,w,20,PAL.teal);txt(H_.s.n,x+10,y+4,{c:PAL.ivory,shadow:false});txt("港口",x+w-40,y+4,{c:"#d8f3ec",shadow:false});
 const im=H_.s.k==="harbor1"?SP.npc_andi:SP.npc_smith;spr(im,x+54,y+h-4+Math.sin(OC.t*2.4)*1.5,{sx:1.7,sy:1.7});
 MENU.rects=[];H_.it.forEach((s,i)=>{const on=MENU.i===i,bx=x+110,by=y+28+i*22,bw=170,bh=18;MENU.rects.push({x:bx,y:by,w:bw,h:bh,i});
  rect(bx-1,by-1,bw+2,bh+2,on?PAL.ink:"#cfc3a8");rect(bx,by,bw,bh,on?PAL.teal:"#efe5cf");txt(s[0],bx+bw/2,by+3,{c:on?PAL.ivory:PAL.ink,align:"center",shadow:false})});
 g.restore()}

/* ---------- 每一帧 ---------- */
function seaStep(dt){const S_=OC;S_.t+=dt;MAP.t=S_.t;S_.introT+=dt;if(T2.t>0)T2.t-=dt;if(S_.lockT>0)S_.lockT-=dt;S_.regT=Math.max(0,S_.regT-dt);
 waterFx(dt);
 if(dlgStep(dt))return;if(shopStep(dt))return;
 if(MAP.ask){const was=MAP.ask;askStep();if(!MAP.ask&&G.mode==="sea"&&S_.hbBack&&was.k==="rg1"){harborOpen(S_.hbBack)}if(!MAP.ask)S_.hbBack=null;return}
 if(S_.hb){harborStep();return}
 if(S_.hbBack&&!DLG.on&&!SHOPUI.on){const s=S_.hbBack;S_.hbBack=null;harborOpen(s);return}
 if(S_.over){if(PR.back||PR.start||PR.jump||TAP||kd.map&&!S_.ovK){consume("jump");TAP=null;S_.over=false;SFX.ui()}S_.ovK=kd.map;return}
 if(TAP&&TAP.y>=3&&TAP.y<=25){const t=TAP;if(t.x>=VW-120&&t.x<=VW-66){TAP=null;S_.over=true;S_.ovK=1;SFX.ui();return}if(t.x>=VW-60&&t.x<=VW-6){TAP=null;shopOpen(1);return}}
 if(PR.swap){shopOpen(1);return}if(kd.map&&!S_.ovK||PR.lock){S_.over=true;S_.ovK=1;SFX.ui();return}S_.ovK=kd.map;
 // 开船
 let mx=(IN.r?1:0)-(IN.l?1:0),my=(IN.d?1:0)-(IN.u?1:0);
 if(mx||my){S_.tgt=null;S_.goal=null}
 else if(S_.tgt){const dx=S_.tgt.x-S_.x,dy=S_.tgt.y-S_.y,d=Math.hypot(dx,dy);if(d<8||S_.goal&&nearInfo(S_.goal)<1){S_.tgt=null}else{mx=dx/d;my=dy/d}}
 if(S_.tgt&&S_.pT>0&&S_.pn&&(mx||my)){const tx=-S_.pn.y,ty=S_.pn.x,sg=(tx*mx+ty*my)>=0?1:-1;if(mx*S_.pn.x+my*S_.pn.y<.2){mx=mx*.25+tx*sg;my=my*.25+ty*sg}}if(S_.pT>0)S_.pT-=dt;
 const m=Math.hypot(mx,my);if(m){mx/=m;my/=m}
 const ACC=190,MAXV=98;S_.vx+=mx*ACC*dt;S_.vy+=my*ACC*dt;const drag=m?1.1:1.7;S_.vx-=S_.vx*drag*dt;S_.vy-=S_.vy*drag*dt;
 const sp=Math.hypot(S_.vx,S_.vy);if(sp>MAXV){S_.vx*=MAXV/sp;S_.vy*=MAXV/sp}
 S_.x+=S_.vx*dt;S_.y+=S_.vy*dt;if(Math.abs(S_.vx)>6)S_.face=S_.vx<0?-1:1;seaCollide();
 if(sp>20&&Math.random()<dt*sp*.25)S_.wake.push({x:S_.x-S_.vx*.06+rnd(-2,2),y:S_.y+3,t:0,l:rnd(.9,1.5),s:rnd(1,2.2)});
 if(sp>50&&Math.random()<dt*1.2)SFX.wave&&Math.random()<.3&&SFX.wave();
 // 镜头（往前多看一点）
 {let fx=S_.x+S_.vx*.55,fy=S_.y+S_.vy*.45;const nr=S_.near||S_.goal;if(nr){const ty=nr.cap?nr.y-30:nr.y;fx=(S_.x+nr.x)/2;fy=(S_.y+ty)/2+14}
  S_.cam.x=lerp(S_.cam.x,clamp(fx-VW/2,0,S_.W-VW),Math.min(1,dt*3));S_.cam.y=lerp(S_.cam.y,clamp(fy-VH/2,0,S_.H-VH),Math.min(1,dt*3))}
 // 附近的岛
 S_.near=null;let bd=1e9;const cands=SISL.slice();if(!SAVE.cleared.sea)cands.push({x:CAPT.x,y:CAPT.y,n:"奶蛙船长",cap:1});
 for(const s of cands){const d=nearInfo(s);if(d<1&&d<bd){bd=d;S_.near=s}}
 if(S_.near&&S_.goal===S_.near){S_.goal=null;seaLand(S_.near);return}
 if(S_.near&&(PR.jump||PR.start)){consume("jump");seaLand(S_.near);return}
 // 登陆大按钮
 if(TAP&&S_.near&&S_.btn){const t=TAP,b_=S_.btn;if(t.x>b_.x-6&&t.x<b_.x+b_.w+6&&t.y>b_.y-6&&t.y<b_.y+b_.h+6){TAP=null;seaLand(S_.near);return}}
 // 点海面 / 点岛
 if(TAP){const t=TAP;TAP=null;const wx=t.x+S_.cam.x,wy=t.y+S_.cam.y;let hit=null;for(const s of cands){if(s.cap?(Math.abs(wx-s.x)<52&&wy>s.y-84&&wy<s.y+16):Math.hypot((wx-s.x)/(s.rx+30),(wy-s.y)/(s.ry+34))<1){hit=s;break}}
  if(hit){if(nearInfo(hit)<1.9)seaLand(hit);else{S_.goal=hit;const a=Math.atan2(S_.y-hit.y,S_.x-hit.x);S_.tgt={x:hit.x+Math.cos(a)*((hit.rx||30)+18),y:hit.y+Math.sin(a)*((hit.ry||24)+18)};SFX.ui()}}
  else{S_.tgt={x:wx,y:wy};S_.goal=null;SFX.ui()}}
 // 捞木桶
 for(const b of BARRELS){if(SAVE.found[BK(b)])continue;if(Math.hypot(b.x-S_.x,b.y-S_.y)<16){SAVE.found[BK(b)]=1;SAVE.coins++;saveMeta();SFX.coin();SFX.splash&&SFX.splash();burst(b.x,b.y,8,{cols:["#fff","#bfe8dc"],s0:30,s1:90,gr:160});const L=BARRELS.filter(x=>x.ch===b.ch);toast2(`捞到一只木桶：奶蛙币 +1（${b.ch===1?"奶黄海域":"冰火海域"} ${L.filter(x=>SAVE.found[BK(x)]).length}/${L.length}）`)}}
 // 海域名 / 音乐
 const rg=S_.x>CH2X?"冰火海域":Math.hypot(S_.x-BAY.x,S_.y-BAY.y)<BAY.r?"奶泡湾":"奶黄海域";if(rg!==S_.region){if(S_.region)S_.regT=2.6;S_.region=rg;const song=S_.x>CH2X?"map2":"map";if(MUS.song!==song)MUS.set(song);MAP.isle=S_.x>CH2X?"isle2":"isle1"}
 S_.sv+=dt;if(S_.sv>1){S_.sv=0;SAVE.seaPos=[Math.round(S_.x),Math.round(S_.y)]}}

/* 浪花、海鸥（地图模式不打仗时也要动） */
const GULLS=[];for(let i=0;i<7;i++)GULLS.push({x:Math.random()*2600,y:Math.random()*1700,a:Math.random()*6,v:30+Math.random()*20,ph:Math.random()*6});
function waterFx(dt){for(let i=FISH.length-1;i>=0;i--){FISH[i].t+=dt;if(FISH[i].t>FISH[i].l)FISH.splice(i,1)}
 if(Math.random()<dt*1.1)FISH.push({x:OC.cam.x+Math.random()*VW,y:OC.cam.y+40+Math.random()*(VH-60),t:0,l:.9,d:Math.random()<.5?-1:1});
 if(Math.random()<dt*.06)FISH.push({x:OC.cam.x+Math.random()*VW,y:OC.cam.y+60+Math.random()*(VH-90),t:0,l:2.4,whale:1});for(let i=OC.wake.length-1;i>=0;i--){const w=OC.wake[i];w.t+=dt;if(w.t>w.l)OC.wake.splice(i,1)}
 for(const q of GULLS){q.a+=Math.sin(OC.t*.3+q.ph)*dt*.6;q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*dt;if(q.x<0)q.x+=2600;if(q.x>2600)q.x-=2600;if(q.y<0)q.y+=1700;if(q.y>1700)q.y-=1700}}

/* ---------- 画海 ---------- */
let DEPTH=null;function depthTile(){const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");let sd=9;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 for(let i=0;i<70;i++){const px=r()*256,py=r()*256,rr=12+r()*46,dark=r()<.55;for(const[ox,oy]of[[0,0],[256,0],[-256,0],[0,256],[0,-256],[256,256],[-256,-256],[256,-256],[-256,256]]){const gr=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,rr);gr.addColorStop(0,dark?"rgba(8,30,45,.11)":"rgba(160,230,220,.07)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(px+ox-rr,py+oy-rr,rr*2,rr*2)}}
 return c}
function seaWater(cx,cy){const mid=cx+VW/2,k=clamp((mid-CH2X+120)/260,0,1),hot=clamp(1-Math.hypot(mid-2280,cy+VH/2-900)/500,0,1);
 const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=hx("#286a78"),B2=hx("#2a527a"),H2=hx("#4a3a4a");const c=A.map((v,i)=>{const b_=v+(B2[i]-v)*k;return Math.round(b_+(H2[i]-b_)*hot*.35)});rect(0,0,VW,VH,"rgb("+c.join(",")+")");
 if(!DEPTH)DEPTH=depthTile();g.imageSmoothingEnabled=true;const ox=-((cx*.9)%256),oy=-((cy*.9)%256);for(let y=oy-256;y<VH;y+=256)for(let x=ox-256;x<VW;x+=256)g.drawImage(DEPTH,x,y);g.imageSmoothingEnabled=false;
 // 浪花小白线（世界坐标对齐，慢慢漂）
 const C_=34,t=OC.t,i0=Math.floor(cx/C_)-1,j0=Math.floor(cy/C_)-1;g.strokeStyle="#e8fbff";g.lineWidth=.8;
 for(let j=j0;j<j0+VH/C_+3;j++)for(let i=i0;i<i0+VW/C_+3;i++){const h=Math.abs(Math.sin(i*127.1+j*311.7)*43758.5453)%1;const ph=h*6.283,a=Math.sin(t*1.4+ph);if(a<.25)continue;
  const x=i*C_+h*28-cx+Math.sin(t*.5+j)*3,y=j*C_+((h*7)%1)*28-cy;g.globalAlpha=(a-.25)*.55;g.beginPath();g.moveTo(x-4,y);g.quadraticCurveTo(x-2,y-2,x,y);g.quadraticCurveTo(x+2,y-2,x+4,y);g.stroke()}
 g.globalAlpha=1}
function mixC(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B_=p(b);return"rgb("+A.map((v,i)=>Math.round(v+(B_[i]-v)*t)).join(",")+")"}

function rockDraw(r,t){const f=Math.sin(t*1.6+r.s)*.5+.5;g.globalAlpha=.25+f*.3;g.fillStyle="#e8fbff";g.beginPath();g.ellipse(r.x,r.y+r.r*.45,r.r*1.35+f*2,r.r*.6+f,0,0,6.283);g.fill();g.globalAlpha=1;
 if(!r.pts){r.pts=[];const n=7;for(let i=0;i<n;i++){const a=i/n*6.283,k=.72+((Math.sin(r.s*9.1+i*3.7)*43758.5)%1+1)%1*.4;r.pts.push([Math.cos(a)*r.r*k,Math.sin(a)*r.r*k*.78])}}
 const P_=r.pts;g.fillStyle=PAL.ink;g.beginPath();P_.forEach(([x,y],i)=>i?g.lineTo(r.x+x*1.12,r.y+y*1.12):g.moveTo(r.x+x*1.12,r.y+y*1.12));g.fill();
 g.fillStyle="#5d5a68";g.beginPath();P_.forEach(([x,y],i)=>i?g.lineTo(r.x+x,r.y+y):g.moveTo(r.x+x,r.y+y));g.fill();
 g.fillStyle="#8a8696";g.beginPath();P_.forEach(([x,y],i)=>{const X=r.x+x*.7-1.5,Y=r.y+y*.55-2.5;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.fill();
 g.fillStyle="#b4b0bf";g.fillRect(Math.round(r.x-r.r*.4),Math.round(r.y-r.r*.5),2,1);if(r.s%3===0){g.fillStyle="#4f8a5a";g.fillRect(Math.round(r.x+r.r*.2),Math.round(r.y-r.r*.3),3,1)}}
function shipDraw(x,y,face,pirate,sail){const t=OC.t,bob=Math.sin(t*3+(pirate?1:0))*1.2,rl=Math.sin(t*2.2)*.04;y+=bob;
 g.save();g.translate(Math.round(x),Math.round(y));g.globalAlpha=.28;g.fillStyle="#0d2a33";g.beginPath();g.ellipse(0,4,pirate?28:21,pirate?6:5,0,0,6.283);g.fill();g.globalAlpha=1;
 g.rotate(rl);g.scale(face*(pirate?1.7:1.25),pirate?1.7:1.25);
 g.fillStyle=PAL.ink;g.beginPath();g.moveTo(-16,-5);g.lineTo(16,-5);g.lineTo(11,4);g.lineTo(-12,4);g.closePath();g.fill();
 g.fillStyle=pirate?"#3a2a30":"#a0703e";g.beginPath();g.moveTo(-14.5,-4);g.lineTo(14.5,-4);g.lineTo(10.3,3);g.lineTo(-11.3,3);g.closePath();g.fill();
 g.fillStyle=pirate?"#5a3a40":"#c89a5a";g.fillRect(-14,-4,28,1.5);g.fillStyle=pirate?"#e9b44c":"#e94f6a";g.fillRect(-12,-1,24,1);
 g.fillStyle=PAL.ink;g.fillRect(-1,-28,2,24);
 const bl=sail*Math.sin(t*2)*1.2;g.fillStyle=PAL.ink;g.beginPath();g.moveTo(1,-27);g.quadraticCurveTo(14+bl,-18,1,-8);g.closePath();g.fill();
 g.fillStyle=pirate?"#2b2433":"#fff3e6";g.beginPath();g.moveTo(2,-25.5);g.quadraticCurveTo(12.5+bl,-18,2,-9.5);g.closePath();g.fill();
 if(pirate){g.fillStyle="#fff3e6";g.beginPath();g.arc(5.5,-17.5,2.6,0,6.3);g.fill();g.fillStyle=PAL.ink;g.fillRect(4.3,-18.3,.9,.9);g.fillRect(6.2,-18.3,.9,.9)}
 else{g.fillStyle=PAL.gold;g.beginPath();g.arc(5.5,-17.5,2.4,0,6.3);g.fill();g.fillStyle=PAL.ink;g.fillRect(4.4,-18.2,.8,.8);g.fillRect(6.3,-18.2,.8,.8)}
 g.fillStyle=pirate?"#e94f6a":"#3bb2a0";g.beginPath();g.moveTo(-1,-28);g.lineTo(-7,-26.5);g.lineTo(-1,-25);g.fill();
 g.restore()}

function seaDraw(){if(SHOPUI.on){shopDraw();dlgDraw();return}
 const S_=OC,cx=Math.round(S_.cam.x),cy=Math.round(S_.cam.y),t=S_.t;
 seaWater(cx,cy);
 g.save();g.translate(-cx,-cy);
 const vis=(x,y,m)=>x>cx-m&&x<cx+VW+m&&y>cy-m&&y<cy+VH+m;
 // 礁石
 for(const r of REEF){if(!vis(r.x,r.y,24))continue;rockDraw(r,t)}
 for(const r of ISLETS){if(!vis(r.x,r.y,30))continue;rockDraw(r,t);if(r.palm){rect(r.x,r.y-14,1,12,"#6b4a2c");for(const a of[-2.6,-1.9,-1.2,-.5])g.fillStyle="#4f8f4a",g.beginPath(),g.moveTo(r.x,r.y-14),g.lineTo(r.x+Math.cos(a)*8,r.y-14+Math.sin(a)*4+3),g.lineTo(r.x+Math.cos(a+.35)*5,r.y-14+Math.sin(a+.35)*3),g.fill()}}
 for(const f of FISH){const k=f.t/f.l;if(f.whale){g.globalAlpha=1-k;for(let i=0;i<6;i++)circ(f.x+Math.sin(i*2)*3*k,f.y-k*18-i*2,1.6,"#e8fbff");g.globalAlpha=1;if(k<.6){g.fillStyle="#2b3f55";g.beginPath();g.ellipse(f.x,f.y+2,14,4,0,0,6.283);g.fill()}}
  else{const x=f.x+f.d*k*18,y=f.y-Math.sin(k*3.14)*10;if(k<.08||k>.92){g.globalAlpha=.7;circ(x,f.y,2.5,"#e8fbff");g.globalAlpha=1}else{g.save();g.translate(x,y);g.rotate(f.d*(k-.5)*2.2);g.fillStyle=PAL.ink;g.beginPath();g.ellipse(0,0,4,2,0,0,6.283);g.fill();g.fillStyle="#9fd6e6";g.beginPath();g.ellipse(0,-.3,3,1.2,0,0,6.283);g.fill();g.restore()}}}
 // 岛
 for(const s of SISL){const W_=s.w+s.pad*2,H_=s.h+s.pad*2;if(!vis(s.x,s.y,W_))continue;const im=SP["isle_"+s.img];if(!im)continue;
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";if(s.lock)g.globalAlpha=.6;g.drawImage(im,s.x-W_/2,s.y-H_/2,W_,H_);g.globalAlpha=1;g.imageSmoothingEnabled=false;isleFx(s)}
 // 木桶
 for(const b of BARRELS){if(SAVE.found[BK(b)]||!vis(b.x,b.y,20))continue;const y=b.y+Math.sin(t*2.2+b.ph)*1.5,r=Math.sin(t*1.7+b.ph)*.15;g.globalAlpha=.3;circ(b.x,y+4,8,"#d8f6f0");g.globalAlpha=1;g.save();g.translate(b.x,y);g.rotate(r);rect(-6,-7,12,11,PAL.ink);rect(-5,-6,10,9,"#a0703e");rect(-5,-4,10,1,"#6b4a2c");rect(-5,0,10,1,"#6b4a2c");g.restore();if(Math.sin(t*4+b.ph)>.6)circ(b.x+3,y-9,1.2,"#fff3c4")}
 // 船长的海盗船
 if(!SAVE.cleared.sea&&vis(CAPT.x,CAPT.y,80)){shipDraw(CAPT.x,CAPT.y,-1,true,1);spr(SP.boss,CAPT.x-8,CAPT.y-7+Math.sin(t*3+1)*1.2,{sx:.19,sy:.19});if(Math.sin(t*1.3)>.7){const L=["谁也别想出海！","嘎哈哈哈！","回去回去！"];bubbleW(CAPT.x+30,CAPT.y-80,L[Math.floor(t/4.8)%3])}}
 // 船尾的浪
 for(const w of S_.wake){const k=w.t/w.l;g.globalAlpha=(1-k)*.7;circ(w.x,w.y,w.s+k*4,"#eafcff");g.globalAlpha=1}
 // 自己的船（主角坐在船上）
 shipDraw(S_.x,S_.y,S_.face,false,Math.min(1,Math.hypot(S_.vx,S_.vy)/60+.3));
 spr(SP.hero,S_.x-7*S_.face,S_.y-4+Math.sin(t*3)*1.2,{sx:.56,sy:.56,flip:S_.face<0});
 // 目标点
 if(S_.tgt&&!S_.goal){const a=.5+.5*Math.sin(t*8);g.globalAlpha=a;g.strokeStyle=PAL.ivory;g.lineWidth=1;g.beginPath();g.ellipse(S_.tgt.x,S_.tgt.y,6,3,0,0,6.283);g.stroke();g.globalAlpha=1}
 // 海鸥
 for(const q of GULLS){if(!vis(q.x,q.y,20))continue;const fl=Math.sin(t*9+q.ph)*3;g.globalAlpha=.25;circ(q.x+10,q.y+24,2,"#0d2a33");g.globalAlpha=1;g.strokeStyle=PAL.ink;g.lineWidth=1.6;g.beginPath();g.moveTo(q.x-6,q.y-fl);g.quadraticCurveTo(q.x-2,q.y-3,q.x,q.y);g.quadraticCurveTo(q.x+2,q.y-3,q.x+6,q.y-fl);g.stroke();g.strokeStyle="#fff";g.lineWidth=.8;g.stroke()}
 // 风暴墙 / 雾
 if(!ch2Open()&&cx+VW>CH2X-120){for(let y=Math.floor(cy/30)*30-30;y<cy+VH+30;y+=30){for(let k=0;k<3;k++){const x=CH2X+10+k*26+Math.sin(t*.8+y*.05+k)*8;g.globalAlpha=.55-k*.12;circ(x,y+Math.sin(t+k)*6,26-k*3,k?"#3a4250":"#262a36")}}g.globalAlpha=1;
  if(Math.sin(t*2.3)>.985){const lx=CH2X+30;g.strokeStyle="#fff7c4";g.lineWidth=1.5;g.beginPath();let y=cy+20;g.moveTo(lx,y);for(let i=0;i<6;i++){y+=24;g.lineTo(lx+(i%2?-10:10),y)}g.stroke();if(!S_.thT){S_.thT=1;SFX.thunder&&SFX.thunder()}}else S_.thT=0}
 if(cy<560&&cx<CH2X){for(let x=Math.floor(cx/40)*40-40;x<Math.min(CH2X,cx+VW+40);x+=40)for(let k=0;k<3;k++){g.globalAlpha=.42-k*.1;circ(x+Math.sin(t*.5+x*.03+k)*10,500-k*24-Math.sin(t*.7+x*.02)*5,30+k*6,"#e8eef2")}g.globalAlpha=1}
 if(vis(2470,1560,320)){for(let i=0;i<14;i++){const a=i/14*6.283+t*.05;g.globalAlpha=.32;circ(2470+Math.cos(a)*(200+Math.sin(t+i)*10),1560+Math.sin(a)*(170+Math.sin(t*.8+i)*10),40,"#5a4a6e")}g.globalAlpha=1}
 // 云影
 g.globalAlpha=.08;for(let i=0;i<5;i++){const x=((i*620+t*9)%3000)-200,y=(i*397)%1700;circ(x,y,90,"#0d1a22");circ(x+70,y+20,70,"#0d1a22")}g.globalAlpha=1;
 g.restore();
 // 岛名
 for(const s of SISL){if(s.lock)continue;const sx=s.x-cx,sy=s.y-cy+s.ry+14;if(sx<-60||sx>VW+60||sy<-20||sy>VH+30)continue;const open=seaOpenNode(s),done=s.stage&&SAVE.cleared[s.stage];
  g.font=`12px ${FONT}`;const nm=s.n,w=Math.ceil(g.measureText(nm).width)+12;panel(sx-w/2,sy,w,14,done?"#f6e3a8":open?PAL.ivory:"#bdb4c4");txt(nm,sx,sy+1,{c:PAL.ink,align:"center",shadow:false});
  if(done&&SAVE.best[s.stage]&&!STAGES[s.stage].kind)txt(SAVE.best[s.stage],sx+w/2+10,sy,{c:PAL.gold,align:"center",thick:true});
  if(!open){rect(sx-w/2-12,sy+1,9,8,PAL.ink);rect(sx-w/2-11,sy+2,7,6,PAL.gold)}}
 for(const s of SISL){if(!s.lock)continue;const sx=s.x-cx,sy=s.y-cy;if(sx<-80||sx>VW+80||sy<-60||sy>VH+60)continue;txt(s.n,sx,sy-6,{c:"rgba(243,234,214,.85)",align:"center",size:12,thick:true});txt(s.lock===3?"第三章 · 敬请期待":"终章 · 敬请期待",sx,sy+10,{c:"rgba(243,234,214,.7)",align:"center"})}
 // 目标箭头
 const gl=seaGoal();if(gl&&!S_.over&&!MAP.ask&&!S_.hb){const gx=gl.x-cx,gy=gl.y-cy;if(gx<20||gx>VW-20||gy<40||gy>VH-30){const a=Math.atan2(gy-VH/2,gx-VW/2),ex=clamp(VW/2+Math.cos(a)*400,22,VW-22),ey=clamp(VH/2+Math.sin(a)*400,44,VH-34);
   g.save();g.translate(ex,ey);g.rotate(a);const p=Math.sin(t*6)*2;g.fillStyle=PAL.ink;g.beginPath();g.moveTo(12+p,0);g.lineTo(-4+p,-8);g.lineTo(-4+p,8);g.fill();g.fillStyle=PAL.gold;g.beginPath();g.moveTo(9+p,0);g.lineTo(-2+p,-5.5);g.lineTo(-2+p,5.5);g.fill();g.restore();
   txt(gl.n,clamp(ex-Math.cos(a)*22,30,VW-30),clamp(ey-Math.sin(a)*16-6,30,VH-40),{c:PAL.gold,align:"center"})}
  else{const y=gy-(gl.cap?70:(gl.ry||30)+30)+Math.sin(t*5)*3;g.fillStyle=PAL.ink;g.beginPath();g.moveTo(gx-7,y);g.lineTo(gx+7,y);g.lineTo(gx,y+10);g.fill();g.fillStyle=PAL.gold;g.beginPath();g.moveTo(gx-5,y+1.5);g.lineTo(gx+5,y+1.5);g.lineTo(gx,y+8);g.fill()}}
 // 登陆提示
 S_.btn=null;if(S_.near&&!MAP.ask&&!S_.hb&&!DLG.on&&!S_.over){const s=S_.near;const open=s.cap||s.type||seaOpenNode(s);const lab=s.cap?"挑战奶蛙船长！":s.lock?"看看「"+s.n+"」":open?"登陆「"+s.n+"」":s.n+"（还上不去）";
  g.font=`12px ${FONT}`;const w=Math.max(150,Math.ceil(g.measureText(lab).width)+40),h=26,x=VW/2-w/2,y=VH-(TOUCH.on?44:58)+Math.sin(S_.t*4)*1.2;S_.btn={x,y,w,h};
  g.globalAlpha=.35;rect(x+3,y+4,w,h,"#000");g.globalAlpha=1;rect(x-2,y-2,w+4,h+4,PAL.ink);rect(x,y,w,h,s.cap?PAL.red:open?PAL.gold:"#8b8090");rect(x,y,w,3,"rgba(255,255,255,.35)");
  txt(lab,VW/2,y+7,{c:s.cap?PAL.ivory:PAL.ink,align:"center",shadow:false});if(!TOUCH.on)txt("Z",x+12,y+7,{c:s.cap?PAL.ivory:PAL.ink,shadow:false})}
 // 海域名
 if(S_.regT>0&&S_.region){const k=S_.regT>2.2?(2.6-S_.regT)/.4:S_.regT<.5?S_.regT/.5:1;g.globalAlpha=k;txt("— "+S_.region+" —",VW/2,34,{c:PAL.ivory,align:"center",size:12,thick:true});g.globalAlpha=1}
 // HUD
 panel(8,6,104,18,PAL.ink,PAL.gold);circ(20,15,5,PAL.ink);circ(20,15,4,PAL.gold);txt("× "+SAVE.coins,30,9,{c:PAL.gold,shadow:false});
 if(SAVE.bless.length){for(let i=0;i<SAVE.bless.length;i++){const B_=BLESS.find(x=>x.k===SAVE.bless[i]);if(!B_)continue;const x=120+i*14;rect(x,8,12,14,PAL.ink);rect(x+1,9,10,12,RARC[B_.r]);rect(x+4,12,4,6,"#fff")}txt("祝福",120+SAVE.bless.length*14+4,9,{c:PAL.ivory})}
 [["海图",VW-118],["装备",VW-58]].forEach(([s,x])=>{panel(x,6,50,16,PAL.ivory);txt(s,x+25,8,{c:PAL.ink,align:"center",shadow:false})});
 if(!TOUCH.on)txt("方向键开船 · Z 登陆 · E 海图 · Q 装备",VW/2,VH-14,{c:"rgba(243,234,214,.75)",align:"center"});
 if(S_.over)seaOver();
 if(S_.hb)harborDraw();
 if(MAP.ask)askCard();
 dlgDraw();
 if(T2.t>0){g.font=`12px ${FONT}`;const w=Math.max(200,Math.ceil(g.measureText(T2.s).width)+24);panel(VW/2-w/2,VH-48,w,18,PAL.ink,PAL.ivory);txt(T2.s,VW/2,VH-45,{c:PAL.ivory,align:"center",shadow:false})}}
function bubbleW(x,y,s){g.font=`12px ${FONT}`;const w=Math.ceil(g.measureText(s).width)+10;rect(x-w/2-1,y-1,w+2,16,PAL.ink);rect(x-w/2,y,w,14,"#fff");g.fillStyle=PAL.ink;g.beginPath();g.moveTo(x-3,y+15);g.lineTo(x,y+19);g.lineTo(x+3,y+15);g.fill();txt(s,x,y+1,{c:PAL.red,align:"center",shadow:false})}

/* 每座岛自己会动的东西 */
function isleFx(s){const t=OC.t,c=SAVE.cleared;
 if(s.k==="ink"&&!c.ink){for(let i=0;i<4;i++){g.globalAlpha=.55;circ(s.x-30+i*20+Math.sin(t+i)*4,s.y-70+Math.sin(t*.7+i)*3,16,"#2b2f38")}g.globalAlpha=1;if(Math.sin(t*3.1)>.97){g.strokeStyle="#fff7c4";g.lineWidth=1.4;g.beginPath();g.moveTo(s.x-6,s.y-62);g.lineTo(s.x+2,s.y-48);g.lineTo(s.x-4,s.y-40);g.lineTo(s.x+4,s.y-26);g.stroke()}}
 if(s.k==="rock"&&!c.rock){for(let i=0;i<9;i++){g.globalAlpha=.4;circ(s.x-70+i*18+Math.sin(t*.6+i)*6,s.y-10+Math.sin(t*.4+i*2)*14,26,"#e8eef2")}g.globalAlpha=1}
 if(s.k==="lava"||s.k==="forge"){const top=s.k==="lava"?{x:s.x,y:s.y-26}:{x:s.x,y:s.y-55};for(let i=0;i<5;i++){const k=((t*.35+i/5)%1);g.globalAlpha=(1-k)*.5;circ(top.x+Math.sin(k*5+i)*6+k*18,top.y-k*60,5+k*14,k<.2?"#ffb04a":"#5a5058")}g.globalAlpha=1;g.globalAlpha=.25+.15*Math.sin(t*3);circ(top.x,top.y+4,10,"#ff8a3a");g.globalAlpha=1}
 if(s.k==="snow"||s.k==="icedrag"||s.k==="rg3"||s.k==="harbor2"){for(let i=0;i<10;i++){const x=s.x-s.w/2+((i*37+t*8)%s.w),y=s.y-s.h/2+((i*53+t*16)%s.h);rect(x,y,1,1,"#fff")}}
 if(s.k==="icedrag"&&!c.icedrag){g.globalAlpha=.18+.1*Math.sin(t*2);circ(s.x+6,s.y-20,26,"#bfe4ff");g.globalAlpha=1}
 if(s.k==="harbor1"){const a=t*1.3;g.globalAlpha=.18;g.fillStyle="#fff7c4";g.beginPath();g.moveTo(s.x-27+176-105,s.y-70+40-37);g.lineTo(s.x+71+Math.cos(a)*80,s.y-34+Math.sin(a)*30);g.lineTo(s.x+71+Math.cos(a+.25)*80,s.y-34+Math.sin(a+.25)*30);g.fill();g.globalAlpha=1}
 if(s.k==="tut"&&!c.tut&&Math.sin(t*4)>0){g.globalAlpha=.4;circ(s.x+2,s.y-6,10+Math.sin(t*4)*2,"#fff3c4");g.globalAlpha=1}
 if(s.stage&&c[s.stage]&&!s.type){const fx=s.x+s.rx*.6,fy=s.y-s.ry*.5;rect(fx,fy-18,2,18,PAL.ink);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(fx+2,fy-19);g.lineTo(fx+14+Math.sin(t*5),fy-14);g.lineTo(fx+2,fy-9);g.fill();g.fillStyle=PAL.red;g.beginPath();g.moveTo(fx+2,fy-18);g.lineTo(fx+12+Math.sin(t*5),fy-14);g.lineTo(fx+2,fy-10);g.fill()}}

/* 海图（全图） */
function seaOver(){rect(0,0,VW,VH,"#1d1a22");const s=Math.min((VW-20)/OC.W,(VH-40)/OC.H),w=OC.W*s,h=OC.H*s,ox=(VW-w)/2,oy=26;
 rect(ox-4,oy-4,w+8,h+8,"#8a5a3a");rect(ox-2,oy-2,w+4,h+4,PAL.ink);rect(ox,oy,w,h,"#2a6a78");rect(ox+CH2X*s,oy,w-CH2X*s,h,ch2Open()?"#2a537a":"#2a3040");
 g.imageSmoothingEnabled=true;for(const q of SISL){const im=SP["isle_"+q.img];if(!im)continue;const W_=(q.w+q.pad*2)*s,H_=(q.h+q.pad*2)*s;g.globalAlpha=q.lock||(q.ch===2&&!ch2Open())?.35:1;g.drawImage(im,ox+q.x*s-W_/2,oy+q.y*s-H_/2,W_,H_)}g.globalAlpha=1;g.imageSmoothingEnabled=false;
 g.strokeStyle="rgba(243,234,214,.35)";g.lineWidth=1;g.beginPath();g.arc(ox+BAY.x*s,oy+BAY.y*s,BAY.r*s,0,6.283);g.stroke();
 for(const b of BARRELS)if(!SAVE.found[BK(b)]&&(b.ch===1||ch2Open()))rect(ox+b.x*s-1,oy+b.y*s-1,2,2,"#c89a5a");
 for(const q of SISL){if(q.lock)continue;const x=ox+q.x*s,y=oy+q.y*s+q.ry*s+2;const done=q.stage&&SAVE.cleared[q.stage];txt(q.n,x,y,{c:done?PAL.gold:q.ch===2&&!ch2Open()?"#6b6a78":PAL.ivory,align:"center"})}
 if(!SAVE.cleared.sea){circ(ox+CAPT.x*s,oy+CAPT.y*s,3,PAL.red)}
 txt("奶蛙大海 · 海图",VW/2,6,{c:PAL.gold,align:"center",size:12});
 const px=ox+OC.x*s,py=oy+OC.y*s;if(Math.sin(G.t*8)>-.3){circ(px,py,4,PAL.ink);circ(px,py,3,PAL.gold)}
 const n1=BARRELS.filter(b=>b.ch===1),n2=BARRELS.filter(b=>b.ch===2);txt(`木桶  奶黄 ${n1.filter(b=>SAVE.found[BK(b)]).length}/${n1.length} · 冰火 ${n2.filter(b=>SAVE.found[BK(b)]).length}/${n2.length}`,ox+4,oy+h-14,{c:PAL.gold});
 txt("点一下 / 按 Z 回到海上",VW/2,VH-12,{c:PAL.mist,align:"center"})}

/* 安迪在海上的台词 */
{const _nt=npcTalk;npcTalk=function(k){if(k!=="andi"||MAP.isle==="isle2")return _nt.apply(this,arguments);const c=SAVE.cleared;SAVE.talked.andi=1;saveMeta();
 const L=!c.tut?["新手岛就在旁边，去那儿我教你怎么打！"]
  :!c.sea?["出海口被奶蛙船长的海盗船堵着。","他扔帽子的时候：贴着地飞就跳，齐着头飞就蹲。","打赢他，整片大海就是我们的了！"]
  :!c.ink?["外面的海好大！","北边那座一直打雷的山，是雷霆奶蛙的水墨山。","海上漂着的木桶别忘了捞，里面有奶蛙币。"]
  :!c.rock?["雾山岛的雾散了！","岩甲守卫会把铠甲甩掉，甩掉之后跳得特别高——看地上的影子躲。"]
  :!c.cup?["听说北边的宝藏岛上立着一只大茶杯……","那是茶杯精的家。他是奶黄海域最强的。"]
  :!ch2Open()?["东边的风暴墙好像变薄了……"]:["奶黄海域都太平了！","往东开，穿过散掉的风暴墙，就是冰火海域。"];
 talk("安迪",SP.npc_andi,L,()=>vox("andi",.8))}}
try{seaInit()}catch(e){console.warn(e)}
