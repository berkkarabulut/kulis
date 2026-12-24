// Okuyan taraf: anahtar üretir, iş kaydından şifreli paketi çözer, işaretleri şifreler. Anahtar ve çözülmüş metin sadece bu bilgisayarda, /tmp altında kalır.
// node build/denetim/tur.mjs anahtar | coz <kayit.txt> | paketle <isaret.json>   (isaret.json: [{i: satır no, s: sebep, not}])
import fs from "node:fs"; import { anahtarUret, coz, sifrele } from "./sifre.mjs";
const D = "/tmp/okuma"; fs.mkdirSync(D, { recursive: true, mode: 0o700 }); const [, , is, f] = process.argv, yaz = (n, v) => fs.writeFileSync(`${D}/${n}`, v, { mode: 0o600 }), al = n => fs.readFileSync(`${D}/${n}`, "utf8");
if (is === "anahtar") { const a = anahtarUret(); yaz("ozel", a.ozel); process.stdout.write(a.acik); }
else if (is === "coz") { const k = fs.readFileSync(f, "utf8"), p = {}; for (const m of k.matchAll(/KDT_P(\d{4}) ([A-Za-z0-9+/=]+)/g)) p[m[1]] = m[2];
  if (!/KDT_SON\b/.test(k)) throw new Error("kayıt yarım"); const o = coz(al("ozel"), Object.keys(p).sort().map(x => p[x]).join("")); yaz("sunucu", k.match(/KDT_SUNUCU ([A-Za-z0-9+/=]+)/)[1]); yaz("tur", o.tur); yaz("liste.json", JSON.stringify(o.l));
  console.log(k.match(/KDT_SAYI (\{.*\})/)[1], o.devam ? "DEVAMI VAR" : ""); o.l.forEach((x, i) => console.log(`${i}|${x.t}|${x.t === "u" ? [x.n, x.bio, x.sarki].filter(Boolean).join(" · ") : x.x.replace(/\s+/g, " ")}`)); }
else if (is === "paketle") { const l = JSON.parse(al("liste.json")), s = JSON.parse(fs.readFileSync(f, "utf8")).map(x => { const o = l[x.i]; if (!o) throw new Error("satır yok " + x.i); return { t: o.t, id: o.id, ...(o.pid ? { pid: o.pid } : {}), s: x.s, not: x.not }; }); process.stdout.write(sifrele(al("sunucu"), { tur: al("tur"), l: s })); }
else throw new Error("anahtar | coz | paketle");
