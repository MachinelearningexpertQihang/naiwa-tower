// 上升诅咒 + 坑里的人。game.js 把手里的东西递进来，这里只管规矩
window.FOLK=C=>{const{G,T,$,cl,mix,sm,V,SX}=C;let R={},F={},t=0;const h=()=>C.hero;
// ---------- 诅咒：往上爬要还 ----------
// base 是「缓过来的高度」：站住歇，它就慢慢跟上来；爬得比它高太多，坑就开始要东西
const FREE=1.5,LIM=5.5;
function reset(){F.base=null;F.cu=F.cv=0;F.over=0;F.rs=0;F.ring=0;F.lk=1}
const atRest=o=>!R.rest||R.rest.some(q=>Math.abs(o.x-q[0])<1.9&&Math.abs(o.z-q[1])<.6);
function curse(dt){const o=h();if(!o)return;if(F.base==null)F.base=o.z;const run=o.st==='run';let k=0;
 if(run){const still=Math.abs(o.vx)<.15&&!o.air&&!C.I.x,rate=still?(atRest(o)?1.7:R.rest?0:1.5):R.rest?.05:.22;F.base=Math.min(F.base,o.z+1.4);if(F.base<o.z)F.base=Math.min(o.z,F.base+rate*dt);
  if(!o.air&&(F.cu<.3||F.safe==null)&&!(R.ghost&&(R.ghost.some(g=>Math.abs(g[2]-o.z)<.1)))){F.safe=[o.x,o.z]}
  F.cu=R.back?C.bk.cu:R.L===8||R.xt||/^[ghtz]/.test(R.id)&&R.id[0]!=='z'||R.id==='z4'?0:cl((o.z-F.base-FREE)/LIM,0,1.2);if(R.back&&C.bk.safe)F.safe=C.bk.safe;const it=still&&F.cv>.04&&atRest(o);F.rs+=((it?1:0)-F.rs)*Math.min(1,dt*3);
  if(F.cu>=1&&!C.free){F.over+=dt;if(F.over>2.2)faint()}else F.over=Math.max(0,F.over-dt)}
 else F.rs=0;
 if(o.st==='ride'||o.st==='end')F.cu=o.cue||0;
 F.cv+=(cl(F.cu,0,1)-F.cv)*Math.min(1,dt*2.6);const c=F.cv,L=R.L,c0=c;
 if(c0>.3)F.hot=1;if(F.hot&&c0<.04&&run){F.hot=0;window.NET&&NET.ev('rest')}if(F.rs>.02)o.sq=Math.max(o.sq||0,.62*F.rs);if(c>.15&&run&&!o.fear&&c>.75)o.fear=true;
 // 耳鸣 + 喘
 F.ring-=dt;if(c>.22&&F.ring<0&&o.st!=='end'){F.ring=mix(1.5,.75,c);SX.ear(c)}
 if(run&&c>.3&&!F.told){F.told=1;if(!C.kv('cz')){C.kv('cz',1);C.say('耳朵嗡嗡响。站住，歇一会儿',5)}}
 if(run&&R.rest&&c>.3&&Math.abs(o.vx)<.1&&!atRest(o)){F.nr=(F.nr||0)+dt;if(F.nr>2.2&&!F.nrt){F.nrt=1;C.say('这儿太暗，歇不过来。找有烛火的地方',5)}}
 // 每层坑要的东西不一样
 F.lk=1;F.amb=1;F.blur=0;
 if(L===2&&R.id!=='s4')G.U.sat.value=Math.min(1,1-.85*c);
 if(L===6)F.lk=1-.88*sm(.1,1,c)*(1+.12*Math.sin(t*17)*c),F.amb=1-.30*c;
 if(L===7)F.lk=1-.4*c;
 if(L!==5)G.U.amb.value=C.per[1]*F.amb*(L===2?1-.12*c:1);
 ph(dt,o,c,run)}
// 走路发沉；第三层影子拖着你，第四层手脚发飘
function hero(dt){const o=h(),c=F.cv,L=R.L;if(o.st!=='run'||c<.05)return;o.sk=(o.sk||1)*(1-(L===3?.42:.20)*c);if(L===4)o.wx=(o.wx||0)+Math.sin(t*1.35)*1.05*c,o.gk=(o.gk||1)*(1-.12*c)}
function faint(){window.NET&&NET.ev('faint');const o=h();o.st='faint';o.ft=0;o.vx=0;F.over=0;SX.whoosh(.7)}
function faintUpd(dt){const o=h();o.ft+=dt;o.sq=Math.min(1,o.ft*2.4);o.hx=.35;o.vx=0;if(o.air){o.vz=(o.vz||0)-14*dt;o.z=Math.max(o.z+o.vz*dt,F.safe?F.safe[1]:o.z)}
 if(o.ft>.5&&!o.f1){o.f1=1;C.fade(1,1.6)}if(o.ft>1.6){const s=F.safe||[R.spawn,0];o.x=s[0];o.z=s[1]+.02;o.vz=0;o.air=false;o.st='run';o.f1=0;o.hx=0;F.base=o.z;F.cu=F.cv=0;F.tired=1;C.snap();C.fade(0,1.2);if(F.fn=(F.fn||0)+1,F.fn===1)C.say('一口气爬太高了。分几段上，中间站住歇歇',6)}}
// ---------- 第五层：发作的时候看得见从前的台阶，歇过来就没了 ----------
function ph(dt,o,c,run){const a=F.gha=(F.gha||0)+((c>.2||C.lens&&R.ghost?1:0)-(F.gha||0))*Math.min(1,dt*(c>.2||C.lens?4:2.2));for(const g of F.gh||[]){g.s.at((g.a+g.b)/2,g.z);g.s.scale.set((g.b-g.a)/6.2,.75,1);g.s.m.uniforms.al.value=a*(.72+.10*Math.sin(t*3+g.a));g.g.position.set((g.a+g.b)/2,V(g.z)+.1,0);g.g.material.opacity=a*.30}
 if(F.pf){const s=F.ps,on=run&&c>.28;F.pa=(F.pa||0)+((on?1:0)-(F.pa||0))*Math.min(1,dt*2);if(F.pa<.04){const d=o.x<R.w/2?1:-1;s.x=cl(o.x+d*5.5,1,R.w-1);s.z=C.floorAt(s.x,o.z+2.2);s.dir=-d;s.look=null;F.pf.vis=false}else{F.pf.vis=true;F.pf.sh.value=.5;F.pf.upd(s,dt);F.pf.ghost(F.pa*.42)}}}
function top(x,z,r=.2){let v=-99;if((F.gha||0)>.45)for(const g of F.gh||[])if(x+r*.4>g.a&&x-r*.4<g.b&&g.z<=z+.42&&g.z>v)v=g.z;return v}
// ---------- 人 ----------
// 每个人：站哪儿、长什么样、说什么。说完一遍，再说就只剩最后几句
const WHO={
 /* 2.0 往回走：还给它以后，他们慢慢想起来了 */
 half2:{id:'u_c6',x:35.2,town:1,look:{cl:[.40,.32,.22],sk:[.90,.68,.26],sc:null,lid:.9,s:1.02,sq:0},one:'……能动了。两边都能动了。',say:['底下那些台子上的东西，它都看过了？','它只认得那一样。别的，它让我们自己拿回去。','我叫石生。刚想起来的。'],end:['我叫石生。你也说一遍你的。']},
 book2:{id:'u_b1',x:4.6,town:1,look:{cl:[.34,.30,.40],sk:[.86,.66,.30],sc:null,gla:1,bk:1,lid:1,s:1,sq:.05},one:'你好，第一次……不对。',say:['我见过你。九回。','本子上每一回都写着：他又一个人来了。','这回我得改一笔，是两个人。'],end:['慢走，阿灯。慢走，小满。']},
 kid2:{id:'u_w4',x:5.2,town:1,look:{cl:[.30,.42,.50],sk:[.96,.72,.30],sc:null,pin:1,lid:1,s:.74,sq:0},one:'影子！我的影子！',say:['你别踩它。……踩吧，踩一下也行。','上头是不是有人喊我吃饭？','我跟在你们后头，不碍事。'],end:['走呀，我认得路。']},
 dye2:{id:'u_s2',x:32.4,town:1,look:{cl:[.62,.34,.28],sk:[.86,.70,.42],sc:null,ker:1,lid:.9,s:.98,sq:.4},one:'别动，别动。你那条围巾。',say:['红的。','我染了一辈子红，今天才又看见。','你俩那是一条吧？从中间扯开的。'],end:['回去缝上。我教你怎么缝。']},
 /* 坑边镇：每个人都少一样，没人明说 */
 v1:{id:'t1',x:6.2,town:1,look:{cl:[.62,.56,.46],sk:[.93,.72,.30],sc:[.72,.60,.40],ker:1,lid:.9,s:1,sq:.05},one:'……',say:['……（她张了张嘴，没有声音）','……（她指指坑，又指指你的灯）'],end:['……（她给你比了个「小心」）']},
 v2:{id:'t1',x:21.4,town:1,look:{cl:[.34,.44,.52],sk:[.90,.70,.30],sc:[.30,.42,.60],lid:.8,s:1.02,sq:.05},one:'你下去的话，帮我留意个孩子。',say:['戴风车的，个头这么高。','他说影子丢在底下了，要去找回来。','那是……去年？还是前年？'],end:['看见他，叫他回来吃饭。']},
 v3:{id:'t1',x:33.0,town:1,fl:.55,look:{cl:[.44,.34,.26],sk:[.90,.68,.28],sc:null,hat:1,lid:.7,s:.98,sq:0,nosh:1},one:'别碰那根绳子！',say:['松开我就飘走了。','底下有一片全是荷叶的地方。上来的时候没歇，就轻成这样。','你袋子里要是有石头，留一块给我。'],end:['刮风天我都不敢出门。']},
 v4:{id:'t1',x:45.0,town:1,look:{cl:[.40,.36,.46],sk:[.86,.66,.32],sc:null,gla:1,lid:1,s:1,sq:.12},one:'生面孔啊，头一回来镇上？',say:['往前走就是坑。别怕，下去容易。','生面孔啊，头一回来镇上？','……我是不是刚问过你？'],end:['生面孔啊，头一回来镇上？']},
 v5:{id:'t2',x:9.4,town:1,look:{cl:[.30,.28,.26],sk:[.82,.62,.28],sc:null,hat:1,lid:.5,s:1,sq:.2},one:'这一墙都是没人认的牌子。',say:['有我的一块。就是想不起来是哪块。','底下那排鞋，是没上来的人留的。','你看第九双，跟你脚上这双一样大。'],end:['哪天有人喊我一声，我就知道了。']},
 v6:{id:'t2',x:29.0,town:1,look:{cl:[.36,.27,.17],sk:[.80,.60,.24],sc:[.50,.20,.12],lid:.42,s:1.06,sq:.2},one:'绞盘上好油了。',say:['老规矩，最后一个桶给你。','你每回都是这会儿来。','上来的时候，绳子每回都比放下去的时候重。','……这回早点上来。'],end:['去吧，桶在前头。']},
 old:{id:'r1',x:36.6,look:{cl:[.36,.27,.17],sk:[.80,.60,.24],sc:null,hat:1,lid:.42,s:1.05,sq:.25},one:'又是你啊。',say:['吊桶在上头挂着，拉旁边那根红头杆子就下来。','下去容易。往上走，是要还的。','耳朵一嗡嗡响，就站住歇会儿，别逞能。','……灯带了没？带了就好。'],end:['拉那根红头杆子，绳子我看着。']},
 dye:{id:'k2',x:10.1,look:{cl:[.56,.45,.38],sk:[.66,.60,.55],sc:null,ker:1,lid:.7,s:.98,sq:.45},one:'来得正好，帮我看一眼。',say:['这块红的，染匀了没有？','我自己看不出来喽。年轻时上去过一趟，回来就剩黑白了。','你那盏灯往缸里蘸一蘸，花认颜色，不认人。','你上回也是这样，站着，一句话不说。'],end:['蘸错了不要紧，拿清水涮涮。']},
 kid:{id:'w1',x:8.6,look:{cl:[.30,.42,.50],sk:[.96,.72,.30],sc:null,pin:1,lid:1,s:.74,sq:0,nosh:1},one:'别踩我影子！',say:['……哦，我没有影子，你踩不着。','我在等人。他说上去拿片风车叶子，马上就回来。','等谁来着？你想起来了告诉我一声。','前面有个铃铛，一响风就停，天上的石头会掉下来。'],end:['风停的时候别站在石头底下！']},
 book:{id:'b1',x:6.8,look:{cl:[.34,.30,.40],sk:[.86,.66,.30],sc:null,gla:1,bk:1,lid:1,s:1,sq:.05},one:'你好，第一次见。',say:['我叫……等一下，我看看本子。','本子上写：见到提灯的，就把镜片给他。在前面，你拿吧。','咦，这一页画的是你。','谁画的？……我不记得了。'],end:['你好，第一次见。'],art:2},
 half:{id:'c4',x:2.7,look:{cl:[.40,.32,.22],sk:[.90,.68,.26],sc:null,st:1,lid:.85,s:1.02,sq:0},one:'别怕，我还有半边能动。',say:['上来的时候没歇够，就成这样了。','有烛火的地方，一定要站一站。别的地方歇不过来。','底下坐着的那个，替你还过好几回了。','他不敢再往上走了。再走一步，就跟我们一样。','对了，你叫什么？'],end:['……想不起来就算了。上去吧。'],ask:1}};
function mk(k){const w=WHO[k],o=G.frog(true,Object.assign({npc:1},w.look));const z=C.floorAt(w.x,R.low?1:20);const s={x:w.x,z,vx:0,dir:-1,ph:0,air:false,quiet:false,lamp:0,sq:w.look.sq,lid:w.look.lid,mouth:0};let sh=null;if(!w.look.nosh){sh=C.shadow();sh.position.set(w.x,V(z)-.02,0);sh.scale.set(1.45*w.look.s,.30,1);sh.material.opacity=.5}return{k,w,o,s,sh,n:C.kv('n_'+k)?99:0,t:0}}
function build(r){for(const n of F.np||[])kill(n.o);if(F.pf)kill(F.pf);R=r;const tl=F.told;F={told:tl,np:[]};t=0;reset();for(const k in WHO)if(WHO[k].id===r.id)F.np.push(mk(k));
 F.gh=(r.ghost||[]).map(g=>({a:g[0],b:g[1],z:g[2],s:G.sprite('pbridge',44.6,{br:1.6}),g:(m=>{G.add(m);m.scale.set((g[1]-g[0])*1.5,1.3,1);return m})(G.glow(1,[.55,.75,1],0,44.5))}));F.gh.forEach(g=>g.s.m.uniforms.al.value=0);
 if(r.ghost){F.pf=G.frog(true);F.pf.vis=false;F.ps={x:0,z:0,vx:0,dir:1,ph:0,air:false,lamp:0,lift:.5}}
 F.cnd=(r.rest||[]).map(q=>{const g=G.glow(2.1,[1,.60,.26],.3,43);G.add(g);return{x:q[0],z:q[1],g}});
 if(r.id==='r1'){F.sg=G.sprite('sign',43.6,{br:1.25});F.sg.at(11.9,0);const m=C.plane(signT(),1.5,1.12,43.7,{a:.92});m.position.set(11.92,V(1.06)+.02,0)}
 bub(null)}
function kill(o){o.vis=false;G.rem(o.g);o.tails.forEach(G.rem);G.rem(o.gl);G.rem(o.gs);for(const m of[o.g,...o.tails,o.gl,o.gs])G.dump(m)}
let sT;const signT=()=>sT||(sT=C.cvT(384,286,g=>{g.fillStyle='#d8cfb4';g.textAlign='center';g.textBaseline='middle';g.font='66px WT,sans-serif';g.save();g.translate(186,76);g.rotate(.04);g.fillText('下去容易',0,0);g.restore();g.save();g.translate(200,210);g.rotate(-.05);g.fillText('上来要还',0,0);g.restore();g.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){g.globalAlpha=Math.random()*.7;g.fillRect(Math.random()*384,Math.random()*286,Math.random()*9,1.4)}}));
// 头顶的话：一个字一个字出来
function bub(n,txt){const e=$('#bb');if(!txt){e.classList.remove('on');F.bn=null;return}F.bn=n;F.bt=txt;F.bi=0;F.bw=0;F.bl=0;e.innerHTML='<b></b><i></i>';e.querySelector('b').textContent=txt;e.classList.toggle('me',n==='me');e.classList.add('on')}
function bubUpd(dt){const e=$('#bb');if(!F.bn)return;const o=h(),me=F.bn==='me',x=me?o.x:F.bn.s.x,z=me?o.z:F.bn.s.z,s=me?1:F.bn.w.look.s;if(F.bi<F.bt.length){F.bw+=dt*17;const n=Math.min(F.bt.length,F.bw|0);if(n!==F.bi){F.bi=n;e.querySelector('i').textContent=F.bt.slice(0,n);if(n%2&&!/[，。？！…]/.test(F.bt[n-1]))SX.talk(me?1:F.bn.w.look.s,F.bn.k)}}else F.bl+=dt;
 const w=C.view();e.style.left=(cl(((x-w.x)/(2*G.hw)+.5),.17,.83)*w.w)+'px';e.style.top=(cl(.5-(V(z)+1.72*s-w.y)/G.VH,.13,.9)*w.h)+'px'}
