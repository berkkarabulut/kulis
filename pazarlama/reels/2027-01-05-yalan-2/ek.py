import asyncio
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=await b.new_page(viewport={'width':1132,'height':5451});await g.goto('file:///home/claude/is/yalan2/ekr.html');await g.wait_for_timeout(900);await g.screenshot(path='ekr.png');await b.close()
asyncio.run(m())
