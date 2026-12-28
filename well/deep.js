// 第三到第七层：风喉、叶盘、骨海、倒城、坑底。game.js 把手里的东西递进来，这里只管规矩
window.DEEP=C=>{const{G,T,$,cl,mix,sm,V,SX}=C,TAU=6.2832;let P={},R={},t=0;const h=()=>C.hero,near=(x,d)=>Math.abs(C.hero.x-x)<d;
// ---------- 小工具 ----------
const cvT=(w,hh,f)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;f(c.getContext('2d'),w,hh);const x=new T.CanvasTexture(c);x.minFilter=T.LinearFilter;x.generateMipmaps=false;return x};
const plane=(tex,w,hh,ord,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,color:new T.Color(...(o.c||[1,1,1])),transparent:true,opacity:o.a==null?1:o.a,depthTest:false,depthWrite:false,blending:o.add?T.AdditiveBlending:T.NormalBlending}));m.scale.set(w,hh,1);m.renderOrder=ord;G.add(m);return m};
let soft,rayT;const EP=EPIC(Object.assign(Object.create(C),{calm:()=>P.cm||0,plates:()=>P.pr,water:()=>P.wa&&P.wa[0],ring:x=>P.wa&&P.wa[0]&&ring(x,P.wa[0]),bub:(x,z)=>bub(x,z),freeze:v=>P.fz=Math.max(P.fz||0,v)}));const softT=()=>soft||(soft=cvT(64,64,(g)=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.45,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}));
// 影鳐的影子：从上往下看的一只大鳐鱼，边上有穗，拖一条长尾巴
const rayTex=()=>rayT||(rayT=cvT(512,256,(g)=>{g.filter='blur(5px)';g.fillStyle='#000';g.beginPath();g.moveTo(400,128);g.quadraticCurveTo(350,60,230,18);g.quadraticCurveTo(170,8,150,30);g.quadraticCurveTo(200,80,150,118);g.lineTo(10,126);g.lineTo(10,130);g.lineTo(150,138);g.quadraticCurveTo(200,176,150,226);g.quadraticCurveTo(170,248,230,238);g.quadraticCurveTo(350,196,400,128);g.fill();for(let i=0;i<9;i++){g.beginPath();g.moveTo(168+i*22,24+Math.pow(i-1,2)*1.0);g.lineTo(140+i*20,6);g.lineTo(178+i*22,30+i*4);g.fill();g.beginPath();g.moveTo(168+i*22,232-Math.pow(i-1,2)*1.0);g.lineTo(140+i*20,250);g.lineTo(178+i*22,226-i*4);g.fill()}g.globalCompositeOperation='destination-out';for(const y of[104,152]){g.beginPath();g.ellipse(330,y,9,6,0,0,TAU);g.fill()}}));
// 三种记号：围巾、灯、铃（倒城的名牌和石蛙胸口用同一个）
const ICN={};const icon=k=>ICN[k]||(ICN[k]=cvT(128,128,g=>{g.strokeStyle='#ffe2a8';g.fillStyle='#ffe2a8';g.lineWidth=9;g.lineCap=g.lineJoin='round';g.beginPath();if(k===0){g.moveTo(28,42);g.quadraticCurveTo(64,70,100,42);g.moveTo(70,58);g.lineTo(62,108);g.moveTo(78,56);g.lineTo(92,98)}if(k===1){g.rect(44,48,40,50);g.moveTo(36,48);g.lineTo(92,48);g.moveTo(64,48);g.arc(64,34,12,Math.PI/2,Math.PI*2.5);g.moveTo(64,62);g.lineTo(64,84)}if(k===2){g.moveTo(34,92);g.lineTo(94,92);g.moveTo(42,92);g.quadraticCurveTo(42,36,64,32);g.quadraticCurveTo(86,36,86,92);g.moveTo(64,104);g.lineTo(64,106)}g.stroke()}));
const ICO={3:'<path d="M6 17h12M7.500 17c0-7 1.500-10 4.500-10s4.500 3 4.500 10M12 7V4M11 20h2"/><path class="sl" d="M3 8c3-1 3 1 5 0M16 8c3-1 3 1 5 0"/>',4:'<path d="M8 9h8l2.500 11h-13zM12 9V6m-2 0a2 2 0 114 0 2 2 0 01-4 0"/><path class="sl" d="M12 13v5M9.500 15.500L12 18l2.500-2.500"/>',5:'<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L21 21"/><path class="sl" d="M8 11a3 3 0 013-3"/>',6:'<rect x="5" y="8" width="14" height="9" rx="1.500"/><path d="M12 8V4M8 12.500h8"/><path class="sl" d="M12 20v1M3 5l1 1M21 5l-1 1"/>',2:'<path d="M9 6a3 3 0 016 0M7 7h10M8 7l-1 11h10L16 7M7 21h10M12 10.500c1.600 1.800 2 3 0 4.800-2-1.800-1.600-3 0-4.800"/><path class="sl" d="M3 4l18 17"/>'};
const ico=k=>{if(P.ic===k)return;P.ic=k;$('#bl svg').innerHTML=ICO[k]};
const spr=(n,ord,o)=>G.sprite(n,ord,o);
// ---------- 盖房间 ----------
function build(r,cp){for(const k of['ec','gs','fr'])if(P[k]){P[k].vis=false;G.rem(P[k].g);P[k].tails.forEach(G.rem);G.rem(P[k].gl);G.rem(P[k].gs);for(const m of[P[k].g,...P[k].tails,P[k].gl,P[k].gs])G.dump(m)}R=r;P={L:r.L,got:!r.relic,calm:0,cd:0,light:false,wk:0,on:false,st:[],rec:[],T0:0};t=0;const b=$('#bl');b.classList.toggle('off',r.L<2||!P.got&&r.L>2);if(r.L>=2)ico(r.L===7?2:r.L);
 P.sh=plane(softT(),1.5,.30,47.5,{a:.55});
 if(r.L>2){b.classList.remove('no');if(cp!=null&&cp>(r.relic?r.relic[0]:0))P.got=true;b.classList.toggle('off',!P.got)}
 if(r.relic){P.rs=spr(['','','','rbell','rweight','rlens','rtag'][r.L],44,{br:1.3});P.rg=G.glow(1.1,[1,.75,.42],.35,43.5);G.add(P.rg)}
 P.sl=(r.slabs||[]).map(q=>({a:q[0],b:q[1],hi:q[2],lo:q[3],z:q[2],p:Math.random()*9,s:spr('slab',45.2,{br:1.1})}));
 for(const u of r.up||[])for(let i=0;i<16;i++){const m=G.glow(1,r.L===4?[.75,.72,.55]:[.62,.70,.74],.2,46);G.add(m);P.st.push({m,k:'u',u,x:Math.random(),y:Math.random(),v:.7+Math.random()*.6})}
 if(r.wind)for(let i=0;i<26;i++){const m=G.glow(1,[.68,.74,.76],.16,i%3?35:61);G.add(m);P.st.push({m,k:'w',x:Math.random()*26,y:Math.random()*8,v:.7+Math.random()*.7})}
 if(r.shade)for(const s of r.shade){const m=plane(softT(),(s[1]-s[0])*1.25,3.6,47,{a:.62});P.st.push({m,k:'s',x:(s[0]+s[1])/2,z:s[2]||0})}
 if(r.ray){P.ray={x:mix(r.ray[0],r.ray[1],.42),z:r.ray[2]||0,y:8,near:0,s:plane(rayTex(),6.4,1.25,45.6,{a:.0}),b:spr('ray',46.4,{br:1.25}),out:1,dir:1};P.ray.b.visible=false}
 if(r.fdoor)P.fd={x:r.fdoor[0],z:r.fdoor[1]||0,up:0,s:spr('fdoor',46.8,{br:1.1})};
 if(r.kite)P.kt={x:r.kite[0],z:r.kite[1],s:spr('kite',43,{br:1.25})};
 // 水
 P.wa=(r.water||[]).map(w=>({a:w[0],b:w[1],z:w[2],to:w[2]}));for(const w of P.wa){w.m=water(w);w.e=[];for(let i=0;i<9;i++){const m=G.glow(1,[.8,.85,.7],.12,52);G.add(m);w.e.push({m,x:Math.random(),p:Math.random()*9})}}
 if(r.press)P.pr=r.press.map(p=>({x:p[0],z:p[1],act:p[2],dn:0,s:spr('plate',44,{br:1.1})}));
 P.lu=(r.lure||[]).map((x,i)=>({x,real:i===(r.real==null?-1:r.real),ph:i*2.1,o:0,f:spr('lure',46.2,{br:1.15}),g:G.glow(.5,[1,.7,.35],.8,46.3),b:spr('mawb',45.8,{br:1.1}),m:spr('mawf',55,{br:1.1})}));P.lu.forEach(l=>{G.add(l.g);if(l.real)l.m.visible=l.b.visible=false});
 // 骨海
 P.pb=(r.past||[]).map(p=>({a:p[0],b:p[1],z:p[2],s:spr('pbridge',44.6,{br:1.25})}));if(r.L===5&&r.echo!=null){P.ec=G.frog(true);P.ec.vis=false;P.ecs={x:-99,z:0}}
 if(r.vdoor)P.vd={x:r.vdoor,up:0,s:spr('door',45.4,{br:1.1})};
 if(r.loop){P.lp={n:0,odd:null,used:[],c:[0,1,2].map(i=>{const g=G.glow(.34,[1,.66,.3],0,44),k=G.glow(.08,[1,.95,.75],0,44.1);G.add(g);G.add(k);return{g,k,x:r.w-3.2+i*.5}})};P.ob={st:spr('stoad',43,{br:1.0}),be:spr('bel',43,{br:1.15}),la:G.glow(1.3,[1,.62,.28],.5,43),lc:G.glow(.16,[1,.92,.7],.95,43.1),ba:spr('drape',42.4,{br:1.05}),sk:spr('skull',43,{br:1.15}),ey:[0,1].map(()=>G.glow(.16,[1,.25,.12],0,43.2)),jr:spr('jar',43,{br:1.2})};[P.ob.la,P.ob.lc,...P.ob.ey].forEach(G.add);oddSet(null)}
 if(r.loop)C.wait(1.6,()=>C.say('有东西变了，就回头。没变，就往前',7));
 if(r.diary)P.di={x:r.diary,s:spr('diary',43.4,{br:1.3}),g:G.glow(1,[.75,.85,1],.3,43.3)},G.add(P.di.g),P.di.s.visible=P.di.g.visible=!r.loop;
 // 倒城
 P.sf=(r.stoads||[]).map((q,i)=>({x:q[0],x0:q[0],sy:q[1],aw:0,o:0,still:r.still,s:spr('stoad',45.5+i*.05,{br:1.05}),w:spr('wtoad',45.55+i*.05,{br:1.15}),ic:q[1]>=0?plane(icon(q[1]),.34,.34,45.9,{a:.75,add:true}):null}));P.sf.forEach(s=>s.w.m.uniforms.al.value=0);
 P.tg=(r.tags||[]).map(q=>({x:q[0],sy:q[1],st:0,s:spr('rtag',44.2,{br:1.3}),ic:plane(icon(q[1]),.30,.30,44.3,{a:.9,add:true})}));P.hold=null;
 // 坑底
 P.dz=(r.doors||[]).map((x,i)=>({x,k:i+1,up:0,open:0,q:0,s:spr(i===2?'fdoor':'zdoor',45.4,{br:1.1})}));if(r.doors){const d=P.dz[3];P.pr=[{x:d.x-2.6,z:0,act:'d4',dn:0,s:spr('plate',44,{br:1.1})}];P.sf=[{x:P.dz[5].x,x0:P.dz[5].x,sy:-1,aw:0,o:0,still:1,s:spr('stoad',45.5,{br:1.05}),w:spr('wtoad',45.55,{br:1.15})}];P.sf[0].w.m.uniforms.al.value=0;P.dz[5].s.visible=false;P.got=true;b.classList.remove('off')}
 if(r.friend){const f=P.fr=G.frog(true);P.fs={x:r.friend,z:0,vx:0,dir:1,ph:0,air:false,quiet:false,sq:.55,look:Math.PI*.95,lamp:0};P.fire=G.glow(2.6,[1,.55,.25],.55,43);P.fc=G.glow(.35,[1,.85,.55],.95,43.1);G.add(P.fire);G.add(P.fc);P.six=[[.85,.9,1],[1,.45,.35],[.35,.38,.5],[.6,.85,.45],[.7,.8,1],[1,.8,.35]].map((c,i)=>{const m=G.glow(.34,c,0,66);G.add(m);return{m,i}})}
 if(r.clue){const c=r.clue;P.cl={x:c[0],z:c[1],n:c[2],a:0,s:plane(paper(),.62,.78,44.8,{a:0}),g:G.glow(.9,[1,.86,.6],0,44.7)};G.add(P.cl.g)}
 if(r.L>2&&P.got)P.light=r.L===4&&!(r.stride!=null&&cp>8&&cp<46);if(r.L===4&&P.got)$('#bl').classList.toggle('no',!P.light);EP.build(r,cp)}
