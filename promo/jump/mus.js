/* 奶蛙跳动商业片声音：重鼓配乐 + 每次划屏的音效，120 拍 30 秒（乐器和重击的写法沿用 promo/brawl/mus.js） */
const SR=48000,SP={string_ensemble_1:4,church_organ:4,french_horn:4,trumpet:4,cello:4,timpani:6,taiko_drum:12,tubular_bells:6,celesta:4,kalimba:4,woodblock:12,acoustic_grand_piano:4};
async function render(SW,SR0){const C=new OfflineAudioContext(2,SR*30,SR),B={};const dec=async b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return C.decodeAudioData(a.buffer)};
 for(const k in SP){const S=__NWT_SF[k];for(const n in S)(B[k]=B[k]||{})[n]=await dec(S[n])}const FX={};for(const n of new Set(Object.keys(__AV_SX).concat(["k_boomx0","k_boomx1","k_boomx2","k_bigkill","laugh1","laugh2","laugh3","gaga","k_glass0","k_boss","k_whoosh0","k_schwing0","k_levelup","k_sub0","k_punchH0"].concat(Object.keys(__AV_SX)))))if(__AV_SX[n])FX[n]=await dec(__AV_SX[n]);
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

 const mega=(t,v=1)=>{impact(t,1.15*v);sub(t,.9*v,2,210,24);fx("k_boomx0",t,1.1*v,.6);fx("k_boomx2",t+.03,.9*v,.85);fx("k_bigkill",t,.9*v,.75);fx("k_impact",t,1*v,.7);fx("k_punchH2",t,1.2*v,.8);hitN(t,.8*v,1.4,7000);braam(26,t,1.3,.7*v)};
 const smash=(t,v=1)=>{fx("k_punchH0",t,1.1*v,.85);fx("k_punchH3",t+.012,.9*v,1.1);fx("k_boomx1",t,.8*v,1);sub(t,.7*v,.7,170,34);hitN(t,.4*v,.35,6000)};
 const whip=(t,v=.7,r=1)=>{fx("k_whoosh1",t,v,r);fx("k_whoosh3",t+.03,v*.8,r*.8)};
 const spring=(t,v,up=1)=>{const o=C.createOscillator(),q=C.createGain();o.type="triangle";for(let i=0;i<16;i++)o.frequency.setValueAtTime((180+i*(up?26:-6))+(i%2?130:-50)*(1-i/18),t+i*.03);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+.55);o.connect(q);q.connect(M);o.start(t);o.stop(t+.56)};
 const wind=(t,d,v,a,b)=>{const o=C.createOscillator(),q=C.createGain(),f=C.createBiquadFilter();o.type="sawtooth";o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);f.type="bandpass";f.Q.value=3;f.frequency.setValueAtTime(a*4,t);f.frequency.exponentialRampToValueAtTime(b*3,t+d);q.gain.setValueAtTime(.02,t);q.gain.linearRampToValueAtTime(v,t+d*.95);q.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(q);q.connect(SY);o.start(t);o.stop(t+d+.02)};
 // 划一下：呼——啪，越划音越高
 const swipe=(t,v=1,r=1)=>{whip(t-.05,.85*v,r);fx("k_whoosh0",t,.7*v,1.2*r);fx("k_thud"+(Math.round(t*7)%5),t+.13,.9*v,.9*r);sub(t+.12,.6*v,.35,150,42);hitN(t+.12,.28*v,.12,5000)};
 // 0~2.5 黑场心跳
 heart(.25,1);heart(1.05,1.1);heart(1.75,1.2);nt("cello",38,0,2.4,.4,STR,.8);nt("string_ensemble_1",62,.2,2.1,.12,STR,.8);nt("string_ensemble_1",63,.2,2.1,.11,STR,.8);fx("k_thud0",.7,1,.7);impact(.95,.6);braam(26,.95,.9,.5);riser(1.5,1,.8);for(let i=0;i<12;i++)nt("woodblock",60,1.7+i*.05,.06,.12+i*.03,DR);whip(2.2,1.3,.6);wind(2.18,.3,.8,1600,160);
 // 2.5 炸
 mega(2.5,1.5);["k_glass0","k_glass1","k_glass2","k_glassH0","k_glassH1"].forEach((n,i)=>fx(n,2.5+i*.03,1.2,.7+i*.13));fx("laugh2",2.62,1.6);[2.85,3.4,3.55].forEach(t=>smash(t,.75));mega(3.95,.95);braam(29,3.95,.6,.6);fx("laugh1",4.05,1.2);drums(3,4.5,.8);riser(4.3,.7,.7);whip(4.4,1,.7);
 // 5~11 一直刷
 drums(5,9.5,1.4);ost(5,9.5,[38,38,34,41,36],0,.9);mel([[0,1.9,74],[2,1,77],[3,1.9,81],[5,1,79],[6,1.9,77],[8,.9,81]],5,0,.8);
 drums(9.5,11,1.35);ost(9.5,11,[38,41],2,1.1);riser(9.5,1.4,.8);SW.forEach((t,i)=>{swipe(t,t>=9.5&&t<11?.85:1.1,.85+(t>=9.5&&t<11?(i-5)*.07:(i%3)*.06));if(t<9.4)impact(t,.75)});
 // 双击喜欢
 [7.43,7.6].forEach(t=>{fx("k_slime0",t,1.3,1.3);sub(t,.5,.2,200,80)});[0,4,7,12,16].forEach((n,i)=>nt("celesta",86+n,7.6+i*.05,.6,.7,SY));fx("k_levelup",7.62,.8);fx("laugh3",7.7,1.5);
 // 11~11.75 收住 → 点一下
 heart(11.05,1);fx("k_draw",11,.7,.7);riser(11.05,.68,1);mega(11.75,1.5);fx("k_click",11.74,1.5);fx("k_levelup",11.8,.9);[76,81,88].forEach(m=>nt("tubular_bells",m,11.75,2,.35,BR));
 drums(12,15.5,1.2);ost(12,15.5,[38,34,41,36],2,1.05);mel([[0,1.9,76],[2,1.9,79],[4,1.9,83],[6,.9,81]],12,0,.95);impact(12.5,.7);impact(13.5,.9);impact(14.5,1);for(let i=0;i<4;i++)fx("k_firew"+(i%2),12.1+i*.33,.5,.9+i*.1);riser(14.7,.8,1);wind(15.05,.45,.7,100,2000);
 // 15.5~17 拉远数数 → 120
 mega(15.5,1.2);for(let t=15.7,i=0;t<16.98;i++){fx("k_tick"+(i%3),t,.9,1+i*.018);nt("woodblock",62+i*.4,t,.05,.3,DR);t+=Math.max(.028,.09-i*.0016)}wind(15.6,1.4,.5,1400,180);riser(16,.98,.8);
 mega(17,1.6);[38,45,50,54,57].forEach(m=>nt("church_organ",m,17,1.4,.26,BR,.01));braam(26,17,1.3,.9);["k_coins0","k_coins1"].forEach((n,i)=>fx(n,17.05+i*.1,1));
 // 18.4 拼奶蛙
 for(let i=0;i<26;i++){fx("k_flip"+(i%3),18.4+i*.036,.7,.8+i*.03);fx("k_knock"+(i%3),18.42+i*.038,.45,.8+i*.03)}riser(18.4,1.08,.9);wind(18.4,1.05,.6,120,1500);
 mega(19.5,1.35);fx("laugh1",19.6,2);fx("laugh2",19.95,1.5);drums(19.5,20.5,1.1);[50,57,62,66,69].forEach(m=>nt("string_ensemble_1",m,19.5,1,.24,STR));
 // 20.6 对冲
 mega(20.6,1.1);["k_glass1","k_glass2"].forEach((n,i)=>fx(n,20.62+i*.04,1.2,.7));impact(21,1.1);smash(21,1);braam(27,21,.6,.8);fx("k_schwing0",21.02,1);impact(21.75,1.2);smash(21.75,1);braam(24,21.75,.7,1);fx("k_boss",21.78,1.1,.8);impact(22.45,1);
 for(let i=0;i<18;i++)nt("taiko_drum",38,22.5+i*.055,.2,.3+i*.06,DR);riser(22.5,1,1.1);wind(23,.48,.9,80,1700);whip(23.35,1.3,.6);
 mega(23.5,1.8);mega(23.6,.9);for(let i=0;i<6;i++)fx("k_boomx"+(i%3),23.5+i*.07,.9,.6+i*.08);fx("gaga",23.7,1.3,.6);riser(24,.5,.8);
 // 24.5 片名
 mega(24.5,1.6);impact(24.62,1);[38,45,50,54,57,62].forEach(m=>nt("church_organ",m,24.5,2,.2,BR,.01));fx("andi",24.95,2.8,1);fx("andi",25.05,.7,.98,BL);
 drums(25.5,29,1.7);ost(25.5,29,[38,34,41,38],2,1.5);for(let t=25.5;t<29;t+=.5)impact(t,.8);mel([[0,1.9,81],[2,1,84],[3,1.9,86],[5,1.9,84],[7,1.6,86]],25,0,1.5);SR0.forEach((t,i)=>swipe(t,.75,.9+(i%4)*.08));fx("k_levelup",25.5,.9);fx("laugh3",27.2,1.3);
 mega(29,1.1);[38,50,57,62,66].forEach(m=>nt("string_ensemble_1",m,29,.9,.3,STR));fx("laugh1",29.15,1.4);
 const buf=await C.startRendering();return[buf.getChannelData(0),buf.getChannelData(1)]}
