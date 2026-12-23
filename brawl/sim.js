/* ===================== 奶蛙大乱斗 · 战斗核心（纯逻辑，60 帧定步长，可复现） =====================
   坐标：x 向右，y 向上，1 只奶蛙约 2.2 高。角度用度数，0=正前方，90=正上方，按朝向翻转 */
(function(G){
/* 只用加减乘除和开方，任何手机、浏览器算出来都一字不差（联机同步靠这个；系统自带的 sin/cos 各家末位不同） */
const PI=Math.PI,atn=x=>{for(let i=0;i<3;i++)x=x/(1+Math.sqrt(1+x*x));const q=x*x;return 8*x*(1-q*(1/3-q*(1/5-q*(1/7-q*(1/9-q/11)))))};
const M={PI,abs:Math.abs,floor:Math.floor,max:Math.max,min:Math.min,round:Math.round,hypot:(a,b)=>Math.sqrt(a*a+b*b),
 sin(x){x-=2*PI*Math.floor(x/(2*PI)+.5);if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110*(1-q/156*(1-q/210)))))))},cos(x){return M.sin(x+PI/2)},
 atan2(y,x){if(x===0)return y>0?PI/2:y<0?-PI/2:0;const a=atn(y/x);return x>0?a:y>=0?a+PI:a-PI}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sg=x=>x<0?-1:1,D2R=M.PI/180;
/* 场地：主台 + 平台（单向）；bl 是出界线 */
const STAGES={
 pond:{n:"深海神殿",main:[-9,9],pl:[[-6.4,-2.7,2.9],[2.7,6.4,2.9],[-1.9,1.9,5.6]],bl:{l:-18,r:18,t:14.5,b:-9}},
 castle:{n:"血月古堡",main:[-8.4,8.4],pl:[[-5.6,-1.8,2.8],[1.8,5.6,2.8]],bl:{l:-17.5,r:17.5,t:14,b:-9}},
 sky:{n:"云上石台",main:[-7.6,7.6],pl:[[-2.1,2.1,3.1,1]],bl:{l:-17,r:17,t:14,b:-9}},
 lava:{n:"熔岩火口",main:[-9.6,9.6],pl:[[-7.8,-4.4,2.7],[4.4,7.8,2.7],[-2,2,4.3]],bl:{l:-18.5,r:18.5,t:14.5,b:-9}},
 ice:{n:"极光冰原",main:[-8.8,8.8],pl:[[-6,-2.4,3],[2.4,6,3]],bl:{l:-18,r:18,t:14,b:-9},slip:1},
 gate:{n:"魔王之门",main:[-10,10],pl:[],bl:{l:-19,r:19,t:15,b:-9}},
 gears:{n:"沙海齿轮",main:[-9.2,9.2],pl:[[-7.4,-3.6,2.7],[3.6,7.4,2.7],[-1.9,1.9,5.2]],bl:{l:-18,r:18,t:14.5,b:-9}},
 tea:{n:"奶茶工厂",main:[-8.8,8.8],pl:[[-6.8,-2.9,3],[2.9,6.8,3]],bl:{l:-18,r:18,t:14,b:-9}},
 void:{n:"虚空裂隙",main:[-8,8],pl:[[-5.6,-2.1,2.8],[2.1,5.6,2.8],[-1.8,1.8,5.5]],bl:{l:-17.5,r:17.5,t:14.5,b:-9}}};
/* 普通招式帧数据：t 总帧，h:[开始,结束,x,y,半径,伤害,角度,基础击飞,成长,{选项}] */
const BASE={
 jab:{t:17,h:[[4,6,1.0,1.2,.55,3,70,18,.2]],an:"p1",nx:"jab2"},jab2:{t:17,h:[[4,6,1.1,1.2,.55,3,70,18,.2]],an:"p2",nx:"jab3"},jab3:{t:32,h:[[6,9,1.35,1.2,.7,5,42,48,.75]],an:"kick"},
 ft:{t:27,h:[[7,10,1.4,1.1,.62,9,38,26,.95]],an:"kick"},ut:{t:27,h:[[6,11,.25,2.35,.85,7,88,42,.95]],an:"up"},dt:{t:21,h:[[5,8,1.25,.35,.55,6,72,36,.7]],an:"low"},
 da:{t:36,h:[[7,15,.9,1.0,.75,9,52,62,.6]],an:"ram",v:.17},
 fs:{t:47,h:[[16,19,1.65,1.15,.9,15.5,40,30,1.04]],an:"sf",ch:9},us:{t:45,h:[[12,18,.2,2.55,1.05,14,86,32,.98]],an:"su",ch:7},ds:{t:43,h:[[9,12,1.25,.4,.8,12,30,34,.92],[14,17,-1.25,.4,.8,12,150,34,.92]],an:"sd",ch:5},
 na:{t:36,h:[[5,18,0,1.15,1.1,8,48,28,.82]],an:"spin",l:7},fa:{t:36,h:[[9,13,1.2,1.05,.85,11,42,26,.95]],an:"chop",l:11},ba:{t:34,h:[[8,12,-1.25,1.15,.8,12,142,28,1.0]],an:"bk",l:11},ua:{t:32,h:[[6,12,0,2.4,.9,9,80,26,.95]],an:"flip",l:9},dain:0,
 dn:{t:42,h:[[13,18,0,-.05,.8,12,275,24,.78]],an:"stomp",l:16},
 gr:{t:33,h:[[7,10,1.15,1.15,.62,0,0,0,0,{grab:1}]],an:"grab"},
 bat:{t:40,h:[[14,18,1.7,1.2,1.0,18,40,58,1.06]],an:"sf"},gu:{t:34,h:[[14,20,1.0,.9,.9,8,45,50,.5]],an:"ram"}};
