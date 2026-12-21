"""奶蛙刮刮乐宣传片：逐帧录制（page.clock 接管时间，每帧走 1/30 秒）。
   声音：游戏静音录，记下 sfx/beep/刮卡沙沙声 的时间，合成时按时间放回；背景音乐另外实时录。
   用法：先起服务 python3 -m http.server 8885 --directory /home/claude/naiwa-lottery，再 python3 rec.py"""
import asyncio,json,os,sys,datetime
from playwright.async_api import async_playwright
OUT='/tmp/promo_lt';os.makedirs(OUT,exist_ok=True)
FR=1000/30
d=datetime.date.today();TODAY=f"{d.year}-{d.month}-{d.day}"
INIT="""(()=>{const A='img/s5.webp';const N=['乔乔','龙井茉莉','奶蛙猎人','小明','阿花','路人甲','蛙蛙','安迪粉','刮刮王','今天必中','欧皇','非酋'];
const boards={1:[{rank:1,score:1,nickname:'奶蛙猎人',avatar:A}],2:[{rank:1,score:2,nickname:'小明',avatar:A},{rank:2,score:1,nickname:'阿花',avatar:A},{rank:3,score:1,nickname:'刮刮王',avatar:A}],3:N.map((n,k)=>({rank:k+1,score:Math.round(160000/(k+1)),nickname:n,avatar:'img/s'+(k%7)+'.webp'}))};
window.toy={getCloudStorage:async()=>({}),setCloudStorage:async()=>({}),getUserProfile:async()=>({nickname:'你',avatar:'img/andi.webp'}),getMyRank:async()=>({ranked:true,rank:4,score:88873}),
 getRankList:async q=>boards[q.board]||[],submitScore:async q=>({score:q.score}),getVideoUserActions:async q=>({status:'ok',items:q.videos.map(v=>({bvid:v.bvid,status:'ok',coinCount:2,favorited:true}))}),navigate:async()=>{}};
localStorage.setItem('naiwa-lottery',JSON.stringify({v:2,t:Date.now(),tk:9,n:12,sum:7398,lit:{4:1,5:3,6:4},hist:[],won:{},day:{last:'__TODAY__',streak:6},nb:1,vid:{BV1bcmUzXEeJ:{c:0,f:0}},pity:0,pend:[],rich:73}))})()""".replace('__TODAY__',TODAY)
HELP=r"""
(()=>{
const st=document.createElement('style');st.textContent=`#promoCap{position:fixed;left:0;right:0;top:64px;z-index:99999;text-align:center;pointer-events:none;opacity:0}#promoCap.on{opacity:1;animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}#promoCap b{display:inline-block;padding:10px 22px 11px;border-radius:999px;background:rgba(18,10,36,.86);color:#ffe07a;font:900 22px/1.15 -apple-system,'PingFang SC','Noto Sans CJK SC',sans-serif;letter-spacing:2px;box-shadow:inset 0 0 0 1.5px rgba(255,213,74,.6),0 12px 28px rgba(0,0,0,.5);backdrop-filter:blur(6px)}@keyframes capIn{from{transform:scale(1.35);opacity:0}}`;document.head.appendChild(st)})();
window.__cap=(t,top)=>{let e=document.getElementById('promoCap');if(!e){e=document.createElement('div');e.id='promoCap';document.body.appendChild(e)}
 e.style.top=(top||64)+'px';e.innerHTML=t?'<b>'+t+'</b>':'';e.className='';void e.offsetWidth;e.className=t?'on':''};
window.__animStep=dt=>{for(const a of document.getAnimations()){if(!a.__v){a.__v=1;a.__t=a.currentTime||0;try{a.pause()}catch(e){}}a.__t+=dt;try{a.currentTime=a.__t}catch(e){}}};
window.__ev=[];
const _s=sfx,_b=beep,_sc=scrapeOn;
sfx=function(k,v=1,r=1){__ev.push(['sfx',performance.now(),k,v,r]);return _s.apply(this,arguments)};
beep=function(f,d=.08,v=.05,ty='sine',at=0){__ev.push(['beep',performance.now(),f,d,v,ty,at]);return _b.apply(this,arguments)};
scrapeOn=function(on){__ev.push(['scr',performance.now(),on?1:0]);return _sc.apply(this,arguments)};
"""
async def shoot(pg,name,nf,acts):
  dd=f'{OUT}/{name}';os.system(f'rm -rf {dd}');os.makedirs(dd)
  t0=await pg.evaluate("performance.now()")
  for i in range(nf):
    if i in acts:
      a=acts[i]
      if isinstance(a,str):await pg.evaluate(a)
      else:await a()
    await pg.clock.run_for(int(round(FR*(i+1)))-int(round(FR*i)))
    await pg.evaluate(f"__animStep({FR})")
    await pg.screenshot(path=f'{dd}/{i:05d}.jpg',type='jpeg',quality=90)
  ev=await pg.evaluate("__ev.splice(0)")
  json.dump({'t0':t0,'n':nf,'ev':ev},open(f'{dd}/meta.json','w'),ensure_ascii=False)
  print(name,nf,'frames',len(ev),'ev',flush=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--mute-audio','--autoplay-policy=no-user-gesture-required'])
    ctx=await b.new_context(viewport={'width':405,'height':720},device_scale_factor=2.6667);pg=await ctx.new_page()
    await pg.route('**/toy-sdk.js',lambda r:r.fulfill(body='',content_type='text/javascript'))
    await pg.clock.install(time=datetime.datetime.now())
    await pg.add_init_script(INIT)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('http://localhost:8885/index.html')
    for _ in range(40):
      await pg.clock.run_for(100);await pg.wait_for_timeout(20)
    await pg.evaluate(HELP)
    await pg.mouse.click(200,150)  # 解锁声音（点在空白处）
    for _ in range(10):
      await pg.clock.run_for(100);await pg.wait_for_timeout(20)
    t=await pg.evaluate("Date.now()");await pg.clock.pause_at(datetime.datetime.fromtimestamp(t/1000+0.05))
    await pg.evaluate("__ev.splice(0);say('欢迎光临！今天手气一定好～',99999)")
    # 1 店面
    await shoot(pg,'s1_home',105,{0:"__cap('奶蛙刮刮乐 开张啦！',172)",52:"__cap('每月一期 · 10 亿奖池 · 刮完就没',172)"})
    # 2 撕卡包 + 刮
    TB={}
    async def tear0():
      bb=await pg.evaluate("(()=>{const r=document.getElementById('pack').getBoundingClientRect();return[r.left,r.top,r.width,r.height]})()")
      TB['x']=bb[0]+20;TB['y']=bb[1]+bb[3]*.08;await pg.mouse.move(TB['x'],TB['y']);await pg.mouse.down()
    def tearK(k):
      async def f():await pg.mouse.move(TB['x']+k*19,TB['y'])
      return f
    async def tearUp():await pg.mouse.up()
    pts=[]
    async def scr_start():
      r=await pg.evaluate("(()=>{const r=document.getElementById('scr').getBoundingClientRect();return[r.left,r.top,r.width,r.height]})()")
      x0,y0,w,h=r;rows=9
      for j in range(rows):
        y=y0+18+j*(h-36)/(rows-1)
        xs=[x0+14+(w-28)*k/8 for k in range(9)]
        if j%2:xs=xs[::-1]
        pts.extend((x,y) for x in xs)
      await pg.mouse.move(*pts[0]);await pg.mouse.down()
    async def scr_step():
      for _ in range(2):
        if pts:
          x,y=pts.pop(0);await pg.mouse.move(x,y,steps=2)
    acts={0:"roll=()=>0;document.getElementById('buy').click();__cap('沿虚线撕开卡包',36)",20:tear0,44:"__cap('彩虹卡包？！至少一等奖！',36)"}
    for k in range(1,9):acts[20+k]=tearK(k)
    acts[29]=tearUp
    acts[62]=scr_start
    for f in range(63,63+44):acts[f]=scr_step
    async def up():await pg.mouse.up()
    acts[107]=up
    acts[70]="__cap('刮开银箔，三个一样就中奖',36)"
    await shoot(pg,'s2_scratch',125,acts)
    # 3 大奖
    await shoot(pg,'s3_big',96,{0:"__cap('')"})
    await shoot(pg,'s4_verify',105,{0:"(document.getElementById('rBig')||{click(){}}).click();__cap('安迪验票盖章，名字上中奖墙',36)"})
    await pg.evaluate("document.getElementById('rBack')&&document.getElementById('rBack').click()");await pg.clock.run_for(400)
    # 5 连
    await shoot(pg,'s5_multi',120,{0:"(()=>{let k=0;roll=()=>[7,4,3,6,5][k++%5]})();document.getElementById('buy5').click();__cap('5 连刮，一次过瘾',36)",12:"(document.getElementById('skipAll')||{click(){}}).click()"})
    await pg.evaluate("(document.getElementById('mOk')||{click(){}}).click()");await pg.clock.run_for(600)
    # 6 财富榜
    await shoot(pg,'s6_rich',84,{0:"openRich();__cap('财富榜：看谁刮得最多',36)"})
    # 7 领机会
    await shoot(pg,'s7_get',84,{0:"closeSheet();openGet();__cap('每天送刮卡 · 给本视频投币也能换',36)"})
    # 8 片尾
    await shoot(pg,'s8_end',100,{0:"""(()=>{__cap('');closeSheet();const f=document.createElement('iframe');f.src='promo/end.html';f.style.cssText='position:fixed;left:0;top:0;width:720px;height:1280px;border:0;z-index:99999;transform:scale(.5625);transform-origin:0 0';document.body.appendChild(f)})()""",24:"sfx('laugh3',1)"})
    print('ERR',errs[:5]);await b.close()
asyncio.run(main())
