# Google Play'in istediği tanıtım videosu: radyo açılıyor, uygulamadan çıkınca ve ekran kilitlenince çalıyor, bildirimden durduruluyor.
# Site yerel sunucudan gelir (tests/ios/sunucu.mjs): uydurma itiraflar, üye bilgisi yok. Kullanım: radyo-video.py paket.apk çıkış
import subprocess, sys, time, urllib.request, json
apk, cikis = sys.argv[1], sys.argv[2]; subprocess.run(["mkdir", "-p", cikis]); P = "com.kulistr.app"
def adb(*a): r = subprocess.run(["adb", *a], capture_output=True, timeout=120); return r.stdout.decode("utf8", "ignore").strip()
def js(k):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8765/__calistir", k.encode(), method="POST"), timeout=25).read())
    except Exception as e: return "HATA " + str(e)
def sh(*a): return adb("shell", *a)
def tus(k): sh("input", "keyevent", k)
sh("settings", "put", "global", "hide_error_dialogs", "1"); sh("locksettings", "set-disabled", "false"); sh("settings", "put", "system", "show_touches", "1"); sh("settings", "put", "system", "screen_off_timeout", "1800000"); time.sleep(25)
sh("cmd", "uimode", "night", "no"); print(adb("install", "-r", "-g", apk)); adb("reverse", "tcp:8765", "tcp:8765")
def hazir():
    for _ in range(8):
        v = js(H)
        if v is True: return
        print("bekliyor", str(v)[:80], "| cihaz", adb("get-state") or "YOK", flush=True); time.sleep(2)
    subprocess.run(["bash", "-c", f"adb shell input keyevent KEYCODE_WAKEUP; sleep 1; adb exec-out screencap -p > {cikis}/takildi.png"]); raise SystemExit("site açılmadı: " + str(v))
print("kilit ayarı bitti", adb("get-state"), flush=True)
def uyan(): tus("KEYCODE_WAKEUP"); time.sleep(1); sh("wm", "dismiss-keyguard"); time.sleep(2)
uyan(); sh("am", "start", "-W", "-n", P + "/.MainActivity"); H = "return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'"
hazir()
js("localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_yenilik_gordu','2026-12-13');localStorage.setItem('kulis_cerez','0');localStorage.setItem('arcana_consent','no');localStorage.setItem('kulis_push_asked','true');localStorage.setItem('kulis_ds_karsila','1');setTimeout(()=>location.reload(),50)"); time.sleep(6)
hazir()
time.sleep(3); print("hazırlık", js("""document.querySelectorAll('#ckb').forEach(e=>e.remove());state.me={n:'testci',c:COLORS[1],s:signOf(5,12),g:'Erkek',age:'25-34',bio:'',b:{d:12,m:5,y:1996},ad:'Test',soyad:'K',email:'t@ornek.com',provider:'email'};save();$('#onb').hidden=true;render();seedDemo();render();closeSheet();
FM_KANAL.kendi.url=location.origin+'/__yayin';R.fm='kendi';state.tab='akis';render();fmAkisHap();window.DOK=null;addEventListener('pointerdown',e=>{DOK=[e.clientX,e.clientY]},{once:true,capture:true});return [innerWidth,innerHeight,devicePixelRatio,!!document.querySelector('.fm-akis-i'),typeof (window.KulisEkran||{}).radyo]"""))
time.sleep(8); w, h = [int(x) for x in sh("wm", "size").split(":")[-1].strip().split("x")]
js("window._dur=e=>{e.preventDefault();e.stopPropagation()};['click','touchend'].forEach(t=>addEventListener(t,_dur,true))"); sh("input", "tap", str(w // 2), str(h // 2)); time.sleep(1); d = js("['click','touchend'].forEach(t=>removeEventListener(t,_dur,true));return [DOK,devicePixelRatio]"); print("kayma", d)
kx, ky = (w // 2 - d[0][0] * d[1], h // 2 - d[0][1] * d[1])
def bas(s):
    r = js(f"document.querySelectorAll('.ipb').forEach(e=>e.remove());const r=document.querySelector({json.dumps(s)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]"); sh("input", "tap", str(int(r[0] * d[1] + kx)), str(int(r[1] * d[1] + ky)))
js("scrollTo(0,0)"); time.sleep(2); print("üstte", js("const r=document.querySelector('.fm-akis-i').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!(e&&e.closest('.fm-akis-i'))||(e&&e.outerHTML.slice(0,200))"))
kayit = subprocess.Popen(["adb", "shell", "screenrecord", "--bit-rate", "6000000", "--time-limit", "150", "/sdcard/v.mp4"]); time.sleep(4)
bas(".fm-akis-i"); time.sleep(6); c = js("return FM.caliyor"); print("çalıyor", c); bas(".fm-akis-git"); time.sleep(5); js("closeSheet()"); time.sleep(2)
tus("KEYCODE_HOME"); time.sleep(4); sh("cmd", "statusbar", "expand-notifications"); time.sleep(6); sh("cmd", "statusbar", "collapse"); time.sleep(2)
tus("KEYCODE_SLEEP"); time.sleep(5); tus("KEYCODE_WAKEUP"); time.sleep(7)
sh("cmd", "media_session", "dispatch", "pause"); time.sleep(4); print("duraklatınca", js("return FM.caliyor")); sh("cmd", "media_session", "dispatch", "play"); time.sleep(5); print("yeniden", js("return FM.caliyor"))
sh("wm", "dismiss-keyguard"); time.sleep(3); sh("am", "start", "-W", "-n", P + "/.MainActivity"); time.sleep(4); bas(".fm-akis-i"); time.sleep(3); sh("cmd", "statusbar", "expand-notifications"); time.sleep(4); sh("cmd", "statusbar", "collapse"); time.sleep(2)
sh("pkill", "-INT", "screenrecord"); kayit.wait(30); time.sleep(3); print(adb("pull", "/sdcard/v.mp4", cikis + "/ham.mp4"))
