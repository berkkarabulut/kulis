// Gelen arama testi için sahte sunucu: "hâlâ çalıyor mu" sorusuna DURUM dosyasındaki yazıyı döner, Reddet'i kaydeder.
import http from "node:http"; import { readFileSync, appendFileSync } from "node:fs";
http.createServer((q, r) => { const u = new URL(q.url, "http://x"), d = u.searchParams.get("d") === "1"; appendFileSync("/tmp/arama-istek.txt", `${q.method} ${d ? "SOR" : "RED"} ${u.searchParams.get("c")}\n`);
  let s = "ring"; try { s = readFileSync("/tmp/arama-durum.txt", "utf8").trim(); } catch (e) {} r.writeHead(d ? 200 : 204, { "Content-Type": "text/plain" }); r.end(d ? s : ""); }).listen(8799, "127.0.0.1", () => console.log("arama sunucusu hazır"));
