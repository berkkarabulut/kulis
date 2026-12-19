#!/bin/bash
# android-google-test.yml içinden emülatörde çalışır
set -u
mkdir -p /tmp/kg
adb install -r /tmp/kulis-debug.apk
adb shell dumpsys account | grep -i "Account {" | head -3; echo "(yukarıda hesap yoksa telefonda Google hesabı yok demektir)"
dene() { # $1 etiket, $2 adres
  adb shell am force-stop com.kulistr.app; adb shell pm clear com.kulistr.app >/dev/null
  adb logcat -c
  adb shell am start -n com.kulistr.app/.MainActivity
  sleep 20
  PID=$(adb shell pidof com.kulistr.app | tr -d '\r')
  S=$(adb shell cat /proc/net/unix | grep -o "webview_devtools_remote_$PID" | head -1)
  echo "pid=$PID soket=$S"
  adb forward --remove-all; adb forward tcp:9222 localabstract:$S
  # Uygulama beta'ya yönlendirilmiş; canlıyı denemek için WebView'i canlıya götür
  node tests/site/android-google-giris.mjs "$1" "$2" | tee /tmp/kg/$1.txt
  adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp" | tee -a /tmp/kg/$1.txt
  adb shell screencap -p /sdcard/e.png && adb pull /sdcard/e.png /tmp/kg/$1.png >/dev/null
  adb logcat -d | grep -iE "FirebaseAuthentication|Credential|GoogleSignIn|SignInHub|NoCredential|chromium.*Google" | head -60 >> /tmp/kg/$1.txt
  adb shell input keyevent KEYCODE_BACK; sleep 2
}
dene canli "https://kulistr.com/?src=cap"
dene beta "https://kulistr.com/beta/?src=cap"
dene klasik "https://kulistr.com/?src=cap"
echo "================ ÖZET ================"
for e in canli beta klasik; do echo "--- $e"; grep -E "^Sonuç|mCurrentFocus" /tmp/kg/$e.txt; done
# Beta (yeni kod) şartları: hata toast'ı yok, Google'ın ekranı açık
B=/tmp/kg/beta.txt
if grep -q "Google ile giriş olmadı" $B; then echo "BAŞARISIZ: beta'da hata çıktı"; exit 1; fi
if ! grep -E "mCurrentFocus" $B | grep -q "com.google.android.gms"; then echo "BAŞARISIZ: beta'da Google hesap seçicisi açılmadı"; exit 1; fi
K=/tmp/kg/klasik.txt
if grep -q '"klasik":"hata' $K; then echo "BAŞARISIZ: klasik seçici hata verdi"; exit 1; fi
if ! grep -E "mCurrentFocus" $K | grep -q "com.google.android.gms"; then echo "BAŞARISIZ: klasik Google seçicisi açılmadı"; exit 1; fi
echo "BAŞARILI: yedek yol (klasik seçici) açılıyor"
echo "BAŞARILI: beta'da Google hesap seçicisi açıldı, hata yok"
