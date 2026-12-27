import asyncio,sys
from cek import *
KISI="mavimerdiven"
async def sohbet(v,msgs,ek=""):
    await v.js("""([m,ek])=>{REMOTE=true;U.mavimerdiven.photo='preset:e2';U.mavimerdiven.av='preset:e2';const n=Date.now();state.chats=[{id:'c1',u:'mavimerdiven',status:'open',match:true,from:null,unread:false,seenO:n,msgs:m.map((x,i)=>({me:x[0],t:x[1],ts:n-(m.length-i)*6e4}))}];state.tab='mesajlar';render();openChat(0)}""",[msgs,ek])
async def ekle(v,ben,m):
    await v.js("([b,t])=>{state.chats[0].msgs.push({me:b,t,ts:Date.now()});state.chats[0].seenO=Date.now();drawChat()}",[ben,m])

async def itiraf(p):
    v=V('itiraf');await v.ac(p)
    await v.js("()=>{REMOTE=true;KDB.isTest=false;state.myPosts=[];ITK.uid='me0';ITK.durum=false;render();scrollTo(0,210)}")
    v.yazi("",'Neden <em>mesaj</em><br>atamıyorum?');v.kamera(40,1.0);await v.kare();v.bekle(1.7)
    v.bekle(.3);await v.vurgu('article.it [data-dm]',1.1,0,3);v.bekle(.7);await v.dokun("article.it [data-dm]",0);await v.kare(.18,500)
    v.kamera(270,1.0);v.bekle(2.3)
    v.yazi("1",'Önce bir <em>itiraf</em><br>yazman gerekiyor');v.bekle(1.5);await v.dokun("#itkYaz");await v.kare(.2,700)
    await v.js("()=>{const t=document.querySelector('#cfIn');t.blur()}");v.kamera(60,1.0);await v.kare(.1);v.bekle(.5)
    v.yazi("2",'Bir cümle<br>bile <em>yeter</em>');v.bekle(.5)
    y=await v.orta("#cfIn");v.kamera(max(0,y[1]-215),1.0);v.bekle(.5)
    M="Herkes beni çok konuşkan sanıyor. Aslında eve gelince günlerce susabilirim.";await v.yaz("#cfIn",M);v.bekle(.7)
    v.yazi("3",'Gerçek adın<br><em>görünmez</em>');await v.vurgu('#sheet p.muted',2.2,0,6);v.bekle(2.5)
    y=await v.orta("#cfGo");v.kamera(max(0,y[1]-460),1.0);v.bekle(.7);await v.dokun("#cfGo",tikla=False)
    await v.js("""(m)=>{ITK.durum=true;closeSheet();state.myPosts=[{id:'mk1',u:'me',cat:'kimse',t:m,ago:'şimdi',r:{bende:0,saril:0,yok:0},cm:[],today:true,day:dayKey(),ts:Date.now()}];state.tab='akis';state.sort='yeni';render();scrollTo(0,150)}""",M)
    await v.kare(.3,700);v.kamera(60,1.0);v.yazi("4",'Artık sen de<br><em>yazabilirsin</em>');v.bekle(2.0)
    await v.js("()=>{state.sort='populer';render();scrollTo(0,210)}")
    await v.js("""()=>{const n=Date.now();state.chats=[{id:'c1',u:'mavimerdiven',status:'open',match:false,from:null,unread:false,seenO:n+9e9,msgs:[]}];openChat(0)}""");await v.kare(.35,700)
    v.kamera(290,1.0);v.bekle(.5);await v.yaz("#mIn","Yazdığın itirafı okudum, ben de öyleyim",.045);v.bekle(.3)
    await v.dokun("#mGo",tikla=False);await v.js("()=>{document.querySelector('#mIn').value=''}");await ekle(v,True,"Yazdığın itirafı okudum, ben de öyleyim");await v.kare(.12,400);v.kamera(60,1.0);v.bekle(2.0)
    await v.bitir()

