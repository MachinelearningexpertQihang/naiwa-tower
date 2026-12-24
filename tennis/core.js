/* ===================== 奶蛙网球 · 存档、云存档、声音、对手表 ===================== */
const SKEY="nwtennis1",FACE0={base:0xf6d060,belly:0xe0bf8b,tip:0x5f5130,eye:0x7fae72,eyeS:1,eyeX:0,eyeY:0,mouth:0,blush:-1,fat:1,tall:1,headS:1,hat:0,hatC:0xe8473b,rack:0xe8473b};
const defSave=()=>({v:1,rev:0,st:[],open:["me","naiwa","mint"],me:"me",pal:"mint",best:0,wins:0,tut:0,face:{...FACE0},fr:0,op:{ring:1}});
let S=defSave();try{const o=JSON.parse(localStorage.getItem(SKEY));if(o&&o.v===1)S=Object.assign(defSave(),o)}catch(e){}
function save(){S.rev++;try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}CL.dirty=1}
/* 自己捏的脸 → 皮肤 */
const dark=(c,k)=>((c>>16&255)*k|0)<<16|((c>>8&255)*k|0)<<8|((c&255)*k|0);
function applyFace(){const f=S.face;if(f.base===0xf2c853)f.base=0xf6d060;if(f.belly===0xd6b47c)f.belly=0xe0bf8b;if(f.tip===0x66562e)f.tip=0x5f5130;FG.SK.me={n:"我的奶蛙",...f,low:f.base===0xf6d060?0xeebb58:dark(f.base,.9),s:1,blush:f.blush}}applyFace();
/* 对手：err 失误率 st 被调动后的失误倍数 spd 跑动 aim 刁钻 pow 球速 vol 截击 weak 回软球 sup 用大招概率 */
const FOES=[
 {n:"薄荷兄弟",op:["mint","mint"],th:"hard",ai:{err:0.13,st:0.9,spd:0.76,aim:0.3,pow:0.86,vol:0.25,weak:0.2,drop:0.02,srv:0.15,sup:0},gift:"berry",say:"第一次打球，请多关照呱"},
 {n:"草莓甜甜队",op:["berry","mint"],th:"grass",ai:{err:0.095,st:0.85,spd:0.84,aim:0.45,pow:0.93,vol:0.32,weak:0.17,drop:0.05,srv:0.25,sup:0.35},gift:"coco",say:"我们的旋风球会拐弯哦"},
 {n:"巨无霸搬运工",op:["coco","coco"],th:"clay",ai:{err:0.07,st:0.85,spd:0.88,aim:0.5,pow:1.03,vol:0.3,weak:0.14,drop:0.03,srv:0.45,sup:0.5},gift:"kungfu",say:"一拍把你拍扁"},
 {n:"功夫师徒",op:["kungfu","naiwa"],th:"clay",ai:{err:0.05,st:0.75,spd:0.94,aim:0.65,pow:1.06,vol:0.42,weak:0.11,drop:0.08,srv:0.55,sup:0.6},gift:"ice",say:"以柔克刚，请"},
 {n:"冰原双子",op:["ice","ice"],th:"ice",ai:{err:0.035,st:0.68,spd:1.0,aim:0.72,pow:1.13,vol:0.45,weak:0.09,drop:0.08,srv:0.65,sup:0.7},gift:"ninja",say:"小心脚下打滑"},
 {n:"影子忍者",op:["ninja","ninja"],th:"night",ai:{err:0.024,st:0.6,spd:1.06,aim:0.8,pow:1.19,vol:0.55,weak:0.07,drop:0.1,srv:0.75,sup:0.85},gift:"king",say:"你看不见我的球"},
 {n:"奶蛙大魔王",op:["king","ninja"],th:"night",ai:{err:0.014,st:0.52,spd:1.12,aim:0.88,pow:1.27,vol:0.55,weak:0.055,drop:0.1,srv:0.9,sup:1},gift:"",say:"跪下，叫一声呱"}];
