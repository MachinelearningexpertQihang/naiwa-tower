"""奶蛙卡牌铺：TCG · 30 秒宣传片录制：用脚本驱动真实游戏，按镜头录画面（CDP screencast）+ 游戏声音（MediaRecorder）"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/promo3';os.makedirs(OUT,exist_ok=True)
BASE='http://localhost:8855/'
REC_JS=r"""
window.__rec={start(){AU.unlock();const c=AU.ctx;if(c.state!=="running")c.resume();const d=c.createMediaStreamDestination();AU.master.connect(d);this.d=d;this.ch=[];this.mr=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});this.mr.ondataavailable=e=>{if(e.data.size)this.ch.push(e.data)};this.mr.start(100);return Date.now()/1000},
 stop(){return new Promise(r=>{this.mr.onstop=async()=>{const b=new Blob(this.ch,{type:'audio/webm'});const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));try{AU.master.disconnect(this.d)}catch(e){}r(btoa(s))};this.mr.stop()})}};
window.__drag=(x,y,dx,dy,ms)=>{const el=document.elementFromPoint(x,y);if(!el)return;const ev=(type,cx,cy)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,clientX:cx,clientY:cy,pointerId:1,pointerType:'touch',isPrimary:true}));ev('pointerdown',x,y);const t0=performance.now();
 (function f(){const k=Math.min(1,(performance.now()-t0)/ms);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;ev('pointermove',x+dx*e,y+dy*e);if(k<1)requestAnimationFrame(f);else{ev('pointerup',x+dx,y+dy);ev('click',x+dx,y+dy)}})()};
