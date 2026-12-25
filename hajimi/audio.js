/* ===================== 声音：夸张就完事了 ===================== */
const AU={ctx:null,b:{},mute:(()=>{try{return!!localStorage.getItem("hjm-mute")}catch(e){return false}})(),last:{},
 /* 声音通道。坑：手机上会自己停掉、卡住，所以每次点屏幕都查一遍，救不活就重建 */
 build(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const old=this.ctx;if(old){this.cur=null;try{const p=old.close();p&&p.catch(()=>{})}catch(e){}}
  const c=this.ctx=new C;this.bad=0;this.m=c.createGain();this.m.gain.value=this.mute?0:.9;const k=c.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=5;this.m.connect(k);k.connect(c.destination);this.fx=c.createGain();this.fx.gain.value=.9;this.fx.connect(this.m);this.bg=c.createGain();this.bg.gain.value=BGV;this.bg.connect(this.m);this.last={};
  const all={...(window.__HS||{}),...(window.__PV||{}),...(window.__HT||{})};for(const n in all)if(!this.b[n])this.dec(all[n]).then(d=>{if(d)this.b[n]=d});this.wake();this.mode=null;if(this.want)this.bgm(this.want)}catch(e){}},
 wake(){try{const p=this.ctx.resume();p&&p.catch(()=>{})}catch(e){}},
 unlock(){const c=this.ctx;if(!c||c.state==="closed"||this.bad||!this.tapped&&c.state!=="running"){this.tapped=1;return this.build()}this.tapped=1;
  if(c.state!=="running"){this.wake();clearTimeout(this.ck);this.ck=setTimeout(()=>{if(this.ctx===c&&c.state!=="running"&&!document.hidden)this.bad=1},400)}else if(this.want&&!this.cur)this.bgm(this.want)},
 /* 解码不用等第一次点屏幕：借离线通道先解好 */
 dec(b64){return new Promise(r=>{try{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=this.off=this.off||(O?new O(2,1,44100):this.ctx),u=Uint8Array.from(atob(b64),q=>q.charCodeAt(0)).buffer,p=o.decodeAudioData(u,r,()=>r(null));p&&p.catch&&p.catch(()=>r(null))}catch(e){r(null)}})},
 setMute(v){this.mute=v;try{localStorage.setItem("hjm-mute",v?"1":"")}catch(e){}if(this.m)this.m.gain.setTargetAtTime(v?0:.9,this.ctx.currentTime,.05)},
 play(n,v=1,r=1,dt=0,cut=0){const c=this.ctx,b=this.b[n];if(!c||!b||this.mute)return;const t=c.currentTime+dt;if(!dt&&this.last[n]&&t-this.last[n]<.03)return;this.last[n]=t;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=r;g.gain.value=v;s.start(t);if(cut){g.gain.setValueAtTime(v,t+cut);g.gain.linearRampToValueAtTime(0,t+cut+.12);s.stop(t+cut+.15)}s.connect(g);g.connect(this.fx);return s},
 osc(f0,f1,d,ty="sine",v=.3,dt=0,vib=0,out){const c=this.ctx;if(!c||this.mute&&!out)return;const t=c.currentTime+dt,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vib;lg.gain.value=f0*.12;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out||this.fx);o.start(t);o.stop(t+d+.02)},
 /* 弹簧脸：嘟嗡嗡嗡 */boing(p=1,v=.34){this.osc(170*p,120*p,.55,"triangle",v,0,13);this.osc(340*p,205*p,.4,"sine",v*.5,0,13)},
 up(d=.4,v=.2){this.osc(320,1700,d,"sine",v)},down(d=.7,v=.2){this.osc(1700,190,d,"sine",v)},pop(p=1){this.osc(420*p,980*p,.07,"sine",.3)},squeak(p=1){this.osc(900*p,1900*p,.09,"triangle",.22);this.osc(1900*p,1100*p,.10,"triangle",.18,.09)},ding(){for(const[f,t]of[[1318,0],[1976,.07],[2637,.14]])this.osc(f,f*.998,.9,"sine",.16,t)},
 purr(d=1.2){for(let i=0;i<d*24;i++)this.osc(74+i%2*8,52,.045,"sawtooth",.20,i/24)},
 slap(k=1){this.play(P(["hs0","hs1","hs2","hs3"]),.9*k+.1,.92+Math.random()*.3)},
 heavy(){this.play(P(["hl0","hl1","hl2","hl3"]),1,.82);this.play("sub0",.8);this.osc(120,34,.45,"sine",.55)},whoosh(r=1){this.play(P(["sw0","sw1"]),.75,r);this.play(P(["whoosh0","whoosh1","whoosh2"]),.4,r)},
 wu(){this.play(P(["c01","c02","c03","c04","c05","c06","c07"]),.95,1,0,3)},nage(){this.play(P(["c08","c09","c10","c11"]),.95,1,0,2.8)},hiss(){this.play(P(["c12","c13"]),1,.95+Math.random()*.15)},meow(p=1,v=.8){this.play("c14",v,p)},yelp(p=1){this.play("c14",.8,(1.5+Math.random()*.5)*p,0,.35)},
 /* 打击：k 越大越重。连着打音调一下比一下高 */
 ht(n,v=1,r=1,dt=0){this.play(n,v,r,dt)},
 hit(k=1,q){const t=performance.now();this.cb=t-(this.ct||0)<900?Math.min(9,(this.cb||0)+1):0;this.ct=t;const g=k<.8?"hs":k<1.32?"hm":k<1.85?"hl":"hx",n=g+((Math.random()*(g==="hx"?2:4))|0),r=(1+this.cb*.035)*(.95+Math.random()*.1);this.play(n,q?.6:Math.min(1.25,.8+k*.22),g==="hx"?.97+Math.random()*.06:r);if(k>1.32&&this.gM){/* 重击时把音乐压一下，显得更重 */const T=this.ctx.currentTime,G=this.bg.gain;G.cancelScheduledValues(T);G.setValueAtTime(BGV*.32,T);G.linearRampToValueAtTime(BGV,T+.38)}},
 /* ---- 配乐：真乐队渲染好的整首曲子，按需加载，首尾无缝 ---- */
 bgm(m){m=m==="idle"?"home":m;this.want=m;if(!this.ctx){if(m)this.song(m);return}if(this.mode===m&&(this.cur||this.wt||!m))return;this.mode=m;if(this.cur){const c=this.cur,t=this.ctx.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,.12);c.s.stop(t+.7);this.cur=null}if(!m)return;const id=this.wt=(this.wi=(this.wi||0)+1);
  this.song(m).then(b=>{if(this.wt===id)this.wt=0;if(this.mode!==m||!b||this.cur)return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),D=__HM[m].n/44100,of=b.duration-D>.012?.02506:0;s.buffer=b;s.loop=true;s.loopStart=of;s.loopEnd=of+D;g.gain.value=1;s.connect(g);g.connect(this.bg);this.gM=1;s.start(c.currentTime+.03,of);this.cur={s,g};this.pre()})},
 /* 没下下来、没解出来都不算数：不记着失败，下次接着试 */
 sg:{},song(m){return this.sg[m]=this.sg[m]||new Promise(r=>{let dn=0;const end=b=>{if(dn)return;dn=1;clearTimeout(T);if(!b)delete this.sg[m];r(b||null)},T=setTimeout(()=>end(null),20000),go=()=>{const d=window.__HM&&__HM[m];if(!d||!d.d)return end(null);this.dec(d.d).then(b=>{if(b)d.d="";end(b)})};if(window.__HM&&__HM[m]&&__HM[m].d)return go();const e=document.createElement("script");e.src="mus/"+m+".js"+(this.tr?"?r="+this.tr:"");e.onload=go;e.onerror=()=>{this.tr=(this.tr||0)+1;e.remove();end(null)};document.head.append(e)})},
 /* 每秒看一眼：该响没响就补上；说在响、钟却不走，就标成坏的，下次点屏幕重建 */
 dog(){const c=this.ctx;if(document.hidden)return;if(!c){if(this.want)this.song(this.want);return}if(c.state!=="running"){if(this.tapped)this.wake();return}if(c.currentTime===this.ct0)this.bad=1;this.ct0=c.currentTime;if(this.want&&!this.cur&&!this.wt)this.bgm(this.want)},
 /* 先放起来，别的曲子在后面慢慢装好 */pre(){if(this.pd)return;this.pd=1;let t=1500;for(const m of["fight","boss"]){setTimeout(()=>this.song(m),t);t+=3500}}};
const BGV=.62;
const P=a=>a[Math.random()*a.length|0];
for(const e of["pointerdown","touchend","click"])document.addEventListener(e,()=>AU.unlock(),{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(!AU.ctx)return;if(document.hidden){AU.hid=Date.now();try{const p=AU.ctx.suspend();p&&p.catch(()=>{})}catch(e){}}else{AU.ct0=-1;AU.wake()}});
AU.want="home";AU.song("home");setInterval(()=>AU.dog(),1000);/* 有的内核不点也让响：先试一次 */setTimeout(()=>{if(!AU.ctx)AU.build()},400);