const near=(n,d)=>Math.abs(h().x-n.s.x)<d&&Math.abs(h().z-n.s.z)<1.2;
function can(){const o=h();if(o.st!=='run'||o.air)return null;return(F.np||[]).some(n=>near(n,1.55))?'talk':null}
function act(k){if(k!=='talk'||t<(F.ct||0))return;F.ct=t+.28;const o=h(),n=F.np.find(n=>near(n,1.55));if(!n)return;if(F.bn&&F.bi<F.bt.length&&F.bi>0){F.bw=99;return}const w=n.w;o.dir=Math.sign(n.s.x-o.x)||o.dir;
 if(F.meq){F.meq=0;return bub(n,w.end[0])}
 if(!n.hi){n.hi=1;return bub(n,w.one)}
 n.i=(n.i==null?-1:n.i)+1;if(n.n>=99||n.i>=w.say.length){n.n=99;C.kv('n_'+n.k,1);window.NET&&!w.town&&NET.ev('npc',n.k);if(w.ask&&!n.ak&&n.i===w.say.length){n.ak=1;F.meq=1;return bub('me','……')}return bub(n,w.end[0])}
 bub(n,w.say[n.i]);n.s.lift=.6;if(w.art===n.i)C.wait(1.4,()=>C.art(8,'画的是你'))}
