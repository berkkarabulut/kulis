# Bölüm 2'yi baz alan 3 videonun gerçek site ekranları (demo modu, koyu tema, 390x844 @3x).
# Kullanım: python3 ekran.py v1|v2|v3   (site http://localhost:8765'te açık olmalı)
import asyncio,json,sys,os,datetime
from playwright.async_api import async_playwright
V=sys.argv[1];OUT=f"/tmp/b2/{V}";os.makedirs(OUT,exist_ok=True)
HIDE="""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none')}"""
def ts(h,m,gun=0):
  d=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).replace(hour=h,minute=m,second=0,microsecond=0)+datetime.timedelta(days=gun)
  return int(d.timestamp()*1000)
MAN=[];N=[0]
async def shot(pg,kind,**kw):
  f=f"{OUT}/f{N[0]:03d}.jpg";N[0]+=1
  await pg.screenshot(path=f,type='jpeg',quality=90);MAN.append({"f":os.path.basename(f),"k":kind,**kw});return f
async def rect(pg,sel):
  return await pg.evaluate(f"()=>{{const e=document.querySelector('{sel}');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}}")
async def kutu(pg,sel=None,metin=None):
  return await pg.evaluate("""([sel,m])=>{let e=null;if(sel)e=document.querySelector(sel);else{const a=[...document.querySelectorAll('body *')].filter(x=>x.offsetParent&&x.textContent.trim().startsWith(m));e=a[a.length-1];
      for(let i=0;i<3&&e&&e.parentElement;i++){const p=e.parentElement;if(p.getBoundingClientRect().height<170)e=p;else break}}
    if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}""",[sel,metin])
