/* ===================== 奶蛙幸存者 · 声音 =====================
   全部用 WebAudio 现场合成：方波旋律 + 三角波低音 + 噪声鼓，像老游戏机。笑声是录好的那段。 */
const AU={ctx:null,master:null,mus:null,sfxG:null,cur:null,step:0,next:0,last:{},mute:false,vox:{},
 unlock(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
  this.master=c.createGain();this.master.gain.value=.8;this.master.connect(c.destination);
  this.mus=c.createGain();this.mus.gain.value=.32;this.mus.connect(this.master);
  this.sfxG=c.createGain();this.sfxG.gain.value=.55;this.sfxG.connect(this.master);
  const nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=nb;
  for(const k in window.__VOX||{}){const b=Uint8Array.from(atob(__VOX[k]),ch=>ch.charCodeAt(0));c.decodeAudioData(b.buffer.slice(0),buf=>this.vox[k]=buf,()=>{})}
  setInterval(()=>this.tick(),40);if(this.want)this.music(this.want)},
 tone(type,f,t,d,v,out,slide){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out||this.sfxG);o.start(t);o.stop(t+d+.02)},
 nz(t,d,v,hp,out){const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;f.type="highpass";f.frequency.value=hp||1000;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(out||this.sfxG);s.start(t);s.stop(t+d+.02)},
 /* 音效：同一种音效 40ms 内只响一次，免得几十只怪同时被打时炸耳朵 */
 sfx(k){if(!this.ctx)return;const now=this.ctx.currentTime;if(this.last[k]&&now-this.last[k]<(k==="hit"?.05:.04))return;this.last[k]=now;const t=now+.005;
  switch(k){
   case"shoot":this.tone("square",880,t,.06,.08,null,440);break;
   case"coin":this.tone("square",1320,t,.05,.07);this.tone("square",1760,t+.05,.08,.06);break;
   case"laser":this.tone("sawtooth",1600,t,.25,.09,null,200);break;
   case"throw":this.tone("triangle",300,t,.15,.15,null,600);break;
   case"stab":this.nz(t,.05,.12,2500);break;
   case"swing":this.nz(t,.12,.14,800);this.tone("triangle",200,t,.1,.12,null,90);break;
   case"hit":this.tone("square",220,t,.05,.06,null,110);break;
   case"pop":this.tone("square",520,t,.08,.07,null,1040);this.nz(t,.05,.05,3000);break;
   case"boom":this.nz(t,.3,.25,200);this.tone("triangle",120,t,.3,.25,null,40);break;
   case"pick":this.tone("square",1046+Math.random()*80,t,.05,.05);break;
   case"heal":[523,659,784].forEach((f,i)=>this.tone("square",f,t+i*.05,.08,.06));break;
   case"hurt":this.tone("sawtooth",300,t,.18,.16,null,80);this.nz(t,.1,.15,600);break;
   case"lv":[523,659,784,1046].forEach((f,i)=>this.tone("square",f,t+i*.06,.12,.08));break;
   case"buy":[784,1046].forEach((f,i)=>this.tone("square",f,t+i*.07,.1,.08));break;
   case"ui":this.tone("square",660,t,.05,.06);break;
   case"no":this.tone("square",160,t,.15,.1);break;
   case"clear":[523,659,784,1046,1318].forEach((f,i)=>this.tone("square",f,t+i*.08,.18,.08));break;
   case"boss":this.tone("sawtooth",80,t,1,.25,null,40);this.nz(t,.8,.2,100);break;
   case"bossdie":this.nz(t,1.2,.3,100);[784,659,523,392].forEach((f,i)=>this.tone("square",f,t+i*.12,.25,.1));break;
   case"die":[392,330,262,196].forEach((f,i)=>this.tone("square",f,t+i*.15,.25,.1));break;
  }},
 laugh(){if(!this.ctx)return;const b=this.vox[Math.random()<.5?"laugh1":"laugh2"];if(!b)return;const s=this.ctx.createBufferSource();s.buffer=b;const g=this.ctx.createGain();g.gain.value=1.1;s.connect(g);g.connect(this.master);s.start()},
 /* ---------- 音乐：每首 = 速度 + 和弦进行 + 旋律（16 分音符一格，0 = 休止） ---------- */
 SONGS:{
  title:{bpm:112,ch:[[57,60,64],[53,57,60],[55,59,62],[52,55,59]],lead:[69,0,72,0,76,0,74,72,0,69,0,67,69,0,0,0, 65,0,69,0,72,0,71,69,0,67,0,65,64,0,0,0],drum:"k.h.s.h.k.h.s.hh"},
  fight:{bpm:150,ch:[[57,60,64],[57,60,64],[53,57,60],[55,59,62]],lead:[69,69,0,72,0,69,76,0,74,0,72,0,71,72,0,0, 69,69,0,72,0,69,77,0,76,74,72,0,74,0,76,0, 72,0,69,0,72,74,76,0,79,0,77,76,74,0,72,0, 71,0,72,0,74,0,71,0,69,0,0,0,68,0,69,0],drum:"k.hsk.hsk.hsk.hs"},
  boss:{bpm:164,ch:[[52,55,59],[52,55,59],[48,52,55],[50,53,57]],lead:[64,0,64,67,0,64,71,0,70,0,67,0,64,0,62,0, 64,0,64,67,0,64,72,0,71,70,67,0,66,0,67,0],drum:"kkhskkhskkhsk.ss"},
  shop:{bpm:100,ch:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],lead:[72,0,76,0,79,0,76,0,74,0,72,0,71,0,74,0, 72,0,69,0,72,0,76,0,77,76,74,0,72,0,0,0],drum:"k...h...s...h..."},
 },
 music(k){this.want=k;if(!this.ctx)return;if(this.cur===k)return;this.cur=k;this.step=0;this.next=this.ctx.currentTime+.08},
 tick(){if(!this.ctx||!this.cur||this.mute)return;const S=this.SONGS[this.cur],c=this.ctx,sp=60/S.bpm/4;
  while(this.next<c.currentTime+.15){const i=this.step,t=this.next;
   const bar=Math.floor(i/16)%S.ch.length,ch=S.ch[bar],pos=i%16;
   // 低音：每拍根音，八度跳
   if(pos%2===0)this.tone("triangle",this.f(ch[0]-12+(pos%4===2?12:0)),t,sp*1.8,.22,this.mus);
   // 和弦琶音
   if(this.cur!=="shop"||pos%2===0)this.tone("square",this.f(ch[pos%3]+12),t,sp*.9,.035,this.mus);
   const n=S.lead[i%S.lead.length];if(n)this.tone("square",this.f(n),t,sp*1.6,.07,this.mus);
   const d=S.drum[pos];if(d==="k")this.tone("sine",150,t,.12,.4,this.mus,45);else if(d==="s")this.nz(t,.1,.18,1500,this.mus);else if(d==="h")this.nz(t,.03,.06,7000,this.mus);
   this.step++;this.next+=sp}},
 f(m){return 440*Math.pow(2,(m-69)/12)},
};
