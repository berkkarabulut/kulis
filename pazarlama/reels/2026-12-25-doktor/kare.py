# python3 kare.py 1.5,7 [guv]  -> /tmp/r/k/
import asyncio,sys,os,subprocess
from playwright.async_api import async_playwright
ts=[float(x) for x in sys.argv[1].split(',')];os.makedirs('/tmp/r/k',exist_ok=True)
GUV="()=>{const d=document.createElement('div');d.innerHTML=[[0,0,1080,320],[0,1520,1080,400],[860,1050,220,650]].map(q=>`<div style=\"position:absolute;left:${q[0]}px;top:${q[1]}px;width:${q[2]}px;height:${q[3]}px;background:rgba(255,0,0,.25)\"></div>`).join('');d.style.cssText='position:absolute;inset:0;z-index:99';document.body.appendChild(d)}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1080,'height':1920});err=[];pg.on('pageerror',lambda e:err.append(str(e)));await pg.goto('file:///tmp/r/reel.html');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(700)
    if len(sys.argv)>2:await pg.evaluate(GUV)
    for i,t in enumerate(ts):
      await pg.evaluate(f'hazirla({t}).then(()=>frame({t}))');await pg.wait_for_timeout(120);await pg.screenshot(path=f'/tmp/r/k/{i:02d}.jpg',type='jpeg',quality=85)
    print(err[:4]);await b.close()
asyncio.run(main())
n=len(ts);subprocess.run(f"cd /tmp/r/k && montage {' '.join('%02d.jpg'%i for i in range(n))} -tile 5x -geometry 400x+5+5 ../m.jpg",shell=True)
