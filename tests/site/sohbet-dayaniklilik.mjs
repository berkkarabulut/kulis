// Sohbet dayanıklılık testi (21 Aralık 2026 sabahı, Berk: "kendinde problemleri bul, WhatsApp kalitesi").
// Ekip testinin denemediği durumlar: aynı hesap iki cihazda (telefon + bilgisayar), uygulama arka plana gidip bağlantısı
// kopunca geri dönme, mesaj silme (iki tarafta ve yenilemeden sonra), art arda 5 fotoğraf + büyük fotoğraf, yavaş internette
// fotoğraf yüklenirken yazı gönderme, 4 kişi 3 dakika rastgele (yazı, foto, sohbet değiştirme, yenileme, kısa kopma).
// Sonunda her sohbet, her cihazda sunucuyla birebir. Kural: SOHBET-KURALLARI.md.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,storage --project kulis-1647d "node tests/site/sohbet-dayaniklilik.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "sohbet-dayaniklilik-ekran";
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
  { uid: "dyA00000000000000000000000001", n: "dy_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" },
  { uid: "dyB00000000000000000000000002", n: "dy_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" },
  { uid: "dyC00000000000000000000000003", n: "dy_zeynep", g: "Kadın", s: "koc", c: "#9CCC65" },
  { uid: "dyD00000000000000000000000004", n: "dy_can", g: "Erkek", s: "boga", c: "#F2C94C" },
];
const [A, B, C, D] = KUL;
const CIFT = [[A, B], [B, C], [C, D], [A, C]];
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
console.log("Hazırlık tamam: 4 kişi, 5 cihaz, " + CIFT.length + " sohbet");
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
// cihazlar: Ayşe'nin iki cihazı var (telefon + bilgisayar, aynı hesap)
const CIHAZ = [
  { ad: "ayse-iphone", b: A, cihaz: devices["iPhone 13"] },
  { ad: "ayse-pc", b: A, cihaz: { viewport: { width: 1280, height: 800 } } },
  { ad: "mert-android", b: B, cihaz: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36" } },
  { ad: "zeynep-pc", b: C, cihaz: { viewport: { width: 1280, height: 800 } } },
  { ad: "can-iphoneSE", b: D, cihaz: devices["iPhone SE"] },
];
const S = {};
for (const k of CIHAZ) {
  const ctx = await browser.newContext({ ...k.cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ios_nudge", String(Date.now())) } catch (e) {} });
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 500)));
  await ctx.route("https://firebasestorage.googleapis.com/**", async r => { try { const u = r.request().url().replace("https://firebasestorage.googleapis.com", "http://127.0.0.1:9199"); const res = await fetch(u);
    await r.fulfill({ status: res.status, headers: { "content-type": res.headers.get("content-type") || "image/jpeg", "access-control-allow-origin": "*" }, body: Buffer.from(await res.arrayBuffer()) }) } catch (e) { await r.abort() } });
  await giris(p, k.b);
  S[k.ad] = { ctx, p, b: k.b, ad: k.ad };
}
const P_ = ad => S[ad].p;
const sohbetAc = async (p, u) => { await p.evaluate(u => { try { closeSheet() } catch (e) {} if (openIdx >= 0) closeChat(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); if (i >= 0) openChat(i) }, u.uid);
  await p.waitForSelector("#chat.open #mIn", { timeout: 10000 }); };
