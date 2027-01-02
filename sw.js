// Kulis service worker: sayfa her zaman ağdan taze gelir, internet yoksa son kopya açılır.
// Ayrıca telefona/tarayıcıya gelen anlık bildirimleri (Firebase Cloud Messaging) gösterir.
const CACHE = "kulis-b7cee23d7f";
// Hız: adı içeriğinden gelen dosyalar (assets/) ve yazı tipleri güncellemede silinmez, ayrı kutularda kalır.
// Böylece bir güncellemede sadece gerçekten değişen dosya yeniden iner.
const VARLIK_KUTU = "kulis-varlik", FONT_KUTU = "kulis-font";
const VARLIK = ["assets/app.6a88cc2c3d.js","assets/kulis-db.a8c816ff8a.js","assets/gec-avatar.e84a2e6fe5.js","assets/gec-dogumgunu.bcc02d6df9.js","assets/gec-yeniyil.b13e9ff70a.js","assets/gec-gokyuzu.3d39bf8e44.js","assets/gec-admin.084a1f7ad6.js","assets/gec-yasal.dd8efeae36.js","assets/gec-kare.0a3e114154.js"];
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
const SURUM = 'name="kulis-ver" content="b7cee23d7f"';
async function kopyaYaz(res) { const t = await res.clone().text(); if (t.includes(SURUM)) await (await caches.open(CACHE)).put("./index.html", res); }
async function kopyaHazir() {
  try {
    const c = await (await caches.open(CACHE)).match("./index.html"); if (!c || !(await c.clone().text()).includes(SURUM)) return null;
    const k = await caches.open(VARLIK_KUTU), v = await Promise.all(VARLIK.slice(0, 2).map(x => k.match(new URL(x, self.registration.scope).href)));
    return v.every(Boolean) ? c : null;
  } catch (err) { return null; }
}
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
    // Ana sayfa: internet 1,2 saniyede cevap vermezse telefondaki kopya açılır, taze sayfa arkadan iner (26 Aralık 2026).
    // Kopya sadece BU sürümse ve kod dosyaları da telefondaysa kullanılır; yoksa eskisi gibi internet beklenir (yarım sürüm açılıp boş kalmasın).
    // Sürüm yenilemesi (?_v=...) ve bağlantılı açılışlar hep internetten gelir. Kutuya sadece ana sayfa yazılır (eskiden /itiraf/ sayfaları da yazılıyordu).
    const kok = new URL(self.registration.scope).pathname, ana = url.pathname === kok || url.pathname === kok + "index.html";
    const net = fetch(r).then(res => { if (ana && res.ok) { const cp = res.clone(); e.waitUntil(kopyaYaz(cp).catch(() => {})); } return res; });
    if (!ana || url.search) { e.respondWith(net.catch(() => caches.match("./index.html").then(c => c || Response.error()))); return; }
    e.respondWith((async () => {
      const yedek = new Promise(ok => setTimeout(ok, 1200)).then(kopyaHazir).then(c => c || net);
      try { return await Promise.race([net, yedek]); } catch (err) { return (await caches.match("./index.html")) || Response.error(); }
    })());
    e.waitUntil(net.catch(() => {}));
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
      ...(d.tag === "call" ? { requireInteraction: true, vibrate: [500, 300, 500, 300, 500, 300, 500],
        // telefon rehberi gibi: yeşil Cevapla, kırmızı Reddet (iPhone tarayıcısı buton göstermez, bildirime dokununca arama açılır)
        data: { link: d.link || "./", red: d.red || "" }, actions: [{ action: "cevap", title: "✅ Cevapla" }, ...(d.red ? [{ action: "red", title: "❌ Reddet" }] : [])] } : {})
    });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const nd = e.notification.data || {};
  // Reddet: Kulis açılmadan arayana "cevap veremiyor" gider (functions aramaReddet, adres imzalı)
  if (e.action === "red" && nd.red) { e.waitUntil(fetch(nd.red, { method: "POST", mode: "no-cors" }).catch(() => {})); return; }
  const link = (nd.link || "./") + (e.action === "cevap" ? "&cevap=1" : "");
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if ("focus" in w) { try { w.postMessage({ tip: "bildirim-git", link }); } catch (err) {} await w.focus(); return; }
    }
    await self.clients.openWindow(link);
  })());
});
