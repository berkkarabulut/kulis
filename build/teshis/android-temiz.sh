mkdir -p /tmp/ek; adb wait-for-device
adb install -r /tmp/p/kulis.apk; adb logcat -c
adb shell monkey -p com.kulistr.app -c android.intent.category.LAUNCHER 1 >/dev/null
for t in 8 15 30 45; do sleep $([ $t = 8 ] && echo 8 || ([ $t = 15 ] && echo 7 || echo 15)); adb exec-out screencap -p > /tmp/ek/$t.png; done
echo "UST: $(adb shell dumpsys activity activities | grep -E 'ResumedActivity' | head -2)"
echo "PID: $(adb shell pidof com.kulistr.app)"
adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull /sdcard/u.xml /tmp/ek/ >/dev/null 2>&1; grep -oE 'text="[^"]{2,60}"' /tmp/ek/u.xml | head -40
echo "=== COKME"; adb logcat -d -b crash | head -60
echo "=== KONSOL"; adb logcat -d | grep -E "Capacitor|chromium|AndroidRuntime" | grep -iE "error|exception|fatal|uncaught|fail" | cut -c1-260 | head -40
adb shell dumpsys package com.google.android.webview | grep versionName | head -1
