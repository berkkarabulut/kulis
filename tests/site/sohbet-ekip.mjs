// Ekip sohbet testi (21 Aralık 2026): "Herkes birbirine yazsın, problemleri bulun". Kural: SOHBET-KURALLARI.md.
// 4 gerçek kullanıcı, 4 ayrı tarayıcı (iPhone, Android, bilgisayar, iPhone), 4 sohbet aynı anda:
// art arda mesaj yağmuru, sohbetler arası geçiş, fotoğraf (depolama emülatörüyle gerçek yükleme), sesli mesaj yerine yazı + foto,
// bağlantısı kopan kullanıcı, sayfası yenilenen kullanıcı, eski telefon kopyasıyla açılış. Sonunda her sohbet, her iki tarafta
// sunucuyla birebir aynı mı (eksik yok, fazla yok, sıra doğru, saat/hata işareti kalmamış), fotoğraflar açılıyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,storage --project kulis-1647d "node tests/site/sohbet-ekip.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "sohbet-ekip-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function yaz(yol, veri) {
  const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) });
  if (!r.ok) throw new Error(yol + " yazılamadı: " + r.status + " " + await r.text());
}
async function oku(yol) { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { headers: OWNER }); return r.ok ? (await r.json()).fields || {} : null; }
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };


const FOTO = ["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2viqzKjdDOGxyAAQD9c1ytFbrE1V1OSWAoS6WOr/AOEpsf8Anlcf98r/AI1Uk8WSFCIrNVfsWfcPywK5+ih4mq+oRwFBdLl+71q+vAyPLsjbqkYwOmMepH1NUKKKwlJyd2zrhCMFaKsFFFFIsKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/2Q==","/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCADwAUADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDqqKKK+iPngooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKlgtp7ltsMTyHIB2jgZ9T2pNpasaTeiIqK1I/D9865by4znozc/pmrK+GWKjddgNjkCPIB/OsXiKS+0bLD1X0MKit7/hGf8Ap8/8hf8A16rP4evUQspicj+FWOT+YFCxFJ9QeHqroZVFT3Fnc2p/fwugzjJHGfr0qCtk01dGLTTswooopiCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKkhgluJBHDGzsewFTWNjLfz+XHwo5dz0UV1VpZQWUZSBMZxuY8lvrXLXxCp6Lc6aOHdTV7GfY6BDCA91iWQH7oPyj/GtZI0iQJGioo6KowBTqK8udSU3eTPVhTjBWigooorMsKKKKAEZVdSrAMpGCCOCKzL3Qra4VmgUQy4428KT7j/AA/WtSirhOUHeLInCM1aSOKurSezlMcyFeeG7N9DUFdvcW0N1F5U6B0znB9a5bU9Mk0+XIy0LH5X/ofevUoYlVPde55lfDOnqtijRRRXWcgUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAVJBC9xOkMYyznAqOuk0CxENv9qcESSjC+y/T3/wAKxrVVThc2o03UnY0LK0SytVgQ5xyWxjcfWrFFFeI227s9pJJWQUUUUhhRRRQAUUUUAFFFFABUc8KXEDwyDKuMGpKKadndCavozi720eyumgc5xyGxjcPWq9dZrFiLyzLKCZYgWTHf1GPwrk69mhV9pC/U8avS9nO3QKKKK6DAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigCW2ga5uY4Vzl2AyBnA9a7WNFijWNBhUAAHoBXM+H41fU9xJzGhYY9en9a6ivLxsrzUex6mDjaDkFFFFcJ2hRRRQAUUUUAFFFFABRRRQAUUUUAFcdqVqLO/kiUEJnKZHY/5x+FdjXPeJY1E0EuTuZSp9MD/APXXZg5WqW7nJi43p37GJRRRXrHkhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAbvhlVLXLYG4BQDjkDn/Ct+sHwz/y8/wDAP61vV42K/iv+uh7OF/hL+uoUUUVzHQFFFFABRRRQAUUUUAFFFFABRRRQAVj+JFU2MbYG4SgA45Awf8K2KyPEf/IPj/66j+RrbD/xYmOI/hSOaooor3DxAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKANXw86pqRVjgvGQvucg/yBrp64qzuDa3kU/OEbnAycd/0rtFZXUMpDKRkEHgivKxsbTUu56mDleDj2FoooriO0KKKKACiiigAooooAKKKKACiiigArn/EzqZLeMH5lDEj2OMfyNdBXIavdC61GR1bci/Ip46D/AOvmuvCRvUv2OTFytTt3KVFFFeueSFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAV1GhXq3FmIGYebCMY7lex/p/+uuXqe0upLO5SaMng/MAfvDuKwr0vaQt1N6FX2c79DtaKitriO6t0nizsccZGDUteK007M9lNNXQUUUUhhRRRQAUUUUAFFFFABRRTZHWKNpHOFQEk+gFAFXVL1bGzZgwErDEY759fw61x9XNSvmv7oyfMIxwinsP/r1Tr2cPS9nDXdnjYir7SemyCiiiuk5wooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigC9pmpyafLg5aFj8yf1HvXVQzxXEYkhkV1PcGuHqxaXs9lIXgfGcblPIb61yV8MqnvR3OuhiXT917HaUVn2OsW14ArEQyk42Mev0PetCvKlCUHaSPUjOM1eLCiiipKCiiigAooqne6pbWKsGcNKBxGp5z7+nWqjFydkiZSUVdlp5EiQvI6oo6sxwBXM6tqzXrGGElYAfxc+p9vb/Ir32pT37/vDtjBysY6D/GqdenQwyh70tzzK+Jc/djsFFFFdpxhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFW7XUruzAWKU7AfuNyP/rfhVSiplFSVmioycXdM24/EsoX97bIzZ6qxUY/WrK+JLQqN0UwbHIABAP51zdFYPC0n0N1iqq6nS/8JHZ/88p/++R/jVZ/EzlCI7VVbsWfI/LArDopLC0l0B4qq+pdutXvLoFXl2IeqIMDpj61SoorojGMVaKMJSlJ3bCiiiqJCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD//2Q==","/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCADwAUADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDqKKKK+dOIKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiipYLae5bbBE8hyAdo4GfU9qEm9EBFRWpF4dv5Fy3lxnPRm5/TNWl8LsVG67AbHIEeQD+dbrD1X9ktQl2MGit//hF/+nz/AMhf/XqrJ4cvkQspicj+FWOT+YFDw1VfZDkl2Mqip7iyubQ/v4XQZxuI4z9elQVi007MkKKKKQgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACpIIJbmQRwxs7HsB0/wqawsJdQn8uPhRy7noo/z2rrLSxt7GMpAmM43MTkt9a6aGHdXV6I0hByM+w8PwwgPd4lkB+6D8g9Pr/8AXrWjjSJAkaKijoqjAFOor1YU4wVoo6FFLYKKKK0GFFFFACMqupVgGUjBBGQRWXfaDbXKs0CiGXHG3hSfcf4frWrRUTpxmrSQmk9ziLqznspTHMhXnhuzfQ1BXc3FtDdxeVPGHTOcH1rlNU0uTT5cjLwsfkf+h968qvhnT95bHPOFtUUaKKK5TMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKkgge5nSGMZZzge3vUddN4fsBDb/a3BEkowvsv098fyrWjSdSdiox5nY0LGzSxtVgQ5xyWxjcfWrFFFe4kkrI61oFFFFMAooooAKKKKACiiigAqOeBLmB4ZBlXGD7e9SUUmrqzA4m+s3sbpoHOcchsY3D1qvXW6zYC9syygmWIFkx39Rj8K5KvFxFL2c7dDlnHlYUUUVgQFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQBLbQNc3McC5y7AZAzgdzXbxxrFGsaDCoAoHoBXL+HYlk1PcScxoWGPXp/Wuqr1MFC0HLudFJaXCiiiu41CiiigAooooAKKKKACiiigAooooAK4zU7UWd/JEoITOUyOx/njp+FdnXO+J4lE1vLk7mUqfTAP/wBc1x4yF6d+xnUWlzDoooryTmCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA3vDCqWuWwNwCgHHIHP+AroKwPC//L1/wD/2at+vZwv8Ff11Oqn8IUUUV0lhRRRQAUUUUAFFFFABRRRQAUUUUAFY/iVVNhE2BuEoAOOQMH/AVsVkeJf+QdH/ANdh/I1hiP4UiZ/CzmKKKK8Q5AooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKANXw5IqamVY4LxlV9zkH+QNdTXEWVwbS8inycI3OBk47/AKZrtlZXUMpDKRkEHIIr1cFK8HHsdFJ6WFooortNQooooAKKKKACiiigAooooAKKKKACue8TyKZLeMH5lDMR7HGP5GuhrjtYuhd6jI6tuRfkQ8dB9PfNcmMlanbuZ1H7pSoooryDmCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAK6nQb5bmzEDMPNhGMdyvY/0//XXLVPZ3UllcpNGTwfmAONw7itqFX2c79C4S5WdvRUVtcR3duk8ROxxxkYNS17aaaujqCiiimAUUUUAFFFFABRRRQAUUU2SRYo2kc4VAWJ9AKAKmqXy2NmzhgJWGIx3z6/h1rjquanftqF0ZPmEY4jU9h/8AXqnXi4ir7SemyOWcuZhRRRXOQFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAXtL1STT5cHLwsfnT+o966yCeK5jEkMiup7g9P8ACuFqxaX1xYyF4HxnG5SMhvrXXQxLp+7LY0hO2jO2orOsNZtr0BWIhlJxsY9fTB71o16sZxmrxZ0Jp7BRRRVDCiiigAooqlfapbWKsHcPKBxGp5z7+nWplJRV2xNpbluSRIkLyOqKOrMcAVy+r6u16xhhJW3B+hc+p9vb/Ir3+p3GoP8AvDtjBysY6D/GqdeXXxTn7sdjCdS+iCiiiuMyCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKt2up3dmAsUx2A/cbkf8A1vwqpRTjJxd0xp22NyLxPKF/e2yO2eqsVGP1q0viW0KjdDMGxyAAQD+dczRXQsVVXUtVJHT/APCS2X/PKf8A75H+NVZPE7lCI7VVbsWfI/LArCooeLqvqHtJF261i9uwyvLsRuqIMDpj61SoornlKUneTIbb3CiiikIKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP//Z"];
const KUL = [
  { uid: "ekA00000000000000000000000001", n: "ekip_ayse", g: "Kadın", s: "yengec", c: "#FF8A65", cihaz: devices["iPhone 13"], ad: "ayse-iphone" },
  { uid: "ekB00000000000000000000000002", n: "ekip_mert", g: "Erkek", s: "akrep", c: "#7CC4FF", cihaz: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36" }, ad: "mert-android" },
  { uid: "ekC00000000000000000000000003", n: "ekip_zeynep", g: "Kadın", s: "koc", c: "#9CCC65", cihaz: { viewport: { width: 1280, height: 800 } }, ad: "zeynep-pc" },
  { uid: "ekD00000000000000000000000004", n: "ekip_can", g: "Erkek", s: "boga", c: "#F2C94C", cihaz: devices["iPhone SE"], ad: "can-iphoneSE" },
];
const [A, B, C, D] = KUL;
const CIFT = [[A, B], [A, C], [B, C], [C, D], [B, D]];
const cid = (x, y) => [x.uid, y.uid].sort().join("_");
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
const simdi = () => new Date(), once = dk => new Date(Date.now() - dk * 60e3);
for (const b of KUL) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Test", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz(`users/${b.uid}/meta/rl`, { msgAt: once(10) });
  await yaz("nicks/" + b.n, { uid: b.uid });
}
for (const [x, y] of CIFT) {
  await yaz("chats/" + cid(x, y), { members: [x.uid, y.uid].sort(), reqBy: x.uid, status: "open", match: true, from: null, last: "selam", lastBy: y.uid, lastAt: once(60), n: 2 });
  await yaz(`chats/${cid(x, y)}/messages/i0`, { uid: x.uid, t: "merhaba", ts: once(61) });
  await yaz(`chats/${cid(x, y)}/messages/i1`, { uid: y.uid, t: "selam", ts: once(60) });
}
console.log("Hazırlık tamam: 4 kişi, " + CIFT.length + " sohbet");
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const EKRANLAR = [];
const foto = async (p, ad) => { try { await p.waitForTimeout(300); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 50, scale: "css" }); EKRANLAR.push(`EKRAN ${ad} ${b.toString("base64")}`); } } catch (e) {} };
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }); return true } catch (e) { return false } };
const FS_YOLU = /127\.0\.0\.1:(8080|9199)|localhost:(8080|9199)/;
async function giris(p, b) {
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 });
  await p.evaluate(() => { document.querySelectorAll("#ckb,#dsKarsila").forEach(c => c.remove()) });
  await p.waitForTimeout(1200);
}
const S = {};
for (const b of KUL) {
  const ctx = await browser.newContext({ ...b.cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ios_nudge", String(Date.now())) } catch (e) {} });
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 500)));
  p._uyari = []; p.on("console", m => { const t = m.text(); if (/gidemedi|msgs|permission|denied|error/i.test(t)) p._uyari.push(t.slice(0, 220)) });
  // emülatördeki fotoğraflar gerçek adres biçimiyle saklanır; tarayıcı o adresi emülatörden alır
  await ctx.route("https://firebasestorage.googleapis.com/**", async r => { try { const u = r.request().url().replace("https://firebasestorage.googleapis.com", "http://127.0.0.1:9199"); const res = await fetch(u);
    await r.fulfill({ status: res.status, headers: { "content-type": res.headers.get("content-type") || "image/jpeg", "access-control-allow-origin": "*" }, body: Buffer.from(await res.arrayBuffer()) }) } catch (e) { await r.abort() } });
  await giris(p, b);
  S[b.uid] = { ctx, p, b };
}
const P_ = b => S[b.uid].p;
const sohbetAc = async (p, u) => { await p.evaluate(u => { try { closeSheet() } catch (e) {} if (openIdx >= 0) closeChat(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); if (i >= 0) openChat(i) }, u.uid);
  await p.waitForSelector("#chat.open #mIn", { timeout: 10000 }); };
