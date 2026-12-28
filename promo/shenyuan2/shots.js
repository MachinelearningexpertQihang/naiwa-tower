// 分镜：n 房间名；set 摆到开拍那一刻；bot=机器人自己打，pre=提前打到哪一刻；cam(u,t) 给 [x,y,倍率]
(()=>{const E=x=>x<0?0:x>1?1:x*x*(3-2*x),L=(a,b,u)=>a+(b-a)*E(u),S=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);GM.step(1/60)}},ep=()=>GM.dp_.E,Q=()=>GM.lv.Q,at=(x,d)=>{GM.h.x=x;GM.h.vx=0;if(d)GM.h.dir=d},K=(r,q,l)=>{GM.keys.ArrowRight=r?1:0;GM.keys.ShiftLeft=q?1:0;GM.keys.ArrowLeft=l?1:0};
let W={},T0=0;const act=a=>{K(a.r,a.q,a.l);if(a.j)GM.I.jump=.1;if(a.a&&!(W.ac>0)){GM.I.hand=.1;W.ac=60}W.ac--;if(a.b&&!(W.bc>0)){GM.togg();W.bc=30}W.bc--};
const bot=n=>()=>{T0+=1/60;const h=GM.h;act(h.st==='run'||h.st==='sk'?BOT[n](h,GM.lv.Q,T0,W)||{}:{})};
const till=(n,ok,max=60)=>{const b=bot(n);let k=0;while(k++<max*60&&!ok(GM.h,GM.lv.Q)){b();GM.step(1/60)}if(k>=max*60)console.log('没等到 '+n)};
const nofg=()=>G.scene.traverse(o=>{if(o.renderOrder===90)o.visible=false});
window.SHOTS={
 A:{n:'t1',sec:4.4,set(){S(60);till('t1',h=>h.x>17.4)},f(){K(1,1)},cam:u=>[L(15,23.4,u),L(5.0,2.6,u),L(.66,1.0,u)]},
 D:{n:'d1',sec:2.9,set(){S(40)},f(){},cam(u){return[13,GM.h.z+L(.4,-1.2,u),L(1,.72,u)]},free:1},
 F:{n:'r2',sec:5.1,set(){at(26.6,1);S(40,()=>at(26.6,1))},f(){K(1,1);GM.al=Math.min(GM.al,.30)},cam(u){nofg();return[L(29.4,32.4,u),L(1.7,2.4,u),L(1.12,.82,u)]}},
 G:{n:'g1',sec:5.1,set(){till('g1',(h,q)=>h.x>14.5,40)},f(){K(1,GM.h.x>19)},cam:u=>[L(19,29.5,u),L(1.8,4.6,u),L(1.06,.62,u)]},
 M:{n:'g2',sec:2.9,set(){till('g2',h=>h.x>48.5)},f(){K(GM.h.x<51.5,1)},cam(u){nofg();return[L(51,54.5,u),L(2.8,3.4,u),L(.95,.70,u)]}},
 V:{n:'w4',sec:2.9,set(){ep().co&&ep().co.forEach(c=>{c.x=-60;c.ax=-60});at(19.4,1);ep().wh.k=1;ep().wh.t=0;S(60*7,()=>at(19.2,1))},f(){K(1,1)},cam:u=>[L(20.2,21.6,u),L(2.5,3.1,u),L(.86,.74,u)]},
 N:{n:'g4',sec:2.8,set(){till('g4',(h,q)=>q.s===-1&&h.x>13.4&&!GM.L.light&&h.z<-.4,30)},f:bot('g4'),cam:u=>[L(15.0,15.4,u),L(-.4,-1.5,u),L(1.25,1.3,u)]},
 N2:{n:'g4',sec:4.3,set(){till('g4',(h,q)=>q.k===1&&q.t>1.7,30);GM.togg()},f(){K(GM.h.z>2.5&&GM.h.x<21)},cam:u=>[L(16.4,20.4,u),L(-.2,3.1,u),L(1.05,.78,u)]},
 H:{n:'h1',sec:5.1,set(){till('h1',(h,q)=>h.z<26.6,40)},f:bot('h1'),cam(u){return[12,GM.h.z+L(1.2,-1.4,u),L(1.05,.72,u)]},free:1},
 I:{n:'h3',sec:5.8,set(){till('h3',(h,q)=>h.x>20.5,40)},f(t){const h=GM.h,a=Q().A[1];if(t<2.8&&h.x<a.x-2.7)act({r:1,q:1,j:h.z<1.5&&h.vz<0});else if(t<3.8)act({});if(t>4.02&&!a.k&&!this.z){a.w=.6;this.z=1};if(t>3.8)act({l:t<4.6});},cam(u){const k=E((this.T-.9)/1.6);nofg();if(this.T>1.2&&!Q().A[1].k)Q().A[1].u.m.uniforms.al.value=E((this.T-1.2)/1.2);G.U.amb.value*=1+1.7*k;return[L(24,26.0,u),L(2.4,2.9,u),L(1.2,.98,u)]}},
 J:{n:'g5',sec:5.1,set(){till('g5',(h,q)=>q.k===2&&q.p[0].k===0&&h.x>q.p[0].x-2.6,40)},f:bot('g5'),cam:u=>[L(16.4,19,u),L(3.4,4.4,u),L(.86,.70,u)]},
 O:{n:'g6',sec:5.0,set(){till('g6',h=>h.x>17,40)},f(){K(GM.h.x<19.6,1)},cam(u){nofg();return[L(22,23.6,u),L(2.4,4.4,u),L(1.0,.66,u)]}},
 q1:{n:'r4',sec:0.9,set(){let k=0;while(k++<2400&&!(GM.r.ch.on&&GM.h.x>24)){K(1);if(!GM.h.air&&GM.h.x>19.2&&GM.h.x<20.2)GM.I.jump=.1;GM.step(1/60)}},f(){K(1);if(GM.h.x>29.2&&GM.h.x<30.2)GM.I.jump=.1},cam:u=>[GM.h.x-1.6,2.5,L(.95,1.06,u)]},
 q2:{n:'h4',sec:0.9,set(){till('h4',(h,q)=>q.k===1&&q.t>.3)},f:bot('h4'),cam:u=>[GM.h.x+.6,1.9,L(1.15,1.4,u)]},
 q3:{n:'d2',sec:0.9,set(){till('d2',(h,q)=>h.st==='sk'&&q.z<27,30)},f:bot('d2'),cam(u){return[12,(Q().z||GM.h.z)+1.4,L(.95,.85,u)]},free:1},
 q4:{n:'d4',sec:0.9,set(){till('d4',(h,q)=>q.k===2&&h.z<33,40)},f:bot('d4'),cam(u){return[12,GM.h.z-.5,L(.86,.74,u)]},free:1},
 q5:{n:'h5',sec:0.9,set(){let k=0;at(36,1);while(k++<1500&&(Q().t%12.2)<6.95){at(36,1);GM.step(1/60)}},f(){at(36,1)},cam:u=>[L(42.5,45,u),2.9,L(.82,.95,u)]},
 q6:{n:'g3',sec:0.9,set(){till('g3',(h,q)=>h.x>20&&Math.abs(q.a)>.08,30)},f:bot('g3'),cam:u=>[GM.h.x+1,2.6,L(.95,.88,u)]},
 Z:{n:'z4',sec:3.1,set(){at(29,1);S(60,()=>at(29,1))},f(t){const q=Q();at(29,1);q.ey=.01+.34*E((t-.5)/1.4)},cam(u){const q=Q();G.U.sat.value=.9;q.eg.material.opacity=.30*E((this.T-.5)/1.4);G.U.amb.value*=1.15;return[L(31,31.6,u),L(3.8,4.4,u),L(.80,.98,u)]}},
 T:{n:'r1',sec:4.2,set(){at(12.35,1);S(200,()=>at(12.35,1))},f(){at(12.35,1)},cam:u=>[L(16.6,17.2,u),L(3.0,3.3,u),L(.72,.68,u)]},
 D2:{n:'d1',sec:3.6,set(){let k=0;while(k++<9000&&GM.h.st!=='x'&&GM.h.z>25.6){K(GM.h.st==='run'&&k%400>60);GM.step(1/60)}S(20,()=>K(0))},f(){K(0)},cam(u){nofg();return[L(16.5,13,u),L(25.0,22.2,u),L(1.3,.755,u)]},free:1},
};
window.shoot={async load(n){const s=SHOTS[n];window.HOLD=1;K(0);W={};T0=0;await GM.load(RJ.rooms.findIndex(r=>r.id===s.n));window.HOLD=1;GM.fade=0;await new Promise(r=>setTimeout(r,60));GM.fade=0;s.set();GM.fade=0;this.s=s;this.t=0;return GM.h.st+' x'+GM.h.x.toFixed(1)+' z'+GM.h.z.toFixed(1)+' '+GM.mode},
 frame(draw=1,dt=1/30){const s=this.s,u=this.t/s.sec;s.f&&s.f(this.t);GM.step(dt/2);s.f&&s.f(this.t);GM.step(dt/2);GM.fade=0;G.post.dan.value*=.3;this.t+=dt;if(!draw)return 0;s.T=this.t;let[x,y,z]=s.cam(u,this.t);const hw=G.hw/z,hv=G.VH/2/z,R=RJ.rooms[GM.r.i];x=2*hw>R.w?R.w/2:Math.max(hw,Math.min(R.w-hw,x));if(!s.free)y=Math.max(R.v0+hv+.2,y);GM.cam.x=x;GM.cam.y=y;G.draw(x,y,0,0,z);return document.querySelector('#cv').toDataURL('image/jpeg',.93)}}})();
