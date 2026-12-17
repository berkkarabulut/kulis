import asyncio
from playwright.async_api import async_playwright
MET="Bir yıl sonra bu satırları okurken umarım o korktuğun işe başvurmuşsundur. Ve ona sonunda yazmışsındır. Kendine biraz iyi davran, tamam mı?"
SAR="Teoman - Papatya"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',service_workers='block',is_mobile=True,has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu')}catch(e){}")
    pg=await ctx.new_page()
    await pg.goto('http://localhost:8799/');await pg.wait_for_timeout(1800)
    await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg.evaluate("""()=>{state.me={n:"gecekusu",c:COLORS[0],s:signOf(5,12),g:"Kadın",age:"25-29",bio:"",b:{d:12,m:5,y:1999},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();}""")
    await pg.wait_for_timeout(1500)
    await pg.add_style_tag(content="textarea,input{caret-color:transparent!important}")
    await pg.evaluate("""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none');document.querySelectorAll('.card,.post,article').forEach(x=>x.style.visibility='hidden')}""")
    await pg.evaluate("""(a)=>{openSheet(`<div class="mk-acildi"><div class="mk-muhur-kirik" aria-hidden="true">${MK_ZARF('nar')}</div>
    <small>17 Aralık 2026 tarihinde kendine yazdın</small>
    <p class="mk-okunan">“${esc(a[0])}”</p><div class="mk-sarki">${typeof NOTA!=="undefined"?NOTA:""}<span>${esc(a[1])}</span></div></div>
    <div class="mk-kutu"><b style="font-size:14.5px">Bu dileğin gerçekleşti mi?</b><div class="mk-cevap"><button type="button" class="btn sm" data-mkc="evet">Evet</button><button type="button" class="btn line sm" data-mkc="henuz">Henüz değil</button></div></div>`)}""",[MET,SAR])
    await pg.wait_for_timeout(900)
    await pg.evaluate("""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none')}""")
    await pg.screenshot(path='acildi.jpg',type='jpeg',quality=93)
    await pg.evaluate("""()=>{document.querySelector('.mk-kutu').outerHTML='<p class="hint" style="text-align:center;font-size:15px">Dileğin gerçekleşmiş 🎉</p>'}""")
    await pg.wait_for_timeout(400)
    await pg.evaluate("""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none')}""")
    await pg.screenshot(path='acildi_evet.jpg',type='jpeg',quality=93)
    await b.close()
asyncio.run(main())
