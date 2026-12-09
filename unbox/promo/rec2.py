"""奶蛙卡牌铺：TCG · 30 秒宣传片录制：用脚本驱动真实游戏，按镜头录画面（CDP screencast）+ 游戏声音（MediaRecorder）"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/promo2';os.makedirs(OUT,exist_ok=True)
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
        await pg.evaluate("__cap('彩虹 SSR，你敢搓吗？',575)")
        await at(t0,.55);await pg.evaluate("(()=>{const e=document.querySelector('#play .rv.sq');const r=e.getBoundingClientRect();__drag(r.x+r.width/2,r.y+r.height*.85,0,-330,1250)})()")
        await at(t0,1.75);await pg.evaluate("__cap('')")
      await scene(pg,'s1_squeeze',a,3.2)
    if 'title' in which:
      await fresh(pg)
      async def a(t0):
        await at(t0,.7);await pg.click('#tStart')
      await scene(pg,'s2_title',a,2.2)

    # ---------- 收集：同一只奶蛙，几种卡面 ----------
    if 'variants' in which:
      await fresh(pg,BASIC+"S.day=4;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());const st=document.createElement('style');st.textContent=`#vW{position:absolute;inset:0;z-index:90;background:radial-gradient(ellipse at 50% 40%,#3A2E44,#141018 75%)}
       #vW .c{position:absolute;transform:translate(-50%,-50%) scale(.2);opacity:0;transition:transform .5s cubic-bezier(.2,1.5,.4,1),opacity .2s}#vW .c.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
       #vW .c small{display:block;margin-top:10px;text-align:center;font:900 22px 'NW Black';color:#F3EFE7;letter-spacing:2px}#vW .c .pc{box-shadow:0 18px 34px rgba(0,0,0,.6)}`;document.head.appendChild(st);
       const ss=byRar('SSR','zhua');const big=ss.find(id=>CARDS[id].n.includes('奶蛙'))||ss[3];const r=byRar('R','zhua')[3],u=byRar('UR','zhua')[6];
       const d=document.createElement('div');d.id='vW';const L=[[big,'SSR','SSR',150,520,.6],[big,'FSSR','闪卡SSR',360,520,.6],[big,'RSSR','彩虹SSR',570,520,.6],[r,'BR','黑白R',250,930,.5],[u,'BUR','黑白UR',470,930,.5]];
       d.innerHTML=L.map(([id,t,n,x,y,z])=>`<div class="c" style="left:${x}px;top:${y}px"><div style="zoom:${z}">${cardHTML(id,t)}</div><small>${n}</small></div>`).join('');document.getElementById('stage').appendChild(d);window.__vt=L.map(x=>x[1])""")
      await pg.wait_for_timeout(500)
      async def a(t0):
        await pg.evaluate("__cap('同一只奶蛙，三种卡面',140)")
        for k,t in enumerate([.3,.75,1.2]):
          await at(t0,t);await pg.evaluate(f"document.querySelectorAll('#vW .c')[{k}].classList.add('on');SFX.reveal(__vt[{k}])")
        await at(t0,2.0);await pg.evaluate("__cap('R 卡也有隐藏的黑白款',140)")
        for k,t in enumerate([2.2,2.5]):
          await at(t0,t);await pg.evaluate(f"document.querySelectorAll('#vW .c')[{k+3}].classList.add('on');SFX.reveal(__vt[{k+3}])")
      await scene(pg,'v_variants',a,3.9)
    # ---------- 收集：图鉴 ----------
    if 'album' in which:
      await fresh(pg,BASIC+"S.day=5;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());const ids=CARD_IDS.filter(id=>CARDS[id].set==='zhua').sort((a,b)=>SETNO[a][0]-SETNO[b][0]);ids.forEach((id,i)=>{if(i<9||i%3!==0)S.album[id]={n:1,sh:i%11===4?1:0,rb:i%17===6?1:0,bw:i%13===2?1:0}});S.rewards['pgzhua0']=1;UI.albSet='zhua';UI.albPg=1;UI.sheet('album')""")
      await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('394 张卡，集齐它们',1080)")
        await at(t0,.5);await pg.evaluate("document.querySelector('.bdNav [data-pg=\"-1\"]').click()")
        await at(t0,1.6);await pg.evaluate("document.querySelector('.bdNav [data-pg=\"1\"]').click()")
      await scene(pg,'a_album',a,3.1)
    # ---------- 战斗：擂台 ----------
    if 'arena' in which:
      await fresh(pg,BASIC+"S.day=6;S.fans=900;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("document.querySelectorAll('.intro').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out'}")
      await pg.wait_for_timeout(600)
      async def a(t0):
        await pg.evaluate("DU.lobby();__cap('无尽擂台，冲上擂台榜',1110)")
      await scene(pg,'r_arena',a,2.8)
    # ---------- 交易：行情大屏 ----------
    if 'mkt' in which:
      await fresh(pg,BASIC+"S.day=6;S.coins=5000;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());const st=document.createElement('style');st.textContent='.tx{animation:none!important}';document.head.appendChild(st);for(let i=0;i<8;i++)mkTick();mkTick(true);UI.txSeg='up';UI.sheet('mkt')""")
      await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('卡价像股票一样涨跌',1110)")
        for k in range(6):
          await at(t0,.45+k*.5);await pg.evaluate("mkTick(%s);UI.sheet('mkt');SFX.tick&&SFX.tick()"%("true" if k==2 else "false"))
      await scene(pg,'m_mkt',a,3.6)
    # ---------- 交易：彩虹卡低买高卖 ----------
    if 'buy' in which:
      await fresh(pg,BASIC+"S.day=6;S.coins=6000;")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("""document.querySelectorAll('.intro').forEach(x=>x.remove());for(let i=0;i<6;i++)mkTick();const x=S.mkt.list.find(q=>q.t==='RSSR');x.m=1.02;x.o=1.0;x.h=x.h.slice(0,20).map((v,i)=>.85+.05*Math.sin(i/2)+i*.004);x.h.push(1.02);window.__x=x;UI.sheet('mkt');UI.txDet(x.id)""")
      await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__toastOk=1;__cap('彩虹卡，低买高卖',150)")
        await at(t0,.7);await pg.evaluate("document.querySelector('#tdBuy').click()")
        await at(t0,1.6);await pg.evaluate("const x=__x;[1.14,1.27,1.42].forEach(v=>{x.m=v;x.h.push(v);x.h.length>30&&x.h.shift()});UI.txDet(x.id);SFX.cheer&&SFX.cheer();dmSay&&dmSay('涨疯了！！')")
        await at(t0,2.5);await pg.evaluate("document.querySelector('#tdSell').click()")
      await scene(pg,'b_buy',a,3.6)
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
        await pg.evaluate("__cap('和客人卡牌对战，一招击倒',150)")
        await at(t0,1.0);await pg.evaluate("document.querySelector('#dMv'+__pp.i).click()")
      await scene(pg,'s7_duel',a,4.8)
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
    print('ERR',errs);await b.close()
asyncio.run(main(sys.argv[1:]))
