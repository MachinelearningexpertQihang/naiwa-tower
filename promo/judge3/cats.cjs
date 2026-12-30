// 旧城片里的 3D 猫：四脚着地坐着或走着，喘气、眨眼、尾巴轻轻动。每只一小段循环 → /tmp/j3/cat/名字/00.png…（透明）
// node cats.cjs [名字…]
const fs=require('fs'),J=__dirname+'/../../judge/tools/';let s=fs.readFileSync(J+'cats3.cjs','utf8').replace(/__dirname/g,JSON.stringify(J.replace(/\/$/,'')));
const SC={w:'scarf',tc:3108784},JG={w:'tie',tc:0x24406a};
// 名字, 角色, 神情, 身子朝向, {ps 姿势, n 帧数, hy 头再转多少, ev 事件}
const LIST=[
['menx_u','menx','tired',.95,{...SC,up1:1,n:44,hu:-.62}],['menx_f','menx','tired',.0,{...SC,n:14}],['menx_y','menx','tired',.16,{...SC,yawn:1,n:50}],['menh_y','menx','tired',-.16,{...SC,yawn:1,n:50}],['menh_r','menx','tired',1.15,{...SC,n:20}],['menx_b2','menx','calm',2.9,{...SC,n:20}],['menh_b2','menx','calm',-2.95,{...SC,n:20}],
['me_l','jia','calm',-1.15,{...JG,n:20}],['me_w','jia','calm',1.57,{w:'',q:.8,ps:'walk',case:1,n:24}],['me_k','jia','calm',2.7,{...JG,n:14,q:.8}],
['p1','geng','tired',.9,{n:14,q:.8}],['p2','menm','sad',2.5,{n:14,q:.8}],['p3','xiul','timid',.5,{n:14,q:.8}],['p4','liao','calm',-.7,{n:14,q:.8}],['p5','song','tired',1.1,{n:14,q:.8}],['p6','tian','calm',-2.4,{n:14,q:.8}],['p7','xu','calm',-1.0,{n:14,q:.8}],['p8','lin','tired',2.9,{n:14,q:.8}],['p9','du','sad',-.6,{n:14,q:.8}],['p10','he','tired',.7,{n:14,q:.8}]];
let pg=fs.readFileSync(J+'cat3d_page.js','utf8');const R1=(a,b)=>{if(!pg.includes(a))throw Error('找不到 '+a.slice(0,50));pg=pg.replace(a,b)};
R1('W=700,HH=820','W=1000,HH=800');R1('R.setSize(W*2,HH*2)','R.setSize(W*(opt.q||1.25),HH*(opt.q||1.25))');R1('HH*2*3.2','HH*(opt.q||1.25)*2.2');R1('H:.0125','H:opt.q?.019:.0140');R1('layers:22','layers:opt.q?12:18');
R1("(1.7,1.2,1.1)","(.75,.85,.9)");R1("setRGB(2.9,2.6,2.2)","setRGB(1.9,1.85,1.7)");R1("setRGB(.42,.42,.52)","setRGB(.62,.66,.66)");R1("setRGB(.34,.22,.24)","setRGB(.34,.34,.30)");
R1("c.expr('open','w');c.bl=99;",`Object.assign(p,POSE[opt.ps||'sit']());p.hd=[p.hd[0]+m[3][0]*.5+(opt.hx||0),m[3][1]*.5+(opt.hy||0),m[3][2]];p.ea=m[4]*.7;p.tw=.28;c.expr('open','w');c.bl=99;`);
R1("c.b.head.position.y+=opt.up==null?.095:opt.up;c.b.head.position.z+=.060;","");
R1("const e=T(new THREE.BoxGeometry(.11,.26,.035),ph(opt.tc||0x2f6f8f,{shininess:4}));e.position.set(.05,-.14,.088);e.rotation.set(-.36,0,.12)","T(new THREE.SphereGeometry(.052,18,12),ph(opt.tc||0x2f6f8f,{shininess:4})).position.set(.02,-.01,.045);for(const d of[-1,1]){const k=T(new THREE.ConeGeometry(.062,d>0?.24:.18,5),ph(opt.tc||0x2f6f8f,{shininess:4}));k.scale.z=.34;k.position.set(.02+d*.042,d>0?-.13:-.10,.055);k.rotation.set(-.12,0,d*.26)}");
R1("hp.x,TY-.425,.46)}","hp.x,TY-.425,.46);top.visible=fr.visible=false}");
// 拍一张 → 拍一串
R1("const hd=c.b.head.getWorldPosition(new THREE.Vector3()),S=1.12,cam=new THREE.PerspectiveCamera(20,W/HH,.1,30);","const hd=c.b.head.getWorldPosition(new THREE.Vector3()),cam=new THREE.PerspectiveCamera(12,W/HH,.1,40);");
R1("cam.position.set(hd.x*.6,hd.y+(cat?.16:-.10),hd.z+3.6);cam.lookAt(hd.x*.6,hd.y-(cat?.135:.19),hd.z);","cam.position.set(0,.95,8.4);cam.lookAt(0,.78,0);");
const i0=pg.indexOf("a1=cv(0x000000)"),i1=pg.indexOf("return a1.toDataURL('image/png')");
let tail=pg.slice(i0,i1);const drop=tail.indexOf('s.remove(c.g)');const one=tail.slice(0,drop);
pg=pg.slice(0,i0).replace(/,\s*$/,';')+`
 if(opt.case){const G=new THREE.Group(),lm=(k,sh=30)=>new THREE.MeshPhongMaterial({color:k,shininess:sh});const b=new THREE.Mesh(new THREE.BoxGeometry(.09,.34,.50),lm(0x4a2f1f));G.add(b);const f=new THREE.Mesh(new THREE.BoxGeometry(.10,.15,.51),lm(0x3a2417));f.position.y=.10;G.add(f);const k=new THREE.Mesh(new THREE.BoxGeometry(.012,.05,.06),lm(0xc8a850,90));k.position.set(-.052,.03,0);G.add(k);const st=new THREE.Mesh(new THREE.TorusGeometry(.26,.013,8,40),lm(0x33201a));st.scale.set(.55,.62,1);st.position.y=.1;st.position.set(.12,.26,0);G.add(st);G.position.set(-.21,opt.ps==='walk'?.62:.40,opt.ps==='walk'?-.12:.02);c.g.add(G)}
 const out=[],N=opt.n||36,open=[c.eye.map(e=>e.material.map),c.mo.material.map],shut=c.eye.map((e,i)=>mkc(320,320,g=>{if(i){g.translate(320,0);g.scale(-1,1)}g.strokeStyle='#1a0f0a';g.lineWidth=17;g.lineCap='round';g.beginPath();g.moveTo(40,176);g.quadraticCurveTo(160,214,286,158);g.stroke()})),gape=mouTex('gape');
 const bkS=new Set([Math.floor(N*.42)].concat(N>30?[Math.floor(N*.42)+1,Math.floor(N*.42)+2]:[])),base=JSON.parse(JSON.stringify(p)),ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};c.t=opt.seed||0;const ym=c.mo.scale.clone();
 for(let f=0;f<N;f++){let cl_=bkS.has(f),yw=0;const q=JSON.parse(JSON.stringify(base));
  if(opt.ps==='walk'){const a=f/N*6.2832,L=(k)=>{const x=((a+k)%6.2832)/6.2832;return x<.6?[.30-.62*x/.6,0]:[-.32+.62*(x-.6)/.4,Math.sin((x-.6)/.4*3.14)*.10]};const l=L(0),r=L(3.14),bl=L(4.71),br_=L(1.57);q.L=[.09,l[1],.34+l[0]];q.R=[-.09,r[1],.34+r[0]];q.fl=[.11,bl[1],-.52+bl[0]];q.fr=[-.11,br_[1],-.52+br_[0]];q.hp=[0,Math.sin(a*2)*.012,0];q.pl=l[1]*5;q.pr=r[1]*5;q.fa=.0;q.tu=.9}
  if(opt.yawn){yw=ez((f-8)/12)*(1-ez((f-34)/9));q.hd[0]-=.30*yw;q.hd[2]+=.10*yw;q.ea+=.5*yw;if(yw>.25)cl_=1;c.mo.material.map=yw>.25?gape:open[1];c.mo.scale.copy(ym).multiplyScalar(yw>.25?.75+.45*yw:1);c.mo.material.needsUpdate=true}
  if(opt.up1){const u=ez((f-10)/18);q.hd[0]+=.34*(1-u)-.34*u;q.hd[1]=-.05*(1-u)+opt.hu*u}
  c.bl=99;c.pose(q,N<30&&opt.ps!=='walk'?1/5:1/12,1e3);c.eye.forEach((e,i)=>{e.material.map=cl_?shut[i]:open[0][i]});c.u.lid.value=cl_?1:0;c.g.updateMatrixWorld(true);
  const ${one}
  out.push(a1.toDataURL('image/png'))}
 `+tail.slice(drop)+'return out'+pg.slice(i1+"return a1.toDataURL('image/png')".length);
