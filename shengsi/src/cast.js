/* ============ 角色动作 ============ 图全是现有的原图，这里只写怎么动。角度单位弧度；人物朝右时腿往前是负 */
const INK_R="#2b1a14",TW=t=>t;
const hd=(im,x,y,w,h)=>{if(!im)return;g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(im,x,y,w,h);g.imageSmoothingEnabled=false};
const oval=(x,y,a,b,r,f,lw,c)=>{g.beginPath();g.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),r||0,0,7);if(f){g.fillStyle=f;g.fill()}if(lw){g.strokeStyle=c||INK_R;g.lineWidth=lw;g.stroke()}};
/* 金号角：吹出来的音符就是子弹 */
const HORN=(c,x,y,a,s,rec)=>{const im=SP.horn;if(!im)return;c.save();c.translate(x,y);c.rotate(a);if(Math.cos(a)<-.01)c.scale(1,-1);const W=660*s*(1-rec*.12),H=W*im.height/im.width*(1+rec*.18);c.translate(-rec*70*s,0);c.scale(-1,1);c.drawImage(im,-W*.80,-H*.56,W,H);c.restore()};
const HERO_H=54;let hMix={};
function heroPose(p){const t=G.t,run=Math.abs(p.vx)>20&&p.ground,sh=(IN.shoot||p.shHold>0)&&!STAGES[R.cur].noShoot&&!p.dead&&p.hurtT<=0&&p.superT<=0;let o={};
 if(p.dead)o={rot:-1.45,jaw:1,blink:1,a2:-1.2,lN:-.3,lF:.4};
 else if(p.superT>0)o={lean:-.12+Math.sin(t*50)*.02,hr:-.32,jaw:1,a1:-.9,a2:-1.1,lN:.34,lF:-.34,sx:1.06};
 else if(p.hurtT>0)o={rot:-.42,lean:-.2,jaw:1,a1:-.7,a2:-1.1,lN:-.75,lF:-.35,kN:.7,hr:-.3};
 else if(p.dashT>0)o={lean:.62,sx:1.1,sy:.9,hr:-.35,a1:.9,a2:.2,lN:.95,lF:.7,kN:.2,y:30};
 else if(p.parried&&p.vy<60)o={rot:(t*24)%6.283,sy:.84,sx:1.08,jaw:.8,blink:1,lN:-.9,lF:-.8,kN:1.5,kF:1.4,a2:-.8};
 else if(p.duck&&p.ground)o={sy:.72,sx:1.1,y:96,lN:.62,lF:-.55,kN:-.3,kF:.35,hr:.12,lean:.06};
 else if(!p.ground){const v=p.vy;if(v<0){const k=Math.min(1,-v/300);o={sy:1+.09*k,sx:1-.06*k,hr:-.22*k,lean:.06,a1:-.6*k,a2:-1.0*k,lN:.35,lF:-.2,kN:.75,kF:.4}}else{const k=Math.min(1,v/300),w=Math.sin(t*34)*.25*k;o={sy:1-.03*k,sx:1+.05*k,hr:.16*k,a1:-1.0*k+w,a2:-1.1*k,lN:-.35*k,lF:.3*k,kN:.5,kF:.2,jaw:k*.7}}}
 else if(run){const a=p.run*1.02,s=Math.sin(a),c=Math.cos(a);o={lN:-s*.72,lF:s*.72,kN:Math.max(0,c)*1.05,kF:Math.max(0,-c)*1.05,y:-Math.abs(s)*30+16,lean:.17,hr:-.06+Math.sin(a*2)*.05,sy:1+Math.cos(a*2)*.035,sx:1-Math.cos(a*2)*.03,a1:s*.65,a2:-.45+s*.2,af:-s*.4}}
 else{const b=Math.sin(t*3.4);o={sy:1+b*.016,sx:1-b*.013,hr:b*.03,a1:b*.03,a2:b*.05,af:-b*.05,blink:(t%3.6)<.13?1:0}}
 if(p.land>0&&p.ground&&!run)o={...o,sy:.8,sx:1.12,y:20,lN:.3,lF:-.3};
 /* 换动作时先滑过去再定住，不会一下跳变 */const K=1-Math.exp(-(G.dtR||.016)*(p.dashT>0||p.hurtT>0?60:26));if(!o.rot)for(const k in HB){if(k==="rot"||k==="blink")continue;const q=o[k]==null?HB[k]:o[k];const m=hMix[k]==null?q:hMix[k];hMix[k]=m+(q-m)*(run&&/^[lk]/.test(k)?Math.max(K,.55):K);o[k]=hMix[k]}
 if(sh){const a=Math.atan2(p.aimY,Math.abs(p.aimX)>.01?Math.abs(p.aimX):0),rc=clamp(p.shootT/WEAP[p.wep[p.wi]].rate,0,1);o.a1=-.12;o.a2=a-.17-o.a1-(o.lean||0)*.5;o.al=.86;o.rec=rc;o.lean=(o.lean||0)-rc*.025;o.hr=(o.hr||0)+a*.22;o.jaw=.5+rc*.5}
 o.gun=sh;return o}
