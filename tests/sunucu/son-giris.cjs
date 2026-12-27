// Son görülmesini kapatan üyeye yanlışlıkla geri çağırma maili gitmesin (functions/son-giris.js). Elle: node tests/sunucu/son-giris.cjs
const { gercekSon, geriKarar } = require("../../functions/son-giris.js"), fs = require("fs"), path = require("path");
const G = 864e5, S = 1e12, g = n => S - n * G; let kotu = 0; const k = (ad, v, b) => { const ok = v === b; if (!ok) kotu++; console.log((ok ? "✅ " : "❌ ") + ad + (ok ? "" : ` — ${v} / ${b}`)); };
k("Gizli üye bugün girmiş: gerçek saati kullanılır", gercekSon("a", g(40), { a: g(0) }), g(0));
k("Gizli saati eskiyse yeni olan kazanır (ayarı sonradan açmış)", gercekSon("a", g(1), { a: g(9) }), g(1));
k("Gizli kaydı olmayan üye değişmez", gercekSon("b", g(20), { a: g(0) }), g(20)); k("Kayıtlar okunamazsa eski değer", gercekSon("b", g(20), {}), g(20)); k("Hiç giriş bilgisi yok", gercekSon("b", 0, null), 0);
k("Her gün giren gizli üyeye mail yok", geriKarar(gercekSon("a", g(40), { a: g(0) }), {}, S), "");
k("Gizli üye gerçekten 20 gündür yoksa mail gider", geriKarar(gercekSon("a", g(40), { a: g(20) }), {}, S), "geri1");
k("13 gün: yok", geriKarar(g(13), {}, S), ""); k("14 gün: ilk mail", geriKarar(g(14), {}, S), "geri1"); k("120 günü geçen: yok", geriKarar(g(121), {}, S), "");
k("İlk mail 29 gün önce gitmiş: bekle", geriKarar(g(50), { geri1: g(29) }, S), ""); k("30 gün önce gitmiş: son mail", geriKarar(g(50), { geri1: g(30) }, S), "geri2");
k("İkisi de gitmiş: yok", geriKarar(g(80), { geri1: g(60), geri2: g(30) }, S), ""); k("Geri dönüp yine kaybolmuş: baştan", geriKarar(g(15), { geri1: g(40), geri2: g(20) }, S), "bastan");
const s = fs.readFileSync(path.join(__dirname, "../../functions/index.js"), "utf8"), gov = ad => { const i = s.indexOf(ad); return s.slice(i, s.indexOf("\n}", i)); };
k("Geri çağırma, saati bilinmeyen gizli üyeyi atlıyor", /!gz\[u\.id\] && \(await settingsOf\(u\.id\)\)\.songor === false/.test(gov("async function gunlukSeriCalistir")), true);
k("Kulis Saati maili gerçek girişe bakıyor", /gercekSon\(uid,/.test(gov("async function otoCalistir")), true);
console.log(kotu ? `\n${kotu} sorun` : "\nSON GİRİŞ TESTLERİ GEÇTİ"); process.exit(kotu ? 1 : 0);
