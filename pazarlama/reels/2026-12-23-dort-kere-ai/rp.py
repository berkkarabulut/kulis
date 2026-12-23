# Parça parça render: python3 rp.py v1 <parça> <toplam>
import asyncio,subprocess,sys,os,json
from playwright.async_api import async_playwright
V=sys.argv[1];I=int(sys.argv[2]);N=int(sys.argv[3]);D=f"/tmp/b3/{V}";FPS=30
DUR=json.load(open(f"{D}/ses.json"))["dur"];tot=int(DUR*FPS);a=tot*I//N;b=tot*(I+1)//N
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await br.new_page(viewport={'width':1080,'height':1920})
    await pg.goto(f'file://{D}/reel.html');await pg.wait_for_timeout(3000)
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',f'{D}/p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):
      await pg.evaluate(f'hazirla({k/FPS:.5f}).then(()=>frame({k/FPS:.5f}))')
      ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
    ff.stdin.close();ff.wait();await br.close()
asyncio.run(main())