/* ---------- 云存档：先读再写，只往前合并 ---------- */
const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
const CL={st:"off",dirty:0,last:"",async init(){for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));if(!window.toy||!toy.getCloudStorage){this.st="none";return}
  for(let t=0;t<4;t++){try{const r=await TO(toy.getCloudStorage(["tn_s"]),8000);let c=null;try{c=JSON.parse(r&&r.tn_s)}catch(e){}if(c&&c.v===1){const m=S,newer=(c.rev||0)>(m.rev||0),st=[];for(let i=0;i<FOES.length;i++)st[i]=Math.max(m.st[i]||0,c.st[i]||0);const o=Object.assign({},m,newer?c:{},{st,open:[...new Set([...m.open,...c.open])],best:Math.max(m.best,c.best||0),wins:Math.max(m.wins,c.wins||0),tut:Math.max(m.tut,c.tut||0),sdn:Math.max(m.sdn||0,c.sdn||0),ew:Math.max(m.ew||0,c.ew||0),lv:Math.max(m.lv||0,c.lv||0),lvl:newer?c.lvl||m.lvl:m.lvl||c.lvl,gold:m.gold||c.gold?1:0,df:newer?c.df:m.df,cup:[0,1,2,3].map(d=>{const a=(m.cup||[])[d]||[],b=(c.cup||[])[d]||(d===1&&!c.cup?c.st:[])||[],o=[];for(let i=0;i<20;i++)if(a[i]||b[i])o[i]=Math.max(a[i]||0,b[i]||0);return o}),ml:[...new Set([...(m.ml||[]),...(c.ml||[])])],rev:Math.max(m.rev,c.rev||0)});S=o;cupInit();applyFace();save();if(!G.on)UI.home()}this.st="on";break}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,1][t]))}}
  if(this.st!=="on"){this.st="none";return}this.dirty=1;this.up();setInterval(()=>this.up(),15000);addEventListener("pagehide",()=>this.up());document.addEventListener("visibilitychange",()=>document.hidden&&this.up())},
 async up(){if(this.st!=="on"||!this.dirty)return;const s=JSON.stringify(S);if(s===this.last)return;this.dirty=0;try{await TO(toy.setCloudStorage({tn_s:s}),8000);this.last=s;for(const[b,v]of[[1,S.best],[2,S.wins],[3,S.ew||0]])if(v>0&&this["b"+b]!==v){await TO(toy.submitScore({board:b,score:v}),6000);this["b"+b]=v}/* 第 4 榜单独交：不通也不连累存档和前三个榜 */const L=Math.round((S.lv||0)*100);if(L>0&&this.b4!==L)try{await TO(toy.submitScore({board:4,score:L}),6000);this.b4=L}catch(e){}}catch(e){this.dirty=1}}};
/* ---------- 声音（数字门做法） ---------- */
{const un=AU.unlock;let bad=0;AU.unlock=function(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}if(this.ctx&&(this.ctx.state==="closed"||bad>=3)){try{this.ctx.close()}catch(e){}this.ctx=null;this.smpOk=0;this.bg=null;this.bgOn=false;clearTimeout(this.bgTimer);this.bufs={};bad=0}if(!this.ctx)un.call(this);if(this.ctx&&this.ctx.state!=="running"){bad++;try{this.ctx.resume()}catch(e){}}else bad=0;if(this.ctx&&!this.bgOn&&this.bgVol>0)this.bgmStart()};
 for(const ev of["pointerdown","touchend","click"])document.addEventListener(ev,()=>AU.unlock(),true);document.addEventListener("visibilitychange",()=>{if(AU.ctx)document.hidden?AU.ctx.suspend():AU.ctx.resume()})}
function tone_(k,a){const T=(...x)=>AU.tone(...x),N=(...x)=>AU.noise(...x),s=(...x)=>AU.smp(...x);
 if(k==="hit"){const p=[.82,1,1.12,.92][a]||1;N(.012,.5,0,5200*p,.7);N(.05,.34,0,1500*p,1.6);T(430*p,.055,"triangle",.5,0,.55);T(205*p,.12,"sine",.6,0,.6);T(860*p,.03,"sine",.18,.002,.7);if(a>=2){N(.09,.2,.01,3200,.8);T(118,.2,"sine",.5,.004,.5);T(1760,.22,"sine",.06,.02)}if(a>=3){s("impact",.6,1.05);s("punch",.5,.9)}}
 if(k==="bounce"){T(a>1?165:200,.085,"sine",.4,0,.5);N(.022,.2,0,1100,1.2)}
 if(k==="whiff")s("whoosh",.4,1.2)||N(.16,.15,0,900,1,"bandpass",2500);
 if(k==="charge"){s("sub",.6,.9);T(110,.9,"sawtooth",.09,0,5);s("whoosh",.5,.6,.45)}
 if(k==="super"){s("bigkill",.6,1);s("impact",.6,.85);AU.clip("laugh",.8,1.15,.1)}
 if(k==="win"){N(.7,.045,0,1100,.5);AU.mel("marimba",[67,72,76],.07,.24)}
 if(k==="lose"){N(.9,.09,0,700,.5);AU.mel("marimba",[64,60,57],.13,.3)}if(k==="thud")T(90,.1,"sine",.25,0,.5)}
