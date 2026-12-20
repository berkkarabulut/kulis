# AppDelegate.swift: bildirim anahtarını (APNs) Capacitor'a ilet (Firebase Messaging iOS'ta bunu istiyor)
import sys
p = sys.argv[1]; s = open(p).read()
if "capacitorDidRegisterForRemoteNotifications" not in s:
    ek = '''
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
'''
    i = s.rstrip().rfind("}")
    s = s[:i] + ek + s[i:]
    open(p, "w").write(s)
print("AppDelegate hazır")