/* 技能 + 大招。mv(F,f,S) 每帧移动；on:{帧:函数} */
const pj=(S,F,o)=>S.pr.push(Object.assign({id:S.uid++,ow:F.i,tm:F.tm,x:F.x+F.d*1.1,y:F.y+1.2,vx:0,vy:0,g:0,r:.35,d:5,a:40,b:20,k:.4,life:70,hit:{}},o));
const rise=(v,vx,a=6,b=22)=>(F,f)=>{if(f===a){F.vy=v;F.vx=F.inx*vx+F.d*vx*.25;F.gr=0}if(f>a&&f<b){F.vy=v*(1-(f-a)/(b-a))+.05;F.vx=clamp(F.vx+F.inx*.012,-vx,vx)}if(f<a)F.vy=M.max(F.vy,-.04)};
const dash=(v,a,b)=>(F,f)=>{if(f>=a&&f<b){F.vx=F.d*v;F.vy=M.max(F.vy,-.02)}else if(f>=b)F.vx*=.82;else if(!F.gr)F.vy=M.max(F.vy,-.04)};
const CH={
 naiwa:{n:"奶蛙",tag:"全能",w:100,run:.165,air:.12,g:.0165,fall:.265,jv:.392,dj:.375,sz:1,pw:1.04,hp:1.04,
  nb:{n:"奶弹",t:34,an:"throw",on:{12:(F,S)=>pj(S,F,{k2:"milk",vx:F.d*.24,vy:.06,g:.007,bo:2,d:6,r:.36,life:80})}},
  sb:{n:"蛙跳冲撞",t:44,an:"ram",mv:dash(.36,12,26),h:[[12,26,.8,1.1,.85,11,45,48,.68]]},
  ub:{n:"呱呱升空",t:40,an:"su",hl:1,mv:rise(.47,.13),h:[[6,14,.3,1.9,.95,8,80,48,.6]]},
  db:{n:"大肚弹",t:40,an:"belly",rf:[5,24],h:[[6,16,0,1.1,1.45,9,60,46,.7]]},
  fin:"beam",fn:"奶爆光波"},
 kungfu:{n:"功夫奶蛙",tag:"连招",w:94,run:.18,air:.125,g:.018,fall:.285,jv:.405,dj:.385,sz:.98,pw:.94,hp:1.09,
  nb:{n:"气功波",t:40,an:"palm",hold:55,on:{14:(F,S)=>{const c=F.chg/55;pj(S,F,{k2:"chi",vx:F.d*(.2+c*.14),d:5+c*15,r:.36+c*.5,b:20+c*20,k:.4+c*.5,life:75})}}},
  sb:{n:"连环踢",t:46,an:"kick",mv:dash(.24,8,30),h:[[8,12,1.1,1.1,.7,2.5,30,14,.05],[14,18,1.1,1.1,.7,2.5,30,14,.05],[20,24,1.1,1.1,.7,2.5,30,14,.05],[28,31,1.3,1.2,.85,6,42,46,.8]]},
  ub:{n:"升蛙拳",t:44,an:"up",hl:1,inv:[3,9],mv:rise(.46,.1,5,20),h:[[4,8,.6,1.4,.8,12,78,50,.72],[9,18,.3,2.1,.8,5,75,34,.5]]},
  db:{n:"太极",t:46,an:"palm",ctr:[5,28],cd:1.3},
  fin:"rush",fn:"千蛙拳"},
 coco:{n:"角斗士奶蛙",tag:"重量",w:131,run:.152,air:.1,g:.019,fall:.3,jv:.39,dj:.355,sz:1.2,pw:1.17,hp:.94,
  nb:{n:"投石",t:42,an:"throw",on:{16:(F,S)=>pj(S,F,{k2:"mud",vx:F.d*.17,vy:.27,g:.0125,d:9,r:.52,b:34,k:.55,a:60,life:120,slow:90})}},
  sb:{n:"蛮牛冲",t:58,an:"ram",arm:[12,36],mv:dash(.27,16,38),h:[[16,38,1.0,1.1,1.0,15,42,44,.8]]},
  ub:{n:"火箭屁股",t:50,an:"stomp",hl:1,mv:rise(.5,.1,12,34),h:[[12,22,0,.2,1.1,13,75,46,.75]]},
  db:{n:"泰山压顶",t:66,an:"slam",arm:[8,40],mv:(F,f)=>{if(f===10){F.vy=.34;F.gr=0}if(f>24&&!F.gr)F.vy=-.62;if(f>24&&F.gr&&!F.slm){F.slm=1}if(f===2)F.slm=0},h:[[22,48,0,.3,1.25,14,65,42,.82],[25,34,1.9,.3,.8,9,70,44,.5,{gnd:1}],[25,34,-1.9,.3,.8,9,110,44,.5,{gnd:1}]]},
  fin:"giant",fn:"天降角斗士"},
 mint:{n:"吸血鬼奶蛙",tag:"敏捷",w:80,run:.205,air:.14,g:.0155,fall:.25,jv:.4,dj:.4,sz:.9,pw:.86,hp:1.2,
  nb:{n:"三只小蝙蝠",t:28,an:"throw",on:{8:(F,S)=>{for(const a of[-.05,.01,.07])pj(S,F,{k2:"leaf",vx:F.d*.34,vy:a,d:2.6,r:.26,b:12,k:.15,life:34})}}},
  sb:{n:"化身俯冲",t:46,an:"ram",mv:dash(.33,8,30),h:[[8,30,0,.8,.8,8,62,46,.6]]},
  ub:{n:"斗篷旋风",t:48,an:"spin",hl:1,mv:rise(.42,.16,5,30),h:[[6,28,0,1.1,1.15,2,85,30,.05,{rh:5}],[29,32,0,1.4,1.3,5,80,50,.7]]},
  db:{n:"血晶地雷",t:32,an:"low",on:{12:(F,S)=>{const o=S.pr.filter(p=>p.k2==="mine"&&p.ow===F.i);if(o.length>1)o[0].life=0;pj(S,F,{k2:"mine",x:F.x,y:F.y+.4,g:.02,st:1,arm:36,d:12,r:.42,b:46,k:.7,a:80,life:900})}}},
  fin:"army",fn:"百鬼夜行"},
 ninja:{n:"影子刺客",tag:"诡术",w:88,run:.19,air:.13,g:.0185,fall:.3,jv:.41,dj:.39,sz:.95,pw:.97,hp:1.08,
  nb:{n:"手里剑",t:22,an:"throw",on:{7:(F,S)=>pj(S,F,{k2:"star",vx:F.d*.42,d:3.6,r:.26,b:10,k:.15,life:44})}},
  sb:{n:"影袭",t:42,an:"slash",inv:[10,15],mv:(F,f,S)=>{if(f===12){F.fx.push(["puff",F.x,F.y+1]);F.x+=F.d*4.1;F.vx=0;S.lim(F)}if(f<18)F.vy=M.max(F.vy,-.02)},h:[[13,17,-1.6,1.1,1.0,6,50,30,.6],[13,18,.6,1.1,1.05,10,45,34,.88]]},
  ub:{n:"瞬影",t:36,an:"ball",hl:1,inv:[8,18],mv:(F,f,S)=>{if(f<12)F.vy=M.max(F.vy,-.01);if(f===12){F.fx.push(["puff",F.x,F.y+1]);const l=M.hypot(F.inx,F.iny),a=l>.3?M.atan2(F.iny,F.inx):M.PI/2;F.x+=M.cos(a)*5;F.y+=M.sin(a)*5.2;F.gr=0;F.vy=.12;F.vx=M.cos(a)*.08;S.lim(F)}},h:[[13,17,0,1.1,1.1,8,60,40,.7]]},
  db:{n:"替身术",t:46,an:"palm",ctr:[4,30],cd:1.2,tp:1},
  fin:"slash",fn:"百影斩"},
 ice:{n:"霜晶奶蛙",tag:"控场",w:106,run:.162,air:.115,g:.016,fall:.26,jv:.388,dj:.37,sz:1.02,pw:1.02,hp:1.04,
  nb:{n:"冰锥",t:40,an:"palm",on:{14:(F,S)=>pj(S,F,{k2:"ice",vx:F.d*.27,d:6,r:.36,b:10,k:.1,fz:34,life:60})}},
  sb:{n:"冰面滑铲",t:48,an:"low",mv:dash(.31,10,32),h:[[10,32,.8,.5,.75,10,72,46,.66]]},
  ub:{n:"冰柱",t:42,an:"su",hl:1,mv:rise(.49,.11,8,24),on:{8:(F,S)=>pj(S,F,{k2:"pil",x:F.x,y:F.y+.6,d:9,r:1.0,b:46,k:.6,a:85,life:16,pc:1})}},
  db:{n:"暴风雪",t:56,an:"spin",h:[[12,44,0,1.1,2.1,1.7,70,16,.03,{rh:6}],[46,49,0,1.1,2.3,6,50,46,.75]]},
  fin:"bliz",fn:"冰封世界"},
 kn:{n:"骑士奶蛙",tag:"长剑",w:110,run:.162,air:.115,g:.0175,fall:.285,jv:.39,dj:.372,sz:1.03,pw:1.04,hp:1.03,
  mo:{ft:{t:29,h:[[8,11,1.75,1.15,.72,9,38,26,.92]],an:"slash"},fs:{t:49,h:[[17,20,2.0,1.15,1.0,15,40,30,1.02]],an:"slash",ch:9},fa:{t:37,h:[[9,13,1.55,1.05,.92,10.5,42,26,.93]],an:"slash",l:12}},
  nb:{n:"剑气",t:42,an:"slash",on:{14:(F,S)=>pj(S,F,{k2:"wave",vx:F.d*.27,d:7,r:.62,b:22,k:.5,life:42})}},
  sb:{n:"冲锋刺",t:50,an:"slash",mv:dash(.32,13,26),h:[[13,27,1.5,1.1,.8,12,42,42,.76]]},
  ub:{n:"旋剑升空",t:46,an:"spin",hl:1,mv:rise(.475,.11,6,26),h:[[6,22,0,1.3,1.5,2.2,84,30,.05,{rh:5}],[24,28,0,1.9,1.5,6,80,46,.76]]},
  db:{n:"举盾反击",t:48,an:"palm",ctr:[4,30],cd:1.3},
  fin:"slash",fn:"圣剑百斩"},
 mg:{n:"魔法师奶蛙",tag:"远程",w:104,run:.17,air:.125,g:.0155,fall:.25,jv:.4,dj:.39,sz:.99,pw:1.07,hp:1.08,
  nb:{n:"大火球",t:42,an:"throw",hold:55,on:{14:(F,S)=>{const c=F.chg/55;pj(S,F,{k2:"orb",vx:F.d*(.19+c*.1),d:5.5+c*14,r:.36+c*.46,b:22+c*20,k:.42+c*.46,life:80})}}},
  sb:{n:"追踪冰星",t:40,an:"palm",on:{12:(F,S)=>pj(S,F,{k2:"ice",vx:F.d*.15,vy:.05,d:7,r:.36,b:26,k:.42,a:55,life:110,hm:.006})}},
  ub:{n:"扫帚飞天",t:44,an:"ram",hl:1,mv:rise(.5,.15,6,28),h:[[8,24,.4,1.4,1.05,8,72,44,.6]]},
  db:{n:"引雷",t:52,an:"su",on:{22:(F,S)=>pj(S,F,{k2:"bolt",x:F.x+F.d*3.4,y:F.y+1.6,d:13,r:1.0,b:38,k:.8,a:84,life:16,pc:1,h2:2.4})}},
  fin:"meteor",fn:"流星雨"},
 king:{n:"奶蛙大魔王",tag:"霸道",w:118,run:.15,air:.115,g:.0175,fall:.285,jv:.4,dj:.375,sz:1.14,pw:1.13,hp:.97,
  nb:{n:"暗影球",t:44,an:"palm",on:{16:(F,S)=>pj(S,F,{k2:"dark",vx:F.d*.13,d:10,r:.55,b:26,k:.7,life:130,hm:.0042})}},
  sb:{n:"斗篷突刺",t:50,an:"slash",mv:dash(.38,16,26),h:[[16,27,1.1,1.1,1.0,14,40,38,.88]]},
  ub:{n:"恶魔之翼",t:46,an:"su",hl:1,mv:rise(.48,.13,7,28),h:[[8,24,0,1.6,1.2,2.4,85,28,.06,{rh:5}],[26,29,0,2,1.2,6,78,46,.8]]},
  db:{n:"地狱火柱",t:54,an:"slam",on:{20:(F,S)=>pj(S,F,{k2:"fire",x:F.x+F.d*3.2,y:F.y+1.6,d:14,r:1.15,b:38,k:.85,a:86,life:20,pc:1,h2:2.2})}},
  fin:"meteor",fn:"魔王降临"},
 hat:{n:"礼帽先生",tag:"魔术",w:106,run:.178,air:.128,g:.0165,fall:.265,jv:.4,dj:.385,sz:1.05,pw:1.09,hp:1.08,
  nb:{n:"飞牌",t:38,an:"palm",hold:50,on:{14:(F,S)=>{const c=F.chg/50;pj(S,F,{k2:"card",vx:F.d*(.36+c*.22),vy:.03,g:.0016,d:5+c*13,r:.32,b:16+c*26,k:.35+c*.55,life:60})}}},
  sb:{n:"后跳甩牌",t:42,an:"throw",inv:[4,12],mv:(F,f)=>{if(f===4){F.vx=-F.d*.24;F.vy=.17;F.gr=0}},on:{12:(F,S)=>{for(const a of[-.10,-.02,.06])pj(S,F,{k2:"card",vx:F.d*.36,vy:a,g:.002,d:4.2,r:.28,b:16,k:.3,life:42})}}},
  ub:{n:"礼帽火箭",t:44,an:"su",hl:1,mv:rise(.5,.13,8,26),h:[[8,16,0,.3,1.25,9,70,44,.62]],on:{8:(F,S)=>pj(S,F,{k2:"card",x:F.x,vx:0,vy:-.4,d:6,r:.4,b:30,k:.4,a:60,life:14})}},
  db:{n:"天降扑克",t:50,an:"up",on:{16:(F,S)=>{for(let i=0;i<5;i++)pj(S,F,{k2:"card",x:F.x+F.d*(2.2+i*.85),y:F.y+7+i*.9,vx:F.d*.03,vy:-.34,d:4.4,r:.34,b:24,k:.36,a:78,life:44})}}},
  fin:"rain",fn:"满堂彩"},
 ar:{n:"神射手奶蛙",tag:"狙击",w:96,run:.176,air:.128,g:.0165,fall:.265,jv:.4,dj:.385,sz:1,pw:1.0,hp:1.06,
  nb:{n:"满弓箭",t:38,an:"palm",hold:50,on:{14:(F,S)=>{const c=F.chg/50;pj(S,F,{k2:"arw",vx:F.d*(.36+c*.22),vy:.03,g:.0016,d:5+c*13,r:.32,b:16+c*26,k:.35+c*.55,life:60})}}},
  sb:{n:"滑步连射",t:44,an:"throw",mv:dash(.2,4,16),on:{12:(F,S)=>pj(S,F,{k2:"arw",vx:F.d*.42,d:4.5,r:.3,b:14,k:.25,life:42}),20:(F,S)=>pj(S,F,{k2:"arw",vx:F.d*.42,vy:.03,d:6,r:.3,b:26,k:.5,life:42})}},
  ub:{n:"爆炸箭升空",t:44,an:"su",hl:1,mv:rise(.5,.13,8,26),h:[[8,16,0,.3,1.25,9,70,44,.62]]},
  db:{n:"天降箭雨",t:50,an:"up",on:{16:(F,S)=>{for(let i=0;i<5;i++)pj(S,F,{k2:"arw",x:F.x+F.d*(2.2+i*.85),y:F.y+7+i*.9,vx:F.d*.03,vy:-.34,d:4.4,r:.34,b:24,k:.36,a:78,life:44})}}},
  fin:"rain",fn:"万箭齐发"},
 sh:{n:"盾卫奶蛙",tag:"铁壁",w:122,run:.152,air:.105,g:.0185,fall:.29,jv:.39,dj:.36,sz:1.08,pw:1.07,hp:.96,
  nb:{n:"飞盾",t:40,an:"throw",on:{13:(F,S)=>pj(S,F,{k2:"shl",vx:F.d*.34,d:8,r:.52,b:30,k:.5,life:44,pc:1})}},
  sb:{n:"盾牌冲锋",t:52,an:"ram",arm:[8,32],mv:dash(.3,12,32),h:[[12,32,1.0,1.1,1.0,13,45,44,.78]]},
  ub:{n:"顶盾升空",t:46,an:"su",hl:1,arm:[4,16],mv:rise(.48,.11,8,28),h:[[8,24,.1,2.0,1.1,10,82,46,.66]]},
  db:{n:"铜墙铁壁",t:46,an:"palm",ctr:[3,32],cd:1.45},
  fin:"giant",fn:"泰山盾"},
 gen:{n:"赤纹将军",tag:"猛攻",w:108,run:.172,air:.12,g:.0178,fall:.285,jv:.4,dj:.375,sz:1.06,pw:1.05,hp:.98,
  nb:{n:"赤纹掌",t:42,an:"palm",on:{14:(F,S)=>pj(S,F,{k2:"orb",vx:F.d*.22,d:9,r:.5,b:28,k:.55,life:26})}},
  sb:{n:"冲阵",t:50,an:"ram",arm:[10,20],mv:dash(.38,12,28),h:[[12,28,.9,1.1,.9,11,42,40,.74]]},
  ub:{n:"冲天炮",t:44,an:"up",hl:1,mv:rise(.49,.12,5,24),h:[[5,10,.5,1.5,.9,9,80,44,.6],[11,22,.2,2.1,.85,6,76,38,.6]]},
  db:{n:"震地",t:52,an:"slam",h:[[18,24,0,.4,1.9,14,72,44,.78]],on:{18:(F,S)=>{for(const d of[-1,1])pj(S,F,{k2:"fire",x:F.x+d*2.6,y:F.y+1.4,d:6,r:.8,b:30,k:.5,a:80,life:14,pc:1,h2:1.8})}}},
  fin:"rush",fn:"百裂赤纹拳"},
 bis:{n:"骸骨主教",tag:"召唤",w:107,run:.156,air:.118,g:.0158,fall:.255,jv:.395,dj:.385,sz:1.04,pw:1.08,hp:1.065,
  nb:{n:"幽魂",t:42,an:"palm",on:{14:(F,S)=>{const o=S.pr.filter(p=>p.k2==="dark"&&p.ow===F.i);if(o.length>1)o[0].life=0;pj(S,F,{k2:"dark",vx:F.d*.11,vy:.05,d:8,r:.44,b:26,k:.5,life:150,hm:.0055})}}},
  sb:{n:"骨翼滑翔",t:46,an:"ram",mv:dash(.32,10,30),h:[[10,30,.6,1.1,.95,11,48,44,.72]]},
  ub:{n:"白骨升天",t:44,an:"su",hl:1,mv:rise(.5,.13,7,27),h:[[7,24,0,1.4,1.15,2.3,84,28,.05,{rh:5}],[25,28,0,1.9,1.2,6,80,46,.76]]},
  db:{n:"地刺",t:50,an:"low",on:{14:(F,S)=>pj(S,F,{k2:"bone",x:F.x+F.d*1.9,y:F.y+.6,d:7,r:.85,b:34,k:.5,a:84,life:16,pc:1}),20:(F,S)=>pj(S,F,{k2:"bone",x:F.x+F.d*3.9,y:F.y+.6,d:9,r:.95,b:40,k:.6,a:82,life:16,pc:1})}},
  fin:"army",fn:"骸骨大军"},
 rb:{n:"彩虹奶蛙",tag:"弹力",w:109,run:.168,air:.135,g:.015,fall:.245,jv:.41,dj:.41,sz:1.05,pw:1.095,hp:1.085,
  nb:{n:"彩虹弹",t:36,an:"throw",on:{12:(F,S)=>pj(S,F,{k2:"rbw",vx:F.d*.21,vy:.1,g:.009,bo:4,d:7.5,r:.46,b:22,k:.45,life:120})}},
  sb:{n:"滚滚彩虹",t:46,an:"ball",mv:dash(.33,8,30),h:[[8,30,0,1.0,1.05,11,52,44,.7]]},
  ub:{n:"彩虹桥",t:46,an:"spin",hl:1,mv:rise(.52,.14,6,28),h:[[6,24,0,1.3,1.25,2,84,28,.05,{rh:5}],[26,29,0,1.8,1.3,6,78,46,.74]]},
  db:{n:"泡泡陷阱",t:32,an:"low",on:{12:(F,S)=>{const o=S.pr.filter(p=>p.k2==="rbw"&&p.st&&p.ow===F.i);if(o.length>1)o[0].life=0;pj(S,F,{k2:"rbw",x:F.x+F.d*.8,y:F.y+1,g:0,st:1,arm:24,d:10,r:.62,b:44,k:.62,a:80,life:700})}}},
  fin:"beam",fn:"彩虹炮"}};
