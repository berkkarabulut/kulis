// iPhone simülatörü testi için yerel sunucu: derlenmiş siteyi verir, sayfaya dışarıdan komut çalıştırır.
// Sunucuya bağlanmaz: akış sahte itiraflarla dolar, hesap açılmaz, mail gitmez, sayaçlara yazılmaz.
import http from "node:http"; import { readFileSync, existsSync, statSync } from "node:fs"; import { join, extname, normalize } from "node:path";
const DIST = process.env.DIST || "dist", KOK = process.cwd(), T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".webmanifest": "application/json" };
const metin = ["Üç yıldır aynı otobüste gördüğüm birine hâlâ selam veremedim. Her sabah bugün söyleyeceğim diyorum, sonra durağım geliyor.", "Annem iyi olduğumu sanıyor, bozmadım.", "İşten ayrıldığımı evde kimse bilmiyor. Sabahları çıkıp kütüphaneye gidiyorum, akşam yorgun gibi dönüyorum.", "Eski sevgilimin yazdığı mesajı hâlâ silemedim.", "Kırk yaşındayım ve ilk kez tek başıma sinemaya gittim. Çıkışta kendime kahve ısmarladım, çok da güzel oldu."];
const EK = `<script>(()=>{
const list=${JSON.stringify(metin)}.map((t,i)=>({id:"p"+i,k:"m"+i,anon:i==2,t,cat:"ask",cm:i,r:{bende:1,saril:4,yok:0},ts:Date.now()-i*36e5,a:{n:"kisi"+i,c:"#7CC4FF",s:"koc",g:"Kadın",age:"25-34",av:null}}));
const f=window.fetch;window.fetch=function(u){const s=String(u&&u.url||u);if(/misafirAkis/.test(s))return Promise.resolve(new Response(JSON.stringify({result:{list}}),{headers:{"Content-Type":"application/json"}}));
 if(/^https?:/.test(s)&&!s.startsWith(location.origin))return Promise.reject(new Error("test: ağ kapalı"));return f.apply(this,arguments)};
window.__hata=[];addEventListener("error",e=>{if(e.message)__hata.push(e.message)});
const don=async()=>{try{const k=await(await f("/__komut")).json();if(k.id){let s;try{s=await(0,eval)("(async()=>{"+k.js+"})()")}catch(e){s="HATA "+(e.stack||e)}await f("/__sonuc",{method:"POST",body:JSON.stringify({id:k.id,s:s===undefined?null:s})})}}catch(e){}setTimeout(don,150)};don()})()</script>`;
let no = 0, bekleyen = null; const cevap = {};
const govde = r => new Promise(c => { let b = ""; r.on("data", x => b += x).on("end", () => c(b)) });
// bir kez üretilir: iPhone aynı sesi onlarca parça hâlinde istiyor
let YAYIN = null;
function yayinSesi() {
  if (YAYIN) return YAYIN;
  const n = 8000 * 300, w = Buffer.alloc(44 + n * 2); w.write("RIFF", 0); w.writeUInt32LE(36 + n * 2, 4); w.write("WAVEfmt ", 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(8000, 24); w.writeUInt32LE(16000, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write("data", 36); w.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) w.writeInt16LE(Math.round(Math.sin(i / 8) * 9000), 44 + i * 2);
  return YAYIN = w;
}
http.createServer(async (q, r) => {
  const y = decodeURIComponent(new URL(q.url, "http://x").pathname);
  const js = (o) => { r.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); r.end(JSON.stringify(o)) };
  if (y === "/__komut") { const k = bekleyen; bekleyen = null; return js(k || {}) }
  if (y === "/__sonuc") { const g = JSON.parse(await govde(q)); if (cevap[g.id]) cevap[g.id](g.s); return js({}) }
  if (y === "/__calistir") { const kod = await govde(q), id = ++no; const s = await new Promise(c => { cevap[id] = c; bekleyen = { id, js: kod }; setTimeout(() => c("ZAMAN AŞIMI"), 20000) }); return js(s) }
  // Kulis FM yerine geçen 5 dakikalık ses (testRadyo): iPhone parça parça ister
  if (y === "/__yayin") {
    const w = yayinSesi();
    const a = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""), H = { "Content-Type": "audio/wav", "Accept-Ranges": "bytes" };
    if (!a) { r.writeHead(200, { ...H, "Content-Length": w.length }); return r.end(w) }
    const s = +a[1], e = Math.min(a[2] ? +a[2] : w.length - 1, w.length - 1); r.writeHead(206, { ...H, "Content-Range": `bytes ${s}-${e}/${w.length}`, "Content-Length": e - s + 1 }); return r.end(w.subarray(s, e + 1))
  }
  let p = normalize(y === "/" ? "/index.html" : y); if (p.includes("..")) { r.writeHead(400); return r.end() }
  let d = join(DIST, p); if (!existsSync(d) || statSync(d).isDirectory()) d = join(KOK, p);
  if (/sw\.js$|kulis-db/.test(p)) { r.writeHead(200, { "Content-Type": "text/javascript" }); return r.end("") }
  if (!existsSync(d) || statSync(d).isDirectory()) { r.writeHead(404); return r.end() }
  let b = readFileSync(d); if (p === "/index.html") b = String(b).replace(/<head>/, m => m + EK);
  r.writeHead(200, { "Content-Type": T[extname(d)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(b);
}).listen(8765, "127.0.0.1", () => console.log("sunucu hazır"));
