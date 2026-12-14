import json
from playwright.sync_api import sync_playwright
R={}
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=3,color_scheme="dark",is_mobile=True,has_touch=True)
    ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('arcana_consent','no')}catch(e){}")
    pg=ctx.new_page();pg.goto("http://localhost:8811/");pg.wait_for_timeout(2000)
    pg.evaluate("""()=>{state.me={n:"gecekusu",c:COLORS[1],s:"akrep",g:"Kadın",bio:"",b:{d:3,m:11,y:1998},ad:"T",soyad:"K",email:"t@o.com",provider:"email",dogum:{saat:"14:20",il:"İzmir"}};save();document.querySelector("#onb").hidden=true;render();seedDemo();const y=document.querySelector('#ynk');y&&y.remove();document.querySelectorAll('#kar,.kar').forEach(e=>e.remove())}""")
    pg.wait_for_timeout(900)
    def rect(sel): return pg.evaluate(f"()=>{{const e=document.querySelector('{sel}');if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}}")
    # 1 akış: kartı ekranın ortasına getir
    pg.evaluate("()=>{const k=document.querySelector('.as-akis');scrollTo(0,scrollY+k.getBoundingClientRect().top-260)}");pg.wait_for_timeout(500)
    R['s1']={'yaz':rect('.as-akis-yaz')};pg.screenshot(path='s1.jpg',type='jpeg',quality=92)
    pg.evaluate("()=>document.querySelector('.as-akis [data-akac]').click()");pg.wait_for_timeout(800)
    pg.evaluate("()=>{document.querySelector('#sheet').scrollTop=0}");
    R['s2']={'ask':rect('[data-askonu=ask]'),'in':rect('#asIn')};pg.screenshot(path='s2.jpg',type='jpeg',quality=92)
    pg.evaluate("()=>document.querySelector('[data-askonu=ask]').click()")
    T="Eski sevgilim aylar sonra “nasılsın” yazdı. Cevap vermeli miyim, yoksa kapıyı kapalı mı tutmalıyım?"
    for i,f in enumerate([.35,.7,1.0]):
        pg.fill("#asIn",T[:int(len(T)*f)]);pg.evaluate("()=>asSayac()");pg.wait_for_timeout(150)
        pg.screenshot(path=f's3_{i}.jpg',type='jpeg',quality=92)
    R['s3']={'go':rect('#asGo')}
    pg.click("#asGo");pg.wait_for_timeout(500)
    pg.evaluate("()=>{const k=document.querySelector('#asListe .as-kart');k&&k.scrollIntoView({block:'center'})}");pg.wait_for_timeout(300)
    pg.evaluate("()=>document.querySelectorAll('#sheet .hint').forEach(e=>{if(/Deneme modu/.test(e.textContent))e.remove()})")
    pg.screenshot(path='s4.jpg',type='jpeg',quality=92)
    # cevap gelsin
    pg.evaluate("()=>{closeSheet();state.tab='akis';render();}");pg.wait_for_timeout(700)
    pg.evaluate("()=>{const x=AS.demo[0];__astroDemoCevap(x.id,'Akrep burcusun, yükselenin Kova. Geçmişe dönmek sana değil, ona iyi gelir; sen bir kapıyı kapattığında gerçekten kapatırsın. Bu hafta Ay su burçlarında, duygular yüksek: kısa ve kibar bir cevap yeter, sohbeti uzatma. Ayın sonuna doğru yeni biri için alan açılacak.')}");pg.wait_for_timeout(300)
    pg.evaluate("()=>render()");pg.wait_for_timeout(500)
    pg.evaluate("()=>{const k=document.querySelector('.as-akis');k&&scrollTo(0,scrollY+k.getBoundingClientRect().top-260)}");pg.wait_for_timeout(400)
    R['s5']={'kart':rect('.as-akis')};pg.screenshot(path='s5.jpg',type='jpeg',quality=92)
    pg.evaluate("()=>document.querySelector('.as-akis [data-akac]').click()");pg.wait_for_timeout(900)
    pg.evaluate("()=>{const k=document.querySelector('#asListe .as-kart');k&&k.scrollIntoView({block:'start'})}");pg.wait_for_timeout(400)
    pg.evaluate("()=>document.querySelectorAll('#sheet .hint').forEach(e=>{if(/Deneme modu/.test(e.textContent))e.remove()})");pg.wait_for_timeout(200)
    pg.screenshot(path='s6.jpg',type='jpeg',quality=92)
    b.close()
json.dump(R,open('rect.json','w'));print(R)