async def eslesme(p):
    v=V('eslesme');await v.ac(p)
    await v.js("()=>{U.mavimerdiven.photo='preset:e2';LIKED_ME.clear&&LIKED_ME.clear();LIKED_ME.add('mavimerdiven');state.myPosts=[{id:'mk1',u:'me',cat:'kimse',t:'Mesaj yazıp silmekte üstüme yok.',ago:'dün',r:{bende:0,saril:0,yok:0},cm:[],ts:Date.now()-9e7}];sw.front=null}")
    await v.js("()=>{state.tab='kesfet';render();scrollTo(0,0)}");await v.p.wait_for_timeout(500)
    ilk=await v.js("()=>swipePool().map(c=>c.u)");print(ilk)
    bas=[u for u in ilk if u!=KISI][0]
    await v.js("(u)=>{sw.front=u;vEsles();}",bas)
    v.yazi("",'İtirafını sevdiğin<br>biriyle <em>tanış</em>')
    await v.js("()=>{state.tab='akis';render();scrollTo(0,0)}");v.kamera(256,1.0);await v.kare(0,500);v.bekle(1.5);await v.dokun('.nb[data-tab=kesfet]',tikla=False)
    await v.js("(u)=>{state.tab='kesfet';render();sw.front=u;vEsles();const d=document.querySelector('#deck');scrollTo(0,0)}",bas);await v.kare(.25,600)
    y=await v.orta("#deck");v.kamera(max(0,y[1]-300),1.0);v.bekle(1.0)
    async def kaydir(yon):
        c=await v.orta("#swTop");v.tap.append([round(v.t,3),c[0],c[1]+40,yon*150]);v.bekle(.35)
        N=20
        for i in range(1,N+1):
            e=i/N;e=e*e*(3-2*e);d=yon*150*e
            await v.js("([d])=>{const el=document.querySelector('#swTop');el.classList.add('drag');el.style.transform=`translate(${d}px,0) rotate(${d/16}deg)`;el.style.setProperty(d>0?'--yes':'--no',Math.min(1,Math.abs(d)/110))}",[d]);await v.kare(0,8);v.bekle(1/24)
        v.bekle(.55)
        for i in range(1,9):
            d=yon*(150+i*52);await v.js("([d])=>{const el=document.querySelector('#swTop');el.style.transform=`translate(${d}px,${Math.abs(d)*.08}px) rotate(${d/16}deg)`}",[d]);await v.kare(0,8);v.bekle(1/30)
    v.yazi("1",'Sana göre değilse<br><em>sola</em> kaydır');v.bekle(1.0);await kaydir(-1)
    print(await v.js("(u)=>{swipePool().filter(c=>c.u===u).forEach(c=>sw.done.add(c.id));document.querySelector('#swTop').classList.remove('drag');sw.front='mavimerdiven';state.tab='kesfet';render();sw.front='mavimerdiven';vEsles();return swipePool()[0].u+' '+document.querySelector('#swTop').innerText.slice(0,40)}",bas));await v.kare(.12,300)
    v.yazi("2",'İçine dokunduysa<br><em>sağa</em> kaydır');v.bekle(2.1);await kaydir(1)
    await v.js("()=>{const c=swipePool().find(c=>c.u==='mavimerdiven');showMatch(c)}");await v.kare(.35,600);v.kamera(150,1.0)
    v.yazi("3",'O da seni beğendiyse<br><em>eşleşirsiniz</em>');v.bekle(2.6);await v.dokun("#mGo1",tikla=False)
    await v.js("()=>document.querySelectorAll('.match-scrim').forEach(x=>x.remove())");await sohbet(v,[]);await v.js("()=>{state.chats[0].from='Her sabah aynı kahveciye sırf kasadaki kız için gidiyorum. Aslında kahve bile sevmiyorum.';drawChat()}");await v.kare(.3,700)
    v.kamera(60,1.0);v.yazi("4",'Sohbet açılır,<br><em>takma adla</em> konuşursunuz');v.bekle(1.4)
    for b,m,w in((0,"kahveci itirafını beğenen sen miydin 😄",1.3),(1,"evet, hâlâ gidiyor musun oraya",1.4),(0,"her sabah 08.15",1.5)):
        await ekle(v,bool(b),m);await v.kare(.12,250);v.key.append(-round(v.t,3));v.bekle(w)
    v.bekle(.5);await v.bitir()