async def chat_steps(pg,steps):
  # steps: ("me",metin,ts) | ("them",metin,ts,[yazıyor kesik]) | ("seen",ts) | ("js",kod,etiket)
  for s in steps:
    if s[0]=="me":
      t=s[1]
      for k in range(1,len(t)+1):
        await pg.evaluate("(v)=>{const i=document.querySelector('#mIn');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));const g=document.querySelector('#mGo');if(g)g.disabled=!v.trim()}",t[:k])
        await shot(pg,"yaz",ch=k)
      go=await rect(pg,'#mGo')
      await pg.evaluate("([t,ts])=>{const c=state.chats[openIdx];c.msgs.push({me:true,t,ts});drawChat();const i=document.querySelector('#mIn');if(i){i.value='';const g=document.querySelector('#mGo');if(g)g.disabled=true}}",[t,s[2]]);await pg.wait_for_timeout(120)
      await shot(pg,"gonder",go=go)
    elif s[0]=="them":
      for _ in range(s[3] if len(s)>3 else 1):
        await pg.evaluate("()=>{const c=state.chats[openIdx];c.typing=true;drawChat()}");await pg.wait_for_timeout(120)
        await shot(pg,"yaziyor")
        await pg.evaluate("()=>{const c=state.chats[openIdx];c.typing=false;drawChat()}");await pg.wait_for_timeout(80)
        await shot(pg,"durdu")
      await pg.evaluate("([t,ts])=>{const c=state.chats[openIdx];c.typing=false;c.msgs.push({me:false,t,ts});c.seenO=ts;drawChat()}",[s[1],s[2]]);await pg.wait_for_timeout(120)
      bb=await pg.evaluate("()=>{const a=[...document.querySelectorAll('#msgs .m.them')];const r=a[a.length-1].getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
      await shot(pg,"geldi",bb=bb,t=s[1])
    elif s[0]=="ikisi":
      t=s[1]
      for k in range(1,len(t)+1):
        await pg.evaluate("(v)=>{const i=document.querySelector('#mIn');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));const g=document.querySelector('#mGo');if(g)g.disabled=!v.trim()}",t[:k])
        await shot(pg,"yaz",ch=k)
      go=await rect(pg,'#mGo')
      await pg.evaluate("([t,u,ts])=>{const c=state.chats[openIdx];c.msgs.push({me:true,t,ts});c.msgs.push({me:false,t:u,ts:ts+1000});c.seenO=ts+2000;drawChat();const i=document.querySelector('#mIn');if(i){i.value='';document.querySelector('#mGo').disabled=true}}",[t,s[3],s[2]]);await pg.wait_for_timeout(150)
      await shot(pg,"ikisi",go=go)
    elif s[0]=="seen":
      await pg.evaluate("(ts)=>{const c=state.chats[openIdx];c.seenO=ts;drawChat()}",s[1]);await pg.wait_for_timeout(120)
      await shot(pg,"goruldu")
    elif s[0]=="js":
      await pg.evaluate(s[1]);await pg.wait_for_timeout(300);await pg.evaluate(HIDE)
      await shot(pg,s[2])

async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',timezone_id='Europe/Istanbul',service_workers='block',is_mobile=True,has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu');localStorage.setItem('kulis_cerez','0');localStorage.setItem('arcana_consent','no')}catch(e){}")
    pg=await ctx.new_page()
    err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(1800)
    await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg.evaluate("""()=>{state.me={n:"ayisigi",c:COLORS[4]||COLORS[0],s:signOf(5,5),g:"Kadın",age:"25-29",bio:"",b:{d:14,m:8,y:1998},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();
      state.chats=[];state.requests=[];
      mesajOkunduMu=function(c,ts){return !!(c&&c.seenO&&ts&&c.seenO>=ts)};}""")
    await pg.wait_for_timeout(1000)
    await pg.add_style_tag(content="textarea,input{caret-color:transparent!important} .toast,#toast,.ipb,.ipucu,.g-ipucu,.sohbet-ipucu{display:none!important} .typing i{animation:none!important;opacity:.85}")
    if V=="v1":
      MET="Her gece aynı şarkıyı dinlemeden uyuyamıyorum. Hangisi olduğunu kimse bilmiyor."
      await pg.evaluate("""(t)=>{state.myPosts.unshift({id:"mk1",u:"me",cat:"kimse",t,ago:"3 dk",r:{bende:38,saril:21,yok:2},cm:[
        {u:"mavimerdiven",t:"söyleme tahmin edicem",ago:"şimdi"}],today:true,day:dayKey(),ts:Date.now()-3*6e4});render();showPost("mk1")}""",MET)
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"yorum",kutu=await kutu(pg,metin=MET[:24]))
      await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(500)
      await pg.evaluate("""([t,ts])=>{state.requests=[{u:"mavimerdiven",first:"3 tahmin hakkım olsun. bilirsem sen de bana bi şarkı önericen",from:t,ts}];render();showIstekler()}""",[MET,ts(1,49)])
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"istek_liste",tap=await rect(pg,'.istek-li'))
      await pg.evaluate("()=>istekAc(state.requests[0])");await pg.wait_for_timeout(900);await pg.evaluate(HIDE)
      await shot(pg,"istek_ac",tap=await rect(pg,'#istekKabul'))
      await pg.evaluate("()=>document.querySelector('#istekKabul').click()");await pg.wait_for_timeout(1200)
      await pg.evaluate(f"()=>{{const c=state.chats[openIdx];c.msgs.forEach(m=>m.ts={ts(1,49)});drawChat()}}");await pg.evaluate(HIDE);await shot(pg,"sohbet",kutu=await kutu(pg,".origin"))
      await chat_steps(pg,[("me","bilemezsin ki 😄",ts(1,50)),("them","yabancı bi şarkı",ts(1,50),1),
        ("me","yok",ts(1,51)),("them","hmm içinde yağmur geçiyo",ts(1,51),1),
        ("me","ısınıyosun",ts(1,52)),("seen",ts(1,52)),("them","tamam son hakkım. bunu bildiysem kahve senden",ts(1,53),2)])
    elif V=="v2":
      MET="Her gece 3 gibi balkona çıkıp çay içiyorum. Herkes uyuyor, bir tek ben uyanığım."
      await pg.evaluate("""(t)=>{showMatch({u:"mavimerdiven",t})}""",MET)
      await pg.wait_for_timeout(1500);await pg.evaluate("()=>document.querySelectorAll('.m-kalpler i').forEach(i=>{i.style.animation='none';i.style.opacity='.3';i.style.top=(20+Math.random()*60)+'%'})")
      await shot(pg,"eslesti",tap=await rect(pg,'#mGo1'))
      await pg.evaluate("""([t,ts])=>{document.querySelectorAll('.match-scrim').forEach(x=>x.remove());state.chats=[{u:"mavimerdiven",from:t,match:true,msgs:[],status:"open",unread:false}];openChat(0)}""",[MET,ts(3,4)])
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"sohbet",kutu=await kutu(pg,".origin"))
      await chat_steps(pg,[("me","sen de mi balkondasın şu an",ts(3,4)),("them","evet çay bile demledim 😅",ts(3,5),1),
        ("me","hangi şehirdesin",ts(3,5)),("them","söylemesem olur mu",ts(3,6),1),("them","sen de söyleme böyle daha güzel",ts(3,6),1),
        ("me","tamam anlaştık",ts(3,7)),("seen",ts(3,7)),("them","bi gökyüzüne baksana",ts(3,8),1),
        ("ikisi","kayan yıldız!!",ts(3,9),"kayan yıldız gördün mü")])
    elif V=="v3":
      MET="Her akşam saat 10 gibi cama çıkıp sokağa bakıyorum. Günü öyle bitiriyorum, kimse bilmiyor."
      gun=[("them","itirafını okudum ben de her akşam 10 gibi camdayım 😄",ts(22,10,-6)),("me","cidden mi",ts(22,12,-6)),("them","yarın 22.10 bak bakalım",ts(22,13,-6)),
           ("me","baktım 😄",ts(22,10,-5)),("them","bizde yağmur var bugün",ts(22,11,-5)),
           ("them","günün nasıldı",ts(22,10,-3)),("me","berbattı ama 22.10'u bekledim",ts(22,14,-3)),
           ("me","bi haftadır aynı saatte yazıyoruz farkında mısın",ts(22,10,-1)),("them","farkındayım hiç kaçırmadım ki",ts(22,11,-1))]
      await pg.evaluate("""(t)=>{state.chats=[{u:"mavimerdiven",from:t,msgs:[],status:"open",unread:false}];openChat(0)}""",MET)
      await pg.wait_for_timeout(800)
      for i,(w,m,t) in enumerate(gun):
        await pg.evaluate("([w,t,ts])=>{const c=state.chats[openIdx];c.msgs.push({me:w==='me',t,ts});c.seenO=ts;drawChat()}",[w,m,t]);await pg.wait_for_timeout(120);await pg.evaluate(HIDE)
        await shot(pg,"gece",i=i,kutu=await kutu(pg,".origin"))
      await chat_steps(pg,[("them","perdeyi açalım mı artık",ts(22,10),1)])
      # gerçek perde isteği kartı (sitede canlıdaki markup'ın aynısı)
      await pg.evaluate("""()=>{const c=state.chats[openIdx];const box=document.querySelector('#msgs');const d=document.createElement('div');d.innerHTML=`<div class="perde-req"><div class="pr-t">${PERDE_IC} Perde isteği</div><div><b>mavimerdiven</b> seninle perdeyi açmak istiyor</div><small>Kabul edersen birbirinizin gerçek fotoğrafını görürsünüz.</small><div class="pr-b"><button class="btn line sm" id="prNo">Şimdi değil</button><button class="btn gold sm" id="prOk">Kabul et</button></div></div>`;box.appendChild(d.firstChild);box.scrollTop=box.scrollHeight;
        const h=document.querySelector('.chat-h');if(h&&!h.querySelector('.pd-pill')){const b=document.createElement('span');b.innerHTML=`<button class="pd-pill onda" id="pdB">${PERDE_IC}<span>Perde isteği</span></button>`;h.insertBefore(b.firstChild,h.querySelector('#cRep'))}}""")
      await pg.wait_for_timeout(300);await shot(pg,"perde",ok=await rect(pg,'#prOk'),no=await rect(pg,'#prNo'))
    json.dump(MAN,open(f"{OUT}/man.json","w"),ensure_ascii=False)
    print(V,len(MAN),"kare",err[:3])
    await b.close()
asyncio.run(main())
