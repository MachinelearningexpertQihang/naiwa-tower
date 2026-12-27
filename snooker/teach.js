/* 哈基米台球 · 新手教程：异世界奶蛙带着真打一遍。做对了才往下走，打飞了摆回去再来；随时能跳过 */
const TE={on:0,st:0,j:null,miss:0,back:null,
 /* 摆一个小局面。o：{w:[x,y],r:[[x,y]…],k:…}，on 该打什么 */
 put(o,on,op={}){const G=RU.make(15);let i=0;for(const b of G.B){const a=b.c==="r"?(o.r||[])[i++]:o[b.c];if(a){b.x=a[0];b.y=a[1]}else b.on=0}G.hand=0;G.on=on;G.sc=g&&MODE&&MODE.teach?g.sc:[0,0];g=G;setBalls(g.B);BM3.forEach(b=>{b.fall=b.o.on?0:1});sa=sb=0;pull=0;pw=0;Q=null;nomL=0;nom=op.nom||null;view="aim";EV=[];
  const a=g.B[0],t=g.B.find(b=>b.id===(op.at==null?1:op.at));dir=Math.atan2(t.y-a.y,t.x-a.x)+(op.off||0);this.re=()=>this.put(o,on,{...op,wait:0,snap:0});this.j=null;ph=op.wait?"idle":"aim";snap=op.snap===undefined?1:op.snap;hud()},
 /* 打完一杆：不走比赛那一套，只告诉教程这一杆怎么样 */
 done(){const h=EV.find(e=>e.t==="b"&&(e.a===0||e.b===0)),fb=h&&g.B.find(o=>o.id===(h.a===0?h.b:h.a)),j=RU.judge(g,EV,nom||(fb&&fb.c!=="r"?fb.c:"k"));g.turn=0;j.hit=fb&&fb.c;j.rail=EV.findIndex(e=>e.t==="c"&&e.a===0);ph="wait";const s=this.L[TUT.i],good=!s.want||s.want(j);BM3.forEach(b=>{if(b.o.on)b.fall=0});hud();
  if(good){if(j.pts){SFX.clap(.5)}if(s.mark)s.mark(j);this.j=j;return}this.miss++;SFX.no();setTimeout(()=>{if(!this.on)return;const v=sb;this.re();if(TUT.i===13){sb=v;dot()}if(this.miss>=2&&s.help){dir=s.help;toast("线给你对好了，直接拉杆")}},j.foul?900:650)},
 /* 找一条能吃库碰到红球的线，两次没成就直接帮他对好 */
 kick(){const T_=T;let b=null;for(let k=0;k<720;k++){const d=k/720*Math.PI*2,B=PH.clone(g.B),ev=[];PH.strike(B,d,2.6);let n=0;while(n++<4000&&PH.step(T_,B,ev,PH.DT))if(ev.some(e=>e.t==="b"||e.t==="p"))break;const h=ev.find(e=>e.t==="b");if(h&&B.find(o=>o.id===(h.a===0?h.b:h.a)).c==="r"&&ev.some(e=>e.t==="c"))(b=b||[]).push(d)}/* 挑最宽的那一段的中间 */if(!b)return null;let bs=0,bl=0,s=0;for(let i=1;i<=b.length;i++)if(i===b.length||b[i]-b[i-1]>.0125){if(i-s>bl){bl=i-s;bs=s}s=i}return b[bs+(bl>>1)]},
 start(back){this.on=1;this.back=back;this.miss=0;this.j=null;const m={teach:1,solo:1,red:15,k:1.45,v:0,lv:0,n:0};startFrame({...m});$("#app").classList.add("tch");const c=W/2,say=(a,b)=>()=>this.miss?b:a,shot=()=>{const j=this.j;if(j){this.miss=0;return true}return false};
  this.L=[
  {t:"我是异世界奶蛙，教你打斯诺克。真打几杆就会了。",in:()=>this.put({w:[c-.10,2.35],r:[[c-.42,2.95]],k:PH.SPOT.k,p:[1.35,2.2]},"r",{off:.16,wait:1})},
  {t:"先瞄准。手指在台面上<em>左右划</em>，把白线对准红球。",in:()=>{ph="aim";hud()},ok:()=>{const q=cast(g.B,g.B[0].x,g.B[0].y,dir);return q.h&&q.h.c==="r"&&!DR},nx:"对上了。"},
  {t:say("右边这根杆，<em>往下拉一截，松手</em>就打出去。拉得越长越重。","没进。红球要往袋口里走，瞄它背对袋口的那一边。"),in:()=>{this.miss=0;const o=g.B[1],p=T.P[1],d=Math.hypot(o.x-0,o.y-L),gx=o.x+(o.x-0)/d*2*R,gy=o.y+(o.y-L)/d*2*R;this.L[2].help=Math.atan2(gy-g.B[0].y,gx-g.B[0].x);dir=this.L[2].help;moved()},ok:shot,want:j=>j.pts>0&&!j.foul,nx:"进了！红球 <em>1 分</em>。"},
  {t:"规矩来了：打进一颗红球，下一杆就得打<em>彩球</em>。",in:()=>this.put({w:[c+.30,2.70],k:PH.SPOT.k,b:PH.SPOT.b,p:PH.SPOT.p,y:PH.SPOT.y,g:PH.SPOT.g,n:PH.SPOT.n,r:[[c+.45,2.2],[c-.5,2.4]]},"c",{at:"k",nom:"k",wait:1})},
  {t:"彩球分不一样：黄 2、绿 3、棕 4、蓝 5、粉 6、<em>黑 7</em>。底下那排能点，点哪颗就打哪颗。",in:()=>{ph="aim";hud();ph="idle"}},
  {t:say("黑球最值钱，打它。线对好了，拉杆。","差一点。再来，往左边袋口打。"),in:()=>{this.miss=0;this.put({w:[c+.30,2.70],k:PH.SPOT.k,b:PH.SPOT.b,p:PH.SPOT.p,y:PH.SPOT.y,g:PH.SPOT.g,n:PH.SPOT.n,r:[[c+.45,2.2],[c-.5,2.4]]},"c",{at:"k",nom:"k",snap:0});const o=g.B.find(b=>b.c==="k"),d=Math.hypot(o.x,o.y-L),gx=o.x+o.x/d*2*R,gy=o.y+(o.y-L)/d*2*R;dir=this.L[5].help=Math.atan2(gy-g.B[0].y,gx-g.B[0].x)},ok:shot,want:j=>j.pts===7,nx:"<em>7 分</em>，一杆赚回来了。"},
  {t:"彩球进了会<em>放回原来的点</em>，红球进了就没了。所以是一红、一彩、一红、一彩，轮着打。",in:()=>{ph="idle";view="top";hud()}},
  {t:"再说犯规。现在该打红球，你看我先碰到蓝球会怎样。",in:()=>{this.put({w:[c-.15,1.30],b:PH.SPOT.b,r:[[c+.35,2.7],[c-.2,2.9]],k:PH.SPOT.k,p:PH.SPOT.p},"r",{at:"b",wait:1})}},
  {t:"看好了……",in:()=>{this.show=1;pw=.36;pull=.12;ph="push";push={t:-.5,p:.12}},ok:shot,mark:j=>big("犯规",`先碰到蓝球　对手 +${j.foul}`),nx:"该打的球没先碰到，对手加分。"},
  {t:"<em>碰错球、没碰到球、白球掉进袋</em>，都算犯规，对手最少加 4 分。",in:()=>{ph="idle"}},
  {t:"接着说斯诺克。白球和红球中间有颗球挡着，直着打不到，这就叫<em>被做了斯诺克</em>。",in:()=>this.put({w:[c-.02,1.35],n:[c,1.56],r:[[c+.02,2.35]],y:PH.SPOT.y,g:PH.SPOT.g,k:PH.SPOT.k},"r",{at:"n",wait:1})},
  {t:say("那就<em>先撞边再拐过去</em>。碰到红球就算过。","没碰到。打到边上会弹回来，像照镜子那样。"),in:()=>{this.miss=0;ph="aim";hud();this.L[11].help=this.kick()},ok:shot,want:j=>j.hit==="r"&&!j.foul,nx:"绕过去了，厉害。"},
  {t:say("再教一手。点左下那颗<em>白球</em>，把红点往下拖，再点「好了」。",""),in:()=>{this.put({w:[c+.02,2.00],r:[[c-.22,2.42]],k:PH.SPOT.k},"r",{})},ok:()=>sb<-.3&&!$(".pad"),nx:"这叫低杆。"},
  {t:say("拉杆，打重一点。白球撞完会自己<em>往回跑</em>。","再重一点。红点要在下面。"),in:()=>{this.miss=0},ok:shot,want:j=>j.hit==="r"&&!j.white,nx:"看见没，拉回来了。往上点就是往前跟。"},
  {t:"红球全打完，再按黄、绿、棕、蓝、粉、黑的顺序清台。<em>分高的赢</em>。",in:()=>{ph="idle";view="top";this.put({w:[c-.12,.55],y:PH.SPOT.y,g:PH.SPOT.g,n:PH.SPOT.n,b:PH.SPOT.b,p:PH.SPOT.p,k:PH.SPOT.k},"y",{at:"y",wait:1});view="top";ph="idle"}},
  {t:"会了，上场吧。忘了就去「更多」里的「怎么打」找我。",in:()=>{}}];
  TUT.run(this.L,{img:"img/yjx.webp",top:"calc(var(--sat,0px) + 44px)",blip:gd=>gd?SFX.ok():SFX.ui(),held:()=>ph==="roll"||ph==="push",cancel:()=>{this.on=0;$("#app").classList.remove("tch")},end:()=>{S.tut=1;save();const b=this.back;this.back=null;sa=sb=0;ph="idle";g=null;MODE=null;$("#ui").innerHTML="";b?b():home()}})}};
