# Gelen aramayı WhatsApp gibi gösteren parça (KulisArama.java) Android projesine eklenir. "npx cap sync"ten sonra, capacitor/ klasöründen çalışır.
import shutil, sys
M = "android/app/src/main/AndroidManifest.xml"; s = open(M).read()
if "KulisArama" not in s:
    if "xmlns:tools=" not in s: s = s.replace("<manifest ", '<manifest xmlns:tools="http://schemas.android.com/tools" ', 1)
    s = s.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />\n    <uses-permission android:name="android.permission.VIBRATE" />', 1)
    P = "io.capawesome.capacitorjs.plugins.firebase.messaging.MessagingService"
    ek = f'''
        <service android:name="{P}" tools:node="remove" />
        <service android:name=".KulisArama$Servis" android:exported="false"><intent-filter><action android:name="com.google.firebase.MESSAGING_EVENT" /></intent-filter></service>
        <receiver android:name=".KulisArama$Reddet" android:exported="false" />
        <activity android:name=".KulisArama$Ekran" android:exported="false" android:excludeFromRecents="true" android:launchMode="singleInstance" android:taskAffinity="" android:theme="@android:style/Theme.Material.NoActionBar" />
'''
    if "--deneme" in sys.argv: ek += '        <receiver android:name=".AramaDeneme" android:exported="true" />\n'  # sadece emülatör testinde
    i = s.index("</application>"); s = s[:i] + ek + "    " + s[i:]
    if "USE_FULL_SCREEN_INTENT" not in s: raise SystemExit("HATA: AndroidManifest beklenen halde değil")
    open(M, "w").write(s)
# bildirim eklentisi Firebase'i dışarı açmıyor; aynı sürüm uygulamaya da eklenir
G = "android/app/build.gradle"; g = open(G).read()
if "firebase-messaging" not in g:
    import re
    E = open("node_modules/@capacitor-firebase/messaging/android/build.gradle").read(); v = re.search(r"firebaseMessagingVersion[^'\n]*'([0-9.]+)'", E)
    if not v or g.count("dependencies {") != 1: raise SystemExit("HATA: build.gradle beklenen halde değil")
    open(G, "w").write(g.replace("dependencies {", f'dependencies {{\n    implementation "com.google.firebase:firebase-messaging:{v[1]}"', 1))
shutil.copy("yamalar/KulisArama.java", "android/app/src/main/java/com/kulistr/app/KulisArama.java")
print("Arama bildirimi eklendi")
