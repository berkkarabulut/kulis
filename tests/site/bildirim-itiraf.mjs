// Bildirim ve itiraf düzenleme testi (20 Aralık 2026). Demo kipinde, sunucu gerekmez; 3 ekran boyutunda.
// - Zili açmak mesaj bildirimini okundu yapmaz: sohbet okunmamış kalır, zildeki sayı söner. Diğer bildirimler okundu olur.
// - Bildirim listede yokken (son 60'tan düşmüş) okunmamış sohbet en az 1 sayı gösterir.
// - Gidecek yeri olmayan bildirim (duyuru, şikâyet sonucu) ayrıntı penceresi açar; Kulis Saati Akış'a götürür; yorum bildirimi itirafı açar.
// - İtirafı düzenle: menüde buton, kurallar (kısa metin, iletişim bilgisi), kaydedince metin değişir ve sağ üstte "düzenlendi".
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/bildirim-itiraf.mjs
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "/tmp/bildirim-itiraf";
fs.mkdirSync(EKRAN, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const CIHAZLAR = [["iphone", devices["iPhone 13"], "koyu"], ["kucuk320", { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "acik"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "koyu"]];
for (const [cad, cihaz, tema] of CIHAZLAR) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("kulis_tema", t) }, tema === "acik" ? "acik" : "koyu");
  const p = await ctx.newPage(), hata = [], on = `[${cad}] `;
  p.on("pageerror", e => hata.push(String(e).slice(0, 200)));
  try {
    await p.goto(SITE);
    await p.waitForFunction(() => typeof drawChat === "function" && typeof U !== "undefined" && Object.keys(U).length > 1, null, { timeout: 20000 });
    await p.waitForTimeout(800);
    await p.evaluate(() => { const ob = document.querySelector("#onb"); if (ob) ob.hidden = true; document.querySelectorAll("#ckb").forEach(x => x.remove());
      state.me = state.me || { n: "test_ben", s: "koc", g: "Erkek", c: "#f80" }; state.premium = true;
      const [k1, k2] = Object.keys(U); const now = Date.now();
      state.chats = [{ u: k1, id: "c1", status: "open", msgs: [{ me: false, t: "selam", ts: now - 6e4 }], lastBy: k1, lastAt: now - 6e4, unread: true, from: null },
        { u: k2, id: "c2", status: "open", msgs: [{ me: false, t: "naber", ts: now - 9e4 }], lastBy: k2, lastAt: now - 9e4, unread: true, from: null }];
      // c1'in mesaj bildirimi var (3 mesaj); c2'ninki listeden düşmüş (yok)
      state.notifs = [{ id: "dm_c1", type: "dm", n: 3, text: "3 yeni mesaj", go: { chat: k1 }, u: k1, ts: now - 6e4, read: false },
        { id: "cm1", type: "cm", text: "itirafına yorum yaptı", go: { post: state.posts && state.posts[0] && state.posts[0].id }, u: k2, ts: now - 7e4, read: false },
        { id: "du1", type: "duyuru", text: "Kulis'te yeni özellik var: itiraflarını artık düzenleyebilirsin. Hemen bir dene!", go: null, ts: now - 8e4, read: false },
        { id: "rp1", type: "rapor", text: "Şikâyetini inceledik, gerekli işlem yapıldı. Teşekkürler.", go: null, ts: now - 9e4, read: false },
        { id: "ks1", type: "kulissaati", text: "Kulis Saati başladı.", go: null, ts: now - 1e5, read: false }];
      state.tab = "mesajlar"; render() });
    await p.waitForTimeout(300);
    const liste = () => p.evaluate(() => state.chats.map(c => ({ say: okunmamisSayi(c), oku: sohbetOkunmamis(c) })));
    let l = await liste();
    kaydet(on + "Okunmamış sohbette bildirim sayısı (3) görünüyor", l[0].say === 3, JSON.stringify(l[0]));
    kaydet(on + "Bildirimi listeden düşmüş okunmamış sohbet yine de 1 gösteriyor", l[1].say === 1 && l[1].oku, JSON.stringify(l[1]));
    let pip = await p.evaluate(() => { const b = document.querySelector("#bellPip"); return b && !b.hidden ? b.textContent : "" });
    kaydet(on + "Zilde 5 yeni bildirim", pip === "5", pip);
    // zili aç
    await p.evaluate(() => showNotifs()); await p.waitForTimeout(300);
    await p.screenshot({ path: `${EKRAN}/${cad}-zil.png` });
    await p.evaluate(() => closeSheet()); await p.waitForTimeout(250);
    await p.evaluate(() => render());
    l = await liste();
    const dm = await p.evaluate(() => state.notifs.find(n => n.id === "dm_c1").read), di = await p.evaluate(() => state.notifs.filter(n => n.id !== "dm_c1").every(n => n.read));
    kaydet(on + "Zili açınca mesaj bildirimi okundu olmadı", dm === false);
    kaydet(on + "Zili açınca sohbet hâlâ okunmamış (3)", l[0].say === 3 && l[0].oku, JSON.stringify(l[0]));
    kaydet(on + "Zili açınca diğer bildirimler okundu oldu", di);
    pip = await p.evaluate(() => { const b = document.querySelector("#bellPip"); return b && !b.hidden ? b.textContent : "" });
    kaydet(on + "Zildeki sayı söndü", pip === "", pip);
    const satir = await p.evaluate(() => { const r = document.querySelector('.row[data-chat="0"] .sl-say'); return r ? r.textContent : "" });
    kaydet(on + "Sohbet listesinde okunmamış sayısı görünüyor", satir === "3", satir);
    // "Tümünü okundu işaretle" de mesajı okundu yapmasın
    await p.evaluate(() => { state.notifs.push({ id: "lk1", type: "like", text: "seni beğendi", ts: Date.now(), read: false }); showNotifs() });
    await p.waitForTimeout(200);
    await p.evaluate(() => { const a = document.querySelector("#nfAll"); a && a.click() }); await p.waitForTimeout(250);
    kaydet(on + "'Tümünü okundu işaretle' mesaj bildirimini okundu yapmadı", await p.evaluate(() => state.notifs.find(n => n.id === "dm_c1").read === false && state.notifs.find(n => n.id === "lk1").read));
    await p.evaluate(() => closeSheet());
    // yeni mesaj gelince zil yeniden yanar
    await p.evaluate(() => { const n = state.notifs.find(x => x.id === "dm_c1"); n.ts = Date.now(); n.n = 4; render() });
    pip = await p.evaluate(() => { const b = document.querySelector("#bellPip"); return b && !b.hidden ? b.textContent : "" });
    kaydet(on + "Aynı sohbetten yeni mesaj gelince zil yeniden yandı", pip === "1", pip);
    // sohbeti açınca okundu
    await p.evaluate(() => { openChat(0) }); await p.waitForTimeout(300);
    await p.evaluate(() => { closeChat(); state.chats[0].unread = false; state.notifs.find(n => n.id === "dm_c1").read = true; render() });
    l = await liste();
    kaydet(on + "Sohbet açılıp okununca sayı kalktı", l[0].say === 0, JSON.stringify(l[0]));

    // ---- bildirime dokununca ----
    await p.evaluate(() => bildirimeGit(state.notifs.find(n => n.id === "du1"))); await p.waitForTimeout(500);
    let det = await p.evaluate(() => { const d = document.querySelector(".nf-detay"); return d ? d.textContent : "" });
    kaydet(on + "Duyuruya dokununca metnin tamamı açıldı", /itiraflarını artık düzenleyebilirsin/.test(det));
    await p.screenshot({ path: `${EKRAN}/${cad}-duyuru.png` });
    await p.evaluate(() => document.querySelector("#nfdTamam").click()); await p.waitForTimeout(250);
    await p.evaluate(() => bildirimeGit(state.notifs.find(n => n.id === "rp1"))); await p.waitForTimeout(500);
    det = await p.evaluate(() => { const d = document.querySelector(".nf-detay"); return d ? d.textContent : "" });
    kaydet(on + "Şikâyet sonucuna dokununca metin açıldı", /Şikâyetini inceledik/.test(det));
    await p.evaluate(() => { document.querySelector("#nfdHepsi").click() }); await p.waitForTimeout(300);
    kaydet(on + "'Tüm bildirimler' bildirim listesini açtı", await p.evaluate(() => !!document.querySelector("#sheet [data-nf]")));
    await p.evaluate(() => closeSheet());
    await p.evaluate(() => { state.tab = "mesajlar"; render(); bildirimeGit(state.notifs.find(n => n.id === "ks1")) }); await p.waitForTimeout(300);
    kaydet(on + "Kulis Saati bildirimi Akış'a götürdü", await p.evaluate(() => state.tab === "akis"));
    const pid = await p.evaluate(() => { const x = allPosts()[0]; return x && x.id });
    await p.evaluate(id => bildirimeGit({ id: "cm2", type: "cm", text: "yorum", go: { post: id }, ts: Date.now(), read: false }), pid); await p.waitForTimeout(500);
    kaydet(on + "Yorum bildirimi itirafı açtı", await p.evaluate(() => document.querySelector("#scrim").classList.contains("open")));
    await p.evaluate(() => closeSheet());

    // ---- itirafı düzenle ----
    await p.evaluate(() => { const now = Date.now(); state.myPosts = state.myPosts || [];
      state.myPosts.unshift({ id: "benim1", u: "me", cat: "kimse", t: "Bu benim eski itirafım, biraz uzunca bir metin olsun.", ts: now - 6e5, ago: "10 dk", r: { bende: 2, saril: 1, yok: 0 }, cm: [], today: true });
      state.tab = "akis"; render(); window.scrollTo(0, 0) });
    await p.waitForTimeout(300);
    const var1 = await p.evaluate(() => !!allPosts().find(x => x.id === "benim1"));
    kaydet(on + "Kendi itirafım akışta", var1);
    await p.evaluate(() => showMore("benim1")); await p.waitForTimeout(300);
    kaydet(on + "Menüde 'İtirafı düzenle' var (sil'in üstünde)", await p.evaluate(() => { const e = document.querySelector("#mE"), d = document.querySelector("#mD"); return !!e && !!d && e.nextElementSibling === d && /İtirafı düzenle/.test(e.textContent) }));
    await p.screenshot({ path: `${EKRAN}/${cad}-menu.png` });
    await p.evaluate(() => document.querySelector("#mE").click()); await p.waitForTimeout(400);
    kaydet(on + "Düzenleme penceresi eski metinle açıldı, Kaydet kapalı", await p.evaluate(() => document.querySelector("#edIn").value.startsWith("Bu benim eski") && document.querySelector("#edGo").disabled));
    await p.fill("#edIn", "kısa"); await p.waitForTimeout(100);
    kaydet(on + "15 karakterden kısa metinde Kaydet kapalı", await p.evaluate(() => document.querySelector("#edGo").disabled));
    await p.fill("#edIn", "beni ara 0532 123 45 67 numaram bu, yazın bana"); await p.evaluate(() => document.querySelector("#edGo").click()); await p.waitForTimeout(200);
    kaydet(on + "Telefon numarası yazınca kaydetmiyor, uyarı veriyor", await p.evaluate(() => !!document.querySelector("#edWarn .warn") && !!document.querySelector("#edIn")));
    await p.fill("#edIn", "Bu benim düzenlenmiş itirafım, yazım hatasını düzelttim."); await p.waitForTimeout(100);
    await p.screenshot({ path: `${EKRAN}/${cad}-duzenle.png` });
    await p.evaluate(() => document.querySelector("#edGo").click()); await p.waitForTimeout(500);
    const kart = await p.evaluate(() => { const a = [...document.querySelectorAll("#view article.it")].find(x => /düzenlenmiş itirafım/.test(x.textContent)); if (!a) return null;
      const e = a.querySelector(".it-ed"), top = a.querySelector(".it-top"); const er = e && e.getBoundingClientRect(), tr = top.getBoundingClientRect(), ar = a.getBoundingClientRect();
      return { ed: !!e && e.textContent, sagda: !!er && er.right > tr.left + tr.width * 0.6, tasma: !!er && er.right > ar.right + 1, tepki: allPosts().find(x => x.id === "benim1").r.bende } });
    kaydet(on + "Kaydedince metin değişti, sağ üstte 'düzenlendi' yazıyor", !!kart && kart.ed === "düzenlendi" && kart.sagda && !kart.tasma, JSON.stringify(kart));
    kaydet(on + "Düzenlemede tepkiler yerinde kaldı", !!kart && kart.tepki === 2);
    await p.evaluate(() => { const a = [...document.querySelectorAll("#view article.it")].find(x => /düzenlenmiş itirafım/.test(x.textContent)); a && a.scrollIntoView({ block: "center" }) });
    await p.waitForTimeout(200); await p.screenshot({ path: `${EKRAN}/${cad}-duzenlendi.png` });
    await p.evaluate(() => { const x = allPosts().find(y => y.u !== "me" && !y.anon); if (x) showMore(x.id) }); await p.waitForTimeout(250);
    kaydet(on + "Başkasının itirafında 'düzenle' yok", await p.evaluate(() => !document.querySelector("#mE")));
    await p.evaluate(() => closeSheet());
    kaydet(on + "Taşma yok", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1));
    kaydet(on + "JavaScript hatası yok", hata.length === 0, hata.join(" | "));
  } catch (e) { kaydet(on + "senaryo hatası", false, String(e).slice(0, 300)) }
  await ctx.close();
}
await browser.close();
const bas = sonuc.filter(x => !x).length;
console.log(`\n${sonuc.length - bas}/${sonuc.length} geçti`);
process.exit(bas ? 1 : 0);