const ITEMS=["milk","bomb","bat","gold"];
function mk(i,k,o){const c=CH[k];return{i,k,c,tm:o.tm==null?i:o.tm,cpu:o.cpu||0,boss:o.boss||0,x:0,y:0,vx:0,vy:0,d:1,dmg:0,st:o.st,s:"spawn",f:0,gr:0,jp:2,sh:50,inv:0,hl:0,hs:0,mvk:null,m:null,chg:0,hit:{},inx:0,iny:0,pi:{},edge:{},buf:{},ad:1,ubu:0,lg:0,lgc:0,it:null,fin:0,by:-1,slow:0,fx:[],ko:0,cc:0,fall:0,dg:0,gb:-1,hb:null,lastJ:0,tb:0,combo:0,cds:{nb:0,sb:0,db:0,ub:0},nct:0,stale:[],ai:{t:0},rk:0}}
function create(o){const S={o,stage:STAGES[o.stage],sk:o.stage,f:0,uid:1,seed:o.seed||12345,F:[],pr:[],it:[],ev:[],over:0,ovf:0,tm:o.time||0,frz:0,finA:null,go:o.go==null?150:o.go};
 S.rnd=()=>{S.seed=(S.seed*1664525+1013904223)%4294967296;return S.seed/4294967296};S.lim=F=>{};o.p.forEach((p,i)=>{const f=mk(i,p.k,{...p,st:o.stock||3});f.x=o.p.length===2?[-5,5][i]:[-6,6,-2.2,2.2][i];f.y=0;f.d=f.x<0?1:-1;f.sty=p.sty||null;f.nm=p.nm||"";f.gr=1;f.s="idle";f.sz=f.c.sz*(p.boss?1.7:p.mini?.74:1);f.w=f.c.w*(p.boss?2.5:p.mini?.52:1);f.pm=p.boss?1.12:p.mini?.36:p.all||1;S.F.push(f)});S.pl=S.stage.pl.map(p=>({a:p[0],b:p[1],y:p[2],mv:p[3]||0,dx:0}));return S}
const ev=(S,t,o)=>S.ev.push(Object.assign({t},o));
const set=(F,s)=>{F.s=s;F.f=0};
function kb(p,d,w,b,k){return((p/10+p*d/20)*200/(w+100)*1.4+18)*k+b}
/* 技能冷却（1.3.0，用户 12-22 22:52 要的），单位帧，出完招才开始数。
   原地 1.2 秒、左右 2 秒、往下 3.2 秒；能蓄力的和反击多等一会儿。「上技能」是保命回场的：空中永远能放，只有站在地上连按才要等 1.5 秒；大招不冷却 */
