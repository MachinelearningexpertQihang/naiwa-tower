/* ===================== 数据：招式、地盘、对手、存档 ===================== */
const VER="0.1.0",KEY="hjm-save1";
const STN=["力量","速度","敏捷","肌肉"],STK=["pow","spd","agi","mus"],STD=["扇得更疼","连招更长","闪得更轻松，弱点更疼","更扛揍，身板看得见变壮"];
/* 绝招：t 属性；need 学会的门槛 */
const MV={
 chin:{n:"挠下巴",t:"痒",sp:14,k:1.5,need:{agi:2},d:"谁都顶不住"},
 kick:{n:"兔子蹬",t:"快",sp:18,k:1.8,need:{spd:4},d:"抱住了连蹬八脚"},
 slam:{n:"泰山压顶",t:"重",sp:20,k:2.1,need:{mus:4},d:"跳起来坐他脸上"},
 spin:{n:"旋风尾巴",t:"扫",sp:20,k:2.0,need:{pow:5},d:"转起来自己也晕"},
 head:{n:"弹射头槌",t:"重",sp:28,k:2.8,need:{pow:9,mus:6},d:"往后拉，松手"},
 cry:{n:"那个那个",t:"吵",sp:24,k:2.4,need:{agi:9},d:"念到他捂耳朵"}};
const okMv=(k,st)=>Object.entries(MV[k].need).every(([a,v])=>st[a]>=v),segN=st=>2+[4,8,12,16].filter(v=>st.spd>=v).length;
const PLACE={
 roof:{n:"天台",foes:[{n:"晾衣架",br:10,lv:1,weak:"痒",say:"这条绳子上的鱼，都是我的。",st:[2,1,1,2],seq:["one","one","two"]},{n:"橘座",br:0,lv:2,boss:1,weak:"痒",say:"我不胖，我是毛蓬。",st:[3,2,1,5],seq:["one","two","slam"],v:"wu"}]},
 park:{n:"公园",foes:[{n:"遛弯的",br:1,lv:3,weak:"快",say:"散步呢？此路不通。",st:[4,4,4,3],seq:["two","one","two"]},{n:"雪糕",br:8,lv:4,boss:1,weak:"重",say:"别碰我毛，刚洗的。",st:[5,4,5,6],seq:["two","slam","three"]}]},
 school:{n:"学校",foes:[{n:"课代表",br:5,lv:5,weak:"扫",say:"作业交了吗？",st:[6,5,4,8],seq:["one","slam","two"]},{n:"二愣子",br:2,lv:6,boss:1,weak:"痒",say:"那个……那个……",st:[7,8,7,6],seq:["three","two","three","head"],v:"nage"}]},
 street:{n:"街道",foes:[{n:"奶茶店长",br:3,lv:7,weak:"快",say:"三分糖，七分揍。",st:[8,8,8,7],seq:["two","three","one"]},{n:"大脸",br:11,lv:8,boss:1,weak:"重",say:"看什么看，我天生这样。",st:[10,6,6,12],seq:["slam","two","slam","three"]}]},
 alley:{n:"小巷",foes:[{n:"夜班",br:13,lv:9,weak:"吵",say:"你看得见我？",st:[10,12,12,8],seq:["three","head","two"]},{n:"法老",br:17,lv:10,boss:1,weak:"扫",say:"冷。打一架暖和暖和。",st:[13,12,11,10],seq:["head","three","slam","two"]}]},
 market:{n:"菜市场",foes:[{n:"煤老板",br:4,lv:11,weak:"重",say:"这一筐，我全要了。",st:[13,14,12,12],seq:["two","head","three"]},{n:"老吴",br:23,lv:12,boss:1,weak:"吵",say:"嗷——呜——嗷呜——",st:[15,12,11,16],seq:["slam","three","head","three","slam"],v:"wu"}]}};
const ORD=["roof","park","school","street","alley","market"];
const S0=()=>({v:1,name:"咪咪",look:breed(19),st:{pow:2,spd:2,agi:2,mus:2},pt:0,win:{},n:0,w:0,made:0});
let SV=S0();try{const q=JSON.parse(localStorage.getItem(KEY)||"null");if(q&&q.look)SV={...S0(),...q}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};
const power=st=>STK.reduce((a,k)=>a+st[k]*(k==="pow"?14:12),0),muz=v=>cl((v-2)/18,0,1);
