/* 存档、价钱、客人、口碑 */
const VER='1.1.0',SK='nwbeads1',CMAP={};PAL.forEach(([k,n,h])=>CMAP[k]=n);const PID={};PAT.forEach((p,i)=>{p.i=i;p.cs=[...new Set(p.g.join(''))].filter(c=>c!=='.');p.cnt=p.g.join('').replace(/\./g,'').length;PID[p.id]=p});
const FREEC='acdghHjkEAyxvtuzbe';
const CPR={f:30,i:30,o:35,p:40,B:35,C:40,s:45,G:45,m:55,l:55,q:60,w:60,r:70,D:50,n:70,F:80};   // 没有的颜色，一罐多少钱
const TOOL=[{k:'pen',n:'豆笔',d:l=>['一次一小排','划得更宽','再宽一点','一扫一大片','想多快有多快'][l],c:[60,180,500,1200]},{k:'iron',n:'大熨斗',d:l=>['普通的','大一圈','再大一圈','巨无霸'][l],c:[80,240,700]},{k:'pad',n:'隔热纸',d:l=>['停久了会糊','没那么容易糊','很难糊','想糊都难'][l],c:[100,300,800]},{k:'lamp',n:'工作灯',d:l=>['小费照常','小费多一成','小费多两成','小费多三成','小费多四成'][l],c:[120,360,800,1500]}];
const BRD=[{s:16,n:'小板',c:0},{s:32,n:'中板',c:120},{s:48,n:'大板',c:800}];
const STG=[[0,'路边小摊'],[60,'街角小店'],[200,'拼豆专门店'],[500,'网红拼豆店'],[1200,'奶蛙旗舰店']];
const def=()=>({v:1,rev:0,ce:0,cs:0,rep:0,day:1,q:[],qi:0,dn:0,sum:[0,0,0,0],st:{},cols:FREEC,bd:1,up:{pen:0,iron:0,pad:0,lamp:0},dec:{win:1},eq:{wall:'w0',ctr:'c0'},pos:{win:[.80,.20,1]},wall:[],works:[],del:[],nw:1,dr:{},made:0,beads:0,p3:0,ord:0,fr:0,ex:0,ml:[],ac:[],tut:0,log:[0,0]});
let S=def();try{const o=JSON.parse(localStorage.getItem(SK));if(o&&o.v===1)S=Object.assign(def(),o)}catch(e){}
function save(){S.rev++;try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){try{S.dr={};localStorage.setItem(SK,JSON.stringify(S))}catch(_){}}}
const coin=()=>S.ce-S.cs,pay=n=>coin()>=n?(S.cs+=n,save(),true):false,stage=()=>{let i=0;STG.forEach((s,k)=>{if(S.rep>=s[0])i=k});return i},hasC=c=>S.cols.includes(c),maxB=()=>BRD[S.bd-1].s,bOf=n=>n<=16?0:n<=32?1:2,charm=()=>Math.min(30,Object.keys(S.dec).length-1+S.wall.length);
// 长长的格子压短：.12d3 = 12 个空、3 颗 d
const RL=a=>{let o='',i=0;while(i<a.length){let j=i;while(j<a.length&&a[j]===a[i])j++;o+=a[i]+(j-i>1?j-i:'');i=j}return o},UR=s=>{let o='';for(const m of s.matchAll(/([.A-Za-z])(\d*)/g))o+=m[1].repeat(+m[2]||1);return o};
const rows=(t,n)=>Array.from({length:n},(_,y)=>t.slice(y*n,y*n+n)),gridOf=r=>r.t==='p'?PID[r.id]&&PID[r.id].g:(w=>w&&rows(UR(w.g),w.s))(S.works.find(w=>w.i===r.id));
const nameOf=r=>r.t==='p'?PID[r.id].n:(S.works.find(w=>w.i===r.id)||{}).n;
const worth=g=>{const t=g.join('').replace(/\./g,''),c=new Set(t).size;let ed=0;for(const r of g)for(let x=1;x<r.length;x++)if(r[x]!==r[x-1])ed++;return Math.round(Math.min(t.length,ed*2.4+40+t.length*.3)*.125+c*1.4)};
// ---------- 客人 ----------
const WHO=[['ck','小胖鸡',['下蛋下累了，买个东西哄哄自己。','我家崽想要这个，我也想要。','这个能防黄鼠狼吗？']],['ctp','粉团猫',['给我来一个，我要拿它推下桌子。','挂脖子上会不会显胖？','先说好，我只看颜色。']],['dg','傻笑狗',['哈哈哈哈哈我要这个哈哈哈哈。','我主人说买一个，那就买两个！','能吃吗？不能吃也要。']],['hrr','独角兽',['要够亮，不亮我不要。','挂角上，走路叮当响。','我朋友都有，就我没有。']],['msl','大耳鼠',['小声点，我偷偷来的。','别告诉粉团猫我来过。','能不能便宜点？算了，不能也行。']],['snr','彩虹蛇',['我没有包，可以绑尾巴上。','嘶……这个好看。','快一点，我站着累。']],['i3','抱臂奶蛙',['我就看看。……好吧，来一个。','别拼歪了，我盯着呢。','我数过，少一颗我都知道。']],['m2','路过奶蛙',['刚吃饱，顺路买点东西。','走累了，等你拼的时候我歇会儿。','肚子大，挂件要小一点的。']],['xg','礼帽奶蛙',['要去吃席，得体面一点。','麻烦配得上我这顶帽子。','不急，体面人从来不急。']],['an','安迪',['安迪。','安迪要这个。','安迪安迪。']],['c1','番茄奶蛙',['我最近在走红，要个红一点的。','别笑，晒的。','送人的，拼漂亮点。']],['hrz','斑马奶蛙',['我这辈子就两个颜色，给我来点别的。','过马路过烦了，进来坐坐。','彩色的，越彩越好。']],['msi','青花瓷鼠',['轻拿轻放，我说的是我。','我家祖传审美，别糊弄我。','摆博物馆里也不丢人的那种。']],['egs','斑点蛋',['孵出来之前，我想先有个玩具。','滚着来的，别笑。','会不会把我磕破？']],['m6','大师奶蛙',['施主，豆子也有灵性。','一颗一颗来，不急。','拼的是豆，静的是心。']],['n1','功夫奶蛙',['看我这一掌……先别看，先拼。','练功十年，手抖拼不了这个。','哈！来一个！']],['pps','粉便便',['你别躲，我是干净的。','没人陪我玩，买个挂件陪我。','我闻起来是草莓味的。']],['xsk','荷塘大王',['本王也要一个。','排队？本王刚才是在排队。','本王的池塘里就缺这个。']],['dgp','粉傻狗',['哈哈哈哈粉的配粉的哈哈哈。','我跟黄的那个不是一家的！','快快快快快给我。']],['ctar','星空猫',['我半夜睡不着，来买个东西。','有没有晚上看着好看的？','别开大灯。']]].map(([a,n,l])=>({a,n,l}));
const GOOD=['太好看了吧！','我要天天挂着！','比我想的还好看！','你手也太稳了！','回去我就发朋友圈！','下次还来！'],OKAY=['挺好的，谢谢老板。','不错不错。','还行，我喜欢。'],POOR=['嗯……有点糊。','掉了几颗，算了，也能挂。','老板今天手抖？'];
const pick=a=>a[Math.random()*a.length|0];
const canDo=g=>{const t=new Set(g.join(''));t.delete('.');return{c:[...t].filter(c=>!hasC(c)),b:bOf(g.length)>=S.bd}};
function newDay(){const L=[],used=new Set(S.q.map(o=>o.r&&o.r.id)),ok=PAT.filter(p=>{const m=canDo(p.g);return!m.c.length&&!m.b}),near=PAT.filter(p=>{const m=canDo(p.g);return(m.c.length||m.b)&&m.c.length<3&&(!m.b||bOf(p.g.length)===S.bd)}),wk=S.works.filter(w=>w.st>0&&worth(rows(UR(w.g),w.s))>=14),ws=[...WHO].sort(()=>Math.random()-.5);
 for(let i=0;i<5;i++){let r,x=1;if(S.day===1&&i===0)r={t:'p',id:'heart'};else if(wk.length&&Math.random()<.16&&!L.some(o=>o.r.t==='w')){r={t:'w',id:pick(wk).i};x=1.1}else{let P0=S.day>1&&i>1&&near.length&&!L.some(o=>o.m)&&Math.random()<.5?near:ok,m=P0===near;P0=P0.filter(p=>!used.has(p.id)&&!L.some(o=>o.r.id===p.id));if(!P0.length)P0=ok;const nd=P0.filter(p=>!S.st[p.id]);const p=pick(nd.length&&Math.random()<.75?nd:P0);r={t:'p',id:p.id};if(m)x=1.35;L.push({w:WHO.indexOf(ws[i]),l:Math.random()*3|0,r,x,m:m?1:0});continue}L.push({w:WHO.indexOf(ws[i]),l:Math.random()*3|0,r,x})}
 S.q=L;S.qi=0;S.sum=[0,0,0,0];save()}
const price=o=>{const g=gridOf(o.r);return g?Math.round(worth(g)*o.x*(1+stage()*.12)):0};
if(!S.q.length)newDay();
