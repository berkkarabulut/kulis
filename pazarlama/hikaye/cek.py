import asyncio,json,os,base64,datetime
from playwright.async_api import async_playwright
GIZLE=".ply-bant,.aps-bant,.uyg-ac,#ckb,.ipb,.ipucu,.g-ipucu,.sohbet-ipucu,#dstB,#dsBalon,#dsKarsila,#fmSerit,.gip,.ynk,.krl,.ilk-adim{display:none!important} textarea,input{caret-color:#FF8A65} *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important;transition-delay:0s!important}"
b64=lambda p:"data:image/jpeg;base64,"+base64.b64encode(open(p,'rb').read()).decode()
class V:
    def __init__(s,ad): s.ad=ad;s.t=0.;s.n=0;s.img=[];s.tap=[];s.cam=[];s.cap=[];s.vur=[];s.key=[];s.D=f'/tmp/v/{ad}';os.makedirs(s.D,exist_ok=True)
    async def ac(s,p,premium=True):
        s.b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await s.b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',timezone_id='Europe/Istanbul',service_workers='block',is_mobile=True,has_touch=True)
        await c.clock.install(time=datetime.datetime(2027,1,15,19,40))   # yılbaşı süsü bitince de eskimesin
        await c.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu');localStorage.setItem('kulis_cerez','0');localStorage.setItem('arcana_consent','no');localStorage.setItem('kulis_oyun_gordu','1')}catch(e){}")
        s.p=await c.new_page();s.p.on('pageerror',lambda e:print('HATA',str(e)[:200]))
        await s.p.goto('http://localhost:8770/');await s.p.wait_for_timeout(1800)
        await s.js("""([a,k])=>{const x=document.querySelector('#ckNo');x&&x.click();state.me={n:"gece.yolcusu",c:"#C79AF2",s:signOf(5,12),g:"Kadın",age:"25-29",bio:"Gece yürüyüşleri, uzun mesajlar.",photo:"preset:k2",b:{d:12,m:5,y:1999},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();
          state.notifs=[];state.chats=[];state.requests=[];state.premium=true;R.acilis=true;R.uid="me0";R.realPaths={av:"x"};state.me.real={av:k};window.ADAM=a;
          window.KDB=new Proxy({uid:"me0",isTest:true},{get:(t,q)=>q in t?t[q]:(()=>{const pr=Promise.resolve(null);const f=()=>{};f.then=pr.then.bind(pr);f.catch=pr.catch.bind(pr);f.finally=pr.finally.bind(pr);return f}),set:(t,q,v)=>{t[q]=v;return true}});
          const yaz=/Annem|annem|babam|Kardeş|Spotify/;[POSTS].forEach(l=>{for(let i=l.length-1;i>=0;i--)if(yaz.test(l[i].t))l.splice(i,1)});state.tab='akis';render();scrollTo(0,0)}""",[b64('/tmp/v/adam.jpg'),b64('/tmp/v/kadin.jpg')])
        await s.p.add_style_tag(content=GIZLE);await s.p.wait_for_timeout(500)
    async def js(s,k,a=None): return await s.p.evaluate(k,a)
    async def kare(s,fade=.0,w=120):
        await s.p.wait_for_timeout(w);f=f'{s.n:04d}.jpg';s.n+=1;await s.p.screenshot(path=f'{s.D}/{f}',type='jpeg',quality=90);s.img.append([round(s.t,3),f,fade])
    def bekle(s,x): s.t+=x
    def yazi(s,no,m): s.cap.append([round(s.t,3),no,m])
    def kamera(s,y,z=1.,x=.5,sure=.9): s.cam.append([round(s.t,3),y,z,x,sure])
    async def vurgu(s,sel,sure,i=0,pay=5):
        r=await s.js("([q,i])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)[i];const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}",[sel,i])
        s.vur.append([round(s.t,3),round(s.t+sure,3),r[0]-pay,r[1]-pay,r[2]+2*pay,r[3]+2*pay])
    async def orta(s,sel,i=0):
        r=await s.js("([q,i])=>{const l=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length),e=l[i<0?l.length+i:i];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",[sel,i])
        if not r: raise Exception('yok: '+sel)
        return r
    async def dokun(s,sel,i=0,tikla=True,sonra=.0):
        x,y=await s.orta(sel,i) if isinstance(sel,str) else sel
        s.tap.append([round(s.t+.35,3),x,y]);s.t+=.55
        if tikla and isinstance(sel,str): await s.js("([q,i])=>{const l=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length),e=l[i<0?l.length+i:i];e.click()}",[sel,i])
        s.t+=sonra
    async def yaz(s,sel,m,per=.062):
        for k in range(1,len(m)+1):
            await s.js("([q,v])=>{const i=document.querySelector(q);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}",[sel,m[:k]]);await s.kare(0,20);s.key.append(round(s.t,3));s.t+=per*(1.9 if m[k-1] in ',. ' else 1)
    async def bitir(s):
        json.dump(dict(dur=round(s.t,3),img=s.img,tap=s.tap,cam=s.cam,cap=s.cap,vur=s.vur,key=s.key),open(f'{s.D}/t.json','w'),ensure_ascii=False);await s.b.close();print(s.ad,'app süresi',round(s.t,1),'kare',s.n)
