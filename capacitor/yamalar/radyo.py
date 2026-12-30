# Kulis FM telefon kilitliyken de çalsın (KulisRadyo.java) Android projesine eklenir. "npx cap sync"ten sonra, capacitor/ klasöründen çalışır.
import shutil
M = "android/app/src/main/AndroidManifest.xml"; s = open(M).read()
if "KulisRadyo" not in s:
    net = '<uses-permission android:name="android.permission.INTERNET" />'
    if s.count(net) != 1: raise SystemExit("HATA: AndroidManifest beklenen halde değil")
    izin = "".join(f'\n    <uses-permission android:name="android.permission.{x}" />' for x in ("FOREGROUND_SERVICE", "FOREGROUND_SERVICE_MEDIA_PLAYBACK", "WAKE_LOCK") if f'permission.{x}"' not in s)
    s = s.replace(net, net + izin)
    i = s.index("</application>")
    s = s[:i] + '    <service android:name=".KulisRadyo" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n    ' + s[i:]
    open(M, "w").write(s)
shutil.copy("yamalar/KulisRadyo.java", "android/app/src/main/java/com/kulistr/app/KulisRadyo.java")
print("Radyo servisi eklendi")
