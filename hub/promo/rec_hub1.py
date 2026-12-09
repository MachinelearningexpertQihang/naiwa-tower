"""奶蛙卡牌铺：TCG · 30 秒宣传片录制：用脚本驱动真实游戏，按镜头录画面（CDP screencast）+ 游戏声音（MediaRecorder）"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/hubp';os.makedirs(OUT,exist_ok=True)
BASE='http://localhost:8855/'
REC_JS=r"""
window.__rec={start(){AU.unlock();const c=AU.ctx;if(c.state!=="running")c.resume();const d=c.createMediaStreamDestination();AU.master.connect(d);this.d=d;this.ch=[];this.mr=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});this.mr.ondataavailable=e=>{if(e.data.size)this.ch.push(e.data)};this.mr.start(100);return Date.now()/1000},
 stop(){return new Promise(r=>{this.mr.onstop=async()=>{const b=new Blob(this.ch,{type:'audio/webm'});const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));try{AU.master.disconnect(this.d)}catch(e){}r(btoa(s))};this.mr.stop()})}};
window.__drag=(x,y,dx,dy,ms)=>{const el=document.elementFromPoint(x,y);if(!el)return;const ev=(type,cx,cy)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,clientX:cx,clientY:cy,pointerId:1,pointerType:'touch',isPrimary:true}));ev('pointerdown',x,y);const t0=performance.now();
 (function f(){const k=Math.min(1,(performance.now()-t0)/ms);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;ev('pointermove',x+dx*e,y+dy*e);if(k<1)requestAnimationFrame(f);else{ev('pointerup',x+dx,y+dy);ev('click',x+dx,y+dy)}})()};
window.__cap=(t,top)=>{let e=document.getElementById('promoCap');if(!e){e=document.createElement('div');e.id='promoCap';(document.getElementById('stage')||document.body).appendChild(e);const st=document.createElement('style');st.textContent=`#promoCap{position:absolute;left:0;right:0;top:150px;z-index:500;text-align:center;pointer-events:none;opacity:0}#promoCap.on{opacity:1;animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}#promoCap b i{font-style:normal;color:#F2C14E;margin-right:14px}#promoCap b{display:inline-block;padding:12px 24px 14px;border-radius:6px;background:#1C1A17;color:#fff;font:900 48px/1.1 "NW Black";letter-spacing:2px;box-shadow:0 8px 0 #D9452B,0 18px 34px rgba(0,0,0,.55)}@keyframes capIn{from{transform:scale(1.35);opacity:0}}`;document.head.appendChild(st)}
 e.style.top=(top||150)+'px';e.innerHTML=t?'<b>'+t+'</b>':'';e.className='';void e.offsetWidth;e.className=t?'on':''};
"""
async def scene(pg,name,act,dur):
  cdp=await pg.context.new_cdp_session(pg);frames=[]
  def onf(p):
    frames.append((p['metadata']['timestamp'],p['data']));asyncio.ensure_future(cdp.send('Page.screencastFrameAck',{'sessionId':p['sessionId']}))
  cdp.on('Page.screencastFrame',onf)
  a0=await pg.evaluate("__rec.start()")
  await cdp.send('Page.startScreencast',{'format':'jpeg','quality':92,'maxWidth':1080,'maxHeight':1920,'everyNthFrame':1})
  t0=time.time();await act(t0)
  rem=dur-(time.time()-t0)
  if rem>0:await pg.wait_for_timeout(int(rem*1000)+250)
  await cdp.send('Page.stopScreencast');b64=await pg.evaluate("__rec.stop()");await cdp.detach()
  d=f'{OUT}/{name}';os.system(f'rm -rf {d}');os.makedirs(d)
  for i,(ts,data) in enumerate(frames):open(f'{d}/{i:05d}.jpg','wb').write(base64.b64decode(data))
  L=[]
  for i,(ts,data) in enumerate(frames):
    nx=frames[i+1][0] if i+1<len(frames) else ts+.2
    L.append(f"file '{d}/{i:05d}.jpg'\nduration {max(.001,nx-ts):.4f}")
  L.append(f"file '{d}/{len(frames)-1:05d}.jpg'");open(f'{d}/list.txt','w').write('\n'.join(L))
  open(f'{d}/audio.webm','wb').write(base64.b64decode(b64))
  json.dump({'v0':frames[0][0],'a0':a0,'dur':dur,'n':len(frames)},open(f'{d}/meta.json','w'));print(name,len(frames),'frames',flush=True)
async def at(t0,sec):
  w=sec-(time.time()-t0)
  if w>0:await asyncio.sleep(w)

async def fresh(pg,setup=""):
  await pg.goto(BASE+'index.html');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(1800)
  await pg.evaluate(REC_JS);await pg.evaluate("S.tut=2;S.tutDuelI=1;S.tutDuel=1;S.tutEx=1;S.day=6;S.coins=999;S.login={d:0,claimed:1};S.lastDate=today();S.goals=null;save()")
  await pg.click('#tStart');await pg.wait_for_timeout(2600);await pg.evaluate("document.querySelectorAll('.intro,.login,.coach,.xm').forEach(x=>x.remove());AU.setVol(0,.9);window.toast=()=>{}")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':720,'height':1280},device_scale_factor=1.5)
    await fresh(pg)
    async def pack(t0):
      await pg.evaluate("buyPack(PACKS[1]);L.open.cards[0]=Object.assign(L.open.cards[0],{id:byRar('SSR','zhua')[0],r:'SSR',sh:2})")
      await at(t0,.9);r=await pg.evaluate("(()=>{const r=document.querySelector('#tp').getBoundingClientRect();return[r.x,r.y,r.width,r.height]})()")
      await pg.evaluate(f"__drag({r[0]+r[2]*.12},{r[1]+r[3]*.13},{r[2]*.8},0,500)")
      await at(t0,3.0)
      await pg.evaluate('__drag(360,760,0,-680,900)')
      await at(t0,4.3)
      await pg.evaluate("(()=>{const e=document.querySelector('.rv.sq');return e&&e.className})()")
    await scene(pg,'unbox',pack,7)
    await b.close();return
    # 背景音乐：海岛小铺
    await pg.evaluate("document.getElementById('play').className='';document.getElementById('play').innerHTML='';AU.setVol(.5,0);AU.bgMode='';AU.bgmMode('isle')")
    await pg.wait_for_timeout(600)
    async def idle(t0):pass
    await scene(pg,'bgm',idle,33)
    await b.close()
asyncio.run(main())