let paperT;const paper=()=>paperT||(paperT=cvT(96,120,g=>{g.translate(48,60);g.rotate(-.06);g.fillStyle='#d9cba6';g.beginPath();g.moveTo(-36,-48);g.lineTo(34,-50);g.lineTo(38,44);g.lineTo(20,50);g.lineTo(-38,47);g.fill();g.strokeStyle='#4a3a2a';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-24,-28+i*17);g.quadraticCurveTo(0,-34+i*17,22-i*6,-27+i*17);g.stroke()}}));
// 水：半透明一块，水面一条亮线，水里有晃的光纹
function water(w){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:Object.assign({top_:{value:0}},G.U),vertexShader:'varying vec2 w,u;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xy;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'uniform sampler2D N;uniform float t,top_,amb,sat;uniform vec3 fog,sunc;varying vec2 w,u;void main(){float d=top_-w.y;float r=.035*sin(w.x*2.1+t*1.3)+.02*sin(w.x*5.3-t*2.1);d+=r;if(d<0.)discard;float a=texture2D(N,w*vec2(.10,.22)+vec2(t*.02,t*.012)).r,b=texture2D(N,w*vec2(.13,.19)-vec2(t*.017,-t*.01)).r;float c=smoothstep(.10,.0,abs(a-b))*smoothstep(3.2,.2,d);vec3 col=mix(sunc*.55+fog*.45,fog*.46,smoothstep(0.,3.4,d));col+=sunc*c*.30;float e=smoothstep(.075,.0,d);col+=sunc*e*.9;col=mix(vec3(dot(col,vec3(.34,.5,.16))),col,sat);gl_FragColor=vec4(col*amb,mix(.46,.70,smoothstep(0.,3.6,d))+e*.3);}'}));m.renderOrder=51;m.frustumCulled=false;G.add(m);return m}
// ---------- 脚下、墙 ----------
const inW=(x,m=.1)=>P.wa&&P.wa.find(w=>x>w.a+m&&x<w.b-m);
function top(x,z,r=.2){let v=-99;const up=(a,b,q)=>{if(x+r>a&&x-r<b&&q<=z+.42&&q>v)v=q};for(const s of P.sl||[])up(s.a,s.b,s.z);if(P.light&&P.got)for(const w of P.wa||[])up(w.a,w.b,w.z-(P.dp||0));if(P.on)for(const b of P.pb||[])up(b.a,b.b,b.z);return Math.max(v,EP.top(x,z,r))}
function wall(x,z){const b=(c,w)=>Math.abs(x-c)<w?[c-w,c+w]:null;let q=EP.wall(x,z);if(q)return q;if(P.fd&&P.fd.up<1.5&&z<P.fd.z+4&&(q=b(P.fd.x,.55)))return q;if(P.vd&&P.vd.up<1.3&&(q=b(P.vd.x,.62)))return q;for(const d of P.dz||[]){if(d.up<1.3&&d.k!==6&&!(d.k===5&&P.on)&&(q=b(d.x,.6)))return q;if(d.k===6&&!d.open&&(q=b(d.x,.7)))return q}
 for(const l of R.lids||[]){const w=inW(x,0);if(w&&x>l[0]&&x<l[1]&&z>w.z-1.75)return l}return null}
// ---------- 每帧先给主角加的力 ----------
function hero(dt){const o=h();o.gk=o.jk=o.sk=1;o.wx=0;if(o.st!=='run')return;
 const col=(R.up||[]).find(u=>o.x>u[0]&&o.x<u[1]&&o.z<u[2]+.6&&o.z>(u[3]||-9));P.lift=0;
 if(col&&(R.L===3&&P.calm<=0||R.L===4&&P.light&&P.got)){P.lift=1;const f=cl((col[2]-o.z)*1.6,-1,4.6);if(!o.air){o.air=true;o.vz=1.2;SX.gust()}o.vz+=(f-o.vz)*Math.min(1,dt*3.4)+14*dt;o.sq=0}
 if(R.L===4){const w=inW(o.x,-.1),und=w&&o.z<w.z-.12;if(P.got){if(P.light){o.gk=.55;o.jk=.92;if(und){let ce=w.z;for(const l of R.lids||[])if(o.x>l[0]-.2&&o.x<l[1]+.2)ce=w.z-1.8;if(o.z>ce-.15&&ce<w.z)o.vz=Math.min(0,o.vz)+14*.55*dt;else{o.air=true;o.vz+=(3.1-o.vz)*Math.min(1,dt*4)+14*.55*dt}o.sk=.7;if(o.z>w.z-.35&&ce===w.z){o.z=w.z;o.vz=0;o.air=false;SX.splash(.5);ring(o.x,w)}}}else{o.jk=.72;o.sk=und?.62:.86;if(und){o.vz=Math.max(o.vz,-3.4);P.bu=(P.bu||0)-dt;if(P.bu<0){P.bu=.35;bub(o.x,o.z+1.1)}}}}
  if(P.wu!==!!und){if(P.wu!=null&&w)SX.splash(1),ring(o.x,w);P.wu=!!und}
  /* 踩在水面上：脚一沉一浮，落下来砸得深，人歪一点点 */{const onW=w&&!und&&P.light&&!o.air&&P.got,v=P.dv||0,tg=onW?.045+.018*Math.sin(t*2.2):0;P.dv=v+((tg-(P.dp||0))*90-v*9)*Math.min(dt,.02);P.dp=cl((P.dp||0)+P.dv*dt,-.02,.10);if(onW){if(P.wasA){P.dv=1.5;foot(o.x,1.6)}o.hx=mix(o.hx||0,.035*Math.sin(t*1.9),Math.min(1,dt*4))}P.wasA=o.air||!onW}}}
let rgT;const ringT=()=>rgT||(rgT=cvT(256,64,g=>{g.translate(128,32);g.scale(1,.25);for(const[r,l,a]of[[112,7,.95],[92,3,.5],[74,2,.25]]){g.beginPath();g.arc(0,0,r,0,7);g.lineWidth=l;g.strokeStyle='rgba(255,255,255,'+a+')';g.stroke()}}));
function ring(x,w,k=1){const m=plane(ringT(),1,1,53,{a:.5});P.st.push({m,k:'r',x,z:w.z,t:0,s:k})}
// 一步：一圈水纹、几滴水珠、往两边推开
function foot(x,k=1){const w=inW(x,-.1);if(!w)return;ring(x,w,.5+.5*k);SX.wstep(.55*k);const n=2+k*4|0;for(let i=0;i<n;i++){const m=G.glow(.05+Math.random()*.05,[.80,.92,.88],.75,53.5);G.add(m);P.st.push({m,k:'d',x:x+(Math.random()-.5)*.4,z:w.z+.03,vx:(Math.random()-.5)*2.2*k-h().vx*.12,vz:1.1+Math.random()*1.9*k,t:0,z0:w.z})}}
const gnd=x=>{if(P.leaf&&P.leaf())return'leaf';const w=R.L===4&&P.light&&P.got&&inW(x,-.1);return w&&Math.abs(h().z-w.z)<.2?'water':null};
function bub(x,z){const m=G.glow(.10,[.8,.9,.85],.5,53);G.add(m);P.st.push({m,k:'b',x,z,t:0})}
// ---------- 手和遗物 ----------
function can(){const o=h();if(o.st!=='run')return null;if(R.relic&&!P.got&&near(R.relic[0],1.2)&&Math.abs(o.z-(R.relic[1]||0))<1)return'relic';if(P.cl&&P.cl.a>.5&&near(P.cl.x,1)&&Math.abs(o.z-P.cl.z)<1.6)return'clue';if(P.kt&&near(P.kt.x,1.4)&&o.z>P.kt.z-1&&!o.air)return'kite';for(const l of P.lu||[])if(l.real&&near(l.x,1.3))return'pack';if(P.di&&P.di.s.visible&&near(P.di.x,1.1))return'diary';for(const g of P.tg||[])if(!g.st&&near(g.x,.9))return'tag';if(P.hold)for(const s of P.sf)if(!s.aw&&near(s.x,1.9))return'give';if(R.plaque&&near(R.plaque,1.2))return'plaque';return null}
function act(k){const o=h();if(k==='relic'){P.got=true;C.say({3:'停风铃。响一下，风停四秒',4:'空心砝码。按一下变重，再按变轻',5:'旧镜片。按一下，看见从前',6:'名牌。亮一下，石头不敢动'}[R.L]);o.lift=1;SX.fill();$('#bl').classList.remove('off');$('#bl').classList.add('hint');C.wait(3.4,()=>$('#bl').classList.remove('hint'));if(R.L===4){P.light=true}}
 if(k==='clue'){o.lift=.7;SX.cloth();C.draw(P.cl.n);P.cl.took=1}
 if(k==='kite'||k==='pack'||k==='diary'||k==='plaque'){o.st='end';o.t=0;o.vx=0;o.dir=1;$('#ui').classList.add('off');P.endk=k;SX.song(k==='plaque'?'mute':'mute',3)}
 if(k==='tag'){const g=P.tg.find(g=>!g.st&&near(g.x,.9));if(P.hold){P.hold.st=0;P.hold.x=o.x-o.dir*.9}g.st=1;P.hold=g;o.lift=.7;SX.chain()}
 if(k==='give'){const s=P.sf.find(s=>!s.aw&&near(s.x,1.9));o.lift=1;if(s.sy===P.hold.sy){s.aw=1;P.hold.st=2;P.hold.s.visible=P.hold.ic.visible=false;P.hold=null;SX.bloom();C.puff(s.x,0,9);if(P.sf.every(s=>s.aw||s.sy<0))C.wait(.8,()=>{SX.stone();P.gz=1})}else{SX.gong(.6,false);s.sk=.6}}}
function relic(){const o=h();if(!P.got||o.st!=='run')return;const b=$('#bl');b.classList.remove('hint');let L=R.L;if(L===7){const d=P.dz&&P.dz.find(d=>!d.open&&d.x>o.x-1.2);L=d?[0,0,2,3,4,5,6][d.k]:0;if(!L)return}
 if(L===2){C.lamp=!C.lamp;SX.cover(C.lamp);b.classList.toggle('no',!C.lamp)}
 if(L===3&&P.cd<=0){P.calm=R.calm||4;P.cd=P.calm+1.1;SX.calmb();o.lift=.8;C.shake(.03)}
 if(L===4){P.light=!P.light;b.classList.toggle('no',!P.light);P.light?SX.fill():SX.thud(.8);o.sq=.6}
 if(L===5){P.on=!P.on;b.classList.toggle('no',P.on);SX.lens(P.on)}
 if(L===6&&P.cd<=0){P.fz=2.6;P.cd=6;SX.gong(.7,true);if(R.L===7){const s=P.sf[0];if(near(s.x,4.5)){s.aw=1;P.dz[5].open=1;SX.bloom()}}}}
// ---------- 每帧 ----------
function world(dt){t+=dt;P.T0+=dt;const o=h(),run=o.st==='run',D=C.danger;P.cd=Math.max(0,P.cd-dt);let dg=0;const was=P.calm>0;P.calm=Math.max(0,P.calm-dt);if(was&&!P.calm)SX.gust();const cm=P.cm=(P.cm||0)+((P.calm>0?1:0)-(P.cm||0))*Math.min(1,dt*5);
 if(R.L===3&&P.got)$('#bl').classList.toggle('no',P.calm>0);
 // 影子：不管哪一层，脚底下都有一块
 {const g=C.floorAt(o.x,o.z+.3),a=cl(1-(o.z-g)*.28,0,1),vs=o.st!=='dead'&&g>-40&&!P.shg;P.sh.position.set(o.x-(R.L===3?.18:0),V(g)-.02,0);P.sh.scale.set((R.L===3?1.9:1.45)*(1+(1-a)*.5),(R.L===3?.40:.30),1);P.sh.material.opacity=vs?(R.L===3?.72:.5)*a:P.shg&&P.sha!=null?P.sha:0}
 for(const s of P.st){if(s.k==='u'){const[a,b,zt]=s.u,ac=R.L===3?1-cm:P.got&&P.light?1:.35;s.y=(s.y+dt*.42*s.v*(.2+.8*ac))%1;const z0=s.u[3]!=null&&s.u[3]>-9?s.u[3]:R.v0+1;s.m.position.set(a+(b-a)*s.x+Math.sin(t*2+s.y*9+s.x*30)*.12,V(z0+(zt+.8-z0)*s.y),0);s.m.scale.set(R.L===4?.9:.07,R.L===4?1.1:1.7*s.v,1);s.m.material.opacity=(R.L===4?.13:.30)*Math.sin(s.y*3.14)*ac}
  if(s.k==='w'){const x0=C.cam.x-13;s.x+=dt*9*s.v*(R.wind)*(1-cm*.97);const X=x0+(((s.x-x0*.9)%26)+26)%26;s.m.position.set(X,C.cam.y-4+s.y+Math.sin(X*.7+s.v*9)*.25,0);s.m.scale.set(2.4*s.v,.045,1);s.m.material.opacity=.20*(1-cm)}
  if(s.k==='s')s.m.position.set(s.x,V(s.z)+.35,0);
  if(s.k==='r'){s.t+=dt*.8;s.m.position.set(s.x,V(s.z)+.02,0);const q=(.35+3.6*Math.sqrt(s.t))*(s.s||1);s.m.scale.set(q,q*.25,1);s.m.material.opacity=Math.max(0,.62*(1-s.t/.9))}else if(s.k==='d'){s.t+=dt;s.vz-=9*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.m.position.set(s.x,V(s.z),0);if(s.z<s.z0)s.t=9}
  if(s.k==='b'){s.t+=dt;s.z+=dt*1.6;const w=inW(s.x);s.m.position.set(s.x+Math.sin(s.t*6)*.06,V(s.z),0);if(!w||s.z>w.z)s.t=9;s.m.material.opacity=s.t>8?0:.5}}
 P.st=P.st.filter(s=>{const d=s.k==='r'&&s.t>.9||s.k==='d'&&s.t>1.2||s.k==='b'&&s.t>8;if(d)G.rem(s.m);return!d});
 // 遗物
 if(P.rs){const[x,z]=R.relic,y=(z||0)+.55+Math.sin(t*1.7)*.05;P.rs.at(x,y);P.rg.position.set(x,V(y+.2),0);P.rs.visible=P.rg.visible=!P.got}
 // 画
 if(P.cl){const c=P.cl,ok=c.took?0:clueOK()?1:0;c.a+=(ok-c.a)*Math.min(1,dt*3);c.s.position.set(c.x,V(c.z)+.45+Math.sin(t*1.3)*.04,0);c.g.position.copy(c.s.position);c.s.material.opacity=c.a;c.g.material.opacity=c.a*(.30+.12*Math.sin(t*2.4))}
 // ---- 风喉
 for(const s of P.sl){const g=P.calm>0?s.lo:s.hi+Math.sin(t*1.1+s.p)*.10,v=P.calm>0?9:2.4,d=cl(g-s.z,-v*dt,v*dt),on=run&&!o.air&&o.x>s.a-.2&&o.x<s.b+.2&&Math.abs(o.z-s.z)<.2;if(P.calm>0&&s.z>s.lo&&s.z+d<=s.lo+.01){SX.thud(.8);C.puff((s.a+s.b)/2,s.lo,5);C.shake(.05)}s.z+=d;if(on)o.z=s.z;s.s.at((s.a+s.b)/2,s.z).turn(P.calm>0?0:Math.sin(t*.8+s.p)*.02);s.s.scale.set((s.b-s.a)/4,1,1)}
 if(P.fd){const f=P.fd;f.up+=((P.calm>0?3.4:0)-f.up)*Math.min(1,dt*(P.calm>0?3:5));f.s.at(f.x,f.z+f.up).turn(P.calm>0?0:Math.sin(t*9)*.012)}
 if(P.kt)P.kt.s.at(P.kt.x,P.kt.z+1.6+Math.sin(t*1.2)*.12).turn(Math.sin(t*1.9)*.10);
 if(P.ray){const m=P.ray,sh=(R.shade||[]).some(s=>o.x>s[0]&&o.x<s[1]),see=run&&!sh&&P.calm<=0&&o.x>R.ray[0]-2&&o.x<R.ray[1];P.hid=sh;const go=see?o.x:mix(R.ray[0],R.ray[1],.5+.5*Math.sin(t*.22)),v=see?2.75:2.1;if(P.calm<=0&&m.y>5){const dx=go-m.x;m.dir=Math.sign(dx)||1;m.x+=cl(dx,-v*dt,v*dt);if(see&&Math.abs(dx)<1.5&&o.z-m.z<1.6){m.near+=dt;if(m.near>.42){m.near=0;P.shg=1;C.hurt()}}else m.near=Math.max(0,m.near-dt)}
  m.y+=((P.calm>0?0:8.2)-m.y)*Math.min(1,dt*(P.calm>0?6:1.5));if(P.calm>0&&!m.dn&&m.y<.35){m.dn=1;SX.thud(1);C.shake(.12);C.puff(m.x,m.z,12)}if(P.calm<=0)m.dn=0;m.b.visible=m.y<7.6;m.b.at(m.x,m.z+m.y+.25).turn(Math.sin(t*2)*.03);m.b.scale.set(m.dir||1,P.calm>0&&m.dn?.92+.05*Math.sin(t*5):1,1);m.b.m.uniforms.al.value=cl((7.6-m.y)/3,0,1);
  const d=Math.abs(m.x-o.x);m.s.position.set(m.x,V(m.z)-.05,0);m.s.scale.set(6.4*(m.dir||1)*(1+m.y*.02),1.25+.10*Math.sin(t*3.2),1);m.s.material.opacity=.66;if(P.calm<=0)dg=sh?cl(.5-d/12,0,.4):cl(1.15-d/7,0,.95);m.fl=(m.fl||0)-dt;if(m.fl<0&&d<9){m.fl=1.6;SX.whoosh(cl(1-d/10,.05,.8))}}
 // ---- 叶盘
 for(const w of P.wa){w.z+=cl(w.to-w.z,-1.1*dt,1.1*dt);const y1=V(w.z),y0=V(R.v0)-1;w.m.position.set((w.a+w.b)/2,(y1+y0)/2+.2,0);w.m.scale.set(w.b-w.a,y1-y0+.4,1);w.m.material.uniforms.top_.value=y1;for(const e of w.e){e.m.position.set(w.a+(w.b-w.a)*e.x+Math.sin(t*.2+e.p)*.6,y1+.15+.25*Math.sin(t*.4+e.p),0);e.m.scale.set(3.4,.55,1);e.m.material.opacity=.07+.04*Math.sin(t*.5+e.p)}}
 G.water(P.wa.length?P.wa:null,P.lu.filter(l=>!l.real).map(l=>l.x));
 for(const p of P.pr||[]){const hv=R.L===4||R.L===7?!P.light:true,on=run&&!o.air&&near(p.x,.75)&&Math.abs(o.z-p.z)<.4&&hv||R.L===5&&P.on&&P.ecs&&P.ecs.on&&Math.abs(P.ecs.x-p.x)<.75&&!P.ecs.air;if(on&&!p.on){SX.ratchet(1);C.shake(.04);if(p.act==='rise'){P.wa[R.rise[0]].to=R.rise[1];SX.stone()}if(p.act==='d4'){P.dz[3].open=1;SX.stone()}}p.on=on;p.dn+=((on?1:0)-p.dn)*Math.min(1,dt*9);p.s.at(p.x,p.z-.10*p.dn)}
 for(const l of P.lu){const w=inW(l.x)||{z:0},d=Math.abs(o.x-l.x),sf=o.z>w.z-.6;const wv=Math.sin(t*5+l.ph)*(Math.sin(t*.9+l.ph)>-.2?1:.1);l.f.at(l.x,w.z+.16-l.o*.5).turn(wv*.07);l.f.scale.set(o.x<l.x?-1:1,1,1);l.g.position.set(l.x+(o.x<l.x?-.34:.34),V(w.z+.62+wv*.05),0);l.g.material.opacity=.75;if(!l.real){l.b.at(l.x,w.z-.05);l.m.at(l.x,w.z-.05);if(run&&sf&&d<1.95&&P.light){l.o=Math.max(l.o,.02);l.bt=1;C.hurt();P.shg=1}l.o+=((l.bt?1:0)-l.o)*Math.min(1,dt*12);const k=mix(1,2.5,l.o);l.b.scale.set(mix(1,.62,l.o),k,1);l.m.scale.set(mix(1,.62,l.o),k,1);if(P.light)dg=Math.max(dg,cl(1.1-d/6,0,.9));else dg=Math.max(dg,cl(.45-d/12,0,.4))}}
 // ---- 骨海
 if(R.L===5||R.L===7){const q=P.lk=(P.lk||0)+((P.on?1:0)-(P.lk||0))*Math.min(1,dt*6);if(R.L===5){G.U.sat.value=R.loop?.8:mix(.14,1,q);G.U.amb.value=mix(C.per[1],C.per[1]*1.22,q);G.U.sunc.value.setRGB(mix(C.sun[3],.86,q),mix(C.sun[4],.62,q),mix(C.sun[5],.36,q))}for(const b of P.pb||[]){b.s.at((b.a+b.b)/2,b.z);b.s.scale.set((b.b-b.a)/6,1,1);b.s.m.uniforms.al.value=q}}
 if(P.ec){const E=P.ecs,dl=R.delay||6;if(run&&o.x>R.echo&&!P.go)P.go=P.T0;if(P.go&&run)P.rec.push({t:P.T0,x:o.x,z:o.z,dir:o.dir,ph:o.ph,air:o.air,vx:o.vx});while(P.rec.length>2&&P.rec[1].t<P.T0-dl)P.rec.shift();const e=P.rec[0];E.on=!!(P.go&&e&&P.T0-P.go>dl&&run);if(E.on)Object.assign(E,{x:e.x,z:e.z,dir:e.dir,ph:e.ph,air:e.air,vx:e.vx,lamp:0,quiet:false});P.ec.vis=E.on&&P.lk>.05;if(E.on){P.ec.sh.value=.95;P.ec.upd(E,dt);P.ec.ghost(P.lk*.55);const d=Math.hypot(E.x-o.x,E.z-o.z);if(P.on){dg=Math.max(dg,cl(1.1-d/4.5,0,.95));P.os=(P.os||0)+dt;if(d<.55&&run&&P.os>1.2&&Math.abs(E.vx)>.3)C.hurt()}else P.os=0}}
 if(P.vd){const on=(P.pr||[]).some(p=>p.on);P.vd.up=cl(P.vd.up+dt*(on?4.2:-2.6),0,3.6);P.vd.s.at(P.vd.x,P.vd.up)}
 if(P.lp)loop(dt,run,o);
 if(P.di){P.di.s.at(P.di.x,0);P.di.g.position.set(P.di.x,V(.9),0)}
 // ---- 倒城
 P.fz=Math.max(0,(P.fz||0)-dt);for(const s of P.sf){const dx=o.x-s.x,face=Math.sign(s.x-o.x)===o.dir;s.o+=((s.aw?1:0)-s.o)*Math.min(1,dt*2);s.sk=Math.max(0,(s.sk||0)-dt);let mv=0;if(!s.aw&&!s.still&&run&&!face&&P.fz<=0&&Math.abs(dx)<(R.sight||15)&&!(P.gt_&&0)){mv=Math.sign(dx)*(R.fs||2)*dt;s.x+=mv;s.st=(s.st||0)-dt;if(s.st<0){s.st=.42;SX.step('stone',cl(1-Math.abs(dx)/14,.1,1));}if(Math.abs(dx)<.72)C.hurt()}if(!s.aw&&!s.still)dg=Math.max(dg,cl((face?.55:1.1)-Math.abs(dx)/9,0,.95));const X=s.aw&&R.L===7?s.x+1.2*s.o:s.x;s.s.at(X,0).turn(mv?Math.sin(t*15)*.03:Math.sin(t*40)*.03*s.sk);s.s.scale.set(dx<0?-1:1,1+(mv?.02*Math.sin(t*15):0)-(R.L===7?.25*s.o:0),1);s.s.m.uniforms.al.value=1-s.o;s.w.at(X,0).turn(Math.sin(t*1.5)*.012);s.w.scale.set(dx<0?-1:1,1+.012*Math.sin(t*2.2)-(R.L===7?.25*s.o:0),1);s.w.m.uniforms.al.value=s.o;if(s.ic){s.ic.position.set(s.x,V(1.02),0);s.ic.material.opacity=(.55+.2*Math.sin(t*2))*(1-s.o*.4)}}
 for(const g of P.tg){if(g.st===2)continue;const x=g.st===1?o.x+o.dir*.34:g.x,z=g.st===1?o.z+1.45+Math.sin(t*2)*.04:.35+Math.sin(t*1.5+g.x)*.04;g.s.at(x,z);g.s.scale.set(g.st===1?.8:1,g.st===1?.8:1,1);g.ic.position.set(x,V(z)-.02,0)}
 if(P.gz&&C.room.gt)C.room.gt.up=Math.min(3.6,C.room.gt.up+dt*1.4);
 // ---- 坑底
 if(P.dz.length){const nd=P.dz.find(d=>!d.open&&d.x>o.x-1.2);if(nd&&nd.k>1&&P.nk!==nd.k){P.nk=nd.k;ico([0,0,2,3,4,5,6][nd.k]);$('#bl').classList.remove('no');if(nd.k!==5)P.on=false;if(nd.k===5)P.light=false}
  for(const d of P.dz){const n=near(d.x,3.4);if(!d.open){if(d.k===1){d.q=n&&Math.abs(o.vx)<.1&&!o.air?d.q+dt:0;if(d.q>1.8)d.open=1}if(d.k===2){d.q=n&&!C.lamp?d.q+dt:0;if(d.q>.8)d.open=1}if(d.k===3&&n&&P.calm>0)d.open=1;if(d.k===5&&o.x>d.x+1)d.open=1;if(d.open)SX.stone()}d.up+=((d.open&&d.k!==5?3.5:0)-d.up)*Math.min(1,dt*1.7);d.s.at(d.x,d.up).turn(d.k===3&&!d.open?Math.sin(t*9)*.012:0);if(d.k===5)d.s.m.uniforms.al.value=1-(P.lk||0)*.88}if(!C.lamp&&o.x>P.dz[1].x+1){C.lamp=true}}
 if(P.fr&&o.st!=='end'){P.fr.upd(P.fs,dt);fire();if(o.x>R.friend-6.5){o.st='end';o.t=0;P.endk='fin';$('#ui').classList.add('off')}}
 dg=Math.max(dg,EP.world(dt));C.setDg(dg);return dg}
const fire=()=>{const f=1+.10*Math.sin(t*11)+.07*Math.sin(t*23);P.fire.position.set(R.friend+1.5,V(.35),0);P.fc.position.set(R.friend+1.5,V(.32),0);P.fire.material.opacity=.5*f;P.fc.material.opacity=.95*f};
// 藏起来的画：每层有自己的看法
function clueOK(){const o=h(),c=P.cl;switch(c.n){case 1:return 1;case 2:return!C.lamp&&near(c.x,3);case 3:return P.calm>0||c.a>.9;case 4:return!P.light&&P.got&&o.z<c.z+1.5;case 5:return P.on;case 6:return P.sf.length&&P.sf.every(s=>s.aw||s.sy<0);default:return 1}}
// ---------- 重复的走廊：有东西变了就回头，没变就往前 ----------
const ODD=['st','be','la','ba','sk','jr','sc'];
function oddSet(k){const b=P.ob,L=P.lp;L.odd=k;b.st.at(7,0);b.st.scale.set(k==='st'?-1.05:1,1,1);b.be.at(12,3.6);b.be.scale.set(k==='be'?1.5:.8,k==='be'?1.5:.8,1);b.lx=k==='la'?.12:1;b.ba.at(17.5,3.5);b.ba.visible=k!=='ba';b.sk.at(22.5,0);b.skE=k==='sk'?1:0;b.jr.at(27,k==='jr'?1.6:0);C.scarf(k==='sc'?[.08,.16,.42]:null)}
function loop(dt,run,o){const b=P.ob,L=P.lp;b.be.turn(Math.sin(t*.9)*.03);b.la.position.set(4.2,V(2.2),0);b.lc.position.set(4.2,V(2.2),0);b.la.material.opacity=.5*b.lx*(1+.08*Math.sin(t*9));b.lc.material.opacity=.95*b.lx;b.ey.forEach((e,i)=>{e.position.set(22.35+i*.36,V(.62),0);e.material.opacity=b.skE*(.7+.3*Math.sin(t*3))});
 L.c.forEach((c,i)=>{const f=L.n>i?1+.15*Math.sin(t*10+i*2):0;c.g.position.set(c.x,V(.75),0);c.k.position.set(c.x,V(.72),0);c.g.material.opacity=.6*f;c.k.material.opacity=f});
 if(!run||L.w)return;const rt=o.x>R.w-1.4,lf=o.x<1.0&&L.go;if(o.x>4)L.go=1;if(rt||lf){const ok=rt?!L.odd:!!L.odd;L.w=1;L.go=0;C.fade(1);SX.whoosh(.4);C.wait(.42,()=>{if(L.done){return C.next()}L.n=ok?L.n+1:0;if(ok)SX.gong(.6+.2*L.n,true);else SX.gong(.8,false);let k=null;if(L.n>=3){L.done=1;P.di.s.visible=P.di.g.visible=true}else if(L.first&&Math.random()<.68||L.n===1&&!L.hadOdd){const c=ODD.filter(q=>!L.used.includes(q));k=c[Math.random()*c.length|0]||'st';L.used.push(k);L.hadOdd=1;if(L.used.length>5)L.used=[]}L.first=1;oddSet(k);o.x=1.6;o.dir=1;o.vx=0;C.snap();L.w=0;C.fade(0)})}}
// ---------- 每层结尾 ----------
function end(dt){const o=h(),q=o.t+=dt,k=P.endk;o.quiet=false;world(dt);const fin=(T,a,b)=>{if(q>T&&!o.fin){o.fin=1;C.fade(1,.8);C.wait(1.7,()=>C.finish(a,b))}};
 if(k==='kite'){// 影子自己走了，走到一半回头朝你挥手
  o.lift=q<2.4?sm(.2,1.1,q)*.9:0;o.hx=q<2.6?-.25:.06;o.look=q<2.8?.8:-1.0;P.shg=q>2.8;if(!P.gs){P.gs=G.frog(true);P.g2={x:o.x,z:o.z,vx:0,dir:-1,ph:0,air:false,lamp:0}}const s=P.g2,go=q>4&&q<7.4||q>9.4;s.vx=go?-1.5:0;s.x+=s.vx*dt;if(go)s.ph+=dt*6.4;s.look=q>7.6&&q<9.2?.9:-1.1;s.lift=q>7.8&&q<9.2?.6+.35*Math.sin(q*9):0;P.gs.vis=q>2.8;if(q>2.8){P.gs.sh.value=.02;P.gs.upd(s,dt);P.gs.ghost(.80)}if(q>9.6)o.lift=.5+.3*Math.sin(q*8)*sm(9.6,10,q);fin(12.6,'第三层 完','它的影子，往下面去了')}
 if(k==='pack'){// 重量被拿走，一点点飘起来
  o.lift=q<3?sm(.2,1.2,q):.4;o.look=q<3?.9:.2;if(q>3){o.cue=sm(3,9,q);o.air=true;o.z+=dt*Math.min(1.1,(q-3)*.3);o.hx=-.2;o.vx=0;o.ph+=dt*2.2;o.x+=Math.sin(q*.8)*dt*.18}P.lu.forEach(l=>{if(l.real&&q>1.4){l.f.m.uniforms.al.value=Math.max(.0,1-(q-1.4)*.8);l.g.material.opacity=Math.max(0,.75-(q-1.4)*.6)}});fin(10.5,'第四层 完','越往上越轻，最后什么分量都没了')}
 if(k==='diary'){// 字一行行没了
  o.lift=q<9?.55:0;o.hx=.22;o.look=.35;G.U.sat.value=mix(G.U.sat.value,0,Math.min(1,dt*.5));o.cue=sm(3,9,q)*.8;if(q>2&&!o.pg){o.pg=1;C.page()}fin(11,'第六层 完','爬上来这一趟，记得的事都还掉了')}
 if(k==='plaque'){o.cue=sm(4,10,q)*.8;o.lift=q<3?.8:0;o.hx=q<4?-.2:.2;o.look=q<4?.8:q<7?-.9:.9;P.sf.forEach((s,i)=>{if(q>3+i*.35&&!s.aw){s.aw=1;SX.gong(.5+.1*i,true)}});fin(11.5,'第七层 完','最后还的，是名字')}
 if(k==='fin')finale(q,dt,o)}
// 坑底：它背对着火。六样东西还回来，两只一起往上走
function finale(q,dt,o){const f=P.fs;fire();P.fr.upd(f,dt);if(q<.1)SX.song('last',4);const x1=R.friend-1.5;if(q<4.5){const go=o.x<x1;o.vx=go?1.3:0;if(go){o.x+=1.3*dt;o.ph+=dt*6.4}o.look=.95}else if(q<14)o.vx=0;
 if(q>4&&q<5.6)f.look=mix(Math.PI*.95,-1.0,sm(4,5.4,q));if(q>5.6&&q<14)f.look=-1.0;f.sq=.55*(1-sm(5.4,6.6,q));o.lift=q>6.4&&q<9?sm(6.4,7.2,q)*.9:0;f.lift=q>7&&q<9.4?sm(7,7.8,q)*.8:0;if(q>7.6&&!o.gv){o.gv=1;SX.bloom();C.scarf2&&C.scarf2()}
 P.six.forEach((s,i)=>{const a=sm(8.4+i*.35,9.4+i*.35,q),e=sm(13.2,14.4,q),an=q*1.1+i*TAU/6,rx=mix(3.4,1.7,a)*(1-e),cx=C.full?mix(o.x,(o.x+f.x)/2,a):o.x;s.m.position.set(cx+Math.cos(an)*rx,V(1.25)+Math.sin(an)*.7*(1-e)+(1-a)*2.4,0);s.m.material.opacity=.9*a*(1-e);if(e>.9&&!s.d){s.d=1;SX.chime(.4)}});
 G.U.sat.value=mix(.22,1,sm(9,13.5,q));G.U.amb.value=C.per[1]*mix(1,1.35,sm(9,14,q));if(q>13.6&&!o.pf){o.pf=1;for(let i=0;i<4;i++)C.puff((o.x+f.x)/2,.6,5);SX.fill()}
 if(q>9.5&&q<13){o.fear=f.fear=false;o.mouth=f.mouth=q>10&&q<10.5||q>11.2&&q<11.6?.8:0}
 if(q>15.2){const v=1.45,F2=C.full,stop=!F2&&q>16.7;o.vx=v;o.x+=v*dt;o.ph+=dt*6.6;o.dir=1;o.look=.85;if(!stop){f.vx=v;f.x+=v*dt;f.ph+=dt*6.3;f.dir=1;f.look=.85}
  else{/* 它走到半路站住了：再往上，就成石头了 */f.vx=0;f.look=q<21?.95:.7;f.hx=.10;f.lift=q>20.2&&q<24?.55+.35*Math.sin(q*8):0;if(q>19.6&&q<22.6){o.vx=0;o.x-=v*dt;o.ph-=dt*6.6;o.look=-1.0;o.lift=q>21.2?.5:0}else o.lift=0}}
 const TE=C.full?19.6:25.2;
 if(q>TE&&!o.fin){o.fin=1;C.fade(1,.55);C.wait(2.4,()=>C.theEnd())}}
return{gnd,foot,build,top,wall,hero,can,act,relic,world,end,say:(...a)=>C.say(...a),plane,cvT,shadow:()=>plane(softT(),1.5,.30,45.2,{a:.55}),ep:EP,get P(){return P},ring,get wa(){return P.wa},get cal(){return P.calm}}};