const CDT=(c,k)=>k==="nb"?(c.nb.hold?95:72):k==="sb"?120:k==="db"?(c.db.ctr?225:190):k==="ub"?90:0;
function atk(S,F,k,mv){F.mvk=k;F.m=mv||(F.c.mo&&F.c.mo[k])||BASE[k]||F.c[k];F.hit={};F.chg=0;F.chd=0;set(F,"atk");if(F.m.hl)F.ubu=1;if(F.c[k]&&F.c[k].n){F.cds[k]=CDT(F.c,k)}if(F.c[k]&&F.c[k].n)ev(S,"sp",{i:F.i,n:F.c[k].n})}
/* 出招速度按角色 hp（手速）缩放：帧推进量 */
function strike(S,A,T,h,src){/* h:{d,a,b,k,o,x,y,dir} */
 const o=h.o||{};if(T.inv>0||T.s==="dead"||T.s==="spawn"&&T.inv)return 0;if(T.s==="atk"&&T.m.inv&&T.f>=T.m.inv[0]&&T.f<=T.m.inv[1])return 0;
 let d=h.d;const cx=h.x,cy=h.y;
 if(T.s==="atk"&&T.m.ctr&&T.f>=T.m.ctr[0]&&T.f<=T.m.ctr[1]&&!o.fin){ev(S,"ctr",{i:T.i,x:T.x,y:T.y+1.2});T.inv=24;T.d=A?sg(A.x-T.x):T.d;if(T.m.tp&&A){T.x=A.x-sg(A.x-T.x)*-1.2;T.y=M.max(T.y,A.y);T.d=sg(A.x-T.x)||1}T.mvk="cta";T.m={t:30,h:[[4,8,1,1.2,1.4,clamp(d*T.m.cd,9,30),45,44,.85]],an:"sf"};T.hit={};set(T,"atk");S.frz=8;return 2}
 if(T.s==="shield"&&!o.grab&&!o.fin){T.sh-=d*1.05;T.hs=M.round(d*.8*.6+3);T.vx=(h.dir||1)*(.03+d*.006);const hl=M.round(d*.4+4);T.hl=hl;if(A&&!src)A.hl=hl;ev(S,"shield",{i:T.i,x:cx,y:cy,d});if(T.sh<=0)brk(S,T);return 2}
 if(o.grab){if(!T.gr&&T.s!=="idle"&&!T.gr)return 0;if(["held","down","ledge"].includes(T.s))return 0;set(A,"hold");A.gb=T.i;set(T,"held");T.gb=A.i;T.vx=T.vy=0;ev(S,"grab",{i:A.i,x:cx,y:cy});return 1}
 const arm=T.s==="atk"&&T.m.arm&&T.f>=T.m.arm[0]&&T.f<=T.m.arm[1]||T.boss&&d<11&&!o.fin;
 if(A){const k=A.mvk;const n=A.stale.filter(q=>q===k).length;if(!src||!o.fin)d*=[1,.9,.82,.76,.72][M.min(4,n)];d*=A.c.pw*A.pm;A.stale.push(k);if(A.stale.length>6)A.stale.shift()}
 T.dmg=M.min(999,T.dmg+d);let K=kb(T.dmg,d,T.w,h.b,h.k);if(A&&A.dmg>35)K*=1+M.min(1,(A.dmg-35)/115)*.1;
 const hl=o.rh?2:M.min(17,M.round((d*.5+4)*(K>150?1.25:1)));if(!o.nohl){T.hl=hl;if(A&&!src)A.hl=hl}
 if(A){T.by=A.i;T.byT=400;A.dg+=d;T.combo=T.hs>0||T.s==="stun"?T.combo+1:1}
 ev(S,"hit",{i:T.i,a:A?A.i:-1,x:cx,y:cy,d,K,arm:arm?1:0,k:h.kd||"",o});
 if(arm)return 1;
 if(T.s==="hold"&&T.gb>=0){const q=S.F[T.gb];if(q.s==="held")set(q,"air")}if(T.s==="held"&&A&&A.gb!==T.i){const q=S.F[T.gb];if(q.s==="hold")set(q,"idle")}
 if(h.fz&&T.s!=="frozen"){set(T,"frozen");T.hs=h.fz+M.round(T.dmg*.14);T.vx=T.vy=0;return 1}
 let a=h.a;if(a>260&&a<290&&T.gr)a=80;const dir=h.dir||1;let ang=a*D2R;let vx=M.cos(ang)*dir,vy=M.sin(ang);
 /* DI：推摇杆能把飞行角度掰最多 12 度 */
 const l=M.hypot(T.inx,T.iny);if(l>.3&&K>40){const cr=vx*T.iny-vy*T.inx;const t=clamp(cr,-1,1)*12*D2R,c=M.cos(t),s=M.sin(t);[vx,vy]=[vx*c-vy*s,vx*s+vy*c]}
 const sp=K*.0039;T.vx=vx*sp;T.vy=vy*sp;T.kx=vx*.0062;T.kv=1;T.hs=M.round(K*(K>90?.34:.4));T.tb=K>78?1:0;T.gr=T.vy<=0&&T.gr&&!T.tb?1:0;if(h.slow)T.slow=h.slow;
 if(T.fin&&d>9&&S.rnd()<.35){T.fin=0;S.it.push({id:S.uid++,k:"gold",x:T.x,y:T.y+2,vx:(S.rnd()-.5)*.1,vy:.2,hp:14,t:0,ow:-1})}
 if(T.it&&d>8&&S.rnd()<.4)drop(S,T);
 if(T.s==="ledge")T.lgc=30;set(T,"stun");T.ubu=0;T.ad=1;T.jp=M.max(T.jp,1);return 1}
function brk(S,T){T.sh=0;set(T,"break");T.hs=170-M.min(60,T.dmg*.3|0);T.vy=.22;T.gr=0;ev(S,"break",{i:T.i,x:T.x,y:T.y+1})}
function drop(S,F,thr){const k=F.it;F.it=null;if(!k)return;S.it.push({id:S.uid++,k:k.k,n:k.n,x:F.x+F.d*.8,y:F.y+1.4,vx:thr?thr[0]:F.d*.05,vy:thr?thr[1]:.1,t:0,ow:thr?F.i:-1,lit:k.k==="bomb"?1:0,fly:thr?1:0,hp:14})}
function boom(S,x,y,ow){ev(S,"boom",{x,y});const A=S.F[ow];for(const T of S.F)if(T.s!=="dead"&&M.hypot(T.x-x,T.y+1.1-y)<2.4+T.sz*.5)strike(S,null,T,{d:20,a:55,b:42,k:.86,x:T.x,y:T.y+1,dir:sg(T.x-x)},1),ow>=0&&(T.by=ow)}
/* 地面检测：站到主台或平台 */
function ground(S,F,oy){const m=S.stage.main,hw=.28;if(F.vy<=0&&F.x>m[0]-hw&&F.x<m[1]+hw&&oy>=-.001&&F.y<=0)return{y:0,m:1};if(F.vy<=0&&!(F.iny<-.6&&F.thr>0))for(const p of S.pl)if(F.x>p.a+p.dx-hw&&F.x<p.b+p.dx+hw&&oy>=p.y-.001&&F.y<=p.y)return{y:p.y,p};return null}
const free=F=>F.s==="idle"||F.s==="air";
/* 预输入时连方向一起记住：推着上按了技能，松手早了也照样是「上技能」 */
function act(S,F){const e=F.edge;if((e.a||e.b||e.h)&&M.abs(F.inx)<.18&&M.abs(F.iny)<.18&&(F.bx||F.by_)){const x=F.inx,y=F.iny;F.inx=F.bx;F.iny=F.by_;act0(S,F);F.inx=x;F.iny=y}else act0(S,F)}
function act0(S,F){const e=F.edge,I=F.pi,g=F.gr,ax=M.abs(F.inx);
 /* 先按跳再按攻：先跳起来，攻击留到空中出 */if(e.j&&F.jp>0&&(e.a||e.b||e.h)&&F.buf.j<M.max(F.buf.a||0,F.buf.b||0,F.buf.h||0)&&!(e.b&&F.iny>.55)){if(g)return set(F,"squat");F.jp--;F.vy=F.c.dj;F.vx=F.inx*F.c.air;F.ff=0;ev(S,"jump",{i:F.i,x:F.x,y:F.y,dj:1});F.djf=16;F.buf.j=0;return set(F,"air")}
 if(e.s&&g&&!e.a){if(ax>.6&&F.tap>0){F.d=-sg(F.inx);F.rd=sg(F.inx);return set(F,"roll")}if(F.iny<-.6)return set(F,"spot");return set(F,"shield")}
 if(I.s&&g&&!e.a&&F.s==="idle"&&!e.j&&!e.b&&!e.h)return set(F,"shield");
 if(e.s&&!g&&F.ad&&F.s==="air"){F.ad=0;set(F,"adodge");const l=M.hypot(F.inx,F.iny);if(l>.35){F.vx=F.inx/l*.2;F.vy=F.iny/l*.2}return}
 if(e.a&&I.s&&g)return atk(S,F,"gr");
 if(e.b){const k=F.fin?"fin":F.iny>.55?"ub":F.iny<-.55?"db":ax>.4?"sb":"nb";if(k==="fin"){F.fin=0;set(F,"final");F.inv=999;F.vx=F.vy=0;S.finA={i:F.i,f:0,k:F.c.fin};ev(S,"final",{i:F.i,n:F.c.fn});return}if(k==="ub"&&F.ubu)return;if(!(F.cds[k]>0)||k==="ub"&&!g){if(ax>.4)F.d=sg(F.inx);return atk(S,F,k)}/* 还在冷却：不出招，也不挡别的键 */if(F.cds[k]>9&&!(F.nct>0)){F.nct=16;ev(S,"nocd",{i:F.i,k})}e.b=0}
 if((e.a||e.h)&&F.it&&g&&!(I.s)){const k=F.it.k;if(k==="bat"){F.it.n--;atk(S,F,"bat");if(F.it.n<=0)F.it=null;return}drop(S,F,[F.d*(ax>.3?.34:.24),F.iny>.5?.38:.14]);atk(S,F,"thr",{t:22,h:[],an:"throw"});return}
 if(e.a||e.h){if(g){if(e.h){if(ax>.4)F.d=sg(F.inx);return atk(S,F,F.iny>.5?"us":F.iny<-.5?"ds":"fs")}if(M.abs(F.vx)>F.c.run*.8&&ax>.7)return atk(S,F,"da");if(F.iny>.5)return atk(S,F,"ut");if(F.iny<-.5)return atk(S,F,"dt");if(ax>.35){F.d=sg(F.inx);return atk(S,F,"ft")}return atk(S,F,"jab")}
  if(F.iny>.5&&F.iny>=ax*.8)return atk(S,F,"ua");if(F.iny<-.5&&-F.iny>=ax*.8)return atk(S,F,"dn");if(ax>.35)return atk(S,F,sg(F.inx)===F.d?"fa":"ba");return atk(S,F,e.h?"fa":"na")}
 if(e.j&&F.jp>0){if(g){set(F,"squat");return}F.jp--;F.vy=F.c.dj;F.vx=F.inx*F.c.air;F.ff=0;ev(S,"jump",{i:F.i,x:F.x,y:F.y,dj:1});F.djf=16;set(F,"air")}}
/* 1.0 连贯：出招后半段可以直接接别的动作。打中了，判定一结束就能接；没打中，收招走到六成半才能接。
   一串最多接 4 次，同一招不能自己接自己（连拳除外），免得无限连 */
function cancel(S,F,T){const m=F.m,k=F.mvk,e=F.edge;if(!(e.a||e.b||e.h||e.j||e.s)||m.hl||["gr","throw","thr","ub","gu","cta","fin"].includes(k)||F.chd&&F.f<=(m.ch||13))return 0;
 const sk=!!(F.c[k]&&F.c[k].n),q=sk?1:F.c.hp,h=m.h||[],on=m.on?M.max(...Object.keys(m.on).map(Number)):0,E=M.max(on,h.length?h[h.length-1][1]:0)/q;if(!E||F.f<=E)return 0;
 const got=Object.keys(F.hit).length>0,late=F.f>E+(T-E)*(sk?.6:.65),ok=late||got&&(F.cc||0)<4&&F.f>E+(k==="fs"||k==="us"||k==="ds"?5:2);if(!ok)return 0;
 if(!late){/* 打中后的快接：只能接跳、技能、重击，或者换一招普攻 */if(e.s&&!(e.a||e.b||e.h||e.j))return 0;if(e.a&&!e.b&&!e.h&&!e.j&&(m.nx||["fs","us","ds"].includes(k)))return 0;if(e.h&&["fs","us","ds"].includes(k)&&!e.b&&!e.j)return 0;if(sk&&e.b&&!e.a&&!e.h&&!e.j)return 0}
 if(e.j&&!F.gr&&F.jp<=0&&!(e.a||e.b||e.h))return 0;
 const o={s:F.s,f:F.f,m:F.m,h:F.hit,c:F.chg,x:F.d};F.m=null;set(F,F.gr?"idle":"air");act(S,F);
 if(F.s==="idle"||F.s==="air"&&F.djf!==16||F.s==="atk"&&F.mvk===k&&!late){F.s=o.s;F.f=o.f;F.m=o.m;F.hit=o.h;F.chg=o.c;F.mvk=k;F.d=o.x;return 0}
 F.cc=late?0:(F.cc||0)+1;F.nxt=0;return 1}
