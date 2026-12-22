/* ===================== 新手教程：异世界奶蛙带着打几拍；圈合上的那一下时间会停住，等你划 ===================== */
{const h0=UI.home,p0=UI.play,e0=G.cb.rallyEnd,i0=input,t0=UI.tip,H0=UI.help;let last=null,hits=0,cl=0,mv0=0;
UI.home=function(){TUT.stop();return h0.apply(this,arguments)};UI.tip=function(t){return t0.call(this,TUT.on?"":t)};
UI.play=function(i){if(i===0&&S.tut<1&&!S.wins&&!S.best)return this.teach(()=>p0.call(this,0));return p0.apply(this,arguments)};
UI.help=function(b){H0.call(this,b);const g=$("#pop #a"),e=document.createElement("button");e.textContent="让异世界奶蛙带我练一遍";g.after(e);e.onclick=()=>{SFX.ui();paused=0;$("#pop").className="";this.teach(()=>this.home())}};
/* 讲话时、球到拍子跟前时，先停住 */
UI.tHold=()=>{if(TUT.talk)return 1;if(G.cut||!G.live||G.by!==1)return 0;const q=G.plans.filter(q=>!q.o.team).sort((a,b)=>a.t-b.t)[0];return q&&!q.act&&q.t-G.t<.065?1:0};
input=function(a){if(!TUT.on)return i0(a);if(TUT.talk)return;const sv=!G.live;if(!sv&&!UI.tHold())return;i0(a);if(!sv){last=a;hits++}};
G.cb.rallyEnd=n=>{if(!TUT.on)return e0(n);setTimeout(()=>{if(TUT.on&&G.phase==="over"){G.srv=0;nextPoint()}},900)};
UI.teach=function(done){this.begin({mode:"rally",th:"hard",op:["mint","berry"],ai:{err:0,st:0,spd:1.8,aim:.3,pow:.8,vol:.1,weak:0,drop:0,srv:0,sup:0},name:"新手教程"});G.srv=0;hits=0;last=null;const g0=G.P[0];
 /* 每一步都可能要重新发球，先提醒发球 */const sv=t=>()=>G.phase==="serve"&&!G.srv?"<em>点一下</em>屏幕，把球抛起来。":G.phase==="toss"?"球升到最高，<em>往上划</em>！":t,ck=f=>()=>{if(last&&f(last)){last=null;return 1}last=null;return 0},cl0=()=>{last=null;hits=0};
 TUT.run([{t:"哎呀，端盘子端到网球场了。我是<em>异世界奶蛙</em>，教你打球！"},
 {t:"奶蛙<em>自己会跑</em>，先学挥拍。来，发个球。"},
 {t:sv("先发个球。"),ok:()=>G.phase==="rally",nx:"发得漂亮！"},
 {t:sv("白圈缩到合上的时候，<em>往上划</em>。练习时我帮你把时间停住，接三个！"),in:cl0,ok:()=>hits>=3,nx:"三个都接住了！正式比赛圈一合上就要划。"},
 {t:sv("划的方向就是球去的方向。<em>往左上或右上斜着划</em>，打到边上去！"),in:cl0,ok:ck(a=>a.type==="up"&&Math.abs(a.dx)>.35)},
 {t:sv("<em>往下划</em>是切球，又低又飘；轻轻划一点点就是网前小球。"),in:cl0,ok:ck(a=>a.type==="down")},
 {t:sv("对手站得靠前，就<em>点一下</em>，挑个高球从它头顶过去。"),in:cl0,ok:ck(a=>a.type==="tap")},
 {t:sv("现在<em>按住屏幕，左右拖</em>，后场的奶蛙就跟着你跑。早点站好，球打得更准更快！"),in(){cl0();mv0=G.mvA||0},ok:()=>(G.mvA||0)-mv0>3,nx:"跑得真快！不拖的时候，它也会自己去接。"},
 {t:()=>G.arm?sv("准备好了，下一拍随便划！")():"能量满了会亮。点右下角的<em>大招</em>，再挥一拍！",in(){cl0();$("#sup").classList.add("tt")},ok(){if(G.stat.sup>0)return !G.cut;if(!G.arm&&G.en[0]<100){G.en[0]=100;UI.en();$("#sup").classList.add("tt")}return 0},nx:"我的盘子差点飞出去！"},
 {t:"会这些就够了。先拿 <em>4 分</em>就赢，去跟薄荷兄弟打一场吧！"}],{top:"15%",blip:g=>g?SFX.gift():SFX.ui(),held:()=>paused||G.P[0]!==g0,end(){S.tut=2;save();CL.up();done()}})}}
