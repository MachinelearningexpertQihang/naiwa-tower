// 分镜：每个镜头 set 摆好、走到开拍那一刻；cam(u,秒) 给镜头 [x,y,倍率]；f 每帧要做的事。画面全是游戏引擎现画的
(()=>{const E=x=>x<0?0:x>1?1:x*x*(3-2*x),L=(a,b,u)=>a+(b-a)*E(u),S=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);GM.step(1/60)}},ep=()=>GM.dp_.E,at=(x,d)=>{GM.h.x=x;GM.h.vx=0;if(d)GM.h.dir=d},K=(r,q)=>{GM.keys.ArrowRight=r?1:0;GM.keys.ShiftLeft=q?1:0};
window.SHOTS={
 A:{room:0,sec:6.8,set(){at(12.35,1);GM.h.look=null;S(200,()=>at(12.35,1))},f(){at(12.35,1)},cam:u=>[L(12.6,17.2,u),L(1.9,3.0,u),L(1.18,.70,u)]},
 B:{room:0,sec:4.2,free:1,set(){const b=GM.r.bk;b.z=b.tz;b.ready=1;GM.h.x=b.x;GM.h.z=b.z+.05;S(30,()=>{if(GM.h.st!=='ride')GM.h.x=b.x});S(50)},cam(u){const b=GM.r.bk;return[b.x-1.6,b.z*.99+L(1.7,1.0,u),L(1.05,.86,u)]}},
 C:{room:9,sec:5.4,set(){at(13.6,1);GM.togg();S(30,()=>at(13.6,1));const m=ep().mo;m.k=1;m.t=0;S(110,()=>at(13.6,1))},f(){at(13.6,1)},cam:u=>[L(10.5,14.6,u),L(2.6,3.7,u),L(.92,.78,u)]},
 D:{room:13,sec:5.6,set(){ep().co.forEach(c=>{c.x=-60;c.ax=-60});at(19.4,1);ep().wh.k=1;ep().wh.t=0;S(60*6.3,()=>at(19.2,1))},f(){K(1,1)},cam:u=>[L(20.2,21.6,u),L(2.5,3.1,u),L(.86,.76,u)]},
 E:{room:15,sec:5.2,set(){at(28.6,1);S(60*4.6,()=>at(28.6,1))},f(){at(28.6,1)},cam:u=>[L(29.4,27.6,u),L(1.5,2.1,u),L(.88,.78,u)]},
 F:{room:19,sec:5.4,set(){at(19.5,1);S(30,()=>at(19.5,1));at(22.6,1);S(24,()=>at(22.6,1))},f(){at(22.6,1)},cam:u=>[L(24.4,26.4,u),L(2.3,2.9,u),L(.84,.92,u)]},
 G:{room:24,sec:5.4,set(){at(26,1);S(60*1.7,()=>at(26,1))},f(){at(26,1)},cam:u=>[L(27.6,29.4,u),L(2.7,3.1,u),L(.92,.78,u)]},
 H1:{room:13,sec:1.8,set(){at(22.4,1);S(70,()=>at(22.4,1));},f(t){if(GM.h.x<23.9)K(1);else K(0);if(ep().co)ep().co.forEach(c=>c.gr=0)},cam:u=>[L(25.2,25.5,u),L(2.6,2.4,u),L(1.05,1.22,u)]},
 H2:{room:17,sec:1.9,set(){if(GM.dp.light)GM.togg();at(17,1);GM.h.z=-3.4;S(60,()=>at(17,1));const s=ep().st;s.L.forEach(l=>{l.f=l.o=25+l.a});S(12,()=>{s.x=25;s.v=-2;s.tx=null})},f(t){at(17,1);const s=ep().st;s.hg=0;s.tx=null;s.wt=0;s.x=25-7.6*E(t/1.5);s.v=t<1.4?-5:0;s.dir=-1},cam:u=>[L(18.8,17.6,u),L(.1,.5,u),L(.95,1.08,u)]},
 I1:{room:28,sec:4.4,set(){at(9,1);S(30,()=>at(9,1));at(12.9,1);S(44,()=>at(12.9,1))},f(){at(12.9,1)},cam:u=>[L(16.4,26,u),L(1.9,3.0,u),L(.98,.74,u)]},
 I2:{room:28,sec:12.6,set(){at(13,1);S(60*5.9,()=>at(13,1));GM.h.x=19;GM.h.z=0;S(50,()=>{GM.h.x=19;GM.h.vx=0});S(30)},cam(u,t){const p=ep().pa;return[p.x+L(.6,1.2,t/7),2.1+p.z*.78+L(0,.7,t/7),L(1.04,.76,t/6.5)]}}
};
window.shoot={async load(n){const s=SHOTS[n];window.HOLD=1;K(0);GM.fk&&0;await GM.load(s.room);window.HOLD=1;GM.fade=0;await new Promise(r=>setTimeout(r,60));GM.fade=0;s.set();GM.fade=0;this.s=s;this.t=0;return GM.h.st+' '+GM.h.x.toFixed(1)},
 frame(dt=1/30){const s=this.s,u=this.t/s.sec;s.f&&s.f(this.t);GM.step(dt/2);GM.step(dt/2);GM.fade=0;G.post.dan.value*=.3;let[x,y,z]=s.cam(u,this.t);const hw=G.hw/z,hv=G.VH/2/z,r=GM.r,R=RJ.rooms[r.i];x=Math.max(hw,Math.min(R.w-hw,x));if(!s.free)y=Math.max(R.v0+hv+.2,y);GM.cam.x=x;GM.cam.y=y;G.draw(x,y,0,0,z);this.t+=dt;return document.querySelector('#cv').toDataURL('image/jpeg',.93)}}})();
