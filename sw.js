// Kulis service worker: sayfa her zaman ağdan taze gelir, internet yoksa son kopya açılır.
// Ayrıca telefona/tarayıcıya gelen anlık bildirimleri (Firebase Cloud Messaging) gösterir.
const CACHE = "kulis-beb72a19e6";
// Hız: adı içeriğinden gelen dosyalar (assets/) ve yazı tipleri güncellemede silinmez, ayrı kutularda kalır.
// Böylece bir güncellemede sadece gerçekten değişen dosya yeniden iner.
const VARLIK_KUTU = "kulis-varlik", FONT_KUTU = "kulis-font";
const VARLIK = ["assets/app.75ad18809e.js","assets/kulis-db.2dbbe7e9d7.js","assets/gec-admin.c93300b24a.js","assets/gec-yasal.66dbbbff28.js"];
const KALICI = [VARLIK_KUTU, FONT_KUTU];
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== CACHE && !KALICI.includes(k)).map(k => caches.delete(k)));
    // artık kullanılmayan eski sürüm dosyalarını at (telefonda yer kaplamasın)
    try {
      const vk = await caches.open(VARLIK_KUTU), guncel = new Set(VARLIK.map(v => new URL(v, self.registration.scope).href));
      for (const r of await vk.keys()) if (!guncel.has(r.url)) await vk.delete(r);
    } catch (err) {}
    await self.clients.claim();
  })());
});
// degismez: adı içeriğinden gelen dosya, telefonda varsa hiç yeniden indirilmez
function kutuIle(e, r, kutu, degismez) {
  e.respondWith(caches.open(kutu).then(c => c.match(r).then(hit => {
    if (hit && degismez) return hit;
    const net = fetch(r).then(res => { if (res.ok || res.type === "opaque") { const cp = res.clone(); c.put(r, cp); } return res; });
    return hit || net;
  })));
}
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  if (/\/beta\//.test(r.url)) return; // test sürümüne karışma
  if (r.headers.has("range") || /\.(mp4|webm|mov)$/i.test(r.url.split("?")[0])) return; // video: tarayıcı parça parça indirir, önbelleğe karışma
  const url = new URL(r.url);
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", cp)); return res; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  if (url.origin === location.origin && /\/assets\/[^/]+\.[0-9a-f]{10}\.js$/.test(url.pathname)) return kutuIle(e, r, VARLIK_KUTU, true);
  if (url.host.endsWith("fonts.gstatic.com") || url.host.endsWith("fonts.googleapis.com")) return kutuIle(e, r, FONT_KUTU, url.host.endsWith("fonts.gstatic.com"));
  if (url.origin === location.origin) return kutuIle(e, r, CACHE);
});

// ---- Anlık bildirim ----
self.addEventListener("push", e => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (err) { p = { data: { body: e.data && e.data.text() } }; }
  const d = p.data || p.notification || {};
  // ana ekrana eklenen Kulis: simgenin üstündeki sayı (destekleyen telefon ve bilgisayarda)
  const sayi = parseInt(d.rozet, 10);
  if (sayi >= 0 && self.navigator && self.navigator.setAppBadge) e.waitUntil(self.navigator.setAppBadge(sayi).catch(() => {}));
  e.waitUntil((async () => {
    // Site açık ve ekrandaysa site kendi içinde gösteriyor. Ama bildirimi HİÇ göstermemek olmaz: iPhone (ve Chrome)
    // gösterilmeyen her bildirimi "sessiz" sayar, birkaç kez olunca o telefonun bildirim kaydını sessizce iptal eder
    // ve kişiye bir daha hiçbir bildirim gitmez. O yüzden sessiz bir bildirim gösterilip hemen kapatılır.
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (wins.some(w => w.visibilityState === "visible")) {
      const tag = "kulis-acik";
      try {
        await self.registration.showNotification(d.title || "Kulis", { body: d.body || "", icon: "icons/icon-192.png", badge: "icons/bildirim-rozet.png", tag, silent: true, renotify: false, data: { link: d.link || "./" } });
        await new Promise(r => setTimeout(r, 120));
        (await self.registration.getNotifications({ tag })).forEach(n => n.close());
      } catch (err) {}
      return;
    }
    await self.registration.showNotification(d.title || "Kulis", {
      body: d.body || "", icon: "icons/icon-192.png", badge: "icons/bildirim-rozet.png",
      tag: d.tag || "kulis", renotify: true, data: { link: d.link || "./" },
      ...(d.tag === "call" ? { requireInteraction: true, vibrate: [500, 300, 500, 300, 500, 300, 500] } : {})
    });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || "./";
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if ("focus" in w) { try { w.postMessage({ tip: "bildirim-git", link }); } catch (err) {} await w.focus(); return; }
    }
    await self.clients.openWindow(link);
  })());
});
