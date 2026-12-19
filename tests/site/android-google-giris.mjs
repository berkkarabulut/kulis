// Emülatördeki Kulis uygulamasında "Google ile giriş"e basar ve sonucu yazar.
// adb forward tcp:9222 localabstract:webview_devtools_remote_<pid> yapılmış olmalı.
// Kullanım: node android-google-giris.mjs <etiket>  → /tmp/sonuc-<etiket>.json
const etiket = process.argv[2] || "deneme";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fs = await import("node:fs");

async function sayfaBul() {
  for (let i = 0; i < 30; i++) {
    try {
      const l = await (await fetch("http://127.0.0.1:9222/json")).json();
      const p = l.find(x => x.type === "page" && /kulistr\.com/.test(x.url));
      if (p) return p;
    } catch (e) { }
    await sleep(2000);
  }
  throw new Error("WebView sayfası bulunamadı");
}

const p = await sayfaBul();
console.log("Sayfa:", p.url);
const ws = new WebSocket(p.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const bek = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && bek.has(d.id)) { bek.get(d.id)(d); bek.delete(d.id); } };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; bek.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : r; };

// İstenen adrese git (canlı ya da beta)
const hedef = process.argv[3];
if (hedef) {
  await cdp("Page.enable");
  await cdp("Page.navigate", { url: hedef });
  await sleep(12000);
  console.log("Gidilen:", await ev("location.href"));
}

// Toast'ları yakala (kısa sürüp kaybolabilir)
await ev(`(()=>{window.__toastlar=[];const o=new MutationObserver(()=>{document.querySelectorAll('.toast,#toast,[class*=toast]').forEach(t=>{const s=(t.textContent||'').trim();if(s&&!window.__toastlar.includes(s))window.__toastlar.push(s)})});o.observe(document.body,{subtree:true,childList:true,characterData:true});return 1})()`);

// Site hazır olsun
for (let i = 0; i < 30; i++) { if (await ev(`!!window.KDB`)) break; await sleep(2000); }
const durum = await ev(`({native: !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()), eklenti: !!(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.FirebaseAuthentication), kdb: !!window.KDB, ver: (document.querySelector('meta[name=kulis-ver]')||{}).content||'', giris: !!(window.KDB&&window.KDB.uid)})`);
console.log("Durum:", JSON.stringify(durum));

// Google butonunu görünür yap ve bas
const gorunurG = `(()=>{const b=[...document.querySelectorAll('[data-prov="google"]')].find(x=>x.offsetParent!==null);return b||null})()`;
let bulundu = await ev(`!!${gorunurG}`);
if (!bulundu) {
  await ev(`(()=>{try{if(typeof startOnb==='function'){startOnb();return 'startOnb'}}catch(e){}const c=[...document.querySelectorAll('button,a,[role=button]')].find(x=>x.offsetParent!==null&&/giriş yap|üye ol|kayıt ol|katıl|giriş/i.test(x.innerText||''));if(c){c.click();return c.innerText}return ''})()`);
  await sleep(2500);
  bulundu = await ev(`!!${gorunurG}`);
}
console.log("Google butonu:", bulundu);
// "klasik": yedek yolu doğrudan dene (Credential Manager'sız klasik Google hesap seçicisi açılmalı)
if (etiket === "klasik") {
  await ev(`(window.__klasik="bekliyor", window.Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle({useCredentialManager:false}).then(()=>window.__klasik="tamam").catch(e=>window.__klasik="hata: "+(e&&e.message)), 1)`);
  await sleep(9000);
  const k = await ev(`window.__klasik`);
  console.log("Sonuç:", JSON.stringify({ etiket, durum, klasik: k }));
  ws.close(); process.exit(0);
}
const tik = bulundu ? await ev(`(()=>{const b=${gorunurG};b.click();return (b.innerText||'').trim()})()`) : "";
console.log("Basıldı:", tik);
await sleep(9000);
const toastlar = await ev(`window.__toastlar`);
const govde = await ev(`(document.body.innerText||'').match(/Google ile giriş olmadı[^\\n]*/g)||[]`);
const sonuc = { etiket, durum, bulundu, toastlar, govde };
console.log("Sonuç:", JSON.stringify(sonuc));
fs.writeFileSync(`/tmp/sonuc-${etiket}.json`, JSON.stringify(sonuc));
ws.close();
process.exit(0);
