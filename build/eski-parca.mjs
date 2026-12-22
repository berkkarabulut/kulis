// Yayında eski sürümün dosyalarını hemen silmez (22 Aralık 2026): sayfayı açık bırakan yönetici yeni sürümden sonra paneli açamıyordu,
// tarayıcıda 10 dakika bekleyen eski sayfa da ana dosyasını bulamayabilirdi. Eskiler 3 gün ya da tür başına son 12 sürüm durur, sonra silinir.
// Kullanım: node build/eski-parca.mjs <hedef klasör: . ya da beta> <dist> [tür başına sayı]
import { readdirSync, existsSync, mkdirSync, copyFileSync, rmSync, readFileSync, writeFileSync } from "node:fs";
const [, , D, DIST, KAC = "12"] = process.argv, A = `${D}/assets`, GUN = 3 * 864e5, simdi = Date.now();
mkdirSync(A, { recursive: true });
const yeni = new Set(readdirSync(`${DIST}/assets`)), kayitYolu = `${A}/eski.json`;
let kayit = {}; try { kayit = JSON.parse(readFileSync(kayitYolu, "utf8")) } catch (e) {}
const tur = f => f.replace(/\.[0-9a-f]{10}\.js$/, "");
const eski = {}; for (const f of readdirSync(A)) { if (f === "eski.json" || yeni.has(f)) continue; if (/\.[0-9a-f]{10}\.js$/.test(f)) eski[f] = kayit[f] || simdi; else rmSync(`${A}/${f}`) }
const say = {}; let silinen = 0;
for (const [f, t] of Object.entries(eski).sort((a, b) => b[1] - a[1])) { say[tur(f)] = (say[tur(f)] || 0) + 1; if (simdi - t > GUN || say[tur(f)] > +KAC) { rmSync(`${A}/${f}`); delete eski[f]; silinen++ } }
for (const f of yeni) copyFileSync(`${DIST}/assets/${f}`, `${A}/${f}`);
if (Object.keys(eski).length) writeFileSync(kayitYolu, JSON.stringify(eski)); else if (existsSync(kayitYolu)) rmSync(kayitYolu);
console.log(`Parçalar: ${yeni.size} güncel, ${Object.keys(eski).length} eski duruyor, ${silinen} silindi`);
