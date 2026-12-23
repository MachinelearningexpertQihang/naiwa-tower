/* ============ 奶蛙·勇者之歌 · 核心 ============
   画面：480×270 像素画布，整数放大，像素不糊
   逻辑：固定 120Hz 步长（手感稳定），渲染跟着屏幕刷新 */
const VW=480,VH=270,STEP=1/120;
// 画布按 4 倍内部分辨率画：像素素材照样一格一格清清楚楚（最近邻放大），主角奶蛙用原图高清画、不做像素化
const HS=4;const cv=document.getElementById("cv"),g=cv.getContext("2d");cv.width=VW*HS;cv.height=VH*HS;g.setTransform(HS,0,0,HS,0,0);g.imageSmoothingEnabled=false;
const FONT='"Fusion Pixel 12px Proportional Simplified Chinese","PingFang SC",monospace';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const sgn=x=>x<0?-1:1,dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const easeOut=k=>1-Math.pow(1-clamp(k,0,1),3),easeIn=k=>Math.pow(clamp(k,0,1),3),easeOB=k=>{k=clamp(k,0,1);const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};

/* ---------- 画面适配：保持 16:9，尽量整数倍 ---------- */
// 手机竖着拿（或者 B 站容器是竖屏）时，整个游戏转 90° 横着画，不再挡一层「请横屏」
let CR=0,ROT=false,LW=0,LH=0;const IS_TOUCH="ontouchstart"in window||navigator.maxTouchPoints>0;
function fit(){const W=innerWidth,H=innerHeight;ROT=IS_TOUCH&&H>W*1.05;LW=ROT?H:W;LH=ROT?W:H;const app=document.getElementById("app");
 if(app){app.style.width=LW+"px";app.style.height=LH+"px";app.style.transform=ROT?`translate(${W}px,0) rotate(90deg)`:"";app.style.setProperty("--vw",LW/100+"px");app.style.setProperty("--vh",LH/100+"px")}
 /* 竖着拿、整块转 90°：画布左边就是手机顶部，要让出状态栏和 B站 胶囊；真横屏：右上角给胶囊留 104 */const sl=ROT&&window.SAFE?SAFE().t:0;if(app)app.style.setProperty("--sl",sl+"px");let s=Math.min((LW-sl)/VW,LH/VH);if(s>=2)s=Math.floor(s*2)/2;CR=IS_TOUCH&&!ROT&&/bili/i.test(navigator.userAgent)?Math.min(72,Math.max(0,(104-(LW-VW*s)/2)/s)):0;cv.style.width=VW*s+"px";cv.style.height=VH*s+"px";cv.style.left=(sl+(LW-sl-VW*s)/2|0)+"px";cv.style.top=((LH-VH*s)/2|0)+"px";document.documentElement.style.setProperty("--s",s)}
// 屏幕坐标 → 游戏横屏坐标（转了 90° 时要换算）
function toLocal(x,y){return ROT?{x:y,y:LH-x}:{x,y}}
function rotD(dx,dy){return ROT?[dy,-dx]:[dx,dy]}
addEventListener("resize",fit);addEventListener("orientationchange",()=>setTimeout(fit,200));fit();

/* ---------- 精灵：载入后自动做一份「受击闪白」版本 ---------- */
const SP={};
// hd：[键, 路径, 逻辑高度]——高清原图，画的时候缩到这个高度、平滑插值
function loadSprites(list){return Promise.all(list.map(([k,src,hd])=>new Promise(r=>{const im=new Image();im.onload=()=>{SP[k]=im;if(/^(bg_|pt_|pup_|sea|plat|npc_)/.test(k)&&!hd){r();return}SP[k+"_w"]=tint(im,"#fff");SP[k+"_r"]=tint(im,"#ff3b5c");if(hd)for(const s of["","_w","_r"])SP[k+s].hdK=hd/im.height;r()};im.onerror=()=>r();im.src=src})))}
function tint(im,col){const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);x.globalCompositeOperation="source-in";x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c}
// 画精灵：脚底中点对齐，支持挤压拉伸、翻转、旋转
function spr(im,x,y,o={}){if(!im)return;const hk=im.hdK||1,sx=(o.sx||1)*(o.flip?-1:1)*hk,sy=(o.sy||1)*hk;g.save();g.translate(Math.round(x),Math.round(y));if(o.rot)g.rotate(o.rot);g.scale(sx,sy);if(o.alpha!=null)g.globalAlpha=o.alpha;
 const ax=o.ax==null?.5:o.ax,ay=o.ay==null?1:o.ay;if(im.hdK){g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(im,-im.width*ax,-im.height*ay)}else g.drawImage(im,-Math.round(im.width*ax),-Math.round(im.height*ay));g.restore()}

