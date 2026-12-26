/* 这个文件是 tools/mkcat.py 生成的，别直接改：猫在 hajimi/cat.js，骑手在 tools/jock.js */
const JOCK=(()=>{
/* ===================== 哈基米大乱斗 · 猫 =====================
   整只猫是一堆圆球和胶囊融在一起捏出来的（距离场 → 网格），胖瘦、肌肉、脸型改了就重捏一遍。
   花纹在着色器里按身体位置算；毛是一层层往外长的壳。正面朝 +z，站着约 2 米高 */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* 花纹种类：0 纯色 1 虎斑 2 奶牛 3 三花 4 重点色 5 渐层 6 无毛 7 豹点 8 玳瑁 */
const PAT=["纯色","虎斑","奶牛","三花","重点色","渐层","无毛","豹点","玳瑁"];
const LOOK0=()=>({pt:1,c0:0xd99a58,c1:0xa8602a,c2:0xf4e6d2,wh:.62,no:0xe58e86,ec:0xe8a020,ec2:0,fat:.3,ck:.45,ear:.5,fold:0,mz:.5,ey:.5,tl:.5,fur:.3,leg:.5,flat:0,tuft:0,kid:0,sz:1});
/* 品种：[名字, 一句话, 和默认不一样的地方] */
const BREED=[
["大橘","十橘九胖，还有一只压塌炕",{fat:.6,ck:1,ear:.3,mz:.35}],
["狸花","本地街溜子，抓老鼠一把好手",{c0:0x9a8468,c1:0x2c231d,c2:0xdccfb8,wh:.3,no:0xb8604e,ec:0xb8c832,fat:.2,ck:.7}],
["奶牛","精神状态一直很领先",{pt:2,c0:0xf6f4f0,c1:0x1f1e22,c2:0xf6f4f0,wh:0,no:0xf0a0a4,ec:0x74c050}],
["三花","一般是个小姑娘",{pt:3,c0:0xf7f3ec,c1:0x231e1e,c2:0xc47c3c,wh:0,no:0xf0a0a0,ec:0xd8942a,fat:.25}],
["暹罗","挖煤刚下班",{pt:4,c0:0xe6d8c2,c1:0x33241f,c2:0xe6d8c2,wh:0,no:0x4a3630,ec:0x3f98e0,fat:.05,ck:.15,ear:.85,mz:.8,tl:.25}],
["英短蓝猫","一块会呼吸的水泥",{pt:0,c0:0x76808e,c1:0x5c6573,c2:0x858f9d,no:0x59606e,ec:0xd8781e,fat:.75,ck:1,ear:.15,mz:.2,tl:.6}],
["银渐层","家里最贵的摆件",{pt:5,c0:0xf0efec,c1:0x5f6368,c2:0xffffff,no:0xc9766c,ec:0x6fbf6a,fat:.6,ck:.95,ear:.2,mz:.25,fur:.45}],
["金渐层","贵的那种橘",{pt:5,c0:0xdcb27a,c1:0x4a3320,c2:0xf6e6c8,no:0xc06a58,ec:0x7cc05a,fat:.6,ck:.95,ear:.2,mz:.25,fur:.45}],
["布偶","抱起来像一滩水",{pt:4,c0:0xf4ecdf,c1:0x84695a,c2:0xffffff,wh:1,no:0xe79a98,ec:0x4aa8e8,fat:.4,ck:.6,fur:1,tl:1}],
["缅因","猫里的小卡车",{c0:0x8a7058,c1:0x2a1f18,c2:0xcdbb9e,wh:.3,no:0xa85a4a,ec:0xc8b83a,fat:.45,ck:.55,ear:.95,tuft:1,mz:1,fur:1,tl:1,leg:.7,sz:1.22}],
["折耳","耳朵没信号",{pt:0,c0:0xa8a4a0,c1:0x86827e,c2:0xc8c4c0,no:0x8a6a66,ec:0xe09a2a,fat:.55,ck:1,ear:.2,fold:1,mz:.2,ey:.9}],
["加菲","脸着过一次陆",{c0:0xe2a468,c1:0xb87038,c2:0xf8ead6,wh:.6,no:0xe08a80,ec:0xd8842a,fat:.7,ck:1,ear:.1,mz:0,flat:1,fur:.95,ey:.8,tl:.9}],
["矮脚","腿刚到货一半",{pt:2,c0:0xf6f2ea,c1:0xb0713a,c2:0xf6f2ea,wh:0,no:0xf0a0a0,ec:0x68b0e0,fat:.4,ck:.6,leg:0}],
["孟买黑猫","晚上只看得见两只眼",{pt:0,c0:0x24232a,c1:0x141318,c2:0x2c2b33,no:0x15151a,ec:0xe8b020,fat:.15}],
["白猫","一只眼看你，一只眼看门",{pt:0,c0:0xf8f7f5,c1:0xe4e2e4,c2:0xffffff,no:0xf0a0a6,ec:0x3f9fe8,ec2:0xe8a820,fat:.25}],
["豹猫","客厅里的野生动物",{pt:7,c0:0xc89a5e,c1:0x2a1a10,c2:0xf0e0c4,wh:.2,no:0xb0604a,ec:0x9cc83a,fat:0,ck:.25,ear:.45,mz:.7}],
["玳瑁","打翻了一瓶酱油",{pt:8,c0:0x261e1c,c1:0xa8622c,c2:0x6e3c1e,wh:0,no:0x3a2a28,ec:0xd8a028,fat:.25}],
["无毛","衣服忘穿了",{pt:6,c0:0xdfae9c,c1:0xbd8070,c2:0xe8bfae,wh:0,no:0xd08878,ec:0x6ab0d8,fat:.1,ck:.1,ear:1,mz:.6,tl:0}],
["俄罗斯蓝","嘴角自带微笑",{pt:0,c0:0x68727f,c1:0x505a68,c2:0x7a8492,no:0x565c6a,ec:0x5fc860,fat:.05,ck:.35,ear:.7,mz:.6}],
["小奶橘","断奶没几天，已经会哈人",{kid:1,sz:.62,fat:.35,ck:.5,ey:.8,ear:.45,tl:.35,leg:.45,ec:0x7fb0d8}],
["小煤球","关灯就找不着",{pt:0,c0:0x26252c,c1:0x151419,c2:0x302f38,no:0x18181d,ec:0xe0b838,kid:1,sz:.55,fur:.6,ey:.9,tl:.35,leg:.4}],
["小奶牛","精神状态从小就领先",{pt:2,c0:0xf6f4f0,c1:0x1f1e22,c2:0xf6f4f0,wh:0,no:0xf0a0a4,ec:0x86b8d8,kid:1,sz:.6,ey:.8,tl:.35,leg:.45}],
["小糯米","一口一个",{pt:5,c0:0xf6efe4,c1:0xd8c4a8,c2:0xffffff,no:0xf0a8a0,ec:0x68a8dc,kid:.9,sz:.5,fur:.7,ey:1,ear:.2,tl:.4,leg:.3,fat:.5}],
["巨型橘","体检单上写着：建议减肥",{fat:1,ck:1,ear:.2,sz:1.32,tl:.7,leg:.35}],
["美短","银子打的，会掉色",{c0:0xc4c6ca,c1:0x2e3036,c2:0xf0f0f0,wh:.2,no:0xc87868,ec:0x8ac04a,fat:.5,ck:1,ear:.2,mz:.25,tl:.55}],
["橘白","橘的那半管吃，白的那半管睡",{pt:2,c0:0xfaf4ea,c1:0xdc8a3c,c2:0xfaf4ea,wh:0,no:0xf0a0a0,ec:0xd89a2a,fat:.65,ck:1,ear:.2,mz:.2,ey:.6}],
["英短蓝白","穿了半件毛衣",{pt:2,c0:0xf4f4f4,c1:0x7a8696,c2:0xf4f4f4,wh:0,no:0xe8a0a0,ec:0xe08a28,fat:.75,ck:1,ear:.1,mz:.15,ey:.6,tl:.6}],
["金吉拉","高贵，掉毛",{pt:5,c0:0xf6f4f0,c1:0x8a8e94,c2:0xffffff,no:0xd87a6c,ec:0x4ab88a,fat:.55,ck:1,ear:.05,mz:.1,flat:.35,fur:.95,ey:.8,tl:1}],
["高地折耳","一颗会走路的汤圆",{pt:1,c0:0xb8aca0,c1:0x6a5c50,c2:0xf0e8de,wh:.62,no:0xd08878,ec:0xe09a2a,fat:.6,ck:1,ear:.1,fold:1,mz:.15,fur:.85,ey:.7,tl:.9}],
["奶牛汤圆","圆是圆，还是有点疯",{pt:2,c0:0xf8f6f2,c1:0x232228,c2:0xf8f6f2,wh:0,no:0xf0a4a8,ec:0xc8b83a,fat:.7,ck:1,ear:.15,mz:.15,ey:.6}],
["布丁","抖一抖，肉会晃",{pt:0,c0:0xf0cf94,c1:0xd8a860,c2:0xfae8c4,no:0xe09080,ec:0xc88a30,fat:.8,ck:1,ear:.1,mz:.15,ey:.65,leg:.3}],
["奶油长毛","走到哪掉到哪",{pt:5,c0:0xf2dcc0,c1:0xd8a878,c2:0xfff6ea,no:0xe8a090,ec:0xd88830,fat:.45,ck:.7,fur:.9,tl:1}]];
const breed=i=>({...LOOK0(),br:i,...BREED[i][2]});
/* 骨架 */
const BN=["root","hip","spine","chest","neck","head","earL","earR","armL","foreL","pawL","armR","foreR","pawR","legL","shinL","hockL","toeL","legR","shinR","hockR","toeR","t0","t1","t2","t3","t4","t5"],BI={};BN.forEach((b,i)=>BI[b]=i);
const PARN={root:null,hip:"root",spine:"hip",chest:"spine",neck:"chest",head:"neck",earL:"head",earR:"head",armL:"chest",foreL:"armL",pawL:"foreL",armR:"chest",foreR:"armR",pawR:"foreR",legL:"hip",shinL:"legL",hockL:"shinL",toeL:"hockL",legR:"hip",shinR:"legR",hockR:"shinR",toeR:"hockR",t0:"hip",t1:"t0",t2:"t1",t3:"t2",t4:"t3",t5:"t4"},BP=BN.map(n=>PARN[n]?BI[PARN[n]]:-1);
function rig(k){const m=k.mus,f=k.fat,w=.115+m*.035+f*.03,o={root:[0,0,0],hip:[0,.80,-.44],spine:[0,.80,-.14],chest:[0,.80,.18],neck:[0,.88,.42],head:[0,1.06,.60],earL:[.108,1.225,.585],armL:[w,.80,.33],foreL:[w+.012,.53,.25],pawL:[w-.005,.13,.30],legL:[.10+f*.03,.78,-.47],shinL:[.14+f*.03,.50,-.33],hockL:[.122+f*.02,.25,-.61],toeL:[.122+f*.02,.055,-.55],t0:[0,.84,-.66],t1:[0,.77,-.86],t2:[0,.65,-1.03],t3:[0,.54,-1.21],t4:[0,.49,-1.40],t5:[0,.52,-1.58]};for(const n of["ear","arm","fore","paw","leg","shin","hock","toe"]){const a=o[n+"L"];o[n+"R"]=[-a[0],a[1],a[2]]}return o}
/* ---------- 捏：椭球 {e,c,r} / 胶囊 {a,b,ra,rb}；sub=挖掉 ---------- */
function parts(k){const R=rig(k),m=k.mus,f=k.fat,P=[],E=(c,r,b,s=.05,o={})=>P.push({e:1,c,r,b0:BI[b],b1:BI[b],s,...o}),C=(a,b,ra,rb,ba,bb,s=.04,o={})=>P.push({a,b,ra,rb,b0:BI[ba],b1:BI[bb],s,...o}),ck=k.ck,mz=k.mz,ea=.86+k.ear*.34;
 /* 躯干：胸腔深、腰收、胯窄；胖了肚子往下坠 */
 E([0,.755,.20],[.155+f*.07+m*.03,.215+f*.05+m*.015,.30],"chest",.09);E([0,.765-f*.035,-.13],[.148+f*.13,.178+f*.10,.30],"spine",.1);E([0,.775,-.42],[.145+f*.08+m*.02,.185+f*.05,.235],"hip",.1);if(f>.3)E([0,.60-f*.06,-.22],[.10+f*.07,.10+f*.04,.2],"spine",.09);
 C([0,.82,.36],[0,.99,.545],.155+m*.03+f*.03,.118+m*.02+f*.025,"chest","neck",.08);E([0,.69,.42],[.095+m*.04,.13,.10],"chest",.07);
 if(m>.05)for(const d of[-1,1]){E([d*.062,.70,.455],[.07*m+.02,.085*m+.02,.05*m+.01],"chest",.02);E([d*(R.armL[0]+.012),.80,.32],[.05+.045*m,.1+.04*m,.085+.035*m],"chest",.03)}
 /* 头：颅顶圆、鼻梁直、嘴短，腮帮子两边鼓 */
 E([0,1.104,.625],[.174+ck*.022,.166+ck*.008,.160],"head",.05);E([0,1.045,.655],[.125+ck*.022,.090+ck*.006,.115],"head",.08);for(const d of[-1,1]){E([d*(.070+ck*.020),1.078,.665],[.092+ck*.016,.090+ck*.012,.092],"head",.07);E([d*.028,1.034,.768+mz*.014],[.036,.028,.034],"head",.022)}
 C([0,1.115,.725],[0,1.058,.782+mz*.014],.050,.026,"head","head",.05);E([0,1.004,.752+mz*.010],[.030,.022,.030],"head",.03);
 for(const d of[-1,1])E([d*.082,1.092,.796],[.042,.039,.038],"head",.03,{sub:1});
 for(const d of["L","R"]){const q=d==="L"?1:-1,e=R["ear"+d],h=.104*ea,fo=k.fold;const tp=[e[0]+q*(.060-.01*fo),e[1]+h*(1-fo*.75)-.03,e[2]+.0+fo*.10];C([e[0]-q*.006,e[1]-.055,e[2]],tp,.094*ea,.034,"ear"+d,"ear"+d,.028,{fz:.36,ear:1});C([e[0]-q*.002,e[1]-.045,e[2]+.05],[lerp(e[0],tp[0],.86),lerp(e[1],tp[1],.84),tp[2]+.034],.061*ea,.012,"ear"+d,"ear"+d,.012,{fz:.62,sub:1,ear:1});
  /* 前腿 */E([(R["arm"+d][0]),.70,.31],[.058+m*.03+f*.02,.15,.088+m*.03],"arm"+d,.05,{l0:0,l1:0});C([R["arm"+d][0],.74,.31],R["fore"+d],.075+m*.03+f*.015,.058+m*.022+f*.01,"arm"+d,"fore"+d,.04,{l0:0,l1:.35});C(R["fore"+d],R["paw"+d],.064+m*.022+f*.010,.050+m*.008+f*.008,"fore"+d,"paw"+d,.025,{l0:.35,l1:.82});if(m>.1)E([R["fore"+d][0]+q*.012,.44,.265],[.03+m*.03,.085,.03+m*.03],"fore"+d,.02,{l0:.45,l1:.45});
  const pa=(b,w)=>{const[x,,z]=R[b+d];E([x,.052,z+w],[.061,.049,.071],b+d,.03,{l0:.95,l1:.95});for(let i=0;i<4;i++){const a=(i-1.5);E([x+a*.027,.037,z+w+.058-Math.abs(a)*.011],[.0195,.029,.031],b+d,.01,{l0:1,l1:1})}};C(R["paw"+d],[R["paw"+d][0],.06,R["paw"+d][2]+.03],.04+m*.008,.044,"paw"+d,"paw"+d,.02,{l0:.85,l1:.95});pa("paw",.035);
  /* 后腿：大腿厚、膝盖往前、脚跟往后 */E([R["leg"+d][0]+q*.012,.665,-.44],[.084+m*.03+f*.035,.18,.165+m*.02],"leg"+d,.06,{l0:0,l1:0});C([R["leg"+d][0]+q*.01,.68,-.42],R["shin"+d],.112+m*.03+f*.03,.078+m*.014+f*.012,"leg"+d,"shin"+d,.05,{l0:0,l1:.35});C(R["shin"+d],R["hock"+d],.074+m*.018,.045+m*.004,"shin"+d,"hock"+d,.03,{l0:.35,l1:.7});C(R["hock"+d],[R["toe"+d][0],.07,R["toe"+d][2]],.045,.047,"hock"+d,"toe"+d,.02,{l0:.7,l1:.92});pa("toe",.03)}
 const tr=.022+k.tl*.022;for(let i=0;i<5;i++)C(R["t"+i],R["t"+(i+1)],tr*(i?1:1.15),tr,"t"+i,"t"+(i+1),.02,{t0:i/6,t1:(i+1)/6});{const a=R.t5;C(a,[0,a[1]+.05,a[2]-.13],tr,tr*.62,"t5","t5",.015,{t0:.83,t1:1})}
 return{P,R}}
function dist(p,x,y,z){if(p.e){const a=(x-p.c[0])/p.r[0],b=(y-p.c[1])/p.r[1],c=(z-p.c[2])/p.r[2],l=Math.sqrt(a*a+b*b+c*c),g=Math.sqrt(a*a/(p.r[0]*p.r[0])+b*b/(p.r[1]*p.r[1])+c*c/(p.r[2]*p.r[2]))||1e-6;p.t=.5;return l<1e-4?-Math.min(...p.r):l*(l-1)/g}
 const f=p.fz||1,bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=(p.b[2]-p.a[2])/f,ax=x-p.a[0],ay=y-p.a[1],az=(z-p.a[2])/f,t=cl((ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz),0,1),dx=ax-bx*t,dy=ay-by*t,dz=az-bz*t;p.t=t;return(Math.sqrt(dx*dx+dy*dy+dz*dz)-lerp(p.ra,p.rb,t))*(f<1?.72:1)}
/* 腿长短：.5 正常；扁脸：把嘴往回推 */
const warp=(k,x,y,z)=>{const dl=(.5-k.leg)*.50*(k.leg<.5?1:.35)+k.kid*.13+.045,s=1-.34*k.kid,Y=y<.52?y*(.52-dl)/.52:y-dl,h=sst(.92,1.0,y)*k.flat;z=z>.70?z-(z-.70)*.62*h:z;return[x*(1+h*.05),Y,z>.46?z-.46*(1-s):z*s]};
/* 表面网格（surface nets） */
/* 捏一只猫要算十几万个格子，手机上会顿一下：捏过的记住，最近 14 只 */
const SCC=new Map();function sculpt(k,H=.0145){const key=H+"|"+["fat","mus","ck","ear","fold","mz","tl","leg","flat","kid","fur","ey","sz","tuft"].map(v=>(+k[v]||0).toFixed(3)).join();let q=SCC.get(key);if(q)SCC.delete(key);else q=sculpt0(k,H);SCC.set(key,q);if(SCC.size>14){const o=SCC.keys().next().value,g=SCC.get(o).g;SCC.delete(o);g.old=1;if(!g.use)g.dispose()}q.g.use=(q.g.use||0)+1;const R={};for(const b in q.R)R[b]=q.R[b].slice();return{g:q.g,R}}
const freeG=g=>{if(!g)return;g.use--;if(g.old&&g.use<1)g.dispose()};
function sculpt0(k,H){const{P,R}=parts(k),x0=-.44,y0=-.03,z0=-1.82,nx=Math.ceil(.88/H)+1,ny=Math.ceil(1.56/H)+1,nz=Math.ceil(2.78/H)+1,F=new Float32Array(nx*ny*nz).fill(9),I=(i,j,l)=>i+nx*(j+ny*l);
 for(const p of P){const q=p.s*2+H*3,lo=[0,1,2].map(a=>p.e?p.c[a]-p.r[a]:Math.min(p.a[a],p.b[a])-Math.max(p.ra,p.rb)),hi=[0,1,2].map(a=>p.e?p.c[a]+p.r[a]:Math.max(p.a[a],p.b[a])+Math.max(p.ra,p.rb)),L=[x0,y0,z0].map((o,a)=>Math.max(0,Math.floor((lo[a]-q-o)/H))),U=[nx,ny,nz].map((n,a)=>Math.min(n-1,Math.ceil((hi[a]+q-[x0,y0,z0][a])/H)));
  for(let l=L[2];l<=U[2];l++)for(let j=L[1];j<=U[1];j++)for(let i=L[0];i<=U[0];i++){const c=I(i,j,l),d=dist(p,x0+i*H,y0+j*H,z0+l*H),o=F[c];if(p.sub){if(o>8)continue;const e=-d,h=Math.max(p.s-Math.abs(o-e),0)/p.s;F[c]=Math.max(o,e)+h*h*p.s*.25;continue}if(o>8){F[c]=d;continue}const h=Math.max(p.s-Math.abs(o-d),0)/p.s;F[c]=Math.min(o,d)-h*h*p.s*.25}}
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],nor=[],ix=[];
 for(let l=0;l<nz-1;l++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let q=0;q<8;q++){const w=F[I(i+(q&1),j+(q>>1&1),l+(q>>2))];v.push(w);if(w<0)m|=1<<q}if(m===0||m===255)continue;let n=0,X=0,Y=0,Z=0;for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const c=a|b;if((v[a]<0)===(v[c]<0))continue;const t=v[a]/(v[a]-v[c]);X+=(a&1)+(b===1?t:0);Y+=(a>>1&1)+(b===2?t:0);Z+=(a>>2)+(b===4?t:0);n++}X/=n;Y/=n;Z/=n;
  const g=(e,s)=>{let r=0;for(let q=0;q<8;q++){if(q&e)continue;const o=e===1?[(q>>1&1)?Y:1-Y,(q>>2)?Z:1-Z]:e===2?[(q&1)?X:1-X,(q>>2)?Z:1-Z]:[(q&1)?X:1-X,(q>>1&1)?Y:1-Y];r+=(v[q|e]-v[q])*o[0]*o[1]}return r},gx=g(1),gy=g(2),gz=g(4),gl=Math.hypot(gx,gy,gz)||1;id[I(i,j,l)]=pos.length/3;pos.push(x0+(i+X)*H,y0+(j+Y)*H,z0+(l+Z)*H);nor.push(gx/gl,gy/gl,gz/gl)}
 const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let l=1;l<nz-1;l++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[I(i,j,l)]<0;if(s!==F[I(i+1,j,l)]<0)Q(id[I(i,j-1,l-1)],id[I(i,j,l-1)],id[I(i,j,l)],id[I(i,j-1,l)],s);if(s!==F[I(i,j+1,l)]<0)Q(id[I(i-1,j,l-1)],id[I(i-1,j,l)],id[I(i,j,l)],id[I(i,j,l-1)],s);if(s!==F[I(i,j,l+1)]<0)Q(id[I(i-1,j-1,l)],id[I(i,j-1,l)],id[I(i,j,l)],id[I(i-1,j,l)],s)}
 /* 每个点跟着最近的几块走；顺便记下它在四肢、尾巴、耳朵上的位置，花纹要用 */
 const n=pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),lm=new Float32Array(n*3),B=new Float32Array(BN.length);
 for(let i=0;i<n;i++){B.fill(0);let W=0,a=0,t=0,e=0;for(const p of P){if(p.sub)continue;const d=dist(p,pos[i*3],pos[i*3+1],pos[i*3+2]);if(d>.16)continue;const w=Math.exp(-Math.max(d,-.02)*(p.s<.035?85:55));const u=p.b0===p.b1?0:sst(.12,.95,p.t);B[p.b0]+=w*(1-u);B[p.b1]+=w*u;W+=w;if(p.l1!=null)a+=w*lerp(p.l0,p.l1,p.t);if(p.t1)t+=w*(.12+lerp(p.t0,p.t1,p.t));if(p.ear)e+=w}lm[i*3]=a/W;lm[i*3+1]=t/W;lm[i*3+2]=e/W;let s=0;for(let q=0;q<4;q++){let b=0;for(let j=1;j<B.length;j++)if(B[j]>B[b])b=j;si[i*4+q]=b;sw[i*4+q]=B[b];s+=B[b];B[b]=0}for(let q=0;q<4;q++)sw[i*4+q]/=s||1}
 const p0=pos.slice();for(let i=0;i<n;i++){const w=warp(k,pos[i*3],pos[i*3+1],pos[i*3+2]);pos[i*3]=w[0];pos[i*3+1]=w[1];pos[i*3+2]=w[2]}for(const b in R)R[b]=warp(k,...R[b]);const g=new THREE.BufferGeometry();g.setAttribute("p0",new THREE.Float32BufferAttribute(p0,3));g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("skinIndex",new THREE.BufferAttribute(si,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(sw,4));g.setAttribute("aL",new THREE.BufferAttribute(lm,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(V3(0,.8,0),3);return{g,R}}
/* ---------- 毛皮着色器：一根根的毛顺着身体往后、往下倒；光照在线性空间算，最后压一下高光 ---------- */
const LIT={dir:{value:V3(.5,.75,.55).normalize()},sun:{value:new THREE.Color(2.5,2.3,2.0)},amb:{value:new THREE.Color(.46,.52,.66)},gnd:{value:new THREE.Color(.34,.28,.24)},rim:{value:new THREE.Color(1.1,1.0,.9)},rd:{value:V3(-.55,.35,-.75).normalize()}};
/* 噪声表：b、a 另外两份随机数给毛的位置用 */
{const N=256,d=new Uint8Array(N*N*4),v=new Uint8Array(N*N);let q=20261225;const rn=()=>(q=q*48271%2147483647)/2147483647;for(let i=0;i<N*N;i++){v[i]=rn()*256;d[i*4+2]=rn()*256;d[i*4+3]=rn()*256}for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=v[y*N+x];d[i+1]=v[((y+239)%N)*N+(x+37)%N]}const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;LIT.nt={value:t};LIT.pu={value:900}}
const VS=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 aL,p0;uniform float sh,ln,ruf,pu,den;varying vec3 vP,vN,vW,vL,vB,vT;varying float vC;
void main(){vP=p0;vL=aL;vB=normal;
#include <skinbase_vertex>
vec3 q=p0;float hd=smoothstep(.50,.60,q.z)*smoothstep(.90,.99,q.y);
/* 毛往哪倒：身上往尾巴，腿往下，脸从鼻子往外 */
vec3 fw=mix(vec3(0.,-.35,-1.),vec3(0.,-1.,-.12),smoothstep(0.,.25,aL.x));fw=mix(fw,normalize(q-vec3(0.,1.06,.86))*vec3(.8,.8,1.)+vec3(0.,.10,-.75),hd);fw=mix(fw,vec3(0.,-.25,-1.),step(.01,aL.y));fw=mix(fw,vec3(0.,1.,0.),aL.z);
vec3 tg=normalize(fw-normal*dot(fw,normal)+1e-4);
float fl=ln*(1.-smoothstep(.1,.75,aL.x)*.72)*(1.-aL.z*.7);fl*=1.+.7*smoothstep(.01,.2,aL.y);fl*=.74+.52*fract(sin(dot(floor(q*34.),vec3(12.9,78.2,37.7)))*43758.5);fl*=1.-.62*smoothstep(.3,.9,aL.z)*smoothstep(.1,.6,normal.z);
fl*=1.+.55*(1.-hd)*smoothstep(-.2,-.8,normal.y)*(1.-aL.x);/* 肚皮 */
fl*=1.+(.5+ruf)*(1.-hd)*smoothstep(.30,.45,q.z)*smoothstep(1.,.75,aL.x+.0)*(1.-aL.x);/* 胸口 */
float ey=length(vec3(abs(q.x)-.083,(q.y-1.092),(q.z-.79)*.6)),mu=length((q-vec3(0.,1.045,.79))*vec3(.8,1.,1.));float face=min(smoothstep(.032,.095,ey),smoothstep(.05,.2,mu));fl*=mix(1.,.10+.75*face,hd);
fl*=mix(1.,.74+.35*ruf*smoothstep(.08,.16,abs(q.x))*smoothstep(1.12,1.04,q.y),hd);/* 腮毛 */
vec3 objectNormal=normal;
#include <skinnormal_vertex>
vec4 st=vec4(tg,0.);vec3 T=vec3(0.);T+=(boneMatX*st).xyz*skinWeight.x;T+=(boneMatY*st).xyz*skinWeight.y;T+=(boneMatZ*st).xyz*skinWeight.z;T+=(boneMatW*st).xyz*skinWeight.w;
vec3 transformed=position+normal*fl*sh*(1.-.28*sh)+tg*fl*sh*sh*1.05;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);w.y-=sh*sh*fl*.12;vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vT=normalize(mat3(modelMatrix)*T);vec4 mv=viewMatrix*w;vC=170.*den*max(-mv.z,.1)/pu;gl_Position=projectionMatrix*mv;}`;
const REG=`float nk_(vec3 p){return dot(p-vec3(0.,.82,.36),vec3(0.,.677,.736));}
/* 衣服盖到哪：1 上衣 2 裤子 0 露着 */float reg_(vec3 p,vec3 L){if(L.y>.004||L.z>.01||nk_(p)>.085)return 0.;if(L.x>.02&&p.z<-.06)return L.x<.70?2.:0.;if(p.z<-.27)return 2.;return L.x<.60?1.:0.;}
`;
const FS=`precision highp float;uniform float sh,cl,hurt,pt,wh,ln,lid;uniform vec3 c0,c1,c2,dir,sun,amb,gnd,rim,rd;varying vec3 vP,vN,vW,vL,vB,vT;
uniform sampler2D nt;uniform float den;varying float vC;
/* 噪声查一张 256 的表（r、g 是上下两层），比现算快一个数量级 */
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=mod(i.xy+vec2(37.,239.)*i.z,256.)+f.xy;vec2 g=texture2D(nt,(u+.5)/256.).rg;return mix(g.x,g.y,f.z);}
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
/* 一次查表拿三个平滑随机数 */vec3 jn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=mod(i.xy+vec2(37.,239.)*i.z,256.)+f.xy;vec4 g=texture2D(nt,(u+.5)/256.);float a=mix(g.x,g.y,f.z);return vec3(a,g.z,g.w);}
vec3 h3(vec3 p){vec2 u=mod(p.xy+vec2(37.,239.)*p.z,256.);return texture2D(nt,(u+.5)/256.).rba;}
float nk_(vec3 p){return dot(p-vec3(0.,.82,.36),vec3(0.,.677,.736));}
/* 衣服盖到哪：1 上衣 2 裤子 0 露着 */float reg_(vec3 p,vec3 L){if(L.y>.004||L.z>.01||nk_(p)>.085)return 0.;if(L.x>.02&&p.z<-.06)return L.x<.70?2.:0.;if(p.z<-.27)return 2.;return L.x<.60?1.:0.;}
void main(){vec3 p=vP;float ax=abs(p.x);if(cl>.5&&reg_(p,vL)>.5)discard;
 /* 一根毛比一个像素还细就会闪：den 按远近把毛变粗，再远就把每根的差别抹平 */
 vec3 q=p*mix(158.,196.,smoothstep(.55,.62,p.z))*den;q=vec3(q.x*.8+q.y*.48+q.z*.36,q.y*.79-q.x*.58+q.z*.2,q.z*.89-q.x*.2-q.y*.4)+1.6*jn(p*61.*den);vec3 ci=floor(q),jt=h3(ci);float hd0=smoothstep(.50,.60,p.z)*smoothstep(.90,.99,p.y)*(1.-vL.z);vec3 hv=p-vec3(0.,1.06,.70);float al=dot(p,vec3(0.,-.33,-.944)),cr=dot(p,vec3(0.,.944,-.33));
 vec3 tq=mix(vec3(p.x*62.,cr*62.,al*13.),vec3(p.x*62.,p.y*12.,p.z*62.),smoothstep(.02,.2,vL.x));tq=mix(tq,vec3(normalize(hv)*9.5+vec3(0.,0.,length(hv)*16.)),hd0);
 float tu=ns(tq)*.62+ns(tq*vec3(2.1,2.1,1.7)+7.)*.38;tu=smoothstep(.22,.80,tu);
 float far=smoothstep(.22,.62,vC),r=mix(jt.x,.5,far),cov=1.;
 if(sh>.01){vec3 d=fract(q)-(.3+.4*jt.yzx);d-=vB*dot(d,vB);float a=1.-smoothstep(.0,.66,length(d)),th=max(sh*(.75+.5*r)*(1.22-.44*tu),r<.5?(sh*.55-.12-r)*9.:0.),w=.10+vC*.55;cov=smoothstep(-w,w,mix(a,.62-.10*sh,far*.8)-th);if(cov<.06)discard;}
 vec3 pk0=p;p.z+=(tu-.5)*.010*(1.-hd0);p.y+=(tu-.5)*.006*(1.-hd0);float n=ns(p*5.),n2=ns(p*17.),n3=ns(p*46.),hd=smoothstep(.50,.60,p.z)*smoothstep(.90,.99,p.y)*(1.-vL.z);
 float dn=smoothstep(.1,-.75,vB.y),bel=(1.-hd)*max(dn,smoothstep(.36,.48,p.z+(n2-.5)*.06)*smoothstep(.085,.05,ax-(n2-.5)*.03)*smoothstep(.35,-.05,vB.y))*(1.-smoothstep(.02,.2,vL.x))*(1.-smoothstep(0.,.05,vL.y));
 float ml=length((p-vec3(0.,1.030,.80))*vec3(1.,1.25,.8)),muz=hd*(1.-smoothstep(.055,.085,ml+(n2-.5)*.02)),chin=hd*smoothstep(1.02,.98,p.y);
 float ey=length((vec2(ax,p.y)-vec2(.083,1.092))*vec2(1.,1.15)),ering=hd*smoothstep(.70,.74,p.z)*(1.-smoothstep(.042,.058,ey))*.8;
 float sock=smoothstep(.80,.86,vL.x+(n2-.5)*.07),lw=max(bel,max(muz,chin));vec3 c=c0;
 if(pt<.5){c=mix(c0,c1,n*.6);c=mix(c,c0*1.25,.2*bel);}
 else if(pt<1.5){float wv=(n-.5)*3.2+(n2-.5)*1.3,s;
  float sp=smoothstep(.045,.015,ax-(n2-.5)*.015)*smoothstep(.86,.93,p.y)*(1.-hd);
  s=sin(p.z*43.+p.y*7.+wv);s=smoothstep(.1,.75,s+.35*(p.y-.75)*2.);if(vL.x>.03)s=mix(s,smoothstep(.3,.9,sin(p.y*50.+p.z*8.+wv*1.3))*.75,smoothstep(.03,.15,vL.x));if(vL.y>.02)s=smoothstep(-.1,.5,sin(vL.y*42.));s=max(s,sp);if(vL.y>.9)s=1.;
  if(hd>.4){float fr=smoothstep(1.150,1.18,p.y)*smoothstep(.15,.10,ax);float M=smoothstep(.2,.8,sin(ax*150.-(p.y-1.2)*32.+1.4))*fr;float cs=smoothstep(.1,.7,sin((p.y-1.06)*125.-(p.z)*42.+ax*30.))*smoothstep(.085,.115,ax)*smoothstep(1.15,1.11,p.y);float el=smoothstep(.012,.003,abs(p.y-1.118+(ax-.115)*.35))*smoothstep(.115,.125,ax);s=max(max(M,cs*.85),el);s*=1.-muz;}
  s*=1.-bel*.8;vec3 bs=mix(c0,c0*vec3(1.16,1.1,1.02),n2);bs=mix(bs,c1,.22*smoothstep(.2,.9,vB.y)*(1.-hd));c=mix(bs,c1,s*.88);
  c=mix(c,c2,lw*.92);c=mix(c,c2,ering*.75);c=mix(c,c2,sock*step(.5,wh)*.95);c*=mix(1.,.72+.56*fract(sh*2.+r),.35);}
 else if(pt<2.5){float m=ns(p*vec3(2.6,2.2,2.9)+vec3(3.7,1.2,8.3));float b=smoothstep(.47,.49,m+.16*smoothstep(-.2,.8,vB.y)-.10+(n3-.5)*.02);b*=1.-bel;if(hd>.4){b=smoothstep(.0,.012,ax*1.05+(p.y-1.165)*.62-.012+(n2-.5)*.012);b=max(b,smoothstep(1.2,1.22,p.y-ax*.1)*step(.02,ax));b*=1.-muz;}b*=1.-sock;if(vL.y>.03)b=1.;if(vL.z>.25)b=1.;c=mix(c0,c1,b);}
 else if(pt<3.5||pt>7.5){float m=ns(p*vec3(3.,2.4,3.1)+vec3(1.3,7.7,2.)),k=ns(p*vec3(2.8,2.6,2.7)+vec3(9.1,.4,5.));if(hd>.4){m=p.x>.01?.55+(p.y-1.12)*2.6:.2;k=p.x<-.01?.55+(p.y-1.12)*2.6:.2;}float w=smoothstep(.35,-.3,vB.y)*.12;c=mix(c0,c2,smoothstep(.51,.525,m-w+(n3-.5)*.02));c=mix(c,c1,smoothstep(.53,.545,k-w+(n3-.5)*.02));if(vL.y>.02)c=sin(vL.y*24.)>0.?c1:c2;if(pt>7.5){c=mix(c0,mix(c1,c2,n),smoothstep(.45,.62,n2*.6+n*.4));}else c=mix(c,c0,max(max(muz,bel),sock));}
 else if(pt<4.5){float d=max(max(smoothstep(.38,.8,vL.x),smoothstep(.0,.12,vL.y)),smoothstep(.1,.5,vL.z));float fc=hd*(1.-smoothstep(.07,.15,length((vec2(p.x,p.y)-vec2(0.,1.07))*vec2(.9,1.))))*smoothstep(.62,.72,p.z);if(wh>.5){fc*=smoothstep(.008,.03,ax-(1.17-p.y)*.32);d*=1.-sock;}d=max(d,fc);vec3 bs=mix(c0,c0*vec3(.80,.72,.62),.55*smoothstep(-.1,.8,vB.y)*(1.-hd)*n);c=mix(bs,c1,d*.95);}
 else if(pt<5.5){float d=(.35+.5*n2)*smoothstep(-.25,.7,vB.y)*(1.-hd*.5);d=max(d,smoothstep(.15,.6,sin(p.z*40.+n*3.))*.22*(1.-hd));if(vL.y>.02)d=.5;d=max(d,hd*smoothstep(1.17,1.24,p.y)*.5);d*=1.-lw;c=mix(c0,c1,d*smoothstep(.35,1.,sh+r*.3));}
 else if(pt>6.5){vec3 g=p*vec3(20.,20.,17.)+vec3(0.,n*1.2,0.);vec3 gi=floor(g);float md=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int e=-1;e<2;e++){vec3 o=vec3(a,b,e);vec3 q2=o+h3(gi+o)*.8+.1-fract(g);md=min(md,dot(q2,q2));}md=sqrt(md);float rs=smoothstep(.43,.38,md+(n3-.5)*.12),ins=smoothstep(.24,.17,md)*(1.-hd)*(1.-smoothstep(.1,.4,vL.x))*step(vL.y,.02);float s=rs;if(hd>.4)s=smoothstep(.2,.8,sin(ax*150.-(p.y-1.2)*32.+1.4))*smoothstep(1.150,1.18,p.y)+rs*step(.1,ax)*.8;if(vL.y>.02)s=smoothstep(-.1,.5,sin(vL.y*42.));s*=1.-muz;vec3 bs=mix(c0,c0*vec3(1.18,1.1,.95),n2);c=mix(bs,c1,clamp(s,0.,1.)*.92);c=mix(c,c0*vec3(.72,.5,.34),ins*.8);c=mix(c,c2,lw*.85*(1.-s*.7));c=mix(c,c2,ering*.7);}
 else{float w=sin((p.z*70.+p.y*30.)+n*14.)*.5+.5;c=mix(c0,c1,w*w*.4*(1.-dn*.5)+.10+.25*n2);}
 float pk=smoothstep(.35,.7,vL.z)*smoothstep(.2,.7,vB.z);c=mix(c,vec3(.72,.34,.30),pk*.85);
 if(hd>.5)c=mix(c,vec3(.95,.36,.30),.34*(1.-smoothstep(.010,.038,length((vec2(ax,p.y)-vec2(.128,1.038))*vec2(.85,1.3))))*step(.10,dot(c,vec3(.33))));
 c*=mix(vec3(1.),vec3(.12,.07,.07),ering*(1.-smoothstep(.037,.046,ey))*.8*(1.-lid));
 c*=(.80+.42*r)*((pt>5.5&&pt<6.5)?1.:mix(1.,.66+.62*tu,.35+.65*smoothstep(.1,.6,sh)));p=pk0;c*=(pt>5.5&&pt<6.5)?1.:mix(.42,1.12,pow(sh,.7));
 if(hd>.5&&sh<.8){vec2 wd=vec2(ax-.034-floor((ax-.034)/.0125+.5)*.0125,p.y-1.030-floor((p.y-1.030)/.0105+.5)*.0105);float in_=step(.03,ax)*step(ax,.062)*step(1.012,p.y)*step(p.y,1.042)*step(.77,p.z);c*=1.-.72*in_*smoothstep(.0032,.0012,length(wd));}
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW),T=normalize(vT);float nl=dot(N,dir),d=clamp(nl*.62+.38,0.,1.);d*=d*1.15;
 if(pt<5.5||pt>6.5)N=normalize(N+T*(tu-.45)*.55);vec3 L=mix(gnd,amb,N.y*.5+.5)*.92+sun*d*.70;float ao=mix(.55,1.,smoothstep(0.,.55,vW.y))*mix(.72,1.,smoothstep(-.9,.2,N.y));
 vec3 H=normalize(dir+V);float th=dot(T,H),sp=pow(max(1.-th*th,0.),26.)*smoothstep(-.1,.4,nl),fr=pow(1.-max(dot(N,V),0.),3.);
 vec3 o=c*L*ao;if(pt>5.5&&pt<6.5)o+=vec3(.5,.42,.38)*(pow(max(dot(N,H),0.),26.)*.30)+c*fr*.35;else o+=(c*.55+.03)*sun*sp*.16*sh+rim*(c*.7+.08)*fr*(.25+.9*max(dot(N,rd),0.))*(.3+sh);
 o=mix(o,vec3(1.1,.18,.10),hurt*.55);o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(.4545)),cov);
}`;
/* ---------- 眼睛和嘴：画在贴着眼窝的小曲面上，换表情就换图 ---------- */
const FT={},mkc=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"));const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
/* 画的是它自己的左眼（观众看在右边），内眼角在左下、外眼角在右上 */
function eyeT(k,col,fl){const id=k+col+fl;return FT[id]=FT[id]||mkc(320,320,g=>{if(fl){g.translate(320,0);g.scale(-1,1)}g.lineCap=g.lineJoin="round";const rng=(()=>{let q=7;return()=>(q=q*16807%2147483647)/2147483647})();
 const O={open:[36,248],wide:[34,256],angry:[112,222],half:[136,220],hurt:[168,204]}[k]||[58,232],lid=o=>{g.beginPath();if(k==="open"||k==="wide"){const T=k==="wide"?34:62;g.moveTo(34,188);g.bezierCurveTo(52,T+30,132,T-22,212,T+6);g.bezierCurveTo(262,T+26,288,96,292,128);g.bezierCurveTo(286,196,230,256,156,254);g.bezierCurveTo(98,252,48,232,34,188);return}g.moveTo(34,192+o);g.bezierCurveTo(52,O[0]+14,k==="angry"?190:160,O[0]-24+(k==="angry"?24:0),292,k==="angry"?96:142);g.bezierCurveTo(290,178,232,O[1]+18+o,150,O[1]+8+o);g.bezierCurveTo(92,O[1]+o,48,222+o,34,192+o)};
 if(k==="sleep"||k==="happy"||k==="hurt"){g.strokeStyle="#160d0a";g.lineWidth=k==="hurt"?20:15;g.beginPath();if(k==="happy"){g.moveTo(40,206);g.quadraticCurveTo(160,92,286,150)}else if(k==="hurt"){g.moveTo(60,110);g.lineTo(214,168);g.lineTo(74,214)}else{g.moveTo(38,190);g.quadraticCurveTo(150,232,288,150)}g.stroke();return}
 g.fillStyle="#120a08";g.lineWidth=15;g.strokeStyle="#120a08";lid(0);g.fill();g.stroke();g.save();lid(0);g.clip();
 const cx=160,cy=150,c=new THREE.Color(col),css=(m,w=0)=>{const q=c.clone().multiplyScalar(m).lerp(new THREE.Color(1,.98,.8),w);return"#"+q.getHexString()},R=128,q=g.createRadialGradient(cx,cy,12,cx,cy,R);q.addColorStop(0,css(.75,.1));q.addColorStop(.35,css(1,.18));q.addColorStop(.72,css(.92));q.addColorStop(.93,css(.48));q.addColorStop(1,"#1a100a");g.fillStyle=q;g.fillRect(0,0,320,320);
 for(let i=0;i<170;i++){const t=rng()*6.283,r0=26+rng()*30,r1=70+rng()*50;g.strokeStyle=rng()<.5?css(1,.5):css(.45);g.globalAlpha=.1+rng()*.2;g.lineWidth=1+rng()*2.4;g.beginPath();g.moveTo(cx+Math.cos(t)*r0,cy+Math.sin(t)*r0);g.lineTo(cx+Math.cos(t+.05)*r1,cy+Math.sin(t+.05)*r1);g.stroke()}g.globalAlpha=1;
 const pw={open:66,wide:82,angry:15,half:34}[k]||36,ph={wide:88,angry:98}[k]||84;g.fillStyle="#050304";g.beginPath();if(k==="open"||k==="wide")g.ellipse(cx,cy,k==="wide"?84:74,k==="wide"?94:92,0,0,7);else{g.moveTo(cx,cy-ph);g.quadraticCurveTo(cx+pw*1.9,cy,cx,cy+ph);g.quadraticCurveTo(cx-pw*1.9,cy,cx,cy-ph)}g.fill();
 const sg=g.createLinearGradient(0,O[0]-10,0,O[0]+110);sg.addColorStop(0,"rgba(10,4,2,.78)");sg.addColorStop(1,"rgba(10,4,2,0)");g.fillStyle=sg;g.fillRect(0,0,320,320);
 g.fillStyle="rgba(255,255,255,.95)";g.beginPath();g.ellipse(122,Math.max(116,O[0]+78),25,21,-.5,0,7);g.fill();g.fillStyle="rgba(225,240,255,.30)";g.beginPath();g.ellipse(170,226,46,11,0,0,7);g.fill();g.restore()})}
function mouT(k){return FT["m"+k]=FT["m"+k]||mkc(320,320,g=>{g.lineCap=g.lineJoin="round";const L=(w,c,f)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();f();g.stroke()};if(k==="w"||k==="flat"||k==="smug"){for(const[w,c]of[[13,"rgba(40,16,12,.35)"],[6,"#2a120e"]]){L(w,c,()=>{g.moveTo(160,96);g.lineTo(160,142)});for(const d of[-1,1])L(w,c,()=>{g.moveTo(160,142);g.bezierCurveTo(160+d*18,k==="flat"?146:172,160+d*52,k==="flat"?158:178,160+d*92,k==="flat"?196:k==="smug"?128:152)})}return}
 const W={hiss:118,a:70,o:40}[k]||70,Hh={hiss:196,a:120,o:74}[k]||110,T=112;g.fillStyle="#1c0809";g.beginPath();g.moveTo(160-W,T+6);g.quadraticCurveTo(160-W*.5,T-26,160,T-6);g.quadraticCurveTo(160+W*.5,T-26,160+W,T+6);g.bezierCurveTo(160+W*.95,T+Hh*.8,160+W*.5,T+Hh,160,T+Hh);g.bezierCurveTo(160-W*.5,T+Hh,160-W*.95,T+Hh*.8,160-W,T+6);g.fill();g.save();g.clip();
 let q=g.createRadialGradient(160,T+Hh*.42,4,160,T+Hh*.42,W);q.addColorStop(0,"#3a0c10");q.addColorStop(1,"#9c4048");g.globalAlpha=.8;g.fillStyle=q;g.fillRect(0,0,320,320);g.globalAlpha=1;q=g.createLinearGradient(0,T+Hh*.45,0,T+Hh);q.addColorStop(0,"#e08a8c");q.addColorStop(1,"#b85860");g.fillStyle=q;g.beginPath();g.ellipse(160,T+Hh*.86,W*.52,Hh*.36,0,0,7);g.fill();L(4,"rgba(120,40,46,.6)",()=>{g.moveTo(160,T+Hh*.55);g.lineTo(160,T+Hh)});
 g.fillStyle="#fbf6e8";if(k!=="o")for(const d of[-1,1]){g.beginPath();g.moveTo(160+d*W*.62,T-14);g.quadraticCurveTo(160+d*W*.6,T+Hh*.2,160+d*W*.48,T+Hh*.4);g.quadraticCurveTo(160+d*W*.38,T+Hh*.18,160+d*W*.34,T-14);g.fill();if(k==="hiss"){g.beginPath();g.moveTo(160+d*W*.6,T+Hh);g.quadraticCurveTo(160+d*W*.56,T+Hh*.76,160+d*W*.5,T+Hh*.64);g.quadraticCurveTo(160+d*W*.4,T+Hh*.8,160+d*W*.36,T+Hh);g.fill()}}for(let i=-2;i<3;i++){g.beginPath();g.ellipse(160+i*W*.1,T-4,W*.045,9,0,0,7);g.fill()}g.restore();L(7,"#1c0a08",()=>{g.moveTo(160-W,T+6);g.quadraticCurveTo(160-W*.5,T-26,160,T-6);g.quadraticCurveTo(160+W*.5,T-26,160+W,T+6)})})}
/* ---------- 一只猫 ---------- */
const HATS=["不戴","红头巾","小黄帽","王冠","墨镜","厨师帽","发带"],NECK=["不戴","铃铛","领结","金链子","围巾"],GLOV=["光爪","红拳套","蓝拳套","金拳套"];
const toon=(c,o={})=>new THREE.MeshPhongMaterial({color:c,shininess:50,specular:0x333333,...o});
const PADG=new THREE.SphereGeometry(1,12,8);
class Cat{
 constructor(look,mus=.2,o={}){this.g=new THREE.Group();this.u={cl:{value:1},lid:{value:0},hurt:{value:0},pt:{value:0},wh:{value:0},ln:{value:.03},ruf:{value:0},den:{value:1},c0:{value:new THREE.Color()},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()}};this.lite=!!o.lite;this.layers=o.layers||10;this.H=o.H||.0145;this.pan=0;this.puff=0;this.pf=0;this.sc=o.sc||1;this.face="open";this.mou="w";this.bl=2;this.cur=null;this.sq=0;this.sqv=0;this.set(look,mus)}
 set(look,mus=this.mus){this.look=look={...LOOK0(),...look};this.mus=mus;const co=look,K={...look,fat:.20+look.fat*.80,mus:cl(mus,0,1)};const{g,R}=sculpt(K,this.H);this.R=R;if(this.body){this.body.forEach(m=>this.g.remove(m));freeG(this.geo);this.sk.dispose&&this.sk.dispose();this.g.remove(this.b.root);this.bump=this.hr=null}this.geo=g;
  const b=this.b={};this.bn=BN.map((n,i)=>{const e=new THREE.Bone(),p=BP[n]!=null?BP[n]:BP[i],q=p<0?[0,0,0]:R[BN[p]];e.position.set(R[n][0]-q[0],R[n][1]-q[1],R[n][2]-q[2]);e.o=e.position.clone();b[n]=e;if(p>=0)b[BN[p]].add(e);return e});this.g.add(b.root);b.root.updateMatrixWorld(true);const inv=BN.map(n=>new THREE.Matrix4().makeTranslation(-R[n][0],-R[n][1],-R[n][2]));this.sk=new THREE.Skeleton(this.bn,inv);
  const u=this.u,L=.021+look.fur*.024;u.c0.value.set(co.c0).convertSRGBToLinear();u.c1.value.set(co.c1).convertSRGBToLinear();u.c2.value.set(co.c2).convertSRGBToLinear();u.pt.value=co.pt;u.wh.value=co.wh;this.ln=u.ln.value=co.pt===6?0:L;u.ruf.value=sst(.5,1,look.fur);const N=co.pt===6?1:this.layers;this.body=[];for(let i=0;i<N;i++){const m=new THREE.SkinnedMesh(g,new THREE.ShaderMaterial({uniforms:{...u,...LIT,sh:{value:i/Math.max(1,N-1)*.98}},vertexShader:VS,fragmentShader:FS,skinning:true,alphaToCoverage:!!window.HJ_AA}));m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=i===0;m.renderOrder=N-i;this.g.add(m);this.body.push(m)}
  this.dress(co,R,b);this.g.scale.setScalar(this.sc*look.sz)}
 dress(co,R,b){const lite=this.lite,L=this.look,H=(m,x,y,z)=>{const q=warp(L,x,y,z);m.position.set(q[0]-R.head[0],q[1]-R.head[1],q[2]-R.head[2]);b.head.add(m);return m},es=.86+L.ey*.16+L.kid*.07,mz=L.mz*.013;
  const cap=(r,a)=>{const g=new THREE.SphereGeometry(r,24,16,0,7,0,a);g.rotateX(Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,R0=r*Math.sin(a);for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/R0*.5,.5+p.getY(i)/R0*.5);g.translate(0,0,-r*Math.cos(a));return g};
  this.eye=[1,-1].map(d=>{const m=new THREE.Mesh(cap(.066,.86),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.04}));H(m,d*(.0800+L.kid*.004),1.090,.7755);m.rotation.set(-.06,d*.46,0,"YXZ");m.scale.set(es,es,1);m.renderOrder=30;return m});
  /* 鼻头：倒三角 */const ng=new THREE.SphereGeometry(.021,18,14),np=ng.attributes.position;for(let i=0;i<np.count;i++){const y=np.getY(i)/.021;np.setX(i,np.getX(i)*(y<0?1.18+y*.75:1.18-y*.12));np.setZ(i,np.getZ(i)*.72)}ng.computeVertexNormals();const no=new THREE.Mesh(ng,new THREE.MeshPhongMaterial({color:co.no,shininess:70,specular:0x555555}));H(no,0,1.056,.8115+mz).renderOrder=31;no.scale.setScalar(.86);
  if(!lite){const pd=new THREE.MeshPhongMaterial({color:new THREE.Color(L.no).lerp(new THREE.Color(0xf0a0a0),.35),shininess:30,specular:0x332222});for(const[n,w]of[["pawL",.035],["pawR",.035],["toeL",.03],["toeR",.03]]){const o=V3(...R[n]),z0=n[0]==="p"?.33:-.55,add=(x,z,a,c)=>{const m=new THREE.Mesh(PADG,pd);m.scale.set(a,.008,c);m.position.set(x,.021-o.y,(z0+w+z)*(1-.34*L.kid)-o.z);b[n].add(m)};add(0,.0,.026,.022);for(let i=0;i<4;i++){const a=i-1.5;add(a*.0262,.036-Math.abs(a)*.009,.0105,.0135)}}}
  if(!lite&&(L.tuft>.3||L.fur>.7))for(const d of["L","R"]){const q=d==="L"?1:-1,m=new THREE.MeshBasicMaterial({color:new THREE.Color(L.c2).multiplyScalar(.95),side:THREE.DoubleSide}),m1=new THREE.MeshBasicMaterial({color:L.c1,side:THREE.DoubleSide});for(let i=0;i<9;i++){const tp=L.tuft>.3&&i<4,g=new THREE.ConeGeometry(.0042,tp?.075:.09,3);g.translate(0,tp?.034:.04,0);const k=new THREE.Mesh(g,tp?m1:m);k.position.set(q*(tp?.052:(-.03+i*.004)),tp?.115+L.ear*.012:-.01+(i%3)*.02,tp?0:.03);k.rotation.set(tp?-.1:.55,0,-q*(tp?.25+i*.08:-.25+i*.07));b["ear"+d].add(k)}}
  this.mo=new THREE.Mesh(cap(.085,.72),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.04}));H(this.mo,0,1.0195,.7875+mz).renderOrder=30;this.mo.rotation.x=.10;
  if(!lite){const wm=new THREE.MeshBasicMaterial({color:new THREE.Color(L.c0).getHSL({}).l<.2?0xa8a8b4:0xffffff,transparent:true,opacity:.85});for(const d of[-1,1])for(let i=0;i<8;i++){const r=i%4,q=i>3?1:0,ln=.17+.09*((i*7)%5)/5,c=new THREE.QuadraticBezierCurve3(V3(0,0,0),V3(d*ln*.6,.022-r*.012,-.01),V3(d*ln,-.012-r*.03,-.07)),g=new THREE.TubeGeometry(c,7,.0011,4);const p=g.attributes.position;for(let v=0;v<p.count;v++){const t=Math.floor(v/5)/7,o=c.getPoint(t),k=1-t*.75;p.setXYZ(v,o.x+(p.getX(v)-o.x)*k,o.y+(p.getY(v)-o.y)*k,o.z+(p.getZ(v)-o.z)*k)}H(new THREE.Mesh(g,wm),d*(.040+q*.012),1.043-r*.0075,.786-q*.012+mz).renderOrder=32}}
  this.fk="";this.look2()}
 look2(){const L=this.look,c=L.ec,k=this.face+this.mou+c+"_"+L.ec2;if(k===this.fk)return;this.fk=k;this.u.lid.value=/blink|sleep|happy|hurt/.test(this.face)?1:0;this.eye.forEach((m,i)=>{m.material.map=eyeT(this.face==="blink"?"sleep":this.face,i&&L.ec2?L.ec2:c,i);m.material.needsUpdate=true});this.mo.material.map=mouT(this.mou);this.mo.material.needsUpdate=true}
 expr(f,m){this.xf=f;this.mou=m||"w"}
 ik(a,b,c,T,pole,par,max=1.3){const A=this.b[a],B=this.b[b],C=this.b[c],l1=B.o.length(),l2=C.o.length();par.updateWorldMatrix(true,false);const M=_m.copy(this.g.matrixWorld).invert().multiply(par.matrixWorld),I=_m2.copy(M).invert(),t=_a.copy(T).applyMatrix4(I).sub(A.position),D=Math.max(.05,t.length()),s=cl(D/(l1+l2)*1.002,1,max),L1=l1*s,L2=l2*s,d=Math.min(D,(L1+L2)*.999);t.normalize();const p=_b.copy(pole).transformDirection(I);p.addScaledVector(t,-p.dot(t)).normalize();const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),u=_c.copy(t).multiplyScalar(ca).addScaledVector(p,Math.sqrt(1-ca*ca));A.quaternion.setFromUnitVectors(_d.copy(B.o).normalize(),u);B.position.copy(B.o).multiplyScalar(s);const e=_e.copy(u).multiplyScalar(L1),f=_f.copy(t).multiplyScalar(d).sub(e).normalize().applyQuaternion(_q.copy(A.quaternion).invert());B.quaternion.setFromUnitVectors(_d.copy(C.o).normalize(),f);C.position.copy(C.o).multiplyScalar(s)}
 /* 让骨头 n 在模型里正好转成 e（爪子放平用） */
 orient(n,e){const b=this.b[n];b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(_q).invert();this.g.getWorldQuaternion(_q2);b.quaternion.copy(_q).multiply(_q2).multiply(_q3.setFromEuler(e))}
 /* 姿势：hp 胯的位移 [x,y,z]，rx 胯的俯仰（负=立起来），sp ch nk hd 四段弯，L R 前爪落点，pl pr 前爪转角，fl fr 后脚落点，fa 脚跟角度 */
 pose(p,d,rate=14){const q=this.cur=this.cur||JSON.parse(JSON.stringify(p)),k=1-Math.exp(-rate*d);for(const n in p){const v=p[n];if(Array.isArray(v)){if(!q[n])q[n]=v.slice();for(let i=0;i<v.length;i++)q[n][i]+=(v[i]-q[n][i])*k}else q[n]=(q[n]==null?v:q[n]+(v-q[n])*k)}
  this.t=(this.t||0)+d;this.sqv+=(-this.sq*260-this.sqv*15)*d;this.sq+=this.sqv*d;const b=this.b,sq=cl(this.sq,-.45,.45),br=Math.sin(this.t*2.4)*.012;b.root.position.set(q.x,q.y,q.z);b.root.rotation.set(q.pit,q.yaw,q.rol,"YXZ");{const p=this.pan;b.root.scale.set((1-sq*.5)*(1+p*.75),(1+sq)*(1-p*.86),(1-sq*.5)*(1+p*.75))}this.pf+=(this.puff-this.pf)*(1-Math.exp(-16*d));this.u.ln.value=this.ln*(1+this.pf*2.6);
  b.hip.position.set(b.hip.o.x+q.hp[0],b.hip.o.y+q.hp[1]*(q.hp[1]<0?b.hip.o.y/.8:1),b.hip.o.z+q.hp[2]);b.hip.rotation.set(q.rx,q.ry||0,q.rz||0,"YXZ");b.spine.rotation.set(...q.sp,"YXZ");b.chest.rotation.set(...q.ch,"YXZ");b.chest.scale.setScalar(1+br);b.neck.rotation.set(...q.nk,"YXZ");b.neck.position.copy(b.neck.o).multiplyScalar(.90);b.head.position.copy(b.head.o).multiplyScalar(.50);b.head.rotation.set(...q.hd,"YXZ");{const h=this.hv=this.hv||{p:V3(),v:V3(),s:0,sv:0,r:0,rv:0};h.v.addScaledVector(h.p,-190*d).multiplyScalar(Math.exp(-6.5*d));h.p.addScaledVector(h.v,d);h.sv+=(-h.s*300-h.sv*9)*d;h.s+=h.sv*d;h.rv+=(-h.r*170-h.rv*7)*d;h.r+=h.rv*d;const K=1.40+this.look.kid*.26,e=cl(h.s,-.55,.9);if(h.p.lengthSq()>1e-6){b.neck.updateWorldMatrix(true,false);_a.copy(h.p).applyQuaternion(this.g.getWorldQuaternion(_q)).applyQuaternion(b.neck.getWorldQuaternion(_q2).invert());b.head.position.add(_a)}b.head.rotation.y+=h.r;b.head.rotation.z+=h.r*.35;b.head.scale.set(K*(1+e),K*(1-e*.42),K*(1-e*.25))}for(const e of["L","R"]){const s=e==="L"?1:-1,tw=Math.max(0,Math.sin(this.t*1.7+s)*30-29)*.35;b["ear"+e].rotation.set(-q.ea*.45+tw,s*q.ea*.75,-s*q.ea*1.0)}
  b.root.updateWorldMatrix(true,true);for(const e of["L","R"]){const s=e==="L"?1:-1,T=q[e].slice();if(T[1]>.25)T[1]-=.80-(b.hip.o.y);this.ik("arm"+e,"fore"+e,"paw"+e,_t.set(T[0],T[1]+.13,T[2]*(1-.34*this.look.kid)-.05*(1-cl(T[1],0,1))),_g.set(s*(q.el||.12),q.el?-.5:0,-1).normalize(),b.chest,1.5);this.orient("paw"+e,_eu.set(q["p"+(e==="L"?"l":"r")],0,0));
   const f=q["f"+(e==="L"?"l":"r")].slice();f[2]*=1-.34*this.look.kid;const o=b["toe"+e].o,ca=Math.cos(q.fa),sa=Math.sin(q.fa),hx=f[0]-o.x,hy=f[1]+.055-(o.y*ca-o.z*sa),hz=f[2]-(o.y*sa+o.z*ca);this.ik("leg"+e,"shin"+e,"hock"+e,_t.set(hx,hy,hz),_g.set(s*.22,.1,1).normalize(),b.hip,1.15);this.orient("hock"+e,_eu.set(q.fa,0,0));b["toe"+e].rotation.set(-q.fa,0,0)}
  for(let i=0;i<6;i++)b["t"+i].rotation.set((i?q.tc:q.tu)+Math.sin(this.t*2.1-i*.7)*.05,Math.sin(this.t*(q.ts||1.7)-i*.75)*q.tw*(.4+i*.14),0);
  this.bl-=d;if(this.bl<-.11)this.bl=1.6+Math.random()*3.4;const f=this.xf||"open";this.face=this.bl<0&&(f==="open"||f==="angry"||f==="half")?"blink":f;this.look2();this.u.hurt.value=Math.max(0,this.u.hurt.value-d*5)}
 /* 毛的层数按手机快慢来：1 全开，2 隔一层，3 隔两层 */
 lod(k){const n=this.body.length;this.body.forEach((m,i)=>m.visible=i===0||i===n-1||i%k===0)}
 /* 每帧看一眼离镜头多远，分四档换毛的粗细；换档有余量，不会来回跳 */
 dist(d,sz){const px=LIT.pu.value*sz/d/170,L=[1,.72,.5,.36],w=i=>px*(1/L[i]);let i=this.dl||0;const want=w(0)>1.7?0:w(1)>1.7?1:w(2)>1.7?2:3;if(want!==i&&(this.dl==null||Math.abs(want-i)>1||(want>i?w(i)<1.45:w(want)>2.05)))this.dl=i=want;this.u.den.value=L[i];/* 远的猫少画几层，看不出来 */if(this.lv2!==i>1&&this.body.length>5){this.lv2=i>1;this.lod(this.lv2?2:1)}}
 /* 脸肿：腮帮上鼓几个红包 */
 swell(v){if(!this.bump){this.bump=[[.135,1.03,.735,.052],[-.125,1.055,.745,.044],[.055,1.245,.68,.046],[-.09,1.215,.69,.032]].map(([x,y,z,r])=>{const w=warp(this.look,x,y,z),m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),new THREE.MeshPhongMaterial({color:0xff8a86,shininess:60,specular:0x885555}));m.position.set(w[0]-this.R.head[0],w[1]-this.R.head[1],w[2]-this.R.head[2]);m.renderOrder=29;this.b.head.add(m);return m})}this.bump.forEach((m,i)=>{const k=cl(v*4.6-i*1.0,0,1);m.visible=k>.05;m.scale.setScalar(.3+k*.75)});this.sw=v}
 /* 哈牛魔的角 */
 horns(on){if(!this.hr){this.hr=[1,-1].map(d=>{const q=new THREE.CatmullRomCurve3([V3(0,0,0),V3(d*.07,.05,0),V3(d*.13,.13,.01),V3(d*.11,.24,.03)]),g=new THREE.TubeGeometry(q,18,.034,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.floor(i/11)/18,o=q.getPoint(t),k=1-t*.92;p.setXYZ(i,o.x+(p.getX(i)-o.x)*k,o.y+(p.getY(i)-o.y)*k,o.z+(p.getZ(i)-o.z)*k)}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0xf0e0b8,shininess:80,specular:0x666655}));m.position.set(d*.055,.165,.0);this.b.head.add(m);return m})}this.hr.forEach(m=>m.visible=!!on)}
 /* 挨打：脸往 v 那边飞，s 压扁程度，r 甩头 */
 smack(v,s=9,r=10){const h=this.hv;if(!h)return;h.v.add(v);h.sv+=s;h.rv+=r}
 free(){this.g.parent&&this.g.parent.remove(this.g);freeG(this.geo);this.body.forEach(m=>m.material.dispose())}
 at(n,v=V3()){return this.b[n].getWorldPosition(v)}
}
const _m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),[_a,_b,_c,_d,_e,_f,_g,_t]=Array.from({length:8},()=>V3()),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_eu=new THREE.Euler();
const P0=o=>({x:0,y:0,z:0,yaw:0,pit:0,rol:0,hp:[0,0,0],rx:0,sp:[0,0,0],ch:[0,0,0],nk:[0,0,0],hd:[0,0,0],L:[.11,0,.36],R:[-.11,0,.36],pl:0,pr:0,fl:[.122,0,-.55],fr:[-.122,0,-.55],fa:0,ea:0,tw:.18,tu:0,tc:0,...o});
const POSE={stand:()=>P0(),walk:()=>P0({L:[.09,0,.56],R:[-.09,.09,.18],pr:.7,fl:[.11,.03,-.72],fr:[-.11,0,-.36],tu:1.15,tc:.14}),
 sit:()=>P0({hp:[0,-.42,.02],rx:-.72,sp:[-.12,0,0],ch:[.12,0,0],nk:[.36,0,0],hd:[.36,0,0],L:[.075,0,.12],R:[-.075,0,.12],fl:[.16,0,-.20],fr:[-.16,0,-.20],fa:1.02,tu:1.02,tc:.06,tw:.4}),
 up:()=>P0({hp:[0,-.20,.02],rx:-1.12,sp:[-.12,0,0],ch:[.16,0,0],nk:[.44,0,0],hd:[.62,0,0],L:[.17,1.08,.18],R:[-.15,.98,.24],pl:-.7,pr:-.5,el:.6,fl:[.17,0,-.40],fr:[-.17,0,-.32],fa:.5,tu:1.75,tc:.10,tw:.45}),
 arch:()=>P0({hp:[0,.16,.16],rx:-.62,sp:[.62,0,0],ch:[.62,0,0],nk:[-.35,0,0],hd:[-.10,.5,0],L:[.09,0,.24],R:[-.09,0,.20],fl:[.11,0,-.28],fr:[-.11,0,-.24],fa:-.1,ea:1,tu:2.3,tc:.02,tw:.3})};

/* ===================== 骑手：小猫 =====================
   衣服 = 照猫的身子往外长一层，颜色花样在着色器里画；帽子用 rider.js 里的七顶，扣在两只耳朵中间 */
const CVS=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 aL,p0;uniform float uK,uO;varying vec3 vP,vN,vW,vL,vB;
void main(){vP=p0;vL=aL;vB=normal;
#include <skinbase_vertex>
vec3 objectNormal=normal;
#include <skinnormal_vertex>
float o=uO;if(uK>.5&&uK<1.5&&p0.z>-.27)o+=.030*pow(abs(sin(mix(p0.z*17.,aL.x*13.,step(.02,aL.x)))),.6);if(uK>3.5)o+=.008;o*=1.-.35*smoothstep(.2,.6,aL.x);
vec3 transformed=position+normal*o;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const CFS=`precision highp float;uniform float uK,uG;uniform vec3 uA,uB,uC3,uPA,uPB,dir,sun,amb,gnd,rim,rd;uniform sampler2D nt;varying vec3 vP,vN,vW,vL,vB;
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=mod(i.xy+vec2(37.,239.)*i.z,256.)+f.xy;vec2 g=texture2D(nt,(u+.5)/256.).rg;return mix(g.x,g.y,f.z);}
${REG}
void main(){vec3 p=vP,L=vL;float r=reg_(p,L);if(r<.5)discard;float s=nk_(p),ax=abs(p.x),sl=step(.03,L.x)*step(r,1.5),an=atan(p.x,-(p.y-.765)),wv=ns(p*150.),fd=ns(p*vec3(9.,9.,14.)),gl=.10,mt=0.;vec3 c;
 if(r>1.5){c=uPA;c*=.88+.2*wv;if(p.z>-.315&&L.x<.02)c=uPB*(.9+.2*wv);if(L.x>.60)c=uPB;if(ax<.02&&p.z>-.30&&p.y<.72)c=vec3(.8,.6,.2);}
 else{c=uA;float k=0.,fw;vec2 w=sl>.5?vec2(L.x*.62,atan(p.z-.3,p.x)*.10):vec2(p.z+.3,an*.17);
  if(uG>.5&&uG<1.5){float q=w.x*7.5;fw=fwidth(q);k=smoothstep(-fw,fw,abs(fract(q)-.5)-.25);}
  else if(uG>1.5&&uG<2.5){fw=fwidth(p.x);k=smoothstep(-fw,fw,p.x);}
  else if(uG>2.5&&uG<3.5){vec2 q=w*8.;q.x+=.5*floor(q.y);float d=length(fract(q)-.5);k=smoothstep(.30,.25,d);}
  else if(uG>3.5&&uG<4.5){vec2 q=fract(w*6.)-.5;k=smoothstep(.36,.32,abs(q.x)+abs(q.y));}
  else if(uG>4.5&&uG<5.5){float q=w.y*8.;fw=fwidth(q);k=smoothstep(-fw,fw,abs(fract(q)-.5)-.25)*(1.-sl);}
  c=mix(uA,uB,k);gl=.32;
  if(uK>.5&&uK<1.5){c=uA;gl=.18;if(abs(an)<.05)c=vec3(.75,.75,.78);}
  else if(uK>1.5&&uK<2.5){/* 牛仔：白衬衫 + 皮马甲 + 主色围巾 */c=vec3(.86,.84,.80)*(.9+.2*wv);gl=.05;if(sl<.5&&L.x<.05&&abs(an)>.38){c=vec3(.23,.10,.045)*(.75+.6*fd);gl=.22;if(abs(an)<.46)c*=.55;}}
  else if(uK>2.5&&uK<3.5){/* 燕尾服 */c=uA*(.85+.25*wv);gl=.05;float v=.18+.62*smoothstep(-.05,.36,p.z);if(sl<.5&&abs(an)<v){c=vec3(.90,.90,.88);if(abs(an)>v-.13)c=uB;if(ax<.014&&abs(fract(p.z*9.)-.5)<.13)c=vec3(.02);}}
  else if(uK>3.5){/* 铠甲 */float q=(sl>.5?L.x*9.:p.z*8.5);c=vec3(.60,.62,.67);c*=.62+.5*smoothstep(.0,.16,abs(fract(q)-.5));if(abs(an)<.16&&sl<.5&&p.z>.02)c=uA;gl=.9;mt=1.;}
  /* 领口、袖口、下摆的边 */float ed=max(max(smoothstep(.052,.058,s),smoothstep(.535,.545,L.x)),smoothstep(-.235,-.241,p.z)*(1.-sl));vec3 ec=uK>1.5&&uK<2.5?mix(uA,uA*.7,wv):uK>2.5&&uK<3.5?vec3(.9):uK>3.5?vec3(.75,.52,.16):uK>.5&&uK<1.5?vec3(.92,.90,.86)*(.8+.3*wv):uB;if(uK>1.5&&uK<2.5)ed=max(ed*step(-.2,p.z),smoothstep(-.02,.0,s)*step(L.x,.2));c=mix(c,ec,ed);
  if(uK>2.5&&uK<3.5&&s>.035&&s<.075&&abs(an)<.42&&abs(an)>.05-.0)c=vec3(.02);}
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 q=p*22.;N=normalize(N+(vec3(ns(q),ns(q+7.),ns(q+13.))-.5)*(mt>.5?.05:.22));float nl=dot(N,dir),d=clamp(nl*.68+.32,0.,1.);d*=d;vec3 H=normalize(dir+V);
 vec3 Lg=mix(gnd,amb,N.y*.5+.5)*.92+sun*d*.72;float ao=mix(.62,1.,smoothstep(-.9,.25,N.y));vec3 o=c*Lg*ao+sun*pow(max(dot(N,H),0.),mt>.5?40.:18.)*gl*.35+rim*(c*.6+.05)*pow(1.-max(dot(N,V),0.),3.)*.5;
 if(mt>.5){float h=reflect(-V,N).y;o=mix(o,c*mix(vec3(.18,.15,.13),vec3(1.7,1.75,1.85),smoothstep(-.1,.5,h)),.55);}
 o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(.4545)),1.);}`;
/* 帽子原来的位置是照奶蛙的头做的，用没变形的坐标搬到猫头顶 */
const HGE={},hgeo=(n,lv)=>{const id=n+lv;if(HGE[id])return HGE[id];const l=RIDER[n][lv],dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},o=dec(l.p,Int16Array),p=new Float32Array(o.length),m=dec(l.m,Int8Array),nn=new Float32Array(m.length),a=dec(l.a,Uint8Array),z=dec(l.z,Uint8Array),q=new Float32Array(l.n*2);for(let i=0;i<o.length;i++){p[i]=o[i]/1e4;nn[i]=m[i]/127}for(let i=0;i<l.n;i++){q[i*2]=a[i]/255;q[i*2+1]=z[i]}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("aO",g.attributes.position);g.setAttribute("normal",new THREE.BufferAttribute(nn,3));g.setAttribute("aQ",new THREE.BufferAttribute(q,2));g.setIndex(new THREE.BufferAttribute(dec(l.i,Uint16Array),1));return HGE[id]=g};
/* 帽子怎么扣：[大小, 往上, 往前, 前后倾] */
const HFIT={h_helmet:[.74,.0,0,.10],h_straw:[.74,.0,0,.08],h_cowboy:[.74,.01,0,.08],h_top:[.62,.03,.0,.10],h_santa:[.74,.0,0,.10],h_knight:[.80,-.01,0,.06],h_crown:[.62,.03,0,.12]};
const KK={t_silk:0,t_puff:1,t_west:2,t_tux:3,t_armor:4};
const RD={sit:()=>P0({hp:[0,0,.44],rx:-1.08,sp:[-.10,0,0],ch:[.10,0,0],nk:[.46,0,0],hd:[.68,0,0],L:[.10,.86,.34],R:[-.10,.86,.34],pl:.3,pr:.3,el:.5,fl:[.33,.42,.16],fr:[-.33,.42,.16],fa:.15,tu:1.3,tc:.16,tw:.35}),
 run:()=>P0({hp:[0,.05,.40],rx:-.62,sp:[.02,0,0],ch:[.04,0,0],nk:[.16,0,0],hd:[.44,0,0],L:[.10,.84,.92],R:[-.10,.84,.92],pl:.1,pr:.1,el:.4,fl:[.32,.42,.02],fr:[-.32,.42,.02],fa:.35,tu:1.5,tc:-.12,tw:.5,ts:7}),
 win:()=>P0({hp:[0,.02,.44],rx:-1.25,sp:[-.12,0,0],ch:[.05,0,0],nk:[.46,0,0],hd:[.74,0,0],L:[.12,.90,.36],R:[-.34,1.75,.22],pl:.3,pr:-1.2,el:.5,fl:[.33,.42,.16],fr:[-.33,.42,.16],fa:.15,tu:1.5,tc:.12,tw:.6,ts:6})};
class Jock{
 constructor(hi){this.hi=hi;this.g=new THREE.Group();this.br=-1;this.U={uK:{value:0},uO:{value:.026},uG:{value:0},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()},uC3:{value:new THREE.Color()},uPA:{value:new THREE.Color()},uPB:{value:new THREE.Color()},...LIT};this.cm=new THREE.ShaderMaterial({uniforms:this.U,vertexShader:CVS,fragmentShader:CFS,skinning:true,side:THREE.DoubleSide});this.hm=HM.cmat();this.hat=new THREE.Mesh(undefined,this.hm);this.S=.80}
 breed(i){i=(i%BREED.length+BREED.length)%BREED.length;if(i===this.br)return;this.br=i;const k=breed(i),L={...k,sz:1,leg:.5,kid:k.kid?.5:0,fat:Math.min(.7,k.fat),fur:Math.min(.75,k.fur),ey:k.ey*.9};this.hat.parent&&this.hat.parent.remove(this.hat);if(this.cs)this.cat.g.remove(this.cs);if(!this.cat){this.cat=new Cat(L,.15,{H:this.hi?.0165:.033,layers:this.hi?10:2,lite:!this.hi});this.g.add(this.cat.g)}else this.cat.set(L,.15);this.cat.cur=null;
  const c=this.cs=new THREE.SkinnedMesh(this.cat.geo,this.cm);c.bind(this.cat.sk,new THREE.Matrix4());c.frustumCulled=false;c.castShadow=true;c.renderOrder=0;this.cat.g.add(c);this.cat.b.head.add(this.hat);this.cat.g.scale.setScalar(this.S*(k.kid?.94:1)*(.97+.05*(i*7%5)/5));this.cat.expr(k.pt===2||i%4===1?"half":"open","w");if(!this.hi)this.cat.u.den.value=.5}
 wear(f,T,H,P,c,h){this.breed(f.b||0);const U=this.U,lin=(u,x)=>u.value.set(x).convertSRGBToLinear();U.uK.value=KK[T.k]||0;U.uG.value=T.g==null?c[2]:Math.max(0,T.g);U.uO.value=.022;lin(U.uA,c[0]);lin(U.uB,c[1]);lin(U.uPA,P.a);lin(U.uPB,P.b);
  const m=this.hat;m.visible=H.k!=="none";if(m.visible){m.geometry=hgeo(H.k,this.hi?0:1);const q=this.hm.U,lk=this.cat.look,F=HFIT[H.k],R=this.cat.R.head;lin(q.uA,H.a==null?h[0]:H.a);lin(q.uB,H.b==null?h[1]:H.b);lin(q.uC3,H.c3==null?0xe8c078:H.c3);q.uG.value=H.g||0;q.uM.value=H.m||0;const w=warp(lk,0,1.243+F[1],.665+F[2]),s=F[0];m.scale.setScalar(s);m.rotation.set(.26+F[3],0,0);const o=V3(0,1.962,.075).multiplyScalar(s).applyEuler(m.rotation);m.position.set(-o.x+w[0]-R[0],w[1]-R[1]-o.y,w[2]-R[2]-o.z)}}
 pose(a,v,o,ph,t,d){const c=this.cat;if(!c)return;this.one=a==="wave"||a==="rear"&&o.win||o.whip>.05;const s=q=>Math.sin((ph-q)*6.2832);let p;
  if(a==="gallop"){p=RD.run();const w=o.whip||0;p.hp[1]+=.035*s(.12);p.rx+=.05*s(.2);p.hd[0]-=.05*s(.1);p.L[1]+=.03*s(.1);p.R[1]+=.03*s(.1);if(w){p.R=[-.42,1.0+.55*w,.25-.3*w]}c.expr(v>.8?"angry":"open",v>.8?"a":"w")}
  else if(a==="rear"&&o.win||a==="wave"){p=RD.win();const q=Math.sin(t*9);p.R[0]+=.14*q;p.hd[2]=.12*q;c.expr("happy","a")}
  else{p=RD.sit();p.hd[1]=.25*Math.sin(t*.5);p.hd[2]=.06*Math.sin(t*.8);c.expr("open","w")}
  c.pose(p,Math.min(.05,d||.016),d?18:1e3)}
 hand(i,v){return this.cat.b[i&&!this.one?"pawR":"pawL"].getWorldPosition(v)}
}

return{Jock,BREED,LIT}})();
