# Capacitor uygulamasında klavye testi: bir yazı kutusuna dokun, klavye açılsın,
# WebView'in alt kenarı klavyenin üstüne çekilmiş mi (site küçülmüş mü) bak.
import subprocess, re, time, sys, os
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/klavye"
os.makedirs(OUT, exist_ok=True)
def adb(*a, out=True):
    r = subprocess.run(["adb", *a], capture_output=True, text=True)
    return r.stdout
def dump():
    adb("shell", "uiautomator", "dump", "/sdcard/d.xml")
    return adb("shell", "cat", "/sdcard/d.xml")
def bounds(b):
    x1, y1, x2, y2 = map(int, re.findall(r"\d+", b)); return x1, y1, x2, y2
def nodes(x):
    r = []
    for n in re.findall(r"<node [^>]*>", x):
        g = lambda k: (re.search(k + r'="([^"]*)"', n) or [None, ""])[1]
        r.append((g("text") or g("content-desc"), g("class"), g("bounds")))
    return r
def webview(x):
    for t, c, b in nodes(x):
        if c == "android.webkit.WebView": return bounds(b)
def ss(ad):
    subprocess.run(f"adb exec-out screencap -p > {OUT}/{ad}.png", shell=True)
def tap(b):
    x1, y1, x2, y2 = bounds(b); adb("shell", "input", "tap", str((x1 + x2) // 2), str((y1 + y2) // 2))
def klavye():
    return "mInputShown=true" in adb("shell", "dumpsys", "input_method")
ekran = adb("shell", "wm", "size").strip(); print("ekran:", ekran)
x = dump(); ss("1-acilis"); ILK = webview(x); print("WebView ilk:", ILK)
print("düğüm sayısı:", len(nodes(x)))
for t, c, b in nodes(x)[:120]:
    print("  ", c.split(".")[-1], repr(t[:50]), b)
yazi = [n for n in nodes(x) if n[1] == "android.widget.EditText"]
if not yazi and len(nodes(x)) < 20:
    # site ağacı erişilebilirlikte görünmüyor: çerez bandını kapat, "Ücretsiz katıl"a koordinatla dokun
    W, H = map(int, re.findall(r"\d+", ekran)[-2:])
    adb("shell", "input", "tap", str(int(W * .27)), str(int(H * .912))); time.sleep(2)
    adb("shell", "input", "tap", str(W // 2), str(int(H * .315))); time.sleep(5); ss("2-katil")
    for _ in range(3):
        x = dump(); time.sleep(2)
    print("katıl sonrası düğüm:", len(nodes(x)), "klavye:", klavye())
    for t, c, b in nodes(x)[:150]:
        print("  ", c.split(".")[-1], repr(t[:50]), b)
    yazi = [n for n in nodes(x) if n[1] == "android.widget.EditText"]
if not yazi:
    for anah in ["E-posta ile", "Giriş yap", "Üye ol", "Giriş"]:
        aday = [n for n in nodes(x) if anah.lower() in n[0].lower()]
        if aday:
            print("dokunuluyor:", aday[0][0]); tap(aday[0][2]); time.sleep(4); x = dump(); ss("2-giris")
            yazi = [n for n in nodes(x) if n[1] == "android.widget.EditText"]
            if yazi: break
if not yazi:
    print("SONUC: yazi kutusu bulunamadi"); sys.exit(2)
once = ILK; print("klavye öncesi WebView:", once, "yazı kutusu:", yazi[0][2])
tap(yazi[0][2]); time.sleep(4)
x2 = dump(); ss("3-klavye"); sonra = webview(x2)
k = klavye(); print("klavye açık:", k, "klavye sonrası WebView:", sonra)
if not k: print("SONUC: klavye acilmadi"); sys.exit(3)
if sonra and once and sonra[3] < once[3] - 200:
    print(f"SONUC: GECTI — WebView alt kenari {once[3]} -> {sonra[3]} (klavyenin ustune cekildi)")
else:
    print("SONUC: KALDI — WebView klavyeyle kuculmedi"); sys.exit(1)
