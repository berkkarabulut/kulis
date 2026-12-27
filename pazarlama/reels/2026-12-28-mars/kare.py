import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import io
async def main(ts,out,gv):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1080,'height':1920});pg.on('pageerror',lambda e:print('HATA',e))
    await pg.goto('file:///home/claude/is/mars/reel.html');await pg.wait_for_timeout(1200);print(await pg.evaluate('JSON.stringify(P)'))
    im=[]
    for t in ts:
      await pg.evaluate(f'frame({t})');a=Image.open(io.BytesIO(await pg.screenshot(type='jpeg',quality=90)))
      if gv:
        d=ImageDraw.Draw(a,'RGBA');[d.rectangle(r,fill=(255,0,0,50)) for r in((0,0,1080,320),(0,1520,1080,1920),(860,1050,1080,1520))]
      im.append(a.resize((360,640)))
    n=min(7,len(im));W=Image.new('RGB',(360*n,640*((len(im)+n-1)//n)))
    for i,a in enumerate(im):W.paste(a,(360*(i%n),640*(i//n)))
    W.save(out);await b.close()
asyncio.run(main([float(x) for x in sys.argv[1].split(',')],sys.argv[2],len(sys.argv)>3))