function endAct(F){set(F,F.gr?"idle":F.ubu&&F.m&&F.m.hl?"help":"air");F.m=null}
function step1(S,F){const c=F.c,I=F.pi;if(F.inv>0&&F.s!=="final")F.inv--;if(F.byT>0&&--F.byT===0)F.by=-1;if(F.slow>0)F.slow--;if(F.lgc>0)F.lgc--;if(F.djf>0)F.djf--;if(F.nct>0)F.nct--;for(const k in F.cds)if(F.cds[k]>0&&!(F.s==="atk"&&F.mvk===k)&&--F.cds[k]===0)ev(S,"cdok",{i:F.i,k});if(F.thr>0)F.thr--;
 if(F.s!=="shield"&&F.sh<50)F.sh=M.min(50,F.sh+.1);F.f++;const sl=F.slow?.55:1,ice=S.stage.slip?.35:1;const oy=F.y;let noG=0;
 if(F.s==="dead"){if(F.st>0&&F.f>75){set(F,"spawn");F.x=0;F.y=9;F.vx=F.vy=0;F.dmg=0;F.cds={nb:0,sb:0,db:0,ub:0};F.inv=150;F.sh=50;F.ubu=0;F.fin=0;F.it=null;ev(S,"spawn",{i:F.i})}return}
 if(F.s==="spawn"){F.y=9;F.vx=F.vy=0;F.gr=0;F.jp=1;if(F.f>30&&(M.abs(F.inx)>.5||F.iny<-.5||F.edge.j||F.edge.a||F.edge.b)||F.f>150){set(F,"air");F.inv=90}return}
 switch(F.s){
 case"idle":{F.jp=2;F.ad=1;F.ubu=0;F.ff=0;const w=M.abs(F.inx)>.15?F.inx:0,tv=w*c.run*sl;if(F.f>3)F.cc=0;F.vx+=clamp(tv-F.vx,-.034*ice,.034*ice);if(w)F.d=sg(w);if(F.iny<-.7&&F.onP&&F.tapd>0){F.thr=10;F.gr=0;F.y-=.06;F.vy=-.08;set(F,"air");break}act(S,F);break}
 case"squat":F.vx*=.97;if(F.edge.h&&F.iny>.5){atk(S,F,"us");break}if(F.edge.b&&F.iny>.5&&!(F.cds.ub>0)){atk(S,F,"ub");break}if(F.f>=3){F.gr=0;F.jp=1;F.vy=c.jv*(I.j||I.up?1:.72)*(F.slow?.85:1);F.vx=clamp(F.inx*c.air*1.15+F.vx*.3,-c.run,c.run);set(F,"air");ev(S,"jump",{i:F.i,x:F.x,y:F.y})}break;
 case"air":case"help":airc(F,sl);if(F.s==="air")act(S,F);break;
 case"atk":{const m=F.m;let spd=1;
  if(m.ch&&F.f===m.ch&&I.h&&F.chg<60){F.f--;F.chg++;F.chd=1}
  if(m.hold&&F.f===13&&I.b&&F.chg<m.hold){F.f--;F.chg++;F.chd=1}
  if(m.v&&F.f<14)F.vx=F.d*m.v;else if(F.gr&&!m.mv)F.vx*=.84;if(!F.gr&&!m.mv)airc(F,sl);
  if(m.mv){m.mv(F,F.f,S);if(F.mvk==="ub")noG=F.f<14&&F.vy>0}
  if(m.on&&m.on[F.f])m.on[F.f](F,S);
  const T=m.t/((F.mvk==="ub"||F.mvk==="thr")?1:c.hp);if(m.nx&&F.f>8&&F.edge.a){F.nxt=1}if(m.nx&&F.nxt&&F.f>=11){F.nxt=0;atk(S,F,m.nx);break}
  if(cancel(S,F,T))break;if(F.f>=T){F.nxt=0;endAct(F)}break}
 case"land":F.vx*=.82;if(F.f>=F.lag)set(F,"idle");break;
 case"stun":{if(F.kv){const s=M.hypot(F.vx,F.vy);if(s>.001){const n=M.max(0,s-.0062);F.vx*=n/s;F.vy*=n/s}}F.vx+=F.inx*.0012;if(F.f>=F.hs){F.hs=0;if(!F.gr){if(F.tb){F.s="tumble";F.f=0}else set(F,"air")}else set(F,"idle")}break}
 case"tumble":airc(F,sl);if(F.f>6){if(F.edge.j||F.edge.a||F.edge.b||F.edge.s||F.tap>0)set(F,"air");if(F.s==="air")act(S,F)}break;
 case"frozen":F.vx=0;if(F.edge.a||F.edge.j)F.hs-=3;if(F.f>=F.hs){F.hs=0;set(F,F.gr?"idle":"air");ev(S,"thaw",{x:F.x,y:F.y+1})}break;
 case"down":F.vx*=.86;if(F.f>14&&(F.edge.a||F.edge.h)){F.inv=14;atk(S,F,"gu")}else if(F.f>14&&M.abs(F.inx)>.6){F.rd=sg(F.inx);F.d=-F.rd;set(F,"roll")}else if(F.f>46)set(F,"idle"),F.inv=12;break;
 case"shield":F.vx*=.86;F.sh-=.13;if(F.hs>0){F.hs--;break}if(F.sh<=0){brk(S,F);break}if(F.edge.a){atk(S,F,"gr");break}if(F.edge.j){set(F,"squat");break}if(F.tap>0&&M.abs(F.inx)>.6){F.rd=sg(F.inx);F.d=-F.rd;set(F,"roll");break}if(F.tapd>0&&F.iny<-.6){set(F,"spot");break}if(F.edge.b&&F.iny>.5&&!(F.cds.ub>0)){atk(S,F,"ub");break}if(!I.s&&F.f>4)set(F,"idle");break;
 case"roll":F.vx=F.f<20?F.rd*.21:F.vx*.7;if(F.f===3)F.inv=M.max(F.inv,15);if(F.f>=29){F.vx=0;set(F,"idle")}break;
 case"spot":F.vx*=.7;if(F.f===2)F.inv=M.max(F.inv,17);if(F.f>=25)set(F,"idle");break;
 case"adodge":F.vx*=.95;F.vy=F.f<18?F.vy*.93:F.vy-c.g;if(F.f===2)F.inv=M.max(F.inv,20);if(F.f>=38)set(F,"air");break;
 case"break":F.vx*=.9;if(F.f>=F.hs){F.sh=30;F.hs=0;set(F,"idle")}break;
 case"hold":{const T=S.F[F.gb];F.vx*=.7;if(!T||T.s!=="held"){set(F,"idle");break}T.x=F.x+F.d*1.15;T.y=F.y+.15;T.d=-F.d;const q=F.f>9&&(M.abs(F.inx)>.5||M.abs(F.iny)>.5||F.edge.a||F.f>40);if(q){const bk=F.inx*F.d<-.5,up=F.iny>.5,dn=F.iny<-.5;const h=up?[7,88,62,.5]:dn?[6,75,54,.42]:bk?[10,45,52,.72]:[8,42,54,.6];F.mvk="throw";set(T,"air");T.inv=0;strike(S,F,T,{d:h[0],a:h[1],b:h[2],k:h[3],x:T.x,y:T.y+1,dir:bk?-F.d:F.d,kd:"thr"},1);if(bk)F.d=-F.d;F.m={t:20,h:[],an:up?"su":"throw"};F.hit={};set(F,"atk");F.gb=-1}break}
 case"held":if(!S.F[F.gb]||S.F[F.gb].s!=="hold"){set(F,"air")}return;
 case"ledge":{F.vx=F.vy=0;F.jp=1;F.ad=1;F.ubu=0;if(F.f<8)break;const out=F.inx*F.d<-.5;if(F.edge.j){F.vy=c.jv*1.02;F.vx=F.d*.05;F.lgc=26;F.inv=12;set(F,"air")}else if(F.edge.a||F.edge.h||F.edge.b){F.x+=F.d*1.1;F.y=0;F.gr=1;F.inv=16;atk(S,F,"gu")}else if(F.edge.s){F.x+=F.d*1;F.y=0;F.gr=1;F.rd=F.d;F.inv=22;set(F,"roll")}else if(F.inx*F.d>.5||F.iny>.6){F.x+=F.d*1;F.y=0;F.gr=1;F.inv=16;F.lag=14;set(F,"land")}else if(out||F.iny<-.6||F.f>150){F.lgc=34;F.vy=-.05;F.inv=0;set(F,"air")}return}
 case"final":F.vx=F.vy=0;return;
 }
 /* 移动 */
 if(!F.gr&&!["stun"].includes(F.s)&&F.s!=="adodge"){const ff=F.ff?1.62:1;if(!(F.m&&F.m.mv&&F.s==="atk"&&F.vy>0&&F.mvk==="ub"))F.vy=M.max(F.vy-c.g,-c.fall*ff)}else if(F.s==="stun"&&!F.gr)F.vy=M.max(F.vy-c.g*.62,-.6);
 F.x+=F.vx;F.y+=F.gr?0:F.vy;const m=S.stage.main;
 if(F.gr){const p=F.onP;if(p){F.x+=p.vx||0;F.y=p.y;if(F.x<p.a+p.dx-.28||F.x>p.b+p.dx+.28)fallOff(S,F,p.a+p.dx,p.b+p.dx)}else if(F.x<m[0]-.28||F.x>m[1]+.28)fallOff(S,F,m[0],m[1])}
 else{/* 撞主台侧面 */if(F.y<-.05&&F.y>-3.2&&F.x>m[0]-.35&&F.x<m[1]+.35&&oy<0){F.x=F.x<0?m[0]-.35:m[1]+.35;F.vx*=-.2}
  const g=noG?null:ground(S,F,oy);if(g){F.y=g.y;F.gr=1;F.onP=g.p||null;const vy=F.vy;F.vy=0;F.ff=0;F.jp=2;F.ad=1;const s=F.s;
   if(s==="stun"||s==="tumble"){if(F.edge.s||F.tc>0){F.inv=16;set(F,"idle");ev(S,"tech",{x:F.x,y:F.y})}else if(s==="stun"&&vy<-.24&&F.hs-F.f>8){F.gr=0;F.vy=-vy*.6;F.vx*=.8;F.hl=3;ev(S,"land",{x:F.x,y:F.y,h:1})}else if(F.tb||s==="tumble"){set(F,"down");F.hs=0;F.tb=0;ev(S,"land",{x:F.x,y:F.y,h:1})}else{set(F,"land");F.lag=6}}
   else if(s==="atk"){if(F.m.l!=null){F.lag=M.max(2,M.round(F.m.l*(Object.keys(F.hit).length?.38:.6)));F.m=null;set(F,"land")}else if(F.m.hl&&F.f>16){F.lag=14;F.ubu=0;F.m=null;set(F,"land")}ev(S,"land",{x:F.x,y:F.y})}else if(s==="help"){F.lag=16;F.ubu=0;set(F,"land");ev(S,"land",{x:F.x,y:F.y})}else if(s==="adodge"){F.lag=10;set(F,"land")}else if(s==="air"){F.lag=1;set(F,"land");ev(S,"land",{x:F.x,y:F.y})}else if(s==="break"){}}
  else if(F.vy<.02&&F.lgc<=0&&["air","help","atk","tumble","adodge"].includes(F.s)&&!(F.s==="atk"&&!(F.m.hl&&F.f>9))&&F.iny>-.6)for(const s of[-1,1]){const ex=s<0?m[0]:m[1];if(F.x*s>ex*s-.05&&M.abs(F.x-ex)<1.05&&F.y>-3.1&&F.y<-.5&&!S.F.some(q=>q!==F&&q.s==="ledge"&&q.d===-s)){F.x=ex+s*.42;F.y=-1.75*F.sz;F.d=-s;F.m=null;F.inv=M.max(F.inv,F.lgn?20:42);set(F,"ledge");ev(S,"ledge",{x:ex,y:0});break}}}
 if(F.gr&&F.s==="air")set(F,"idle");if(!F.gr&&F.s==="idle")set(F,"air");
 const b=S.stage.bl;if(F.x<b.l||F.x>b.r||F.y<b.b||F.y>b.t&&(F.s==="stun"||F.s==="tumble"))die(S,F)}
