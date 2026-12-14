# kullanım: python3 render.py <klasör> [sahne indeksleri]  — klasörde reel.html, muzik.wav; html window.SC=[[a,b],...], window.J=jingle başı, window.SON=bitiş
import asyncio,subprocess,os,sys,json
from playwright.async_api import async_playwright
D=os.path.abspath(sys.argv[1]);FPS=30
async def one(b,i,SC):
    pg=await b.new_page(viewport={'width':1080,'height':1920})
    await pg.goto(f'file://{D}/reel.html');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(900)
    a,z=SC[i];n=round((z-a)*FPS);tmp=f'{D}/sahne{i}.tmp.mp4'
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
    for k in range(n):
        await pg.evaluate(f'frame({a+k/FPS:.4f})')
        ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
    ff.stdin.close()
    if ff.wait()==0: os.replace(tmp,f'{D}/sahne{i}.mp4')
    await pg.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    pg=await b.new_page();await pg.goto(f'file://{D}/reel.html');SC=await pg.evaluate('window.SC');J=await pg.evaluate('window.J');SON=await pg.evaluate('window.SON');await pg.close()
    idx=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(SC))
    await asyncio.gather(*[one(b,i,SC) for i in idx])
    await b.close()
  open(f'{D}/liste.txt','w').write(''.join(f"file 'sahne{i}.mp4'\n" for i in range(len(SC))))
  ad=os.path.basename(D)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',f'{D}/liste.txt','-c','copy',f'{D}/video.mp4'],check=True)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{D}/muzik.wav','-i','/home/claude/kulis/pazarlama/ses/kulis-jingle.mp3','-filter_complex',f'[1:a]aresample=44100,adelay={int(J*1000)}|{int(J*1000)}[j];[0:a]apad=whole_dur={SON}[m];[m][j]amix=inputs=2:normalize=0:duration=longest[a]','-map','[a]','-t',str(SON),f'{D}/ses.wav'],check=True)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{D}/video.mp4','-i',f'{D}/ses.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'/tmp/v10/teslim/kulis-{ad}.mp4'],check=True)
  print('tamam',ad)
os.makedirs('/tmp/v10/teslim',exist_ok=True)
asyncio.run(main())
