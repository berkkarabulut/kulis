#!/bin/bash
# Sıkıştırılmış paketle gerçek site (beta: ayrı test veritabanı, sayaçlara yazmaz) açılıyor mu, çöküyor mu?
set -u; O=$1; A=$2; AD=${3:-site}; adb() { timeout 60 "$(command -v adb)" "$@"; }; mkdir -p "$O"; P=$(adb shell getprop ro.build.version.sdk | tr -d '\r')
adb uninstall com.kulistr.app >/dev/null 2>&1; adb install -r "$A" | tail -1; adb logcat -b all -c
# emülatörün interneti açılıştan sonra gelebiliyor: gelmeden uygulama açılırsa "INTERNET_DISCONNECTED" çıkıp boşuna kırmızı yanıyordu (26 Aralık 2026)
for i in $(seq 45); do adb shell dumpsys connectivity | grep -q "VALIDATED" && { echo "internet geldi ($((i*2)) sn)"; break; }; [ $i = 10 ] && { adb shell svc wifi disable; sleep 2; adb shell svc wifi enable; adb shell svc data enable; }; sleep 2; done
adb shell am start -W -n com.kulistr.app/.MainActivity | grep -E "Status|TotalTime"; sleep 30
adb exec-out screencap -p > "$O/api$P-$AD.png"
PID=$(adb shell pidof com.kulistr.app | tr -d '\r'); adb forward --remove-all; adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
node -e '(async()=>{const l=await (await fetch("http://127.0.0.1:9222/json")).json();const w=new WebSocket(l.find(x=>x.type==="page").webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);w.onmessage=m=>{const v=JSON.parse(m.data).result.result.value;const eski=v.cr<80;const ok=v.nat&&v.yazi>100&&(v.kdb||eski);if(eski)v.not="emulatorun tarayicisi cok eski, site bilerek eski tarayici ekrani aciyor";console.log("SONUC api"+process.argv[1]+" site: "+(ok?"GECTI":"KALDI")+" "+JSON.stringify(v));process.exit(ok?0:1)};w.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{returnByValue:true,expression:"({url:location.href,cr:+(navigator.userAgent.match(/Chrome\\/(\\d+)/)||[])[1],yaziBas:document.body.innerText.slice(0,160),kdb:!!window.KDB,nat:Capacitor.isNativePlatform(),puan:typeof puanVar===\"function\"&&puanVar(),yazi:document.body.innerText.length})"}}))})().catch(e=>{console.log("SONUC site: KALDI",e.message);process.exit(1)})' "$P"; R=$?
# geri tuşu: site dinleyicisi çalışıyor mu (açık pencere kapanır, sonunda "çıkmak istiyor musun" çıkar, uygulama kapanmaz)
for i in 1 2 3 4; do adb shell input keyevent KEYCODE_BACK; sleep 2; done; adb exec-out screencap -p > "$O/api$P-$AD-geri.png"
echo "SONUC api$P $AD-geri: pid=$(adb shell pidof com.kulistr.app | tr -d '\r') (eskisi $PID)"
if adb logcat -d -b crash | grep -q com.kulistr.app; then echo "SONUC api$P $AD: KALDI (çöktü)"; adb logcat -d -b crash | head -40; exit 1; fi; exit $R
