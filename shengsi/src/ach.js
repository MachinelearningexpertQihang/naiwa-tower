/* ============ 成就 ============ [键, 名字, 说明, 条件]；达成送 1 枚奶蛙币，记在 SAVE.ach，云端只增不减 */
const PGK=()=>SAVE.pg||[],beat=(k,d)=>PGK().some((p,i)=>i>=(d||0)&&p&&p[k]),cntS=()=>PGK().reduce((n,p)=>n+Object.keys(p||{}).filter(k=>p[k]==="S").length,0);
const ACHS=[["tut","准备好了","学完新手教程",()=>SAVE.tut],["a1","第一枚领主印","打赢岩甲",()=>beat("brock")],["c1","起风的海","打赢雷霆，走完第一章",()=>beat("thunder")],["c2","起雾的海","打赢黑龙，走完第二章",()=>beat("dragon")],["c3","讨伐完成","打赢奶蛙大魔王",()=>beat("king")],["end","真正的结局","打赢书记官",()=>beat("curser")],
["pir","海上的朋友","打赢奶蛙海盗",()=>beat("pirate")],["gd","兄弟","打赢青龙",()=>beat("gdragon")],["run","千里走单骑","九段险路全部走完",()=>[1,2,3,4,5,6,7,8,9].every(i=>beat("w"+i))],
["nh","毫发无伤","一场首领战，一下都没挨",null],["last","背水一战","只剩一条命的时候打赢首领",null],["fast","速战速决","一分钟之内打赢一位首领",null],["pea","不靠必杀","一场首领战，没有放过必杀和大招",null],["par8","借力打力","一场打出 6 次弹反",null],["par","弹反大师","一共打出 100 次弹反",()=>(SAVE.pars||0)>=100],["sup","号角为证","放出一次满格大招",null],
["s1","名不虚传","拿到第一个 S",()=>cntS()>=1],["s10","所向披靡","一共拿到 10 个 S",()=>cntS()>=10],["s30","传奇","一共拿到 30 个 S",()=>cntS()>=30],["hard","硬骨头","在困难难度打赢任意首领",()=>[2,3].some(d=>Object.keys(PGK()[d]||{}).some(k=>!/^w/.test(k)))],["mad","不退","在恶魔难度打赢任意首领",()=>Object.keys(PGK()[3]||{}).some(k=>!/^w/.test(k))],["h3","再讨伐一次","在困难难度打赢奶蛙大魔王",()=>beat("king",2)],
["die","再来","倒下 10 次，还没放弃",()=>(SAVE.dies||0)>=10],["coin","小富翁","一共赚到 60 枚奶蛙币",()=>(SAVE.sum||0)>=60]];
const ACH={q:[],t:0,
 give(id){SAVE.ach=SAVE.ach||[];if(SAVE.ach.includes(id))return;const a=ACHS.find(q=>q[0]===id);if(!a)return;SAVE.ach.push(id);SAVE.coins+=1;this.q.push(a[1])},
 chk(){for(const a of ACHS)if(a[3]&&a[3]())this.give(a[0]);saveMeta()},
 win(k,gr,st,time){SAVE.pars=(SAVE.pars||0)+(st.parry||0);if(!/^w\d/.test(k)){if(!st.hurt)this.give("nh");if(P.hp===1&&R.maxhp>1)this.give("last");if(time<60)this.give("fast");if(!st.ex&&!st.sup)this.give("pea");if(st.parry>=6)this.give("par8");if(st.sup)this.give("sup")}this.chk()},
 /* 右上角弹一条 */draw(){if(!this.q.length)return;this.t+=1/60;const t=this.t,k=easeOut(clamp(t/.3,0,1))*clamp((3-t)/.3,0,1),w=150,x=VW-8-CR-w*k;if(this.t===1/60)SFX.kaching();slab(x,40,w,30,"#0b0b0f");slab(x+3,43,5,24,YL);txt("成就达成　+1 奶蛙币",x+15,43,{c:"#c9cada",size:10.5,shadow:false});txt(this.q[0],x+15,54,{c:"#ffd400",size:13.5,shadow:false});if(t>3){this.q.shift();this.t=0}}};