function fallOff(S,F,a,b){if(F.s==="shield"||F.s==="spot"||F.s==="down"||F.s==="roll"||F.s==="hold"||F.s==="break"||F.s==="land"||F.s==="frozen"||(F.s==="atk"&&!(F.m&&F.m.mv)&&!F.m.v)){F.x=clamp(F.x,a-.27,b+.27);F.vx=0;return}F.gr=0;F.onP=null;F.jp=M.min(F.jp,1);if(F.s==="idle"||F.s==="land"||F.s==="squat")set(F,"air")}
function airc(F,sl){const c=F.c,t=F.inx*c.air*sl;if(M.abs(F.inx)>.15)F.vx+=clamp(t-F.vx,-.0085,.0085);else F.vx*=.985;if(F.iny<-.7&&F.vy<0&&F.vy>-c.fall*1.3&&F.tapd>0)F.ff=1}
function die(S,F){const b=S.stage.bl,sd=F.x<b.l?"l":F.x>b.r?"r":F.y<b.b?"b":"t";if(!F.inf)F.st--;F.fall++;if(F.by>=0&&F.by!==F.i)S.F[F.by].ko++;ev(S,"ko",{i:F.i,by:F.by,x:clamp(F.x,b.l,b.r),y:clamp(F.y,b.b,b.t),sd,last:F.st<=0});if(F.gb>=0&&S.F[F.gb]&&S.F[F.gb].s==="held")set(S.F[F.gb],"air");F.gb=-1;F.by=-1;F.dmg=0;F.hs=0;F.it=null;F.vx=F.vy=0;set(F,"dead");F.rk=S.F.filter(q=>q.st>0).length+1}
/* 大招：每帧推进，A 是使用者 */
const FIN={
 rain(S,A,f){if(f>24&&f<140&&f%4===0)pj(S,A,{k2:"card",x:-10+S.rnd()*20,y:13,vx:(S.rnd()-.5)*.14,vy:-.5,d:6.5,r:.6,b:26,k:.52,a:70,life:50,fin:1});if(f===148)for(const T of foes(S,A))if(M.abs(T.x-A.x)<14&&M.abs(T.y-A.y)<7)fh(S,A,T,14,[50,52,.78]);return f>162},
 beam(S,A,f){if(f<38)return;if(f<110&&f%6===0)for(const T of foes(S,A))if((T.x-A.x)*A.d>-.5&&M.abs(T.y+1-(A.y+1.3))<2.1)fh(S,A,T,4.2,f>=102?[40,70,.72]:[20,12,.02]);return f>126},
 rush(S,A,f){if(f===24){let b=null;for(const T of foes(S,A))if((T.x-A.x)*A.d>-1&&M.abs(T.x-A.x)<9&&M.abs(T.y-A.y)<3.5&&(!b||M.abs(T.x-A.x)<M.abs(b.x-A.x)))b=T;S.finA.T=b?b.i:-1;if(b){A.x=b.x-A.d*1.4;A.y=b.y;S.lim(A)}}const T=S.F[S.finA.T];if(!T)return f>50;if(f>28&&f<110){T.vx=T.vy=0;T.x=A.x+A.d*1.4;T.y=A.y;if(f%5===0)fh(S,A,T,2.2,[60,2,0])}if(f===116)fh(S,A,T,16,[42,60,.86]);return f>136},
 giant(S,A,f){if(f===20)A.y=12;if(f>40&&f<56)A.y=lerpN(12,0,(f-40)/16);if(f===56){A.y=0;A.x=clamp(A.x,S.stage.main[0]+1,S.stage.main[1]-1);A.gr=1;ev(S,"quake",{x:A.x});for(const T of foes(S,A))if(T.y<4.5)fh(S,A,T,M.abs(T.x-A.x)<4?36:22,[70,46,.78])}return f>92},
 army(S,A,f){if(f>20&&f<130&&f%7===0){const s=S.rnd()<.5?-1:1;pj(S,A,{k2:"clone",x:-s*15,y:.4+S.rnd()*5.5,vx:s*.42,d:6.5,r:.95,b:44,k:.5,a:50,life:80,pc:1,fin:1})}return f>150},
 slash(S,A,f){if(f>26&&f<100&&f%8===0){ev(S,"cut",{a:S.rnd()*180});for(const T of foes(S,A))if(M.abs(T.x-A.x)<9&&M.abs(T.y-A.y)<6)fh(S,A,T,3.4,[80,2,0])}if(f===112){ev(S,"cut",{a:20,big:1});for(const T of foes(S,A))if(M.abs(T.x-A.x)<9&&M.abs(T.y-A.y)<6)fh(S,A,T,14,[55,54,.82])}return f>132},
 bliz(S,A,f){if(f===50){ev(S,"bliz",{});for(const T of foes(S,A)){fh(S,A,T,12,[80,2,0]);if(T.inv<=0){set(T,"frozen");T.hs=100}}}if(f===128)for(const T of foes(S,A))fh(S,A,T,18,[62,46,.72]);return f>140},
 meteor(S,A,f){if(f>24&&f<150&&f%9===0)pj(S,A,{k2:"met",x:-9+S.rnd()*18,y:13,vx:(S.rnd()-.5)*.1,vy:-.36,d:13,r:.95,b:40,k:.74,a:65,life:60,fin:1,bm:1});return f>165}};
const lerpN=(a,b,t)=>a+(b-a)*t*t,foes=(S,A)=>S.F.filter(T=>T.tm!==A.tm&&T.s!=="dead"&&T.s!=="spawn");
function fh(S,A,T,d,[a,b,k]){A.mvk="fin";strike(S,A,T,{d,a,b,k,x:T.x,y:T.y+1.1,dir:sg(T.x-A.x)||A.d,o:{fin:1,rh:b<20},kd:"fin"},1)}
function input(F,I){const p=F.pi,o=F.inx,oy=F.iny;F.inx=M.abs(I.x)<.18?0:I.x;F.iny=M.abs(I.y)<.18?0:I.y;F.tap=M.abs(F.inx)>.65&&(M.abs(o)<.45||sg(o)!==sg(F.inx))?6:M.max(0,(F.tap||0)-1);F.tapd=F.iny<-.65&&oy>-.45?6:M.max(0,(F.tapd||0)-1);
 for(const k of["a","b","h","j","s"]){const d=I[k]&&!p[k];if(d){F.buf[k]=10;if(k!=="j"&&k!=="s"){F.bx=F.inx;F.by_=F.iny}}else if(F.buf[k]>0&&!(F.hl>0))F.buf[k]--;F.edge[k]=F.buf[k]>0?1:0}F.tc=I.s&&!p.s?12:M.max(0,(F.tc||0)-1);F.pi={a:I.a,b:I.b,h:I.h,j:I.j,s:I.s}}
const NOI={x:0,y:0};
function tick(S,inp){S.ev=[];S.f++;if(S.go>0){S.go--;if(S.go===0)ev(S,"go",{});for(const F of S.F){F.f++;F.pi={}}return}
 for(const F of S.F)input(F,S.over?NOI:inp[F.i]||NOI);
 if(S.finA){const a=S.finA,A=S.F[a.i];a.f++;if(a.f<34&&["beam","slash","meteor","army","bliz","rain"].includes(a.k)||a.f<20){proj(S,1);return finT(S,A,a)}for(const T of S.F)if(T!==A)run(S,T);proj(S);finT(S,A,a);hits(S);items(S);return end(S)}
 if(S.frz>0){S.frz--;return}
 for(const p of S.pl)if(p.mv){const o=p.dx;p.dx=M.sin(S.f*.012)*3.6;p.vx=p.dx-o}
 for(const F of S.F)run(S,F);push(S);hits(S);proj(S);items(S);end(S)}
