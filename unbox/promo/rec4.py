"""奶蛙卡牌铺：TCG · 30 秒宣传片录制：用脚本驱动真实游戏，按镜头录画面（CDP screencast）+ 游戏声音（MediaRecorder）"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/promo4';os.makedirs(OUT,exist_ok=True)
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

    TAG="""window.__tag=t=>{let e=document.getElementById('pTag');if(!e){e=document.createElement('div');e.id='pTag';document.getElementById('room').appendChild(e);const st=document.createElement('style');st.textContent='#pTag{position:absolute;left:50%;top:470px;z-index:30;transform:translateX(-50%);padding:10px 22px;border-radius:30px;background:rgba(18,16,14,.85);color:#F2D28C;font:900 30px NW Black;white-space:nowrap;box-shadow:inset 0 0 0 2px #B88A2E;pointer-events:none}#pTag.on{animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}';document.head.appendChild(st)}e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}"""
    async def shop(setup="",day=60):
      await fresh(pg,BASIC+f"S.day={day};S.fans=5200;S.coins=8800;"+setup)
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("document.querySelectorAll('.intro,.login,.xm').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out';$('#bubble').classList.remove('on')}")
      await pg.wait_for_timeout(900);await pg.evaluate("L.cust=null;UI.panel()")
    # ---------- 开场：小摊变旗舰店 ----------
    if 'stall' in which:
      await shop("S.fans=0;",1)
      await pg.evaluate("""window.__stage=(n,fl)=>{let e=document.getElementById('pStage');if(!e){e=document.createElement('div');e.id='pStage';document.getElementById('room').appendChild(e);const st=document.createElement('style');st.textContent='#pStage{position:absolute;left:0;right:0;top:300px;z-index:30;text-align:center;pointer-events:none}#pStage small{display:block;font:900 18px NW Black;letter-spacing:8px;color:#F2D28C;text-shadow:0 2px 6px rgba(0,0,0,.8)}#pStage b{display:inline-block;margin-top:10px;padding:10px 26px;border-radius:6px;background:rgba(18,16,14,.82);color:#fff;font:900 54px/1.1 NW Black;letter-spacing:4px;box-shadow:inset 0 0 0 2px #B88A2E}#pStage.on b{animation:capIn .4s cubic-bezier(.2,1.5,.4,1)}';document.head.appendChild(st)}
        e.innerHTML='<small>'+(fl?'店 铺 升 级':'一 开 始')+'</small><b>'+n+'</b>';e.className='';void e.offsetWidth;e.className='on';if(fl){const f=document.createElement('div');f.className='flash';document.getElementById('room').appendChild(f);setTimeout(()=>f.remove(),900);SFX.levelup()}}""")
      async def a(t0):
        await pg.evaluate("__cap('第 1 天，还是个路边小摊',150);__stage('路边小摊',0)")
        await at(t0,1.5);await pg.evaluate("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};UI.room();UI.panel();__cap('第 60 天',150);__stage('奶蛙旗舰店',1);UI.confetti(80);dmBurst('reno',5)")
      await scene(pg,'k_stall',a,3.1)
    # ---------- 换墙纸柜台 ----------
    if 'walls' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};")
      await pg.evaluate(TAG)
      async def a(t0):
        await pg.evaluate("__cap('墙纸、柜台，一键换风格',150)")
        for k,(w,c,n) in enumerate([('wp3','ct3','夜空墙 · 金边黑檀柜台'),('wp4','ct4','奶蛙之塔石砖 · 推币机柜台'),('wp5','ct5','数字门墙 · 绿绒牌桌'),('wp6','ct2','娃娃机条纹 · 大理石柜台'),('wp7','ct6','雪夜窗景 · 圣诞花环')]):
          await at(t0,.3+k*1.1);await pg.evaluate(f"S.equip={{wall:'{w}',ctr:'{c}'}};UI.room();__tag('{n}');SFX.pop&&SFX.pop()")
      await scene(pg,'k_walls',a,5.9)
    # ---------- 前作彩蛋 ----------
    if 'eggs' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};S.equip={wall:'wp4',ctr:'ct4'};")
      async def a(t0):
        await pg.evaluate("__cap('前作彩蛋：小安迪、大奖灯',150)")
        await at(t0,.6);await pg.evaluate("document.querySelector('.d-andi').click()")
        await at(t0,1.5);await pg.evaluate("UI.beacon()")
        await at(t0,2.6);await pg.evaluate("document.querySelector('.d-andi').click()")
      await scene(pg,'k_eggs',a,3.5)
    # ---------- 前作客人 ----------
    if 'guest' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};S.equip={wall:'wp4',ctr:'ct4'};")
      await pg.evaluate("""newCustomer=()=>{const G=GUESTS.find(x=>x.k==='g_andi');const cu={def:G,o:{type:'rar',want:'SR',pay:62},pat:4,patMax:4,tries:0,leaving:0};cu.say=G.seen;return cu}""")
      async def a(t0):
        await pg.evaluate("__cap('摆上前作装修，老朋友会来',150);L.n=1;nextCustomer()")
      await scene(pg,'k_guest',a,2.8)
    # ---------- 熟客 ----------
    if 'reg' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};")
      async def a(t0):
        await pg.evaluate("regStory(CUST.find(c=>c.k==='elder'),4);__cap('常客有好感，也有故事',150)")
      await scene(pg,'k_reg',a,2.6)
    # ---------- 粉丝涨，解锁卡包 ----------
    if 'fans' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};S.fans=0;")
      async def a(t0):
        await pg.evaluate("__cap('粉丝越多，解锁越多卡包',150)")
        for k,f in enumerate([120,260,520,1200,3200,5400]):
          await at(t0,.3+k*.42);await pg.evaluate(f"S.fans={f};UI.top();UI.panel();SFX.coin()")
      await scene(pg,'k_fans',a,3.1)
    # ---------- 镇店之宝 ----------
    if 'cab' in which:
      await shop("Object.assign(S.up,{sign:4,mic:5,light:5,safe:4,clerk:2});Object.assign(S.deco,{plant:1,lights:1,poster:1,lucky:1,wp1:1,ct1:1,wp3:1,ct3:1,wp4:1,ct4:1,wp5:1,ct5:1,wp7:1,ct6:1,egZhua:1,egPush:1,egGate:1,egPoker:1,egTower:1,andi:1,beacon:1,xtree:1});S.equip={wall:'wp3',ctr:'ct3'};S.equip={wall:'wp3',ctr:'ct3'};S.inv=[...byRar('SSR','zhua').slice(2,6).map((id,i)=>({id,sh:i%2?2:1,u:500+i})),...byRar('SSR','tower').slice(0,3).map((id,i)=>({id,sh:2,u:600+i}))];")
      await pg.evaluate("UI.room()")
      async def a(t0):
        await pg.evaluate("document.querySelectorAll('#dm,#gifts').forEach(e=>e.style.display='none');__cap('镇店之宝：把最好的卡摆出来',150);const r=document.getElementById('room');r.style.transition='transform 1.1s cubic-bezier(.3,0,.2,1)';r.style.transformOrigin='130px 420px'")
        await at(t0,.25);await pg.evaluate("document.getElementById('room').style.transform='scale(1.75)'")
      await scene(pg,'k_cab',a,2.7)
    # ---------- 图鉴 ----------
    if 'album' in which:
      await shop("")
      await pg.evaluate("""const ids=CARD_IDS.filter(id=>CARDS[id].set==='zhua').sort((a,b)=>SETNO[a][0]-SETNO[b][0]);ids.forEach((id,i)=>{if(i<30)S.album[id]={n:1,sh:i%5===2?1:0,rb:i%7===3?1:0,bw:i%6===1?1:0}});UI.albSet='zhua';UI.albPg=0;UI.sheet('album')""")
      await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('394 张卡，慢慢集齐',1080)")
        await at(t0,1.2);await pg.evaluate("document.querySelector('.bdNav [data-pg=\"1\"]').click()")
      await scene(pg,'k_album',a,2.7)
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
    if 'end' in which:
      await pg.goto(BASE+'promo/end4.html');await pg.wait_for_timeout(300)
      await pg.evaluate(REC_JS)
      await pg.evaluate("document.body.innerHTML=document.body.innerHTML")  # 重新触发动画
      async def a(t0):
        await at(t0,.7);await pg.evaluate("AU.clip('laugh',1,1,0)")
      await scene(pg,'s8_end',a,3.6)
    print('ERR',errs);await b.close()
asyncio.run(main(sys.argv[1:]))
