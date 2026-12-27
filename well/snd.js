// 声音全是现算的：风、滴水、脚步、贝壳、风铃、水碓、大钟、听者的喘气、追逐鼓
const SX=(()=>{let A,M,F,RV,DRY,vol=1,nb,amb,on=true,loops={};
const rnd=(a,b)=>a+Math.random()*(b-a);
function boot(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(A&&A.state==='closed')A=null;if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();const lim=A.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.connect(A.destination);M=A.createGain();M.gain.value=vol;F=A.createBiquadFilter();F.type='lowpass';F.frequency.value=19000;F.connect(M);M.connect(lim);
  const n=A.sampleRate*2;nb=A.createBuffer(1,n,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const l=A.sampleRate*3.2,ir=A.createBuffer(2,l,A.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let lp=0;for(let i=0;i<l;i++){const t=i/l;lp+=((Math.random()*2-1)-lp)*(.55-.42*t);q[i]=lp*Math.pow(1-t,2.6)}}RV=A.createConvolver();RV.buffer=ir;const w=A.createGain();w.gain.value=.9;RV.connect(w);w.connect(F);DRY=A.createGain();DRY.connect(F);amb=A.createGain();amb.gain.value=1;amb.connect(F);bed()}
 if(A.state!=='running')A.resume().catch(()=>{})}
const out=(g,wet)=>{g.connect(DRY);if(wet){const w=A.createGain();w.gain.value=wet;g.connect(w);w.connect(RV)}};
function nz(d,f,q,v,o={}){if(!A)return;const t=A.currentTime+(o.at||0),s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;s.loop=true;b.type=o.ty||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);out(g,o.w);s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
function tn(f,d,v,o={}){if(!A)return;const t=A.currentTime+(o.at||0),s=A.createOscillator(),g=A.createGain();s.type=o.ty||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.tt||d));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(g);out(g,o.w);s.start(t);s.stop(t+d+.05)}
function bed(){ // 垫底：风 + 低音
 for(const[f,q,v,sp]of[[220,.7,.16,.07],[620,1.1,.055,.11],[90,.6,.30,.05]]){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();s.buffer=nb;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=v;l.frequency.value=sp;lg.gain.value=v*.6;l.connect(lg);lg.connect(g.gain);s.connect(b);b.connect(g);g.connect(amb);s.start();l.start()}
 // 四个慢慢换的和弦，像远处有人吹
 const CH=[[110,164.8,220,246.9],[98,146.8,196,293.7],[87.3,130.8,220,261.6],[98,164.8,196,246.9]];let k=0;const go=()=>{if(!A)return;const t=A.currentTime;if(mus>0)CH[k++%4].forEach((f,i)=>{for(const dt of[-3,4]){const o=A.createOscillator(),g=A.createGain(),b=A.createBiquadFilter();o.type=i?'triangle':'sine';o.frequency.value=f;o.detune.value=dt;b.type='lowpass';b.frequency.value=700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((i?.016:.040)*mus,t+3.5);g.gain.linearRampToValueAtTime(0,t+10.5);o.connect(b);b.connect(g);g.connect(amb);const w=A.createGain();w.gain.value=.7;g.connect(w);w.connect(RV);o.start(t);o.stop(t+10.6)}});setTimeout(go,8000)};go();
 // 偶尔几个琴音、滴水
 const PN=[440,523.3,587.3,659.3,784,880];const pl=()=>{if(mus>0&&Math.random()<.75){const n=1+(Math.random()*3|0);for(let i=0;i<n;i++){const f=PN[Math.random()*6|0];tn(f,3.2,.030*mus,{at:i*.42,w:1.3});tn(f*2.01,1.6,.008*mus,{at:i*.42,w:1.2})}}setTimeout(pl,rnd(4500,9500))};setTimeout(pl,3000);
 const dr=()=>{tn(rnd(900,1700),.09,.035,{to:rnd(1900,2600),w:1.8});setTimeout(dr,rnd(1400,5200))};dr()}