/* ---------- 文字（像素字体，12px 的整数倍） ---------- */
var txt=function(s,x,y,o={}){const size=o.size||12;g.font=`${size}px ${FONT}`;g.textAlign=o.align||"left";g.textBaseline="top";
 if(o.shadow!==false){g.fillStyle=o.sh||"#160f1c";for(const[dx,dy]of o.thick?[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[1,2],[-1,2]]:[[1,1],[0,1]])g.fillText(s,Math.round(x)+dx,Math.round(y)+dy)}
 g.fillStyle=o.c||"#fff";g.fillText(s,Math.round(x),Math.round(y))}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(Math.round(x),Math.round(y),Math.max(.5,r),0,7);g.fill()}
// 像素圆（带 1px 描边），子弹统一用它
function pball(x,y,r,fill,ink="#160f1c"){circ(x,y,r+1,ink);circ(x,y,r,fill);if(r>2)circ(x-r*.35,y-r*.35,Math.max(1,r*.3),"rgba(255,255,255,.65)")}

/* ---------- 输入：键盘 + 手柄 + 触屏 ---------- */
const IN={l:0,r:0,u:0,d:0,jump:0,shoot:0,dash:0,ex:0,swap:0,lock:0,start:0,back:0};
const PR={};   // 本帧刚按下
const prev={};
const KEY={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",KeyZ:"jump",Space:"jump",KeyJ:"jump",KeyX:"shoot",KeyK:"shoot",ShiftLeft:"dash",KeyC:"dash",KeyL:"dash",KeyV:"ex",KeyI:"ex",KeyQ:"swap",Tab:"swap",KeyE:"lock",KeyM:"map",ShiftRight:"lock",Enter:"start",Escape:"back",KeyP:"back"};
const kd={},kp={};   // kp：这一帧内按下过（很快的点按也不会漏）
addEventListener("keydown",e=>{const k=KEY[e.code];if(k){if(!e.repeat)kp[k]=1;kd[k]=1;e.preventDefault()}AU.unlock()});
addEventListener("keyup",e=>{const k=KEY[e.code];if(k){kd[k]=0;e.preventDefault()}});
const TOUCH={};   // 触屏按钮状态，由 ui 设置
let autoFire=false;  // 和老式横版射击一样：默认不自动射，按住「射」才攻击（右上角「自动射」可以打开）
// 手机操作方案：auto=自动瞄准（左摇杆只管走，子弹自己对准 Boss）；twin=双摇杆（右边摇杆按住=朝那边射）；classic=经典（射击方向跟着移动方向）
const CTRLS={classic:"经典",auto:"自动瞄准",twin:"双摇杆"};let CTRL="classic";try{CTRL=localStorage.getItem("nwy_ctrl2")||"classic";if(!CTRLS[CTRL])CTRL="classic"}catch(e){}
function setCtrl(k){CTRL=k;try{localStorage.setItem("nwy_ctrl2",k)}catch(e){}document.body.classList.toggle("cs-twin",k==="twin");const b=document.querySelector('[data-k=ctrl]');if(b)b.textContent="操作："+CTRLS[k]}
function nextCtrl(){const ks=Object.keys(CTRLS);setCtrl(ks[(ks.indexOf(CTRL)+1)%ks.length]);return CTRLS[CTRL]}
function pollInput(){const gp=navigator.getGamepads?[...navigator.getGamepads()].find(x=>x):null;const gb=i=>gp&&gp.buttons[i]&&gp.buttons[i].pressed;const ax=gp?gp.axes[0]:0,ay=gp?gp.axes[1]:0;
 const v={l:kd.l||ax<-.4||gb(14)||TOUCH.l,r:kd.r||ax>.4||gb(15)||TOUCH.r,u:kd.u||ay<-.5||gb(12)||TOUCH.u,d:kd.d||ay>.5||gb(13)||TOUCH.d,
  jump:kd.jump||gb(0)||TOUCH.jump,shoot:kd.shoot||gb(2)||gb(7)||TOUCH.shoot||TOUCH.aimOn||(TOUCH.on&&autoFire&&G.mode==="fight"),dash:kd.dash||gb(1)||gb(5)||TOUCH.dash,ex:kd.ex||gb(3)||TOUCH.ex,swap:kd.swap||gb(4)||TOUCH.swap,lock:kd.lock||gb(6)||TOUCH.lock,start:kd.start||gb(9)||TOUCH.start,back:kd.back||gb(8)||TOUCH.back};
 for(const k in v){IN[k]=!!v[k]||!!kp[k];PR[k]=(IN[k]&&!prev[k])||!!kp[k];prev[k]=!!v[k]}for(const k in kp)kp[k]=0}
function consume(k){PR[k]=false}

/* ---------- 全局状态、震屏、顿帧、闪屏 ---------- */
const CAM={x:0,W:0,auto:0};   // 跑酷关的镜头（Boss 战一直是 0）
const G={t:0,mode:"boot",shake:0,shakeX:0,shakeY:0,stop:0,flash:0,flashC:"#fff",slow:1,slowT:0,cam:{x:0,y:0,z:1}};
function shake(a){G.shake=Math.max(G.shake,a)}
function hitstop(t){G.stop=Math.max(G.stop,t)}
function flash(a,c="#fff"){G.flash=Math.max(G.flash,a);G.flashC=c}
function slowmo(f,t){G.slow=f;G.slowT=t}