async def perde(p):
    v=V('perde');await v.ac(p)
    await v.js("()=>{state.me.real={};REMOTE=true;showEditProfile()}")
    v.yazi("",'Gerçek fotoğrafın<br><em>perde arkasında</em> durur');v.kamera(180,1.0);await v.kare(0,500);v.bekle(2.0)
    v.yazi("1",'Fotoğrafını<br><em>profiline</em> ekle');v.kamera(200,1.0);v.bekle(.3);await v.vurgu('#rAvUp',1.2,0,5);v.bekle(.9);await v.dokun("#rAvUp",tikla=False)
    await v.js("(k)=>{state.me.real={av:k};showEditProfile()}",b64('/tmp/v/kadin.jpg'));await v.kare(.4,600);v.bekle(1.9)
    await v.js("()=>closeSheet()");await sohbet(v,[(False,"yazdıklarını okudukça merak ettim"),(True,"neyi 😅"),(False,"yüzünü"),(True,"önce sen")]);await v.kare(.35,700);v.kamera(0,1.0)
    v.yazi("2",'Sohbette <em>perde</em><br>simgesine dokun');v.bekle(1.0);await v.vurgu('#pdB',1.3,0,5);v.bekle(.9);await v.dokun("#pdB",tikla=False)
    await v.js("()=>{R.perde={mavimerdiven:{status:'bekliyor',by:'me0'}};drawChat()}");await v.kare(.2,500);v.bekle(.9);v.kamera(0,1.0);v.bekle(.3)
    v.yazi("3",'O da kabul edince<br>perde <em>açılır</em>');v.bekle(1.3)
    await v.js("()=>{R.perde={mavimerdiven:{status:'acik',by:'me0'}};U.mavimerdiven.realAv=ADAM}")
    await v.p.clock.pause_at(datetime.datetime(2027,1,15,20,0));await v.js("()=>playPerde('mavimerdiven')")
    for i in range(int(6.4*30)):
        await v.p.clock.run_for(33 if i%3 else 34)
        if i>=8: await v.kare(.4 if i==8 else 0,0);v.bekle(1/30) 
        if i==110: v.kamera(130,1.0,.5,1.6)
    v.bekle(.9);await v.p.clock.resume()
    await v.js("()=>{const o=document.querySelector('#perdeOv');o&&o.remove();setReal('mavimerdiven',{av:ADAM});render();openChat(0);drawChat()}");await v.kare(.5,900);v.kamera(0,1.0)
    v.yazi("4",'Diğer üyeler<br><em>göremez</em>');v.bekle(1.0);await ekle(v,False,"tam hayal ettiğim gibi 🙂");await v.kare(.12,300);v.key.append(-round(v.t,3));v.bekle(1.6)
    v.yazi("",'İstediğin an<br><em>kapatırsın</em>');await v.dokun("#pdB",tikla=False);await v.js("()=>perdeAction(state.chats[0])");await v.kare(.25,600);v.kamera(256,1.0);v.bekle(2.4)
    await v.bitir()

async def oyun(p):
    v=V('oyun');await v.ac(p)
    await sohbet(v,[(False,"naber"),(True,"iyi sen"),(False,"iyi"),(True,"hmm"),(False,"aynen")]);await v.kare(0,700)
    v.yazi("",'Sohbet<br><em>tıkandı</em> mı?');v.kamera(170,1.0);v.bekle(2.3)
    v.yazi("1",'Oyun koluna<br><em>dokun</em>');v.kamera(300,1.0);v.bekle(.9);await v.vurgu('#oyB',1.2,0,4);v.bekle(.9);await v.dokun("#oyB",tikla=False)
    await v.js("()=>oyMenu(state.chats[0])");await v.kare(.3,1200);v.kamera(0,1.0);v.yazi("2",'13 oyundan<br>birini <em>seç</em>');v.bekle(1.4)
    h=await v.js("()=>{const s=document.querySelector('#sheet');return s.scrollHeight-s.clientHeight}")
    hedef=await v.js("()=>{const s=document.querySelector('#sheet');const r=document.querySelector('[data-oyk=xox]').getBoundingClientRect();return s.scrollTop+r.top-300}")
    N=36
    for i in range(1,N+1):
        e=i/N;e=e*e*(3-2*e);await v.js("(y)=>document.querySelector('#sheet').scrollTop=y",hedef*e);await v.kare(0,5);v.bekle(1/26)
    v.bekle(.6);await v.dokun("[data-oyk=xox]",tikla=False)
    async def tahta(b,sira,n,du="aktif",kaz="",ge=2000,fade=.12):
        await v.js("""([b,sira,n,du,kaz])=>{closeSheet();SOY.liste=[{id:'g1',k:'xox',by:'me0',to:'mavimerdiven',du,sira,kaz,ts:Date.now()-5e3,at:Date.now(),st:{b,x:'me0',n,h:[4,1,0,2,8].slice(0,n),bt:Date.now()}}];SOY.gor={};oyEkranAc('g1')}""",[b,sira,n,du,kaz]);await v.kare(fade,500)
    v.yazi("3",'Kabul edince<br>hemen <em>başlarsınız</em>');await tahta("_________","","0","davet","",0,.3);v.kamera(0,1.0);v.bekle(2.0)
    O=KISI;T=[("_________","me0",0),("____X____",O,1),("_O__X____","me0",2),("XO__X____",O,3),("XOO_X____","me0",4)]
    hamle=[4,None,0,None,8]
    await v.js("()=>{oySkor}")
    for (b,s,n),h in zip(T,hamle):
        await tahta(b,s,n,fade=.25 if n==0 else .08)
        if n==0: v.bekle(.9);v.kamera(70,1.0);v.bekle(.4)
        if h is not None: v.bekle(.35);await v.dokun(f'[data-xox="{h}"]',tikla=False)
        else: v.key.append(-round(v.t,3));v.bekle(.95)
    await tahta("XOO_X___X","",5,"bitti","me0",0,.1);v.kamera(70,1.0);v.yazi("4",'Laf lafı<br><em>açar</em>');v.bekle(3.0)
    await v.bitir()

