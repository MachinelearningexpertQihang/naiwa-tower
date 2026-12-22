/* 大乱斗宣传片声音：游戏音效原样离线重放并加料 + 重鼓配乐，120 拍 30 秒 */
const SR=48000,SP={string_ensemble_1:4,church_organ:4,french_horn:4,trumpet:4,cello:4,timpani:6,taiko_drum:12,tubular_bells:6,celesta:4,kalimba:4,woodblock:12,acoustic_grand_piano:4};
async function render(log,HIT,KO){const C=new OfflineAudioContext(2,SR*30,SR),B={};const dec=async b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return C.decodeAudioData(a.buffer)};
 for(const k in SP){const S=__NWT_SF[k];for(const n in S)(B[k]=B[k]||{})[n]=await dec(S[n])}const FX={};for(const n of new Set(Object.keys(__AV_SX).concat(["k_boomx0","k_boomx1","k_boomx2","k_bigkill","laugh1","laugh2","laugh3","gaga","k_glass0","k_boss","k_whoosh0","k_schwing0","k_levelup","k_sub0","k_punchH0"])))if(__AV_SX[n])FX[n]=await dec(__AV_SX[n]);
 const out=C.createDynamicsCompressor();out.threshold.value=-9;out.ratio.value=7;out.attack.value=.002;out.release.value=.14;const M=C.createGain();M.gain.value=.8;M.connect(out);out.connect(C.destination);
 // 混响
 const ir=C.createBuffer(2,SR*3.4,SR);let sd=9;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647*2-1;for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<d.length;i++){const t=i/SR;lp+=(rr()-lp)*mixv(.55,.12,t/3.4);d[i]=lp*Math.exp(-t*1.9)*(t<.012?t/.012:1)}}function mixv(a,b,k){return a+(b-a)*k}
 const RV=C.createConvolver();RV.buffer=ir;const rg=C.createGain();rg.gain.value=.5;RV.connect(rg);rg.connect(M);
 const bus=(v,send)=>{const g=C.createGain();g.gain.value=v;g.connect(M);if(send){const s=C.createGain();s.gain.value=send;g.connect(s);s.connect(RV)}return g};
 const STR=bus(1,.5),BR=bus(1,.55),DR=bus(1,.3),SY=bus(1,.25),SF=bus(1,.18),BL=bus(1,.8);
 const nt=(ins,m,t,d,v,b,at=.005)=>{const S=B[ins],ks=Object.keys(S).map(Number);let n=ks[0];for(const k of ks)if(Math.abs(k-m)<Math.abs(n-m))n=k;const s=C.createBufferSource(),g=C.createGain();s.buffer=S[n];s.playbackRate.value=Math.pow(2,(m-n)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setValueAtTime(v,Math.max(t+at,t+d-.06));g.gain.linearRampToValueAtTime(0,t+d+.12);s.connect(g);g.connect(b);s.start(t);s.stop(t+d+.2)};
 const fx=(n,t,v,r=1,b=SF)=>{if(!FX[n]||t<0)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=FX[n];s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(b);s.start(t)};
 const nz=C.createBuffer(1,SR*4,SR);{const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rr()}
 const shp=C.createWaveShaper();{const c=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1024-1;c[i]=Math.tanh(x*3.2)}shp.curve=c}const sg=C.createGain();sg.gain.value=.42;shp.connect(sg);sg.connect(SY);
 // 铜管「嗡——」
 const braam=(m,t,d,v)=>{const f=C.createBiquadFilter();f.type="lowpass";f.Q.value=2;f.frequency.setValueAtTime(140,t);f.frequency.exponentialRampToValueAtTime(1900,t+.09);f.frequency.exponentialRampToValueAtTime(170,t+d);const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.setValueAtTime(v,t+d*.45);g.gain.exponentialRampToValueAtTime(.001,t+d);for(const[iv,dt]of[[0,-9],[0,8],[12,5],[12,-6],[7,3],[-12,0]]){const o=C.createOscillator();o.type="sawtooth";o.frequency.value=440*Math.pow(2,(m+iv-69)/12);o.detune.value=dt;const og=C.createGain();og.gain.value=iv===7?.1:.2;o.connect(og);og.connect(f);o.start(t);o.stop(t+d+.1)}f.connect(g);g.connect(shp);nt("french_horn",m+12,t,d*.8,v*.9,BR,.03);nt("trumpet",m+24,t,d*.5,v*.35,BR,.03);nt("church_organ",m,t,d*.8,v*.35,BR,.05)};
 const sub=(t,v,d=1.1,f0=120,f1=30)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.6);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(M);o.start(t);o.stop(t+d)};
 const hitN=(t,v,d,fc,type="lowpass")=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=nz;f.type=type;f.frequency.setValueAtTime(fc,t);if(type==="lowpass")f.frequency.exponentialRampToValueAtTime(160,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(DR);s.start(t,1.3);s.stop(t+d)};
 const impact=(t,v=1)=>{sub(t,.95*v,1.5,150,28);hitN(t,.55*v,.9,5200);nt("taiko_drum",36,t,1.6,1.3*v,DR);nt("taiko_drum",31,t,1.6,1.1*v,DR);nt("timpani",38,t,1.6,.9*v,DR);fx("k_boomx1",t,.8*v,.7,DR)};
 const riser=(t,d,v)=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=nz;f.type="bandpass";f.Q.value=2.2;f.frequency.setValueAtTime(240,t);f.frequency.exponentialRampToValueAtTime(7500,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+d);g.gain.setValueAtTime(0,t+d);s.connect(f);f.connect(g);g.connect(SY);s.start(t);s.stop(t+d+.01);for(const dt of[-8,8]){const o=C.createOscillator(),q=C.createGain();o.type="sawtooth";o.frequency.setValueAtTime(146,t);o.frequency.exponentialRampToValueAtTime(880,t+d);o.detune.value=dt;q.gain.setValueAtTime(.001,t);q.gain.exponentialRampToValueAtTime(v*.16,t+d);q.gain.setValueAtTime(0,t+d);o.connect(q);q.connect(SY);o.start(t);o.stop(t+d+.01)}};
 const heart=(t,v)=>{sub(t,v,.32,72,38);sub(t+.19,v*.7,.3,66,36)};
 // —— 鼓组：八分 + 十六分太鼓 ——
 const drums=(a,b,v)=>{for(let t=a,i=0;t<b-.01;t+=.125,i++){const s=i%16,ac=[0,3,6,8,11,14].includes(s);nt("taiko_drum",ac?36:43,t,.5,(ac?.8:.24)*v,DR);if(s%8===0){sub(t,.62*v,.34,130,42);hitN(t,.16*v,.12,3000)}if(s%8===4){hitN(t,.36*v,.24,2600,"highpass");nt("timpani",s===12?45:38,t,.5,.65*v,DR);fx("k_punchH0",t,.3*v,.8,DR)}if(i%2===0)hitN(t,.07*v,.05,8000,"highpass")}};
 const ost=(a,b,roots,k,v)=>{for(let t=a,i=0;t<b-.01;t+=.125,i++){const r=roots[Math.floor((t-a)/1)%roots.length]+k,p=[0,0,7,0,12,0,7,3][i%8];nt("string_ensemble_1",r+12+p,t,.1,(i%4===0?.42:.27)*v,STR);nt("cello",r+(i%8===0?-0:p),t,.11,(i%4===0?.55:.32)*v,STR);if(i%8===0){nt("cello",r-12,t,.95,.5*v,STR);braam(r-12,t,.9,.24*v)}}};
 const mel=(L,a,k,v)=>L.forEach(([b,d,m])=>{nt("french_horn",m+k-12,a+b*.5,d*.5,.62*v,BR,.02);nt("trumpet",m+k,a+b*.5,d*.5,.3*v,BR,.02);nt("string_ensemble_1",m+k+12,a+b*.5,d*.5,.24*v,STR,.03)});

 // —— 游戏音效重放 ——
 let now=0;const P=new Proxy(C,{get(t,k){if(k==="currentTime")return now;if(k==="state")return"running";const v=t[k];return typeof v==="function"?v.bind(t):v},set(t,k,v){t[k]=v;return true}});
 window.AudioContext=function(){return P};AU.ctx=null;AU.sfxVol=1;AU.unlock();AU.smpLoad();for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,60));if(Object.keys(AU.sb).length>=Object.keys(__PS).length&&Object.keys(AU.bufs).length>=5)break}
 const GG=C.createGain();GG.gain.value=1.25;GG.connect(out);try{AU.master.disconnect()}catch(e){}AU.master.connect(GG);const O={AU,SN};
 for(const[t,o,k,a]of log){if(o==="SN"&&k==="boom")a[0]=(a[0]||1)*.8;now=Math.max(0,t);try{O[o][k](...a)}catch(e){}}
 const G=(t,o,k,...a)=>{now=t;try{O[o][k](...a)}catch(e){}};const ob={jit:0};
 // 加料：超大重击 = 次低音 + 三层爆炸 + 失真轰 + 碎玻璃 + 怪声
 const mega=(t,v=1)=>{impact(t,1.15*v);sub(t,.9*v,2,210,24);fx("k_boomx0",t,1.1*v,.6);fx("k_boomx2",t+.03,.9*v,.85);fx("k_bigkill",t,.9*v,.75);fx("k_impact",t,1*v,.7);fx("k_punchH2",t,1.2*v,.8);hitN(t,.8*v,1.4,7000);braam(26,t,1.3,.7*v)};
 const smash=(t,v=1)=>{fx("k_punchH0",t,1.1*v,.85);fx("k_punchH3",t+.012,.9*v,1.1);fx("k_boomx1",t,.8*v,1);sub(t,.7*v,.7,170,34);hitN(t,.4*v,.35,6000)};
 const whip=(t,v=.7,r=1)=>{fx("k_whoosh1",t,v,r);fx("k_whoosh3",t+.03,v*.8,r*.8)};
 const spring=(t,v,up=1)=>{const o=C.createOscillator(),q=C.createGain();o.type="triangle";for(let i=0;i<16;i++)o.frequency.setValueAtTime((180+i*(up?26:-6))+(i%2?130:-50)*(1-i/18),t+i*.03);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+.55);o.connect(q);q.connect(M);o.start(t);o.stop(t+.56)};
 const wind=(t,d,v,a,b)=>{const o=C.createOscillator(),q=C.createGain(),f=C.createBiquadFilter();o.type="sawtooth";o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);f.type="bandpass";f.Q.value=3;f.frequency.setValueAtTime(a*4,t);f.frequency.exponentialRampToValueAtTime(b*3,t+d);q.gain.setValueAtTime(.02,t);q.gain.linearRampToValueAtTime(v,t+d*.95);q.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(q);q.connect(SY);o.start(t);o.stop(t+d+.02)};
 // —— 0~3 抬头、蓄拳 ——
 heart(.1,.9);heart(.8,1);heart(1.45,.8);nt("cello",26+12,.0,2.6,.45,STR,.6);nt("string_ensemble_1",62,.3,2,.12,STR,.9);nt("string_ensemble_1",63,.3,2,.10,STR,.9);
 impact(.55,.55);fx("k_schwing0",1.5,1,.8);fx("k_bell",1.5,.6,2);impact(1.5,.7);braam(26,1.5,.8,.6);
 riser(1.7,1.0,.6);wind(2.05,.42,.5,70,420);fx("k_thud0",2.1,.7,.6);for(let i=0;i<10;i++)nt("woodblock",60,2.05+i*.04,.08,.2+i*.04,DR);
 whip(2.6,1.3,.6);whip(2.72,1.2,.9);wind(2.6,.36,.7,1800,120);
 // —— 3~7 碎屏、亮相 ——
 mega(3,1.25);["k_glassH0","k_glassH1","k_glassH2","k_glass0","k_glass1","k_icecrack"].forEach((n,i)=>fx(n,3+i*.03,1.1,.75+i*.12));G(3.25,"SN","boing",1,.4);
 [[3,"k_clankH0","k_clankH1",29],[3.75,"k_whoosh0","gaga",32],[4.5,"k_icecrack","k_glassH1",34],[5.25,"k_schwing1","k_punchH4",36]].forEach(([t,a,b,m],i)=>{if(i){impact(t,1);smash(t,.9)}braam(m-3,t,.72,.85);fx(a,t+.03,1.2,.8);fx(b,t+.10,b==="gaga"?1.1:1,b==="gaga"?.62:.9);whip(t+.60,.8,1.2)});
 for(let i=0;i<8;i++)nt("taiko_drum",40,3.25+(i>>1)*.75+(i%2)*.25,.4,.7,DR);
 impact(6,.8);for(let i=0;i<9;i++){const t=6+i*.055+.12;fx("k_thud"+(i%5),t,.9,.8+i*.07);fx("k_knock"+(i%3),t,.6,.8+i*.09)}G(6.1,"SN","boing",1.4,.3);mega(6.5,.75);G(6.55,"SN","horn",.3);fx("laugh2",6.62,.9);
 // —— 7~13 玩法 ——
 drums(7,10,1.05);ost(7,10,[38,34,41],0,.95);mel([[0,1.9,74],[2,1,77],[3,1.9,81],[5,1,79]],7,0,.75);impact(7,.9);impact(8.5,.95);
 heart(10.05,.9);heart(10.5,1);wind(10,HIT-10,.75,60,900);riser(10,HIT-10,.8);spring(10.05,.35);for(let t=10,i=0;t<HIT-.05;i++){nt("taiko_drum",38,t,.2,.2+i*.05,DR);t+=Math.max(.05,.16-i*.008)}
 mega(HIT,1.45);fx("k_glassH0",HIT+.02,.9,.6);fx("gaga",HIT+.2,1.2,.55);wind(HIT+.42,.7,.45,300,2400);whip(HIT+.42,1.4,.7);G(HIT+.45,"SN","slide",1,.4,.7);
 mega(KO,.9);G(KO+.08,"SN","horn",.32);mega(KO+.34,.8);["k_glass0","k_glassH2","k_icecrack"].forEach((n,i)=>fx(n,KO+.34+i*.03,1.2,.7+i*.15));G(KO+.5,"SN","boing",.7,.45);fx("laugh1",KO+.72,1.3);fx("k_slime0",KO+.36,1.4,.7);
 // —— 13~18 大招 ——
 drums(13,18,1.2);ost(13,18,[38,41,34,36,38],0,1.1);mel([[0,1.9,81],[2,1.9,84],[4,1.9,82],[6,1.9,79],[8,1.9,86]],13,0,1);
 for(let i=0;i<5;i++){impact(13+i,1.05);braam([26,29,22,24,26][i]+0,13+i,.8,.5)}
 {const o=C.createOscillator(),q=C.createGain();o.type="sawtooth";o.frequency.setValueAtTime(70,13.2);o.frequency.linearRampToValueAtTime(110,14);q.gain.setValueAtTime(.45,13.2);q.gain.setValueAtTime(.45,13.9);q.gain.linearRampToValueAtTime(0,14);o.connect(q);q.connect(shp);o.start(13.2);o.stop(14)}for(let i=0;i<9;i++)fx("k_firew"+(i%2),13.25+i*.08,.45,.7+i*.05);
 whip(14.1,1.2,.5);wind(14.05,.38,.5,1600,140);mega(14.44,1.15);fx("k_clankH0",14.45,1.2,.6);for(let i=0;i<7;i++)fx("k_rock"+(i%3),14.5+i*.05,.8,.8+i*.06);
 [15.1,15.3,15.5,15.7,15.85].forEach((t,i)=>{fx("k_boomx"+(i%3),t,1,.75+i*.05);sub(t,.55,.5,130,36);fx("k_rock"+(i%3),t,.8,.8)});
 ["k_icecrack","k_glassH0","k_glassH1"].forEach((n,i)=>fx(n,16.27+i*.04,1.4,.65+i*.15));hitN(16.2,.4,.8,4000,"highpass");
 for(let i=0;i<8;i++){fx("k_slash"+(i%3),17.04+i*.12,1,.85+i*.06);fx("k_schwing"+(i%3),17.05+i*.12,.45,1+i*.05)}
 // —— 18~20.5 混战 ——
 drums(18,20.5,1.3);ost(18,20.5,[38,34,36],2,1.2);mel([[0,.9,81],[1,.9,81],[2,1.9,86],[4,.9,84]],18,0,1);impact(18,1.1);for(let i=0;i<9;i++)smash(18.25+i*.25,.35);riser(19.5,1,.6);
 // —— 20.5 静 → 安迪 → 炸 ——
 fx("k_draw",20.5,.9,.6);{const o=C.createOscillator(),q=C.createGain();o.frequency.setValueAtTime(900,20.5);o.frequency.exponentialRampToValueAtTime(40,20.85);q.gain.setValueAtTime(.35,20.5);q.gain.linearRampToValueAtTime(0,20.86);o.connect(q);q.connect(M);o.start(20.5);o.stop(20.9)}
 spring(20.9,.3);fx("andi",21.08,2.6,1);fx("andi",21.2,.7,.98,BL);
 mega(21.6,1.6);mega(21.72,.9);for(let i=0;i<7;i++)fx("k_boomx"+(i%3),21.6+i*.07,.9,.6+i*.07);fx("laugh3",21.8,.8,.8);
 // —— 22~26 影子 ——
 impact(22,.7);nt("cello",38,22,1.5,.5,STR,.1);nt("string_ensemble_1",75,22,1.4,.2,STR,.3);nt("string_ensemble_1",74,22,1.4,.2,STR,.3);wind(22.1,.45,.4,90,700);mega(22.55,.8);fx("gaga",22.6,1.3,.5);fx("gaga",22.68,.8,.42,BL);braam(27,22.55,.95,.8);riser(23,.5,.6);
 drums(23.5,26,1.2);ost(23.5,26,[38,34,41],3,1.15);mel([[0,1.9,74],[2,.9,77],[3,1.9,81]],23.5,3,1);impact(23.5,1.1);for(let i=0;i<5;i++)impact(24+i*.5,.35);
 // —— 26 对冲 → 27 片名 ——
 riser(26,.97,1);wind(26,.96,.7,60,1400);braam(26,26,.95,.8);for(let i=0;i<16;i++)nt("taiko_drum",38,26+i*.06,.2,.35+i*.07,DR);fx("laugh1",26.05,.6,.55);whip(26.6,1.3,.6);
 mega(27,1.7);["k_glassH0","k_clankH1"].forEach(n=>fx(n,27.02,1,.6));[28,40,47].forEach(m=>nt("cello",m,27,2.6,.6,STR));[40,47,52,56,59].forEach(m=>nt("church_organ",m,27,2.6,.24,BR,.01));[64,68,71,76].forEach(m=>{nt("trumpet",m,27,1.9,.34,BR,.01);nt("string_ensemble_1",m+12,27,2.6,.24,STR,.02)});[52,59,64].forEach(m=>nt("french_horn",m,27,2.2,.6,BR,.01));[64,76].forEach(m=>nt("tubular_bells",m,27,2.8,.5,BL));
 mega(28,.6);fx("k_schwing0",28.02,.7);fx("laugh1",28.5,1.7);G(29.25,"SN","toot",.35);
 const buf=await C.startRendering();return[buf.getChannelData(0),buf.getChannelData(1)]}
