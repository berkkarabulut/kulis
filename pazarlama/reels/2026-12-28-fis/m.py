import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':1000,'height':900})
    await pg.goto('file:///home/claude/is/fis/metin.html');await pg.wait_for_timeout(900);r=await pg.evaluate('({PL,H})');json.dump(r,open('pl.json','w'));print(r)
    await pg.set_viewport_size({'width':1000,'height':r['H']});await pg.wait_for_timeout(300);await pg.screenshot(path='metin.png');await b.close()
asyncio.run(main())
