"""奶蛙挤挤乐宣传片配音：用游戏自己的音频引擎，按拍摄时记下的时间点重放所有音效，再配上游戏音乐，录成 wav
用法：python3 jj_audio.py"""
import asyncio,json,base64,subprocess
from playwright.async_api import async_playwright
HOOK="""
(()=>{const recs=new WeakMap();window.__REC=null;
 const oc=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(d,...a){const r=oc.call(this,d,...a);try{if(d instanceof AudioDestinationNode){const ctx=d.context;let m=recs.get(ctx);if(!m){m=ctx.createMediaStreamDestination();recs.set(ctx,m);window.__REC=window.__REC||m}oc.call(this,m)}}catch(e){}return r};
 window.requestAnimationFrame=()=>1;   // 游戏本身不动，只发我们安排的声音
})();"""
DUR=35.4
# 音乐：开头就放；红线倒计时那几秒加速；结尾放回正常
MUSIC=[[0.0,'start',112],[22.3,'bpm',150],[24.4,'bpm',112],[34.2,'stop',0]]
async def m():
  log=json.load(open('jj_sfx.json'))
  async with async_playwright() as p:
    b=await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    pg=await b.new_page(viewport={'width':390,'height':844})
    await pg.add_init_script(HOOK)
    await pg.goto('http://localhost:8895/index.html')
    await pg.evaluate("localStorage.setItem('naiwa-merge',JSON.stringify({v:5,tut:1,followed:1,games:12,best:6200,dex:[0,1,2,3,4,5,6],mute:0}))")
    await pg.reload();await pg.wait_for_timeout(2000)
    await pg.evaluate("audio();SAVE.mute=0;const o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+.05)")
    await pg.wait_for_timeout(2500)   # 等配音解码好
    print('rec node',await pg.evaluate("!!window.__REC"),'voices',await pg.evaluate("Object.keys(VB).length"))
    js="""async([ev,mus,dur])=>{const rec=new MediaRecorder(window.__REC.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});const ch=[];rec.ondataavailable=e=>ch.push(e.data);
     rec.start(250);
     for(const [t,k,v] of mus)setTimeout(()=>{try{if(k==='start'){music.bpm=v;music.start()}else if(k==='bpm')music.bpm=v;else music.stop()}catch(e){}},t*1000);
     for(const [o,k,t,a] of ev)setTimeout(()=>{try{if(o==='voice')voice(...a);else window[o][k](...(a||[]))}catch(e){}},t*1000);
     await new Promise(r=>setTimeout(r,dur*1000));try{SFX.motor(0)}catch(e){}rec.stop();await new Promise(r=>rec.onstop=r);
     const b=new Blob(ch,{type:'audio/webm'});const buf=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=32768)s+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));return btoa(s)}"""
    ev=[e for e in log]
    data=await pg.evaluate(js,[ev,MUSIC,DUR])
    open('jj_audio.webm','wb').write(base64.b64decode(data))
    await b.close()
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i','jj_audio.webm','-ar','48000','-ac','2','jj_audio.wav'],check=True)
  print('ok jj_audio.wav')
asyncio.run(m())
