/* 对着手机哈气：B站 里走 toy.requestMicrophone，别处走浏览器自己的。只看音量，不录音、不上传 */
const MIC=window.MIC={on:false,s:null,
 async toggle(){if(this.on){this.on=false;try{this.s&&this.s.getTracks().forEach(t=>t.stop())}catch(e){}this.s=null;return}try{const t=window.toy;this.s=await(t&&t.requestMicrophone?t.requestMicrophone():navigator.mediaDevices.getUserMedia({audio:true}));AU.unlock();const c=AU.ctx,q=c.createMediaStreamSource(this.s);this.an=c.createAnalyser();this.an.fftSize=1024;q.connect(this.an);this.on=true;toast("放「哈」的时候，对着手机哈一口")}catch(e){this.on=false;toast("麦克风没打开，用不了")}},
 /* 听 t 秒，给出 0–1：越大声越高 */
 listen(t){return new Promise(r=>{if(!this.an)return r(0);const b=new Float32Array(1024),t0=performance.now();let mx=0,sum=0,n=0;const f=()=>{this.an.getFloatTimeDomainData(b);let e=0;for(let i=0;i<1024;i++)e+=b[i]*b[i];const v=Math.sqrt(e/1024);mx=Math.max(mx,v);sum+=v;n++;if(performance.now()-t0<t*1000)return setTimeout(f,40);r(Math.min(1,Math.max(0,(mx*.6+sum/n*1.4-.015)*5)))};f()})}};