function world(dt){t+=dt;curse(dt);for(const n of F.np){n.t+=dt;const o=h(),d=o.x-n.s.x,s=n.s,sp=F.bn===n&&F.bi<F.bt.length;if(Math.abs(d)<7)s.dir=Math.sign(d)||-1;s.look=Math.abs(d)<7?null:n.k==='kid'?Math.PI*.9:-.5;s.mouth=sp?.35+.45*Math.abs(Math.sin(t*13)):0;s.lift=Math.max(0,(s.lift||0)-dt*.6);s.hx=(sp?.05*Math.sin(t*6):0)+(n.w.look.sq>.2?.10:0);s.sq=n.w.look.sq+.02*Math.sin(t*1.6);if(n.w.fl){s.z=(n.z0==null?(n.z0=s.z):n.z0)+n.w.fl+.10*Math.sin(t*1.1);s.air=true;if(!n.rp){n.rp=G.add(new T.Mesh(new T.PlaneGeometry(.045,1),new T.MeshBasicMaterial({color:0x8a7a5c,depthTest:false,transparent:true})));n.rp.renderOrder=45}n.rp.position.set(s.x,(V(n.z0)+V(s.z))/2+.1,0);n.rp.scale.set(1,V(s.z)-V(n.z0)+.2,1)}n.o.upd(s,dt);if(n.o.pin)n.o.pin.rotation.y=C.calm()>0?n.o.pin.rotation.y:n.o.pin.rotation.y+dt*7;
   if(near(n,3.2)&&!n.hi&&!F.bn&&o.st==='run'){n.hi=1;bub(n,n.n>=99?n.w.end[0]:n.w.one)}
   if(F.bn===n&&(Math.abs(d)>5.4||F.bl>7||o.st!=='run'))bub(null)}
 if(F.bn==='me'&&F.bl>1.8&&!R.back){F.meq=0;const n=F.np[0];bub(n,n.w.end[0])}
 for(const c of F.cnd||[]){const f=1+.10*Math.sin(t*9+c.x)+.06*Math.sin(t*21+c.z);c.g.position.set(c.x,V(c.z+.5),0);c.g.material.opacity=.30*f+.18*F.rs}
 bubUpd(dt)}
return{build,world,hero,top,can,act,faintUpd,bub,get typing(){return!!(F.bn&&F.bi<F.bt.length)},get np_(){return!!(F.bn&&F.np&&F.np.includes(F.bn))},get lk(){return F.lk==null?1:F.lk},get cv(){return F.cv||0},get F(){return F},hush(){bub(null)}}};