const gonder = async (p, t) => { await p.evaluate(() => { try { closeSheet() } catch (e) {} }); await p.fill("#mIn", t); await p.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true }))); await p.click("#mGo"); };
let FOTO_N = 0;
const fotoGonder = async (p, buf, aciklama) => {
  await p.evaluate(() => { try { closeSheet() } catch (e) {} });
  const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 8000 }), p.evaluate(() => { const c = state.chats[openIdx]; sendPhotoRemote(c); const g = document.querySelector("#kmGalSec"); if (g) g.click() })]);
  await fc.setFiles({ name: `foto${FOTO_N++}.jpg`, mimeType: "image/jpeg", buffer: buf || Buffer.from(FOTO[FOTO_N % FOTO.length], "base64") });
  await p.waitForSelector("#mdG", { timeout: 8000 });
  if (aciklama) await p.fill("#mdT", aciklama);
  await p.click("#mdG");
};
// runQuery ile hepsi (emülatörün liste ucu tek sayfada 150 belge veriyor, sonraki sayfayı da vermiyor)
const sunucu = async c => { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${c}:runQuery`, { method: "POST", headers: OWNER,
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "messages" }], orderBy: [{ field: { fieldPath: "ts" }, direction: "ASCENDING" }] } }) }).then(r => r.json()).catch(() => []);
  const docs = (Array.isArray(r) ? r : []).filter(x => x.document).map(x => x.document);
  return docs.map(d => ({ id: d.name.split("/").pop(), t: (d.fields.t || {}).stringValue || "", img: !!(d.fields.img && d.fields.img.stringValue), uid: (d.fields.uid || {}).stringValue, ts: (d.fields.ts || {}).timestampValue, sil: !!(d.fields.sil && d.fields.sil.booleanValue) })) };
const BEKLENEN = {}; CIFT.forEach(([x, y]) => BEKLENEN[cid(x, y)] = ["merhaba", "selam"]);
const ekrandaMi = (p, t, ms = 10000) => bekle(p, t => [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t)), ms, t);
// büyük fotoğraf: tarayıcıda gürültülü 2400x1800 JPEG üret (~1-3 MB)
const BUYUK = Buffer.from(await P_("zeynep-pc").evaluate(async () => { const c = document.createElement("canvas"); c.width = 2400; c.height = 1800; const x = c.getContext("2d"); const im = x.createImageData(2400, 1800);
  for (let i = 0; i < im.data.length; i += 4) { im.data[i] = (i * 7) % 255; im.data[i + 1] = Math.random() * 255; im.data[i + 2] = (i / 4) % 255; im.data[i + 3] = 255 } x.putImageData(im, 0, 0);
  const b = await new Promise(r => c.toBlob(r, "image/jpeg", 0.92)); const a = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) }), "base64");
console.log("Büyük fotoğraf: " + Math.round(BUYUK.length / 1024) + " KB");

try {
  // ---- 1) aynı hesap iki cihazda ----
  const a1 = P_("ayse-iphone"), a2 = P_("ayse-pc"), pb = P_("mert-android");
  await sohbetAc(a1, B); await sohbetAc(a2, B); await sohbetAc(pb, A);
  const iki = ["ayse tel 1", "ayse pc 1", "mert 1", "ayse tel 2", "ayse pc 2", "mert 2", "ayse tel 3"];
  for (const t of iki) { const p = t.startsWith("ayse tel") ? a1 : t.startsWith("ayse pc") ? a2 : pb; await gonder(p, t); BEKLENEN[cid(A, B)].push(t); await p.waitForTimeout(120) }
  await new Promise(r => setTimeout(r, 1500));
  const SUNUCU_SIRA = (await sunucu(cid(A, B))).map(m => m.t).filter(t => iki.includes(t));
  console.log("Sunucudaki sıra: " + SUNUCU_SIRA.join(" | "));
  for (const [ad, p] of [["ayse-iphone", a1], ["ayse-pc", a2], ["mert-android", pb]]) {
    const ok = await bekle(p, l => l.every(t => [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t))), 15000, iki);
    const yon = await p.evaluate(([l, ayse]) => l.map(t => { const m = [...document.querySelectorAll("#msgs .m")].find(m => m.textContent.includes(t)); return m ? (m.classList.contains("me") === (ayse === t.startsWith("ayse"))) : false }), [iki, ad.startsWith("ayse")]);
    kaydet(`İki cihaz [${ad}]: 7 mesajın hepsi ekranda`, ok);
    kaydet(`İki cihaz [${ad}]: her mesaj doğru tarafta (Ayşe'ninkiler iki cihazında da 'benim')`, yon.every(Boolean), yon.map(x => x ? "✓" : "✗").join(""));
    // gönderen cihazda kendi mesajı sunucu saatine oturana kadar bir an farklı yerde olabilir; 3 sn içinde herkeste aynı sıra
    const sira = await bekle(p, l => { const tl = [...document.querySelectorAll("#msgs .m")].map(m => m.textContent); const ix = l.map(t => tl.findIndex(x => x.includes(t))); return ix.every((x, i) => !i || x > ix[i - 1]) }, 3000, SUNUCU_SIRA);
    kaydet(`İki cihaz [${ad}]: sıra sunucudakiyle aynı (en geç 3 sn)`, sira, sira ? "" : await p.evaluate(l => [...document.querySelectorAll("#msgs .m")].map(m => m.textContent).filter(t => l.some(x => t.includes(x))).map(t => t.replace(/\s+/g, " ").slice(0, 14)).join(" | "), iki));
  }
  await foto(a2, "1-iki-cihaz-pc");
  // ---- 2) arka plana gidip bağlantısı kopan telefon (iPhone gibi), geri dönünce ----
  const pc = P_("zeynep-pc");
  await sohbetAc(pb, C); await sohbetAc(pc, B);
  await pb.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")) });
  await pb.route(FS_YOLU, r => r.abort());
  const arka = [1, 2, 3, 4].map(i => `zeynep>mert arka plan ${i}`);
  for (const t of arka) { await gonder(pc, t); BEKLENEN[cid(B, C)].push(t); await pc.waitForTimeout(300) }
  await pb.waitForTimeout(12000);
  await pb.unroute(FS_YOLU);
  const t0 = Date.now();
  await pb.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" }); Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("focus")) });
  const geldi = await bekle(pb, l => l.every(t => [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t))), 15000, arka);
  kaydet("Arka plandan dönüş: kaçırılan 4 mesaj 5 sn içinde geliyor", geldi && Date.now() - t0 < 5000, (Date.now() - t0) + " ms");
  const t6 = "mert>zeynep dönünce yazdım"; await gonder(pb, t6); BEKLENEN[cid(B, C)].push(t6);
  kaydet("Arka plandan dönüş: hemen yazılan mesaj karşıya gidiyor", await ekrandaMi(pc, t6, 8000));
  // ---- 3) mesaj silme ----
  await sohbetAc(a1, B); await sohbetAc(pb, A);
  const sil = "bu mesaj silinecek";
  await gonder(a1, sil); await ekrandaMi(pb, sil); await ekrandaMi(a2, sil);
  await a1.waitForTimeout(800);
  const silSonuc = await a1.evaluate(async t => { const c = state.chats[openIdx]; const m = c.msgs.find(x => x.t === t && x.id); if (!m) return "bulunamadı"; const son = c.msgs[c.msgs.length - 1] === m;
    try { await KDB.mesajSil(c.id, [m.id], son); return "ok" } catch (e) { return "hata " + (e.code || e.message) } }, sil);
  kaydet("Silme: kendi mesajını silebiliyor", silSonuc === "ok", silSonuc);
  for (const [ad, p] of [["ayse-iphone", a1], ["ayse-pc", a2], ["mert-android", pb]]) {
    const gitti = await bekle(p, t => ![...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t) && !/silindi/i.test(m.textContent)), 10000, sil);
    kaydet(`Silme [${ad}]: silinen mesaj ekrandan gitti`, gitti);
    const kalan = await p.evaluate(l => l.every(t => [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t))), iki);
    kaydet(`Silme [${ad}]: diğer mesajların hepsi yerinde`, kalan);
  }
  await pb.reload(); await giris(pb, B); await sohbetAc(pb, A); await pb.waitForTimeout(2500);
  const yenile = await pb.evaluate(([l, s]) => ({ hepsi: l.every(t => [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t))), silinen: [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(s) && !/silindi/i.test(m.textContent)) }), [iki, sil]);
  kaydet("Silme: karşı taraf sayfayı yenileyince de mesajlar eksiksiz, silinen geri gelmedi", yenile.hepsi && !yenile.silinen, JSON.stringify(yenile));
  const sS = await sunucu(cid(A, B));
  kaydet("Silme: sunucuda diğer mesajlar duruyor", iki.every(t => sS.some(m => m.t === t)), sS.length + " mesaj");
  // ---- 4) art arda 5 fotoğraf + büyük fotoğraf ----
  const pd = P_("can-iphoneSE");
  await sohbetAc(pd, C); await sohbetAc(pc, D);
  for (let i = 0; i < 5; i++) { await fotoGonder(pd, null, `seri foto ${i}`); BEKLENEN[cid(C, D)].push(`seri foto ${i}`); await pd.waitForTimeout(200) }
  await fotoGonder(pd, BUYUK, "büyük foto"); BEKLENEN[cid(C, D)].push("büyük foto");
  const altiFoto = await bekle(pc, () => [...document.querySelectorAll("#msgs .m.media img")].filter(i => i.complete && i.naturalWidth > 0).length >= 6, 45000);
  kaydet("Fotoğraf: art arda 5 fotoğraf + büyük fotoğrafın hepsi karşıda açılıyor", altiFoto, String(await pc.evaluate(() => [...document.querySelectorAll("#msgs .m.media img")].filter(i => i.complete && i.naturalWidth > 0).length)));
  const fotoSira = await pc.evaluate(() => { const l = [...document.querySelectorAll("#msgs .m")].map(m => m.textContent); const ix = [0, 1, 2, 3, 4].map(i => l.findIndex(x => x.includes("seri foto " + i))); return ix.every((x, i) => x >= 0 && (!i || x > ix[i - 1])) });
  kaydet("Fotoğraf: 5 fotoğraf gönderildiği sırayla", fotoSira);
  await foto(pc, "4-fotolar");
  kaydet("Fotoğraf: gönderende saat/hata kalmadı", await bekle(pd, () => !document.querySelector("#msgs .m-bk,#msgs .m-hatali,.m-hata-sat"), 30000));
  // ---- 4b) fotoğraf yüklenirken uygulama kapanıp açılıyor (21 Aralık: fotoğraf kayboluyordu) ----
  {
    const cdpD = await S["can-iphoneSE"].ctx.newCDPSession(pd);
    await cdpD.send("Network.enable"); await cdpD.send("Network.emulateNetworkConditions", { offline: false, latency: 200, downloadThroughput: 300 * 1024, uploadThroughput: 40 * 1024 });
    const ft = "yüklenirken kapandı"; await fotoGonder(pd, BUYUK, ft); BEKLENEN[cid(C, D)].push(ft);
    await pd.waitForTimeout(700);
    await cdpD.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await pd.reload(); await giris(pd, D); await sohbetAc(pd, C);
    const gorunur = await ekrandaMi(pd, ft, 8000);
    kaydet("Yüklenirken kapanan fotoğraf: açılınca gönderenin ekranında duruyor", gorunur);
    const ulasti = await ekrandaMi(pc, ft, 60000);
    kaydet("Yüklenirken kapanan fotoğraf: açılınca kendiliğinden karşıya gidiyor", ulasti);
    await pd.waitForTimeout(3000);
    const kez = (await sunucu(cid(C, D))).filter(m => m.t === ft).length;
    kaydet("Yüklenirken kapanan fotoğraf: sunucuda tam bir kez", kez === 1, String(kez));
    const yuklu = await bekle(pc, t => { const m = [...document.querySelectorAll("#msgs .m.media")].find(x => x.textContent.includes(t)); const i = m && m.querySelector("img"); return !!i && i.complete && i.naturalWidth > 0 }, 30000, ft);
    kaydet("Yüklenirken kapanan fotoğraf: karşıda açılıyor", yuklu);
  }
  // ---- 5) yavaş internette fotoğraf yüklenirken yazı ----
  const cdp = await S["zeynep-pc"].ctx.newCDPSession(pc);
  await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 300, downloadThroughput: 200 * 1024, uploadThroughput: 60 * 1024 });
  await fotoGonder(pc, BUYUK, "yavaş foto"); BEKLENEN[cid(C, D)].push("yavaş foto");
  await pc.waitForTimeout(300);
  const yaziT = "yavaş internette yazı"; const ty = Date.now(); await gonder(pc, yaziT); BEKLENEN[cid(C, D)].push(yaziT);
  const yaziGeldi = await ekrandaMi(pd, yaziT, 20000);
  kaydet("Yavaş internet: fotoğraf yüklenirken yazılan mesaj fotoğrafı beklemeden gidiyor (12 sn içinde)", yaziGeldi && Date.now() - ty < 12000, (Date.now() - ty) + " ms");
  const yerTutucu = await pc.evaluate(() => [...document.querySelectorAll("#msgs .m.me")].some(m => /yavaş foto/.test(m.textContent)));
  kaydet("Yavaş internet: yüklenen fotoğraf gönderenin ekranında yer tutuyor (kaybolmuyor)", yerTutucu);
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const yavasFoto = await ekrandaMi(pd, "yavaş foto", 90000);
  kaydet("Yavaş internet: fotoğraf sonunda karşıya ulaşıyor", yavasFoto);
  // ---- 6) 3 dakika rastgele: 4 kişi, yazı / foto / sohbet değiştirme / yenileme / kısa kopma ----
  const rastgele = (n) => Math.floor(Math.random() * n);
  const bitis = Date.now() + 180e3; let sayac = 0; const GUNLUK = [];
  const KISI = ["ayse-iphone", "ayse-pc", "mert-android", "zeynep-pc", "can-iphoneSE"];
  await Promise.all(KISI.map(async ad => {
    const { p, b } = S[ad]; const karsi = CIFT.filter(c => c.includes(b)).map(c => c[0] === b ? c[1] : c[0]);
    let acik = karsi[0]; await sohbetAc(p, acik).catch(() => {});
    while (Date.now() < bitis) {
      const r = rastgele(100);
      try {
        const g = x => GUNLUK.push(`${((Date.now() % 1e6) / 1000).toFixed(1)} ${ad} ${x}`);
        if (r < 70) { const t = `${ad} rastgele ${sayac++}`; BEKLENEN[cid(b, acik)].push(t); g("yazı '" + t + "' → " + acik.n); await gonder(p, t) }
        else if (r < 78) { const t = `${ad} foto ${sayac++}`; BEKLENEN[cid(b, acik)].push(t); g("foto '" + t + "' → " + acik.n); await fotoGonder(p, null, t) }
        else if (r < 90) { acik = karsi[rastgele(karsi.length)]; g("sohbet değiştir → " + acik.n); await sohbetAc(p, acik) }
        else if (r < 95) { g("YENİLE (kuyruk " + JSON.stringify(await p.evaluate(() => KDB._mkDurum()).catch(() => null)) + ")"); await p.reload(); await giris(p, b); await sohbetAc(p, acik); g("yenileme bitti") }
        else { g("KOPMA başı"); await p.route(FS_YOLU, x => x.abort()); await p.evaluate(() => KDB.baglantiTazele()); const t = `${ad} kopukken ${sayac++}`; BEKLENEN[cid(b, acik)].push(t); g("yazı '" + t + "' → " + acik.n); await gonder(p, t); await p.waitForTimeout(4000); await p.unroute(FS_YOLU); await p.evaluate(() => KDB.baglantiTazele()); g("KOPMA sonu") }
      } catch (e) { console.log(`RASTGELE [${ad}] ${String(e.message || e).slice(0, 160)}`) }
      await p.waitForTimeout(300 + rastgele(1500));
    }
  }));
  console.log("Rastgele bitti: " + sayac + " işlem");
  // ---- 7) son kontrol: her sohbet, her cihazda sunucuyla birebir ----
  await new Promise(r => setTimeout(r, 8000));
  for (const [x, y] of CIFT) {
    const c = cid(x, y), ad = `${x.n}↔${y.n}`;
    let s = [];
    for (let i = 0; i < 60; i++) { s = await sunucu(c); if (BEKLENEN[c].filter(t => t).every(t => s.some(m => m.t === t))) break; await new Promise(r => setTimeout(r, 1000)) }
    const eksik = BEKLENEN[c].filter(t => t && !s.some(m => m.t === t));
    kaydet(`${ad}: gönderilen her mesaj sunucuda`, !eksik.length, eksik.length ? "eksik: " + eksik.join(" | ").slice(0, 300) : `${s.length} mesaj`);
    for (const t of eksik) { const i = GUNLUK.findIndex(x => x.includes("'" + t + "'")); const dev = t.split(" ")[0]; console.log("EKSİK İZİ " + t + ":\n   " + GUNLUK.slice(Math.max(0, i - 25), i + 25).filter(x => x.includes(dev)).join("\n   ")) }
    const tekrar = s.filter(m => m.t).map(m => m.t).filter((t, i, l) => l.indexOf(t) !== i);
    kaydet(`${ad}: hiçbir mesaj iki kez gitmedi`, !tekrar.length, tekrar.join(", ").slice(0, 200));
    for (const t of tekrar) { const i = GUNLUK.findIndex(x => x.includes("'" + t + "'")); const dev = t.split(" ")[0]; console.log("TEKRAR İZİ " + t + " " + JSON.stringify(s.filter(m => m.t === t).map(m => m.id + "@" + m.ts)) + ":\n   " + GUNLUK.slice(Math.max(0, i - 3), i + 30).filter(x => x.includes(dev)).join("\n   ")) }
    for (const k of CIHAZ.filter(k => k.b === x || k.b === y)) {
      const p = P_(k.ad), ka = k.b === x ? y : x;
      await sohbetAc(p, ka);
      const ok = await bekle(p, n => state.chats[openIdx].msgs.filter(m => m.id).length >= Math.min(n, 50) && !document.querySelector("#msgs .m-bk,#msgs .m-hatali,.msj-yuk"), 25000, s.length);
      // Sohbet önce cihazdaki kopyayla açılır, sunucunun son hâli bir an sonra gelir. En geç 5 sn içinde birebir olmalı (22 Aralık 2026: tek bakış 0,2 sn'de karar verip yanlış alarm veriyordu)
      let ekran, beklenenSon, ayni; const t0 = Date.now();
      do { ekran = await p.evaluate(() => state.chats[openIdx].msgs.filter(m => m.id).map(m => m.id));
        beklenenSon = s.map(m => m.id).slice(-ekran.length);
        ayni = ekran.length >= Math.min(s.length, 45) && ekran.every((id, i) => id === beklenenSon[i]);
        if (!ayni) await new Promise(r => setTimeout(r, 100));
      } while (!ayni && Date.now() - t0 < 5000);
      if (Date.now() - t0 > 400) console.log(`   sunucuyla eşitlenme süresi [${k.ad}]: ${Date.now() - t0} ms`);
      kaydet(`${ad} [${k.ad}]: ekrandaki mesajlar sunucuyla birebir (son ${ekran.length}, sıra dahil), saat/hata işareti kalmadı`, ok && ayni, `ekran ${ekran.length} / sunucu ${s.length}`);
      if (!(ok && ayni)) {
        // neden tutmadı: bekleme mi doldu (saat/hata işareti), eksik/fazla mesaj mı, sıra mı
        const isaret = await p.evaluate(() => ({ saat: document.querySelectorAll("#msgs .m-bk").length, hatali: document.querySelectorAll("#msgs .m-hatali").length, yuk: !!document.querySelector(".msj-yuk"), idsiz: state.chats[openIdx].msgs.filter(m => !m.id).length }));
        const ilkFark = ekran.findIndex((id, i) => id !== beklenenSon[i]);
        const sunucuda = new Set(s.map(m => m.id));
        console.log(`FARK İZİ ${ad} [${k.ad}] bekleme:${ok} isaret:${JSON.stringify(isaret)} ilkFark:${ilkFark} ekranda-olup-sunucuda-olmayan:${JSON.stringify(ekran.filter(id => !sunucuda.has(id)).slice(0, 5))} ekranda-olmayan-son:${JSON.stringify(beklenenSon.filter(id => !ekran.includes(id)).slice(0, 5))}`);
        if (ilkFark >= 0) console.log(`   ekran[${ilkFark - 2}..]: ${JSON.stringify(ekran.slice(Math.max(0, ilkFark - 2), ilkFark + 4))}\n   sunucu[..]: ${JSON.stringify(beklenenSon.slice(Math.max(0, ilkFark - 2), ilkFark + 4))}`);
        const ts = id => { const m = s.find(x => x.id === id); return m ? m.ts : "?" };
        if (ilkFark >= 0) console.log(`   ts: ${JSON.stringify(ekran.slice(Math.max(0, ilkFark - 1), ilkFark + 3).map(ts))} / ${JSON.stringify(beklenenSon.slice(Math.max(0, ilkFark - 1), ilkFark + 3).map(ts))}`);
      }
    }
  }
  for (const k of CIHAZ) kaydet(`[${k.ad}] sayfada hata yok`, !S[k.ad].p._hata.length, S[k.ad].p._hata.join(" | ").slice(0, 600));
} catch (e) { kaydet("Senaryo yarıda kesildi", false, String(e.stack || e).replace(/\s+/g, " ").slice(0, 600)); for (const k of CIHAZ) await foto(S[k.ad].p, "HATA-" + k.ad) }
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
for (const e of EKRANLAR) await new Promise(r => process.stdout.write(e + "\n", r));
process.exit(kotu.length ? 1 : 0);
