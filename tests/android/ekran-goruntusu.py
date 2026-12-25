# Uygulamada ekran görüntüsü engeli çalışıyor mu (gerçek Android emülatörü): koruma kapalıyken renk görünür, açıkken görüntü siyah çıkar ya da hiç alınamaz.
import subprocess, sys, time, io, re
from PIL import Image
apk, cikis = sys.argv[1], sys.argv[2]
subprocess.run(["mkdir", "-p", cikis]); hata = 0
def adb(*a, ikili=False):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=90); return r.stdout if ikili else r.stdout.decode("utf8", "ignore")
def cek(ad):
    v = adb("exec-out", "screencap", "-p", ikili=True)
    try: im = Image.open(io.BytesIO(v)).convert("RGB"); im.load()
    except Exception: print("  ", ad, "görüntü alınamadı"); return "yok"
    im.save(f"{cikis}/{ad}.png"); w, h = im.size; r, g, b = im.getpixel((w // 2, h // 2))
    return "siyah" if max(r, g, b) < 30 else "yesil" if g > 120 and r < 90 and b < 90 else "mavi" if b > 150 and r < 90 and g < 90 else "kirmizi" if r > 150 and g < 90 else f"{r},{g},{b}"
def kontrol(ad, ok, not_=""):
    global hata; print(("✅ " if ok else "❌ ") + ad + ("" if ok else " — " + str(not_))); hata += 0 if ok else 1
def bekle(ad, istenen, sn=20):
    for _ in range(sn * 2):
        s = cek(ad)
        if s in istenen: return s
        time.sleep(.5)
    return s
def korumali():  # FLAG_SECURE = 0x2000; Android 8 bayrakları sayı olarak yazar (fl=#...), yeniler adıyla
    p = adb("shell", "dumpsys", "window", "windows")
    for x in p.split("Window #")[1:]:
        if "com.kulistr.app/com.kulistr.app.MainActivity" not in x.split("\n")[0]: continue
        m = re.search(r"\bfl=#([0-9a-f]+)", x); return "SECURE" in x[:6000] or bool(m and int(m[1], 16) & 0x2000)
    return False
print("Android", adb("shell", "getprop", "ro.build.version.release").strip()); print(adb("install", "-r", "-g", apk).strip())
adb("logcat", "-c"); adb("shell", "am", "start", "-W", "-n", "com.kulistr.app/.MainActivity")
adb("shell", "settings", "put", "global", "hide_error_dialogs", "1"); s = bekle("1-acilis", ["kirmizi"], 60); kontrol("Uygulama açıldı", s == "kirmizi", s)
w, h = [int(x) for x in adb("shell", "wm", "size").split(":")[-1].strip().split("x")]
bas = lambda ust: adb("shell", "input", "tap", str(w // 2), str(int(h * (.3 if ust else .7))))
time.sleep(3)
print("boy", w, h, "| odak:", " ".join(x.strip() for x in adb("shell", "dumpsys", "window").splitlines() if "mCurrentFocus" in x or "mFocusedApp" in x)[:400])
bas(False); s = bekle("2-kapali", ["mavi"]); kontrol("Köprü var, koruma kapalıyken görüntü alınıyor", s == "mavi", s)
for tur in (1, 2, 3):
    bas(True); s = bekle(f"3-acik-{tur}", ["siyah", "yok"], 8); kontrol(f"{tur}. tur: koruma açılınca görüntü siyah ya da alınamıyor", s in ("siyah", "yok"), s)
    kontrol(f"{tur}. tur: pencere korumalı işaretli", korumali())
    bas(False); s = bekle(f"4-kapali-{tur}", ["mavi"], 8); kontrol(f"{tur}. tur: koruma kalkınca yeniden alınıyor", s == "mavi", s); kontrol(f"{tur}. tur: işaret kalktı", not korumali())
bas(True); time.sleep(1); adb("shell", "input", "keyevent", "KEYCODE_HOME"); time.sleep(2); adb("shell", "am", "start", "-W", "-n", "com.kulistr.app/.MainActivity"); time.sleep(2)
s = cek("5-donus"); kontrol("Uygulamadan çıkıp dönünce koruma sürüyor", s in ("siyah", "yok"), s)
c = adb("logcat", "-d", "-b", "crash"); kontrol("Çökme yok", "com.kulistr.app" not in c, c[-600:])
print("SONUC", "temiz" if not hata else f"{hata} hata"); sys.exit(1 if hata else 0)