function drawHero(p){const o=heroPose(p),inv=p.inv>0&&p.superT<=0&&!p.dead&&Math.floor(G.t*16)%2;if(p.ground){g.globalAlpha=.4;oval(p.x,p.y+1.5,13,2.8,0,"#02101c");g.globalAlpha=1}
 const Q={h:HERO_H,mul:[1.1,1.04,.94],face:p.face,rot:o.rot,res:HS*1.6},dr=(x,y,q)=>PUP?heroPup(g,o,{...Q,x,y,...q}):hd(SP.nw,x-14,y-HERO_H,27,HERO_H);
 glow(p.x,p.y-26,40,"#ffdf9a",.34);for(const t of p.trail)if(PUP&&Math.floor(t.t*60)%3===0){g.globalAlpha=.34*(1-t.t/.18);dr(t.x,t.y+1,{flash:[.55,.95,1,.9]})}g.globalAlpha=inv?.4:1;dr(p.x,p.y+1,{flash:p.hurtT>.22?[1,1,1,.85]:null,gun:o.gun?(c,x,y,a,s)=>HORN(c,x,y,a,s,o.rec||0):null});g.globalAlpha=1}
/* ---------- 深海守卫的动作表 ---------- */
const lk=(a,b,k)=>{const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[q],y=b[q];o[q]=Array.isArray(x||y)?[0,1,2].map(i=>lerp((x||[0,0,0])[i],(y||[0,0,0])[i],k)):lerp(x==null?(q==="sx"||q==="sy"?1:0):x,y==null?(q==="sx"||q==="sy"?1:0):y,k)}return o};
const KP={idle:t=>{const b=Math.sin(t*2.3);return{sy:1+b*.022,sx:1-b*.016,hr:b*.05,lean:b*.015,aN:b*.12,sh:[0,b*5,b*.05]}},
 roar:t=>({jaw:1,hr:-.28+Math.sin(t*52)*.015,lean:-.12,sy:1.05,sx:.98,aN:-1.5+Math.sin(t*40)*.05,sh:[34,-34,.42]}),
 wind:{lean:-.22,sy:.93,sx:1.05,hr:.08,aN:1.0,sh:[46,-30,.55],lN:.06,lF:-.08},hurl:{lean:.36,sy:.96,sx:1.03,hr:-.12,aN:-1.5,sh:[-120,-30,-.5],jaw:1,lN:-.16,lF:.1},
 lob0:{lean:-.2,sy:.92,sx:1.06,aN:.9,hr:-.05,sh:[8,8,.1]},lob1:{lean:.26,sy:1.06,sx:.97,aN:-1.9,hr:-.2,jaw:.9,sh:[16,-10,.2]},
 blow0:{lean:-.14,hr:-.22,sy:1.07,sx:1.06,aN:-.3},blow1:{lean:.2,hr:.06,jaw:.8,sy:.95,sx:.99,aN:-.7},slam0:{lean:-.2,sy:1.08,sx:.96,hr:-.2,aN:-1.7,sh:[20,-90,.3],jaw:.6},slam1:{lean:.3,sy:.86,sx:1.1,hr:.1,aN:.5,sh:[-30,70,-.2],jaw:1},
 ko:t=>({lean:-.2+Math.sin(t*34)*.05,hr:Math.sin(t*28)*.2,jaw:1,sy:1+Math.sin(t*40)*.03,aN:-1.4+Math.sin(t*36)*.6,sh:[40+Math.sin(t*30)*14,-20,.5+Math.sin(t*33)*.2]})};
