import asyncio
from playwright.async_api import async_playwright
G='background:linear-gradient(180deg,#FFF6EC 0%,#FFDCC6 50%,#FFA585 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 18px rgba(20,5,30,.75))'
C={'baslik':'<div style="top:352px;font:italic 600 104px/1.0 CT;color:#2B1230;letter-spacing:-.01em">sadece bir kişiye<br>söyledim</div>',
'c1':f'<div style="top:742px;font:italic 600 112px/1.06 CT;padding-bottom:20px;{G}">Bir dahakine<br>Kulis’e yaz.</div>',
'c2':'<div style="top:1022px;font:600 42px/1.45 DM Sans;color:#FFEBDD;text-shadow:0 2px 14px rgba(20,5,30,.8)">Takma adınla. Adın görünmez.</div>',
'c3':f'<div style="top:790px;font:italic 600 92px/1.1 CT;padding-bottom:20px;{G}">Herkesin bir kulisi var.</div>',
'url':'<div style="top:1130px;font:600 38px/1.4 DM Sans;color:#FFEBDD;opacity:.92;text-shadow:0 2px 14px rgba(20,5,30,.8)">kulistr.com · App Store · Google Play</div>',
'logo':'<img src="file:///home/claude/kulis/icons/logo.svg" style="position:absolute;left:445px;top:470px;width:190px;height:190px;border-radius:46px;box-shadow:0 0 70px rgba(255,138,101,.35)">'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':1080,'height':1920})
    for k,v in C.items():
      open('t.html','w').write(f'<meta charset=utf-8><style>@font-face{{font-family:CT;font-style:italic;font-weight:600;src:url(file:///usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBoldItalic.ttf)}}*{{margin:0}}div{{position:absolute;left:60px;width:960px;text-align:center}}</style>'+v)
      await pg.goto('file:///home/claude/is/sahne/t.html');await pg.wait_for_timeout(250);await pg.screenshot(path=f'u_{k}.png',omit_background=True)
    await b.close()
asyncio.run(main())