async def bildirim(p):
    v=V('bildirim');await v.ac(p);kp=await v.p.context.browser.new_context(viewport={'width':390,'height':844},device_scale_factor=3);k=await kp.new_page();await k.goto('file:///tmp/v/kilit.html');await k.wait_for_timeout(500);app=v.p
    async def kilit(m):
        v.p=k
        await k.evaluate("m=>kur(m,0)",m);await v.kare(.3 if v.t else 0,100);v.bekle(.7);v.key.append(-round(v.t+.05,3))
        for i in range(1,13):
            e=1-(1-i/12)**3;await k.evaluate("([m,e])=>kur(m,e)",[m,e]);await v.kare(0,5);v.bekle(1/30)
        v.p=app
    v.yazi("",'Biri yazınca<br><em>haberin</em> olsun');v.kamera(20,1.0);await kilit("itirafını okudum, uyudun mu");v.bekle(2.0)
    await v.js("()=>{REMOTE=true;window.__p='kapali';pushState=()=>window.__p;R.pushOk=true;render()}");await v.kare(.35,600);v.kamera(0,1.0)
    v.yazi("1",'Üstteki <em>ayarlar</em><br>simgesine dokun');v.bekle(1.0);v.bekle(.6)
    x=await v.js("()=>{const b=[...document.querySelectorAll('header button,.top button,button')].filter(e=>/ayar/i.test(e.getAttribute('aria-label')||'')&&e.getClientRects().length)[0];const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}");await v.dokun(x)
    await v.js("()=>showSettings()");await v.kare(.3,600);v.kamera(180,1.0,.5);v.yazi("2",'Buradan<br><em>Bildirimler</em>\'i aç');v.bekle(1.5);await v.dokun("[data-grup=bildirim] summary",tikla=False)
    await v.js("()=>document.querySelector('[data-grup=bildirim]').open=true");await v.kare(.2,500);y=await v.orta("#sheet [data-push=on]");v.kamera(y[1]-240,1.0);await v.vurgu('#sheet [data-push=on]',1.9,0,6);v.yazi("3",'<em>Aç</em>\'a dokun,<br>telefona izin ver');v.bekle(1.7);await v.dokun("#sheet [data-push=on]",tikla=False)
    await v.js("""()=>{const d=document.createElement('div');d.id='izin';d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(4,7,16,.62)';d.innerHTML='<div style="position:absolute;left:44px;right:44px;top:'+(%d)+'px;background:#23262f;border-radius:26px;padding:24px 20px 18px;text-align:center;font:500 18px/1.4 Inter,sans-serif;color:#fff"><b>Kulis</b> sana bildirim göndermek istiyor<div style="display:grid;gap:9px;margin-top:20px"><span id="izE" style="background:#3f6fd8;border-radius:14px;padding:13px">İzin ver</span><span style="background:#343845;border-radius:14px;padding:13px">İzin verme</span></div></div>';document.body.appendChild(d)}"""%int(y[1]-60));await v.kare(.2,300);v.kamera(y[1]-190,1.0);v.bekle(1.4);await v.dokun("#izE",tikla=False)
    await v.js("()=>{document.querySelector('#izin').remove();window.__p='acik';R.ayarAc='bildirim';showSettings();document.querySelector('[data-grup=bildirim]').open=true}");await v.kare(.25,600);v.bekle(1.5)
    await v.js("()=>{const s=document.querySelector('#sheet'),r=document.querySelector('[data-set=onizlemeGizle]').getBoundingClientRect();s.scrollTop+=r.top-330}");await v.kare(.3,400);v.kamera(170,1.0);v.yazi("4",'Mesajın içeriğini<br><em>gizleyebilirsin</em>');v.bekle(1.7);await v.dokun("[data-set=onizlemeGizle]",tikla=False)
    await v.js("()=>document.querySelector('[data-set=onizlemeGizle]').setAttribute('aria-checked','true')");await v.kare(.12,300);v.bekle(1.2)
    v.kamera(20,1.0);await kilit("sana mesaj gönderdi");v.bekle(2.0);await v.bitir()
async def main():
  async with async_playwright() as p:
    for a in (sys.argv[1:] or ["itiraf","eslesme","perde","oyun","bildirim"]):
        try: await globals()[a](p)
        except Exception as e: import traceback;traceback.print_exc()
asyncio.run(main())
