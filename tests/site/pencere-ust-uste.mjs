import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
let hata=0;
for (const vp of [{width:360,height:640},{width:412,height:915},{width:1280,height:800}]) {
  const p = await (await b.newContext({ viewport: vp })).newPage();
  await p.route(u => !/127\.0\.0\.1/.test(u.toString()), r => r.abort());
  await p.goto("http://127.0.0.1:8765/", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    try{localStorage.removeItem("kulis_yenilik_gordu")}catch(e){}
    showYenilikler(true); await new Promise(r=>setTimeout(r,300));
    const once=!!document.querySelector("#ynk");
    yasalOnayEkrani(); await new Promise(r=>setTimeout(r,300));
    const sonra={ynk:!!document.querySelector("#ynk"),yo:!!document.querySelector("#yoAsk")};
    showYenilikler(true); await new Promise(r=>setTimeout(r,300));
    // sözleşme onayı ile tanıtım pencereleri (App Store, Instagram) üst üste binmesin
    document.querySelectorAll("#yoAsk,#ynk").forEach(x=>x.remove());localStorage.removeItem("kulis_popup_gun");
    const hakOnce=popupHakki();apsTanitPenceresi("test");await new Promise(r=>setTimeout(r,300));yasalOnayEkrani();await new Promise(r=>setTimeout(r,500));
    const onay={hakOnce,tanitim:$("#scrim").classList.contains("open"),yo:!!document.querySelector("#yoAsk"),acikkenHak:popupHakki()};document.querySelector("#yoAsk").remove();onay.sonraHak=popupHakki();
    return {onay,once,sonra,yeniden:!!document.querySelector("#ynk"),gordu:localStorage.getItem("kulis_yenilik_gordu")};
  });
  const ok = r.once && !r.sonra.ynk && r.sonra.yo && !r.yeniden && r.onay.hakOnce && !r.onay.tanitim && r.onay.yo && !r.onay.acikkenHak && !r.onay.sonraHak && r.gordu!=="2026-12-13";
  if(!ok)hata++; console.log(ok?"✅":"❌", vp.width, JSON.stringify(r));
}
await b.close(); console.log(hata?"❌":"✅ hepsi geçti"); process.exit(hata?1:0);
