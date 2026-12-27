/* ===================== 哈基米赛马 · 配乐 =====================
   离线渲染好的曲子（tools/music.py → mus/曲名.js，base64，B站 里 fetch 不到本地 mp3，只能用 script 标签带进来）。
   hall 大厅  tour 横穿美国  race 比赛  cup 大赛  post 进闸号角（一遍）  win 夺冠（一遍，放完回大厅）
   比赛曲有两层：最后直道把第二层（铜管、合唱、密鼓）推上来 */
const MUS={cur:null,buf:{},ld:{},want:"",k:1.5,ONE:{post:1,win:1},
 vol(){return AU.mute?0:AU.bgVol*this.k},
 bus(){const c=AU.ctx;if(!c)return null;if(this.c!==c){this.c=c;this.cur=null;this.buf={};this.g=c.createGain();this.g.gain.value=this.vol();this.g.connect(AU.master)}return this.g},
 js(n){return this.ld[n]=this.ld[n]||new Promise((ok,no)=>{if(window.__M&&__M[n])return ok();const s=document.createElement("script");s.src="mus/"+n+".js";s.onload=()=>ok();s.onerror=()=>{delete this.ld[n];no(new Error(n))};document.head.appendChild(s)})},
 dec(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const c=this.c;return new Promise((ok,no)=>{const p=c.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no)})},
 async get(n){if(this.buf[n])return this.buf[n];await this.js(n);const m=__M[n],c=this.c,b=await this.dec(m[0]),x=m[1]?await this.dec(m[1]):null;if(c!==this.c)return null;
  /* 手机内存小：长曲子最多留两首 */const k=Object.keys(this.buf).filter(q=>!this.ONE[q]);if(!this.ONE[n]&&k.length>1)for(const q of k)if(!this.cur||q!==this.cur.n){delete this.buf[q];break}return this.buf[n]={b,x,L:m[2]}},
 set(n){if(n===this.want)return;this.want=n;this.go(n)},
 async go(n){if(!this.bus()||!n)return;try{const d=await this.get(n);if(!d||this.want!==n||this.cur&&this.cur.n===n)return;this.stop(this.ONE[n]?.25:.8);const c=this.c,t=c.currentTime+.04,g=c.createGain(),one=this.ONE[n];g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+(one?.02:.35));g.connect(this.g);
   const mk=(b,v)=>{const s=c.createBufferSource(),q=c.createGain();s.buffer=b;if(!one){s.loop=true;s.loopStart=.12;s.loopEnd=.12+d.L}q.gain.value=v*(n==='hall'?.72:1);s.connect(q);q.connect(g);s.start(t,.12);return{s,q}},o=this.cur={n,g,a:mk(d.b,1),x:d.x?mk(d.x,one?.8:0):null};
   if(one)o.a.s.onended=()=>{if(this.cur===o){this.cur=null;if(this.want===n)this.set(this.nx||"hall")}}}catch(e){if(this.want===n)this.want=""}},
 stop(f=.6){const q=this.cur;if(!q)return;this.cur=null;const t=this.c.currentTime;try{q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,f/3);for(const s of[q.a,q.x])if(s)s.s.stop(t+f+.3)}catch(e){}},
 /* 最后直道：第二层推上来 */hot(v){const q=this.cur;if(q&&q.x&&!this.ONE[q.n])q.x.q.gain.setTargetAtTime(v?1:0,this.c.currentTime,.45)}};
Object.assign(AU,{bgmMode(m){if(MUS.want==="win"&&m==="hall"&&MUS.cur)return;MUS.set(m)},bgmStart(){this.bgOn=true;if(MUS.bus()&&!MUS.cur&&MUS.want)MUS.go(MUS.want)},bgmStop(){this.bgOn=false;if(MUS.c)MUS.stop(.4)},
 duck(sec=2){if(!MUS.c)return;const t=MUS.c.currentTime,g=MUS.g.gain;g.cancelScheduledValues(t);g.setTargetAtTime(MUS.vol()*.35,t,.05);g.setTargetAtTime(MUS.vol(),t+sec,.4)}});
{const sv=AU.setVol,sm=AU.setMute;AU.setVol=function(m,s){sv.call(this,m,s);if(MUS.c)MUS.g.gain.setTargetAtTime(MUS.vol(),MUS.c.currentTime,.08)};AU.setMute=function(m){sm.call(this,m);if(MUS.c)MUS.g.gain.setTargetAtTime(MUS.vol(),MUS.c.currentTime,.08)}}
/* 先把大厅和比赛的曲子拉好，开闸不等 */setTimeout(()=>{for(const n of["hall","post","race"])MUS.js(n).catch(()=>{})},1500);
