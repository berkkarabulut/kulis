// Arama aktarma sunucusu çalışıyor mu: iki uç SADECE aktarma üzerinden bağlanır, veri gidip gelir. Bilgi (kullanıcı, şifre, IP) yazdırmaz.
import { execSync } from "node:child_process";
import admin from "firebase-admin";
execSync("npm i --prefix /tmp/pw --no-audit --no-fund playwright-core@1.49.1", { stdio: "ignore" });
const { chromium } = (await import("/tmp/pw/node_modules/playwright-core/index.js")).default;
admin.initializeApp({ projectId: "kulis-1647d" });
const d = (await admin.firestore().doc("config/turn").get()).data() || {};
console.log("bilgi var:", !!(Array.isArray(d.urls) && d.u && d.p), "| adres sayısı:", (d.urls || []).length);
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage(); await p.goto("https://example.com");
for (const urls of [d.urls, ...(d.urls || []).map(x => [x])]) for (let i = 0; i < 3; i++) {
  const r = await p.evaluate(async ({ urls, u, c }) => {
    const cfg = { iceServers: [{ urls, username: u, credential: c }], iceTransportPolicy: "relay" };
    const a = new RTCPeerConnection(cfg), z = new RTCPeerConnection(cfg), t0 = performance.now(), tip = new Set(); let sizinti = 0;
    const ver = (x, y) => x.onicecandidate = e => { if (!e.candidate) return; tip.add(e.candidate.type); if (e.candidate.type !== "relay") sizinti++; y.addIceCandidate(e.candidate).catch(() => {}) };
    ver(a, z); ver(z, a);
    const k = a.createDataChannel("x"); z.ondatachannel = e => e.channel.onmessage = m => e.channel.send("geri" + m.data);
    const son = new Promise(r => { k.onopen = () => k.send("1"); k.onmessage = m => r(m.data === "geri1" ? "oldu" : "bozuk"); setTimeout(() => r("olmadi"), 15000) });
    await a.setLocalDescription(await a.createOffer()); await z.setRemoteDescription(a.localDescription); await z.setLocalDescription(await z.createAnswer()); await a.setRemoteDescription(z.localDescription);
    const s = await son; const o = { s, ms: Math.round(performance.now() - t0), tip: [...tip], sizinti }; a.close(); z.close(); return o;
  }, { urls, u: d.u, c: d.p });
  console.log("AKTARMA", urls.length > 1 ? "hepsi" : /tcp/.test(urls[0]) ? "tcp" : "udp", JSON.stringify(r));
}
await b.close();
