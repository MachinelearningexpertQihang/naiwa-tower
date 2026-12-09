"""奶蛙卡牌铺：TCG · 30 秒宣传片录制：用脚本驱动真实游戏，按镜头录画面（CDP screencast）+ 游戏声音（MediaRecorder）"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/promo5';os.makedirs(OUT,exist_ok=True)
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
  await pg.goto(BASE+'index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('nwunbox-vol',JSON.stringify({m:0,s:.9}))");await pg.reload();await pg.wait_for_timeout(1800)
  await pg.evaluate(REC_JS);await pg.evaluate("AU.unlock();AU.setVol(0,.9);window.__t0=toast;toast=(...a)=>{if(window.__toastOk)__t0(...a)};S.goals=null;const st=document.createElement('style');st.textContent='#goals{display:none!important}';document.head.appendChild(st)")
  if setup:await pg.evaluate(setup)
async def main(which):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);ctx=await b.new_context(viewport={'width':720,'height':1280},device_scale_factor=1.5);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    BASIC="S.tut=2;S.tutDuelI=1;S.tutDuel=1;S.tutEx=1;S.tutGr=1;S.tutGrR=1;S.login={d:0,claimed:1};S.lastDate=today();save();"

    TAG="""window.__tag=t=>{let e=document.getElementById('pTag');if(!e){e=document.createElement('div');e.id='pTag';document.getElementById('room').appendChild(e);const st=document.createElement('style');st.textContent='#pTag{position:absolute;left:50%;top:470px;z-index:30;transform:translateX(-50%);padding:10px 22px;border-radius:30px;background:rgba(18,16,14,.85);color:#F2D28C;font:900 30px NW Black;white-space:nowrap;box-shadow:inset 0 0 0 2px #B88A2E;pointer-events:none}#pTag.on{animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}';document.head.appendChild(st)}e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}"""
    async def shop(setup="",day=60):
      await fresh(pg,BASIC+f"S.day={day};S.fans=5200;S.coins=8800;"+setup)
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("document.querySelectorAll('.intro,.login,.xm').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out';$('#bubble').classList.remove('on')}")
      await pg.wait_for_timeout(900);await pg.evaluate("L.cust=null;UI.panel()")

    # ---------- 片头 ----------
    if 'intro' in which:
      await pg.goto(BASE+'promo/introA.html');await pg.wait_for_timeout(300);await pg.evaluate(REC_JS)
      await pg.evaluate("document.body.innerHTML=document.body.innerHTML")
      async def a(t0):
        await at(t0,.5);await pg.evaluate("AU.clip&&AU.clip('andi',.9,1,0)")
      await scene(pg,'a_intro',a,2.8)
    # ---------- 签到 ----------
    if 'login' in which:
      await fresh(pg,"S.tut=2;S.tutDuelI=1;S.tutDuel=1;S.tutEx=1;S.day=4;S.streak=3;S.lastDate='2000-1-1';save();")
      await pg.click('#tStart');await pg.wait_for_selector('#lgGo',timeout=8000);await pg.wait_for_timeout(500)
      async def a(t0):
        await pg.evaluate("__cap('<i>09:05</i>先签个到',150)")
        await at(t0,.8);await pg.evaluate("document.querySelector('#lgGo').click()")
      await scene(pg,'a_login',a,2.6)
    # ---------- 第一位客人 ----------
    if 'cust' in which:
      await shop("S.coins=300;",4)
      await pg.evaluate("""newCustomer=()=>{const c=CUST.find(x=>x.k==='kid');const cu={def:c,o:{type:'rar',want:'SR',pay:40},pat:3,patMax:3,tries:0,leaving:0};cu.say='我要一张 SR！我要一张 SR！';return cu}""")
      async def a(t0):
        await pg.evaluate("__cap('<i>09:30</i>第一位客人',150);L.n=0;nextCustomer();setTimeout(()=>UI.cam('wow','欢迎光临！'),700)")
      await scene(pg,'a_cust',a,2.7)
    # ---------- 装修 ----------
    if 'reno' in which:
      await shop("Object.assign(S.up,{sign:3,mic:3,light:3,safe:2,clerk:1});Object.assign(S.deco,{plant:1,lights:1,poster:1,wp1:1,ct1:1,wp7:1,ct6:1,xtree:1,andi:1});S.equip={wall:'wp1',ctr:'ct1'};S.coins=2600;",6)
      async def a(t0):
        await pg.evaluate("__cap('<i>17:00</i>赚了钱，装修一下',150)")
        await at(t0,.7);await pg.evaluate("S.equip={wall:'wp7',ctr:'ct6'};UI.room();UI.confetti(50);SFX.levelup&&SFX.levelup();UI.cam('wow','好看！')")
      await scene(pg,'a_reno',a,2.6)
    # ---------- 下播 ----------
    if 'close' in which:
      await shop("S.coins=1280;",6)
      async def a(t0):
        await pg.evaluate("__cap('<i>22:00</i>下播，今天赚了不少',1080);Object.assign(L,{earned:486,tips:92,hits:6,fans:38,n:L.max});endStream()")
      await scene(pg,'a_close',a,2.8)
    # ---------- 片尾 ----------
    if 'end' in which:
      await pg.goto(BASE+'promo/endA.html');await pg.wait_for_timeout(300);await pg.evaluate(REC_JS)
      await pg.evaluate("document.body.innerHTML=document.body.innerHTML")
      async def a(t0):
        await at(t0,.6);await pg.evaluate("AU.clip('laugh',1,1,0)")
      await scene(pg,'a_end',a,3.4)
    if 'title' in which:
      await fresh(pg)
      async def a(t0):
        await pg.evaluate("__cap('<i>09:00</i>开播！',1060)");await at(t0,.6);await pg.click('#tStart')
      await scene(pg,'a_open',a,2.2)

    if 'squeeze' in which:
      await fresh(pg,BASIC+"S.day=1;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""const ss=byRar('SSR','zhua');const big=ss.find(id=>CARDS[id].n.includes('奶蛙'))||ss[3];rollPack=P=>[...byRar('R','zhua').slice(4,6),byRar('UR','zhua')[7],byRar('UR','zhua')[12]].map((id,i)=>({id,sh:0,u:9000+i})).concat([{id:big,sh:2,u:9100}]);
        if(L.cust)L.cust.o={type:'rar',want:'SR',pay:40};UI.panel()""")
      await pg.wait_for_timeout(1500)
      await pg.evaluate("document.querySelector('.prod[data-pack=basic]').click()");await pg.wait_for_timeout(900)
      r=await pg.evaluate("(()=>{const r=document.querySelector('#tp').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");y=r[1]+r[3]*.13
      await pg.mouse.move(r[0]+10,y);await pg.mouse.down()
      for i in range(10):await pg.mouse.move(r[0]+10+i*(r[2]-20)/9,y);await pg.wait_for_timeout(15)
      await pg.mouse.up();await pg.wait_for_timeout(1200)
      for i in range(8):
        await pg.mouse.click(360,420);await pg.wait_for_timeout(260)
      await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('<i>10:00</i>帮客人拆包……',150);UI.cam('wow','来了来了！')")
        await at(t0,.55);await pg.evaluate("(()=>{const e=document.querySelector('#play .rv.sq');const r=e.getBoundingClientRect();__drag(r.x+r.width/2,r.y+r.height*.85,0,-330,1250)})()")
        await at(t0,1.75);await pg.evaluate("__cap('')")
      await scene(pg,'a_pack',a,3.2)
    if 'title' in which:
      await fresh(pg)
      async def a(t0):
        await at(t0,.7);await pg.click('#tStart')
      await scene(pg,'s2_title',a,2.2)

    if 'mkt' in which:
      await fresh(pg,BASIC+"S.day=6;S.coins=5000;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());const st=document.createElement('style');st.textContent='.tx{animation:none!important}';document.head.appendChild(st);for(let i=0;i<8;i++)mkTick();mkTick(true);UI.txSeg='up';UI.sheet('mkt')""")
      await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('<i>12:00</i>午休，看看行情',1110)")
        for k in range(6):
          await at(t0,.45+k*.5);await pg.evaluate("mkTick(%s);UI.sheet('mkt');SFX.tick&&SFX.tick()"%("true" if k==2 else "false"))
      await scene(pg,'a_mkt',a,3.6)
    if 'duel' in which:
      await fresh(pg,BASIC+"S.day=4;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out'}
       // 找一对克制关系：我的卡打对手弱点能一击击倒
       let pickP=null;const mine=[...byRar('SSR','zhua'),...byRar('SR','zhua')];const theirs=[...byRar('UR','zhua'),...byRar('SR','tower')];
       outer:for(const m of mine){const I=cardInfo(m);const mv=I.moves.map((x,i)=>({x,i})).sort((a,b)=>dmgOf(b.x)-dmgOf(a.x))[0];if(mv.x.fx&&!/伤害|硬币/.test(mv.x.fx)===false)continue;for(const t of theirs){const J=cardInfo(t);if(J.weak===I.ty&&dmgOf(mv.x)*2>=J.hp&&dmgOf(mv.x)<J.hp){pickP={m,t,i:mv.i,cost:mv.x.cost.length};break outer}}}
       window.__pp=pickP;const cu={def:CUST.find(x=>x.k==='mouse')||CUST[2],o:{pay:32}};DU.ctx=null;DU.run=null;DU.team=null;DU.cu=cu;
       const me=[{id:pickP.m,sh:1,u:1},...byRar('SR','zhua').slice(0,3).map((id,i)=>({id,sh:0,u:2+i}))];DU.start(me,cu);""")
      await pg.wait_for_timeout(1700)
      await pg.evaluate("""const B=DU.B;B.op.team[0]=mkF({id:__pp.t,sh:0});B.op.a=0;B.turn='me';B.noAtk=false;B.busy=0;B.ending=0;B.me.attached=1;B.me.team[0].en=__pp.cost;B.me.pz=2;B.op.pz=1;B.log='你的回合：能量贴好了';DU.draw();UI.coachOff()""")
      await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("__cap('<i>14:00</i>有客人来挑战',150)")
        await at(t0,1.0);await pg.evaluate("document.querySelector('#dMv'+__pp.i).click()")
      await scene(pg,'a_duel',a,4.8)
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
      await pg.goto(BASE+'promo/end2.html');await pg.wait_for_timeout(300)
      await pg.evaluate(REC_JS)
      await pg.evaluate("document.body.innerHTML=document.body.innerHTML")  # 重新触发动画
      async def a(t0):
        await at(t0,.7);await pg.evaluate("AU.clip('laugh',1,1,0)")
      await scene(pg,'s8_end',a,3.6)
    if 'reg' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};")
      async def a(t0):
        await pg.evaluate("regStory(CUST.find(c=>c.k==='elder'),4);__cap('<i>20:00</i>老朋友来聊天',150)")
      await scene(pg,'a_reg',a,2.6)
    print('ERR',errs);await b.close()
asyncio.run(main(sys.argv[1:]))
