import asyncio,json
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
    await pg.wait_for_timeout(900)
    await pg.evaluate("()=>{eval('('+showMektup.toString().replace('if(!REMOTE)return;','')+')')()}")
    await pg.wait_for_timeout(900)
    # caret gizle
    await pg.add_style_tag(content="textarea,input{caret-color:transparent!important}")
    await pg.focus('#mkT')
    cuts=list(range(0,len(MET),5))+[len(MET)]
    for i,k in enumerate(cuts):
      await pg.fill('#mkT',MET[:k]);await pg.wait_for_timeout(60)
      await pg.screenshot(path=f'ty_{i:02d}.jpg',type='jpeg',quality=92)
    await pg.focus('#mkS')
    sc=list(range(0,len(SAR)+1,2))+[len(SAR)]
    for i,k in enumerate(sc):
      await pg.fill('#mkS',SAR[:k]);await pg.wait_for_timeout(60)
      await pg.screenshot(path=f'sr_{i:02d}.jpg',type='jpeg',quality=92)
    await pg.evaluate("()=>document.activeElement.blur()");await pg.wait_for_timeout(300)
    await pg.screenshot(path='son_form.jpg',type='jpeg',quality=93)
    # mühürle butonu konumu
    bx=await pg.evaluate("()=>{const r=[...document.querySelectorAll('#sheet button')].find(x=>x.textContent.trim()==='Mühürle').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
    print('muhurle',bx)
    # açılan mektup ekranı
    await pg.evaluate("""()=>{closeSheet();}""");await pg.wait_for_timeout(500)
    await pg.evaluate("""(a)=>{openSheet(`<div class="mk-acildi"><div class="mk-muhur-kirik" aria-hidden="true">${MK_ZARF('nar')}</div>
    <small>17 Aralık 2026 tarihinde kendine yazdın</small>
    <p class="mk-okunan">“${esc(a[0])}”</p><div class="mk-sarki">${typeof NOTA!=="undefined"?NOTA:""}<span>${esc(a[1])}</span></div></div>
    <div class="mk-kutu"><b style="font-size:14.5px">Bu dileğin gerçekleşti mi?</b><div class="mk-cevap"><button type="button" class="btn sm" data-mkc="evet">Evet</button><button type="button" class="btn line sm" data-mkc="henuz">Henüz değil</button></div></div>`)}""",[MET,SAR])
    await pg.wait_for_timeout(900)
    await pg.screenshot(path='acildi.jpg',type='jpeg',quality=93)
    ev=await pg.evaluate("()=>{const r=document.querySelector('[data-mkc=evet]').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
    print('evet',ev)
    await pg.evaluate("""()=>{document.querySelector('.mk-kutu').outerHTML='<p class="hint" style="text-align:center">Dileğin gerçekleşmiş 🎉</p>'}""")
    await pg.wait_for_timeout(400)
    await pg.screenshot(path='acildi_evet.jpg',type='jpeg',quality=93)
    print(len(cuts),len(sc))
    await b.close()
asyncio.run(main())
