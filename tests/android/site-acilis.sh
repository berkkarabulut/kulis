#!/bin/bash
# Sıkıştırılmış paketle gerçek site (beta: ayrı test veritabanı, sayaçlara yazmaz) açılıyor mu, çöküyor mu?
set -u; O=$1; A=$2; AD=${3:-site}; adb() { timeout 60 "$(command -v adb)" "$@"; }; mkdir -p "$O"; P=$(adb shell getprop ro.build.version.sdk | tr -d '\r')
adb uninstall com.kulistr.app >/dev/null 2>&1; adb install -r "$A" | tail -1; adb logcat -b all -c
# Emülatörün interneti açılıştan sonra gelebiliyor; o an açılan uygulama "INTERNET_DISCONNECTED" gösterip boşuna kırmızı yanıyordu (26 Aralık 2026).
# Önce internet gerçekten çalışana kadar beklenir (ping). Sayfa yine internetsiz açılırsa uygulama kapatılıp en çok 3 kez daha açılır; her seferinde
# emülatörün internet durumu yazılır. İnternet varken açılmıyorsa bu uygulamanın hatasıdır ve test kırmızı kalır.
net() { adb shell ping -c 1 -W 3 8.8.8.8 2>/dev/null | grep -q "1 received" && echo var || { adb shell 'echo | toybox nc -w 4 kulistr.com 80 >/dev/null 2>&1 && echo var || echo yok' | tr -d '\r'; }; }
ag() { adb shell dumpsys connectivity | tr -d '\r' | grep -m1 -E "Active default network|NetworkAgentInfo" | cut -c1-160; }
for i in $(seq 40); do N=$(net); [ "$N" = var ] && break; sleep 3; done; echo "internet: $N ($i. deneme) $(ag)"
HATALI='(async()=>{const l=await (await fetch("http://127.0.0.1:9222/json")).json();const p=l.find(x=>x.type==="page");const w=new WebSocket(p.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);w.onmessage=m=>{const v=JSON.parse(m.data).result.result.value;console.log(v);process.exit(0)};w.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{returnByValue:true,expression:"/ERR_[A-Z_]+/.exec(document.body.innerText)?.[0]||\"acildi\""}}))})().catch(e=>{console.log("okunamadi "+e.message);process.exit(0)})'
for t in 1 2 3; do
  adb shell am start -W -n com.kulistr.app/.MainActivity >/dev/null; sleep 20
  PID=$(adb shell pidof com.kulistr.app | tr -d '\r'); adb forward --remove-all; adb forward tcp:9222 localabstract:webview_devtools_remote_$PID >/dev/null
  D=$(node -e "$HATALI"); echo "açılış $t: $D | internet: $(net) | $(ag)"; case "$D" in ERR_*) adb shell am force-stop com.kulistr.app; sleep 10;; *) break;; esac
done
adb shell am force-stop com.kulistr.app; sleep 1
adb shell am start -W -n com.kulistr.app/.MainActivity | grep -E "Status|TotalTime"; sleep 30
adb exec-out screencap -p > "$O/api$P-$AD.png"
PID=$(adb shell pidof com.kulistr.app | tr -d '\r'); adb forward --remove-all; adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
node -e '(async()=>{const l=await (await fetch("http://127.0.0.1:9222/json")).json();const w=new WebSocket(l.find(x=>x.type==="page").webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);w.onmessage=m=>{const v=JSON.parse(m.data).result.result.value;const eski=v.cr<80;const ok=v.nat&&v.yazi>100&&(v.kdb||eski);if(eski)v.not="emulatorun tarayicisi cok eski, site bilerek eski tarayici ekrani aciyor";console.log("SONUC api"+process.argv[1]+" site: "+(ok?"GECTI":"KALDI")+" "+JSON.stringify(v));process.exit(ok?0:1)};w.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{returnByValue:true,expression:"({url:location.href,cr:+(navigator.userAgent.match(/Chrome\\/(\\d+)/)||[])[1],yaziBas:document.body.innerText.slice(0,160),kdb:!!window.KDB,nat:Capacitor.isNativePlatform(),puan:typeof puanVar===\"function\"&&puanVar(),yazi:document.body.innerText.length})"}}))})().catch(e=>{console.log("SONUC site: KALDI",e.message);process.exit(1)})' "$P"; R=$?
# geri tuşu: site dinleyicisi çalışıyor mu (açık pencere kapanır, sonunda "çıkmak istiyor musun" çıkar, uygulama kapanmaz)
for i in 1 2 3 4; do adb shell input keyevent KEYCODE_BACK; sleep 2; done; adb exec-out screencap -p > "$O/api$P-$AD-geri.png"
echo "SONUC api$P $AD-geri: pid=$(adb shell pidof com.kulistr.app | tr -d '\r') (eskisi $PID)"
if adb logcat -d -b crash | grep -q com.kulistr.app; then echo "SONUC api$P $AD: KALDI (çöktü)"; adb logcat -d -b crash | head -40; exit 1; fi; exit $R