function finT(S,A,a){if(A.s!=="final"){S.finA=null;return}if(FIN[a.k](S,A,a.f)){S.finA=null;A.inv=20;A.jp=1;set(A,A.y<=.001?"idle":"air");A.gr=A.y<=.001?1:0;A.onP=null}}
function run(S,F){if(F.hl>0){F.hl--;return}step1(S,F);const c=F.edge;if(F.s==="squat")F.buf.j=0;else if(F.s==="atk"&&F.f<=1||F.s==="shield"||F.s==="roll")for(const k in F.buf)if(c[k])F.buf[k]=0;if(F.djf===16)F.buf.j=0}
function push(S){for(const A of S.F)for(const B of S.F)if(A.i<B.i&&A.gr&&B.gr&&A.y===B.y&&["idle","shield","land","down"].includes(A.s)&&["idle","shield","land","down"].includes(B.s)){const d=B.x-A.x,m=.85*(A.sz+B.sz)/2;if(M.abs(d)<m){const q=(m-M.abs(d))*.12*(d<0?-1:1);A.x-=q;B.x+=q}}}
const hurt=(T,x,y,r)=>{const z=T.sz,cr=T.s==="down"||T.s==="atk"&&T.m&&T.m.an==="low";const cy=cr?.5:1.15,h=cr?.3:.75;const ny=clamp(y,T.y+(cy-h)*z,T.y+(cy+h)*z);return M.hypot(x-T.x,y-ny)<r+.52*z};
function hits(S){for(const A of S.F){if(A.s!=="atk"||!A.m||!A.m.h||A.hl>0)continue;const z=A.sz,sp=(A.mvk==="ub"||A.c[A.mvk])?1:A.c.hp;for(let q=0;q<A.m.h.length;q++){const h=A.m.h[q],o=h[9]||{};const s=M.max(3,M.round(h[0]/sp)),e=M.max(s+1,M.round(h[1]/sp));if(A.f<s||A.f>e)continue;if(o.gnd&&!A.gr)continue;const x=A.x+A.d*h[2]*z,y=A.y+h[3]*z,r=h[4]*z;const ck=1+A.chg/60*.42;
  for(const T of S.F){if(T===A||T.tm===A.tm||T.s==="dead"||T.s==="held"&&o.grab)continue;const key=T.i+(o.rh?"r"+q+"_"+M.floor(A.f/o.rh):A.m.h.length>2||o.gnd||A.mvk==="sb"&&A.k==="kungfu"?"h"+q:"");if(A.hit[key])continue;if(!hurt(T,x,y,r))continue;
   let dir=A.d,a=h[6];if(a>95&&a<200){dir=-A.d;a=180-a}else if(M.abs(h[2])<.4&&a<85&&a>0)dir=sg(T.x-A.x)||A.d;const R=strike(S,A,T,{d:h[5]*ck,a,b:h[7]*(o.rh||h[8]<.1?1:ck),k:h[8],o,x:(x+T.x)/2,y:clamp(y,T.y+.3,T.y+2),dir,kd:A.mvk});if(R)A.hit[key]=1;if(A.s!=="atk")return}
  for(const g of S.it)if(g.k==="gold"&&g.ow<0&&!A.hit["g"+g.id]&&M.hypot(g.x-x,g.y-y)<r+.6){A.hit["g"+g.id]=1;g.hp-=h[5];g.vx=A.d*.08;g.vy=.1;ev(S,"hit",{i:-1,a:A.i,x:g.x,y:g.y,d:h[5],K:30,o:{}});if(g.hp<=0){g.t=9999;A.fin=1;ev(S,"gold",{i:A.i,x:g.x,y:g.y})}}
  for(const p of S.pr)if(A.m.rf&&A.f>=A.m.rf[0]&&A.f<=A.m.rf[1]&&p.ow!==A.i&&!p.fin&&M.hypot(p.x-A.x,p.y-A.y-1.1)<2){p.ow=A.i;p.tm=A.tm;p.vx*=-1.3;p.d*=1.3;p.hit={};p.life=80;ev(S,"refl",{x:p.x,y:p.y})}}}}
function proj(S,only){const m=S.stage.main;for(const p of S.pr){if(only&&!p.fin)continue;p.life--;if(p.hm){let b=null;for(const T of S.F)if(T.tm!==p.tm&&T.s!=="dead"&&(!b||M.hypot(T.x-p.x,T.y-p.y)<M.hypot(b.x-p.x,b.y-p.y)))b=T;if(b){p.vx=clamp(p.vx+sg(b.x-p.x)*p.hm,-.17,.17);p.vy=clamp(p.vy+sg(b.y+1.1-p.y)*p.hm*.8,-.1,.1)}}
  p.vy-=p.g;const oy=p.y;p.x+=p.vx;p.y+=p.vy;if(p.arm)p.arm--;const on=(p.x>m[0]&&p.x<m[1]&&oy>=0&&p.y-p.r<0)?0:S.pl.reduce((r,q)=>r==null&&p.vy<0&&p.x>q.a+q.dx&&p.x<q.b+q.dx&&oy-p.r>=q.y-.05&&p.y-p.r<q.y?q.y:r,null);
  if(on!=null&&(p.g||p.bm)){if(p.st){p.y=on+p.r;p.vy=0}else if(p.bo-->0){p.y=on+p.r;p.vy=M.abs(p.vy)*.75}else{p.life=0;ev(S,"pop",{x:p.x,y:p.y,k:p.k2})}}
  if(p.arm)continue;for(const T of S.F){if(T.tm===p.tm||T.s==="dead"||p.hit[T.i]||p.life<0)continue;const ok=p.h2?M.abs(T.x-p.x)<p.r+.5*T.sz&&T.y<p.y+p.h2&&T.y+2>p.y-p.h2:hurt(T,p.x,p.y,p.r);if(!ok)continue;const A=S.F[p.ow];const k0=A.mvk;A.mvk=p.k2;const R=strike(S,A,T,{d:p.d,a:p.a,b:p.b,k:p.k,fz:p.fz,slow:p.slow,x:p.x,y:p.y,dir:p.vx?sg(p.vx):sg(T.x-p.x)||1,o:p.fin?{fin:1}:{},kd:p.k2},1);A.mvk=k0;if(R){p.hit[T.i]=1;if(!p.pc){p.life=0;ev(S,"pop",{x:p.x,y:p.y,k:p.k2})}}}}
 S.pr=S.pr.filter(p=>p.life>0&&p.y>-12)}
function items(S){const m=S.stage.main;if(S.o.items&&S.f%(S.o.items===2?380:620)===300&&S.it.length<3){const r=S.rnd(),k=r<.3?"milk":r<.6?"bomb":r<.8?"bat":"gold";if(!(k==="gold"&&(S.it.some(i=>i.k==="gold")||S.F.some(f=>f.fin))))S.it.push({id:S.uid++,k,n:6,x:m[0]+2+S.rnd()*(m[1]-m[0]-4),y:9.5,vx:0,vy:0,t:0,ow:-1,hp:16}),ev(S,"item",{k})}
 for(const i of S.it){i.t++;if(i.k==="gold"&&!i.fly){i.vx+=(M.sin(i.t*.021)*.09-i.vx)*.04;i.vy+=((3+M.sin(i.t*.03)*1.6-i.y)*.02-i.vy)*.06;i.x=clamp(i.x+i.vx,-11,11);i.y+=i.vy;if(i.t>900)i.t=9999;continue}
  if(!i.rest){i.vy=M.max(i.vy-.014,-.3);const oy=i.y;i.x+=i.vx;i.y+=i.vy;let g=null;if(i.x>m[0]-.2&&i.x<m[1]+.2&&oy>=.35&&i.y<.4)g=0;for(const p of S.pl)if(i.vy<0&&i.x>p.a+p.dx&&i.x<p.b+p.dx&&oy>=p.y+.39&&i.y<p.y+.4)g=p.y;if(g!=null){i.y=g+.4;if(i.k==="bomb"&&i.fly){boom(S,i.x,i.y,i.ow);i.t=9999;continue}i.vy=0;i.vx*=.5;if(M.abs(i.vx)<.02){i.rest=1;i.vx=0;i.fly=0}}}
  if(i.fly&&i.t>3)for(const T of S.F)if(T.i!==i.ow&&T.s!=="dead"&&T.inv<=0&&hurt(T,i.x,i.y,.45)){if(i.k==="bomb")boom(S,i.x,i.y,i.ow);else strike(S,S.F[i.ow],T,{d:9,a:45,b:36,k:.5,x:i.x,y:i.y,dir:sg(i.vx)||1,o:{},kd:"item"},1);i.t=9999;break}
  if(i.t<9000&&!i.fly&&i.t>14)for(const F of S.F)if(!F.it&&["idle","land","atk","air"].includes(F.s)&&!F.boss&&M.abs(F.x-i.x)<.95&&M.abs(F.y+.5-i.y)<1.3){if(i.k==="milk"){F.dmg=M.max(0,F.dmg-35);ev(S,"heal",{i:F.i,x:F.x,y:F.y+1})}else{F.it={k:i.k,n:i.n||6};ev(S,"pick",{i:F.i})}i.t=9999;break}
  if(i.t>1100)i.t=9999}
 S.it=S.it.filter(i=>i.t<9000&&i.y>-9)}
