# python3 kare.py <klasör> t1,t2,...  → <klasör>/kontrol.jpg (güvenli alan çizgili)
import asyncio,sys,os
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
D=os.path.abspath(sys.argv[1]);TS=[float(x) for x in sys.argv[2].split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1080,'height':1920})
    await pg.goto(f'file://{D}/reel.html');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(900)
    for t in TS: await pg.evaluate(f'frame({t})');await pg.screenshot(path=f'{D}/k_{t}.jpg',type='jpeg',quality=85)
    await b.close()
asyncio.run(main())
ims=[]
for t in TS:
    im=Image.open(f'{D}/k_{t}.jpg').convert('RGBA');o=Image.new('RGBA',im.size);d=ImageDraw.Draw(o)
    for bx in ([0,0,1080,320],[0,1520,1080,1920],[860,1050,1080,1700]): d.rectangle(bx,outline=(255,0,0,255),width=6)
    ims.append(Image.alpha_composite(im,o).convert('RGB').resize((360,640)))
n=min(5,len(ims));C=Image.new('RGB',(n*370,((len(ims)+n-1)//n)*650),'white')
for i,im in enumerate(ims):C.paste(im,((i%n)*370,(i//n)*650))
C.save(f'{D}/kontrol.jpg')
