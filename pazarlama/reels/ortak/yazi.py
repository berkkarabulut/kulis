import asyncio,sys,json,urllib.parse
from playwright.async_api import async_playwright
async def main(js,out):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    for k,h in json.load(open(js)).items():
      pg=await b.new_page(viewport={'width':1080,'height':1920});await pg.goto('file:///home/claude/is/ortak/yazi.html#'+urllib.parse.quote(h));await pg.wait_for_timeout(500);await pg.screenshot(path=f'{out}/y_{k}.png',omit_background=True);await pg.close()
    await b.close()
asyncio.run(main(sys.argv[1],sys.argv[2]))
