// ---------------- "Doğduğun gecenin göğü" görselini paylaşma sayfası (31 Aralık 2026) ----------------
// Android uygulamasının içindeki tarayıcı dosya paylaşamıyor ve indiremiyor. "Paylaş"a basınca bu sayfa telefonun kendi tarayıcısında açılır,
// görseli orada çizer. Zaman, yer ve il adı adresin # kısmında gelir, tarayıcı orayı sunucuya göndermez. Veritabanına dokunmaz.
const KOD = require("./gok-gorsel-kod.js");
const SAYFA = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Doğduğum gecenin göğü | Kulis</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0B1220"><link rel="icon" href="https://kulistr.com/icons/favicon-32.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@1,400;1,500&family=Figtree:wght@400;600;700&display=swap">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#0B1220;color:#EEF3FF;font:16px/1.5 Figtree,system-ui,sans-serif;display:grid;place-items:center;padding:20px}main{width:100%;max-width:400px;text-align:center}
h1{font:italic 500 28px/1.2 Newsreader,Georgia,serif;margin:0 0 14px}img{display:block;height:min(62vh,600px);aspect-ratio:9/16;margin:0 auto 16px;border-radius:16px;background:#040818}
button,a{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border:0;border-radius:99px;font:700 16px/1 Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer;margin-top:8px;background:#FF8A65;color:#2A0F05}
a.bos{background:#26304A;color:#EEF3FF}p{margin:0;color:#B9C4DC}[hidden]{display:none!important}</style></head><body><main><h1>Doğduğun gecenin göğü</h1><img id="g" alt="Doğduğun gecenin göğü görseli"><p id="d">Görsel hazırlanıyor…</p>
<button id="p" type="button" hidden>Paylaş</button><a id="i" download="kulis-dogdugum-gece.jpg" hidden>Görseli indir</a></main>
<script>window.GOK_KOK=window.GOK_KOK||"https://kulistr.com/";
${KOD.replace(/<\/script/gi, "<\\/script")}
(async()=>{const el=i=>document.getElementById(i);try{const [t,a,b,il]=decodeURIComponent(location.hash.slice(1)).split("|"),d={t:+t,k:[+a,+b],il:String(il||"").slice(0,20)};if(!t||![d.t,...d.k].every(Number.isFinite)||Math.abs(d.k[0])>89)throw 0;
const cv=await gokDogumTuval(d,await gokResim("ay")),bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.9)),f=new File([bl],"kulis-dogdugum-gece.jpg",{type:"image/jpeg"}),u=URL.createObjectURL(bl);
el("g").src=u;el("i").href=u;el("i").hidden=false;el("d").hidden=true;let v=false;try{v=!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
if(v){el("p").hidden=false;el("i").className="bos";el("p").onclick=()=>navigator.share({files:[f],text:"Doğduğum gecenin göğü: https://kulistr.com"}).catch(()=>{})}
}catch(e){el("d").textContent="Görsel hazırlanamadı. Kulis'e dönüp yeniden dene."}})()</script></body></html>`;
module.exports = { SAYFA };
