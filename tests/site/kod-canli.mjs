// Canlı sitede, Instagram'ın uygulama içi tarayıcısı gibi davranarak yeni üye kod isteği atar.
// Hesap açmaz: sadece kod ister, kodu girmez.
import { chromium, devices } from "playwright";
const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36 Instagram 361.0.0.46.88 Android (34/14; 450dpi; 1080x2340; samsung; SM-A546E; a54x; s5e8835; tr_TR; 674675155)",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 361.0.0.32.82 (iPhone15,3; iOS 18_1; tr_TR; tr; scale=3.00; 1290x2796; 674117118)"
};
let hepsiOk = true;
for (const [ad, ua] of Object.entries(UA)) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...(ad === "iphone" ? devices["iPhone 14"] : devices["Pixel 7"]), userAgent: ua, locale: "tr-TR" });
  const p = await ctx.newPage();
  const log = [];
  p.on("response", r => { const u = r.url(); if (/epostaKodu|misafirOlay|recaptcha|appcheck/i.test(u)) log.push(`${r.status()} ${u.split("?")[0].replace("https://", "").slice(0, 90)}`); });
  p.on("pageerror", e => log.push("SAYFA HATASI: " + String(e && e.message || e).slice(0, 200)));
  await p.goto("https://kulistr.com/?_=" + Date.now(), { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(6000);
  for (const t of ["Şimdilik hayır"]) { const x = p.getByRole("button", { name: t }); if (await x.count()) await x.first().click().catch(() => {}); }
  await p.getByRole("button", { name: "Ücretsiz katıl" }).first().click();
  await p.waitForTimeout(1500);
  await p.getByRole("button", { name: "E-posta ile kaydol" }).click();
  await p.waitForTimeout(600);
  const giris = p.getByRole("textbox", { name: /E-posta adresin/ });
  await giris.fill(`mberkarabulut+ig${ad}${Date.now() % 100000}@gmail.com`);
  const t0 = Date.now();
  await p.getByRole("button", { name: "Kod gönder" }).click();
  let ok = false;
  try { await p.getByRole("heading", { name: "Kodu yaz" }).waitFor({ timeout: 25000 }); ok = true; } catch (e) {}
  const sure = ((Date.now() - t0) / 1000).toFixed(1);
  const toast = await p.evaluate(() => { const t = document.querySelector(".toast, #toast"); return t ? t.textContent.trim() : ""; }).catch(() => "");
  console.log(`\n=== ${ad.toUpperCase()} Instagram tarayıcısı: ${ok ? "KOD EKRANI AÇILDI" : "KOD EKRANI AÇILMADI"} (${sure} sn) ${toast ? "· uyarı: " + toast : ""}`);
  console.log(log.join("\n"));
  const png = await p.screenshot();
  console.log(`EKRAN ${ad} ${png.toString("base64")}`);
  if (!ok) hepsiOk = false;
  await b.close();
}
process.exit(hepsiOk ? 0 : 1);