let mus=1,cht;
return{boot,rnd,
 set(v,cut){if(!A)return;const t=A.currentTime;M.gain.setTargetAtTime(Math.max(0,v),t,.12);F.frequency.setTargetAtTime(cut||19000,t,.08)},music(v){mus=v},
 step(k,v=1){if(k==='shell'){for(let i=0;i<5;i++)nz(rnd(.03,.07),rnd(2300,5200),3,.30*v,{at:i*.022*Math.random()*2,w:.35});nz(.12,900,1,.25*v,{w:.3})}else if(k==='wood'){tn(rnd(105,135),.11,.30*v,{to:70,w:.35});nz(.05,rnd(700,1000),1.6,.16*v,{w:.3})}else{nz(.07,rnd(320,480),1.2,.34*v,{w:.5});nz(.03,2600,1,.05*v,{w:.4})}},
 jump(){nz(.16,500,.8,.12,{to:1100,w:.2})},land(k){this.step(k,1.5);tn(85,.16,.35,{to:48,w:.3})},cloth(){nz(.12,1500,.6,.05)},
 chime(v=1){[1318,1568,1976,2349,2637,3136].forEach((f,i)=>{const a=i*.07+Math.random()*.09;tn(f*rnd(.99,1.01),1.5,.05*v,{at:a,w:1.1});tn(f*2.76,.5,.018*v,{at:a,w:.8})})},
 thud(v=1){tn(120,.34,.62*v,{to:40,w:.9});nz(.13,420,.9,.42*v,{w:1});nz(.05,1900,1,.16*v,{w:.7})},
 creak(v=1){let f=rnd(170,240);for(let i=0;i<5;i++)nz(.06,f*rnd(.8,1.3)*2,14,.8*v,{at:i*.045,w:.6})},ratchet(v=1){nz(.045,1500,5,.50*v,{w:.8});tn(240,.07,.2*v,{ty:'square',to:120,w:.7})},scrape(){nz(.14,rnd(240,330),3,.26,{w:.3})},
 chain(){for(let i=0;i<4;i++)nz(.04,rnd(2200,3600),9,.24,{at:i*.05,w:.6})},lever(){this.creak(.8);tn(150,.2,.4,{at:.25,to:60,w:.7});nz(.06,900,2,.4,{at:.25,w:.6})},
 bell(){[73,146,176,220,293,367,440,587].forEach((f,i)=>tn(f*rnd(.996,1.004),7-i*.6,[.5,.34,.2,.18,.13,.10,.08,.05][i],{w:1.2}));nz(.25,300,.6,.9,{w:1.2})},
 stone(){for(let i=0;i<8;i++)nz(.18,rnd(90,220),1.4,.45,{at:i*.12,w:.8})},
 growl(v=1){if(!A)return;const t=A.currentTime;for(const f of[46,61,69]){const o=A.createOscillator(),g=A.createGain(),b=A.createBiquadFilter(),l=A.createOscillator(),lg=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.2,t);o.frequency.exponentialRampToValueAtTime(f*.8,t+1.7);l.frequency.value=rnd(17,27);lg.gain.value=.10*v;l.connect(lg);lg.connect(g.gain);b.type='lowpass';b.frequency.setValueAtTime(260,t);b.frequency.linearRampToValueAtTime(620,t+.5);b.frequency.linearRampToValueAtTime(150,t+1.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.20*v,t+.25);g.gain.linearRampToValueAtTime(0,t+1.8);o.connect(b);b.connect(g);out(g,1);o.start(t);l.start(t);o.stop(t+1.9);l.stop(t+1.9)}nz(1.6,240,.8,.22*v,{to:520,a:.5,w:.8})},
 whip(){nz(.28,300,.8,.6,{to:2200,w:.5});tn(70,.4,.7,{to:38,w:.6})},lid(){nz(.5,160,1.5,.4,{to:90,a:.08,w:.7})},orb(){tn(196,2.2,.12,{w:.3});tn(293.7,2,.08,{at:.1,w:.3});tn(98,2.4,.2)},
 warn(v){tn(52,.30,.55*v,{to:44});tn(52,.26,.40*v,{at:.22,to:42})},
 chase(go){clearInterval(cht);if(go&&A){let i=0;cht=setInterval(()=>{const b=i++%8;if(b===0||b===3||b===6)tn(78,.32,.62,{to:42,w:.5});if(b%2===0)nz(.05,1500,1,.12,{w:.3});if(b===4)nz(.22,420,.7,.42,{w:.7});if(i%16===1)[73.4,110,146.8].forEach(f=>tn(f,1.9,.10,{ty:'sawtooth',a:.1,w:.4}));if(i%16===9)[69.3,103.8,146.8].forEach(f=>tn(f,1.9,.10,{ty:'sawtooth',a:.1,w:.4}))},165)}},
 tick(){},get ok(){return A&&A.state==='running'}}})();
