/* 预告片配乐：120 拍，30 秒。D 小调 → 20 秒升到 E 小调 → 24 秒落在 E 大调 */
const SR=48000,SP={string_ensemble_1:4,church_organ:4,french_horn:4,trumpet:4,cello:4,timpani:6,taiko_drum:12,tubular_bells:6,celesta:4,kalimba:4,woodblock:12,acoustic_grand_piano:4};
async function render(log){const C=new OfflineAudioContext(2,SR*30,SR),B={};const dec=async b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return C.decodeAudioData(a.buffer)};
 for(const k in SP){const S=__NWT_SF[k];for(const n in S)(B[k]=B[k]||{})[n]=await dec(S[n])}const FX={};for(const n of new Set(log.map(l=>l[1]).concat(["k_boomx0","k_boomx1","k_boomx2","k_bigkill","laugh1","laugh2","laugh3","gaga","k_glass0","k_boss","k_whoosh0","k_schwing0","k_levelup","k_sub0","k_punchH0"])))if(__AV_SX[n])FX[n]=await dec(__AV_SX[n]);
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
 // —— 0~4 平静 ——
 [[74,.1],[77,.6],[81,1.1],[79,1.6]].forEach(([m,t])=>nt("celesta",m,t,1.4,.5,BL));[50,57,62].forEach(m=>nt("string_ensemble_1",m,.05,3.9,.13,STR,.9));
 heart(2,.5);heart(2.75,.62);heart(3.4,.75);riser(2.1,1.86,.3);nt("cello",38,2,1.9,.5,STR,.5);nt("cello",39,2.9,1,.45,STR,.3);fx("k_boss",2.2,.35,.6);
 for(let i=0;i<8;i++)nt("taiko_drum",36,3+i*.125,.4,.1+i*.05,DR);
 // —— 4~7 首领 ——
 impact(4,1);braam(26,4,1.05,.85);impact(5,.85);braam(29,5,.55,.8);impact(5.5,.85);braam(27,5.5,.55,.8);impact(6,1.1);braam(26,6,1.25,1);nt("string_ensemble_1",74,6,.9,.3,STR);nt("string_ensemble_1",75,6,.9,.3,STR);fx("gaga",6.15,.7,.5);
 [4,5,6].forEach(t=>nt("tubular_bells",62,t,2,.35,BL));
 // —— 7~8 拉弹弓 ——
 riser(7,.74,.6);for(let i=0;i<12;i++)nt("woodblock",60,7+i*.062,.1,.12+i*.03,DR);{const o=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();o.type="sawtooth";o.frequency.setValueAtTime(55,7);o.frequency.linearRampToValueAtTime(190,7.72);f.type="bandpass";f.frequency.value=900;f.Q.value=5;g.gain.setValueAtTime(.05,7);g.gain.linearRampToValueAtTime(.4,7.72);g.gain.setValueAtTime(0,7.74);o.connect(f);f.connect(g);g.connect(SY);o.start(7);o.stop(7.75)}
 // —— 鼓组：八分 + 十六分太鼓 ——
 const drums=(a,b,v)=>{for(let t=a,i=0;t<b-.01;t+=.125,i++){const s=i%16,ac=[0,3,6,8,11,14].includes(s);nt("taiko_drum",ac?36:43,t,.5,(ac?.8:.24)*v,DR);if(s%8===0){sub(t,.62*v,.34,130,42);hitN(t,.16*v,.12,3000)}if(s%8===4){hitN(t,.36*v,.24,2600,"highpass");nt("timpani",s===12?45:38,t,.5,.65*v,DR);fx("k_punchH0",t,.3*v,.8,DR)}if(i%2===0)hitN(t,.07*v,.05,8000,"highpass")}};
 const ost=(a,b,roots,k,v)=>{for(let t=a,i=0;t<b-.01;t+=.125,i++){const r=roots[Math.floor((t-a)/1)%roots.length]+k,p=[0,0,7,0,12,0,7,3][i%8];nt("string_ensemble_1",r+12+p,t,.1,(i%4===0?.42:.27)*v,STR);nt("cello",r+(i%8===0?-0:p),t,.11,(i%4===0?.55:.32)*v,STR);if(i%8===0){nt("cello",r-12,t,.95,.5*v,STR);braam(r-12,t,.9,.24*v)}}};
 const mel=(L,a,k,v)=>L.forEach(([b,d,m])=>{nt("french_horn",m+k-12,a+b*.5,d*.5,.62*v,BR,.02);nt("trumpet",m+k,a+b*.5,d*.5,.3*v,BR,.02);nt("string_ensemble_1",m+k+12,a+b*.5,d*.5,.24*v,STR,.03)});
 const RT=[38,34,41,36];
 impact(8,1.25);drums(8,17,1);ost(8,17,RT,0,1);
 mel([[0,2.9,74],[3,1,77],[4,1.9,81],[6,1,79],[7,1,77],[8,1.9,76],[10,1,77],[11,1,79],[12,2.9,81],[15,1,79],[16,2,82]],8,0,.95);
 for(const t of[10,11,12,12.5,13,16])impact(t,.5);riser(13.5,1,.35);impact(14.5,.85);fx("k_levelup",14.55,.6);fx("laugh2",14.75,.75);fx("laugh3",13.05,.8);
 // —— 17~18 静 ——
 heart(17.05,.8);heart(17.55,.95);nt("cello",38,17,1,.5,STR,.2);nt("string_ensemble_1",86,17.1,.85,.09,STR,.5);riser(17.45,.53,.35);fx("k_boss",17.45,.5,.55);
 // —— 18~20 集结 ——
 impact(18,.9);impact(19,.9);drums(18,20,.75);ost(18,20,[38,34],0,.8);mel([[0,1.9,74],[2,1.9,77],[4,1.9,79],[6,1.9,81]],18,0,.8);[62,65,69].forEach(m=>nt("church_organ",m,18,1.9,.16,BR,.1));riser(19,1,.45);for(let i=0;i<16;i++)nt("taiko_drum",40,19+i*.0625,.2,.12+i*.035,DR);
 // —— 20~23.5 总攻（升一个全音）——
 impact(20,1.25);drums(20,23.5,1.15);ost(20,23.5,RT,2,1.15);mel([[0,1.9,74],[2,1,77],[3,1,81],[4,1.9,86],[6,1,84],[7,1,82],[8,1.9,81],[10,1,82],[11,1,84],[12,1.9,86]],20,2,1.15);
 for(let i=0;i<14;i++){const t=20+i*.25;if(i<8){fx("k_boomx"+(i%3),t,.5,.8+((i*37)%10)*.03);sub(t,.4,.3,110,40)}}
 for(const[a,ch]of[[20,[64,67,71]],[21,[60,64,67]],[22,[67,71,74]],[23,[62,66,69]]])ch.forEach(m=>{nt("church_organ",m,a,.95,.2,BR,.02);nt("string_ensemble_1",m+12,a,.95,.2,STR,.03)});
 fx("laugh3",22.05,1);impact(22.5,1.3);riser(22.5,1,.7);fx("k_bigkill",22.5,.8,.8);
 // —— 24 片名 ——
 impact(24,1.5);sub(24,.9,2.6,90,24);[28,40,47].forEach(m=>nt("cello",m,24,3,.55,STR));[40,47,52,56,59].forEach(m=>nt("church_organ",m,24,3.3,.24,BR,.01));[64,68,71,76].forEach(m=>{nt("trumpet",m,24,2.4,.32,BR,.01);nt("string_ensemble_1",m+12,24,3.6,.24,STR,.02)});[52,59,64].forEach(m=>nt("french_horn",m,24,2.8,.6,BR,.01));[64,76].forEach(m=>nt("tubular_bells",m,24,4,.5,BL));fx("k_schwing0",24.02,.5);
 nt("taiko_drum",36,26,.8,.7,DR);sub(26,.6,.6,110,36);nt("timpani",40,26,1,.7,DR);[76,80,83,88].forEach((m,i)=>nt("celesta",m,26+i*.125,1.6,.4,BL));
 [40,47].forEach(m=>nt('cello',m,26.6,3,.4,STR,.8));[64,68,71].forEach(m=>nt('string_ensemble_1',m+12,26.3,3.2,.17,STR,1));[52,59].forEach(m=>nt('french_horn',m,26.4,2.4,.32,BR,.7));
 [76,75,76,80].forEach((m,i)=>nt("kalimba",m,28.4+i*.18,.9,.35,BL));fx("laugh1",28.75,1);
 // 游戏里真实的音效
 for(const[t,n,v,r]of log){if(n==="twang")fx("k_whoosh0",t,.16,1.3);else if(!/^(laugh|gaga|k_boss)/.test(n))fx(n,t,v*.26,r)}
 const buf=await C.startRendering();return[buf.getChannelData(0),buf.getChannelData(1)]}
