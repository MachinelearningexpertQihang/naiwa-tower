/* ===================== 奶蛙背单词 · 配乐和音效 =====================
   都在 snd.js（tools/sound.py 离线渲染）。配乐两层：主层一直响，加层（马林巴、鼓）撕开包以后推上来 */
const MUS={b:null,g:null,hotv:0,k:1.15,vol(){return AU.mute?0:AU.bgVol*this.k},
 bus(){const c=AU.ctx;if(!c)return null;if(this.c!==c){this.c=c;this.on=0;this.P={};this.g=c.createGain();this.g.gain.value=this.vol();this.g.connect(AU.master);for(const k in __PP)this.dec(__PP[k]).then(b=>{const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.012)i++;this.P[k]={b,o:Math.max(0,i/b.sampleRate-.002)}}).catch(()=>{})}return this.g},
 dec(s){const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);const c=this.c;return new Promise((ok,no)=>{const p=c.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no)})},
 async start(){if(!this.bus()||this.on)return;this.on=1;const c=this.c;try{const m=__M.pack,[a,x]=await Promise.all([this.dec(m[0]),this.dec(m[1])]);if(c!==this.c)return;const t=c.currentTime+.05,mk=(b,v)=>{const s=c.createBufferSource(),q=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.12;s.loopEnd=.12+m[2];q.gain.value=v;s.connect(q);q.connect(this.g);s.start(t,.12);return q};mk(a,1);this.x=mk(x,this.hotv)}catch(e){this.on=0}},
 hot(v){this.hotv=v?.8:0;if(this.x&&this.c)this.x.gain.setTargetAtTime(this.hotv,this.c.currentTime,v?.35:.9)}};
/* 放一声：k 名字 v 音量 r 快慢 d 晚几秒 */
const PLAY=(k,v=1,r=1,d=0)=>{const c=AU.ctx,q=MUS.bus()&&MUS.P[k];if(!q||AU.mute&&0)return false;const s=c.createBufferSource(),g=c.createGain();s.buffer=q.b;s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(AU.sfx||AU.master);s.start(c.currentTime+d,q.o);return true};
const RND=n=>Math.random()*n|0;
Object.assign(AU,{bgmStart(){this.bgOn=true;MUS.start()},bgmStop(){},bgmMode(){},duck(sec=2){if(!MUS.g)return;const t=MUS.c.currentTime,g=MUS.g.gain;g.cancelScheduledValues(t);g.setTargetAtTime(MUS.vol()*.38,t,.06);g.setTargetAtTime(MUS.vol(),t+sec,.45)}});
{const sv=AU.setVol,sm=AU.setMute;AU.setVol=function(m,s){sv.call(this,m,s);if(MUS.g)MUS.g.gain.setTargetAtTime(MUS.vol(),MUS.c.currentTime,.08)};AU.setMute=function(m){sm.call(this,m);if(MUS.g)MUS.g.gain.setTargetAtTime(MUS.vol(),MUS.c.currentTime,.08)}}
Object.assign(SFX,{ui(){PLAY("ui",.5)},pop(){PLAY("tap",.55,1.1)},rip(){PLAY("rip",1)},flip(){PLAY("snap"+RND(2),.75,.94+Math.random()*.14)},coin(){PLAY("ok",.8)},miss(){PLAY("no",.7)},
 reveal(t){const r=t.replace("F","");PLAY(r==="SSR"?"r4":r==="SR"?"r3":r==="UR"?"r2":"r1",r==="SSR"?1:r==="SR"?.85:.5);if(t[0]==="F")PLAY("fo",.6,1,.12);if(r==="SSR")AU.duck(3.4);else if(r==="SR")AU.duck(1.4)}});
/* 手上的动静 */
const SND={/* 撕：k 撕到哪 v 手多快 */crack(k,v=1){PLAY("tr"+RND(6),(.42+k*.35)*Math.min(1.15,.55+v*.5),.86+k*.34+Math.random()*.12)},crinkle(v=.5){PLAY("crk"+RND(3),v,.9+Math.random()*.25)},slip(v=.7){PLAY("sl"+RND(3),v,.92+Math.random()*.18)},deck(){PLAY("deck",.8)},drop(){PLAY("drop",.7)},rub(y){PLAY("sl"+RND(3),.16,1.5+y*.25)},
 /* 底下压着好卡：越搓越高的一串音 */hum(k){const n=Math.min(10,k*13|0);if(n!==SND.hn){SND.hn=n;PLAY("h"+n,.45+k*.3)}}};