function keepPose(b){return kCalm(keepPose0(b))}const kCalm=o=>{const q={...o},K={lean:.6,hr:.4,aN:.6,lN:.7,lF:.7};for(const k in K)if(q[k])q[k]*=K[k];for(const k of["sx","sy"])if(q[k])q[k]=1+(q[k]-1)*.5;if(q.jaw)q.jaw=Math.min(.42,q.jaw*.38);return q};function keepPose0(b){const a=b.atk,t=G.t,I=KP.idle(t),two=(A,Z,T0,T1,T2)=>a.t<T0?lk(I,A,easeOut(a.t/(T0*.8))):a.t<T1?lk(A,Z,easeOut((a.t-T0)/.11)):lk(Z,I,clamp((a.t-T1)/T2,0,1));
 if(b.dead)return KP.ko(t);if(b.state==="intro")return b.t<.5?I:b.t<2?lk(I,KP.roar(t),clamp((b.t-.5)*5,0,1)):lk(KP.roar(t),I,clamp((b.t-2)*4,0,1));if(b.state==="trans")return KP.roar(t);
 let o=I;if(a){if(a.k==="conch")o=two(KP.lob0,KP.lob1,.45,.75,.5);else if(a.k==="shield")o=two(KP.wind,KP.hurl,.7,1,.6);else if(a.k==="bubble"||a.k==="ink")o=two(KP.blow0,KP.blow1,.4,1.1,.4);else if(a.k==="tent"||a.k==="tent2"||a.k==="fish")o=two(KP.slam0,KP.slam1,.28,.62,.5)}
 if(!b.shield)o={...o,noShield:1};return o}
/* ---------- 远古守卫 ---------- */
const QP={idle:t=>{const b=Math.sin(t*1.9);return{sy:1+b*.018,sx:1-b*.012,hr:b*.05,lean:b*.02,a1:b*.05,a2:b*.08,wing:Math.sin(t*5)*.22}},roar:t=>({jaw:1,hr:-.3+Math.sin(t*50)*.012,lean:-.12,a1:-.5,a2:.9,sy:1.05,wing:-.7+Math.sin(t*30)*.2}),
 up:{lean:-.18,hr:-.28,sy:1.06,a1:.12,a2:.95,jaw:.8,wing:-.9},slam:{lean:.3,hr:.14,sy:.93,sx:1.04,a1:.05,a2:-.42,al:1.12,jaw:1,wing:.5},blow:{lean:.2,hr:-.04,jaw:.9,a1:.1,a2:.3,wing:.2},call:{lean:-.08,hr:-.2,a1:-.05,a2:1.0,jaw:1,wing:-.8}};
function ancPose(b){const a=b.atk,t=G.t,I=QP.idle(t),two=(A,Z,T0,T1,T2)=>a.t<T0?lk(I,A,easeOut(a.t/(T0*.8))):a.t<T1?lk(A,Z,easeOut((a.t-T0)/.12)):lk(Z,I,clamp((a.t-T1)/T2,0,1));if(b.dead)return{...QP.roar(t),lean:Math.sin(t*20)*.08,hr:Math.sin(t*24)*.16};if(b.state==="trans")return QP.roar(t);if(!a)return I;if(a.k==="wave")return two(QP.up,QP.slam,.75,1.5,.8);if(a.k==="spin")return two(QP.up,QP.slam,.5,.9,.6);if(a.k==="bubble3")return two(QP.up,QP.blow,.3,1.2,.4);return two(QP.call,QP.call,.3,1,.4)}