window.__cap=(t,top)=>{let e=document.getElementById('promoCap');if(!e){e=document.createElement('div');e.id='promoCap';(document.getElementById('stage')||document.body).appendChild(e);const st=document.createElement('style');st.textContent=`#promoCap{position:absolute;left:0;right:0;top:150px;z-index:500;text-align:center;pointer-events:none;opacity:0}#promoCap.on{opacity:1;animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}#promoCap b{display:inline-block;padding:12px 24px 14px;border-radius:6px;background:#1C1A17;color:#fff;font:900 48px/1.1 "NW Black";letter-spacing:2px;box-shadow:0 8px 0 #D9452B,0 18px 34px rgba(0,0,0,.55)}@keyframes capIn{from{transform:scale(1.35);opacity:0}}`;document.head.appendChild(st)}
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
  await pg.goto(BASE+'index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('nwunbox-vol',JSON.stringify({m:0,s:.9}))");await pg.reload();await pg.wait_for_timeout(1800)
  await pg.evaluate(REC_JS);await pg.evaluate("AU.unlock();AU.setVol(0,.9);window.__t0=toast;toast=(...a)=>{if(window.__toastOk)__t0(...a)};S.goals=null;const st=document.createElement('style');st.textContent='#goals{display:none!important}';document.head.appendChild(st)")
  if setup:await pg.evaluate(setup)
async def main(which):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);ctx=await b.new_context(viewport={'width':720,'height':1280},device_scale_factor=1.5);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    BASIC="S.tut=2;S.tutDuelI=1;S.tutDuel=1;S.tutEx=1;S.tutGr=1;S.tutGrR=1;S.login={d:0,claimed:1};S.lastDate=today();save();"
    MK="for(let i=0;i<6;i++)mkTick();"
    async def shop(setup=""):
      await fresh(pg,BASIC+"S.day=6;S.fans=900;S.coins=3000;S.inv=[...byRar('SSR','zhua').slice(0,6),...byRar('SR','zhua').slice(0,6)].map((id,i)=>({id,sh:0,u:i+1}));S.inv.forEach(addAlbum);"+setup)
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("document.querySelectorAll('.intro,.login').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out'}")
      await pg.wait_for_timeout(500)
    # ---------- 擂主登场 + 场地 ----------
    if 'vs' in which:
      await shop()
      await pg.evaluate("""const boss=byRar('SSR','tower')[2];DU.run={D:ARENA_D[1],fl:5,score:820,coins:0,boss};const foe=arenaFoe(5);DU.ctx={arena:1,foe,field:FIELDS.find(f=>f.k==='rage')};window.__cu={def:{n:foe.n,img:foe.img},o:{pay:20}};window.__me=S.inv[0];AU.bgmMode('duel')""")
      async def a(t0):
        await pg.evaluate("__cap('每一层，场地都不一样',150)")
        await at(t0,.25);await pg.evaluate("DU.vs(__cu,__me,()=>{})")
      await scene(pg,'a_vs',a,3.2)
    # ---------- 练习室 ----------
    if 'prac' in which:
      await shop()
      await pg.evaluate("DU.practice()");await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("__cap('练习室：借图鉴里的卡试卡组',1090)")
        await at(t0,.8);await pg.evaluate("document.querySelector('[data-b=\"1\"]').click()")
      await scene(pg,'p_prac',a,2.6)
    # ---------- 每日挑战 ----------
    if 'daily' in which:
      await shop()
      await pg.evaluate("DU.daily()");await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("__cap('每日挑战：所有人打同一组对手',1090)")
      await scene(pg,'d_daily',a,3.0)
    if 'clear' in which:
      await shop()
      await pg.evaluate("DU.daily()");await pg.wait_for_timeout(400);await pg.click('#dyGo');await pg.wait_for_timeout(700);await pg.click('#dpGo');await pg.wait_for_timeout(2500)
      async def a(t0):
        await at(t0,.15);await pg.evaluate("DU.run.fl=5;DU.run.score=1180;DU.B.op.pz=0;DU.dailyEnd(true);__cap('通关送免费补充包',150)")
      await scene(pg,'d_clear',a,2.4)
    # ---------- 行情竞猜 ----------
    if 'quiz' in which:
      await shop(MK)
      await pg.evaluate("UI.sheet('mkt')");await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__toastOk=1;__cap('行情竞猜：明天涨还是跌？',1110)")
        await at(t0,.45);await pg.evaluate("document.querySelector('#txQz').click()")
        await at(t0,1.3);await pg.evaluate("document.querySelector('[data-dir=\"1\"]').click()")
        await at(t0,1.9);await pg.evaluate("document.querySelector('[data-st=\"100\"]').click()")
        await at(t0,2.5);await pg.evaluate("const b=document.querySelectorAll('.xm .xmBtns button');b[b.length-1].click()")
      await scene(pg,'q_quiz',a,3.3)
    if 'reveal' in which:
      await shop(MK)
      await pg.evaluate("""const x=quizToday();const now=mkPrice(x.id);S.quiz={day:S.day-1,id:x.id,sh:mkSh(x.id),dir:1,stake:100,p0:Math.round(now/1.31)};UI.sheet('mkt')""");await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("quizResolve();__cap('猜对拿回 1.9 倍',150)")
      await scene(pg,'q_reveal',a,2.4)
    # ---------- 预约收购 ----------
    if 'fut' in which:
      await shop(MK)
      await pg.evaluate("const x=S.mkt.list.find(q=>q.t==='RSSR');UI.sheet('mkt');UI.txDet(x.id)");await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__toastOk=1;__cap('预约收购：先付定金，锁住今天的价',150)")
        await at(t0,.9);await pg.evaluate("document.querySelector('#tdFut').click()")
      await scene(pg,'f_fut',a,2.7)
    if 'due' in which:
      await shop(MK)
      await pg.evaluate("""const x=S.mkt.list.find(q=>q.t==='RSSR');x.m=1.28;S.fut=[{id:x.id,t:'RSSR',p0:1360,dep:272,due:S.day,d0:S.day-3}];UI.sheet('mkt')""");await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("__toastOk=1;futDue();__cap('三天后，涨的差价都是你的',150)")
        await at(t0,1.9);await pg.evaluate("document.querySelectorAll('.xm .xmBtns button')[0].click()")
      await scene(pg,'f_due',a,2.8)
    if 'title' in which:
      await fresh(pg)
      async def a(t0):
        await at(t0,.7);await pg.click('#tStart')
      await scene(pg,'s2_title',a,2.2)

    if 'duel' in which:
      await fresh(pg,BASIC+"S.day=4;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out'}
       // 找一对克制关系：我的卡打对手弱点能一击击倒
       let pickP=null;const mine=[...byRar('SSR','zhua'),...byRar('SR','zhua')];const theirs=[...byRar('UR','zhua'),...byRar('SR','tower')];
       outer:for(const m of mine){const I=cardInfo(m);const mv=I.moves.map((x,i)=>({x,i})).sort((a,b)=>dmgOf(b.x)-dmgOf(a.x))[0];if(mv.x.fx&&!/伤害|硬币/.test(mv.x.fx)===false)continue;for(const t of theirs){const J=cardInfo(t);if(J.weak===I.ty&&dmgOf(mv.x)*2>=J.hp&&dmgOf(mv.x)<J.hp){pickP={m,t,i:mv.i,cost:mv.x.cost.length};break outer}}}
       window.__pp=pickP;const cu={def:CUST.find(x=>x.k==='mouse')||CUST[2],o:{pay:32}};DU.ctx=null;DU.run=null;DU.team=null;DU.cu=cu;
       const me=[{id:pickP.m,sh:1,u:1},...byRar('SR','zhua').slice(0,3).map((id,i)=>({id,sh:0,u:2+i}))];DU.ctx={field:FIELDS.find(f=>f.k==='weak')};DU.start(me,cu);""")
      await pg.wait_for_timeout(1700)
      await pg.evaluate("""const B=DU.B;B.op.team[0]=mkF({id:__pp.t,sh:0});B.op.a=0;B.turn='me';B.noAtk=false;B.busy=0;B.ending=0;B.me.attached=1;B.me.team[0].en=__pp.cost;B.me.pz=2;B.op.pz=1;B.log='你的回合：能量贴好了';DU.draw();UI.coachOff()""")
      await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("__cap('弱点放大，伤害 ×3！',150)")
        await at(t0,1.0);await pg.evaluate("document.querySelector('#dMv'+__pp.i).click()")
      await scene(pg,'w_weak',a,4.8)
    if 'ex' in which:
      await fresh(pg,BASIC+"S.day=3;S.coins=180;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());const id=byRar('SSR','tower')[3];S.inv.push({id,sh:0,u:777});S.ex={date:today(),day:S.day,buys:[{id,minG:0,who:'收藏家·老王',img:'m6',price:260},{id:byRar('SR','zhua')[4],minG:0,who:'闪卡猎人',img:'ms',price:46},{id:byRar('UR','zhua')[9],minG:0,who:'小学生·豆豆',img:'ck',price:9}],sells:[]};UI.exTab='buy';UI.sheet('ex')""")
      await pg.wait_for_timeout(700)
      await pg.evaluate("S.goals=null")
      async def a(t0):
        await pg.evaluate("__toastOk=1;__cap('稀有卡，收藏家抢着收',1000)")
        await at(t0,.7);await pg.evaluate("document.querySelector('[data-exs=\"0\"]').click()")
      await scene(pg,'s4_ex',a,2.3)
    if 'end' in which:
      await pg.goto(BASE+'promo/end3.html');await pg.wait_for_timeout(300)
      await pg.evaluate(REC_JS)
      await pg.evaluate("document.body.innerHTML=document.body.innerHTML")  # 重新触发动画
      async def a(t0):
        await at(t0,.7);await pg.evaluate("AU.clip('laugh',1,1,0)")
      await scene(pg,'s8_end',a,3.6)
    print('ERR',errs);await b.close()
asyncio.run(main(sys.argv[1:]))