const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const LK=JSON.parse(fs.readFileSync(J+'looks3.json')),C=JSON.parse(fs.readFileSync(J+'cast.json'));for(const f of fs.readdirSync(J+'../cases')){let on=0;for(const l of fs.readFileSync(J+'../cases/'+f,'utf8').split('\n')){if(l==='#人'){on=1;continue}if(l[0]==='#')on=0;if(on&&l){const q=l.split('|');C[q[0]]=[q[1],q[2],+q[3],q[4],q[5]]}}}
fs.writeFileSync('/tmp/j3/page.js',pg);const a=s.indexOf('const open=async()=>'),z=s.indexOf('return[b,p]};',a)+13;let src=s.slice(a,z).replace(/p\.addScriptTag\(\{path:[^}]*cat3d_page\.js'\}\)/,"p.addScriptTag({path:'/tmp/j3/page.js'})").replace('return{Jock,BREED,LIT,Cat','return{POSE,Jock,BREED,LIT,Cat').replace(/280000/g,'900000');fs.writeFileSync('/tmp/j3/page.js',pg.replace('const{Cat,','const{POSE,Cat,'));const open=eval('('+src.replace('const open=','').replace(/;\s*$/,'')+')');
const want=process.argv.slice(2);for(const[n,id,md,yaw,o]of LIST){if(want.length&&!want.includes(n))continue;const[b,p]=await open(),l=LK[id],t=Date.now(),N=process.env.N1?1:0;try{const u=await p.evaluate(x=>shot3(...x),[l.br==null?C[id][2]:l.br,'suit',md,yaw,{...l,cat:1,brow:0,nb:1,hu:-.35,...o,...(N?{n:+process.env.N1}:{})}]);fs.rmSync('/tmp/j3/cat/'+n,{recursive:true,force:true});fs.mkdirSync('/tmp/j3/cat/'+n,{recursive:true});u.forEach((q,i)=>fs.writeFileSync(`/tmp/j3/cat/${n}/${String(i).padStart(2,'0')}.png`,Buffer.from(q.split(',')[1],'base64')));console.log(n,u.length,((Date.now()-t)/1e3).toFixed()+'秒')}catch(e){console.log(n,e.message.slice(0,300))}await b.close()}})()