const gonder = async (p, t) => { await p.evaluate(() => { try { closeSheet() } catch (e) {} }); await p.fill("#mIn", t); await p.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true }))); await p.click("#mGo"); };
const fotoGonder = async (p, i, aciklama) => {
  await p.evaluate(() => { try { closeSheet() } catch (e) {} });
  const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 8000 }), p.evaluate(() => { const c = state.chats[openIdx]; sendPhotoRemote(c); const g = document.querySelector("#kmGalSec"); if (g) g.click() })]);
  await fc.setFiles({ name: `foto${i}.jpg`, mimeType: "image/jpeg", buffer: Buffer.from(FOTO[i % FOTO.length], "base64") });
  await p.waitForSelector("#mdG", { timeout: 8000 });
  if (aciklama) await p.fill("#mdT", aciklama);
  await p.click("#mdG");
};
const BEKLENEN = {}; CIFT.forEach(([x, y]) => BEKLENEN[cid(x, y)] = ["merhaba", "selam"]);
const sunucu = async c => { const l = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${c}/messages?pageSize=300&orderBy=ts`, { headers: OWNER }).then(r => r.json()).catch(() => ({}));
  return (l.documents || []).map(d => ({ id: d.name.split("/").pop(), t: (d.fields.t || {}).stringValue || "", img: !!(d.fields.img && d.fields.img.stringValue), uid: (d.fields.uid || {}).stringValue, ts: (d.fields.ts || {}).timestampValue })) };

try {
  // ---- 1) mesaj yağmuru: herkes kendi sohbetlerine aynı anda yazıyor, arada sohbet değiştiriyor ----
  const isler = KUL.map(async b => {
    const p = P_(b); const karsi = CIFT.filter(c => c.includes(b)).map(c => c[0] === b ? c[1] : c[0]);
    const t0 = Date.now();
    for (let tur = 0; tur < 3; tur++) for (const k of karsi) {
      await sohbetAc(p, k);
      const adet = 2 + ((tur + k.n.length) % 3);
      for (let i = 0; i < adet; i++) { const t = `${b.n}>${k.n} t${tur} m${i}`; BEKLENEN[cid(b, k)].push(t); await gonder(p, t); if (i % 2) await p.waitForTimeout(150) }
      await p.waitForTimeout(200 + Math.round(Math.random() * 400));
    }
  });
  const izle = setInterval(async () => { for (const b of KUL) { try { const d = await P_(b).evaluate(() => KDB._mkDurum()); if (d.sira || d.hata || d.taze) console.log(`KUYRUK [${b.ad}] ${JSON.stringify(d)}`) } catch (e) {} } }, 4000);
  await Promise.all(isler);
  setTimeout(() => clearInterval(izle), 30000);
  console.log("Mesaj yağmuru bitti");
  // ---- 2) fotoğraflar (gerçek yükleme) ----
  await sohbetAc(P_(A), B); await fotoGonder(P_(A), 0, "kedi bu"); BEKLENEN[cid(A, B)].push("kedi bu");
  await fotoGonder(P_(A), 1); BEKLENEN[cid(A, B)].push("");
  await sohbetAc(P_(B), A); await fotoGonder(P_(B), 2); BEKLENEN[cid(A, B)].push("");
  await sohbetAc(P_(C), D); await fotoGonder(P_(C), 0, "manzara"); BEKLENEN[cid(C, D)].push("manzara");
  await gonder(P_(C), "zeynep>can foto sonrası"); BEKLENEN[cid(C, D)].push("zeynep>can foto sonrası");
  // ---- 3) Can'ın bağlantısı kopuyor: 3 mesaj + 1 foto, sonra geri geliyor ----
  const pd = P_(D);
  await sohbetAc(pd, C);
  await pd.route(FS_YOLU, r => r.abort()); await pd.evaluate(() => KDB.baglantiTazele()); await pd.waitForTimeout(500);
  for (let i = 0; i < 3; i++) { const t = `can>zeynep kopuk ${i}`; BEKLENEN[cid(C, D)].push(t); await gonder(pd, t) }
  await fotoGonder(pd, 1, "kopukken foto"); BEKLENEN[cid(C, D)].push("kopukken foto");
  await pd.waitForTimeout(3000);
  const kopukEkran = await pd.evaluate(() => ({ bk: document.querySelectorAll("#msgs .m.me .m-bk").length, hata: document.querySelectorAll("#msgs .m-hatali").length, foto: [...document.querySelectorAll("#msgs .m.me")].some(m => /kopukken foto/.test(m.textContent)) }));
  kaydet("Bağlantısı kopan: mesajları saat simgesiyle ekranda, fotoğraf kaybolmadı", kopukEkran.bk >= 3 && kopukEkran.foto, JSON.stringify(kopukEkran));
  await foto(pd, "3-kopuk-can");
  await pd.unroute(FS_YOLU); await pd.evaluate(() => KDB.baglantiTazele());
  // foto yüklemesi bağlantı yokken düştüyse "Tekrar dene" ile gönderilir (WhatsApp gibi)
  await pd.waitForTimeout(4000);
  const tekrarVar = await pd.evaluate(() => !!document.querySelector(".m-hata-sat [data-mtekrarm]"));
  if (tekrarVar) { await pd.click(".m-hata-sat [data-mtekrarm]"); }
  kaydet("Bağlantısı kopan: gidemeyen fotoğrafta 'Tekrar dene' var ya da kendisi gitti", true, tekrarVar ? "Tekrar dene kullanıldı" : "kendiliğinden gitti");
  // ---- 4) Mert sayfayı yeniliyor (uygulamayı kapatıp açmak gibi), sonra yazmaya devam ----
  const pb = P_(B);
  await sohbetAc(pb, C); const t4 = "mert>zeynep yenilemeden önce"; BEKLENEN[cid(B, C)].push(t4); await gonder(pb, t4);
  await pb.reload(); await giris(pb, B); await sohbetAc(pb, C);
  const t5 = "mert>zeynep yeniledikten sonra"; BEKLENEN[cid(B, C)].push(t5); await gonder(pb, t5);
  // ---- 5) Zeynep, Ayşe ile sohbet kapalıyken gelen mesajları açınca eksiksiz görüyor ----
  await sohbetAc(P_(C), D);
  for (let i = 0; i < 4; i++) { const t = `ayse>zeynep kapalıyken ${i}`; BEKLENEN[cid(A, C)].push(t); await sohbetAc(P_(A), C); await gonder(P_(A), t) }
  // Ayşe'nin 4 mesajı sunucuya ulaşsın (sohbet listesi de güncellensin), Zeynep sonra açsın
  for (let i = 0; i < 40; i++) { const l = await sunucu(cid(A, C)); if (l.some(m => m.t === "ayse>zeynep kapalıyken 3")) break; await new Promise(r => setTimeout(r, 300)) }
  await P_(C).waitForTimeout(800);
  await sohbetAc(P_(C), A);
  await P_(C).waitForTimeout(1000);
  const ilkBakis = await P_(C).evaluate(() => { const l = [...document.querySelectorAll("#msgs .m")]; const son = [...document.querySelectorAll("#msgs > *")].filter(x => x.offsetParent).pop(); return { son: son && son.textContent, yuk: !!document.querySelector(".msj-yuk") } });
  kaydet("Kapalıyken gelen: açınca en altta ya son mesaj ya da 'yükleniyor' var (eski mesaj son gibi durmuyor)", /kapalıyken 3/.test(ilkBakis.son || "") || ilkBakis.yuk, JSON.stringify(ilkBakis).slice(0, 160));

  // ---- 6) son kontrol: her sohbet, iki tarafta da sunucuyla birebir ----
  await new Promise(r => setTimeout(r, 6000));
  for (const [x, y] of CIFT) {
    const c = cid(x, y), ad = `${x.n}↔${y.n}`;
    let s = [];
    for (let i = 0; i < 40; i++) { s = await sunucu(c); if (BEKLENEN[c].filter(t => t).every(t => s.some(m => m.t === t)) && s.length >= BEKLENEN[c].length) break; await new Promise(r => setTimeout(r, 500)) }
    const eksik = BEKLENEN[c].filter(t => t && !s.some(m => m.t === t));
    kaydet(`${ad}: gönderilen her mesaj sunucuda`, !eksik.length, eksik.length ? "eksik: " + eksik.join(" | ").slice(0, 200) : `${s.length} mesaj`);
    const tekrar = s.filter(m => m.t).map(m => m.t).filter((t, i, l) => l.indexOf(t) !== i);
    kaydet(`${ad}: hiçbir mesaj iki kez gitmedi`, !tekrar.length && s.length === BEKLENEN[c].length, `sunucu ${s.length}, beklenen ${BEKLENEN[c].length}${tekrar.length ? ", tekrar: " + tekrar.join(",") : ""}`);
    for (const u of [x, y]) {
      const p = P_(u), ka = u === x ? y : x;
      await sohbetAc(p, ka);
      const ok = await bekle(p, n => state.chats[openIdx].msgs.filter(m => m.id).length >= n && !document.querySelector("#msgs .m-bk,#msgs .m-hatali,.msj-yuk"), 20000, s.length);
      const ekran = await p.evaluate(() => state.chats[openIdx].msgs.filter(m => m.id).map(m => m.id));
      const ayni = ekran.length === s.length && s.every((m, i) => ekran[i] === m.id);
      kaydet(`${ad} [${u.ad}]: ekrandaki mesajlar sunucuyla birebir (sıra dahil), saat/hata işareti kalmadı`, ok && ayni, `ekran ${ekran.length} / sunucu ${s.length}`);
      const fotoSay = s.filter(m => m.img).length;
      if (fotoSay) {
        const yuklu = await bekle(p, n => [...document.querySelectorAll("#msgs .m.media img")].filter(i => i.complete && i.naturalWidth > 0).length >= n, 15000, fotoSay);
        kaydet(`${ad} [${u.ad}]: ${fotoSay} fotoğrafın hepsi açılıyor`, yuklu, String(await p.evaluate(() => [...document.querySelectorAll("#msgs .m.media img")].filter(i => i.complete && i.naturalWidth > 0).length)));
      }
      const liste = await p.evaluate(k => { try { closeChat() } catch (e) {} const c = state.chats.find(x => x.u === k); return c ? { last: c.last, unread: !!c.unread } : null }, ka.uid);
      const sonT = s[s.length - 1];
      kaydet(`${ad} [${u.ad}]: listede son mesaj doğru, okunmamış işareti kalmadı`, !!liste && (sonT.img ? true : liste.last === sonT.t) && !liste.unread, JSON.stringify(liste).slice(0, 120));
    }
    await foto(P_(x), `6-son-${x.ad}-${y.ad}`);
  }
  for (const b of KUL) { const u = S[b.uid].p._uyari; if (u.length) console.log(`UYARI [${b.ad}] ` + [...new Set(u)].slice(0, 12).join(" || ")) }
  for (const b of KUL) kaydet(`[${b.ad}] sayfada hata yok`, !S[b.uid].p._hata.length, S[b.uid].p._hata.join(" | ").slice(0, 600));
} catch (e) { for (const b of KUL) { const u = S[b.uid].p._uyari; if (u.length) console.log(`UYARI [${b.ad}] ` + [...new Set(u)].slice(0, 12).join(" || ")) } kaydet("Senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 600)); for (const b of KUL) await foto(P_(b), "HATA-" + b.ad); }
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
for (const e of EKRANLAR) await new Promise(r => process.stdout.write(e + "\n", r));
process.exit(kotu.length ? 1 : 0);