function end(S){if(S.over){S.ovf++;return}if(S.tm>0&&--S.tm===0){const b=[...S.F].sort((a,b)=>b.st-a.st||a.dmg-b.dmg)[0];S.over=1;S.win=b.tm;ev(S,"over",{tm:b.tm,time:1});return}const al=new Set(S.F.filter(F=>F.st>0).map(F=>F.tm));if(al.size<=1){S.over=1;S.win=[...al][0]??-1;ev(S,"over",{tm:S.win})}}
/* ===================== 影子：按别人的习惯出招 ===================== */
const ACT=["jab","ft","ut","dt","da","fs","us","ds","gr","na","fa","ba","ua","dn","nb","sb","ub","db"],AIN={jab:[0,0,"a"],ft:[1,0,"a"],ut:[0,1,"a"],dt:[0,-1,"a"],da:[1,0,"a"],fs:[1,0,"h"],us:[0,1,"h"],ds:[0,-1,"h"],gr:[0,0,"g"],na:[0,0,"a"],fa:[1,0,"a"],ba:[-1,0,"a"],ua:[0,1,"a"],dn:[0,-1,"a"],nb:[0,0,"b"],sb:[1,0,"b"],ub:[0,1,"b"],db:[0,-1,"b"]};
/* 场面：0 贴身 1 中距离 2 远 3 对手在头上 4 我在空中 5 对手百分比很高 */
const ctx=(F,T)=>!F.gr?4:T.y-F.y>1.5&&M.abs(T.x-F.x)<2.4?3:M.abs(T.x-F.x)>4?2:M.abs(T.x-F.x)>2.1?1:T.dmg>95?5:0;
const RANGE={jab:2.1,ft:2.4,ut:1.9,dt:2.2,da:3.2,fs:2.7,us:1.9,ds:2.2,gr:2,na:2,fa:2.3,ba:2.3,ua:1.8,dn:1.3,db:3.6,ub:2,sb:6,nb:20};
function styAct(S,F,T,I){const y=F.sty,c=ctx(F,T),sm=y.t.reduce((a,q)=>q.map((v,i)=>v+(a[i]||0)),[]),w=y.t[c].some(v=>v)?y.t[c]:sm,ad=M.abs(T.x-F.x),td=sg(T.x-F.x);let n=0;const ok=ACT.map((k,i)=>{const air=["na","fa","ba","ua","dn"].includes(k),sp=["nb","sb","ub","db"].includes(k);const v=w[i]*(sp||air===!F.gr?1:0)*(ad<RANGE[k]*(F.sz>1?F.sz:1)?1:0);n+=v;return v});if(!n)return 0;let r=S.rnd()*n,i=0;while((r-=ok[i])>0&&i<ACT.length-1)i++;const k=ACT[i],q=AIN[k];if(F.gr&&k!=="da"&&F.d!==td){I.x=td;return 2}I.x=k==="ba"?-F.d:q[0]*td;I.y=q[1];if(q[2]==="g"){I.s=1;I.a=1;I.x=0}else I[q[2]]=1;F.ai.hold=S.rnd()<.35?S.rnd()*30|0:0;return 1}
/* ===================== 电脑 ===================== */
/* 电脑也守冷却：想放的技能没好，就近改普攻，离得远就先跑位 */
function ai(S,F){const I=ai0(S,F);if(I.b&&!F.fin&&F.s!=="atk"&&!(I.y>.55)){const k=I.y<-.55?"db":M.abs(I.x)>.4?"sb":"nb";if(F.cds[k]>0){I.b=0;let d=9;for(const q of S.F)if(q.tm!==F.tm&&q.s!=="dead")d=M.min(d,M.hypot(q.x-F.x,q.y-F.y));if(d<2.3*F.sz)I.a=1}}return I}
function ai0(S,F){const A=F.ai,L=F.cpu,I={x:0,y:0};if(S.over||F.s==="dead")return I;const R=S.rnd,m=S.stage.main;let T=null,bd=1e9;for(const q of S.F)if(q.tm!==F.tm&&q.s!=="dead"&&q.s!=="spawn"){const d=M.hypot(q.x-F.x,q.y-F.y)+(q.inv>20?4:0);if(d<bd){bd=d;T=q}}
 const lv=L/9,off=F.x<m[0]-.2||F.x>m[1]+.2;A.t--;
 if(F.s==="spawn"){I.y=F.f>40?-1:0;return I}
 if(F.s==="ledge"){if(F.f>14&&R()<.05+lv*.07){const r=R();if(r<.4)I.x=F.d;else if(r<.65)I.j=1;else if(r<.82)I.a=1;else I.s=1}return I}
 if(F.s==="hold"){const c=m[1]-M.abs(F.x);I.x=F.f<11?0:F.x*F.d>0?F.d:R()<.5?-F.d:F.d;return I}
 if(F.s==="stun"){I.x=F.x>0?-1:1;I.y=lv>.5&&F.vy>.25?-.2:.6;if(lv>.4&&!F.gr&&F.y<1&&F.vy<0&&R()<lv*.12)I.s=1;return I}
 if(F.s==="frozen"){I.a=S.f%8<4&&R()<lv;return I}if(F.s==="down"){if(F.f>16&&R()<.06){const r=R();if(r<.4)I.a=1;else I.x=r<.7?1:-1}return I}
 /* 回场 */
 if(off||F.y<-.3){const tx=F.x<0?m[0]+.6:m[1]-.6;I.x=sg(tx-F.x);const near=M.abs(F.x-(F.x<0?m[0]:m[1]));if(F.s==="air"||F.s==="tumble"){if(F.y<-.6-(R()*1.2)&&F.vy<0){if(F.jp>0&&R()<.3+lv*.6)I.j=S.f%2;else if(!F.ubu&&F.jp<=0&&(F.y<-2.6||near>3)&&F.vy<-.05){I.b=S.f%2;I.y=1;if(F.k==="ninja"){I.x=sg(tx-F.x)*.8;I.y=clamp((1.4-F.y)/3,.3,1)}}else if(F.y>-2&&near>4.5&&F.c.sb.mv&&R()<.1*lv&&F.k!=="coco")I.b=1}if(L<3&&R()<.25)I.b=I.j=0}return I}
 if(!T){I.x=M.abs(F.x)>1?-sg(F.x):0;return I}
 const dx=T.x-F.x,dy=T.y-F.y,ad=M.abs(dx),td=sg(dx);
 /* 蓄力中 */
 if(F.s==="atk"){if(F.chd||F.m.ch){I.h=A.hold>0&&(T.s==="break"||A.hold-->0)?1:0}if(F.mvk==="nb"&&F.m.hold)I.b=A.hold-->0?1:0;if(F.m.nx&&ad<2.2&&R()<.35+lv*.4)I.a=S.f%4===0;if(!F.gr)I.x=td*.6;return I}
 /* 防守 */
 const dz=2.3*T.sz;let th=T.s==="atk"&&T.m&&T.m.h&&T.f<(T.m.h[0]?T.m.h[0][0]+2:0)&&ad<dz+.8&&M.abs(dy)<2.4;for(const p of S.pr)if(p.tm!==F.tm&&M.hypot(p.x-F.x,p.y-F.y-1)<2.6)th=1;
 if(F.s==="shield"){I.s=A.sh>0?1:0;A.sh--;if(A.sh<3&&ad<1.9&&R()<lv*.5){I.s=1;I.a=1}else if(A.sh===4&&R()<.2+lv*.15)I.x=R()<.6?-td:td;return I}
 if(th&&F.gr&&F.s==="idle"&&!A.seen){A.seen=1;if(R()<(F.sty?.10+F.sty.sh/255*.85:lv*lv*.72)){A.sh=10+R()*12|0;I.s=1;if(R()<.22)I.y=-1;return I}}if(!th)A.seen=0;
 /* 道具 */
 let gi=null;for(const i of S.it)if(!i.fly&&(i.k!=="milk"||F.dmg>40)&&!F.it&&M.abs(i.x-F.x)<6&&(!gi||i.k==="gold"))gi=i;
 if(gi&&L>2&&!(ad<2&&R()<.5)){const gx=gi.x-F.x;if(gi.k==="gold"){if(M.abs(gx)<1.8&&M.abs(gi.y-F.y-1.6)<1.7&&A.t<=0){I.a=1;I.y=gi.y>F.y+1.8?1:0;I.x=I.y?0:sg(gx);A.t=14;return I}if(gi.y>F.y+2.6&&F.gr&&M.abs(gx)<2.2&&R()<.12)I.j=1}I.x=M.abs(gx)>.5?sg(gx):0;return I}
 if(F.fin&&A.t<=0){const ok={beam:M.abs(dy)<2,rush:ad<8&&M.abs(dy)<3,giant:1,army:1,slash:ad<8,bliz:1,meteor:1}[F.c.fin];if(ok&&R()<.08){if(F.d!==td){I.x=td;return I}I.b=1;return I}}
 if(F.it&&A.t<=0&&F.gr){if(F.it.k==="bat"?ad<2.4&&M.abs(dy)<1.6:ad>2.5&&ad<9&&M.abs(dy)<2){I.x=td;if(F.d===td){I.a=1;A.t=30-L*2}return I}}
 /* 进攻 */
 const cd=()=>{A.t=M.max(2,M.round((46-L*4.8)*(.5+R())))};
 /* 影子：每一帧按「他在这种场面多久出一次手、多久跳一次」来决定 */
 if(F.sty&&(F.s==="idle"||F.s==="air")&&T.s!=="break"){const y=F.sty,c=ctx(F,T);if(A.pd||R()<y.rt[c]/510){const r=styAct(S,F,T,I);A.pd=r===2?1:0;if(r)return I}if(F.gr&&R()<y.jp/1020){I.j=1;I.x=td;return I}}
 if(A.t<=0&&(!F.sty||T.s==="break")){const rg=1.95*F.sz+.35;
  if(T.s==="break"&&ad<2.2&&F.gr){if(F.d!==td){I.x=td;return I}I.h=1;I.x=td;A.hold=50;cd();return I}
  if(F.gr){if(ad<rg&&dy>-.6&&dy<1.4){const r=R(),kill=T.dmg>85-L*2;if(T.s==="shield"&&R()<.3+lv*.5){I.x=0;if(F.d!==td){I.x=td;return I}I.s=1;I.a=1;cd();return I}
     if(kill&&r<.3+lv*.3){I.h=1;I.x=r<.4?td:0;I.y=T.y>F.y+.7?1:0;if(I.y)I.x=0;A.hold=R()<.3?R()*16|0:0;cd();return I}
     if(F.d!==td){I.x=td;if(R()<.5){I.a=1;I.y=-1;I.x=0}return I}
     if(r<.5)I.a=1;else if(r<.68){I.a=1;I.x=td}else if(r<.8){I.a=1;I.y=-1}else if(r<.88){I.a=1;I.y=1}else if(r<.95){I.b=1;I.y=-1}else{I.h=1;I.x=td}cd();return I}
   if(dy>=1.4&&ad<1.7){if(dy<3.2&&R()<.35){I.y=1;if(R()<.4)I.h=1;else I.a=1;cd();return I}if(R()<.14)I.j=1;I.x=td*.5;return I}
   if(ad>3.4&&ad<9&&M.abs(dy)<1.6&&R()<.018+lv*.02&&F.c.nb){if(F.d!==td){I.x=td;return I}I.b=1;A.hold=R()*40|0;cd();return I}
   if(ad>2.8&&ad<5.5&&M.abs(dy)<1.2&&R()<.012+lv*.018&&m[1]-M.abs(F.x+td*5)>0){I.b=1;I.x=td;cd();return I}
   if(F.k==="mint"&&ad>5&&R()<.006){I.b=1;I.y=-1;cd();return I}
   if(ad>1.6&&ad<4&&R()<.02+lv*.03){I.j=1;I.x=td}}
  else if(F.s==="air"||F.s==="tumble"){const od=T.x*sg(T.x)>m[1]-.3;if(ad<1.9*F.sz&&M.abs(dy)<2.6){if(dy>.9)I.y=1;else if(dy<-1&&ad<1&&(!od||lv>.6))I.y=-1;else I.x=td;if(R()<.35+lv*.5){I.a=1;cd();return I}}}}
 /* 走位 */
 const edge=m[1]-M.abs(F.x);if(T.x<m[0]-.5||T.x>m[1]+.5){/* 对手在场外：高等级守边 */const ex=T.x<0?m[0]+1.4:m[1]-1.4;I.x=M.abs(ex-F.x)>.6?sg(ex-F.x):0;if(L>6&&F.gr&&ad<3.6&&T.y>-1.5&&F.dmg<90&&R()<.03){I.j=1;I.x=td}return I}
 if(L<9&&R()<.02)A.idle=(46-L*5)*(.5+R())|0;if(A.idle>0){A.idle--;return I}
 if(ad>1.35*F.sz)I.x=td*(ad>3?1:.8);if(!F.gr&&edge<1&&F.x*td>0)I.x=-td;if(dy<-1.2&&F.onP&&ad<4&&R()<.1)I.y=-1;if(dy>2.2&&F.gr&&R()<.035)I.j=1;if(!F.gr&&dy>1.4&&F.jp>0&&F.vy<0&&R()<.08)I.j=1;return I}
G.SIM={STAGES,CH,BASE,ACT,ctx,create,tick,ai};if(typeof module!=="undefined")module.exports=G.SIM})(typeof window!=="undefined"?window:globalThis);
