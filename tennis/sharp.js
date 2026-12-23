/* ===================== 自动清晰度（12-23，网球/大乱斗/数字门 2 共用；改了要拷到三款） =====================
   以前：帧数低就一直降分辨率，降了不升。iPhone 低电量模式把画面锁在 30 帧，手机明明带得动，也被一路降到糊。
   现在：降下来试一试，帧数没有明显变好就马上恢复原来的清晰度，以后不再降；最低也不低于 min。
   用法：const q=SHARP({get:()=>PR,set:v=>{PR=v;size()},min:1.3});每帧 q(真实间隔秒) → 返回这一段的平均帧时间（没满一段返回 0） */
window.SHARP=function(o){var W=o.win||80,SLOW=.024,n=0,t=0,skip=40,old=0,base=0,lock=false,last=0;
 return function(d){if(d>.25){n=t=0;skip=20;return 0}if(skip>0){skip--;return 0}t+=d;if(++n<W)return 0;var a=t/n,p=o.get();n=t=0;
  if(old){if(a>base*.86){o.set(old);lock=true}old=0;skip=20;return a}
  if(!lock&&a>SLOW&&p>o.min+.01){old=p;base=a;o.set(Math.max(o.min,p-(o.step||.5)));skip=20}return a}};
