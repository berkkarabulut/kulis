import asyncio,sys,subprocess
from playwright.async_api import async_playwright
# ciz.py ad kare t,t,t  |  ciz.py ad film i n
async def main():
  ad=sys.argv[1]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':1080,'height':1920})
    pg.on('pageerror',lambda e:print('HATA',e));await pg.goto('http://localhost:8771/film.html');dur=await pg.evaluate("a=>kur(a)",ad)
    if sys.argv[2]=='kare':
      ts=[float(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else [i*(dur+2)/15 for i in range(16)]
      for i,t in enumerate(ts): await pg.evaluate("t=>kare(t)",t);await pg.screenshot(path=f'{ad}/q{i:02d}.jpg',type='jpeg',quality=80)
      subprocess.run(['ffmpeg','-v','error','-y','-i',f'{ad}/q%02d.jpg','-vf','scale=250:-1,tile=8x2:padding=4','-frames:v','1',f'{ad}_ozet.jpg'])
    else:
      i,n=int(sys.argv[3]),int(sys.argv[4]);N=round((dur+4.3)*30);a,z=N*i//n,N*(i+1)//n
      f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',f'{ad}/p{i}.mp4'],stdin=subprocess.PIPE)
      for k in range(a,z): await pg.evaluate("t=>kare(t)",k/30);f.stdin.write(await pg.screenshot(type='jpeg',quality=93))
      f.stdin.close();f.wait()
    await b.close()
asyncio.run(main())
