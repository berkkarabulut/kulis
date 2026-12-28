"""Günlük Instagram hikâyeleri için ortak araçlar: doku (HTML), sahne (Blender), üst yazı."""
import glob,os,sys,math,random,subprocess,re
F='/tmp/h/f';O='/tmp/h/o';os.makedirs(O,exist_ok=True)
def _yazi():
    s=''
    for ad,p,w in(('OS','oswald',(400,500,600,700)),('CP','courier-prime',(400,700)),('CV','caveat',(500,700)),('BC','barlow-condensed',(400,500,600,700)),('OT','old-standard-tt',(400,700)),('PF','playfair-display',(400,600,700,900)),('PM','ibm-plex-mono',(400,500,600,700))):
        k=glob.glob(f'{F}/fontsource-{p}-*/package/files')[0]
        for g in w:
            for st in('normal','italic'):
                for a,u in(('latin-ext','U+0100-0130,U+0132-02BA'),('latin','U+0000-00FF,U+0131,U+2000-206F,U+2190-21FF,U+2212')):
                    f=f'{k}/{p}-{a}-{g}-{st}.woff2'
                    if os.path.exists(f):s+=f'@font-face{{font-family:{ad};font-weight:{g};font-style:{st};src:url(file://{f});unicode-range:{u}}}'
    G='file:///usr/share/fonts/truetype/google-fonts/ofl'
    return s+f'@font-face{{font-family:CT;font-style:italic;font-weight:600;src:url("{G}/crimsontext/CrimsonText-SemiBoldItalic.ttf")}}@font-face{{font-family:DS;font-weight:100 900;src:url("{G}/dmsans/DMSans[opsz,wght].ttf")}}'
LOGO=open('/home/claude/kulis/icons/logo.svg').read()
# logodaki şekilli K, zeminsiz
K=re.sub(r'<defs>.*?</defs>|<rect[^>]*/>','',LOGO).replace('viewBox="0 0 512 512"','viewBox="112 90 350 326" class="k"')
CSS='''*{margin:0;box-sizing:border-box}body{position:relative;overflow:hidden}
.b{position:absolute;left:90px;width:900px;text-align:center;font:italic 600 92px/1.06 CT;background:linear-gradient(180deg,#FFF6EC,#FFDCC6 52%,#FFA585);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 20px rgba(0,0,0,.75));padding-bottom:16px}
.a{position:absolute;left:110px;width:860px;text-align:center;font:600 39px/1.32 DS;color:#FBEDE4;text-shadow:0 2px 14px #000d,0 0 3px #0008}
.im{position:absolute;left:0;width:1080px;text-align:center;font:italic 600 54px/60px CT;color:#EEF3FF;filter:drop-shadow(0 2px 10px #000b)}.im .k{height:46px;vertical-align:-5px;margin-right:1px}'''
def imza(y):return f'<div class=im style="top:{y}px">{K}ulis</div>'
def cek(isler):
    """isler: [(html, w, h, dosya, saydam, ölçek)]"""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for h,w,hh,out,say,ol in isler:
            t=f'{O}/_{os.path.basename(out)}.html'
            open(t,'w').write(f'<!doctype html><html lang=tr><meta charset=utf-8><style>{_yazi()}{CSS}</style><body style="width:{w}px;height:{hh}px">{h}</body></html>')
            s=b.new_page(viewport={'width':w,'height':hh},device_scale_factor=ol);s.goto('file://'+t);s.evaluate('document.fonts.ready');s.wait_for_timeout(150);s.screenshot(path=out,omit_background=say);s.close()
        b.close()
def birlestir(ad,ust,zemin=None):
    cek([(ust,1080,1920,f'{O}/{ad}-u.png',True,2)])
    subprocess.run(['convert',zemin or f'{O}/{ad}-z.png','-resize','1080x1920!','(',f'{O}/{ad}-u.png','-filter','Lanczos','-resize','1080x1920!',')','-composite','-depth','8',f'{O}/{ad}.png'],check=True)
