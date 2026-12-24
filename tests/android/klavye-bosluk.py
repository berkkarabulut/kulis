# Klavye açılınca yazı kutusuyla klavye arasında boşluk kalıyor mu (site iki kez küçülmüş mü), klavye kutuyu kapatıyor mu?
# Kullanım: klavye-bosluk.py <çıktı klasörü> <ad=apk> [<ad=apk> ...]   Sonuç: her apk için bir satır, "yeni" kalırsa çıkış kodu 1.
import subprocess, re, time, sys, os, io, base64
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
def adb(*a): return subprocess.run(["adb", *a], capture_output=True, text=True, timeout=180).stdout
API = adb("shell", "getprop", "ro.build.version.sdk").strip(); PKT = "com.kulistr.app"
def dump():
    # sayfanın içi (EditText) ilk bakışta ağaçta görünmeyebiliyor, birkaç kez bakılır
    for _ in range(8):
        adb("shell", "uiautomator", "dump", "/sdcard/d.xml"); x = adb("shell", "cat", "/sdcard/d.xml")
        if "EditText" in x: return x
        time.sleep(3)
    return x
def dugum(x, sinif):
    for n in re.findall(r"<node [^>]*>", x):
        if 'class="%s"' % sinif in n: return tuple(map(int, re.findall(r"\d+", re.search(r'bounds="([^"]*)"', n)[1])))
def yazilar(x): return [t for t in re.findall(r'(?:text|content-desc)="([^"]*ic=[^"]*)"', x)][:1]
def ekran(ad):
    p = f"{OUT}/api{API}-{ad}.png"; subprocess.run(f"adb exec-out screencap -p > {p}", shell=True); return Image.open(p).convert("RGB")
kaldi = False
for arg in sys.argv[2:]:
    ad, apk = arg.split("=", 1); adb("uninstall", PKT); print(ad, adb("install", "-r", "-g", apk).strip())
    adb("shell", "am", "start", "-n", PKT + "/.MainActivity"); time.sleep(12)
    x = dump(); k0 = dugum(x, "android.widget.EditText"); w0 = dugum(x, "android.webkit.WebView"); ekran(ad + "-1once")
    if not k0 and w0: k0 = (w0[0], w0[3] - 140, w0[2], w0[3] - 10)  # kutu sayfanın en altında: ağaçta yoksa yerinden dokun
    if not k0: print(f"SONUC api{API} {ad}: OLCULEMEDI (yazi kutusu yok)", re.findall(r'(?:text|class)="([^"]+)"', x)[:20]); kaldi = True; continue
    adb("shell", "input", "tap", str((k0[0] + k0[2]) // 2), str((k0[1] + k0[3]) // 2)); time.sleep(6)
    acik = "mInputShown=true" in adb("shell", "dumpsys", "input_method")
    x = dump(); k1 = dugum(x, "android.widget.EditText"); w1 = dugum(x, "android.webkit.WebView"); im = ekran(ad + "-2klavye")
    # uygulamanın zemin rengi (#0B1220) klavyenin üstünde kaç piksel görünüyor
    W, H = im.size; koyu = [y for y in range(int(H * .08), int(H * .97)) if all(abs(a - b) < 8 for a, b in zip(im.getpixel((W // 2, y)), (11, 18, 32)))]
    im2 = [y for y in range(H) if all(abs(a - b) < 40 for a, b in zip(im.getpixel((W // 2, y)), (255, 127, 92)))]
    bos = len(koyu); gorunen = bool(im2); alt = max(im2) if im2 else 0; sonuc = "GECTI" if acik and bos < 25 and alt > H * .55 else "KALDI"  # iki kez küçülünce kutu üst yarıya çıkıyor (Android 10: %28), doğrusu klavyenin hemen üstü (%64)
    if ad == "yeni" and sonuc != "GECTI": kaldi = True
    b = io.BytesIO(); im.resize((W // 4, H // 4)).save(b, "JPEG", quality=60); print(f"RESIM api{API}-{ad} " + base64.b64encode(b.getvalue()).decode())
    print(f"SONUC api{API} {ad}: {sonuc} | klavye acik={acik} | ekran={W}x{H} | site {w0} -> {w1} | kutu {k0} -> {k1} | koyu bosluk={bos}px | kutu gorunuyor={gorunen} | {yazilar(x)}")
sys.exit(1 if kaldi else 0)
